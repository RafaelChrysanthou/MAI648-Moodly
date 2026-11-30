import React from "react"
import {
  GlobalDestination,
  GlobalNavigation,
} from "../components/layout/GlobalNavigation"
import {
  AccessibilitySettings,
  TextSize,
} from "../store/accessibilitySettings"

interface AccessibilityScreenProps {
  settings: AccessibilitySettings
  onChange: (settings: AccessibilitySettings) => void
  onBack: () => void
  onNavigate: (destination: GlobalDestination) => void
}

const textSizeOptions: Array<{
  value: TextSize
  label: string
  detail: string
}> = [
  { value: "normal", label: "Normal", detail: "Standard" },
  { value: "large", label: "Large", detail: "More readable" },
  { value: "extra-large", label: "Extra Large", detail: "Largest" },
]

export function AccessibilityScreen({
  settings,
  onChange,
  onBack,
  onNavigate,
}: AccessibilityScreenProps) {
  return (
    <main className="accessibility-screen">
      <div className="accessibility-background" aria-hidden="true" />
      <div className="accessibility-scroll">
        <header className="accessibility-header">
          <button
            type="button"
            className="accessibility-back"
            onClick={onBack}
            aria-label="Back to Profile"
          >
            <ArrowBackIcon />
          </button>
          <span>Accessibility</span>
          <span className="accessibility-header-spacer" aria-hidden="true" />
        </header>

        <section className="accessibility-intro">
          <span className="profile-eyebrow">Your experience</span>
          <h1>Accessibility</h1>
          <p>Make Moodly work for you</p>
        </section>

        <section
          className="accessibility-card"
          aria-labelledby="text-size-heading"
        >
          <div className="accessibility-card-heading">
            <span className="accessibility-card-icon" aria-hidden="true">
              Aa
            </span>
            <div>
              <h2 id="text-size-heading">Text Size</h2>
              <p>Choose the size that feels most comfortable.</p>
            </div>
          </div>

          <div
            className="accessibility-size-options"
            role="radiogroup"
            aria-label="Text size"
          >
            {textSizeOptions.map((option) => {
              const selected = settings.textSize === option.value
              return (
                <button
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  className={selected ? "selected" : ""}
                  key={option.value}
                  onClick={() =>
                    onChange({ ...settings, textSize: option.value })
                  }
                >
                  <span>{option.label}</span>
                  <small>{option.detail}</small>
                  <span className="accessibility-radio" aria-hidden="true">
                    {selected && <span />}
                  </span>
                </button>
              )
            })}
          </div>

          <div className="accessibility-preview" aria-live="polite">
            <span>Live preview</span>
            <p>Plan a gentle moment just for you.</p>
            <small>This preview updates with your selected text size.</small>
          </div>
        </section>

        <section
          className="accessibility-card accessibility-voice-card"
          aria-labelledby="voice-navigation-heading"
        >
          <div className="accessibility-voice-row">
            <div>
              <span className="accessibility-card-icon" aria-hidden="true">
                <VoiceIcon />
              </span>
              <div>
                <h2 id="voice-navigation-heading">Voice Navigation</h2>
                <p>Explore a future hands-free experience.</p>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.voiceNavigation}
              aria-label="Voice Navigation"
              className={`accessibility-toggle ${
                settings.voiceNavigation ? "enabled" : ""
              }`}
              onClick={() =>
                onChange({
                  ...settings,
                  voiceNavigation: !settings.voiceNavigation,
                })
              }
            >
              <span />
            </button>
          </div>

          {settings.voiceNavigation && (
            <div className="accessibility-prototype-note" role="status">
              <InfoIcon />
              <p>
                Voice navigation is a prototype feature. Voice commands are not
                yet available.
              </p>
            </div>
          )}
        </section>

        <div className="accessibility-bottom-space" />
      </div>

      <GlobalNavigation activeDestination="profile" onNavigate={onNavigate} />
    </main>
  )
}

function ArrowBackIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <path d="m12.5 4.5-5.5 5.5 5.5 5.5" />
    </svg>
  )
}

function VoiceIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <rect x="7" y="3" width="6" height="10" rx="3" />
      <path d="M4.8 9.5a5.2 5.2 0 0 0 10.4 0M10 14.7V18M7.5 18h5" />
    </svg>
  )
}

function InfoIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <circle cx="10" cy="10" r="7.5" />
      <path d="M10 9v5M10 6.3h.01" />
    </svg>
  )
}
