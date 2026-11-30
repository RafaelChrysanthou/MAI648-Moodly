import type { RecommendedActivity } from "../types/recommendation"

type VerifiedPlace = Omit<
  RecommendedActivity,
  "image" | "imageAlt" | "accessibility"
>

const unverifiedAccessibility: NonNullable<RecommendedActivity["accessibility"]> = {
  wheelchair: null,
  stepFree: null,
  minimalWalking: null,
  quiet: null,
  sourceUrl: "",
  status: "unverified",
}

function verifiedPlace(place: VerifiedPlace): RecommendedActivity {
  return {
    ...place,
    image: place.fallbackImage,
    imageAlt: `Illustrative activity image for ${place.title}; venue photograph unavailable`,
    accessibility: unverifiedAccessibility,
  }
}

/**
 * Named places verified against the exact OpenStreetMap object linked on each
 * record. Costs are conservative planning estimates rather than live prices.
 * Accessibility is intentionally unverified unless a separate documented source
 * is added; mandatory accessibility filters therefore exclude these records.
 */
export const expandedCyprusPlaces: RecommendedActivity[] = [
  verifiedPlace({
    "id": "nicosia-shacolas-tower",
    "title": "Shacolas Tower Museum and Observatory",
    "description": "See central Nicosia from the Shacolas Tower observatory and visit its small city-history display.",
    "fallbackImage": "/activity-fallbacks/local-culture-trail.jpg",
    "category": "culture",
    "moods": [
      "calm",
      "explore"
    ],
    "estimatedCost": {
      "min": 0,
      "max": 15
    },
    "estimatedDurationMinutes": {
      "min": 45,
      "max": 90
    },
    "suitableCompany": [
      "alone",
      "partner",
      "friends",
      "family"
    ],
    "interests": [
      "culture",
      "something-new"
    ],
    "locationType": "indoor",
    "tags": [
      "culture",
      "viewpoint",
      "local"
    ],
    "venueDistrict": "Nicosia",
    "venueCity": "Nicosia",
    "venueArea": "Ledra Street",
    "latitude": 35.1717484,
    "longitude": 33.3614475,
    "coordinateSourceUrl": "https://www.openstreetmap.org/way/629055089"
  }),
  verifiedPlace({
    "id": "nicosia-leventis-gallery",
    "title": "A. G. Leventis Gallery",
    "description": "Visit the gallery’s Cypriot, Greek and European art collections in central Nicosia.",
    "fallbackImage": "/activity-fallbacks/gallery-hour.jpg",
    "category": "culture",
    "moods": [
      "calm",
      "explore"
    ],
    "estimatedCost": {
      "min": 0,
      "max": 15
    },
    "estimatedDurationMinutes": {
      "min": 60,
      "max": 150
    },
    "suitableCompany": [
      "alone",
      "partner",
      "friends",
      "family"
    ],
    "interests": [
      "culture",
      "creative"
    ],
    "locationType": "indoor",
    "tags": [
      "culture",
      "art",
      "local"
    ],
    "venueDistrict": "Nicosia",
    "venueCity": "Nicosia",
    "venueArea": "City Centre",
    "latitude": 35.1692662,
    "longitude": 33.3584402,
    "coordinateSourceUrl": "https://www.openstreetmap.org/way/20493985"
  }),
  verifiedPlace({
    "id": "nicosia-cvar",
    "title": "Centre of Visual Arts and Research",
    "description": "Explore art, archives and exhibitions focused on Cyprus at CVAR in the old city.",
    "fallbackImage": "/activity-fallbacks/gallery-hour.jpg",
    "category": "culture",
    "moods": [
      "calm",
      "explore"
    ],
    "estimatedCost": {
      "min": 0,
      "max": 15
    },
    "estimatedDurationMinutes": {
      "min": 60,
      "max": 120
    },
    "suitableCompany": [
      "alone",
      "partner",
      "friends",
      "family"
    ],
    "interests": [
      "culture",
      "creative"
    ],
    "locationType": "indoor",
    "tags": [
      "culture",
      "art",
      "discovery"
    ],
    "venueDistrict": "Nicosia",
    "venueCity": "Nicosia",
    "venueArea": "Old Nicosia",
    "latitude": 35.1756795,
    "longitude": 33.3685069,
    "coordinateSourceUrl": "https://www.openstreetmap.org/way/1091059677"
  }),
  verifiedPlace({
    "id": "nicosia-famagusta-gate",
    "title": "Famagusta Gate",
    "description": "Visit one of the principal historic gates in Nicosia’s Venetian walls.",
    "fallbackImage": "/activity-fallbacks/local-culture-trail.jpg",
    "category": "culture",
    "moods": [
      "calm",
      "explore"
    ],
    "estimatedCost": {
      "min": 0,
      "max": 0
    },
    "estimatedDurationMinutes": {
      "min": 30,
      "max": 75
    },
    "suitableCompany": [
      "alone",
      "partner",
      "friends",
      "family"
    ],
    "interests": [
      "culture",
      "outdoors"
    ],
    "locationType": "outdoor",
    "tags": [
      "historic",
      "local",
      "low-cost"
    ],
    "venueDistrict": "Nicosia",
    "venueCity": "Nicosia",
    "venueArea": "Old Nicosia",
    "latitude": 35.1731346,
    "longitude": 33.3710749,
    "coordinateSourceUrl": "https://www.openstreetmap.org/way/10213251"
  }),
  verifiedPlace({
    "id": "nicosia-folk-art-museum",
    "title": "Cyprus Folk Art Museum",
    "description": "Discover traditional Cypriot crafts, clothing and household objects in the old city.",
    "fallbackImage": "/activity-fallbacks/gallery-hour.jpg",
    "category": "culture",
    "moods": [
      "calm",
      "explore"
    ],
    "estimatedCost": {
      "min": 0,
      "max": 10
    },
    "estimatedDurationMinutes": {
      "min": 45,
      "max": 90
    },
    "suitableCompany": [
      "alone",
      "partner",
      "friends",
      "family"
    ],
    "interests": [
      "culture",
      "creative"
    ],
    "locationType": "indoor",
    "tags": [
      "culture",
      "museum",
      "local"
    ],
    "venueDistrict": "Nicosia",
    "venueCity": "Nicosia",
    "venueArea": "Old Nicosia",
    "latitude": 35.1734848,
    "longitude": 33.3677875,
    "coordinateSourceUrl": "https://www.openstreetmap.org/way/808783875"
  }),
  verifiedPlace({
    "id": "nicosia-pedoulas-byzantine-museum",
    "title": "Byzantine Museum of Pedoulas",
    "description": "View Byzantine icons and ecclesiastical objects in the mountain village of Pedoulas.",
    "fallbackImage": "/activity-fallbacks/gallery-hour.jpg",
    "category": "culture",
    "moods": [
      "calm",
      "explore"
    ],
    "estimatedCost": {
      "min": 0,
      "max": 10
    },
    "estimatedDurationMinutes": {
      "min": 45,
      "max": 90
    },
    "suitableCompany": [
      "alone",
      "partner",
      "friends",
      "family"
    ],
    "interests": [
      "culture"
    ],
    "locationType": "indoor",
    "tags": [
      "culture",
      "museum",
      "mountain"
    ],
    "venueDistrict": "Nicosia",
    "venueCity": "Nicosia",
    "venueArea": "Pedoulas",
    "latitude": 34.9676018,
    "longitude": 32.8311453,
    "coordinateSourceUrl": "https://www.openstreetmap.org/way/277120623"
  }),
  verifiedPlace({
    "id": "nicosia-motorcycle-museum",
    "title": "Cyprus Classic Motorcycle Museum",
    "description": "Browse a collection of historic and classic motorcycles in Nicosia.",
    "fallbackImage": "/activity-fallbacks/local-culture-trail.jpg",
    "category": "culture",
    "moods": [
      "explore",
      "social"
    ],
    "estimatedCost": {
      "min": 5,
      "max": 15
    },
    "estimatedDurationMinutes": {
      "min": 60,
      "max": 120
    },
    "suitableCompany": [
      "alone",
      "partner",
      "friends",
      "family"
    ],
    "interests": [
      "culture",
      "something-new"
    ],
    "locationType": "indoor",
    "tags": [
      "museum",
      "discovery",
      "local"
    ],
    "venueDistrict": "Nicosia",
    "venueCity": "Nicosia",
    "venueArea": "Agios Andreas",
    "latitude": 35.172869,
    "longitude": 33.358387,
    "coordinateSourceUrl": "https://www.openstreetmap.org/node/4557557192"
  }),
  verifiedPlace({
    "id": "nicosia-acropolis-park",
    "title": "Acropolis Park",
    "description": "Take a relaxed walk or family break in this public urban park in Strovolos.",
    "fallbackImage": "/activity-fallbacks/botanical-reset.jpg",
    "category": "outdoors",
    "moods": [
      "calm",
      "social"
    ],
    "estimatedCost": {
      "min": 0,
      "max": 0
    },
    "estimatedDurationMinutes": {
      "min": 30,
      "max": 120
    },
    "suitableCompany": [
      "alone",
      "partner",
      "friends",
      "family"
    ],
    "interests": [
      "outdoors",
      "wellness"
    ],
    "locationType": "outdoor",
    "tags": [
      "park",
      "relaxing",
      "low-cost"
    ],
    "venueDistrict": "Nicosia",
    "venueCity": "Nicosia",
    "venueArea": "Strovolos",
    "latitude": 35.1464366,
    "longitude": 33.3628534,
    "coordinateSourceUrl": "https://www.openstreetmap.org/relation/7244345"
  }),
  verifiedPlace({
    "id": "nicosia-liberty-monument",
    "title": "Liberty Monument",
    "description": "See the Liberty Monument beside the Venetian walls in old Nicosia.",
    "fallbackImage": "/activity-fallbacks/local-culture-trail.jpg",
    "category": "culture",
    "moods": [
      "calm",
      "explore"
    ],
    "estimatedCost": {
      "min": 0,
      "max": 0
    },
    "estimatedDurationMinutes": {
      "min": 20,
      "max": 45
    },
    "suitableCompany": [
      "alone",
      "partner",
      "friends",
      "family"
    ],
    "interests": [
      "culture",
      "outdoors"
    ],
    "locationType": "outdoor",
    "tags": [
      "historic",
      "landmark",
      "low-cost"
    ],
    "venueDistrict": "Nicosia",
    "venueCity": "Nicosia",
    "venueArea": "Old Nicosia",
    "latitude": 35.1715454,
    "longitude": 33.3703025,
    "coordinateSourceUrl": "https://www.openstreetmap.org/way/629275251"
  }),
  verifiedPlace({
    "id": "nicosia-hamam-omerye",
    "title": "Hamam Omerye",
    "description": "Plan a traditional bath and wellness visit in a restored historic hammam.",
    "fallbackImage": "/activity-fallbacks/restorative-stretch.jpg",
    "category": "wellness",
    "moods": [
      "calm",
      "cozy"
    ],
    "estimatedCost": {
      "min": 25,
      "max": 50
    },
    "estimatedDurationMinutes": {
      "min": 60,
      "max": 150
    },
    "suitableCompany": [
      "alone",
      "partner",
      "friends"
    ],
    "interests": [
      "wellness",
      "something-new"
    ],
    "locationType": "indoor",
    "tags": [
      "wellness",
      "relaxing",
      "historic"
    ],
    "venueDistrict": "Nicosia",
    "venueCity": "Nicosia",
    "venueArea": "Omeriye",
    "latitude": 35.172563,
    "longitude": 33.3653569,
    "coordinateSourceUrl": "https://www.openstreetmap.org/way/116919987"
  }),
  verifiedPlace({
    "id": "nicosia-nimac",
    "title": "NiMAC Municipal Arts Centre",
    "description": "Visit contemporary art exhibitions at Nicosia’s municipal arts centre.",
    "fallbackImage": "/activity-fallbacks/gallery-hour.jpg",
    "category": "culture",
    "moods": [
      "calm",
      "explore"
    ],
    "estimatedCost": {
      "min": 0,
      "max": 10
    },
    "estimatedDurationMinutes": {
      "min": 45,
      "max": 120
    },
    "suitableCompany": [
      "alone",
      "partner",
      "friends",
      "family"
    ],
    "interests": [
      "culture",
      "creative"
    ],
    "locationType": "indoor",
    "tags": [
      "art",
      "culture",
      "local"
    ],
    "venueDistrict": "Nicosia",
    "venueCity": "Nicosia",
    "venueArea": "Omeriye",
    "latitude": 35.1742482,
    "longitude": 33.3670309,
    "coordinateSourceUrl": "https://www.openstreetmap.org/node/13234136636"
  }),
  verifiedPlace({
    "id": "limassol-castle",
    "title": "Limassol Castle and Medieval Museum",
    "description": "Explore Limassol Castle and the medieval collection housed inside it.",
    "fallbackImage": "/activity-fallbacks/local-culture-trail.jpg",
    "category": "culture",
    "moods": [
      "calm",
      "explore"
    ],
    "estimatedCost": {
      "min": 5,
      "max": 15
    },
    "estimatedDurationMinutes": {
      "min": 60,
      "max": 120
    },
    "suitableCompany": [
      "alone",
      "partner",
      "friends",
      "family"
    ],
    "interests": [
      "culture"
    ],
    "locationType": "indoor",
    "tags": [
      "historic",
      "museum",
      "local"
    ],
    "venueDistrict": "Limassol",
    "venueCity": "Limassol",
    "venueArea": "Old Town",
    "latitude": 34.6722491,
    "longitude": 33.0416712,
    "coordinateSourceUrl": "https://www.openstreetmap.org/way/175830695"
  }),
  verifiedPlace({
    "id": "limassol-motor-museum",
    "title": "Cyprus Historic and Classic Motor Museum",
    "description": "See historic and classic vehicles at this specialist motor museum.",
    "fallbackImage": "/activity-fallbacks/local-culture-trail.jpg",
    "category": "culture",
    "moods": [
      "explore",
      "social"
    ],
    "estimatedCost": {
      "min": 5,
      "max": 20
    },
    "estimatedDurationMinutes": {
      "min": 60,
      "max": 150
    },
    "suitableCompany": [
      "alone",
      "partner",
      "friends",
      "family"
    ],
    "interests": [
      "culture",
      "something-new"
    ],
    "locationType": "indoor",
    "tags": [
      "museum",
      "discovery",
      "family"
    ],
    "venueDistrict": "Limassol",
    "venueCity": "Limassol",
    "venueArea": "Industrial Area",
    "latitude": 34.6656093,
    "longitude": 32.9930139,
    "coordinateSourceUrl": "https://www.openstreetmap.org/node/4841547321"
  }),
  verifiedPlace({
    "id": "limassol-wine-museum",
    "title": "Cyprus Wine Museum",
    "description": "Learn about the history of Cypriot wine in the village of Erimi.",
    "fallbackImage": "/activity-fallbacks/local-culture-trail.jpg",
    "category": "culture",
    "moods": [
      "cozy",
      "explore"
    ],
    "estimatedCost": {
      "min": 5,
      "max": 20
    },
    "estimatedDurationMinutes": {
      "min": 60,
      "max": 120
    },
    "suitableCompany": [
      "alone",
      "partner",
      "friends"
    ],
    "interests": [
      "culture",
      "food-drinks"
    ],
    "locationType": "indoor",
    "tags": [
      "museum",
      "wine",
      "culture"
    ],
    "venueDistrict": "Limassol",
    "venueCity": "Limassol",
    "venueArea": "Erimi",
    "latitude": 34.6753798,
    "longitude": 32.9171602,
    "coordinateSourceUrl": "https://www.openstreetmap.org/node/10554290148"
  }),
  verifiedPlace({
    "id": "limassol-kolossi-castle",
    "title": "Kolossi Castle",
    "description": "Visit the medieval tower and grounds of Kolossi Castle.",
    "fallbackImage": "/activity-fallbacks/local-culture-trail.jpg",
    "category": "culture",
    "moods": [
      "calm",
      "explore"
    ],
    "estimatedCost": {
      "min": 0,
      "max": 15
    },
    "estimatedDurationMinutes": {
      "min": 45,
      "max": 90
    },
    "suitableCompany": [
      "alone",
      "partner",
      "friends",
      "family"
    ],
    "interests": [
      "culture",
      "outdoors"
    ],
    "locationType": "outdoor",
    "tags": [
      "historic",
      "landmark",
      "local"
    ],
    "venueDistrict": "Limassol",
    "venueCity": "Limassol",
    "venueArea": "Kolossi",
    "latitude": 34.665195,
    "longitude": 32.9343438,
    "coordinateSourceUrl": "https://www.openstreetmap.org/way/630871185"
  }),
  verifiedPlace({
    "id": "limassol-zoo",
    "title": "Limassol Zoo",
    "description": "Spend time at Limassol’s compact municipal zoo near the seafront.",
    "fallbackImage": "/activity-fallbacks/family-park-challenge.jpg",
    "category": "entertainment",
    "moods": [
      "social",
      "explore"
    ],
    "estimatedCost": {
      "min": 5,
      "max": 20
    },
    "estimatedDurationMinutes": {
      "min": 60,
      "max": 150
    },
    "suitableCompany": [
      "alone",
      "partner",
      "friends",
      "family"
    ],
    "interests": [
      "entertainment",
      "outdoors"
    ],
    "locationType": "outdoor",
    "tags": [
      "family",
      "animals",
      "local"
    ],
    "venueDistrict": "Limassol",
    "venueCity": "Limassol",
    "venueArea": "Neapoli",
    "latitude": 34.6831251,
    "longitude": 33.0557732,
    "coordinateSourceUrl": "https://www.openstreetmap.org/way/112318489"
  }),
  verifiedPlace({
    "id": "limassol-amathus-necropolis",
    "title": "Amathus Necropolis",
    "description": "Explore the archaeological landscape of the ancient Amathus necropolis.",
    "fallbackImage": "/activity-fallbacks/local-culture-trail.jpg",
    "category": "culture",
    "moods": [
      "calm",
      "explore"
    ],
    "estimatedCost": {
      "min": 0,
      "max": 10
    },
    "estimatedDurationMinutes": {
      "min": 45,
      "max": 120
    },
    "suitableCompany": [
      "alone",
      "partner",
      "friends",
      "family"
    ],
    "interests": [
      "culture",
      "outdoors"
    ],
    "locationType": "outdoor",
    "tags": [
      "archaeology",
      "historic",
      "scenic"
    ],
    "venueDistrict": "Limassol",
    "venueCity": "Limassol",
    "venueArea": "Agios Tychonas",
    "latitude": 34.7133288,
    "longitude": 33.1489887,
    "coordinateSourceUrl": "https://www.openstreetmap.org/node/2648172865"
  }),
  verifiedPlace({
    "id": "limassol-kourion-theatre",
    "title": "Kourion Theatre",
    "description": "Visit the restored ancient theatre at the Kourion archaeological site.",
    "fallbackImage": "/activity-fallbacks/local-culture-trail.jpg",
    "category": "culture",
    "moods": [
      "calm",
      "explore"
    ],
    "estimatedCost": {
      "min": 5,
      "max": 15
    },
    "estimatedDurationMinutes": {
      "min": 60,
      "max": 150
    },
    "suitableCompany": [
      "alone",
      "partner",
      "friends",
      "family"
    ],
    "interests": [
      "culture",
      "outdoors"
    ],
    "locationType": "outdoor",
    "tags": [
      "archaeology",
      "historic",
      "scenic"
    ],
    "venueDistrict": "Limassol",
    "venueCity": "Limassol",
    "venueArea": "Kourion",
    "latitude": 34.6641789,
    "longitude": 32.8879884,
    "coordinateSourceUrl": "https://www.openstreetmap.org/way/37180336"
  }),
  verifiedPlace({
    "id": "limassol-ladys-mile",
    "title": "Lady’s Mile Beach",
    "description": "Enjoy the long coastal landscape of Lady’s Mile Beach near Akrotiri.",
    "fallbackImage": "/activity-fallbacks/sunset-picnic.jpg",
    "category": "outdoors",
    "moods": [
      "calm",
      "social",
      "explore"
    ],
    "estimatedCost": {
      "min": 0,
      "max": 5
    },
    "estimatedDurationMinutes": {
      "min": 45,
      "max": 180
    },
    "suitableCompany": [
      "alone",
      "partner",
      "friends",
      "family"
    ],
    "interests": [
      "outdoors",
      "wellness"
    ],
    "locationType": "outdoor",
    "tags": [
      "beach",
      "scenic",
      "relaxing"
    ],
    "venueDistrict": "Limassol",
    "venueCity": "Limassol",
    "venueArea": "Akrotiri",
    "latitude": 34.6220357,
    "longitude": 33.0059678,
    "coordinateSourceUrl": "https://www.openstreetmap.org/way/175371140"
  }),
  verifiedPlace({
    "id": "limassol-archaeological-museum",
    "title": "Limassol District Archaeological Museum",
    "description": "Explore archaeological finds from the Limassol district.",
    "fallbackImage": "/activity-fallbacks/gallery-hour.jpg",
    "category": "culture",
    "moods": [
      "calm",
      "explore"
    ],
    "estimatedCost": {
      "min": 0,
      "max": 15
    },
    "estimatedDurationMinutes": {
      "min": 60,
      "max": 120
    },
    "suitableCompany": [
      "alone",
      "partner",
      "friends",
      "family"
    ],
    "interests": [
      "culture"
    ],
    "locationType": "indoor",
    "tags": [
      "museum",
      "archaeology",
      "local"
    ],
    "venueDistrict": "Limassol",
    "venueCity": "Limassol",
    "venueArea": "Agia Fylaxis",
    "latitude": 34.7068551,
    "longitude": 33.0224267,
    "coordinateSourceUrl": "https://www.openstreetmap.org/node/4580756497"
  }),
  verifiedPlace({
    "id": "limassol-rialto-theatre",
    "title": "Rialto Theatre",
    "description": "Attend a scheduled theatre, music, dance or cinema event at Rialto.",
    "fallbackImage": "/activity-fallbacks/live-music-evening.jpg",
    "category": "entertainment",
    "moods": [
      "social",
      "cozy"
    ],
    "estimatedCost": {
      "min": 10,
      "max": 35
    },
    "estimatedDurationMinutes": {
      "min": 75,
      "max": 180
    },
    "suitableCompany": [
      "alone",
      "partner",
      "friends",
      "family"
    ],
    "interests": [
      "entertainment",
      "culture"
    ],
    "locationType": "indoor",
    "tags": [
      "theatre",
      "music",
      "social"
    ],
    "venueDistrict": "Limassol",
    "venueCity": "Limassol",
    "venueArea": "Historic Centre",
    "latitude": 34.6795516,
    "longitude": 33.0457876,
    "coordinateSourceUrl": "https://www.openstreetmap.org/node/4500648289"
  }),
  verifiedPlace({
    "id": "limassol-old-port",
    "title": "Limassol Old Port",
    "description": "Walk around the redeveloped Old Port beside Limassol’s historic centre.",
    "fallbackImage": "/activity-fallbacks/neighborhood-walk.jpg",
    "category": "outdoors",
    "moods": [
      "calm",
      "social",
      "explore"
    ],
    "estimatedCost": {
      "min": 0,
      "max": 10
    },
    "estimatedDurationMinutes": {
      "min": 30,
      "max": 120
    },
    "suitableCompany": [
      "alone",
      "partner",
      "friends",
      "family"
    ],
    "interests": [
      "outdoors",
      "food-drinks"
    ],
    "locationType": "outdoor",
    "tags": [
      "waterfront",
      "local",
      "social"
    ],
    "venueDistrict": "Limassol",
    "venueCity": "Limassol",
    "venueArea": "Old Town",
    "latitude": 34.6712075,
    "longitude": 33.0425422,
    "coordinateSourceUrl": "https://www.openstreetmap.org/node/12700602485"
  }),
  verifiedPlace({
    "id": "limassol-heroes-square",
    "title": "Heroes Square",
    "description": "Pause in this central square near theatres, cafés and Limassol’s old streets.",
    "fallbackImage": "/activity-fallbacks/neighborhood-walk.jpg",
    "category": "outdoors",
    "moods": [
      "social",
      "explore"
    ],
    "estimatedCost": {
      "min": 0,
      "max": 10
    },
    "estimatedDurationMinutes": {
      "min": 30,
      "max": 90
    },
    "suitableCompany": [
      "alone",
      "partner",
      "friends"
    ],
    "interests": [
      "outdoors",
      "food-drinks"
    ],
    "locationType": "outdoor",
    "tags": [
      "square",
      "social",
      "local"
    ],
    "venueDistrict": "Limassol",
    "venueCity": "Limassol",
    "venueArea": "Historic Centre",
    "latitude": 34.6791783,
    "longitude": 33.0457869,
    "coordinateSourceUrl": "https://www.openstreetmap.org/way/20677776"
  }),
  verifiedPlace({
    "id": "larnaca-pierides-museum",
    "title": "Pierides Museum",
    "description": "Visit a long-established collection of Cypriot archaeology and culture.",
    "fallbackImage": "/activity-fallbacks/gallery-hour.jpg",
    "category": "culture",
    "moods": [
      "calm",
      "explore"
    ],
    "estimatedCost": {
      "min": 0,
      "max": 15
    },
    "estimatedDurationMinutes": {
      "min": 60,
      "max": 120
    },
    "suitableCompany": [
      "alone",
      "partner",
      "friends",
      "family"
    ],
    "interests": [
      "culture"
    ],
    "locationType": "indoor",
    "tags": [
      "museum",
      "archaeology",
      "local"
    ],
    "venueDistrict": "Larnaca",
    "venueCity": "Larnaca",
    "venueArea": "City Centre",
    "latitude": 34.9161627,
    "longitude": 33.6363974,
    "coordinateSourceUrl": "https://www.openstreetmap.org/node/4228446593"
  }),
  verifiedPlace({
    "id": "larnaca-kamares-aqueduct",
    "title": "Kamares Aqueduct",
    "description": "Walk beside the historic stone arches of Larnaca’s Kamares aqueduct.",
    "fallbackImage": "/activity-fallbacks/local-culture-trail.jpg",
    "category": "culture",
    "moods": [
      "calm",
      "explore"
    ],
    "estimatedCost": {
      "min": 0,
      "max": 0
    },
    "estimatedDurationMinutes": {
      "min": 30,
      "max": 75
    },
    "suitableCompany": [
      "alone",
      "partner",
      "friends",
      "family"
    ],
    "interests": [
      "culture",
      "outdoors"
    ],
    "locationType": "outdoor",
    "tags": [
      "historic",
      "landmark",
      "low-cost"
    ],
    "venueDistrict": "Larnaca",
    "venueCity": "Larnaca",
    "venueArea": "Agios Nikolaos",
    "latitude": 34.9122497,
    "longitude": 33.598904,
    "coordinateSourceUrl": "https://www.openstreetmap.org/way/8053618"
  }),
  verifiedPlace({
    "id": "larnaca-hala-sultan-tekke",
    "title": "Hala Sultan Tekke",
    "description": "Visit the historic mosque complex beside Larnaca Salt Lake.",
    "fallbackImage": "/activity-fallbacks/local-culture-trail.jpg",
    "category": "culture",
    "moods": [
      "calm",
      "explore"
    ],
    "estimatedCost": {
      "min": 0,
      "max": 0
    },
    "estimatedDurationMinutes": {
      "min": 45,
      "max": 90
    },
    "suitableCompany": [
      "alone",
      "partner",
      "friends",
      "family"
    ],
    "interests": [
      "culture",
      "outdoors"
    ],
    "locationType": "outdoor",
    "tags": [
      "historic",
      "spiritual",
      "scenic"
    ],
    "venueDistrict": "Larnaca",
    "venueCity": "Larnaca",
    "venueArea": "Salt Lake",
    "latitude": 34.8853584,
    "longitude": 33.6099603,
    "coordinateSourceUrl": "https://www.openstreetmap.org/way/1492777202"
  }),
  verifiedPlace({
    "id": "larnaca-kition-port",
    "title": "Ancient Military Port of Kition",
    "description": "Explore the remains associated with ancient Kition’s military harbour.",
    "fallbackImage": "/activity-fallbacks/local-culture-trail.jpg",
    "category": "culture",
    "moods": [
      "calm",
      "explore"
    ],
    "estimatedCost": {
      "min": 0,
      "max": 15
    },
    "estimatedDurationMinutes": {
      "min": 45,
      "max": 90
    },
    "suitableCompany": [
      "alone",
      "partner",
      "friends",
      "family"
    ],
    "interests": [
      "culture",
      "outdoors"
    ],
    "locationType": "outdoor",
    "tags": [
      "archaeology",
      "historic",
      "local"
    ],
    "venueDistrict": "Larnaca",
    "venueCity": "Larnaca",
    "venueArea": "Chrysopolitissa",
    "latitude": 34.9206088,
    "longitude": 33.6328522,
    "coordinateSourceUrl": "https://www.openstreetmap.org/way/515453094"
  }),
  verifiedPlace({
    "id": "larnaca-kyriazis-medical-museum",
    "title": "Kyriazis Medical Museum",
    "description": "Discover exhibits about medicine and public health in Cyprus.",
    "fallbackImage": "/activity-fallbacks/gallery-hour.jpg",
    "category": "culture",
    "moods": [
      "calm",
      "explore"
    ],
    "estimatedCost": {
      "min": 0,
      "max": 10
    },
    "estimatedDurationMinutes": {
      "min": 45,
      "max": 90
    },
    "suitableCompany": [
      "alone",
      "partner",
      "friends",
      "family"
    ],
    "interests": [
      "culture",
      "something-new"
    ],
    "locationType": "indoor",
    "tags": [
      "museum",
      "history",
      "local"
    ],
    "venueDistrict": "Larnaca",
    "venueCity": "Larnaca",
    "venueArea": "Skala",
    "latitude": 34.9131378,
    "longitude": 33.6344119,
    "coordinateSourceUrl": "https://www.openstreetmap.org/node/6718182785"
  }),
  verifiedPlace({
    "id": "larnaca-marina",
    "title": "Larnaca Marina",
    "description": "Walk by the harbour and marina at the northern end of Finikoudes.",
    "fallbackImage": "/activity-fallbacks/neighborhood-walk.jpg",
    "category": "outdoors",
    "moods": [
      "calm",
      "social"
    ],
    "estimatedCost": {
      "min": 0,
      "max": 10
    },
    "estimatedDurationMinutes": {
      "min": 30,
      "max": 90
    },
    "suitableCompany": [
      "alone",
      "partner",
      "friends",
      "family"
    ],
    "interests": [
      "outdoors",
      "food-drinks"
    ],
    "locationType": "outdoor",
    "tags": [
      "waterfront",
      "local",
      "social"
    ],
    "venueDistrict": "Larnaca",
    "venueCity": "Larnaca",
    "venueArea": "Finikoudes",
    "latitude": 34.9176971,
    "longitude": 33.6405652,
    "coordinateSourceUrl": "https://www.openstreetmap.org/relation/2443917"
  }),
  verifiedPlace({
    "id": "larnaca-camel-park",
    "title": "Camel Park",
    "description": "Plan a family visit to the animal and recreation park in Mazotos.",
    "fallbackImage": "/activity-fallbacks/family-park-challenge.jpg",
    "category": "entertainment",
    "moods": [
      "social",
      "explore"
    ],
    "estimatedCost": {
      "min": 10,
      "max": 30
    },
    "estimatedDurationMinutes": {
      "min": 90,
      "max": 240
    },
    "suitableCompany": [
      "alone",
      "partner",
      "friends",
      "family"
    ],
    "interests": [
      "entertainment",
      "outdoors"
    ],
    "locationType": "outdoor",
    "tags": [
      "family",
      "animals",
      "adventure"
    ],
    "venueDistrict": "Larnaca",
    "venueCity": "Larnaca",
    "venueArea": "Mazotos",
    "latitude": 34.8000904,
    "longitude": 33.5075802,
    "coordinateSourceUrl": "https://www.openstreetmap.org/way/1052232485"
  }),
  verifiedPlace({
    "id": "larnaca-agios-lazaros",
    "title": "Agios Lazaros Church",
    "description": "Visit the historic stone church of Saint Lazarus in central Larnaca.",
    "fallbackImage": "/activity-fallbacks/local-culture-trail.jpg",
    "category": "culture",
    "moods": [
      "calm",
      "explore"
    ],
    "estimatedCost": {
      "min": 0,
      "max": 0
    },
    "estimatedDurationMinutes": {
      "min": 30,
      "max": 75
    },
    "suitableCompany": [
      "alone",
      "partner",
      "friends",
      "family"
    ],
    "interests": [
      "culture"
    ],
    "locationType": "indoor",
    "tags": [
      "historic",
      "spiritual",
      "local"
    ],
    "venueDistrict": "Larnaca",
    "venueCity": "Larnaca",
    "venueArea": "Skala",
    "latitude": 34.9114668,
    "longitude": 33.6348256,
    "coordinateSourceUrl": "https://www.openstreetmap.org/way/244379359"
  }),
  verifiedPlace({
    "id": "larnaca-castle",
    "title": "Larnaca Castle",
    "description": "Explore the medieval fort at the southern end of Finikoudes promenade.",
    "fallbackImage": "/activity-fallbacks/local-culture-trail.jpg",
    "category": "culture",
    "moods": [
      "calm",
      "explore"
    ],
    "estimatedCost": {
      "min": 0,
      "max": 15
    },
    "estimatedDurationMinutes": {
      "min": 45,
      "max": 90
    },
    "suitableCompany": [
      "alone",
      "partner",
      "friends",
      "family"
    ],
    "interests": [
      "culture",
      "outdoors"
    ],
    "locationType": "outdoor",
    "tags": [
      "historic",
      "museum",
      "local"
    ],
    "venueDistrict": "Larnaca",
    "venueCity": "Larnaca",
    "venueArea": "Skala",
    "latitude": 34.9102759,
    "longitude": 33.6376657,
    "coordinateSourceUrl": "https://www.openstreetmap.org/way/116724647"
  }),
  verifiedPlace({
    "id": "larnaca-salt-pepper-museum",
    "title": "Salt and Pepper Museum",
    "description": "Browse a specialist collection of salt and pepper shakers in Larnaca.",
    "fallbackImage": "/activity-fallbacks/gallery-hour.jpg",
    "category": "culture",
    "moods": [
      "cozy",
      "explore"
    ],
    "estimatedCost": {
      "min": 0,
      "max": 10
    },
    "estimatedDurationMinutes": {
      "min": 30,
      "max": 60
    },
    "suitableCompany": [
      "alone",
      "partner",
      "friends",
      "family"
    ],
    "interests": [
      "culture",
      "something-new"
    ],
    "locationType": "indoor",
    "tags": [
      "museum",
      "quirky",
      "local"
    ],
    "venueDistrict": "Larnaca",
    "venueCity": "Larnaca",
    "venueArea": "Skala",
    "latitude": 34.910994,
    "longitude": 33.6336952,
    "coordinateSourceUrl": "https://www.openstreetmap.org/node/14167090016"
  }),
  verifiedPlace({
    "id": "paphos-tombs-of-kings",
    "title": "Tombs of the Kings",
    "description": "Explore monumental underground tombs at this UNESCO-listed archaeological site.",
    "fallbackImage": "/activity-fallbacks/local-culture-trail.jpg",
    "category": "culture",
    "moods": [
      "calm",
      "explore"
    ],
    "estimatedCost": {
      "min": 5,
      "max": 15
    },
    "estimatedDurationMinutes": {
      "min": 60,
      "max": 150
    },
    "suitableCompany": [
      "alone",
      "partner",
      "friends",
      "family"
    ],
    "interests": [
      "culture",
      "outdoors"
    ],
    "locationType": "outdoor",
    "tags": [
      "archaeology",
      "historic",
      "scenic"
    ],
    "venueDistrict": "Paphos",
    "venueCity": "Paphos",
    "venueArea": "Kato Paphos",
    "latitude": 34.776301,
    "longitude": 32.4050351,
    "coordinateSourceUrl": "https://www.openstreetmap.org/relation/13970957"
  }),
  verifiedPlace({
    "id": "paphos-castle",
    "title": "Paphos Castle",
    "description": "Visit the harbour-side medieval fort at the edge of Kato Paphos.",
    "fallbackImage": "/activity-fallbacks/local-culture-trail.jpg",
    "category": "culture",
    "moods": [
      "calm",
      "explore"
    ],
    "estimatedCost": {
      "min": 0,
      "max": 15
    },
    "estimatedDurationMinutes": {
      "min": 30,
      "max": 75
    },
    "suitableCompany": [
      "alone",
      "partner",
      "friends",
      "family"
    ],
    "interests": [
      "culture",
      "outdoors"
    ],
    "locationType": "outdoor",
    "tags": [
      "historic",
      "landmark",
      "waterfront"
    ],
    "venueDistrict": "Paphos",
    "venueCity": "Paphos",
    "venueArea": "Kato Paphos",
    "latitude": 34.7536703,
    "longitude": 32.4069592,
    "coordinateSourceUrl": "https://www.openstreetmap.org/way/8052789"
  }),
  verifiedPlace({
    "id": "paphos-agia-kyriaki",
    "title": "Agia Kyriaki Chrysopolitissa",
    "description": "Visit the church and surrounding archaeological remains in Kato Paphos.",
    "fallbackImage": "/activity-fallbacks/local-culture-trail.jpg",
    "category": "culture",
    "moods": [
      "calm",
      "explore"
    ],
    "estimatedCost": {
      "min": 0,
      "max": 0
    },
    "estimatedDurationMinutes": {
      "min": 45,
      "max": 90
    },
    "suitableCompany": [
      "alone",
      "partner",
      "friends",
      "family"
    ],
    "interests": [
      "culture",
      "outdoors"
    ],
    "locationType": "outdoor",
    "tags": [
      "historic",
      "archaeology",
      "spiritual"
    ],
    "venueDistrict": "Paphos",
    "venueCity": "Paphos",
    "venueArea": "Kato Paphos",
    "latitude": 34.7578452,
    "longitude": 32.4142737,
    "coordinateSourceUrl": "https://www.openstreetmap.org/way/26975773"
  }),
  verifiedPlace({
    "id": "paphos-zoo",
    "title": "Pafos Zoo",
    "description": "Spend a family day among animal exhibits at Pafos Zoo near Pegeia.",
    "fallbackImage": "/activity-fallbacks/family-park-challenge.jpg",
    "category": "entertainment",
    "moods": [
      "social",
      "explore"
    ],
    "estimatedCost": {
      "min": 15,
      "max": 40
    },
    "estimatedDurationMinutes": {
      "min": 120,
      "max": 300
    },
    "suitableCompany": [
      "alone",
      "partner",
      "friends",
      "family"
    ],
    "interests": [
      "entertainment",
      "outdoors"
    ],
    "locationType": "outdoor",
    "tags": [
      "family",
      "animals",
      "adventure"
    ],
    "venueDistrict": "Paphos",
    "venueCity": "Paphos",
    "venueArea": "Pegeia",
    "latitude": 34.8928464,
    "longitude": 32.3418469,
    "coordinateSourceUrl": "https://www.openstreetmap.org/way/139497392"
  }),
  verifiedPlace({
    "id": "paphos-aphrodite-waterpark",
    "title": "Paphos Aphrodite Waterpark",
    "description": "Plan an active day on slides and pools at this outdoor waterpark.",
    "fallbackImage": "/activity-fallbacks/family-park-challenge.jpg",
    "category": "entertainment",
    "moods": [
      "social",
      "explore"
    ],
    "estimatedCost": {
      "min": 20,
      "max": 50
    },
    "estimatedDurationMinutes": {
      "min": 180,
      "max": 420
    },
    "suitableCompany": [
      "partner",
      "friends",
      "family"
    ],
    "interests": [
      "entertainment",
      "adventure"
    ],
    "locationType": "outdoor",
    "tags": [
      "waterpark",
      "family",
      "fun"
    ],
    "venueDistrict": "Paphos",
    "venueCity": "Paphos",
    "venueArea": "Geroskipou",
    "latitude": 34.7422587,
    "longitude": 32.4413701,
    "coordinateSourceUrl": "https://www.openstreetmap.org/way/7710505"
  }),
  verifiedPlace({
    "id": "paphos-petra-tou-romiou",
    "title": "Petra tou Romiou",
    "description": "See the dramatic coastal rock formation also known as Aphrodite’s Rock.",
    "fallbackImage": "/activity-fallbacks/mini-photo-safari.jpg",
    "category": "outdoors",
    "moods": [
      "calm",
      "explore"
    ],
    "estimatedCost": {
      "min": 0,
      "max": 0
    },
    "estimatedDurationMinutes": {
      "min": 30,
      "max": 90
    },
    "suitableCompany": [
      "alone",
      "partner",
      "friends",
      "family"
    ],
    "interests": [
      "outdoors",
      "culture"
    ],
    "locationType": "outdoor",
    "tags": [
      "coast",
      "scenic",
      "landmark"
    ],
    "venueDistrict": "Paphos",
    "venueCity": "Paphos",
    "venueArea": "Kouklia",
    "latitude": 34.6640907,
    "longitude": 32.6270709,
    "coordinateSourceUrl": "https://www.openstreetmap.org/node/46576389"
  }),
  verifiedPlace({
    "id": "paphos-avakas-gorge",
    "title": "Avakas Gorge",
    "description": "Hike into the narrow limestone gorge on the Akamas Peninsula.",
    "fallbackImage": "/activity-fallbacks/scenic-bike-loop.jpg",
    "category": "adventure",
    "moods": [
      "explore"
    ],
    "estimatedCost": {
      "min": 0,
      "max": 5
    },
    "estimatedDurationMinutes": {
      "min": 120,
      "max": 300
    },
    "suitableCompany": [
      "alone",
      "partner",
      "friends"
    ],
    "interests": [
      "adventure",
      "outdoors"
    ],
    "locationType": "outdoor",
    "tags": [
      "hiking",
      "active",
      "nature"
    ],
    "venueDistrict": "Paphos",
    "venueCity": "Paphos",
    "venueArea": "Akamas",
    "latitude": 34.9230661,
    "longitude": 32.3445582,
    "coordinateSourceUrl": "https://www.openstreetmap.org/node/29331673"
  }),
  verifiedPlace({
    "id": "paphos-baths-aphrodite",
    "title": "Baths of Aphrodite",
    "description": "Walk to the shaded natural grotto in the Akamas landscape.",
    "fallbackImage": "/activity-fallbacks/botanical-reset.jpg",
    "category": "outdoors",
    "moods": [
      "calm",
      "explore"
    ],
    "estimatedCost": {
      "min": 0,
      "max": 5
    },
    "estimatedDurationMinutes": {
      "min": 45,
      "max": 120
    },
    "suitableCompany": [
      "alone",
      "partner",
      "friends",
      "family"
    ],
    "interests": [
      "outdoors",
      "culture"
    ],
    "locationType": "outdoor",
    "tags": [
      "nature",
      "scenic",
      "historic"
    ],
    "venueDistrict": "Paphos",
    "venueCity": "Paphos",
    "venueArea": "Neo Chorio",
    "latitude": 35.0563599,
    "longitude": 32.3438545,
    "coordinateSourceUrl": "https://www.openstreetmap.org/node/669029730"
  }),
  verifiedPlace({
    "id": "paphos-archaeological-museum",
    "title": "Paphos District Archaeological Museum",
    "description": "Explore archaeological finds from across the Paphos district.",
    "fallbackImage": "/activity-fallbacks/gallery-hour.jpg",
    "category": "culture",
    "moods": [
      "calm",
      "explore"
    ],
    "estimatedCost": {
      "min": 0,
      "max": 15
    },
    "estimatedDurationMinutes": {
      "min": 60,
      "max": 120
    },
    "suitableCompany": [
      "alone",
      "partner",
      "friends",
      "family"
    ],
    "interests": [
      "culture"
    ],
    "locationType": "indoor",
    "tags": [
      "museum",
      "archaeology",
      "local"
    ],
    "venueDistrict": "Paphos",
    "venueCity": "Paphos",
    "venueArea": "Paphos City",
    "latitude": 34.7718492,
    "longitude": 32.4303705,
    "coordinateSourceUrl": "https://www.openstreetmap.org/way/1181368494"
  }),
  verifiedPlace({
    "id": "paphos-maa-palaeokastro",
    "title": "Maa-Palaeokastro Archaeological Site and Museum",
    "description": "Visit the archaeological site and museum on the Maa peninsula.",
    "fallbackImage": "/activity-fallbacks/local-culture-trail.jpg",
    "category": "culture",
    "moods": [
      "calm",
      "explore"
    ],
    "estimatedCost": {
      "min": 0,
      "max": 15
    },
    "estimatedDurationMinutes": {
      "min": 45,
      "max": 120
    },
    "suitableCompany": [
      "alone",
      "partner",
      "friends",
      "family"
    ],
    "interests": [
      "culture",
      "outdoors"
    ],
    "locationType": "outdoor",
    "tags": [
      "archaeology",
      "museum",
      "coast"
    ],
    "venueDistrict": "Paphos",
    "venueCity": "Paphos",
    "venueArea": "Coral Bay",
    "latitude": 34.8547141,
    "longitude": 32.3635843,
    "coordinateSourceUrl": "https://www.openstreetmap.org/way/216895639"
  }),
  verifiedPlace({
    "id": "paphos-palaipafos-museum",
    "title": "Local Archaeological Museum of Palaipafos",
    "description": "Discover finds from ancient Palaipafos in the museum at Kouklia.",
    "fallbackImage": "/activity-fallbacks/gallery-hour.jpg",
    "category": "culture",
    "moods": [
      "calm",
      "explore"
    ],
    "estimatedCost": {
      "min": 0,
      "max": 15
    },
    "estimatedDurationMinutes": {
      "min": 45,
      "max": 90
    },
    "suitableCompany": [
      "alone",
      "partner",
      "friends",
      "family"
    ],
    "interests": [
      "culture"
    ],
    "locationType": "indoor",
    "tags": [
      "museum",
      "archaeology",
      "historic"
    ],
    "venueDistrict": "Paphos",
    "venueCity": "Paphos",
    "venueArea": "Kouklia",
    "latitude": 34.7059174,
    "longitude": 32.5730133,
    "coordinateSourceUrl": "https://www.openstreetmap.org/node/12312599211"
  }),
  verifiedPlace({
    "id": "paphos-agios-georgios-basilicas",
    "title": "Agios Georgios Ancient Basilicas",
    "description": "Explore the remains and mosaics of early Christian basilicas near the coast.",
    "fallbackImage": "/activity-fallbacks/local-culture-trail.jpg",
    "category": "culture",
    "moods": [
      "calm",
      "explore"
    ],
    "estimatedCost": {
      "min": 0,
      "max": 15
    },
    "estimatedDurationMinutes": {
      "min": 45,
      "max": 120
    },
    "suitableCompany": [
      "alone",
      "partner",
      "friends",
      "family"
    ],
    "interests": [
      "culture",
      "outdoors"
    ],
    "locationType": "outdoor",
    "tags": [
      "archaeology",
      "historic",
      "coast"
    ],
    "venueDistrict": "Paphos",
    "venueCity": "Paphos",
    "venueArea": "Pegeia",
    "latitude": 34.9020088,
    "longitude": 32.321029,
    "coordinateSourceUrl": "https://www.openstreetmap.org/way/1147378230"
  }),
  verifiedPlace({
    "id": "famagusta-thalassa-museum",
    "title": "Thalassa Municipal Museum",
    "description": "Explore exhibitions about the sea, marine life and Cyprus’s maritime heritage.",
    "fallbackImage": "/activity-fallbacks/gallery-hour.jpg",
    "category": "culture",
    "moods": [
      "calm",
      "explore"
    ],
    "estimatedCost": {
      "min": 5,
      "max": 15
    },
    "estimatedDurationMinutes": {
      "min": 60,
      "max": 120
    },
    "suitableCompany": [
      "alone",
      "partner",
      "friends",
      "family"
    ],
    "interests": [
      "culture",
      "something-new"
    ],
    "locationType": "indoor",
    "tags": [
      "museum",
      "maritime",
      "family"
    ],
    "venueDistrict": "Famagusta",
    "venueCity": "Famagusta",
    "venueArea": "Agia Napa",
    "latitude": 34.9875675,
    "longitude": 34.0021468,
    "coordinateSourceUrl": "https://www.openstreetmap.org/way/131894256"
  }),
  verifiedPlace({
    "id": "famagusta-makronissos-tombs",
    "title": "Makronissos Tombs",
    "description": "Visit the rock-cut Hellenistic and Roman tombs near Makronissos.",
    "fallbackImage": "/activity-fallbacks/local-culture-trail.jpg",
    "category": "culture",
    "moods": [
      "calm",
      "explore"
    ],
    "estimatedCost": {
      "min": 0,
      "max": 0
    },
    "estimatedDurationMinutes": {
      "min": 30,
      "max": 75
    },
    "suitableCompany": [
      "alone",
      "partner",
      "friends",
      "family"
    ],
    "interests": [
      "culture",
      "outdoors"
    ],
    "locationType": "outdoor",
    "tags": [
      "archaeology",
      "historic",
      "low-cost"
    ],
    "venueDistrict": "Famagusta",
    "venueCity": "Famagusta",
    "venueArea": "Agia Napa",
    "latitude": 34.9811402,
    "longitude": 33.9540083,
    "coordinateSourceUrl": "https://www.openstreetmap.org/node/2514233921"
  }),
  verifiedPlace({
    "id": "famagusta-waterworld",
    "title": "WaterWorld Themed Waterpark",
    "description": "Plan a day of pools and slides at this Greek-themed outdoor waterpark.",
    "fallbackImage": "/activity-fallbacks/family-park-challenge.jpg",
    "category": "entertainment",
    "moods": [
      "social",
      "explore"
    ],
    "estimatedCost": {
      "min": 20,
      "max": 50
    },
    "estimatedDurationMinutes": {
      "min": 180,
      "max": 420
    },
    "suitableCompany": [
      "partner",
      "friends",
      "family"
    ],
    "interests": [
      "entertainment",
      "adventure"
    ],
    "locationType": "outdoor",
    "tags": [
      "waterpark",
      "family",
      "fun"
    ],
    "venueDistrict": "Famagusta",
    "venueCity": "Famagusta",
    "venueArea": "Agia Napa",
    "latitude": 34.9843506,
    "longitude": 33.9424566,
    "coordinateSourceUrl": "https://www.openstreetmap.org/way/76372494"
  }),
  verifiedPlace({
    "id": "famagusta-konnos-bay",
    "title": "Konnos Bay",
    "description": "Spend time at the sheltered bay between Cape Greco and Protaras.",
    "fallbackImage": "/activity-fallbacks/sunset-picnic.jpg",
    "category": "outdoors",
    "moods": [
      "calm",
      "social",
      "explore"
    ],
    "estimatedCost": {
      "min": 0,
      "max": 5
    },
    "estimatedDurationMinutes": {
      "min": 60,
      "max": 240
    },
    "suitableCompany": [
      "alone",
      "partner",
      "friends",
      "family"
    ],
    "interests": [
      "outdoors",
      "wellness"
    ],
    "locationType": "outdoor",
    "tags": [
      "beach",
      "scenic",
      "relaxing"
    ],
    "venueDistrict": "Famagusta",
    "venueCity": "Famagusta",
    "venueArea": "Cape Greco",
    "latitude": 34.9841764,
    "longitude": 34.0669852,
    "coordinateSourceUrl": "https://www.openstreetmap.org/way/199710190"
  }),
  verifiedPlace({
    "id": "famagusta-profitis-elias",
    "title": "Church of Profitis Elias",
    "description": "Climb to the hilltop church for views across Protaras.",
    "fallbackImage": "/activity-fallbacks/local-culture-trail.jpg",
    "category": "culture",
    "moods": [
      "calm",
      "explore"
    ],
    "estimatedCost": {
      "min": 0,
      "max": 0
    },
    "estimatedDurationMinutes": {
      "min": 30,
      "max": 75
    },
    "suitableCompany": [
      "alone",
      "partner",
      "friends",
      "family"
    ],
    "interests": [
      "culture",
      "outdoors"
    ],
    "locationType": "outdoor",
    "tags": [
      "viewpoint",
      "historic",
      "spiritual"
    ],
    "venueDistrict": "Famagusta",
    "venueCity": "Famagusta",
    "venueArea": "Protaras",
    "latitude": 35.01849,
    "longitude": 34.0411776,
    "coordinateSourceUrl": "https://www.openstreetmap.org/way/81198538"
  }),
  verifiedPlace({
    "id": "famagusta-love-bridge",
    "title": "Love Bridge Sea Arch",
    "description": "View the natural coastal arch east of Agia Napa.",
    "fallbackImage": "/activity-fallbacks/mini-photo-safari.jpg",
    "category": "outdoors",
    "moods": [
      "calm",
      "explore"
    ],
    "estimatedCost": {
      "min": 0,
      "max": 0
    },
    "estimatedDurationMinutes": {
      "min": 20,
      "max": 60
    },
    "suitableCompany": [
      "alone",
      "partner",
      "friends",
      "family"
    ],
    "interests": [
      "outdoors"
    ],
    "locationType": "outdoor",
    "tags": [
      "coast",
      "scenic",
      "landmark"
    ],
    "venueDistrict": "Famagusta",
    "venueCity": "Famagusta",
    "venueArea": "Agia Napa",
    "latitude": 34.9825499,
    "longitude": 34.0164653,
    "coordinateSourceUrl": "https://www.openstreetmap.org/node/6605072225"
  }),
  verifiedPlace({
    "id": "famagusta-sea-caves",
    "title": "Agia Napa Sea Caves",
    "description": "See the eroded coastal caves and rock formations near Cape Greco.",
    "fallbackImage": "/activity-fallbacks/mini-photo-safari.jpg",
    "category": "outdoors",
    "moods": [
      "calm",
      "explore"
    ],
    "estimatedCost": {
      "min": 0,
      "max": 0
    },
    "estimatedDurationMinutes": {
      "min": 30,
      "max": 90
    },
    "suitableCompany": [
      "alone",
      "partner",
      "friends",
      "family"
    ],
    "interests": [
      "outdoors",
      "adventure"
    ],
    "locationType": "outdoor",
    "tags": [
      "coast",
      "scenic",
      "nature"
    ],
    "venueDistrict": "Famagusta",
    "venueCity": "Famagusta",
    "venueArea": "Cape Greco",
    "latitude": 34.968434,
    "longitude": 34.0545947,
    "coordinateSourceUrl": "https://www.openstreetmap.org/node/2339175702"
  }),
  verifiedPlace({
    "id": "famagusta-lala-mustafa-mosque",
    "title": "Lala Mustafa Pasha Mosque",
    "description": "Visit the Gothic former cathedral now used as a mosque in the walled city.",
    "fallbackImage": "/activity-fallbacks/local-culture-trail.jpg",
    "category": "culture",
    "moods": [
      "calm",
      "explore"
    ],
    "estimatedCost": {
      "min": 0,
      "max": 0
    },
    "estimatedDurationMinutes": {
      "min": 30,
      "max": 75
    },
    "suitableCompany": [
      "alone",
      "partner",
      "friends",
      "family"
    ],
    "interests": [
      "culture"
    ],
    "locationType": "indoor",
    "tags": [
      "historic",
      "architecture",
      "spiritual"
    ],
    "venueDistrict": "Famagusta",
    "venueCity": "Famagusta",
    "venueArea": "Famagusta Old City",
    "latitude": 35.1248947,
    "longitude": 33.9426741,
    "coordinateSourceUrl": "https://www.openstreetmap.org/way/31746104"
  }),
  verifiedPlace({
    "id": "famagusta-salamis",
    "title": "Ancient City of Salamis",
    "description": "Explore extensive ruins including baths, columns and a theatre at ancient Salamis.",
    "fallbackImage": "/activity-fallbacks/local-culture-trail.jpg",
    "category": "culture",
    "moods": [
      "calm",
      "explore"
    ],
    "estimatedCost": {
      "min": 0,
      "max": 15
    },
    "estimatedDurationMinutes": {
      "min": 90,
      "max": 240
    },
    "suitableCompany": [
      "alone",
      "partner",
      "friends",
      "family"
    ],
    "interests": [
      "culture",
      "outdoors"
    ],
    "locationType": "outdoor",
    "tags": [
      "archaeology",
      "historic",
      "scenic"
    ],
    "venueDistrict": "Famagusta",
    "venueCity": "Famagusta",
    "venueArea": "Salamis",
    "latitude": 35.1868132,
    "longitude": 33.9036024,
    "coordinateSourceUrl": "https://www.openstreetmap.org/node/12486817542"
  }),
  verifiedPlace({
    "id": "famagusta-sculpture-park",
    "title": "Ayia Napa Sculpture Park",
    "description": "Walk among open-air sculptures on a coastal hillside east of Agia Napa.",
    "fallbackImage": "/activity-fallbacks/outdoor-sketch-stop.jpg",
    "category": "creative",
    "moods": [
      "calm",
      "explore"
    ],
    "estimatedCost": {
      "min": 0,
      "max": 0
    },
    "estimatedDurationMinutes": {
      "min": 45,
      "max": 120
    },
    "suitableCompany": [
      "alone",
      "partner",
      "friends",
      "family"
    ],
    "interests": [
      "creative",
      "outdoors"
    ],
    "locationType": "outdoor",
    "tags": [
      "art",
      "scenic",
      "low-cost"
    ],
    "venueDistrict": "Famagusta",
    "venueCity": "Famagusta",
    "venueArea": "Agia Napa",
    "latitude": 34.9848519,
    "longitude": 34.0196062,
    "coordinateSourceUrl": "https://www.openstreetmap.org/way/702413354"
  }),
  verifiedPlace({
    "id": "famagusta-ayia-napa-monastery",
    "title": "Ayia Napa Monastery",
    "description": "Visit the historic monastery in the centre of Agia Napa.",
    "fallbackImage": "/activity-fallbacks/local-culture-trail.jpg",
    "category": "culture",
    "moods": [
      "calm",
      "explore"
    ],
    "estimatedCost": {
      "min": 0,
      "max": 0
    },
    "estimatedDurationMinutes": {
      "min": 30,
      "max": 75
    },
    "suitableCompany": [
      "alone",
      "partner",
      "friends",
      "family"
    ],
    "interests": [
      "culture"
    ],
    "locationType": "outdoor",
    "tags": [
      "historic",
      "spiritual",
      "local"
    ],
    "venueDistrict": "Famagusta",
    "venueCity": "Famagusta",
    "venueArea": "Agia Napa",
    "latitude": 34.9892425,
    "longitude": 33.9997269,
    "coordinateSourceUrl": "https://www.openstreetmap.org/relation/16115314"
  }),
  verifiedPlace({
    "id": "famagusta-othello-castle",
    "title": "Othello Castle",
    "description": "Explore the historic fortress and towers by Famagusta’s old harbour.",
    "fallbackImage": "/activity-fallbacks/local-culture-trail.jpg",
    "category": "culture",
    "moods": [
      "calm",
      "explore"
    ],
    "estimatedCost": {
      "min": 0,
      "max": 15
    },
    "estimatedDurationMinutes": {
      "min": 60,
      "max": 120
    },
    "suitableCompany": [
      "alone",
      "partner",
      "friends",
      "family"
    ],
    "interests": [
      "culture",
      "outdoors"
    ],
    "locationType": "outdoor",
    "tags": [
      "historic",
      "fortress",
      "local"
    ],
    "venueDistrict": "Famagusta",
    "venueCity": "Famagusta",
    "venueArea": "Famagusta Old City",
    "latitude": 35.1276533,
    "longitude": 33.9436356,
    "coordinateSourceUrl": "https://www.openstreetmap.org/relation/20275426"
  }),
  verifiedPlace({
    "id": "famagusta-namik-kemal",
    "title": "Namik Kemal Prison and Museum Dungeon",
    "description": "Visit the small museum associated with Ottoman writer Namik Kemal.",
    "fallbackImage": "/activity-fallbacks/gallery-hour.jpg",
    "category": "culture",
    "moods": [
      "calm",
      "explore"
    ],
    "estimatedCost": {
      "min": 0,
      "max": 10
    },
    "estimatedDurationMinutes": {
      "min": 30,
      "max": 60
    },
    "suitableCompany": [
      "alone",
      "partner",
      "friends",
      "family"
    ],
    "interests": [
      "culture"
    ],
    "locationType": "indoor",
    "tags": [
      "museum",
      "history",
      "local"
    ],
    "venueDistrict": "Famagusta",
    "venueCity": "Famagusta",
    "venueArea": "Famagusta Old City",
    "latitude": 35.1245816,
    "longitude": 33.9415116,
    "coordinateSourceUrl": "https://www.openstreetmap.org/node/12326117002"
  }),
  verifiedPlace({
    "id": "kyrenia-castle",
    "title": "Kyrenia Castle",
    "description": "Explore the large harbour-side castle and its historical collections.",
    "fallbackImage": "/activity-fallbacks/local-culture-trail.jpg",
    "category": "culture",
    "moods": [
      "calm",
      "explore"
    ],
    "estimatedCost": {
      "min": 0,
      "max": 15
    },
    "estimatedDurationMinutes": {
      "min": 90,
      "max": 180
    },
    "suitableCompany": [
      "alone",
      "partner",
      "friends",
      "family"
    ],
    "interests": [
      "culture",
      "outdoors"
    ],
    "locationType": "outdoor",
    "tags": [
      "historic",
      "fortress",
      "museum"
    ],
    "venueDistrict": "Kyrenia",
    "venueCity": "Kyrenia",
    "venueArea": "Kyrenia Harbour",
    "latitude": 35.3417772,
    "longitude": 33.3222926,
    "coordinateSourceUrl": "https://www.openstreetmap.org/way/154898919"
  }),
  verifiedPlace({
    "id": "kyrenia-bellapais-abbey",
    "title": "Bellapais Abbey",
    "description": "Visit the Gothic abbey ruins overlooking the Kyrenia coast.",
    "fallbackImage": "/activity-fallbacks/local-culture-trail.jpg",
    "category": "culture",
    "moods": [
      "calm",
      "explore"
    ],
    "estimatedCost": {
      "min": 0,
      "max": 15
    },
    "estimatedDurationMinutes": {
      "min": 60,
      "max": 120
    },
    "suitableCompany": [
      "alone",
      "partner",
      "friends",
      "family"
    ],
    "interests": [
      "culture",
      "outdoors"
    ],
    "locationType": "outdoor",
    "tags": [
      "historic",
      "architecture",
      "scenic"
    ],
    "venueDistrict": "Kyrenia",
    "venueCity": "Kyrenia",
    "venueArea": "Bellapais",
    "latitude": 35.3073817,
    "longitude": 33.3557124,
    "coordinateSourceUrl": "https://www.openstreetmap.org/relation/2747685"
  }),
  verifiedPlace({
    "id": "kyrenia-saint-hilarion",
    "title": "Saint Hilarion Castle",
    "description": "Climb through the mountain castle ruins for wide coastal views.",
    "fallbackImage": "/activity-fallbacks/scenic-bike-loop.jpg",
    "category": "adventure",
    "moods": [
      "explore"
    ],
    "estimatedCost": {
      "min": 0,
      "max": 15
    },
    "estimatedDurationMinutes": {
      "min": 120,
      "max": 240
    },
    "suitableCompany": [
      "alone",
      "partner",
      "friends"
    ],
    "interests": [
      "adventure",
      "culture",
      "outdoors"
    ],
    "locationType": "outdoor",
    "tags": [
      "castle",
      "hiking",
      "scenic"
    ],
    "venueDistrict": "Kyrenia",
    "venueCity": "Kyrenia",
    "venueArea": "Kyrenia Mountains",
    "latitude": 35.3121991,
    "longitude": 33.2810729,
    "coordinateSourceUrl": "https://www.openstreetmap.org/relation/2740924"
  }),
  verifiedPlace({
    "id": "kyrenia-buffavento",
    "title": "Buffavento Castle",
    "description": "Hike to the high mountain ruins of Buffavento Castle.",
    "fallbackImage": "/activity-fallbacks/scenic-bike-loop.jpg",
    "category": "adventure",
    "moods": [
      "explore"
    ],
    "estimatedCost": {
      "min": 0,
      "max": 5
    },
    "estimatedDurationMinutes": {
      "min": 150,
      "max": 300
    },
    "suitableCompany": [
      "alone",
      "partner",
      "friends"
    ],
    "interests": [
      "adventure",
      "culture",
      "outdoors"
    ],
    "locationType": "outdoor",
    "tags": [
      "castle",
      "hiking",
      "active"
    ],
    "venueDistrict": "Kyrenia",
    "venueCity": "Kyrenia",
    "venueArea": "Kyrenia Mountains",
    "latitude": 35.2873853,
    "longitude": 33.4098495,
    "coordinateSourceUrl": "https://www.openstreetmap.org/way/102190298"
  }),
  verifiedPlace({
    "id": "kyrenia-alagadi-beach",
    "title": "Alagadi Turtle Beach",
    "description": "Enjoy the natural coastline at Alagadi, an important marine-turtle nesting area.",
    "fallbackImage": "/activity-fallbacks/sunset-picnic.jpg",
    "category": "outdoors",
    "moods": [
      "calm",
      "explore"
    ],
    "estimatedCost": {
      "min": 0,
      "max": 5
    },
    "estimatedDurationMinutes": {
      "min": 60,
      "max": 180
    },
    "suitableCompany": [
      "alone",
      "partner",
      "friends",
      "family"
    ],
    "interests": [
      "outdoors",
      "wellness"
    ],
    "locationType": "outdoor",
    "tags": [
      "beach",
      "nature",
      "relaxing"
    ],
    "venueDistrict": "Kyrenia",
    "venueCity": "Kyrenia",
    "venueArea": "Alagadi",
    "latitude": 35.3354059,
    "longitude": 33.494568,
    "coordinateSourceUrl": "https://www.openstreetmap.org/node/13192093419"
  }),
  verifiedPlace({
    "id": "kyrenia-escape-beach",
    "title": "Escape Beach",
    "description": "Spend time at this developed beach west of Kyrenia.",
    "fallbackImage": "/activity-fallbacks/sunset-picnic.jpg",
    "category": "outdoors",
    "moods": [
      "calm",
      "social"
    ],
    "estimatedCost": {
      "min": 5,
      "max": 20
    },
    "estimatedDurationMinutes": {
      "min": 90,
      "max": 240
    },
    "suitableCompany": [
      "alone",
      "partner",
      "friends",
      "family"
    ],
    "interests": [
      "outdoors",
      "entertainment"
    ],
    "locationType": "outdoor",
    "tags": [
      "beach",
      "social",
      "relaxing"
    ],
    "venueDistrict": "Kyrenia",
    "venueCity": "Kyrenia",
    "venueArea": "Alsancak",
    "latitude": 35.347213,
    "longitude": 33.2345268,
    "coordinateSourceUrl": "https://www.openstreetmap.org/way/208118413"
  }),
  verifiedPlace({
    "id": "kyrenia-lapta-walkway",
    "title": "Lapta Coastal Walkway",
    "description": "Walk the coastal path and enjoy sea views around Lapta.",
    "fallbackImage": "/activity-fallbacks/golden-hour-walk.jpg",
    "category": "outdoors",
    "moods": [
      "calm",
      "social",
      "explore"
    ],
    "estimatedCost": {
      "min": 0,
      "max": 0
    },
    "estimatedDurationMinutes": {
      "min": 45,
      "max": 120
    },
    "suitableCompany": [
      "alone",
      "partner",
      "friends",
      "family"
    ],
    "interests": [
      "outdoors",
      "wellness"
    ],
    "locationType": "outdoor",
    "tags": [
      "walk",
      "coast",
      "low-cost"
    ],
    "venueDistrict": "Kyrenia",
    "venueCity": "Kyrenia",
    "venueArea": "Lapta",
    "latitude": 35.35377,
    "longitude": 33.1598874,
    "coordinateSourceUrl": "https://www.openstreetmap.org/way/600142264"
  }),
  verifiedPlace({
    "id": "kyrenia-mavi-kosk",
    "title": "Mavi Köşk",
    "description": "Tour the distinctive mid-century house museum known as Mavi Köşk.",
    "fallbackImage": "/activity-fallbacks/gallery-hour.jpg",
    "category": "culture",
    "moods": [
      "calm",
      "explore"
    ],
    "estimatedCost": {
      "min": 0,
      "max": 15
    },
    "estimatedDurationMinutes": {
      "min": 60,
      "max": 120
    },
    "suitableCompany": [
      "alone",
      "partner",
      "friends",
      "family"
    ],
    "interests": [
      "culture",
      "something-new"
    ],
    "locationType": "indoor",
    "tags": [
      "museum",
      "architecture",
      "history"
    ],
    "venueDistrict": "Kyrenia",
    "venueCity": "Kyrenia",
    "venueArea": "Çamlıbel",
    "latitude": 35.3210404,
    "longitude": 33.0605733,
    "coordinateSourceUrl": "https://www.openstreetmap.org/way/504726167"
  }),
  verifiedPlace({
    "id": "kyrenia-archangel-michael",
    "title": "Archangel Michael Church",
    "description": "Visit the historic church building near Kyrenia’s old harbour.",
    "fallbackImage": "/activity-fallbacks/local-culture-trail.jpg",
    "category": "culture",
    "moods": [
      "calm",
      "explore"
    ],
    "estimatedCost": {
      "min": 0,
      "max": 10
    },
    "estimatedDurationMinutes": {
      "min": 30,
      "max": 60
    },
    "suitableCompany": [
      "alone",
      "partner",
      "friends",
      "family"
    ],
    "interests": [
      "culture"
    ],
    "locationType": "indoor",
    "tags": [
      "historic",
      "architecture",
      "local"
    ],
    "venueDistrict": "Kyrenia",
    "venueCity": "Kyrenia",
    "venueArea": "Kyrenia Old Town",
    "latitude": 35.3421323,
    "longitude": 33.3186089,
    "coordinateSourceUrl": "https://www.openstreetmap.org/way/205139725"
  }),
  verifiedPlace({
    "id": "kyrenia-alevkayasi",
    "title": "Alevkayası",
    "description": "Plan a forest and mountain outing around Alevkayası.",
    "fallbackImage": "/activity-fallbacks/botanical-reset.jpg",
    "category": "outdoors",
    "moods": [
      "calm",
      "explore"
    ],
    "estimatedCost": {
      "min": 0,
      "max": 5
    },
    "estimatedDurationMinutes": {
      "min": 60,
      "max": 180
    },
    "suitableCompany": [
      "alone",
      "partner",
      "friends",
      "family"
    ],
    "interests": [
      "outdoors",
      "wellness"
    ],
    "locationType": "outdoor",
    "tags": [
      "forest",
      "nature",
      "scenic"
    ],
    "venueDistrict": "Kyrenia",
    "venueCity": "Kyrenia",
    "venueArea": "Kyrenia Mountains",
    "latitude": 35.2851771,
    "longitude": 33.5333485,
    "coordinateSourceUrl": "https://www.openstreetmap.org/node/13051941261"
  }),
  verifiedPlace({
    "id": "kyrenia-karaman-karmi",
    "title": "Karaman (Karmi) Village",
    "description": "Walk through the lanes of the hillside village of Karaman, also known as Karmi.",
    "fallbackImage": "/activity-fallbacks/neighborhood-walk.jpg",
    "category": "culture",
    "moods": [
      "calm",
      "explore"
    ],
    "estimatedCost": {
      "min": 0,
      "max": 5
    },
    "estimatedDurationMinutes": {
      "min": 45,
      "max": 120
    },
    "suitableCompany": [
      "alone",
      "partner",
      "friends",
      "family"
    ],
    "interests": [
      "culture",
      "outdoors"
    ],
    "locationType": "outdoor",
    "tags": [
      "village",
      "walk",
      "scenic"
    ],
    "venueDistrict": "Kyrenia",
    "venueCity": "Kyrenia",
    "venueArea": "Karaman",
    "latitude": 35.3176653,
    "longitude": 33.2568389,
    "coordinateSourceUrl": "https://www.openstreetmap.org/relation/16272386"
  }),
  verifiedPlace({
    "id": "kyrenia-camelot-beach",
    "title": "Camelot Beach",
    "description": "Relax by the sea at Camelot Beach in Alsancak.",
    "fallbackImage": "/activity-fallbacks/sunset-picnic.jpg",
    "category": "outdoors",
    "moods": [
      "calm",
      "social"
    ],
    "estimatedCost": {
      "min": 5,
      "max": 20
    },
    "estimatedDurationMinutes": {
      "min": 90,
      "max": 240
    },
    "suitableCompany": [
      "alone",
      "partner",
      "friends",
      "family"
    ],
    "interests": [
      "outdoors",
      "entertainment"
    ],
    "locationType": "outdoor",
    "tags": [
      "beach",
      "social",
      "relaxing"
    ],
    "venueDistrict": "Kyrenia",
    "venueCity": "Kyrenia",
    "venueArea": "Alsancak",
    "latitude": 35.3567229,
    "longitude": 33.1939158,
    "coordinateSourceUrl": "https://www.openstreetmap.org/way/225382750"
  }),
  verifiedPlace({
    "id": "kyrenia-kervansaray-beach",
    "title": "Kervansaray Beach",
    "description": "Spend time at the beach in Karaoğlanoğlu west of Kyrenia.",
    "fallbackImage": "/activity-fallbacks/sunset-picnic.jpg",
    "category": "outdoors",
    "moods": [
      "calm",
      "social"
    ],
    "estimatedCost": {
      "min": 0,
      "max": 15
    },
    "estimatedDurationMinutes": {
      "min": 60,
      "max": 210
    },
    "suitableCompany": [
      "alone",
      "partner",
      "friends",
      "family"
    ],
    "interests": [
      "outdoors",
      "wellness"
    ],
    "locationType": "outdoor",
    "tags": [
      "beach",
      "coast",
      "relaxing"
    ],
    "venueDistrict": "Kyrenia",
    "venueCity": "Kyrenia",
    "venueArea": "Karaoğlanoğlu",
    "latitude": 35.347337,
    "longitude": 33.2557496,
    "coordinateSourceUrl": "https://www.openstreetmap.org/way/217651068"
  }),
]
