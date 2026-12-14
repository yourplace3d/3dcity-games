-- The first minute counted so that it can be read again (written 13 December 2026, "play_counts_firstminute").
-- Applied to the server on 13 December 2026, 17:39 UTC, on the owner's yes ("Yes live and merge"), before that
-- day's deploy. Before it the server dropped the three new words below, as it drops any word it does not list.
--
-- Why. The review of the game in December 2026 found that the counts of the first minute no longer say what they
-- seem to:
--   * tour '2' ("in a car") was counted only when its card showed. Since the Christmas run (8 December) the tree is
--     on the car the player starts beside, getting in goes from the first card straight to the third, and '2' was
--     never counted: the numbers read as if nobody got into a car.
--   * 'start' ("a run begun, its first package on board") was counted at that same moment, so at Christmas it
--     meant no more than "got into the car".
--   * after "Skip the tour" nothing more was counted, so how far those players came could not be seen.
--   * nothing said whether the first package was lost to its clock, nor what players press on the result of a run.
--
-- What the game sends from the release that carries this (src/main.ts, src/tourSteps.ts, src/linkCount.ts):
--   tour '2', '3', '4'   each step when it is reached, also when its card never shows (at Christmas '2' and '3'
--                        come together as the player gets in), and on after a skip, without cards
--   tour 'late'          NEW WORD: the first package lost to its clock before any delivery, once a page load
--   start                when the first package is on board and its clock runs: at Christmas, when the car first
--                        moves with the tree (its clock waits until then, from the same release)
--   result 'shown'       NEW KIND: the result of a run of three on the screen
--   result 'again'       "New run" pressed on that card
--   result 'on'          the other way out of it: on with the story or the open jobs
-- Nothing about who or where: a day, a word and a number, as every count. Of result 'shown': 'again' went for
-- another run, 'on' went on with something else, and the rest left the page at the card.
--
-- Read the first minute per day (new browsers only see the tour):
--   select day,
--          sum(n) filter (where kind = 'tour' and detail = '1') as loaded,
--          sum(n) filter (where kind = 'tour' and detail = '2') as in_a_car,
--          sum(n) filter (where kind = 'tour' and detail = '3') as package_on_board,
--          sum(n) filter (where kind = 'tour' and detail = 'late') as first_package_lost,
--          sum(n) filter (where kind = 'tour' and detail = '4') as first_delivery,
--          sum(n) filter (where kind = 'tour' and detail like 'skip%') as skipped
--   from public.play_counts where kind = 'tour' group by day order by day desc;
-- and what is pressed on the result of a run:
--   select day, sum(n) filter (where detail = 'shown') as shown, sum(n) filter (where detail = 'again') as new_run,
--          sum(n) filter (where detail = 'on') as went_on
--   from public.play_counts where kind = 'result' group by day order by day desc;
-- Days before the release are not comparable for '2', '3', '4' and 'start' (see above): compare from its day on.
--
-- Taken from play_counts_story.sql, live since 12 December 2026, about 00:05 UTC (md5 of the function's body
-- 9ac8afe3d42144a1c4e178191e3e52db, of the table's comment 742f3861458f08ac409def1ae2e700e3, both read from the
-- server on 13 December 2026 and both as that file has them). Only the kinds' list, the 'tour' line, the new
-- 'result' line and the comment's words for them change. The first statement checks the function on the server is
-- still that one, and stops the whole of it, with nothing changed, if not. No row is touched.
-- tests/playCounts.test.ts reads this file.
--
-- Tried on 13 December 2026 on a throwaway Postgres 16 on the build machine, not on the server: with the table of
-- play_counts.sql and the function and comment of play_counts_story.sql in it (their md5 there were the two above),
-- the whole of this file went in; as `anon`, result shown/again/on, tour late, tour 2, 4 and skip2, story go, invite
-- xmas-made and start were stored, and result 'nope', a result without a word, tour 'bogus' and a made-up kind
-- were dropped; `anon` could still call the function and still not read the table; a second paste stopped at the
-- check with nothing changed. Once it is in, md5 of the function's body is e0665b889ee51b719249749ff4851b0c and of
-- the table's comment 007cd893bc98d5cdcaea6ac969c9d281: a later change to count_play starts from this text and
-- checks for that md5.

begin;

-- the function on the server must be the one this file was written from, else nothing is changed
do $guard$
begin
  if (select md5(prosrc) from pg_proc where oid = 'public.count_play(text, text)'::regprocedure) is distinct from '9ac8afe3d42144a1c4e178191e3e52db' then
    raise exception 'count_play on the server is not the one of play_counts_story.sql: nothing was changed';
  end if;
end $guard$;

comment on table public.play_counts is
  'Per day (UTC): visits (new: a browser seen for the first time; back: the first visit of a day by a browser seen before; detail: where it came from) and play (start: a run begun, its first package on board (from the game that came with play_counts_firstminute.sql: and its clock running, which at Christmas is when the car first moves with the tree; from 8 December 2026 until then it was the moment of getting in there); run: a run of three finished; home: a home bought, detail flat/house/building; rent: rent collected on a return; guess: a round of Where am I? begun; time: how long a visit played, detail under1/1to5/5to20/over20 minutes; city: a city loaded to play in, once a visit for each, detail a well-known city by name, else its one-degree square such as 53,9, else other; chapter: a story chapter finished in play, once a browser for each chapter, detail its number 1 to 12 (9 to 12 were dropped until play_counts_firsthome.sql); discord: a click on the Discord invite, detail the chapter after which it was shown (1 to 8) or menu, else other; tour: the first-time tour, detail a step reached, 1 to 4, once a page load for each (1 a city loaded, 2 in a car, 3 a package on board, 4 the first delivery made), 2 from 29 November 2026 only once the camera has landed, or skip1 to skip3, the tour skipped at that step (skip until 29 November 2026), or left1, the page left while the first step was showing, or late, the first package lost to its clock before any delivery (from the game that came with play_counts_firstminute.sql; from then on a step is counted when reached, also when its card never shows and after a skip, and 2 is counted at Christmas again, where it was not from 8 December 2026 until then); invite: an invitation, detail bday, party or xmas (a Christmas wish, from play_counts_xmas.sql), then -made, -opened or -done; firsthome: the way to a first home, detail offered (the card shown for the first time in a browser), again (shown once more, each time), yes, later (its answers; later each time), arrived (at the marked worn-down flats), bought (one of them), otherflat (a first flat that is not one of them), repaired (the worn-down flat repaired), each once a browser but again and later; story: the line "Continue the story" as a visit begins with a run, from play_counts_story.sql, detail offered (shown, once a visit at most), go (its button: the way to the chapter shown here), town (its button: the home town or a home elsewhere loaded) or later (Not now); result: the result of a run of three, from the game that came with play_counts_firstminute.sql, detail shown (the card on the screen), again (New run pressed on it) or on (the other way out of it, on with the story or the open jobs). Counts only. Written through count_play().';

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
  if count_play.kind not in ('new', 'back', 'start', 'run', 'home', 'rent', 'guess', 'time', 'city', 'chapter', 'discord', 'tour', 'invite', 'firsthome', 'story', 'result') then return; end if;
  if count_play.kind in ('new', 'back') and d not in ('direct', 'youtube', 'search', 'challenge', 'link', 'wish') then d := 'other'; end if;
  if count_play.kind = 'home' and d not in ('flat', 'house', 'building') then d := ''; end if;
  if count_play.kind = 'time' and d not in ('under1', '1to5', '5to20', 'over20') then return; end if;
  -- the chapter just finished in the story, '1' to '12'; anything else is dropped (as with 'time')
  if count_play.kind = 'chapter' and d not in ('1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12') then return; end if;
  -- a click on the Discord invite: the chapter after which it was shown ('1' to '8') or 'menu'; anything else counts as 'other'
  if count_play.kind = 'discord' and d not in ('1', '2', '3', '4', '5', '6', '7', '8', 'menu') then d := 'other'; end if;
  -- the first-time tour: a step reached ('1' to '4'), a skip with its step ('skip1' to 'skip3'; 'skip' from pages
  -- loaded before 29 November 2026), the page left at the first step ('left1') or the first package lost to its
  -- clock before any delivery ('late'); anything else is dropped
  if count_play.kind = 'tour' and d not in ('1', '2', '3', '4', 'skip', 'skip1', 'skip2', 'skip3', 'left1', 'late') then return; end if;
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
  if count_play.kind = 'result' and d not in ('shown', 'again', 'on') then return; end if;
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
