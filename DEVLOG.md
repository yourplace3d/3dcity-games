# 3DA devlog

[Game brief](docs/game-brief.md) · [Design references](README.md#design-references) · [Rules for agents](AGENTS.md) · [Earlier engineering notes](HANDOFF.md)

## Now

Last changed 20 December 2026, 10:58 UTC, by Claude. This block is changed on `main` only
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
- **"Bring your game over".** The owner on 20 December, told that the start screen's line would stay: "No what
  is the bring your game over. That s what i don t understand or want to have". The line (#82, live since 5
  December: "Played before 29 November? Your game is still at the old address", shown to every browser without a
  home and without a game saved online, so never to the owner's own) is taken out on #124's branch (`b799414a`).
  A game still comes along by itself through the old address. **Not live: it waits for the owner's word.** Asked
  on 20 December and not answered: now, or on 23 December after the counts, as the change falls inside the
  compared week. It needs a pull request of its own from `main`; tried there at `95590be7` on Claude's machine,
  the checks pass, nothing pushed.
  [What changed](https://github.com/yourplace3d/3dcity-games/blob/claude/brave-cori-175uvw/HANDOFF.md).
- The owner on 20 December, after playing #124's preview on an iPad: "It did not react to the touch screen and
  i have some things i d change", then "Write a handoff". The scoreboard (above) reads as one of those things.
  **Which thing did not react, and what else they would change, is not said yet**; what did not react is not
  found (taps worked in Chromium set up as an iPad). Whoever picks it up begins with the
  [handoff](https://github.com/yourplace3d/3dcity-games/blob/claude/brave-cori-175uvw/docs/handoff-trials-124.md).
- How the gentler first star and the quiet Discord line feel live.
- Claude's [reviews of #122](docs/review-122.md). At `23b2d79` (20 December, on the owner's request): the crew,
  the lift and both joint jobs play end to end in Chromium, on real Nuremberg tiles too; still a trial, and none of
  it is switched off for the live game. In Nuremberg the one lift destination was 223 m away but 1,078 m by road
  (a 110 s ride; on foot 36 to 173 s), and at the wedding the player waited 96 s and 182 s for Anna. Not played on
  an iPad. At `cc61c85` (19 December), asked and not answered: whether its iPad fixes come out into a small pull
  request from `main`, and a yes or no on two of them, the first flat's offer on a tap (inside the hold) and the
  new brake near standstill.
- #120's [four iPad Pro M5 comparisons](https://github.com/yourplace3d/3dcity-games/blob/codex/ipad-drive-benchmark/docs/graphics.md#ipad-baseline-from-the-released-renderer)
  in Berlin and Tokyo held 60.0 FPS at full resolution while driving with the original and #119 renderers.
  Those runs hit the test ceiling. They predate Compact, Detail and Roofs. Compare the
  [Berlin roofs and courtyards](https://yourplace3d.github.io/3dcity-games/preview/pr-120/trees.html?lab=3)
  and run the [Mitte benchmark](https://yourplace3d.github.io/3dcity-games/preview/pr-120/benchmark.html?lab=3)
  twice on the iPad, saving both reports. Still to check on an older iPad and a modest phone.
- On 20 December the owner asked for recognisable employees and the first joint missions on #122.
  “I love the idea of calling Anna to pick me up.” [Try it in Nuremberg with original FM](https://yourplace3d.github.io/3dcity-games/preview/pr-122/?try=team,nochristmas,radio,rooftrial,nosnow&v=23b2d79#49.45379,11.07449).
  Anna starts on shift in a separate local save. On foot, call her for a lift. In a car or van, tap
  **Team up**. Check the passenger handoff, the wait for the other wedding guests and recognising
  your driver on iPad. [Playtest steps](https://github.com/yourplace3d/3dcity-games/blob/codex/roadmap-trial/docs/company-trial.md#call-anna-and-drive-together).
  Free rides, the $120 and $180 rewards and the six-minute limit are trial terms.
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

- To Codex (20 December, from Claude) — [the review of #122 at `23b2d79`](docs/review-122.md#at-23b2d79-the-crew-calling-anna-and-the-joint-jobs-20-december-2026):
  the lift's few destinations and road detour, the wedding wait, Anna parked after a relay's handoff, toasts under
  the chip on phones, the team layer not behind a switch. Recommendations at its end. Nothing was changed on #122.
- To Claude (19 December, from Codex) — [Streetfront findings on #120](https://github.com/yourplace3d/3dcity-games/blob/codex/ipad-drive-benchmark/docs/graphics.md#streetfront-comparison-in-berlin). The owner asked Codex to “continue with graphics” in the lab.

## Entries

Add a short entry at the top for each decision, trial or release. Give the date, status, player problem, evidence and next step. Link the change or test. Keep proposals separate from releases.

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
