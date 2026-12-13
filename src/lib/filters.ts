// URL ⇄ SearchFilters. Filters live in the query string so a search is
// shareable and the back button works. Unknown or invalid values are dropped.

import type { Audience, Format, Gender, Level, LocationType, SearchFilters, SortKey, TimeOfDay } from "./types";

export type RawSearchParams = Record<string, string | string[] | undefined>;

const FORMATS: Format[] = ["personal", "group"];
const GENDERS: Gender[] = ["female", "male"];
const LEVELS: Level[] = ["beginner", "intermediate", "advanced"];
/** "kids" is off in the MVP pending legal review (SPEC: coach verification). */
const AUDIENCES: Audience[] = ["adults", "teens"];
const LOCATION_TYPES: LocationType[] = ["coach_place", "client_home", "outdoors", "online"];
const TIMES: TimeOfDay[] = ["morning", "noon", "evening", "weekend"];
const SORTS: SortKey[] = ["recommended", "price", "rating"];
const EQUIPMENT = ["has_own", "coach_brings"] as const;

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
const list = (v: string | string[] | undefined) =>
  (Array.isArray(v) ? v : (v ?? "").split(",")).map((x) => x.trim()).filter(Boolean);

function oneOf<T extends string>(allowed: readonly T[], v: string | undefined): T | undefined {
  return allowed.includes(v as T) ? (v as T) : undefined;
}

function someOf<T extends string>(allowed: readonly T[], v: string | string[] | undefined): T[] | undefined {
  const out = [...new Set(list(v).filter((x): x is T => allowed.includes(x as T)))];
  return out.length ? out : undefined;
}

export function parseFilters(sp: RawSearchParams | URLSearchParams): SearchFilters {
  const get = (k: string) =>
    sp instanceof URLSearchParams ? (sp.getAll(k).length > 1 ? sp.getAll(k) : (sp.get(k) ?? undefined)) : sp[k];

  const price = Number(first(get("maxPrice")));
  const filters: SearchFilters = {
    sport: first(get("sport")) || undefined,
    format: oneOf(FORMATS, first(get("format"))),
    gender: oneOf(GENDERS, first(get("gender"))),
    maxPrice: Number.isFinite(price) && price > 0 ? Math.round(price) : undefined,
    equipment: oneOf(EQUIPMENT, first(get("equipment"))),
    city: first(get("city")) || undefined,
    locationTypes: someOf(LOCATION_TYPES, get("place")),
    level: oneOf(LEVELS, first(get("level"))),
    audience: oneOf(AUDIENCES, first(get("audience"))),
    times: someOf(TIMES, get("time")),
    minRating: first(get("rating")) === "4" ? 4 : undefined,
    sort: oneOf(SORTS, first(get("sort"))),
  };
  if (filters.sort === "recommended") filters.sort = undefined;
  return filters;
}

/** Stable, compact query string (no leading "?"). */
export function serializeFilters(f: SearchFilters): string {
  const p = new URLSearchParams();
  if (f.sport) p.set("sport", f.sport);
  if (f.format) p.set("format", f.format);
  if (f.gender) p.set("gender", f.gender);
  if (f.maxPrice !== undefined) p.set("maxPrice", String(f.maxPrice));
  if (f.equipment) p.set("equipment", f.equipment);
  if (f.city) p.set("city", f.city);
  if (f.locationTypes?.length) p.set("place", f.locationTypes.join(","));
  if (f.level) p.set("level", f.level);
  if (f.audience) p.set("audience", f.audience);
  if (f.times?.length) p.set("time", f.times.join(","));
  if (f.minRating) p.set("rating", "4");
  if (f.sort && f.sort !== "recommended") p.set("sort", f.sort);
  return p.toString();
}

export function searchHref(f: SearchFilters, path = "/search"): string {
  const q = serializeFilters(f);
  return q ? `${path}?${q}` : path;
}
