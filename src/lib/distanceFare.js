import { num } from "./cabFare";
import { cabTypeBucket } from "./cabListing";
import { fareForCabCategory, shouldApplyCategoryRouteFare } from "./categoryRouteFare";

/** Use distance × per-km only for outstation. Local/hourly/airport stay on the selected package. */
export function shouldUseDistanceFare(trip) {
  const km = num(trip?.distanceKm);
  if (km <= 0) return false;
  return String(trip?.tripType || "").toLowerCase() === "outstation";
}

/** Per-km rate from admin Price per KM, then package slab, then catalog base. */
export function resolvePerKmRate(slab, catalogItem = {}) {
  const fromVehicle = num(catalogItem?.pricePerKm);
  if (fromVehicle > 0) return fromVehicle;

  const fromSlab = num(slab?.extraKm);
  if (fromSlab > 0) return fromSlab;

  const pkgKey = slab?.id === "outstation_twoway" ? "outstationRoundTrip" : "outstationOneWay";
  const pkgRate = num(catalogItem?.farePackages?.[pkgKey]?.extraKmRate);
  if (pkgRate > 0) return pkgRate;

  const fromPackages = Array.isArray(catalogItem?.packages)
    ? catalogItem.packages.map((p) => num(p?.extraKmRate)).find((n) => n > 0)
    : 0;
  if (fromPackages > 0) return fromPackages;

  const base = num(catalogItem?.price);
  if (base > 0 && base <= 30) return base;

  return Math.max(12, Math.floor(num(catalogItem?.price) / 100) || 14);
}

/**
 * Outstation quote: one-way km × ₹/km.
 * Round trip bills both ways at ₹1 less per km.
 */
export function outstationDistanceQuote({ distanceKm, perKmRate, roundTrip = false }) {
  const km = Math.max(1, Math.round(num(distanceKm)));
  const baseRate = Math.max(1, Math.round(num(perKmRate)));
  const rate = roundTrip ? Math.max(1, baseRate - 1) : baseRate;
  const billedKm = roundTrip ? km * 2 : km;
  const total = billedKm * rate;

  return {
    distanceKm: km,
    billedKm,
    perKmRate: rate,
    basePerKmRate: baseRate,
    distanceCharge: total,
    driverBatta: 0,
    listPrice: total,
    total,
    discountPct: 0,
    discountAmount: 0,
    fareNote: `${billedKm} km included. After that ₹${rate}/km`,
    usesDistance: true
  };
}

/**
 * @param {{ distanceKm: number, perKmRate: number, roundTrip?: boolean, driverBatta?: number, minFare?: number, discountPct?: number }} opts
 */
export function calculateDistanceFare({
  distanceKm,
  perKmRate,
  roundTrip = false,
  driverBatta = 0,
  minFare = 0
}) {
  const km = Math.max(1, Math.ceil(num(distanceKm)));
  const rate = Math.max(1, num(perKmRate));
  const multiplier = roundTrip ? 2 : 1;
  const distanceCharge = Math.round(km * rate * multiplier);
  const listPrice = Math.max(num(minFare), distanceCharge + num(driverBatta));

  return {
    distanceKm: km,
    perKmRate: rate,
    distanceCharge,
    driverBatta: num(driverBatta),
    listPrice,
    total: listPrice,
    discountPct: 0,
    discountAmount: 0,
    fareNote: `${km} km × ₹${rate}/km${roundTrip ? " (round trip)" : ""}${driverBatta > 0 ? ` + ₹${driverBatta} driver bata` : ""}`,
    usesDistance: true
  };
}

/** Copied template fares used on many vehicles — not real per-vehicle packages. */
const PLACEHOLDER_PACKAGE_PRICES = new Set([1279, 2399, 1599]);

function isGuessedLocalFare(cab, amount) {
  const price = num(cab?.price);
  if (price <= 30 || amount <= 0) return false;
  const guessed = Math.round(price * 0.4);
  return Math.abs(amount - guessed) <= 1 && amount % 50 !== 0;
}

function resolvePackageTotal(cab, slab, trip) {
  const listed = num(slab?.price) > 0 ? num(slab.price) : num(slab?.originalPrice) || num(slab?.list);
  const perKm = resolvePerKmRate(slab, cab);
  const hours =
    String(trip?.tripType || "").toLowerCase() === "hourly" ? num(trip?.packageHours, 8) : num(slab?.includedHours) || 4;
  const includedKm = num(slab?.includedKm) || hours * 10;
  const fromRates = perKm > 0 && includedKm > 0 ? Math.round(perKm * includedKm * 2) : 0;
  if (fromRates > 0 && (listed <= 30 || PLACEHOLDER_PACKAGE_PRICES.has(listed))) return fromRates;
  if (listed > 30 && !isGuessedLocalFare(cab, listed) && !PLACEHOLDER_PACKAGE_PRICES.has(listed)) return listed;
  if (fromRates > 0) return fromRates;
  const starting = num(cab?.startingPrice);
  if (starting > 30) return starting;
  const price = num(cab?.price);
  return price > 30 ? price : 0;
}

/** Cab fare for search results / booking — package or distance-based. */
export function resolveCabTripFare(cab, slab, trip) {
  if (shouldUseDistanceFare(trip)) {
    return outstationDistanceQuote({
      distanceKm: trip.distanceKm,
      perKmRate: resolvePerKmRate(slab, cab),
      roundTrip: Boolean(trip.roundTrip)
    });
  }

  const categoryPrice = shouldApplyCategoryRouteFare(trip) ? fareForCabCategory(cab, trip?.categoryFares) : 0;
  if (categoryPrice > 0) {
    const typeLabel = cabTypeBucket(cab);
    return {
      listPrice: categoryPrice,
      total: categoryPrice,
      discountPct: 0,
      discountAmount: 0,
      perKmRate: resolvePerKmRate(slab, cab),
      usesDistance: false,
      fareNote: `${typeLabel} fare for this route`
    };
  }

  const packageTotal = resolvePackageTotal(cab, slab, trip);

  if (!shouldUseDistanceFare(trip)) {
    return {
      listPrice: packageTotal,
      total: packageTotal,
      discountPct: 0,
      discountAmount: 0,
      perKmRate: resolvePerKmRate(slab, cab),
      usesDistance: false,
      fareNote: slab?.label ? `Package: ${slab.label}` : "Package fare"
    };
  }

  const perKm = resolvePerKmRate(slab, cab);
  const includedKm = num(slab?.includedKm);
  const billedKm = Boolean(trip.roundTrip) ? num(trip.distanceKm) * 2 : num(trip.distanceKm);
  const extraKmCharge = includedKm > 0 ? Math.max(0, billedKm - includedKm) * perKm : 0;
  const driverBatta = trip.tripType === "outstation" ? num(cab?.driverAllowance) : 0;

  if (includedKm > 0) {
    const listPrice = Math.round(packageTotal + extraKmCharge + driverBatta);
    return {
      listPrice,
      total: listPrice,
      discountPct: 0,
      discountAmount: 0,
      perKmRate: perKm,
      usesDistance: extraKmCharge > 0,
      distanceKm: Math.ceil(num(trip.distanceKm)),
      driverBatta,
      extraKmCharge,
      fareNote:
        extraKmCharge > 0
          ? `${slab?.label || "Package"} + extra km beyond ${includedKm} km at ₹${perKm}/km`
          : slab?.label
            ? `Package: ${slab.label}`
            : "Package fare"
    };
  }

  const minFare = packageTotal;
  return calculateDistanceFare({
    distanceKm: trip.distanceKm,
    perKmRate: perKm,
    roundTrip: Boolean(trip.roundTrip),
    driverBatta,
    minFare,
    discountPct: 0
  });
}

export function resolveDriverTripFare(driver, slab, trip) {
  const packageTotal =
    num(slab?.price) > 0 ? num(slab.price) : num(slab?.originalPrice) || num(slab?.list) || num(driver?.pricing?.day);

  if (!shouldUseDistanceFare(trip)) {
    return {
      listPrice: packageTotal,
      total: packageTotal,
      discountPct: 0,
      discountAmount: 0,
      perKmRate: resolvePerKmRate(slab, driver),
      usesDistance: false,
      fareNote: slab?.label ? `Package: ${slab.label}` : "Package fare"
    };
  }

  const perKm = resolvePerKmRate(slab, driver);
  return calculateDistanceFare({
    distanceKm: trip.distanceKm,
    perKmRate: perKm,
    roundTrip: Boolean(trip.roundTrip),
    minFare: packageTotal > 0 ? Math.min(packageTotal, perKm * Math.ceil(num(trip.distanceKm))) : 0,
    discountPct: 0
  });
}
