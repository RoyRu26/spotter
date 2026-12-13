import Link from "next/link";

export default function CoachNotFound() {
  return (
    <main className="flex flex-1 flex-col items-start gap-3 px-4 py-12 lg:px-10 lg:py-20">
      <h1 className="display text-6xl text-ink">Coach not found</h1>
      <p className="text-ink-2">The page may have been removed, or the link is wrong.</p>
      <Link
        href="/search"
        className="inline-flex min-h-11 items-center bg-signal px-5 text-sm font-semibold text-on-signal hover:brightness-95"
      >
        Back to search
      </Link>
    </main>
  );
}
