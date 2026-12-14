# Spotter

Two-sided app connecting people who want to start a sport with personal and group coaches. Product context: [PRODUCT.md](PRODUCT.md). The full product spec (`SPEC.md`) is kept private and is not part of this repository.

Current stage: responsive (mobile-first) English web app on demo data, with a landing page, search, coach pages, demo sign-in for clients and coaches, the coach's own page and editor, and the booking flow through to reviews. No backend yet: demo state lives in cookies. Admin, calendar, uploads and payment are not built yet.

Agents working on this repo: read [AGENTS.md](AGENTS.md) and [NOTES.md](NOTES.md) first.

## Run

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # search logic unit tests (Vitest)
npm run lint && npm run typecheck && npm run build
```

## Structure

- `src/lib/types.ts`: domain types, mirroring the SPEC data model.
- `src/lib/data/`: demo sports, coaches (18), clients and reviews. Ratings are derived from reviews.
- `src/lib/coaches.ts`: the data access layer. Screens only call these async functions; swap their bodies for Supabase queries.
- `src/lib/search.ts`: pure matching, sorting and "most restrictive filter" logic, tested in `search.test.ts`.
- `src/lib/filters.ts`: filters ⇄ URL query string.
- `src/lib/labels.ts`: all English labels for enum values, ready for a Hebrew locale.
- `src/app/search`, `src/app/search/filters`, `src/app/coaches/[id]`: the screens.

## Notes

- Next.js 16 with Cache Components: URL-dependent parts render inside `<Suspense>`. Read `node_modules/next/dist/docs/` before changing routing or data fetching (see `AGENTS.md`).
- Styling tokens live in `src/app/globals.css` (motorsport "driver card" direction). Use logical properties (`ms-*`, `ps-*`, `inset-s-*`) so RTL and LTR both work.
- The filters screen counts matches on the in-memory demo data; with Supabase it needs a count request.
