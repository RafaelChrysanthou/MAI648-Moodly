export interface BudgetPreference {
  min?: number;
  max?: number;
  currency?: string;
}

export interface DurationPreference {
  minMinutes?: number;
  maxMinutes?: number;
}

export interface LocationPreferences {
  locations: string[];
  excludedLocations: string[];
  radiusKm?: number;
  useCurrentLocation?: boolean;
}

export type ExperiencePreference =
  | 'relaxing'
  | 'fun'
  | 'social'
  | 'cozy'
  | 'creative'
  | 'discovery';

export type AccessibilityRequirement =
  | 'step-free'
  | 'minimal-walking'
  | 'quieter-environments';

export interface AccessibilityPreferences {
  requirements: AccessibilityRequirement[];
  otherRequirements?: string;
  preferNotToSpecify: boolean;
  constraintMode: 'required';
  suitabilityStatus: 'unverified';
}

export interface UserPreferences {
  interests: string[];
  preferredMoods: string[];
  preferredBudget: BudgetPreference | null;
  preferredAvailableTime: DurationPreference | null;
  preferredCompany: string[];
  locationPreferences: LocationPreferences;
  preferredActivityTypes: string[];
  preferredExperienceTypes: ExperiencePreference[];
  accessibilityPreferences: AccessibilityPreferences | null;

  // Legacy fields are retained so existing prototype users can be migrated.
  moodPreferences?: string[];
  budgetRange?: { min: number; max: number };
  preferredLocations?: string[];
}

export interface MlpPreferences {
  interests: Record<string, number>;
  experiences: Record<string, number>;
}

export interface MlpActivityFeedbackState {
  saved: boolean;
  rating: 'liked' | 'disliked' | null;
  interests: string[];
  experiences: string[];
}

export interface SavedActivity {
  id: string;
  activityId: string;
  title: string;
  image?: string;
  category?: string;
  estimatedCost?: BudgetPreference | string | number;
  estimatedDuration?: DurationPreference | number;
  location?: string;
  description?: string;
  savedAt: string;
}

export interface ActivityHistoryEntry {
  id: string;
  activityId: string;
  activityTitle: string;
  activityImage?: string;
  activityCategory?: string;
  date: string;
  selectedMood?: string;
  budget?: BudgetPreference | string | number;
  availableTime?: DurationPreference | number;
  company?: string;
  location?: string;
  interests?: string[];
  selected: boolean;
  completed: boolean;
}

export type FeedbackType =
  | 'liked'
  | 'disliked'
  | 'moreAffordable'
  | 'moreFun'
  | 'moreRelaxing'
  | 'moreSocial'
  | 'closer'
  | 'different';

export type LegacyFeedbackSignal =
  | 'more-affordable'
  | 'more-fun'
  | 'more-relaxing'
  | 'more-social'
  | 'show-something-different';

export type FeedbackSignal = FeedbackType | LegacyFeedbackSignal;

export interface ActivityFeedback {
  id: string;
  activityId: string;
  recommendationId?: string;
  type: FeedbackType;
  signals: FeedbackType[];
  mood?: string;
  activityCategory?: string;
  budget?: BudgetPreference | string | number;
  availableTime?: DurationPreference | number;
  company?: string;
  location?: string;
  createdAt: string;
}

export interface UserPersonalData {
  version: 4;
  preferences: UserPreferences;
  mlpPreferenceBaseline: MlpPreferences;
  mlpFeedbackByActivity: Record<string, MlpActivityFeedbackState>;
  savedActivities: SavedActivity[];
  activityHistory: ActivityHistoryEntry[];
  feedback: ActivityFeedback[];
  updatedAt: string;
}

export type UserPreferencesUpdate = Partial<
  Omit<UserPreferences, 'locationPreferences'>
> & {
  locationPreferences?: Partial<LocationPreferences>;
};

export type SavedActivityInput = Pick<SavedActivity, 'activityId' | 'title'> &
  Partial<
    Pick<
      SavedActivity,
      | 'image'
      | 'category'
      | 'estimatedCost'
      | 'estimatedDuration'
      | 'location'
      | 'description'
    >
  >;

export type ActivityHistoryInput = Pick<
  ActivityHistoryEntry,
  'activityId' | 'activityTitle'
> &
  Partial<
    Pick<
      ActivityHistoryEntry,
      | 'date'
      | 'activityImage'
      | 'activityCategory'
      | 'selectedMood'
      | 'budget'
      | 'availableTime'
      | 'company'
      | 'location'
      | 'interests'
      | 'selected'
      | 'completed'
    >
  >;

export type ActivityHistoryUpdate = Partial<
  Omit<ActivityHistoryEntry, 'id'>
>;

type ActivityFeedbackContext = Partial<
  Pick<
    ActivityFeedback,
    | 'recommendationId'
    | 'createdAt'
    | 'mood'
    | 'activityCategory'
    | 'budget'
    | 'availableTime'
    | 'company'
    | 'location'
  >
>;

export type ActivityFeedbackInput = Pick<
  ActivityFeedback,
  'activityId'
> &
  ActivityFeedbackContext &
  (
    | {
        type: FeedbackType;
        signals?: FeedbackSignal[];
      }
    | {
        type?: FeedbackType;
        signals: FeedbackSignal[];
      }
  );

export interface RepeatPlanContext {
  historyEntryId: string;
  activityId: string;
  activityTitle: string;
  activityImage?: string;
  activityCategory?: string;
  mood?: string;
  budget?: BudgetPreference | string | number;
  availableTime?: DurationPreference | number;
  company?: string;
  location?: string;
  interests?: string[];
  feedback: ActivityFeedback[];
}

export interface PersonalizationProfile {
  mlpPreferences: MlpPreferences;
  preferredMoods: string[];
  interests: string[];
  explicitInterests: string[];
  budgetPreference: BudgetPreference | null;
  availableTimePreference: DurationPreference | null;
  preferredCompany: string[];
  explicitPreferredCompany: string[];
  preferredLocations: string[];
  preferredActivityTypes: string[];
  preferredExperienceTypes: ExperiencePreference[];
  accessibilityPreferences: AccessibilityPreferences | null;
  likedActivityIds: string[];
  dislikedActivityIds: string[];
  savedActivityIds: string[];
  savedCategories: string[];
  historyActivityIds: string[];
  historyCategories: string[];
  positiveSignals: string[];
  negativeSignals: string[];
  refinementSignals: FeedbackType[];
  feedbackCounts: Partial<Record<FeedbackType, number>>;
}

export function createDefaultUserPreferences(): UserPreferences {
  return {
    interests: [],
    preferredMoods: [],
    preferredBudget: null,
    preferredAvailableTime: null,
    preferredCompany: [],
    locationPreferences: {
      locations: [],
      excludedLocations: [],
    },
    preferredActivityTypes: [],
    preferredExperienceTypes: [],
    accessibilityPreferences: null,
  };
}
