"use client";

import { cabIllustrationKey } from "../../lib/cabIllustration";

const FLEET_ART = {
  hatch: "/images/fleet/hatchback.png?v=2",
  sedan: "/images/fleet/sedan.png?v=2",
  premium: "/images/fleet/premium.png?v=2",
  mpv: "/images/fleet/innova.png?v=2",
  innova: "/images/fleet/innova.png?v=2",
  suv: "/images/fleet/suv.png?v=2",
  van: "/images/fleet/van.png?v=2",
  urbania: "/images/fleet/urbania.png?v=2",
  bus: "/images/fleet/van.png?v=2"
};

/**
 * Side-view cab art used on listing and detail cards.
 */
export default function CabSilhouette({ product, iconKey, className = "", label = "", size = "card" }) {
  const key = iconKey || cabIllustrationKey(product);
  const art = FLEET_ART[key] || FLEET_ART.sedan;
  const name = label || product?.vehicleModel || product?.title || "Cab";
  const frame = size === "hero" ? "w-full max-w-[28rem] px-2" : "w-full max-w-[240px]";

  return (
    <div
      className={`flex justify-center bg-[var(--cabzii-sky)] px-3 ${size === "hero" ? "items-center py-4 sm:py-6" : "items-end pb-1 pt-3"} ${className}`}
      role="img"
      aria-label={name}
    >
      <div className={frame}>
        <img src={art} alt="" className="h-auto w-full object-contain object-bottom" />
      </div>
    </div>
  );
}
