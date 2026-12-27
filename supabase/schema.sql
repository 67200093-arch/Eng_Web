-- =============================================================================
-- supabase/schema.sql
-- Run in: Supabase Dashboard -> SQL Editor. Safe to run more than once.
-- Creates: profiles, study_sessions, practice_attempts, RLS, minute totals,
--          and a public Storage bucket for listening audio.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. Tables
-- -----------------------------------------------------------------------------

create table if not exists public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  display_name text check (char_length(display_name) <= 80),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create table if not exists public.study_sessions (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null default auth.uid()
                     references auth.users (id) on delete cascade,
  skill_type       text not null
                     check (skill_type in ('listening', 'reading', 'writing')),
  started_at       timestamptz not null default now(),
  -- Set by the server on every heartbeat, so it always holds the last time the
  -- session was active, even if the browser crashed.
  ended_at         timestamptz,
  duration_seconds integer not null default 0 check (duration_seconds >= 0),
  check (ended_at is null or ended_at >= started_at),
  -- Target of the composite foreign key in practice_attempts.
  unique (id, user_id)
);

create table if not exists public.practice_attempts (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid()
                references auth.users (id) on delete cascade,
  session_id  uuid,
  skill_type  text not null
                check (skill_type in ('listening', 'reading', 'writing')),
  -- Match the ids used in src/content/. question_id is null when the row
  -- stores the result of a whole exercise set.
  exercise_id text not null check (char_length(exercise_id) between 1 and 100),
  question_id text check (char_length(question_id) between 1 and 100),
  -- Examples: {"choice":"B"}, {"text":"Dear Ms. Lee, ..."}
  answer      jsonb not null default '{}'::jsonb
                check (pg_column_size(answer) <= 65536),
  is_correct  boolean,          -- null for writing and for whole-set rows
  score       numeric(6, 2) check (score >= 0),
  max_score   numeric(6, 2) check (max_score > 0),
  created_at  timestamptz not null default now(),
  check (score is null or max_score is null or score <= max_score),
  -- Including user_id stops an attempt from pointing at someone else's session.
  foreign key (session_id, user_id)
    references public.study_sessions (id, user_id)
    on delete set null (session_id)
);

-- Time spent on the site. Only add_usage() (section 6) can change it.
alter table public.profiles
  add column if not exists usage_seconds integer not null default 0,
  add column if not exists usage_saved_at timestamptz;

-- -----------------------------------------------------------------------------
-- 2. Indexes
-- -----------------------------------------------------------------------------

create index if not exists study_sessions_user_started_idx
  on public.study_sessions (user_id, started_at);

create index if not exists practice_attempts_user_created_idx
  on public.practice_attempts (user_id, created_at);

create index if not exists practice_attempts_session_idx
  on public.practice_attempts (session_id, user_id);

-- -----------------------------------------------------------------------------
-- 3. Triggers
-- -----------------------------------------------------------------------------

-- 3a. Create a profile whenever a user signs up. An error here would block the
--     sign-up itself, so the name is trimmed to fit the column's limit.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    nullif(left(trim(coalesce(
      new.raw_user_meta_data ->> 'display_name',  -- our registration form
      new.raw_user_meta_data ->> 'full_name',     -- OAuth providers, later
      new.raw_user_meta_data ->> 'name',
      ''
    )), 80), '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Create profiles for accounts that existed before this script was run.
insert into public.profiles (id)
select id from auth.users
on conflict (id) do nothing;

-- 3b. Keep profiles.updated_at current.
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

revoke execute on function public.touch_updated_at() from public, anon, authenticated;

drop trigger if exists profiles_touch_updated_at on public.profiles;
create trigger profiles_touch_updated_at
  before update on public.profiles
  for each row execute function public.touch_updated_at();

-- 3c. Make heartbeats safe:
--     * a late, out-of-order heartbeat can never lower the saved time
--     * the saved time can never exceed the real time since the session began
create or replace function public.guard_study_heartbeat()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  elapsed integer :=
    ceil(extract(epoch from (clock_timestamp() - old.started_at)))::integer;
begin
  new.duration_seconds := greatest(
    old.duration_seconds,
    least(new.duration_seconds, elapsed)
  );
  new.ended_at := clock_timestamp();
  return new;
end;
$$;

revoke execute on function public.guard_study_heartbeat() from public, anon, authenticated;

drop trigger if exists study_sessions_guard_heartbeat on public.study_sessions;
create trigger study_sessions_guard_heartbeat
  before update of duration_seconds on public.study_sessions
  for each row execute function public.guard_study_heartbeat();

-- -----------------------------------------------------------------------------
-- 4. Privileges: which columns the browser may write.
--    RLS (section 5) then decides which rows.
-- -----------------------------------------------------------------------------

revoke all on public.profiles, public.study_sessions, public.practice_attempts
  from anon, authenticated;

grant select on public.profiles, public.study_sessions, public.practice_attempts
  to authenticated;

grant update (display_name) on public.profiles to authenticated;

-- started_at and ended_at are always set by the server.
grant insert (id, user_id, skill_type) on public.study_sessions to authenticated;
grant update (duration_seconds) on public.study_sessions to authenticated;

-- Attempts are append-only: a retry is a new row.
grant insert (id, user_id, session_id, skill_type, exercise_id, question_id,
              answer, is_correct, score, max_score)
  on public.practice_attempts to authenticated;

-- -----------------------------------------------------------------------------
-- 5. Row Level Security
-- -----------------------------------------------------------------------------

alter table public.profiles          enable row level security;
alter table public.study_sessions    enable row level security;
alter table public.practice_attempts enable row level security;

drop policy if exists "profiles: read own" on public.profiles;
create policy "profiles: read own" on public.profiles
  for select to authenticated
  using ((select auth.uid()) = id);

drop policy if exists "profiles: update own" on public.profiles;
create policy "profiles: update own" on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

drop policy if exists "study_sessions: read own" on public.study_sessions;
create policy "study_sessions: read own" on public.study_sessions
  for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "study_sessions: insert own" on public.study_sessions;
create policy "study_sessions: insert own" on public.study_sessions
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "study_sessions: update own" on public.study_sessions;
create policy "study_sessions: update own" on public.study_sessions
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "practice_attempts: read own" on public.practice_attempts;
create policy "practice_attempts: read own" on public.practice_attempts
  for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "practice_attempts: insert own" on public.practice_attempts;
create policy "practice_attempts: insert own" on public.practice_attempts
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

-- -----------------------------------------------------------------------------
-- 6. Study time in minutes (RPC)
--    Both functions run as the caller, so RLS still applies. Seconds are summed
--    first and rounded once, so short sessions are not lost to rounding.
-- -----------------------------------------------------------------------------

-- Overall total and the breakdown by skill. Always returns exactly one row.
--   supabase.rpc('get_study_summary').single()
create or replace function public.get_study_summary()
returns table (
  total_minutes     numeric,
  listening_minutes numeric,
  reading_minutes   numeric,
  writing_minutes   numeric
)
language sql
stable
security invoker
set search_path = ''
as $$
  select
    round(coalesce(sum(s.duration_seconds), 0) / 60.0, 1),
    round(coalesce(sum(s.duration_seconds) filter (where s.skill_type = 'listening'), 0) / 60.0, 1),
    round(coalesce(sum(s.duration_seconds) filter (where s.skill_type = 'reading'), 0) / 60.0, 1),
    round(coalesce(sum(s.duration_seconds) filter (where s.skill_type = 'writing'), 0) / 60.0, 1)
  from public.study_sessions s
  where s.user_id = (select auth.uid());
$$;

-- Daily history, newest first, in the learner's own time zone. Days without
-- study are omitted. A session counts toward the day on which it started.
--   supabase.rpc('get_daily_study_minutes', {
--     p_timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
--     p_days: 30,
--   })
create or replace function public.get_daily_study_minutes(
  p_timezone text default 'UTC',
  p_days     integer default 30
)
returns table (
  study_date        date,
  total_minutes     numeric,
  listening_minutes numeric,
  reading_minutes   numeric,
  writing_minutes   numeric
)
language sql
stable
security invoker
set search_path = ''
as $$
  select
    (s.started_at at time zone p_timezone)::date,
    round(sum(s.duration_seconds) / 60.0, 1),
    round(coalesce(sum(s.duration_seconds) filter (where s.skill_type = 'listening'), 0) / 60.0, 1),
    round(coalesce(sum(s.duration_seconds) filter (where s.skill_type = 'reading'), 0) / 60.0, 1),
    round(coalesce(sum(s.duration_seconds) filter (where s.skill_type = 'writing'), 0) / 60.0, 1)
  from public.study_sessions s
  where s.user_id = (select auth.uid())
    and s.duration_seconds > 0
    and s.started_at >= (
      ((now() at time zone p_timezone)::date
        - (least(greatest(p_days, 1), 366) - 1))::timestamp
      at time zone p_timezone
    )
  group by 1
  order by 1 desc;
$$;

revoke execute on function public.get_study_summary() from public, anon;
revoke execute on function public.get_daily_study_minutes(text, integer) from public, anon;
grant execute on function public.get_study_summary() to authenticated;
grant execute on function public.get_daily_study_minutes(text, integer) to authenticated;

-- Adds to the caller's time on the site and returns the new total. It never adds
-- more than the real time since the last save, so two windows don't count twice.
create or replace function public.add_usage(p_seconds integer)
returns integer
language sql
security definer
set search_path = ''
as $$
  update public.profiles
  set usage_seconds = usage_seconds + greatest(0, least(
        p_seconds,
        ceil(extract(epoch from now() - coalesce(usage_saved_at, created_at)))::integer
      )),
      usage_saved_at = now()
  where id = (select auth.uid())
  returning usage_seconds;
$$;

revoke execute on function public.add_usage(integer) from public, anon;
grant execute on function public.add_usage(integer) to authenticated;

-- -----------------------------------------------------------------------------
-- 7. Storage: public bucket for listening MP3s
--    Anyone with a file's URL can play it. With no write policy, uploads are
--    possible only from the Supabase Dashboard.
-- -----------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('listening-audio', 'listening-audio', true, 10485760, array['audio/mpeg'])
on conflict (id) do nothing;
