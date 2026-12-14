import { SportIcon } from "@/components/SportIcon";
import { SlidersHorizontal, X } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { CoachRow } from "@/components/CoachRow";
import { countCoaches, listCities, listSports, searchCoachesLive, suggestFilterToRemove } from "@/lib/coaches";
import { describeFilter } from "@/lib/filterLabels";
import { parseFilters, searchHref, type RawSearchParams } from "@/lib/filters";
import { filterNameLabels, pluralCoaches, sortLabels } from "@/lib/labels";
import { activeFilterKeys, withoutFilter } from "@/lib/search";
import type { SearchFilters, SortKey, Sport } from "@/lib/types";
import { FiltersForm } from "./filters/FiltersForm";

export const metadata = { title: "Find a coach · Spotter" };

export default function SearchPage({ searchParams }: PageProps<"/search">) {
  return (
    <main className="flex flex-1 flex-col">
      <Suspense fallback={<ResultsSkeleton />}>
        <SearchResults searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function SearchResults({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  const filters = parseFilters(await searchParams);
  const sports = await listSports();
  const sport = sports.find((s) => s.id === filters.sport);

  if (!sport) return <SportPicker sports={sports} filters={{ ...filters, sport: undefined }} />;

  const [results, cities] = await Promise.all([searchCoachesLive(filters), listCities()]);
  const sportName = (ids: string[]) =>
    ids.map((id) => sports.find((s) => s.id === id)?.nameEn).filter(Boolean).join(", ");
  const active = activeFilterKeys(filters);

  return (
    <>
      <header className="px-4 pb-5 pt-8 lg:px-10 lg:pb-8 lg:pt-14">
        <h1 className="display break-words text-7xl text-ink sm:text-8xl lg:text-[9rem]">{sport.nameEn}</h1>
        <div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <p className="tabular text-ink-2 lg:text-lg" aria-live="polite">
            {sport.detailEn && <span className="text-ink">{sport.detailEn}. </span>}
            {results.length ? `${pluralCoaches(results.length)} in ${sport.nameEn.toLowerCase()}` : "No results"}
          </p>
          <Link
            href={searchHref({ ...filters, sport: undefined })}
            className="text-sm text-ink-2 underline hover:text-ink"
          >
            Change sport
          </Link>
        </div>
      </header>

      {/* Wide screens: the filters stay open in a sidebar beside the results. */}
      <div className="flex flex-1 flex-col lg:grid lg:grid-cols-[22rem_minmax(0,1fr)] lg:items-start lg:border-t lg:border-line">
      <aside
        aria-label="Filters"
        className="hidden lg:sticky lg:top-16 lg:flex lg:max-h-[calc(100dvh-4rem)] lg:flex-col lg:overflow-y-auto lg:border-e lg:border-line"
      >
        <FiltersForm sports={sports} cities={cities} variant="panel" />
      </aside>
      <div className="flex flex-col">
      <div className="flex flex-col gap-3 border-t border-line px-4 py-3 lg:border-t-0 lg:px-8 lg:py-4">
        <div className="flex items-center gap-3">
          <Link
            href={searchHref(filters, "/search/filters")}
            className="inline-flex min-h-11 lg:hidden items-center gap-2 border border-line-strong bg-canvas px-4 text-sm font-medium text-ink hover:border-ink"
          >
            <SlidersHorizontal aria-hidden className="size-4" />
            Filters
            {active.length > 0 && (
              <span className="tabular inline-flex size-5 items-center justify-center bg-signal text-xs font-bold text-on-signal">
                {active.length}
              </span>
            )}
          </Link>
          <SortLinks filters={filters} />
        </div>

        {active.length > 0 && (
          <ul className="flex flex-wrap gap-2" aria-label="Active filters">
            {active.map((key) => (
              <li key={key}>
                <Link
                  href={searchHref(withoutFilter(filters, key))}
                  aria-label={`Remove ${filterNameLabels[key]} filter: ${describeFilter(key, filters)}`}
                  className="inline-flex min-h-9 items-center gap-2 bg-raised pe-2.5 ps-3 text-sm text-ink hover:bg-line-strong"
                >
                  {describeFilter(key, filters)}
                  <X aria-hidden className="size-3.5 text-ink-2" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>

      {results.length ? (
        <>
          {/* Column heads for the timing-board table on wide screens. */}
          <div
            aria-hidden
            className="hidden border-t border-line px-8 py-2 text-xs text-ink-3 lg:grid lg:grid-cols-[3rem_4.5rem_minmax(0,1fr)_8rem_8rem_9rem] lg:gap-6"
          >
            <span>Pos</span>
            <span />
            <span>Coach</span>
            <span>Sport</span>
            <span>City</span>
            <span className="text-end">Price</span>
          </div>
          <ol className="divide-y divide-line border-y border-line">
            {results.map((c, i) => (
              <li key={c.id}>
                <CoachRow coach={c} position={i + 1} sportNames={sportName(c.sportIds)} format={filters.format} />
              </li>
            ))}
          </ol>
        </>
      ) : (
        <NoResults filters={filters} sport={sport} />
      )}
      </div>
      </div>
    </>
  );
}

function SortLinks({ filters }: { filters: SearchFilters }) {
  const current = filters.sort ?? "recommended";
  const keys: SortKey[] = ["recommended", "price", "rating"];
  return (
    <nav aria-label="Sort" className="ms-auto flex text-sm">
      {keys.map((k) => (
        <Link
          key={k}
          href={searchHref({ ...filters, sort: k === "recommended" ? undefined : k })}
          aria-current={current === k ? "true" : undefined}
          className={`inline-flex min-h-11 items-center px-3 ${
            current === k ? "bg-signal font-semibold text-on-signal" : "text-ink-2 hover:text-ink"
          }`}
        >
          {sortLabels[k]}
        </Link>
      ))}
    </nav>
  );
}

async function SportPicker({ sports, filters }: { sports: Sport[]; filters: SearchFilters }) {
  const counts = await Promise.all(sports.map((s) => countCoaches({ sport: s.id })));
  return (
    <section aria-labelledby="sport-heading">
      <header className="px-4 pb-6 pt-8 lg:px-10 lg:pb-10 lg:pt-14">
        <h1 id="sport-heading" className="display text-7xl text-ink lg:text-[9rem]">
          Which sport are you starting?
        </h1>
        <p className="mt-4 max-w-xs text-ink-2 lg:max-w-md lg:text-lg">Pick a sport, then filter by price, location and level.</p>
      </header>
      {/* Phone: a list. Wide screens: a three-wide grid of grid slots. */}
      <ul className="divide-y divide-line border-y border-line lg:glow-grid lg:grid lg:grid-cols-3 lg:gap-px lg:divide-y-0">
        {sports.map((s, i) => (
          <li key={s.id} className="lg:bg-canvas lg:first:col-span-3">
            <Link
              href={searchHref({ ...filters, sport: s.id })}
              className="group grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 px-4 py-4 hover:bg-raised lg:min-h-64 lg:grid-cols-[1fr_auto] lg:content-between lg:gap-y-6 lg:p-8"
            >
              <SportIcon sport={s.id} className="row-span-2 size-7 text-ink-2 group-hover:text-ink lg:row-span-1 lg:size-10" />
              <span className="lg:col-span-2 lg:row-start-2">
                <span className="display block text-[clamp(2rem,10vw,3.75rem)] text-ink lg:text-[clamp(3rem,5.5vw,6rem)]">{s.nameEn}</span>
                {s.detailEn && <span className="mt-1 block text-sm text-ink-2 lg:text-lg">{s.detailEn}</span>}
              </span>
              <span className="col-start-2 tabular text-sm text-ink-3 group-hover:text-ink lg:row-start-1">
                {pluralCoaches(counts[i])}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

async function NoResults({ filters, sport }: { filters: SearchFilters; sport: Sport }) {
  const suggestion = await suggestFilterToRemove(filters);
  const hasFilters = activeFilterKeys(filters).length > 0;
  return (
    <section className="flex flex-col items-start gap-4 border-t border-line px-4 py-10 lg:px-8 lg:py-16" aria-live="polite">
      <h2 className="display text-5xl text-ink lg:text-7xl">
        {hasFilters ? "No coaches match all your filters" : `No ${sport.nameEn.toLowerCase()} coaches yet`}
      </h2>
      {suggestion && (
        <Link
          href={searchHref(withoutFilter(filters, suggestion.key))}
          className="inline-flex min-h-12 items-center bg-signal px-5 font-semibold text-on-signal hover:brightness-95"
        >
          Remove {filterNameLabels[suggestion.key]} to see {pluralCoaches(suggestion.count)}
        </Link>
      )}
      {hasFilters ? (
        <Link href={searchHref({ sport: filters.sport })} className="text-sm text-ink-2 underline hover:text-ink">
          Clear all filters
        </Link>
      ) : (
        <Link href="/search" className="text-sm text-ink-2 underline hover:text-ink">
          Pick another sport
        </Link>
      )}
    </section>
  );
}

function ResultsSkeleton() {
  return (
    <div aria-hidden className="animate-pulse">
      <div className="px-4 pb-5 pt-8">
        <div className="h-20 w-2/3 bg-raised" />
      </div>
      <ul className="divide-y divide-line border-y border-line">
        {[0, 1, 2, 3].map((i) => (
          <li key={i} className="flex items-center gap-3 px-4 py-4">
            <div className="h-10 w-6 bg-raised" />
            <div className="size-14 bg-raised" />
            <div className="flex flex-1 flex-col gap-2">
              <div className="h-5 w-1/2 bg-raised" />
              <div className="h-3 w-3/4 bg-raised" />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
