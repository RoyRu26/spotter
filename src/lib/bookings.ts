// Booking store for the demo: one cookie per booking, so a client and a coach
// signed in one after the other in the same browser see the same requests.
// Server code only. With Supabase these become queries on `bookings` and
// `reviews` (RLS decides who sees what); the signatures stay.

import { cookies } from "next/headers";
import { connection } from "next/server";
import { nowLocal, withStatus } from "./bookingRules";
import type { Booking } from "./types";

const PREFIX = "spotter_bk_";
const MAX_BOOKINGS = 20;
const MAX_AGE = 60 * 60 * 24 * 60;

function parse(raw: string): Booking | null {
  try {
    const b = JSON.parse(raw) as Booking;
    return typeof b.id === "string" && typeof b.coachId === "string" && typeof b.startsAt === "string" ? b : null;
  } catch {
    return null;
  }
}

/** Every stored booking, raw status. */
export async function allBookings(): Promise<Booking[]> {
  return (await cookies())
    .getAll()
    .filter((c) => c.name.startsWith(PREFIX))
    .map((c) => parse(c.value))
    .filter((b): b is Booking => b !== null);
}

const byStart = (a: Booking, b: Booking) => a.startsAt.localeCompare(b.startsAt);

export async function bookingsForClient(clientId: string, now: string): Promise<Booking[]> {
  return (await allBookings())
    .filter((b) => b.clientId === clientId)
    .map((b) => withStatus(b, now))
    .sort(byStart);
}

export async function bookingsForCoach(coachId: string, now: string): Promise<Booking[]> {
  return (await allBookings())
    .filter((b) => b.coachId === coachId)
    .map((b) => withStatus(b, now))
    .sort(byStart);
}

export async function getBooking(id: string): Promise<Booking | undefined> {
  const raw = (await cookies()).get(PREFIX + id)?.value;
  return raw ? (parse(raw) ?? undefined) : undefined;
}

/** Server Functions only. */
export async function saveBooking(b: Booking): Promise<void> {
  const jar = await cookies();
  const existing = await allBookings();
  // Stay under the browser's cookie limits: drop the oldest when full.
  if (!existing.some((x) => x.id === b.id) && existing.length >= MAX_BOOKINGS) {
    const oldest = [...existing].sort((x, y) => x.createdAt.localeCompare(y.createdAt))[0];
    jar.delete(PREFIX + oldest.id);
  }
  jar.set(PREFIX + b.id, JSON.stringify(b), { httpOnly: true, sameSite: "lax", path: "/", maxAge: MAX_AGE });
}

export async function clearBookings(): Promise<void> {
  const jar = await cookies();
  for (const b of await allBookings()) jar.delete(PREFIX + b.id);
}

export function newBookingId(): string {
  return crypto.randomUUID().replace(/-/g, "").slice(0, 10);
}

/** Now, for rendering: marks the read as per-request so the time is never prerendered. */
export async function requestNow(): Promise<string> {
  await connection();
  return nowLocal();
}
