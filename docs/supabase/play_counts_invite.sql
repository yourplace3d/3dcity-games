-- Invitations counted (30 November 2026, "play_counts_invite", applied on the owner's word: "edit the sql
-- project for reading how many parties get thrown and wishes are sent"). Adds the kind 'invite' to
-- count_play(): a word for the kind of invitation and what happened, nothing else. Not the names, the plan,
-- what is brought, the place or the link.
--
--   bday-made, party-made       a link made on the card that makes one (?einladen=geburtstag, ?einladen=party)
--   bday-opened, party-opened   a link opened: its invitation card shown
--   bday-done, party-done       the pizza, or what the guest brings, delivered to the party
--
-- Read it per day:
--   select day, detail, n from play_counts where kind = 'invite' order by day desc, detail;
-- or all together:
--   select detail, sum(n) from play_counts where kind = 'invite' group by detail order by detail;

begin;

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
  if count_play.kind not in ('new', 'back', 'start', 'run', 'home', 'rent', 'guess', 'time', 'city', 'chapter', 'discord', 'tour', 'invite') then return; end if;
  if count_play.kind in ('new', 'back') and d not in ('direct', 'youtube', 'search', 'challenge', 'link') then d := 'other'; end if;
  if count_play.kind = 'home' and d not in ('flat', 'house', 'building') then d := ''; end if;
  if count_play.kind = 'time' and d not in ('under1', '1to5', '5to20', 'over20') then return; end if;
  -- the chapter just finished in the story, '1' to '8'; anything else is dropped (as with 'time')
  if count_play.kind = 'chapter' and d not in ('1', '2', '3', '4', '5', '6', '7', '8') then return; end if;
  -- a click on the Discord invite: the chapter after which it was shown ('1' to '8') or 'menu'; anything else counts as 'other'
  if count_play.kind = 'discord' and d not in ('1', '2', '3', '4', '5', '6', '7', '8', 'menu') then d := 'other'; end if;
  -- the first-time tour: a step shown ('1' to '4'), a skip with its step ('skip1' to 'skip3'; 'skip' from pages
  -- loaded before 29 November 2026) or the page left at the first step ('left1'); anything else is dropped
  if count_play.kind = 'tour' and d not in ('1', '2', '3', '4', 'skip', 'skip1', 'skip2', 'skip3', 'left1') then return; end if;
  -- an invitation (src/game/invite.ts): which kind and what happened to it; nothing about who or where.
  -- bday-made / party-made: a link made on the card at ?einladen; bday-opened / party-opened: a link opened
  -- and its card shown; bday-done / party-done: its delivery made. Anything else is dropped.
  if count_play.kind = 'invite' and d not in ('bday-made', 'bday-opened', 'bday-done', 'party-made', 'party-opened', 'party-done') then return; end if;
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
