"use client";

import { ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";

/** Goes back in history (keeping the user's filters), or to a fallback when opened directly. */
export function BackButton({ fallback = "/search", className = "" }: { fallback?: string; className?: string }) {
  const router = useRouter();
  return (
    <button
      type="button"
      aria-label="חזרה"
      onClick={() => (window.history.length > 1 ? router.back() : router.push(fallback))}
      className={`inline-flex size-10 items-center justify-center rounded-full ${className}`}
    >
      {/* In RTL, "back" points right. */}
      <ArrowRight aria-hidden className="size-5" />
    </button>
  );
}
