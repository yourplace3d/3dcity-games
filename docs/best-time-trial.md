# A best time per city: today's run (a trial)

Written 19 December 2026. **A trial, not a decision, and not live.** The devlog's proposal of 19 December 2026,
"A best time per city": a player alone has nobody to beat, as the scoreboard is this browser's own and a run is
compared only with a friend who was sent its link. The owner, 19 December 2026: "Start building the last three
suggestions you had form the Reddit post".

## What it is

In each well-known city there is one run of three a day, the same three deliveries for everyone, and a board of
the day's best runs. A player sees it in two places:

- **In the result of a run of three** in such a city: "Today's run in Berlin: 12 runs, best $2,240 in 2:31", the
  best five, and a button "Play today's run". Their own finished day's run says its place: "3rd of 13 in Berlin
  today", their line marked "you", and "Play it again".
- **Under "Scoreboard"** on the start screen: the same lines for the city last played.

Where the day has no run yet, the first finished run sent is the day's course. That can be the plain run the
player has just finished from the city's own start ("Make it today's run"), or one played for it ("Set today's
run": three deliveries from the city's start).

Code: `src/dayRun.ts` (the rules, what is sent, the two calls), `src/dayRunUi.ts` (the lines on the screen), a few
small hooks in `src/main.ts`, `docs/supabase/day_runs.sql` (the server's side).

## How to open it

`?try=besttime` in the address, **only in a pull request's preview or on a developer's machine**
(`dayRunOn`, the pattern of the garage's try links). The live game never reads the word: it shows none of this
and never calls the two functions.

**Until `docs/supabase/day_runs.sql` is applied to the Supabase project, the trial shows nothing at all**, in a
preview too: the functions do not exist, the game reads "no such function" as no answer, and stays as it is.
The SQL is not applied. Applying it is the owner's decision; it adds three tables and seven functions and
changes nothing that is there.

A preview talks to the same Supabase project as the live game. With the SQL applied, runs sent from a preview
are kept in that project's new tables (`day_runs`, `day_times`); nothing else there is touched, and the live
game does not read them. Before a release the tables can be emptied: `truncate public.day_runs cascade;`.

## What is sent, and what is kept

- **Asking how a city's day stands** sends the city's name, one of the game's own list of 60 (never what was
  typed, never coordinates), and, once this browser has sent a run, its random number.
- **A finished run** is sent only after a press on one of the buttons, each with the line under it that says so:
  the city's name, the day, the run's places (where it began, and each package and drop-off, to about a metre),
  its score, its time, and a random number made in this browser the first time a run is sent (`3da-day-id`).
- **The server keeps**, for a city and a day: the course, and for each browser one row: a fingerprint of its
  random number (never the number), its best score and its time. No name, nothing typed, no address, nothing
  about the device. Rows older than a week go when a new day's course is set.
- **Never**: from "Where I am" or a Where am I? round (not even the city is asked for); for a player who has
  never delivered; on a friend's run. Only a run in a place loaded as the city itself (its button, or its name
  typed) can become a day's course, so the streets round a visitor's own address are never handed to everyone.
- The random number and the city last asked for stay in this browser: an online save does not carry them
  (`PRIVATE` in `src/cloud.ts`).

## Provisional, for the trial only

The proposal left three points open. The trial has an answer to each so that it can be played; **none is
decided**.

| Open point | In the trial | The other ways |
| --- | --- | --- |
| Names | None: a place ("3rd of 13") and the day's best five as score and time | The name a player put on their own board; a name asked for at the result |
| Day, week or all time | The best of the day, the day in UTC (as the server's counts are) | A week; all time; the day by the player's own clock |
| Which cities | The 60 well-known cities of the game's list (`CITIES` in `src/places.ts`) | The eight on the start screen only; any square of the map |

Other choices made to build it, each the owner's to change:

- **The first finished run sent is the day's course.** A course laid out in each browser would not be the same
  run: the game picks its places by chance, and the map changes. So nobody chooses the day's run but the first
  player to finish one. A course made on the server, or picked by hand, are the other ways.
- **Nothing but the city's name leaves the browser without a button.** The proposal read as if the first run of
  a day were sent unasked; this asks first.
- **One run a browser a day, its best**, not its first: a second try can better it. So the number of runs on a
  board is the number of browsers.
- **Not to a newcomer.** Nothing shows until a player has delivered once, and the run that held their first
  deliveries cannot become a day's course (its first leg is a short one).
- **A Christmas run is not a day's run**: the tree, the presents and the sled go to one home. At Christmas "Set
  today's run" starts a plain run of three.
- **2,000 browsers a city a day**, then the board is full.
- **The words** in English, German and Portuguese are drafts (`dayRun…` in `src/lang/`).

## What a time on the board is worth

It comes from the player's browser. The game does not send, and the server refuses, what cannot be: a score
above what a run of three can pay ($6,000; the most is $5,890), a time shorter than the course in straight
lines at 60 m/s (the fastest car does 42), a course that is not three deliveries in that city. That stops a
typed-in number, not somebody who means it: a program can send a plausible score it never drove, under as many
random numbers as it likes. A course is not checked against the map either: one whose rings no road leads to
would spoil a city's run for that day (the SQL's header has the line that takes a day's run off again). Real
protection would need the run driven on a server, which this game does not have.

## What was checked, and what was not

Measured on 19 December 2026, in this repository's container:

- `tests/dayRun.test.ts`, 42 tests: the switch, which city, the course as it is sent, what cannot be (held
  against every car's top speed and the game's own pay), the order of the board, the server's answers read
  strictly, the SQL's numbers and cities against the game's, the lines on the screen for every case, and the
  two calls (never made without the switch). `tests/cloud.test.ts`: an online save does not carry the two keys.
- `tools/day-run-test.mjs`, in a browser on real Berlin tiles, the two functions answered by a stand-in: without
  the switch nothing shown and no request to them in a whole run of three (11 and 12 requests to the server in
  two goes, none the day's); a newcomer is shown and asked nothing; the first of the day makes their run the day's (one request
  with the city's name before the press, one run sent on it); the next player reads the day under "Scoreboard",
  plays the same three deliveries and is told their place ("3rd of 4"); at Christmas "Set today's run" is a plain run of three;
  and the built game, as the live one is built, with `?try=besttime` in its address shows nothing and asks
  nothing of the two functions (4 requests to the server as Berlin loaded, none the day's).
  The player was moved by hand from ring to ring: nothing here says how the day's run drives.
- `tools/day-run-sql-test.mjs`, the SQL file applied to a scratch PostgreSQL 16.15 in the container (never
  Supabase): a browser's role reaches the two functions and no table or helper; the first run sets the day;
  one run a browser, its best; another course, another day and a full board are told so; 15 of 15 runs that
  cannot be are refused; for 300 courses made by chance the length and "is it a city's run" are the same in the
  SQL and in the game; a week of days is kept.

Not checked:

- **Anything against Supabase itself**: the SQL has never run there, and the game's calls have never reached
  the real functions (how the server's API hands over the day and the course in particular).
- A phone: the lines were looked at on a 1280 by 800 window only, in English only.
- Two real players on one day, a day turning at midnight UTC in a browser, a city other than Berlin, a day's
  run whose places lie across the edge of the part of town loaded.
- Whether anybody wants it: the trial counts nothing.

## Open for the owner

1. Names or none; day, week or all time; which cities (the table above).
2. Whether to apply `docs/supabase/day_runs.sql` to the Supabase project, so that the trial can be played in a
   preview at all.
3. Whether the first player's run should be the day's, or the course should come from somewhere else.
4. The words.
