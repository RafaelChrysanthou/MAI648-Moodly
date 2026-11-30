import type { PlanningSession } from '../types/planning';
import type { RecommendedActivity } from '../types/recommendation';

export const INTERESTS = ['food-drinks','outdoors','culture','entertainment','wellness','adventure','creative','something-new'] as const;
export const EXPERIENCES = ['relaxing','fun','social','cozy','creative','discovery'] as const;
export const MOODS = ['calm','cozy','social','explore'] as const;
export const COMPANY = ['alone','partner','friends','family'] as const;
export const SCHEMA = 'activity-64-v1';
export const TAGS: Record<string, readonly string[]> = {
  relaxing:['relaxing','calm','peaceful','restorative'], fun:['fun','playful','lively'],
  social:['social','group','sharing'], cozy:['cozy','comfort','comfortable'],
  creative:['creative','art','artistic'], discovery:['discovery','explore','new','something-new'],
};
export const BUDGET_SCALE = 200;
export const MINUTES_SCALE = 720;
export type MlpInterest = typeof INTERESTS[number];
export type MlpExperience = typeof EXPERIENCES[number];
export interface Preferences { interests: Record<MlpInterest,number>; experiences: Record<MlpExperience,number> }

export function initializePreferences(interests: readonly string[] = [], experiences: readonly string[] = []): Preferences {
  return {interests:Object.fromEntries(INTERESTS.map(k=>[k,interests.includes(k)?0.8:0.5])),experiences:Object.fromEntries(EXPERIENCES.map(k=>[k,experiences.includes(k)?0.8:0.5]))} as Preferences;
}
const bits = (keys: readonly string[], selected: readonly string[]) => keys.map(k=>Number(selected.includes(k)));
function normalized(n:number, scale:number):number { if(!Number.isFinite(n)||n<0) throw new Error('Expected finite nonnegative feature'); return Math.min(1,n/scale); }
export function validateVector(v:readonly number[], length:number):void {
  if(v.length!==length || v.some(x=>!Number.isFinite(x)||x<0||x>1)) throw new Error(`Expected ${length} finite features in [0,1]`);
}
export function buildUserVector(p:Preferences):number[] { const v=[...INTERESTS.map(k=>p.interests[k]),...EXPERIENCES.map(k=>p.experiences[k])]; validateVector(v,14); return v; }
export function buildContextVector(s:PlanningSession):number[] {
  const ranges = {'under-1h':[0,60],'1-2h':[60,120],'2-4h':[120,240],'all-day':[180,720]};
  if(s.minimumBudget>s.maximumBudget) throw new Error('Invalid budget range');
  const time=s.availableTime?ranges[s.availableTime]:[0,0];
  return [...bits(MOODS,[s.mood]),...bits(COMPANY,s.company?[s.company]:[]),...bits(INTERESTS,s.interests),normalized(s.minimumBudget,200),normalized(s.maximumBudget,200),...time.map(x=>normalized(x,720)),Number(s.availableTime!==null)];
}
export function buildActivityVector(a:RecommendedActivity):number[] {
  if(a.estimatedCost.min>a.estimatedCost.max || a.estimatedDurationMinutes.min>a.estimatedDurationMinutes.max) throw new Error('Invalid activity range');
  const tags=a.tags.map(t=>t.toLowerCase());
  return [...bits(INTERESTS,a.interests),...bits(MOODS,a.moods),...bits(COMPANY,a.suitableCompany),...bits(['indoor','outdoor','flexible'],[a.locationType]),normalized(a.estimatedCost.min,200),normalized(a.estimatedCost.max,200),normalized(a.estimatedDurationMinutes.min,720),normalized(a.estimatedDurationMinutes.max,720),...EXPERIENCES.map(k=>Number(TAGS[k].some(t=>tags.includes(t))))];
}

