-- McGangBang Invitational: live round scores (the strip across the top of the site)
-- Paste this whole file into Supabase > SQL Editor and click Run.
--
-- BEFORE YOU RUN IT: change the passcode on the line marked  <-- YOUR PASSCODE
-- (this file is public on GitHub, so never commit your real passcode here).
--
-- How it works
--   * One row per player per round: their score to par for that round (-3, 0, +7 ...).
--   * Anyone can read the scores (get_scores). Only someone with the passcode
--     can change them (set_score), which is what score.html uses.
--   * The passcode is stored hashed. After 10 wrong tries in 15 minutes,
--     scoring locks for 15 minutes.
--   * Safe to run again. To change the passcode later, edit it and run again.

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.scores (
  player      text not null check (player in ('Ivan', 'Edward', 'Carlos', 'Brandon', 'Anthony', 'Alan')),
  round       int  not null check (round between 1 and 3),
  to_par      int  not null check (to_par between -40 and 99),
  updated_at  timestamptz not null default now(),
  primary key (player, round)
);

create table if not exists public.score_admin (
  id        int primary key default 1 check (id = 1),
  pin_hash  text not null
);

create table if not exists public.score_fails (
  at  timestamptz not null default now()
);

alter table public.scores      enable row level security;
alter table public.score_admin enable row level security;
alter table public.score_fails enable row level security;
revoke all on public.scores, public.score_admin, public.score_fails from anon, authenticated;

insert into public.score_admin (id, pin_hash)
values (1, extensions.crypt('CHANGE-ME', extensions.gen_salt('bf')))   -- <-- YOUR PASSCODE
on conflict (id) do update set pin_hash = excluded.pin_hash;

-- ---------- What the website can call ----------

create or replace function public.get_scores()
returns table (player text, round int, to_par int, updated_at timestamptz)
language sql stable security definer set search_path = public as $$
  select player, round, to_par, updated_at from public.scores order by round, to_par;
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

-- p_to_par = null clears that player's score for the round
create or replace function public.set_score(p_pin text, p_player text, p_round int, p_to_par int)
returns text
language plpgsql security definer set search_path = public as $$
declare v text;
begin
  v := public.score_pin_ok(p_pin);
  if v <> 'ok' then return v; end if;
  if p_to_par is null then
    delete from public.scores where player = p_player and round = p_round;
  else
    insert into public.scores (player, round, to_par, updated_at)
    values (p_player, p_round, p_to_par, now())
    on conflict (player, round) do update set to_par = excluded.to_par, updated_at = now();
  end if;
  return 'ok';
end $$;

revoke all on function public.get_scores(), public.score_pin_ok(text), public.check_score_pin(text),
  public.set_score(text, text, int, int) from public;
revoke all on function public.score_pin_ok(text) from anon, authenticated;
grant execute on function public.get_scores(), public.check_score_pin(text),
  public.set_score(text, text, int, int) to anon, authenticated;
