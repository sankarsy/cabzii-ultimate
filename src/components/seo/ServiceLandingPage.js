import Link from "next/link";
import Breadcrumbs from "./Breadcrumbs";
import BookingCtaBar from "./BookingCtaBar";
import FaqSection from "./FaqSection";
import SerpRichBar from "./SerpRichBar";
import SeoTripBookingSection from "./SeoTripBookingSection";
import { cityAreas } from "../../lib/seo/content";
import { airportDropHint } from "../../lib/seo/airports";
import { serviceSearchHref, tunedServiceDescription, tunedServiceH1 } from "../../lib/seo/metadataTuning";
import { formatSerpPrice, serviceFleetFor } from "../../lib/seo/serpRichData";
import { formatInr } from "../../lib/formatInr";
import { servicePath } from "../../lib/seo/services";
import { pickOutstationRoutes } from "../../lib/cityOutstationRoutes";
import { todayStr } from "../../lib/mmtTrip";
import RelatedSeoLinks from "./RelatedSeoLinks";
import { sanitizeRichHtml } from "../../lib/sanitizeHtml";
import ChennaiClusterLinks from "./ChennaiClusterLinks";
import SeoPageView from "./SeoPageView";
import { cityCabLandingPath } from "../../lib/cityCabPaths";

/** Map SEO service slug → search widget trip type so the right tab is pre-selected */
const SERVICE_TRIP_TYPES = {
  "airport-taxi": "airport",
  "hourly-rental": "hourly",
  "car-rental": "hourly",
  "cab-rental": "hourly",
  "local-taxi": "hourly",
  "chauffeur-service": "hourly"
};

const DRIVER_FOCUS_SLUGS = new Set(["chauffeur-service", "acting-driver", "driver-on-hire"]);

const SERVICE_ART = {
  "tempo-traveller": "/images/fleet/van.png?v=2",
  "airport-taxi": "/images/services/airport.png?v=4",
  "one-way-cab": "/images/services/outstation.png?v=4",
  "outstation-cab": "/images/services/outstation.png?v=4"
};

export default function ServiceLandingPage({
  city,
  service,
  faqs,
  extraBody = "",
  reviewStats,
  cabs = [],
  drivers = []
}) {
  const path = servicePath(service, city);
  const areas = cityAreas(city.slug);
  const cityRoutes = pickOutstationRoutes(city.slug, { direction: "from", limit: 8 });
  const searchHref = serviceSearchHref(service, city);
  const h1 = tunedServiceH1(service, city);
  const lead = tunedServiceDescription(service, city);
  const tripType = SERVICE_TRIP_TYPES[service.slug] || "outstation";
  const widgetTrip = {
    from: city.name,
    tripType,
    date: todayStr(),
    time: "09:00",
    packageHours: 8
  };
  const driverFocus = DRIVER_FOCUS_SLUGS.has(service.slug);
  const driverSearchHref = "/call-driver";
  const dropHint =
    tripType === "airport"
      ? airportDropHint(city)
      : tripType === "outstation"
        ? "Choose drop city"
        : `${city.name} local drop`;

  const art = SERVICE_ART[service.slug] || "/images/services/cab.png?v=4";
  const priceText = formatSerpPrice(service.priceFrom);
  const tempoFleet = service.slug === "tempo-traveller" ? serviceFleetFor(service.slug) : [];
  const routeCards = cityRoutes.slice(0, 4);

  return (
    <article className="section-shell cabzii-seo-landing cabzii-service-landing">
      <SeoPageView
        pageType="service"
        city={city.slug}
        service={service.slug}
      />
      <Breadcrumbs
        items={[
          { name: "Home", path: "/" },
          { name: city.name, path: cityCabLandingPath(city.slug) },
          { name: service.name, path }
        ]}
      />

      <div className="mt-4 grid items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_8px_24px_rgba(15,23,42,0.06)] sm:grid-cols-[1fr_16rem] sm:p-6">
        <div>
          <h1>{h1}</h1>
          <p className="cabzii-seo-lead">{lead}</p>
          {priceText ? (
            <p className="mt-3 text-sm font-bold text-[var(--cabzii-ink)]">
              {priceText}
              <span className="ml-2 font-semibold text-slate-600">Fare shown before you confirm</span>
            </p>
          ) : null}
        </div>
        <div className="flex h-40 items-center justify-center rounded-2xl bg-[var(--cabzii-sky)] p-3 sm:h-44">
          <img src={art} alt="" className="h-full w-full object-contain" />
        </div>
      </div>

      {city.slug === "chennai" && DRIVER_FOCUS_SLUGS.has(service.slug) ? (
        <p className="mt-3 text-sm text-slate-700">
          The main Chennai page for chauffeur / driver-on-hire is{" "}
          <Link href="/acting-driver/chennai" className="font-semibold text-[var(--cabzii-cta)] hover:underline">
            acting driver in Chennai
          </Link>
          . Book from{" "}
          <Link href="/call-driver" className="font-semibold text-[var(--cabzii-cta)] hover:underline">
            Call Driver
          </Link>
          .
        </p>
      ) : null}

      {city.slug === "chennai" ? (
        <ChennaiClusterLinks title="Related Chennai services" excludeHref={path} />
      ) : null}

      {tempoFleet.length ? (
        <section className="cabzii-seo-block">
          <h2>Choose a tempo</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            {tempoFleet.map((name) => (
              <Link
                key={name}
                href={searchHref}
                className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_8px_24px_rgba(15,23,42,0.06)] transition sm:hover:-translate-y-0.5 sm:hover:border-[var(--cabzii-brand)]"
              >
                <div className="flex h-28 items-center justify-center bg-[var(--cabzii-sky)] p-3">
                  <img src={art} alt="" className="h-full w-full object-contain" />
                </div>
                <div className="flex flex-1 flex-col p-3.5">
                  <h3 className="text-[15px] font-bold leading-snug text-[var(--cabzii-ink)]">{name}</h3>
                  <p className="mt-1 text-[13px] leading-relaxed text-slate-600">Group seats for {city.name}. The fare is shown before you book.</p>
                  <span className="mt-3 inline-flex w-fit items-center rounded-[10px] bg-[var(--cabzii-cta)] px-2.5 py-1.5 text-[11px] font-bold text-[var(--cabzii-ink)]">
                    BOOK NOW →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      <SerpRichBar
        ratingValue={reviewStats?.ratingValue}
        reviewCount={reviewStats?.reviewCount}
        priceLabel=""
        badges={[]}
      />

      <SeoTripBookingSection
        title={`Book ${service.name} in ${city.name}`}
        pickup={city.name}
        drop={dropHint}
        priceFrom={service.priceFrom}
        priceLabel={formatSerpPrice(service.priceFrom)}
        cabSearchHref={searchHref}
        driverSearchHref={driverSearchHref}
        cabs={cabs}
        drivers={[]}
        trip={widgetTrip}
        showCabWidget
        showDriverWidget={false}
        showDriverCta={driverFocus}
        widgetDefaultCity={city.name}
        widgetInitialTrip={widgetTrip}
        allowedTripTypes={[tripType]}
      />

      {routeCards.length ? (
        <section className="cabzii-seo-block">
          <div className="flex items-end justify-between gap-3">
            <h2>Popular routes from {city.name}</h2>
            <Link href={`/services/outstation-cab/${city.slug}`} className="shrink-0 text-sm font-semibold text-[var(--cabzii-brand)]">
              View all →
            </Link>
          </div>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {routeCards.map((route) => (
              <Link
                key={route.href}
                href={route.href}
                className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_8px_24px_rgba(15,23,42,0.06)] transition sm:hover:-translate-y-0.5 sm:hover:border-[var(--cabzii-brand)]"
              >
                <div className="relative bg-[var(--cabzii-sky)] p-3.5">
                  <span className="absolute right-3 top-3 flex h-12 w-12 items-center justify-center rounded-xl bg-white p-1 ring-1 ring-slate-200">
                    <img src="/images/services/outstation.png?v=4" alt="" className="h-full w-full object-contain" />
                  </span>
                  <h3 className="pr-14 text-[15px] font-bold leading-snug text-[var(--cabzii-ink)]">
                    {route.originName} → {route.otherName}
                  </h3>
                  {route.sedanFrom ? (
                    <p className="mt-2 text-xs font-bold text-[var(--cabzii-brand)]">From ₹{formatInr(route.sedanFrom)}</p>
                  ) : null}
                </div>
                <div className="mt-auto flex items-center justify-between gap-2 p-3.5">
                  <p className="text-[13px] text-slate-600">
                    {[route.distance, route.duration].filter(Boolean).join(" · ") || "One-way and round trip"}
                  </p>
                  <span className="inline-flex shrink-0 items-center rounded-[10px] bg-[var(--cabzii-cta)] px-2.5 py-1.5 text-[11px] font-bold text-[var(--cabzii-ink)]">
                    BOOK NOW →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {extraBody ? (
        <div
          className="prose prose-slate cabzii-seo-block max-w-none text-xs text-slate-700 sm:text-sm"
          dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(extraBody) }}
        />
      ) : null}

      <BookingCtaBar
        bookHref={searchHref}
        bookLabel={
          service.slug === "airport-taxi"
            ? `Book ${city.name} airport pickup or drop`
            : `Book ${service.name} in ${city.name}`
        }
        quoteLabel="WhatsApp instant quote"
        airportDirection={service.slug === "airport-taxi" ? "pickup" : undefined}
        variant="compact"
      />
      <div className="mt-2">
        <Link
          href={cityCabLandingPath(city.slug)}
          className="text-[11px] font-semibold text-[var(--cabzii-cta)] hover:underline sm:text-xs"
        >
          {`All cabs in ${city.name} →`}
        </Link>
      </div>

      {["car-rental", "cab-rental", "hourly-rental", "local-taxi"].includes(service.slug) ? (
        <section className="cabzii-seo-block rounded-xl border border-slate-200 bg-slate-50 p-3 sm:p-4">
          <h2>
            {city.name} cabs — hourly packages &amp; fares
          </h2>
          <p className="mt-1.5 text-[11px] leading-relaxed text-slate-700 sm:text-xs">
            Choose a cab package that fits your trip — popular slabs include{" "}
            <strong>4 hours</strong> / 40 km and <strong>8 hours</strong> / 80 km for local {city.name} errands, weddings
            and sightseeing. Extra hours and km rates are shown on each package before you pay on Cabzii.
          </p>
          <ul className="mt-2 list-disc space-y-0.5 pl-4 text-[11px] text-slate-700 sm:text-xs">
            <li>4 hours local package — meetings, shopping, hospital visits</li>
            <li>8 hours full-day package — weddings, multi-stop city tours</li>
            <li>12 hours package — long wedding days and corporate events</li>
          </ul>
        </section>
      ) : null}

      <section className="cabzii-seo-block">
        <h2>Why book on Cabzii?</h2>
        <ul className="cabzii-seo-card-list mt-2.5 grid gap-2 sm:grid-cols-2">
          {service.highlights.map((item) => (
            <li
              key={item}
              className="rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm"
            >
              {item}
            </li>
          ))}
        </ul>
      </section>

      {areas.length ? (
        <section className="cabzii-seo-block">
          <h2>Areas we serve in {city.name}</h2>
          <p className="mt-1 text-[11px] text-slate-600 sm:text-xs">
            Pickup available across popular neighbourhoods including {areas.join(", ")} and nearby localities.
          </p>
        </section>
      ) : null}

      <FaqSection title={`${service.name} in ${city.name} — FAQ`} faqs={faqs} />

      <RelatedSeoLinks
        page={DRIVER_FOCUS_SLUGS.has(service.slug) ? "drivers" : "cabs"}
        citySlug={city.slug}
        title={`More ${city.name} pages`}
      />

      <section className="cabzii-seo-block rounded-xl bg-[var(--cabzii-cta)] p-3.5 text-[var(--cabzii-ink)] sm:p-4">
        <h2 className="text-sm font-bold text-[var(--cabzii-ink)] sm:text-base">Ready to book {service.name.toLowerCase()}?</h2>
        <p className="mt-1 text-[11px] text-[var(--cabzii-ink)] sm:text-xs">
          Compare vendors, see fare upfront and confirm in minutes — no app download required.
        </p>
        <Link
          href={searchHref}
          className="mt-3 inline-flex items-center rounded-full bg-[var(--cabzii-ink)] px-4 py-2 text-sm font-bold text-white"
        >
          Search & book now
        </Link>
      </section>
    </article>
  );
}
