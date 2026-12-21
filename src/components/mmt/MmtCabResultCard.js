"use client";

import Link from "next/link";
import { buildFareSlabs, formatRating } from "../../lib/cabFare";
import { resolveCabTripFare } from "../../lib/distanceFare";
import {
  getCabCatalogSubtitle,
  getCabDisplaySubtitle,
  getCabDisplayTitle,
  getCabVehicleName,
  getCatalogPerKmFare,
  vehiclePhotoAlt
} from "../../lib/catalogDisplay";
import { formatCabSeatLabel, inferPassengerSeats } from "../../lib/cabSeats";
import { cabFuelBadgeClass, cabFuelLabel, cabTypeBucket } from "../../lib/cabListing";
import { resolveCabImage } from "../../lib/vehicleImages";
import { cabSlabForTrip, tripFareHint, tripFareReady } from "../../lib/mmtTrip";
import { cabBookingPath, cabCatalogPath } from "../../lib/catalogProduct";
import { FuelIcon, LuggageIcon, PersonIcon, SnowflakeIcon } from "../icons/rscIcons";
import CatalogCardImage from "./CatalogCardImage";
import CatalogVehicleCard, { FeatureChip } from "../ui/CatalogVehicleCard";
import MmtCardPriceBlock from "./MmtCardPriceBlock";
import { trackEvent } from "../../lib/analytics";
import { formatInrCurrency } from "../../lib/formatInr";
import { couponsForTrip } from "../../lib/paymentMethods";

function formatINR(n) {
  return formatInrCurrency(n);
}

export default function MmtCabResultCard({ cab, trip, layout = "row", catalogMode = false, displayCity = "", compact = false }) {
  const id = String(cab._id ?? cab.id ?? "");
  const slabs = buildFareSlabs(cab);
  const catalogPerKm = catalogMode ? getCatalogPerKmFare(cab, slabs) : null;
  const slab = catalogMode ? null : cabSlabForTrip(slabs, trip);
  const fare = catalogMode ? null : resolveCabTripFare(cab, slab, trip);
  const total = catalogMode
    ? catalogPerKm?.perKmRate || Number(cab.price) || 0
    : Number(fare?.total) > 0
      ? Number(fare.total)
      : 0;
  const usesDistance = !catalogMode && fare?.usesDistance;
  const passengerSeats = inferPassengerSeats(cab);
  const seatLabel = formatCabSeatLabel(cab);
  const bags = cab.bags ?? (passengerSeats >= 6 ? 3 : 2);
  const imageSrc = resolveCabImage(cab);
  const vehicleName = getCabVehicleName(cab);
  const imageAlt = /gallery photo|all india/i.test(String(cab.imageAlt || ""))
    ? vehiclePhotoAlt(cab)
    : cab.imageAlt || vehiclePhotoAlt(cab);
  const typeLabel = cabTypeBucket(cab);
  const ratingText = formatRating(cab);
  const fuelLabel = cabFuelLabel(cab);

  const fareReady = catalogMode || tripFareReady(trip);
  const href = catalogMode ? cabCatalogPath(cab) : fareReady ? cabBookingPath(cab, trip, displayCity) : "";
  const fareHint = tripFareHint(trip);
  const bookLabel = fareReady ? "Book a ride" : trip?.tripType === "hourly" ? "Select package" : "Add drop";

  const trackSelect = () => {
    trackEvent("vehicle_selected", {
      service_type: "cab",
      vehicle_id: id,
      vehicle_name: vehicleName,
      city: displayCity || cab.city || trip?.from || "",
      route: [trip?.from, trip?.to].filter(Boolean).join(" → ")
    });
  };

  const title = catalogMode ? vehicleName : getCabDisplayTitle(cab, trip);
  const subtitle = catalogMode ? getCabCatalogSubtitle(cab, displayCity) : getCabDisplaySubtitle(cab, trip);
  const models = String(cab.examples || "").trim();

  const priceBlockProps = {
    originalPrice: total,
    finalPrice: total,
    discountPct: 0,
    compact: true,
    perKmRate: catalogMode ? catalogPerKm?.perKmRate : usesDistance ? fare?.perKmRate : undefined,
    distanceKm: usesDistance ? fare.distanceKm : undefined,
    roundTrip: Boolean(trip?.roundTrip),
    fareNote: catalogMode ? catalogPerKm?.fareNote : usesDistance ? fare?.fareNote : "package fare"
  };

  if (layout === "fasttrack") {
    const rate = Number(fare?.perKmRate) || Number(slab?.extraKm) || 0;
    const billedKm = fare?.usesDistance
      ? Number(fare?.billedKm) > 0
        ? Number(fare.billedKm)
        : Number(fare?.distanceKm) > 0
          ? Math.round(Number(fare.distanceKm))
          : 0
      : Number(slab?.includedKm) > 0
        ? Number(slab.includedKm)
        : 0;
    const kmLine = !fareReady
      ? fareHint
      : billedKm > 0 && rate > 0
        ? `${billedKm} km included. After that ₹${Math.round(rate)}/km`
        : "Quoted fare for this trip";
    const hasPromo = fareReady && couponsForTrip(trip).length > 0;
    const cardClass =
      "flex items-start gap-2.5 rounded-xl border border-slate-200 bg-white p-2.5 shadow-[0_1px_4px_rgba(15,23,42,0.05)] sm:items-center sm:gap-4 sm:p-4";
    const cardBody = (
      <>
        <div className="relative flex h-14 w-[4.5rem] shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[var(--cabzii-sky)] sm:h-[88px] sm:w-[128px]">
          <CatalogCardImage
            src={imageSrc}
            alt={imageAlt}
            product={cab}
            illustration
            sizes="128px"
            className="object-contain p-1"
          />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-[13px] font-extrabold leading-snug text-slate-900 sm:text-[16px]">
              {vehicleName} · {passengerSeats} seats
            </h3>
            {hasPromo ? (
              <span className="rounded bg-emerald-500 px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wide text-white">
                Save with promo
              </span>
            ) : null}
          </div>
          <p className="mt-0.5 hidden text-[11px] text-slate-500 sm:block sm:text-[12px]">{typeLabel}</p>
          {models ? <p className="mt-0.5 text-[11px] font-semibold text-slate-700 sm:text-[12px]">{models}</p> : null}
          <p className="mt-1 text-[11px] leading-snug text-slate-600 sm:text-[12px]">{kmLine}</p>
          <p className="mt-0.5 hidden text-[11px] leading-snug text-slate-500 sm:block sm:text-[12px]">
            Time-based cancellation. Driver assigned after you confirm.
          </p>
          <div className="mt-2 flex items-center justify-between gap-2 sm:hidden">
            {fareReady ? (
              <p className="text-[15px] font-extrabold leading-none text-slate-900">{formatINR(total)}</p>
            ) : (
              <span className="sr-only">{fareHint}</span>
            )}
            <span
              className={`inline-flex min-h-10 items-center justify-center rounded-[10px] px-3.5 py-2 text-[12px] font-bold ${
                fareReady
                  ? "bg-[var(--cabzii-cta)] text-[var(--cabzii-ink)]"
                  : "border border-slate-200 bg-slate-50 text-slate-500"
              }`}
            >
              {fareReady ? "Book" : bookLabel}
            </span>
          </div>
        </div>
        <div className="hidden shrink-0 flex-col items-end justify-center gap-1.5 pl-1 sm:flex">
          {fareReady ? (
            <>
              <p className="text-[18px] font-extrabold leading-none text-slate-900 sm:text-[20px]">{formatINR(total)}</p>
              <p className="text-[10px] text-slate-400">Incl. tax where listed</p>
            </>
          ) : (
            <p className="max-w-[9.5rem] text-right text-[12px] font-semibold leading-snug text-slate-500">{fareHint}</p>
          )}
          <span
            className={`inline-flex min-h-9 min-w-[7.25rem] items-center justify-center rounded-[10px] px-3 py-2 text-[12px] font-bold sm:min-w-[8.25rem] ${
              fareReady
                ? "bg-[var(--cabzii-cta)] text-[var(--cabzii-ink)] hover:brightness-105"
                : "border border-slate-200 bg-slate-50 text-slate-500"
            }`}
          >
            {bookLabel}
          </span>
        </div>
      </>
    );
    if (!fareReady) {
      return <div className={cardClass}>{cardBody}</div>;
    }
    return (
      <Link href={href} onClick={trackSelect} className={cardClass}>
        {cardBody}
      </Link>
    );
  }

  if (layout === "card") {
    return (
      <CatalogVehicleCard
        href={href}
        imageSrc={imageSrc}
        imageAlt={imageAlt}
        imageProduct={cab}
        title={title}
        subtitle={subtitle}
        meta={models ? <p className="line-clamp-2 text-[13px] font-semibold leading-snug text-slate-700">{models}</p> : null}
        onNavigate={trackSelect}
        compact={compact}
        ctaLabel="Book now"
        features={
          compact ? (
            <>
              <FeatureChip icon={PersonIcon}>{seatLabel} seats</FeatureChip>
              <FeatureChip icon={SnowflakeIcon}>AC</FeatureChip>
            </>
          ) : (
            <>
              <FeatureChip icon={PersonIcon}>{seatLabel} seats</FeatureChip>
              <FeatureChip icon={LuggageIcon}>{bags} bags</FeatureChip>
              <FeatureChip icon={SnowflakeIcon}>AC</FeatureChip>
              <FeatureChip icon={FuelIcon}>Fuel incl.</FeatureChip>
            </>
          )
        }
        priceBlockProps={priceBlockProps}
      />
    );
  }

  const rowClass = "block overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_1px_4px_rgba(15,23,42,0.06)]";
  const rowBody = (
    <>
      <div className="flex items-center gap-3 p-3 sm:gap-5 sm:p-4">
        <div className="relative flex h-[72px] w-[96px] shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[var(--cabzii-sky)] sm:h-[88px] sm:w-[148px]">
          <CatalogCardImage
            src={imageSrc}
            alt={imageAlt}
            product={cab}
            illustration
            sizes="148px"
            className="object-contain p-1"
          />
          {fuelLabel ? (
            <span
              className={`absolute bottom-1 left-1 rounded px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-white ${cabFuelBadgeClass(fuelLabel)}`}
            >
              {fuelLabel}
            </span>
          ) : null}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <h3 className="text-[15px] font-extrabold leading-tight text-slate-900 sm:text-[17px]">{vehicleName}</h3>
            {ratingText ? (
              <span className="text-[13px] font-bold text-[var(--cabzii-brand)]">{ratingText}/5</span>
            ) : null}
          </div>
          <p className="mt-0.5 text-[12px] text-slate-500 sm:text-[13px]">{models || "or similar"}</p>
          <p className="mt-1 text-[12px] font-medium text-slate-600 sm:text-[13px]">AC · {passengerSeats} Seats</p>
        </div>

        <div className="flex shrink-0 flex-col items-end gap-2 pl-1">
          {catalogMode ? (
            <MmtCardPriceBlock {...priceBlockProps} compact />
          ) : fareReady ? (
            <>
              <p className="text-[18px] font-extrabold leading-none text-slate-900 sm:text-[22px]">{formatINR(total)}</p>
              <p className="hidden max-w-[9rem] text-right text-[11px] text-slate-500 sm:block">
                Tolls, parking &amp; GST extra if applicable
              </p>
            </>
          ) : (
            <p className="max-w-[9rem] text-right text-[12px] font-semibold leading-snug text-slate-500">{fareHint}</p>
          )}
          <span
            className={`inline-flex min-h-11 min-w-[7.5rem] items-center justify-center rounded-[10px] px-4 py-2 text-[12px] font-bold tracking-wide sm:min-w-[9.5rem] sm:px-5 sm:py-2.5 sm:text-[13px] ${
              fareReady
                ? "bg-[var(--cabzii-cta)] text-[var(--cabzii-ink)]"
                : "border border-slate-200 bg-slate-50 text-slate-500"
            }`}
          >
            {fareReady ? "Select Cab" : bookLabel}
          </span>
        </div>
      </div>
    </>
  );
  if (!fareReady) {
    return <div className={rowClass}>{rowBody}</div>;
  }
  return (
    <Link href={href} onClick={trackSelect} className={rowClass}>
      {rowBody}
    </Link>
  );
}
