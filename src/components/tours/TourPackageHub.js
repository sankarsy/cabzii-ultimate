import Link from "next/link";
import TourPackageCard from "./TourPackageCard";
import { listTourPackages } from "../../lib/tourPackages";
import { APPROX_PRICE_DISCLAIMER } from "../../lib/approxPrice";

export default function TourPackageHub() {
  const tours = listTourPackages();

  return (
    <div className="bg-[#f4f6fa] pb-10">
      <div className="section-shell pt-6 sm:pt-8">
        <h1 className="text-2xl font-extrabold tracking-tight text-[var(--cabzii-ink)] sm:text-3xl">
          Cab tours from Chennai
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
          Book a Cabzii cab and driver for a round trip to a hill station, temple town or beach.
          Hotels, tickets and meals stay with you. The fare below is a hatchback starting figure.
        </p>
        <p className="mt-2 max-w-2xl text-xs leading-relaxed text-slate-500">{APPROX_PRICE_DISCLAIMER}</p>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-3 sm:pl-20 xl:pl-6">
          {tours.map((tour) => (
            <li key={tour.slug} className="min-w-0">
              <TourPackageCard tour={tour} />
            </li>
          ))}
        </ul>
        <p className="mt-6 text-sm text-slate-600">
          Need a one-way drop instead?{" "}
          <Link href="/cabs" className="font-semibold text-[var(--cabzii-brand)] hover:underline">
            Search outstation cabs
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
