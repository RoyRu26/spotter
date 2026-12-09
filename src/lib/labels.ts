// Hebrew display labels for every enum value. Kept in one place so an English
// locale can be added later without touching components.

import type {
  Audience,
  CancellationPolicy,
  EquipmentProvider,
  Format,
  Level,
  LocationType,
  SortKey,
  TimeOfDay,
} from "./types";

export const formatLabels: Record<Format, string> = {
  personal: "אישי",
  group: "קבוצתי",
};

export const levelLabels: Record<Level, string> = {
  beginner: "מתחילים",
  intermediate: "בינוני",
  advanced: "מתקדמים",
};

export const audienceLabels: Record<Audience, string> = {
  adults: "מבוגרים",
  teens: "נוער",
  kids: "ילדים",
};

export const locationTypeLabels: Record<LocationType, string> = {
  coach_place: "אצל המאמן",
  client_home: "בבית שלי",
  outdoors: "בחוץ",
  online: "אונליין",
};

export const equipmentLabels: Record<EquipmentProvider, string> = {
  coach: "המאמן מביא ציוד",
  client: "צריך ציוד משלך",
};

export const equipmentFilterLabels = {
  has_own: "יש לי ציוד",
  coach_brings: "המאמן מביא",
} as const;

export const timeOfDayLabels: Record<TimeOfDay, string> = {
  morning: "בוקר",
  noon: "צהריים",
  evening: "ערב",
  weekend: "סוף שבוע",
};

export const sortLabels: Record<SortKey, string> = {
  recommended: "מומלץ",
  price: "מחיר",
  rating: "דירוג",
};

export const cancellationLabels: Record<CancellationPolicy, string> = {
  flexible_24h: "ביטול חינם עד 24 שעות לפני",
  moderate_48h: "ביטול חינם עד 48 שעות לפני",
  strict_72h: "ביטול חינם עד 72 שעות לפני",
};

export const weekdayLabels = ["ראשון", "שני", "שלישי", "רביעי", "חמישי", "שישי", "שבת"] as const;

/** Labels for each filter key, used by "remove X" suggestions and chips. */
export const filterNameLabels = {
  format: "פורמט",
  maxPrice: "מחיר מקסימלי",
  equipment: "ציוד",
  city: "עיר",
  locationTypes: "סוג מקום",
  level: "רמה",
  audience: "קהל",
  times: "זמינות",
  minRating: "דירוג",
} as const;

export function formatPrice(n: number): string {
  // Hebrew convention: amount, then the sign. The no-break space keeps them together.
  return `${n.toLocaleString("he-IL")} ₪`;
}

export function pluralCoaches(n: number): string {
  return n === 1 ? "מאמן אחד" : `${n} מאמנים`;
}
