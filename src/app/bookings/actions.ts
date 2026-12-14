"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  NOTE_MAX,
  REPLY_MAX,
  REVIEW_MAX,
  addMinutes,
  bookingPrice,
  canCancel,
  canMark,
  canReply,
  canRespond,
  canReview,
  canSkipAhead,
  isOpen,
  minutesBetween,
  nowLocal,
} from "@/lib/bookingRules";
import { allBookings, getBooking, newBookingId, saveBooking } from "@/lib/bookings";
import { coaches } from "@/lib/data/coaches";
import { getSession } from "@/lib/session";
import type { Booking, Format } from "@/lib/types";

/** Who is signed in and what they see changed: drop every page the browser kept. */
const freshPages = () => revalidatePath("/", "layout");

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

async function client() {
  const s = await getSession();
  if (s?.role !== "client") redirect("/sign-in?as=client");
  return s;
}

async function coach() {
  const s = await getSession();
  if (s?.role !== "coach") redirect("/sign-in?as=coach");
  return s;
}

/** The booking, if the signed-in person is one of its two sides. */
async function ownBooking(id: string) {
  const s = await getSession();
  const b = await getBooking(id);
  if (!s || !b) return null;
  const mine = s.role === "client" ? b.clientId === s.clientId : b.coachId === s.coachId;
  return mine ? { session: s, booking: b } : null;
}

const listFor = (role: "client" | "coach") => (role === "client" ? "/bookings" : "/coach/bookings");

// ---- Client --------------------------------------------------------------

export type RequestState = { error?: string };

export async function requestBooking(_prev: RequestState, fd: FormData): Promise<RequestState> {
  const s = await client();
  const c = coaches.find((x) => x.id === str(fd, "coachId") && x.status === "approved");
  if (!c) return { error: "This coach isn't taking bookings." };
  const format = str(fd, "format") as Format;
  const price = bookingPrice(c, format);
  if (price === undefined) return { error: "Pick a session type." };
  const startsAt = str(fd, "startsAt");
  const note = str(fd, "note");
  if (note.length > NOTE_MAX) return { error: `Keep the message to ${NOTE_MAX} characters.` };

  const now = nowLocal();
  if (!isOpen(c, format, startsAt, await allBookings(), now)) {
    return { error: "That time was just taken. Pick another one." };
  }
  const booking: Booking = {
    id: newBookingId(),
    clientId: s.clientId,
    coachId: c.id,
    format,
    startsAt,
    endsAt: addMinutes(startsAt, c.sessionMinutes),
    price,
    clientNote: note || undefined,
    status: "requested",
    createdAt: now,
  };
  await saveBooking(booking);
  freshPages();
  redirect(`/bookings?sent=${booking.id}`);
}

export async function cancelBooking(fd: FormData) {
  const own = await ownBooking(str(fd, "id"));
  if (!own) redirect("/bookings");
  const { session, booking } = own;
  if (canCancel(booking, nowLocal())) {
    await saveBooking({ ...booking, status: "cancelled", cancelledBy: session.role });
  }
  freshPages();
  redirect(listFor(session.role));
}

export type ReviewState = { error?: string };

export async function writeReview(_prev: ReviewState, fd: FormData): Promise<ReviewState> {
  const s = await client();
  const b = await getBooking(str(fd, "id"));
  const now = nowLocal();
  if (!b || b.clientId !== s.clientId || !canReview(b, now)) {
    return { error: "This session can't be reviewed. Reviews open after a session took place, for 14 days." };
  }
  const stars = Number(str(fd, "stars"));
  if (![1, 2, 3, 4, 5].includes(stars)) return { error: "Pick 1 to 5." };
  const text = str(fd, "text");
  if (text.length > REVIEW_MAX) return { error: `Keep it to ${REVIEW_MAX} characters.` };
  await saveBooking({
    ...b,
    status: "completed",
    review: { stars: stars as 1 | 2 | 3 | 4 | 5, text: text || undefined, createdAt: now },
  });
  freshPages();
  redirect(`/bookings?reviewed=${b.id}`);
}

// ---- Coach ---------------------------------------------------------------

export async function respondToRequest(fd: FormData) {
  const s = await coach();
  const b = await getBooking(str(fd, "id"));
  if (b && b.coachId === s.coachId && canRespond(b, nowLocal())) {
    await saveBooking({ ...b, status: str(fd, "decision") === "accept" ? "confirmed" : "declined" });
  }
  freshPages();
  redirect("/coach/bookings");
}

export async function markSession(fd: FormData) {
  const s = await coach();
  const b = await getBooking(str(fd, "id"));
  if (b && b.coachId === s.coachId && canMark(b, nowLocal())) {
    await saveBooking({ ...b, status: str(fd, "happened") === "yes" ? "completed" : "no_show" });
  }
  freshPages();
  redirect("/coach/bookings");
}

export async function replyToReview(fd: FormData) {
  const s = await coach();
  const b = await getBooking(str(fd, "id"));
  const text = str(fd, "reply").slice(0, REPLY_MAX);
  if (b?.review && b.coachId === s.coachId && canReply(b) && text) {
    await saveBooking({ ...b, review: { ...b.review, coachReply: text } });
  }
  freshPages();
  redirect("/coach/bookings");
}

// ---- Demo ----------------------------------------------------------------

/** Demo only: moves a confirmed session into the past so marking and reviews can be shown now. */
export async function skipAhead(fd: FormData) {
  const own = await ownBooking(str(fd, "id"));
  if (!own) redirect("/bookings");
  const { session, booking } = own;
  const now = nowLocal();
  if (canSkipAhead(booking, now)) {
    const length = minutesBetween(booking.startsAt, booking.endsAt);
    const endsAt = addMinutes(now, -5);
    await saveBooking({ ...booking, startsAt: addMinutes(endsAt, -length), endsAt });
  }
  freshPages();
  redirect(listFor(session.role));
}
