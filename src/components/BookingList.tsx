import type { ReactNode } from "react";

/** A titled group of bookings; renders nothing when empty. */
export function BookingSection({ title, count, children }: { title: string; count: number; children: ReactNode }) {
  if (count === 0) return null;
  return (
    <section className="border-t border-line">
      <h2 className="display flex items-baseline gap-3 px-4 pb-1 pt-8 text-4xl text-ink lg:px-10 lg:text-5xl">
        {title}
        <span className="tabular text-2xl text-ink-3">{count}</span>
      </h2>
      <ul className="divide-y divide-line">{children}</ul>
    </section>
  );
}

export function Notice({ children }: { children: ReactNode }) {
  return (
    <p role="status" className="border-y border-line bg-raised px-4 py-3 text-sm text-ink lg:px-10">
      {children}
    </p>
  );
}
