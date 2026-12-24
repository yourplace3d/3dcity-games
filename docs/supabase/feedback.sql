-- A short message from a player to the owner, typed in the game after the haulage opening (the owner,
-- 24 December 2026: "I d like the text box"; asked whether this table should be applied: "1-3 yes").
-- Corrected first by Codex's review (docs/opening-returning-review.md on codex/returning-fixtures, "Feedback SQL").
--
-- What is kept: the day (UTC), which request it answers, the player's choice (fresh or riches), the language
-- of the game, and the text. No name, no save code, no address, no time of day. The text is free, so it can
-- hold whatever a player writes into it: plain text from strangers, to be read as that and never run or rendered.
--
-- Limits: 3 to 500 characters (the game's box takes 300: "300 else discord can be added at the end"), of which 3
-- can be seen; what is longer than any such text is refused before it is worked on; 200 messages a day in all,
-- counted in one row a day that calls wait for in turn, so no number of calls at once passes it. That is a limit on
-- the table, not on one person: whoever has the game's public key can use a day up. The game then says "full".
-- Messages older than a year go as new ones come; where none come, nothing goes (the server has no scheduler).
--
-- The owner reads the table in the Supabase dashboard; the game has no way to read it.
-- To take it back: drop function public.feedback_put(text, text, text, text); drop table public.feedback, public.feedback_days;

-- nothing of these names may be there yet, a function with other arguments among them, else nothing is changed
do $guard$
begin
  if to_regclass('public.feedback') is not null or to_regclass('public.feedback_days') is not null
     or exists (select 1 from pg_catalog.pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname = 'feedback_put') then
    raise exception 'feedback is already there: nothing was changed';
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
  'Short messages to the owner, typed in the game after the haulage opening by players who came back. Per message: the day (UTC), the request answered, the choice (fresh or riches), the language, the text (3 to 500 characters, untrusted plain text). No sender is kept. Written through feedback_put(); no access for browsers.';
create index feedback_day on public.feedback (day);

create table public.feedback_days (
  day date primary key,
  n integer not null check (n between 1 and 200)
);
comment on table public.feedback_days is 'How many messages feedback_put() took on each day (UTC), 200 at most.';

alter table public.feedback enable row level security;
alter table public.feedback_days enable row level security;
revoke all on public.feedback, public.feedback_days from public, anon, authenticated;
revoke all on sequence public.feedback_id_seq from public, anon, authenticated;

-- Answers 'ok', 'no' (not a message the game sends) or 'full' (enough for today).
create function public.feedback_put(topic text, choice text, lang text, body text) returns text
language plpgsql security definer set search_path to '' as $$
declare
  b text;
  today date := (now() at time zone 'utc')::date;
  taken integer;
begin
  if feedback_put.topic is distinct from 'opening-back' then return 'no'; end if;
  -- 500 characters are 2,000 bytes at most: anything far beyond is not looked at
  if feedback_put.body is null or octet_length(feedback_put.body) > 4000 then return 'no'; end if;
  -- control characters, line and paragraph breaks among them, become one space
  b := regexp_replace(feedback_put.body, '[\u0001-\u001F\u007F-\u009F\u2028\u2029]+', ' ', 'g');
  -- what turns the direction of the text round, or cannot be seen at all, goes. The joiners and the variation
  -- selector (U+200C, U+200D, U+FE0F) stay: emoji and some languages are written with them
  b := regexp_replace(b, '[\u00AD\u061C\u180E\u200B\u200E\u200F\u202A-\u202E\u2060-\u206F\uFEFF\uFFF9-\uFFFB]+', '', 'g');
  b := regexp_replace(b, '^[\s\u00A0\u1680\u2000-\u200A\u202F\u205F\u3000]+|[\s\u00A0\u1680\u2000-\u200A\u202F\u205F\u3000]+$', '', 'g');
  if char_length(b) > 500 then return 'no'; end if;
  -- three characters that can be seen
  if char_length(regexp_replace(b, '[\s\u00A0\u034F\u115F\u1160\u1680\u17B4\u17B5\u180B-\u180F\u2000-\u200F\u202F\u205F\u2800\u3000\u3164\uFE00-\uFE0F\uFFA0\U000E0000-\U000E0FFF]+', '', 'g')) < 3 then return 'no'; end if;

  insert into public.feedback_days as d (day, n) values (today, 1)
  on conflict on constraint feedback_days_pkey do update set n = d.n + 1 where d.n < 200
  returning d.n into taken;
  if taken is null then return 'full'; end if;

  if taken = 1 then
    delete from public.feedback f where f.day < today - 365;
    delete from public.feedback_days d where d.day < today - 365;
  end if;
  insert into public.feedback (day, topic, choice, lang, body) values (
    today, 'opening-back',
    case when feedback_put.choice in ('fresh', 'riches') then feedback_put.choice else '' end,
    case when feedback_put.lang in ('en', 'de', 'pt') then feedback_put.lang else 'en' end,
    b);
  return 'ok';
end $$;
revoke all on function public.feedback_put(text, text, text, text) from public, anon, authenticated;
grant execute on function public.feedback_put(text, text, text, text) to anon;
