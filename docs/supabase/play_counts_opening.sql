-- Proposed only. Apply separately after the owner's word.
-- Adds three kinds to count_play: pump, opening and otto (the owner, 23 December 2026: "Yes build the counts
-- in"), six words to the kind opening for a day's list of orders finished ('list5' to 'list10'), and the word
-- '40m' to the kind duration (the owner, 24 December 2026, asked whether to add these two: "If u say we need
-- them"), and a fourth kind, skill, for a driving level reached ('level2' to 'level6' and 'level7plus'; the owner,
-- 24 December 2026, asked whether three more counts go in with the opening's database change: "Yes add the three
-- counts with the opening"; the list and '40m' are the other two), and three more words to the kind opening:
-- 'belowcash', 'cashonly' and 'cashandskill', where a new opening stands when its first day's list of orders is
-- finished and paid for (cash under $1,500; $1,500 or more at driving level 1; $1,500 or more at level 2 or
-- higher), one word for each new opening, and for one that sent 'belowcash' one more at the first later list that
-- ends at $1,500 or more (the owner, 24 December 2026, asked "Do you approve the three new words, with the second
-- sending at the first later list that ends at $1,500 or more?": "Yes approved, pass it to the builder").
-- $1,500 and level 2 are benchmarks for research only: they fix no price and no rule of the business tree.
-- Nothing else of the function changes. No backfill, no new table or column, no identifier, no balance, no history.
-- Written from the function live on the server on 23 December 2026 (read with a select; its md5 is the one
-- the guard asks for). Until this is applied the server drops the four kinds and '40m', so the game counts none
-- of them.
begin;

-- the function on the server must be the one this file was written from, else nothing is changed
do $guard$
begin
  if (select md5(prosrc) from pg_proc where oid = 'public.count_play(text, text)'::regprocedure) is distinct from '6493d73f167672b36a719810984df64a' then
    raise exception 'count_play on the server is not the one of play_counts_outcomes.sql: nothing was changed';
  end if;
end $guard$;

create or replace function public.count_play(kind text, detail text default '')
returns void
language plpgsql
security definer
set search_path to ''
as $$
declare
  d text := coalesce(count_play.detail, '');
  today date := (now() at time zone 'utc')::date;
begin
  -- only the words the game sends; anything else is dropped
  if count_play.kind not in ('new', 'back', 'start', 'run', 'home', 'rent', 'guess', 'time', 'city', 'chapter', 'discord', 'tour', 'invite', 'firsthome', 'story', 'result', 'duration', 'journey', 'pump', 'opening', 'otto', 'skill') then return; end if;
  if count_play.kind in ('new', 'back') and d not in ('direct', 'youtube', 'search', 'challenge', 'link', 'wish') then d := 'other'; end if;
  if count_play.kind = 'home' and d not in ('flat', 'house', 'building') then d := ''; end if;
  if count_play.kind = 'duration' and d not in ('touched', '1m', '5m', '20m', '40m') then return; end if;
  if count_play.kind = 'journey' and d not in ('begin','moving','steer','map','timeout','retry','first','second','keys','repair','story','jobs') then return; end if;
  if count_play.kind = 'time' and d not in ('under1', '1to5', '5to20', 'over20') then return; end if;
  -- the chapter just finished in the story, '1' to '12'; anything else is dropped (as with 'time')
  if count_play.kind = 'chapter' and d not in ('1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12') then return; end if;
  -- a click on the Discord invite: the chapter after which it was shown ('1' to '8') or 'menu'; anything else counts as 'other'
  if count_play.kind = 'discord' and d not in ('1', '2', '3', '4', '5', '6', '7', '8', 'menu') then d := 'other'; end if;
  -- the first-time tour: a step reached ('1' to '4'), a skip with its step ('skip1' to 'skip3'; 'skip' from pages
  -- loaded before 29 November 2026), the page left at the first step ('left1') or the first package lost to its
  -- clock before any delivery ('late'); anything else is dropped
  if count_play.kind = 'tour' and d not in ('1', '2', '3', '4', 'skip', 'skip1', 'skip2', 'skip3', 'left1', 'late', 'caught', 'offence', 'dropped', 'dented', 'wrecked') then return; end if;
  -- an invitation (src/game/invite.ts): which kind and what happened to it; nothing about who or where.
  -- bday-made / party-made: a link made on the card at ?einladen; bday-opened / party-opened: a link opened
  -- and its card shown; bday-done / party-done: its delivery made. Anything else is dropped.
  -- xmas-made: a Christmas wish's link made on its card; xmas-opened: a wish's link opened, its Christmas run
  -- begun; xmas-done: that run finished.
  if count_play.kind = 'invite' and d not in ('bday-made', 'bday-opened', 'bday-done', 'party-made', 'party-opened', 'party-done', 'xmas-made', 'xmas-opened', 'xmas-done') then return; end if;
  -- the way to a first home (src/homesUi.ts): the card offered (its first showing in a browser) or shown again,
  -- its answer (yes, later), the marked flats reached (arrived), one bought (bought; otherflat: a first flat that
  -- is not one of them), the flat repaired (repaired). Anything else is dropped.
  if count_play.kind = 'firsthome' and d not in ('offered', 'again', 'yes', 'later', 'arrived', 'bought', 'otherflat', 'repaired') then return; end if;
  -- "Continue the story" as a visit begins with a run (src/storyUi.ts): the line shown (offered), its button (go:
  -- the way shown here; town: the home town or a home elsewhere loaded) or "Not now" (later). Anything else is dropped.
  if count_play.kind = 'story' and d not in ('offered', 'go', 'town', 'later') then return; end if;
  -- the result of a run of three (src/main.ts): the card on the screen (shown), then "New run" pressed on it
  -- (again) or the other way out of it, on with the story or the open jobs (on). Anything else is dropped.
  if count_play.kind = 'result' and d not in ('shown', 'again', 'on', 'finished', 'interrupted', 'closed') then return; end if;
  -- the repair at a pump (src/linkCount.ts, PUMP): the card shown, the opening's free repair, a paid one, one
  -- refused for lack of money (short), the card left (closed), and paid or short during a job. Anything else is dropped.
  if count_play.kind = 'pump' and d not in ('shown', 'free', 'paid', 'short', 'closed', 'paid-job', 'short-job') then return; end if;
  -- the haulage opening (OPENING): a stage reached, the time to the home as a band of active minutes, the van slow or wrecked, a browser that finished it back on the next day or within a week, a day's list of orders finished with its length ('list5' to 'list10'),
  -- and where an opening stands with its first list finished and paid for ('belowcash', 'cashonly', 'cashandskill': $1,500 and driving level 2, benchmarks for research only, no price and no rule). Anything else is dropped.
  if count_play.kind = 'opening' and d not in ('begin', 'lawyer', 'bank', 'home', 'delivered', 'pump', 'repaired', 'done', 'home-u3', 'home-3to5', 'home-5to8', 'home-over8', 'limp', 'wrecked', 'back-next', 'back-week', 'back-sameday', 'list5', 'list6', 'list7', 'list8', 'list9', 'list10', 'belowcash', 'cashonly', 'cashandskill') then return; end if;
  -- Otto's offer (OTTO): his card shown for the first time or again, a no, and the yes with the showing it came
  -- on (the first, the second, a later one). Anything else is dropped.
  if count_play.kind = 'otto' and d not in ('offered', 'again', 'no', 'yes1', 'yes2', 'yes3plus') then return; end if;
  -- a driving level reached (SKILL), with the number the player reads: 'level2' to 'level6', and 'level7plus' for
  -- level 7 and every level after it. Anything else is dropped.
  if count_play.kind = 'skill' and d not in ('level2', 'level3', 'level4', 'level5', 'level6', 'level7plus') then return; end if;
  if count_play.kind in ('start', 'run', 'rent', 'guess') then d := ''; end if;
  -- a city being played: one of the well-known cities by name, else the one-degree square of the place
  -- ("53,9"), else 'other'. Never a name a visitor typed. Squares: at most 500 different ones a day.
  if count_play.kind = 'city' and not (d = any (array[
    'Berlin', 'Hamburg', 'Munich', 'Cologne', 'Frankfurt', 'Stuttgart', 'Nuremberg', 'Freiburg',
    'Vienna', 'Zurich', 'Paris', 'London', 'Amsterdam', 'Brussels', 'Madrid', 'Barcelona', 'Lisbon',
    'Rome', 'Milan', 'Prague', 'Warsaw', 'Copenhagen', 'Stockholm', 'Oslo', 'Helsinki', 'Dublin',
    'Istanbul', 'Athens', 'New York', 'Los Angeles', 'Chicago', 'San Francisco', 'Seattle', 'Boston',
    'Washington', 'Miami', 'Toronto', 'Ottawa', 'Montreal', 'Vancouver', 'Mexico City',
    'Rio de Janeiro', 'São Paulo', 'Buenos Aires', 'Tokyo', 'Osaka', 'Seoul', 'Beijing', 'Shanghai',
    'Hong Kong', 'Singapore', 'Bangkok', 'Mumbai', 'Delhi', 'Dubai', 'Cairo', 'Cape Town', 'Nairobi',
    'Sydney', 'Melbourne'
  ])) then
    if d ~ '^-?[0-9]{1,2},-?[0-9]{1,3}$' then
      if split_part(d, ',', 1)::int not between -90 and 90 or split_part(d, ',', 2)::int not between -180 and 180
         or (not exists (select 1 from public.play_counts x where x.day = today and x.kind = 'city' and x.detail = d)
             and (select count(*) from public.play_counts x where x.day = today and x.kind = 'city') >= 500) then
        d := 'other';
      end if;
    else
      d := 'other';
    end if;
  end if;
  -- the constraint by name: "kind" alone would be both this function's argument and the column
  insert into public.play_counts as p (day, kind, detail, n) values (today, count_play.kind, d, 1)
  on conflict on constraint play_counts_pkey do update set n = p.n + 1;
end $$;

commit;
