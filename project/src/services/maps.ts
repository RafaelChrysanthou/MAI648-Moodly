import { RecommendedActivity } from '../types/recommendation';

export function getGoogleMapsUrl(activity: RecommendedActivity): string | null {
  if (
    Number.isFinite(activity.latitude) &&
    Number.isFinite(activity.longitude)
  ) {
    return `https://www.google.com/maps/search/?api=1&query=${activity.latitude},${activity.longitude}`;
  }

  const query = [
    activity.title,
    activity.venueArea,
    activity.venueCity,
    'Cyprus',
  ]
    .filter(Boolean)
    .join(', ');

  return activity.venueCity || activity.venueArea
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`
    : null;
}
