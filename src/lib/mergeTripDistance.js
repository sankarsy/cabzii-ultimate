/** Merge live driving distance into the trip. A fetched route replaces a catalog estimate. */
export function mergeTripDistance(trip, route) {
  if (!trip) return trip;
  const liveKm = Number(route?.distanceKm) > 0 && route.cached !== true;
  if (!liveKm && Number(trip.distanceKm) > 0) return trip;
  if (!route?.distanceKm) return trip;

  return {
    ...trip,
    distanceKm: route.distanceKm,
    durationMin: route.durationMin ?? trip.durationMin,
    fromLat: route.fromLat ?? trip.fromLat,
    fromLng: route.fromLng ?? trip.fromLng,
    toLat: route.toLat ?? trip.toLat,
    toLng: route.toLng ?? trip.toLng
  };
}
