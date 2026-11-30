import React, { useEffect, useMemo, useState } from 'react';
import {
  GlobalDestination,
  GlobalNavigation,
} from '../components/layout/GlobalNavigation';
import { useAuth } from '../contexts/AuthContext';
import { activities } from '../data/activities';
import {
  getActivityHistory,
  getRepeatPlanContext,
  getSavedActivities,
  saveActivity,
} from '../store/userDataStore';
import { RecommendedActivity } from '../types/recommendation';
import {
  ActivityFeedback,
  ActivityHistoryEntry,
  BudgetPreference,
  DurationPreference,
  RepeatPlanContext,
} from '../types/userData';

interface HistoryScreenProps {
  onNavigate: (destination: GlobalDestination) => void;
  onRepeatPlan: (context: RepeatPlanContext) => void;
}

interface HistoryPresentation {
  entry: ActivityHistoryEntry;
  source?: RecommendedActivity;
  title: string;
  image: string;
  fallbackImage: string;
  imageAlt: string;
  category: string;
  estimatedCost: string;
  duration: string;
  description: string;
  tags: string[];
}

const categoryFallbacks: Record<string, string> = {
  'food-drinks': '/activity-fallbacks/slow-coffee.jpg',
  outdoors: '/activity-fallbacks/golden-hour-walk.jpg',
  culture: '/activity-fallbacks/gallery-hour.jpg',
  entertainment: '/activity-fallbacks/home-movie-night.jpg',
  wellness: '/activity-fallbacks/restorative-stretch.jpg',
  adventure: '/activity-fallbacks/scenic-bike-loop.jpg',
  creative: '/activity-fallbacks/watercolor-hour.jpg',
};

export function HistoryScreen({
  onNavigate,
  onRepeatPlan,
}: HistoryScreenProps) {
  const { user } = useAuth();
  const [history, setHistory] = useState<ActivityHistoryEntry[]>(
    () => loadAcceptedHistory()
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [savedIds, setSavedIds] = useState<Set<string>>(
    () => new Set(getSavedActivities().map((item) => item.activityId))
  );
  const [moodFilter, setMoodFilter] = useState<string>('all');

  useEffect(() => {
    setHistory(loadAcceptedHistory());
    setSavedIds(
      new Set(getSavedActivities().map((item) => item.activityId))
    );
    setSelectedId(null);
    setMoodFilter('all');
  }, [user?.id]);

  const presentations = useMemo(
    () => history.map(createPresentation),
    [history]
  );
  const availableMoods = useMemo(
    () => [
      ...new Set(
        history
          .map((entry) => entry.selectedMood)
          .filter((mood): mood is string => !!mood)
      ),
    ],
    [history]
  );
  const visiblePresentations =
    moodFilter === 'all'
      ? presentations
      : presentations.filter(
          (item) => item.entry.selectedMood === moodFilter
        );
  const selected = presentations.find(
    (item) => item.entry.id === selectedId
  );
  const selectedContext = selected
    ? getRepeatPlanContext(selected.entry.id)
    : null;

  function handleSave(item: HistoryPresentation) {
    if (savedIds.has(item.entry.activityId)) return;

    saveActivity({
      activityId: item.entry.activityId,
      title: item.title,
      image: item.image,
      category: item.category,
      estimatedCost:
        item.source?.estimatedCost ?? item.entry.budget,
      estimatedDuration: item.source
        ? {
            minMinutes: item.source.estimatedDurationMinutes.min,
            maxMinutes: item.source.estimatedDurationMinutes.max,
          }
        : item.entry.availableTime,
      location: item.entry.location,
      description: item.description,
    });
    setSavedIds((current) =>
      new Set(current).add(item.entry.activityId)
    );
  }

  function handleRepeat(item: HistoryPresentation) {
    const context = getRepeatPlanContext(item.entry.id);
    if (context) onRepeatPlan(context);
  }

  return (
    <main className="history-screen">
      <div className="history-background" aria-hidden="true" />

      {selected ? (
        <PastPlanDetail
          item={selected}
          context={selectedContext}
          saved={savedIds.has(selected.entry.activityId)}
          onBack={() => setSelectedId(null)}
          onSave={() => handleSave(selected)}
          onRepeat={() => handleRepeat(selected)}
        />
      ) : (
        <div className="history-scroll">
          <header className="history-header">
            <div className="history-brand">
              <span aria-hidden="true">✦</span>
              <span>Moodly</span>
            </div>
            <div className="history-header-mark" aria-hidden="true">
              <HistoryMarkIcon />
            </div>
          </header>

          <section className="history-intro">
            <span className="history-eyebrow">Your moments</span>
            <h1>Plans you've made</h1>
            <p>A look back at what felt right.</p>
            {presentations.length > 0 && (
              <span className="history-count">
                {presentations.length} {presentations.length === 1 ? 'plan' : 'plans'}
              </span>
            )}
          </section>

          {presentations.length > 0 ? (
            <>
              {presentations.length >= 6 && availableMoods.length > 1 && (
                <div className="history-filters" aria-label="Filter plans by mood">
                  <button
                    type="button"
                    className={moodFilter === 'all' ? 'active' : ''}
                    onClick={() => setMoodFilter('all')}
                    aria-pressed={moodFilter === 'all'}
                  >
                    All
                  </button>
                  {availableMoods.map((mood) => (
                    <button
                      type="button"
                      key={mood}
                      className={moodFilter === mood ? 'active' : ''}
                      onClick={() => setMoodFilter(mood)}
                      aria-pressed={moodFilter === mood}
                    >
                      {capitalize(mood)}
                    </button>
                  ))}
                </div>
              )}

              <section className="history-list" aria-label="Past plans">
                {visiblePresentations.map((item) => (
                  <button
                    type="button"
                    className="history-card"
                    key={item.entry.id}
                    onClick={() => setSelectedId(item.entry.id)}
                  >
                    <span className="history-card-photo">
                      <ActivityImage item={item} />
                      <span>{formatCategory(item.category)}</span>
                    </span>
                    <span className="history-card-copy">
                      <span className="history-card-date">
                        {formatDate(item.entry.date)}
                        {item.entry.selectedMood && (
                          <>
                            <i />
                            {capitalize(item.entry.selectedMood)}
                          </>
                        )}
                      </span>
                      <strong>{item.title}</strong>
                      <span className="history-card-meta">
                        {item.estimatedCost}
                        <i />
                        {item.duration}
                        {item.entry.company && (
                          <>
                            <i />
                            {formatCompany(item.entry.company)}
                          </>
                        )}
                      </span>
                      <span className="history-card-status">
                        {item.entry.completed ? 'Completed' : 'Selected plan'}
                      </span>
                    </span>
                    <span className="history-card-arrow" aria-hidden="true">
                      <ArrowIcon />
                    </span>
                  </button>
                ))}
              </section>

              <aside className="history-personalization-note">
                <StarIcon />
                <p>
                  Moodly uses what you choose and enjoy to make future ideas
                  more personal.
                </p>
              </aside>
            </>
          ) : (
            <section className="history-empty">
              <div className="history-empty-orbit" aria-hidden="true">
                <HistoryMarkIcon />
              </div>
              <span>No plans here yet</span>
              <p>
                The plans you choose will become part of your Moodly story.
              </p>
              <button type="button" onClick={() => onNavigate('home')}>
                Find my first plan
                <ArrowIcon />
              </button>
            </section>
          )}
        </div>
      )}

      <GlobalNavigation
        activeDestination="history"
        onNavigate={onNavigate}
      />
    </main>
  );
}

function PastPlanDetail({
  item,
  context,
  saved,
  onBack,
  onSave,
  onRepeat,
}: {
  item: HistoryPresentation;
  context: RepeatPlanContext | null;
  saved: boolean;
  onBack: () => void;
  onSave: () => void;
  onRepeat: () => void;
}) {
  const feedbackMessages = context
    ? formatFeedback(context.feedback)
    : [];

  return (
    <div className="history-detail-scroll">
      <header className="history-detail-header">
        <button type="button" onClick={onBack} aria-label="Back to History">
          <BackIcon />
        </button>
        <span>Past plan</span>
        <span className="history-detail-status">
          {item.entry.completed ? 'Completed' : 'Selected'}
        </span>
      </header>

      <div className="history-detail-photo">
        <ActivityImage item={item} />
        <span>{formatDate(item.entry.date)}</span>
      </div>

      <section className="history-detail-copy">
        <span className="history-eyebrow">
          {item.entry.selectedMood
            ? `${capitalize(item.entry.selectedMood)} mood`
            : 'A Moodly moment'}
        </span>
        <h1>{item.title}</h1>
        <p>{item.description}</p>

        <div className="history-detail-facts">
          <DetailFact
            label="Estimated cost"
            value={item.estimatedCost}
            icon={<WalletIcon />}
          />
          <DetailFact
            label="Time"
            value={item.duration}
            icon={<ClockIcon />}
          />
          {item.entry.company && (
            <DetailFact
              label="Company"
              value={formatCompany(item.entry.company)}
              icon={<PeopleIcon />}
            />
          )}
          {item.entry.location && (
            <DetailFact
              label="Location"
              value={formatLocation(item.entry.location)}
              icon={<LocationIcon />}
            />
          )}
        </div>

        {item.entry.budget && (
          <div className="history-context-line">
            <span>Planning budget</span>
            <strong>{formatCost(item.entry.budget)}</strong>
          </div>
        )}

        {(item.entry.interests?.length || item.tags.length > 0) && (
          <div className="history-tag-list" aria-label="Plan interests">
            {[
              ...new Set([
                ...(item.entry.interests ?? []),
                ...item.tags,
              ]),
            ]
              .slice(0, 6)
              .map((tag) => (
                <span key={tag}>{formatCategory(tag)}</span>
              ))}
          </div>
        )}

        {feedbackMessages.length > 0 && (
          <div className="history-feedback">
            {feedbackMessages.slice(0, 2).map((message) => (
              <p key={message}><StarIcon />{message}</p>
            ))}
          </div>
        )}
      </section>

      <div className="history-detail-actions">
        <button
          type="button"
          className="history-repeat-button"
          onClick={onRepeat}
          disabled={!context}
        >
          <span>Plan something like this again</span>
          <ArrowIcon />
        </button>
        <button
          type="button"
          className={`history-save-button ${saved ? 'saved' : ''}`}
          onClick={onSave}
          disabled={saved}
          aria-pressed={saved}
        >
          <BookmarkIcon filled={saved} />
          {saved ? 'Saved' : 'Save'}
        </button>
      </div>
    </div>
  );
}

function DetailFact({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
}) {
  return (
    <div>
      <span>{icon}</span>
      <p><small>{label}</small><strong>{value}</strong></p>
    </div>
  );
}

function ActivityImage({ item }: { item: HistoryPresentation }) {
  return (
    <img
      src={item.image}
      alt={item.imageAlt}
      onError={(event) => {
        const image = event.currentTarget;
        if (!image.src.endsWith(item.fallbackImage)) {
          image.src = item.fallbackImage;
        }
      }}
    />
  );
}

function loadAcceptedHistory(): ActivityHistoryEntry[] {
  return getActivityHistory()
    .filter((entry) => entry.selected)
    .sort(
      (a, b) =>
        getDateTimestamp(b.date) - getDateTimestamp(a.date)
    );
}

function createPresentation(
  entry: ActivityHistoryEntry
): HistoryPresentation {
  const source = activities.find(
    (activity) => activity.id === entry.activityId
  );
  const category =
    source?.category ?? entry.activityCategory ?? 'something-new';

  return {
    entry,
    source,
    title: source?.title ?? entry.activityTitle,
    image:
      source?.image ??
      entry.activityImage ??
      categoryFallbacks[category] ??
      '/activity-fallbacks/golden-hour-walk.jpg',
    fallbackImage:
      source?.fallbackImage ??
      categoryFallbacks[category] ??
      '/activity-fallbacks/golden-hour-walk.jpg',
    imageAlt: source?.imageAlt ?? `${entry.activityTitle} activity`,
    category,
    estimatedCost: source
      ? formatCost(source.estimatedCost)
      : formatCost(entry.budget),
    duration: formatDuration(
      entry.availableTime ?? source?.estimatedDurationMinutes
    ),
    description:
      source?.description ??
      'A plan you chose and kept as part of your Moodly story.',
    tags: source?.tags ?? [],
  };
}

function formatFeedback(feedback: ActivityFeedback[]): string[] {
  const labels: Record<string, string> = {
    liked: 'You loved this idea',
    disliked: "You said this wasn't the right fit",
    moreAffordable: 'You asked for something more affordable',
    moreFun: 'You asked for something more fun',
    moreRelaxing: 'You asked for something more relaxing',
    moreSocial: 'You asked for something more social',
    closer: 'You asked for something closer',
    different: 'You asked for something different',
  };
  return [
    ...new Set(
      [...feedback]
        .sort(
          (a, b) =>
            getDateTimestamp(b.createdAt) -
            getDateTimestamp(a.createdAt)
        )
        .flatMap((entry) => entry.signals)
        .map((signal) => labels[signal])
        .filter((message): message is string => !!message)
    ),
  ];
}

function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(undefined, {
    day: 'numeric',
    month: 'short',
    year:
      date.getFullYear() === new Date().getFullYear()
        ? undefined
        : 'numeric',
  }).format(date);
}

function getDateTimestamp(value: string): number {
  const timestamp = new Date(value).getTime();
  return Number.isNaN(timestamp) ? 0 : timestamp;
}

function formatCost(
  cost?: BudgetPreference | { min: number; max: number } | string | number
): string {
  if (cost === undefined) return 'Flexible';
  if (typeof cost === 'string') return cost;
  if (typeof cost === 'number') return cost === 0 ? 'Free' : `About €${cost}`;
  const min = cost.min ?? 0;
  const max = cost.max ?? min;
  if (min === 0 && max === 0) return 'Free';
  return `€${min}–€${max}`;
}

function formatDuration(
  duration?:
    | DurationPreference
    | { min: number; max: number }
    | number
): string {
  if (duration === undefined) return 'Flexible timing';
  if (typeof duration === 'number') return formatMinutes(duration);
  const min = 'min' in duration ? duration.min : duration.minMinutes;
  const max = 'max' in duration ? duration.max : duration.maxMinutes;
  if (min === undefined && max === undefined) return 'Flexible timing';
  if (min === undefined) return `Up to ${formatMinutes(max!)}`;
  if (max === undefined || min === max) return formatMinutes(min);
  return `${formatMinutes(min)}–${formatMinutes(max)}`;
}

function formatMinutes(minutes: number): string {
  if (minutes < 60) return `${minutes}m`;
  if (minutes % 60 === 0) return `${minutes / 60}h`;
  return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
}

function formatCompany(value: string): string {
  const labels: Record<string, string> = {
    alone: 'Just me',
    partner: 'Partner',
    friends: 'Friends',
    family: 'Family',
  };
  return labels[value] ?? capitalize(value);
}

function formatLocation(value: string): string {
  return value === 'nearby' ? 'Nearby' : value;
}

function formatCategory(value: string): string {
  const labels: Record<string, string> = {
    'food-drinks': 'Food & drinks',
    'something-new': 'Something new',
    'low-intensity': 'Low intensity',
    'low-cost': 'Low cost',
  };
  return labels[value] ?? capitalize(value);
}

function capitalize(value: string): string {
  return value
    .replace(/[-_]/g, ' ')
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

function HistoryMarkIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 8.5A8.5 8.5 0 1 1 3.8 14" /><path d="M4.5 3.5v5h5M12 7.5v5l3.5 2" /></svg>;
}
function StarIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.7c.5 5.8 3.5 8.8 9.3 9.3-5.8.5-8.8 3.5-9.3 9.3C11.5 15.5 8.5 12.5 2.7 12c5.8-.5 8.8-3.5 9.3-9.3Z" /></svg>;
}
function ArrowIcon() {
  return <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h12M12 6l4 4-4 4" /></svg>;
}
function BackIcon() {
  return <svg viewBox="0 0 20 20" aria-hidden="true"><path d="m12.5 4.5-5.5 5 5.5 5" /></svg>;
}
function WalletIcon() {
  return <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 5.5h13.5v10H3zM3 7.5h14M13.5 11h3" /></svg>;
}
function ClockIcon() {
  return <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="7" /><path d="M10 6v4l2.8 1.7" /></svg>;
}
function PeopleIcon() {
  return <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="7" cy="7" r="2.3" /><circle cx="13.5" cy="8" r="1.8" /><path d="M2.5 16c.4-3.2 1.9-4.7 4.6-4.7s4.2 1.5 4.6 4.7M12 12.2c2.5-.5 4 .8 4.5 3.5" /></svg>;
}
function LocationIcon() {
  return <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 18s5-5.2 5-10a5 5 0 1 0-10 0c0 4.8 5 10 5 10Z" /><circle cx="10" cy="8" r="1.8" /></svg>;
}
function BookmarkIcon({ filled }: { filled: boolean }) {
  return <svg viewBox="0 0 20 20" aria-hidden="true" className={filled ? 'filled' : ''}><path d="M5 3.5h10v13L10 13l-5 3.5v-13Z" /></svg>;
}
