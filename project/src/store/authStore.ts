import { getAge } from "../utils/age"
import type { User, AuthSession } from "../types/auth"
import { createDefaultUserPreferences } from "../types/userData"
import type { UserPreferences } from "../types/userData"
import { getPasswordValidationError } from "../utils/passwordValidation"

const USERS_KEY = "moodly_users"
const SESSION_KEY = "moodly_session"

// Minimal prototype hash — replace with bcrypt/argon2 via real auth service
function hashPassword(password: string): string {
  let hash = 0
  for (let i = 0; i < password.length; i++) {
    const char = password.charCodeAt(i)
    hash = (hash << 5) - hash + char
    hash = hash & hash
  }
  return `proto_${Math.abs(hash).toString(36)}_${password.length}`
}

function verifyPassword(password: string, hash: string): boolean {
  return hashPassword(password) === hash
}

function generateId(): string {
  return `usr_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`
}

export function getUsers(): User[] {
  try {
    const raw = localStorage.getItem(USERS_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function saveUsers(users: User[]): void {
  localStorage.setItem(USERS_KEY, JSON.stringify(users))
}

export function findUserByEmail(email: string): User | undefined {
  return getUsers().find((u) => u.email.toLowerCase() === email.toLowerCase())
}

export function createUser(params: {
  firstName: string
  lastName: string
  email: string
  password: string
  dateOfBirth: string
  preferences?: UserPreferences
}): { success: true; user: User } | { success: false; error: string } {
  const passwordError = getPasswordValidationError(params.password)
  if (passwordError) {
    return { success: false, error: passwordError }
  }

  if (getAge(params.dateOfBirth) === null)
    return { success: false, error: "Invalid date of birth." }

  const existing = findUserByEmail(params.email)
  if (existing) {
    return {
      success: false,
      error: "An account with this email already exists.",
    }
  }

  const preferences = params.preferences ?? createDefaultUserPreferences()
  const user: User = {
    id: generateId(),
    firstName: params.firstName.trim(),
    lastName: params.lastName.trim(),
    dateOfBirth: params.dateOfBirth,
    email: params.email.toLowerCase().trim(),
    passwordHash: hashPassword(params.password),
    createdAt: new Date().toISOString(),
    preferences,
    interests: [...preferences.interests],
    favorites: [],
    activityHistory: [],
  }

  const users = getUsers()
  users.push(user)
  saveUsers(users)

  return { success: true, user }
}

export function loginUser(params: { email: string; password: string }): {
  success: true
  user: User
} | { success: false; error: string } {
  const user = findUserByEmail(params.email)
  if (!user) {
    return { success: false, error: "No account found with this email." }
  }
  if (!verifyPassword(params.password, user.passwordHash)) {
    return { success: false, error: "Incorrect password. Please try again." }
  }
  return { success: true, user }
}

export function saveSession(userId: string, rememberMe: boolean): void {
  const session: AuthSession = {
    userId,
    rememberMe,
    createdAt: new Date().toISOString(),
  }
  const storage = rememberMe ? localStorage : sessionStorage
  storage.setItem(SESSION_KEY, JSON.stringify(session))
}

export function getSession(): AuthSession | null {
  try {
    const raw =
      localStorage.getItem(SESSION_KEY) || sessionStorage.getItem(SESSION_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function clearSession(): void {
  localStorage.removeItem(SESSION_KEY)
  sessionStorage.removeItem(SESSION_KEY)
}

export function getCurrentUser(): User | null {
  const session = getSession()
  if (!session) return null
  const users = getUsers()
  return users.find((u) => u.id === session.userId) ?? null
}

export function emailExists(email: string): boolean {
  return !!findUserByEmail(email)
}

export function updateAccountName(
  userId: string,
  firstName: string,
  lastName: string,
  dateOfBirth?: string,
): User {
  const first = firstName.trim()
  const last = lastName.trim()

  if (!first || !last) {
    throw new Error("First name and last name are required.")
  }

  if (
    dateOfBirth !== undefined &&
    dateOfBirth !== "" &&
    getAge(dateOfBirth) === null
  )
    throw new Error("Invalid date of birth.")
  const users = getUsers()
  const index = users.findIndex((user) => user.id === userId)

  if (index === -1) {
    throw new Error("Account not found.")
  }

  const updatedUser: User = {
    ...users[index],
    firstName: first,
    lastName: last,
    dateOfBirth: dateOfBirth || undefined,
  }

  users[index] = updatedUser
  saveUsers(users)

  return updatedUser
}
/** Delete only the specified account and its personal data (prototype local storage). */
export function deleteAccount(userId: string, password: string): void {
  const session = getSession()
  if (!session || session.userId !== userId) {
    throw new Error("Please log in again before deleting your account.")
  }
  const users = getUsers()
  const account = users.find((item) => item.id === userId)
  if (!account) throw new Error("Account not found.")
  if (!verifyPassword(password, account.passwordHash)) {
    throw new Error("Incorrect password. Please try again.")
  }

  const dataKey = "moodly_user_data"
  const oldUsers = localStorage.getItem(USERS_KEY)
  const oldData = localStorage.getItem(dataKey)
  let nextData: unknown = null
  if (oldData !== null) {
    let parsed: { version?: number; users?: Record<string, unknown> }
    try {
      parsed = JSON.parse(oldData)
      if (
        !parsed ||
        typeof parsed !== "object" ||
        !parsed.users ||
        typeof parsed.users !== "object" ||
        Array.isArray(parsed.users)
      )
        throw new Error("Invalid user data")
    } catch {
      throw new Error(
        "Stored user data could not be read. Account was not deleted.",
      )
    }
    const nextRecords = { ...parsed.users }
    delete nextRecords[userId]
    nextData = { ...parsed, users: nextRecords }
  }

  try {
    localStorage.setItem(
      USERS_KEY,
      JSON.stringify(users.filter((item) => item.id !== userId)),
    )
    if (nextData !== null)
      localStorage.setItem(dataKey, JSON.stringify(nextData))
  } catch {
    // Best-effort rollback if browser storage fails during deletion.
    try {
      if (oldUsers === null) localStorage.removeItem(USERS_KEY)
      else localStorage.setItem(USERS_KEY, oldUsers)
      if (oldData === null) localStorage.removeItem(dataKey)
      else localStorage.setItem(dataKey, oldData)
    } catch {
      /* Browser storage may be unavailable. */
    }
    throw new Error(
      "Unable to delete the account from browser storage. Please try again.",
    )
  }
  clearSession()
}
