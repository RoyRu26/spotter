import Link from "next/link";

/**
 * Shown in place of a page that needs someone signed in. Rendered inline
 * instead of redirecting, so the browser never keeps a stale redirect for the
 * page it returns to after signing in.
 */
export function SignInPrompt({ as, next, children }: { as: "client" | "coach"; next: string; children: string }) {
  return (
    <div className="px-4 py-8 lg:px-10">
      <p className="max-w-prose text-ink-2">{children}</p>
      <Link
        href={`/sign-in?as=${as}&next=${encodeURIComponent(next)}`}
        className="mt-4 inline-flex min-h-12 items-center bg-signal px-6 font-semibold text-on-signal hover:brightness-95"
      >
        {as === "coach" ? "Coach sign-in" : "Sign in"}
      </Link>
    </div>
  );
}
