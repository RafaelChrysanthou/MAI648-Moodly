import React, { useState } from "react"
import { Button } from "../components/ui/Button"
import { Input, PasswordInput } from "../components/ui/Input"
import { Checkbox } from "../components/ui/Checkbox"
import { ErrorMessage } from "../components/ui/StatusMessage"
import { BackButton } from "../components/ui/BackButton"
import { emailExists } from "../store/authStore"
import { validateDateOfBirth } from "../utils/age"
import { RegistrationDetails } from "../types/auth"
import {
  getConfirmPasswordError,
  getPasswordValidationError,
} from "../utils/passwordValidation"
import {
  LegalDocument,
  LegalInformationModal,
} from "../components/legal/LegalInformationModal"

interface Props {
  details: RegistrationDetails
  onChange: (details: RegistrationDetails) => void
  onBack: () => void
  onContinue: () => void
  onLogin: () => void
}

interface FieldErrors {
  firstName?: string
  lastName?: string
  email?: string
  dateOfBirth?: string
  password?: string
  confirmPassword?: string
  terms?: string
}

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

export function SignUpScreen({
  details,
  onChange,
  onBack,
  onContinue,
  onLogin,
}: Props) {
  const [errors, setErrors] = useState<FieldErrors>({})
  const [globalError, setGlobalError] = useState("")
  const [loading, setLoading] = useState(false)
  const [legalDocument, setLegalDocument] = useState<LegalDocument | null>(null)

  function setField(
    key: Exclude<keyof RegistrationDetails, "termsAccepted">,
    value: string,
  ) {
    onChange({ ...details, [key]: value })
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }))
    if (globalError) setGlobalError("")
  }

  function validate(): boolean {
    const newErrors: FieldErrors = {}
    if (!details.firstName.trim())
      newErrors.firstName = "First name is required."
    if (!details.lastName.trim()) newErrors.lastName = "Last name is required."
    if (!details.email.trim()) {
      newErrors.email = "Email is required."
    } else if (!isValidEmail(details.email)) {
      newErrors.email = "Please enter a valid email address."
    }
    const dobError = validateDateOfBirth(details.dateOfBirth)
    if (dobError) newErrors.dateOfBirth = dobError
    const passwordError = getPasswordValidationError(details.password)

    if (passwordError) {
      newErrors.password = passwordError
    }

    const confirmPasswordError = getConfirmPasswordError(
      details.password,
      details.confirmPassword,
    )

    if (confirmPasswordError) {
      newErrors.confirmPassword = confirmPasswordError
    }
    if (!details.termsAccepted) {
      newErrors.terms = "You must accept the Terms & Conditions."
    }
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  async function handleSubmit() {
    if (!validate()) return
    setLoading(true)
    setGlobalError("")
    await new Promise((r) => setTimeout(r, 800))
    if (emailExists(details.email)) {
      const error = "An account with this email already exists."
      setGlobalError(error)
      setErrors((current) => ({ ...current, email: error }))
      setLoading(false)
      return
    }
    setLoading(false)
    onContinue()
  }

  return (
    <div className="signup-screen">
      {/* Editorial header */}
      <div className="signup-header">
        <BackButton onClick={onBack} />
        <div className="signup-heading">
          <span className="signup-eyebrow">YOUR MOODLY JOURNEY</span>
          <h1>Create your{"\n"}account</h1>
          <p>Join Moodly and discover activities made for you.</p>
        </div>
      </div>

      {/* Form */}
      <div className="signup-form-shell">
        <div className="signup-form">
          <div className="signup-name-grid">
            <Input
              label="First name"
              placeholder="Alex"
              value={details.firstName}
              onChange={(e) => setField("firstName", e.target.value)}
              error={errors.firstName}
              autoComplete="given-name"
              className={
                errors.firstName
                  ? "signup-input signup-input-error"
                  : "signup-input"
              }
            />
            <Input
              label="Last name"
              placeholder="Jordan"
              value={details.lastName}
              onChange={(e) => setField("lastName", e.target.value)}
              error={errors.lastName}
              autoComplete="family-name"
              className={
                errors.lastName
                  ? "signup-input signup-input-error"
                  : "signup-input"
              }
            />
          </div>

          <Input
            label="Email"
            placeholder="alex@example.com"
            type="email"
            value={details.email}
            onChange={(e) => setField("email", e.target.value)}
            error={errors.email}
            autoComplete="email"
            inputMode="email"
            className={
              errors.email ? "signup-input signup-input-error" : "signup-input"
            }
          />

          <Input
            label="Date of birth"
            type="date"
            value={details.dateOfBirth}
            onChange={(e) => setField("dateOfBirth", e.target.value)}
            error={errors.dateOfBirth}
            autoComplete="bday"
            className={
              errors.dateOfBirth
                ? "signup-input signup-input-error"
                : "signup-input"
            }
          />

          <PasswordInput
            label="Password"
            placeholder="Min. 8 characters"
            value={details.password}
            onChange={(e) => setField("password", e.target.value)}
            error={errors.password}
            autoComplete="new-password"
            className={
              errors.password
                ? "signup-input signup-input-error"
                : "signup-input"
            }
          />

          <PasswordInput
            label="Confirm password"
            placeholder="Repeat your password"
            value={details.confirmPassword}
            onChange={(e) => setField("confirmPassword", e.target.value)}
            error={errors.confirmPassword}
            autoComplete="new-password"
            className={
              errors.confirmPassword
                ? "signup-input signup-input-error"
                : "signup-input"
            }
          />

          {/* Terms */}
          <div className="signup-terms">
            <Checkbox
              id="terms"
              checked={details.termsAccepted}
              onChange={(e) => {
                onChange({ ...details, termsAccepted: e.target.checked })
                if (errors.terms) setErrors((e) => ({ ...e, terms: undefined }))
              }}
              error={errors.terms}
              label={
                <span>
                  I agree to the{" "}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      setLegalDocument("terms")
                    }}
                    className="signup-legal-link"
                  >
                    Terms & Conditions
                  </button>{" "}
                  and{" "}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      setLegalDocument("privacy")
                    }}
                    className="signup-legal-link"
                  >
                    Privacy Policy
                  </button>
                </span>
              }
            />
          </div>

          {globalError && !errors.email && (
            <ErrorMessage message={globalError} />
          )}

          <div className="signup-submit">
            <Button
              variant="primary"
              onClick={handleSubmit}
              loading={loading}
              disabled={loading}
              className="signup-create-button"
            >
              Continue
            </Button>
          </div>
        </div>

        {/* Footer */}
        <div className="signup-login-footer">
          <span>Already have an account?</span>
          <button onClick={onLogin} className="signup-login-link">
            Log In
          </button>
        </div>
      </div>
      {legalDocument && (
        <LegalInformationModal
          document={legalDocument}
          onClose={() => setLegalDocument(null)}
        />
      )}
    </div>
  )
}
