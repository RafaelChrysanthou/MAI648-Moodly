import React, { useEffect, useState } from "react"
import { useAuth } from "./contexts/AuthContext"
import { MobileShell } from "./components/layout/MobileShell"
import { WelcomeScreen } from "./screens/WelcomeScreen"
import { SignUpScreen } from "./screens/SignUpScreen"
import {
  RegistrationPersonalizationScreen,
  RegistrationPreferencesDraft,
  createEmptyRegistrationPreferences,
} from "./screens/RegistrationPersonalizationScreen"
import { LoginScreen } from "./screens/LoginScreen"
import { ForgotPasswordScreen } from "./screens/ForgotPasswordScreen"
import {
  SignUpSuccessScreen,
  LoginSuccessScreen,
} from "./screens/SuccessScreen"
import { HomeMood, HomeScreen } from "./screens/HomeScreen"
import { GlobalDestination } from "./components/layout/GlobalNavigation"
import { PlanningScreen } from "./screens/PlanningScreen"
import { MoodSelectionScreen } from "./screens/MoodSelectionScreen"
import { CreatingPlanScreen } from "./screens/CreatingPlanScreen"
import { SavedActivitiesScreen } from "./screens/SavedActivitiesScreen"
import { HistoryScreen } from "./screens/HistoryScreen"
import { ProfileScreen } from "./screens/ProfileScreen"
import { AccessibilityScreen } from "./screens/AccessibilityScreen"
import { activities } from "./data/activities"
import { createUser } from "./store/authStore"
import { RegistrationDetails, Screen } from "./types/auth"
import {
  DurationPreference,
  RepeatPlanContext,
  SavedActivity,
  createDefaultUserPreferences,
} from "./types/userData"
import {
  PlanningCompany,
  PlanningDuration,
  PlanningInterest,
  PlanningSession,
  createPlanningSession,
} from "./types/planning"
import {
  AccessibilitySettings,
  loadAccessibilitySettings,
  saveAccessibilitySettings,
} from "./store/accessibilitySettings"

const emptyRegistrationDetails: RegistrationDetails = {
  firstName: "",
  lastName: "",
  dateOfBirth: "",
  email: "",
  password: "",
  confirmPassword: "",
  termsAccepted: false,
}

function AppInner() {
  const [screen, setScreen] = useState<Screen>("welcome")
  const [successName, setSuccessName] = useState("")
  const [registrationDetails, setRegistrationDetails] =
    useState<RegistrationDetails>(emptyRegistrationDetails)
  const [registrationPreferences, setRegistrationPreferences] =
    useState<RegistrationPreferencesDraft>(createEmptyRegistrationPreferences)
  const [planningSession, setPlanningSession] =
    useState<PlanningSession | null>(null)
  const [accessibilitySettings, setAccessibilitySettings] =
    useState<AccessibilitySettings>(loadAccessibilitySettings)
  const { user, isInitialized } = useAuth()

  useEffect(() => {
    if (!isInitialized) return

    if (
      (screen === "home" ||
        screen === "saved" ||
        screen === "history" ||
        screen === "profile" ||
        screen === "accessibility" ||
        screen === "mood-selection" ||
        screen === "planning" ||
        screen === "creating-plan") &&
      !user
    ) {
      navigate("welcome")
    } else if (screen === "welcome" && user) {
      navigate("home")
    } else if (
      (screen === "planning" || screen === "creating-plan") &&
      !planningSession
    ) {
      navigate("home")
    }
  }, [isInitialized, screen, user, planningSession])

  function navigate(s: Screen) {
    setScreen(s)
  }

  function handleCreateAccount(
    onboarding: RegistrationPreferencesDraft,
  ): { success: true } | { success: false; error: string } {
    const hasAccessibilityPreferences =
      onboarding.accessibilityRequirements.length > 0 ||
      !!onboarding.otherAccessibilityRequirements ||
      onboarding.preferNotToSpecifyAccessibility
    const preferences = {
      ...createDefaultUserPreferences(),
      interests: [...onboarding.interests],
      preferredCompany: [...onboarding.preferredCompany],
      preferredExperienceTypes: [...onboarding.experienceTypes],
      accessibilityPreferences: hasAccessibilityPreferences
        ? {
            requirements: [...onboarding.accessibilityRequirements],
            otherRequirements:
              onboarding.otherAccessibilityRequirements || undefined,
            preferNotToSpecify: onboarding.preferNotToSpecifyAccessibility,
            constraintMode: "required" as const,
            suitabilityStatus: "unverified" as const,
          }
        : null,
    }
    const result = createUser({
      firstName: registrationDetails.firstName,
      lastName: registrationDetails.lastName,
      dateOfBirth: registrationDetails.dateOfBirth,
      email: registrationDetails.email,
      password: registrationDetails.password,
      preferences,
    })
    if (!result.success) {
      return result
    }

    setSuccessName(result.user.firstName)
    setRegistrationDetails(emptyRegistrationDetails)
    setRegistrationPreferences(createEmptyRegistrationPreferences())
    navigate("signup-success")
    return { success: true }
  }

  function handleLoginSuccess(firstName: string) {
    setSuccessName(firstName)
    navigate("login-success")
  }

  function handleContinueFromSuccess() {
    navigate("home")
  }

  function handleContinueFromSignUpSuccess() {
    navigate("login")
  }

  function handleStartPlanning(selectedMood: HomeMood) {
    setPlanningSession((current) =>
      current?.mood === selectedMood
        ? current
        : createPlanningSession(selectedMood),
    )
    navigate("planning")
  }

  function handleRepeatPlan(repeatContext: RepeatPlanContext) {
    const selectedMood = repeatContext.mood as HomeMood | undefined
    const session = createPlanningSession(selectedMood ?? "calm")
    setPlanningSession({
      ...session,
      ...mapBudgetRange(repeatContext.budget),
      availableTime: mapDuration(repeatContext.availableTime),
      company: mapCompany(repeatContext.company),
      location: repeatContext.location
        ? repeatContext.location === "nearby"
          ? { mode: "nearby", area: "" }
          : { mode: "area", area: repeatContext.location }
        : session.location,
      interests: repeatContext.interests?.length
        ? repeatContext.interests.filter(
            (interest): interest is PlanningInterest =>
              isPlanningInterest(interest),
          )
        : mapInterests(repeatContext.activityCategory),
    })
    navigate("planning")
  }

  function handleGlobalNavigation(destination: GlobalDestination) {
    navigate(destination)
  }

  function handleAccessibilityChange(settings: AccessibilitySettings) {
    setAccessibilitySettings(settings)
    saveAccessibilitySettings(settings)
  }

  function handlePlanSaved(saved: SavedActivity) {
    const activity = activities.find(
      (candidate) => candidate.id === saved.activityId,
    )
    const inspiredInterests =
      activity?.interests ?? mapInterests(activity?.category ?? saved.category)

    if (planningSession) {
      setPlanningSession({
        ...planningSession,
        interests: [
          ...new Set([...planningSession.interests, ...inspiredInterests]),
        ],
      })
    } else {
      const mood = activity?.moods[0] ?? "calm"
      const session = createPlanningSession(mood)
      setPlanningSession({
        ...session,
        ...mapSavedBudget(saved, activity?.estimatedCost),
        availableTime: mapSavedDuration(
          saved,
          activity?.estimatedDurationMinutes,
        ),
        interests: inspiredInterests,
      })
    }
    navigate("planning")
  }

  const renderScreen = () => {
    switch (screen) {
      case "welcome":
        return (
          <WelcomeScreen
            onGetStarted={() => navigate("signup")}
            onLogin={() => navigate("login")}
          />
        )

      case "signup":
        return (
          <SignUpScreen
            details={registrationDetails}
            onChange={setRegistrationDetails}
            onBack={() => navigate("welcome")}
            onContinue={() => navigate("signup-personalization")}
            onLogin={() => navigate("login")}
          />
        )

      case "signup-personalization":
        return (
          <RegistrationPersonalizationScreen
            preferences={registrationPreferences}
            onChange={setRegistrationPreferences}
            onBack={() => navigate("signup")}
            onCreate={handleCreateAccount}
          />
        )

      case "login":
        return (
          <LoginScreen
            onBack={() => navigate("welcome")}
            onSuccess={handleLoginSuccess}
            onSignUp={() => navigate("signup")}
            onForgotPassword={() => navigate("forgot-password")}
          />
        )

      case "forgot-password":
        return (
          <ForgotPasswordScreen
            onBack={() => navigate("login")}
            onBackToLogin={() => navigate("login")}
          />
        )

      case "signup-success":
        return (
          <SignUpSuccessScreen
            firstName={successName}
            onContinue={handleContinueFromSignUpSuccess}
          />
        )

      case "login-success":
        return (
          <LoginSuccessScreen
            firstName={successName}
            onContinue={handleContinueFromSuccess}
          />
        )

      case "home":
        return user ? (
          <HomeScreen
            initialMood={planningSession?.mood}
            onStartPlanning={() => navigate("mood-selection")}
            onRepeatPlan={handleRepeatPlan}
            onNavigate={handleGlobalNavigation}
          />
        ) : null

      case "saved":
        return user ? (
          <SavedActivitiesScreen
            onNavigate={handleGlobalNavigation}
            onPlan={handlePlanSaved}
          />
        ) : null

      case "history":
        return user ? (
          <HistoryScreen
            onNavigate={handleGlobalNavigation}
            onRepeatPlan={handleRepeatPlan}
          />
        ) : null

      case "profile":
        return user ? (
          <ProfileScreen
            onNavigate={handleGlobalNavigation}
            onAccessibility={() => navigate("accessibility")}
          />
        ) : null

      case "accessibility":
        return user ? (
          <AccessibilityScreen
            settings={accessibilitySettings}
            onChange={handleAccessibilityChange}
            onBack={() => navigate("profile")}
            onNavigate={handleGlobalNavigation}
          />
        ) : null

      case "mood-selection":
        return user ? (
          <MoodSelectionScreen
            initialMood={planningSession?.mood}
            onBack={() => navigate("home")}
            onContinue={handleStartPlanning}
          />
        ) : null

      case "planning":
        return user && planningSession ? (
          <PlanningScreen
            session={planningSession}
            onChange={setPlanningSession}
            onBack={() => navigate("mood-selection")}
            onContinue={(session) => {
              setPlanningSession(session)
              navigate("creating-plan")
            }}
          />
        ) : null

      case "creating-plan":
        return user && planningSession ? (
          <CreatingPlanScreen
            session={planningSession}
            onBack={() => navigate("planning")}
            onNavigate={handleGlobalNavigation}
          />
        ) : null

      default:
        return null
    }
  }

  return (
    <MobileShell>
      <div
        key={screen}
        className="absolute inset-0 animate-in fade-in duration-200"
        style={{ animationFillMode: "both" }}
      >
        {renderScreen()}
      </div>
    </MobileShell>
  )
}

function mapBudgetRange(
  budget: RepeatPlanContext["budget"],
): Pick<PlanningSession, "minimumBudget" | "maximumBudget"> {
  if (typeof budget === "number") {
    return {
      minimumBudget: 0,
      maximumBudget: Math.min(200, Math.max(0, budget)),
    }
  }
  if (typeof budget === "string") {
    const normalized = budget.toLowerCase()
    if (normalized === "free") {
      return { minimumBudget: 0, maximumBudget: 0 }
    }
    if (normalized === "flexible") {
      return { minimumBudget: 0, maximumBudget: 200 }
    }
    const values = budget
      .match(/\d+(?:\.\d+)?/g)
      ?.map(Number)
      .filter(Number.isFinite)
    if (values?.length) {
      const minimumBudget = Math.min(200, Math.max(0, values[0]))
      const maximumBudget = Math.min(
        200,
        Math.max(minimumBudget, values[1] ?? values[0]),
      )
      return { minimumBudget, maximumBudget }
    }
    return { minimumBudget: 0, maximumBudget: 50 }
  }
  if (budget) {
    const minimumBudget = Math.min(200, Math.max(0, budget.min ?? 0))
    const maximumBudget = Math.min(
      200,
      Math.max(minimumBudget, budget.max ?? 50),
    )
    return { minimumBudget, maximumBudget }
  }
  return { minimumBudget: 0, maximumBudget: 50 }
}

function mapDuration(
  duration: RepeatPlanContext["availableTime"],
): PlanningDuration | null {
  const legacyDuration = duration as DurationPreference & {
    max?: number
  } | undefined
  const minutes =
    typeof duration === "number"
      ? duration
      : (duration?.maxMinutes ?? legacyDuration?.max)
  if (minutes === undefined) return null
  if (minutes <= 60) return "under-1h"
  if (minutes <= 120) return "1-2h"
  if (minutes <= 240) return "2-4h"
  return "all-day"
}

function mapCompany(company?: string): PlanningCompany | null {
  if (!company) return null
  if (company === "partner" || company === "friends" || company === "family") {
    return company
  }
  return "alone"
}

function mapInterests(category?: string): PlanningInterest[] {
  const available: PlanningInterest[] = [
    "food-drinks",
    "outdoors",
    "culture",
    "entertainment",
    "wellness",
    "adventure",
    "creative",
    "something-new",
  ]
  return available.includes(category as PlanningInterest)
    ? [category as PlanningInterest]
    : []
}

function mapSavedBudget(
  saved: SavedActivity,
  activityCost?: { min: number; max: number },
): Pick<PlanningSession, "minimumBudget" | "maximumBudget"> {
  if (activityCost) {
    return {
      minimumBudget: Math.max(0, activityCost.min),
      maximumBudget: Math.min(
        200,
        Math.max(activityCost.min, activityCost.max),
      ),
    }
  }
  return mapBudgetRange(saved.estimatedCost)
}

function mapSavedDuration(
  saved: SavedActivity,
  activityDuration?: { min: number; max: number },
): PlanningDuration | null {
  if (activityDuration) {
    return mapDuration(activityDuration.max)
  }
  return mapDuration(saved.estimatedDuration)
}

function isPlanningInterest(value: string): value is PlanningInterest {
  return [
    "food-drinks",
    "outdoors",
    "culture",
    "entertainment",
    "wellness",
    "adventure",
    "creative",
    "something-new",
  ].includes(value)
}

export default function App() {
  return <AppInner />
}
