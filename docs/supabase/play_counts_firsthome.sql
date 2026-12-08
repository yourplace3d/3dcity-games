-- The way to a first home, step by step, and the story's chapters 9 to 12 (written 7 December 2026,
-- "play_counts_firsthome"; to be applied on the owner's yes, before the game that sends it goes live: until
-- then the server drops the new words, as it drops any word it does not list).
--
-- Why: the players who come back are nearly all home owners, and the way from chapter 2 (the second delivery)
-- to chapter 3 (a first flat bought and repaired) is where new players stop. Between the two lie the run's
-- third delivery, the card "Private mission: your first home", the drive to the marked flats, buying one, a
-- station's package and the drive back, and nothing counted which of them loses players.
--
-- A new kind, 'firsthome', sent from src/homesUi.ts through countFirstHome() in src/linkCount.ts:
--   offered    the card "Private mission: your first home" shown for the first time in a browser
--   again      the card shown once more, after a "Later" (on the same visit or a later one)
--   yes        "Show me the place" pressed on it
--   later      "Later" pressed on it
--   arrived    the car among the marked worn-down flats
--   bought     one of them bought
--   otherflat  a first flat bought that is not one of them (no repair, so chapter 3 at once)
--   repaired   the worn-down flat repaired by a station's package (the story's chapter 3 with it)
-- 'again' and 'later' each time; the others once a browser (the browser keeps what it sent, `3da-counted`, and
-- never sends it). A browser that saw the card before this went live counts it as 'offered' at its next
-- showing. Counts only: a day, a word, a number, as every count.
--
-- 'chapter' takes '9' to '12' as well. The game has sent chapters 9 and 10 since 3 December 2026 (the story
-- in ten chapters) and the server dropped them; 11 comes with the staff (#76). '12' as play_counts_cars.sql
-- (#83) has it, so that the two agree on this line.
--
-- Read the way as a funnel beside the new browsers and the chapters, by week (Monday to Sunday, UTC). Each
-- step is counted on the day it happens, so a player who sees the card on a Sunday and buys on the Monday is
-- in two weeks: read whole weeks, not single days.
--   select date_trunc('week', day)::date as week,
--     sum(n) filter (where kind = 'new') as new_browsers,
--     sum(n) filter (where kind = 'chapter' and detail = '1') as ch1_first_delivery,
--     sum(n) filter (where kind = 'chapter' and detail = '2') as ch2_second_delivery,
--     sum(n) filter (where kind = 'firsthome' and detail = 'offered') as card_shown,
--     sum(n) filter (where kind = 'firsthome' and detail = 'yes') as show_me_the_place,
--     sum(n) filter (where kind = 'firsthome' and detail = 'arrived') as at_the_flats,
--     sum(n) filter (where kind = 'firsthome' and detail = 'bought') as flat_bought,
--     sum(n) filter (where kind = 'firsthome' and detail = 'repaired') as flat_repaired,
--     sum(n) filter (where kind = 'chapter' and detail = '3') as ch3,
--     sum(n) filter (where kind = 'firsthome' and detail = 'later') as later_pressed,
--     sum(n) filter (where kind = 'firsthome' and detail = 'again') as card_again,
--     sum(n) filter (where kind = 'firsthome' and detail = 'otherflat') as other_first_flat
--   from public.play_counts where day >= '2026-12-07' group by 1 order by 1 desc;
-- Where they stop: card_shown - show_me_the_place (left the card, or "Later" and never came back to it),
-- show_me_the_place - at_the_flats (the drive there), at_the_flats - flat_bought (buying), flat_bought -
-- flat_repaired (the station's package and the drive back). ch3 - flat_repaired is about other_first_flat.
-- The later chapters, now 9 to 12 too:
--   select detail::int as chapter, sum(n) from public.play_counts where kind = 'chapter' and day >= '2026-12-07'
--   group by 1 order by 1;
--
-- Taken from the function as it was on the server on 7 December 2026 (read with pg_get_functiondef, md5 of its
-- text 6892574799ac78375c1b80e174be1ac4): play_counts_invite.sql with the source 'wish' (play_counts_wish.sql,
-- #91, applied 4 December). Only three lines change: the list of kinds, 'chapter', and the new 'firsthome'
-- line. play_counts_cars.sql (#83) rewrites the same function: whichever is applied second keeps the other's
-- words ('garage', 'gem', 'level' and 'home' 'first' there; 'firsthome' here). The table's comment is brought
-- up to date as well ('invite' was missing from it). No row is touched. tests/playCounts.test.ts reads this
-- file: every kind the game sends, every 'firsthome' word and every chapter has to be in it.

begin;

comment on table public.play_counts is
  'Per day (UTC): visits (new: a browser seen for the first time; back: the first visit of a day by a browser seen before; detail: where it came from) and play (start: a run begun, its first package on board; run: a run of three finished; home: a home bought, detail flat/house/building; rent: rent collected on a return; guess: a round of Where am I? begun; time: how long a visit played, detail under1/1to5/5to20/over20 minutes; city: a city loaded to play in, once a visit for each, detail a well-known city by name, else its one-degree square such as 53,9, else other; chapter: a story chapter finished in play, once a browser for each chapter, detail its number 1 to 12 (9 to 12 were dropped until play_counts_firsthome.sql); discord: a click on the Discord invite, detail the chapter after which it was shown (1 to 8) or menu, else other; tour: the first-time tour, detail a step shown, 1 to 4, once a page load for each (1 a city loaded, 2 in a car, 3 a package picked up, 4 the first delivery made), 2 from 29 November 2026 only once the camera has landed, or skip1 to skip3, the tour skipped at that step (skip until 29 November 2026), or left1, the page left while the first step was showing; invite: an invitation, detail bday or party, then -made, -opened or -done; firsthome: the way to a first home, detail offered (the card shown for the first time in a browser), again (shown once more, each time), yes, later (its answers; later each time), arrived (at the marked worn-down flats), bought (one of them), otherflat (a first flat that is not one of them), repaired (the worn-down flat repaired), each once a browser but again and later). Counts only. Written through count_play().';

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
  if count_play.kind not in ('new', 'back', 'start', 'run', 'home', 'rent', 'guess', 'time', 'city', 'chapter', 'discord', 'tour', 'invite', 'firsthome') then return; end if;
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
  if count_play.kind = 'invite' and d not in ('bday-made', 'bday-opened', 'bday-done', 'party-made', 'party-opened', 'party-done') then return; end if;
  -- the way to a first home (src/homesUi.ts): the card offered (its first showing in a browser) or shown again,
  -- its answer (yes, later), the marked flats reached (arrived), one bought (bought; otherflat: a first flat that
  -- is not one of them), the flat repaired (repaired). Anything else is dropped.
  if count_play.kind = 'firsthome' and d not in ('offered', 'again', 'yes', 'later', 'arrived', 'bought', 'otherflat', 'repaired') then return; end if;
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
