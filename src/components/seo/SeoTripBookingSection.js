"use client";

import Link from "next/link";
import MmtCabResults from "../mmt/MmtCabResults";
import MmtDriverResultCard from "../mmt/MmtDriverResultCard";
import MmtCabSearchWidget from "../mmt/MmtCabSearchWidget";
import MmtDriverSearchWidget from "../mmt/MmtDriverSearchWidget";

/**
 * Booking block for service pages. Uses the same search card as the homepage.
 */
export default function SeoTripBookingSection({
  title,
  pickup,
  cabSearchHref,
  driverSearchHref,
  cabs = [],
  drivers = [],
  trip = null,
  showCabWidget = true,
  showDriverWidget = false,
  showDriverCta = false,
  widgetDefaultCity = "",
  widgetInitialTrip = null,
  /** Lock search widget to one trip type on SEO pages (e.g. ["outstation"]). */
  allowedTripTypes = null
}) {
  const showDrivers = showDriverCta || showDriverWidget;
  const catalogMode = !trip?.to;
  const lockedTypes =
    Array.isArray(allowedTripTypes) && allowedTripTypes.length
      ? allowedTripTypes
      : trip?.tripType
        ? [trip.tripType]
        : null;

  return (
    <section className="cabzii-seo-search mt-5 space-y-4" aria-label={title || "Book online"}>
      {showCabWidget ? (
        <div className="emt-hero-search-slot">
          <MmtCabSearchWidget
            defaultCity={widgetDefaultCity || pickup}
            initialTrip={widgetInitialTrip || trip}
            allowedTripTypes={lockedTypes}
            emtLayout
            heroMode
          />
        </div>
      ) : null}

      {showDriverWidget ? (
        <MmtDriverSearchWidget defaultCity={widgetDefaultCity || pickup} initialTrip={widgetInitialTrip || trip} compact />
      ) : null}

      {cabs?.length ? (
        <div>
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <h3 className="text-xs font-bold text-slate-900 sm:text-sm">Available cabs</h3>
            {cabSearchHref ? (
              <Link href={cabSearchHref} className="text-[11px] font-semibold text-[var(--cabzii-brand)] hover:underline">
                View all →
              </Link>
            ) : null}
          </div>
          <MmtCabResults
            cabs={cabs}
            trip={trip}
            embedded
            catalogMode={catalogMode}
            listLayout={catalogMode ? "row" : "fasttrack"}
            displayCity={pickup}
          />
        </div>
      ) : null}

      {showDrivers && drivers?.length ? (
        <div>
          <div className="mb-2 flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-slate-900">Available drivers</h3>
            {driverSearchHref ? (
              <Link href={driverSearchHref} className="text-[11px] font-semibold text-[var(--cabzii-brand)] hover:underline">
                View all →
              </Link>
            ) : null}
          </div>
          <div className="flex flex-col gap-3">
            {drivers.slice(0, 6).map((driver) => (
              <MmtDriverResultCard
                key={String(driver._id || driver.id)}
                driver={driver}
                trip={trip}
                catalogMode={!trip?.to}
                displayCity={pickup}
              />
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
}
