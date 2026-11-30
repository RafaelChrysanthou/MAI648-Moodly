import React, { useState } from 'react';
import { BackButton } from '../components/ui/BackButton';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { ErrorMessage } from '../components/ui/StatusMessage';
import { PlanningInterest } from '../types/planning';
import {
  AccessibilityRequirement,
  ExperiencePreference,
} from '../types/userData';

export interface RegistrationPreferencesDraft {
  interests: PlanningInterest[];
  experienceTypes: ExperiencePreference[];
  preferredCompany: string[];
  accessibilityRequirements: AccessibilityRequirement[];
  otherAccessibilityRequirements: string;
  preferNotToSpecifyAccessibility: boolean;
}

export function createEmptyRegistrationPreferences(): RegistrationPreferencesDraft {
  return {
    interests: [],
    experienceTypes: [],
    preferredCompany: [],
    accessibilityRequirements: [],
    otherAccessibilityRequirements: '',
    preferNotToSpecifyAccessibility: false,
  };
}

interface Props {
  preferences: RegistrationPreferencesDraft;
  onChange: (preferences: RegistrationPreferencesDraft) => void;
  onBack: () => void;
  onCreate: (
    preferences: RegistrationPreferencesDraft
  ) => { success: true } | { success: false; error: string };
}

const interestOptions: Array<{ value: PlanningInterest; label: string }> = [
  { value: 'food-drinks', label: 'Food & drinks' },
  { value: 'outdoors', label: 'Outdoors' },
  { value: 'culture', label: 'Culture' },
  { value: 'entertainment', label: 'Entertainment' },
  { value: 'wellness', label: 'Wellness' },
  { value: 'adventure', label: 'Adventure' },
  { value: 'creative', label: 'Creative activities' },
  { value: 'something-new', label: 'Something new' },
];

const experienceOptions: Array<{
  value: ExperiencePreference;
  label: string;
}> = [
  { value: 'relaxing', label: 'Relaxing' },
  { value: 'fun', label: 'Fun & energetic' },
  { value: 'social', label: 'Social' },
  { value: 'cozy', label: 'Romantic' },
  { value: 'creative', label: 'Creative' },
  { value: 'discovery', label: 'Exploring new places' },
];

const companyOptions = [
  { value: 'alone', label: 'By myself' },
  { value: 'partner', label: 'Partner' },
  { value: 'friends', label: 'Friends' },
  { value: 'family', label: 'Family' },
  { value: 'depends', label: 'It depends' },
];

const accessibilityOptions: Array<{
  value: AccessibilityRequirement;
  label: string;
}> = [
  {
    value: 'step-free',
    label: 'Step-free / wheelchair-accessible access',
  },
  { value: 'minimal-walking', label: 'Prefer minimal walking' },
  { value: 'quieter-environments', label: 'Prefer quieter environments' },
];

export function RegistrationPersonalizationScreen({
  preferences,
  onChange,
  onBack,
  onCreate,
}: Props) {
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');

  function toggle<T extends string>(key: keyof RegistrationPreferencesDraft, value: T) {
    const current = preferences[key] as T[];
    onChange({
      ...preferences,
      [key]: current.includes(value)
        ? current.filter((item) => item !== value)
        : [...current, value],
    });
    setError('');
  }

  function toggleAccessibility(value: AccessibilityRequirement) {
    onChange({
      ...preferences,
      accessibilityRequirements: preferences.accessibilityRequirements.includes(value)
        ? preferences.accessibilityRequirements.filter((item) => item !== value)
        : [...preferences.accessibilityRequirements, value],
      preferNotToSpecifyAccessibility: false,
    });
    setError('');
  }

  function toggleCompany(value: string) {
    const preferredCompany =
      value === 'depends'
        ? preferences.preferredCompany.includes('depends')
          ? []
          : ['depends']
        : preferences.preferredCompany.includes(value)
          ? preferences.preferredCompany.filter((item) => item !== value)
          : [
              ...preferences.preferredCompany.filter(
                (item) => item !== 'depends'
              ),
              value,
            ];
    onChange({ ...preferences, preferredCompany });
    setError('');
  }

  function preferNotToSpecify() {
    onChange({
      ...preferences,
      accessibilityRequirements: [],
      otherAccessibilityRequirements: '',
      preferNotToSpecifyAccessibility:
        !preferences.preferNotToSpecifyAccessibility,
    });
    setError('');
  }

  function skipAccessibility() {
    onChange({
      ...preferences,
      accessibilityRequirements: [],
      otherAccessibilityRequirements: '',
      preferNotToSpecifyAccessibility: false,
    });
  }

  function submit(nextPreferences = preferences) {
    if (creating) return;
    setCreating(true);
    setError('');
    const result = onCreate(nextPreferences);
    if (!result.success) {
      setError(result.error);
      setCreating(false);
    }
  }

  const emptyPreferences = createEmptyRegistrationPreferences();

  return (
    <div className="registration-personalization-screen">
      <div className="registration-personalization-backdrop" />
      <header className="registration-personalization-header">
        <BackButton onClick={onBack} />
        <div>
          <span className="registration-personalization-eyebrow">
            LET&apos;S GET TO KNOW YOU
          </span>
          <h1>A little about you.</h1>
          <p>
            The more we know about what you enjoy, the more personal your
            Moodly experience can become.
          </p>
        </div>
      </header>

      <main className="registration-personalization-content">
        <PreferenceSection
          eyebrow="YOUR INTERESTS"
          title="What do you enjoy?"
          description="Choose as many as feel like you. You can leave this blank."
          options={interestOptions}
          selected={preferences.interests}
          onToggle={(value) => toggle('interests', value)}
        />

        <PreferenceSection
          eyebrow="YOUR STYLE"
          title="What kind of experiences do you usually prefer?"
          description="These are long-term preferences, not how you feel today."
          options={experienceOptions}
          selected={preferences.experienceTypes}
          onToggle={(value) => toggle('experienceTypes', value)}
        />

        <PreferenceSection
          eyebrow="YOUR COMPANY"
          title="Who do you usually spend your free time with?"
          description="Select any that fit. Your choice will never override a future plan."
          options={companyOptions}
          selected={preferences.preferredCompany}
          onToggle={toggleCompany}
        />

        <section
          className="registration-preference-card registration-accessibility-card"
          aria-labelledby="registration-accessibility-title"
        >
          <div className="registration-preference-heading">
            <div>
              <span>OPTIONAL</span>
              <h2 id="registration-accessibility-title">
                Accessibility preferences
              </h2>
            </div>
            <button
              type="button"
              className="registration-skip-section"
              onClick={skipAccessibility}
            >
              Skip
            </button>
          </div>
          <p>
            Are there any accessibility features you would like Moodly to
            consider when suggesting activities?
          </p>
          <div
            className="registration-chip-list registration-chip-list-stacked"
            role="group"
            aria-label="Accessibility preferences"
          >
            {accessibilityOptions.map((option) => (
              <PreferenceChip
                key={option.value}
                label={option.label}
                selected={preferences.accessibilityRequirements.includes(
                  option.value
                )}
                onClick={() => toggleAccessibility(option.value)}
              />
            ))}
            <PreferenceChip
              label="Prefer not to specify"
              selected={preferences.preferNotToSpecifyAccessibility}
              onClick={preferNotToSpecify}
            />
          </div>
          <div className="registration-other-accessibility">
            <Input
              label="Other accessibility requirements (optional)"
              placeholder="Share only what you would like us to consider"
              value={preferences.otherAccessibilityRequirements}
              disabled={preferences.preferNotToSpecifyAccessibility}
              onChange={(event) => {
                onChange({
                  ...preferences,
                  otherAccessibilityRequirements: event.target.value,
                  preferNotToSpecifyAccessibility: false,
                });
                setError('');
              }}
              className="registration-accessibility-input"
            />
          </div>
          <p className="registration-accessibility-note">
            Activity accessibility details are not yet verified. Moodly will
            preserve what you share as a suitability requirement, never as an
            accessibility guarantee.
          </p>
        </section>

        {error && <ErrorMessage message={error} />}

        <div className="registration-personalization-actions">
          <Button
            variant="primary"
            onClick={() => submit()}
            loading={creating}
            disabled={creating}
            className="registration-create-button"
          >
            Create my account
          </Button>
          <Button
            variant="secondary"
            onClick={onBack}
            disabled={creating}
            className="registration-back-button"
          >
            Back
          </Button>
          <button
            type="button"
            className="registration-skip-all"
            disabled={creating}
            onClick={() => submit(emptyPreferences)}
          >
            Skip personalization for now
          </button>
        </div>
      </main>
    </div>
  );
}

interface PreferenceSectionProps<T extends string> {
  eyebrow: string;
  title: string;
  description: string;
  options: Array<{ value: T; label: string }>;
  selected: T[];
  onToggle: (value: T) => void;
}

function PreferenceSection<T extends string>({
  eyebrow,
  title,
  description,
  options,
  selected,
  onToggle,
}: PreferenceSectionProps<T>) {
  const headingId = `registration-${title.toLowerCase().replace(/\W+/g, '-')}`;

  return (
    <section
      className="registration-preference-card"
      aria-labelledby={headingId}
    >
      <span className="registration-preference-eyebrow">{eyebrow}</span>
      <h2 id={headingId}>{title}</h2>
      <p>{description}</p>
      <div
        className="registration-chip-list"
        role="group"
        aria-label={title}
      >
        {options.map((option) => (
          <PreferenceChip
            key={option.value}
            label={option.label}
            selected={selected.includes(option.value)}
            onClick={() => onToggle(option.value)}
          />
        ))}
      </div>
    </section>
  );
}

function PreferenceChip({
  label,
  selected,
  onClick,
}: {
  label: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className={`registration-preference-chip ${selected ? 'selected' : ''}`}
      aria-pressed={selected}
      onClick={onClick}
    >
      <span>{label}</span>
      {selected && <CheckIcon />}
    </button>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 18 18" aria-hidden="true">
      <path d="m4.5 9.2 2.8 2.8 6.2-6.2" />
    </svg>
  );
}
