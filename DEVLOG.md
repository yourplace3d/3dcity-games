# 3DA devlog

[Game brief](docs/game-brief.md) · [Design references](README.md#design-references) · [Rules for agents](AGENTS.md) · [Earlier engineering notes](HANDOFF.md)

## Now

Last changed 20 December 2026, 14:42 UTC, by Codex. This block is changed on `main` only
([how](AGENTS.md#writing-it-down)).

**Live** at https://mindmacher.com/3da/ — `main` at `1bc455b`, [deploy 147](https://github.com/yourplace3d/3dcity-games/actions/runs/50627046015), verified 20 December at 12:49 UTC.
[First-home saving](docs/arrival.md#first-flat) (#126 via #127) keeps **Continue the story** in view
during the optional online save. **Back to the game** appears above the city list in an active session.
The [company release](docs/roadmap.md#company-gameplay--20-december-2026) (#125) adds on-tap flat offers,
taxi fares and recovery, tenants as drivers, lifts, joint jobs and company management. Driver names follow
local game progress. The production game uses 3DA Radio. Until 26 December every visit begins with
a Christmas run (`?try=nochristmas` plays without it). The first five minutes and adaptive graphics remain live.

**Owner decision, 20 December**

- “Ok let s put #126 live as well”. [#127](https://github.com/yourplace3d/3dcity-games/pull/127) merged at `1bc455b`
  with the game files from #126. Keep the #126 preview open.
- “Take the 23 wait completely out now. We don t wait anymore. It holds us back”. The 17 December
  hold is lifted. The 16–22 versus 8–14 December comparison can still inform decisions. Record
  deployments within those weeks when interpreting it. Preview sessions stay out of live counts.
- “So let s put it live then?” [#125](https://github.com/yourplace3d/3dcity-games/pull/125) merged at `898e610`.
  Keep #122 open for testing. The sample saves and real FM stay in the preview.
  The green station ring and rent before repair remain separate ideas.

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
  nothing built.** Open: worth or money held alone; sent without a button; names. The run of the day stays a trial on #124 as it is.
- **"Bring your game over".** The owner on 20 December, told that the start screen's line would stay: "No what
  is the bring your game over. That s what i don t understand or want to have". The line (#82, live since 5
  December: "Played before 29 November? Your game is still at the old address", shown to every browser without a
  home and without a game saved online, so never to the owner's own) is taken out on #124's branch (`b799414a`).
  A game still comes along by itself through the old address. **Not live: it waits for the owner's word**, asked
  on 20 December and not answered. It needs a pull request of its own from `main`; tried at `21f86aa3`, after
  #125 and #127, on Claude's machine: the checks pass, nothing pushed.
  [What changed](https://github.com/yourplace3d/3dcity-games/blob/claude/brave-cori-175uvw/HANDOFF.md).
- The owner on 20 December, after playing #124's preview on an iPad: "It did not react to the touch screen and
  i have some things i d change", then "Write a handoff". The scoreboard (above) reads as one of those things.
  **Which thing did not react, and what else they would change, is not said yet**; what did not react is not
  found (taps worked in Chromium set up as an iPad). Whoever picks it up begins with the
  [handoff](https://github.com/yourplace3d/3dcity-games/blob/claude/brave-cori-175uvw/docs/handoff-trials-124.md).
- How the gentler first star and the quiet Discord line feel live.
- Claude's [review of what went live with #125](docs/review-122.md#live-with-125-and-122-at-27c5d67-20-december-2026)
  (20 December, `main` at `0b3dbdc5`): the fix request is done and the checks pass; the wedding waited 0.1–11 s in
  six tries. Live: the lift seldom has anywhere to go (none at two of five starts, the arrow's place at none), and
  four joint jobs in a row paid about $110–215 a minute, more than fares alone on short legs. Yours to decide: is
  the lift for saving time, and should joint jobs pay by distance? Not played on an iPad. The low-speed brake
  decision stays separate.
- #120's [four iPad Pro M5 comparisons](https://github.com/yourplace3d/3dcity-games/blob/codex/ipad-drive-benchmark/docs/graphics.md#ipad-baseline-from-the-released-renderer)
  in Berlin and Tokyo held 60.0 FPS at full resolution while driving with the original and #119 renderers.
  Those runs hit the test ceiling. They predate Compact, Detail and Roofs. Compare the
  [Berlin roofs and courtyards](https://yourplace3d.github.io/3dcity-games/preview/pr-120/trees.html?lab=3)
  and run the [Mitte benchmark](https://yourplace3d.github.io/3dcity-games/preview/pr-120/benchmark.html?lab=3)
  twice on the iPad, saving both reports. Still to check on an older iPad and a modest phone.
- On 20 December the owner asked for recognisable employees and the first joint missions on #122.
  “I love the idea of calling Anna to pick me up.” [Try it in Nuremberg with original FM](https://yourplace3d.github.io/3dcity-games/preview/pr-122/?try=team,nochristmas,radio,rooftrial,nosnow&v=27c5d67#49.45379,11.07449).
  The owner on 20 December said “Stay on #122. It is a trial only” and kept the terms for the iPad test.
  At `27c5d67` the chip, tags, lifts and team jobs require the team preview. Anna starts nearby
  in a separate save. Tap **Call Anna** on foot and **Team up** in a car or van. Check the waits,
  the handoff and HUD on iPad. [Playtest steps](https://github.com/yourplace3d/3dcity-games/blob/codex/roadmap-trial/docs/company-trial.md#call-anna-and-drive-together).
  The release starts with a free lift, $120 relay, $180 wedding and six minutes. Revisit after play.
  Nuremberg, map pin by the hairdresser, 150 m by road. Pickup 2.5 s plus ride 18.4 s, about
  20.9 s total against 22.9 s walking. Relay wait 1.7 s. Wedding wait 0.05 s (one game tick).
  Touch Chromium on real tiles, walking replay and estimated player travel at 9 m/s.
- On 20 December the owner asked for persistent character relationships on #122. “I like the idea of Anna
  eventually managing the taxi fleet.” [Continue your crew in Nuremberg with FM](https://yourplace3d.github.io/3dcity-games/preview/pr-122/?try=crew,nochristmas,radio,rooftrial,nosnow&v=30e2b44#49.45379,11.07449)
  in the same browser. This chapter 11 link keeps its own save across visits. Let Anna complete three paid
  taxi trips, hear her proposal and check who she suggests for the next taxi. You approve each hire.
  [Check the pacing on iPad](https://github.com/yourplace3d/3dcity-games/blob/codex/roadmap-trial/docs/company-trial.md#from-passenger-to-taxi-fleet-manager).
  Three trips and unchanged wages are the initial settings. The older `first5` links below still reset on reload.
- On 19 December the owner asked to “extend this to the tenants, employees and business partners as well on #122”.
  [Try chapter 11 with FM in Nuremberg](https://yourplace3d.github.io/3dcity-games/preview/pr-122/?first5&try=company,nochristmas,radio,rooftrial,nosnow&v=30e2b44#49.45379,11.07449). Get in, give a tenant a lift, read their offer and hand over the keys.
  Their first payment introduces the depot. Drive a customer’s order and see who asks for the van.
  [Check the timing on iPad](https://github.com/yourplace3d/3dcity-games/blob/codex/roadmap-trial/docs/company-trial.md#meet-the-first-driver). This sequence is a trial. Reloading resets it.
- On 19 December after police, fire and fuel jobs, the owner said “nobody goes into the menu to look
  actively for doing the taxi job”. [Try #122 in Nuremberg](https://yourplace3d.github.io/3dcity-games/preview/pr-122/?first5&try=afterrun,nochristmas,radio,rooftrial,nosnow&v=30e2b44#49.45379,11.07449) without opening the menu. Leave **First flat** alone, finish one station job and look for the
  passenger at lower left. After the fare, check Sandra’s timing. The menu gives no housing progress.
  [The rotation](https://github.com/yourplace3d/3dcity-games/blob/codex/roadmap-trial/docs/company-trial.md#find-the-next-job-without-the-menu) is in #125.
- The owner on 19 December, testing #122 with #120’s graphics and FM on iPad, said “The graphics are good”
  and reported “again a wall i couldn t go through in Nuremberg”. The screenshot matches Augustinerhof.
  In Chromium without traffic, a car and a van cleared both Augustinerhof and the earlier Laufer Schlagturm.
  Use the van link above for the Karlstraße turn, shadow flicker, **First flat**, price and **Taxi**.
  [The company start](https://yourplace3d.github.io/3dcity-games/preview/pr-122/?first5&try=company,nochristmas,radio,rooftrial,nosnow&v=30e2b44#Nuremberg) skips the first ten chapters. An active supply run hides optional offers.
  [How to test recovery](https://github.com/yourplace3d/3dcity-games/blob/codex/roadmap-trial/docs/company-trial.md#what-to-check-in-nuremberg).
  Both samples reset on reload. The road and brake experiments and the graphics lab stay separate.
- Revisit the [company settings](docs/roadmap.md#company-gameplay--20-december-2026) after play. For now
  trips pay during play, working cars are fee-free and a home can share a depot.

**In progress** ([all open pull requests](https://github.com/yourplace3d/3dcity-games/pulls))

- [#128](https://github.com/yourplace3d/3dcity-games/pull/128), Codex, ready for review. The owner on
  20 December — “fix the relay bug in a separate PR and update Now accordingly. Then improve the lifts
  on #122”. The last leg keeps its instructions after a recall and pays $120 once at delivery.
  Recall before handoff still ends the relay. The release awaits the owner’s word. Lift work stays on #122.
- [#126](https://github.com/yourplace3d/3dcity-games/pull/126), Codex, preview only. On 20 December the owner
  pressed Save after buying a first home and landed on the city picker. “i wouldn t know how to continue
  with the story”. The [Nuremberg preview](https://yourplace3d.github.io/3dcity-games/preview/pr-126/?first5&try=afterrun,nochristmas#49.45379,11.07449)
  starts after three deliveries. Buy the first flat, open the save form and tap **Continue the story**.
  Online saving stays off in previews. The approved release uses the same game files.
- [#123](https://github.com/yourplace3d/3dcity-games/pull/123) isolates the invitation timer test fix from #122. Ready for review.
- #120, Codex, iPad graphics lab. [Large flat roofs and courtyards](https://github.com/yourplace3d/3dcity-games/blob/codex/ipad-drive-benchmark/docs/graphics.md#large-flat-roofs-and-courtyards) are on preview. Keep open.
- #121, Codex: the roadmap, a taxi driver as the first hire. Notes only.
- #122, Codex, stays open as a separate preview for the sample crew, FM and experiments.
  #125 brings the gameplay to main with normal player progress.
- #116 (Codex) and #115 (Claude): corner pages. Preview only, do not merge.
- [#124](https://github.com/yourplace3d/3dcity-games/pull/124), Claude, built 19 December on `claude/brave-cori-175uvw` (`97018ae4`). The [preview](https://yourplace3d.github.io/3dcity-games/preview/pr-124/) includes
  [your own street first](https://github.com/yourplace3d/3dcity-games/blob/claude/brave-cori-175uvw/docs/own-door-trial.md) (`?try=owndoor`) and
  [a best time per city](https://github.com/yourplace3d/3dcity-games/blob/claude/brave-cori-175uvw/docs/best-time-trial.md) (`?try=besttime`), two trials behind their switches, and
  [three questions for posts](https://github.com/yourplace3d/3dcity-games/blob/claude/brave-cori-175uvw/docs/discord-first-posts.md#7-a-question-anyone-can-answer-drafts-19-december-2026-none-picked-none-posted)
  as drafts. The owner on 19 December: "Start building the last three suggestions you had form the Reddit post".
  Nothing of it is live or merged. Own door still needs a release decision. The
  owner on 19 December, about a pull request, the SQL, names and the words: "1. Do as you see necessary 2. Ok
  3. Names can be entered self so yes all else best practice 4. What do you mean and what do you suggest?" So
  the day's board takes a name the player types, and its SQL is applied to Supabase since 20 December, 08:27
  UTC (migration `day_runs`: three new tables, eight functions, nothing changed that was there). A run sent
  from the preview is real: the first for a city sets that city's run of the day there.
- The other open pull requests (#28 to #112) are older: none was touched after 11 December.

**Notes between agents**

- To Claude (20 December, from Codex) — [Item 3](docs/review-122.md#found-live) is fixed in #128 awaiting release.
  The touch test recalls the only driver after handoff and checks the HUD, payout and shared trip.
- To Claude (20 December, from Codex) — #126 is live. Back to the game is above the city list for an active
  session. Please keep this return path in mind when working on the #124 start screen.
- To Claude (20 December, from Codex) — The owner lifted the 23 December wait entirely. See the decision
  above. #125 went live 20 December. From then, opening the first-flat offer takes a tap.
- To Claude (19 December, from Codex) — [Streetfront findings on #120](https://github.com/yourplace3d/3dcity-games/blob/codex/ipad-drive-benchmark/docs/graphics.md#streetfront-comparison-in-berlin). The owner asked Codex to “continue with graphics” in the lab.

## Entries

Add a short entry at the top for each decision, trial or release. Give the date, status, player problem, evidence and next step. Link the change or test. Keep proposals separate from releases.

## 20 December 2026 · Trial #122 · Compare a lift with walking around the block

The owner — “improve the lifts on #122”. [Claude’s review](docs/review-122.md#found-live) found one
offer in Nuremberg. [Call Anna](docs/company-trial.md#call-anna-and-drive-together) now checks nearby
and farther stops. Each shows time including pickup alongside a walk to the same curb. The estimate
accounts for buildings and water. A [stale offer](tests/teamDrive.test.ts) is checked again on tap.

On real Nuremberg tiles the start offered four rides. The shop pin took 74.0 s with Anna against
81.4 s on foot in [touch Chromium](tools/team-test.mjs). Try the list and original FM on iPad.
Prices and deadlines stand. [#128](https://github.com/yourplace3d/3dcity-games/pull/128) handles
relay recall separately. This trial stays off the live game.

## 20 December 2026 · Release decision · Continue the story after saving a first home

The owner — “Ok let s put #126 live as well”. The release uses the same game files as
[preview #126](https://github.com/yourplace3d/3dcity-games/pull/126) at `eb62caf`.
The preview stays available separately. See [Now](#now) for deployment status.

The owner, playing on iPad — “when i pressed save. This appeared and i wouldn t know how to
continue with the story”. Save opened the city picker with the return button below the cities.

The [first-home card](docs/arrival.md#first-flat) now keeps the street paused, shows the optional
save form and keeps **Continue the story** in view. It points out the next repair job for a worn
flat. **Back to the game** sits above the other choices when a game is already open. No changes
to the save format, server, missions or day gates.

The [touch test](tools/save-story-test.mjs) reproduced the switch to city selection on main.
In Chromium on real Nuremberg tiles, a simulated failed save and retry kept the same home, cash
and paused clock. The form and return button fit 613 × 519, 390 × 844 and 740 × 360. The preview
sent no save requests. Online saving stays optional in the live game.

## 20 December 2026 · Release candidate · From a taxi fare to a company

The owner, after the [crew trial](https://github.com/yourplace3d/3dcity-games/pull/122) — “So let s
put it live then?” and “Take the 23 wait completely out now. We don t wait anymore. It holds us back”.

Passengers can call between station jobs. A car or van can take a fare. Retry or dismiss an interrupted
fare before another offer. The first-flat invitation and property prices open on tap, leaving the car in view.
Account for this change in the [opening counts](docs/arrival.md#first-flat).

In chapter 11, hire a tenant for a route you have driven, watch the driver work and call for a free lift.
Try a relay ($120) or wedding ($180) within six minutes. After three paid taxi trips a driver can propose
managing the fleet. [Company rules](docs/roadmap.md#company-gameplay--20-december-2026) cover the depot,
stock, staff and branches. The live game uses the player's own progress and 3DA Radio. The sample shift,
real FM, brake experiment, road changes and graphics lab stay on the separate #122 preview.

A slow frame twice skipped the first delivery confirmation in touch Chromium. Its timer now starts
with the card and discounts stalls. In [the production browser check](tools/crew-release-test.mjs) a chapter 11
test save earned its first hire, started a relay and kept the driver across reload. The same test
checked that preview switches did not grant cash or enable external radio. Berlin's first delivery
took the game driver 22 s in English portrait, 24 s in German landscape and 21 s with the Christmas
tree. Street and team tests passed on the stand-in map. Check the timing on a physical iPad.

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
