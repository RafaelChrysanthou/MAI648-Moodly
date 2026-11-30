import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react"
import { User } from "../types/auth"
import {
  getCurrentUser,
  saveSession,
  clearSession,
  deleteAccount,
} from "../store/authStore"

interface AuthContextValue {
  user: User | null
  isAuthenticated: boolean
  isInitialized: boolean
  login: (user: User, rememberMe: boolean) => void
  logout: () => void
  updateUser: (user: User) => void
  removeAccount: (password: string) => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isInitialized, setIsInitialized] = useState(false)

  useEffect(() => {
    const persisted = getCurrentUser()
    if (persisted) setUser(persisted)
    setIsInitialized(true)
  }, [])

  function login(u: User, rememberMe: boolean) {
    saveSession(u.id, rememberMe)
    setUser(u)
  }

  function logout() {
    clearSession()
    setUser(null)
  }

  function removeAccount(password: string) {
    if (!user) throw new Error("No active account.")
    deleteAccount(user.id, password)
    setUser(null)
  }

  function updateUser(u: User) {
    setUser(u)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isInitialized,
        login,
        logout,
        updateUser,
        removeAccount,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be used within AuthProvider")
  return ctx
}
