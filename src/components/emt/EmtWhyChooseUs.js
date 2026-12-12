"use client";

import { resolveWhyFeatures, resolveWhySection } from "../../lib/marketingFromSettings";
import { getTrustIcon } from "../icons/heroIcons";
import { DEFAULT_SITE_SETTINGS } from "../../lib/siteSettingsDefaults";

export default function EmtWhyChooseUs({ settings = DEFAULT_SITE_SETTINGS }) {
  const whySection = resolveWhySection(settings);
  const features = resolveWhyFeatures(settings);

  return (
    <section className="home-band home-band-white">
      <div className="section-shell">
        <div className="max-w-2xl">
          <h2 className="text-[1.35rem] font-extrabold leading-tight tracking-tight text-[var(--cabzii-ink)] sm:text-[1.75rem]">
            {whySection.title}
          </h2>
          {whySection.subtitle ? (
            <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-[15px]">{whySection.subtitle}</p>
          ) : null}
        </div>

        <ul className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => {
            const Icon = getTrustIcon(feature.iconKey);
            return (
              <li
                key={feature.title}
                className="flex h-full min-w-0 flex-col rounded-2xl border border-[var(--cabzii-border)] bg-white p-4 shadow-[0_8px_24px_rgba(15,23,42,0.06)] sm:p-5"
              >
                <span
                  className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--cabzii-sky)] text-[var(--cabzii-brand)]"
                  aria-hidden
                >
                  <Icon className="h-5 w-5" strokeWidth={2} />
                </span>
                <h3 className="mt-4 text-[15px] font-extrabold leading-snug tracking-tight text-[var(--cabzii-ink)]">
                  {feature.title}
                </h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-slate-600">{feature.desc}</p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
