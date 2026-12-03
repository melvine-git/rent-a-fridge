# Rent-a-Fridge

- Next.js 16 (App Router), React 19, TypeScript, Tailwind v4. Package manager: `pnpm` (plain `npm`/`npx` resolve to a broken WSL stub in this shell; use `pnpm exec`).
- Node 24 required (`engines` in package.json). `@supabase/supabase-js` throws on Node 20 ("native WebSocket not found"); for one-off scripts on Node 20, add `--experimental-websocket`.
- Checks: `pnpm exec tsc --noEmit -p .`, `pnpm lint`, `pnpm build`. If the build fails on `.next/dev/types/validator.ts`, delete `.next/dev/types` (stale cache from another branch).
- Data lives in Supabase (Postgres + Storage), accessed only server-side in `src/lib/db.ts` / `src/lib/uploads.ts` with `SUPABASE_URL` and `SUPABASE_SECRET_KEY` (in `.env.local` locally, Vercel env vars in production). Local dev and the live site share the same Supabase data.
- Schema: `supabase/migrations/`. Each table stores one record per row as `data jsonb`; `readDb()` loads everything and `writeDb(db)` upserts/deletes only changed rows.
- `data/db.json` is the old file store, kept only as the source for `scripts/seed-supabase.mjs`.
- Auth: session-cookie login (`raf_session`) backed by `admins` + `sessions` tables — see `supabase/migrations/20261215000000_auth.sql`. `src/lib/auth.ts` does scrypt hashing and session CRUD against Supabase directly; `src/lib/auth-actions.ts` holds the server actions. Every `readDb`/`writeDb` call in `src/lib/db.ts` requires a valid session in a request context. First run seeds `admin` / `admin123`.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
