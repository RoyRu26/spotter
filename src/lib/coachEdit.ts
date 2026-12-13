// The coach page editor's rules, kept pure so they are unit-tested and the
// same checks can later run in a Supabase function. A draft holds only the
// fields that differ from the stored profile.

import type {
  AccentColor,
  Audience,
  CancellationPolicy,
  CoachProfile,
  EquipmentProvider,
  Format,
  Level,
  LocationType,
  SessionMinutes,
} from "./types";

export const editableKeys = [
  "name",
  "headline",
  "bio",
  "yearsExperience",
  "sportIds",
  "formats",
  "pricePersonal",
  "priceGroup",
  "groupCapacity",
  "sessionMinutes",
  "city",
  "area",
  "locationTypes",
  "equipment",
  "equipmentNote",
  "levels",
  "audiences",
  "languages",
  "cancellationPolicy",
  "accentColor",
] as const satisfies readonly (keyof CoachProfile)[];

export type EditableKey = (typeof editableKeys)[number];
export type PageFields = Pick<CoachProfile, EditableKey>;
export type Draft = Partial<PageFields>;
export type FieldErrors = Partial<Record<EditableKey, string>>;

/** Changing these sends the page back to review (SPEC: name, certificates, kids audience). */
export const sensitiveKeys: readonly EditableKey[] = ["name"];

export const LIMITS = { headline: 60, bio: 500, sports: 3, maxPrice: 2000, maxGroup: 30, maxYears: 60 } as const;
export const LANGUAGES = ["Hebrew", "English", "Arabic", "Russian", "French", "Spanish", "Amharic"] as const;
export const SESSION_MINUTES: SessionMinutes[] = [30, 45, 60, 90];
export const ACCENTS: AccentColor[] = ["accent-1", "accent-2", "accent-3", "accent-4", "accent-5", "accent-6"];

const FORMATS: Format[] = ["personal", "group"];
const LEVELS: Level[] = ["beginner", "intermediate", "advanced"];
/** Kids stays off until the legal review (SPEC), so the editor cannot set it. */
const AUDIENCES: Audience[] = ["adults", "teens"];
const LOCATION_TYPES: LocationType[] = ["coach_place", "client_home", "outdoors", "online"];
const EQUIPMENT: EquipmentProvider[] = ["coach", "client"];
const POLICIES: CancellationPolicy[] = ["flexible_24h", "moderate_48h", "strict_72h"];

export function pageFields(coach: CoachProfile): PageFields {
  return Object.fromEntries(editableKeys.map((k) => [k, coach[k]])) as PageFields;
}

export function applyDraft(coach: CoachProfile, draft: Draft): CoachProfile {
  return { ...coach, ...draft };
}

const same = (a: unknown, b: unknown) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

/** Only the fields that differ from the stored profile. */
export function diffFields(original: CoachProfile, next: PageFields): Draft {
  const out: Draft = {};
  for (const k of editableKeys) {
    if (!same(original[k], next[k])) (out as Record<string, unknown>)[k] = next[k];
  }
  return out;
}

export function touchesSensitive(original: CoachProfile, next: PageFields): boolean {
  return sensitiveKeys.some((k) => !same(original[k], next[k]));
}

// ---- Form parsing --------------------------------------------------------

const text = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const optText = (fd: FormData, k: string) => text(fd, k) || undefined;
const num = (fd: FormData, k: string) => {
  const raw = text(fd, k);
  if (!raw) return undefined;
  const n = Number(raw);
  return Number.isFinite(n) ? Math.round(n) : NaN;
};
function oneOf<T extends string | number>(allowed: readonly T[], v: unknown): T | undefined {
  return allowed.find((a) => String(a) === String(v));
}
const someOf = <T extends string>(allowed: readonly T[], fd: FormData, k: string): T[] =>
  [...new Set(fd.getAll(k).map(String))].filter((x): x is T => allowed.includes(x as T));

/**
 * Reads the editor form. Anything unparseable becomes a value that
 * validatePage rejects, so a bad request never reaches the store.
 */
export function parsePageForm(fd: FormData, sportIds: readonly string[]): PageFields {
  const formats = someOf(FORMATS, fd, "formats");
  return {
    name: text(fd, "name"),
    headline: text(fd, "headline"),
    bio: optText(fd, "bio"),
    yearsExperience: num(fd, "yearsExperience") ?? NaN,
    sportIds: someOf(sportIds, fd, "sportIds"),
    formats,
    pricePersonal: formats.includes("personal") ? num(fd, "pricePersonal") : undefined,
    priceGroup: formats.includes("group") ? num(fd, "priceGroup") : undefined,
    groupCapacity: formats.includes("group") ? num(fd, "groupCapacity") : undefined,
    sessionMinutes: oneOf(SESSION_MINUTES, text(fd, "sessionMinutes")) ?? (NaN as SessionMinutes),
    city: text(fd, "city"),
    area: optText(fd, "area"),
    locationTypes: someOf(LOCATION_TYPES, fd, "locationTypes"),
    equipment: oneOf(EQUIPMENT, text(fd, "equipment")) ?? ("" as EquipmentProvider),
    equipmentNote: optText(fd, "equipmentNote"),
    levels: someOf(LEVELS, fd, "levels"),
    audiences: someOf(AUDIENCES, fd, "audiences"),
    languages: someOf(LANGUAGES, fd, "languages"),
    cancellationPolicy: oneOf(POLICIES, text(fd, "cancellationPolicy")) ?? "flexible_24h",
    accentColor: oneOf(ACCENTS, text(fd, "accentColor")) ?? ("" as AccentColor),
  };
}

const wholeIn = (n: number | undefined, min: number, max: number) =>
  typeof n === "number" && Number.isInteger(n) && n >= min && n <= max;

/** The SPEC's required fields and limits. Empty object means valid. */
export function validatePage(f: PageFields, cities: readonly string[]): FieldErrors {
  const e: FieldErrors = {};
  if (!f.name) e.name = "Enter your full name.";
  if (!f.headline) e.headline = "Write a short headline.";
  else if (f.headline.length > LIMITS.headline) e.headline = `Keep it to ${LIMITS.headline} characters.`;
  if (f.bio && f.bio.length > LIMITS.bio) e.bio = `Keep it to ${LIMITS.bio} characters.`;
  if (!wholeIn(f.yearsExperience, 0, LIMITS.maxYears)) e.yearsExperience = "Enter whole years, 0 to 60.";
  if (f.sportIds.length === 0) e.sportIds = "Pick at least one sport.";
  else if (f.sportIds.length > LIMITS.sports) e.sportIds = `Pick up to ${LIMITS.sports} sports.`;
  if (f.formats.length === 0) e.formats = "Offer personal sessions, group sessions, or both.";
  if (f.formats.includes("personal") && !wholeIn(f.pricePersonal, 1, LIMITS.maxPrice))
    e.pricePersonal = "Enter a price in shekels.";
  if (f.formats.includes("group")) {
    if (!wholeIn(f.priceGroup, 1, LIMITS.maxPrice)) e.priceGroup = "Enter a price per person in shekels.";
    if (!wholeIn(f.groupCapacity, 2, LIMITS.maxGroup)) e.groupCapacity = "Enter 2 to 30 people.";
  }
  if (!SESSION_MINUTES.includes(f.sessionMinutes)) e.sessionMinutes = "Pick a session length.";
  if (!cities.includes(f.city)) e.city = "Pick a city.";
  if (f.locationTypes.length === 0) e.locationTypes = "Pick at least one place.";
  if (!EQUIPMENT.includes(f.equipment)) e.equipment = "Say who brings the equipment.";
  if (f.levels.length === 0) e.levels = "Pick at least one level.";
  if (f.audiences.length === 0) e.audiences = "Pick at least one audience.";
  if (f.languages.length === 0) e.languages = "Pick at least one language.";
  if (!ACCENTS.includes(f.accentColor)) e.accentColor = "Pick a colour.";
  return e;
}
