-- Course Feedback App: table, public view, row level security.
-- Run once in Supabase: Dashboard -> your project -> SQL Editor -> New query -> paste -> Run.
-- Safe to re-run: it drops and recreates the view and policy, and only creates the table if missing.

-- 1. Main table (private: names and mobile numbers live here) ---------------------------------
create table if not exists public.feedback (
  id          uuid        primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  rating      integer     not null check (rating between 1 and 5),
  name        text        not null check (char_length(btrim(name)) between 2 and 60),
  -- Stored in E.164 form, e.g. +919876543210. India: exactly 10 digits after +91.
  -- Other codes: 1-3 digit code + 7-12 digit number (8-15 digits in total).
  mobile      text        not null unique check (
                case when mobile like '+91%'
                     then mobile ~ '^\+91[0-9]{10}$'
                     else mobile ~ '^\+[1-9][0-9]{7,14}$'
                end),
  comment     text        not null check (char_length(btrim(comment)) between 10 and 500),
  consent     boolean     not null check (consent = true),
  is_hidden   boolean     not null default false
);

create index if not exists feedback_created_at_idx on public.feedback (created_at desc);

-- 2. Row level security: the public may add a row, never read one ------------------------------
alter table public.feedback enable row level security;

drop policy if exists "public can submit feedback" on public.feedback;
create policy "public can submit feedback"
  on public.feedback
  for insert
  to anon, authenticated
  with check (consent = true and is_hidden = false);
-- No SELECT, UPDATE or DELETE policy exists, so the public key cannot do any of those.

-- Supabase grants everything on new tables to anon/authenticated by default. Take it all back,
-- then allow INSERT on only the columns a participant fills in. id, created_at and is_hidden
-- can therefore only ever take their defaults when the public inserts.
revoke all on public.feedback from anon, authenticated;
grant insert (rating, name, mobile, comment, consent) on public.feedback to anon, authenticated;

-- 3. Public dashboard view: rating, comment and time only --------------------------------------
-- The view runs with its owner's rights (security_invoker = false), so it can read past RLS,
-- but it only ever exposes these three columns. Hidden comments come through as NULL; their
-- rating still counts. Supabase's linter flags this as a "security definer view" - that is
-- intentional here.
drop view if exists public.public_feedback;
create view public.public_feedback
  with (security_invoker = false)
as
select
  created_at,
  rating,
  case when is_hidden then null else comment end as comment
from public.feedback;

revoke all on public.public_feedback from anon, authenticated;
grant select on public.public_feedback to anon, authenticated;
