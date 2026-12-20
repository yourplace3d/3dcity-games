# Handoff: the two trials on #124, after the owner's first play (20 December 2026)

From session_01SDAhzH2XYMS8Lkoi4EZVeC. For the next Claude session, or Codex if the owner hands it over. Read
[AGENTS.md](../AGENTS.md) and the **Now** block of [DEVLOG.md](../DEVLOG.md) on `origin/main` first. This page is
where to begin; the detail is in [the own-street trial](own-door-trial.md), [the best-time trial](best-time-trial.md)
and the top entry of [HANDOFF.md](../HANDOFF.md).

## Where things stand

- **Nothing of it is live.** The live game is `main` at `18e88f4` and holds neither trial.
- **Branch** `claude/brave-cori-175uvw`, **draft pull request
  [#124](https://github.com/yourplace3d/3dcity-games/pull/124)**. Not for merging until the owner says so.
- **Preview:** [your own street](https://yourplace3d.github.io/3dcity-games/preview/pr-124/?first5&try=owndoor,nochristmas)
  (`first5` makes each load a first visit; own door is for a player who has never delivered),
  [the same with the Christmas run](https://yourplace3d.github.io/3dcity-games/preview/pr-124/?first5&try=owndoor),
  [today's run in Berlin](https://yourplace3d.github.io/3dcity-games/preview/pr-124/?try=besttime,nochristmas#Berlin).
- **The best time's SQL is applied** to the Supabase project `3da-waitlist` since 20 December 2026, 08:27 UTC
  (migration `day_runs`). A run sent from the preview is real: the first for a city sets that city's run of the
  day. No run had been sent when this was written.
- **Own street changes the first run:** nothing of it goes live before the counts of 23 December are read
  (**Now**, "On hold").

## What the owner said

- 19 December: "Start building the last three suggestions you had form the Reddit post".
- 19 December, asked about a pull request for a preview, applying the SQL, names with day and cities, and the
  words: "1. Do as you see necessary 2. Ok 3. Names can be entered self so yes all else best practice 4. What do
  you mean and what do you suggest?"
- 20 December, 09:43 by the owner's clock, with a picture of the preview's start screen on an iPad (DuckDuckGo
  browser; "Rosenheim" typed in the search box; "Back to the game" showing, so a place had been loaded; a
  trackpad's or mouse's pointer on the screen): **"Is that live yet? It did not react to the touch screen and i
  have some things i d change"**.
- 20 December, a little later: "It s not love yet i just tested it. Write a handoff" (read as: not live yet).

## To do first

1. **Ask the owner what they would change.** They said they have "some things", and had not named them when
   this was written. Do not guess at them and do not start on the open points below before they have spoken.
2. **Find what did not react to touch.** See the next section: it is not found, and not reproduced.

## The touch report: what is known

Not known: which thing did not react (a button on the start screen, the search, the driving), and which of the
three links was open.

Tried on 20 December, on the published preview, in Chromium set up as an iPad Pro 11 with a touch screen, the
service answered 503 and the place search answered by the script:

- the own-street link: a tap into the search box, "Rosenheim" typed, a tap on "Go": the place loaded and play
  began;
- the best-time link: Berlin loaded, a tap on ☰ opened the menu;
- no page errors in either.

So in that browser the start screen and the menu take taps. **Not tried:** Safari's engine (every browser on an
iPad uses it, DuckDuckGo too, and no such browser is installed in the cloud session), an iPad with a trackpad
or keyboard attached, driving by touch, the name field of the day's run with the on-screen keyboard.

One thing in the code that fits the picture, **not confirmed**: the game shows its touch controls only while
the page carries the mark `touch` (`body.touch #touch` in `src/styles.css`). The mark is set as the page opens
if the device's main pointer is a finger (`(pointer: coarse)`, `src/main.ts` near line 106) and then again on
every press, by what pressed (`pointerType === 'touch'`). On an iPad with a trackpad attached the main pointer
is the trackpad's: the page opens without the driving controls, and each click of the trackpad takes them away
again until the next finger touches. That rule is as old as the game and is in the live game too, so if this
is the cause it is not the trials' doing. Whether it is the cause is open.

How to find out:

- Ask the owner which thing it was, and whether a trackpad or keyboard was attached.
- A preview has the test console (the 🛠 button at the left edge, `src/devConsole.ts`): "Send to Claude" saves
  the game as it is, with what is on screen and any errors, and a picture. One taken at the moment nothing
  reacts would settle it.
- The same step in the live game on the same iPad says whether the trials changed anything.

## Open, and whose it is

| | State | Whose |
| --- | --- | --- |
| The changes the owner has in mind | not named yet | the owner |
| The start screen's two lines for own street | suggested: keep the trial's; not decided | the owner |
| Which question to post | suggested: "Which city is the worst to deliver in?" first; not decided | the owner |
| Coordinates in a link count as a door | built so; may surprise on a link to a sight | the owner |
| Counting who starts at their own door | needs a value in `count_play` on the server; not built | the owner, then a build |
| The first finished run sent sets a city's run of the day | built so, to make everyone's course the same | the owner |
| Rude names on the day's board | no filter; one line in the SQL file blanks a name by hand | before it could go live |
| A phone, a real player, Safari | not checked | next session with the owner |

## Before you change anything

- **The SQL cannot be applied twice.** `docs/supabase/day_runs.sql` creates its tables and functions; a change
  to the server's side is a new file and a new migration, and applying it needs the owner's word again.
- **Do not send a run that stays** from a script: it would be a city's run of the day. The checks on the project
  ran three runs inside a transaction that was undone; the way is in
  [the best-time notes](best-time-trial.md#on-the-supabase-project-20-december-2026). The header of the SQL
  file has the lines that take a day's run off, blank a name and empty the tables.
- **The cloud session cannot reach the place search** (Photon, Nominatim): `tools/own-door-test.mjs` and
  `tools/day-run-test.mjs` answer it themselves. A script that opens the preview or the live game answers
  `**/*.supabase.co/**` itself, 503.
- **Checks:** `npx tsc --noEmit`, `npx vitest run` (89 files, 1,110 tests), `npm run build`; in the browser
  `tools/own-door-test.mjs`, `tools/day-run-test.mjs`, and for "nothing changed without a switch"
  `tools/christmas-test.mjs`, `tools/first-minute-test.mjs`, `tools/spawn-test.mjs`. Run the browser checks one
  after the other: the Christmas check timed out once while others loaded the same machine.
  `tools/first-delivery.mjs` measures the own-street start on map tiles (PLACES and SPOTS in its header).
- **Both trials share one branch**, each behind its own switch (`?try=owndoor`, `?try=besttime`), read once as
  the page opens and only in a preview or on a developer's machine.
