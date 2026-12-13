"use server";

import { redirect } from "next/navigation";
import { diffFields, parsePageForm, touchesSensitive, validatePage, type FieldErrors } from "@/lib/coachEdit";
import { coaches } from "@/lib/data/coaches";
import { cities, sports } from "@/lib/data/sports";
import { clearSession, getSession, writeSession } from "@/lib/session";

/** Demo sign-in: pick one of the demo coaches. */
export async function signInAsCoach(formData: FormData) {
  const coachId = String(formData.get("coachId") ?? "");
  if (!coaches.some((c) => c.id === coachId)) redirect("/coach/sign-in");
  await writeSession({ role: "coach", coachId, status: "approved", draft: {} });
  redirect("/coach");
}

export async function signOut() {
  await clearSession();
  redirect("/");
}

export type SaveState = { errors: FieldErrors; message?: string };

export async function savePage(_prev: SaveState, formData: FormData): Promise<SaveState> {
  const session = await getSession();
  if (!session) redirect("/coach/sign-in");
  const stored = coaches.find((c) => c.id === session.coachId);
  if (!stored) redirect("/coach/sign-in");

  const fields = parsePageForm(
    formData,
    sports.filter((s) => s.active).map((s) => s.id),
  );
  const errors = validatePage(fields, cities);
  if (Object.keys(errors).length > 0) {
    return { errors, message: "Some fields need a fix before saving." };
  }

  // Name changes go back to review (SPEC); everything else publishes at once.
  const backToReview = touchesSensitive(stored, fields);
  const status = backToReview ? "pending" : session.status;
  await writeSession({ ...session, status, draft: diffFields(stored, fields) });
  redirect(`/coach?saved=${backToReview ? "review" : "live"}`);
}

/** Demo only: plays the admin's part so the whole flow can be shown. */
export async function demoApprove() {
  const session = await getSession();
  if (!session) redirect("/coach/sign-in");
  await writeSession({ ...session, status: "approved" });
  redirect("/coach?saved=approved");
}
