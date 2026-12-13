"use client";

import { X } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useId, useMemo, useState } from "react";
import { Field, Segmented, ToggleChips } from "@/components/FormBits";
// Demo only: the live count runs on the in-memory data. With Supabase this
// becomes a lightweight count request (debounced) to the data layer.
import { coaches } from "@/lib/data/coaches";
import { parseFilters, searchHref } from "@/lib/filters";
import {
  audienceLabels,
  equipmentFilterLabels,
  formatLabels,
  formatPrice,
  genderLabels,
  levelLabels,
  locationTypeLabels,
  pluralCoaches,
  timeOfDayLabels,
} from "@/lib/labels";
import { countMatches } from "@/lib/search";
import type { Gender, LocationType, SearchFilters, Sport, TimeOfDay } from "@/lib/types";

const PRICE_MIN = 40;
const PRICE_MAX = 400;
const PRICE_STEP = 10;

/**
 * The full filter form. "page" is the phone screen (/search/filters) with its
 * own close button; "panel" is the desktop sidebar next to the results.
 */
export function FiltersForm({
  sports,
  cities,
  variant = "page",
}: {
  sports: Sport[];
  cities: string[];
  variant?: "page" | "panel";
}) {
  const router = useRouter();
  const params = useSearchParams();
  const query = params.toString();
  const initial = useMemo(() => parseFilters(new URLSearchParams(query)), [query]);
  const [f, setF] = useState<SearchFilters>(initial);
  // The panel stays mounted while the URL changes (chip removed, sort changed):
  // start over from the URL whenever it does.
  const [seenQuery, setSeenQuery] = useState(query);
  if (seenQuery !== query) {
    setSeenQuery(query);
    setF(initial);
  }
  const panel = variant === "panel";

  const set = <K extends keyof SearchFilters>(key: K, value: SearchFilters[K]) =>
    setF((prev) => {
      const next = { ...prev, [key]: value };
      if (value === undefined || (Array.isArray(value) && value.length === 0)) delete next[key];
      return next;
    });

  const count = f.sport ? countMatches(coaches, f) : 0;
  const clear = () => setF({ sport: f.sport, sort: f.sort });

  return (
    <form
      className="flex flex-1 flex-col"
      onSubmit={(e) => {
        e.preventDefault();
        router.push(searchHref(f));
      }}
    >
      {panel ? (
        <h2 className="display flex h-[4.75rem] items-center border-b border-line px-4 pt-1 text-4xl text-ink">Filters</h2>
      ) : (
        <header className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-canvas px-4 py-3">
          <h1 className="display pt-1 text-5xl text-ink">Filters</h1>
          <Link
            href={searchHref(initial)}
            aria-label="Close without changes"
            className="inline-flex size-10 items-center justify-center text-ink hover:bg-raised"
          >
            <X aria-hidden className="size-5" />
          </Link>
        </header>
      )}

      <div className="flex flex-col divide-y divide-line">
        {!panel && (
        <Field label="Sport" htmlFor="sport">
          <select
            id="sport"
            required
            value={f.sport ?? ""}
            onChange={(e) => set("sport", e.target.value || undefined)}
            className="min-h-12 w-full border border-line-strong bg-raised px-3 text-ink"
          >
            <option value="" disabled>
              Pick a sport
            </option>
            {sports.map((s) => (
              <option key={s.id} value={s.id}>
                {s.detailEn ? `${s.nameEn} (${s.detailEn})` : s.nameEn}
              </option>
            ))}
          </select>
        </Field>
        )}

        <Segmented
          legend="Format"
          value={f.format}
          options={Object.entries(formatLabels).map(([v, l]) => ({ value: v as "personal" | "group", label: l }))}
          onChange={(v) => set("format", v)}
        />

        <Segmented
          legend="Coach"
          value={f.gender}
          options={Object.entries(genderLabels).map(([v, l]) => ({ value: v as Gender, label: l }))}
          onChange={(v) => set("gender", v)}
        />

        <PriceField value={f.maxPrice} format={f.format} onChange={(v) => set("maxPrice", v)} />

        <Segmented
          legend="Equipment"
          value={f.equipment}
          options={Object.entries(equipmentFilterLabels).map(([v, l]) => ({
            value: v as "has_own" | "coach_brings",
            label: l,
          }))}
          onChange={(v) => set("equipment", v)}
        />

        <Field label="City" htmlFor="city">
          <select
            id="city"
            value={f.city ?? ""}
            onChange={(e) => set("city", e.target.value || undefined)}
            className="min-h-12 w-full border border-line-strong bg-raised px-3 text-ink"
          >
            <option value="">All cities</option>
            {cities.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <p className="mt-2 text-xs text-ink-3">Search by distance from your location is coming later.</p>
        </Field>

        <ToggleChips<LocationType>
          legend="Place"
          hint="Pick as many as you like"
          values={f.locationTypes ?? []}
          options={Object.entries(locationTypeLabels).map(([v, l]) => ({ value: v as LocationType, label: l }))}
          onChange={(v) => set("locationTypes", v)}
        />

        <Segmented
          legend="Level"
          value={f.level}
          options={Object.entries(levelLabels).map(([v, l]) => ({
            value: v as "beginner" | "intermediate" | "advanced",
            label: l,
          }))}
          onChange={(v) => set("level", v)}
        />

        <Segmented
          legend="Audience"
          value={f.audience}
          options={[
            { value: "adults" as const, label: audienceLabels.adults },
            { value: "teens" as const, label: audienceLabels.teens },
            { value: "kids" as const, label: audienceLabels.kids, disabled: true },
          ]}
          onChange={(v) => set("audience", v)}
          hint="Kids sessions open once the legal review is complete."
        />

        <ToggleChips<TimeOfDay>
          legend="Availability"
          hint="A free slot in the next two weeks"
          values={f.times ?? []}
          options={Object.entries(timeOfDayLabels).map(([v, l]) => ({ value: v as TimeOfDay, label: l }))}
          onChange={(v) => set("times", v)}
        />

        <div className="px-4 py-5">
          <label className="flex min-h-11 cursor-pointer items-center justify-between gap-3">
            <span>
              <span className="block font-semibold text-ink">Rated 4 and up</span>
              <span className="block text-xs text-ink-3">New coaches with no reviews are hidden</span>
            </span>
            <input
              type="checkbox"
              checked={f.minRating === 4}
              onChange={(e) => set("minRating", e.target.checked ? 4 : undefined)}
              className="size-5"
            />
          </label>
        </div>
      </div>

      <footer className="sticky bottom-0 mt-auto flex items-center gap-3 border-t border-line bg-canvas px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <button
          type="button"
          onClick={clear}
          className="min-h-12 px-2 text-sm font-medium text-ink-2 underline hover:text-ink"
        >
          Clear
        </button>
        <button
          type="submit"
          disabled={!f.sport}
          aria-live="polite"
          className="tabular min-h-12 flex-1 bg-signal px-5 font-semibold text-on-signal hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {!f.sport ? "Pick a sport" : count === 0 ? "No matching coaches" : `Show ${pluralCoaches(count)}`}
        </button>
      </footer>
    </form>
  );
}

function PriceField({
  value,
  format,
  onChange,
}: {
  value: number | undefined;
  format: SearchFilters["format"];
  onChange: (v: number | undefined) => void;
}) {
  const id = useId();
  const current = value ?? PRICE_MAX;
  const unlimited = value === undefined;
  return (
    <div className="px-4 py-5">
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="font-semibold text-ink">
          Max price
        </label>
        <output htmlFor={id} className="tabular text-sm font-medium text-ink">
          {unlimited ? "No limit" : `Up to ${formatPrice(current)}`}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={PRICE_MIN}
        max={PRICE_MAX}
        step={PRICE_STEP}
        value={current}
        aria-valuetext={unlimited ? "No limit" : `Up to ${current} shekels`}
        onChange={(e) => {
          const n = Number(e.target.value);
          onChange(n >= PRICE_MAX ? undefined : n);
        }}
        className="w-full"
      />
      <p className="mt-1 text-xs text-ink-3">
        {format === "group"
          ? "Per person, group session"
          : format === "personal"
            ? "Per personal session"
            : "Based on the cheapest price the coach offers"}
      </p>
    </div>
  );
}
