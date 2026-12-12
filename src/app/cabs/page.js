import JsonLd from "../../components/seo/JsonLd";
import CityCabLandingPage from "../../components/city-cabs/CityCabLandingPage";
import { getCityCabData } from "../../data/city-cabs";
import { cabsCatalogJsonLd } from "../../lib/seo";
import { fetchCabsForTrip, fetchCatalogList } from "../../lib/serverCatalog";
import { cabMatchesVehicle } from "../../lib/catalogProduct";

export default async function CabsPage({ searchParams }) {
  const vehicle = String(searchParams?.vehicle || "").trim();
  const data = getCityCabData("chennai");
  const [cabs, testimonialRows] = await Promise.all([
    data ? fetchCabsForTrip(data.bookingTrip, 100) : Promise.resolve([]),
    fetchCatalogList("testimonials", 8)
  ]);
  const listed = vehicle ? (cabs || []).filter((cab) => cabMatchesVehicle(cab, vehicle)) : cabs || [];
  const quotes = (Array.isArray(testimonialRows) ? testimonialRows : [])
    .filter((row) => row && !row.sampleReview && String(row.message || "").trim())
    .slice(0, 2);

  return (
    <>
      <JsonLd data={cabsCatalogJsonLd()} />
      {data ? (
        <CityCabLandingPage
          data={{ ...data, path: "/cabs" }}
          cabs={JSON.parse(JSON.stringify(listed))}
          quotes={JSON.parse(JSON.stringify(quotes || []))}
          vehicle={vehicle}
        />
      ) : null}
    </>
  );
}
