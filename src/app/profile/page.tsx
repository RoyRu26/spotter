import Link from "next/link";
import { Suspense } from "react";
import { Plate } from "@/components/CoachBits";
import { allBookings } from "@/lib/bookings";
import { clientName, getOwnCoach } from "@/lib/coaches";
import { getSession } from "@/lib/session";
import { resetDemo, signOut, startBookingDemo } from "../sign-in/actions";

export const metadata = { title: "Profile · Spotter" };

export default function ProfilePage() {
  return (
    <Suspense fallback={<main className="flex-1" />}>
      <Profile />
    </Suspense>
  );
}

const button = "inline-flex min-h-12 items-center border border-line-strong bg-canvas px-6 text-ink hover:bg-raised";

async function Profile() {
  const [session, bookings] = await Promise.all([getSession(), allBookings()]);
  const demo = bookings.length === 0 && (
    <form action={startBookingDemo} className="mt-6 border-t border-line pt-5">
      <p className="mb-3 max-w-prose text-sm text-ink-2">
        Explore Noa’s bookings with running coach Maya Oren, from a first request to a reviewed session.
      </p>
      <button type="submit" className={button}>Demo: load sample bookings as Noa</button>
    </form>
  );

  if (!session) {
    return (
      <main className="flex flex-1 flex-col gap-3 px-4 pt-8 lg:px-10 lg:pt-14">
        <h1 className="display pt-2 text-7xl text-ink">Profile</h1>
        <p className="max-w-prose text-ink-2">Sign in to request bookings, or to manage your page as a coach.</p>
        <div className="mt-3 flex flex-wrap gap-3">
          <Link href="/sign-in" className="inline-flex min-h-12 items-center bg-signal px-6 font-semibold text-on-signal hover:brightness-95">
            Sign in
          </Link>
          <Link href="/sign-in?as=coach" className={button}>
            Coach sign-in
          </Link>
        </div>
        {demo}
      </main>
    );
  }

  const own = session.role === "coach" ? await getOwnCoach() : null;
  const name = own ? own.coach.name : session.role === "client" ? clientName(session.clientId) : "";

  return (
    <main className="flex flex-1 flex-col px-4 pt-8 lg:px-10 lg:pt-14">
      <div className="flex items-center gap-4">
        {own ? (
          <Plate coach={own.coach} size="lg" />
        ) : (
          <span aria-hidden className="display flex size-24 shrink-0 items-center justify-center bg-raised pt-1 text-6xl text-ink">
            {name.split(" ").map((w) => w[0]).join("")}
          </span>
        )}
        <div>
          <h1 className="display pt-1 text-6xl text-ink">{name}</h1>
          <p className="text-sm text-ink-2">Signed in as a demo {session.role}</p>
        </div>
      </div>
      <p className="mt-8 max-w-prose text-ink-2">Notifications and account settings come with the backend.</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href={session.role === "coach" ? "/sign-in?as=client" : "/sign-in?as=coach"} className={button}>
          {session.role === "coach" ? "Switch to a client" : "Switch to a coach"}
        </Link>
        <form action={signOut}>
          <button type="submit" className={button}>
            Sign out
          </button>
        </form>
      </div>
      {demo}
      <form action={resetDemo} className="mt-10 border-t border-line pt-6">
        <p className="max-w-prose text-sm text-ink-3">
          Demo: bookings, reviews and page edits are kept in this browser.
        </p>
        <button type="submit" className="mt-2 text-sm text-ink-2 underline hover:text-ink">
          Reset the demo
        </button>
      </form>
    </main>
  );
}
