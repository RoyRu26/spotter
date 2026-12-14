import { SportIcon } from "@/components/SportIcon";
import Link from "next/link";
import type { CSSProperties } from "react";
import { Plate, Rating } from "@/components/CoachBits";
import { HeadlinePulse } from "@/components/HeadlinePulse";
import { countCoaches, listCities, listCoachIds, listSports, searchCoaches } from "@/lib/coaches";
import { searchHref } from "@/lib/filters";
import { pluralCoaches } from "@/lib/labels";
import { priceFor } from "@/lib/search";

export const metadata = {
  title: "Spotter · Start any sport with the right coach",
};

const steps = [
  {
    title: "Pick a sport",
    body: "Then filter by what matters to you: price, city, level, free hours and who brings the equipment.",
  },
  {
    title: "Compare coaches",
    body: "Price for every type of session, years of experience, and reviews that can only be written after a real session.",
  },
  {
    title: "Request a booking",
    body: "The coach has 24 hours to accept. Only then are the phone number and address shared.",
  },
];

// Enough cells to cover the hero at every width; the overflow is clipped.
const HERO_CELLS = 192;
// A cell lights up the instant the cursor enters and fades out slowly: a trail.
const CELL = "aspect-square bg-canvas transition-colors duration-1000 hover:bg-signal/35 hover:duration-0";
// Lights out at 200 + 5 × 90 + 150 ms (see .start-light); the headline goes then.
const LIGHTS_OUT = 800;

export default async function Home() {
  const [sports, cities, coachIds] = await Promise.all([listSports(), listCities(), listCoachIds()]);
  const counts = await Promise.all(sports.map((s) => countCoaches({ sport: s.id })));
  // The top recommended coach in each of the first four sports.
  const lineup = (await Promise.all(sports.slice(0, 4).map((s) => searchCoaches({ sport: s.id }))))
    .map((r) => r[0])
    .filter(Boolean);

  return (
    <main className="flex flex-1 flex-col">
      {/* Hero: the track grid itself. Lines light up around the cursor; cells light up as it passes. */}
      <section className="relative isolate overflow-hidden">
        <div
          aria-hidden
          id="hero-grid"
          className="glow-grid absolute inset-0 grid grid-cols-5 content-start gap-px sm:grid-cols-6 lg:grid-cols-16"
        >
          {/* The start lights sit in row 2, columns 1-5 (from the right); the other cells flow around them. */}
          {Array.from({ length: 5 }, (_, i) => (
            <span
              key={`light-${i}`}
              className={`start-light row-start-2 ${CELL}`}
              style={{ gridColumnStart: i + 1, "--i": i } as CSSProperties}
            />
          ))}
          {Array.from({ length: HERO_CELLS - 5 }, (_, i) => (
            <span key={i} className={CELL} />
          ))}
        </div>
        {/* Random cells behind the headline pulse blue as it rises. */}
        <HeadlinePulse grid="hero-grid" headline="hero-headline" at={LIGHTS_OUT} />

        <div className="pointer-events-none relative flex min-h-[calc(100dvh-6.5rem)] flex-col justify-end px-4 pb-10 pt-28 lg:min-h-[calc(100dvh-5.75rem)] lg:px-10 lg:pb-16">
          <h1 id="hero-headline" className="display text-[3.75rem] leading-[0.9] text-ink sm:text-[5rem] lg:text-[8.5rem]">
            <span className="rise block" style={{ "--delay": `${LIGHTS_OUT}ms` } as CSSProperties}>
              Start any sport.
            </span>
            <span className="rise block" style={{ "--delay": `${LIGHTS_OUT + 100}ms` } as CSSProperties}>
              With the right coach.
            </span>
          </h1>
          <p className="mt-6 max-w-[34ch] bg-canvas text-lg leading-snug text-ink-2 lg:mt-8 lg:text-xl">
            Compare personal and group coaches by price, location and level, and see who works with beginners.
          </p>
          <div className="pointer-events-auto mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
            <Link
              href="/search"
              className="inline-flex min-h-14 items-center bg-signal px-8 text-lg font-semibold text-on-signal hover:brightness-110"
            >
              Pick a sport
            </Link>
            <a href="#how" className="bg-canvas text-ink-2 underline hover:text-ink">
              How it works
            </a>
          </div>
        </div>
      </section>

      {/* Sports: grid slots. Hover fills the slot, the lines stay lit. */}
      <section aria-labelledby="sports-heading" className="border-t border-line">
        <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2 px-4 pb-6 pt-12 lg:px-10 lg:pb-10 lg:pt-20">
          <h2 id="sports-heading" className="display text-6xl text-ink lg:text-8xl">
            {sports.length} sports
          </h2>
          <p className="tabular text-ink-2 lg:text-lg">
            {pluralCoaches(coachIds.length)} in {cities.length} cities around Tel Aviv
          </p>
        </header>
        <ul className="glow-grid grid grid-cols-2 gap-px border-y border-line lg:grid-cols-3">
          {sports.map((s, i) => (
            // The lead sport takes the whole first row, which also keeps the grid full.
            <li key={s.id} className="bg-canvas first:col-span-2 lg:first:col-span-3">
              <Link
                href={searchHref({ sport: s.id })}
                className="group flex min-h-40 flex-col justify-between gap-6 p-4 transition-colors duration-500 hover:bg-raised hover:duration-0 lg:min-h-64 lg:p-8"
              >
                <span className="flex items-center justify-between gap-2">
                  <SportIcon sport={s.id} className="size-7 shrink-0 text-ink-2 group-hover:text-ink lg:size-10" />
                  <span className="tabular text-sm text-ink-3 group-hover:text-ink">{pluralCoaches(counts[i])}</span>
                </span>
                <span>
                  <span className="display block text-[clamp(2rem,10vw,3.75rem)] text-ink lg:text-[clamp(3rem,5.5vw,6rem)]">{s.nameEn}</span>
                  {s.detailEn && <span className="mt-2 block text-ink-2 lg:text-lg">{s.detailEn}</span>}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* A real sequence, so it is numbered. */}
      <section id="how" aria-labelledby="how-heading" className="scroll-mt-20">
        <h2 id="how-heading" className="display px-4 pb-6 pt-16 text-6xl text-ink lg:px-10 lg:pb-10 lg:pt-24 lg:text-8xl">
          How it works
        </h2>
        <ol className="glow-grid grid gap-px border-y border-line lg:grid-cols-3">
          {steps.map((step, i) => (
            <li key={step.title} className="flex flex-col gap-4 bg-canvas p-4 pb-8 lg:p-8 lg:pb-12">
              <span aria-hidden className="display tabular text-8xl text-ink-3 lg:text-[9rem]">
                {i + 1}
              </span>
              <h3 className="display text-4xl text-ink lg:text-5xl">{step.title}</h3>
              <p className="max-w-[38ch] leading-relaxed text-ink-2">{step.body}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* The lineup: one coach from each of four sports. */}
      <section aria-labelledby="lineup-heading">
        <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2 px-4 pb-6 pt-16 lg:px-10 lg:pb-10 lg:pt-24">
          <h2 id="lineup-heading" className="display text-6xl text-ink lg:text-8xl">
            On the grid
          </h2>
          <p className="text-ink-2 lg:text-lg">The top recommended coach in each sport</p>
        </header>
        <ul className="glow-grid grid grid-cols-2 gap-px border-y border-line lg:grid-cols-4">
          {lineup.map((c) => {
            const price = priceFor(c);
            const sport = sports.find((s) => s.id === c.sportIds[0]);
            return (
              <li key={c.id} className="bg-canvas">
                <Link
                  href={`/coaches/${c.id}`}
                  className="group flex h-full flex-col gap-4 p-4 transition-colors duration-500 hover:bg-raised hover:duration-0 lg:p-8"
                >
                  <Plate coach={c} className="lg:size-20 lg:text-6xl" />
                  <span>
                    <span className="display block pt-1 text-4xl text-ink lg:text-5xl">{c.name}</span>
                    <span className="mt-1 block text-sm text-ink-2 group-hover:text-ink">
                      {sport?.nameEn}, {c.city}
                    </span>
                  </span>
                  <Rating coach={c} />
                  {price !== undefined && (
                    <span className="display tabular mt-auto pt-4 text-6xl text-ink lg:text-7xl">
                      <span className="currency me-0.5 align-top text-2xl text-ink-2 group-hover:text-ink">₪</span>
                      {price}
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Finish line: the whole slot is the button. */}
      <section className="glow-grid mt-16 grid gap-px border-y border-line lg:mt-24">
        <Link
          href="/search"
          className="group flex min-h-56 flex-col justify-end gap-3 bg-canvas p-4 transition-colors duration-500 hover:bg-raised hover:duration-0 lg:min-h-80 lg:p-10"
        >
          <span className="text-ink-2 group-hover:text-ink lg:text-lg">Ready?</span>
          <span className="display text-7xl text-ink lg:text-[10rem]">Pick a sport</span>
        </Link>
      </section>

      <p className="px-4 py-8 text-sm text-ink-3 lg:px-10">
        Are you a coach?{" "}
        <Link href="/sign-in?as=coach" className="font-medium text-ink-2 underline hover:text-ink">
          Coach sign-in
        </Link>
      </p>
    </main>
  );
}
