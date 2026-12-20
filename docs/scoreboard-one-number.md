# One scoreboard, one number (a brainstorm)

Written 20 December 2026. **A proposal. Nothing of it is built, and nothing is decided beyond the owner's words
below.** The owner asked for it after playing the [best-time trial](best-time-trial.md) on #124's preview.

## The owner's words (20 December 2026)

- "The scoreboard idea is important but we need a different approach. Do a brainstorm on that i d say maybe houses
  or flats bought or jobs done can be a measurement . The idea of importing the old game saves is an old one but
  impractical it will be an extra step in losing active players. This needs also a solution"
- Later the same day: "I would put this live now. We can also do different scoreboards in the end but for now one
  very easy comparable will do. It got too complex. Worst like i said is importing save games. I d go for just a
  money count maybe."

## Why the day's best time does not fit yet

- **Too many boards for the runs there are.** One run a day in each of 60 cities is 420 boards a week. The runs of
  three finished in a week, in every place together, are fewer than a tenth of that (the counts went to the owner
  in the chat; they stay out of this repository). Nearly every board would be empty or hold one line. No run was
  ever sent to the trial's tables.
- **Too much to do before a line shows.** A press to send, a name field, a course the first player sets, and on
  the server three tables and eight functions. The owner: "It got too complex."
- **A time compares only on the same course.** A number every player already has needs no course, no day and no
  city.

## What one simple board needs

1. One number that every player has from the first delivery on.
2. A player is on the board without doing anything: no button, no code, no name needed.
3. It counts what was done before the board existed.
4. It is never empty, and a newcomer moves up it within a visit.

## The measures side by side

| Measure | Kept today | Old players without a step | What speaks against it |
| --- | --- | --- | --- |
| Homes owned | in the browser; and on the server for every owner, sent once a visit since 5 December (`src/claims.ts`) | yes | a newcomer has none in the first minutes; a flat counts as much as a whole building |
| Jobs done | in the browser (`delivered`) | yes | says nothing of homes, which is what those who come back have |
| Money held: cash and savings | in the browser | yes | **falls with every home bought**, so it puts first whoever has not spent; it stops at $2,000,000 |
| **Worth: cash, savings and what the homes cost** | in the browser: each home keeps what was paid (`Home.paid`) | yes | a fine or a wreck takes a little off again |
| Money earned, all time | not kept: a new counter wherever money comes in | only as an estimate | the most code, and the most to go wrong |

**Suggested: worth.** It is the money count that the owner's first two measures both feed. A job adds cash. A home
turns cash into worth one for one, so buying never costs a place on the board, and its rent adds to it on every
return. Held against the games saved online today, the players with the most homes and the players with the most
jobs both stand near the top by worth; by money held alone a player with many homes and an empty wallet stands
near the bottom (the numbers went to the owner in the chat).

It also fits the direction of the company trial (#122): a van, a depot or a garage bought later is worth what it
cost, so the same number goes on from the first delivery to a transport company. Tycoon games call it the
company's value.

## No save is imported

- The number is worked out from the game as the browser has it (cash, savings, the homes with their prices), the
  first time the game with the board is opened.
- It is sent by itself, beside the calls a visit makes already, under a random key made in the browser, as an
  owner's homes are sent today. Nothing to press, nothing to type.
- So a player from before the board stands on it at their full worth from their next visit on.
- It keeps a number, not a game: saving online stays as it is, by choice and under a name.
- What it cannot reach: a game in a browser that never comes back, and a game still at the old address that
  never passes it. The board adds no step of its own. The start screen's line "Bring your game over" is not part
  of it, and the owner does not want that line (20 December 2026: "That s what i don t understand or want to
  have"): it is taken out on this branch.

## What a player sees

- Under "Scoreboard" on the start screen and in the menu: the ten highest, the player's own line with its place
  ("14th of 86 · $48,300"), and what is missing to the next place.
- A name is optional: one field on the board, typed once. It passes the word check that names on homes pass
  (`home_name_ok` in `docs/supabase/home_claims.sql`) and the rule for a name of the best-time trial
  (`cleanDayName`). Without one the line reads "No name".
- Nothing new in a newcomer's first run. A line in a run's result can come later.

## What it takes

- **Server:** one table (the key's fingerprint, a name, the number, when it was sent), two functions (send, read
  the top), one migration. Applying it needs the owner's word.
- **Game:** one small module that works the number out, sends it once a visit and when the page is left, and reads
  the top; the lines on the board; the words in English, German and Portuguese. The board is never waited for: with
  no connection the game plays as it does today.
- **From the best-time trial:** its rule for names and the pattern of its calls and tests. The trial itself is set
  aside, not removed: `?try=besttime` stays a switch in previews, and its tables on the server stay empty.
- **Estimate:** a day to build with its tests, then a review, then live on the owner's word.

## What a number on this board is worth

It comes from the player's browser and can be made up. The server can refuse what cannot be (more than a ceiling,
a rise faster than play allows; both would be estimates) and the owner can take a line off by hand. Real
protection needs the game played on a server, which this game does not have.

A money board also makes every hole in the economy a way up the board: rent collected again by changing the
device's date, and later whatever staff earn. The company trial has daily limits for a team; with a board live they
matter more.

## Open, for the owner

1. **Worth, or money held alone?** Suggested: worth.
2. **Sent by itself?** Suggested: yes, a number under a random key and no name unless one is typed, with the
   README's lines on what is sent saying so.
3. **When?** The hold in **Now** runs until the counts of 23 December are read. A board under "Scoreboard" and in
   the menu changes nothing in the first run; a line in a run's result would, and waits.
4. **Names:** typed by the player and optional, as decided on 19 December, now with the homes' word check.

## Later boards

The owner: "We can also do different scoreboards in the end". Candidates once more players are on the first one:
homes in a town (who owns the most of Berlin), jobs in a week, and the day's run of a city as the trial has it.
