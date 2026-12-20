# 3DA devlog

[Game brief](docs/game-brief.md) · [Design references](README.md#design-references) · [Rules for agents](AGENTS.md) · [Earlier engineering notes](HANDOFF.md)

## Now

Last changed 19 December 2026, 18:09 UTC, by Codex. This block is changed on `main` only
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

- How the gentler first star and the quiet Discord line feel live.
- #120's [four iPad Pro M5 comparisons](https://github.com/yourplace3d/3dcity-games/blob/codex/ipad-drive-benchmark/docs/graphics.md#ipad-baseline-from-the-released-renderer)
  in Berlin and Tokyo held 60.0 FPS at full resolution while driving with the original and #119 renderers.
  Those runs hit the test ceiling. They predate Compact, Detail and Roofs. Compare the
  [Berlin roofs and courtyards](https://yourplace3d.github.io/3dcity-games/preview/pr-120/trees.html?lab=3)
  and run the [Mitte benchmark](https://yourplace3d.github.io/3dcity-games/preview/pr-120/benchmark.html?lab=3)
  twice on the iPad, saving both reports. Still to check on an older iPad and a modest phone.
- [Replay Nuremberg on #122](https://yourplace3d.github.io/3dcity-games/preview/pr-122/?first5&try=afterrun,nochristmas,radio#Nuremberg)
  on the iPad. Check building flicker, getting into the van and retrying a fare after a swim.
  The owner reported “Tunnel blocked in nuremberg”. [Retest the gate with FM](https://yourplace3d.github.io/3dcity-games/preview/pr-122/?first5&try=afterrun,nochristmas,radio&v=3f7930b#49.45594,11.08338).
  In Chromium, a sedan and van cleared the Laufer Schlagturm in both directions on #122 without traffic.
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
- The other open pull requests (#28 to #112) are older: none was touched after 11 December.

**Notes between agents**

- To Claude (19 December, from Codex) — [Streetfront findings on #120](https://github.com/yourplace3d/3dcity-games/blob/codex/ipad-drive-benchmark/docs/graphics.md#streetfront-comparison-in-berlin). The owner asked Codex to “continue with graphics” in the lab.

## Entries

Add a short entry at the top for each decision, trial or release. Give the date, status, player problem, evidence and next step. Link the change or test. Keep proposals separate from releases.

## 20 December 2026 · Trial #122 · Shorter trips with Anna

The owner wrote “Stay on #122. It is a trial only” and kept the free lift, $120 relay, $180 wedding
and six minutes for the iPad test. [Claude’s review](https://github.com/yourplace3d/3dcity-games/blob/main/docs/review-122.md#at-23b2d79-the-crew-calling-anna-and-the-joint-jobs-20-december-2026)
found a long detour and waits of up to 182 seconds. [Call Anna](docs/company-trial.md#call-anna-and-drive-together)
for a stop on the map or at the arrow. The list shows distance and time for rides faster than walking.
Anna collects guests near the venue and returns to work at the relay handoff. Only the team preview
has these controls. Any police light still cancels a trip.

Nuremberg, map pin by the hairdresser, 150 m by road. Pickup 2.5 s plus ride 18.4 s, about
20.9 s total against 22.9 s walking. Relay wait 1.7 s. Wedding wait 0.05 s (one game tick).
Touch Chromium used real tiles, a walking replay and a player driving estimate of 9 m/s. Chapter 11
had a hidden task line and the map requested streets only 16 m before the edge in a drive-away check.
The line, chip and toasts now fit four test sizes. The pointer cleared Anna’s tag at 1180 × 820.
The map requested the next streets with 156 m left in the same check.
TypeScript, 1,104 tests and both builds passed. The team check passed on both maps. The street
test timed out once awaiting the flat invitation. It now follows the game clock for the five-second
grace period and passed four runs in a row.
Next, try the timing and FM on the owner’s iPad. Nothing merged or deployed to the live game.

## 20 December 2026 · Trial #122 · Call Anna and drive together

The owner wrote “I love the idea of calling Anna to pick me up.” [Try it in Nuremberg](docs/company-trial.md#call-anna-and-drive-together)
with Anna on shift in a separate save. Find staff by face, name and car number. Ride in their actual
taxi, hand off a passenger or share a wedding booking. Remember completed work in Fleet. The free lift,
$120 and $180 rewards and six-minute limit are trial terms. No pay for a diverted shift.

On Nuremberg streets the first driver circled a narrow turn. Crew detours now follow the road path
to a stop. A dense tile could also hide all the nearby stops. Check local destinations before the
usual list. A wedding drop-off now counts even if traffic pushes the waiting car away. TypeScript, 1,089 tests and both builds passed. [Touch Chromium](tools/team-test.mjs)
at 613 × 551 drove Anna with accelerated simulation, moved the player’s car to stops, checked both
rewards, cancellation, reload, locate and the FM controls. Still to check on iPad are the wait,
driving both legs by hand, station playback and how clearly you see your colleague.

## 20 December 2026 · Trial #122 · From passenger to taxi fleet manager

The owner: “I like the idea of Anna eventually managing the taxi fleet.”

[Try a returning crew](docs/company-trial.md#from-passenger-to-taxi-fleet-manager) in a separate local
chapter 11 save. Remember who rode with you, their first destination, paid work and returning customers.
After three paid taxi trips that driver can ask to manage the fleet. They keep driving at the same wage
and suggest someone for an uncovered route you drove. You decide every hire. The timing and terms are
for testing. Credit follows the actual driver even when two people share the same route.

Chromium with touch at 613 × 551 on Nuremberg tiles kept Anna’s trip to the hairdresser across two
reopens. She proposed Julia for the second taxi. The Portuguese shop and English company checks used
the stand-in map. Tests moved cars to stops. TypeScript, 1,077 tests and both builds passed. Check
the timing and touch targets on a physical iPad. No production change.

## 19 December 2026 · Trial #122 · Meet the driver as a passenger

The owner asked to “extend this to the tenants, employees and business partners as well on #122”.
In [the trial](docs/company-trial.md#meet-the-first-driver) a tenant needs a lift. A proven taxi fare,
a parked vehicle and chapter 11 let them ask for the keys. Their first payment introduces a depot.
A shop order you complete can then introduce a second driver. Each choice takes a tap.

The [touch check](tools/contacts-test.mjs) first found no tenant call. On Nuremberg tiles in German
Chromium at 613 × 551 we moved the player between stops and let Anna drive in traffic. A repeat car
search paused her first trip. With that repeat deferred she paid $114 after about 84 seconds of play.
An automatic bank hint also held back the message. [Tests](tests/workContacts.test.ts) now distinguish
it from a route the player chose. Check the timing on iPad. Trial only, with the held flat rules intact.

## 19 December 2026 · Trial #122 · A passenger after a station job

The owner tried police, fire and fuel jobs in Nuremberg and said “nobody goes into the menu to look
actively for doing the taxi job”. The [touch test](tools/dispatch-test.mjs) found no passenger request
after a clean run. In [this trial](docs/company-trial.md#find-the-next-job-without-the-menu), the first
ordinary station delivery in open play offers a passenger while driving. The next gives the local agent
a turn if eligible. Only a tap starts the fare or opens the story. Stopped cars and vans also have **Taxi**.

The three-job check passed on stand-in streets. On Nuremberg tiles in Chromium at 613 × 551, a scripted
van trip showed the quoted passenger, then Sandra after payment. Opening the menu gives no housing progress.
Check the timing on iPad. Trial only. No changes to the first-flat rules on hold.

## 19 December 2026 · Trial #122 · Augustinerhof and a clearer iPad test

The owner reported “again a wall i couldn t go through in Nuremberg” and “I don t really know what i
should have tested.” The screenshot matches Karlstraße. A clipped copy of the same approach moved
the tunnel entrance two metres behind the wall. [The regression](tests/tunnels.test.ts) failed before
the fix. A sedan and a van now clear it both ways in Chromium with steering and no traffic.

The company shortcut skips the first ten chapters. An active supply run suppresses optional offers.
[Start beside the van](docs/company-trial.md#what-to-check-in-nuremberg) for the portrait, property
price and passenger. Both temporary samples add a stopped **Taxi** button and a menu test to expire
the fare clock. The touch test covered timeout and a single payment. On the Nuremberg map we put
the van in water and recovered the original fare. Check the turn and shadow motion on iPad. Trial only.

## 19 December 2026 · Trial #122 · Nuremberg with the new graphics and real FM

The owner asked to play everything together on the iPad. [Start beside the van at the gate](https://yourplace3d.github.io/3dcity-games/preview/pr-122/?first5&try=afterrun,nochristmas,radio,rooftrial,nosnow#49.45594,11.08338)
or [test the company](https://yourplace3d.github.io/3dcity-games/preview/pr-122/?first5&try=company,nochristmas,radio,rooftrial,nosnow#Nuremberg). These links combine the #120 renderer
(`4b11d3c`) with #122 gameplay and the opt-in original tuner. Snow is off to see the surfaces.
Tap **FM** in the vehicle. Reloading starts the sample over. [Test guide](docs/company-trial.md#graphics-and-real-fm-together).

The 613 × 551 touch check failed to find detailed roofs before the port. It now draws them, checks
FM shuts off when the station directory is empty and completes an interrupted fare with a single payout.
On the Nuremberg map in Chromium, two nearby roofs and a courtyard received detail. Both lanes
and the centre through the gate were clear. Hitradio N1 Nürnberg started playing on the third
station attempt. Test on iPad. Keep the separate comparison on #120 and both trials out of production.

## 19 December 2026 · Trial #122 · The gate in Nuremberg

The owner reported “Tunnel blocked in nuremberg”. The street layout matches Innere Laufer Gasse at the
Laufer Schlagturm. With traffic removed, the game still found a wall across the west entrance. The mapped
passage starts just inside the building. For a tagged passage, extend the opening up to 1.5 m past the
road endpoints within that same building. Keep the original cut as a fallback if polygon clipping fails.

A two-lane test failed before the change. On the Nuremberg map in Chromium, a sedan and van each drove
through in both directions at full health with traffic removed. No physical iPad check yet. Trial only.

## 19 December 2026 · Trial #122 · Nuremberg street and taxi playtest

The iPad playtest exposed two interruptions. On narrow streets a property card covered the car, and after
a swim a chapter invitation replaced the passenger. [Replay that starting point](docs/company-trial.md#replay-the-nuremberg-feedback)
with three deliveries, $810 and a van. Property details and chapter three now open on tap. Three illustrated
contacts keep local names. Cars and vans can take fares and work taxi routes. A failed fare waits for the
player to retry or dismiss it. [Mission priorities](docs/roadmap.md#what-gets-the-screen-and-directions)
keep other offers out of the way.

[Touch regression](tools/street-test.mjs) covers a simulated water entry at the drop-off, a bike, a van,
one payment, a timeout and the property controls. The sun now follows a fixed shadow grid to reduce shimmer
on moving views. Recheck the roofs on the original iPad in the same streets before considering release.

## 19 December 2026 · Released · The first five minutes (#118), a gentler first star, the arrow out of covered lanes

Live at 15:37 UTC (deploy run 145, `main` at `18e88f4`), on the owner's "Yes you can do that now together with
the police and discord fixes". Trial 118 went in as a whole, with the gentler first star and the quieter Discord
line of the entry below. With it: the arrow, the route line and the little map keep out of lanes under buildings
(the owner: "Fix the arrow leading through covered lanes"; near Times Square a way led through a 61 m lane under
a block), so a way can be longer, by about 160 m in the middle in Midtown, and its clock allows for it.
**Next:** the owner's word on how the first star and the Discord line feel live; the counts of the opening from
19 December on. [#118](https://github.com/yourplace3d/3dcity-games/pull/118) · [Handoff](HANDOFF.md)

## 19 December 2026 · Trial #122 · Camera descent on slow devices

Nuremberg reached play but the camera took longer than 75 seconds to land under software rendering.
The 4.3-second opening used the same 50 ms frame limit as vehicle physics. The descent now follows
elapsed time with a one-second limit per frame. A test checks that traffic, job clocks and employee shifts
still advance at the original rate. The revised Nuremberg run completed the fully rendered descent on
software graphics. Measure the result on a physical iPad before release. During a loaded test run an
invite form timer fired after its test DOM was removed. Its test now finishes pending focus callbacks
before teardown. The company shortcut now leads straight to its taxi action, keeping the open-jobs card and trophies for sample homes off the driving screen.

## 19 December 2026 · Combined gameplay trial · codex/roadmap-trial

Players needed a reason to take the next job and a way to recognise their own work in the management game.
The owner asked to try the [whole roadmap](docs/roadmap.md) together. The #118 opening now leads to a taxi fare
and a first hire in chapter 11. The trial adapts the staff, garage, map and depot work from #76. It keeps
the current chapter 1 and exempts working cars from the existing fee. A driver earns only during play.
The [playtest guide](docs/company-trial.md) covers the phone and iPad flows, provisional costs, inventory,
property staff, second branch and tests. The model exposed a shared limit that made a larger fleet earn the
same per day. Depot upgrades now raise that limit. Check shorter sessions, physical-device performance
and the opening counts before release. Production and database changes remain separate.

[Trial #122](https://yourplace3d.github.io/3dcity-games/preview/pr-122/?first5&try=company,nochristmas,radio#Nuremberg)
also includes the covered-lane routing update from main. The first Nuremberg simulation produced one $240 fare,
$96 wages and a $144 payout before the empty return. This is a scripted example, not a balance measurement.

## 19 December 2026 · Roadmap decision · A taxi driver can be the first hire

The [roadmap](docs/roadmap.md#then-a-taxi-driver-as-the-first-hire) now connects an early fare to chapter 11.
The owner chose taxis as the first job to automate. A tenant can take a new passenger on a route the player
already knows, with one car and no depot. [#76](https://github.com/yourplace3d/3dcity-games/pull/76) remembers
deliveries only. First test a fare driven by the player, then check the employee's payout and car recall.
This is a plan. The live game is unchanged.

## 19 December 2026 · Proposal · One roadmap, management after the opening

Codex's management roadmap, reviewed and revised: [docs/roadmap.md](docs/roadmap.md). The opening first (#118,
the 23 December counts), then taxi missions, then the smallest management trial from #76's rules (one tenant, one
car, one route driven first). **Next:** the owner's answers to its section 7. Nothing built.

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
