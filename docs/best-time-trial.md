# A best time per city: today's run (a trial)

Written 19 December 2026. **A trial, not a decision, and not live.** The devlog's proposal of 19 December 2026,
"A best time per city": a player alone has nobody to beat, as the scoreboard is this browser's own and a run is
compared only with a friend who was sent its link. The owner, 19 December 2026: "Start building the last three
suggestions you had form the Reddit post".

The same day the owner answered the trial's open points: "Names can be entered self so yes all else best
practice", and "Ok" to applying the SQL. Names are built in on that word (below); the day and the cities stay as
they were built. It is still a trial: nothing of it is live.

## What it is

In each well-known city there is one run of three a day, the same three deliveries for everyone, and a board of
the day's best runs. A player sees it in two places:

- **In the result of a run of three** in such a city: "Today's run in Berlin: 12 runs, best $2,240 in 2:31", the
  best five, each with the name its player gave or "No name", and a button "Play today's run". Their own
  finished day's run says its place: "3rd of 13 in Berlin today", their line marked "you", and "Play it again".
- **Under "Scoreboard"** on the start screen: the same lines for the city last played.

Over the button in both places is a field "Your name (optional)": what it holds at the press goes on the board
with the run that press sends or starts.

Where the day has no run yet, the first finished run sent is the day's course. That can be the plain run the
player has just finished from the city's own start ("Make it today's run"), or one played for it ("Set today's
run": three deliveries from the city's start).

Code: `src/dayRun.ts` (the rules, what is sent, the two calls), `src/dayRunUi.ts` (the lines on the screen), a few
small hooks in `src/main.ts`, `docs/supabase/day_runs.sql` (the server's side).

## How to open it

`?try=besttime` in the address, **only in a pull request's preview or on a developer's machine**
(`dayRunOn`, the pattern of the garage's try links). The live game never reads the word: it shows none of this
and never calls the two functions.

**`docs/supabase/day_runs.sql` is applied to the Supabase project** (`3da-waitlist`) since 20 December 2026,
08:27 UTC, as the migration `day_runs`, on the owner's "Ok" of 19 December. It added three tables and eight
functions and changed nothing that was there. Before that the trial showed nothing at all, in a preview too.
Play it on [the preview of #124](https://yourplace3d.github.io/3dcity-games/preview/pr-124/?try=besttime,nochristmas#Berlin).

A preview talks to the same Supabase project as the live game. Runs sent from a preview are kept in that
project's new tables (`day_runs`, `day_times`); nothing else there is touched, and the live game does not read
them. **A run sent from the preview is real**: the first one for a city sets that city's run for the day, for
everyone who opens the preview. To take a day's run off again, or to empty the tables before a release, the
lines are in the SQL file's header (`truncate public.day_runs cascade;` empties both).

## What is sent, and what is kept

- **Asking how a city's day stands** sends the city's name, one of the game's own list of 60 (never what was
  typed, never coordinates), and, once this browser has sent a run, its random number.
- **A finished run** is sent only after a press on one of the buttons, each with the line under it that says so:
  the city's name, the day, the run's places (where it began, and each package and drop-off, to about a metre),
  its score, its time, a random number made in this browser the first time a run is sent (`3da-day-id`), and
  the name in the field over the button, if one is there.
- **A name** is optional and typed by the player. The field begins with the name they gave their own runs (the
  result's "Your name (optional)", `3da-name`), as the board would take it, so that nobody is asked twice; it
  can be changed or emptied before the press. It leaves the browser only with a run, on the press, never with
  the question how a day stands. While the field holds a name the line under the button reads: "… and the name
  above. Everyone who opens this city's run today can see the name. Nothing else about you or your device."
  Emptied, it reads as before ("No name, nothing about you or your device"), no name is sent, and the field
  stays empty the next time (`3da-day-name`). A name typed there that the player did not have is kept for
  their own runs too, as a name given in a party is.
- **The server keeps**, for a city and a day: the course, and for each browser one row: a fingerprint of its
  random number (never the number), its best score, its time, and that name, cleaned (below), or none. A later
  run by the same browser replaces the name, also with none. Nothing else typed, no address, nothing about the
  device. Rows older than a week go when a new day's course is set.
- **Everyone who asks for a city's day gets** the day's best five, each with its name; a name further down is
  handed to nobody but the browser whose run it is. So "everyone can see the name" is the most that can
  happen, and it happens while the run is among the best five. Anyone can ask: the game does, and so can any
  program with the game's public key.
- **Never**: from "Where I am" or a Where am I? round (not even the city is asked for); for a player who has
  never delivered; on a friend's run. Only a run in a place loaded as the city itself (its button, or its name
  typed) can become a day's course, so the streets round a visitor's own address are never handed to everyone.
- The random number, the city last asked for and the name last left in the field stay in this browser: an
  online save does not carry them (`PRIVATE` in `src/cloud.ts`).

## Decided by the owner, and left to best practice

The proposal left three points open. The owner, 19 December 2026: "Names can be entered self so yes all else
best practice".

| Point | The owner | Built |
| --- | --- | --- |
| Names | **Decided**: "Names can be entered self" | A name, optional, typed by the player; shown with each of the day's best five, "No name" where there is none |
| Day, week or all time | Left to best practice | The best of the day, the day in UTC, as it was built. One course a day is what makes times comparable: everyone on a board drove the same three deliveries, and the day turns for all of them at once. |
| Which cities | Left to best practice | The 60 well-known cities of the game's list (`CITIES` in `src/places.ts`), as it was built. A board needs a city the game knows: one name every browser asks for, and a middle the server can hold a course to. |

"Best practice" is this session's reading for the trial, not a word of the owner's on the day or the cities:
both are theirs to change.

### What a public board with self-entered names lacks here

- **No filter for rude names.** Nothing here knows a rude word, in any language. A name is on the board for
  everyone who opens that city's run as soon as its run is among the day's best five, and a program can send
  a score that puts it there (below: what a time on the board is worth).
- **Only the owner's line to blank one**, by hand in the Supabase SQL editor (it is in the SQL file's header):
  `update public.day_times set name = null where name = 'the name';`. Nobody is told when a name appears, and
  the game has no way to report one: somebody has to look (the header has the line that lists today's names).
- **A blanked name can come back.** Nothing remembers that it was blanked: the same browser's next run can
  bring it again, and so can any other browser.
- **A name is nobody's.** Nothing ties it to a person: two players can use the same one, and anyone can use
  somebody else's. Sixteen letters or digits are room for a real person's name or a phone number.
- **It is kept for about a week** with the run (until a new day's course is set after the week), and what the
  game says about itself (the README's lines on what is sent) would have to say so before this went live.

### The rule for a name

The same in the game (`cleanDayName` in `src/dayRun.ts`) and on the server (`day_name()` in the SQL), step for
step; the server cleans whatever it is sent, and the game cleans again whatever the server hands out before it
shows it.

- Only the first 64 characters of what was sent are read.
- A space of any kind (a tab, a line break, the wide and narrow spaces) is one space between words, none at
  either end.
- Kept: letters and digits, the marks letters are written with, and `. _ -`. Everything else is dropped: `<`,
  `>`, `&`, quotes, slashes and all other punctuation of English, emoji, and every character nobody sees
  (joiners, the marks that turn a line round, fillers, control characters).
- 16 characters at the most, as the name field of the game's own board, and it never ends on a space.
- With no letter or digit left there is no name.
- On the page a name is written as text, never as markup, in a box of its own writing direction (a name
  written from right to left does not turn the numbers beside it).

"Letters of any script" is built as a list of 64 stretches of Unicode, written out as numbers, the same list
in both places, so that it does not hang on what a browser or a database holds to be a letter. It is an
approximation. Measured against Unicode 17 (Node 22.23): the list keeps 121,206 of the 148,985 letters, marks
and digits. Of those left out, 27,624 lie beyond the first 65,536 characters (every script there but Chinese:
historic scripts, mathematical letters, some living ones such as Adlam) and 155 within them (ª, µ, º, the
letter-like signs such as ℕ, fillers and selectors). 531 characters pass that are no letter, mark or digit: the
punctuation, number and other signs inside other scripts' stretches (none of English's, none that a page or a
database gives a meaning to). And 5,146 numbers inside the stretches that are no character yet pass and show
as an empty box. No control, format, private or space character is kept, and none that is passed over where it
cannot be shown.

## Other choices made to build it

Each the owner's to change:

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

- `tests/dayRun.test.ts`, 63 tests: the switch, which city, the course as it is sent, what cannot be (held
  against every car's top speed and the game's own pay), the order of the board, the server's answers read
  strictly, the SQL's numbers and cities against the game's, the lines on the screen for every case, and the
  two calls (never made without the switch). For names: the rule against a list of 74 names as typed or sent
  (`tests/dayNameCases.ts`) and 3,000 made by chance; the SQL's list of kept characters, its spaces and its
  lengths against the game's; no character nobody sees in the list; names the server hands out cleaned again,
  and a name that is no text refused; a name sent only with the run a press sends or starts (the one the
  field held at that press), none from an emptied field, none with the question how a day stands, none
  without the switch; and the page's lines written as text only, with the field and the two notes.
  `tests/cloud.test.ts`: an online save does not carry the three keys.
- `tools/day-run-test.mjs`, in a browser on real Berlin tiles, the two functions answered by a stand-in: without
  the switch nothing shown, no name field and no request to them in a whole run of three (12 and 11 requests to
  the server in two goes, none the day's); a newcomer is shown and asked nothing; the first of the day finds the
  field holding the name of their own runs and the line that everyone sees it, types another (the field takes 16
  characters), and makes their run the day's: one request with the city's name before the press, one run sent on
  it with the name; the next player reads the day under "Scoreboard" with the first player's name, "No name" for
  a run without one and the letters of a name the stand-in held with markup in it, empties the field, plays the
  same three deliveries, and is told their place ("2nd of 4" and "3rd of 4" in the two goes) on a run sent
  without a name; the page's own painter, given a name with markup outright, lays it as text in the line and the
  field and runs nothing; at Christmas "Set today's run" is a plain run of three; and the built game, as the live
  one is built, with `?try=besttime` in its address shows nothing and asks nothing of the two functions (4
  requests to the server as Berlin loaded, none the day's).
  The player was moved by hand from ring to ring: nothing here says how the day's run drives.
- `tools/day-run-sql-test.mjs`, the SQL file applied in one go to a scratch PostgreSQL 16.15 in the container
  that had none of it (never Supabase): three tables, eight functions; by the database's own books a browser's
  role may run the two functions and nothing else, read or write no table, and the signed-in role nothing; the
  first run sets the day; one run a browser, its best; another course, another day and a full board are told
  so; 15 of 15 runs that cannot be are refused; for 300 courses made by chance the length and "is it a city's
  run" are the same in the SQL and in the game; a week of days is kept. For names: the 74 of the list and 3,000
  made by chance come out the same in the SQL and in the game, and each of the 1,112,063 characters a
  database's text can hold is kept, dropped or a space the same in both (126,886 kept, 25 a space); a name
  sent with markup is kept as its letters; none is kept for null, nothing, spaces or signs alone; a later run
  replaces a browser's name or takes it off, also where it is not its best, and a run that does not count
  changes nothing; the table itself refuses an empty name and one of 17 characters; and the header's line
  blanks a name (which that browser's next run can then bring again).

Not checked:

- **A run sent to Supabase and kept there**: no run has been sent to the real functions from a browser, so
  that a robot's run would not be a city's run of the day. What was checked there is in the next section.
- **Names by real people**: how the board reads with them, and what is typed when anyone can type. The list
  of kept characters was measured, not read through by somebody who writes those scripts.
- A phone: the lines were looked at on a 1280 by 800 window only, in English only. The name field was not
  tried with a phone's keyboard, nor a name written from right to left looked at on the board.
- Two real players on one day, a day turning at midnight UTC in a browser, a city other than Berlin, a day's
  run whose places lie across the edge of the part of town loaded.
- Whether anybody wants it: the trial counts nothing.

## On the Supabase project, 20 December 2026

After the SQL was applied, on the project itself:

- The three tables have row level security on and nothing granted to a browser's role; asked for directly with
  the game's public key, `day_times` answers "permission denied". Of the eight functions a browser can call
  the two it should, `day_run` and `day_run_send`, and no other. The project's security advice lists the two
  beside the game's other functions a browser calls, and nothing new in kind.
- 60 cities; no run kept.
- Three runs sent inside one transaction that was then undone, so nothing was kept: the first set the day's
  course and came out first with its name cleaned ("  Ada   Lovelace <b> " kept as "Ada Lovelace b"); a second
  browser's better run without a name went ahead of it (a request that leaves the name out is answered); the
  first browser's worse run with no name left its score and took its name off.
- Asked as a browser asks, with the game's public key: Berlin's day answers with no course and no runs, a
  city that is not on the list is refused.
- The published preview, as a player who has delivered before, with only the read let through to the server:
  "Scoreboard" shows "No run in Berlin yet today", the name field and "Set today's run", after one request
  that held the city's name and nothing else.

## Open for the owner

1. Whether a board with names anyone can type, no filter and one line to blank a name by hand is enough for a
   preview's trial, and what it would need before it went live (the list above).
2. The day and the cities are built as they were; say so if "best practice" should have meant something else.
3. Whether the first player's run should be the day's, or the course should come from somewhere else.
4. The words, the two lines under the button among them.
