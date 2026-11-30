import type {
  PlanningCompany,
  PlanningInterest,
  PlanningMood,
  PlanningSession,
} from './planning';
import type { PersonalizationProfile } from './userData';

export type ActivityLocationType = 'indoor' | 'outdoor' | 'flexible';
export type CyprusDistrict =
  | 'Nicosia'
  | 'Limassol'
  | 'Larnaca'
  | 'Paphos'
  | 'Famagusta'
  | 'Kyrenia';

export interface RecommendedActivity {
  id: string;
  title: string;
  description: string;
  image: string;
  fallbackImage: string;
  imageAlt: string;
  category: PlanningInterest;
  moods: PlanningMood[];
  estimatedCost: { min: number; max: number };
  estimatedDurationMinutes: { min: number; max: number };
  suitableCompany: PlanningCompany[];
  interests: PlanningInterest[];
  locationType: ActivityLocationType;
  tags: string[];
  venueDistrict?: CyprusDistrict;
  venueCity?: string;
  venueArea?: string;
  latitude?: number;
  longitude?: number;
  coordinateSourceUrl?: string;
  accessibility?: {
    wheelchair: boolean | null;
    stepFree: boolean | null;
    minimalWalking: boolean | null;
    quiet: boolean | null;
    accessibleToSea?: boolean | null;
    sourceUrl: string;
    sourceDate?: string | null;
    status: 'documented' | 'unverified';
  };
}

export type RecommendationRefinement =
  | 'moreAffordable'
  | 'moreFun'
  | 'moreRelaxing'
  | 'moreSocial'
  | 'closer'
  | 'different';

export interface RecommendationRequest {
  session: PlanningSession;
  profile: PersonalizationProfile;
  refinement?: RecommendationRefinement;
  currentActivity?: RecommendedActivity;
  excludeActivityIds?: string[];
}

export interface RecommendationResult {
  activity: RecommendedActivity;
  score: number;
  matchReasons: string[];
  personalizationReasons: string[];
  constraintStatus: 'match' | 'alternative';
  constraintWarnings: string[];
}

export type RecommendationNoResultsReason =
  | 'exhausted'
  | 'empty-catalogue'
  | 'closer-needs-area'
  | 'closer-unsupported-area'
  | 'closer-current-missing-coordinates'
  | 'closer-none';

export type RecommendationOutcome =
  | { status: 'success'; recommendation: RecommendationResult }
  | { status: 'no-results'; reason: RecommendationNoResultsReason; message: string };

export interface MapRecommendation extends RecommendationResult {
  matchPercentage: number;
}
