-- "Continue the story" counted (written 11 December 2026, "play_counts_story"), on the owner's word of that night:
-- "Taps on 'Continue the story' aren't counted. That needs a new entry in the server's list of play counts. Do it".
-- Applied 12 December 2026, about 00:05 UTC, through the Supabase connector (migration `play_counts_story`, the
-- statements below without their own `begin` and `commit`), after a trial in a rolled-back transaction: as `anon`,
-- story offered/go/town/later and invite xmas-made were stored, a made-up word dropped. Since then the function's
-- body and the table's comment are this file's exactly (md5 of `prosrc` 9ac8afe3d42144a1c4e178191e3e52db, of the
-- comment 742f3861458f08ac409def1ae2e700e3), and `anon` may still call it. A later change to count_play starts
-- from this text and checks for that md5. Until the game that sends 'story' is live, no 'story' rows come.
--
-- One more kind, 'story': the line "Continue the story" that comes as a visit begins with a run of three or the
-- Christmas run, for a player with a chapter from 4 on open (src/storyUi.ts, goOnTick). Its detail:
--   offered   the line shown (once a visit at most)
--   go        its button "Continue the story": the run put down, the way to the chapter shown where it is played here
--   town      its button "Go to <home town>": the run put down, the home town (or a home elsewhere) loaded
--   later     "Not now": the run goes on
-- Nothing about who or where. So of 'offered': 'go' and 'town' went on with the story, 'later' said no, and the rest
-- let the line pass, or took a package while it showed (then it goes).
--
-- It also carries play_counts_xmas.sql's three words for 'invite' (xmas-made, xmas-opened, xmas-done), which were
-- never put on the server: on 11 December the live count_play was still play_counts_firsthome.sql's (md5 of its
-- body below), so the Christmas wishes the game has sent since #105 have been dropped until this goes in.
--
-- Read them per day:
--   select day, detail, n from public.play_counts where kind = 'story' order by day desc, detail;
-- or all together:
--   select detail, sum(n) from public.play_counts where kind = 'story' group by detail order by detail;
-- and the Christmas wishes, as play_counts_xmas.sql says:
--   select detail, sum(n) from public.play_counts where kind = 'invite' and detail like 'xmas-%' group by detail order by detail;
--
-- Taken from play_counts_xmas.sql, itself from play_counts_firsthome.sql, live since 8 December 2026, 13:40 UTC (md5
-- of the function's body 57d598eebc88194efb74f330eeae337f, of the table's comment 6badb694c24a56f90d4592e1723ce47e,
-- both as that file has them). Only the kinds' list, the 'invite' line, the new 'story' line and the comment's words
-- for them change. The first statement checks the function on the server is still that one, and stops the whole of
-- it, with nothing changed, if not. No row is touched. tests/playCounts.test.ts reads this file.

begin;

-- the function on the server must be the one this file was written from, else nothing is changed
do $guard$
begin
  if (select md5(prosrc) from pg_proc where oid = 'public.count_play(text, text)'::regprocedure) is distinct from '57d598eebc88194efb74f330eeae337f' then
    raise exception 'count_play on the server is not the one of play_counts_firsthome.sql: nothing was changed';
  end if;
end $guard$;

comment on table public.play_counts is
  'Per day (UTC): visits (new: a browser seen for the first time; back: the first visit of a day by a browser seen before; detail: where it came from) and play (start: a run begun, its first package on board; run: a run of three finished; home: a home bought, detail flat/house/building; rent: rent collected on a return; guess: a round of Where am I? begun; time: how long a visit played, detail under1/1to5/5to20/over20 minutes; city: a city loaded to play in, once a visit for each, detail a well-known city by name, else its one-degree square such as 53,9, else other; chapter: a story chapter finished in play, once a browser for each chapter, detail its number 1 to 12 (9 to 12 were dropped until play_counts_firsthome.sql); discord: a click on the Discord invite, detail the chapter after which it was shown (1 to 8) or menu, else other; tour: the first-time tour, detail a step shown, 1 to 4, once a page load for each (1 a city loaded, 2 in a car, 3 a package picked up, 4 the first delivery made), 2 from 29 November 2026 only once the camera has landed, or skip1 to skip3, the tour skipped at that step (skip until 29 November 2026), or left1, the page left while the first step was showing; invite: an invitation, detail bday, party or xmas (a Christmas wish, from play_counts_xmas.sql), then -made, -opened or -done; firsthome: the way to a first home, detail offered (the card shown for the first time in a browser), again (shown once more, each time), yes, later (its answers; later each time), arrived (at the marked worn-down flats), bought (one of them), otherflat (a first flat that is not one of them), repaired (the worn-down flat repaired), each once a browser but again and later; story: the line "Continue the story" as a visit begins with a run, from play_counts_story.sql, detail offered (shown, once a visit at most), go (its button: the way to the chapter shown here), town (its button: the home town or a home elsewhere loaded) or later (Not now). Counts only. Written through count_play().';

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
  if count_play.kind not in ('new', 'back', 'start', 'run', 'home', 'rent', 'guess', 'time', 'city', 'chapter', 'discord', 'tour', 'invite', 'firsthome', 'story') then return; end if;
  if count_play.kind in ('new', 'back') and d not in ('direct', 'youtube', 'search', 'challenge', 'link', 'wish') then d := 'other'; end if;
  if count_play.kind = 'home' and d not in ('flat', 'house', 'building') then d := ''; end if;
  if count_play.kind = 'time' and d not in ('under1', '1to5', '5to20', 'over20') then return; end if;
  -- the chapter just finished in the story, '1' to '12'; anything else is dropped (as with 'time')
  if count_play.kind = 'chapter' and d not in ('1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12') then return; end if;
  -- a click on the Discord invite: the chapter after which it was shown ('1' to '8') or 'menu'; anything else counts as 'other'
  if count_play.kind = 'discord' and d not in ('1', '2', '3', '4', '5', '6', '7', '8', 'menu') then d := 'other'; end if;
  -- the first-time tour: a step shown ('1' to '4'), a skip with its step ('skip1' to 'skip3'; 'skip' from pages
  -- loaded before 29 November 2026) or the page left at the first step ('left1'); anything else is dropped
  if count_play.kind = 'tour' and d not in ('1', '2', '3', '4', 'skip', 'skip1', 'skip2', 'skip3', 'left1') then return; end if;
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
