import { redirect } from "next/navigation";

// Kept so old links work: coach and client sign-in share one screen now.
export default function CoachSignInPage() {
  redirect("/sign-in?as=coach");
}
