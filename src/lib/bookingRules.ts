// Booking rules from the SPEC, kept pure: time is passed in, so every rule is
// unit-tested. Times are Israel wall-clock strings "YYYY-MM-DDTHH:MM", which
// sort and compare as plain strings and never drift with the server's zone.

import { priceFor } from "./search";
import type { Booking, BookingStatus, CoachProfile, Format, Review, Weekday } from "./types";

export const NOTE_MAX = 300;
export const REVIEW_MAX = 300;
export const REPLY_MAX = 300;
export const RESPOND_HOURS = 24;
export const AUTO_COMPLETE_HOURS = 48;
export const REVIEW_DAYS = 14;
export const BOOKABLE_DAYS = 14;
/** Earliest bookable start, so the coach has time to answer. */
export const LEAD_HOURS = 3;

// ---- Local time helpers --------------------------------------------------

const ZONE = "Asia/Jerusalem";

/** Now, as an Israel wall-clock string. */
export function nowLocal(date = new Date()): string {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: ZONE,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(date)
      .map((p) => [p.type, p.value]),
  );
  return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}`;
}

// Wall-clock arithmetic in UTC, where there is no daylight saving to trip on.
const toUtc = (local: string) => Date.UTC(+local.slice(0, 4), +local.slice(5, 7) - 1, +local.slice(8, 10), +local.slice(11, 13) || 0, +local.slice(14, 16) || 0);
const fromUtc = (ms: number) => new Date(ms).toISOString().slice(0, 16);

export const addMinutes = (local: string, m: number) => fromUtc(toUtc(local) + m * 60_000);
export const addHours = (local: string, h: number) => addMinutes(local, h * 60);
export const addDays = (local: string, d: number) => addMinutes(local, d * 1440);
export const weekdayOf = (local: string) => new Date(toUtc(local)).getUTCDay() as Weekday;
export const dateOf = (local: string) => local.slice(0, 10);
export const timeOf = (local: string) => local.slice(11, 16);
export const minutesBetween = (a: string, b: string) => Math.round((toUtc(b) - toUtc(a)) / 60_000);

// ---- Status --------------------------------------------------------------

/** The status as of now: unanswered requests expire, unmarked sessions count as done (SPEC). */
export function effectiveStatus(b: Booking, now: string): BookingStatus {
  if (b.status === "requested" && addHours(b.createdAt, RESPOND_HOURS) <= now) return "expired";
  if (b.status === "requested" && b.startsAt <= now) return "expired";
  if (b.status === "confirmed" && addHours(b.endsAt, AUTO_COMPLETE_HOURS) <= now) return "completed";
  return b.status;
}

export const withStatus = (b: Booking, now: string): Booking => ({ ...b, status: effectiveStatus(b, now) });

/** Holds a slot: requested (held while waiting, SPEC) or confirmed. */
export const holdsSlot = (b: Booking, now: string) => {
  const s = effectiveStatus(b, now);
  return s === "requested" || s === "confirmed";
};

export const canRespond = (b: Booking, now: string) => effectiveStatus(b, now) === "requested";
export const canCancel = (b: Booking, now: string) => holdsSlot(b, now) && b.startsAt > now;
export const canMark = (b: Booking, now: string) => effectiveStatus(b, now) === "confirmed" && b.endsAt <= now;
export const canSkipAhead = (b: Booking, now: string) => effectiveStatus(b, now) === "confirmed" && b.endsAt > now;
export const canReview = (b: Booking, now: string) =>
  effectiveStatus(b, now) === "completed" && !b.review && now <= addDays(b.endsAt, REVIEW_DAYS);
export const canReply = (b: Booking) => Boolean(b.review && !b.review.coachReply);
/** Contact details and address show only after the coach accepts (SPEC). */
export const showsContact = (b: Booking, now: string) => {
  const s = effectiveStatus(b, now);
  return s === "confirmed" || s === "completed";
};

/** Hours left for the coach to answer, rounded up; 0 once expired. */
export function hoursToRespond(b: Booking, now: string): number {
  const left = minutesBetween(now, addHours(b.createdAt, RESPOND_HOURS));
  return Math.max(0, Math.ceil(left / 60));
}

// ---- Open slots ----------------------------------------------------------

export interface Slot {
  startsAt: string;
  endsAt: string;
  /** Group sessions only: places left. */
  spotsLeft?: number;
}

export interface Day {
  date: string;
  slots: Slot[];
}

const overlaps = (a: { startsAt: string; endsAt: string }, b: { startsAt: string; endsAt: string }) =>
  a.startsAt < b.endsAt && b.startsAt < a.endsAt;

/**
 * Bookable starts for the next BOOKABLE_DAYS, from the coach's weekly hours in
 * session-length steps. A personal session needs the time free of any held
 * booking; a group session is a fixed meeting that fills up to capacity.
 */
export function openSlots(coach: CoachProfile, format: Format, taken: Booking[], now: string): Day[] {
  const held = taken.filter((b) => b.coachId === coach.id && holdsSlot(b, now));
  const earliest = addHours(now, LEAD_HOURS);
  const len = coach.sessionMinutes;
  const days: Day[] = [];
  for (let d = 0; d < BOOKABLE_DAYS; d++) {
    const date = dateOf(addDays(now, d));
    const weekday = weekdayOf(`${date}T00:00`);
    const slots: Slot[] = [];
    for (const window of coach.availability.filter((w) => w.weekday === weekday)) {
      const end = `${date}T${window.endTime}`;
      for (let start = `${date}T${window.startTime}`; addMinutes(start, len) <= end; start = addMinutes(start, len)) {
        if (start < earliest) continue;
        const slot = { startsAt: start, endsAt: addMinutes(start, len) };
        const clash = held.filter((b) => overlaps(b, slot));
        if (format === "personal") {
          if (clash.length === 0) slots.push(slot);
        } else {
          // Same group meeting: fills up. Anything else overlapping blocks it.
          const sameMeeting = clash.filter((b) => b.format === "group" && b.startsAt === start);
          if (sameMeeting.length !== clash.length) continue;
          const left = (coach.groupCapacity ?? 1) - sameMeeting.length;
          if (left > 0) slots.push({ ...slot, spotsLeft: left });
        }
      }
    }
    days.push({ date, slots });
  }
  return days;
}

export function isOpen(coach: CoachProfile, format: Format, startsAt: string, taken: Booking[], now: string) {
  return openSlots(coach, format, taken, now).some((d) => d.slots.some((s) => s.startsAt === startsAt));
}

export function bookingPrice(coach: CoachProfile, format: Format): number | undefined {
  return coach.formats.includes(format) ? priceFor(coach, format) : undefined;
}

// ---- Reviews -------------------------------------------------------------

/** A booking's review in the shape the coach page lists. */
export function reviewFrom(b: Booking, clientName: string): Review | null {
  if (!b.review) return null;
  return {
    id: `bk-${b.id}`,
    coachId: b.coachId,
    clientName,
    stars: b.review.stars,
    text: b.review.text,
    coachReply: b.review.coachReply,
    hidden: false,
    createdAt: dateOf(b.review.createdAt),
  };
}

/** Average and count over visible reviews, rounded like the stored rating. */
export function ratingOf(reviews: Review[]): { ratingAvg: number; ratingCount: number } {
  const shown = reviews.filter((r) => !r.hidden);
  if (shown.length === 0) return { ratingAvg: 0, ratingCount: 0 };
  const avg = shown.reduce((s, r) => s + r.stars, 0) / shown.length;
  return { ratingAvg: Math.round(avg * 10) / 10, ratingCount: shown.length };
}
