-- One owner per home, by number and position (6 December 2026, on the owner's word "Yes, fix it", after their
-- big map of New York showed grey "another player owns it" signs on 138 buildings around Times Square, from
-- one building another player had bought). Runs after home_claims.sql.
--
-- What was wrong: a building was known by the map's number alone, and the map gives one number to a group of
-- buildings it has as one thing (133 buildings between West 49th and 52nd Street share one; 87 in a
-- Nuremberg square). One purchase took the whole group: every building in it showed as sold and could not
-- be bought. An owner kept at most one claim under a number, and a sync handed back homes by number.
-- The game itself matches a home to its building by number and position (`homesIn`, src/game/homes.ts).
--
-- Now: a claim is the building at its own place. Two claims are on the same building when they have the same
-- number and stand within 5 m of each other (a building's place is its middle as the game works it out,
-- the same for every player and every purchase of it). An owner can hold several claims under one number.
-- `homes_taken_at` gives each claim with its place, and the game puts it on its building as it does a home.
-- `homes_taken` stays as it was, for pages opened before the game that reads `homes_taken_at`.

-- an owner's claims under one number: each its own row
alter table public.home_claims add column claim_id bigint generated always as identity;
alter table public.home_claims drop constraint home_claims_pkey;
alter table public.home_claims add primary key (claim_id);
create index home_claims_building on public.home_claims (building);

-- metres between two places a few metres apart (the earth taken as a ball; good to a few centimetres here)
create function public.home_metres(lat1 double precision, lon1 double precision, lat2 double precision, lon2 double precision)
returns double precision
language sql immutable set search_path = '' as $$
  select sqrt(power((lat1 - lat2) * 111195.0, 2) + power((lon1 - lon2) * 111195.0 * cos(radians((lat1 + lat2) / 2)), 2));
$$;
revoke all on function public.home_metres(double precision, double precision, double precision, double precision) from public, anon, authenticated;

-- The homes of other players in a box of the map: one line a claim, with its place. kind: 'flat', 'house' or
-- 'building'; colour and name only of a house or a whole building. Never a code or fingerprint.
create function public.homes_taken_at(code text, s double precision, w double precision, n double precision, e double precision)
returns table (building text, kind text, lat double precision, lon double precision, colour text, name text, since timestamptz)
language plpgsql security definer stable set search_path = '' as $$
declare h text := coalesce(public.code_hash(code), '');
begin
  if n - s > 0.5 or e - w > 0.5 or n < s or e < w then raise exception 'box too big' using errcode = '22023'; end if;
  return query
    select c.building, c.kind, c.lat, c.lon,
      case when c.kind <> 'flat' then c.colour end,
      case when c.kind <> 'flat' then nullif(o.name, '') end,
      c.bought_at
    from public.home_claims c join public.home_owners o on o.key_hash = c.key_hash
    where c.lat between s and n and c.lon between w and e and c.key_hash <> h
    order by c.claim_id
    limit 4000;
end $$;

-- Claim a home being bought: as before ('ok', 'taken', 'limit'), on the building at this place.
create or replace function public.home_claim(code text, building text, kind text, units integer, lat double precision, lon double precision)
returns text
language plpgsql security definer set search_path = '' as $$
declare h text := public.code_hash(code); mine_id bigint; mine text; others integer; whole boolean;
begin
  if h is null then raise exception 'bad owner code' using errcode = '22023'; end if;
  if home_claim.kind not in ('flat', 'house', 'building') then raise exception 'bad kind' using errcode = '22023'; end if;
  if home_claim.lat is null or home_claim.lon is null or home_claim.lat not between -90 and 90 or home_claim.lon not between -180 and 180 then
    raise exception 'bad place' using errcode = '22023';
  end if;
  -- one number at a time, so two players pressing Buy at once can't both get it
  perform pg_advisory_xact_lock(hashtext('home:' || home_claim.building));
  select c.claim_id, c.kind into mine_id, mine from public.home_claims c
    where c.building = home_claim.building and c.key_hash = h
      and public.home_metres(c.lat, c.lon, home_claim.lat, home_claim.lon) < 5
    order by public.home_metres(c.lat, c.lon, home_claim.lat, home_claim.lon) limit 1;
  if mine = home_claim.kind or mine = 'building' then return 'ok'; end if;
  select count(*), coalesce(bool_or(c.kind <> 'flat'), false) into others, whole
    from public.home_claims c
    where c.building = home_claim.building and c.key_hash <> h
      and public.home_metres(c.lat, c.lon, home_claim.lat, home_claim.lon) < 5;
  if whole then return 'taken'; end if;
  if home_claim.kind <> 'flat' and others > 0 then return 'taken'; end if;
  if home_claim.kind = 'flat' and others + 1 > greatest(1, least(400, home_claim.units)) then return 'taken'; end if;
  if mine_id is null then
    if (select count(*) from public.home_claims c where c.key_hash = h and c.claimed_at > now() - interval '1 day') >= 20 then return 'limit'; end if;
    if (select count(*) from public.home_claims c where c.claimed_at > date_trunc('day', now())) >= 3000 then return 'limit'; end if;
  end if;
  insert into public.home_owners (key_hash) values (h) on conflict (key_hash) do update set seen_at = now();
  if mine_id is null then
    insert into public.home_claims (building, key_hash, kind, units, lat, lon, bought_at)
    values (home_claim.building, h, home_claim.kind, greatest(1, least(400, home_claim.units)), home_claim.lat, home_claim.lon, now());
  else
    -- a flat, then the rest of its building: the same claim, now the whole
    update public.home_claims c set kind = home_claim.kind, units = greatest(1, least(400, home_claim.units)) where c.claim_id = mine_id;
  end if;
  return 'ok';
end $$;

-- The player's homes as the game has them, as before, each on the building at its own place. Answers the
-- homes lost to someone who bought them first: [{"b": number, "la": lat, "lo": lon}] (before, the numbers
-- alone, and the game let go of every home it had under a number).
create or replace function public.homes_sync(code text, name text, show boolean, homes jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  h text := public.code_hash(code);
  start timestamptz := (select x.at from public.home_claims_start x);
  shown text := case when show and public.home_name_ok(name) then left(btrim(name), 16) else '' end;
  -- homes from before the start are brought in once, at an owner's first sync, in the first 60 days:
  -- a made-up early date can then win a home only once for each new owner code
  bring boolean;
  lost jsonb := '[]'::jsonb;
  x jsonb; b text; k text; u integer; t timestamptz; la double precision; lo double precision;
  clash timestamptz; flats integer; added integer := 0; got bigint;
  keep bigint[] := '{}';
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
    if jsonb_typeof(x->'la') <> 'number' or jsonb_typeof(x->'lo') <> 'number' then continue; end if;
    la := (x->>'la')::double precision;
    lo := (x->>'lo')::double precision;
    if la not between -90 and 90 or lo not between -180 and 180 then continue; end if;
    u := greatest(1, least(400, coalesce((x->>'u')::integer, 1)));
    t := least(now(), to_timestamp(coalesce((x->>'t')::double precision, 0) / 1000));
    perform pg_advisory_xact_lock(hashtext('home:' || b));
    -- already the player's: the claim on this building (a home bought twice over is one claim)
    select c.claim_id into got from public.home_claims c
      where c.building = b and c.key_hash = h and public.home_metres(c.lat, c.lon, la, lo) < 5
      order by public.home_metres(c.lat, c.lon, la, lo) limit 1;
    if got is not null then
      update public.home_claims c set colour = case when (x->>'c') ~ '^#[0-9a-f]{6}$' then x->>'c' end where c.claim_id = got;
      keep := keep || got;
      continue;
    end if;
    -- what clashes on this building: for a flat, a house or whole building of someone else; for a house or building, any claim
    select min(c.bought_at) into clash
      from public.home_claims c
      where c.building = b and c.key_hash <> h and (k <> 'flat' or c.kind <> 'flat') and public.home_metres(c.lat, c.lon, la, lo) < 5;
    if clash is null and k = 'flat' and not (bring and t < start) then
      -- a block whose flats are all taken (a flat from before the start gets in all the same: it was bought)
      select count(*) into flats from public.home_claims c where c.building = b and c.key_hash <> h and public.home_metres(c.lat, c.lon, la, lo) < 5;
      if flats + 1 > u then clash := now(); end if;
    end if;
    if clash is not null then
      if bring and t < start and t < clash then
        -- bought first, before the start: the others' clashing claims go, and they are paid back at their next sync
        delete from public.home_claims c
          where c.building = b and c.key_hash <> h and (k <> 'flat' or c.kind <> 'flat') and public.home_metres(c.lat, c.lon, la, lo) < 5;
      else
        lost := lost || jsonb_build_object('b', b, 'la', la, 'lo', lo);
        continue;
      end if;
    elsif not (bring and t < start) then
      -- a home the game has and the server does not (bought while it could not be reached, or under a number
      -- another home of the player's already had before claims went by place): within the day's limits
      if added >= 20 or (select count(*) from public.home_claims c where c.key_hash = h and c.claimed_at > now() - interval '1 day') >= 20 then continue; end if;
      added := added + 1;
    end if;
    insert into public.home_claims (building, key_hash, kind, units, lat, lon, colour, bought_at)
    values (b, h, k, u, la, lo, case when (x->>'c') ~ '^#[0-9a-f]{6}$' then x->>'c' end, t)
    returning claim_id into got;
    keep := keep || got;
  end loop;
  -- a claim the game no longer has (a home lost or sold back): let go. Homes left out by the day's limit have
  -- no claim yet, so nothing of theirs goes.
  delete from public.home_claims c where c.key_hash = h and not (c.claim_id = any (keep));
  return lost;
end $$;

revoke all on function public.homes_taken_at(text, double precision, double precision, double precision, double precision) from public, anon, authenticated;
grant execute on function public.homes_taken_at(text, double precision, double precision, double precision, double precision) to anon;

-- Read it with:
--   select building, count(*), round(max(lat)::numeric - min(lat)::numeric, 5) as lat_spread from home_claims group by 1 having count(*) > 1;
