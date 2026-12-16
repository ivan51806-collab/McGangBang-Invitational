-- McGangBang Invitational: hole-by-hole scorecards
-- (the score strip, the Leaderboard and each player's scorecard all read these)
-- Paste this whole file into Supabase > SQL Editor and click Run.
--
-- BEFORE YOU RUN IT: change the passcode on the line marked  <-- YOUR PASSCODE
-- (this file is public on GitHub, so never commit your real passcode here).
--
-- How it works
--   * One row per player, per round, per hole: the strokes on that hole.
--     Score to par and "thru" are worked out on the website from these.
--   * Anyone can read them (get_holes). Only someone with the passcode can
--     change them (set_hole), which is what score.html uses.
--   * The passcode is stored hashed. After 10 wrong tries in 15 minutes,
--     scoring locks for 15 minutes.
--   * Safe to run again. To change the passcode later, edit it and run again.

create extension if not exists pgcrypto with schema extensions;

-- (an earlier version kept one running total per round; scorecards replace it)
drop function if exists public.set_score(text, text, int, int);
drop function if exists public.get_scores();
drop table if exists public.scores;

create table if not exists public.hole_scores (
  player      text not null check (player in ('Ivan', 'Edward', 'Carlos', 'Brandon', 'Anthony', 'Alan')),
  round       int  not null check (round between 1 and 3),
  hole        int  not null check (hole between 1 and 18),
  strokes     int  not null check (strokes between 1 and 20),
  updated_at  timestamptz not null default now(),
  primary key (player, round, hole)
);

create table if not exists public.score_admin (
  id        int primary key default 1 check (id = 1),
  pin_hash  text not null
);

create table if not exists public.score_fails (
  at  timestamptz not null default now()
);

alter table public.hole_scores enable row level security;
alter table public.score_admin enable row level security;
alter table public.score_fails enable row level security;
revoke all on public.hole_scores, public.score_admin, public.score_fails from anon, authenticated;

insert into public.score_admin (id, pin_hash)
values (1, extensions.crypt('CHANGE-ME', extensions.gen_salt('bf')))   -- <-- YOUR PASSCODE
on conflict (id) do update set pin_hash = excluded.pin_hash;

-- ---------- What the website can call ----------

create or replace function public.get_holes()
returns table (player text, round int, hole int, strokes int)
language sql stable security definer set search_path = public as $$
  select player, round, hole, strokes from public.hole_scores order by round, player, hole;
$$;

-- 'ok' | 'bad_pin' | 'locked'
create or replace function public.score_pin_ok(p_pin text)
returns text
language plpgsql security definer set search_path = public, extensions as $$
begin
  delete from public.score_fails where at < now() - interval '1 day';
  if (select count(*) from public.score_fails where at > now() - interval '15 minutes') >= 10 then
    return 'locked';
  end if;
  if exists (select 1 from public.score_admin where pin_hash = extensions.crypt(coalesce(p_pin, ''), pin_hash)) then
    return 'ok';
  end if;
  insert into public.score_fails default values;
  return 'bad_pin';
end $$;

create or replace function public.check_score_pin(p_pin text)
returns text
language sql security definer set search_path = public as $$
  select public.score_pin_ok(p_pin);
$$;

-- p_strokes = null clears that hole
create or replace function public.set_hole(p_pin text, p_player text, p_round int, p_hole int, p_strokes int)
returns text
language plpgsql security definer set search_path = public as $$
declare v text;
begin
  v := public.score_pin_ok(p_pin);
  if v <> 'ok' then return v; end if;
  if p_strokes is null then
    delete from public.hole_scores where player = p_player and round = p_round and hole = p_hole;
  else
    insert into public.hole_scores (player, round, hole, strokes, updated_at)
    values (p_player, p_round, p_hole, p_strokes, now())
    on conflict (player, round, hole) do update set strokes = excluded.strokes, updated_at = now();
  end if;
  return 'ok';
end $$;

revoke all on function public.get_holes(), public.score_pin_ok(text), public.check_score_pin(text),
  public.set_hole(text, text, int, int, int) from public;
revoke all on function public.score_pin_ok(text) from anon, authenticated;
grant execute on function public.get_holes(), public.check_score_pin(text),
  public.set_hole(text, text, int, int, int) to anon, authenticated;
