-- PROPOSED, NOT APPLIED. Written 22 December 2026 by Claude Code. Nothing here has run on the live project;
-- it needs the owner's word (docs/save-and-ownership-findings.md, step 1). Tested only on a disposable local
-- PostgreSQL 16 with `node tools/db-test.mjs proposed`.
--
-- What it does: before an online save overwrites another, the copy it replaces is kept (the newest 3 per save,
-- by save_keep). Nothing changes for the player or for any browser: save_put takes and answers what it did. A
-- game lost to a second device, or to a bad write, can then be given back from the table by hand.
-- Cost: three more copies of a save at most. Saves average about 1.3 KB and the largest is about 9 KB, so three
-- copies of 1,000 saves are 4 MB on average and 27 MB at the very most.
--
-- Closed like every other table here: row level security on, no policy, nothing granted to browsers.
-- Undo: restore save_put from saves_limits.sql, then `drop function public.save_keep(text, text, text, jsonb);`
-- and `drop table public.saves_history;`.

create table public.saves_history (
  key_hash text not null, saved_at timestamptz not null default now(), reason text not null check (reason in ('replaced', 'conflict')),
  name text not null, data jsonb not null, primary key (key_hash, saved_at)
);
alter table public.saves_history enable row level security;
revoke all on public.saves_history from anon, authenticated;

create function public.save_keep(h text, reason text, name text, data jsonb) returns void
language plpgsql set search_path = '' as $$
begin
  insert into public.saves_history (key_hash, reason, name, data) values (h, reason, name, data) on conflict do nothing;
  -- a separate statement: it must see the row just added
  delete from public.saves_history x where x.key_hash = h and x.saved_at not in (
    select y.saved_at from public.saves_history y where y.key_hash = h order by y.saved_at desc limit 3);
end $$;
revoke all on function public.save_keep(text, text, text, jsonb) from public, anon, authenticated;

-- save_put as in saves_limits.sql, with one addition: it first keeps the copy it is about to replace.
create or replace function public.save_put(code text, name text, data jsonb)
returns timestamp with time zone
language plpgsql
security definer
set search_path to ''
as $$
declare h text := public.code_hash(code); t timestamptz;
begin
  if h is null then raise exception 'bad save code' using errcode = '22023'; end if;
  if length(save_put.data::text) > 150000 then raise exception 'this game is too big to save' using errcode = '22023'; end if;
  if not exists (select 1 from public.saves s where s.key_hash = h) then
    with old as (select s.key_hash from public.saves s where s.updated_at < now() - interval '6 months' limit 100),
         gone as (delete from public.room_results r where r.key_hash in (select key_hash from old))
    delete from public.saves s where s.key_hash in (select key_hash from old);
    if (select count(*) from public.saves) >= 20000 then
      raise exception 'saving is full for now' using errcode = '22023';
    end if;
  end if;
  -- NEW: lock this save's row and keep the copy that is about to be replaced, when it is a different game. The lock
  -- makes two saves at once keep one copy each (the second keeps the first's game, not the same old one twice).
  perform public.save_keep(h, 'replaced', s.name, s.data)
    from (select x.name, x.data from public.saves x where x.key_hash = h for update) s
    where s.data is distinct from save_put.data;
  insert into public.saves (key_hash, name, data) values (h, btrim(save_put.name), save_put.data)
  on conflict (key_hash) do update set name = excluded.name, data = excluded.data,
    updated_at = case when public.saves.name = excluded.name and public.saves.data = excluded.data then public.saves.updated_at else now() end
  returning updated_at into t;
  return t;
end $$;
