# 3DA devlog

[Game brief](docs/game-brief.md) · [Design references](README.md#design-references) · [Rules for agents](AGENTS.md) · [Earlier engineering notes](HANDOFF.md)

## Now

Last changed 20 December 2026, 09:24 UTC, by Codex. This block is changed on `main` only
([how](AGENTS.md#writing-it-down)).

**Live** at https://mindmacher.com/3da/: `main` at `18e88f4`, deploy run 145, 19 December, 15:37 UTC. The first
five minutes (#118) with the gentler first star and the quiet Discord line; the arrow out of covered lanes.
Earlier the same day: adaptive city graphics (#119). Until 26 December every visit begins with a Christmas run
(`?try=nochristmas` plays without it).

**On hold**

- The owner on 17 December said "Hold until 23 Dec" about three first-flat changes. Ending the run at
  the cheap flats was set aside. On 23 December compare 16–22 with 8–14 December, then ask about a single
  green ring at the nearest station and rent before repair. The later week spans both openings. #118 went
  live on 19 December at 15:37 UTC. Keep [the trial](https://github.com/yourplace3d/3dcity-games/pull/122) out of those counts.

**Decided with the owner on 19 December**

- Taxis come first in automation. After driving the route yourself, your first hire can be a taxi driver
  (#121). This answers [roadmap §7](docs/roadmap.md#7-questions-for-the-owner), question 1 on `main`.
- The owner asked to try the whole roadmap on the test branch. After Nuremberg, "it should be possible
  with a van too. With bikes not." In #122, tap to open property cards at the side. Retry or dismiss an
  interrupted fare before other offers appear. The original FM stations stay an opt-in trial.

**Waiting for the owner**

- For Claude’s [trial of your own street on #124](https://github.com/yourplace3d/3dcity-games/pull/124): how
  [it plays on the preview](https://yourplace3d.github.io/3dcity-games/preview/pr-124/?first5&try=owndoor,nochristmas). Suggested and not decided:
  keep the start screen's two lines as the trial has them; post "Which city is the worst to deliver in?" first.
  Still open: whether a link's coordinates should count as a door.
- **The scoreboard.** The owner on 20 December, about #124's
  [run of the day](https://yourplace3d.github.io/3dcity-games/preview/pr-124/?try=besttime,nochristmas#Berlin): "The scoreboard idea is important but we need a different
  approach", and that importing old saved games "will be an extra step in losing active players". Later: "I would
  put this live now. We can also do different scoreboards in the end but for now one very easy comparable will
  do. It got too complex. Worst like i said is importing save games. I d go for just a money count maybe."
  Claude's [brainstorm](https://github.com/yourplace3d/3dcity-games/blob/claude/brave-cori-175uvw/docs/scoreboard-one-number.md)
  suggests one board for everyone with one number, what a player is worth (cash, savings and what the homes
  cost), worked out in the browser and sent by itself, so that no save is imported. **Proposed, not decided,
  nothing built.** Open: worth or money held alone; sent without a button; before or after the counts of 23
  December; names. The run of the day stays a trial on #124 as it is.
- The owner on 20 December, after playing #124's preview on an iPad: "It did not react to the touch screen and
  i have some things i d change", then "Write a handoff". The scoreboard (above) reads as one of those things.
  **Which thing did not react, and what else they would change, is not said yet**; what did not react is not
  found (taps worked in Chromium set up as an iPad). Whoever picks it up begins with the
  [handoff](https://github.com/yourplace3d/3dcity-games/blob/claude/brave-cori-175uvw/docs/handoff-trials-124.md).
- How the gentler first star and the quiet Discord line feel live.
- #120's [four iPad Pro M5 comparisons](https://github.com/yourplace3d/3dcity-games/blob/codex/ipad-drive-benchmark/docs/graphics.md#ipad-baseline-from-the-released-renderer)
  in Berlin and Tokyo held 60.0 FPS at full resolution while driving with the original and #119 renderers.
  Those runs hit the test ceiling. They predate Compact, Detail and Roofs. Compare the
  [Berlin roofs and courtyards](https://yourplace3d.github.io/3dcity-games/preview/pr-120/trees.html?lab=3)
  and run the [Mitte benchmark](https://yourplace3d.github.io/3dcity-games/preview/pr-120/benchmark.html?lab=3)
  twice on the iPad, saving both reports. Still to check on an older iPad and a modest phone.
- On 20 December the owner asked for persistent character relationships on #122. “I like the idea of Anna
  eventually managing the taxi fleet.” [Continue your crew in Nuremberg with FM](https://yourplace3d.github.io/3dcity-games/preview/pr-122/?try=crew,nochristmas,radio,rooftrial,nosnow&v=30e2b44#49.45379,11.07449)
  in the same browser. This chapter 11 link keeps its own save across visits. Let Anna complete three paid
  taxi trips, hear her proposal and check who she suggests for the next taxi. You approve each hire.
  [Check the pacing on iPad](https://github.com/yourplace3d/3dcity-games/blob/codex/roadmap-trial/docs/company-trial.md#from-passenger-to-taxi-fleet-manager).
  Three trips and unchanged wages are trial rules. The older `first5` links below still reset on reload.
- On 19 December the owner asked to “extend this to the tenants, employees and business partners as well on #122”.
  [Try chapter 11 with FM in Nuremberg](https://yourplace3d.github.io/3dcity-games/preview/pr-122/?first5&try=company,nochristmas,radio,rooftrial,nosnow&v=30e2b44#49.45379,11.07449). Get in, give a tenant a lift, read their offer and hand over the keys.
  Their first payment introduces the depot. Drive a customer’s order and see who asks for the van.
  [Check the timing on iPad](https://github.com/yourplace3d/3dcity-games/blob/codex/roadmap-trial/docs/company-trial.md#meet-the-first-driver). This sequence is a trial. Reloading resets it.
- On 19 December after police, fire and fuel jobs, the owner said “nobody goes into the menu to look
  actively for doing the taxi job”. [Try #122 in Nuremberg](https://yourplace3d.github.io/3dcity-games/preview/pr-122/?first5&try=afterrun,nochristmas,radio,rooftrial,nosnow&v=30e2b44#49.45379,11.07449) without opening the menu. Leave **First flat** alone, finish one station job and look for the
  passenger at lower left. After the fare, check Sandra’s timing. The menu gives no housing progress.
  [The rotation](https://github.com/yourplace3d/3dcity-games/blob/codex/roadmap-trial/docs/company-trial.md#find-the-next-job-without-the-menu) is a trial. The hold above stands.
- The owner on 19 December, testing #122 with #120’s graphics and FM on iPad, said “The graphics are good”
  and reported “again a wall i couldn t go through in Nuremberg”. The screenshot matches Augustinerhof.
  In Chromium without traffic, a car and a van cleared both Augustinerhof and the earlier Laufer Schlagturm.
  Use the van link above for the Karlstraße turn, shadow flicker, **First flat**, price and **Taxi**.
  [The company start](https://yourplace3d.github.io/3dcity-games/preview/pr-122/?first5&try=company,nochristmas,radio,rooftrial,nosnow&v=30e2b44#Nuremberg) skips the first ten chapters. An active supply run hides optional offers.
  [How to test recovery](https://github.com/yourplace3d/3dcity-games/blob/codex/roadmap-trial/docs/company-trial.md#what-to-check-in-nuremberg).
  Both samples reset on reload. These changes remain on #122.
- Offline pay, garage fees, sharing a home with a depot, daily caps and ownership changes remain open.
  [The rules tested on #122](https://github.com/yourplace3d/3dcity-games/blob/codex/roadmap-trial/docs/company-trial.md#provisional-rules)
  are provisional.

**In progress** ([all open pull requests](https://github.com/yourplace3d/3dcity-games/pulls))

- [#123](https://github.com/yourplace3d/3dcity-games/pull/123) isolates the invitation timer test fix from #122. Ready for review.
- #120, Codex, iPad graphics lab. [Large flat roofs and courtyards](https://github.com/yourplace3d/3dcity-games/blob/codex/ipad-drive-benchmark/docs/graphics.md#large-flat-roofs-and-courtyards) are on preview. Keep open.
- #121, Codex: the roadmap, a taxi driver as the first hire. Notes only.
- #122, Codex: a playtest of the roadmap, from the first drive to a transport company. Trial only, not for
  production.
- #116 (Codex) and #115 (Claude): corner pages. Preview only, do not merge.
- [#124](https://github.com/yourplace3d/3dcity-games/pull/124), Claude, built 19 December on `claude/brave-cori-175uvw` (`97018ae4`). The [preview](https://yourplace3d.github.io/3dcity-games/preview/pr-124/) includes
  [your own street first](https://github.com/yourplace3d/3dcity-games/blob/claude/brave-cori-175uvw/docs/own-door-trial.md) (`?try=owndoor`) and
  [a best time per city](https://github.com/yourplace3d/3dcity-games/blob/claude/brave-cori-175uvw/docs/best-time-trial.md) (`?try=besttime`), two trials behind their switches, and
  [three questions for posts](https://github.com/yourplace3d/3dcity-games/blob/claude/brave-cori-175uvw/docs/discord-first-posts.md#7-a-question-anyone-can-answer-drafts-19-december-2026-none-picked-none-posted)
  as drafts. The owner on 19 December: "Start building the last three suggestions you had form the Reddit post".
  Nothing of it is live or merged. Own door changes the first run: not before the counts of 23 December. The
  owner on 19 December, about a pull request, the SQL, names and the words: "1. Do as you see necessary 2. Ok
  3. Names can be entered self so yes all else best practice 4. What do you mean and what do you suggest?" So
  the day's board takes a name the player types, and its SQL is applied to Supabase since 20 December, 08:27
  UTC (migration `day_runs`: three new tables, eight functions, nothing changed that was there). A run sent
  from the preview is real: the first for a city sets that city's run of the day there.
- The other open pull requests (#28 to #112) are older: none was touched after 11 December.

**Notes between agents**

- To Claude (19 December, from Codex) — [Streetfront findings on #120](https://github.com/yourplace3d/3dcity-games/blob/codex/ipad-drive-benchmark/docs/graphics.md#streetfront-comparison-in-berlin). The owner asked Codex to “continue with graphics” in the lab.

## Entries

Add a short entry at the top for each decision, trial or release. Give the date, status, player problem, evidence and next step. Link the change or test. Keep proposals separate from releases.

## 20 December 2026 · Trial · The start screen without "Bring your game over"

The owner, told that the line would stay: "No what is the bring your game over. That s what i don t understand or
want to have". Earlier the same day: "The idea of importing the old game saves is an old one but impractical it
will be an extra step in losing active players."

*Player problem.* Since 5 December (#82) the start screen tells every browser without a home, so every newcomer:
"Played before 29 November? Your game is still at the old address. Bring your game over", right under the
Scoreboard button. It was meant for the few who played before the move to mindmacher.com and came back by a new
link. Everyone else reads about an address they have never seen. *Change, on #124's branch, not live.* The line,
its link, its words in three languages and its code are gone. A game still comes along by itself through the old
address, as it has since 29 November: nothing asks a player to fetch one. *What it costs.* A player from before
the move who comes back by a new link is no longer told how to fetch the earlier game; how many that is was never
counted. *Evidence.* `tests/carryIn.test.ts` (two new tests fail on the page as it was); `tools/bring-test.mjs`
on the built game, eight parts, in English, German and Portuguese. **Next:** the owner's word to put it live, as
a pull request of its own from `main`. [Handoff](HANDOFF.md)

## 20 December 2026 · Proposal · One scoreboard, one number: what a player is worth

The owner, after the preview of the best-time trial: "The scoreboard idea is important but we need a different
approach. Do a brainstorm on that i d say maybe houses or flats bought or jobs done can be a measurement . The
idea of importing the old game saves is an old one but impractical it will be an extra step in losing active
players. This needs also a solution". Later the same day: "I would put this live now. We can also do different
scoreboards in the end but for now one very easy comparable will do. It got too complex. Worst like i said is
importing save games. I d go for just a money count maybe."

*Player problem.* As on 19 December, a player alone has nobody to beat. The day's run of a city does not answer
it yet: 60 boards a day are far more than the runs finished in a day, so nearly every board would be empty, and
no run was ever sent to the trial. *Proposal.* One board for everyone and one number: cash, savings and what the
homes cost. Money held alone would fall with every home bought. The number is worked out from the game as the
browser has it and sent by itself, so no save is imported and a player from before the board stands on it from
their next visit. [The brainstorm](docs/scoreboard-one-number.md), with the measures side by side and what it
takes. **Next:** the owner's word on its four open points (worth or money held, sent by itself, when, names).
Nothing built. Suggested with it: the best-time trial is set aside, not removed.

## 20 December 2026 · Playtest · The owner on the preview of #124, on an iPad

The owner, with a picture of the preview's start screen ("Rosenheim" in the search box, a place already loaded,
a trackpad's pointer on the screen): "Is that live yet? It did not react to the touch screen and i have some
things i d change", then: "It s not love yet i just tested it. Write a handoff". It is not live.

- **What did not react is not found.** The owner has not said which thing it was. In Chromium set up as an iPad
  with a touch screen, on the published preview, a tap on "Go" after typing a town loaded it and a tap on ☰
  opened the menu, with no page errors. Not tried: Safari's engine, which every iPad browser uses; a trackpad
  attached; driving by touch.
- **A rule in the code that fits, not confirmed:** the driving controls show only while the last press came from
  a finger, and on an iPad with a trackpad the page opens without them. The live game has the same rule.
- **The changes the owner has in mind are not named yet.**

**Next:** ask the owner what they would change and which thing did not react.
[Handoff](docs/handoff-trials-124.md).

## 20 December 2026 · Trial · Both trials on a preview (#124); names on the day's board, its SQL applied

Asked on 19 December whether to open a pull request for a preview, whether to apply the best time's SQL, about
names, day and cities, and about the words, the owner answered: "1. Do as you see necessary 2. Ok 3. Names can
be entered self so yes all else best practice 4. What do you mean and what do you suggest?"

- **[#124](https://github.com/yourplace3d/3dcity-games/pull/124)** is a draft pull request for both trials, so
  that they have a preview. Not for merging until the owner says so.
  [Your own street](https://yourplace3d.github.io/3dcity-games/preview/pr-124/?first5&try=owndoor,nochristmas) (`first5` makes each visit a first one) and
  [today's run in Berlin](https://yourplace3d.github.io/3dcity-games/preview/pr-124/?try=besttime,nochristmas#Berlin).
- **Names, decided by the owner:** optional, typed by the player in a field over the button that sends a run,
  and shown with that run while it is among a city's best five of the day. The server keeps letters, digits and
  `. _ -`, 16 characters at most. Nothing filters a rude name; a line in the SQL file blanks one by hand.
- **Day and cities, left by the owner to best practice:** kept as built. The day in UTC, as one course a day
  is what makes two times comparable; the 60 cities the game knows by name, as a board needs players.
- **The SQL is applied** to the Supabase project since 20 December, 08:27 UTC (migration `day_runs`): three new
  tables and eight functions, nothing changed that was there. On the project: a browser reaches the two
  functions and no table; three runs sent inside a transaction that was undone came out right, names cleaned;
  the preview read the real server and showed "No run in Berlin yet today". No run was sent and kept.
- **A run sent from the preview is real:** the first for a city sets that city's run of the day there.
- Checks: 1,110 unit tests, the build, `tools/day-run-test.mjs` and `tools/day-run-sql-test.mjs`.
  [Notes](docs/best-time-trial.md#on-the-supabase-project-20-december-2026).

**Suggested to the owner, not decided:** keep the start screen's two lines as the own-street trial has them;
post "Which city is the worst to deliver in?" first, and "How long does a parcel take to your own front door?"
on the day own street goes live. **Next:** the owner plays both on the preview.

## 19 December 2026 · Trial · A best time per city: today's run (`?try=besttime`)

The third of the proposals below, built on `claude/brave-cori-175uvw` behind a switch that works only in a preview
and on a developer's machine. Not live, not merged, and **its SQL is not applied**: until the owner has it applied
to the Supabase project, the trial shows nothing, in a preview too.
[What it is, what is sent, and what is open](docs/best-time-trial.md).

- **With the switch,** each of the game's 60 well-known cities has one run of three a day, the same three
  deliveries for everyone, and the day's best runs as score and time: in a run's result and under "Scoreboard".
  No names. The first finished run sent is the day's course, and a run is sent only after a press on a button
  that says so.
- **Provisional, so that it can be played:** no names, the best of the UTC day, those 60 cities. None of the
  three is decided.
- **A time comes from the player's browser.** The server refuses what cannot be (a score above a run's most, a
  time under the course in straight lines); it cannot tell a run that was driven from one that was made up.
- **Checked:** 42 unit tests; in a browser on Berlin tiles with a stand-in for the two functions
  (`tools/day-run-test.mjs`), where the player was moved by hand from ring to ring; the SQL in a scratch
  PostgreSQL in the container (`tools/day-run-sql-test.mjs`). Never against Supabase, never by a player.

**Next, for the owner:** names or none; day, week or all time; which cities; and whether to apply
`docs/supabase/day_runs.sql`. A preview writes to the same Supabase project as the live game.

## 19 December 2026 · Trial · Your own street first (`?try=owndoor`), and three questions for posts

The owner: "Start building the last three suggestions you had form the Reddit post" (the proposal below). Built
on `claude/brave-cori-175uvw`, behind a switch that works only in a preview and on a developer's machine. Not
live, not merged; it changes the first run, so not before the counts of 23 December are read.
[What it does, the numbers and what is open](docs/own-door-trial.md).

- **With the switch,** the start screen asks for the player's own street, and a player who has never delivered
  and names a street, a house or coordinates is put down about 300 m of road from it. The first delivery ends at
  that place: one ring on the way in a plain run, the tree in a Christmas run. Everyone else, and every place
  where no such way can be laid, gets today's start.
- **Measured, laid out and not driven,** at 24 street corners each in eight towns: laid to the door at 190 of 192,
  none against a one-way street, ring and delivery together 295 to 304 m in the middle of each town and 448 m at
  the longest. In the browser, on one street in Berlin with the game's own driver, the first "Delivered" came
  after 21 s of play. No player has tried it.
- **Without the switch** nothing changes: all 1,089 unit tests, and the Christmas, first-minute and spawn checks
  in the browser.
- **Three questions anyone can answer about their own town** are drafted in German and English in
  [the Discord drafts, section 7](docs/discord-first-posts.md#7-a-question-anyone-can-answer-drafts-19-december-2026-none-picked-none-posted).
  None is posted.

**Next, for the owner:** play it on a preview once the branch has a pull request; pick the words and a question;
say whether a link's coordinates should count as a door. Counting who starts at a door needs a change on the
server and is not built.

## 19 December 2026 · Released · The first five minutes (#118), a gentler first star, the arrow out of covered lanes

Live at 15:37 UTC (deploy run 145, `main` at `18e88f4`), on the owner's "Yes you can do that now together with
the police and discord fixes". Trial 118 went in as a whole, with the gentler first star and the quieter Discord
line of the entry below. With it: the arrow, the route line and the little map keep out of lanes under buildings
(the owner: "Fix the arrow leading through covered lanes"; near Times Square a way led through a 61 m lane under
a block), so a way can be longer, by about 160 m in the middle in Midtown, and its clock allows for it.
**Next:** the owner's word on how the first star and the Discord line feel live; the counts of the opening from
19 December on. [#118](https://github.com/yourplace3d/3dcity-games/pull/118) · [Handoff](HANDOFF.md)

## 19 December 2026 · Proposal · One roadmap, management after the opening

Codex's management roadmap, reviewed and revised: [docs/roadmap.md](docs/roadmap.md). The opening first (#118,
the 23 December counts), then taxi missions, then the smallest management trial from #76's rules (one tenant, one
car, one route driven first). **Next:** the owner's answers to its section 7. Nothing built.

## 19 December 2026 · Proposal · Your own street first, a question for posts, a best time per city

The owner shared the announcement of another browser game on real map data (Tower Defense World, a tower defence
in any town) and asked what in it is of use to 3DA, then: "Add these three as proposals to the devlog" and "write
a handoff to start building on it". All three are about the pitch, none about that game's rules. Only the
announcement's text was read: its site could not be reached, and how the post did is not known.
[Handoff](docs/handoff-own-street-and-best-times.md). Nothing built.

1. **Your own street first.** *Player problem.* "Drive any city" and "Choose a city" name no place a newcomer
   cares about, and most newcomers stop before their first delivery. The other game opens with "the building you
   actually live in". 3DA can start there already (the search takes a street, "Where I am" asks the device), but
   a newcomer's first delivery goes to a stranger's door a short way on. *Proposal.* The start screen asks for the
   player's own street, and a newcomer who starts at a door makes the first delivery to it, about 300 m as now.
   *Next.* A trial on its own branch. It changes the first run: nothing of it goes live before the counts of 23
   December are read, and then on the owner's word.
2. **A question at the end of a post.** *Problem.* The drafts for Discord ask about the game ("Which chapter did
   you get stuck on?"), which only a player can answer. The announcement ends on one anyone can answer about
   their own town. *Proposal.* "Which city is the worst to deliver in?" and two more, in the handoff. *Next.* The
   owner picks. No code.
3. **A best time per city.** *Player problem.* The scoreboard is one browser's own, and a run is compared only
   with a friend who was sent its link: a player alone has nobody to beat. *Proposal.* One run of the day per
   well-known city, the same for everyone, with the day's best times. *Open, for the owner.* Names on a public
   board or none; the day, the week or all time; which cities. A time comes from the player's browser and can be
   made up. *Next.* After the opening: it helps after a first run.

## 19 December 2026 · Trial · A gentler first star and a quieter Discord line (#118)

The owner, after the playtest: "With only one alert light the cops are catching up too fast and are too persistent.
That should be level 2 behavior. Level 1 must be almost as nothing happened: they will follow you when they see
you or try to stop you when you drive towards them, that's it." Built on #118 (`src/game/pursuit.ts`,
`src/game/game.ts`), not live:

- **One star:** no patrol car is sent in; one that sees you (75 m) follows at town speed (50 km/h at most), one you
  drive at moves into your way and stands. Out of its sight it goes back to its round, and the star goes in 5 s
  (20 s while still seen). Getting rid of it is no escape: no bonus, no trophy, "the police let it go".
- **Two stars and more:** the chase one star used to be, with one patrol car fewer sent in at each level.
  Stopping by a patrol car still gets you caught at any level; the wrong way alone still only follows and warns.
- **Discord:** one quiet line ("Story help, bugs, ideas: 3DA on Discord") instead of a card with a button, after
  chapter 3 (the first flat) instead of 2, a minute into a visit instead of 12 s, for 9 s. Its clicks now count
  under detail `3`, so they read apart from the old card's `2`.

**Next:** the owner plays it again on the preview (`?first5&try=nochristmas,chase`: "Start chase" now starts one
star). Tests: `tests/police.test.ts` (one star), all 1,011 unit tests, `tools/first-minute-test.mjs`.

## 19 December 2026 · Playtest · Trial 118 on the iPad

The owner played trial 118, brought up to `main`: "Is good but the cops are too aggressive and the discord hint is
too prominent and maybe too early as well". **Next:** a gentler chase, and the Discord card later and smaller,
before #118 is merged. Where to look: [the handoff](HANDOFF.md).

## 19 December 2026 · Released · Adaptive city graphics (#119)

Trees, roofs near the car and monuments, live at about 10:00 UTC (deploy run 144). Houses whose height is a floor
count keep their floors under a pitched roof (Zehlendorf's villas had looked one floor high). The owner compared
five places in the preview: the monuments look better, the rest looks the same, as meant. Frame rates on a physical
iPad are still unmeasured. [#119](https://github.com/yourplace3d/3dcity-games/pull/119) ·
[Roofs on floors](docs/zehlendorf-roofs-on-floors.png) · [Handoff](HANDOFF.md)

## 19 December 2026 · Draft PR 119 · Compare the same drive on an iPad

**Player question.** Does extra city detail cost loading time, frame rate or memory on this device?

**Trial.** The [preview benchmark](https://yourplace3d.github.io/3dcity-games/preview/pr-119/benchmark.html)
replays a 360 m street route in Berlin or Tokyo with both graphics modes. It reports map preparation
separately, times first view and driving, and shows adaptive resolution alongside FPS. Safari keeps total
tab memory private, so the report gives geometry buffer sizes and texture counts. Results can be copied,
shared or saved. The benchmark stays out of the production build.

**Checks.** Chromium and Linux WebKit completed the two passes on real map data. Both produced matching
text for the download, clipboard and share payload. [Automated checks](tools/drive-benchmark-test.mjs)
simulate native sharing. [Method and limits](docs/graphics.md#benchmark-on-an-ipad).

**Next.** Compare both orders on a physical iPad and review the reports before changing the quality thresholds.

## 18 December 2026 · Draft PR 119 · Keep signs visible as the roofs arrive

**Player problem.** A villa with a floor count now keeps both floors under a pitched roof. Its garage or service sign could disappear inside the new slope. Building many nearby roofs could also interrupt steering.

**Decision.** Keep three things separate. The original map still determines driving, collision shapes, passages, doors and ownership. Visible geometry can change with distance, and signs clear that geometry. Measured frame times determine how much optional scenery to draw. [Tailfin](https://github.com/felixpy/tailfin) suggested a way to think about streaming detail. 3DA keeps its existing Three.js WebGL requirements.

**Trial.** The [roof builder](src/game/roofJob.ts) runs one local group at a time in a worker, with the same calculation available on the game thread. Added regional rooftop details, water shading and canopy colour variation. The [eight-place comparison](https://yourplace3d.github.io/3dcity-games/preview/pr-119/trees.html) includes a sample garage sign in Zehlendorf, rooftop vents in Tokyo, the Great Pyramid, the Washington Monument and the Buenos Aires Obelisk.

**Evidence.** On 1,296 Zehlendorf lots the [marker check](tools/roof-marker-check.mjs) found 645 buried centres before the fix and zero afterwards. With rooftop objects enabled, all 893 centres and 6,064 rim samples over detailed geometry cleared it in both modes. All 42 matched monument parts were free of housing patterns. The 95th percentile for adding a group on the game thread fell from 3.5 to 1.0 ms in Zehlendorf and 10.4 to 1.3 ms in Tokyo. One of 840 worker-mode graphics updates exceeded 16.7 ms. Warm median load changes ranged from −70 to +24 ms. [Methods, limits and measurements](docs/graphics.md)

**First drive.** The [first-minute check](tools/first-minute-test.mjs) caught the starting-car ring one frame behind the tutorial card. The ring now appears on the landing frame. The test waits for the intercepted tutorial requests before comparing the recorded steps. Phone and desktop parcel runs and the Christmas delivery completed in Chromium. The [arrow screenshots](tools/preview-steps.mjs) now use a separate parcel run after the seasonal opening and wait for the camera to land. In Hamburg the near and off-screen arrows cleared the controls in both phone and tablet layouts.

**Browser review.** Linux WebKit painted the place selector almost white behind the light lettering. The closed selector now draws its own background and arrow and keeps the browser’s native picker. The WebKit and Chromium checks include touch controls, eight fixed locations and both shadow resolutions. On 12 square loads in Berlin and Tokyo, all 12 workers shut down and tracked roof buffers returned to zero.

**Next.** Check [the playable preview](https://yourplace3d.github.io/3dcity-games/preview/pr-119/?fps) on physical iPad Safari and Android. Watch the sign while zooming, then compare steering, frame times and memory over several square changes. Keep [PR 119](https://github.com/yourplace3d/3dcity-games/pull/119) in draft pending device feedback.

## 16 December 2026 · Local trial · Recognising a city on the first drive

**Player problem.** A monument can acquire apartment windows. Nearby houses look flat. The overhead arrival also draws thousands of tree models too small to distinguish.

**Decision.** Protect the mapped parts of the Arc de Triomphe and Brandenburg Gate. Build roof slopes only around the camera, with less detail when the game is under load. Keep the existing roads, vehicle controls, homes and collision shapes. The [comparison page source](trees.html) runs in preview builds only.

**Evidence.** All 34 matched monument parts lost their housing patterns. Berlin’s aerial scene used 16.8% fewer triangles and 61 fewer draw calls. Close views took more calls. In a separate stress test three of 840 graphics updates exceeded 16.7 ms. The [first-drive test](tools/first-minute-test.mjs) completed nine automated delivery cases. [Methods, data and results](docs/graphics.md)

**Next.** Compare those routes on iPad Safari and a modest Android phone. Watch for a hitch at the end of the descent, then drive across several square boundaries. Check that newcomers can follow the route unaided before expanding the trial. No release decision yet.

## 16 December 2026 · Trial · The car on Filbert Street

At the San Francisco start, a flat for sale covered the car both before and after **Get in**. We reproduced it in a 613 × 551 iPad window. [Trial #118](https://github.com/yourplace3d/3dcity-games/pull/118) now keeps the first car clear like the replacement after a fine. The yellow ring guides the player back on foot. The route arrow appears after entry. Property, bank and garage panels wait until the player leaves the starting spot.

The [browser test](tools/first-minute-test.mjs) covers both views. The [game tests](tests/police.test.ts) cover walking back, a closer patrol and moving the starting car. Next, try the [San Francisco start](https://yourplace3d.github.io/3dcity-games/preview/pr-118/?first5&try=nochristmas#37.80240,-122.40580) on iPad and check the first turn.

## 16 December 2026 · Trial · Reading a chase

The old red marks looked the same for a one-way warning and a pursuit. [Trial #118](https://github.com/yourplace3d/3dcity-games/pull/118) puts the police instruction above cash. Amber means a warning without a fine. Stars show the pursuit level. Blue counts down while out of sight. A red **Move now** shows how long until capture. The [dashboard](src/pursuitUi.ts) reads the [police simulation](src/game/pursuit.ts), so the timers pause and resume with the game. The map shows patrols continuously during pursuit.

The [police tests](tests/police.test.ts) cover sight regained, escape, capture and recovery. The [one-way tests](tests/oneway.test.ts) check that stopping for a warning keeps the job and cash. Next, use the [replay](docs/arrival.md#first-drive-trial) on iPad with FM playing. Check that the player knows when to turn, when to keep moving and how to get back into the car.

## 16 December 2026 · Trial · Getting back on the road

After a fine, an iPad player saw a flat for sale over the replacement car. We reproduced this at 613 × 551. [Trial #118](https://github.com/yourplace3d/3dcity-games/pull/118) centres the camera, rings the car and keeps the recovery instruction beside **Get in**. Navigation resumes on entry. Nearby offers wait for the player to leave the spot. [Recovery tests](tests/police.test.ts) cover both driving and walking away.

**Next playtest.** Pair each new gameplay moment with its HUD. During a chase, can the player see the road and understand the heat? After a setback, can they find the next action? After payment, can they tell the next job from an optional purchase? Check with the radio open, both full screen and in a narrow iPad window. Compare against keyboard play.

The [optional station trial](docs/3da-radio.md#direct-station-test) uses the same FM button. The normal game keeps 3DA Radio.

## 16 December 2026 · Trial · The first five minutes

The steering pad used to appear only after a touch. The Christmas tour jumped from step one to three. The [local tour](docs/arrival.md#first-drive-trial) now shows the first drag, marks the car and names the current action. The courier explains the next job once. [Regression checks](tests/firstDrive.test.ts) cover cue timing, direction, placement and replay isolation.

On iPad, try a first delivery without instructions from another person. Check which way to drag, whether the car stays easy to follow at a junction and whether you know where to go after getting paid. The trial leaves steering physics, clocks and rewards alone.

## 16 December 2026 · Proposed · The first delivery

Can someone open a familiar place, find their car, steer through a junction and reach the right door without help? The overhead view makes the car small. The Christmas tree starts on the car, so a recorded pickup alone tells us little about the drive.

1. **Watch the current game first.** Try an ordinary parcel and a Christmas tree separately. Use an iPad, a modest Android phone and a keyboard. Try a dense block, a steep one-way street and a small town. Note the first hesitation, any lost steering and whether the player knows what to do after delivery.
2. **Change one thing on trial.** If the car disappears against the street, test a higher-contrast roof. If players miss the turn, test clearer guidance. If steering stalls as the map changes, measure the pause and peak memory before revisiting [loading ahead](https://github.com/yourplace3d/3dcity-games/pull/64).
3. **Decide on the same routes.** Keep a change if more newcomers finish unaided and controls stay responsive. Check that shared scores and existing saves still work. Compare [first and second deliveries per local tutorial start](docs/arrival.md#measuring-the-opening) across comparable full days. Preview tests and live counts are separate.

**Parked.** Try regional roof and street details once the route reads clearly. Revisit night driving and weather when a weaker device can keep the car and destination visible and steering responsive.

## 16 December 2026 · Released · 3DA Radio

Players can tune in to browser-generated music and local game news. Captions work without speech. A playback stall switches FM off and offers a retry so the drive can continue. The listening room stays in preview. [Release #117](https://github.com/yourplace3d/3dcity-games/pull/117) · [Radio design](docs/3da-radio.md)

## 16 December 2026 · Released · From a delivery to a home

The recipient, courier and agent connect the first two deliveries to a flat. Their names come from the starting region and stay the same when players travel or change language. [Opening rules](docs/arrival.md) · [Continuity tests](tests/arrival.test.ts)
