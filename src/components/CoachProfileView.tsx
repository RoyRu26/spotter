import { Flag, ImageIcon, LockKeyhole, PlayCircle } from "lucide-react";
import type { ReactNode } from "react";
import { BackButton } from "./BackButton";
import { CoachPhoto, NewMark, VerifiedBadge, accentVar } from "./CoachBits";
import {
  audienceLabels,
  cancellationLabels,
  equipmentLabels,
  formatLabels,
  levelLabels,
  locationTypeLabels,
} from "@/lib/labels";
import { priceFor } from "@/lib/search";
import type { CoachProfile, Format, Review, Sport } from "@/lib/types";

/** The format whose price is the cheapest: the one the hero numeral shows. */
function cheapestFormat(coach: CoachProfile): Format {
  return coach.formats.includes("group") && (coach.priceGroup ?? Infinity) <= (coach.pricePersonal ?? Infinity)
    ? "group"
    : "personal";
}

/**
 * The coach page as clients see it. "preview" is the coach's own view on
 * /coach: same page, without the back button and the booking bar.
 */
export function CoachProfileView({
  coach,
  reviews,
  sports,
  mode = "public",
}: {
  coach: CoachProfile;
  reviews: Review[];
  sports: Sport[];
  mode?: "public" | "preview";
}) {
  const preview = mode === "preview";
  const sportNames = coach.sportIds.map((sid) => sports.find((s) => s.id === sid)?.nameEn).filter(Boolean);
  const accent = accentVar(coach.accentColor);
  const heroPrice = priceFor(coach);
  const heroFormat = cheapestFormat(coach);

  return (
    // Wide screens: the hero holds still beside the details, like a driver card next to the spec sheet.
    <div className="flex flex-1 flex-col lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-start">
      {/* Hero: the coach's colour as the whole field, the price as the car number. */}
      <section
        className="relative flex min-h-[30rem] flex-col overflow-hidden px-4 pb-6 pt-3 text-white lg:sticky lg:top-16 lg:h-[calc(100dvh-4rem)] lg:min-h-[36rem] lg:px-10 lg:pb-10 lg:pt-6"
        style={{ background: accent }}
      >
        {coach.photo && (
          <>
            <CoachPhoto
              coach={{ ...coach, photo: coach.photo }}
              sizes="(min-width: 64rem) 42vw, 100vw"
              preload
              position="50% 15%"
              className="absolute! inset-0"
            />
            {/* Darkens the foot of the photo so the price and name stay readable. */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/85 via-black/35 via-45% to-transparent to-70%"
            />
          </>
        )}
        {/* Track lines carry on through the field, a shade lighter. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              "linear-gradient(rgb(255 255 255/.18),rgb(255 255 255/.18)),linear-gradient(rgb(255 255 255/.18),rgb(255 255 255/.18))",
            backgroundSize: "1px 100%,1px 100%",
            backgroundPosition: "33.333% 0,66.666% 0",
            backgroundRepeat: "no-repeat",
          }}
        />
        <div className="relative flex min-h-10 items-center justify-between">
          {preview ? <span /> : <BackButton className="border border-white/40 text-white hover:bg-white/10" />}
          {coach.certificateVerified && (
            <VerifiedBadge tone="onAccent" />
          )}
        </div>

        {heroPrice !== undefined && (
          <div className={coach.photo ? "relative mt-auto pb-5 pt-40" : "relative my-auto py-6 text-center"}>
            <p
              className={`display numeral-in tabular leading-[0.8] ${
                coach.photo ? "text-[7.5rem] lg:text-[9rem]" : "text-[11rem] lg:text-[13rem]"
              }`}
            >
              <span className={`currency me-1 align-top ${coach.photo ? "text-5xl" : "text-6xl"}`}>₪</span>
              {heroPrice}
            </p>
            <p className="mt-3 text-sm">
              per {formatLabels[heroFormat].toLowerCase()} session
            </p>
          </div>
        )}

        <div className="relative">
          <ul className="mb-3 flex flex-wrap gap-2" aria-label="Sports">
            {sportNames.map((n) => (
              <li key={n} className="bg-black/25 px-2.5 py-1 text-sm font-medium">
                {n}
              </li>
            ))}
          </ul>
          <h1 className="display text-7xl lg:text-8xl">{coach.name}</h1>
          <p className="mt-3 max-w-[34ch] text-lg leading-snug">{coach.headline}</p>
        </div>
      </section>

      <div className="flex flex-col lg:min-h-[calc(100dvh-4rem)]">
      {/* Stat stack on the track's thirds. */}
      <dl className="grid grid-cols-3 border-b border-line">
        <Stat value={String(coach.yearsExperience)} label="years of experience" />
        {coach.ratingCount > 0 ? (
          <Stat value={coach.ratingAvg.toFixed(1)} label={`rating, ${coach.ratingCount} reviews`} />
        ) : (
          <div className="flex flex-col justify-end px-4 py-5 lg:px-10 lg:py-8">
            <dt className="sr-only">Rating</dt>
            <dd>
              <NewMark />
            </dd>
          </div>
        )}
        <Stat value={String(coach.sessionMinutes)} label="minutes per session" />
      </dl>

      {/* Price tiles: solid in the coach's colour for the first, outlined for the second. */}
      <Section title="Price">
        <dl className="grid grid-cols-2 gap-3">
          {coach.formats.includes("personal") && coach.pricePersonal !== undefined && (
            <PriceTile
              label="Personal session"
              price={coach.pricePersonal}
              note={`${coach.sessionMinutes} minutes`}
              fill={accent}
            />
          )}
          {coach.formats.includes("group") && coach.priceGroup !== undefined && (
            <PriceTile
              label="Group session"
              price={coach.priceGroup}
              note={`per person, up to ${coach.groupCapacity} in a group`}
              fill={coach.formats.includes("personal") ? undefined : accent}
            />
          )}
        </dl>
      </Section>

      <Section title="Details">
        <dl className="divide-y divide-line border-y border-line">
          <Fact label="Location">
            {coach.city}
            {coach.area && <span className="block text-sm text-ink-2">{coach.area}</span>}
          </Fact>
          <Fact label="Where you train">{coach.locationTypes.map((t) => locationTypeLabels[t]).join(", ")}</Fact>
          <Fact label="Equipment">
            {equipmentLabels[coach.equipment]}
            {coach.equipmentNote && <span className="block text-sm text-ink-2">{coach.equipmentNote}</span>}
          </Fact>
          <Fact label="Level">{coach.levels.map((l) => levelLabels[l]).join(", ")}</Fact>
          <Fact label="Audience">{coach.audiences.map((a) => audienceLabels[a]).join(", ")}</Fact>
          <Fact label="Languages">{coach.languages.join(", ")}</Fact>
          <Fact label="Cancellation">{cancellationLabels[coach.cancellationPolicy]}</Fact>
        </dl>
      </Section>

      {coach.bio && (
        <Section title="About me">
          <p className="max-w-prose text-lg leading-relaxed text-ink">{coach.bio}</p>
        </Section>
      )}

      {(coach.galleryCount > 0 || coach.hasVideo) && (
        <Section title="Photos and video">
          <ul className="grid grid-cols-3 gap-1 lg:grid-cols-4" aria-label="Photo slots, empty in the demo data">
            {coach.hasVideo && (
              <li className="flex aspect-square flex-col items-center justify-center gap-1 bg-raised text-xs text-ink-3">
                <PlayCircle aria-hidden className="size-6" />
                Video
              </li>
            )}
            {Array.from({ length: coach.galleryCount }, (_, i) => (
              <li key={i} className="flex aspect-square items-center justify-center bg-raised text-ink-3">
                <ImageIcon aria-hidden className="size-5" />
              </li>
            ))}
          </ul>
        </Section>
      )}

      <Reviews coach={coach} reviews={reviews} />

      {!preview && (
      <section className="px-4 py-8 lg:px-10 lg:py-12">
        <p className="flex items-start gap-2 text-sm text-ink-2">
          <LockKeyhole aria-hidden className="mt-0.5 size-4 shrink-0" />
          The phone number and exact address are shown once the coach accepts your booking.
        </p>
        <button type="button" disabled title="Coming soon" className="mt-4 inline-flex items-center gap-1.5 text-sm text-ink-3">
          <Flag aria-hidden className="size-4" />
          Report this page (coming soon)
        </button>
      </section>
      )}

      {preview ? (
        <div className="mt-auto pb-10" />
      ) : (
      <div className="sticky bottom-0 z-20 mt-auto flex items-center gap-4 border-t border-line bg-canvas px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:px-10 lg:py-4">
        {heroPrice !== undefined && (
          <p className="leading-none">
            <span className="currency me-0.5 align-top text-lg text-ink-2">₪</span>
            <span className="display tabular text-4xl text-ink">{heroPrice}</span>
            <span className="mt-1 block text-xs text-ink-3">per {formatLabels[heroFormat].toLowerCase()} session</span>
          </p>
        )}
        <button
          type="button"
          disabled
          aria-describedby="booking-soon"
          className="flex min-h-12 flex-1 flex-col items-center justify-center border-2 border-signal px-4 py-1 font-semibold leading-tight text-signal disabled:cursor-not-allowed"
        >
          Request a booking
          <span id="booking-soon" className="text-xs font-normal">
            Coming soon
          </span>
        </button>
      </div>
      )}
      </div>
    </div>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex flex-col-reverse justify-end px-4 py-5 lg:px-10 lg:py-8">
      <dt className="mt-1.5 text-xs text-ink-2">{label}</dt>
      <dd className="display tabular text-6xl text-ink lg:text-8xl">{value}</dd>
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="px-4 pt-10 lg:px-10 lg:pt-14">
      <h2 className="display mb-4 text-4xl text-ink lg:mb-6 lg:text-6xl">{title}</h2>
      {children}
    </section>
  );
}

function PriceTile({ label, price, note, fill }: { label: string; price: number; note: string; fill?: string }) {
  // Filled in the coach's colour, or outlined on the track. A lone tile spans the row.
  return (
    <div
      className={`flex flex-col p-4 only:col-span-2 lg:p-6 ${fill ? "text-white" : "border border-line-strong text-ink"}`}
      style={fill ? { background: fill } : undefined}
    >
      <dt className="text-sm">{label}</dt>
      <dd className="display tabular mt-3 text-7xl lg:text-8xl">
        <span className="currency me-0.5 align-top text-3xl">₪</span>
        {price}
      </dd>
      <dd className={`mt-2 text-xs ${fill ? "text-white" : "text-ink-2"}`}>{note}</dd>
    </div>
  );
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[7rem_1fr] gap-3 py-3 lg:grid-cols-[10rem_1fr] lg:py-4">
      <dt className="text-sm text-ink-3">{label}</dt>
      <dd className="text-ink">{children}</dd>
    </div>
  );
}

const dateFmt = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric" });

function Reviews({ coach, reviews }: { coach: CoachProfile; reviews: Review[] }) {
  return (
    <Section title="Reviews">
      {reviews.length === 0 ? (
        <p className="text-ink-2">No reviews for {coach.name} yet. Reviews can only be written after a session has taken place.</p>
      ) : (
        <>
          <p className="mb-2 text-sm text-ink-2">Every review was written by a client after a session that took place.</p>
          <ul className="divide-y divide-line border-y border-line">
            {reviews.map((r) => (
              <li key={r.id} className="py-4">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="font-semibold text-ink">{r.clientName}</span>
                  <span className="text-xs text-ink-3">{dateFmt.format(new Date(r.createdAt))}</span>
                </div>
                <Stars n={r.stars} />
                {r.text && <p className="mt-2 leading-relaxed text-ink">{r.text}</p>}
                {r.coachReply && (
                  <div className="mt-3 bg-raised px-3 py-2.5 text-sm">
                    <span className="font-semibold text-ink">Coach&rsquo;s reply: </span>
                    <span className="text-ink-2">{r.coachReply}</span>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
    </Section>
  );
}

/** Five squares, filled in signal blue: the rating in Spotter's own marker. */
function Stars({ n }: { n: number }) {
  return (
    <span className="mt-1.5 flex gap-1" role="img" aria-label={`${n} out of 5`}>
      {Array.from({ length: 5 }, (_, i) => (
        <span key={i} aria-hidden className={`size-2.5 ${i < n ? "bg-signal" : "bg-line-strong"}`} />
      ))}
    </span>
  );
}
