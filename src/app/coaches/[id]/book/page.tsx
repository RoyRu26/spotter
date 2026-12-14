import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { SignInPrompt } from "@/components/SignInPrompt";
import { BackButton } from "@/components/BackButton";
import { Plate } from "@/components/CoachBits";
import { bookingPrice, openSlots } from "@/lib/bookingRules";
import { allBookings, requestNow } from "@/lib/bookings";
import { getCoach, listCoachIds } from "@/lib/coaches";
import { getSession } from "@/lib/session";
import type { Format } from "@/lib/types";
import { BookForm, type FormatOption } from "./BookForm";

export async function generateStaticParams() {
  return (await listCoachIds()).map((id) => ({ id }));
}

export const metadata = { title: "Request a booking · Spotter" };

export default function BookPage({ params }: PageProps<"/coaches/[id]/book">) {
  return (
    <main className="flex flex-1 flex-col lg:mx-auto lg:w-full lg:max-w-3xl lg:border-x lg:border-line">
      <Suspense fallback={<div aria-hidden className="h-96 animate-pulse bg-raised" />}>
        <Book params={params} />
      </Suspense>
    </main>
  );
}

async function Book({ params }: { params: PageProps<"/coaches/[id]/book">["params"] }) {
  const { id } = await params;
  const coach = await getCoach(id);
  if (!coach) notFound();
  const session = await getSession();
  if (!session) {
    return (
      <SignInPrompt as="client" next={`/coaches/${id}/book`}>
        {`Sign in to request a session with ${coach.name}.`}
      </SignInPrompt>
    );
  }

  const header = (
    <header className="flex items-center gap-4 border-b border-line px-4 py-4">
      <BackButton />
      <Plate coach={coach} />
      <div className="min-w-0">
        <h1 className="display pt-1 text-4xl leading-none text-ink">Request a booking</h1>
        <p className="mt-1 text-sm text-ink-2">with {coach.name}</p>
      </div>
    </header>
  );

  if (session.role === "coach") {
    return (
      <>
        {header}
        <div className="px-4 py-8">
          <p className="max-w-prose text-ink-2">
            You&rsquo;re signed in as a coach. Bookings are requested by clients, so switch to a demo client to try it.
          </p>
          <Link
            href={`/sign-in?as=client&next=${encodeURIComponent(`/coaches/${id}/book`)}`}
            className="mt-4 inline-flex min-h-12 items-center bg-signal px-6 font-semibold text-on-signal hover:brightness-95"
          >
            Switch to a client
          </Link>
        </div>
      </>
    );
  }

  const now = await requestNow();
  const taken = await allBookings();
  const formats: FormatOption[] = (["personal", "group"] as Format[])
    .filter((f) => coach.formats.includes(f) && bookingPrice(coach, f) !== undefined)
    .map((f) => ({ format: f, price: bookingPrice(coach, f)!, days: openSlots(coach, f, taken, now) }));

  return (
    <>
      {header}
      <BookForm
        coachId={coach.id}
        coachFirstName={coach.name.split(" ")[0]}
        minutes={coach.sessionMinutes}
        groupCapacity={coach.groupCapacity}
        formats={formats}
      />
    </>
  );
}
