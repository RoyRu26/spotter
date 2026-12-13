import { Suspense } from "react";
import { listCities, listSports } from "@/lib/coaches";
import { FiltersForm } from "./FiltersForm";

export const metadata = { title: "Filters · Spotter" };

export default async function FiltersPage() {
  const [sports, cities] = await Promise.all([listSports(), listCities()]);
  return (
    <main className="flex flex-1 flex-col lg:mx-auto lg:w-full lg:max-w-2xl lg:border-x lg:border-line">
      {/* The form reads the current filters from the URL, so it renders per request. */}
      <Suspense fallback={<div className="flex-1" />}>
        <FiltersForm sports={sports} cities={cities} />
      </Suspense>
    </main>
  );
}
