import { describe, expect, it } from "vitest";
import { coaches } from "./data/coaches";
import { parseFilters, serializeFilters } from "./filters";
import {
  countMatches,
  hasAvailability,
  matches,
  mostRestrictiveFilter,
  priceFor,
  recommendedScore,
  search,
} from "./search";
import type { CoachProfile } from "./types";

const base: CoachProfile = {
  id: "t1",
  name: "Test Coach",
  gender: "female",
  sportIds: ["running"],
  headline: "",
  yearsExperience: 1,
  formats: ["personal", "group"],
  pricePersonal: 200,
  priceGroup: 60,
  sessionMinutes: 60,
  equipment: "coach",
  levels: ["beginner"],
  audiences: ["adults"],
  languages: ["Hebrew"],
  locationTypes: ["outdoors"],
  city: "Tel Aviv",
  accentColor: "accent-1",
  galleryCount: 0,
  hasVideo: false,
  cancellationPolicy: "flexible_24h",
  status: "approved",
  certificateVerified: true,
  ratingAvg: 4.5,
  ratingCount: 4,
  availability: [{ weekday: 0, startTime: "07:00", endTime: "09:00" }],
};
const coach = (over: Partial<CoachProfile>): CoachProfile => ({ ...base, ...over });

describe("mock data", () => {
  it("has about 18 approved coaches across several sports", () => {
    expect(coaches.length).toBe(18);
    expect(new Set(coaches.flatMap((c) => c.sportIds)).size).toBeGreaterThanOrEqual(5);
  });
  it("includes new coaches with no reviews, and no kids audience (off in MVP)", () => {
    expect(coaches.filter((c) => c.ratingCount === 0).length).toBe(3);
    expect(coaches.some((c) => c.audiences.includes("kids"))).toBe(false);
  });
  it("only states prices for formats the coach offers", () => {
    for (const c of coaches) {
      expect(c.formats.includes("personal")).toBe(c.pricePersonal !== undefined);
      expect(c.formats.includes("group")).toBe(c.priceGroup !== undefined);
    }
  });
});

describe("matches", () => {
  it("requires a sport", () => {
    expect(matches(base, {})).toBe(false);
    expect(matches(base, { sport: "yoga" })).toBe(false);
    expect(matches(base, { sport: "running" })).toBe(true);
  });
  it("never returns unapproved coaches", () => {
    expect(matches(coach({ status: "pending" }), { sport: "running" })).toBe(false);
  });
  it("filters by format", () => {
    expect(matches(coach({ formats: ["group"], pricePersonal: undefined }), { sport: "running", format: "personal" })).toBe(false);
  });
  it("filters by coach gender", () => {
    expect(matches(coach({}), { sport: "running", gender: "female" })).toBe(true);
    expect(matches(coach({}), { sport: "running", gender: "male" })).toBe(false);
  });
  it("compares max price against the chosen format, or the cheapest offered", () => {
    expect(matches(base, { sport: "running", maxPrice: 100 })).toBe(true); // group 60
    expect(matches(base, { sport: "running", maxPrice: 100, format: "personal" })).toBe(false);
    expect(priceFor(base)).toBe(60);
  });
  it("filters by equipment", () => {
    expect(matches(base, { sport: "running", equipment: "coach_brings" })).toBe(true);
    expect(matches(base, { sport: "running", equipment: "has_own" })).toBe(false);
  });
  it("matches any of the chosen location types", () => {
    expect(matches(base, { sport: "running", locationTypes: ["online", "outdoors"] })).toBe(true);
    expect(matches(base, { sport: "running", locationTypes: ["online"] })).toBe(false);
  });
  it("filters by city, level and audience", () => {
    expect(matches(base, { sport: "running", city: "Ramat Gan" })).toBe(false);
    expect(matches(base, { sport: "running", level: "advanced" })).toBe(false);
    expect(matches(base, { sport: "running", audience: "teens" })).toBe(false);
  });
  it("excludes new coaches from a 4+ rating filter", () => {
    expect(matches(coach({ ratingAvg: 0, ratingCount: 0 }), { sport: "running", minRating: 4 })).toBe(false);
    expect(matches(coach({ ratingAvg: 3.9 }), { sport: "running", minRating: 4 })).toBe(false);
    expect(matches(base, { sport: "running", minRating: 4 })).toBe(true);
  });
});

describe("availability", () => {
  it("buckets weekday slots by time of day", () => {
    expect(hasAvailability(base, "morning")).toBe(true);
    expect(hasAvailability(base, "evening")).toBe(false);
    expect(hasAvailability(base, "weekend")).toBe(false);
  });
  it("treats Friday and Saturday as weekend, not as morning", () => {
    const fri = coach({ availability: [{ weekday: 5, startTime: "08:00", endTime: "10:00" }] });
    expect(hasAvailability(fri, "weekend")).toBe(true);
    expect(hasAvailability(fri, "morning")).toBe(false);
  });
});

describe("sorting", () => {
  it("never buries a new coach under the recommended sort", () => {
    const fresh = coach({ id: "new", ratingAvg: 0, ratingCount: 0 });
    const weak = coach({ id: "weak", ratingAvg: 3, ratingCount: 5 });
    const strong = coach({ id: "strong", ratingAvg: 5, ratingCount: 5 });
    expect(search([weak, fresh, strong], { sport: "running" }).map((c) => c.id)).toEqual(["strong", "new", "weak"]);
    expect(recommendedScore(fresh)).toBeGreaterThan(0);
  });
  it("sorts by price ascending for the chosen format", () => {
    const a = coach({ id: "a", pricePersonal: 300 });
    const b = coach({ id: "b", pricePersonal: 150 });
    expect(search([a, b], { sport: "running", format: "personal", sort: "price" }).map((c) => c.id)).toEqual(["b", "a"]);
  });
});

describe("most restrictive filter", () => {
  it("suggests the removal that brings back the most coaches", () => {
    const f = { sport: "boxing", maxPrice: 50, level: "beginner" as const };
    expect(countMatches(coaches, f)).toBe(0);
    const suggestion = mostRestrictiveFilter(coaches, f);
    expect(suggestion?.key).toBe("maxPrice");
    expect(suggestion?.count).toBe(countMatches(coaches, { sport: "boxing", level: "beginner" }));
  });
  it("returns null when no optional filter is set", () => {
    expect(mostRestrictiveFilter(coaches, { sport: "boxing" })).toBeNull();
  });
});

describe("URL round trip", () => {
  it("serializes and parses back the same filters", () => {
    const f = {
      sport: "yoga",
      format: "personal" as const,
      gender: "male" as const,
      maxPrice: 250,
      locationTypes: ["online" as const, "client_home" as const],
      times: ["evening" as const],
      minRating: 4 as const,
      sort: "price" as const,
    };
    expect(parseFilters(new URLSearchParams(serializeFilters(f)))).toEqual(expect.objectContaining(f));
  });
  it("drops invalid values and the disabled kids audience", () => {
    const f = parseFilters({ sport: "yoga", format: "solo", maxPrice: "-5", audience: "kids", place: "moon,online" });
    expect(f.format).toBeUndefined();
    expect(f.maxPrice).toBeUndefined();
    expect(f.audience).toBeUndefined();
    expect(f.locationTypes).toEqual(["online"]);
  });
});
