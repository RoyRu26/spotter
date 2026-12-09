"use client";

import { X } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useId, useMemo, useState, type ReactNode } from "react";
// Demo only: the live count runs on the in-memory data. With Supabase this
// becomes a lightweight count request (debounced) to the data layer.
import { coaches } from "@/lib/data/coaches";
import { parseFilters, searchHref } from "@/lib/filters";
import {
  audienceLabels,
  equipmentFilterLabels,
  formatLabels,
  formatPrice,
  levelLabels,
  locationTypeLabels,
  pluralCoaches,
  timeOfDayLabels,
} from "@/lib/labels";
import { countMatches } from "@/lib/search";
import type { LocationType, SearchFilters, Sport, TimeOfDay } from "@/lib/types";

const PRICE_MIN = 40;
const PRICE_MAX = 400;
const PRICE_STEP = 10;

export function FiltersForm({ sports, cities }: { sports: Sport[]; cities: string[] }) {
  const router = useRouter();
  const params = useSearchParams();
  const initial = useMemo(() => parseFilters(new URLSearchParams(params.toString())), [params]);
  const [f, setF] = useState<SearchFilters>(initial);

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
      <header className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-canvas px-4 py-3">
        <h1 className="text-lg font-bold text-ink">פילטרים</h1>
        <Link
          href={searchHref(initial)}
          aria-label="סגירה בלי לשנות"
          className="inline-flex size-10 items-center justify-center rounded-full text-ink hover:bg-sunken"
        >
          <X aria-hidden className="size-5" />
        </Link>
      </header>

      <div className="flex flex-col divide-y divide-line">
        <Field label="ענף" htmlFor="sport">
          <select
            id="sport"
            required
            value={f.sport ?? ""}
            onChange={(e) => set("sport", e.target.value || undefined)}
            className="min-h-11 w-full rounded-lg border border-line bg-surface px-3 text-ink"
          >
            <option value="" disabled>
              בחירת ענף
            </option>
            {sports.map((s) => (
              <option key={s.id} value={s.id}>
                {s.nameHe}
              </option>
            ))}
          </select>
        </Field>

        <Segmented
          legend="פורמט"
          value={f.format}
          options={Object.entries(formatLabels).map(([v, l]) => ({ value: v as "personal" | "group", label: l }))}
          onChange={(v) => set("format", v)}
        />

        <PriceField value={f.maxPrice} format={f.format} onChange={(v) => set("maxPrice", v)} />

        <Segmented
          legend="ציוד"
          value={f.equipment}
          options={Object.entries(equipmentFilterLabels).map(([v, l]) => ({
            value: v as "has_own" | "coach_brings",
            label: l,
          }))}
          onChange={(v) => set("equipment", v)}
        />

        <Field label="עיר" htmlFor="city">
          <select
            id="city"
            value={f.city ?? ""}
            onChange={(e) => set("city", e.target.value || undefined)}
            className="min-h-11 w-full rounded-lg border border-line bg-surface px-3 text-ink"
          >
            <option value="">כל הערים</option>
            {cities.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <p className="mt-2 text-xs text-ink-3">חיפוש לפי מרחק מהמיקום שלך יתווסף בהמשך.</p>
        </Field>

        <ToggleChips<LocationType>
          legend="סוג מקום"
          hint="אפשר לבחור כמה"
          values={f.locationTypes ?? []}
          options={Object.entries(locationTypeLabels).map(([v, l]) => ({ value: v as LocationType, label: l }))}
          onChange={(v) => set("locationTypes", v)}
        />

        <Segmented
          legend="רמה"
          value={f.level}
          options={Object.entries(levelLabels).map(([v, l]) => ({
            value: v as "beginner" | "intermediate" | "advanced",
            label: l,
          }))}
          onChange={(v) => set("level", v)}
        />

        <Segmented
          legend="קהל"
          value={f.audience}
          options={[
            { value: "adults" as const, label: audienceLabels.adults },
            { value: "teens" as const, label: audienceLabels.teens },
            { value: "kids" as const, label: audienceLabels.kids, disabled: true },
          ]}
          onChange={(v) => set("audience", v)}
          hint="אימוני ילדים ייפתחו אחרי השלמת בדיקה משפטית."
        />

        <ToggleChips<TimeOfDay>
          legend="זמינות"
          hint="חלון פנוי בשבועיים הקרובים"
          values={f.times ?? []}
          options={Object.entries(timeOfDayLabels).map(([v, l]) => ({ value: v as TimeOfDay, label: l }))}
          onChange={(v) => set("times", v)}
        />

        <div className="px-4 py-5">
          <label className="flex min-h-11 cursor-pointer items-center justify-between gap-3">
            <span>
              <span className="block font-semibold text-ink">דירוג 4 ומעלה</span>
              <span className="block text-xs text-ink-3">מאמנים חדשים בלי ביקורות לא יוצגו</span>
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

      <footer className="sticky bottom-0 mt-auto flex items-center gap-3 border-t border-line bg-surface px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <button
          type="button"
          onClick={clear}
          className="min-h-12 px-2 text-sm font-medium text-ink-2 underline hover:text-ink"
        >
          ניקוי
        </button>
        <button
          type="submit"
          disabled={!f.sport}
          aria-live="polite"
          className="tabular min-h-12 flex-1 rounded-full bg-action px-5 font-semibold text-on-action hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {!f.sport ? "בחירת ענף" : count === 0 ? "אין מאמנים מתאימים" : `הצג ${pluralCoaches(count)}`}
        </button>
      </footer>
    </form>
  );
}

function Field({ label, htmlFor, children }: { label: string; htmlFor: string; children: ReactNode }) {
  return (
    <div className="px-4 py-5">
      <label htmlFor={htmlFor} className="mb-2 block font-semibold text-ink">
        {label}
      </label>
      {children}
    </div>
  );
}

type Option<T> = { value: T; label: string; disabled?: boolean };

/** Single choice with an "all" option; a native radio group under the styling. */
function Segmented<T extends string>({
  legend,
  value,
  options,
  onChange,
  hint,
}: {
  legend: string;
  value: T | undefined;
  options: Option<T>[];
  onChange: (v: T | undefined) => void;
  hint?: string;
}) {
  const name = useId();
  const all: Option<T | "">[] = [{ value: "", label: "הכול" }, ...options];
  // role="radiogroup" + aria-labelledby instead of <fieldset>/<legend>, whose
  // special legend placement ignores the section padding.
  return (
    <div role="radiogroup" aria-labelledby={`${name}-label`} className="px-4 py-5">
      <p id={`${name}-label`} className="mb-2 font-semibold text-ink">
        {legend}
      </p>
      <div className="flex flex-wrap gap-2">
        {all.map((o) => {
          const checked = (value ?? "") === o.value;
          return (
            <label
              key={o.value || "all"}
              className={`inline-flex min-h-10 items-center rounded-full border px-4 text-sm has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus ${
                o.disabled
                  ? "cursor-not-allowed border-line text-ink-3 line-through"
                  : checked
                    ? "cursor-pointer border-ink bg-ink font-medium text-on-action"
                    : "cursor-pointer border-line bg-surface text-ink hover:border-ink-3"
              }`}
            >
              <input
                type="radio"
                name={name}
                className="sr-only"
                checked={checked}
                disabled={o.disabled}
                onChange={() => onChange((o.value || undefined) as T | undefined)}
              />
              {o.label}
            </label>
          );
        })}
      </div>
      {hint && <p className="mt-2 text-xs text-ink-3">{hint}</p>}
    </div>
  );
}

/** Multiple choice; a native checkbox group under the styling. */
function ToggleChips<T extends string>({
  legend,
  hint,
  values,
  options,
  onChange,
}: {
  legend: string;
  hint?: string;
  values: T[];
  options: Option<T>[];
  onChange: (v: T[]) => void;
}) {
  const id = useId();
  return (
    <div role="group" aria-labelledby={`${id}-label`} className="px-4 py-5">
      <p id={`${id}-label`} className="mb-0.5 font-semibold text-ink">
        {legend}
      </p>
      {hint && <p className="mb-2 text-xs text-ink-3">{hint}</p>}
      <div className="flex flex-wrap gap-2">
        {options.map((o) => {
          const checked = values.includes(o.value);
          return (
            <label
              key={o.value}
              className={`inline-flex min-h-10 cursor-pointer items-center rounded-full border px-4 text-sm has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus ${
                checked ? "border-ink bg-ink font-medium text-on-action" : "border-line bg-surface text-ink hover:border-ink-3"
              }`}
            >
              <input
                type="checkbox"
                className="sr-only"
                checked={checked}
                onChange={() => onChange(checked ? values.filter((v) => v !== o.value) : [...values, o.value])}
              />
              {o.label}
            </label>
          );
        })}
      </div>
    </div>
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
          מחיר מקסימלי
        </label>
        <output htmlFor={id} className="tabular text-sm font-medium text-ink">
          {unlimited ? "ללא הגבלה" : `עד ${formatPrice(current)}`}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={PRICE_MIN}
        max={PRICE_MAX}
        step={PRICE_STEP}
        value={current}
        aria-valuetext={unlimited ? "ללא הגבלה" : `עד ${current} שקלים`}
        onChange={(e) => {
          const n = Number(e.target.value);
          onChange(n >= PRICE_MAX ? undefined : n);
        }}
        className="w-full"
      />
      <p className="mt-1 text-xs text-ink-3">
        {format === "group"
          ? "למשתתף באימון קבוצתי"
          : format === "personal"
            ? "לאימון אישי"
            : "לפי המחיר הזול ביותר שהמאמן מציע"}
      </p>
    </div>
  );
}
