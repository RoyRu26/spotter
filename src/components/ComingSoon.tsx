import Link from "next/link";

export function ComingSoon({
  title,
  body,
  link = { href: "/search", label: "Go to search" },
}: {
  title: string;
  body: string;
  link?: { href: string; label: string };
}) {
  return (
    <main className="flex flex-1 flex-col gap-3 px-4 pt-8 lg:px-10 lg:pt-14">
      <h1 className="display pt-2 text-7xl text-ink">{title}</h1>
      <p className="max-w-prose text-ink-2">{body}</p>
      <Link href={link.href} className="text-sm font-medium text-ink-2 underline hover:text-ink">
        {link.label}
      </Link>
    </main>
  );
}
