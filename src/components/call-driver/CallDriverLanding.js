"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import CallDriverServiceIcon from "./CallDriverMarks";
import TaxiContactCard from "../city-cabs/TaxiContactCard";
import CityCabFaqAccordion from "../city-cabs/CityCabFaqAccordion";
import { LinkChips } from "../city-cabs/CityLandingBlocks";
import RelatedSeoLinks from "../seo/RelatedSeoLinks";
import ApproxPriceNote from "../ui/ApproxPriceNote";
import { sanitizeRichHtml } from "../../lib/sanitizeHtml";
import { CALL_DRIVER_SERVICES, callDriverBookHref, callDriverFareLabel, mergeCallDriverServices } from "../../lib/callDriver";
import { DEFAULT_CALL_DRIVER_PAGE } from "../../lib/callDriverPage";
import {
  actingDriverLandingPath,
  airportTaxiPublicPath,
  callDriverCityPath,
  cityCabLandingPath,
  isLiveCallDriverCitySlug
} from "../../lib/cityCabPaths";
import { resolveScopedCity } from "../../lib/cityShowcase";
import { useSelectedCity } from "../../lib/useSelectedCity";

export default function CallDriverLanding({
  showSeoCopy = false,
  city = { slug: "chennai", name: "Chennai" },
  title,
  subtitle,
  intro = DEFAULT_CALL_DRIVER_PAGE.intro,
  sections = DEFAULT_CALL_DRIVER_PAGE.sections,
  faqs = []
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { city: selectedCity, locating } = useSelectedCity();
  const cityName = city?.name || "Chennai";
  const citySlug = city?.slug || "chennai";
  const heading = title || `Book a driver for your own car in ${cityName}`;
  const lede = subtitle || `A professional driver for the car you already have in ${cityName}.`;
  const [services, setServices] = useState(CALL_DRIVER_SERVICES);
  const [selectedId, setSelectedId] = useState("local");
  const [pageCopy, setPageCopy] = useState({ intro, sections });

  useEffect(() => {
    if (locating) return;
    if (pathname.startsWith("/call-driver/book")) return;
    const scoped = resolveScopedCity(selectedCity);
    const slug = isLiveCallDriverCitySlug(scoped.slug) ? scoped.slug : "chennai";
    const target = callDriverCityPath(slug);
    if (target !== pathname) router.replace(target);
  }, [locating, pathname, router, selectedCity]);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/call-driver", { cache: "no-store" })
      .then((r) => r.json())
      .then((json) => {
        if (cancelled || !json?.data) return;
        if (json.data.services) setServices(mergeCallDriverServices(json.data.services));
        if (json.data.page) {
          setPageCopy({
            intro: json.data.page.intro || intro,
            sections: Array.isArray(json.data.page.sections) && json.data.page.sections.length ? json.data.page.sections : sections
          });
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [intro, sections]);

  const selected = services.find((service) => service.id === selectedId) || services[0];

  return (
    <div className="bg-[#f4f6fa]">
      <div className="section-shell pt-6 pb-1 sm:pt-8 sm:pl-20 xl:pl-6">
        <h1 className="max-w-3xl text-2xl font-extrabold leading-tight tracking-tight text-[var(--cabzii-ink)] sm:text-[2rem]">
          {heading}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-[15px]">{lede}</p>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">{pageCopy.intro}</p>
      </div>

      <div className="section-shell grid gap-3 py-4 sm:gap-4 sm:py-5 sm:pl-20 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start lg:py-6 xl:pl-6">
        <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-3 shadow-[0_8px_24px_rgba(15,23,42,0.06)] sm:p-5">
          <h2 className="text-base font-bold text-slate-900">Choose a service</h2>
          <div className="mt-3 grid grid-cols-3 gap-2 rounded-2xl bg-[var(--cabzii-sky)] p-2 sm:grid-cols-6" role="tablist" aria-label="Call Driver service">
            {services.map((service) => {
              const active = service.id === selected?.id;
              return (
                <button
                  key={service.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedId(service.id)}
                  className={`flex min-h-[5.25rem] flex-col items-center justify-center gap-1.5 rounded-xl px-1 py-2 text-center text-[12px] font-bold leading-tight text-[var(--cabzii-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--cabzii-brand)] focus-visible:ring-offset-2 ${
                    active ? "bg-white shadow-[0_8px_18px_rgba(15,23,42,0.08)]" : "hover:bg-white/70"
                  }`}
                >
                  <span className="flex h-14 w-14 items-center justify-center">
                    <CallDriverServiceIcon id={service.id} className="h-14 w-14" />
                  </span>
                  {service.shortTitle || service.title}
                </button>
              );
            })}
          </div>

          {selected ? (
            <div className="mt-5 flex flex-col gap-4 border-t border-slate-200 pt-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-start gap-4">
                <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-[var(--cabzii-sky)]">
                  <CallDriverServiceIcon id={selected.id} className="h-16 w-16" />
                </span>
                <div className="min-w-0">
                  <p className="text-xl font-extrabold tracking-tight text-slate-900">{selected.title}</p>
                  <p className="mt-1 text-sm leading-relaxed text-slate-600">{selected.blurb}</p>
                  <p className="mt-2 text-base font-extrabold text-slate-900">{callDriverFareLabel(selected)}</p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    Driver for your own car in {cityName}. A driver is assigned after you confirm.
                  </p>
                </div>
              </div>
              <Link
                href={callDriverBookHref(selected.id, { pickup: cityName })}
                className="inline-flex min-h-12 shrink-0 items-center justify-center rounded-[10px] bg-[var(--cabzii-cta)] px-6 text-[15px] font-bold text-[var(--cabzii-ink)] hover:bg-[var(--cabzii-cta-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--cabzii-brand)] focus-visible:ring-offset-2 sm:min-w-[9.5rem]"
              >
                {selected.cta || "Book now"}
              </Link>
            </div>
          ) : null}
          <ApproxPriceNote />
        </div>

        <TaxiContactCard cityName={cityName} />
      </div>

      <section className="section-shell py-8 sm:py-10 sm:pl-20 xl:pl-6">
        <h2 className="text-lg font-bold text-slate-900 sm:text-xl">Why book a Call Driver in {cityName}</h2>
        <ul className="mt-5 grid gap-x-10 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
          {[
            ["Your own car", "A professional driver for the car you already have. This is not a Cabzii taxi."],
            ["Fare before you confirm", "The estimate is shown first. Monthly and corporate work is quoted from your schedule."],
            ["Confirm, then assign", "A driver is assigned after you confirm. You do not pick a named driver."],
            ["Local, outstation, airport", `City hours, a highway day, or airport pickup and drop in ${cityName}, in your vehicle.`],
            ["Cabzii assigns the driver", "Drivers are managed by Cabzii. Named driver records stay off the public site."],
            ["Book on this page", "Choose a service and confirm. Call or WhatsApp if you need help. No separate app."]
          ].map(([title, body]) => (
            <li key={title}>
              <p className="text-sm font-bold text-slate-900">{title}</p>
              <p className="mt-1 max-w-prose text-sm leading-relaxed text-slate-600">{body}</p>
            </li>
          ))}
        </ul>
      </section>

      {showSeoCopy ? (
        <div className="section-shell space-y-8 py-8 text-sm leading-relaxed text-slate-700 sm:py-10 sm:pl-20 xl:pl-6">
          {(pageCopy.sections || []).map((section) =>
            section.heading || section.body ? (
              <section key={section.heading} className="max-w-3xl">
                {section.heading ? <h2 className="text-lg font-bold text-slate-900">{section.heading}</h2> : null}
                {section.body ? (
                  <div
                    className="mt-2 [&_a]:font-semibold [&_a]:text-[var(--cabzii-brand)] [&_a]:underline-offset-2 hover:[&_a]:underline [&_ol]:mt-2 [&_ol]:list-decimal [&_ol]:space-y-1.5 [&_ol]:pl-5 [&_p]:mt-2"
                    dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(section.body) }}
                  />
                ) : null}
              </section>
            ) : null
          )}
        </div>
      ) : null}

      {faqs.length ? (
        <section className="section-shell py-8 sm:py-10 sm:pl-20 xl:pl-6">
          <h2 className="text-lg font-bold text-slate-900 sm:text-xl">Frequently asked questions</h2>
          <p className="mt-1 text-sm text-slate-600">Call Driver and acting driver in {cityName}.</p>
          <div className="mt-4">
            <CityCabFaqAccordion faqs={faqs} />
          </div>
        </section>
      ) : null}

      <div className="section-shell pb-10 sm:pl-20 xl:pl-6">
        <LinkChips
          items={[
            { href: cityCabLandingPath(citySlug), label: `Cab booking in ${cityName}` },
            { href: airportTaxiPublicPath(citySlug), label: "Airport taxi" },
            { href: actingDriverLandingPath(citySlug), label: "Acting driver" },
            { href: "/tariff", label: "Published tariff" }
          ]}
        />
        <div className="mt-8">
          <RelatedSeoLinks page="drivers" />
        </div>
      </div>
    </div>
  );
}
