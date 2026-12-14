"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { allBookings, clearBookings, saveBooking } from "@/lib/bookings";
import { addDays, addMinutes, nowLocal, openSlots } from "@/lib/bookingRules";
import type { Booking } from "@/lib/types";
import { clients } from "@/lib/data/clients";
import { coaches } from "@/lib/data/coaches";
import { clearSession, signInClient, signInCoach } from "@/lib/session";

/** Who is signed in and what they see changed: drop every page the browser kept. */
const freshPages = () => revalidatePath("/", "layout");

/** Only same-site paths, so a crafted link can't send people elsewhere. */
function safeNext(raw: FormDataEntryValue | null, fallback: string): string {
  const next = typeof raw === "string" ? raw : "";
  return next.startsWith("/") && !next.startsWith("//") ? next : fallback;
}

export async function signInAsCoach(formData: FormData) {
  const coachId = String(formData.get("coachId") ?? "");
  if (!coaches.some((c) => c.id === coachId)) redirect("/sign-in?as=coach");
  await signInCoach(coachId);
  freshPages();
  redirect(safeNext(formData.get("next"), "/coach"));
}

export async function signInAsClient(formData: FormData) {
  const clientId = String(formData.get("clientId") ?? "");
  if (!clients.some((c) => c.id === clientId)) redirect("/sign-in?as=client");
  await signInClient(clientId);
  freshPages();
  redirect(safeNext(formData.get("next"), "/search"));
}

export async function signOut() {
  await clearSession();
  freshPages();
  redirect("/");
}

/** Demo only: wipes bookings, reviews and page edits made in this browser. */
export async function resetDemo() {
  await clearBookings();
  await clearSession();
  freshPages();
  redirect("/");
}

/** Load a fresh presentation in this browser. An existing demo can be resumed. */
export async function startBookingDemo() {
  const coach = coaches.find((c) => c.id === "c01")!;
  const clientId = "u1";
  if ((await allBookings()).length === 0) {
    const now = nowLocal();
    const days = openSlots(coach, "personal", [], now).filter((day) => day.slots.length > 0);
    const upcoming = days[0].slots[0];
    const request = days[1].slots[0];
    // The same weekly window one week earlier gives the review a plausible date.
    const pastStart = addDays(upcoming.startsAt, -7);
    const base = {
      coachId: coach.id, clientId, format: "personal" as const,
      price: coach.pricePersonal!, createdAt: now,
    };
    const examples: Booking[] = [
      { ...base, ...request, id: "sample-request", status: "requested",
        clientNote: "I'd love to train for my first 5K." },
      { ...base, ...upcoming, id: "sample-confirmed", status: "confirmed" },
      { ...base, id: "sample-reviewed", status: "completed", startsAt: pastStart,
        endsAt: addMinutes(pastStart, coach.sessionMinutes), createdAt: addDays(pastStart, -2),
        review: { stars: 5, text: "Maya helped me find a pace I could keep. I felt comfortable on my first run.",
          createdAt: addDays(pastStart, 1) } },
    ];
    for (const example of examples) await saveBooking(example);
  }
  await signInClient(clientId);
  freshPages();
  redirect("/bookings");
}
