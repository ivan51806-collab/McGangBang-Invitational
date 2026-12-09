-- McGangBang Invitational: card pack database
-- Paste this whole file into Supabase > SQL Editor and click Run (once).
--
-- How it works
--   * The website can only call the three functions at the bottom.
--     It can't read or change any table directly.
--   * Player codes are stored hashed, never as plain text.
--   * Players can rip as many packs as they like. Each pull is drawn inside
--     the database using the odds in `cans` (or that player's own odds in
--     `player_odds`), and their most recent pull is the one on the board.
--   * Safe to run again: it updates everything in place.

create extension if not exists pgcrypto with schema extensions;

-- ---------- Tables ----------

create table if not exists public.cans (
  id      text primary key,               -- short id used by the website
  name    text not null,
  rarity  text not null check (rarity in ('Common', 'Rare', 'Epic', 'Legendary')),
  weight  numeric not null check (weight >= 0),   -- relative odds
  sort    int not null default 0
);

create table if not exists public.players (
  id         bigint generated always as identity primary key,
  name       text not null unique,
  code_hash  text not null
);

-- Optional per-player odds. If a player has any rows here, ONLY these are
-- used for that player's draw. These never appear on the public odds table.
create table if not exists public.player_odds (
  player_id  bigint not null references public.players(id) on delete cascade,
  can_id     text   not null references public.cans(id),
  weight     numeric not null check (weight >= 0),
  primary key (player_id, can_id)
);

-- One row per player: their latest pull, plus how many packs they've ripped.
create table if not exists public.pulls (
  player_id   bigint primary key references public.players(id) on delete cascade,
  can_id      text not null references public.cans(id),
  opened_at   timestamptz not null default now(),
  pull_count  int not null default 1
);
alter table public.pulls add column if not exists pull_count int not null default 1;

-- Lock every table: no direct access from the website at all.
alter table public.cans        enable row level security;
alter table public.players     enable row level security;
alter table public.player_odds enable row level security;
alter table public.pulls       enable row level security;
revoke all on public.cans, public.players, public.player_odds, public.pulls from anon, authenticated;

-- ---------- The cans and their public odds ----------
-- weight = relative chance. These add up to 100, so they read as percentages.

insert into public.cans (id, name, rarity, weight, sort) values
  ('paloma',    'Paloma',           'Common',    25, 1),
  ('tamarindo', 'Tamarindo',        'Common',    25, 2),
  ('pepino',    'Pepino Limón',     'Rare',      18, 3),
  ('jamaica',   'Jamaica Hibiscus', 'Rare',      15, 4),
  ('margarita', 'Margarita',        'Epic',      10, 5),
  ('mangonada', 'Mangonada',        'Legendary',  7, 6)
on conflict (id) do update
  set name = excluded.name, rarity = excluded.rarity, weight = excluded.weight, sort = excluded.sort;

-- ---------- Functions the website calls ----------

-- Public odds for the "Odds" popup.
create or replace function public.get_odds()
returns table (can_id text, name text, rarity text, percent numeric)
language sql stable security definer
set search_path = public
as $$
  select c.id, c.name, c.rarity,
         round(100 * c.weight / nullif(sum(c.weight) over (), 0), 1)
  from cans c
  order by c.sort;
$$;

-- Rip a pack: draws a can every time and saves it as the player's latest pull.
drop function if exists public.open_pack(text);
create function public.open_pack(p_code text)
returns table (player_name text, can_id text, can_name text, rarity text, pull_count int)
language plpgsql volatile security definer
set search_path = public, extensions
as $$
declare
  v_player  players%rowtype;
  v_can     text;
  v_total   numeric;
  v_roll    numeric;
  v_count   int;
begin
  select * into v_player
  from players p
  where p.code_hash = crypt(upper(trim(p_code)), p.code_hash);

  if not found then
    raise exception 'Invalid code' using errcode = 'P0001';
  end if;

  if exists (select 1 from player_odds po where po.player_id = v_player.id and po.weight > 0) then
    select sum(po.weight) into v_total from player_odds po where po.player_id = v_player.id and po.weight > 0;
    v_roll := random() * v_total;
    select t.can_id into v_can from (
      select po.can_id, sum(po.weight) over (order by po.can_id) as cum
      from player_odds po where po.player_id = v_player.id and po.weight > 0
    ) t
    where t.cum > v_roll order by t.cum limit 1;
  else
    select sum(c.weight) into v_total from cans c where c.weight > 0;
    v_roll := random() * v_total;
    select t.id into v_can from (
      select c.id, sum(c.weight) over (order by c.sort, c.id) as cum
      from cans c where c.weight > 0
    ) t
    where t.cum > v_roll order by t.cum limit 1;
  end if;

  insert into pulls as pu (player_id, can_id, opened_at, pull_count)
  values (v_player.id, v_can, now(), 1)
  on conflict (player_id) do update
    set can_id = excluded.can_id, opened_at = now(), pull_count = pu.pull_count + 1
  returning pu.pull_count into v_count;

  return query
    select v_player.name, c.id, c.name, c.rarity, v_count
    from cans c where c.id = v_can;
end;
$$;

-- Everyone's results, for the pulls board. Unopened packs show no can.
drop function if exists public.get_pulls();
create function public.get_pulls()
returns table (player_name text, can_id text, can_name text, rarity text, opened_at timestamptz, pull_count int)
language sql stable security definer
set search_path = public
as $$
  select p.name, c.id, c.name, c.rarity, pu.opened_at, coalesce(pu.pull_count, 0)
  from players p
  left join pulls pu on pu.player_id = p.id
  left join cans c on c.id = pu.can_id
  order by pu.opened_at desc nulls last, p.name;
$$;

revoke all on function public.get_odds(), public.open_pack(text), public.get_pulls() from public;
grant execute on function public.get_odds(), public.open_pack(text), public.get_pulls() to anon, authenticated;
