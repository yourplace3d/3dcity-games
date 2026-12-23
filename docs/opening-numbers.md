# Numbers for the haulage opening: what the database can tell, and what to add

Written 23 December 2026 by the Claude session "serene-sagan", on the owner's word: "Let s see what the numbers
will show. Before we now build this check what more SQL integration would be interesting for reading future
development". **Nothing was changed in the database or the game.** Three readers, each followed by a checker
(32 of 48 statements confirmed, the rest corrected and used as corrected). One reader read the live database
with read-only queries of totals; no row about a player was read.

## How counting works today

- **A day, a word and a number.** Every count is one call `count_play(kind, detail)`; the server keeps one row
  per day and word. No player, device or session. So every reading is a comparison of daily totals: nobody can
  be followed from one step to the next or from one day to another.
- **The server only keeps words it knows.** A new word needs a small change to that server function first,
  which is a database change and needs the owner's word. A test in the game fails if the code sends a word the
  newest SQL file does not list.
- **Previews count nothing and save nothing online.** That is code and a written rule ("Previews never
  contribute counts"). A trial on a preview leaves no numbers in the database.
- **Players are promised exactly this:** "a word and a number for the day, and nothing else", in three languages.

## The baseline: today's opening

Read from the live database on 23 December, for 16 to 23 December (the eight days in which these words exist).
Small numbers: read them as rough, plus or minus ten points.

| Of the newcomers who began the tour | Count | Share |
| --- | --- | --- |
| began | 97 | |
| started moving | 66 | 68% |
| made a first delivery | 36 | 37% |
| made a second delivery | 11 | 11% |
| bought a first flat on that visit | 1 | 1% |

Play time over the same days: 131 pages touched, 56 reached one minute, 17 five minutes, 5 twenty minutes.
Traffic is 9 to 26 new browsers a day, so a five-step funnel needs weeks live, not days, before a difference
between old and new means anything (an estimate).

## What to add, in order

**Decided.** The owner, 23 December, asked whether the seven counts are built into the trial now, to be
switched on by one database change on his word when it goes live: "Yes build the counts in".

1. **A tally on the screen of the preview. No database.** The same words that would later be counted are shown
   in the developer console with the minute each first happened. It is the only way the trial yields numbers:
   single plays by people who know the game, good for timing and for seeing that each word fires. About half a
   day. Needs no decision beyond the build.
2. **`opening`: one word per stage reached**, once per browser: begin, lawyer, bank, home, delivered, pump,
   repaired, done. Answers: where do players stop among the five drives.
3. **`otto`: offered, again, no, and the yes with the ask it came on** (yes1, yes2, yes3plus). Answers: do
   players take him, and how often may his card come back. His yes is the roadmap's "first hire": one word, not
   two.
4. **`pump`: shown, free, paid, short, closed.** Answers: is the repair used, and how often is a player turned
   away for lack of money. "Short" against "shown" is the number to watch when the price is set or changed.
   The price is not sent: write each price and its date in the devlog. If a repair during a job is allowed,
   two more words say how often it is used there.
5. **Time to home as a band** (under 3, 3 to 5, 5 to 8, over 8 active minutes), never as seconds. Answers the
   game brief's target of five minutes.
6. **The van's harm:** first under 35, wrecked. Read against "pump shown": many wrecks and few cards means
   players do not find the pump.
7. **Back after the opening:** one word on a later day from a browser that finished it (next day; within a
   week). It undercounts, and needs two weeks live.

Items 2 to 7 are one database change together and about a day and a half of work in the game. **They count
nothing until the opening is live**, so they are built with the trial and switched on by that one change when
the owner puts it live.

## Kept in the specification, not built now

- Hiring Otto against his rent, per game day (waits on what Otto takes and what he is paid).
- The offered switch for players from before.
- Words for later branches: the first customer of each kind, the gas station offered and bought, the garbage
  branch. Deciding their shape early avoids a second change with different names.

## Not recommended

- **Counting from previews.** It would break a written rule and mix testers into the live numbers.
- **A table of single events with an id per visit**, to see paths and times. It would break the promise made to
  players and is a privacy decision of its own.
- **Reading saved games row by row.** A saved game holds the player's chosen name and their homes. Only totals
  by named keys, and only if the owner asks.

## Things a builder must know

- A new kind needs: a new SQL file in `docs/supabase/` written from the function that is live now (18 kinds;
  `docs/supabase/play_counts.sql` is behind with 12), its name in `src/linkCount.ts`, and the test
  `tests/playCounts.test.ts` pointed at the new file.
- The new opening must not send today's `journey` and `tour` words, or the old series stops meaning what it
  means. Old and new are told apart by their own word families.
- Anything the opening keeps in the browser under a `3da-` key travels into the online save of a player who
  saves under a name. So the typed address of the base must not be stored there in plain words beyond what a
  home already stores.
- Anyone with the public key can call the counter as often as they like; there is no limit. The numbers are
  honest only as long as nobody plays with that.

## Not checked

The checkers did not query the database, so the baseline figures rest on one reader's queries. Nothing was run
in the game. Counts before 13 December are not comparable for the tour's steps.
