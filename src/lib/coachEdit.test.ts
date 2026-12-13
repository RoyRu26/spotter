import { describe, expect, it } from "vitest";
import {
  LIMITS,
  applyDraft,
  diffFields,
  pageFields,
  parsePageForm,
  touchesSensitive,
  validatePage,
} from "./coachEdit";
import { coaches } from "./data/coaches";
import { cities, sports } from "./data/sports";

const maya = coaches.find((c) => c.id === "c01")!;
const sportIds = sports.map((s) => s.id);

function formFor(over: Record<string, string | string[]> = {}): FormData {
  const f = { ...pageFields(maya) } as Record<string, unknown>;
  const fd = new FormData();
  for (const [k, v] of Object.entries({ ...f, ...over })) {
    if (Array.isArray(v)) v.forEach((x) => fd.append(k, String(x)));
    else if (v !== undefined) fd.set(k, String(v));
  }
  return fd;
}

describe("coach page editor", () => {
  it("accepts every demo coach's page as it stands", () => {
    for (const c of coaches) expect(validatePage(pageFields(c), cities), c.id).toEqual({});
  });

  it("round-trips the form with no changes", () => {
    const parsed = parsePageForm(formFor(), sportIds);
    expect(diffFields(maya, parsed)).toEqual({});
  });

  it("keeps only changed fields in the draft and applies them", () => {
    const parsed = parsePageForm(formFor({ pricePersonal: "250" }), sportIds);
    const draft = diffFields(maya, parsed);
    expect(draft).toEqual({ pricePersonal: 250 });
    expect(applyDraft(maya, draft).pricePersonal).toBe(250);
  });

  it("sends a name change to review, but not a price change", () => {
    expect(touchesSensitive(maya, parsePageForm(formFor({ name: "Maya Oren-Levi" }), sportIds))).toBe(true);
    expect(touchesSensitive(maya, parsePageForm(formFor({ pricePersonal: "250" }), sportIds))).toBe(false);
  });

  it("enforces the headline limit and required prices", () => {
    const errors = validatePage(
      parsePageForm(formFor({ headline: "x".repeat(LIMITS.headline + 1), pricePersonal: "" }), sportIds),
      cities,
    );
    expect(errors.headline).toBeDefined();
    expect(errors.pricePersonal).toBeDefined();
  });

  it("drops the price of a format the coach stops offering", () => {
    const parsed = parsePageForm(formFor({ formats: ["group"] }), sportIds);
    expect(parsed.pricePersonal).toBeUndefined();
    expect(validatePage(parsed, cities)).toEqual({});
  });

  it("never lets the editor set the kids audience or an unknown sport", () => {
    const parsed = parsePageForm(formFor({ audiences: ["adults", "kids"], sportIds: ["running", "curling"] }), sportIds);
    expect(parsed.audiences).toEqual(["adults"]);
    expect(parsed.sportIds).toEqual(["running"]);
  });
});
