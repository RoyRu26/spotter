import { Suspense } from "react";
import { SignInPrompt } from "@/components/SignInPrompt";
import { BookingCard } from "@/components/BookingCard";
import { BookingSection } from "@/components/BookingList";
import { canMark, canReply } from "@/lib/bookingRules";
import { bookingsForCoach, requestNow } from "@/lib/bookings";
import { clientName, getOwnCoach } from "@/lib/coaches";

export const metadata = { title: "Bookings · Spotter" };

export default function CoachBookingsPage() {
  return (
    <main className="flex flex-1 flex-col">
      <h1 className="display px-4 pb-6 pt-8 text-7xl text-ink lg:px-10 lg:pt-14 lg:text-8xl">Bookings</h1>
      <Suspense fallback={<div aria-hidden className="h-64 animate-pulse border-t border-line bg-raised" />}>
        <CoachBookings />
      </Suspense>
    </main>
  );
}

async function CoachBookings() {
  const own = await getOwnCoach();
  if (!own) return <SignInPrompt as="coach" next="/coach/bookings">Sign in as a coach to see your bookings.</SignInPrompt>;
  const { coach } = own;
  const now = await requestNow();
  const list = await bookingsForCoach(coach.id, now);
  const card = (b: (typeof list)[number]) => (
    <BookingCard key={b.id} booking={b} side="coach" coach={coach} clientName={clientName(b.clientId)} now={now} />
  );

  const requests = list.filter((b) => b.status === "requested");
  const toMark = list.filter((b) => canMark(b, now));
  const upcoming = list.filter((b) => b.status === "confirmed" && !toMark.includes(b));
  const replies = list.filter((b) => canReply(b));
  const shown = new Set([...requests, ...toMark, ...upcoming, ...replies]);
  const past = list.filter((b) => !shown.has(b)).reverse();

  if (list.length === 0) {
    return (
      <p className="max-w-prose border-t border-line px-4 py-8 text-ink-2 lg:px-10">
        No booking requests yet. When a client asks for a session, it shows up here and you have 24 hours to accept or
        decline.
      </p>
    );
  }
  return (
    <>
      <BookingSection title="Requests" count={requests.length}>
        {requests.map(card)}
      </BookingSection>
      <BookingSection title="Mark sessions" count={toMark.length}>
        {toMark.map(card)}
      </BookingSection>
      <BookingSection title="Upcoming" count={upcoming.length}>
        {upcoming.map(card)}
      </BookingSection>
      <BookingSection title="New reviews" count={replies.length}>
        {replies.map(card)}
      </BookingSection>
      <BookingSection title="Past" count={past.length}>
        {past.map(card)}
      </BookingSection>
    </>
  );
}
