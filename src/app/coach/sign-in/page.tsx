import { Plate } from "@/components/CoachBits";
import { listSports } from "@/lib/coaches";
import { coaches } from "@/lib/data/coaches";
import { signInAsCoach } from "../actions";

export const metadata = { title: "Coach sign-in · Spotter" };

// Demo sign-in: an honest "pick a coach", not a fake phone code. Real sign-in
// (phone + SMS code, Google or Apple, per SPEC) arrives with the backend.
export default async function CoachSignInPage() {
  const sports = await listSports();
  return (
    <main className="flex flex-1 flex-col">
      <header className="px-4 pb-8 pt-8 lg:px-10 lg:pb-12 lg:pt-14">
        <h1 className="display text-7xl text-ink lg:text-[9rem]">Coach sign-in</h1>
        <p className="mt-4 max-w-[52ch] text-ink-2 lg:text-lg">
          This is a demo, so pick a coach to sign in as. You&rsquo;ll see their page the way clients do, its
          review status, and the editor. Sign-in with a phone code comes with the backend.
        </p>
      </header>
      <ul className="glow-grid grid gap-px border-y border-line sm:grid-cols-2 lg:grid-cols-3">
        {coaches.map((c) => {
          const sport = sports.find((s) => s.id === c.sportIds[0]);
          return (
            <li key={c.id} className="bg-canvas">
              <form action={signInAsCoach}>
                <input type="hidden" name="coachId" value={c.id} />
                <button
                  type="submit"
                  className="group flex w-full items-center gap-4 p-4 text-start transition-colors duration-500 hover:bg-raised hover:duration-0 lg:p-6"
                >
                  <Plate coach={c} />
                  <span className="min-w-0">
                    <span className="display block pt-1 text-3xl leading-none text-ink">{c.name}</span>
                    <span className="mt-1 block text-sm text-ink-2 group-hover:text-ink">
                      {sport?.nameEn}, {c.city}
                    </span>
                  </span>
                  <span className="ms-auto shrink-0 text-sm text-ink-3 group-hover:text-ink">Sign in</span>
                </button>
              </form>
            </li>
          );
        })}
      </ul>
      <p className="px-4 py-8 text-sm text-ink-3 lg:px-10">
        Changes you make stay in this browser. The public coach pages keep the demo data.
      </p>
    </main>
  );
}
