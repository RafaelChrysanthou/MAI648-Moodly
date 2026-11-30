import { getSession, getUsers } from './authStore';
import type {
  ActivityFeedback,
  ActivityFeedbackInput,
  ActivityHistoryEntry,
  ActivityHistoryInput,
  ActivityHistoryUpdate,
  FeedbackSignal,
  FeedbackType,
  PersonalizationProfile,
  RepeatPlanContext,
  SavedActivity,
  SavedActivityInput,
  UserPersonalData,
  UserPreferences,
  UserPreferencesUpdate,
} from '../types/userData';
import { createDefaultUserPreferences } from '../types/userData';
import type { User } from '../types/auth';
import { findCatalogueActivity } from '../data/catalogue';
import {
  EXPERIENCES,
  INTERESTS,
  TAGS,
  initializePreferences,
  type Preferences as MlpPreferences,
} from '../mlp/features';

const USER_DATA_KEY = 'moodly_user_data';
const STORE_VERSION = 4;
const storeListeners = new Set<() => void>();

interface UserDataStore {
  version: typeof STORE_VERSION;
  users: Record<string, UserPersonalData>;
}

export class UserDataError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'UserDataError';
  }
}

function createId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

function createEmptyPersonalData(): UserPersonalData {
  return {
    version: STORE_VERSION,
    preferences: createDefaultUserPreferences(),
    mlpPreferenceBaseline: initializePreferences(),
    mlpFeedbackByActivity: {},
    savedActivities: [],
    activityHistory: [],
    feedback: [],
    updatedAt: new Date().toISOString(),
  };
}

function activityDimensions(activityId: string): { interests: string[]; experiences: string[] } {
  const activity = findCatalogueActivity(activityId);
  if (!activity) return { interests: [], experiences: [] };
  const tags = activity.tags.map((tag) => tag.toLowerCase());
  return {
    interests: activity.interests.filter((value) => INTERESTS.includes(value)),
    experiences: EXPERIENCES.filter((experience) =>
      TAGS[experience].some((tag) => tags.includes(tag))
    ),
  };
}

function normalizeMlpBaseline(value: unknown, explicitInterests: string[], explicitExperiences: string[]): MlpPreferences {
  const fallback = initializePreferences(explicitInterests, explicitExperiences);
  if (!value || typeof value !== 'object') return fallback;
  const candidate = value as Partial<MlpPreferences>;
  const valid = (input: unknown) => typeof input === 'number' && Number.isFinite(input) && input >= 0 && input <= 1;
  return {
    interests: Object.fromEntries(INTERESTS.map((key) => [key, valid(candidate.interests?.[key]) ? candidate.interests![key] : fallback.interests[key]])) as MlpPreferences['interests'],
    experiences: Object.fromEntries(EXPERIENCES.map((key) => [key, valid(candidate.experiences?.[key]) ? candidate.experiences![key] : fallback.experiences[key]])) as MlpPreferences['experiences'],
  };
}

function migrateFeedbackState(data: UserPersonalData): UserPersonalData['mlpFeedbackByActivity'] {
  const existing = data.mlpFeedbackByActivity;
  if (existing && typeof existing === 'object') return existing;
  const result: UserPersonalData['mlpFeedbackByActivity'] = {};
  const ensure = (activityId: string) => result[activityId] ??= { saved: false, rating: null, ...activityDimensions(activityId) };
  for (const saved of data.savedActivities ?? []) ensure(saved.activityId).saved = true;
  for (const entry of data.feedback ?? []) {
    const normalized = normalizeFeedbackEntry(entry);
    if (normalized.signals.includes('liked')) ensure(entry.activityId).rating = 'liked';
    if (normalized.signals.includes('disliked')) ensure(entry.activityId).rating = 'disliked';
  }
  return result;
}

function deriveMlpPreferences(data: UserPersonalData): MlpPreferences {
  const output = structuredClone(data.mlpPreferenceBaseline) as MlpPreferences;
  for (const state of Object.values(data.mlpFeedbackByActivity)) {
    const delta = (state.saved ? 0.05 : 0) + (state.rating === 'liked' ? 0.1 : state.rating === 'disliked' ? -0.1 : 0);
    for (const key of state.interests) if (key in output.interests) output.interests[key as keyof typeof output.interests] += delta;
    for (const key of state.experiences) if (key in output.experiences) output.experiences[key as keyof typeof output.experiences] += delta;
  }
  for (const key of INTERESTS) output.interests[key] = Math.max(0, Math.min(1, output.interests[key]));
  for (const key of EXPERIENCES) output.experiences[key] = Math.max(0, Math.min(1, output.experiences[key]));
  return output;
}

function readStore(): UserDataStore {
  try {
    const raw = localStorage.getItem(USER_DATA_KEY);
    if (!raw) {
      return { version: STORE_VERSION, users: {} };
    }

    const parsed = JSON.parse(raw) as Partial<UserDataStore>;
    return {
      version: STORE_VERSION,
      users:
        parsed.users && typeof parsed.users === 'object'
          ? parsed.users
          : {},
    };
  } catch {
    return { version: STORE_VERSION, users: {} };
  }
}

function writeStore(store: UserDataStore): void {
  localStorage.setItem(USER_DATA_KEY, JSON.stringify(store));
  storeListeners.forEach((listener) => listener());
}

export function subscribeToUserData(listener: () => void): () => void {
  storeListeners.add(listener);
  return () => storeListeners.delete(listener);
}

function getAuthenticatedUser(): User {
  const session = getSession();
  if (!session) {
    throw new UserDataError('An authenticated user is required.');
  }

  const user = getUsers().find((candidate) => candidate.id === session.userId);
  if (!user) {
    throw new UserDataError('The authenticated user no longer exists.');
  }

  return user;
}

function normalizePreferences(user: User): UserPreferences {
  const defaults = createDefaultUserPreferences();
  const legacy = user.preferences ?? defaults;

  return {
    ...defaults,
    ...legacy,
    interests: legacy.interests?.length
      ? [...legacy.interests]
      : [...(user.interests ?? [])],
    preferredMoods: [
      ...(legacy.preferredMoods ?? legacy.moodPreferences ?? []),
    ],
    preferredBudget:
      legacy.preferredBudget ??
      (legacy.budgetRange ? { ...legacy.budgetRange } : null),
    preferredAvailableTime: legacy.preferredAvailableTime
      ? { ...legacy.preferredAvailableTime }
      : null,
    preferredCompany: [...(legacy.preferredCompany ?? [])],
    locationPreferences: {
      ...defaults.locationPreferences,
      ...(legacy.locationPreferences ?? {}),
      locations: [
        ...(legacy.locationPreferences?.locations ??
          legacy.preferredLocations ??
          []),
      ],
      excludedLocations: [
        ...(legacy.locationPreferences?.excludedLocations ?? []),
      ],
    },
    preferredActivityTypes: [...(legacy.preferredActivityTypes ?? [])],
    preferredExperienceTypes: [
      ...(legacy.preferredExperienceTypes ?? []),
    ],
    accessibilityPreferences: legacy.accessibilityPreferences
      ? {
          ...legacy.accessibilityPreferences,
          constraintMode: 'required',
          requirements: [
            ...(legacy.accessibilityPreferences.requirements ?? []),
          ],
        }
      : null,
  };
}

function migrateLegacyUserData(user: User): UserPersonalData {
  const migratedAt = new Date().toISOString();
  const data = createEmptyPersonalData();

  data.preferences = normalizePreferences(user);
  data.mlpPreferenceBaseline = initializePreferences(data.preferences.interests, data.preferences.preferredExperienceTypes);
  data.savedActivities = (user.favorites ?? []).map((activityId) => ({
    id: `legacy_saved_${activityId}`,
    activityId,
    title: activityId,
    savedAt: migratedAt,
  }));
  data.activityHistory = (user.activityHistory ?? []).map((entry) => ({
    id: entry.id,
    activityId: entry.activityId,
    activityTitle: entry.activityId,
    date: entry.completedAt,
    selected: true,
    completed: true,
  }));
  data.updatedAt = migratedAt;

  return data;
}

function getCurrentUserDataRecord(): {
  store: UserDataStore;
  userId: string;
  data: UserPersonalData;
} {
  const session = getSession();
  const store = readStore();
  if (!session) {
    const userId = '__guest__';
    let data = store.users[userId];
    if (!data) {
      data = createEmptyPersonalData();
      store.users[userId] = data;
      writeStore(store);
    } else if ((data as { version?: number }).version !== STORE_VERSION) {
      data = normalizePersonalData(data);
      store.users[userId] = data;
      writeStore(store);
    }
    return { store, userId, data };
  }
  const user = getUsers().find((candidate) => candidate.id === session.userId);
  if (!user) throw new UserDataError('The authenticated user no longer exists.');
  let data = store.users[user.id];

  if (!data) {
    data = migrateLegacyUserData(user);
    store.users[user.id] = data;
    writeStore(store);
  } else if ((data as { version?: number }).version !== STORE_VERSION) {
    data = normalizePersonalData(data);
    store.users[user.id] = data;
    writeStore(store);
  }

  return { store, userId: user.id, data };
}

function saveCurrentUserData(
  store: UserDataStore,
  userId: string,
  data: UserPersonalData
): void {
  store.users[userId] = {
    ...data,
    version: STORE_VERSION,
    updatedAt: new Date().toISOString(),
  };
  writeStore(store);
}

function clone<T>(value: T): T {
  return structuredClone(value);
}

function normalizeFeedbackType(signal: FeedbackSignal): FeedbackType {
  const legacyMap: Partial<Record<FeedbackSignal, FeedbackType>> = {
    'more-affordable': 'moreAffordable',
    'more-fun': 'moreFun',
    'more-relaxing': 'moreRelaxing',
    'more-social': 'moreSocial',
    'show-something-different': 'different',
  };

  return legacyMap[signal] ?? (signal as FeedbackType);
}

function normalizeFeedbackEntry(
  entry: ActivityFeedback & { type?: FeedbackSignal; signals?: FeedbackSignal[] }
): ActivityFeedback {
  const rawSignals: FeedbackSignal[] = entry.signals?.length
    ? [...entry.signals]
    : entry.type
      ? [entry.type]
      : ['different'];
  const signals = [
    ...new Set(rawSignals.map(normalizeFeedbackType)),
  ];

  return {
    ...entry,
    type: entry.type ? normalizeFeedbackType(entry.type) : signals[0],
    signals,
  };
}

function normalizePersonalData(data: UserPersonalData): UserPersonalData {
  const defaults = createDefaultUserPreferences();
  const preferences = data.preferences ?? defaults;

  const normalized = {
    version: STORE_VERSION,
    preferences: {
      ...defaults,
      ...preferences,
      interests: [...(preferences.interests ?? [])],
      preferredMoods: [...(preferences.preferredMoods ?? [])],
      preferredCompany: [...(preferences.preferredCompany ?? [])],
      locationPreferences: {
        ...defaults.locationPreferences,
        ...(preferences.locationPreferences ?? {}),
        locations: [...(preferences.locationPreferences?.locations ?? [])],
        excludedLocations: [
          ...(preferences.locationPreferences?.excludedLocations ?? []),
        ],
      },
      preferredActivityTypes: [
        ...(preferences.preferredActivityTypes ?? []),
      ],
      preferredExperienceTypes: [
        ...(preferences.preferredExperienceTypes ?? []),
      ],
      accessibilityPreferences: preferences.accessibilityPreferences
        ? {
            ...preferences.accessibilityPreferences,
            constraintMode: 'required',
            requirements: [
              ...(preferences.accessibilityPreferences.requirements ?? []),
            ],
          }
        : null,
    },
    mlpPreferenceBaseline: normalizeMlpBaseline(data.mlpPreferenceBaseline, preferences.interests ?? [], preferences.preferredExperienceTypes ?? []),
    mlpFeedbackByActivity: {},
    savedActivities: [...(data.savedActivities ?? [])],
    activityHistory: [...(data.activityHistory ?? [])],
    feedback: (data.feedback ?? []).map(normalizeFeedbackEntry),
    updatedAt: data.updatedAt ?? new Date().toISOString(),
  } as UserPersonalData;
  normalized.mlpFeedbackByActivity = migrateFeedbackState(data);
  return normalized;
}

export function getUserPreferences(): UserPreferences {
  return clone(getCurrentUserDataRecord().data.preferences);
}

export function updateUserPreferences(
  updates: UserPreferencesUpdate
): UserPreferences {
  const { store, userId, data } = getCurrentUserDataRecord();

  data.preferences = {
    ...data.preferences,
    ...updates,
    interests: updates.interests
      ? [...updates.interests]
      : data.preferences.interests,
    preferredMoods: updates.preferredMoods
      ? [...updates.preferredMoods]
      : data.preferences.preferredMoods,
    preferredBudget:
      updates.preferredBudget === undefined
        ? data.preferences.preferredBudget
        : updates.preferredBudget
          ? { ...updates.preferredBudget }
          : null,
    preferredAvailableTime:
      updates.preferredAvailableTime === undefined
        ? data.preferences.preferredAvailableTime
        : updates.preferredAvailableTime
          ? { ...updates.preferredAvailableTime }
          : null,
    preferredCompany: updates.preferredCompany
      ? [...updates.preferredCompany]
      : data.preferences.preferredCompany,
    locationPreferences: updates.locationPreferences
      ? {
          ...data.preferences.locationPreferences,
          ...updates.locationPreferences,
          locations: updates.locationPreferences.locations
            ? [...updates.locationPreferences.locations]
            : data.preferences.locationPreferences.locations,
          excludedLocations: updates.locationPreferences.excludedLocations
            ? [...updates.locationPreferences.excludedLocations]
            : data.preferences.locationPreferences.excludedLocations,
        }
      : data.preferences.locationPreferences,
    preferredActivityTypes: updates.preferredActivityTypes
      ? [...updates.preferredActivityTypes]
      : data.preferences.preferredActivityTypes,
    preferredExperienceTypes: updates.preferredExperienceTypes
      ? [...updates.preferredExperienceTypes]
      : data.preferences.preferredExperienceTypes,
    accessibilityPreferences:
      updates.accessibilityPreferences === undefined
        ? data.preferences.accessibilityPreferences
        : updates.accessibilityPreferences
          ? {
              ...updates.accessibilityPreferences,
              constraintMode: 'required',
              requirements: [
                ...updates.accessibilityPreferences.requirements,
              ],
            }
          : null,
  };

  if (updates.interests || updates.preferredExperienceTypes) {
    data.mlpPreferenceBaseline = initializePreferences(
      updates.interests ?? data.preferences.interests,
      updates.preferredExperienceTypes ?? data.preferences.preferredExperienceTypes
    );
  }

  saveCurrentUserData(store, userId, data);
  return clone(data.preferences);
}

export function getActivityHistory(): ActivityHistoryEntry[] {
  return clone(getCurrentUserDataRecord().data.activityHistory);
}

export function addActivityToHistory(
  activity: ActivityHistoryInput
): ActivityHistoryEntry {
  const { store, userId, data } = getCurrentUserDataRecord();
  const entry: ActivityHistoryEntry = {
    id: createId('history'),
    activityId: activity.activityId,
    activityTitle: activity.activityTitle,
    activityImage: activity.activityImage,
    activityCategory: activity.activityCategory,
    date: activity.date ?? new Date().toISOString(),
    selectedMood: activity.selectedMood,
    budget: activity.budget,
    availableTime: activity.availableTime,
    company: activity.company,
    location: activity.location,
    interests: activity.interests,
    selected: activity.selected ?? false,
    completed: activity.completed ?? false,
  };

  data.activityHistory.push(entry);
  saveCurrentUserData(store, userId, data);
  return clone(entry);
}

export function updateHistoryEntry(
  historyEntryId: string,
  updates: ActivityHistoryUpdate
): ActivityHistoryEntry | null {
  const { store, userId, data } = getCurrentUserDataRecord();
  const index = data.activityHistory.findIndex(
    (entry) => entry.id === historyEntryId
  );

  if (index === -1) {
    return null;
  }

  data.activityHistory[index] = {
    ...data.activityHistory[index],
    ...updates,
    id: historyEntryId,
  };
  saveCurrentUserData(store, userId, data);
  return clone(data.activityHistory[index]);
}

export function removeActivityFromHistory(
  historyEntryId: string
): boolean {
  const { store, userId, data } = getCurrentUserDataRecord();
  const next = data.activityHistory.filter(
    (entry) => entry.id !== historyEntryId
  );

  if (next.length === data.activityHistory.length) {
    return false;
  }

  data.activityHistory = next;
  saveCurrentUserData(store, userId, data);
  return true;
}

export function clearActivityHistory(): number {
  const { store, userId, data } = getCurrentUserDataRecord();
  const removedCount = data.activityHistory.length;

  if (removedCount > 0) {
    data.activityHistory = [];
    saveCurrentUserData(store, userId, data);
  }

  return removedCount;
}

export function getSavedActivities(): SavedActivity[] {
  return clone(getCurrentUserDataRecord().data.savedActivities);
}

export function saveActivity(activity: SavedActivityInput): SavedActivity {
  const { store, userId, data } = getCurrentUserDataRecord();
  const existing = data.savedActivities.find(
    (saved) => saved.activityId === activity.activityId
  );

  if (existing) {
    Object.assign(existing, activity, {
      id: existing.id,
      savedAt: existing.savedAt,
    });
    const current = data.mlpFeedbackByActivity[activity.activityId] ?? { saved: false, rating: null, ...activityDimensions(activity.activityId) };
    current.saved = true;
    data.mlpFeedbackByActivity[activity.activityId] = current;
    saveCurrentUserData(store, userId, data);
    return clone(existing);
  }

  const saved: SavedActivity = {
    id: createId('saved'),
    activityId: activity.activityId,
    title: activity.title,
    image: activity.image,
    category: activity.category,
    estimatedCost: activity.estimatedCost,
    estimatedDuration: activity.estimatedDuration,
    location: activity.location,
    description: activity.description,
    savedAt: new Date().toISOString(),
  };

  data.savedActivities.push(saved);
  data.mlpFeedbackByActivity[activity.activityId] = {
    ...(data.mlpFeedbackByActivity[activity.activityId] ?? { rating: null, ...activityDimensions(activity.activityId) }),
    saved: true,
  };
  saveCurrentUserData(store, userId, data);
  return clone(saved);
}

export function isActivitySaved(activityId: string): boolean {
  return getCurrentUserDataRecord().data.savedActivities.some(
    (saved) => saved.activityId === activityId
  );
}

export function removeSavedActivity(activityId: string): boolean {
  const { store, userId, data } = getCurrentUserDataRecord();
  const next = data.savedActivities.filter(
    (saved) => saved.activityId !== activityId
  );

  if (next.length === data.savedActivities.length) {
    return false;
  }

  data.savedActivities = next;
  const feedbackState = data.mlpFeedbackByActivity[activityId];
  if (feedbackState) feedbackState.saved = false;
  saveCurrentUserData(store, userId, data);
  return true;
}

export function getUserFeedback(activityId?: string): ActivityFeedback[] {
  const feedback = getCurrentUserDataRecord().data.feedback;
  return clone(
    activityId
      ? feedback.filter((entry) => entry.activityId === activityId)
      : feedback
  );
}

export function getFeedbackForActivity(
  activityId: string
): ActivityFeedback[] {
  return getUserFeedback(activityId);
}

export function addFeedback(
  feedback: ActivityFeedbackInput
): ActivityFeedback {
  const { store, userId, data } = getCurrentUserDataRecord();
  const rawSignals: FeedbackSignal[] = feedback.signals?.length
    ? [...feedback.signals]
    : feedback.type
      ? [feedback.type]
      : ['different'];
  const signals = [
    ...new Set(rawSignals.map(normalizeFeedbackType)),
  ];
  const rating = signals.includes('liked') ? 'liked' : signals.includes('disliked') ? 'disliked' : null;
  if (rating) {
    const current = data.mlpFeedbackByActivity[feedback.activityId] ?? { saved: false, rating: null, ...activityDimensions(feedback.activityId) };
    if (current.rating === rating) {
      const previous = [...data.feedback].reverse().find((entry) => entry.activityId === feedback.activityId && entry.signals.includes(rating));
      if (previous) return clone(previous);
    }
    current.rating = rating;
    data.mlpFeedbackByActivity[feedback.activityId] = current;
  }
  const entry: ActivityFeedback = {
    id: createId('feedback'),
    activityId: feedback.activityId,
    recommendationId: feedback.recommendationId,
    type: feedback.type
      ? normalizeFeedbackType(feedback.type)
      : signals[0],
    signals,
    mood: feedback.mood,
    activityCategory: feedback.activityCategory,
    budget: feedback.budget,
    availableTime: feedback.availableTime,
    company: feedback.company,
    location: feedback.location,
    createdAt: feedback.createdAt ?? new Date().toISOString(),
  };

  data.feedback.push(entry);
  saveCurrentUserData(store, userId, data);
  return clone(entry);
}

export function setActivityRating(
  activityId: string,
  rating: 'liked' | 'disliked' | null
): void {
  const { store, userId, data } = getCurrentUserDataRecord();
  const current = data.mlpFeedbackByActivity[activityId] ?? {
    saved: false,
    rating: null,
    ...activityDimensions(activityId),
  };
  if (current.rating === rating) return;
  current.rating = rating;
  data.mlpFeedbackByActivity[activityId] = current;
  saveCurrentUserData(store, userId, data);
}

export function getRepeatPlanContext(
  historyEntryId: string
): RepeatPlanContext | null {
  const data = getCurrentUserDataRecord().data;
  const historyEntry = data.activityHistory.find(
    (entry) => entry.id === historyEntryId
  );

  if (!historyEntry) {
    return null;
  }

  return clone({
    historyEntryId: historyEntry.id,
    activityId: historyEntry.activityId,
    activityTitle: historyEntry.activityTitle,
    activityImage: historyEntry.activityImage,
    activityCategory: historyEntry.activityCategory,
    mood: historyEntry.selectedMood,
    budget: historyEntry.budget,
    availableTime: historyEntry.availableTime,
    company: historyEntry.company,
    location: historyEntry.location,
    interests: historyEntry.interests,
    feedback: data.feedback.filter(
      (entry) => entry.activityId === historyEntry.activityId
    ),
  });
}

function unique(values: Array<string | undefined>): string[] {
  return [...new Set(values.filter((value): value is string => !!value))];
}

export function getPersonalizationProfile(): PersonalizationProfile {
  const data = getCurrentUserDataRecord().data;
  const feedbackCounts: Partial<Record<FeedbackType, number>> = {};

  for (const entry of data.feedback) {
    for (const signal of entry.signals) {
      feedbackCounts[signal] = (feedbackCounts[signal] ?? 0) + 1;
    }
  }

  const likedIds = Object.entries(data.mlpFeedbackByActivity).filter(([, state]) => state.rating === 'liked').map(([id]) => id);
  const dislikedIds = Object.entries(data.mlpFeedbackByActivity).filter(([, state]) => state.rating === 'disliked').map(([id]) => id);
  const liked = data.feedback.filter((entry) => likedIds.includes(entry.activityId));
  const disliked = data.feedback.filter((entry) => dislikedIds.includes(entry.activityId));
  const refinementSignals = unique(
    data.feedback.flatMap((entry) =>
      entry.signals.filter(
        (signal) => signal !== 'liked' && signal !== 'disliked'
      )
    )
  ) as FeedbackType[];

  return {
    mlpPreferences: deriveMlpPreferences(data),
    preferredMoods: [...data.preferences.preferredMoods],
    interests: [...data.preferences.interests],
    explicitInterests: [...data.preferences.interests],
    budgetPreference: data.preferences.preferredBudget
      ? { ...data.preferences.preferredBudget }
      : null,
    availableTimePreference: data.preferences.preferredAvailableTime
      ? { ...data.preferences.preferredAvailableTime }
      : null,
    preferredCompany: [...data.preferences.preferredCompany],
    explicitPreferredCompany: [...data.preferences.preferredCompany],
    preferredLocations: [
      ...data.preferences.locationPreferences.locations,
    ],
    preferredActivityTypes: [
      ...data.preferences.preferredActivityTypes,
    ],
    preferredExperienceTypes: [
      ...data.preferences.preferredExperienceTypes,
    ],
    accessibilityPreferences: data.preferences.accessibilityPreferences
      ? {
          ...data.preferences.accessibilityPreferences,
          constraintMode: 'required',
          requirements: [
            ...data.preferences.accessibilityPreferences.requirements,
          ],
        }
      : null,
    likedActivityIds: likedIds,
    dislikedActivityIds: dislikedIds,
    savedActivityIds: unique(
      data.savedActivities.map((entry) => entry.activityId)
    ),
    savedCategories: unique(
      data.savedActivities.map((entry) => entry.category)
    ),
    historyActivityIds: unique(
      data.activityHistory.map((entry) => entry.activityId)
    ),
    historyCategories: unique(
      data.activityHistory.map((entry) => entry.activityCategory)
    ),
    positiveSignals: unique([
      ...liked.map((entry) => entry.activityCategory),
      ...liked.map((entry) => entry.mood),
      ...data.savedActivities.map((entry) => entry.category),
      ...data.activityHistory
        .filter((entry) => entry.completed)
        .map((entry) => entry.activityCategory),
    ]),
    negativeSignals: unique([
      ...disliked.map((entry) => entry.activityCategory),
      ...disliked.map((entry) => entry.mood),
    ]),
    refinementSignals,
    feedbackCounts,
  };
}
