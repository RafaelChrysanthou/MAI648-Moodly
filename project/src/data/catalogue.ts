import { activities } from './activities';
import { cyprusAccessibleActivities } from './cyprusAccessibleActivities';
import { nicosiaRealPlaces } from './nicosiaRealPlaces';
import { cyprusRealPlaces } from './cyprusRealPlaces';

export const activityCatalogue = [
  ...activities,
  ...cyprusAccessibleActivities,
  ...nicosiaRealPlaces,
  ...cyprusRealPlaces,
];

export function findCatalogueActivity(activityId: string) {
  return activityCatalogue.find((activity) => activity.id === activityId);
}
