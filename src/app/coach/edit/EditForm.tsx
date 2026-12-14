"use client";

import { SportIcon } from "@/components/SportIcon";
import { Check, X } from "lucide-react";
import Link from "next/link";
import { startTransition, useActionState, useEffect, useRef, useState, type ReactNode } from "react";
import { accentVar } from "@/components/CoachBits";
import { Field, FieldError, Segmented, ToggleChips } from "@/components/FormBits";
import { ACCENTS, LANGUAGES, LIMITS, SESSION_MINUTES, type PageFields } from "@/lib/coachEdit";
import {
  audienceLabels,
  cancellationLabels,
  equipmentLabels,
  formatLabels,
  levelLabels,
  locationTypeLabels,
} from "@/lib/labels";
import type {
  Audience,
  CancellationPolicy,
  EquipmentProvider,
  Format,
  Level,
  LocationType,
  Sport,
} from "@/lib/types";
import { savePage, type SaveState } from "../actions";

/** Text inputs hold strings while typing; numbers are parsed on the server. */
type Values = {
  [K in keyof PageFields]: PageFields[K] extends number | undefined ? string : PageFields[K];
};

const numericKeys = ["yearsExperience", "pricePersonal", "priceGroup", "groupCapacity", "sessionMinutes"] as const;

function toValues(f: PageFields): Values {
  const v = { ...f } as unknown as Values;
  for (const k of numericKeys) (v as Record<string, unknown>)[k] = f[k] === undefined ? "" : String(f[k]);
  return v;
}

function toFormData(v: Values): FormData {
  const fd = new FormData();
  for (const [k, value] of Object.entries(v)) {
    if (Array.isArray(value)) value.forEach((x) => fd.append(k, String(x)));
    else if (value !== undefined) fd.set(k, String(value));
  }
  return fd;
}

const input = "min-h-12 w-full border border-line-strong bg-raised px-3 text-ink aria-invalid:border-danger";

export function EditForm({
  initial,
  sports,
  cities,
  certificateVerified,
}: {
  initial: PageFields;
  sports: Sport[];
  cities: string[];
  certificateVerified: boolean;
}) {
  const [v, setV] = useState<Values>(() => toValues(initial));
  const [state, formAction, pending] = useActionState<SaveState, FormData>(savePage, { errors: {} });
  const e = state.errors;
  const formRef = useRef<HTMLFormElement>(null);
  // After a failed save, take the coach to the first field that needs a fix.
  useEffect(() => {
    if (Object.keys(state.errors).length === 0) return;
    const first = formRef.current?.querySelector<HTMLElement>("[aria-invalid=true], .text-danger");
    first?.scrollIntoView({ block: "center" });
    if (first instanceof HTMLInputElement || first instanceof HTMLTextAreaElement || first instanceof HTMLSelectElement)
      first.focus({ preventScroll: true });
  }, [state]);
  const set = <K extends keyof Values>(key: K, value: Values[K]) => setV((prev) => ({ ...prev, [key]: value }));
  const text = (key: "name" | "headline" | "bio" | "area" | "equipmentNote") => ({
    id: key,
    value: v[key] ?? "",
    "aria-invalid": e[key] ? true : undefined,
    "aria-describedby": e[key] ? `${key}-error` : undefined,
    onChange: (ev: { target: { value: string } }) => set(key, ev.target.value),
  });
  const number = (key: (typeof numericKeys)[number]) => ({
    id: key,
    type: "number",
    inputMode: "numeric" as const,
    min: 0,
    value: v[key],
    "aria-invalid": e[key] ? true : undefined,
    "aria-describedby": e[key] ? `${key}-error` : undefined,
    onChange: (ev: { target: { value: string } }) => set(key, ev.target.value),
  });

  const offers = (f: Format) => v.formats.includes(f);

  return (
    <form
      ref={formRef}
      noValidate
      className="flex flex-1 flex-col"
      onSubmit={(ev) => {
        ev.preventDefault();
        startTransition(() => formAction(toFormData(v)));
      }}
    >
      <header className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-canvas px-4 py-3 lg:top-16">
        <h1 className="display pt-1 text-5xl text-ink">Edit page</h1>
        <Link
          href="/coach"
          aria-label="Close without saving"
          className="inline-flex size-10 items-center justify-center text-ink hover:bg-raised"
        >
          <X aria-hidden className="size-5" />
        </Link>
      </header>

      {state.message && (
        <p role="alert" className="border-b border-line px-4 py-3 text-sm text-danger">
          {state.message}
        </p>
      )}

      <Group title="About you">
        <Field
          label="Full name"
          htmlFor="name"
          error={e.name}
          aside={<span className="text-xs text-ink-3">Changing it sends the page to review</span>}
        >
          <input {...text("name")} autoComplete="name" className={input} />
        </Field>
        <Field label="Headline" htmlFor="headline" error={e.headline} aside={<Count n={v.headline.length} max={LIMITS.headline} />}>
          <input {...text("headline")} className={input} />
        </Field>
        <Field label="About me" htmlFor="bio" error={e.bio} aside={<Count n={(v.bio ?? "").length} max={LIMITS.bio} />}>
          <textarea {...text("bio")} rows={5} className={`${input} py-2.5 leading-relaxed`} />
        </Field>
        <Field label="Years of experience" htmlFor="yearsExperience" error={e.yearsExperience}>
          <input {...number("yearsExperience")} className={`${input} max-w-32`} />
        </Field>
        <ToggleChips<string>
          legend="Sports"
          hint={`Up to ${LIMITS.sports}`}
          values={v.sportIds}
          options={sports.map((s) => ({ value: s.id, label: <><SportIcon sport={s.id} className="me-2 size-5 shrink-0" />{s.nameEn}</> }))}
          onChange={(x) => set("sportIds", x)}
          error={e.sportIds}
        />
      </Group>

      <Group title="Sessions and price">
        <ToggleChips<Format>
          legend="Format"
          values={v.formats}
          options={Object.entries(formatLabels).map(([k, l]) => ({ value: k as Format, label: l }))}
          onChange={(x) => set("formats", x)}
          error={e.formats}
        />
        {offers("personal") && (
          <Field label="Personal session price" htmlFor="pricePersonal" error={e.pricePersonal}>
            <Shekel>
              <input {...number("pricePersonal")} className={`${input} ps-8`} />
            </Shekel>
          </Field>
        )}
        {offers("group") && (
          <div className="grid grid-cols-2">
            <Field label="Group price per person" htmlFor="priceGroup" error={e.priceGroup}>
              <Shekel>
                <input {...number("priceGroup")} className={`${input} ps-8`} />
              </Shekel>
            </Field>
            <Field label="Max group size" htmlFor="groupCapacity" error={e.groupCapacity}>
              <input {...number("groupCapacity")} min={2} className={input} />
            </Field>
          </div>
        )}
        <Segmented<string>
          legend="Session length"
          allLabel={null}
          value={v.sessionMinutes}
          options={SESSION_MINUTES.map((m) => ({ value: String(m), label: `${m} min` }))}
          onChange={(x) => set("sessionMinutes", (x ?? "") as Values["sessionMinutes"])}
          error={e.sessionMinutes}
        />
        <Segmented<CancellationPolicy>
          legend="Cancellation"
          allLabel={null}
          value={v.cancellationPolicy}
          options={Object.entries(cancellationLabels).map(([k, l]) => ({ value: k as CancellationPolicy, label: l }))}
          onChange={(x) => x && set("cancellationPolicy", x)}
        />
      </Group>

      <Group title="Where and how">
        <Field label="City" htmlFor="city" error={e.city}>
          <select
            id="city"
            value={v.city}
            onChange={(ev) => set("city", ev.target.value)}
            aria-invalid={e.city ? true : undefined}
            className={input}
          >
            {cities.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Area" htmlFor="area" aside={<span className="text-xs text-ink-3">Optional, e.g. a park</span>}>
          <input {...text("area")} className={input} />
        </Field>
        <ToggleChips<LocationType>
          legend="Where you train"
          values={v.locationTypes}
          options={Object.entries(locationTypeLabels).map(([k, l]) => ({ value: k as LocationType, label: l }))}
          onChange={(x) => set("locationTypes", x)}
          error={e.locationTypes}
        />
        <Segmented<EquipmentProvider>
          legend="Equipment"
          allLabel={null}
          value={v.equipment || undefined}
          options={Object.entries(equipmentLabels).map(([k, l]) => ({ value: k as EquipmentProvider, label: l }))}
          onChange={(x) => x && set("equipment", x)}
          error={e.equipment}
        />
        <Field label="What to bring, or what you bring" htmlFor="equipmentNote" aside={<span className="text-xs text-ink-3">Optional</span>}>
          <input {...text("equipmentNote")} className={input} />
        </Field>
      </Group>

      <Group title="Who you coach">
        <ToggleChips<Level>
          legend="Level"
          values={v.levels}
          options={Object.entries(levelLabels).map(([k, l]) => ({ value: k as Level, label: l }))}
          onChange={(x) => set("levels", x)}
          error={e.levels}
        />
        <ToggleChips<Audience>
          legend="Audience"
          hint="Kids sessions open once the legal review is complete."
          values={v.audiences}
          options={[
            { value: "adults", label: audienceLabels.adults },
            { value: "teens", label: audienceLabels.teens },
            { value: "kids", label: audienceLabels.kids, disabled: true },
          ]}
          onChange={(x) => set("audiences", x)}
          error={e.audiences}
        />
        <ToggleChips<string>
          legend="Languages"
          values={v.languages}
          options={LANGUAGES.map((l) => ({ value: l, label: l }))}
          onChange={(x) => set("languages", x)}
          error={e.languages}
        />
      </Group>

      <Group title="Look">
        <div role="radiogroup" aria-labelledby="accent-label" className="px-4 py-5">
          <p id="accent-label" className="mb-0.5 font-semibold text-ink">
            Page colour
          </p>
          <p className="mb-3 text-xs text-ink-3">Fills the top of your page and your price tile</p>
          <div className="flex flex-wrap gap-2">
            {ACCENTS.map((a, i) => {
              const checked = v.accentColor === a;
              return (
                <label
                  key={a}
                  className={`relative inline-flex size-12 cursor-pointer items-center justify-center has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus ${
                    checked ? "outline-2 outline-offset-2 outline-ink" : ""
                  }`}
                  style={{ background: accentVar(a) }}
                >
                  <input
                    type="radio"
                    name="accentColor"
                    className="sr-only"
                    checked={checked}
                    onChange={() => set("accentColor", a)}
                    aria-label={`Colour ${i + 1}`}
                  />
                  {checked && <Check aria-hidden className="size-5 text-white" strokeWidth={3} />}
                </label>
              );
            })}
          </div>
          <FieldError error={e.accentColor} />
        </div>
        <div className="px-4 py-5">
          <p className="font-semibold text-ink">Photo and certificates</p>
          <p className="mt-1 text-sm text-ink-2">
            {certificateVerified ? "Certificate checked by Spotter." : "No certificate checked yet."} Uploading a new
            photo or certificate comes with the backend.
          </p>
        </div>
      </Group>

      <footer className="sticky bottom-0 mt-auto flex items-center gap-3 border-t border-line bg-canvas px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <Link href="/coach" className="min-h-12 content-center px-2 text-sm font-medium text-ink-2 underline hover:text-ink">
          Cancel
        </Link>
        <button
          type="submit"
          disabled={pending}
          className="min-h-12 flex-1 bg-signal px-5 font-semibold text-on-signal hover:brightness-95 disabled:opacity-60"
        >
          {pending ? "Saving…" : "Save changes"}
        </button>
      </footer>
    </form>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-b border-line">
      <h2 className="display px-4 pb-1 pt-8 text-4xl text-ink">{title}</h2>
      <div className="flex flex-col divide-y divide-line">{children}</div>
    </section>
  );
}

function Count({ n, max }: { n: number; max: number }) {
  return (
    <span className={`tabular text-xs ${n > max ? "font-semibold text-danger" : "text-ink-3"}`} aria-live="polite">
      {n}/{max}
    </span>
  );
}

/** Shekel sign inside the input's start edge. */
function Shekel({ children }: { children: ReactNode }) {
  return (
    <span className="relative block max-w-48">
      <span aria-hidden className="pointer-events-none absolute inset-y-0 start-3 flex items-center text-ink-2">
        ₪
      </span>
      {children}
    </span>
  );
}
