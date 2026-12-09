import { Flag, ImageIcon, LockKeyhole, PlayCircle } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { BackButton } from "@/components/BackButton";
import { Avatar, Rating, VerifiedBadge, accentVar } from "@/components/CoachBits";
import { getCoach, getReviews, listCoachIds, listSports } from "@/lib/coaches";
import {
  audienceLabels,
  cancellationLabels,
  equipmentLabels,
  formatPrice,
  levelLabels,
  locationTypeLabels,
} from "@/lib/labels";
import { priceFor } from "@/lib/search";
import type { CoachProfile, Review } from "@/lib/types";

export async function generateStaticParams() {
  return (await listCoachIds()).map((id) => ({ id }));
}

export async function generateMetadata({ params }: PageProps<"/coaches/[id]">): Promise<Metadata> {
  const coach = await getCoach((await params).id);
  return { title: coach ? `${coach.name} · Spotter` : "מאמן לא נמצא · Spotter" };
}

// The page itself is a static shell; the coach-specific part reads `params`
// inside Suspense, so navigation to any coach is instant (Next 16 cache components).
export default function CoachPage({ params }: PageProps<"/coaches/[id]">) {
  return (
    <main className="flex flex-1 flex-col">
      <Suspense fallback={<CoachSkeleton />}>
        <CoachDetails params={params} />
      </Suspense>
    </main>
  );
}

function CoachSkeleton() {
  return (
    <div aria-hidden className="animate-pulse">
      <div className="h-32 bg-sunken" />
      <div className="bg-surface px-4 pb-5">
        <div className="-mt-10 mb-3 size-20 rounded-full bg-line ring-4 ring-surface" />
        <div className="h-6 w-1/2 rounded bg-sunken" />
        <div className="mt-2 h-4 w-3/4 rounded bg-sunken" />
      </div>
    </div>
  );
}

async function CoachDetails({ params }: { params: PageProps<"/coaches/[id]">["params"] }) {
  const { id } = await params;
  const coach = await getCoach(id);
  if (!coach) notFound();

  const [reviews, sports] = await Promise.all([getReviews(coach.id), listSports()]);
  const sportNames = coach.sportIds.map((sid) => sports.find((s) => s.id === sid)?.nameHe).filter(Boolean);
  const accent = accentVar(coach.accentColor);
  const fromPrice = priceFor(coach);

  return (
    <>
      {/* Cover: the coach picks a cover image and accent color; demo data has neither image, so the accent band stands in. */}
      <div className="relative h-32" style={{ background: accent }}>
        <BackButton className="absolute inset-s-3 top-3 bg-white/90 text-ink hover:bg-white" />
      </div>

      <section className="bg-surface px-4 pb-5">
        <div className="-mt-10 mb-3 flex items-end justify-between gap-3">
          <span className="relative rounded-full ring-4 ring-surface">
            <Avatar coach={coach} size="lg" />
          </span>
          <Rating coach={coach} size="lg" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-ink">{coach.name}</h1>
        <p className="mt-1 text-ink-2">{coach.headline}</p>
        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
          {sportNames.map((n) => (
            <span
              key={n}
              className="rounded-full px-2.5 py-0.5 text-sm font-medium"
              style={{ color: accent, background: `color-mix(in srgb, ${accent} 10%, white)` }}
            >
              {n}
            </span>
          ))}
          {coach.certificateVerified && <VerifiedBadge />}
        </div>
      </section>

      <Section title="מחיר ופורמט">
        <dl className="grid grid-cols-2 gap-3">
          {coach.formats.includes("personal") && coach.pricePersonal !== undefined && (
            <PriceTile label="אימון אישי" price={coach.pricePersonal} note={`${coach.sessionMinutes} דקות`} />
          )}
          {coach.formats.includes("group") && coach.priceGroup !== undefined && (
            <PriceTile
              label="אימון קבוצתי"
              price={coach.priceGroup}
              note={`למשתתף · עד ${coach.groupCapacity} משתתפים`}
            />
          )}
        </dl>
      </Section>

      <Section title="פרטים">
        <dl className="divide-y divide-line">
          <Fact label="ניסיון">{coach.yearsExperience} שנים</Fact>
          <Fact label="מיקום">
            {coach.city}
            {coach.area ? `, ${coach.area}` : ""}
          </Fact>
          <Fact label="איפה מתאמנים">{coach.locationTypes.map((t) => locationTypeLabels[t]).join(", ")}</Fact>
          <Fact label="ציוד">
            {equipmentLabels[coach.equipment]}
            {coach.equipmentNote && <span className="block text-sm text-ink-2">{coach.equipmentNote}</span>}
          </Fact>
          <Fact label="רמה">{coach.levels.map((l) => levelLabels[l]).join(", ")}</Fact>
          <Fact label="קהל">{coach.audiences.map((a) => audienceLabels[a]).join(", ")}</Fact>
          <Fact label="שפות">{coach.languages.join(", ")}</Fact>
          <Fact label="ביטול">{cancellationLabels[coach.cancellationPolicy]}</Fact>
        </dl>
      </Section>

      {coach.bio && (
        <Section title="קצת עליי">
          <p className="max-w-prose leading-relaxed text-ink">{coach.bio}</p>
        </Section>
      )}

      {(coach.galleryCount > 0 || coach.hasVideo) && (
        <Section title="תמונות וסרטון">
          <ul className="grid grid-cols-3 gap-2" aria-label="מקומות לתמונות, ריקים בנתוני הדמה">
            {coach.hasVideo && (
              <li className="flex aspect-square flex-col items-center justify-center gap-1 rounded-lg bg-sunken text-xs text-ink-3">
                <PlayCircle aria-hidden className="size-6" />
                סרטון
              </li>
            )}
            {Array.from({ length: coach.galleryCount }, (_, i) => (
              <li
                key={i}
                className="flex aspect-square items-center justify-center rounded-lg bg-sunken text-ink-3"
              >
                <ImageIcon aria-hidden className="size-5" />
              </li>
            ))}
          </ul>
        </Section>
      )}

      <Reviews coach={coach} reviews={reviews} />

      <Section>
        <p className="flex items-start gap-2 text-sm text-ink-2">
          <LockKeyhole aria-hidden className="mt-0.5 size-4 shrink-0" />
          הטלפון והכתובת המדויקת יוצגו אחרי שהמאמן יאשר את ההזמנה.
        </p>
        <button
          type="button"
          disabled
          title="בקרוב"
          className="mt-4 inline-flex items-center gap-1.5 text-sm text-ink-3"
        >
          <Flag aria-hidden className="size-4" />
          דיווח על הדף (בקרוב)
        </button>
      </Section>

      <div className="sticky bottom-0 z-20 mt-auto flex items-center gap-4 border-t border-line bg-surface px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        {fromPrice !== undefined && (
          <p className="tabular leading-tight">
            <span className="block text-xs text-ink-3">{coach.formats.length > 1 ? "החל מ־" : "לאימון"}</span>
            <span className="text-lg font-bold text-ink">{formatPrice(fromPrice)}</span>
          </p>
        )}
        <button
          type="button"
          disabled
          aria-describedby="booking-soon"
          className="min-h-12 flex-1 rounded-full px-5 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
          style={{ background: accent }}
        >
          בקשת הזמנה
          <span id="booking-soon" className="ms-2 text-sm font-normal">
            (בקרוב)
          </span>
        </button>
      </div>
    </>
  );
}

function Section({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <section className="mt-2 bg-surface px-4 py-5">
      {title && <h2 className="mb-3 text-lg font-semibold text-ink">{title}</h2>}
      {children}
    </section>
  );
}

function PriceTile({ label, price, note }: { label: string; price: number; note: string }) {
  return (
    <div className="rounded-xl border border-line p-3">
      <dt className="text-sm text-ink-2">{label}</dt>
      <dd className="tabular text-xl font-bold text-ink">{formatPrice(price)}</dd>
      <dd className="text-xs text-ink-3">{note}</dd>
    </div>
  );
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[6.5rem_1fr] gap-3 py-2.5">
      <dt className="text-sm text-ink-3">{label}</dt>
      <dd className="text-ink">{children}</dd>
    </div>
  );
}

const dateFmt = new Intl.DateTimeFormat("he-IL", { month: "long", year: "numeric" });

function Reviews({ coach, reviews }: { coach: CoachProfile; reviews: Review[] }) {
  return (
    <Section title="ביקורות">
      {reviews.length === 0 ? (
        <p className="text-ink-2">
          עוד אין ביקורות על {coach.name}. ביקורות נכתבות רק אחרי אימון שהתקיים.
        </p>
      ) : (
        <>
          <p className="mb-3 text-sm text-ink-2">
            כל הביקורות נכתבו על ידי מתאמנים אחרי אימון שהתקיים.
          </p>
          <ul className="divide-y divide-line">
            {reviews.map((r) => (
              <li key={r.id} className="py-3">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="font-medium text-ink">{r.clientName}</span>
                  <span className="text-xs text-ink-3">{dateFmt.format(new Date(r.createdAt))}</span>
                </div>
                <Stars n={r.stars} />
                {r.text && <p className="mt-1 text-ink">{r.text}</p>}
                {r.coachReply && (
                  <div className="mt-2 rounded-lg bg-sunken px-3 py-2 text-sm">
                    <span className="font-medium text-ink">תגובת המאמן: </span>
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

function Stars({ n }: { n: number }) {
  return (
    <span className="mt-0.5 flex text-star" role="img" aria-label={`${n} מתוך 5 כוכבים`}>
      {Array.from({ length: 5 }, (_, i) => (
        <svg key={i} viewBox="0 0 24 24" className="size-3.5" aria-hidden>
          <path
            d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.5L12 17.3l-5.9 3.2 1.3-6.5L2.5 9.4l6.6-.8z"
            fill={i < n ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
      ))}
    </span>
  );
}
