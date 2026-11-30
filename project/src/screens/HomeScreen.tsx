import React, { useMemo, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import {
  getActivityHistory,
  getPersonalizationProfile,
  getRepeatPlanContext,
  getSavedActivities,
  getUserFeedback,
  getUserPreferences,
} from '../store/userDataStore';
import { RepeatPlanContext } from '../types/userData';
import {
  GlobalDestination,
  GlobalNavigation,
} from '../components/layout/GlobalNavigation';

export type HomeMood = 'calm' | 'cozy' | 'social' | 'explore';

interface HomeScreenProps {
  initialMood?: HomeMood;
  onStartPlanning: (mood: HomeMood) => void;
  onRepeatPlan: (context: RepeatPlanContext) => void;
  onNavigate: (destination: GlobalDestination) => void;
}

const moods: Array<{ id: HomeMood; label: string }> = [
  { id: 'calm', label: 'Calm' },
  { id: 'cozy', label: 'Cozy' },
  { id: 'social', label: 'Social' },
  { id: 'explore', label: 'Explore' },
];

export function HomeScreen({
  initialMood,
  onStartPlanning,
  onRepeatPlan,
  onNavigate,
}: HomeScreenProps) {
  const { user } = useAuth();

  const personalizedData = useMemo(() => {
    if (!user) return null;

    const preferences = getUserPreferences();
    const profile = getPersonalizationProfile();
    const history = getActivityHistory();
    const savedActivities = getSavedActivities();
    const feedback = getUserFeedback();
    const likedActivityIds = new Set(profile.likedActivityIds);
    const repeatableHistory = [...history]
      .filter(
        (entry) =>
          entry.completed || likedActivityIds.has(entry.activityId)
      )
      .sort(
        (a, b) =>
          new Date(b.date).getTime() - new Date(a.date).getTime()
      );
    const repeatEntry = repeatableHistory[0];

    return {
      preferences,
      profile,
      history,
      savedActivities,
      feedback,
      repeatEntry,
      repeatContext: repeatEntry
        ? getRepeatPlanContext(repeatEntry.id)
        : null,
    };
  }, [user?.id]);

  const preferredStartingMood = personalizedData?.profile.preferredMoods.find(
    (mood): mood is HomeMood =>
      moods.some((option) => option.id === mood)
  );
  const [selectedMood, setSelectedMood] = useState<HomeMood>(
    initialMood ?? preferredStartingMood ?? 'calm'
  );

  if (!user || !personalizedData) return null;

  const { profile, history, savedActivities, feedback } = personalizedData;
  const hasPersonalization =
    profile.interests.length > 0 ||
    profile.preferredMoods.length > 0 ||
    profile.preferredActivityTypes.length > 0 ||
    profile.positiveSignals.length > 0 ||
    history.length > 0 ||
    savedActivities.length > 0 ||
    feedback.length > 0;
  const signalLabels = [
    ...profile.preferredMoods.map((value) => `${capitalize(value)} moods`),
    ...profile.interests.map(capitalize),
    ...profile.preferredActivityTypes.map(capitalize),
    ...profile.savedCategories.map(capitalize),
    ...profile.positiveSignals.map(capitalize),
  ].filter((value, index, values) => values.indexOf(value) === index);
  const insight = buildInsight(profile, savedActivities, history);
  const initials = `${user.firstName[0] ?? ''}${user.lastName[0] ?? ''}`;

  return (
    <main className="home-screen">
      <div className="home-background" aria-hidden="true" />

      <div className="home-scroll">
        <header className="home-header">
          <div className="home-brand">
            <span className="home-brand-mark">✦</span>
            <span>Moodly</span>
          </div>
          <button
            type="button"
            className="home-profile-button"
            onClick={() => onNavigate('profile')}
            aria-label="Open profile"
          >
            {initials.toUpperCase()}
          </button>
        </header>

        <section className="home-intro">
          <p className="home-greeting">{getGreeting()}, {user.firstName}</p>
          <p className="home-greeting-copy">
            Let's find something that feels right today.
          </p>
        </section>

        <section className="home-planner" aria-labelledby="home-mood-heading">
          <span className="home-personalized-label"><SparkIcon /> Personalized for you</span>
          <h1 id="home-mood-heading">Your next moment starts here.</h1>
          <p className="moodly-home-invitation">A little time for what feels right. Tell us your mood and we’ll help you find your next experience.</p>
          <button type="button" className="home-start-button" onClick={() => onStartPlanning(selectedMood)}>
            <span>Choose your mood</span>
            <span className="home-start-arrow" aria-hidden="true">→</span>
          </button>
        </section>

        <section className="home-for-you" aria-labelledby="home-for-you-heading">
          <div className="home-section-heading">
            <div>
              <span className="home-section-kicker">Your Moodly</span>
              <h2 id="home-for-you-heading">For you</h2>
            </div>
            <span className="home-section-number">02</span>
          </div>
          <p className="home-section-copy">Based on what you've enjoyed</p>

          {hasPersonalization ? (
            <div className="home-personalization-panel">
              {insight && <p className="home-insight">{insight}</p>}
              {signalLabels.length > 0 && (
                <div className="home-signal-list" aria-label="Your preferences">
                  {signalLabels.slice(0, 5).map((signal) => (
                    <span key={signal}>{signal}</span>
                  ))}
                </div>
              )}
              <p className="home-learning-note">
                Moodly will keep refining your plans as you explore.
              </p>
            </div>
          ) : (
            <div className="home-empty-state">
              <span className="home-empty-mark" aria-hidden="true">✦</span>
              <div>
                <strong>Your space will become uniquely yours.</strong>
                <p>
                  Recommendations will get better as Moodly learns what you enjoy.
                </p>
                <span className="home-empty-action">
                  Start planning to begin shaping your space.
                </span>
              </div>
            </div>
          )}
        </section>

        {personalizedData.repeatEntry && personalizedData.repeatContext && (
          <section
            className="home-repeat"
            aria-labelledby="home-repeat-heading"
          >
            <div className="home-repeat-visual">
              {personalizedData.repeatEntry.activityImage ? (
                <img
                  src={personalizedData.repeatEntry.activityImage}
                  alt=""
                />
              ) : (
                <span aria-hidden="true">
                  <MoodIcon mood={toHomeMood(
                    personalizedData.repeatEntry.selectedMood
                  )} />
                </span>
              )}
            </div>
            <div className="home-repeat-content">
              <span>Because you liked</span>
              <h2 id="home-repeat-heading">
                {personalizedData.repeatEntry.activityTitle}
              </h2>
              <button
                type="button"
                onClick={() =>
                  onRepeatPlan(personalizedData.repeatContext!)
                }
              >
                Plan something like this again
                <span aria-hidden="true">→</span>
              </button>
            </div>
          </section>
        )}
      </div>

      <GlobalNavigation
        activeDestination="home"
        onNavigate={onNavigate}
      />
    </main>
  );
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

function capitalize(value: string): string {
  return value
    .replace(/[-_]/g, ' ')
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

function toHomeMood(mood?: string): HomeMood {
  return moods.some((option) => option.id === mood)
    ? (mood as HomeMood)
    : 'calm';
}

function buildInsight(
  profile: ReturnType<typeof getPersonalizationProfile>,
  savedActivities: ReturnType<typeof getSavedActivities>,
  history: ReturnType<typeof getActivityHistory>
): string | null {
  const mood = profile.preferredMoods[0];
  const repeatedCategory = findRepeatedCategory([
    ...savedActivities.map((entry) => entry.category),
    ...history
      .filter((entry) => entry.selected)
      .map((entry) => entry.activityCategory),
  ]);
  const category =
    profile.preferredActivityTypes[0] ?? repeatedCategory;

  if (mood && category) {
    return `Your ${mood} ${category} side is shaping what Moodly finds next.`;
  }
  if (mood) {
    return `You've been drawn to ${mood} plans lately.`;
  }
  if (category) {
    return `${capitalize(category)} experiences are becoming part of your rhythm.`;
  }
  if (profile.interests.length >= 2) {
    return `${capitalize(profile.interests[0])} and ${profile.interests[1]} are guiding your next ideas.`;
  }
  return null;
}

function findRepeatedCategory(
  values: Array<string | undefined>
): string | undefined {
  const counts = new Map<string, number>();
  for (const value of values) {
    if (value) counts.set(value, (counts.get(value) ?? 0) + 1);
  }
  return [...counts.entries()].find(([, count]) => count >= 2)?.[0];
}

function MoodIcon({ mood }: { mood: HomeMood }) {
  if (mood === 'cozy') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M5 9h11v5.5A4.5 4.5 0 0 1 11.5 19h-2A4.5 4.5 0 0 1 5 14.5V9Z" />
        <path d="M16 11h2c1.7 0 2 3.5-2 4M8 6c-.8-.9-.7-1.8 0-2.6M12 6c-.8-.9-.7-1.8 0-2.6M4 21h14" />
      </svg>
    );
  }
  if (mood === 'social') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="8" r="3" />
        <circle cx="5.5" cy="10" r="2.2" />
        <circle cx="18.5" cy="10" r="2.2" />
        <path d="M7 20v-1.5C7 15.8 9.2 14 12 14s5 1.8 5 4.5V20M2 19v-1.2c0-2 1.5-3.3 3.5-3.3.7 0 1.3.2 1.8.5M22 19v-1.2c0-2-1.5-3.3-3.5-3.3-.7 0-1.3.2-1.8.5" />
      </svg>
    );
  }
  if (mood === 'explore') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="8.5" />
        <path d="m15.8 8.2-2.3 5.3-5.3 2.3 2.3-5.3 5.3-2.3Z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 20c-4.5-2.3-6.7-5.5-6.8-9.8 3 .4 5.3 1.9 6.8 4.3 1.5-2.4 3.8-3.9 6.8-4.3-.1 4.3-2.3 7.5-6.8 9.8Z" />
      <path d="M12 14.5C9.8 12.4 9.2 9.2 12 5c2.8 4.2 2.2 7.4 0 9.5Z" />
    </svg>
  );
}

function SparkIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path d="M8 1.5c.6 3.5 3 5.9 6.5 6.5-3.5.6-5.9 3-6.5 6.5C7.4 11 5 8.6 1.5 8 5 7.4 7.4 5 8 1.5Z" />
    </svg>
  );
}
