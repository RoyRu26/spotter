# Spotter

Two-sided app connecting people who want to start a sport with personal and group coaches. Product context: [PRODUCT.md](PRODUCT.md). The full product spec (`SPEC.md`) is kept private and is not part of this repository.

Current stage: mobile-first Hebrew (RTL) web app on demo data. Search with filters and the coach page work; booking, auth, coach side and admin are not built yet. No Supabase yet.

## Run

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # search logic unit tests (Vitest)
npm run lint && npm run typecheck && npm run build
```

## Structure

- `src/lib/types.ts`: domain types, mirroring the SPEC data model.
- `src/lib/data/`: demo sports, coaches (15) and reviews. Ratings are derived from reviews.
- `src/lib/coaches.ts`: the data access layer. Screens only call these async functions; swap their bodies for Supabase queries.
- `src/lib/search.ts`: pure matching, sorting and "most restrictive filter" logic, tested in `search.test.ts`.
- `src/lib/filters.ts`: filters ⇄ URL query string.
- `src/lib/labels.ts`: all Hebrew labels for enum values, ready for an English locale.
- `src/app/search`, `src/app/search/filters`, `src/app/coaches/[id]`: the screens.

## Notes

- Next.js 16 with Cache Components: URL-dependent parts render inside `<Suspense>`. Read `node_modules/next/dist/docs/` before changing routing or data fetching (see `AGENTS.md`).
- Styling tokens in `src/app/globals.css` are provisional until the visual direction is set (no DESIGN.md yet). Use logical properties (`ms-*`, `ps-*`, `inset-s-*`) so RTL and LTR both work.
- The filters screen counts matches on the in-memory demo data; with Supabase it needs a count request.
