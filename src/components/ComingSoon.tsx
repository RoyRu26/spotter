import Link from "next/link";

export function ComingSoon({ title, body }: { title: string; body: string }) {
  return (
    <main className="flex flex-1 flex-col gap-3 px-4 pt-6">
      <h1 className="text-2xl font-bold tracking-tight text-ink">{title}</h1>
      <p className="max-w-prose text-ink-2">{body}</p>
      <Link href="/search" className="text-sm font-medium text-ink-2 underline hover:text-ink">
        למסך החיפוש
      </Link>
    </main>
  );
}
