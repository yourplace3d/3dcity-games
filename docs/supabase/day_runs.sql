-- Today's run: one run of three a day in each well-known city, the same for everyone, with the day's best
-- runs (src/dayRun.ts, src/dayRunUi.ts, docs/best-time-trial.md). Written 19 December 2026 for a TRIAL.
--
-- APPLIED to the Supabase project `3da-waitlist` on 20 December 2026, as the migration `day_runs`, on the
-- owner's "Ok" of 19 December; before that it had never run there. It is written to be applied in one go to a
-- project that has none of it, so it cannot be applied a second time: a change to it is a new file. The game
-- calls its two functions only with `?try=besttime` in a preview of a pull request or on a developer's
-- machine. It added three tables (day_cities, day_runs, day_times) and eight functions (day_hop, day_course,
-- day_metres, day_course_ok, day_name, day_standing, and the two a browser may call: day_run, day_run_send)
-- and changed nothing that was there. It needs public.code_hash() from saves_and_rooms.sql.
--
-- What it keeps. For a city and a day (UTC): the course of the first finished run sent, and for each browser
-- that sent a run on it one row: the fingerprint of the browser's random number, its best score, its time, and
-- the name its player typed for the board, if they typed one. Nothing else a person typed, no address,
-- nothing about the device. Rows older than a week are deleted when a new day's course is set. Browsers reach
-- none of the tables, only day_run() and day_run_send().
--
-- Names (the owner, 19 December 2026: "Names can be entered self"). A name is optional and typed by the player;
-- day_run() hands it to everyone who asks for that city's day, with each of the best five. day_name() cleans
-- whatever is sent: spaces of every kind become one space, none at either end; only letters and digits of the
-- scripts it lists and `. _ -` stay; 16 characters at the most; nothing left, or no letter or digit left, is no
-- name. A browser's later run replaces its name, also with none, so a player can change it or take it off.
-- NOTHING HERE KNOWS A RUDE WORD: there is no filter. To blank a name by hand, on every day and in every city:
--   update public.day_times set name = null where name = 'the name';
-- (the run stays, and nothing remembers that its name was blanked: that browser's next run can bring it again)
-- and to read the names of today:
--   select city, name, score, ms from public.day_times where day = (now() at time zone 'utc')::date and name is not null order by city, score desc;
--
-- What a time here is worth. It comes from the player's browser. day_run_send() refuses what cannot be: a
-- course that is not a run of three in that city, a score above what a run of three can pay, a time shorter
-- than the course in straight lines at 60 m/s (the game's fastest car does 42). It counts one run a browser a
-- day, the best. THAT STOPS A TYPED-IN NUMBER, NOT SOMEBODY WHO MEANS IT: a program can send a plausible score
-- it never drove, under as many random numbers as it likes, and nothing here can tell. Nor is a course checked
-- against the map: one whose rings no road leads to would spoil a city's run for that day. To take a day's run
-- off again:
--   delete from public.day_runs where city = 'Berlin' and day = (now() at time zone 'utc')::date;
--
-- One run a browser a day, and the best of them rather than the first: a first try on streets one has never
-- seen says little, and coming back to beat a time is what the board is for. A second run changes that
-- browser's row only when it is better, so the number of runs on a board is the number of browsers.
--
-- The numbers below are the ones in src/dayRun.ts (DAY_TOP_SPEED 60, DAY_MAX_SCORE 6000, DAY_MAX_MS 86400000,
-- DAY_LEG_M 2400, DAY_FAR_M 6000, DAY_CITY_M 16000, DAY_BEST 5), and the cities are `CITIES` in src/places.ts
-- with their places. tests/dayRun.test.ts fails when either differs.
--
-- Read it with:
--   select city, day, metres, created_at from public.day_runs order by day desc, city;
--   select city, day, count(*) as runs, max(score) as best from public.day_times group by city, day order by day desc, runs desc;

create table public.day_cities (
  name text primary key,
  lat double precision not null check (lat between -85 and 85),
  lon double precision not null check (lon between -180 and 180)
);
alter table public.day_cities enable row level security;
revoke all on public.day_cities from anon, authenticated;

insert into public.day_cities (name, lat, lon) values
  ('Berlin', 52.52, 13.405), ('Hamburg', 53.5511, 9.9937), ('Munich', 48.1374, 11.5755),
  ('Cologne', 50.9375, 6.9603), ('Frankfurt', 50.1109, 8.6821), ('Stuttgart', 48.7758, 9.1829),
  ('Nuremberg', 49.4521, 11.0767), ('Freiburg', 47.999, 7.8421), ('Vienna', 48.2082, 16.3738),
  ('Zurich', 47.3769, 8.5417), ('Paris', 48.8566, 2.3522), ('London', 51.5074, -0.1278),
  ('Amsterdam', 52.3676, 4.9041), ('Brussels', 50.8503, 4.3517), ('Madrid', 40.4168, -3.7038),
  ('Barcelona', 41.3874, 2.1686), ('Lisbon', 38.7223, -9.1393), ('Rome', 41.9028, 12.4964), ('Milan', 45.4642, 9.19),
  ('Prague', 50.0755, 14.4378), ('Warsaw', 52.2297, 21.0122), ('Copenhagen', 55.6761, 12.5683),
  ('Stockholm', 59.3293, 18.0686), ('Oslo', 59.9139, 10.7522), ('Helsinki', 60.1699, 24.9384),
  ('Dublin', 53.3498, -6.2603), ('Istanbul', 41.0082, 28.9784), ('Athens', 37.9838, 23.7275),
  ('New York', 40.758, -73.9855), ('Los Angeles', 34.0522, -118.2437), ('Chicago', 41.8781, -87.6298),
  ('San Francisco', 37.7749, -122.4194), ('Seattle', 47.6062, -122.3321), ('Boston', 42.3601, -71.0589),
  ('Washington', 38.9072, -77.0369), ('Miami', 25.7617, -80.1918), ('Toronto', 43.6532, -79.3832),
  ('Ottawa', 45.4215, -75.6972), ('Montreal', 45.5017, -73.5673), ('Vancouver', 49.2827, -123.1207),
  ('Mexico City', 19.4326, -99.1332), ('Rio de Janeiro', -22.9068, -43.1729), ('São Paulo', -23.5505, -46.6333),
  ('Buenos Aires', -34.6037, -58.3816), ('Tokyo', 35.6812, 139.7671), ('Osaka', 34.6937, 135.5023),
  ('Seoul', 37.5665, 126.978), ('Beijing', 39.9042, 116.4074), ('Shanghai', 31.2304, 121.4737),
  ('Hong Kong', 22.2819, 114.1582), ('Singapore', 1.2903, 103.8519), ('Bangkok', 13.7563, 100.5018),
  ('Mumbai', 18.9388, 72.8354), ('Delhi', 28.6315, 77.2167), ('Dubai', 25.2048, 55.2708),
  ('Cairo', 30.0444, 31.2357), ('Cape Town', -33.9249, 18.4241), ('Nairobi', -1.2864, 36.8172),
  ('Sydney', -33.8688, 151.2093), ('Melbourne', -37.8136, 144.9631);

-- The day's course in a city: 14 whole numbers, each a latitude or longitude times 100,000, as the browser
-- sent them: where the run began, then each delivery's package and its drop-off. `metres`: its length in
-- straight lines.
create table public.day_runs (
  city text not null references public.day_cities (name),
  day date not null,
  course jsonb not null check (jsonb_typeof(course) = 'array' and jsonb_array_length(course) = 14),
  metres integer not null check (metres >= 0),
  created_at timestamptz not null default now(),
  primary key (city, day)
);
alter table public.day_runs enable row level security;
revoke all on public.day_runs from anon, authenticated;

-- A browser's best run on a day's course: the fingerprint of its random number, never the number, and the name
-- its player gave it for the board, as day_name() left it; null for none.
create table public.day_times (
  city text not null,
  day date not null,
  player_hash text not null check (player_hash ~ '^[0-9a-f]{64}$'),
  name text check (name is null or char_length(name) between 1 and 16),
  score integer not null check (score between 0 and 6000),
  ms integer not null check (ms between 1 and 86400000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (city, day, player_hash),
  foreign key (city, day) references public.day_runs (city, day) on delete cascade
);
alter table public.day_times enable row level security;
revoke all on public.day_times from anon, authenticated;
-- no policies on any of the three: browsers cannot read or write the tables, only call the two functions

-- Metres between two places near each other, given in degrees: the sum src/dayRun.ts does (`hop`).
create function public.day_hop(alat double precision, alon double precision, blat double precision, blon double precision)
returns double precision
language sql immutable set search_path = '' as $$
  select sqrt(power((blat - alat) * 111320, 2) + power((blon - alon) * 111320 * cos(radians(alat)), 2));
$$;

-- A course as it is sent, as its 14 numbers; null for anything else (`isPacked`).
create function public.day_course(course jsonb) returns integer[]
language plpgsql immutable set search_path = '' as $$
declare a integer[] := '{}'; e jsonb; n integer;
begin
  if course is null or jsonb_typeof(course) <> 'array' or jsonb_array_length(course) <> 14 then return null; end if;
  for i in 0..13 loop
    e := course -> i;
    if jsonb_typeof(e) <> 'number' or e::text !~ '^-?[0-9]{1,8}$' then return null; end if;
    n := e::text::integer;
    -- a latitude, then a longitude, and so on
    if abs(n) > (case when i % 2 = 1 then 18000000 else 8500000 end) then return null; end if;
    a := a || n;
  end loop;
  return a;
end $$;

-- How far a course is in straight lines (m): to the first package, to its drop-off, to the next package and
-- so on (`courseMetres`). Never more than the way driven.
create function public.day_metres(a integer[]) returns integer
language sql immutable set search_path = '' as $$
  select floor(sum(public.day_hop(a[i] / 1e5, a[i + 1] / 1e5, a[i + 2] / 1e5, a[i + 3] / 1e5)))::integer
  from generate_series(1, 11, 2) as i;
$$;

-- Whether a course is one a city's run can be (`courseOk`): it begins within 16 km of the city's place, every
-- place of it lies within 6 km of where it began, and no delivery goes further than 2,400 m.
create function public.day_course_ok(a integer[], clat double precision, clon double precision) returns boolean
language sql immutable set search_path = '' as $$
  select a is not null
    and public.day_hop(clat, clon, a[1] / 1e5, a[2] / 1e5) <= 16000
    and not exists (select 1 from generate_series(3, 13, 2) as i
                    where public.day_hop(a[1] / 1e5, a[2] / 1e5, a[i] / 1e5, a[i + 1] / 1e5) > 6000)
    and not exists (select 1 from generate_series(3, 11, 4) as i
                    where public.day_hop(a[i] / 1e5, a[i + 1] / 1e5, a[i + 2] / 1e5, a[i + 3] / 1e5) > 2400);
$$;

-- A name for the day's board, from whatever was sent; null for none (`cleanDayName` in src/dayRun.ts, step for
-- step). Of the first 64 characters: a space of any kind (the list below, and U+2000 to U+200A) is one space
-- between what is kept, never at either end; kept are `. _ -` and the characters of `keep`; the name ends where
-- the next character would make it longer than 16; and it is a name only with a letter or digit in it.
-- `keep` is written out as numbers (Unicode code points) so that it does not depend on what this database
-- holds to be a letter: the letters and digits of English, and from U+00C0 to U+FFDC and in the Chinese
-- characters after them everything but the blocks of punctuation, symbols and emoji, the characters nobody
-- sees, private ones, and the signs inside the Latin, Greek, Cyrillic, Armenian, Hebrew, Arabic and Syriac
-- blocks. The same list is `DAY_NAME_KEEPS` in src/dayRun.ts; tests/dayRun.test.ts fails when they differ, and
-- tools/day-run-sql-test.mjs asks both about every character there is. The numbers are code points where the
-- database is kept in UTF-8, as a Supabase project is.
create function public.day_name(raw text) returns text
language plpgsql immutable set search_path = '' as $$
declare
  keep constant int4multirange := '{
    [48,57], [65,90], [97,122], [192,214], [216,246], [248,705], [710,721], [736,740], [748,748],
    [750,750], [768,846], [848,884], [886,893], [895,899], [902,902], [904,1013], [1015,1153], [1155,1369],
    [1376,1416], [1424,1469], [1471,1471], [1473,1474], [1476,1477], [1479,1522], [1568,1641], [1646,1747], [1749,1756],
    [1759,1768], [1770,1788], [1791,1791], [1808,2037], [2043,2045], [2048,2095], [2111,2141], [2143,2183], [2185,2191],
    [2194,2273], [2275,4446], [4449,5759], [5761,6067], [6070,6154], [6160,8191], [11264,11775], [12293,12295], [12321,12335],
    [12337,12341], [12344,12348], [12352,12643], [12645,12687], [12704,12735], [12784,12799], [13312,19903], [19968,42127], [42192,55295],
    [63744,64829], [64848,64974], [65008,65019], [65136,65278], [65296,65305], [65313,65338], [65345,65370], [65382,65439], [65441,65500],
    [131072,205743]
  }';
  s text := left(raw, 64);
  ch text;
  c integer;
  n integer := 0;
  gap boolean := false;
  named boolean := false;
  res text := '';
begin
  for i in 1..coalesce(char_length(s), 0) loop
    ch := substr(s, i, 1);
    c := ascii(ch);
    if c in (9, 10, 11, 12, 13, 32, 133, 160, 5760, 8232, 8233, 8239, 8287, 12288) or c between 8192 and 8202 then
      gap := n > 0;
    elsif c in (45, 46, 95) or c <@ keep then
      exit when n + 1 + gap::integer > 16;
      res := res || case when gap then ' ' else '' end || ch;
      n := n + 1 + gap::integer;
      gap := false;
      named := named or c not in (45, 46, 95);
    end if;
  end loop;
  return case when named then res end;
end $$;

-- How a city's day stands: its course (null while it has none), how many browsers have a run on it, the best
-- five as [score, ms, name], best first, the name null where its player gave none, and for the browser asking
-- its own best and its place. Best first is a higher score, then a shorter time: as the game compares two runs
-- (`beats` in src/challenge.ts). No fingerprints in the answer.
create function public.day_standing(p_city text, p_day date, p_hash text) returns jsonb
language sql security definer stable set search_path = '' as $$
  select jsonb_build_object(
    'day', to_char(p_day, 'YYYY-MM-DD'),
    'course', (select r.course from public.day_runs r where r.city = p_city and r.day = p_day),
    'runs', (select count(*) from public.day_times t where t.city = p_city and t.day = p_day),
    'best', coalesce((
      select jsonb_agg(jsonb_build_array(b.score, b.ms, b.name) order by b.score desc, b.ms asc, b.updated_at asc)
      from (select t.score, t.ms, t.name, t.updated_at from public.day_times t where t.city = p_city and t.day = p_day
            order by t.score desc, t.ms asc, t.updated_at asc limit 5) b), '[]'::jsonb),
    'mine', (select jsonb_build_array(m.score, m.ms, m.name) from public.day_times m
             where m.city = p_city and m.day = p_day and m.player_hash = p_hash),
    'rank', (select 1 + (select count(*) from public.day_times t where t.city = p_city and t.day = p_day
                         and (t.score > m.score or (t.score = m.score and t.ms < m.ms)))
             from public.day_times m where m.city = p_city and m.day = p_day and m.player_hash = p_hash));
$$;

-- How a city's run of today stands. `player`: the browser's random number, once it has sent a run; left out
-- before.
create function public.day_run(city text, player text default null) returns jsonb
language plpgsql security definer stable set search_path = '' as $$
begin
  if not exists (select 1 from public.day_cities c where c.name = day_run.city) then
    raise exception 'no such city' using errcode = '22023';
  end if;
  return public.day_standing(day_run.city, (now() at time zone 'utc')::date, public.code_hash(day_run.player));
end $$;

-- A finished run for a city's day. The first one sent on a day is that day's course there; after it only runs
-- on that course count, one a browser, its best. `name`: what its player typed for the board, left out or
-- null for none; cleaned here whatever was sent (day_name), and a browser's row takes the name of its latest
-- run that counts, also where that run is not its best, so that a name can be changed or taken off. Answers
-- how the day stands now, with `taken` (it counts), `set` (it set the day's course) and, where it does not
-- count, `why`: 'day' the day has turned since the run began, 'course' the day's course is another one
-- (somebody set it first), 'full' 2,000 browsers have a run there today. What cannot be is refused with an error.
create function public.day_run_send(city text, day date, player text, score integer, ms integer, course jsonb, name text default null)
returns jsonb
language plpgsql security definer set search_path = '' as $$
#variable_conflict use_column
declare
  h text := public.code_hash(day_run_send.player);
  nm text := public.day_name(day_run_send.name);
  today date := (now() at time zone 'utc')::date;
  c public.day_cities%rowtype;
  a integer[] := public.day_course(day_run_send.course);
  kept jsonb;
  fresh boolean;
  refused jsonb := jsonb_build_object('taken', false, 'set', false);
begin
  if h is null then raise exception 'bad player' using errcode = '22023'; end if;
  select * into c from public.day_cities x where x.name = day_run_send.city;
  if not found then raise exception 'no such city' using errcode = '22023'; end if;
  if a is null or not public.day_course_ok(a, c.lat, c.lon) then
    raise exception 'not a run of three in this city' using errcode = '22023';
  end if;
  if day_run_send.score is null or day_run_send.score not between 0 and 6000 then
    raise exception 'no run of three is worth that' using errcode = '22023';
  end if;
  if day_run_send.ms is null or day_run_send.ms not between 1 and 86400000
     or day_run_send.ms::bigint * 60 < public.day_metres(a)::bigint * 1000 then
    raise exception 'no car is that fast' using errcode = '22023';
  end if;
  -- the day has turned since this run began: it is not a run of today
  if day_run_send.day is distinct from today then
    return public.day_standing(c.name, today, h) || refused || jsonb_build_object('why', 'day');
  end if;
  -- the first run sent for a city and day is its course; a week of days is kept
  insert into public.day_runs (city, day, course, metres)
  values (c.name, today, day_run_send.course, public.day_metres(a))
  on conflict (city, day) do nothing;
  fresh := found;
  if fresh then delete from public.day_runs r where r.day < today - 7; end if;
  select r.course into kept from public.day_runs r where r.city = c.name and r.day = today;
  if kept is distinct from day_run_send.course then
    return public.day_standing(c.name, today, h) || refused || jsonb_build_object('why', 'course');
  end if;
  if not exists (select 1 from public.day_times t where t.city = c.name and t.day = today and t.player_hash = h)
     and (select count(*) from public.day_times t where t.city = c.name and t.day = today) >= 2000 then
    return public.day_standing(c.name, today, h) || refused || jsonb_build_object('why', 'full');
  end if;
  -- one row a browser: a second run changes its score and time only when it is ahead of the first
  insert into public.day_times (city, day, player_hash, name, score, ms)
  values (c.name, today, h, nm, day_run_send.score, day_run_send.ms)
  on conflict (city, day, player_hash) do update set score = excluded.score, ms = excluded.ms, updated_at = now()
    where excluded.score > public.day_times.score
       or (excluded.score = public.day_times.score and excluded.ms < public.day_times.ms);
  -- and its name is the one that came with its latest run, ahead or not: so a name is changed, or taken off
  update public.day_times t set name = nm
  where t.city = c.name and t.day = today and t.player_hash = h and t.name is distinct from nm;
  return public.day_standing(c.name, today, h) || jsonb_build_object('taken', true, 'set', fresh);
end $$;

revoke all on function public.day_hop(double precision, double precision, double precision, double precision),
  public.day_course(jsonb), public.day_metres(integer[]), public.day_course_ok(integer[], double precision, double precision),
  public.day_name(text), public.day_standing(text, date, text), public.day_run(text, text),
  public.day_run_send(text, date, text, integer, integer, jsonb, text) from public, anon, authenticated;
-- the two a browser may call; nothing in the game signs anyone in, so not the signed-in role
grant execute on function public.day_run(text, text), public.day_run_send(text, date, text, integer, integer, jsonb, text) to anon;
