"use client";

import Link from "next/link";

const HIT_ART = {
  cab: { src: "/images/services/cab.png?v=4", tag: "Cab" },
  outstation: { src: "/images/services/outstation.png?v=4", tag: "Outstation" },
  oneway: { src: "/images/services/outstation.png?v=4", tag: "One-way" },
  tempo: { src: "/images/fleet/van.png?v=2", tag: "Tempo" },
  airport: { src: "/images/services/airport.png?v=4", tag: "Airport" },
  driver: { src: "/images/services/driver.png?v=4", tag: "Driver" }
};

export default function SearchHitList({ hits = [] }) {
  if (!hits.length) return null;
  return (
    <section>
      <h2 className="text-lg font-bold text-[var(--cabzii-ink)]">Packages to book</h2>
      <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {hits.map((hit) => {
          const art = HIT_ART[hit.kind] || HIT_ART.cab;
          return (
            <Link
              key={hit.href}
              href={hit.href}
              className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--cabzii-border)] bg-white shadow-[0_8px_24px_rgba(15,23,42,0.06)] transition-all duration-200 sm:hover:-translate-y-[3px] sm:hover:border-[var(--cabzii-brand)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--cabzii-brand)] focus-visible:ring-offset-2"
            >
              <div className="relative flex min-h-[6.75rem] flex-col bg-[var(--cabzii-sky)] p-3.5 sm:p-4">
                <span className="absolute right-3 top-3 flex h-14 w-14 items-center justify-center rounded-xl bg-white p-1 ring-1 ring-[var(--cabzii-border)]">
                  <img src={art.src} alt="" className="h-full w-full object-contain" />
                </span>
                <div className="relative pr-16">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--cabzii-brand)]">{art.tag}</span>
                  <h3 className="mt-1 text-base font-bold leading-snug text-[var(--cabzii-ink)]">{hit.title}</h3>
                </div>
              </div>
              <div className="flex min-h-[6.5rem] flex-1 flex-col p-3.5 sm:p-4">
                {hit.hint ? <p className="line-clamp-2 text-[13px] leading-relaxed text-slate-600">{hit.hint}</p> : null}
                <div className="mt-auto flex items-center justify-end border-t border-slate-100 pt-3">
                  <span className="inline-flex shrink-0 items-center gap-0.5 whitespace-nowrap rounded-[10px] bg-[var(--cabzii-cta)] px-2.5 py-1.5 text-[11px] font-bold tracking-wide text-[var(--cabzii-ink)]">
                    BOOK NOW
                    <span aria-hidden className="transition-transform group-hover:translate-x-0.5">
                      →
                    </span>
                  </span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
