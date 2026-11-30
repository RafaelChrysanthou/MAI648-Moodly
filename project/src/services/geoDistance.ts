import type { RecommendedActivity } from '../types/recommendation';

export interface Coordinates { latitude: number; longitude: number }

// Approximate civic centers for the six selectable Cyprus districts/cities.
const AREA_CENTERS: Record<string, Coordinates> = {
  nicosia: { latitude: 35.1856, longitude: 33.3823 },
  limassol: { latitude: 34.6786, longitude: 33.0413 },
  larnaca: { latitude: 34.9182, longitude: 33.6201 },
  paphos: { latitude: 34.7754, longitude: 32.4218 },
  famagusta: { latitude: 35.1176, longitude: 33.9389 },
  kyrenia: { latitude: 35.3417, longitude: 33.3178 },
};
const AREA_ALIASES: Record<string, keyof typeof AREA_CENTERS> = {
  lefkosia: 'nicosia', lemesos: 'limassol', larnaka: 'larnaca', pafos: 'paphos',
  ammochostos: 'famagusta', girne: 'kyrenia',
};
export const CLOSER_DISTANCE_TOLERANCE_KM = 0.01;

function areaKey(value: string): string {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

export function resolveAreaCenter(area: string): Coordinates | null {
  const key = areaKey(area);
  return AREA_CENTERS[key] ?? AREA_CENTERS[AREA_ALIASES[key]] ?? null;
}

export function validCoordinates(latitude: unknown, longitude: unknown): latitude is number {
  return typeof latitude === 'number' && Number.isFinite(latitude) && latitude >= -90 && latitude <= 90 &&
    typeof longitude === 'number' && Number.isFinite(longitude) && longitude >= -180 && longitude <= 180;
}

export function activityCoordinates(activity: RecommendedActivity): Coordinates | null {
  return validCoordinates(activity.latitude, activity.longitude)
    ? { latitude: activity.latitude, longitude: activity.longitude as number }
    : null;
}

export function haversineDistanceKm(a: Coordinates, b: Coordinates): number {
  const radians = (degrees: number) => degrees * Math.PI / 180;
  const dLat = radians(b.latitude - a.latitude);
  const dLon = radians(b.longitude - a.longitude);
  const lat1 = radians(a.latitude);
  const lat2 = radians(b.latitude);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  return 6371.0088 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

export function closerThanCurrent(
  candidates: readonly RecommendedActivity[],
  current: RecommendedActivity,
  reference: Coordinates,
  toleranceKm = CLOSER_DISTANCE_TOLERANCE_KM,
): RecommendedActivity[] | null {
  const currentCoordinates = activityCoordinates(current);
  if (!currentCoordinates) return null;
  const currentDistance = haversineDistanceKm(reference, currentCoordinates);
  return candidates.filter((candidate) => {
    const coordinates = activityCoordinates(candidate);
    return coordinates !== null && haversineDistanceKm(reference, coordinates) < currentDistance - toleranceKm;
  });
}
