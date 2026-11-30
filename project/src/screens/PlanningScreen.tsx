import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { getPersonalizationProfile, getUserPreferences } from '../store/userDataStore';
import type { AccessibilityRequirement } from '../types/userData';
import {
  PlanningCompany,
  PlanningDuration,
  PlanningInterest,
  PlanningSession,
} from '../types/planning';
import type { CyprusDistrict } from '../types/recommendation';

interface PlanningScreenProps {
  session: PlanningSession;
  onChange: (session: PlanningSession) => void;
  onBack: () => void;
  onContinue: (session: PlanningSession) => void;
}

type ValidationKey = 'availableTime' | 'company' | 'location';

const BUDGET_MIN = 0;
const BUDGET_MAX = 200;
const BUDGET_STEP = 5;

const timeOptions: Array<{ value: PlanningDuration; label: string }> = [
  { value: 'under-1h', label: 'Under 1h' },
  { value: '1-2h', label: '1–2h' },
  { value: '2-4h', label: '2–4h' },
  { value: 'all-day', label: 'All day' },
];

const companyOptions: Array<{ value: PlanningCompany; label: string }> = [
  { value: 'alone', label: 'Just me' },
  { value: 'partner', label: 'Partner' },
  { value: 'friends', label: 'Friends' },
  { value: 'family', label: 'Family' },
];

const districtOptions: CyprusDistrict[] = [
  'Nicosia',
  'Limassol',
  'Larnaca',
  'Paphos',
  'Famagusta',
  'Kyrenia',
];

const interestOptions: Array<{ value: PlanningInterest; label: string }> = [
  { value: 'food-drinks', label: 'Food & Drinks' },
  { value: 'outdoors', label: 'Outdoors' },
  { value: 'culture', label: 'Culture' },
  { value: 'entertainment', label: 'Entertainment' },
  { value: 'wellness', label: 'Wellness' },
  { value: 'adventure', label: 'Adventure' },
  { value: 'creative', label: 'Creative' },
  { value: 'something-new', label: 'Something new' },
];

export function PlanningScreen({
  session,
  onChange,
  onBack,
  onContinue,
}: PlanningScreenProps) {
  const { user } = useAuth();
  const [errors, setErrors] = useState<Set<ValidationKey>>(new Set());
  const selectedDistrict =
    districtOptions.find((district) => district === session.location.area) ??
    '';
  const savedAccessibility = useMemo(
    () => getUserPreferences().accessibilityPreferences,
    [user?.id]
  );
  const hasSavedAccessibility = Boolean(
    savedAccessibility && !savedAccessibility.preferNotToSpecify &&
    (savedAccessibility.requirements.length > 0 || savedAccessibility.otherRequirements?.trim())
  );
  const selectedAccessibility = session.accessibilityRequirements ??
    (hasSavedAccessibility ? savedAccessibility!.requirements : []);
  function toggleAccessibility(requirement: AccessibilityRequirement) {
    const next = selectedAccessibility.includes(requirement)
      ? selectedAccessibility.filter((value) => value !== requirement)
      : [...selectedAccessibility, requirement];
    update('accessibilityRequirements', next);
  }


  const hasPersonalization = useMemo(() => {
    if (!user) return false;
    const profile = getPersonalizationProfile();
    return (
      profile.interests.length > 0 ||
      profile.preferredMoods.length > 0 ||
      profile.preferredActivityTypes.length > 0 ||
      profile.savedActivityIds.length > 0 ||
      profile.historyActivityIds.length > 0 ||
      profile.likedActivityIds.length > 0 ||
      profile.dislikedActivityIds.length > 0 ||
      Object.keys(profile.feedbackCounts).length > 0
    );
  }, [user?.id]);

  function update<K extends keyof PlanningSession>(
    key: K,
    value: PlanningSession[K]
  ) {
    onChange({ ...session, [key]: value });
  }

  function clearError(key: ValidationKey) {
    setErrors((current) => {
      if (!current.has(key)) return current;
      const next = new Set(current);
      next.delete(key);
      return next;
    });
  }

  function toggleInterest(interest: PlanningInterest) {
    update(
      'interests',
      session.interests.includes(interest)
        ? session.interests.filter((item) => item !== interest)
        : [...session.interests, interest]
    );
  }

  function normalizeBudget(value: number): number {
    if (!Number.isFinite(value)) return BUDGET_MIN;
    const stepped = Math.round(value / BUDGET_STEP) * BUDGET_STEP;
    return Math.min(BUDGET_MAX, Math.max(BUDGET_MIN, stepped));
  }

  function updateMinimumBudget(value: number) {
    const minimumBudget = Math.min(
      normalizeBudget(value),
      session.maximumBudget
    );
    onChange({ ...session, minimumBudget });
  }

  function updateMaximumBudget(value: number) {
    const maximumBudget = Math.max(
      normalizeBudget(value),
      session.minimumBudget
    );
    onChange({ ...session, maximumBudget });
  }

  function handleSubmit() {
    const nextErrors = new Set<ValidationKey>();
    if (!session.availableTime) nextErrors.add('availableTime');
    if (!session.company) nextErrors.add('company');
    if (
      session.location.mode !== 'area' ||
      !districtOptions.includes(session.location.area as CyprusDistrict)
    ) {
      nextErrors.add('location');
    }

    setErrors(nextErrors);
    if (nextErrors.size === 0) onContinue(session);
  }

  return (
    <main className="planning-screen">
      <div className="planning-background" aria-hidden="true" />
      <div className="planning-scroll">
        <header className="planning-header">
          <button
            type="button"
            className="planning-back"
            onClick={onBack}
            aria-label="Back to Home"
          >
            <BackIcon />
          </button>
          <span className="planning-brand">Moodly</span>
        </header>

        <section className="planning-intro">
          <span className="planning-eyebrow">Shape your plan</span>
          <h1>A few details,<br />then we'll take it from here.</h1>
          <p>We'll use these with what Moodly already knows about you.</p>
        </section>

        <div className="planning-progress" aria-label="Planning progress">
          <span className="complete">01 Mood <i>✓</i></span>
          <span className="active">02 Your plan</span>
          <span>03 Results</span>
        </div>

        <section className="planning-mood-summary">
          <span className="planning-mood-icon">
            <MoodIcon mood={session.mood} />
          </span>
          <div>
            <small>Today's mood</small>
            <strong>{capitalize(session.mood)}</strong>
          </div>
          <span className="planning-mood-check">Carried from Home</span>
        </section>

        <div className="planning-form">
          <PlanningSection
            number="01"
            title="What's your budget today?"
          >
            <div className="planning-budget">
              <div className="planning-budget-values">
                <label>
                  <span>Min</span>
                  <div>
                    <i>€</i>
                    <input
                      type="number"
                      min={BUDGET_MIN}
                      max={session.maximumBudget}
                      step={BUDGET_STEP}
                      value={session.minimumBudget}
                      onChange={(event) =>
                        updateMinimumBudget(event.target.valueAsNumber)
                      }
                      aria-label="Minimum budget"
                    />
                  </div>
                </label>
                <span className="planning-budget-summary">
                  €{session.minimumBudget} — €{session.maximumBudget}
                </span>
                <label>
                  <span>Max</span>
                  <div>
                    <i>€</i>
                    <input
                      type="number"
                      min={session.minimumBudget}
                      max={BUDGET_MAX}
                      step={BUDGET_STEP}
                      value={session.maximumBudget}
                      onChange={(event) =>
                        updateMaximumBudget(event.target.valueAsNumber)
                      }
                      aria-label="Maximum budget"
                    />
                  </div>
                </label>
              </div>
              <div className="planning-budget-slider">
                <div className="planning-budget-track" />
                <div
                  className="planning-budget-active"
                  style={{
                    left: `${(session.minimumBudget / BUDGET_MAX) * 100}%`,
                    right: `${100 - (session.maximumBudget / BUDGET_MAX) * 100}%`,
                  }}
                />
                <input
                  className="minimum"
                  type="range"
                  min={BUDGET_MIN}
                  max={BUDGET_MAX}
                  step={BUDGET_STEP}
                  value={session.minimumBudget}
                  onChange={(event) =>
                    updateMinimumBudget(event.target.valueAsNumber)
                  }
                  aria-label="Minimum budget slider"
                />
                <input
                  className="maximum"
                  type="range"
                  min={BUDGET_MIN}
                  max={BUDGET_MAX}
                  step={BUDGET_STEP}
                  value={session.maximumBudget}
                  onChange={(event) =>
                    updateMaximumBudget(event.target.valueAsNumber)
                  }
                  aria-label="Maximum budget slider"
                />
              </div>
              <div className="planning-budget-scale">
                <span>€0</span>
                <span>€200</span>
              </div>
            </div>
          </PlanningSection>

          <PlanningSection
            number="02"
            title="How much time do you have?"
            error={
              errors.has('availableTime')
                ? 'Choose how much time you have.'
                : undefined
            }
          >
            <OptionGrid>
              {timeOptions.map((option) => (
                <Choice
                  key={option.value}
                  label={option.label}
                  selected={session.availableTime === option.value}
                  onClick={() => {
                    update('availableTime', option.value);
                    clearError('availableTime');
                  }}
                />
              ))}
            </OptionGrid>
          </PlanningSection>

          <PlanningSection
            number="03"
            title="Who's joining you?"
            error={errors.has('company') ? "Tell us who's joining." : undefined}
          >
            <OptionGrid>
              {companyOptions.map((option) => (
                <Choice
                  key={option.value}
                  label={option.label}
                  icon={<CompanyIcon company={option.value} />}
                  selected={session.company === option.value}
                  onClick={() => {
                    update('company', option.value);
                    clearError('company');
                  }}
                />
              ))}
            </OptionGrid>
          </PlanningSection>

          <PlanningSection
            number="04"
            title="Where should we look?"
            error={
              errors.has('location')
                ? 'Please select a district.'
                : undefined
            }
          >
            <DistrictSelect
              value={selectedDistrict}
              invalid={errors.has('location')}
              onChange={(district) => {
                update('location', {
                  mode: 'area',
                  area: district,
                });
                clearError('location');
              }}
            />
          </PlanningSection>

          <PlanningSection
            number="05"
            title="Anything you're in the mood for?"
            supporting="Optional — choose as many as you like."
          >
            <div className="planning-interests">
              {interestOptions.map((option) => (
                <Choice
                  key={option.value}
                  label={option.label}
                  selected={session.interests.includes(option.value)}
                  onClick={() => toggleInterest(option.value)}
                  compact
                />
              ))}
            </div>
          </PlanningSection>

          <PlanningSection
            number="06"
            title="Any accessibility needs?"
            supporting="Optional — select all that apply."
          >
            <div className="planning-accessibility-options">
              {hasSavedAccessibility && (
                <Choice
                  label="Use my saved preferences"
                  selected={session.accessibilityRequirements === null || session.accessibilityRequirements === undefined}
                  onClick={() => update('accessibilityRequirements', null)}
                />
              )}
              <Choice
                label="No specific needs"
                selected={(!hasSavedAccessibility && selectedAccessibility.length === 0) ||
                  (Array.isArray(session.accessibilityRequirements) && session.accessibilityRequirements.length === 0)}
                onClick={() => update('accessibilityRequirements', [])}
              />
              <Choice
                label="Wheelchair / step-free access"
                selected={selectedAccessibility.includes('step-free')}
                onClick={() => toggleAccessibility('step-free')}
              />
              <Choice
                label="Minimal walking"
                selected={selectedAccessibility.includes('minimal-walking')}
                onClick={() => toggleAccessibility('minimal-walking')}
              />
              <Choice
                label="Quiet environments"
                selected={selectedAccessibility.includes('quieter-environments')}
                onClick={() => toggleAccessibility('quieter-environments')}
              />
            </div>
            <p className="planning-accessibility-note">
              Accessibility is not independently verified in our prototype catalogue.
              Activities with unverified suitability will be shown only as alternatives,
              with a clear warning. Please confirm details with the venue.
            </p>
            {hasSavedAccessibility && savedAccessibility?.otherRequirements?.trim() &&
              session.accessibilityRequirements == null && (
                <p className="planning-accessibility-note">
                  Your saved additional requirements will also be considered.
                </p>
              )}
          </PlanningSection>
        </div>

        <aside className="planning-personalization-note">
          <span aria-hidden="true">✦</span>
          <p>
            {hasPersonalization
              ? 'Moodly will combine these choices with your preferences and past feedback.'
              : 'Moodly will use these choices to start learning what works for you.'}
          </p>
        </aside>

        <button
          type="button"
          className="planning-submit"
          onClick={handleSubmit}
        >
          <span>Find my plan</span>
          <span aria-hidden="true">→</span>
        </button>
      </div>
    </main>
  );
}

function PlanningSection({
  number,
  title,
  supporting,
  error,
  children,
}: {
  number: string;
  title: string;
  supporting?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <section className={`planning-section ${error ? 'has-error' : ''}`}>
      <div className="planning-section-heading">
        <div>
          <span>{number}</span>
          <h2>{title}</h2>
        </div>
        {supporting && <p>{supporting}</p>}
      </div>
      {children}
      {error && <p className="planning-error">{error}</p>}
    </section>
  );
}

function OptionGrid({ children }: { children: React.ReactNode }) {
  return <div className="planning-options">{children}</div>;
}

function Choice({
  label,
  icon,
  selected,
  compact = false,
  onClick,
}: {
  label: string;
  icon?: React.ReactNode;
  selected: boolean;
  compact?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className={`planning-choice ${compact ? 'compact' : ''} ${selected ? 'selected' : ''}`}
      onClick={onClick}
      aria-pressed={selected}
    >
      {icon && <span>{icon}</span>}
      {label}
    </button>
  );
}

function DistrictSelect({
  value,
  invalid,
  onChange,
}: {
  value: CyprusDistrict | '';
  invalid: boolean;
  onChange: (district: CyprusDistrict) => void;
}) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(
    Math.max(0, districtOptions.indexOf(value as CyprusDistrict))
  );
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    if (!open) return;

    function handleOutside(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key !== 'Escape') return;
      setOpen(false);
      triggerRef.current?.focus();
    }

    document.addEventListener('pointerdown', handleOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('pointerdown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    window.requestAnimationFrame(() => optionRefs.current[activeIndex]?.focus());
  }, [activeIndex, open]);

  function openAt(index: number) {
    setActiveIndex(index);
    setOpen(true);
  }

  function select(district: CyprusDistrict) {
    onChange(district);
    setOpen(false);
    window.requestAnimationFrame(() => triggerRef.current?.focus());
  }

  function handleTriggerKeyDown(event: React.KeyboardEvent<HTMLButtonElement>) {
    const selectedIndex = districtOptions.indexOf(value as CyprusDistrict);
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      openAt(selectedIndex >= 0 ? selectedIndex : 0);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      openAt(selectedIndex >= 0 ? selectedIndex : districtOptions.length - 1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      openAt(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      openAt(districtOptions.length - 1);
    }
  }

  function handleOptionKeyDown(
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number
  ) {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((index + 1) % districtOptions.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex(
        (index - 1 + districtOptions.length) % districtOptions.length
      );
    } else if (event.key === 'Home') {
      event.preventDefault();
      setActiveIndex(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      setActiveIndex(districtOptions.length - 1);
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      select(districtOptions[index]);
    } else if (event.key === 'Tab') {
      setOpen(false);
    }
  }

  return (
    <div className="planning-district-field">
      <span id="planning-district-label">District</span>
      <div
        ref={rootRef}
        className={`planning-district-control ${open ? 'is-open' : ''}`}
      >
        <button
          ref={triggerRef}
          type="button"
          className={`planning-district-trigger ${value ? '' : 'is-placeholder'}`}
          role="combobox"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls="planning-district-options"
          aria-labelledby="planning-district-label planning-district-value"
          aria-invalid={invalid}
          onClick={() => {
            if (open) {
              setOpen(false);
            } else {
              const selectedIndex = districtOptions.indexOf(
                value as CyprusDistrict
              );
              openAt(selectedIndex >= 0 ? selectedIndex : 0);
            }
          }}
          onKeyDown={handleTriggerKeyDown}
        >
          <span className="planning-district-location" aria-hidden="true">
            <LocationIcon />
          </span>
          <span id="planning-district-value">
            {value || 'Select a district'}
          </span>
          <ChevronIcon />
        </button>

        <div
          id="planning-district-options"
          className="planning-district-panel"
          role="listbox"
          aria-labelledby="planning-district-label"
          aria-hidden={!open}
        >
          {districtOptions.map((district, index) => {
            const selected = value === district;
            return (
              <button
                key={district}
                ref={(element) => {
                  optionRefs.current[index] = element;
                }}
                type="button"
                className={selected ? 'selected' : ''}
                role="option"
                aria-selected={selected}
                tabIndex={open ? 0 : -1}
                onMouseEnter={() => setActiveIndex(index)}
                onFocus={() => setActiveIndex(index)}
                onClick={() => select(district)}
                onKeyDown={(event) => handleOptionKeyDown(event, index)}
              >
                <span>{district}</span>
                {selected && <CheckIcon />}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function BackIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <path d="m12.5 4.5-5.5 5 5.5 5" />
    </svg>
  );
}

function MoodIcon({ mood }: { mood: PlanningSession['mood'] }) {
  if (mood === 'cozy') {
    return <svg viewBox="0 0 24 24"><path d="M5 9h11v5.5A4.5 4.5 0 0 1 11.5 19h-2A4.5 4.5 0 0 1 5 14.5V9ZM16 11h2c1.7 0 2 3.5-2 4M8 6c-.8-.9-.7-1.8 0-2.6M12 6c-.8-.9-.7-1.8 0-2.6" /></svg>;
  }
  if (mood === 'social') {
    return <svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="3" /><circle cx="5.5" cy="10" r="2.2" /><circle cx="18.5" cy="10" r="2.2" /><path d="M7 20v-1.5C7 15.8 9.2 14 12 14s5 1.8 5 4.5V20M2 19v-1.2c0-2 1.5-3.3 3.5-3.3M22 19v-1.2c0-2-1.5-3.3-3.5-3.3" /></svg>;
  }
  if (mood === 'explore') {
    return <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5" /><path d="m15.8 8.2-2.3 5.3-5.3 2.3 2.3-5.3 5.3-2.3Z" /></svg>;
  }
  return <svg viewBox="0 0 24 24"><path d="M12 20c-4.5-2.3-6.7-5.5-6.8-9.8 3 .4 5.3 1.9 6.8 4.3 1.5-2.4 3.8-3.9 6.8-4.3-.1 4.3-2.3 7.5-6.8 9.8Z" /><path d="M12 14.5C9.8 12.4 9.2 9.2 12 5c2.8 4.2 2.2 7.4 0 9.5Z" /></svg>;
}

function CompanyIcon({ company }: { company: PlanningCompany }) {
  if (company === 'alone') return <svg viewBox="0 0 20 20"><circle cx="10" cy="6" r="3" /><path d="M4.5 17c.5-3.5 2.3-5.2 5.5-5.2s5 1.7 5.5 5.2" /></svg>;
  if (company === 'partner') return <svg viewBox="0 0 20 20"><path d="M10 17S3 13 3 7.5C3 4 7.5 3 10 6c2.5-3 7-2 7 1.5C17 13 10 17 10 17Z" /></svg>;
  return <svg viewBox="0 0 20 20"><circle cx="7" cy="6" r="2.5" /><circle cx="14" cy="7" r="2" /><path d="M2.5 16c.4-3.3 2-5 4.8-5s4.4 1.7 4.8 5M12 12c2.8-.7 4.7.7 5.2 3.5" /></svg>;
}

function LocationIcon() {
  return (
    <svg viewBox="0 0 20 20">
      <path d="M10 17s5-5.1 5-9.4a5 5 0 1 0-10 0C5 11.9 10 17 10 17Z" />
      <circle cx="10" cy="7.7" r="1.7" />
    </svg>
  );
}

function ChevronIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <path d="m6 8 4 4 4-4" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <path d="m5 10.2 3.1 3.1L15 6.8" />
    </svg>
  );
}
