"use client";

import { CalendarDays, Search, UserRound, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

// Client tabs (SPEC: חיפוש, הזמנות, פרופיל). The coach tabs come with the coach side.
const items: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "/search", label: "חיפוש", icon: Search },
  { href: "/bookings", label: "הזמנות", icon: CalendarDays },
  { href: "/profile", label: "פרופיל", icon: UserRound },
];

/** Screens with their own bottom action bar hide the tabs. */
const hiddenOn = [/^\/coaches\//, /^\/search\/filters/];

function Nav({ active }: { active?: string }) {
  return (
    <nav
      aria-label="ניווט ראשי"
      className="sticky bottom-0 z-20 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)]"
    >
      <ul className="grid grid-cols-3">
        {items.map(({ href, label, icon: Icon }) => {
          const current = active?.startsWith(href);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={current ? "page" : undefined}
                className={`flex min-h-14 flex-col items-center justify-center gap-0.5 text-xs ${
                  current ? "font-semibold text-ink" : "text-ink-3 hover:text-ink-2"
                }`}
              >
                <Icon aria-hidden className="size-5" strokeWidth={current ? 2.25 : 1.75} />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function BottomNav() {
  const pathname = usePathname();
  if (hiddenOn.some((re) => re.test(pathname))) return null;
  return <Nav active={pathname} />;
}

/** Prerender fallback: same tabs, no active state. */
export function BottomNavStatic() {
  return <Nav />;
}
