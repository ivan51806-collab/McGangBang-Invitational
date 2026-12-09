-- McGangBang Invitational: card pack database
-- Paste this whole file into Supabase > SQL Editor and click Run (once).
--
-- How it works
--   * The website can only call the three functions at the bottom.
--     It can't read or change any table directly.
--   * Player codes are stored hashed, never as plain text.
--   * Each player can open one pack. The can is drawn inside the database
--     using the odds in `cans` (or that player's own odds in `player_odds`).
--   * Re-entering a code shows the same can again. To give someone a fresh
--     pack, delete their row from `pulls` in the Table Editor.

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

create table if not exists public.pulls (
  player_id  bigint primary key references public.players(id) on delete cascade,
  can_id     text not null references public.cans(id),
  opened_at  timestamptz not null default now()
);

-- Lock every table: no direct access from the website at all.
alter table public.cans        enable row level security;
alter table public.players     enable row level security;
alter table public.player_odds enable row level security;
alter table public.pulls       enable row level security;
revoke all on public.cans, public.players, public.player_odds, public.pulls from anon, authenticated;

-- ---------- The cans and their public odds ----------
-- weight = relative chance. These add up to 100, so they read as percentages.

insert into public.cans (id, name, rarity, weight, sort) values
  ('margarita', 'Margarita',        'Common',    25, 1),
  ('paloma',    'Paloma',           'Common',    25, 2),
  ('pepino',    'Pepino Limón',     'Rare',      18, 3),
  ('jamaica',   'Jamaica Hibiscus', 'Rare',      15, 4),
  ('tamarindo', 'Tamarindo',        'Epic',      10, 5),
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

-- Open a pack. Returns the can (drawing it the first time).
create or replace function public.open_pack(p_code text)
returns table (player_name text, can_id text, can_name text, rarity text, already_opened boolean)
language plpgsql volatile security definer
set search_path = public, extensions
as $$
declare
  v_player  players%rowtype;
  v_can     text;
  v_total   numeric;
  v_roll    numeric;
  v_custom  boolean;
begin
  select * into v_player
  from players p
  where p.code_hash = crypt(upper(trim(p_code)), p.code_hash);

  if not found then
    raise exception 'Invalid code' using errcode = 'P0001';
  end if;

  -- One open at a time per player, so two taps can't draw twice.
  perform pg_advisory_xact_lock(v_player.id);

  select pu.can_id into v_can from pulls pu where pu.player_id = v_player.id;
  if found then
    return query
      select v_player.name, c.id, c.name, c.rarity, true
      from cans c where c.id = v_can;
    return;
  end if;

  v_custom := exists (select 1 from player_odds po where po.player_id = v_player.id and po.weight > 0);

  if v_custom then
    select sum(po.weight) into v_total from player_odds po where po.player_id = v_player.id;
    v_roll := random() * v_total;
    select t.can_id into v_can from (
      select po.can_id, sum(po.weight) over (order by po.can_id) as cum
      from player_odds po where po.player_id = v_player.id and po.weight > 0
    ) t
    where t.cum > v_roll order by t.cum limit 1;
  else
    select sum(c.weight) into v_total from cans c;
    v_roll := random() * v_total;
    select t.id into v_can from (
      select c.id, sum(c.weight) over (order by c.sort, c.id) as cum
      from cans c where c.weight > 0
    ) t
    where t.cum > v_roll order by t.cum limit 1;
  end if;

  insert into pulls (player_id, can_id) values (v_player.id, v_can);

  return query
    select v_player.name, c.id, c.name, c.rarity, false
    from cans c where c.id = v_can;
end;
$$;

-- Everyone's results, for the pulls board. Unopened packs show no can.
create or replace function public.get_pulls()
returns table (player_name text, can_id text, can_name text, rarity text, opened_at timestamptz)
language sql stable security definer
set search_path = public
as $$
  select p.name, c.id, c.name, c.rarity, pu.opened_at
  from players p
  left join pulls pu on pu.player_id = p.id
  left join cans c on c.id = pu.can_id
  order by pu.opened_at nulls last, p.name;
$$;

revoke all on function public.get_odds(), public.open_pack(text), public.get_pulls() from public;
grant execute on function public.get_odds(), public.open_pack(text), public.get_pulls() to anon, authenticated;
