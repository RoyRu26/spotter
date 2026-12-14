// Data access layer. Screens only talk to these functions. Today they read the
// in-memory demo data; with Supabase each body becomes a query (add "use cache"
// with a cacheLife where results can be shared), and the signatures stay.

import { ratingOf, reviewFrom } from "./bookingRules";
import { allBookings } from "./bookings";
import { applyDraft } from "./coachEdit";
import { clients } from "./data/clients";
import { coaches } from "./data/coaches";
import { reviews } from "./data/reviews";
import { sports } from "./data/sports";
import { countMatches, mostRestrictiveFilter, search } from "./search";
import { getSession, type PageStatus } from "./session";
import type { CoachProfile, Review, SearchFilters, Sport } from "./types";

export async function listSports(): Promise<Sport[]> {
  return sports.filter((s) => s.active);
}

export async function getSport(id: string): Promise<Sport | undefined> {
  return sports.find((s) => s.id === id && s.active);
}

export async function searchCoaches(filters: SearchFilters): Promise<CoachProfile[]> {
  return search(coaches, filters);
}

export async function countCoaches(filters: SearchFilters): Promise<number> {
  return countMatches(coaches, filters);
}

export async function suggestFilterToRemove(filters: SearchFilters) {
  return mostRestrictiveFilter(coaches, filters);
}

export async function getCoach(id: string): Promise<CoachProfile | undefined> {
  return coaches.find((c) => c.id === id && c.status === "approved");
}

export async function listCoachIds(): Promise<string[]> {
  return coaches.filter((c) => c.status === "approved").map((c) => c.id);
}

export async function getReviews(coachId: string): Promise<Review[]> {
  return reviews
    .filter((r) => r.coachId === coachId && !r.hidden)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/** Cities that have at least one approved coach, for the city filter. */
export async function listCities(): Promise<string[]> {
  return [...new Set(coaches.filter((c) => c.status === "approved").map((c) => c.city))].sort((a, b) =>
    a.localeCompare(b, "he"),
  );
}

/** The signed-in coach's page with their edits applied, or null for a guest. */
export async function getOwnCoach(): Promise<{ coach: CoachProfile; status: PageStatus } | null> {
  const session = await getSession();
  if (session?.role !== "coach") return null;
  const stored = (await liveCoaches()).find((c) => c.id === session.coachId);
  if (!stored) return null;
  return { coach: applyDraft(stored, session.draft), status: session.status };
}

// ---- Live reviews --------------------------------------------------------
// Reviews written in the demo live in the booking cookies. These read them,
// so they must run inside Suspense; the static landing page uses the plain
// functions above.

/** "Noa Ben-David" → "Noa B.", the way the demo reviews name clients. */
export function shortName(name: string): string {
  const [first, last] = name.split(/\s+/);
  return last ? `${first} ${last[0]}.` : first;
}

export function clientName(id: string): string {
  return clients.find((c) => c.id === id)?.name ?? "Former user";
}

async function writtenReviews(): Promise<Review[]> {
  return (await allBookings())
    .map((b) => reviewFrom(b, shortName(clientName(b.clientId))))
    .filter((r): r is Review => r !== null);
}

export async function getReviewsLive(coachId: string): Promise<Review[]> {
  const extra = (await writtenReviews()).filter((r) => r.coachId === coachId);
  return [...extra, ...(await getReviews(coachId))].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

async function liveCoaches(): Promise<CoachProfile[]> {
  const extra = await writtenReviews();
  if (extra.length === 0) return coaches;
  return coaches.map((c) => {
    const mine = extra.filter((r) => r.coachId === c.id);
    if (mine.length === 0) return c;
    const base = reviews.filter((r) => r.coachId === c.id);
    return { ...c, ...ratingOf([...base, ...mine]) };
  });
}

export async function getCoachLive(id: string): Promise<CoachProfile | undefined> {
  return (await liveCoaches()).find((c) => c.id === id && c.status === "approved");
}

export async function searchCoachesLive(filters: SearchFilters): Promise<CoachProfile[]> {
  return search(await liveCoaches(), filters);
}
