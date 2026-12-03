# Course Feedback · Gen AI Accelerator 2.0

One-page feedback form with a live results dashboard below it. React (Vite) + Supabase, hosted on Vercel.

## Setup

1. **Database.** In Supabase: your project → **SQL Editor** → New query → paste `db/schema.sql` → **Run**.
2. **Keys.** Copy `.env.example` to `.env` and fill in the Project URL and the **publishable / anon** key
   (Project Settings → API). Never use the `service_role` / secret key in this app.
3. `npm install`, then `npm run dev` → http://localhost:3400

`npm run typecheck` is the only automated check.

## Owner tasks (Supabase Table Editor → `feedback`)

- **Hide a comment:** tick `is_hidden` on the row. The comment disappears from the dashboard; its rating still counts.
- **Export:** Table Editor → `feedback` → Export → CSV.
- **Free tier pauses after 1 week idle.** Open the project before each session.

## Deleting mobile numbers (DPDP)

Run in the SQL Editor on the agreed deletion date. Ratings and comments are kept; after this the
one-response-per-number check no longer applies, so only run it once feedback has closed.

```sql
alter table public.feedback alter column mobile drop not null;
update public.feedback set mobile = null;
```
