import type { AccessibilityRequirement } from './userData';
export type PlanningMood = 'calm' | 'cozy' | 'social' | 'explore';
export type PlanningDuration = 'under-1h' | '1-2h' | '2-4h' | 'all-day';
export type PlanningCompany = 'alone' | 'partner' | 'friends' | 'family';
export type PlanningLocationMode = 'nearby' | 'area';

export type PlanningInterest =
  | 'food-drinks'
  | 'outdoors'
  | 'culture'
  | 'entertainment'
  | 'wellness'
  | 'adventure'
  | 'creative'
  | 'something-new';

export interface PlanningLocation {
  mode: PlanningLocationMode | null;
  area: string;
}

export interface PlanningSession {
  mood: PlanningMood;
  minimumBudget: number;
  maximumBudget: number;
  availableTime: PlanningDuration | null;
  company: PlanningCompany | null;
  location: PlanningLocation;
  interests: PlanningInterest[];
  // null uses saved account preferences; [] explicitly means no requirements.
  accessibilityRequirements: AccessibilityRequirement[] | null;
}

export function createPlanningSession(mood: PlanningMood): PlanningSession {
  return {
    mood,
    minimumBudget: 0,
    maximumBudget: 50,
    availableTime: null,
    company: null,
    location: {
      mode: null,
      area: '',
    },
    interests: [],
    accessibilityRequirements: null,
  };
}
