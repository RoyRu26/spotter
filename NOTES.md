# Work log

This is a shared log for the agents working on Spotter (Claude Code and Codex). Newest entry goes on top. Before you start, read the latest entries. When you stop, add one.

Every entry gives the date, the agent, what changed, what is unfinished, and what the next agent should know.

---

## 2026-12-14 · Codex · Natural portrait colours

Removed the coach accent overlay, grayscale and contrast filters from CoachPhoto and updated the shared design guidance. Verified all 18 picker portraits and a public profile at 390px and 1440px. Typecheck, lint, 40 unit tests and the production build passed.

## 2026-12-14 · Codex · Complete demo coach portraits

Generated 13 fictional portraits with ImageGen for c06–c18, saved them as optimized 1024 × 1280 JPEGs in public/coaches, and registered them in the photo map. All 18 coaches now have photos. Verified the full coach picker and a public profile in Playwright at 390px and 1440px. All 40 tests, typecheck, lint and the production build passed.

## 2026-12-14 · Codex · Sport icon hover

Sport icon outlines now pick up the blue cursor glow on the home grid, search picker and coach editor. Selected blue chips keep a light outline for contrast. Verified hover and reset on desktop and neutral touch styling in Playwright at 1440px and 390px. Typecheck, lint, all 40 tests and the production build passed.

## 2026-12-14 · Codex · Sport icons

Added matching outline icons to all seven sport choices on the landing page, search picker and coach editor. The shared SportIcon uses Lucide and two matching drawings for yoga and Pilates. Verified all three screens with Playwright at 390px and 1440px, including navigation, label fit and checkbox selection. Typecheck, lint, 40 tests and the production build passed.

## 2026-12-14 · Codex · Presentation rehearsal

Profile now offers “Demo: load sample bookings as Noa” when this browser has no bookings. It opens Noa Ben-David’s bookings with Maya Oren, including a pending request, a confirmed session and a completed session with a review. The future dates come from Maya’s actual demo availability. Switch to Maya from Profile to show the coach side.

Ran the full journey in separate Playwright browser contexts at 390px and 1440px: loaded samples, searched running with a beginner filter, booked a new time, switched roles, accepted and marked the session, posted a review and reply, verified both on Maya’s public page, and reset the demo. All 40 unit tests, typecheck and production build passed. Lint exited successfully with the two previously noted diagnostics. The coach calendar is still a placeholder.

## 2026-12-14 · Codex

**Onboarding:** read AGENTS.md, CLAUDE.md, README.md, PRODUCT.md, the local private spec, this log and the coach photo instructions. Inspected the domain types, demo stores, search, coach editing, booking rules and Server Actions, plus installed Next.js documentation for Server Actions and request-time rendering.

**Validation:** all 40 tests pass; typecheck passes; lint exits successfully with two diagnostics from jsx-ast-utils about AwaitExpression. No production build or new browser verification was performed during onboarding.

**Changes:** this log entry only. Existing uncommitted work on `redesign-english-coach-side` was preserved. No commit or push.

**Next agent:** booking state is browser-local demo data, not shared across browsers. Keep the chosen motorsport design and English UI. No implementation task was selected in this session.

## 2026-12-14 · Claude Code

**Done this session (all on branch `redesign-english-coach-side`):**

- Booking flow through to a review:
  - client request
  - coach accept or decline
  - "took place" or "didn't take place"
  - client review
  - one coach reply
- Demo client sign-in, and one sign-in screen at `/sign-in`. The old `/coach/sign-in` now redirects there.
- Profile screen: switch role, sign out, and "Reset the demo".
- Outlined buttons and chips get `bg-canvas`, so the grid lines don't show through them.
- The landing headline now appears after 0.8s instead of 1.4s, and the start lights run faster.
- `AGENTS.md`: added the shared agent guide. Added `CLAUDE.md` (it imports `AGENTS.md`). Added this log.

**State of git:** everything up to the coach page editor is committed and pushed. The rest is **uncommitted**: the booking flow, the sign-in changes, the button fix, the faster headline and these docs. The owner hasn't asked to commit it yet. Don't commit or revert it without the owner.

**Unfinished / next ideas:**

- Photos for coaches c06–c18. The owner is generating them. Add each file to `public/coaches/` and list it in `src/lib/data/photos.ts`.
- Calendar screen for coaches (`/coach/calendar` is "coming soon"): weekly hours and blocked dates. The slot logic is already in `src/lib/bookingRules.ts` (`openSlots`).
- The landing page lineup uses plain (non-live) ratings on purpose, because the page is prerendered.

**Gotchas found:**

- A redirect to sign-in from inside a Suspense boundary got cached by the client router. Render `<SignInPrompt>` instead (see `AGENTS.md`).
- Reading the current time in render needs `requestNow()`. Otherwise Next 16 errors with "unstable value `new Date()`".
- In Playwright, the client router keeps earlier pages mounted but hidden. Use `main:visible` or `:visible` selectors.
