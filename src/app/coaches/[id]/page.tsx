import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CoachProfileView } from "@/components/CoachProfileView";
import { getCoach, getCoachLive, getReviewsLive, listCoachIds, listSports } from "@/lib/coaches";

export async function generateStaticParams() {
  return (await listCoachIds()).map((id) => ({ id }));
}

export async function generateMetadata({ params }: PageProps<"/coaches/[id]">): Promise<Metadata> {
  const coach = await getCoach((await params).id);
  return { title: coach ? `${coach.name} · Spotter` : "Coach not found · Spotter" };
}

// The page itself is a static shell; the coach-specific part reads `params`
// inside Suspense, so navigation to any coach is instant (Next 16 cache components).
export default function CoachPage({ params }: PageProps<"/coaches/[id]">) {
  return (
    <main className="flex flex-1 flex-col">
      <Suspense fallback={<CoachSkeleton />}>
        <CoachDetails params={params} />
      </Suspense>
    </main>
  );
}

function CoachSkeleton() {
  return (
    <div aria-hidden className="animate-pulse">
      <div className="h-[28rem] bg-raised" />
      <div className="grid grid-cols-3 border-b border-line">
        {[0, 1, 2].map((i) => (
          <div key={i} className="px-4 py-5">
            <div className="h-12 w-10 bg-raised" />
          </div>
        ))}
      </div>
    </div>
  );
}

async function CoachDetails({ params }: { params: PageProps<"/coaches/[id]">["params"] }) {
  const { id } = await params;
  const coach = await getCoachLive(id);
  if (!coach) notFound();

  const [reviews, sports] = await Promise.all([getReviewsLive(coach.id), listSports()]);
  return <CoachProfileView coach={coach} reviews={reviews} sports={sports} />;
}
