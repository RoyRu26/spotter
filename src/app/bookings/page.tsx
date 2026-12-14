import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { BookingCard } from "@/components/BookingCard";
import { BookingSection, Notice } from "@/components/BookingList";
import { canReview } from "@/lib/bookingRules";
import { bookingsForClient, requestNow } from "@/lib/bookings";
import { clientName } from "@/lib/coaches";
import { coaches } from "@/lib/data/coaches";
import { getSession } from "@/lib/session";

export const metadata = { title: "My bookings · Spotter" };

export default function BookingsPage({ searchParams }: PageProps<"/bookings">) {
  return (
    <main className="flex flex-1 flex-col">
      <h1 className="display px-4 pb-6 pt-8 text-7xl text-ink lg:px-10 lg:pt-14 lg:text-8xl">My bookings</h1>
      <Suspense fallback={<div aria-hidden className="h-64 animate-pulse border-t border-line bg-raised" />}>
        <Bookings searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Bookings({ searchParams }: { searchParams: PageProps<"/bookings">["searchParams"] }) {
  const session = await getSession();
  if (session?.role === "coach") redirect("/coach/bookings");
  if (!session) {
    return (
      <div className="px-4 lg:px-10">
        <p className="max-w-prose text-ink-2">Sign in to request a booking and follow it here.</p>
        <Link
          href="/sign-in?as=client&next=/bookings"
          className="mt-4 inline-flex min-h-12 items-center bg-signal px-6 font-semibold text-on-signal hover:brightness-95"
        >
          Sign in
        </Link>
      </div>
    );
  }

  const now = await requestNow();
  const [list, sp] = await Promise.all([bookingsForClient(session.clientId, now), searchParams]);
  const coachOf = (id: string) => coaches.find((c) => c.id === id)!;
  const name = clientName(session.clientId);
  const card = (b: (typeof list)[number]) => (
    <BookingCard key={b.id} booking={b} side="client" coach={coachOf(b.coachId)} clientName={name} now={now} />
  );

  const sent = list.find((b) => b.id === sp.sent);
  const reviewed = list.find((b) => b.id === sp.reviewed);
  const toReview = list.filter((b) => canReview(b, now));
  const upcoming = list.filter((b) => (b.status === "requested" || b.status === "confirmed") && !toReview.includes(b));
  const past = list.filter((b) => !toReview.includes(b) && !upcoming.includes(b)).reverse();

  return (
    <>
      {sent && (
        <Notice>
          Request sent. {coachOf(sent.coachId).name.split(" ")[0]} has 24 hours to answer, and you&rsquo;ll see it here.
        </Notice>
      )}
      {reviewed && <Notice>Thanks. Your review is on {coachOf(reviewed.coachId).name}&rsquo;s page.</Notice>}
      {list.length === 0 ? (
        <div className="border-t border-line px-4 py-8 lg:px-10">
          <p className="max-w-prose text-ink-2">No bookings yet. Find a coach and request your first session.</p>
          <Link
            href="/search"
            className="mt-4 inline-flex min-h-12 items-center bg-signal px-6 font-semibold text-on-signal hover:brightness-95"
          >
            Find a coach
          </Link>
        </div>
      ) : (
        <>
          <BookingSection title="To review" count={toReview.length}>
            {toReview.map(card)}
          </BookingSection>
          <BookingSection title="Upcoming" count={upcoming.length}>
            {upcoming.map(card)}
          </BookingSection>
          <BookingSection title="Past" count={past.length}>
            {past.map(card)}
          </BookingSection>
        </>
      )}
    </>
  );
}
