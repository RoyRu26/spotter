import Link from "next/link";
import { Suspense } from "react";
import { Plate } from "@/components/CoachBits";
import { ComingSoon } from "@/components/ComingSoon";
import { getOwnCoach } from "@/lib/coaches";
import { signOut } from "../coach/actions";

export const metadata = { title: "Profile · Spotter" };

export default function ProfilePage() {
  return (
    <Suspense fallback={<main className="flex-1" />}>
      <Profile />
    </Suspense>
  );
}

async function Profile() {
  const own = await getOwnCoach();
  if (!own) {
    return (
      <>
        <ComingSoon
          title="Profile"
          body="Name, photo, notifications and account settings. This screen comes with sign-up and sign-in."
        />
        <p className="px-4 pb-10 pt-6 text-ink-2 lg:px-10">
          Are you a coach?{" "}
          <Link href="/coach/sign-in" className="font-medium text-ink underline">
            Coach sign-in
          </Link>
        </p>
      </>
    );
  }
  const { coach } = own;
  return (
    <main className="flex flex-1 flex-col px-4 pt-8 lg:px-10 lg:pt-14">
      <div className="flex items-center gap-4">
        <Plate coach={coach} size="lg" />
        <div>
          <h1 className="display pt-1 text-6xl text-ink">{coach.name}</h1>
          <p className="text-sm text-ink-2">Signed in as a demo coach</p>
        </div>
      </div>
      <p className="mt-8 max-w-prose text-ink-2">
        Notifications and account settings come with the backend.
      </p>
      <form action={signOut} className="mt-6">
        <button
          type="submit"
          className="inline-flex min-h-12 items-center border border-line-strong px-6 text-ink hover:bg-raised"
        >
          Sign out
        </button>
      </form>
    </main>
  );
}
