import TourPackageCard from "./TourPackageCard";
import HomeSectionHeader from "../home/HomeSectionHeader";
import { FEATURED_TOUR_SLUGS, listTourPackages } from "../../lib/tourPackages";

export default function HomeTourSection() {
  const tours = listTourPackages().filter((tour) => FEATURED_TOUR_SLUGS.includes(tour.slug));
  if (!tours.length) return null;

  return (
    <section className="home-band home-band-white">
      <div className="section-shell">
        <HomeSectionHeader
          title="Cab tours from Chennai"
          subtitle="Round-trip hatchback cabs to Ooty, Kodaikanal, Tirupati and Rameswaram. Hotels are not included."
          href="/tour-packages"
          linkLabel="All tours →"
        />
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {tours.map((tour) => (
            <li key={tour.slug} className="min-w-0">
              <TourPackageCard tour={tour} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
