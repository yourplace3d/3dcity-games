-- PROPOSED, NOT APPLIED. Written 22 December 2026 by Claude Code. It needs the owner's word and one change in
-- the game first: after every purchase the game must send its homes at once (homes_sync) so that an upgrade it
-- really made is confirmed. Without that this would take back upgrades the game never confirmed
-- (docs/save-and-ownership-findings.md, step 4). Tested only on a disposable local PostgreSQL 16.
--
-- The case: home_claim turns a player's flat into a building at once. If the game then cannot charge (the
-- player went to another square or spent the money) it keeps the flat, and homes_sync leaves the server's
-- building alone for good: others are refused flats in a building that was paid for as one flat.
--
-- What it does: an upgrade of a claim the player already has is `unconfirmed` until the game's sync reports the
-- home as a building. An upgrade still unconfirmed after 15 minutes goes back to what it was, when anyone looks
-- at that building (home_sweep, under the same lock as a purchase) and on the map (homes_taken_at reads it as
-- the flat). The game's sync also lifts a flat the server has to a building when the game holds the building
-- and no other player is in it (the same rule as home_claim).
--
-- Not touched: a NEW claim of a whole building for the first-home story's worn flat stays a building however
-- the game syncs (confirmed from the start), and a stale second device syncing an old flat cannot undo an
-- upgrade that was confirmed.
-- Undo: restore home_claim, homes_sync and homes_taken_at from home_claims_positions.sql, then
-- `drop function public.home_sweep(text); alter table public.home_claims drop column prev_kind,
-- drop column upgraded_at, drop column confirmed;`.

alter table public.home_claims
  add column prev_kind text check (prev_kind in ('flat', 'house', 'building')),
  add column upgraded_at timestamptz,
  add column confirmed boolean not null default true;   -- false only for an upgrade of an existing claim, until the game says it has it

-- Unconfirmed upgrades older than 15 minutes go back (under the building's lock, wherever the building is touched).
create function public.home_sweep(b text) returns void language sql set search_path = '' as $$
  update public.home_claims c set kind = c.prev_kind, confirmed = true, prev_kind = null, upgraded_at = null
  where c.building = b and not c.confirmed and c.upgraded_at < now() - interval '15 minutes';
$$;
revoke all on function public.home_sweep(text) from public, anon, authenticated;

create or replace function public.home_claim(code text, building text, kind text, units integer, lat double precision, lon double precision)
returns text
language plpgsql security definer set search_path = '' as $$
declare h text := public.code_hash(code); mine_id bigint; mine text; mine_ok boolean; others integer; whole boolean;
begin
  if h is null then raise exception 'bad owner code' using errcode = '22023'; end if;
  if home_claim.kind not in ('flat', 'house', 'building') then raise exception 'bad kind' using errcode = '22023'; end if;
  if home_claim.lat is null or home_claim.lon is null or home_claim.lat not between -90 and 90 or home_claim.lon not between -180 and 180 then
    raise exception 'bad place' using errcode = '22023';
  end if;
  -- one number at a time, so two players pressing Buy at once can't both get it
  perform pg_advisory_xact_lock(hashtext('home:' || home_claim.building));
  perform public.home_sweep(home_claim.building);
  select c.claim_id, c.kind, c.confirmed into mine_id, mine, mine_ok from public.home_claims c
    where c.building = home_claim.building and c.key_hash = h
      and public.home_metres(c.lat, c.lon, home_claim.lat, home_claim.lon) < 5
    order by public.home_metres(c.lat, c.lon, home_claim.lat, home_claim.lon) limit 1;
  if mine = home_claim.kind or mine = 'building' then
    -- a repeated request for an upgrade the game has not confirmed yet keeps it alive
    if mine = 'building' and not mine_ok then update public.home_claims c set upgraded_at = now() where c.claim_id = mine_id; end if;
    return 'ok';
  end if;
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
    update public.home_claims c set kind = home_claim.kind, units = greatest(1, least(400, home_claim.units)),
      prev_kind = c.kind, upgraded_at = now(), confirmed = false where c.claim_id = mine_id;
  end if;
  return 'ok';
end $$;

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
  clash timestamptz; flats integer; added integer := 0; got bigint; ck text; cc boolean;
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
    perform public.home_sweep(b);
    -- already the player's: the claim on this building (a home bought twice over is one claim)
    select c.claim_id into got from public.home_claims c
      where c.building = b and c.key_hash = h and public.home_metres(c.lat, c.lon, la, lo) < 5
      order by public.home_metres(c.lat, c.lon, la, lo) limit 1;
    if got is not null then
      select c.kind, c.confirmed into ck, cc from public.home_claims c where c.claim_id = got;
      if not cc and k = 'building' then
        -- the game holds the whole building: the upgrade is confirmed
        update public.home_claims c set confirmed = true, prev_kind = null, upgraded_at = null where c.claim_id = got;
      elsif ck = 'flat' and k = 'building' and not exists (select 1 from public.home_claims c where c.building = b and c.key_hash <> h and public.home_metres(c.lat, c.lon, la, lo) < 5) then
        -- the game holds a building the server has as a flat, and nobody else is in it: same rule as home_claim
        update public.home_claims c set kind = 'building' where c.claim_id = got;
      end if;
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

create or replace function public.homes_taken_at(code text, s double precision, w double precision, n double precision, e double precision)
returns table (building text, kind text, lat double precision, lon double precision, colour text, name text, since timestamptz)
language plpgsql security definer stable set search_path = '' as $$
declare h text := coalesce(public.code_hash(code), '');
begin
  if n - s > 0.5 or e - w > 0.5 or n < s or e < w then raise exception 'box too big' using errcode = '22023'; end if;
  return query
    select c.building, ek.kind, c.lat, c.lon,
      case when ek.kind <> 'flat' then c.colour end,
      case when ek.kind <> 'flat' then nullif(o.name, '') end,
      c.bought_at
    from public.home_claims c join public.home_owners o on o.key_hash = c.key_hash
    cross join lateral (select case when not c.confirmed and c.upgraded_at < now() - interval '15 minutes' then c.prev_kind else c.kind end as kind) ek
    where c.lat between s and n and c.lon between w and e and c.key_hash <> h
    order by c.claim_id
    limit 4000;
end $$;
