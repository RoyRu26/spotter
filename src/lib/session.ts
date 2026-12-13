// Demo session: which demo coach is signed in, plus their unsaved-to-server
// page edits, kept in one cookie. Server code only. With Supabase, getSession
// reads the auth session and the draft lives in coach_profiles; the screens
// keep calling the same functions.

import { cookies } from "next/headers";
import { coaches } from "./data/coaches";
import type { Draft } from "./coachEdit";

const COOKIE = "spotter_demo";
const MAX_AGE = 60 * 60 * 24 * 30;

export type PageStatus = "approved" | "pending";

export interface Session {
  role: "coach";
  coachId: string;
  status: PageStatus;
  draft: Draft;
}

function parse(raw: string | undefined): Session | null {
  if (!raw) return null;
  try {
    const v = JSON.parse(raw) as Partial<Session>;
    if (typeof v.coachId !== "string" || !coaches.some((c) => c.id === v.coachId)) return null;
    return {
      role: "coach",
      coachId: v.coachId,
      status: v.status === "pending" ? "pending" : "approved",
      draft: v.draft && typeof v.draft === "object" ? v.draft : {},
    };
  } catch {
    return null;
  }
}

export async function getSession(): Promise<Session | null> {
  return parse((await cookies()).get(COOKIE)?.value);
}

/** Server Functions only: cookies can't be written while rendering. */
export async function writeSession(s: Session): Promise<void> {
  const stored = { coachId: s.coachId, status: s.status, draft: s.draft };
  (await cookies()).set(COOKIE, JSON.stringify(stored), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function clearSession(): Promise<void> {
  (await cookies()).delete(COOKIE);
}
