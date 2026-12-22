-- PROPOSED, NOT APPLIED. Written 22 December 2026 by Claude Code. Needs saves_history.sql first and the owner's
-- word (docs/save-and-ownership-findings.md, step 2). Tested only on a disposable local PostgreSQL 16.
--
-- What it does: save_put_if saves only on top of the revision the device last saw (`expected`, the updated_at
-- save_put answered; no new column). When another device has saved since, nothing is overwritten: the answer is
-- {"ok": false, "conflict": true, ...} with the server's game, and the game that lost is kept in saves_history.
-- The same data sent again (a retry after a lost reply) is not a conflict. A first save passes null and meets
-- every limit save_put has. Two sessions holding the same revision: exactly one wins.
-- save_history and save_history_get let a device list and read back what was kept, with the save code.
--
-- Nothing calls these until the game does (a change in src/cloud.ts, with a conflict screen in English, German
-- and Portuguese). The old save_put stays as it is for pages opened before that.
-- Undo: `drop function public.save_put_if(text, text, jsonb, timestamptz), public.save_history(text),
-- public.save_history_get(text, timestamptz);`.

create function public.save_put_if(code text, name text, data jsonb, expected timestamptz default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare h text := public.code_hash(code); cur public.saves; t timestamptz; nm text := btrim(save_put_if.name);
begin
  if h is null then raise exception 'bad save code' using errcode = '22023'; end if;
  select * into cur from public.saves s where s.key_hash = h for update;
  if not found then
    if expected is not null then return jsonb_build_object('ok', false, 'missing', true); end if;
    return jsonb_build_object('ok', true, 'updated_at', public.save_put(code, name, data));  -- first save: every existing limit applies
  end if;
  if cur.name = nm and cur.data = save_put_if.data then return jsonb_build_object('ok', true, 'updated_at', cur.updated_at); end if;
  if expected is distinct from cur.updated_at then
    perform public.save_keep(h, 'conflict', nm, save_put_if.data);   -- the losing device's game is kept, not thrown away
    return jsonb_build_object('ok', false, 'conflict', true, 'updated_at', cur.updated_at, 'name', cur.name, 'data', cur.data);
  end if;
  return jsonb_build_object('ok', true, 'updated_at', public.save_put(code, name, data));
end $$;

create function public.save_history(code text) returns jsonb
language sql security definer stable set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('saved_at', x.saved_at, 'reason', x.reason, 'name', x.name, 'bytes', length(x.data::text)) order by x.saved_at desc), '[]'::jsonb)
  from public.saves_history x where x.key_hash = public.code_hash(code);
$$;
create function public.save_history_get(code text, at timestamptz) returns jsonb
language sql security definer stable set search_path = '' as $$
  select jsonb_build_object('name', x.name, 'data', x.data) from public.saves_history x where x.key_hash = public.code_hash(code) and x.saved_at = at;
$$;
revoke all on function public.save_put_if(text, text, jsonb, timestamptz), public.save_history(text), public.save_history_get(text, timestamptz) from public;
grant execute on function public.save_put_if(text, text, jsonb, timestamptz), public.save_history(text), public.save_history_get(text, timestamptz) to anon;
