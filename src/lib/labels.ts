// English display labels for every enum value. Kept in one place so another
// locale (Hebrew) can be added later without touching components.

import type {
  Audience,
  CancellationPolicy,
  EquipmentProvider,
  Format,
  Gender,
  Level,
  LocationType,
  SortKey,
  TimeOfDay,
} from "./types";

export const formatLabels: Record<Format, string> = {
  personal: "Personal",
  group: "Group",
};

export const genderLabels: Record<Gender, string> = {
  female: "Woman",
  male: "Man",
};

/** Chip text for the coach gender filter. */
export const genderFilterLabels: Record<Gender, string> = {
  female: "Female coach",
  male: "Male coach",
};

export const levelLabels: Record<Level, string> = {
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced",
};

export const audienceLabels: Record<Audience, string> = {
  adults: "Adults",
  teens: "Teens",
  kids: "Kids",
};

export const locationTypeLabels: Record<LocationType, string> = {
  coach_place: "At the coach's place",
  client_home: "At my home",
  outdoors: "Outdoors",
  online: "Online",
};

export const equipmentLabels: Record<EquipmentProvider, string> = {
  coach: "Coach brings the equipment",
  client: "Bring your own equipment",
};

export const equipmentFilterLabels = {
  has_own: "I have my own",
  coach_brings: "Coach brings it",
} as const;

export const timeOfDayLabels: Record<TimeOfDay, string> = {
  morning: "Morning",
  noon: "Midday",
  evening: "Evening",
  weekend: "Weekend",
};

export const sortLabels: Record<SortKey, string> = {
  recommended: "Recommended",
  price: "Price",
  rating: "Rating",
};

export const cancellationLabels: Record<CancellationPolicy, string> = {
  flexible_24h: "Free cancellation up to 24 hours before",
  moderate_48h: "Free cancellation up to 48 hours before",
  strict_72h: "Free cancellation up to 72 hours before",
};

export const weekdayLabels = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] as const;

/** Labels for each filter key, used by "remove X" suggestions and chips. */
export const filterNameLabels = {
  format: "format",
  gender: "coach gender",
  maxPrice: "max price",
  equipment: "equipment",
  city: "city",
  locationTypes: "place",
  level: "level",
  audience: "audience",
  times: "availability",
  minRating: "rating",
} as const;

export function formatPrice(n: number): string {
  return `₪${n.toLocaleString("en-US")}`;
}

export function pluralCoaches(n: number): string {
  return n === 1 ? "1 coach" : `${n} coaches`;
}
