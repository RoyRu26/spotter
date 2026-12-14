import Link from "next/link";
import { Suspense } from "react";
import { SignInPrompt } from "@/components/SignInPrompt";
import { CoachProfileView } from "@/components/CoachProfileView";
import { getOwnCoach, getReviewsLive, listSports } from "@/lib/coaches";
import type { PageStatus } from "@/lib/session";
import { demoApprove } from "./actions";

export const metadata = { title: "My page · Spotter" };

// The coach's own page: review status and actions on top, then the page
// exactly as clients see it. The session cookie is read inside Suspense.
export default function MyPage({ searchParams }: PageProps<"/coach">) {
  return (
    <main className="flex flex-1 flex-col">
      <Suspense fallback={<div aria-hidden className="h-40 animate-pulse border-b border-line bg-raised" />}>
        <MyPageContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

const savedNotes: Record<string, string> = {
  live: "Saved. Your changes are on your page.",
  review: "Saved. Your new name goes to review before clients see it.",
  approved: "Approved. Your page is live again.",
};

async function MyPageContent({ searchParams }: { searchParams: PageProps<"/coach">["searchParams"] }) {
  const own = await getOwnCoach();
  if (!own) return <SignInPrompt as="coach" next="/coach">Sign in as a coach to see your page.</SignInPrompt>;
  const { coach, status } = own;
  const saved = (await searchParams).saved;
  const note = typeof saved === "string" ? savedNotes[saved] : undefined;
  const [reviews, sports] = await Promise.all([getReviewsLive(coach.id), listSports()]);

  return (
    <>
      <StatusBar status={status} note={note} coachId={coach.id} />
      <h2 className="border-b border-line px-4 py-3 text-sm text-ink-2 lg:px-10">How clients see your page</h2>
      <CoachProfileView coach={coach} reviews={reviews} sports={sports} mode="preview" />
    </>
  );
}

const statusCopy: Record<PageStatus, { title: string; body: string }> = {
  approved: {
    title: "Live in search",
    body: "Clients can find your page. Price, description and most details update as soon as you save.",
  },
  pending: {
    title: "Waiting for review",
    body: "You changed your name, so Spotter checks it against your certificate before clients see it.",
  },
};

function StatusBar({ status, note, coachId }: { status: PageStatus; note?: string; coachId: string }) {
  const copy = statusCopy[status];
  return (
    <section aria-labelledby="status-heading" className="border-b border-line">
      {note && (
        <p role="status" className="border-b border-line bg-raised px-4 py-3 text-sm text-ink lg:px-10">
          {note}
        </p>
      )}
      <div className="flex flex-col gap-6 px-4 py-6 lg:flex-row lg:items-end lg:justify-between lg:px-10 lg:py-10">
        <div>
          <p className="flex items-center gap-3">
            {/* Blue square: live. Grey: waiting on Spotter. */}
            <span aria-hidden className={`size-4 shrink-0 ${status === "approved" ? "bg-signal" : "bg-ink-3"}`} />
            <span id="status-heading" className="display pt-1 text-5xl text-ink lg:text-7xl">
              {copy.title}
            </span>
          </p>
          <p className="mt-3 max-w-[56ch] text-ink-2">{copy.body}</p>
          {status === "pending" && (
            <form action={demoApprove} className="mt-3">
              <button type="submit" className="text-sm text-ink-3 underline hover:text-ink">
                Demo: approve it now
              </button>
            </form>
          )}
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/coach/edit"
            className="inline-flex min-h-12 items-center bg-signal px-6 font-semibold text-on-signal hover:brightness-95"
          >
            Edit page
          </Link>
          <Link
            href={`/coaches/${coachId}`}
            className="inline-flex min-h-12 items-center border border-line-strong bg-canvas px-6 text-ink hover:bg-raised"
          >
            View public page
          </Link>
        </div>
      </div>
      <p className="px-4 pb-4 text-xs text-ink-3 lg:px-10">
        Demo: your changes stay in this browser. The public page keeps the original demo data.
      </p>
    </section>
  );
}
