import { outstationDistanceQuote } from "./distanceFare";
import { lookupKnownRouteTripData } from "./seo/routeCatalog";
import { cityBySlug } from "./seo/cities";
import { outstationPath } from "./seo/outstationPaths";
import { coordsForPlaceLabel } from "./indiaCityCoords";
import { appendTripCoords } from "./tripCoords";

/** Hatchback outstation rate used for cab-tour starting fares. */
export const TOUR_HATCHBACK_PER_KM = 14;

/**
 * Cab-only tours from Chennai. Days are a suggested trip length.
 * Distances come from the Chennai route catalog when that pair exists.
 * Other places use the approximate highway km from the tour sheet.
 */
const TOUR_ROWS = [
  {
    slug: "chennai-to-ooty-cab",
    destination: "Ooty",
    destSlug: "ooty",
    days: 3,
    km: 555,
    sights: ["Ooty Lake", "Botanical Garden", "Doddabetta"]
  },
  {
    slug: "chennai-to-kodaikanal-cab",
    destination: "Kodaikanal",
    destSlug: "kodaikanal",
    days: 3,
    km: 520,
    sights: ["Kodai Lake", "Coaker's Walk", "Pillar Rocks"]
  },
  {
    slug: "chennai-to-wayanad-cab",
    destination: "Wayanad",
    destSlug: "wayanad",
    days: 4,
    km: 690,
    sights: ["Pookode Lake", "Edakkal Caves", "Chembra foothills"]
  },
  {
    slug: "chennai-to-yercaud-cab",
    destination: "Yercaud",
    destSlug: "yercaud",
    days: 2,
    km: 360,
    sights: ["Yercaud Lake", "Lady's Seat", "Pagoda Point"]
  },
  {
    slug: "chennai-to-munnar-cab",
    destination: "Munnar",
    destSlug: "munnar",
    days: 4,
    km: 590,
    sights: ["Tea gardens", "Mattupetty", "Echo Point"]
  },
  {
    slug: "chennai-to-coorg-cab",
    destination: "Coorg",
    destSlug: "coorg",
    days: 4,
    km: 610,
    sights: ["Abbey Falls", "Raja's Seat", "Coffee estates"]
  },
  {
    slug: "chennai-to-mysore-cab",
    destination: "Mysore",
    destSlug: "mysore",
    days: 3,
    km: 480,
    sights: ["Mysore Palace", "Chamundi Hill", "Brindavan Gardens"]
  },
  {
    slug: "chennai-to-valparai-cab",
    destination: "Valparai",
    destSlug: "valparai",
    days: 3,
    km: 560,
    sights: ["Tea estates", "Aliyar views", "Sholayar"]
  },
  {
    slug: "chennai-to-rameswaram-cab",
    destination: "Rameswaram",
    destSlug: "rameswaram",
    days: 3,
    km: 560,
    sights: ["Ramanathaswamy Temple", "Dhanushkodi", "Pamban bridge"]
  },
  {
    slug: "chennai-to-kanyakumari-cab",
    destination: "Kanyakumari",
    destSlug: "kanyakumari",
    days: 3,
    km: 700,
    sights: ["Vivekananda Rock", "Sunrise point", "Triveni Sangam"]
  },
  {
    slug: "chennai-to-tirupati-cab",
    destination: "Tirupati",
    destSlug: "tirupati",
    days: 1,
    km: 135,
    sights: ["Tirumala temple", "Kapila Theertham", "Sri Padmavathi temple"]
  },
  {
    slug: "chennai-to-mahabalipuram-cab",
    destination: "Mahabalipuram",
    destSlug: "mahabalipuram",
    days: 1,
    km: 60,
    sights: ["Shore Temple", "Five Rathas", "Arjuna's Penance"]
  }
];

function catalogKm(destSlug, fallbackKm) {
  const hit = lookupKnownRouteTripData("chennai", destSlug);
  return hit?.km > 0 ? hit.km : fallbackKm;
}

export function tourFromFare(km) {
  return outstationDistanceQuote({
    distanceKm: km,
    perKmRate: TOUR_HATCHBACK_PER_KM,
    roundTrip: true
  }).total;
}

export function tourBookHref(tour) {
  const fromLabel = String(tour.from || "Chennai").trim() || "Chennai";
  const params = new URLSearchParams({
    serviceTripType: "outstation",
    from: fromLabel,
    to: tour.destination,
    roundTrip: "true",
    packageId: "outstation_twoway"
  });
  if (tour.date) params.set("date", tour.date);
  if (tour.returnDate) params.set("returnDate", tour.returnDate);
  if (tour.adults) params.set("adults", String(tour.adults));
  if (tour.kids != null && tour.kids !== "") params.set("kids", String(tour.kids));
  const passengers = Number(tour.passengers) || Number(tour.adults || 0) + Number(tour.kids || 0);
  if (passengers > 0) params.set("passengers", String(passengers));
  const from = tour.fromLat != null ? { lat: tour.fromLat, lng: tour.fromLng } : coordsForPlaceLabel(fromLabel);
  const to = tour.toLat != null ? { lat: tour.toLat, lng: tour.toLng } : coordsForPlaceLabel(tour.destination);
  appendTripCoords(params, {
    fromLat: from?.lat,
    fromLng: from?.lng,
    toLat: to?.lat,
    toLng: to?.lng,
    distanceKm: tour.distanceKm || tour.km
  });
  return `/cabs/results?${params.toString()}`;
}

export function tourRouteHref(tour) {
  if (!cityBySlug(tour.destSlug)) return "";
  return outstationPath("chennai", tour.destSlug);
}

export function listTourPackages() {
  return TOUR_ROWS.map((row) => {
    const km = catalogKm(row.destSlug, row.km);
    return {
      ...row,
      km,
      fromFare: tourFromFare(km),
      href: `/tour-packages/${row.slug}`,
      bookHref: tourBookHref({ destination: row.destination, km }),
      routeHref: tourRouteHref(row),
      daysLabel: row.days === 1 ? "1 day" : `${row.days} days`
    };
  });
}

export function tourPackageBySlug(slug) {
  const key = String(slug || "").toLowerCase();
  return listTourPackages().find((row) => row.slug === key) || null;
}

export const FEATURED_TOUR_SLUGS = [
  "chennai-to-ooty-cab",
  "chennai-to-kodaikanal-cab",
  "chennai-to-tirupati-cab",
  "chennai-to-rameswaram-cab"
];
