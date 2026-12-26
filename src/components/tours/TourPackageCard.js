import Link from "next/link";
import { MapPin } from "../icons/rscIcons";
import { formatInrCurrency } from "../../lib/formatInr";
import { approxFromLabel } from "../../lib/approxPrice";

export default function TourPackageCard({ tour }) {
  return (
    <Link
      href={tour.href}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_8px_24px_rgba(15,23,42,0.06)] transition-all duration-200 hover:-translate-y-[2px] hover:border-[var(--cabzii-brand)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--cabzii-brand)] focus-visible:ring-offset-2"
    >
      <div className="relative bg-[var(--cabzii-sky)] px-4 py-4">
        <span className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-xl bg-white text-[var(--cabzii-brand)] ring-1 ring-slate-200">
          <MapPin className="h-5 w-5" />
        </span>
        <p className="pr-14 text-xs font-semibold text-[var(--cabzii-brand)]">{tour.daysLabel} · Chennai round trip</p>
        <h3 className="mt-1 pr-14 text-base font-bold leading-snug text-[var(--cabzii-ink)]">
          Chennai to {tour.destination}
        </h3>
      </div>
      <div className="flex flex-1 flex-col px-4 py-4">
        <p className="text-sm text-slate-600">
          {tour.km} km one way. Hatchback cab and driver for this round trip.
        </p>
        <p className="mt-3 text-sm font-bold text-[var(--cabzii-ink)]">
          {approxFromLabel(`From ${formatInrCurrency(tour.fromFare)}`)}
        </p>
        <div className="mt-auto flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
          <span className="text-xs text-slate-500">Tolls and stay extra</span>
          <span className="inline-flex items-center rounded-[10px] bg-[var(--cabzii-cta)] px-2.5 py-1.5 text-[11px] font-bold text-[var(--cabzii-ink)]">
            View trip
          </span>
        </div>
      </div>
    </Link>
  );
}
