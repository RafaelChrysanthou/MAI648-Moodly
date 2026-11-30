import React, { useEffect, useMemo, useState } from "react"
import { getAge, validateDateOfBirth } from "../utils/age"
import { updateAccountName } from "../store/authStore"
import { User } from "../types/auth"
import {
  GlobalDestination,
  GlobalNavigation,
} from "../components/layout/GlobalNavigation"
import { LegalInformationModal } from "../components/legal/LegalInformationModal"
import { useAuth } from "../contexts/AuthContext"
import {
  getActivityHistory,
  getPersonalizationProfile,
  getSavedActivities,
  getUserFeedback,
  getUserPreferences,
  updateUserPreferences,
} from "../store/userDataStore"
import {
  ActivityFeedback,
  ActivityHistoryEntry,
  PersonalizationProfile,
  SavedActivity,
  UserPreferences,
  ExperiencePreference,
  AccessibilityRequirement,
} from "../types/userData"

interface ProfileScreenProps {
  onNavigate: (destination: GlobalDestination) => void
  onAccessibility: () => void
}

interface ProfileData {
  history: ActivityHistoryEntry[]
  saved: SavedActivity[]
  feedback: ActivityFeedback[]
  preferences: UserPreferences
  profile: PersonalizationProfile
}

type InfoView = "personalization" | null

const interestOptions = [
  { value: "food-drinks", label: "Food & drinks" },
  { value: "outdoors", label: "Outdoors" },
  { value: "culture", label: "Culture" },
  { value: "entertainment", label: "Entertainment" },
  { value: "wellness", label: "Wellness" },
  { value: "adventure", label: "Adventure" },
  { value: "creative", label: "Creative" },
  { value: "something-new", label: "Something new" },
]

export function ProfileScreen({
  onNavigate,
  onAccessibility,
}: ProfileScreenProps) {
  const { user, logout, updateUser, removeAccount } = useAuth()
  const [data, setData] = useState<ProfileData>(() => loadProfileData())
  const [infoView, setInfoView] = useState<InfoView>(null)
  const [showLogoutConfirmation, setShowLogoutConfirmation] = useState(false)
  const [showPrivacyPolicy, setShowPrivacyPolicy] = useState(false)
  const [isEditingProfile, setIsEditingProfile] = useState(false)
  const [showDeleteConfirmation, setShowDeleteConfirmation] = useState(false)
  const [deletePassword, setDeletePassword] = useState("")
  const [deleteText, setDeleteText] = useState("")
  const [deleteError, setDeleteError] = useState("")

  useEffect(() => {
    setData(loadProfileData())
    setInfoView(null)
    setShowLogoutConfirmation(false)
    setShowPrivacyPolicy(false)
    setIsEditingProfile(false)
    setShowDeleteConfirmation(false)
    setDeletePassword("")
    setDeleteText("")
    setDeleteError("")
  }, [user?.id])

  const acceptedHistory = useMemo(
    () => data.history.filter((entry) => entry.selected),
    [data.history],
  )
  const insights = useMemo(
    () =>
      buildLearnedInsights(
        acceptedHistory,
        data.saved,
        data.feedback,
        data.profile,
      ),
    [acceptedHistory, data.saved, data.feedback, data.profile],
  )

  if (!user) return null

  const initials =
    `${user.firstName[0] ?? ""}${user.lastName[0] ?? ""}`.toUpperCase()
  const fullName = [user.firstName, user.lastName].filter(Boolean).join(" ")
  const lovedCount = data.profile.likedActivityIds.length

  return (
    <main className="profile-screen">
      <div className="profile-background" aria-hidden="true" />
      <div className="profile-scroll">
        <header className="profile-header">
          <div className="profile-brand">
            <span aria-hidden="true">✦</span>
            <span>Moodly</span>
          </div>
          <span className="profile-header-label">Profile</span>
        </header>

        <section className="profile-identity">
          <span className="profile-eyebrow">Your Moodly</span>
          <h1>Your space, {user.firstName}</h1>
          <p>A little more personal every time you use Moodly.</p>
          <div className="profile-person">
            <span className="profile-avatar" aria-hidden="true">
              {initials}
            </span>
            <span>
              <strong>{fullName || user.email}</strong>
              <small>{user.email}</small>
              <small>Age: {getAge(user.dateOfBirth) ?? "Not provided"}</small>
            </span>
          </div>
        </section>

        <section
          className="profile-activity"
          aria-labelledby="profile-activity-heading"
        >
          <div className="profile-section-heading">
            <div>
              <span>At a glance</span>
              <h2 id="profile-activity-heading">Your Moodly</h2>
            </div>
          </div>
          <div className="profile-stats">
            <Stat value={acceptedHistory.length} label="Plans" />
            <Stat value={data.saved.length} label="Saved" />
            <Stat value={lovedCount} label="Loved" />
          </div>
        </section>

        <section
          className="profile-learning"
          aria-labelledby="profile-learning-heading"
        >
          <div className="profile-section-heading">
            <div>
              <span>Personalization</span>
              <h2 id="profile-learning-heading">What Moodly has learned</h2>
            </div>
          </div>
          <p className="profile-section-copy">
            Built from the choices and feedback you've shared.
          </p>

          {insights.length > 0 ? (
            <div className="profile-insights">
              {insights.map((insight) => (
                <div key={insight}>
                  <StarIcon />
                  <p>{insight}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="profile-learning-empty">
              <StarIcon />
              <div>
                <strong>Moodly is still getting to know you</strong>
                <p>
                  Your choices, saves and feedback will gradually shape your
                  recommendations.
                </p>
              </div>
            </div>
          )}
        </section>

        <section
          className="profile-preferences"
          aria-labelledby="profile-preferences-heading"
        >
          <div className="profile-section-heading">
            <div>
              <span>Explicit preferences</span>
              <h2 id="profile-preferences-heading">Interests & preferences</h2>
            </div>
          </div>
          <p className="profile-section-copy">
            These are choices you control directly.
          </p>
          <div className="profile-interest-list">
            {interestOptions.map((option) => {
              const selected = data.preferences.interests.includes(option.value)
              return (
                <button
                  type="button"
                  key={option.value}
                  className={selected ? "selected" : ""}
                  disabled
                  aria-pressed={selected}
                >
                  {option.label}
                  {selected && <CheckIcon />}
                </button>
              )
            })}
          </div>
          <p className="profile-preference-note">
            Learned patterns stay separate and never become selected interests
            without you choosing them.
          </p>
        </section>

        <section
          className="profile-settings"
          aria-label="Personalization and privacy"
        >
          <h2>Accessibility</h2>
          <button
            type="button"
            className="profile-row"
            onClick={onAccessibility}
          >
            <span className="profile-row-icon">
              <AccessibilityIcon />
            </span>
            <span>
              <strong>Accessibility Settings</strong>
              <small>Text size and voice navigation</small>
            </span>
            <ArrowIcon />
          </button>

          <h2>Personalization</h2>
          <button
            type="button"
            className="profile-row"
            onClick={() => setInfoView("personalization")}
          >
            <span className="profile-row-icon">
              <SparkIcon />
            </span>
            <span>
              <strong>How Moodly personalizes your plans</strong>
              <small>Understand what shapes your suggestions</small>
            </span>
            <ArrowIcon />
          </button>

          <h2>Privacy</h2>
          <button
            type="button"
            className="profile-row"
            onClick={() => setShowPrivacyPolicy(true)}
          >
            <span className="profile-row-icon">
              <ShieldIcon />
            </span>
            <span>
              <strong>Privacy Policy</strong>
              <small>How this prototype handles your information</small>
            </span>
            <ArrowIcon />
          </button>
        </section>

        <section
          className="profile-account"
          aria-labelledby="profile-account-heading"
        >
          <div className="profile-section-heading">
            <div>
              <span>Account</span>
              <h2 id="profile-account-heading">Your account</h2>
            </div>
          </div>
          <button
            type="button"
            className="profile-row"
            onClick={() => setIsEditingProfile(true)}
          >
            <span className="profile-row-icon">
              <EditIcon />
            </span>
            <span>
              <strong>Edit Profile</strong>
              <small>Personal information & preferences</small>
            </span>
            <ArrowIcon />
          </button>

          <div className="profile-account-email">
            <span>Email</span>
            <strong>{user.email}</strong>
          </div>
          <button
            type="button"
            className="profile-row"
            style={{ color: "#A04454" }}
            onClick={() => {
              setDeletePassword("")
              setDeleteText("")
              setDeleteError("")
              setShowDeleteConfirmation(true)
            }}
          >
            <span className="profile-row-icon">
              <ShieldIcon />
            </span>
            <span>
              <strong>Delete Account</strong>
              <small>Permanently remove your account and personal data</small>
            </span>
            <ArrowIcon />
          </button>
          <button
            type="button"
            className="profile-logout"
            onClick={() => setShowLogoutConfirmation(true)}
          >
            <LogoutIcon />
            Log out
          </button>
        </section>

        <div className="profile-bottom-space" />
      </div>

      <GlobalNavigation activeDestination="profile" onNavigate={onNavigate} />

      {isEditingProfile && (
        <EditProfilePanel
          user={user}
          preferences={data.preferences}
          onCancel={() => setIsEditingProfile(false)}
          onSaved={(updatedPreferences) => {
            setData((current) => ({
              ...current,
              preferences: updatedPreferences,
              profile: getPersonalizationProfile(),
            }))
            setIsEditingProfile(false)
          }}
          updateUser={updateUser}
        />
      )}

      {infoView && (
        <InfoSheet view={infoView} onClose={() => setInfoView(null)} />
      )}

      {showPrivacyPolicy && (
        <LegalInformationModal
          document="privacy"
          onClose={() => setShowPrivacyPolicy(false)}
        />
      )}

      {showDeleteConfirmation && (
        <div
          className="profile-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-account-title"
        >
          <button
            type="button"
            className="profile-overlay-dismiss"
            aria-label="Cancel account deletion"
            onClick={() => setShowDeleteConfirmation(false)}
          />
          <div
            className="profile-dialog"
            style={{ maxHeight: "85vh", overflowY: "auto" }}
          >
            <span className="profile-dialog-icon">
              <ShieldIcon />
            </span>
            <h2 id="delete-account-title">Delete your account?</h2>
            <p>
              This permanently removes your account, saved activities, history,
              feedback and preferences from this browser. This cannot be undone.
            </p>
            <label
              style={{ display: "block", textAlign: "left", marginBottom: 12 }}
            >
              <span style={{ display: "block", marginBottom: 6 }}>
                Your password
              </span>
              <input
                type="password"
                autoComplete="current-password"
                value={deletePassword}
                onChange={(event) => {
                  setDeletePassword(event.target.value)
                  setDeleteError("")
                }}
                style={{
                  width: "100%",
                  padding: 12,
                  borderRadius: 12,
                  border: "1px solid #d8cfe3",
                }}
              />
            </label>
            <label
              style={{ display: "block", textAlign: "left", marginBottom: 12 }}
            >
              <span style={{ display: "block", marginBottom: 6 }}>
                Type DELETE to confirm
              </span>
              <input
                type="text"
                value={deleteText}
                autoComplete="off"
                onChange={(event) => {
                  setDeleteText(event.target.value)
                  setDeleteError("")
                }}
                style={{
                  width: "100%",
                  padding: 12,
                  borderRadius: 12,
                  border: "1px solid #d8cfe3",
                }}
              />
            </label>
            {deleteError && (
              <p role="alert" style={{ color: "#A04454" }}>
                {deleteError}
              </p>
            )}
            <div>
              <button
                type="button"
                onClick={() => setShowDeleteConfirmation(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!deletePassword || deleteText !== "DELETE"}
                style={{
                  background: "#A04454",
                  color: "white",
                  opacity: !deletePassword || deleteText !== "DELETE" ? 0.5 : 1,
                }}
                onClick={() => {
                  try {
                    removeAccount(deletePassword)
                  } catch (error) {
                    setDeleteError(
                      error instanceof Error
                        ? error.message
                        : "Unable to delete account.",
                    )
                  }
                }}
              >
                Permanently delete
              </button>
            </div>
          </div>
        </div>
      )}

      {showLogoutConfirmation && (
        <div
          className="profile-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="logout-dialog-title"
        >
          <button
            type="button"
            className="profile-overlay-dismiss"
            onClick={() => setShowLogoutConfirmation(false)}
            aria-label="Cancel logout"
          />
          <div className="profile-dialog">
            <span className="profile-dialog-icon">
              <LogoutIcon />
            </span>
            <h2 id="logout-dialog-title">Log out of Moodly?</h2>
            <p>
              Your saved ideas and personal history will still be here when you
              return.
            </p>
            <div>
              <button
                type="button"
                onClick={() => setShowLogoutConfirmation(false)}
              >
                Cancel
              </button>
              <button type="button" onClick={logout}>
                Log out
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}

const experienceOptions: { value: ExperiencePreference; label: string }[] = [
  { value: "relaxing", label: "Relaxing" },
  { value: "fun", label: "Fun & energetic" },
  { value: "social", label: "Social" },
  { value: "cozy", label: "Cozy" },
  { value: "creative", label: "Creative" },
  { value: "discovery", label: "Exploring" },
]
const companyOptions = [
  { value: "alone", label: "By myself" },
  { value: "partner", label: "Partner" },
  { value: "friends", label: "Friends" },
  { value: "family", label: "Family" },
  { value: "depends", label: "It depends" },
]
const accessibilityOptions: {
  value: AccessibilityRequirement
  label: string
}[] = [
  { value: "step-free", label: "Step-free / wheelchair access" },
  { value: "minimal-walking", label: "Minimal walking" },
  { value: "quieter-environments", label: "Quieter environments" },
]

function EditProfilePanel({
  user,
  preferences,
  onCancel,
  onSaved,
  updateUser,
}: {
  user: User
  preferences: UserPreferences
  onCancel: () => void
  onSaved: (preferences: UserPreferences) => void
  updateUser: (user: User) => void
}) {
  const [first, setFirst] = useState(user.firstName)
  const [last, setLast] = useState(user.lastName)
  const [dateOfBirth, setDateOfBirth] = useState(user.dateOfBirth ?? "")
  const [interests, setInterests] = useState<string[]>([
    ...preferences.interests,
  ])
  const [company, setCompany] = useState<string[]>([
    ...preferences.preferredCompany,
  ])
  const [experiences, setExperiences] = useState<ExperiencePreference[]>([
    ...preferences.preferredExperienceTypes,
  ])
  const existingAccess = preferences.accessibilityPreferences
  const [access, setAccess] = useState<AccessibilityRequirement[]>([
    ...(existingAccess?.requirements ?? []),
  ])
  const [other, setOther] = useState(existingAccess?.otherRequirements ?? "")
  const [preferNot, setPreferNot] = useState(
    existingAccess?.preferNotToSpecify ?? false,
  )
  const [error, setError] = useState("")
  const [saving, setSaving] = useState(false)
  const toggle = <T extends string,>(
    values: T[],
    value: T,
    set: (values: T[]) => void,
  ) => {
    set(
      values.includes(value)
        ? values.filter((item) => item !== value)
        : [...values, value],
    )
  }
  const save = () => {
    if (saving) return
    if (!first.trim() || !last.trim()) {
      setError("First and last name are required.")
      return
    }
    if (dateOfBirth && validateDateOfBirth(dateOfBirth)) {
      setError(validateDateOfBirth(dateOfBirth)!)
      return
    }
    setSaving(true)
    setError("")
    try {
      // Persist the name first; preferences are stored in the current user's data record.
      const updated = updateAccountName(user.id, first, last, dateOfBirth)
      const updatedPreferences = updateUserPreferences({
        interests,
        preferredCompany: company,
        preferredExperienceTypes: experiences,
        accessibilityPreferences: preferNot
          ? {
              requirements: [],
              otherRequirements: "",
              preferNotToSpecify: true,
              constraintMode: "required",
              suitabilityStatus: "unverified",
            }
          : {
              requirements: access,
              otherRequirements: other.trim(),
              preferNotToSpecify: false,
              constraintMode: "required",
              suitabilityStatus: "unverified",
            },
      })
      updateUser(updated)
      onSaved(updatedPreferences)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save changes.")
    } finally {
      setSaving(false)
    }
  }
  const chip = (label: string, selected: boolean, onClick: () => void) => (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      style={{
        padding: "10px 14px",
        borderRadius: 24,
        border: selected ? "1px solid #7857ae" : "1px solid #ded6e4",
        background: selected ? "#eee5fa" : "#fff",
        color: "#35283d",
        fontSize: "calc(13px + var(--moodly-text-increase))",
        cursor: "pointer",
      }}
    >
      {selected ? "✓ " : ""}
      {label}
    </button>
  )
  const field: React.CSSProperties = {
    width: "100%",
    boxSizing: "border-box",
    padding: "13px 15px",
    border: "1px solid #ddd4e1",
    borderRadius: 14,
    background: "#fff",
    color: "#302537",
    fontSize: "calc(15px + var(--moodly-text-increase))",
  }
  const heading: React.CSSProperties = {
    fontSize: "calc(17px + var(--moodly-text-increase))",
    fontWeight: 600,
    margin: "22px 0 12px",
    color: "#32243c",
  }
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-profile-title"
      style={{
        position: "absolute",
        inset: 0,
        zIndex: 80,
        background: "#f9f6f7",
        display: "flex",
        flexDirection: "column",
        color: "#302537",
      }}
    >
      <div
        style={{
          padding: "18px 22px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderBottom: "1px solid #e9e1e8",
        }}
      >
        <button
          type="button"
          onClick={onCancel}
          style={{
            background: "none",
            border: 0,
            color: "#6e5288",
            fontSize: "calc(14px + var(--moodly-text-increase))",
            cursor: "pointer",
          }}
        >
          ← Back
        </button>
        <strong
          style={{ fontSize: "calc(14px + var(--moodly-text-increase))" }}
        >
          Edit Profile
        </strong>
        <span style={{ width: 42 }} />
      </div>
      <div style={{ overflowY: "auto", flex: 1, padding: "25px 24px 45px" }}>
        <span className="profile-eyebrow">YOUR MOODLY</span>
        <h1
          id="edit-profile-title"
          style={{
            fontFamily: "'Playfair Display', Georgia, serif",
            fontSize: "calc(32px + var(--moodly-text-increase))",
            margin: "8px 0",
          }}
        >
          Make it yours.
        </h1>
        <p
          style={{
            fontSize: "calc(13px + var(--moodly-text-increase))",
            color: "#796e7e",
            lineHeight: 1.6,
          }}
        >
          Update your details and the experiences you love.
        </p>
        <h2 style={heading}>Personal information</h2>
        <div style={{ display: "grid", gap: 12 }}>
          <label
            style={{
              display: "grid",
              gap: 6,
              fontSize: "calc(12px + var(--moodly-text-increase))",
            }}
          >
            First name
            <input
              style={field}
              value={first}
              maxLength={60}
              onChange={(e) => setFirst(e.target.value)}
            />
          </label>
          <label
            style={{
              display: "grid",
              gap: 6,
              fontSize: "calc(12px + var(--moodly-text-increase))",
            }}
          >
            Last name
            <input
              style={field}
              value={last}
              maxLength={60}
              onChange={(e) => setLast(e.target.value)}
            />
          </label>
          <label
            style={{
              display: "grid",
              gap: 6,
              fontSize: "calc(12px + var(--moodly-text-increase))",
            }}
          >
            Date of birth
            <input
              type="date"
              style={field}
              value={dateOfBirth}
              onChange={(e) => setDateOfBirth(e.target.value)}
            />
          </label>
          <label
            style={{
              display: "grid",
              gap: 6,
              fontSize: "calc(12px + var(--moodly-text-increase))",
            }}
          >
            Email
            <input
              style={{ ...field, background: "#f0edf0" }}
              value={user.email}
              disabled
            />
          </label>
        </div>
        <h2 style={heading}>Your interests</h2>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {interestOptions.map((o) => (
            <React.Fragment key={o.value}>
              {chip(o.label, interests.includes(o.value), () =>
                toggle(interests, o.value, setInterests),
              )}
            </React.Fragment>
          ))}
        </div>
        <h2 style={heading}>Preferred experiences</h2>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {experienceOptions.map((o) => (
            <React.Fragment key={o.value}>
              {chip(o.label, experiences.includes(o.value), () =>
                toggle(experiences, o.value, setExperiences),
              )}
            </React.Fragment>
          ))}
        </div>
        <h2 style={heading}>Preferred company</h2>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {companyOptions.map((o) => (
            <React.Fragment key={o.value}>
              {chip(o.label, company.includes(o.value), () =>
                toggle(company, o.value, setCompany),
              )}
            </React.Fragment>
          ))}
        </div>
        <h2 style={heading}>
          Accessibility preferences{" "}
          <span
            style={{
              fontSize: "calc(12px + var(--moodly-text-increase))",
              fontWeight: 400,
            }}
          >
            (optional)
          </span>
        </h2>
        <p
          style={{
            fontSize: "calc(12px + var(--moodly-text-increase))",
            lineHeight: 1.6,
            color: "#796e7e",
          }}
        >
          We will consider your requirements when planning. Accessibility must
          be verified before an activity can be presented as suitable.
        </p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {accessibilityOptions.map((o) => (
            <React.Fragment key={o.value}>
              {chip(o.label, !preferNot && access.includes(o.value), () => {
                setPreferNot(false)
                toggle(access, o.value, setAccess)
              })}
            </React.Fragment>
          ))}
          {chip("Prefer not to specify", preferNot, () => {
            setPreferNot(!preferNot)
            setAccess([])
            setOther("")
          })}
        </div>
        {!preferNot && (
          <label
            style={{
              display: "grid",
              gap: 6,
              fontSize: "calc(12px + var(--moodly-text-increase))",
              marginTop: 14,
            }}
          >
            Other requirements (optional)
            <textarea
              style={{ ...field, minHeight: 80, resize: "vertical" }}
              value={other}
              maxLength={500}
              onChange={(e) => setOther(e.target.value)}
            />
          </label>
        )}
        {error && (
          <p
            role="alert"
            style={{
              color: "#ad3451",
              fontSize: "calc(13px + var(--moodly-text-increase))",
            }}
          >
            {error}
          </p>
        )}
        <div style={{ display: "grid", gap: 10, marginTop: 28 }}>
          <button
            type="button"
            disabled={saving}
            onClick={save}
            style={{
              border: 0,
              borderRadius: 16,
              padding: 15,
              background: "#7352aa",
              color: "white",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
          <button
            type="button"
            onClick={onCancel}
            style={{
              border: "1px solid #e3dbe5",
              borderRadius: 16,
              padding: 14,
              background: "white",
              color: "#5e4b69",
              cursor: "pointer",
            }}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  )
}

function EditIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <path
        d="M12.5 4.5 15.5 7.5M4 16l3.5-.7L16 6.8a2.1 2.1 0 0 0-3-3L4.5 12.3 4 16Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function AccessibilityIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <circle cx="10" cy="4" r="1.7" />
      <path d="M4.2 7.2c3.5 1.4 8.1 1.4 11.6 0M10 8.5v7M10 11l-3.2 5M10 11l3.2 5" />
    </svg>
  )
}

function InfoSheet({
  view,
  onClose,
}: {
  view: Exclude<InfoView, null>
  onClose: () => void
}) {
  return (
    <div
      className="profile-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-info-title"
    >
      <button
        type="button"
        className="profile-overlay-dismiss"
        onClick={onClose}
        aria-label="Close information"
      />
      <div className="profile-info-sheet">
        <span className="profile-dialog-icon">
          <SparkIcon />
        </span>
        <span className="profile-eyebrow">Personalization</span>
        <h2 id="profile-info-title">How Moodly learns with you</h2>
        <p>
          Moodly uses the plans you choose, ideas you save and feedback you
          share to make future suggestions more relevant. What you ask for today
          always remains the strongest signal.
        </p>
        <button type="button" onClick={onClose}>
          Got it
        </button>
      </div>
    </div>
  )
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <div>
      <strong>{value}</strong>
      <span>{label}</span>
    </div>
  )
}

function loadProfileData(): ProfileData {
  return {
    history: getActivityHistory(),
    saved: getSavedActivities(),
    feedback: getUserFeedback(),
    preferences: getUserPreferences(),
    profile: getPersonalizationProfile(),
  }
}

function buildLearnedInsights(
  history: ActivityHistoryEntry[],
  saved: SavedActivity[],
  feedback: ActivityFeedback[],
  profile: PersonalizationProfile,
): string[] {
  const insights: string[] = []
  const repeatedMood = mostFrequent(
    history.map((entry) => entry.selectedMood),
    2,
  )
  if (repeatedMood) {
    insights.push(`You often choose ${capitalize(repeatedMood)} plans`)
  }

  const likedFeedback = feedback.filter((entry) =>
    entry.signals.includes("liked"),
  )
  const likedCategory = mostFrequent(
    likedFeedback.map((entry) => entry.activityCategory),
    2,
  )
  if (likedCategory) {
    insights.push(
      `${capitalizeCategory(likedCategory)} activities seem to work well for you`,
    )
  }

  const dislikedCategory = mostFrequent(
    feedback
      .filter((entry) => entry.signals.includes("disliked"))
      .map((entry) => entry.activityCategory),
    2,
  )
  if (dislikedCategory) {
    insights.push(
      `You've passed on ${capitalizeCategory(dislikedCategory).toLowerCase()} ideas more than once`,
    )
  }

  const company = mostFrequent(
    history.map((entry) => entry.company),
    2,
  )
  if (company) {
    insights.push(`You often plan ${companyPhrase(company)}`)
  }

  const savedCategory = mostFrequent(
    saved.map((entry) => entry.category),
    2,
  )
  if (savedCategory) {
    insights.push(
      `You frequently save ${capitalizeCategory(savedCategory).toLowerCase()} ideas`,
    )
  }

  if (
    history.length >= 2 &&
    history.filter((entry) => getBudgetMaximum(entry.budget) <= 25).length /
      history.length >=
      0.66
  ) {
    insights.push("You tend to choose lower-cost plans")
  }

  const refinementLabels: Array<[keyof PersonalizationProfile["feedbackCounts"], string]> =
    [
      ["moreRelaxing", "You often ask for more relaxing ideas"],
      ["moreFun", "You often ask for more playful ideas"],
      ["moreSocial", "You often ask for more social ideas"],
      ["moreAffordable", "Affordability often matters in your refinements"],
    ]
  const repeatedRefinement = refinementLabels.find(
    ([signal]) => (profile.feedbackCounts[signal] ?? 0) >= 2,
  )
  if (repeatedRefinement) insights.push(repeatedRefinement[1])

  return insights.slice(0, 4)
}

function mostFrequent(
  values: Array<string | undefined>,
  minimum: number,
): string | null {
  const counts = new Map<string, number>()
  for (const value of values) {
    if (value) counts.set(value, (counts.get(value) ?? 0) + 1)
  }
  const ranked = [...counts.entries()].sort((a, b) => b[1] - a[1])
  return ranked[0] && ranked[0][1] >= minimum ? ranked[0][0] : null
}

function getBudgetMaximum(budget: ActivityHistoryEntry["budget"]): number {
  if (budget === undefined) return Number.POSITIVE_INFINITY
  if (typeof budget === "number") return budget
  if (typeof budget === "string") {
    return budget.toLowerCase() === "free" ? 0 : Number.POSITIVE_INFINITY
  }
  return budget.max ?? Number.POSITIVE_INFINITY
}

function companyPhrase(company: string): string {
  const labels: Record<string, string> = {
    alone: "for time on your own",
    partner: "with your partner",
    friends: "with friends",
    family: "with family",
  }
  return labels[company] ?? `with ${company}`
}

function capitalize(value: string): string {
  return value
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase())
}

function capitalizeCategory(value: string): string {
  const labels: Record<string, string> = {
    "food-drinks": "Food & drinks",
    outdoors: "Outdoor",
    entertainment: "Entertainment",
    wellness: "Wellness",
    adventure: "Adventure",
    creative: "Creative",
    culture: "Cultural",
  }
  return labels[value] ?? capitalize(value)
}

function StarIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2.7c.5 5.8 3.5 8.8 9.3 9.3-5.8.5-8.8 3.5-9.3 9.3C11.5 15.5 8.5 12.5 2.7 12c5.8-.5 8.8-3.5 9.3-9.3Z" />
    </svg>
  )
}
function SparkIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <path d="M10 2c.5 4.8 3.2 7.5 8 8-4.8.5-7.5 3.2-8 8-.5-4.8-3.2-7.5-8-8 4.8-.5 7.5-3.2 8-8Z" />
    </svg>
  )
}
function CheckIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <path d="m5 10.3 3.2 3.2 6.8-7" />
    </svg>
  )
}
function ArrowIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <path d="M4 10h12M12 6l4 4-4 4" />
    </svg>
  )
}
function ShieldIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <path d="M10 2.5 16 5v4.5c0 3.8-2 6.4-6 8-4-1.6-6-4.2-6-8V5l6-2.5Z" />
      <path d="m7.2 10 1.8 1.8 3.8-4" />
    </svg>
  )
}
function LogoutIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <path d="M8 4H4.5v12H8M12.5 6.5 16 10l-3.5 3.5M7 10h9" />
    </svg>
  )
}
