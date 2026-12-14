import { redirect } from "next/navigation";
import { Suspense } from "react";
import { SignInPrompt } from "@/components/SignInPrompt";
import { Plate } from "@/components/CoachBits";
import { canReview, withStatus } from "@/lib/bookingRules";
import { getBooking, requestNow } from "@/lib/bookings";
import { coaches } from "@/lib/data/coaches";
import { getSession } from "@/lib/session";
import { formatDay } from "@/lib/when";
import { ReviewForm } from "./ReviewForm";

export const metadata = { title: "Write a review · Spotter" };

export default function ReviewPage({ params }: PageProps<"/bookings/[id]/review">) {
  return (
    <main className="flex flex-1 flex-col lg:mx-auto lg:w-full lg:max-w-3xl lg:border-x lg:border-line">
      <Suspense fallback={<div aria-hidden className="h-96 animate-pulse bg-raised" />}>
        <Review params={params} />
      </Suspense>
    </main>
  );
}

async function Review({ params }: { params: PageProps<"/bookings/[id]/review">["params"] }) {
  const { id } = await params;
  const session = await getSession();
  if (session?.role !== "client") return <SignInPrompt as="client" next="/bookings">Sign in as a client to write a review.</SignInPrompt>;
  const raw = await getBooking(id);
  const now = await requestNow();
  if (!raw || raw.clientId !== session.clientId || !canReview(raw, now)) redirect("/bookings");
  const b = withStatus(raw, now);
  const coach = coaches.find((c) => c.id === b.coachId)!;

  return (
    <>
      <header className="flex items-center gap-4 border-b border-line px-4 py-4">
        <Plate coach={coach} />
        <div className="min-w-0">
          <h1 className="display pt-1 text-4xl leading-none text-ink">Review {coach.name}</h1>
          <p className="mt-1 text-sm text-ink-2">Your session on {formatDay(b.startsAt)}</p>
        </div>
      </header>
      <ReviewForm bookingId={b.id} coachFirstName={coach.name.split(" ")[0]} />
    </>
  );
}
