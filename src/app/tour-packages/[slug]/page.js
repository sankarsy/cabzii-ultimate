import { notFound } from "next/navigation";
import TourPackageDetail from "../../../components/tours/TourPackageDetail";
import { listTourPackages, tourPackageBySlug } from "../../../lib/tourPackages";

export function generateStaticParams() {
  return listTourPackages().map((tour) => ({ slug: tour.slug }));
}

export function generateMetadata({ params }) {
  const tour = tourPackageBySlug(params.slug);
  if (!tour) {
    return { title: "Cab tour", robots: { index: false, follow: false } };
  }
  return {
    title: `Chennai to ${tour.destination} Cab Tour`,
    description: `Book a ${tour.daysLabel} cab round trip to ${tour.destination}. Choose any pickup city or address. Hotels and tickets are extra.`
  };
}

export default function TourPackagePage({ params }) {
  const tour = tourPackageBySlug(params.slug);
  if (!tour) notFound();
  return <TourPackageDetail tour={tour} />;
}
