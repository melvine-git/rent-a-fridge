# Rent-a-Fridge

- Next.js 16 (App Router), React 19, TypeScript, Tailwind v4. Package manager: `pnpm` (plain `npm`/`npx` resolve to a broken WSL stub in this shell; use `pnpm exec`).
- Node 24 required (`engines` in package.json). `@supabase/supabase-js` throws on Node 20 ("native WebSocket not found"); for one-off scripts on Node 20, add `--experimental-websocket`.
- Checks: `pnpm exec tsc --noEmit -p .`, `pnpm lint`, `pnpm build`. If the build fails on `.next/dev/types/validator.ts`, delete `.next/dev/types` (stale cache from another branch).
- Data lives in Supabase (Postgres + Storage), accessed only server-side in `src/lib/db.ts` / `src/lib/uploads.ts` with `SUPABASE_URL` and `SUPABASE_SECRET_KEY` (in `.env.local` locally, Vercel env vars in production). Local dev and the live site share the same Supabase data.
- Schema: `supabase/migrations/`. Each table stores one record per row as `data jsonb`; `readDb()` loads everything and `writeDb(db)` upserts/deletes only changed rows.
- `data/db.json` is the old file store, kept only as the source for `scripts/seed-supabase.mjs`.
- Auth: session-cookie login (`raf_session`) backed by `admins` + `sessions` tables — see `supabase/migrations/20261215000000_auth.sql`. `src/lib/auth.ts` does scrypt hashing and session CRUD against Supabase directly; `src/lib/auth-actions.ts` holds the server actions. Every `readDb`/`writeDb` call in `src/lib/db.ts` requires a valid session in a request context. First run seeds `admin` / `admin123`.
- Monitoring (Whysor IoT devices/sensors, routes `/devices`, `/sensors`): **mock data only, no API calls yet.** Types in `src/types/whysor.ts` mirror the Whysor API exactly; mock records in `src/data/whysor/` (measurements are generated deterministically and frozen at `MOCK_SNAPSHOT_TIME`). Pages must only use the server-only service `src/lib/whysor.ts` (one function per Whysor endpoint) — never import mock arrays directly. Display-only config (tag labels/units, freshness) lives in `src/lib/whysor-display.ts`. Whysor devices are not fleet units; don't link their IDs.
- If the shell has no `pnpm`, call binaries via `"/c/Program Files/nodejs/node.exe" ./node_modules/<pkg>/...` (e.g. `typescript/bin/tsc`, `eslint/bin/eslint.js`, `next/dist/bin/next build`).
- Design system: strict 8-color palette — `#bf2216` brand red + grayscale. Registered as Tailwind colors in `globals.css` `@theme`: `brand`, `ink` (#3a3a3a), `graphite` (#525252), `smoke` (#6b6b6b), `ash` (#9c9b9b), `silver` (#c6c4c4), `paper` (#efefef) — use `bg-paper`, `text-smoke` etc. No other hues allowed; statuses differentiate via gray weight + icons/labels (`TONE_CLASSES` in `src/lib/domain.ts`), red is reserved for CTAs and danger/attention. Dark mode: `--background`=#3a3a3a, `--card`=#525252.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
