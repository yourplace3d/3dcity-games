-- Migration "play_counts_cars" (4 December 2026): counts for the garage, the hidden gems, driving skill and
-- the first home, and the story's chapters 9 to 12, which were dropped until now. Only count_play() and the
-- table's comment change; no row is touched. Taken from the function as it was on the server on 4 December
-- 2026 (read with pg_get_functiondef), which had 'invite' and the source 'wish' already.
-- To apply on the owner's yes; until then the game's new counts are dropped by the server.
--
-- Reading them:
--   select day, kind, detail, n from play_counts where kind in ('garage', 'gem', 'level') order by day desc, kind, detail;
--   -- new browsers against first homes, by day
--   select day, sum(n) filter (where kind = 'new') as new_browsers, sum(n) filter (where kind = 'home' and detail = 'first') as first_homes
--   from play_counts group by day order by day desc;
--   -- the cars' funnel in all
--   select kind, detail, sum(n) from play_counts where kind in ('garage', 'gem', 'level') group by 1, 2 order by 1, 2;

begin;

comment on table public.play_counts is
  'Per day (UTC): visits (new: a browser seen for the first time; back: the first visit of a day by a browser seen before; detail: where it came from) and play (start: a run begun, its first package on board; run: a run of three finished; home: a home bought, detail flat/house/building, and from 4 December 2026 also first, the first home of a browser, once a browser; rent: rent collected on a return; guess: a round of Where am I? begun; time: how long a visit played, detail under1/1to5/5to20/over20 minutes; city: a city loaded to play in, once a visit for each, detail a well-known city by name, else its one-degree square such as 53,9, else other; chapter: a story chapter finished in play, once a browser for each chapter, detail its number 1 to 12 (9 to 12 were dropped until 4 December 2026); discord: a click on the Discord invite, detail the chapter after which it was shown (1 to 12) or menu, else other; tour: the first-time tour, detail a step shown, 1 to 4, once a page load for each (1 a city loaded, 2 in a car, 3 a package picked up, 4 the first delivery made), 2 from 29 November 2026 only once the camera has landed, or skip1 to skip3, the tour skipped at that step (skip until 29 November 2026), or left1, the page left while the first step was showing; invite: an invitation, detail bday or party, then -made, -opened or -done; garage: a garage bought, once a browser; gem: a hidden gem, detail the car (round, truck, roadster, icecream, rally, getaway, racer), then -begun (its mission begun), -won (the car kept) or -lost (won, and lost on the way home), each once a browser; level: a level of driving skill that opens a gem reached, detail 3, 6, 9, 12, 15, 18 or 21, once a browser, counted in play, so a browser that was past a level before 4 December 2026 is counted on its first visit after). Counts only. Written through count_play().';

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
  if count_play.kind not in ('new', 'back', 'start', 'run', 'home', 'rent', 'guess', 'time', 'city', 'chapter', 'discord', 'tour', 'invite', 'garage', 'gem', 'level') then return; end if;
  if count_play.kind in ('new', 'back') and d not in ('direct', 'youtube', 'search', 'challenge', 'link', 'wish') then d := 'other'; end if;
  -- a home bought: what it was; 'first' is the first home of a browser, sent beside it, once a browser
  if count_play.kind = 'home' and d not in ('flat', 'house', 'building', 'first') then d := ''; end if;
  if count_play.kind = 'time' and d not in ('under1', '1to5', '5to20', 'over20') then return; end if;
  -- the chapter just finished in the story, '1' to '12'; anything else is dropped (as with 'time')
  if count_play.kind = 'chapter' and d not in ('1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12') then return; end if;
  -- a click on the Discord invite: the chapter after which it was shown ('1' to '12') or 'menu'; anything else counts as 'other'
  if count_play.kind = 'discord' and d not in ('1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', 'menu') then d := 'other'; end if;
  -- the first-time tour: a step shown ('1' to '4'), a skip with its step ('skip1' to 'skip3'; 'skip' from pages
  -- loaded before 29 November 2026) or the page left at the first step ('left1'); anything else is dropped
  if count_play.kind = 'tour' and d not in ('1', '2', '3', '4', 'skip', 'skip1', 'skip2', 'skip3', 'left1') then return; end if;
  -- an invitation (src/game/invite.ts): which kind and what happened to it; nothing about who or where.
  -- bday-made / party-made: a link made on the card at ?einladen; bday-opened / party-opened: a link opened
  -- and its card shown; bday-done / party-done: its delivery made. Anything else is dropped.
  if count_play.kind = 'invite' and d not in ('bday-made', 'bday-opened', 'bday-done', 'party-made', 'party-opened', 'party-done') then return; end if;
  -- a hidden gem (src/game/specials.ts): which car, and whether its mission was begun, the car kept, or the
  -- car won and lost on the way home; anything else is dropped
  if count_play.kind = 'gem' and d !~ '^(round|truck|roadster|icecream|rally|getaway|racer)-(begun|won|lost)$' then return; end if;
  -- a level of driving skill that opens a gem; anything else is dropped
  if count_play.kind = 'level' and d not in ('3', '6', '9', '12', '15', '18', '21') then return; end if;
  if count_play.kind in ('start', 'run', 'rent', 'guess', 'garage') then d := ''; end if;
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
