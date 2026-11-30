export type TextSize = "normal" | "large" | "extra-large"

export interface AccessibilitySettings {
  textSize: TextSize
  voiceNavigation: boolean
}

const ACCESSIBILITY_SETTINGS_KEY = "moodly_accessibility_settings"

export const defaultAccessibilitySettings: AccessibilitySettings = {
  textSize: "normal",
  voiceNavigation: false,
}

export function loadAccessibilitySettings(): AccessibilitySettings {
  try {
    const stored = localStorage.getItem(ACCESSIBILITY_SETTINGS_KEY)
    if (!stored) return defaultAccessibilitySettings

    const parsed = JSON.parse(stored) as Partial<AccessibilitySettings>
    return {
      textSize: isTextSize(parsed.textSize) ? parsed.textSize : "normal",
      voiceNavigation: parsed.voiceNavigation === true,
    }
  } catch {
    return defaultAccessibilitySettings
  }
}

export function saveAccessibilitySettings(
  settings: AccessibilitySettings,
): void {
  localStorage.setItem(ACCESSIBILITY_SETTINGS_KEY, JSON.stringify(settings))
  applyAccessibilitySettings(settings)
}

export function applyAccessibilitySettings(
  settings: AccessibilitySettings,
): void {
  document.documentElement.dataset.textSize = settings.textSize
}

export function initializeAccessibilitySettings(): void {
  applyAccessibilitySettings(loadAccessibilitySettings())
}

function isTextSize(value: unknown): value is TextSize {
  return value === "normal" || value === "large" || value === "extra-large"
}
