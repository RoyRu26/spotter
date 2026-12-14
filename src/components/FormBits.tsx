"use client";

// Form controls shared by the search filters and the coach page editor.

import { useId, type ReactNode } from "react";

export function Field({
  label,
  htmlFor,
  children,
  error,
  aside,
}: {
  label: string;
  htmlFor: string;
  children: ReactNode;
  error?: string;
  /** Right of the label, e.g. a character count. */
  aside?: ReactNode;
}) {
  return (
    <div className="px-4 py-5">
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <label htmlFor={htmlFor} className="block font-semibold text-ink">
          {label}
        </label>
        {aside}
      </div>
      {children}
      <FieldError id={`${htmlFor}-error`} error={error} />
    </div>
  );
}

/** Says what to fix, next to the field. Inputs point at it with aria-describedby. */
export function FieldError({ id, error }: { id?: string; error?: string }) {
  if (!error) return null;
  return (
    <p id={id} className="mt-2 text-sm text-danger">
      {error}
    </p>
  );
}

export type Option<T> = { value: T; label: ReactNode; disabled?: boolean };

/** Single choice, with an optional "all" option; a native radio group under the styling. */
export function Segmented<T extends string>({
  legend,
  value,
  options,
  onChange,
  hint,
  allLabel = "All",
  error,
}: {
  legend: string;
  value: T | undefined;
  options: Option<T>[];
  onChange: (v: T | undefined) => void;
  hint?: string;
  /** The "no preference" choice; null when a value is required. */
  allLabel?: string | null;
  error?: string;
}) {
  const name = useId();
  const all: Option<T | "">[] = allLabel === null ? options : [{ value: "", label: allLabel }, ...options];
  // role="radiogroup" + aria-labelledby instead of <fieldset>/<legend>, whose
  // special legend placement ignores the section padding.
  return (
    <div role="radiogroup" aria-labelledby={`${name}-label`} className="px-4 py-5">
      <p id={`${name}-label`} className="mb-2 font-semibold text-ink">
        {legend}
      </p>
      <div className="flex flex-wrap gap-2">
        {all.map((o) => {
          const checked = (value ?? "") === o.value;
          return (
            <label
              key={o.value || "all"}
              className={`inline-flex min-h-11 items-center border px-4 text-sm has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus ${
                o.disabled
                  ? "cursor-not-allowed border-line bg-canvas text-ink-3 line-through"
                  : checked
                    ? "cursor-pointer border-signal bg-signal font-semibold text-on-signal"
                    : "cursor-pointer border-line-strong bg-canvas text-ink hover:border-ink"
              }`}
            >
              <input
                type="radio"
                name={name}
                className="sr-only"
                checked={checked}
                disabled={o.disabled}
                onChange={() => onChange((o.value || undefined) as T | undefined)}
              />
              {o.label}
            </label>
          );
        })}
      </div>
      {hint && <p className="mt-2 text-xs text-ink-3">{hint}</p>}
      <FieldError error={error} />
    </div>
  );
}

/** Multiple choice; a native checkbox group under the styling. */
export function ToggleChips<T extends string>({
  legend,
  hint,
  values,
  options,
  onChange,
  error,
}: {
  legend: string;
  hint?: string;
  values: T[];
  options: Option<T>[];
  onChange: (v: T[]) => void;
  error?: string;
}) {
  const id = useId();
  return (
    <div role="group" aria-labelledby={`${id}-label`} className="px-4 py-5">
      <p id={`${id}-label`} className="mb-0.5 font-semibold text-ink">
        {legend}
      </p>
      {hint && <p className="mb-2 text-xs text-ink-3">{hint}</p>}
      <div className="flex flex-wrap gap-2">
        {options.map((o) => {
          const checked = values.includes(o.value);
          return (
            <label
              key={o.value}
              className={`inline-flex min-h-11 items-center border px-4 text-sm has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus ${
                o.disabled
                  ? "cursor-not-allowed border-line bg-canvas text-ink-3 line-through"
                  : checked
                    ? "cursor-pointer border-signal bg-signal font-semibold text-on-signal"
                    : "cursor-pointer border-line-strong bg-canvas text-ink hover:border-ink"
              }`}
            >
              <input
                type="checkbox"
                className="sr-only"
                checked={checked}
                disabled={o.disabled}
                onChange={() => onChange(checked ? values.filter((v) => v !== o.value) : [...values, o.value])}
              />
              {o.label}
            </label>
          );
        })}
      </div>
      <FieldError error={error} />
    </div>
  );
}
