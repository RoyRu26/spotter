"use client";

import { useActionState, useState } from "react";
import { FieldError, Segmented } from "@/components/FormBits";
import { NOTE_MAX, type Day } from "@/lib/bookingRules";
import { formatLabels, formatPrice } from "@/lib/labels";
import type { Format } from "@/lib/types";
import { formatDate, formatDay, formatWeekday } from "@/lib/when";
import { requestBooking, type RequestState } from "../../../bookings/actions";

export type FormatOption = { format: Format; price: number; days: Day[] };

export function BookForm({
  coachId,
  coachFirstName,
  minutes,
  groupCapacity,
  formats,
}: {
  coachId: string;
  coachFirstName: string;
  minutes: number;
  groupCapacity?: number;
  formats: FormatOption[];
}) {
  const [state, action, pending] = useActionState<RequestState, FormData>(requestBooking, {});
  const [format, setFormat] = useState<Format>(formats[0]?.format ?? "personal");
  const current = formats.find((f) => f.format === format) ?? formats[0];
  const firstOpen = (f?: FormatOption) => f?.days.find((d) => d.slots.length > 0)?.date;
  const [date, setDate] = useState<string | undefined>(firstOpen(current));
  const [startsAt, setStartsAt] = useState<string>();
  const [note, setNote] = useState("");

  if (!current) {
    return <p className="px-4 py-8 text-ink-2">This coach has no prices set yet, so bookings aren&rsquo;t open.</p>;
  }
  const day = current.days.find((d) => d.date === date);
  const hasAny = current.days.some((d) => d.slots.length > 0);

  return (
    <form action={action} className="flex flex-1 flex-col">
      <input type="hidden" name="coachId" value={coachId} />
      <input type="hidden" name="format" value={format} />
      <input type="hidden" name="startsAt" value={startsAt ?? ""} />

      <div className="flex flex-col divide-y divide-line">
        {formats.length > 1 && (
          <Segmented<Format>
            legend="Session"
            allLabel={null}
            value={format}
            options={formats.map((f) => ({
              value: f.format,
              label: `${formatLabels[f.format]}, ${formatPrice(f.price)}`,
            }))}
            onChange={(f) => {
              if (!f) return;
              setFormat(f);
              setStartsAt(undefined);
              setDate(firstOpen(formats.find((x) => x.format === f)));
            }}
            hint={format === "group" ? `Price per person, up to ${groupCapacity} in a group` : undefined}
          />
        )}

        {/* Days: the next two weeks, as a strip of tiles. */}
        <div role="radiogroup" aria-labelledby="day-label" className="py-5">
          <p id="day-label" className="mb-2 px-4 font-semibold text-ink">
            Day
          </p>
          {hasAny ? (
            <div className="flex gap-2 overflow-x-auto px-4 pb-1">
              {current.days.map((d) => {
                const open = d.slots.length > 0;
                const checked = d.date === date;
                return (
                  <label
                    key={d.date}
                    className={`flex w-16 shrink-0 flex-col items-center border py-2 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus ${
                      !open
                        ? "cursor-not-allowed border-line bg-canvas text-ink-3"
                        : checked
                          ? "cursor-pointer border-signal bg-signal text-on-signal"
                          : "cursor-pointer border-line-strong bg-canvas text-ink hover:border-ink"
                    }`}
                  >
                    <input
                      type="radio"
                      name="day"
                      className="sr-only"
                      checked={checked}
                      disabled={!open}
                      aria-label={`${formatDay(d.date)}${open ? "" : ", no free times"}`}
                      onChange={() => {
                        setDate(d.date);
                        setStartsAt(undefined);
                      }}
                    />
                    <span className="text-xs">{formatWeekday(d.date)}</span>
                    <span className="display tabular pt-1 text-3xl leading-none">{formatDate(d.date)}</span>
                  </label>
                );
              })}
            </div>
          ) : (
            <p className="px-4 text-ink-2">
              No free times in the next two weeks. Try {formats.length > 1 ? "the other session type, or " : ""}another
              coach.
            </p>
          )}
        </div>

        {day && day.slots.length > 0 && (
          <div role="radiogroup" aria-labelledby="time-label" className="px-4 py-5">
            <p id="time-label" className="font-semibold text-ink">
              Time
            </p>
            <p className="mb-2 text-xs text-ink-3">
              {formatDay(day.date)}, {minutes} minutes
            </p>
            <div className="flex flex-wrap gap-2">
              {day.slots.map((s) => {
                const checked = s.startsAt === startsAt;
                return (
                  <label
                    key={s.startsAt}
                    className={`inline-flex min-h-11 cursor-pointer flex-col items-center justify-center border px-4 text-sm has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus ${
                      checked ? "border-signal bg-signal font-semibold text-on-signal" : "border-line-strong bg-canvas text-ink hover:border-ink"
                    }`}
                  >
                    <input
                      type="radio"
                      name="time"
                      className="sr-only"
                      checked={checked}
                      onChange={() => setStartsAt(s.startsAt)}
                    />
                    <span className="tabular">{s.startsAt.slice(11, 16)}</span>
                    {s.spotsLeft !== undefined && (
                      <span className={`text-[0.7rem] ${checked ? "" : "text-ink-3"}`}>
                        {s.spotsLeft === 1 ? "1 spot left" : `${s.spotsLeft} spots left`}
                      </span>
                    )}
                  </label>
                );
              })}
            </div>
          </div>
        )}

        <div className="px-4 py-5">
          <div className="mb-2 flex items-baseline justify-between gap-3">
            <label htmlFor="note" className="font-semibold text-ink">
              Message to {coachFirstName} <span className="font-normal text-ink-3">(optional)</span>
            </label>
            <span className={`tabular text-xs ${note.length > NOTE_MAX ? "font-semibold text-danger" : "text-ink-3"}`}>
              {note.length}/{NOTE_MAX}
            </span>
          </div>
          <textarea
            id="note"
            name="note"
            rows={3}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Your goal, your level, anything they should know"
            className="w-full border border-line-strong bg-canvas bg-raised px-3 py-2.5 leading-relaxed text-ink placeholder:text-ink-3"
          />
        </div>

        <p className="px-4 py-5 text-sm text-ink-2">
          {coachFirstName} has 24 hours to accept. You pay the coach directly; payment in the app comes later. Their phone
          number and the exact address show once they accept.
        </p>
      </div>

      <footer className="sticky bottom-0 mt-auto border-t border-line bg-canvas px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <FieldError error={state.error} />
        <div className="mt-1 flex items-center gap-4">
          <p className="leading-none">
            <span className="currency me-0.5 align-top text-lg text-ink-2">₪</span>
            <span className="display tabular text-4xl text-ink">{current.price}</span>
            <span className="mt-1 block text-xs text-ink-3">
              {format === "group" ? "per person" : "personal session"}
            </span>
          </p>
          <button
            type="submit"
            disabled={!startsAt || pending || note.length > NOTE_MAX}
            className="min-h-12 flex-1 bg-signal px-5 font-semibold text-on-signal hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {pending ? "Sending…" : startsAt ? "Send request" : "Pick a time"}
          </button>
        </div>
      </footer>
    </form>
  );
}
