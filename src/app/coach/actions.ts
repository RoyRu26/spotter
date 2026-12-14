"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { diffFields, parsePageForm, touchesSensitive, validatePage, type FieldErrors } from "@/lib/coachEdit";
import { coaches } from "@/lib/data/coaches";
import { cities, sports } from "@/lib/data/sports";
import { getSession, saveCoachPage } from "@/lib/session";

/** Who is signed in and what they see changed: drop every page the browser kept. */
const freshPages = () => revalidatePath("/", "layout");

export type SaveState = { errors: FieldErrors; message?: string };

async function signedInCoach() {
  const session = await getSession();
  if (session?.role !== "coach") redirect("/sign-in?as=coach");
  const stored = coaches.find((c) => c.id === session.coachId);
  if (!stored) redirect("/sign-in?as=coach");
  return { session, stored };
}

export async function savePage(_prev: SaveState, formData: FormData): Promise<SaveState> {
  const { session, stored } = await signedInCoach();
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
  await saveCoachPage(backToReview ? "pending" : session.status, diffFields(stored, fields));
  freshPages();
  redirect(`/coach?saved=${backToReview ? "review" : "live"}`);
}

/** Demo only: plays the admin's part so the whole flow can be shown. */
export async function demoApprove() {
  const { session } = await signedInCoach();
  await saveCoachPage("approved", session.draft);
  freshPages();
  redirect("/coach?saved=approved");
}
