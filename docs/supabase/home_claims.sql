-- One owner per home (written 5 December 2026 on the owner's word "Build it"; run by the owner in the
-- Supabase SQL editor on 5 December 2026, start 19:59 UTC, after the connector's confirmation was cancelled
-- twice). Where these functions are missing, the game buys homes as before, each player in their own
-- copy of the world (`src/claims.ts`).
--
-- What it does: a house, a flat or a whole building one player buys can't be bought by anyone else.
-- A building is known by the map's number for it (the same number every home already keeps). A house is
-- one claim; a block of flats takes as many claims as it has flats; a whole building takes it all.
--
-- The owner's decisions (5 December 2026):
-- - Homes bought before this is switched on: whoever bought first (by the day kept in the game) keeps it,
--   the other gets back what they paid. Flats in one block never clash; only a house or a whole building
--   clashes with any other claim on the same building.
-- - A home stays with its owner for good, also when they stop playing. Nothing here deletes a claim for age.
-- - The owner chooses whether their name shows on their homes; otherwise only the paint colour and the
--   "Sold" sign. A name shown passes the word check `home_name_ok` below.
-- - No connection when buying: the game waits and the player tries again (nothing to do here).
-- - A whole building only when no other player owns a flat in it.
--
-- Who owns a claim: a long random owner code made in the browser at the first purchase (`3da-owner`). It
-- travels in an online save like the rest of the game. The server keeps only its fingerprint (code_hash,
-- from saves_and_rooms.sql). No account, no email, no address of the player.
--
-- Limits: 20 new claims a day per owner code; 3,000 new claims a day in all; one call reads at most a
-- box of 0.5 by 0.5 degrees and 4,000 buildings; a sync takes at most 2,000 homes.

create table public.home_owners (
  key_hash text primary key check (key_hash ~ '^[0-9a-f]{64}$'),
  -- empty unless the owner chose to show it and it passed the word check
  name text not null default '' check (name ~ '^[^[:cntrl:]]{0,16}$'),
  -- whether the game has sent its homes once (`homes_sync`): homes from before the start come in only then
  synced boolean not null default false,
  created_at timestamptz not null default now(),
  seen_at timestamptz not null default now()
);
alter table public.home_owners enable row level security;
revoke all on public.home_owners from anon, authenticated;

create table public.home_claims (
  building text not null check (char_length(building) between 1 and 40 and building ~ '^[A-Za-z0-9._-]+$'),
  key_hash text not null references public.home_owners(key_hash) on delete cascade,
  kind text not null check (kind in ('flat', 'house', 'building')),
  -- the flats in the building, as the game counts them (1 for a house)
  units integer not null default 1 check (units between 1 and 400),
  lat double precision not null check (lat between -90 and 90),
  lon double precision not null check (lon between -180 and 180),
  colour text check (colour ~ '^#[0-9a-f]{6}$'),
  -- when the player bought it, as the game kept it (for homes from before the start, the tiebreak)
  bought_at timestamptz not null,
  claimed_at timestamptz not null default now(),
  primary key (building, key_hash)
);
create index home_claims_at on public.home_claims (lat, lon);
create index home_claims_owner on public.home_claims (key_hash, claimed_at);
create index home_claims_new on public.home_claims (claimed_at);
alter table public.home_claims enable row level security;
revoke all on public.home_claims from anon, authenticated;

-- The moment one owner per home was switched on: homes bought before it are sorted out by who bought first.
create table public.home_claims_start (
  one boolean primary key default true check (one),
  at timestamptz not null default now()
);
insert into public.home_claims_start default values;
alter table public.home_claims_start enable row level security;
revoke all on public.home_claims_start from anon, authenticated;

-- A short word check for names shown on homes, English and German. Lowercased, with common look-alikes
-- folded (0→o, 1→i, 3→e, 4→a, 5→s, @→a, $→s) and anything not a letter dropped before the check.
create function public.home_name_ok(name text) returns boolean
language sql immutable set search_path = '' as $$
  select coalesce(btrim(name), '') <> '' and
    regexp_replace(translate(lower(name), '013457@$', 'oieastas'), '[^a-zäöüß]', '', 'g') !~
    '(fuck|fck|shit|cunt|dick|cock|pussy|penis|vagina|porn|sex|slut|whore|bitch|bastard|nigg|nigga|fag|retard|rape|nazi|hitler|heil|kkk|wichs|fick|fotze|hure|schlampe|arsch|wixx|wixer|wichser|nutte|schwuchtel|spast|missgeburt|neger|kanake|judensau|hurensohn)';
$$;
revoke all on function public.home_name_ok(text) from public, anon, authenticated;

-- The homes of other players in a box of the map: one line a building. kind: 'house' or 'building' when
-- one player has it all, else 'flats' with the flats others hold. colour and name only of a house or a
-- whole building. Never a code or fingerprint.
create function public.homes_taken(code text, s double precision, w double precision, n double precision, e double precision)
returns table (building text, kind text, others integer, colour text, name text, since timestamptz)
language plpgsql security definer stable set search_path = '' as $$
declare h text := coalesce(public.code_hash(code), '');
begin
  if n - s > 0.5 or e - w > 0.5 or n < s or e < w then raise exception 'box too big' using errcode = '22023'; end if;
  return query
    select c.building,
      case when bool_or(c.kind = 'building') then 'building' when bool_or(c.kind = 'house') then 'house' else 'flats' end,
      count(*)::integer,
      max(c.colour) filter (where c.kind <> 'flat'),
      nullif(max(o.name) filter (where c.kind <> 'flat'), ''),
      min(c.bought_at)
    from public.home_claims c join public.home_owners o on o.key_hash = c.key_hash
    where c.lat between s and n and c.lon between w and e and c.key_hash <> h
    group by c.building
    limit 4000;
end $$;

-- Claim a home being bought. Answers 'ok' (now the player's), 'taken' (someone else has it, or the block's
-- flats are all taken) or 'limit' (too many today). A claim the player already has answers 'ok' again.
create function public.home_claim(code text, building text, kind text, units integer, lat double precision, lon double precision)
returns text
language plpgsql security definer set search_path = '' as $$
declare h text := public.code_hash(code); mine text; others integer; whole boolean;
begin
  if h is null then raise exception 'bad owner code' using errcode = '22023'; end if;
  if home_claim.kind not in ('flat', 'house', 'building') then raise exception 'bad kind' using errcode = '22023'; end if;
  -- one building at a time, so two players pressing Buy at once can't both get it
  perform pg_advisory_xact_lock(hashtext('home:' || home_claim.building));
  select c.kind into mine from public.home_claims c where c.building = home_claim.building and c.key_hash = h;
  if mine = home_claim.kind or mine = 'building' then return 'ok'; end if;
  select count(*), coalesce(bool_or(c.kind <> 'flat'), false) into others, whole
    from public.home_claims c where c.building = home_claim.building and c.key_hash <> h;
  if whole then return 'taken'; end if;
  if home_claim.kind <> 'flat' and others > 0 then return 'taken'; end if;
  if home_claim.kind = 'flat' and others + 1 > greatest(1, least(400, home_claim.units)) then return 'taken'; end if;
  if mine is null then
    if (select count(*) from public.home_claims c where c.key_hash = h and c.claimed_at > now() - interval '1 day') >= 20 then return 'limit'; end if;
    if (select count(*) from public.home_claims c where c.claimed_at > date_trunc('day', now())) >= 3000 then return 'limit'; end if;
  end if;
  insert into public.home_owners (key_hash) values (h) on conflict (key_hash) do update set seen_at = now();
  insert into public.home_claims (building, key_hash, kind, units, lat, lon, bought_at)
  values (home_claim.building, h, home_claim.kind, greatest(1, least(400, home_claim.units)), home_claim.lat, home_claim.lon, now())
  on conflict on constraint home_claims_pkey do update set kind = excluded.kind, units = excluded.units;
  return 'ok';
end $$;

-- Once a visit, and after a home is painted or the name switch changes: the player's homes as the game
-- has them. Brings in homes from before the start (whoever bought first keeps a house or a whole
-- building), claims homes bought while the server could not be reached, keeps the paint colours, lets go
-- of claims the game no longer has, and sets the name shown. Answers the map numbers of the homes the
-- player has lost to someone who bought them first; the game pays those back.
-- homes: [{"b": map number, "k": kind, "u": flats, "la": lat, "lo": lon, "c": colour or null, "t": bought (ms)}]
create function public.homes_sync(code text, name text, show boolean, homes jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  h text := public.code_hash(code);
  start timestamptz := (select x.at from public.home_claims_start x);
  shown text := case when show and public.home_name_ok(name) then left(btrim(name), 16) else '' end;
  -- homes from before the start are brought in once, at an owner's first sync, in the first 60 days:
  -- a made-up early date can then win a home only once for each new owner code
  bring boolean;
  lost jsonb := '[]'::jsonb;
  x jsonb; b text; k text; u integer; t timestamptz; clash timestamptz; flats integer; added integer := 0;
  keep text[] := '{}';
begin
  if h is null then raise exception 'bad owner code' using errcode = '22023'; end if;
  if jsonb_typeof(homes) <> 'array' or jsonb_array_length(homes) > 2000 then raise exception 'bad homes' using errcode = '22023'; end if;
  bring := now() < start + interval '60 days' and not exists (select 1 from public.home_owners o where o.key_hash = h and o.synced);
  insert into public.home_owners (key_hash, name, synced) values (h, shown, true)
  on conflict (key_hash) do update set name = excluded.name, synced = true, seen_at = now();
  for x in select * from jsonb_array_elements(homes) loop
    b := x->>'b';
    k := x->>'k';
    if b is null or b !~ '^[A-Za-z0-9._-]{1,40}$' or k is null or k not in ('flat', 'house', 'building') then continue; end if;
    u := greatest(1, least(400, coalesce((x->>'u')::integer, 1)));
    t := least(now(), to_timestamp(coalesce((x->>'t')::double precision, 0) / 1000));
    keep := keep || b;
    perform pg_advisory_xact_lock(hashtext('home:' || b));
    if exists (select 1 from public.home_claims c where c.building = b and c.key_hash = h) then
      update public.home_claims c set colour = case when (x->>'c') ~ '^#[0-9a-f]{6}$' then x->>'c' end
      where c.building = b and c.key_hash = h;
      continue;
    end if;
    -- what clashes: for a flat, a house or whole building of someone else; for a house or building, any claim
    select min(c.bought_at) into clash
      from public.home_claims c where c.building = b and c.key_hash <> h and (k <> 'flat' or c.kind <> 'flat');
    if clash is null and k = 'flat' and not (bring and t < start) then
      -- a block whose flats are all taken (a flat from before the start gets in all the same: it was bought)
      select count(*) into flats from public.home_claims c where c.building = b and c.key_hash <> h;
      if flats + 1 > u then clash := now(); end if;
    end if;
    if clash is not null then
      if bring and t < start and t < clash then
        -- bought first, before the start: the others' clashing claims go, and they are paid back at their next sync
        delete from public.home_claims c where c.building = b and c.key_hash <> h and (k <> 'flat' or c.kind <> 'flat');
      else
        lost := lost || to_jsonb(b);
        keep := array_remove(keep, b);
        continue;
      end if;
    elsif not (bring and t < start) then
      -- a home the game has and the server does not (bought while it could not be reached): within the day's limits
      if added >= 20 or (select count(*) from public.home_claims c where c.key_hash = h and c.claimed_at > now() - interval '1 day') >= 20 then continue; end if;
      added := added + 1;
    end if;
    insert into public.home_claims (building, key_hash, kind, units, lat, lon, colour, bought_at)
    values (b, h, k, u, coalesce((x->>'la')::double precision, 0), coalesce((x->>'lo')::double precision, 0),
            case when (x->>'c') ~ '^#[0-9a-f]{6}$' then x->>'c' end, t);
  end loop;
  -- a claim the game no longer has (a home lost or sold back): let go
  delete from public.home_claims c where c.key_hash = h and not (c.building = any (keep));
  return lost;
end $$;

revoke all on function public.homes_taken(text, double precision, double precision, double precision, double precision),
  public.home_claim(text, text, text, integer, double precision, double precision),
  public.homes_sync(text, text, boolean, jsonb) from public, anon, authenticated;
grant execute on function public.homes_taken(text, double precision, double precision, double precision, double precision),
  public.home_claim(text, text, text, integer, double precision, double precision),
  public.homes_sync(text, text, boolean, jsonb) to anon;

-- Read it with:
--   select count(*) as claims, count(distinct key_hash) as owners from home_claims;
--   select date_trunc('day', claimed_at) as day, kind, count(*) from home_claims group by 1, 2 order by 1 desc, 2;
