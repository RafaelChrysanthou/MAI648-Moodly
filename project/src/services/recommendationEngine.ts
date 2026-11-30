import { activityCatalogue as catalogue } from '../data/catalogue';
import { buildActivityVector, buildContextVector, buildUserVector, type MlpExperience } from '../mlp/features';
import { pretrainedRanker } from '../mlp/ranker';
import { getUserPreferences } from '../store/userDataStore';
import { closerThanCurrent, resolveAreaCenter } from './geoDistance';
import type { PlanningDuration, PlanningSession } from '../types/planning';
import type {
  RecommendationRequest,
  RecommendationResult,
  RecommendationOutcome,
  RecommendedActivity,
  MapRecommendation,
} from '../types/recommendation';
import type {
  DurationPreference,
  PersonalizationProfile,
} from '../types/userData';

const durationRanges: Record<PlanningDuration, { min: number; max: number }> = {
  'under-1h': { min: 0, max: 60 },
  '1-2h': { min: 60, max: 120 },
  '2-4h': { min: 120, max: 240 },
  'all-day': { min: 180, max: 720 },
};

export function hasMeaningfulPersonalization(
  profile: PersonalizationProfile
): boolean {
  return (
    profile.interests.length > 0 ||
    profile.preferredActivityTypes.length > 0 ||
    profile.savedActivityIds.length > 0 ||
    profile.historyActivityIds.length > 0 ||
    profile.likedActivityIds.length > 0 ||
    profile.dislikedActivityIds.length > 0 ||
    Object.keys(profile.feedbackCounts).length > 0
  );
}

export function checkActivityConstraints(
  activity: RecommendedActivity,
  session: PlanningSession
): string[] {
  const warnings: string[] = [];
  // Compare the *entire estimated range*, never just an overlapping part.
  if (activity.estimatedCost.min < session.minimumBudget ||
      activity.estimatedCost.max > session.maximumBudget) {
    warnings.push(`Estimated cost ${formatBudget(activity.estimatedCost.min, activity.estimatedCost.max)} is outside your ${formatBudget(session.minimumBudget, session.maximumBudget)} budget.`);
  }
  if (session.availableTime) {
    const time = durationRanges[session.availableTime];
    if (activity.estimatedDurationMinutes.max > time.max) {
      warnings.push(`Estimated duration ${formatActivityDuration(activity)} may exceed your available time (${formatDurationChoice(session.availableTime)}).`);
    }
  }
  // A named place must match the selected city/area; "nearby" alone
  // cannot establish physical proximity without coordinates.
  if (activity.venueCity) {
    const area = normalizeCyprusArea(session.location.area);
    if (session.location.mode !== 'area' || !area) {
      warnings.push('This venue is in ' + activity.venueCity + '; its distance from your location is not verified. Choose an area to check the city.');
    } else if (!matchesCyprusArea(area, activity.venueCity, activity.venueArea || '')) {
      warnings.push('This venue is in ' + activity.venueCity + ', not your selected area (' + session.location.area + ').');
    }
  }
  const explicitRequirements = session.accessibilityRequirements;
  const savedAccess = explicitRequirements == null
    ? getUserPreferences().accessibilityPreferences
    : null;
  const requirements = explicitRequirements == null
    ? (savedAccess && !savedAccess.preferNotToSpecify ? savedAccess.requirements : [])
    : explicitRequirements;
  const otherNeeds = explicitRequirements == null &&
    Boolean(savedAccess && !savedAccess.preferNotToSpecify && savedAccess.otherRequirements?.trim());
  for (const need of requirements) {
    const access = activity.accessibility;
    const supported = need === 'step-free' ? access?.stepFree === true && access?.wheelchair === true
      : need === 'minimal-walking' ? access?.minimalWalking === true
      : need === 'quieter-environments' ? access?.quiet === true
      : false;
    if (!supported) warnings.push('Accessibility need "' + need.replace(/-/g, ' ') + '" is not confirmed for this activity.');
  }
  if (otherNeeds) warnings.push('Your additional accessibility needs have not been individually verified for this venue.');
  if (requirements.length && activity.accessibility?.status === 'documented') {
    // The official listing is evidence, not a guarantee of current conditions.
    // No warning when the selected requirement is explicitly documented.
  }
  return warnings;
}

export async function recommendActivity(
  request: RecommendationRequest
): Promise<RecommendationOutcome> {
  if (!catalogue.length) return { status: 'no-results', reason: 'empty-catalogue', message: 'No activities are available right now.' };
  const excluded = new Set(request.excludeActivityIds ?? []);
  let candidates = filterExcludedCandidates(catalogue, excluded);
  if (!candidates.length) return { status: 'no-results', reason: 'exhausted', message: 'There are no more eligible suggestions with the current exclusions.' };

  const evaluated = candidates.map((activity) => ({
    activity,
    warnings: checkActivityConstraints(activity, request.session),
  }));
  const strict = evaluated.filter((item) => item.warnings.length === 0);
  let pool = strict.length ? strict : evaluated;

  if (request.refinement === 'closer') {
    if (request.session.location.mode !== 'area' || !request.session.location.area.trim()) {
      return { status: 'no-results', reason: 'closer-needs-area', message: 'Select an area before asking for a closer activity.' };
    }
    const reference = resolveAreaCenter(request.session.location.area);
    if (!reference) return { status: 'no-results', reason: 'closer-unsupported-area', message: `Proximity cannot be calculated for “${request.session.location.area}”.` };
    if (!request.currentActivity) return { status: 'no-results', reason: 'closer-current-missing-coordinates', message: 'The current activity has no location to compare.' };
    const closer = closerThanCurrent(strict.map((item) => item.activity), request.currentActivity, reference);
    if (closer === null) return { status: 'no-results', reason: 'closer-current-missing-coordinates', message: 'The current activity lacks valid coordinates, so its distance cannot be compared.' };
    if (!closer.length) return { status: 'no-results', reason: 'closer-none', message: `No eligible activity is closer to ${request.session.location.area} than the current suggestion.` };
    pool = strict.filter((item) => closer.some((activity) => activity.id === item.activity.id));
  }

  if (request.refinement === 'moreAffordable' && request.currentActivity) {
    const cheaper = pool.filter(({ activity }) =>
      averageCost(activity) < averageCost(request.currentActivity!)
    );
    if (cheaper.length) pool = cheaper;
  }
  if (!strict.length) {
    const fewestWarnings = Math.min(...pool.map((item) => item.warnings.length));
    pool = pool.filter((item) => item.warnings.length === fewestWarnings);
  }
  const ranked = await rankCandidates(pool.map((item) => item.activity), request);
  const selected = ranked[0];
  if (!selected) return { status: 'no-results', reason: 'exhausted', message: 'No eligible recommendation was found.' };
  const warnings = pool.find((item) => item.activity.id === selected.activity.id)?.warnings ?? [];
  const recommendation = {
      ...selected,
      constraintStatus: warnings.length ? 'alternative' as const : 'match' as const,
      constraintWarnings: warnings,
    };
  if (request.refinement === 'closer') recommendation.matchReasons = [
    `Closer to ${request.session.location.area} by approximate straight-line distance`,
    ...recommendation.matchReasons,
  ].slice(0, 5);
  return { status: 'success', recommendation };
}

export function filterExcludedCandidates(
  candidates: readonly RecommendedActivity[],
  excluded: ReadonlySet<string>,
): RecommendedActivity[] {
  return candidates.filter((activity) => !excluded.has(activity.id));
}

export async function recommendMappableActivities(
  request: RecommendationRequest
): Promise<MapRecommendation[]> {
  const excluded = new Set(request.excludeActivityIds ?? []);
  const eligible = catalogue
    .filter(
      (activity) =>
        !excluded.has(activity.id) &&
        Number.isFinite(activity.latitude) &&
        Number.isFinite(activity.longitude)
    )
    .filter((activity) => checkActivityConstraints(activity, request.session).length === 0);
  const ranked = await rankCandidates(eligible, request);
  return ranked.map((result) => ({
      ...result,
      constraintStatus: 'match' as const,
      constraintWarnings: [],
      matchPercentage: normalizeMatchScore(result.score),
    }));
}

export function normalizeMatchScore(score: number): number {
  return Math.max(0, Math.min(100, Math.round(score * 100)));
}

async function rankCandidates(activitiesToRank: RecommendedActivity[], request: RecommendationRequest): Promise<Array<Omit<RecommendationResult, 'constraintStatus' | 'constraintWarnings'>>> {
  if (!activitiesToRank.length) return [];
  const preferences = structuredClone(request.profile.mlpPreferences);
  const refinementExperience: Partial<Record<RecommendationRequest['refinement'] & string, MlpExperience>> = {
    moreFun: 'fun', moreRelaxing: 'relaxing', moreSocial: 'social',
  };
  const experience = request.refinement ? refinementExperience[request.refinement] : undefined;
  if (experience) preferences.experiences[experience] = Math.min(1, preferences.experiences[experience] + 0.15);
  const scores = await pretrainedRanker.rankActivities(
    buildUserVector(preferences),
    buildContextVector(request.session),
    activitiesToRank.map((activity) => ({ activityId: activity.id, vector: buildActivityVector(activity) }))
  );
  const byId = new Map(activitiesToRank.map((activity) => [activity.id, activity]));
  return scores.flatMap(({ activityId, score }) => {
    const activity = byId.get(activityId);
    return activity ? [{ ...explainActivity(activity, request), score }] : [];
  });
}

function explainActivity(activity: RecommendedActivity, request: RecommendationRequest): Omit<RecommendationResult, 'score' | 'constraintStatus' | 'constraintWarnings'> {
  const { session, profile } = request;
  const matchReasons: string[] = [];
  const personalizationReasons: string[] = [];

  if (activity.moods.includes(session.mood)) {
    matchReasons.push(`Matches your ${capitalize(session.mood)} mood`);
  }

  const budgetFit = getBudgetFit(activity, session);
  if (budgetFit.reason) matchReasons.push(budgetFit.reason);

  const durationFit = getDurationFit(activity, session.availableTime);
  if (durationFit.reason) matchReasons.push(durationFit.reason);

  if (session.company && activity.suitableCompany.includes(session.company)) {
    matchReasons.push(`Works well ${companyPhrase(session.company)}`);
  }

  const interestMatches = activity.interests.filter((interest) =>
    session.interests.includes(interest)
  );
  if (session.interests.length && interestMatches.length) {
    matchReasons.push(
      `Connects with your interest in ${formatInterest(interestMatches[0])}`
    );
  }

  if (activity.interests.some((interest) => profile.explicitInterests.includes(interest))) personalizationReasons.push(`Reflects your interest in ${formatInterest(activity.category)}`);
  if (profile.savedActivityIds.includes(activity.id)) personalizationReasons.push("Builds on an idea you've saved");

  return {
    activity,
    matchReasons: matchReasons.slice(0, 5),
    personalizationReasons: personalizationReasons.slice(0, 2),
  };
}

function getBudgetFit(
  activity: RecommendedActivity,
  session: PlanningSession
): { score: number; reason?: string } {
  const selected = {
    min: session.minimumBudget,
    max: session.maximumBudget,
  };
  const cost = activity.estimatedCost;
  const overlaps = cost.min <= selected.max && cost.max >= selected.min;
  const fullyInside = cost.min >= selected.min && cost.max <= selected.max;

  if (fullyInside) {
    return {
      score: 28,
      reason: `Within your ${formatBudget(selected.min, selected.max)} budget`,
    };
  }
  if (overlaps) {
    return {
      score: 17,
      reason: undefined,
    };
  }

  const distance =
    cost.min > selected.max
      ? cost.min - selected.max
      : selected.min - cost.max;
  return { score: -Math.min(28, 10 + distance) };
}

function getDurationFit(
  activity: RecommendedActivity,
  duration: PlanningDuration | null
): { score: number; reason?: string } {
  if (!duration) return { score: 0 };
  const available = durationRanges[duration];
  const fits = activity.estimatedDurationMinutes.max <= available.max;
  return fits
    ? { score: 22, reason: `Fits the ${formatDurationChoice(duration)} you have` }
    : { score: -20 };
}

function scorePersonalization(
  activity: RecommendedActivity,
  profile: PersonalizationProfile,
  reasons: string[]
): number {
  let score = 0;

  if (profile.dislikedActivityIds.includes(activity.id)) score -= 14;
  if (profile.likedActivityIds.includes(activity.id)) {
    score += 8;
    reasons.push("Similar to an idea you've loved before");
  }
  if (profile.savedActivityIds.includes(activity.id)) {
    score += 5;
    reasons.push("Builds on an idea you've saved");
  }

  const categoryEvidence =
    profile.savedCategories.includes(activity.category) ||
    profile.historyCategories.includes(activity.category) ||
    profile.preferredActivityTypes.includes(activity.category);
  if (categoryEvidence) {
    score += 6;
    reasons.push(`Inspired by your interest in ${formatInterest(activity.category)}`);
  }

  if (profile.positiveSignals.includes(activity.category)) score += 4;
  if (profile.negativeSignals.includes(activity.category)) score -= 7;

  const learnedInterest = activity.interests.some((interest) =>
    profile.interests.includes(interest)
  );
  if (learnedInterest) {
    score += 5;
    if (!categoryEvidence) reasons.push('Reflects your saved preferences');
  }

  if (
    profile.feedbackCounts.moreRelaxing &&
    activity.tags.includes('relaxing')
  ) score += 2;
  if (profile.feedbackCounts.moreFun && activity.tags.includes('fun')) score += 2;
  if (profile.feedbackCounts.moreSocial && activity.tags.includes('social')) score += 2;
  if (
    profile.feedbackCounts.moreAffordable &&
    activity.estimatedCost.max <= 15
  ) score += 2;

  return Math.min(score, 14);
}

function scoreRefinement(
  activity: RecommendedActivity,
  refinement?: RecommendationRequest['refinement'],
  currentActivity?: RecommendedActivity
): number {
  if (!refinement) return 0;
  if (refinement === 'moreAffordable') {
    return currentActivity
      ? Math.max(0, averageCost(currentActivity) - averageCost(activity)) * 1.4
      : Math.max(0, 30 - averageCost(activity));
  }
  if (refinement === 'moreFun') {
    return activity.tags.some((tag) => ['fun', 'playful', 'lively'].includes(tag))
      ? 26
      : 0;
  }
  if (refinement === 'moreRelaxing') {
    return activity.tags.some((tag) =>
      ['relaxing', 'wellness', 'low-intensity'].includes(tag)
    )
      ? 26
      : 0;
  }
  if (refinement === 'moreSocial') {
    return activity.tags.some((tag) =>
      ['social', 'interactive', 'conversation'].includes(tag)
    )
      ? 26
      : 0;
  }
  if (refinement === 'closer') {
    return activity.tags.includes('nearby') || activity.locationType === 'flexible'
      ? 24
      : activity.locationType === 'indoor'
        ? 5
        : 0;
  }
  if (refinement === 'different' && currentActivity) {
    return activity.category === currentActivity.category ? -24 : 18;
  }
  return 0;
}

export function formatBudget(min: number, max: number): string {
  if (min === 0 && max === 0) return 'free';
  return `€${min}–€${max}`;
}

export function formatActivityDuration(activity: RecommendedActivity): string {
  const { min, max } = activity.estimatedDurationMinutes;
  const format = (minutes: number) =>
    minutes < 60
      ? `${minutes}m`
      : minutes % 60 === 0
        ? `${minutes / 60}h`
        : `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
  return `${format(min)}–${format(max)}`;
}

export function formatInterest(value: string): string {
  const labels: Record<string, string> = {
    'food-drinks': 'food & drinks',
    outdoors: 'the outdoors',
    culture: 'culture',
    entertainment: 'entertainment',
    wellness: 'wellness',
    adventure: 'adventure',
    creative: 'creative time',
    'something-new': 'trying something new',
  };
  return labels[value] ?? value;
}

export function durationPreference(
  duration: PlanningDuration | null
): DurationPreference | undefined {
  if (!duration) return undefined;
  const range = durationRanges[duration];
  return {
    minMinutes: range.min,
    maxMinutes: range.max,
  };
}

function averageCost(activity: RecommendedActivity): number {
  return (activity.estimatedCost.min + activity.estimatedCost.max) / 2;
}

function formatDurationChoice(duration: PlanningDuration): string {
  const labels: Record<PlanningDuration, string> = {
    'under-1h': 'under an hour',
    '1-2h': '1–2 hours',
    '2-4h': '2–4 hours',
    'all-day': 'day',
  };
  return labels[duration];
}

function companyPhrase(company: NonNullable<PlanningSession['company']>): string {
  const labels = {
    alone: 'for time on your own',
    partner: 'for two people',
    friends: 'with friends',
    family: 'with family',
  };
  return labels[company];
}

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function normalizeCyprusArea(value: string): string {
  return value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9α-ω]+/g, ' ').trim();
}
function matchesCyprusArea(area: string, city: string, locality: string): boolean {
  const aliases: Record<string, string[]> = {
    Nicosia: ['nicosia','lefkosia','λευκωσια'],
    Limassol: ['limassol','lemesos','λεμεσος'],
    Larnaca: ['larnaca','larnaka','λαρνακα'],
    Paphos: ['paphos','pafos','παφος'],
    'Agia Napa': ['agia napa','ayia napa','αγια ναπα','famagusta'],
    'Protaras / Paralimni': ['protaras','paralimni','πρωταρας','παραλιμνι','famagusta'],
  };
  const keys = [...(aliases[city] || []), normalizeCyprusArea(city), normalizeCyprusArea(locality)];
  return keys.some((key) => key && (area === key || area.includes(key) || key.includes(area)));
}
