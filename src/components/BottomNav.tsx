"use client";

import { CalendarClock, CalendarDays, IdCard, Search, UserRound, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export type NavRole = "guest" | "client" | "coach";

type Item = { href: string; label: string; icon: LucideIcon; match: RegExp };

// SPEC tabs. Client: search, bookings, profile. Coach: bookings, calendar, my page, profile.
const clientTabs: Item[] = [
    { href: "/search", label: "Search", icon: Search, match: /^\/search/ },
    { href: "/bookings", label: "Bookings", icon: CalendarDays, match: /^\/bookings/ },
    { href: "/profile", label: "Profile", icon: UserRound, match: /^\/profile/ },
];

const tabs: Record<NavRole, Item[]> = {
  guest: clientTabs,
  client: clientTabs,
  coach: [
    { href: "/coach", label: "My page", icon: IdCard, match: /^\/coach(\/edit)?$/ },
    { href: "/coach/bookings", label: "Bookings", icon: CalendarDays, match: /^\/coach\/bookings/ },
    { href: "/coach/calendar", label: "Calendar", icon: CalendarClock, match: /^\/coach\/calendar/ },
    { href: "/profile", label: "Profile", icon: UserRound, match: /^\/profile/ },
  ],
};

/** Phone screens with their own bottom action bar hide the tabs. */
const hiddenOn = [/^\/coaches\//, /^\/search\/filters/, /^\/coach\/edit/, /^\/bookings\/[^/]+\/review/];

function Tabs({ active, role = "guest" }: { active?: string; role?: NavRole }) {
  const items = tabs[role];
  return (
    <nav
      aria-label="Main navigation"
      className="sticky bottom-0 z-20 border-t border-line bg-canvas pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      <ul className={`grid ${items.length === 4 ? "grid-cols-4" : "grid-cols-3"}`}>
        {items.map(({ href, label, icon: Icon, match }) => {
          const current = active !== undefined && match.test(active);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={current ? "page" : undefined}
                className={`relative flex min-h-14 flex-col items-center justify-center gap-1 text-xs ${
                  current ? "font-semibold text-ink" : "text-ink-3 hover:text-ink-2"
                }`}
              >
                {/* The blue bar marks where you are. */}
                {current && <span aria-hidden className="absolute top-0 h-1 w-6 bg-signal" />}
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

/** Wide screens: one bar across the top, on every page. */
function TopBar({ active, role = "guest" }: { active?: string; role?: NavRole }) {
  const items = tabs[role];
  return (
    <header className="sticky top-0 z-30 hidden h-16 items-stretch justify-between border-b border-line bg-canvas px-10 lg:flex">
      <Link href="/" className="display flex items-center pt-1 text-4xl normal-case text-ink">
        Spotter
      </Link>
      <nav aria-label="Main navigation" className="flex">
        {items.map(({ href, label, match }) => {
          const current = active !== undefined && match.test(active);
          return (
            <Link
              key={href}
              href={href}
              aria-current={current ? "page" : undefined}
              className={`relative flex items-center px-5 text-sm ${
                current ? "font-semibold text-ink" : "text-ink-2 hover:text-ink"
              }`}
            >
              {current && <span aria-hidden className="absolute inset-x-5 bottom-0 h-1 bg-signal" />}
              {label}
            </Link>
          );
        })}
        {role === "guest" && (
          <Link
            href="/sign-in"
            className="flex items-center px-5 text-sm text-ink-2 hover:text-ink"
          >
            Sign in
          </Link>
        )}
        {role === "guest" && (
          <Link
            href="/sign-in?as=coach"
            className="my-3 ms-4 flex items-center border border-line-strong bg-canvas px-4 text-sm text-ink hover:bg-raised"
          >
            For coaches
          </Link>
        )}
      </nav>
    </header>
  );
}

export function TopNav({ role }: { role: NavRole }) {
  return <TopBar active={usePathname()} role={role} />;
}

export function TopNavStatic() {
  return <TopBar />;
}

export function BottomNav({ role }: { role: NavRole }) {
  const pathname = usePathname();
  if (hiddenOn.some((re) => re.test(pathname))) return null;
  return <Tabs active={pathname} role={role} />;
}

/** Prerender fallback: same tabs, no active state. */
export function BottomNavStatic() {
  return <Tabs />;
}
