import { extractCabList } from "./apiClient";
import { buildFareSlabs } from "./cabFare";
import { inferPassengerSeats } from "./cabSeats";
import { getCabVehicleName } from "./catalogDisplay";
import { resolveCabTripFare } from "./distanceFare";
import { coordsForPlaceLabel } from "./indiaCityCoords";
import { cabSlabForTrip } from "./mmtTrip";

export const TOUR_COMPARE_CITIES = ["Chennai", "Coimbatore", "Bengaluru", "Madurai", "Salem", "Mysore"];

export function tourCityLabel(place, fallback = "") {
  const city = String(place?.city || "").trim();
  if (city) return city;
  const label = String(place?.label || fallback || "").trim();
  return label.split(",")[0].trim() || fallback;
}

export function resolveTourPlace(label, coords) {
  const text = String(label || "").trim();
  if (!text) return null;
  const known = coordsForPlaceLabel(text);
  const lat = Number(coords?.lat);
  const lng = Number(coords?.lng);
  if (Number.isFinite(lat) && Number.isFinite(lng) && !(lat === 0 && lng === 0)) {
    return { label: text, city: tourCityLabel({ city: coords?.city, label: text }), lat, lng };
  }
  if (known) return { label: text, city: known.city || tourCityLabel({ label: text }), lat: known.lat, lng: known.lng };
  return { label: text, city: tourCityLabel({ label: text }), lat: null, lng: null };
}

async function readJson(url) {
  const res = await fetch(url, { cache: "no-store" });
  const json = await res.json().catch(() => ({}));
  return { res, json };
}

export async function fetchTourDistance(fromPlace, toPlace) {
  const params = new URLSearchParams();
  if (fromPlace?.lat != null && toPlace?.lat != null) {
    params.set("fromLat", String(fromPlace.lat));
    params.set("fromLng", String(fromPlace.lng));
    params.set("toLat", String(toPlace.lat));
    params.set("toLng", String(toPlace.lng));
  } else {
    if (fromPlace?.label) params.set("from", fromPlace.label);
    if (toPlace?.label) params.set("to", toPlace.label);
  }
  const { res, json } = await readJson(`/api/distance?${params}`);
  if (!res.ok || !(Number(json?.distanceKm) > 0)) {
    throw new Error(json?.error || "Could not get driving distance for this pickup.");
  }
  return json;
}

export async function fetchTourCabs(priorityCity) {
  const params = new URLSearchParams({
    limit: "100",
    page: "1",
    match: "0",
    packageId: "outstation_twoway",
    serviceTripType: "outstation",
    roundTrip: "true"
  });
  if (priorityCity) params.set("priorityCity", priorityCity);
  const { res, json } = await readJson(`/api/cabs?${params}`);
  if (!res.ok || json?.success === false) {
    throw new Error(json?.message || "Could not load cabs.");
  }
  return extractCabList(json);
}

export function lowestTourFare(cabs, trip, passengers) {
  const need = Math.max(1, Number(passengers) || 1);
  let best = null;
  for (const cab of cabs || []) {
    const seats = inferPassengerSeats(cab);
    if (seats < need) continue;
    const slabs = buildFareSlabs(cab);
    const slab = cabSlabForTrip(slabs, trip);
    const fare = resolveCabTripFare(cab, slab, trip);
    const total = Number(fare?.total) || 0;
    if (total <= 0) continue;
    if (!best || total < best.total) {
      best = {
        total,
        vehicle: getCabVehicleName(cab),
        seats,
        distanceKm: Number(fare?.distanceKm) || Number(trip?.distanceKm) || 0
      };
    }
  }
  return best;
}

export async function quoteTourPickup({ fromPlace, toPlace, passengers, cabs }) {
  const route = await fetchTourDistance(fromPlace, toPlace);
  const trip = {
    tripType: "outstation",
    from: fromPlace.label,
    to: toPlace.label,
    roundTrip: true,
    packageId: "outstation_twoway",
    distanceKm: route.distanceKm
  };
  const fare = lowestTourFare(cabs, trip, passengers);
  if (!fare) {
    throw new Error("No cab has enough seats for this passenger count.");
  }
  return {
    city: tourCityLabel(fromPlace),
    from: fromPlace.label,
    distanceKm: route.distanceKm,
    durationMin: route.durationMin,
    fromLat: route.fromLat ?? fromPlace.lat,
    fromLng: route.fromLng ?? fromPlace.lng,
    toLat: route.toLat ?? toPlace.lat,
    toLng: route.toLng ?? toPlace.lng,
    ...fare
  };
}
