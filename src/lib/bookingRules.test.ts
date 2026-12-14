import { describe, expect, it } from "vitest";
import {
  addMinutes,
  canCancel,
  canMark,
  canReply,
  canReview,
  effectiveStatus,
  hoursToRespond,
  isOpen,
  nowLocal,
  openSlots,
  ratingOf,
  showsContact,
  weekdayOf,
} from "./bookingRules";
import { coaches } from "./data/coaches";
import type { Booking } from "./types";

// Maya (c01): Sun–Thu 06:00–08:30, Fri 07:00–10:00, 60-minute sessions, group of 12.
const maya = coaches.find((c) => c.id === "c01")!;
// Sunday 13 Dec 2026, 09:00 Israel time.
const NOW = "2026-12-13T09:00";

const booking = (over: Partial<Booking> = {}): Booking => ({
  id: "b1",
  clientId: "u1",
  coachId: "c01",
  format: "personal",
  startsAt: "2026-12-14T06:00",
  endsAt: "2026-12-14T07:00",
  price: 220,
  status: "requested",
  createdAt: NOW,
  ...over,
});

describe("time helpers", () => {
  it("formats now in Israel time", () => {
    // 07:30 UTC in winter is 09:30 in Israel.
    expect(nowLocal(new Date("2026-12-13T07:30:00Z"))).toBe("2026-12-13T09:30");
  });
  it("adds minutes across midnight and knows the weekday", () => {
    expect(addMinutes("2026-12-13T23:30", 60)).toBe("2026-12-14T00:30");
    expect(weekdayOf("2026-12-13T00:00")).toBe(0);
  });
});

describe("open slots", () => {
  it("steps through weekly hours by session length, from the lead time on", () => {
    const days = openSlots(maya, "personal", [], NOW);
    expect(days).toHaveLength(14);
    // Today's 06:00–08:30 window is already past.
    expect(days[0].slots).toEqual([]);
    expect(days[1].slots.map((s) => s.startsAt.slice(11))).toEqual(["06:00", "07:00"]);
  });
  it("hides a personal slot held by a request, and frees it once declined", () => {
    expect(isOpen(maya, "personal", "2026-12-14T06:00", [booking()], NOW)).toBe(false);
    expect(isOpen(maya, "personal", "2026-12-14T06:00", [booking({ status: "declined" })], NOW)).toBe(true);
  });
  it("fills a group meeting up to capacity", () => {
    const group = (id: string) => booking({ id, format: "group" });
    const day = (taken: Booking[]) => openSlots(maya, "group", taken, NOW)[1].slots[0];
    expect(day([group("a")]).spotsLeft).toBe(11);
    const full = Array.from({ length: 12 }, (_, i) => group(`g${i}`));
    expect(openSlots(maya, "group", full, NOW)[1].slots.map((s) => s.startsAt.slice(11))).toEqual(["07:00"]);
  });
});

describe("status over time", () => {
  it("expires a request after 24 hours without an answer", () => {
    expect(effectiveStatus(booking(), "2026-12-13T20:00")).toBe("requested");
    expect(effectiveStatus(booking({ startsAt: "2026-12-20T06:00", endsAt: "2026-12-20T07:00" }), "2026-12-14T09:00")).toBe("expired");
    expect(hoursToRespond(booking(), "2026-12-13T20:30")).toBe(13);
  });
  it("counts an unmarked session as done 48 hours after it ends", () => {
    const b = booking({ status: "confirmed" });
    expect(effectiveStatus(b, "2026-12-15T09:00")).toBe("confirmed");
    expect(effectiveStatus(b, "2026-12-16T07:00")).toBe("completed");
  });
});

describe("who can do what", () => {
  it("lets the coach mark a session only after it ends", () => {
    const b = booking({ status: "confirmed" });
    expect(canMark(b, "2026-12-14T06:30")).toBe(false);
    expect(canMark(b, "2026-12-14T07:00")).toBe(true);
  });
  it("cancels only before the session starts", () => {
    expect(canCancel(booking({ status: "confirmed" }), "2026-12-14T05:59")).toBe(true);
    expect(canCancel(booking({ status: "confirmed" }), "2026-12-14T06:00")).toBe(false);
  });
  it("opens a review only after a session took place, once, for 14 days", () => {
    const done = booking({ status: "completed" });
    expect(canReview(booking({ status: "confirmed" }), "2026-12-14T08:00")).toBe(false);
    expect(canReview(done, "2026-12-14T08:00")).toBe(true);
    expect(canReview(done, "2026-12-29T08:00")).toBe(false);
    expect(canReview({ ...done, review: { stars: 5, createdAt: NOW } }, "2026-12-14T08:00")).toBe(false);
    expect(canReview(booking({ status: "no_show" }), "2026-12-14T08:00")).toBe(false);
  });
  it("shows contact details only after the coach accepts", () => {
    expect(showsContact(booking(), NOW)).toBe(false);
    expect(showsContact(booking({ status: "confirmed" }), NOW)).toBe(true);
  });
  it("allows one coach reply per review", () => {
    expect(canReply(booking({ review: { stars: 4, createdAt: NOW } }))).toBe(true);
    expect(canReply(booking({ review: { stars: 4, createdAt: NOW, coachReply: "Thanks" } }))).toBe(false);
  });
});

describe("rating", () => {
  it("averages visible reviews", () => {
    const r = (stars: 1 | 2 | 3 | 4 | 5, hidden = false) => ({ id: "x", coachId: "c01", clientName: "A", stars, hidden, createdAt: "2026-12-01" });
    expect(ratingOf([r(5), r(4), r(1, true)])).toEqual({ ratingAvg: 4.5, ratingCount: 2 });
  });
});
