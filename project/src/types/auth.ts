import type { UserPreferences } from "./userData"

export type { UserPreferences } from "./userData"

export interface User {
  id: string
  firstName: string
  lastName: string
  email: string
  dateOfBirth?: string
  // NOTE: Prototype only — replace with server-side auth before production
  passwordHash: string
  createdAt: string
  preferences: UserPreferences
  interests: string[]
  favorites: string[]
  activityHistory: ActivityRecord[]
}

export interface ActivityRecord {
  id: string
  activityId: string
  completedAt: string
  rating?: number
}

export interface AuthSession {
  userId: string
  rememberMe: boolean
  createdAt: string
}

export interface RegistrationDetails {
  firstName: string
  lastName: string
  email: string
  dateOfBirth: string
  password: string
  confirmPassword: string
  termsAccepted: boolean
}

export type Screen = "welcome" | "signup" | "signup-personalization" | "login" | "forgot-password" | "signup-success" | "login-success" | "forgot-success" | "home" | "mood-selection" | "saved" | "history" | "profile" | "accessibility" | "planning" | "creating-plan"
