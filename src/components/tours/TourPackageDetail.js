"use client";

import { useState } from "react";
import Link from "next/link";
import TourBookPanel from "./TourBookPanel";

export default function TourPackageDetail({ tour }) {
  const [pickupCity, setPickupCity] = useState("Chennai");

  return (
    <div className="bg-[#f4f6fa] pb-28">
      <div className="section-shell pt-6 sm:pl-20 sm:pt-8 xl:pl-6">
        <p className="text-sm">
          <Link href="/tour-packages" className="font-semibold text-[var(--cabzii-brand)] hover:underline">
            All cab tours
          </Link>
        </p>
        <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-[var(--cabzii-ink)] sm:text-3xl">
          {pickupCity} to {tour.destination} cab
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
          {tour.daysLabel} round trip by cab. Cabzii supplies the vehicle and driver.
          You plan the stops. Pickup can be any city or Google address.
        </p>

        <div className="mt-6 grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(16rem,0.8fr)]">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_8px_24px_rgba(15,23,42,0.06)]">
            <h2 className="text-lg font-bold text-[var(--cabzii-ink)]">Trip details</h2>
            <dl className="mt-4 grid gap-3 sm:grid-cols-2">
              <div>
                <dt className="text-xs text-slate-500">Suggested length</dt>
                <dd className="mt-1 text-sm font-bold text-slate-900">{tour.daysLabel}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Drop</dt>
                <dd className="mt-1 text-sm font-bold text-slate-900">{tour.destination}</dd>
              </div>
            </dl>
            <p className="mt-4 text-sm leading-relaxed text-slate-600">
              After Book now, the fare shown is the lowest live cab price from your pickup city.
              Tolls and parking stay extra.
            </p>
            <h2 className="mt-6 text-lg font-bold text-[var(--cabzii-ink)]">Places people usually stop</h2>
            <ul className="mt-3 grid gap-2 sm:grid-cols-3">
              {tour.sights.map((sight) => (
                <li
                  key={sight}
                  className="rounded-xl border border-slate-200 bg-[#f8fafc] px-3 py-2 text-sm font-medium text-slate-800"
                >
                  {sight}
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs leading-relaxed text-slate-500">
              Entry tickets, darshan and local sightseeing charges are extra. Cabzii does not sell a hotel package.
            </p>
          </section>

          <div>
            <TourBookPanel tour={tour} pickupLabel="Chennai" onPickupLabel={setPickupCity} />
            {tour.routeHref ? (
              <Link
                href={tour.routeHref}
                className="mt-3 inline-flex w-full items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-[var(--cabzii-brand)] hover:border-[var(--cabzii-brand)]"
              >
                See one-way route fare
              </Link>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
