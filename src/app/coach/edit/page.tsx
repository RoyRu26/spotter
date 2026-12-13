import { redirect } from "next/navigation";
import { Suspense } from "react";
import { pageFields } from "@/lib/coachEdit";
import { getOwnCoach, listSports } from "@/lib/coaches";
import { cities } from "@/lib/data/sports";
import { EditForm } from "./EditForm";

export const metadata = { title: "Edit page · Spotter" };

export default function EditPage() {
  return (
    <main className="flex flex-1 flex-col lg:mx-auto lg:w-full lg:max-w-3xl lg:border-x lg:border-line">
      <Suspense fallback={<div aria-hidden className="h-96 animate-pulse bg-raised" />}>
        <EditContent />
      </Suspense>
    </main>
  );
}

async function EditContent() {
  const own = await getOwnCoach();
  if (!own) redirect("/coach/sign-in");
  const sports = await listSports();
  return (
    <EditForm
      initial={pageFields(own.coach)}
      sports={sports}
      cities={[...cities]}
      certificateVerified={own.coach.certificateVerified}
    />
  );
}
