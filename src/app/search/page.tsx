import { ArrowUpDown, SlidersHorizontal, X } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { CoachRow } from "@/components/CoachRow";
import {
  countCoaches,
  listSports,
  searchCoaches,
  suggestFilterToRemove,
} from "@/lib/coaches";
import { describeFilter } from "@/lib/filterLabels";
import { parseFilters, searchHref, type RawSearchParams } from "@/lib/filters";
import { filterNameLabels, pluralCoaches, sortLabels } from "@/lib/labels";
import { activeFilterKeys, withoutFilter } from "@/lib/search";
import type { SearchFilters, SortKey, Sport } from "@/lib/types";

export const metadata = { title: "חיפוש מאמנים · Spotter" };

export default function SearchPage({ searchParams }: PageProps<"/search">) {
  return (
    <main className="flex flex-1 flex-col">
      <header className="px-4 pb-3 pt-6">
        <h1 className="text-2xl font-bold tracking-tight text-ink">חיפוש מאמנים</h1>
      </header>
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

  const results = await searchCoaches(filters);
  const sportName = (ids: string[]) =>
    ids.map((id) => sports.find((s) => s.id === id)?.nameHe).filter(Boolean).join(", ");
  const active = activeFilterKeys(filters);

  return (
    <>
      <div className="flex flex-col gap-3 px-4 pb-3">
        <div className="flex items-center justify-between gap-3">
          <p className="text-lg font-semibold text-ink">{sport.nameHe}</p>
          <Link
            href={searchHref({ ...filters, sport: undefined })}
            className="text-sm font-medium text-ink-2 underline hover:text-ink"
          >
            שינוי ענף
          </Link>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href={searchHref(filters, "/search/filters")}
            className="inline-flex min-h-10 items-center gap-2 rounded-full border border-line bg-surface px-4 text-sm font-medium text-ink hover:border-ink-3"
          >
            <SlidersHorizontal aria-hidden className="size-4" />
            פילטרים
            {active.length > 0 && (
              <span className="tabular inline-flex size-5 items-center justify-center rounded-full bg-action text-xs text-on-action">
                {active.length}
              </span>
            )}
          </Link>
          <SortLinks filters={filters} />
        </div>

        {active.length > 0 && (
          <ul className="flex flex-wrap gap-2" aria-label="פילטרים פעילים">
            {active.map((key) => (
              <li key={key}>
                <Link
                  href={searchHref(withoutFilter(filters, key))}
                  aria-label={`הסרת הפילטר ${filterNameLabels[key]}: ${describeFilter(key, filters)}`}
                  className="inline-flex min-h-8 items-center gap-1.5 rounded-full bg-sunken pe-2 ps-3 text-sm text-ink hover:bg-line"
                >
                  {describeFilter(key, filters)}
                  <X aria-hidden className="size-3.5 text-ink-2" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>

      <p className="tabular px-4 pb-2 text-sm text-ink-2" aria-live="polite">
        {results.length ? `${pluralCoaches(results.length)} ב${sport.nameHe}` : null}
      </p>

      {results.length ? (
        <ul className="divide-y divide-line border-y border-line bg-surface">
          {results.map((c) => (
            <li key={c.id}>
              <CoachRow coach={c} sportNames={sportName(c.sportIds)} format={filters.format} />
            </li>
          ))}
        </ul>
      ) : (
        <NoResults filters={filters} sport={sport} />
      )}
    </>
  );
}

function SortLinks({ filters }: { filters: SearchFilters }) {
  const current = filters.sort ?? "recommended";
  const keys: SortKey[] = ["recommended", "price", "rating"];
  return (
    <nav aria-label="מיון" className="ms-auto flex items-center gap-1 text-sm">
      <ArrowUpDown aria-hidden className="size-4 text-ink-3" />
      {keys.map((k) => (
        <Link
          key={k}
          href={searchHref({ ...filters, sort: k === "recommended" ? undefined : k })}
          aria-current={current === k ? "true" : undefined}
          className={`rounded-full px-2.5 py-1.5 ${
            current === k ? "bg-ink font-medium text-on-action" : "text-ink-2 hover:text-ink"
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
    <section aria-labelledby="sport-heading" className="px-4 pt-2">
      <h2 id="sport-heading" className="mb-1 text-lg font-semibold text-ink">
        באיזה ענף מתחילים?
      </h2>
      <p className="mb-4 text-sm text-ink-2">בוחרים ענף, ואחר כך אפשר לסנן לפי מחיר, מיקום ורמה.</p>
      <ul className="grid grid-cols-2 gap-2">
        {sports.map((s, i) => (
          <li key={s.id}>
            <Link
              href={searchHref({ ...filters, sport: s.id })}
              className="flex min-h-20 flex-col justify-between rounded-xl border border-line bg-surface p-3 hover:border-ink-3"
            >
              <span className="font-semibold text-ink">{s.nameHe}</span>
              <span className="tabular text-sm text-ink-3">{pluralCoaches(counts[i])}</span>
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
    <section className="flex flex-col items-start gap-3 px-4 py-8" aria-live="polite">
      <h2 className="text-lg font-semibold text-ink">
        {hasFilters ? "אין מאמנים שמתאימים לכל הפילטרים" : `עוד אין מאמני ${sport.nameHe} ב־Spotter`}
      </h2>
      {suggestion && (
        <Link
          href={searchHref(withoutFilter(filters, suggestion.key))}
          className="inline-flex min-h-11 items-center rounded-full bg-action px-5 text-sm font-medium text-on-action hover:opacity-90"
        >
          הסר {filterNameLabels[suggestion.key]} כדי לראות {pluralCoaches(suggestion.count)}
        </Link>
      )}
      {hasFilters ? (
        <Link href={searchHref({ sport: filters.sport })} className="text-sm text-ink-2 underline hover:text-ink">
          ניקוי כל הפילטרים
        </Link>
      ) : (
        <Link href="/search" className="text-sm text-ink-2 underline hover:text-ink">
          בחירת ענף אחר
        </Link>
      )}
    </section>
  );
}

function ResultsSkeleton() {
  return (
    <div aria-hidden className="animate-pulse">
      <div className="mx-4 mb-4 h-10 w-40 rounded-full bg-sunken" />
      <ul className="divide-y divide-line border-y border-line bg-surface">
        {[0, 1, 2, 3].map((i) => (
          <li key={i} className="flex gap-3 px-4 py-4">
            <div className="size-14 rounded-full bg-sunken" />
            <div className="flex flex-1 flex-col gap-2 pt-1">
              <div className="h-4 w-1/2 rounded bg-sunken" />
              <div className="h-3 w-3/4 rounded bg-sunken" />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
