import Link from "next/link";
import { formatLabels } from "@/lib/labels";
import { priceFor } from "@/lib/search";
import type { CoachProfile, Format } from "@/lib/types";
import { Plate, Rating } from "./CoachBits";

/** Names the format the shown price belongs to: the filtered one, or the cheapest offered. */
function priceNote(coach: CoachProfile, format?: Format) {
  if (format) return `per ${formatLabels[format].toLowerCase()} session`;
  const cheapest: Format =
    coach.formats.includes("group") && (coach.priceGroup ?? Infinity) <= (coach.pricePersonal ?? Infinity)
      ? "group"
      : "personal";
  return `per ${formatLabels[cheapest].toLowerCase()} session`;
}

/** One position on the starting grid: rank, plate, coach, price. */
export function CoachRow({
  coach,
  position,
  sportNames,
  format,
}: {
  coach: CoachProfile;
  position: number;
  sportNames: string;
  format?: Format;
}) {
  const price = priceFor(coach, format);
  return (
    <Link
      href={`/coaches/${coach.id}`}
      className="group grid grid-cols-[1.75rem_3.5rem_1fr_auto] items-center gap-3 px-4 py-4 transition-colors hover:bg-raised focus-visible:bg-raised lg:grid-cols-[3rem_4.5rem_minmax(0,1fr)_8rem_8rem_9rem] lg:gap-6 lg:px-8 lg:py-5"
    >
      <span aria-label={`Position ${position}`} className="display tabular text-4xl text-ink-3 group-hover:text-ink lg:text-6xl">
        {position}
      </span>
      <Plate coach={coach} className="lg:size-[4.5rem] lg:text-5xl" />
      <div className="min-w-0">
        <h3 className="display pt-1 text-2xl leading-none text-ink lg:truncate lg:text-4xl">{coach.name}</h3>
        {/* Phone: sport and city under the name. Wide screens give them their own columns. */}
        <p className="mt-1 flex flex-wrap gap-x-3 text-sm text-ink-2 lg:hidden">
          <span>{sportNames}</span>
          <span className="text-ink-3">{coach.city}</span>
        </p>
        <div className="mt-1.5">
          <Rating coach={coach} />
        </div>
      </div>
      <span className="hidden text-ink-2 lg:block">{sportNames}</span>
      <span className="hidden text-ink-2 lg:block">{coach.city}</span>
      {price !== undefined ? (
        <div className="text-end">
          <p className="display tabular text-4xl text-ink lg:text-6xl">
            <span className="currency me-0.5 align-top text-xl text-ink-2 lg:text-2xl">₪</span>
            {price}
          </p>
          <p className="mt-1 text-xs text-ink-3">{priceNote(coach, format)}</p>
        </div>
      ) : (
        <span />
      )}
    </Link>
  );
}
