import { BadgeCheck, Star } from "lucide-react";
import type { AccentColor, CoachProfile } from "@/lib/types";

export const accentVar = (c: AccentColor) => `var(--${c})`;

function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join("");
}

/** Initials on the coach's accent color. Stands in for the profile photo in demo data. */
export function Avatar({ coach, size = "md" }: { coach: CoachProfile; size?: "md" | "lg" }) {
  const box = size === "lg" ? "size-20 text-2xl" : "size-14 text-lg";
  return (
    <span
      aria-hidden
      className={`${box} inline-flex shrink-0 items-center justify-center rounded-full font-semibold text-white`}
      style={{ background: accentVar(coach.accentColor) }}
    >
      {initials(coach.name)}
    </span>
  );
}

/** Rating with count, or "חדש ב־Spotter" for a coach with no reviews (never "0"). */
export function Rating({ coach, size = "sm" }: { coach: CoachProfile; size?: "sm" | "lg" }) {
  if (coach.ratingCount === 0) {
    return (
      <span className="inline-flex items-center rounded-full bg-sunken px-2 py-0.5 text-xs font-medium text-ink">
        חדש ב־Spotter
      </span>
    );
  }
  const text = size === "lg" ? "text-base" : "text-sm";
  return (
    <span
      className={`tabular inline-flex items-center gap-1 ${text}`}
      aria-label={`דירוג ${coach.ratingAvg} מתוך 5, ${coach.ratingCount} ביקורות`}
    >
      <Star aria-hidden className="size-4 fill-star text-star" />
      <span className="font-semibold text-ink">{coach.ratingAvg.toFixed(1)}</span>
      <span className="text-ink-3">({coach.ratingCount})</span>
    </span>
  );
}

export function VerifiedBadge() {
  return (
    <span className="inline-flex items-center gap-1 text-xs font-medium text-ink-2">
      <BadgeCheck aria-hidden className="size-4" style={{ color: "var(--accent-2)" }} />
      תעודה נבדקה
    </span>
  );
}
