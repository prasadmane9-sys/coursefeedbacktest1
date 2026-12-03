# CLAUDE.md

Course feedback app for **Gen AI Accelerator 2.0** (Humaine Labs). Vite + React 19 + TypeScript,
Supabase, Vercel. Scope and acceptance checks: `PRD.md` (if present) / the README.

Separate from `/Users/prasadmane/claude/test` (`gen-ai-feedback`, Next.js + Neon) and the other
Next.js apps under `/Users/prasadmane/`. Do not touch those from here.

## Commands
- `npm run dev` — port 3400
- `npm run typecheck` — the only automated check (no tests)

## Security model (keep it)
- The app uses **only the anon/publishable key** (`VITE_` vars are public by design).
- `feedback` table: RLS on, anon may INSERT only, and only `rating, name, mobile, comment, consent`
  (column grants). No select/update/delete policy. Never call `.select()` after the insert.
- Dashboard reads the `public_feedback` view: `created_at, rating, comment` only; comment is NULL
  when `is_hidden`. Never add name or mobile to it.
- Validation lives in both `src/lib/validation.ts` and the CHECK constraints in `db/schema.sql`;
  change them together.

Brand colours are CSS variables at the top of `src/index.css`.
