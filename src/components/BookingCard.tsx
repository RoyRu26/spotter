import { Phone, MapPin } from "lucide-react";
import Link from "next/link";
import type { ReactElement } from "react";
import { cancelBooking, markSession, replyToReview, respondToRequest, skipAhead } from "@/app/bookings/actions";
import {
  REPLY_MAX,
  canCancel,
  canMark,
  canReply,
  canRespond,
  canReview,
  canSkipAhead,
  hoursToRespond,
  showsContact,
} from "@/lib/bookingRules";
import { demoPhone } from "@/lib/data/clients";
import { formatLabels, formatPrice } from "@/lib/labels";
import type { Booking, BookingStatus, CoachProfile } from "@/lib/types";
import { formatDay } from "@/lib/when";
import { Plate } from "./CoachBits";

type Side = "client" | "coach";

const marker: Record<BookingStatus, string> = {
  requested: "bg-ink-3",
  confirmed: "bg-signal",
  completed: "bg-ink",
  declined: "border border-ink-3",
  expired: "border border-ink-3",
  cancelled: "border border-ink-3",
  no_show: "border border-ink-3",
};

function statusText(b: Booking, side: Side, now: string, coachFirst: string): string {
  switch (b.status) {
    case "requested": {
      const h = hoursToRespond(b, now);
      return side === "client"
        ? `Waiting for ${coachFirst} to answer`
        : `New request, answer within ${h === 1 ? "1 hour" : `${h} hours`}`;
    }
    case "confirmed":
      return "Confirmed";
    case "completed":
      return "Took place";
    case "declined":
      return side === "client" ? `${coachFirst} can't make it` : "You declined";
    case "expired":
      return "No answer within 24 hours";
    case "cancelled":
      return b.cancelledBy === side ? "You cancelled" : side === "client" ? "The coach cancelled" : "The client cancelled";
    case "no_show":
      return "Didn't take place";
  }
}

const smallButton = "inline-flex min-h-11 items-center border border-line-strong bg-canvas px-4 text-sm text-ink hover:bg-raised";
const primaryButton = "inline-flex min-h-11 items-center bg-signal px-5 text-sm font-semibold text-on-signal hover:brightness-95";
const demoButton = "text-sm text-ink-3 underline hover:text-ink";

/** One booking, from the client's or the coach's side, with the actions that side can take now. */
export function BookingCard({
  booking: b,
  side,
  coach,
  clientName,
  now,
}: {
  booking: Booking;
  side: Side;
  coach: CoachProfile;
  clientName: string;
  now: string;
}) {
  const coachFirst = coach.name.split(" ")[0];
  const other = side === "client" ? coach.name : clientName;

  return (
    <li className="flex flex-col gap-4 px-4 py-5 lg:px-10 lg:py-6">
      <div className="flex items-start gap-4">
        {side === "client" ? (
          <Plate coach={coach} />
        ) : (
          <span aria-hidden className="display flex size-14 shrink-0 items-center justify-center bg-raised pt-1 text-4xl text-ink">
            {clientName.split(" ").map((w) => w[0]).join("")}
          </span>
        )}
        <div className="min-w-0 flex-1">
          {side === "client" ? (
            <Link href={`/coaches/${coach.id}`} className="display block pt-1 text-3xl leading-none text-ink hover:underline">
              {other}
            </Link>
          ) : (
            <p className="display pt-1 text-3xl leading-none text-ink">{other}</p>
          )}
          <p className="tabular mt-1.5 text-ink">
            {formatDay(b.startsAt)}, {b.startsAt.slice(11, 16)}–{b.endsAt.slice(11, 16)}
          </p>
          <p className="text-sm text-ink-2">
            {formatLabels[b.format]} session, {formatPrice(b.price)}
            {b.format === "group" ? " per person" : ""}
          </p>
        </div>
        <p className="hidden max-w-80 shrink-0 items-center gap-2 text-end text-sm text-ink sm:flex">
          <span aria-hidden className={`size-2.5 shrink-0 ${marker[b.status]}`} />
          {statusText(b, side, now, coachFirst)}
        </p>
      </div>
      <p className="flex items-center gap-2 text-sm text-ink sm:hidden">
        <span aria-hidden className={`size-2.5 shrink-0 ${marker[b.status]}`} />
        {statusText(b, side, now, coachFirst)}
      </p>

      {b.clientNote && (
        <blockquote className="border-s-2 border-line-strong ps-3 text-sm text-ink-2">
          <span className="sr-only">Message from {clientName}: </span>
          {b.clientNote}
        </blockquote>
      )}

      {showsContact(b, now) && (
        <ul className="flex flex-wrap gap-x-6 gap-y-1 text-sm text-ink" aria-label="Contact details">
          <li className="flex items-center gap-2">
            <Phone aria-hidden className="size-4 text-ink-3" />
            <span className="tabular">{side === "client" ? demoPhone(coach.id) : demoPhone(b.clientId)}</span>
          </li>
          {side === "client" && (
            <li className="flex items-center gap-2">
              <MapPin aria-hidden className="size-4 text-ink-3" />
              {[coach.area, coach.city].filter(Boolean).join(", ")}
            </li>
          )}
        </ul>
      )}

      {b.review && (
        <div className="bg-raised px-4 py-3">
          <p className="text-sm text-ink-2">{side === "client" ? "Your review" : `${clientName}'s review`}</p>
          <span className="mt-1.5 flex gap-1" role="img" aria-label={`${b.review.stars} out of 5`}>
            {Array.from({ length: 5 }, (_, i) => (
              <span key={i} aria-hidden className={`size-2.5 ${i < b.review!.stars ? "bg-signal" : "bg-line-strong"}`} />
            ))}
          </span>
          {b.review.text && <p className="mt-2 leading-relaxed text-ink">{b.review.text}</p>}
          {b.review.coachReply && (
            <p className="mt-2 text-sm">
              <span className="font-semibold text-ink">{side === "coach" ? "Your reply: " : "Coach’s reply: "}</span>
              <span className="text-ink-2">{b.review.coachReply}</span>
            </p>
          )}
        </div>
      )}

      <Actions b={b} side={side} now={now} />
    </li>
  );
}

function Actions({ b, side, now }: { b: Booking; side: Side; now: string }) {
  const items: ReactElement[] = [];
  const id = <input type="hidden" name="id" value={b.id} />;

  if (side === "coach" && canRespond(b, now)) {
    items.push(
      <form key="respond" action={respondToRequest} className="flex gap-2">
        {id}
        <button type="submit" name="decision" value="accept" className={primaryButton}>
          Accept
        </button>
        <button type="submit" name="decision" value="decline" className={smallButton}>
          Decline
        </button>
      </form>,
    );
  }
  if (side === "coach" && canMark(b, now)) {
    items.push(
      <form key="mark" action={markSession} className="flex flex-wrap items-center gap-2">
        {id}
        <span className="w-full text-sm text-ink-2">Did the session take place?</span>
        <button type="submit" name="happened" value="yes" className={primaryButton}>
          It took place
        </button>
        <button type="submit" name="happened" value="no" className={smallButton}>
          It didn&rsquo;t
        </button>
      </form>,
    );
  }
  if (side === "client" && canReview(b, now)) {
    items.push(
      <Link key="review" href={`/bookings/${b.id}/review`} className={primaryButton}>
        Write a review
      </Link>,
    );
  }
  // A coach answers a request with Accept or Decline; cancelling is for confirmed sessions.
  if (canCancel(b, now) && !(side === "coach" && b.status === "requested")) {
    items.push(
      <form key="cancel" action={cancelBooking}>
        {id}
        <button type="submit" className={smallButton}>
          {b.status === "requested" && side === "client" ? "Cancel request" : "Cancel booking"}
        </button>
      </form>,
    );
  }
  if (side === "coach" && canReply(b)) {
    items.push(
      <form key="reply" action={replyToReview} className="flex w-full flex-col gap-2">
        {id}
        <label htmlFor={`reply-${b.id}`} className="text-sm text-ink-2">
          Reply to this review. You can reply once, and the reply shows on your page.
        </label>
        <textarea
          id={`reply-${b.id}`}
          name="reply"
          rows={2}
          maxLength={REPLY_MAX}
          required
          className="w-full border border-line-strong bg-canvas bg-raised px-3 py-2 text-ink"
        />
        <button type="submit" className={`${smallButton} self-start`}>
          Post reply
        </button>
      </form>,
    );
  }
  if (canSkipAhead(b, now)) {
    items.push(
      <form key="skip" action={skipAhead} className="w-full">
        {id}
        <button type="submit" className={demoButton}>
          Demo: skip to after the session
        </button>
      </form>,
    );
  }

  if (items.length === 0) return null;
  return <div className="flex flex-wrap items-center gap-3">{items}</div>;
}
