// Pure search logic: matching, sorting, and the "most restrictive filter"
// suggestion for empty results. No I/O, so it is unit-tested directly and can
// later be mirrored by the Supabase query.

import type { CoachProfile, Format, SearchFilters, TimeOfDay } from "./types";

/** Optional filters, i.e. everything a user can remove. Sport is required and sort is not a filter. */
export const optionalFilterKeys = [
  "format",
  "gender",
  "maxPrice",
  "equipment",
  "city",
  "locationTypes",
  "level",
  "audience",
  "times",
  "minRating",
] as const;
export type OptionalFilterKey = (typeof optionalFilterKeys)[number];

/** The price a client compares: the chosen format's price, or the cheapest offered. */
export function priceFor(coach: CoachProfile, format?: Format): number | undefined {
  if (format === "personal") return coach.formats.includes("personal") ? coach.pricePersonal : undefined;
  if (format === "group") return coach.formats.includes("group") ? coach.priceGroup : undefined;
  const prices = [
    coach.formats.includes("personal") ? coach.pricePersonal : undefined,
    coach.formats.includes("group") ? coach.priceGroup : undefined,
  ].filter((p): p is number => typeof p === "number");
  return prices.length ? Math.min(...prices) : undefined;
}

const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

/** Time-of-day buckets, in minutes from midnight: [start, end). */
const buckets: Record<Exclude<TimeOfDay, "weekend">, [number, number]> = {
  morning: [6 * 60, 12 * 60],
  noon: [12 * 60, 16 * 60],
  evening: [16 * 60, 23 * 60],
};

/** Friday and Saturday. */
const WEEKEND = new Set([5, 6]);

export function hasAvailability(coach: CoachProfile, time: TimeOfDay): boolean {
  if (time === "weekend") return coach.availability.some((slot) => WEEKEND.has(slot.weekday));
  const [from, to] = buckets[time];
  return coach.availability.some(
    (slot) =>
      !WEEKEND.has(slot.weekday) && toMinutes(slot.startTime) < to && toMinutes(slot.endTime) > from,
  );
}

export function matches(coach: CoachProfile, f: SearchFilters): boolean {
  if (coach.status !== "approved") return false;
  if (!f.sport || !coach.sportIds.includes(f.sport)) return false;
  if (f.format && !coach.formats.includes(f.format)) return false;
  if (f.gender && coach.gender !== f.gender) return false;
  if (f.maxPrice !== undefined) {
    const price = priceFor(coach, f.format);
    if (price === undefined || price > f.maxPrice) return false;
  }
  if (f.equipment === "coach_brings" && coach.equipment !== "coach") return false;
  if (f.equipment === "has_own" && coach.equipment !== "client") return false;
  if (f.city && coach.city !== f.city) return false;
  if (f.locationTypes?.length && !f.locationTypes.some((t) => coach.locationTypes.includes(t))) return false;
  if (f.level && !coach.levels.includes(f.level)) return false;
  if (f.audience && !coach.audiences.includes(f.audience)) return false;
  if (f.times?.length && !f.times.some((t) => hasAvailability(coach, t))) return false;
  if (f.minRating && (coach.ratingCount === 0 || coach.ratingAvg < f.minRating)) return false;
  return true;
}

// "Recommended" blends rating with review count. A new coach scores at the
// prior, which sits mid-pack, so having no reviews never buries them (SPEC:
// "new coaches"). Proximity joins the blend once real locations exist.
const PRIOR_MEAN = 4.2;
const PRIOR_WEIGHT = 3;

export function recommendedScore(coach: CoachProfile): number {
  return (coach.ratingAvg * coach.ratingCount + PRIOR_MEAN * PRIOR_WEIGHT) / (coach.ratingCount + PRIOR_WEIGHT);
}

export function sortCoaches(list: CoachProfile[], f: SearchFilters): CoachProfile[] {
  const sorted = [...list];
  const byId = (a: CoachProfile, b: CoachProfile) => a.id.localeCompare(b.id);
  switch (f.sort ?? "recommended") {
    case "price":
      return sorted.sort(
        (a, b) => (priceFor(a, f.format) ?? Infinity) - (priceFor(b, f.format) ?? Infinity) || byId(a, b),
      );
    case "rating":
      return sorted.sort((a, b) => b.ratingAvg - a.ratingAvg || b.ratingCount - a.ratingCount || byId(a, b));
    case "recommended":
      return sorted.sort(
        (a, b) => recommendedScore(b) - recommendedScore(a) || b.ratingCount - a.ratingCount || byId(a, b),
      );
  }
}

export function search(all: CoachProfile[], f: SearchFilters): CoachProfile[] {
  return sortCoaches(
    all.filter((c) => matches(c, f)),
    f,
  );
}

export function countMatches(all: CoachProfile[], f: SearchFilters): number {
  return all.filter((c) => matches(c, f)).length;
}

export function activeFilterKeys(f: SearchFilters): OptionalFilterKey[] {
  return optionalFilterKeys.filter((k) => {
    const v = f[k];
    return Array.isArray(v) ? v.length > 0 : v !== undefined;
  });
}

export function withoutFilter(f: SearchFilters, key: OptionalFilterKey): SearchFilters {
  const next = { ...f };
  delete next[key];
  return next;
}

/**
 * For empty results: the single filter whose removal brings back the most
 * coaches. Null when no single removal helps (or nothing optional is set).
 */
export function mostRestrictiveFilter(
  all: CoachProfile[],
  f: SearchFilters,
): { key: OptionalFilterKey; count: number } | null {
  let best: { key: OptionalFilterKey; count: number } | null = null;
  for (const key of activeFilterKeys(f)) {
    const count = countMatches(all, withoutFilter(f, key));
    if (count > 0 && (!best || count > best.count)) best = { key, count };
  }
  return best;
}
