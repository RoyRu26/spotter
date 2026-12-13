import { BadgeCheck, Star } from "lucide-react";
import Image from "next/image";
import type { AccentColor, CoachProfile } from "@/lib/types";

export const accentVar = (c: AccentColor) => `var(--${c})`;

function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join("");
}

/**
 * The coach's photo in black and white, washed in their accent: the colour
 * keeps each coach recognisable and stops the portraits fighting the page.
 */
export function CoachPhoto({
  coach,
  sizes,
  preload = false,
  className = "",
  position = "50% 22%",
}: {
  coach: CoachProfile & { photo: string };
  sizes: string;
  preload?: boolean;
  className?: string;
  position?: string;
}) {
  return (
    <span aria-hidden className={`relative block overflow-hidden ${className}`} style={{ background: accentVar(coach.accentColor) }}>
      <Image
        src={coach.photo}
        alt=""
        fill
        sizes={sizes}
        preload={preload}
        className="object-cover grayscale contrast-[1.1]"
        style={{ objectPosition: position }}
      />
      <span className="absolute inset-0 mix-blend-color" style={{ background: accentVar(coach.accentColor) }} />
    </span>
  );
}

/** Number-plate tile: the photo, or initials on the coach's accent when there is none. */
export function Plate({
  coach,
  size = "md",
  className = "",
}: {
  coach: CoachProfile;
  size?: "md" | "lg";
  className?: string;
}) {
  const box = size === "lg" ? "size-24 text-6xl" : "size-14 text-4xl";
  if (coach.photo) {
    return (
      <CoachPhoto
        coach={{ ...coach, photo: coach.photo }}
        sizes={size === "lg" ? "96px" : "(min-width: 64rem) 80px, 56px"}
        className={`${box} ${className} shrink-0`}
      />
    );
  }
  return (
    <span
      aria-hidden
      className={`display ${box} ${className} inline-flex shrink-0 items-center justify-center pt-1 text-white`}
      style={{ background: accentVar(coach.accentColor) }}
    >
      {initials(coach.name)}
    </span>
  );
}

/** The blue square: Spotter's one marker, used for "new" and for what's selected. */
export function NewMark() {
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-sm font-medium text-ink">
      <span aria-hidden className="size-2.5 bg-signal" />
      New on Spotter
    </span>
  );
}

/** Rating with count, or the "new" mark for a coach with no reviews (never "0"). */
export function Rating({ coach }: { coach: CoachProfile }) {
  if (coach.ratingCount === 0) return <NewMark />;
  return (
    <span
      className="tabular inline-flex items-center gap-1 text-sm"
      aria-label={`Rated ${coach.ratingAvg} out of 5, ${coach.ratingCount} reviews`}
    >
      <Star aria-hidden className="size-3.5 fill-signal text-signal" />
      <span className="font-semibold text-ink">{coach.ratingAvg.toFixed(1)}</span>
      <span className="text-ink-3">({coach.ratingCount})</span>
    </span>
  );
}

export function VerifiedBadge({ tone = "default" }: { tone?: "default" | "onAccent" }) {
  return (
    <span className={`inline-flex items-center gap-1.5 text-sm ${tone === "onAccent" ? "text-white" : "text-ink-2"}`}>
      <BadgeCheck aria-hidden className={`size-4 ${tone === "onAccent" ? "text-white" : "text-ink"}`} />
      Verified certificate
    </span>
  );
}
