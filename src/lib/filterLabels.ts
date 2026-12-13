import {
  audienceLabels,
  equipmentFilterLabels,
  formatLabels,
  formatPrice,
  genderFilterLabels,
  levelLabels,
  locationTypeLabels,
  timeOfDayLabels,
} from "./labels";
import type { OptionalFilterKey } from "./search";
import type { SearchFilters } from "./types";

/** Short label for an active filter, as shown on its chip. */
export function describeFilter(key: OptionalFilterKey, f: SearchFilters): string {
  switch (key) {
    case "format":
      return f.format ? formatLabels[f.format] : "";
    case "gender":
      return f.gender ? genderFilterLabels[f.gender] : "";
    case "maxPrice":
      return f.maxPrice !== undefined ? `Up to ${formatPrice(f.maxPrice)}` : "";
    case "equipment":
      return f.equipment ? equipmentFilterLabels[f.equipment] : "";
    case "city":
      return f.city ?? "";
    case "locationTypes":
      return (f.locationTypes ?? []).map((t) => locationTypeLabels[t]).join(", ");
    case "level":
      return f.level ? levelLabels[f.level] : "";
    case "audience":
      return f.audience ? audienceLabels[f.audience] : "";
    case "times":
      return (f.times ?? []).map((t) => timeOfDayLabels[t]).join(", ");
    case "minRating":
      return "Rated 4+";
  }
}
