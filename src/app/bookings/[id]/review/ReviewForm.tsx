"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { FieldError } from "@/components/FormBits";
import { REVIEW_MAX } from "@/lib/bookingRules";
import { writeReview, type ReviewState } from "../../actions";

const words = ["", "Poor", "Fair", "Good", "Very good", "Excellent"];

export function ReviewForm({ bookingId, coachFirstName }: { bookingId: string; coachFirstName: string }) {
  const [state, action, pending] = useActionState<ReviewState, FormData>(writeReview, {});
  const [stars, setStars] = useState(0);
  const [text, setText] = useState("");

  return (
    <form action={action} className="flex flex-1 flex-col">
      <input type="hidden" name="id" value={bookingId} />
      <input type="hidden" name="stars" value={stars || ""} />
      <div className="flex flex-col divide-y divide-line">
        {/* Five squares, the same marker the coach page uses for ratings. */}
        <div role="radiogroup" aria-labelledby="stars-label" className="px-4 py-6">
          <p id="stars-label" className="mb-3 font-semibold text-ink">
            How was it?
          </p>
          <div className="flex items-center gap-2">
            {[1, 2, 3, 4, 5].map((n) => (
              <label
                key={n}
                className={`size-12 cursor-pointer has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus ${
                  n <= stars ? "bg-signal" : "border border-line-strong bg-canvas hover:border-ink"
                }`}
              >
                <input
                  type="radio"
                  name="star-choice"
                  className="sr-only"
                  checked={stars === n}
                  onChange={() => setStars(n)}
                  aria-label={`${n} out of 5, ${words[n].toLowerCase()}`}
                />
              </label>
            ))}
            <span className="ms-3 text-ink" aria-hidden>
              {words[stars]}
            </span>
          </div>
        </div>
        <div className="px-4 py-6">
          <div className="mb-2 flex items-baseline justify-between gap-3">
            <label htmlFor="text" className="font-semibold text-ink">
              Tell others about it <span className="font-normal text-ink-3">(optional)</span>
            </label>
            <span className={`tabular text-xs ${text.length > REVIEW_MAX ? "font-semibold text-danger" : "text-ink-3"}`}>
              {text.length}/{REVIEW_MAX}
            </span>
          </div>
          <textarea
            id="text"
            name="text"
            rows={4}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={`What was it like training with ${coachFirstName}?`}
            className="w-full border border-line-strong bg-canvas bg-raised px-3 py-2.5 leading-relaxed text-ink placeholder:text-ink-3"
          />
          <p className="mt-2 text-xs text-ink-3">
            Your review shows on {coachFirstName}&rsquo;s page with your first name and initial. {coachFirstName} can
            reply once.
          </p>
        </div>
      </div>
      <footer className="sticky bottom-0 mt-auto border-t border-line bg-canvas px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <FieldError error={state.error} />
        <div className="mt-1 flex items-center gap-3">
          <Link href="/bookings" className="min-h-12 content-center px-2 text-sm font-medium text-ink-2 underline hover:text-ink">
            Cancel
          </Link>
          <button
            type="submit"
            disabled={!stars || pending || text.length > REVIEW_MAX}
            className="min-h-12 flex-1 bg-signal px-5 font-semibold text-on-signal hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {pending ? "Posting…" : stars ? "Post review" : "Pick 1 to 5"}
          </button>
        </div>
      </footer>
    </form>
  );
}
