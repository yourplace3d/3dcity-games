-- Proposed only. Apply separately after the owner's word. Nothing of this is on the server.
-- A short message from a player to the owner, typed in the game after the haulage opening (the owner,
-- 24 December 2026: "I d like the text box"). Read on 24 December 2026: the server has no table or function
-- of this name.
-- What is kept: the day (UTC), which request it answers, the player's choice (fresh or riches), the language
-- of the game, and the text. No name, no save code, no address, no time of day, nothing that ties two
-- messages together. The table is closed; a browser can only add a row through feedback_put().
-- Limits: 3 to 500 characters here; the game's box takes 300 (the owner, 24 December 2026: "300 else discord
-- can be added at the end"), so a longer box later needs no change on the server; 200 messages a day
-- in all (two calls at the same instant may pass it by one); messages older than a year are deleted as new
-- ones come. The owner reads the table in the Supabase dashboard; the game has no way to read it.
-- To take it back: drop function public.feedback_put(text, text, text, text); drop table public.feedback;
begin;

-- nothing of this name may be there yet, else nothing is changed
do $guard$
begin
  if to_regclass('public.feedback') is not null then
    raise exception 'public.feedback is already there: nothing was changed';
  end if;
end $guard$;

create table public.feedback (
  id bigint generated always as identity primary key,
  day date not null,
  topic text not null check (topic in ('opening-back')),
  choice text not null check (choice in ('', 'fresh', 'riches')),
  lang text not null check (lang in ('en', 'de', 'pt')),
  body text not null check (char_length(body) between 3 and 500)
);
comment on table public.feedback is
  'Short messages to the owner, typed in the game after the haulage opening by players who came back. Per message: the day (UTC), the request answered, the choice (fresh or riches), the language, the text (3 to 500 characters). Nothing about who wrote it. Written through feedback_put(); no access for browsers.';
alter table public.feedback enable row level security;
revoke all on public.feedback from public, anon, authenticated;
create index feedback_day on public.feedback (day);

-- Answers 'ok', 'no' (not a message the game sends) or 'full' (enough for today).
create function public.feedback_put(topic text, choice text, lang text, body text) returns text
language plpgsql security definer set search_path to '' as $$
declare
  -- control characters, line breaks among them, become one space; the ends are trimmed
  b text := btrim(regexp_replace(coalesce(feedback_put.body, ''), '[[:cntrl:]]+', ' ', 'g'));
  today date := (now() at time zone 'utc')::date;
begin
  if feedback_put.topic is distinct from 'opening-back' then return 'no'; end if;
  if char_length(b) < 3 or char_length(b) > 500 then return 'no'; end if;
  if (select count(*) from public.feedback f where f.day = today) >= 200 then return 'full'; end if;
  delete from public.feedback f where f.day < today - 365;
  insert into public.feedback (day, topic, choice, lang, body) values (
    today, 'opening-back',
    case when feedback_put.choice in ('fresh', 'riches') then feedback_put.choice else '' end,
    case when feedback_put.lang in ('en', 'de', 'pt') then feedback_put.lang else 'en' end,
    b);
  return 'ok';
end $$;
revoke all on function public.feedback_put(text, text, text, text) from public, authenticated;
grant execute on function public.feedback_put(text, text, text, text) to anon;

commit;
