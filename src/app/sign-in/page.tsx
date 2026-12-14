import Link from "next/link";
import { Suspense } from "react";
import { Plate } from "@/components/CoachBits";
import { listSports } from "@/lib/coaches";
import { clients } from "@/lib/data/clients";
import { coaches } from "@/lib/data/coaches";
import { signInAsClient, signInAsCoach } from "./actions";

export const metadata = { title: "Sign in · Spotter" };

// Demo sign-in: an honest "pick who you are", not a fake phone code. Real
// sign-in (phone + SMS code, Google or Apple, per SPEC) comes with the backend.
export default function SignInPage({ searchParams }: PageProps<"/sign-in">) {
  return (
    <main className="flex flex-1 flex-col">
      <header className="px-4 pb-6 pt-8 lg:px-10 lg:pb-10 lg:pt-14">
        <h1 className="display text-7xl text-ink lg:text-[9rem]">Sign in</h1>
        <p className="mt-4 max-w-[52ch] text-ink-2 lg:text-lg">
          This is a demo, so pick who to sign in as. Sign-in with a phone code comes with the backend.
        </p>
      </header>
      <Suspense fallback={<div aria-hidden className="h-96 border-t border-line" />}>
        <Picker searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Picker({ searchParams }: { searchParams: PageProps<"/sign-in">["searchParams"] }) {
  const sp = await searchParams;
  const as = sp.as === "coach" ? "coach" : "client";
  const next = typeof sp.next === "string" ? sp.next : "";
  const tab = (role: "client" | "coach", label: string) => {
    const current = as === role;
    const q = new URLSearchParams({ as: role, ...(next ? { next } : {}) });
    return (
      <Link
        href={`/sign-in?${q}`}
        aria-current={current ? "page" : undefined}
        className={`relative flex min-h-14 flex-1 items-center justify-center text-sm lg:flex-none lg:px-10 ${
          current ? "font-semibold text-ink" : "text-ink-2 hover:bg-raised hover:text-ink"
        }`}
      >
        {current && <span aria-hidden className="absolute inset-x-0 bottom-0 h-1 bg-signal" />}
        {label}
      </Link>
    );
  };
  return (
    <>
      <nav aria-label="Sign in as" className="flex border-y border-line">
        {tab("client", "I'm training")}
        {tab("coach", "I'm a coach")}
      </nav>
      {as === "client" ? <ClientList next={next} /> : <CoachList next={next} />}
      <p className="px-4 py-8 text-sm text-ink-3 lg:px-10">
        Everything you do in the demo stays in this browser. Switch between a client and a coach from your profile to
        see a booking from both sides.
      </p>
    </>
  );
}

const rowButton =
  "group flex w-full items-center gap-4 p-4 text-start transition-colors duration-500 hover:bg-raised hover:duration-0 lg:p-6";

function ClientList({ next }: { next: string }) {
  return (
    <ul className="glow-grid grid gap-px border-b border-line sm:grid-cols-2">
      {clients.map((c) => (
        <li key={c.id} className="bg-canvas">
          <form action={signInAsClient}>
            <input type="hidden" name="clientId" value={c.id} />
            <input type="hidden" name="next" value={next} />
            <button type="submit" className={rowButton}>
              <span aria-hidden className="display flex size-14 shrink-0 items-center justify-center bg-raised pt-1 text-4xl text-ink">
                {c.name.split(" ").map((w) => w[0]).join("")}
              </span>
              <span className="min-w-0">
                <span className="display block pt-1 text-3xl leading-none text-ink">{c.name}</span>
                <span className="mt-1 block text-sm text-ink-2 group-hover:text-ink">Client, {c.city}</span>
              </span>
              <span className="ms-auto shrink-0 text-sm text-ink-3 group-hover:text-ink">Sign in</span>
            </button>
          </form>
        </li>
      ))}
    </ul>
  );
}

async function CoachList({ next }: { next: string }) {
  const sports = await listSports();
  return (
    <ul className="glow-grid grid gap-px border-b border-line sm:grid-cols-2 lg:grid-cols-3">
      {coaches.map((c) => {
        const sport = sports.find((s) => s.id === c.sportIds[0]);
        return (
          <li key={c.id} className="bg-canvas">
            <form action={signInAsCoach}>
              <input type="hidden" name="coachId" value={c.id} />
              <input type="hidden" name="next" value={next} />
              <button type="submit" className={rowButton}>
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
  );
}
