// Demo session: who is signed in (a demo client or a demo coach), plus the
// coach's page edits, kept in one cookie. Server code only. With Supabase,
// getSession reads the auth session and the draft lives in coach_profiles;
// the screens keep calling the same functions.

import { cookies } from "next/headers";
import { clients } from "./data/clients";
import { coaches } from "./data/coaches";
import type { Draft } from "./coachEdit";

const COOKIE = "spotter_demo";
const MAX_AGE = 60 * 60 * 24 * 30;

export type PageStatus = "approved" | "pending";

/** Everything the cookie holds. Switching role keeps the other role's state. */
interface Stored {
  role: "client" | "coach";
  clientId?: string;
  coachId?: string;
  status: PageStatus;
  draft: Draft;
}

export type Session =
  | { role: "coach"; coachId: string; status: PageStatus; draft: Draft }
  | { role: "client"; clientId: string };

async function readStored(): Promise<Stored | null> {
  const raw = (await cookies()).get(COOKIE)?.value;
  if (!raw) return null;
  try {
    const v = JSON.parse(raw) as Partial<Stored> & { coachId?: unknown; clientId?: unknown };
    const coachId = typeof v.coachId === "string" && coaches.some((c) => c.id === v.coachId) ? v.coachId : undefined;
    const clientId =
      typeof v.clientId === "string" && clients.some((c) => c.id === v.clientId) ? v.clientId : undefined;
    // Sessions from before the client side carry no role: they were coaches.
    const role = v.role === "client" ? "client" : "coach";
    if ((role === "coach" && !coachId) || (role === "client" && !clientId)) return null;
    return {
      role,
      coachId,
      clientId,
      status: v.status === "pending" ? "pending" : "approved",
      draft: v.draft && typeof v.draft === "object" ? v.draft : {},
    };
  } catch {
    return null;
  }
}

export async function getSession(): Promise<Session | null> {
  const s = await readStored();
  if (!s) return null;
  return s.role === "client"
    ? { role: "client", clientId: s.clientId! }
    : { role: "coach", coachId: s.coachId!, status: s.status, draft: s.draft };
}

async function writeStored(s: Stored): Promise<void> {
  (await cookies()).set(COOKIE, JSON.stringify(s), { httpOnly: true, sameSite: "lax", path: "/", maxAge: MAX_AGE });
}

/** Server Functions only (cookies can't be written while rendering). */
export async function signInCoach(coachId: string): Promise<void> {
  const prev = await readStored();
  // Another coach starts clean; the same coach keeps their edits.
  const same = prev?.coachId === coachId;
  await writeStored({
    role: "coach",
    coachId,
    clientId: prev?.clientId,
    status: same ? prev!.status : "approved",
    draft: same ? prev!.draft : {},
  });
}

export async function signInClient(clientId: string): Promise<void> {
  const prev = await readStored();
  await writeStored({
    role: "client",
    clientId,
    coachId: prev?.coachId,
    status: prev?.status ?? "approved",
    draft: prev?.draft ?? {},
  });
}

/** Saves the signed-in coach's page state. */
export async function saveCoachPage(status: PageStatus, draft: Draft): Promise<void> {
  const prev = await readStored();
  if (!prev || prev.role !== "coach") return;
  await writeStored({ ...prev, status, draft });
}

export async function clearSession(): Promise<void> {
  (await cookies()).delete(COOKIE);
}
