"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import PlaceAutocomplete from "../PlaceAutocomplete";
import { formatInrCurrency } from "../../lib/formatInr";
import { addIstDays, todayStr } from "../../lib/istDate";
import { tourBookHref } from "../../lib/tourPackages";
import {
  TOUR_COMPARE_CITIES,
  fetchTourCabs,
  quoteTourPickup,
  resolveTourPlace,
  tourCityLabel
} from "../../lib/tourQuote";

function fieldClass() {
  return "mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-base text-slate-800 outline-none focus:border-[var(--cabzii-brand)] sm:text-sm";
}

export default function TourBookPanel({ tour, pickupLabel, onPickupLabel }) {
  const router = useRouter();
  const today = todayStr();
  const [step, setStep] = useState("start");
  const [pickup, setPickup] = useState(pickupLabel || "Chennai");
  const [pickupPlace, setPickupPlace] = useState(() => resolveTourPlace(pickupLabel || "Chennai"));
  const [adults, setAdults] = useState(2);
  const [kids, setKids] = useState(0);
  const [fromDate, setFromDate] = useState(today);
  const [returnDate, setReturnDate] = useState(() => addIstDays(today, Math.max(0, Number(tour.days) - 1)));
  const [quote, setQuote] = useState(null);
  const [cheapest, setCheapest] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const passengers = Math.max(1, Number(adults) || 0) + Math.max(0, Number(kids) || 0);
  const destinationPlace = useMemo(() => resolveTourPlace(tour.destination), [tour.destination]);
  const pickupCity = tourCityLabel(pickupPlace, pickup);

  useEffect(() => {
    onPickupLabel?.(pickupCity || pickup);
  }, [pickupCity, pickup, onPickupLabel]);

  useEffect(() => {
    if (step !== "details") return undefined;
    if (!pickup.trim()) return undefined;
    let cancelled = false;
    setLoading(true);
    setError("");
    (async () => {
      try {
        const fromPlace = resolveTourPlace(pickup, pickupPlace);
        const cabs = await fetchTourCabs(tourCityLabel(fromPlace, pickup));
        const current = await quoteTourPickup({
          fromPlace,
          toPlace: destinationPlace,
          passengers,
          cabs
        });
        const compare = [];
        for (const city of TOUR_COMPARE_CITIES) {
          if (city.toLowerCase() === String(tour.destination).toLowerCase()) continue;
          const place = resolveTourPlace(city);
          if (!place?.lat) continue;
          try {
            compare.push(
              await quoteTourPickup({
                fromPlace: place,
                toPlace: destinationPlace,
                passengers,
                cabs
              })
            );
          } catch {
            /* skip a city that cannot be routed */
          }
        }
        if (cancelled) return;
        setQuote(current);
        const ranked = [current, ...compare].filter((row) => row?.total > 0);
        ranked.sort((a, b) => a.total - b.total);
        setCheapest(ranked[0] || current);
      } catch (err) {
        if (!cancelled) {
          setQuote(null);
          setCheapest(null);
          setError(err.message || "Could not get the live fare for this pickup.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [step, pickup, pickupPlace, passengers, destinationPlace, tour.destination]);

  function startBooking() {
    setStep("details");
    setError("");
  }

  function continueToCabs(event) {
    event.preventDefault();
    if (!pickup.trim()) {
      setError("Enter a pickup city or Google address.");
      return;
    }
    if (!(Number(adults) >= 1)) {
      setError("Enter at least 1 adult.");
      return;
    }
    if (!fromDate) {
      setError("Select the from date.");
      return;
    }
    if (!returnDate) {
      setError("Select the return date.");
      return;
    }
    if (returnDate < fromDate) {
      setError("Return date cannot be before the from date.");
      return;
    }
    const href = tourBookHref({
      destination: tour.destination,
      from: pickup.trim(),
      date: fromDate,
      returnDate,
      adults: Number(adults),
      kids: Number(kids) || 0,
      passengers,
      fromLat: quote?.fromLat ?? pickupPlace?.lat,
      fromLng: quote?.fromLng ?? pickupPlace?.lng,
      toLat: quote?.toLat ?? destinationPlace?.lat,
      toLng: quote?.toLng ?? destinationPlace?.lng,
      distanceKm: quote?.distanceKm
    });
    router.push(href);
  }

  if (step === "start") {
    return (
      <aside className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_8px_24px_rgba(15,23,42,0.06)]">
        <h2 className="text-lg font-bold text-[var(--cabzii-ink)]">Book this cab</h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          Round trip to {tour.destination}. Next you add pickup, adults, kids, and travel dates.
          Pay the full fare in cash to the driver.
        </p>
        <button
          type="button"
          onClick={startBooking}
          className="mt-4 inline-flex w-full items-center justify-center rounded-xl bg-[var(--cabzii-cta)] px-4 py-3 text-sm font-bold text-[var(--cabzii-ink)] hover:bg-[var(--cabzii-cta-hover)]"
        >
          Book now
        </button>
      </aside>
    );
  }

  return (
    <aside className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_8px_24px_rgba(15,23,42,0.06)]">
      <h2 className="text-lg font-bold text-[var(--cabzii-ink)]">Trip details</h2>
      <form className="mt-4 space-y-3" onSubmit={continueToCabs}>
        <div>
          <label className="text-xs font-semibold text-slate-600" htmlFor="tour-pickup">
            Pickup city or address
          </label>
          <div className="mt-1.5">
            <PlaceAutocomplete
              placeholder="Any city or Google address"
              value={pickup}
              onChange={(value) => {
                setPickup(value);
                setPickupPlace(resolveTourPlace(value));
              }}
              onResolved={(area) => {
                if (!area?.label) return;
                setPickup(area.label);
                setPickupPlace(resolveTourPlace(area.label, area));
              }}
              types="address"
              inputClassName={fieldClass()}
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-semibold text-slate-600" htmlFor="tour-adults">
              Adults
            </label>
            <input
              id="tour-adults"
              type="number"
              min={1}
              max={20}
              value={adults}
              onChange={(e) => setAdults(e.target.value)}
              className={fieldClass()}
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600" htmlFor="tour-kids">
              Kids
            </label>
            <input
              id="tour-kids"
              type="number"
              min={0}
              max={20}
              value={kids}
              onChange={(e) => setKids(e.target.value)}
              className={fieldClass()}
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-semibold text-slate-600" htmlFor="tour-from-date">
              From date
            </label>
            <input
              id="tour-from-date"
              type="date"
              min={today}
              value={fromDate}
              onChange={(e) => {
                const next = e.target.value;
                setFromDate(next);
                if (returnDate && next && returnDate < next) setReturnDate(next);
              }}
              className={fieldClass()}
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600" htmlFor="tour-return-date">
              Return date
            </label>
            <input
              id="tour-return-date"
              type="date"
              min={fromDate || today}
              value={returnDate}
              onChange={(e) => setReturnDate(e.target.value)}
              className={fieldClass()}
            />
          </div>
        </div>

        <div className="rounded-xl bg-[var(--cabzii-sky)] px-3.5 py-3">
          {loading ? (
            <p className="text-sm text-slate-600">Checking the lowest live fare…</p>
          ) : quote ? (
            <>
              <p className="text-sm font-bold text-[var(--cabzii-ink)]">
                Lowest fare from {quote.city}: {formatInrCurrency(quote.total)}
              </p>
              <p className="mt-1 text-xs text-slate-600">
                {quote.vehicle} · {quote.seats} seats · {Math.round(quote.distanceKm)} km one way
              </p>
              {cheapest && cheapest.city && cheapest.city !== quote.city ? (
                <p className="mt-2 text-xs font-semibold text-[var(--cabzii-ink)]">
                  Lowest pickup city: {cheapest.city} at {formatInrCurrency(cheapest.total)}
                </p>
              ) : (
                <p className="mt-2 text-xs font-semibold text-[var(--cabzii-ink)]">
                  {quote.city} is the lowest pickup city for this tour.
                </p>
              )}
            </>
          ) : (
            <p className="text-sm text-slate-600">Enter a pickup to see the lowest live fare.</p>
          )}
        </div>

        {error ? <p className="text-sm font-semibold text-rose-700">{error}</p> : null}

        <button
          type="submit"
          className="inline-flex w-full items-center justify-center rounded-xl bg-[var(--cabzii-cta)] px-4 py-3 text-sm font-bold text-[var(--cabzii-ink)] hover:bg-[var(--cabzii-cta-hover)]"
        >
          Continue to cabs
        </button>
      </form>
    </aside>
  );
}
