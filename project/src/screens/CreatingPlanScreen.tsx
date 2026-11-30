import React, { useEffect, useMemo, useRef, useState } from 'react';
import { getVenuePhotos, VenuePhoto } from '../services/venuePhotos';
import {
  GlobalDestination,
  GlobalNavigation,
} from '../components/layout/GlobalNavigation';
import { useAuth } from '../contexts/AuthContext';
import {
  addActivityToHistory,
  addFeedback,
  getActivityHistory,
  getPersonalizationProfile,
  isActivitySaved,
  removeActivityFromHistory,
  removeSavedActivity,
  saveActivity,
  setActivityRating,
  subscribeToUserData,
} from '../store/userDataStore';
import { PlanningSession } from '../types/planning';
import {
  RecommendationRefinement,
  RecommendationResult,
} from '../types/recommendation';
import {
  durationPreference,
  formatActivityDuration,
  formatBudget,
  formatInterest,
  hasMeaningfulPersonalization,
  recommendActivity,
  recommendMappableActivities,
} from '../services/recommendationEngine';
import { getGoogleMapsUrl } from '../services/maps';

const CyprusMapScreen = React.lazy(() =>
  import('./CyprusMapScreen').then((module) => ({
    default: module.CyprusMapScreen,
  }))
);

const refinementOptions: Array<{
  type: RecommendationRefinement;
  label: string;
}> = [
  { type: 'moreAffordable', label: 'Affordable' },
  { type: 'moreFun', label: 'Fun' },
  { type: 'moreRelaxing', label: 'Relaxing' },
  { type: 'moreSocial', label: 'Social' },
  { type: 'closer', label: 'Closer to selected area' },
  { type: 'different', label: 'Something different' },
];

export function CreatingPlanScreen({
  session,
  onBack,
  onNavigate,
}: {
  session: PlanningSession;
  onBack: () => void;
  onNavigate: (destination: GlobalDestination) => void;
}) {
  const { user } = useAuth();
  const [profileRevision, setProfileRevision] = useState(0);
  useEffect(() => subscribeToUserData(() => setProfileRevision((value) => value + 1)), []);
  const latestProfile = useMemo(
    () => getPersonalizationProfile(),
    [user?.id, profileRevision]
  );
  const personalized = hasMeaningfulPersonalization(latestProfile);
  const [phase, setPhase] = useState<'creating' | 'result'>('creating');
  const [showMap, setShowMap] = useState(false);
  const [messageIndex, setMessageIndex] = useState(0);
  const [recommendation, setRecommendation] = useState<RecommendationResult | null>(null);
  const [requestMessage, setRequestMessage] = useState<string | null>(null);
  const [refinementError, setRefinementError] = useState(false);
  const [failedRefinement, setFailedRefinement] = useState<RecommendationRefinement | undefined>();
  const [initialError, setInitialError] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [retryCounter, setRetryCounter] = useState(0);
  const requestSequence = useRef(0);
  const refinementTimer = useRef<number | null>(null);
  useEffect(() => () => {
    if (refinementTimer.current !== null) window.clearTimeout(refinementTimer.current);
    requestSequence.current += 1;
    mapRequestSequence.current += 1;
  }, []);
  useEffect(() => {
    const requestId = ++requestSequence.current;
    setRecommendation(null);
    setSeenIds([]);
    setInitialLoading(true); setInitialError(false); setRequestMessage(null);
    (async () => {
      try {
        const outcome = await recommendActivity({ session, profile: getPersonalizationProfile() });
        if (requestId !== requestSequence.current) return;
        if (outcome.status === 'success') setRecommendation(outcome.recommendation);
        else setRequestMessage(outcome.message);
      } catch {
        if (requestId === requestSequence.current) {
          setInitialError(true);
          setRequestMessage('We could not create a recommendation. Please try again.');
        }
      } finally {
        if (requestId === requestSequence.current) setInitialLoading(false);
      }
    })();
    return () => { requestSequence.current += 1; };
  }, [user?.id, session, retryCounter]);
  const [venuePhotos, setVenuePhotos] = useState<VenuePhoto[]>([]);
  useEffect(() => {
    let active = true;
    if (!recommendation) return () => { active = false; };
    setVenuePhotos([]);
    getVenuePhotos(recommendation.activity.id, recommendation.activity.title)
      .then(photos => { if (active) setVenuePhotos(photos); });
    return () => { active = false; };
  }, [recommendation?.activity.id, recommendation?.activity.title]);
  const venuePhoto = venuePhotos.length ? venuePhotos[0] : null;
  // Never show an unrelated stock image while a venue photo is loading.
  const displayImage = venuePhoto?.url || recommendation?.activity.image || recommendation?.activity.fallbackImage || '';
  const [isRefining, setIsRefining] = useState(false);
  const [refiningLabel, setRefiningLabel] = useState('Finding a better fit…');
  const [seenIds, setSeenIds] = useState<string[]>([]);
  const [saved, setSaved] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(
    () =>
      new Set(
        getActivityHistory()
          .filter((entry) => entry.selected)
          .map((entry) => entry.activityId)
      )
  );
  const [feedbackByActivity, setFeedbackByActivity] = useState<
    Record<string, 'liked' | 'disliked' | null>
  >({});
  const [isAccepting, setIsAccepting] = useState(false);
  const [acceptedAction, setAcceptedAction] = useState<{
    activityId: string;
    historyEntryId: string;
  } | null>(null);
  const acceptanceLock = useRef(false);
  const [mapRecommendations, setMapRecommendations] = useState<Awaited<ReturnType<typeof recommendMappableActivities>>>([]);
  const [mapError, setMapError] = useState<string | null>(null);
  const [mapLoading, setMapLoading] = useState(false);
  const mapRequestSequence = useRef(0);
  useEffect(() => {
    const requestId = ++mapRequestSequence.current;
    setMapLoading(true); setMapError(null);
    (async () => {
      try {
        const results = await recommendMappableActivities({
        session,
        profile: latestProfile,
        excludeActivityIds: [],
        });
        if (requestId === mapRequestSequence.current) setMapRecommendations(results);
      } catch {
        if (requestId === mapRequestSequence.current) setMapError('Map recommendations could not be refreshed. Try again.');
      } finally {
        if (requestId === mapRequestSequence.current) setMapLoading(false);
      }
    })();
    return () => { mapRequestSequence.current += 1; };
  }, [latestProfile, session]);

  const creatingMessages = [
    `Considering your ${capitalize(session.mood)} mood…`,
    `Keeping your ${formatBudget(session.minimumBudget, session.maximumBudget)} budget in mind…`,
    'Matching the time you have…',
    personalized
      ? "Looking at what you've enjoyed before…"
      : "Learning from today's choices…",
  ];

  useEffect(() => {
    const messageTimer = window.setInterval(() => {
      setMessageIndex((current) =>
        Math.min(current + 1, creatingMessages.length - 1)
      );
    }, 480);
    const resultTimer = window.setTimeout(() => setPhase('result'), 2050);
    return () => {
      window.clearInterval(messageTimer);
      window.clearTimeout(resultTimer);
    };
  }, []);

  useEffect(() => {
    if (recommendation) {
      setSaved(isActivitySaved(recommendation.activity.id));
      setSeenIds((current) => [...new Set([...current, recommendation.activity.id])]);
    }
  }, [recommendation]);

  if (!recommendation && (initialLoading || requestMessage)) {
    return (
      <main className="creating-plan-screen">
        <div className="creating-center" role={initialError ? 'alert' : 'status'}>
          <p>{initialLoading ? 'Preparing your recommendation…' : requestMessage}</p>
          {!initialLoading && (
            <div className="recommendation-secondary-actions">
              {initialError && <button type="button" onClick={() => setRetryCounter((value) => value + 1)}>Retry</button>}
              <button type="button" onClick={onBack}>Edit planning choices</button>
            </div>
          )}
        </div>
      </main>
    );
  }
  if (!recommendation) {
    return (
      <main className="creating-plan-screen">
        <div className="creating-center" role="status">Preparing your recommendation…</div>
      </main>
    );
  }
  const activeRecommendation = recommendation;

  function feedbackContext() {
    return {
      recommendationId: `recommendation_${activeRecommendation.activity.id}_${Date.now()}`,
      mood: session.mood,
      activityCategory: activeRecommendation.activity.category,
      budget: {
        min: session.minimumBudget,
        max: session.maximumBudget,
        currency: 'EUR',
      },
      availableTime: durationPreference(session.availableTime),
      company: session.company ?? undefined,
      location:
        session.location.mode === 'area'
          ? session.location.area.trim()
          : session.location.mode ?? undefined,
    };
  }

  function handleSave() {
    if (saved) {
      removeSavedActivity(activeRecommendation.activity.id);
      setSaved(false);
      return;
    }

    saveActivity({
      activityId: activeRecommendation.activity.id,
      title: activeRecommendation.activity.title,
      image: displayImage,
      category: activeRecommendation.activity.category,
      description: activeRecommendation.activity.description,
      estimatedCost: {
        ...activeRecommendation.activity.estimatedCost,
        currency: 'EUR',
      },
      estimatedDuration: {
        minMinutes:
          activeRecommendation.activity.estimatedDurationMinutes.min,
        maxMinutes:
          activeRecommendation.activity.estimatedDurationMinutes.max,
      },
      location:
        session.location.mode === 'area'
          ? session.location.area.trim()
          : session.location.mode ?? undefined,
    });
    setSaved(true);
  }

  function handleChoose() {
    const activity = activeRecommendation.activity;
    if (
      selectedIds.has(activity.id) ||
      isAccepting ||
      acceptanceLock.current
    ) return;

    acceptanceLock.current = true;
    setIsAccepting(true);
    try {
      const historyEntry = addActivityToHistory({
        activityId: activity.id,
        activityTitle: activity.title,
        activityImage: displayImage,
        activityCategory: activity.category,
        selectedMood: session.mood,
        budget: {
          min: session.minimumBudget,
          max: session.maximumBudget,
          currency: 'EUR',
        },
        availableTime: durationPreference(session.availableTime),
        company: session.company ?? undefined,
        location:
          session.location.mode === 'area'
            ? session.location.area.trim()
            : session.location.mode ?? undefined,
        interests: session.interests,
        selected: true,
        completed: false,
      });
      setSelectedIds((current) => new Set(current).add(activity.id));
      setAcceptedAction({
        activityId: activity.id,
        historyEntryId: historyEntry.id,
      });
    } finally {
      acceptanceLock.current = false;
      setIsAccepting(false);
    }
  }

  function handleUndoAcceptance() {
    if (!acceptedAction) return;
    const removed = removeActivityFromHistory(
      acceptedAction.historyEntryId
    );
    if (!removed) return;

    setSelectedIds((current) => {
      const next = new Set(current);
      next.delete(acceptedAction.activityId);
      return next;
    });
    setAcceptedAction(null);
  }

  function handleFeeling(type: 'liked' | 'disliked') {
    const activityId = activeRecommendation.activity.id;
    if (feedbackByActivity[activityId] === type) {
      setActivityRating(activityId, null);
      setFeedbackByActivity((current) => ({ ...current, [activityId]: null }));
      return;
    }
    addFeedback({
      activityId,
      type,
      signals: [type],
      ...feedbackContext(),
    });
    setFeedbackByActivity((current) => ({ ...current, [activityId]: type }));
  }

  function handleRefinement(refinement: RecommendationRefinement) {
    addFeedback({
      activityId: activeRecommendation.activity.id,
      type: refinement,
      signals: [refinement],
      ...feedbackContext(),
    });
    regenerate(refinement);
  }

  function regenerate(
    refinement?: RecommendationRefinement,
    neutral = false
  ) {
    const current = activeRecommendation.activity;
    setRefiningLabel(
      neutral ? 'Finding another idea…' : 'Finding a better fit…'
    );
    setIsRefining(true);
    setRequestMessage(null);
    setRefinementError(false);
    setFailedRefinement(undefined);

    const requestId = ++requestSequence.current;
    if (refinementTimer.current !== null) window.clearTimeout(refinementTimer.current);
    refinementTimer.current = window.setTimeout(async () => {
      const exclusion =
        refinement === 'different' || neutral
          ? [...new Set([...seenIds, current.id])]
          : [current.id];
      try {
        const outcome = await recommendActivity({
          session,
          profile: getPersonalizationProfile(),
          refinement,
          currentActivity: current,
          excludeActivityIds: exclusion,
        });
        if (requestId !== requestSequence.current) return;
        if (outcome.status === 'success') {
          setRecommendation(outcome.recommendation);
          setSeenIds((currentIds) => [...new Set([...currentIds, outcome.recommendation.activity.id])]);
        } else {
          setRequestMessage(outcome.message);
        }
      } catch {
        if (requestId === requestSequence.current) {
          setRefinementError(true);
          setFailedRefinement(refinement);
          setRequestMessage('We could not refresh this recommendation. Please try again.');
        }
      } finally {
        if (requestId === requestSequence.current) setIsRefining(false);
      }
    }, 720);
  }

  if (phase === 'creating') {
    return (
      <main className="creating-plan-screen">
        <button
          type="button"
          className="creating-back"
          onClick={onBack}
          aria-label="Back to planning"
        >
          <BackIcon />
        </button>
        <Progress />

        <div className="creating-center">
          <div className="creating-orbit" aria-hidden="true">
            <span />
            <span />
            <div><StarIcon /></div>
          </div>
          <span className="creating-eyebrow">Moodly is thinking</span>
          <h1>Creating something<br />for you</h1>
          <p>Matching your mood, budget and preferences.</p>
          <div className="creating-message" aria-live="polite">
            <span key={messageIndex}>{creatingMessages[messageIndex]}</span>
          </div>
        </div>
      </main>
    );
  }

  if (showMap) {
    return (
      <React.Suspense
        fallback={
          <main className="cyprus-map-screen">
            <div className="cyprus-map-loading" role="status">
              Preparing your map…
            </div>
          </main>
        }
      >
        <CyprusMapScreen
          recommendations={mapRecommendations}
          onBack={() => setShowMap(false)}
          onViewDetails={(selected) => {
            setRecommendation(selected);
            setShowMap(false);
          }}
          onNavigate={onNavigate}
        />
      </React.Suspense>
    );
  }

  const { activity, matchReasons, personalizationReasons, constraintStatus, constraintWarnings } = activeRecommendation;
  const isAlternative = constraintStatus === 'alternative';
  const isSelected = selectedIds.has(activity.id);
  const feeling = feedbackByActivity[activity.id];
  const mapsUrl = getGoogleMapsUrl(activity);

  return (
    <main className="recommendation-screen">
      <div className="recommendation-scroll with-global-nav">
        <header className="recommendation-header">
          <button type="button" onClick={onBack} aria-label="Back to planning">
            <BackIcon />
          </button>
          <span className="result-brand"><StarIcon /> moodly</span>
        </header>
        <Progress />

        {requestMessage && (
          <section className="moodly-constraint-warning" role={refinementError ? 'alert' : 'status'}>
            <p>{requestMessage}</p>
            {refinementError && <button type="button" onClick={() => regenerate(failedRefinement)}>Retry</button>}
          </section>
        )}

        {mapError && (
          <section className="moodly-constraint-warning" role="alert">
            <p>{mapError}</p>
            <button type="button" onClick={() => setProfileRevision((value) => value + 1)}>Retry map</button>
          </section>
        )}

        <section className="recommendation-intro">
          <span><StarIcon /> Picked for you</span>
          <h1>{isAlternative ? "Here is an alternative." : "This feels like you."}</h1>
          <p>
            {personalized
              ? "Made from today's choices + what Moodly learns about you"
              : "Made from today's choices"}
          </p>
        </section>

        <button
          type="button"
          className="recommendation-map-action"
          onClick={() => setShowMap(true)}
        >
          <span><MapPinIcon /></span>
          <span>
            <strong>Explore on Map</strong>
            <small>{mapLoading ? 'Refreshing map recommendationsâ€¦' : 'See matching Cyprus places in map or list view'}</small>
          </span>
          <ArrowIcon />
        </button>

        {isAlternative && (
          <section className="moodly-constraint-warning" role="alert" aria-label="Alternative does not meet all requirements">
            <strong>⚠ Alternative — not a confirmed match</strong>
            <p>No available catalogue activity meets every required constraint. This suggestion is shown for consideration only.</p>
            <ul>{constraintWarnings.map((warning) => <li key={warning}>{warning}</li>)}</ul>
            <p>Change your preferences to find a full match. Do not book an activity until its suitability is confirmed.</p>
            <button type="button" onClick={onBack}>Change preferences</button>
          </section>
        )}
        <article
          className={`recommendation-card ${isRefining ? 'is-refining' : ''}`}
          aria-busy={isRefining}
        >
          <div className="recommendation-photo">
            {displayImage ? (
              <img
                key={`${activity.id}:${displayImage}`}
                src={displayImage}
                alt={`Photo candidate for ${activity.title}`}
                onError={(event) => {
                  // Hide a broken image instead of reverting to unrelated stock photography.
                  event.currentTarget.style.display = 'none';
                }}
              />
            ) : (
              <div role="img" aria-label={`Photo unavailable for ${activity.title}`}
                style={{width:'100%',height:'100%',minHeight:220,display:'flex',alignItems:'center',justifyContent:'center',background:'linear-gradient(135deg,#ede6f4,#e5e6f0)',color:'#695c7a',fontSize:'calc(14px + var(--moodly-text-increase))',textAlign:'center',padding:24}}>
                Photo of this place not available yet
              </div>
            )}
            <span>{formatInterest(activity.category)}</span>
            {venuePhoto?.descriptionUrl && (
              <a href={venuePhoto.descriptionUrl} target="_blank" rel="noopener noreferrer"
                style={{ position: 'absolute', right: 10, bottom: 10, zIndex: 3, fontSize: 'calc(10px + var(--moodly-text-increase))', color: 'white', background: 'rgba(0,0,0,.65)', borderRadius: 8, padding: '3px 6px' }}>
                Photo: {venuePhoto.attribution} · Commons
              </a>
            )}
            <div className="photo-vignette" />
          </div>
          <div className="recommendation-copy">
            <h2>{activity.title}</h2>
            <div className="recommendation-meta">
              <span><WalletIcon />{formatBudget(activity.estimatedCost.min, activity.estimatedCost.max)}</span>
              <span><ClockIcon />{formatActivityDuration(activity)}</span>
              <span><PeopleIcon />{companyLabel(session.company)}</span>
            </div>
            <p>{activity.description}</p>
            <small>Estimated prototype cost; availability is not live.</small>
            {mapsUrl && (
              <a
                className="moodly-maps-link"
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Find ${activity.title} on Google Maps (opens in a new tab)`}
              >
                <MapPinIcon />
                <span>View on Google Maps</span>
                <ExternalLinkIcon />
              </a>
            )}
          </div>
          {isRefining && (
            <div className="refining-overlay">
              <div><StarIcon /></div>
              <strong>{refiningLabel}</strong>
            </div>
          )}
        </article>

        <section className="fit-card">
          <div className="fit-heading">
            <span>{isAlternative ? 'Why this might interest you' : 'Why this fits you'}</span>
            <StarIcon />
          </div>
          <ul>
            {matchReasons.map((reason) => (
              <li key={reason}><CheckIcon />{reason}</li>
            ))}
            {personalizationReasons.map((reason) => (
              <li key={reason} className="personalized-reason">
                <StarIcon />{reason}
              </li>
            ))}
          </ul>
        </section>

        <button
          type="button"
          className={`choose-plan ${isSelected ? 'selected' : ''}`}
          onClick={handleChoose}
          disabled={isAlternative || isSelected || isAccepting}
        >
          <span>
            {isSelected
              ? 'Plan chosen'
              : isAccepting
                ? 'Adding plan…'
                : isAlternative ? 'Unavailable until requirements are met' : 'Choose this plan'}
          </span>
          {isSelected ? <CheckIcon /> : <ArrowIcon />}
        </button>

        <div className="recommendation-secondary-actions">
          <button type="button" onClick={handleSave} aria-pressed={saved} disabled={isAlternative}>
            <BookmarkIcon filled={saved} />
            {saved ? 'Saved' : 'Save'}
          </button>
          <button type="button" onClick={() => regenerate(undefined, true)}>
            <RefreshIcon />
            Show me another
          </button>
        </div>

        <section className="feedback-card">
          <div className="feeling-row">
            <div>
              <span>How does this idea feel?</span>
              <p>Your response helps Moodly learn.</p>
            </div>
            <div>
              <button
                type="button"
                className={feeling === 'liked' ? 'active' : ''}
                onClick={() => handleFeeling('liked')}
                aria-pressed={feeling === 'liked'}
              >
                <HeartIcon />Love this
              </button>
              <button
                type="button"
                className={feeling === 'disliked' ? 'active' : ''}
                onClick={() => handleFeeling('disliked')}
                aria-pressed={feeling === 'disliked'}
              >
                Not for me
              </button>
            </div>
          </div>
          <div className="refinement-block">
            <span>Make it more…</span>
            <div>
              {refinementOptions.map((option) => (
                <button
                  type="button"
                  key={option.type}
                  onClick={() => handleRefinement(option.type)}
                  disabled={isRefining}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        </section>
        <div className="result-spacer" />
      </div>
      {acceptedAction && (
        <div className="acceptance-toast" role="status">
          <span className="acceptance-toast-icon"><CheckIcon /></span>
          <span>
            <strong>Added to your plans</strong>
            <small>This plan is now part of your History.</small>
          </span>
          <button type="button" onClick={handleUndoAcceptance}>Undo</button>
        </div>
      )}
      <GlobalNavigation onNavigate={onNavigate} />
    </main>
  );
}

function Progress() {
  return (
    <div className="planning-progress result-progress" aria-label="Planning progress">
      <span className="complete">01 Mood <i>✓</i></span>
      <span className="complete">02 Your plan <i>✓</i></span>
      <span className="active">03 Results</span>
    </div>
  );
}

function companyLabel(company: PlanningSession['company']): string {
  const labels = {
    alone: 'Solo',
    partner: 'For two',
    friends: 'Friends',
    family: 'Family',
  };
  return company ? labels[company] : 'Flexible';
}

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function BackIcon() {
  return <svg viewBox="0 0 20 20" aria-hidden="true"><path d="m12.5 4.5-5.5 5 5.5 5" /></svg>;
}
function StarIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.7c.5 5.8 3.5 8.8 9.3 9.3-5.8.5-8.8 3.5-9.3 9.3C11.5 15.5 8.5 12.5 2.7 12c5.8-.5 8.8-3.5 9.3-9.3Z" /></svg>;
}
function CheckIcon() {
  return <svg viewBox="0 0 20 20" aria-hidden="true"><path d="m5 10.3 3.2 3.2 6.8-7" /></svg>;
}
function ArrowIcon() {
  return <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h12M12 6l4 4-4 4" /></svg>;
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
function BookmarkIcon({ filled }: { filled: boolean }) {
  return <svg viewBox="0 0 20 20" aria-hidden="true" className={filled ? 'filled' : ''}><path d="M5 3.5h10v13L10 13l-5 3.5v-13Z" /></svg>;
}
function RefreshIcon() {
  return <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M15.5 6.5A6 6 0 1 0 16 13M15.5 3v3.5H12" /></svg>;
}
function HeartIcon() {
  return <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 16.5S3.5 13 3.5 7.8C3.5 4.7 7.3 4 10 6.7 12.7 4 16.5 4.7 16.5 7.8 16.5 13 10 16.5 10 16.5Z" /></svg>;
}

function MapPinIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg>;
}
function ExternalLinkIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M13 5h6v6M19 5l-9 9"/><path d="M19 13v6H5V5h6"/></svg>;
}
