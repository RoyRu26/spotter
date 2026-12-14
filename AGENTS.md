<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# Spotter: guide for AI agents

Read this before working here. It is the shared brief for every agent on this repo.

## You are not alone in this repo

Two coding agents work on Spotter, at different times, for the same person (the owner):

- **Claude Code** (Anthropic) built everything so far.
- **Codex** (OpenAI) joins from December 2026.

Neither agent remembers what the other did. The code and two files carry the context:

1. **This file**: stable context, decisions and rules.
2. **[`NOTES.md`](NOTES.md)**: the work log. **Read the latest entries before you start. Add an entry when you stop.** Say what you changed, what you left unfinished, and anything the next agent must know. Newest entry on top.

Before changing a file, check `git status` and `git diff`. Uncommitted changes may be the other agent's unfinished work, not yours to undo. If something looks wrong, write it in `NOTES.md` or tell the owner. Don't silently revert it.

Claude Code reads this file too: `CLAUDE.md` imports it.

## What Spotter is

Spotter is a two-sided marketplace connecting people who want to start a sport with personal and group coaches. Clients search and filter coaches and request a booking. Coaches get a uniform page and manage requests.

- Product context: [`PRODUCT.md`](PRODUCT.md).
- The full spec, `SPEC.md`, is private. It is gitignored, in Hebrew, and may exist locally. Read it if it's there, but **never commit it or quote it into committed files**.

## Current state

The app is a responsive web app for a presentation, running **entirely on demo data with no backend**.

What works:

- **Landing page** (`/`): start-lights intro and a sports grid.
- **Search** (`/search`): filters (including coach gender) and the full filters screen.
- **Coach page** (`/coaches/[id]`): live reviews and rating.
- **Sign-in** (`/sign-in`): pick a demo client (`u1`, `u2`) or one of the 18 demo coaches.
- **Coach side**:
  - "My page" (`/coach`) with its review status.
  - The page editor (`/coach/edit`), which follows the SPEC's fields and limits. A name change sends the page back to review.
  - Booking requests (`/coach/bookings`).
- **Booking flow**, through to a review:
  1. The client requests a session (`/coaches/[id]/book`).
  2. The coach accepts or declines within 24h.
  3. The coach marks the session as held, or not held.
  4. The client writes a review (`/bookings/[id]/review`).
  5. The coach replies once.
  6. The review and the new rating appear on the coach page.
- **Demo-only helpers**:
  - "Demo: approve it now" on a coach page waiting for review.
  - "Demo: skip to after the session" on a confirmed booking.
  - "Reset the demo" on the profile screen.

Not built yet: the coach sign-up wizard, calendar and availability editing, uploads, notifications, payment, reports, the admin console, and real auth and Supabase.

Coach photos: all 18 demo portraits exist, in `public/coaches/c01.jpeg` through `c18.jpeg`. Each one is listed in `src/lib/data/photos.ts`. Coaches without a photo show an initials plate.

## Architecture

- **Next.js 16.5 (App Router, React 19), TypeScript, Tailwind 4, Vitest.** This Next.js differs from what you may know. Read `node_modules/next/dist/docs/` before touching routing, caching or data fetching (see the block at the top).
- **`cacheComponents` is on.** Anything that reads `cookies()`, `searchParams`, `params` or the current time must render inside `<Suspense>`. For the current time in render, use `requestNow()` from `src/lib/bookings.ts`, which calls `connection()` first. Never call `new Date()` directly in a server component.
- **Demo state lives in cookies, set by Server Actions:**
  - `spotter_demo`: who is signed in, plus the coach's page edits. Handled in `src/lib/session.ts`.
  - `spotter_bk_<id>`: one cookie per booking. Handled in `src/lib/bookings.ts`.
  - A client and a coach in the same browser therefore see the same bookings.
- **Swappable data layer.** Screens only call the async functions in `src/lib/coaches.ts`, `src/lib/session.ts` and `src/lib/bookings.ts`. Moving to Supabase means replacing those function bodies, not the screens.
- **Pure, unit-tested rules:**
  - `src/lib/search.ts`: filtering and sorting.
  - `src/lib/coachEdit.ts`: page-editor validation.
  - `src/lib/bookingRules.ts`: booking states, open slots, who may do what, and time helpers.
  - Times are Israel wall-clock strings, `"YYYY-MM-DDTHH:MM"`.
- **Plain versus live functions.** `getReviewsLive`, `getCoachLive` and `searchCoachesLive` include the reviews written in the demo, so they read cookies. The landing page uses the plain versions because it is prerendered.
- **Server Actions**: `src/app/sign-in/actions.ts`, `src/app/coach/actions.ts` and `src/app/bookings/actions.ts`. After a write they call `revalidatePath("/", "layout")` so the browser drops stale pages.
- **Don't redirect from a page to sign-in.** Pages that need a session render `<SignInPrompt>` instead. A redirect from inside Suspense got cached by the client router and sent people back to sign-in after they had signed in.

## Design rules

The owner chose these. Keep them unless the owner says otherwise.

- **Language:** UI language is **English, LTR**. The labels live in `src/lib/labels.ts`. Use logical properties (`ms-*`, `ps-*`, `start-*`) so a Hebrew RTL locale can be added later.
- **Visual direction:** a motorsport "driver card" look, inspired by nickho-motorsports.nl and jaguarracing.com:
  - A black track with thin vertical grid lines.
  - Huge condensed numerals and names, set in Anton, the only display face. Body text is Heebo.
  - The tokens are in `src/app/globals.css`.
- **Colour:**
  - The only brand or action colour is electric blue `--signal #2F6BFF`. **Never yellow.**
  - Each coach has one of six accent colours, used for their page.
- **Hovers:**
  - Big grid-cell buttons hover to **gray** (`bg-raised`), not blue.
  - Cells in the landing grid glow blue around the cursor.
  - Hover fills only the inside of a cell.
- **Outlined buttons and chips need `bg-canvas`**, so the grid lines don't show through them.
- **Coach photos** use their original colours (`CoachPhoto` in `src/components/CoachBits.tsx`).
- **Don't use the Impeccable design skill.** The owner rejected it. Its leftover state in `.impeccable/` is gitignored.
- **Demo framing:** every person, review and number is fictional, and the "Demo data" banner stays. Keep demo-only controls visibly labelled "Demo:".

## Commands

```bash
npm run dev          # http://localhost:3000 (the owner usually has one running)
npm test             # Vitest
npm run typecheck && npm run lint && npm run build
```

Before you say a change is done: run typecheck, lint, test and build, and look at the change in a browser at phone width (390px) and desktop width (1440px).

## Git rules

- Commit or push **only when the owner asks**. Work on a branch, not `main`.
- Commit as the owner's GitHub noreply address, already set in the local git config. Never put the owner's personal email or other private details into commits, files or requests to outside services.
- Never commit `SPEC.md`, `.env*` or `.impeccable/`.
- Remote: `github.com/RoyRu26/spotter`, a public repo.
- The owner talks in Hebrew. Keep code, comments and UI text in English.
