import { cabTypeBucket } from "./cabListing";
import { getCabVehicleName } from "./catalogDisplay";

/** Template cab silhouettes — hatch / sedan / mpv / innova / van. */
export function cabIllustrationKey(cab = {}) {
  const blob = [
    cab.type,
    cab.category,
    cab.title,
    cab.vehicleModel,
    cab.vehicleName,
    cab.model,
    cab.name,
    getCabVehicleName(cab)
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  if (/urbania/.test(blob)) return "urbania";
  if (/\bbus\b|coach/.test(blob) && !/tempo|traveller/.test(blob)) return "bus";
  if (/tempo|traveller|\bvan\b|12\s*seater|17\s*seater/.test(blob)) return "van";
  if (/innova|crysta|hycross/.test(blob)) return "innova";
  if (/ertiga|carens|rumion|xl6|\bmpv\b|\bmuv\b/.test(blob)) return "mpv";
  if (
    /hatch|wagon|alto|i10|i20|celerio|tiago|punch|baleno|santro|figo|polo|jazz|ignis|glanza|kiger|magnite/.test(blob) ||
    (/\bswift\b/.test(blob) && !/dzire/.test(blob))
  ) {
    return "hatch";
  }
  if (/\bpremium\b|\bciaz\b|\bverna\b/.test(blob)) return "premium";
  const bucket = cabTypeBucket(cab);
  if (bucket === "Bus") return "bus";
  if (bucket === "Van") return "van";
  if (bucket === "MPV") return "mpv";
  if (bucket === "Hatchback") return "hatch";
  if (bucket === "SUV") return /innova|crysta/i.test(blob) ? "innova" : "suv";
  return "sedan";
}
