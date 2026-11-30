import React, { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { activities } from '../data/activities';
import {
  getSavedActivities,
  removeSavedActivity,
} from '../store/userDataStore';
import { RecommendedActivity } from '../types/recommendation';
import {
  BudgetPreference,
  DurationPreference,
  SavedActivity,
} from '../types/userData';
import {
  GlobalDestination,
  GlobalNavigation,
} from '../components/layout/GlobalNavigation';

interface SavedActivitiesScreenProps {
  onNavigate: (destination: GlobalDestination) => void;
  onPlan: (activity: SavedActivity) => void;
}

interface SavedPresentation {
  saved: SavedActivity;
  source?: RecommendedActivity;
  title: string;
  description: string;
  image: string;
  fallbackImage: string;
  imageAlt: string;
  category: string;
  cost: string;
  duration: string;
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

export function SavedActivitiesScreen({
  onNavigate,
  onPlan,
}: SavedActivitiesScreenProps) {
  const { user } = useAuth();
  const [savedActivities, setSavedActivities] = useState<SavedActivity[]>(
    () => getSavedActivities()
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [removingIds, setRemovingIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    setSavedActivities(getSavedActivities());
    setSelectedId(null);
    setRemovingIds(new Set());
  }, [user?.id]);

  const presentations = useMemo(
    () => savedActivities.map(createPresentation),
    [savedActivities]
  );
  const selected = presentations.find(
    (item) => item.saved.activityId === selectedId
  );

  function remove(activityId: string, closeDetail = false) {
    if (removingIds.has(activityId)) return;

    setRemovingIds((current) => new Set(current).add(activityId));
    window.setTimeout(() => {
      removeSavedActivity(activityId);
      setSavedActivities((current) =>
        current.filter((item) => item.activityId !== activityId)
      );
      setRemovingIds((current) => {
        const next = new Set(current);
        next.delete(activityId);
        return next;
      });
      if (closeDetail) setSelectedId(null);
    }, 220);
  }

  return (
    <main className="saved-screen">
      <div className="saved-background" aria-hidden="true" />

      {selected ? (
        <SavedDetail
          item={selected}
          removing={removingIds.has(selected.saved.activityId)}
          onBack={() => setSelectedId(null)}
          onPlan={() => onPlan(selected.saved)}
          onRemove={() => remove(selected.saved.activityId, true)}
        />
      ) : (
        <div className="saved-scroll">
          <header className="saved-header">
            <div className="saved-brand">
              <span aria-hidden="true">✦</span>
              <span>Moodly</span>
            </div>
            <div className="saved-header-mark" aria-hidden="true">
              <BookmarkIcon filled />
            </div>
          </header>

          <section className="saved-intro">
            <span className="saved-eyebrow">Your collection</span>
            <h1>Saved for later</h1>
            <p>Ideas you wanted to keep close.</p>
            {presentations.length > 0 && (
              <span className="saved-count">
                {presentations.length} saved {presentations.length === 1 ? 'idea' : 'ideas'}
              </span>
            )}
          </section>

          {presentations.length > 0 ? (
            <section className="saved-list" aria-label="Saved activities">
              {presentations.map((item) => {
                const removing = removingIds.has(item.saved.activityId);
                return (
                  <article
                    key={item.saved.id}
                    className={`saved-card ${removing ? 'is-removing' : ''}`}
                  >
                    <button
                      type="button"
                      className="saved-card-open"
                      onClick={() => setSelectedId(item.saved.activityId)}
                      aria-label={`Open ${item.title}`}
                    >
                      <span className="saved-card-photo">
                        <ActivityImage item={item} />
                        <span className="saved-card-category">
                          {formatCategory(item.category)}
                        </span>
                      </span>
                      <span className="saved-card-copy">
                        <span className="saved-card-heading">
                          <strong>{item.title}</strong>
                          <ArrowIcon />
                        </span>
                        <span className="saved-card-meta">
                          {item.cost} <i /> {item.duration}
                        </span>
                        <span className="saved-card-description">
                          {item.description}
                        </span>
                      </span>
                    </button>
                    <button
                      type="button"
                      className="saved-card-bookmark"
                      onClick={() => remove(item.saved.activityId)}
                      aria-label={`Remove ${item.title} from Saved`}
                      aria-pressed="true"
                      disabled={removing}
                    >
                      <BookmarkIcon filled />
                    </button>
                  </article>
                );
              })}
            </section>
          ) : (
            <section className="saved-empty">
              <div className="saved-empty-orbit" aria-hidden="true">
                <StarIcon />
              </div>
              <span>Nothing saved yet</span>
              <p>When an idea feels right, save it here for later.</p>
              <button
                type="button"
                onClick={() => onNavigate('home')}
              >
                Find something for me
                <ArrowIcon />
              </button>
            </section>
          )}
        </div>
      )}

      <GlobalNavigation
        activeDestination="saved"
        onNavigate={onNavigate}
      />
    </main>
  );
}

function SavedDetail({
  item,
  removing,
  onBack,
  onPlan,
  onRemove,
}: {
  item: SavedPresentation;
  removing: boolean;
  onBack: () => void;
  onPlan: () => void;
  onRemove: () => void;
}) {
  return (
    <div className={`saved-detail-scroll ${removing ? 'is-removing' : ''}`}>
      <header className="saved-detail-header">
        <button type="button" onClick={onBack} aria-label="Back to Saved">
          <BackIcon />
        </button>
        <span>Saved idea</span>
        <span className="saved-detail-bookmark" aria-hidden="true">
          <BookmarkIcon filled />
        </span>
      </header>

      <div className="saved-detail-photo">
        <ActivityImage item={item} />
        <span>{formatCategory(item.category)}</span>
      </div>

      <section className="saved-detail-copy">
        <span className="saved-eyebrow">Kept close by you</span>
        <h1>{item.title}</h1>
        <div className="saved-detail-meta">
          <span><WalletIcon />{item.cost}</span>
          <span><ClockIcon />{item.duration}</span>
        </div>
        <p>{item.description}</p>
        {item.tags.length > 0 && (
          <div className="saved-tag-list" aria-label="Activity qualities">
            {item.tags.slice(0, 5).map((tag) => (
              <span key={tag}>{formatCategory(tag)}</span>
            ))}
          </div>
        )}
      </section>

      <div className="saved-detail-actions">
        <button type="button" className="saved-plan-button" onClick={onPlan}>
          <span>Plan this</span>
          <ArrowIcon />
        </button>
        <button
          type="button"
          className="saved-remove-button"
          onClick={onRemove}
          disabled={removing}
        >
          <BookmarkIcon filled />
          Remove from Saved
        </button>
      </div>
    </div>
  );
}

function ActivityImage({ item }: { item: SavedPresentation }) {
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

function createPresentation(saved: SavedActivity): SavedPresentation {
  const source = activities.find((activity) => activity.id === saved.activityId);
  const category = source?.category ?? saved.category ?? 'something-new';
  return {
    saved,
    source,
    title: source?.title ?? saved.title,
    description:
      source?.description ??
      saved.description ??
      'An idea you saved to revisit when the moment feels right.',
    image:
      source?.image ??
      saved.image ??
      categoryFallbacks[category] ??
      '/activity-fallbacks/golden-hour-walk.jpg',
    fallbackImage:
      source?.fallbackImage ??
      categoryFallbacks[category] ??
      '/activity-fallbacks/golden-hour-walk.jpg',
    imageAlt: source?.imageAlt ?? `${saved.title} activity`,
    category,
    cost: source
      ? formatCost(source.estimatedCost)
      : formatCost(saved.estimatedCost),
    duration: source
      ? formatDuration(source.estimatedDurationMinutes)
      : formatDuration(saved.estimatedDuration),
    tags: source?.tags ?? [],
  };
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

function formatCategory(value: string): string {
  const labels: Record<string, string> = {
    'food-drinks': 'Food & drinks',
    'something-new': 'Something new',
    'low-intensity': 'Low intensity',
    'low-cost': 'Low cost',
  };
  return labels[value] ?? value.charAt(0).toUpperCase() + value.slice(1);
}

function BookmarkIcon({ filled = false }: { filled?: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={filled ? 'filled' : ''}
    >
      <path d="M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21l-6-3.8L6 21V4.5Z" />
    </svg>
  );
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
