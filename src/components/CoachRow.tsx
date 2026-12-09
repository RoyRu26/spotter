import Link from "next/link";
import { formatLabels, formatPrice } from "@/lib/labels";
import { priceFor } from "@/lib/search";
import type { CoachProfile, Format } from "@/lib/types";
import { Avatar, Rating } from "./CoachBits";

function priceLine(coach: CoachProfile, format?: Format) {
  const price = priceFor(coach, format);
  if (price === undefined) return null;
  if (format) return { amount: formatPrice(price), note: `לאימון ${formatLabels[format]}` };
  if (coach.formats.length > 1) return { amount: `החל מ־${formatPrice(price)}`, note: "לאימון" };
  return { amount: formatPrice(price), note: `לאימון ${formatLabels[coach.formats[0]]}` };
}

export function CoachRow({
  coach,
  sportNames,
  format,
}: {
  coach: CoachProfile;
  sportNames: string;
  format?: Format;
}) {
  const price = priceLine(coach, format);
  return (
    <Link
      href={`/coaches/${coach.id}`}
      className="flex gap-3 px-4 py-4 transition-colors hover:bg-sunken/60 focus-visible:bg-sunken/60"
    >
      <Avatar coach={coach} />
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="truncate font-semibold text-ink">{coach.name}</h3>
          {price && (
            <span className="tabular shrink-0 font-semibold text-ink">{price.amount}</span>
          )}
        </div>
        <div className="flex items-baseline justify-between gap-3 text-sm text-ink-2">
          <span className="truncate">
            {sportNames} · {coach.city}
          </span>
          {price && <span className="shrink-0 text-xs text-ink-3">{price.note}</span>}
        </div>
        <p className="mt-1 line-clamp-2 text-sm text-ink-2">{coach.headline}</p>
        <div className="mt-2">
          <Rating coach={coach} />
        </div>
      </div>
    </Link>
  );
}
