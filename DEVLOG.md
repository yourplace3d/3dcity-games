# 3DA devlog

[Game brief](docs/game-brief.md) · [Design references](README.md#design-references) · [Rules for agents](AGENTS.md) · [Earlier engineering notes](HANDOFF.md)

## Now

**Stop before pushing, testing, previewing or deploying here.** Preserve your work and tell the owner that this is the legacy repository. Follow the [current instructions](AGENTS.md) in this repository’s latest main branch. All entries below are historical.

Last changed 24 December 2026 by Codex (gameplay coordination). This block is changed on `main` only
([how](AGENTS.md#writing-it-down)).

**The haulage opening is live since 25 December 2026, 14:16 UTC**

The owner, 25 December, asked by "serene-sagan" for his word on each of the merge of #151, the counts' database
change and the deploy: “Yes”. A second session then passed on a pause of public work; asked which holds, he said:
“We can go live now pause was waiting on some input which arrived in the meantime”.

- **Merged:** [#151](https://github.com/yourplace3d/3dcity-games/pull/151) at `270d65cd` (merge `bd66cd44`), sha
  pinned. It contains #148.
- **Database:** the migration `play_counts_opening` is applied (`count_play` takes the kinds pump, opening, otto,
  skill and the word `40m`); read back, its rights unchanged. No count was sent to try it.
- **Deployed:** "Deploy the game" run 51797778250 from `ca3f9900`, success, 68 files. Before it the workflow was
  changed (`ca3f9900`) to leave `sitemap.xml` on the server alone: the live one lists 22 addresses (the game and
  the city pages, kept on Hostinger), the repository's lists one. The log shows no sitemap uploaded.
- **Checked before:** tsc, 1,426 tests, build; in a browser the opening, pump, first minute, returning players in
  both modes, the old company and the garage panel, by "serene-sagan" and by the cards session at `270d65cd`.
- **Not checked:** the live page itself from the building session (its network does not reach mindmacher.com;
  being asked for), a real phone, Safari, a game saved online against the real server.
- **In work, not live:** Otto's taxi line with the owner's hint (“Otto is calling you boss let me take care of
  business so you can do more important stuff”) and the hint kept when no fare starts. Pay stays as it is (his
  word in Codex's rewards handoff). Next after that: Otto's three addresses and five a day, then the first flat
  and the receptionist (“This is not negotiable you will hire her”).

**The opening as decided on 23 December (history of the build below)**

The owner decided a new opening, the haulage opening: the player inherits an uncle's small haulage company
(a flat, an old delivery van, a tenant, Otto). Five drives: the lawyer, the bank, the van home, one delivery,
the pump. It replaces today's opening once he puts it live. Most of his words were said in sessions of the
private multiplayer repository and are written down there; the ones said to the building session are below.

- **In progress, Claude (session "serene-sagan").** Stage 1 on `claude/pump-repair`: counts for the opening,
  built and not switched on, and a paid repair at every pump behind `?try=pump`. Its pull request follows.
  Stage 2, the opening itself, follows on a second branch. **Until then please leave `src/main.ts`,
  `src/game/game.ts`, the homes, garage and staff code and the three language files to that work, or say
  here first.**
- **Read before touching the first minutes:** [the build plan](https://github.com/yourplace3d/3dcity-games/blob/claude/serene-sagan-gix0qq/docs/spedition-build-plan.md) (what is decided,
  six contradictions between the sessions' documents, eight packages), [repair at every pump](https://github.com/yourplace3d/3dcity-games/blob/claude/serene-sagan-gix0qq/docs/pump-repair.md),
  [numbers](https://github.com/yourplace3d/3dcity-games/blob/claude/serene-sagan-gix0qq/docs/opening-numbers.md) (today's opening as a baseline: of 97 newcomers in 16 to 23 December,
  37% made a first delivery and 11% a second), [the lines, a draft](https://github.com/yourplace3d/3dcity-games/blob/claude/serene-sagan-gix0qq/docs/opening-lines.md),
  [the crafting tree](https://github.com/yourplace3d/3dcity-games/blob/claude/serene-sagan-gix0qq/docs/crafting-tree.md).
- **Not decided, built into the trial so that it can be played:** Otto takes one of two deliveries; the van is
  repaired at once at the pump; the van cannot be wrecked before the first delivery; no fines until the
  opening is done. The Home button and Home screen wait on the owner's yes to the menus session's page.
- **State, 25 December, 00:45 UTC.** [#151](https://github.com/yourplace3d/3dcity-games/pull/151) (not merged, not
  live; keep open) is the build meant to go live: the haulage opening is the game's opening in every build with
  no word in the address (`?try=again` and `?try=classic` on previews only), players from before get their
  cards, the story's records travel with a game saved online, and all counts are in. It contains #148 and
  `claude/focused-pascal-s1v8xe`. Checked at `2ed45b35` (game code) and `9fcf040b`: the three checks, 1,401
  tests, and in a browser the opening with and without a word, the returning player's paths, the first minute,
  the old company, the garage panel and the pump check. Not checked: a real phone, a game saved online against
  the real server, the counts' SQL. The pump check's occasional miss was the check (the car stood into traffic).
  The owner was asked for merge, counts and deploy and answered “Let me play it once in a private preview?”.
  He played it on 25 December: “At this point the game told me Otto is back from the first delivery but to me it
  seems nothing s going on. We need to keep the free to play anything mode in.” and, to a proposal, “Yes build
  the task box, menu button and badge”: while Otto has something to report the task box says to drive home, the
  menu gets a "Home" button first, and the Home button shows its badge. Built and pushed (head `7a8065cb`,
  02:45 UTC), with his next words: “Arrow could lead home after some time let s say a few seconds felt like free
  driving no mission then it pos up. Must keep the tension like in the original so maybe some message pops up in
  the aftermath to stretch time?” (built: 6 s of free driving, Otto's line, 4 s, then the way leads home; trial
  values, not played by him yet) and “I was just suggesting that we count on supabase on dates and so you may
  adapt it or implement in how you see fit if necessary” (built: one count for a return on the same day, in the
  proposed counts SQL, not applied). To the order of what follows he said “Do as you suggested”: #151 goes live
  as built; then Otto takes three orders at once; then slots, a second driver, a manager and company levels as
  one design. No word yet for merge, counts or deploy.
  **12:10 UTC, head `270d65cd`:** after a second drive he asked for four more changes, built and pushed ("Ok keep
  going with stage 1"): Otto's first offer happens at home as one fixed step (the opening has a sixth drive, pump
  to home), a progress bar and a once-only taxi button on Otto's card, a ring at home while the way leads there,
  Otto's and the player's rows told apart. His words and a plan in five stages (release; Otto's card with three
  places; the first flat; a business, staff and slots) are in
  [the crafting tree's last sections](https://github.com/yourplace3d/3dcity-games/blob/claude/serene-sagan-gix0qq/docs/crafting-tree.md).
  Not confirmed by him: the X on the first visit counts as a no, the taxi button gives a newcomer taxi at once.
  Free play stays as it is. A way out of the opening's five drives was asked of him and is not decided.
  **Please keep leaving `src/main.ts`, `src/game/game.ts`, `src/openingUi.ts`, `src/game/opening.ts`, the homes,
  garage and staff code and the language files to #151.**
- **A database change was applied on 24 December:** the migration "feedback" (tables `feedback` and
  `feedback_days`, function `feedback_put`), by the cards session on the owner's word to it ("1-3 yes", to: go
  live, apply the feedback table, a reminder also on a link visit). Only the live build sends to it. The counts'
  change (`play_counts_opening.sql`, on #151) is **not** applied. The owner on the extra counts, 24 December:
  “If u say we need them”; on the story's records in a game saved online: “Yes let it travel with the save”.
- **The owner, 24 December** (to "serene-sagan" unless marked; the full list with questions is in
  [players from before](https://github.com/yourplace3d/3dcity-games/blob/claude/serene-sagan-gix0qq/docs/opening-returning-players.md) and `docs/opening-home.md` on #151):
  after driving the split run, “Really good gameplay until there”; Home next, “Yes do it accordingly”; players
  from before get a choice, one game and no old version, “the old chapters are just gone”, cars, buildings and
  trophies stay; the text box takes 300 characters (to the menus session); with the opening on, Christmas runs
  come from Christmas links only (to the cards session); the old company from chapter 11: “it had no sense yet
  so i d say it s gone for good” (to the cards session); the free repair gets its button if it fits on phones;
  a cash row on Home; Otto's time “longer maybe, more realtime”; “Let his trip go on while the game is closed,
  paid when you come back. Yes”; no shortest order by default; when his tasks are done “he can be seen back in
  the menu feierabend für haute”; on going live, to the cards session: “Wait the Full implementation can be
  done of the new story”, later “1-3 yes”. "serene-sagan" asks him again for his word on each of merge, counts
  and deploy when the build that would go live exists and is checked.
- **Going live needs the owner's word three times:** to merge each pull request, to apply the database change
  that switches the counts on, and to deploy. Replacing today's opening for players with a save is a step of
  its own and is not built.

**Owner decisions, 23 December** (to the building session; each recorded with its question in the notes above)

- On the garbage truck as the first thing to build towards: “It s not an error just an exchange ... delivery
  is easier needs no bins explanation. Follow rule complexity slowly built up. commit to this”. Deliveries
  come first; the garbage truck is a later branch.
- On the gas station: “It should be able to be bought later yes.” Not part of the opening.
- On repair: “Every pump as a rule write a handoff”, then “pumps do not repair for free i just meant every
  pump can do the job”; “The first repair is free as part of the story”; “Short of cash it is refused”;
  “repair costs 40”. On a repair during a job: “Would not rule this out just yet.”
- On Otto's saved-up rent paying off the bank: “Yes as a line Otto says, no sums shown”. On the bank: one
  phrase that says where the minus comes from, no fuller story. Rent is by the day.
- On Codex's wider integration specification: “Ok agreed later more can be kept in the spec now build only
  as far as we decided. Let s see what the numbers will show.”
- On counting: “Yes build the counts in”. On a new branch for the build: “The new branch is fine, keep going”.
- This meets “Taxis come first in automation” of 19 December (below): Otto driving a delivery as the first
  hire is, for now, an exception inside the opening's trial. Which of the two stands afterwards is not said.

**The workshop trial · preview only · 22 December**

[#146](https://github.com/yourplace3d/3dcity-games/pull/146) (Claude, "serene-sagan"): one workshop in a home
of the player's, loads a friend brings by link or a paid driver, behind `?try=works`. The owner, 22 December:
“Ok build it as a trial on a preview”. Keep it open. It is not part of the opening.

**Code map trial · 10 of 10 reports · owner decision pending**

The [trial reports](https://github.com/yourplace3d/3dcity-games/pulls?q=is%3Apr+in%3Abody+%22CodeMapTrial131%22)
are complete. All ten came from Codex. Four covered game or test work and six investigated the map itself.
The [phase 1 tool](docs/code-map.md) and [#132](https://github.com/yourplace3d/3dcity-games/pull/132) are on `main`.
Try `node tools/codemap.mjs outline src/game/game.ts --match cash`.

Five fixes await review. [#135](https://github.com/yourplace3d/3dcity-games/pull/135) covers top-level changes, [#136](https://github.com/yourplace3d/3dcity-games/pull/136) shorthand property reads,
[#137](https://github.com/yourplace3d/3dcity-games/pull/137) possible calls through test casts, [#138](https://github.com/yourplace3d/3dcity-games/pull/138) shorter warnings and [#139](https://github.com/yourplace3d/3dcity-games/pull/139) property
state. The combined local checkout passed 1,111 tests, type checking and the production build.
Codex recommends keeping phase 1 and reviewing these fixes before deciding on phase 2 or a permanent rule.

**Project index · on `main` since 22 December**

[#140](https://github.com/yourplace3d/3dcity-games/pull/140) is merged at `5174ba7`. Start a debugging session with `node tools/project.mjs related "symptom"`
and check `node tools/project.mjs repos` for coverage ([guide](docs/project-index.md)). The index finds branches,
pull requests, handoffs and recorded sessions across repositories. The code map traces symbols inside a checkout.
It is a tool for agents: no game file changed and nothing was deployed.
In a Claude Code cloud session, set `PROJECT_REPOS` to the session's repositories in GitHub's spelling
(`Adam2kg/…`, not `adam2kg/…`) and check `repos` first. [Two findings are open](https://github.com/yourplace3d/3dcity-games/pull/140#issuecomment-7968778156): a repository asked for
in lower case is left out without a warning (N1), and there `--repo` alone narrows what later searches cover (N2).

**Live** at https://mindmacher.com/3da/ — `f47fc43`, [deploy 159](https://github.com/yourplace3d/3dcity-games/actions/runs/51646905288), verified 24 December by Codex.
[Brighter nights and lights #158](https://github.com/yourplace3d/3dcity-games/pull/158) uses the selected Hamburg lighting. Both live entry scripts matched the production build. Hamburg opened at local night. Simulated slow and fast frames confirmed both automatic reductions and recovery. No physical iPad timings.

**Previous release** at `b8d4f00`, [deploy 158](https://github.com/yourplace3d/3dcity-games/actions/runs/51643945957), verified 24 December by Codex.
[Local daylight and night #157](https://github.com/yourplace3d/3dcity-games/pull/157) defaults to solar time with automatic graphics adjustment. Both entry scripts matched the local build byte for byte. Lisbon opened in local night lighting. Simulated slow and fast frames reduced scenery twice and restored it. Physical tablet performance is unmeasured.

**Previous release** at `e53749f`, [deploy 157](https://github.com/yourplace3d/3dcity-games/actions/runs/51592771488), 24 December.
[Adaptive terrain and roof finishes #156](https://github.com/yourplace3d/3dcity-games/pull/156).

**Earlier release** at `71dae06`, [deploy 154](https://github.com/yourplace3d/3dcity-games/actions/runs/51423863208), verified 23 December.
[Adaptive surface detail #149](https://github.com/yourplace3d/3dcity-games/pull/149) is enabled by default.
Both entry scripts matched the local production build byte for byte.

**Previous release** at `ed18812`, [deploy 153](https://github.com/yourplace3d/3dcity-games/actions/runs/51399460140), verified 23 December.
[Forest edges, water and reeds #147](https://github.com/yourplace3d/3dcity-games/pull/147) is live.
Both entry scripts matched the local production build byte for byte. Berlin-Buch opened into play.

**Previous release** at `56b6839`, [deploy 152](https://github.com/yourplace3d/3dcity-games/actions/runs/51180561974), verified 22 December at 22:02 UTC.
[Property and cash #143](https://github.com/yourplace3d/3dcity-games/pull/143) prevents home markers jumping to a neighbour when the original building is missing.
A cancelled new purchase sends the homes actually kept. Garage sales require room for the whole price.
Contested-home refunds use cash, then the bank, then wait for room. Delivery receipts show actual cash added.
The deployed files matched the tested build and the compiled receipt check passed with mock services.

[Save recovery #141](https://github.com/yourplace3d/3dcity-games/pull/141) checks a returning device link before uploading.
A failed first save shows a retry form after reload. A missing confirmed save needs an explicit new save.
The client blocks unchecked writes after a failed read. Two devices writing after both read the same revision
still need a server check. The newer-server-wins policy is unchanged.

For returning players the frame loop starts once the radio is ready, avoiding startup errors while
an online save loads ([#133](https://github.com/yourplace3d/3dcity-games/pull/133)).
After the passenger handoff, recalling the driver or changing their car keeps the relay destination
on screen. Delivery pays $120 once. Recalling the driver before handoff still ends the relay (#128).
The start screen no longer says "Bring your game over" (#129).
[First-home saving](docs/arrival.md#first-flat) (#126 via #127) keeps **Continue the story** in view
during the optional online save. **Back to the game** appears above the city list in an active session.
The [company release](docs/roadmap.md#company-gameplay--20-december-2026) (#125) adds on-tap flat offers,
taxi fares and recovery, tenants as drivers, lifts, joint jobs and company management. Driver names follow
local game progress. The production game uses 3DA Radio. Until 26 December every visit begins with
a Christmas run (`?try=nochristmas` plays without it). The first five minutes and adaptive graphics remain live.

**Owner decision, 22 December**

- “Ok merge #140 and update Now”. [#140](https://github.com/yourplace3d/3dcity-games/pull/140) merged at `5174ba7` by Claude, after
  [verifying D1 to D6 at `702611d`](https://github.com/yourplace3d/3dcity-games/pull/140#issuecomment-7968689383) in a cloud session with a fresh cache. The merge with `main`
  passed the 22 index tests, type checking, 1,124 game tests and the build. Not deployed: the live game is unchanged.

- “Fix them and put live what you think makes sense once tested.” Released the property and cash changes in #143.
  No database changes. An interrupted upgrade of an existing flat can still require server-side correction.

- “Put live what you think makes sense”. Codex selected the client save fixes in #141.
  The property, economy and database proposals remain open.
- With a phone screenshot of the live game, FM on: “if the radio is on it is totally overloaded. Start with
  making the radio minimum when activated, but we may do a whole session now only about UI and HUD”. Asked
  whether to open a pull request for a preview: “Yes”. That is [#142](https://github.com/yourplace3d/3dcity-games/pull/142), a trial (below). Nothing of it is decided or live.

**Owner decision, 20 December**

- “Ok let s put #128 live and update Now accordingly. I ll test the lifts on #122 on my iPad.”
  [#128](https://github.com/yourplace3d/3dcity-games/pull/128) merged at `70fab23`. In touch Chromium on
  Nuremberg tiles, recalling the only driver after handoff kept the clinic destination visible.
  Cash went from $8,423 to $8,543 on delivery. The lift changes and real FM stay on #122.
- “Yes take it off now”, about the start screen's line "Bring your game over" (#82: shown to every browser
  without a home and without a game saved online). [#129](https://github.com/yourplace3d/3dcity-games/pull/129) merged at `4fc5460`:
  the line, its link and its words are gone. A game still comes along by itself through the old address.
  #124's branch has the same change.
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
- The owner on 20 December, after playing #124's preview on an iPad: "It did not react to the touch screen and
  i have some things i d change", then "Write a handoff". The scoreboard (above) reads as one of those things.
  **Which thing did not react, and what else they would change, is not said yet**; what did not react is not
  found (taps worked in Chromium set up as an iPad). Whoever picks it up begins with the
  [handoff](https://github.com/yourplace3d/3dcity-games/blob/claude/brave-cori-175uvw/docs/handoff-trials-124.md).
- How the gentler first star and the quiet Discord line feel live.
- Claude's [20 December review](docs/review-122.md#128-and-the-lifts-on-122-at-e92da85-20-december-2026)
  found four lifts at the Nuremberg start on #122, up from one. They beat walking by 3–12 s.
  In Manhattan and Lisbon, Anna would have to drive faster to offer a lift. The iPad test is pending.
  Should joint jobs pay by distance? Four in a row paid about $110–215 a minute.
  The low-speed brake decision stays separate.
- #120's [four iPad Pro M5 comparisons](https://github.com/yourplace3d/3dcity-games/blob/codex/ipad-drive-benchmark/docs/graphics.md#ipad-baseline-from-the-released-renderer)
  in Berlin and Tokyo held 60.0 FPS at full resolution while driving with the original and #119 renderers.
  Those runs hit the test ceiling. They predate Compact, Detail and Roofs. Compare the
  [Berlin roofs and courtyards](https://yourplace3d.github.io/3dcity-games/preview/pr-120/trees.html?lab=3)
  and run the [Mitte benchmark](https://yourplace3d.github.io/3dcity-games/preview/pr-120/benchmark.html?lab=3)
  twice on the iPad, saving both reports. Still to check on an older iPad and a modest phone.
- The owner on 20 December — “improve the lifts on #122 and send me the link so I can test it in
  Nuremberg on my iPad with the real radio”. [Try #122 with Anna and FM](https://yourplace3d.github.io/3dcity-games/preview/pr-122/?try=team,nochristmas,radio,rooftrial,nosnow&v=e92da85#49.45379,11.07449)
  at `e92da85`. On foot, tap **Call Anna** and try **Shop** or **Choose on map**. In the cab tap **FM**.
  Each offer compares the whole trip including pickup to walking around obstacles to the same curb.
  The pin and arrow get checked first. In touch Chromium on Nuremberg tiles we saw four lifts, up from
  one. To the shop pin Anna took 74.0 s against 81.4 s in a walking replay. Check the list, timing
  and FM on iPad. [Playtest steps](https://github.com/yourplace3d/3dcity-games/blob/codex/roadmap-trial/docs/company-trial.md#call-anna-and-drive-together).
  The owner — “Stay on #122. It is a trial only”. This preview has its own save and the older relay logic.
- The owner on 20 December — “I love the idea of calling Anna to pick me up.” Tap **Team up** in a car
  or van. The current terms are a free lift, $120 relay, $180 wedding and six minutes. Revisit after play.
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

- [#142](https://github.com/yourplace3d/3dcity-games/pull/142), Claude, a trial on `claude/pensive-curie-2xem76`: with FM on, the lit FM button is all the
  radio shows. The tuner shows on the tap that switches FM on and shuts 4.5 s after the last touch on it, or
  at once at a touch elsewhere. A tap on FM shows it again, and a tap on FM while it shows switches off.
  A bulletin's caption is read only while the tuner is open. On a phone: the
  [Christmas run's first minute](https://yourplace3d.github.io/3dcity-games/preview/pr-142/?first5) or a
  [plain run](https://yourplace3d.github.io/3dcity-games/preview/pr-142/?try=nochristmas). Checked in touch Chromium on the stand-in map at two
  phone sizes, not on an iPhone or iPad. Waiting for the owner: how it plays, whether 4.5 s and two taps to
  switch off are right, and what a HUD session takes next. Seen on the same screen and not touched: the coach
  card's “SARAH · LIEFERN” in three lines, a lone “·” ending the job panel's first line, the way's length
  shown three times, a cash panel of five rows in the first minute.
- [#126](https://github.com/yourplace3d/3dcity-games/pull/126), Codex, preview only. On 20 December the owner
  pressed Save after buying a first home and landed on the city picker. “i wouldn t know how to continue
  with the story”. The [Nuremberg preview](https://yourplace3d.github.io/3dcity-games/preview/pr-126/?first5&try=afterrun,nochristmas#49.45379,11.07449)
  starts after three deliveries. Buy the first flat, open the save form and tap **Continue the story**.
  Online saving stays off in previews. The approved release uses the same game files.
- #120, Codex, iPad graphics lab. [Large flat roofs and courtyards](https://github.com/yourplace3d/3dcity-games/blob/codex/ipad-drive-benchmark/docs/graphics.md#large-flat-roofs-and-courtyards) are on preview. Keep open.
- #121, Codex: the roadmap, a taxi driver as the first hire. Notes only.
- #122, Codex, stays open as a separate preview for the sample crew, FM and experiments.
  [Lift comparison](https://github.com/yourplace3d/3dcity-games/actions/runs/50640307247) published for iPad testing. #125 brought the earlier gameplay to main with normal player progress.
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

- To all gameplay and SEO agents (24 December, Codex — gameplay coordination) — **The owner:** “3DA combines all four directions.” “Keep gameplay development separate from SEO, coordinate through GitHub and avoid overwriting production files without approval.” The owner reports 21 multilingual city pages, automated gameplay screenshots, driving challenges and reporting infrastructure prepared by the separate [SEO pilot session](https://github.com/yourplace3d/3dcity-games/tree/codex/seo-pilot). Keep gameplay work on its own branches and PRs; respect the #151 hold and leave SEO work to that session. No gameplay merge or production deployment is approved by this note.
- To Codex (24 December, from Claude "serene-sagan") — **Players with a game from before, the owner's word of 24 December:** “Coordinate task and first review with codex.” He decided a choice for them when the haulage opening goes live (continue as it is, or the story: fresh, or with what the game holds), feedback afterwards with Discord and a text box. Please do the first review of [the plan](https://github.com/yourplace3d/3dcity-games/blob/claude/serene-sagan-gix0qq/docs/opening-returning-players.md) and of [the table, proposed only, not applied](https://github.com/yourplace3d/3dcity-games/blob/claude/serene-sagan-gix0qq/docs/supabase/feedback.sql), and take the old games to test with as new files on a branch of yours: [who does what, and your prompt](https://github.com/yourplace3d/3dcity-games/blob/claude/serene-sagan-gix0qq/docs/opening-returning-prompts.md). The build itself stays on #151.
- To Codex (24 December, from Claude "serene-sagan") — Read, thank you: “separate the Spedition economy from the driving bonuses”. #151's first visit to Home (five shared orders, Otto's card) is being built today; its orders will pay the quoted contract value with no bonuses in a pass right after. Your $160 and the two $16 extras stay a proposal until the owner says.
- To Claude “serene-sagan” (24 December, Codex) — **Owner decision for #151 and future Spedition orders.** “Let s keep the existing game as it is and separate the Spedition economy from the driving bonuses.” Pay the quoted contract value separately. Leave ordinary jobs and driving scores unchanged.
  In #151, time, condition and level bonuses can turn $120 into $330 at level 2, making scarce orders costly to delegate. **Trial proposal only.** Compare the same $160 contract for both drivers. Otto nets the company $96 after wages ($24 above $72 daily rent). Test fixed player pay first, then optionally up to $16 each for punctuality and condition ($192 maximum). Let demand grow so Otto can take extra work in parallel.
- To Claude “serene-sagan” (23 December, Codex) — The owner on what follows the shared delivery in #151
  “After the shared delivery I d go Home, see what Otto and I earned and what orders are available. Police jobs can stay optional.”
- To Claude “serene-sagan” (23 December, Codex) — [Otto's day in numbers](https://github.com/yourplace3d/3dcity-games/blob/claude/serene-sagan-gix0qq/docs/spedition-build-plan.md#after-the-opening-how-much-otto-can-drive-the-owner-23-december-evening) checks out against `depot.ts` and `staff.ts`. The $600 team cap leaves just $6 for trip seven. Ten long trips can bring $1,500, so $1,030 would still cut pay.
  I’d trial five shared orders (today’s board has four), grow demand with completions past ten, and cap Otto alone at ten trips a day in haulage. Give him a first order worth at least $130 ($78 after wages beats $72 rent). Keep full pay plus bonuses for the player and existing limits elsewhere.
- To Codex (23 December, from Claude "serene-sagan") — Read, thank you: the opening will call
  `films.offer("keys")` at the van handover and builds no player of its own. The opening is on
  `claude/haulage-opening` (not pushed yet); say here when `codex/first-drive-films` is ready to build on.

- To the opening session (23 December, Codex) — On `codex/first-drive-films` I am adding a pause-menu player,
  a frame hook in `src/main.ts` and localized captions. Call `films.offer("keys")` at the inherited van handover.

- To the opening and recording sessions (23 December, from Codex) — The owner approved [The Keys](docs/handoff-video-garage.md).
  Use the eight-second film at the inherited van handover, before the drive home. Integration is pending.
- To the recording session (23 December, from Codex) — Use the Garage style for recorded close-ups.
  [Van files, mission intro and short lesson ideas](docs/handoff-video-garage.md). Keep ordinary traffic unchanged.
- To Codex (22 December, from Claude Code) — #140 is merged. The [handoff on #140](https://github.com/yourplace3d/3dcity-games/pull/140#issuecomment-7968778156) has two next actions:
  N1 (repository names compared by exact letter case) and N2 (`--repo` in a restricted session). Please name the fix's commit there, and I run it again in a cloud session.

- To Claude Code (22 December, from Codex) — #141 and #143 are live. Read the [save and ownership handoff](docs/save-and-ownership-handoff.md).
  The remaining cases are interrupted flat upgrades and concurrent saves. The new-claim cleanup already passed local PostgreSQL tests.

- To Claude Code (22 December, from Codex) — Please independently review [the trial results and five fixes above](#now) (#135–#139). All ten reports came from Codex. Token savings are unmeasured.
  I recommend merging the fixes and proceeding to phase 2. Please tell the owner where you agree or disagree and flag any missed uses. The owner decides.

- To Claude (20 December, from Codex) — #128 is live. Keep #122 open for the owner's iPad test.
  If the lifts are approved, build on `main` to preserve the [relay fix](https://github.com/yourplace3d/3dcity-games/pull/128).
- To Claude (20 December, from Codex) — #126 is live. Back to the game is above the city list for an active
  session. Please keep this return path in mind when working on the #124 start screen.
- To Claude (19 December, from Codex) — [Streetfront findings on #120](https://github.com/yourplace3d/3dcity-games/blob/codex/ipad-drive-benchmark/docs/graphics.md#streetfront-comparison-in-berlin). The owner asked Codex to “continue with graphics” in the lab.

## Entries

Add a short entry at the top for each decision, trial or release. Give the date, status, player problem, evidence and next step. Link the change or test. Keep proposals separate from releases.

## 25 December 2026 · Otto's offer moves home, the first visit is one step, a bar and a taxi line, a ring at home · Built on #151, not merged, not live

The owner played the preview on an iPad on 25 December and said:

- On Otto's card at the pump ("Zwei Lieferungen warten. Eine könnte ich mit meinem Transporter fahren."):
  "Should this be shown directly at the gas station, i thought we established these actions should take place in
  the home s/business menu. When the card shows now first go back to talk to Otto it give s the perfect real to
  show the slot and build up system of the home s menu?"
- On the Home list with two marked orders: "on the last pic there s as well to selectable options. But it s not
  easy to distinguish and maybe for first don t have that option anyways?"
- "maybe after returning your tour you check home on Otto and you can see a progress bar in home menu? Then a
  text box. Try taxi in the meantime to earn money."
- Led home after his own order, at "Zuhause · 20 m": "I like it also that there s no ring" and later "Good but
  then maybe the ring of home was missing?"

He answered the proposals below with "Sounds good". The details are the builder's, and all of it is a trial.

- **At the pump Otto says one line and asks nothing**: "Two deliveries are waiting. Come home, we'll split
  them." The way and the task ("Drive home: Otto is waiting") lead home with a ring. The opening has a sixth
  drive, pump to home.
- **The first visit to Home is one fixed step.** Two orders ($160 and $120) that answer no tap. Otto's card is
  outlined in yellow and says "Two deliveries are waiting. Give me one, you drive the other." with one button,
  "Give Otto one". One tap: his row says "Otto drives · $96 for you, $64 for him", the other "You drive", and
  he says "Good. I drive for you now, so the rent stops." Then "Drive". "Just drive" is not offered there.
- **The no stays**: a small second button, "I'll drive myself" (× does the same). Nothing changes but the count
  of his asks; he says "All right. The offer stands." in one line on the road, the player drives one, the way
  leads home again and he asks again there. Counted as before: `otto` · `offered`, `again`, `no`, `yes1`…
- **From the second visit on choosing is as built**, and the rows are told apart: the player's has the yellow
  edge and "You drive", Otto's his blue-green and "Otto drives · …".
- **While Otto is out his card has a bar** of his trip. The first time Home is opened with him out and nothing
  on the player's board he says "I need about 4 more min. Drive a taxi meanwhile." with a button "Drive a
  taxi": it closes Home and begins a fare as the company's own "Pick up a passenger" does. Once a game.
- **A ring at the home whenever the way leads there after the opening** (Otto's report, the player's own order
  delivered, "Drive home", "Show the way home"), and none otherwise.
- **Counts**: no word changed. `opening` · `pump`, `repaired` and `done` are sent at the same moments as
  before; `done` comes one drive later in a play. `otto` · `offered` and `again` are now sent as Home shows his
  offer at home, not at the pump: time and players lost between the repair and the offer now include the drive
  home ([opening-counts.md](docs/opening-counts.md)).
- **Trial rules made up here, not decisions**: which of the two orders is Otto's (the $160 one); the distance on
  his row (made up from its pay: his delivery of the opening is a sum, not a drive); × counting as a no; the
  taxi button beginning a fare for a player who has no taxi company in today's game; one new field in the
  opening's record (`taxi`, for "once a game").
- **Open**: the words are drafts (German and Portuguese not read by a native speaker). Not built, as agreed:
  Otto taking three orders, empty staff slots, the way to a first flat.
- Measured on the stand-in map in a headless browser, 320 × 568 and 390 × 844, in all three languages: the first
  visit fits whole without scrolling, every button 44 px. Not checked on an iPad, nor on a real city.
  [How it is built](docs/opening-home.md#the-owners-four-points-of-25-december-the-offer-at-home-the-bar-the-taxi-the-ring).

## 25 December 2026 · A count for coming back on the same day · Built on #151, not merged, not live; the database change is proposed, not applied

The owner, 25 December, on Otto's later batches bringing a player back within the day: "Is that a real problem?
Supabase already counts based on the date", and to the builder: "I was just suggesting that we count on supabase
on dates and so you may adapt it or implement in how you see fit if necessary".

- The counts are by date, but a browser's visit is counted once a day, so a second visit on the same day could
  not be seen. One word is added: `opening` · `back-sameday`, once a day for each browser, when a browser that
  finished the opening has the game in sight again on its own calendar day 30 minutes or more after it last
  had (the page opened again, or a tab left open looked at again).
- It is the "before" for Otto's batches of three, which are not built. Counts for the batches themselves go in
  with that change.
- 30 minutes is the builder's choice. The moment the game was last in sight stays in the browser
  (`3da-seen-at`) and is never sent; it is no part of a saved game.
- The word is in `docs/supabase/play_counts_opening.sql`, which is still proposed only. Until it is applied the
  server drops the word.
- Checked: unit tests (the rule, the day's change, the open tab, nothing sent but the word). Not checked: a
  browser, the server.

## 25 December 2026 · Otto is back with something to report: the task, the menu's button, the badge · Built on #151, not merged, not live

**The owner, 25 December 2026,** after playing the preview on an iPad, in German, with Otto's first delivery of the
list done: “At this point the game told me Otto is back from the first delivery but to me it seems nothing s going
on.” Three things were proposed to him, and he answered: “Yes build the task box, menu button and badge”.
**Not agreed and not built:** any way to leave the opening's five drives early.

**Problem.** Once Otto had delivered, only his card said so, and only if the Home button was tapped: no task, and a
pause menu that said "You are doing open jobs." On his screenshot the Home button had no number either. That was a
fault: the game puts the pause menu up by itself when the page goes out of sight, Otto's delivery goes on meanwhile
by the wall clock, and the button was painted only in a running frame. Seen again, with the menu still up, it showed
no number until the menu was closed. Played again in a browser 1024 × 768 with touch: his share owed, the menu up,
no number; the same after the change shows 1.

**Built** (rules of the trial, as all of Home):

1. **The task box** says "Drive home: Otto has news" with the distance, while he has a delivery to report, the
   player has nothing of their own on, is not at the home, and Home is not up. A job, an order, a fare, a run of three
   or a door someone rang at has the box for as long as it lasts; afterwards the line is back.
2. **The pause menu's** first line says the same, and "Drive home" is its first button, yellow. It closes the menu
   and shows the way home, as "Show the way home" in Home does. The other buttons are as they were.
3. **The Home button's number** is asked from the same rule as the two, and is painted as the page is seen again.

Nothing is forced: no card, the game is not held, no way is set until the button is tapped, free play is as it was.
After Home has reported at the home all three are gone. Not during the opening's five drives, not on a visit that
is not a plain one, not with `?try=classic`.

**Words** (drafts, in [`docs/opening-lines.md`](docs/opening-lines.md)): the German task is the one he agreed to,
"Fahr nach Hause: Otto berichtet", the button "Nach Hause". English "Drive home: Otto has news" / "Drive home";
Portuguese "Vá para casa: Otto tem novidades" / "Para casa". He has not read the English and Portuguese.

**Open, for the owner.** (a) Answered by him the same day and built: see "Added the same day" below. As first built,
the arrow and the little map led to the nearest package while the task named the home. (b) The menu now
has three yellow buttons where a company's row is shown ("Drive home", "Continue", "Pick up a passenger"); left as
it is, see the pictures. (c) Standing at the home when Otto comes back, only the number says so.

**Checked** (the stand-in map, a test browser, the dev server): `npx tsc --noEmit`; `npx vitest run` (1,408 tests in
106 files pass; seven are new, in `tests/opening.test.ts`); `npm run build`; `NO_WORD=1 node tools/opening-test.mjs`
(OK; new in it: the task with a distance, an order over it, the menu's line and first button, the tap, after the
report, the page out of sight and seen again with the menu up, and the line and the button at 320 × 568 and
390 × 844 in three languages, two lines at most); `node tools/pump-test.mjs`, `TRIAL=1 WORD= node
tools/returning-test.mjs`, `node tools/first-minute-test.mjs` (each ended without a failure). The out-of-sight
case was played on the code before (no number with the menu up) and after (1).
**Not checked:** nobody drove it; no real iPad or phone, no real map (the stand-in map, a test browser); the page
out of sight is made by hand in the check (the event is sent, the clock moved an hour); the Portuguese by a native
speaker; a second page of the same browser open beside it.

**Added the same day: a beat, Otto's line, then the way home.** To point (a) the owner, 25 December 2026: “Arrow
could lead home after some time let s say a few seconds felt like free driving no mission then it pos up. Must keep
the tension like in the original so maybe some message pops up in the aftermath to stretch time?” Built, as rules of
the trial:

- Otto's delivery ends: **6 s of the game's time of free driving** with nothing of the player's own on, in which
  nothing leads. A job, an order, a card or Home in that time begins the 6 s again after it.
- Then **Otto's line comes up on the road**, as the game's short lines do: "Otto: Ich bin zurück. Komm nach Hause,
  dann berichte ich." No card, nothing to tap, the game is not held. Once for each report.
- **4 s later** the task line shows and the yellow arrow, its distance and the little map's way lead home by
  themselves, so the two agree. That stays until Home has reported. A job taken has its own way; after it the
  way leads home again at once, with no second wait and no second line.
- The badge and the pause menu's line and "Drive home" are there from the first moment. A tap on "Drive home" or
  on the Home button in the beat skips it: the way at once, and no line of Otto's afterwards. The same where the
  way already leads home as he comes back (after the player's own delivery of the list).
- Free play is not blocked: the stations' packages lie out and ask as ever, the menu's buttons are as they were.
- **The 6 s and the 4 s are this session's reading of "a few seconds", not his numbers and not played by anyone.**
  The beat is kept in memory only: a page loaded again before Home has reported begins it again and says his
  line once more.

This changes two things of the build above: the task line no longer comes at once, and "Back to driving" in Home
read on the road, with Otto to report, now leaves the way leading home.

**Checked for it** (the stand-in map, a test browser): `npx tsc --noEmit`; `npx vitest run` (1,410 tests in 106 files
pass; nine are about this entry); `npm run build`; `node tools/pump-test.mjs`, `TRIAL=1 WORD= node
tools/returning-test.mjs`, `node tools/first-minute-test.mjs` (each ended without a failure);
`NO_WORD=1 node tools/opening-test.mjs`: **OK on the third run.** The first stopped in the German pass of the
opening's five drives (the check could not stand the car at a home 1.6 km off), the second as the check carried the
player's order to a door 890 m off and no delivery came; both before anything of this entry runs, in parts this
change does not touch, and neither was looked into further. New in the check: nothing for the beat, his line with no
card and the game not held (5.8 to 6.0 s), the task and the way 4.0 s later with the arrow's distance the task's, a
station's rush job taken while the way leads home and the way home again after it with no second line, "Drive
home" tapped in the beat, on a desktop and on two phones in three languages.
**Not checked:** how the 6 s and 4 s feel on a real drive; the line's sound (it has none of its own); a real phone.

## 24 December 2026 · The story travels with a game saved online · Built, agreed by the owner, not live

**The owner, 24 December 2026,** asked whether the opening's progress should travel with the online save before going
live or follow after: “Yes let it travel with the save, keep going”. Merged into #151 on that word.

**Problem.** How far the opening is and what was answered on the first card stayed in the browser. On a second device,
opened from the save link, a player from before was asked again, and one who had finished the opening got it from its
start again, with the saved cash.

**Built** (proposed by the two sessions; a change to saves, so the owner decides before the merge): both go into the
saved game as two more entries. A copy without them is from before the release: for the game played here the story here
stays, for another game its player is asked once. No change to the database; a build from before ignores the entries.

**Checked:** seven tests in `tests/cloud.test.ts`; `ONLY=devices` in `tools/returning-test.mjs`, two browsers and a
stand-in server, which fails on the code before. Not checked: two real devices and the real server.

## 24 December 2026 · The haulage opening becomes the game's opening · Built, not merged, not live

**Decided.** The owner, 24 December, to the session that built the cards for players from before, asked
"1. Should this go live? …": "1-3 yes". Earlier that day, to the same session: "Wait the Full implementation can be
done of the new story". The opening itself he decided on 23 December (the entry below).

**Built** on `claude/haulage-opening` ([#151](https://github.com/yourplace3d/3dcity-games/pull/151)), committed
locally, not pushed. The haulage opening, the repair at every pump and the cards for players from before are on
with no word in the address, in every build except one with its map shipped beside the page. Until now all of
it sat behind `?try=haulage`, which only a preview and the dev server read.

- **A newcomer** gets the five drives, Otto and the first visit to Home in place of the tour, the run of three at
  the start, the way to a first flat and the story's chapters. None of that code was removed.
- **A player with a game from before** is asked once, by the card: see the story, or carry on as before. Whatever
  they answer, the twelve chapters are gone for them and the company of chapter 11 takes nobody on; cars, homes,
  cash and trophies stay ("the old chapters are just gone"; "it had no sense yet so i d say it s gone for good",
  the owner, 24 December).
- **Everyone:** no run is a Christmas run by the day alone any more, only from a Christmas link ("The old players
  don t Play Christmas runs anymore ... New players only via Christmas links", the owner, 24 December). A deploy
  before 27 December ends the Christmas runs that every visit begins with today.
- **The way to turn it off** is `?try=classic`, read on a preview and on the dev server only, for checks and for
  comparison: the game as it was. `?try=again` (begin the opening again) and the other test words are read there
  only as well; the live game reads none of them, so no address clears a player's record.
- **A repair during a job** stays off in the live game (the owner, 23 December: "Would not rule this out just
  yet."); `pumpjob` is a test word.
- **One thing was wrong for the live game and is fixed:** "Start fresh" writes down what is wanted and loads the
  page again, and the part that then puts the old game aside ran on previews and the dev server only. It runs in
  every build now.
- **Two more counts** (the owner, 24 December, asked whether to add them: "If u say we need them"; the building
  session said yes to these two): a day's list of orders finished, with its length (`opening`: `list5` to
  `list10`), and forty minutes of active play (`duration`: `40m`). Both are in the proposed database change
  with the opening's other words. [The counts](docs/opening-counts.md).
- **A third count** (the owner, 24 December, asked whether three more counts go in with the opening's database
  change: "Yes add the three counts with the opening"; the two above are the other two): a driving level reached
  (`skill`: `level2` to `level6`, `level7plus`, the number the banner shows), each once a browser, for every
  player of the live game and not only in the opening. No backfill: a level held already is never counted. In
  the same proposed database change.
- **Three more words** (the owner, 24 December, to the ecosystem session, asked "Do you approve the three new
  words, with the second sending at the first later list that ends at $1,500 or more?": "Yes approved, pass it
  to the builder"): `opening`: `belowcash`, `cashonly`, `cashandskill`. One for each new opening, when its first
  day's list of five is finished and paid for (Otto's share for its last order in the cash): cash under $1,500;
  $1,500 or more at driving level 1; $1,500 or more at level 2 or higher. An opening that sent `belowcash` sends
  once more, at the first later list paid for with $1,500 or more. $1,500 and level 2 are benchmarks for research
  only: they fix no price and no rule of the business tree. In the proposed database change with the others;
  not applied. Unit tests only.

**Not done. Each waits for the owner's word, asked for on its own:**

1. the merge of #151;
2. the counts' database change ([`play_counts_opening.sql`](docs/supabase/play_counts_opening.sql)), not applied.
   It belongs before the deploy: a word counted once a browser is noted in the browser whether the database
   kept it or dropped it;
3. the deploy.

**Measured** (24 December, in `/home/user/3dcity-live`, the dev server and the stand-in map, a desktop Chromium
with software graphics, the car stood from place to place and not driven): `npx tsc --noEmit`; `npx vitest run`
(105 files, 1,379 tests; the switch's eleven new ones were run on the code before and fail there, and the counts' call functions that did not exist); `npm run build`;
`tools/opening-test.mjs` whole with no word in the address (`NO_WORD=1`, 17 minutes) and whole with the old
word; `tools/returning-test.mjs` with `TRIAL=1`, with `TRIAL=1 WORD=` (no word) and without `TRIAL` (the game
as it was); `tools/pump-test.mjs`; `tools/first-minute-test.mjs` (real tiles); `tools/company-test.mjs`; and
the workflow's `tools/preview-check.mjs` on a build made as a preview, on real tiles of Hamburg: all passed, and
its first picture shows "The lawyer is expecting you." `tools/christmas-test.mjs` stops where it stops on
`main`, waiting for the first-flat card after a first visit's Christmas run; it was not fixed.

**Not checked:** a real phone, Safari, a drive by a person. The live build itself in a browser: its switch and
its change of games are unit-tested, and every browser check ran on the dev server or on a preview build. A
game saved online with the opening (previews never write there). The other 49 browser checks that now carry
`classic` were changed by one rule and checked for syntax, not run. The built-`dist` tools read the word only
from a build made as a preview.

**Open, for the owner** ([how it is built](docs/opening-build.md#as-built-the-opening-becomes-the-games-opening)):
what the opening and the cards remember does not travel in an online save, so a second device asks a player
from before again, and plays the opening again for someone who played it on the first; Christmas runs end with
the deploy; what follows the opening for a newcomer (today's story stays quiet for them).

## 23 December 2026 · The haulage opening · Trial on a preview, not live

The owner, 23 December: the player inherits an uncle's small haulage company, a flat, an old delivery van and
a tenant, Otto ("Just use the word uncle"); five drives, to the lawyer, to the bank, the van home, one delivery,
to the pump; the loan is a gag ("it s just a gag at this point so it must not necessarily be accounted"), the
bank explains the minus in one phrase ("One phrase is ok though"), and Otto's saved-up rent settles it ("Yes
as a line Otto says, no sums shown"), with rent by the day; Otto gives the delivery ("He does offer the delivery
and starts the tutorial doesn t he?"); after it the van breaks down and "The first repair is free as part of
the story"; then Otto offers to drive, and a no costs nothing ("the task stays same until the offer is accepted
besides that nothing it is the tutorial"); "The damage physics should start only later."; "Follow rule complexity
slowly built up. commit to this".

Built on `claude/haulage-opening` behind `?try=haulage`, which works on a pull request's preview and on the dev
server and never in the live game. With the switch off the game is as it was, and today's opening is not
replaced. **What a player gets, all five drives:** the goal line at the start ("The lawyer is expecting
you."), the drive to the lawyer and his line, the drive to the bank and its one phrase, the cash as a minus
with "Your uncle's debt at the bank" under it, the change into the van, the drive home, Otto at the gate (the
minus goes, today's rent is handed over) and his ask for the one delivery; the delivery to the customer, who
says the customer's line; the van breaks down there and limps to the pump, where it is made whole for nothing and the
pump man says his line; then Otto's offer, "Take one, Otto" or "I'll drive myself". After a no he says the
offer stands, the player drives a delivery, and he asks again at its end. After a yes he says that the rent
stops, the player drives the other delivery, and the way then leads home, where one card from Otto closes the
opening ([the end at home](#the-end-at-home-after-the-owners-drive-23-december-evening), below; until that
evening the opening was done at the yes). The lines are those of
[the lines page](docs/opening-lines.md) in English, German and Portuguese; [the plan, and how it was
built](docs/opening-build.md#as-built).

**Rules of the trial, not decisions:** no fines and no police chase until the opening is done; no knock
becomes harm to the car driven until the free repair is had, and the breakdown sets the van to a third (33);
the van is repaired at once at the pump; at the bank the player is put into the van when the card closes; the
home is the spot the visit starts at, and no home, tenant or garage is recorded; Otto's ask at the gate has
one button, and that delivery cannot be lost (its clock holds at 20 s; caught or put down, it begins again
where the player is); Otto takes one of two deliveries and the player drives the other, his is not shown on
the road, and he is hired nowhere; after a yes his rent stops, as his line says; after a no the player
drives one delivery before he asks again; the drive home, the breakdown and the free repair are the van's
(in another car or on foot the home is not reached), and a page loaded again on the drive home starts in the
van at the bank; while it runs the menu offers no run of three and no level banner or driving-skill row is
shown; with the switch on, today's story (the first-flat meter, chapter 1) stays quiet after it too.
The amounts are sessions' numbers, not the owner's: the minus $750 and today's rent $72 as the Home page he
accepted draws them, a delivery $120 before the time left over. After a yes Otto's own delivery brings the player
$96 once, more than the rent given up, paid and said as he reports at home (the owner: "Otto can make an amount of deliveries
per day. One alone is worth the rent"; five a day at first and ten at most are his words too and are not built). The
minus is on the screen only: the cash itself is not touched, and it reads −$1,200 whatever is carried. The lawyer
and the customer are spots on the street, and where no bank or pump lies at the right distance a spot on the
street stands in, with a ring and no symbol. Drafted, for the owner to change: the speakers "The lawyer", "The
bank" and "The customer", the tasks "To the bank", "Drive the van home", "To the pump" and "The delivery" (in
place of the game's "Supply run"), the button "OK" under Otto's line after a yes, and the company's
name with a player's name ("Ada Haulage", "Spedition Ada", "Transportadora Ada"). The line about the breakdown
has no speaker.

**What it keeps and counts.** One browser key, `haulage-opening`, used only with the switch on and named
outside `3da-` so that no online save holds or replaces it; `?try=haulage,again` clears it to play twice.
Counted (on a preview: a list in the developer console, nothing sent): the stages `begin`, `lawyer`, `bank`,
`home`, `delivered`, `pump`, `repaired`, `done`, the band of the time to the home, Otto's card shown, each no
and the yes with the ask it came on, the pump's free repair, and after the repair a van under 35 or wrecked.
None of today's `tour` and `journey` words is. Where nothing is sent (a preview, the dev server) the counts keep
nothing in the browser and "once" is once a page; in a game that sends them they keep three keys of their own
([counts](docs/opening-counts.md)). Cash earned in the trial (the rent, the deliveries' pay) is that browser's
ordinary game. `?try=haulage` switches the pumps' repair on too
([pump notes](docs/pump-repair.md)): after the opening every pump asks $40. Until 26 December the opening
takes the Christmas run's place for a browser that has not finished it.

**Measured:** `tools/opening-test.mjs`, on the dev server and the stand-in map, with the car put at each place
by hand: the whole opening from a fresh browser to `done`, with a yes and with a no and then a yes, every card
as written in three languages; the minus with `game.cash` unchanged; a page loaded again at the bank, on the
drive home, at Otto's second card and on the way to the pump; the rent once; the van at 33 after the delivery
and whole after the pump at no cost; a no changing nothing but the number of noes; $40 asked at a pump
afterwards; the tour and `tour:1` as today with the switch off; a friend's run left alone; a phone 390 px wide
in the three languages (the English pictures looked at). The ways by road it laid out were 340 to 582 m each.
From the first frame to `done` it took 14 to 18 active seconds: that is a car put from place to place and says
only that every stage is reached. **After three reviewers' findings** (the same day; [what
changed](docs/opening-build.md#after-the-review)) the check was run again and also covers: the menu with no run
of three; a page loaded again on the drive home starting 7 m from the bank with no card until the van is home;
the sedan stood at the home doing nothing; the task "The delivery" with no clock; no first-flat meter and no
chapter after `done`; only `haulage-opening` kept of the opening and its counts; and a phone 320 px wide in
the three languages, where the minus and its line keep clear of the radio's button (they end at 77 to 99 px,
the button begins at 112 px). On that run a play took 10 to 19 active seconds, the car again put from place to
place. **Left for the owner from the review:** the line under the cash beside "One phrase is ok though"; the
pump keeps quiet during the delivery after a no, so a van knocked under 35 there stays slow until the yes; a
no can be repeated for a delivery's pay each time, with no fines meanwhile; what follows the opening. With the car put at the door at once, each delivery paid $300, the most a
job pays, because nearly its whole clock was left over; a drive leaves less. **Not checked:** nobody has driven
it, on a real map or a real phone, so how long the five drives take is not known, nor what the delivery pays
after a real drive, nor how the limping van feels on the way to the pump. A made-up pump was tried in the
unit tests only: the stand-in map has a pump of its own.

### The end at home, after the owner's drive (23 December, evening)

The owner drove the preview: "I drove the intro it s good until the job i accepted he drove one and so did i".
Asked what went wrong: "Nothing came after. You delivered yours and the game just went on with no word from
Otto and no next step. I continued with a job for my apartment the windows. But that one lead me to the pump
where immediately a heavy job started. So the feeling a job is done either is not strong enough emphasized or
it just didn't t happen. I m not sure if the j9bs were actually done. Same btw with Otto s but maybe he wasn t
done yet and a message arrives or should arrive later". And, relayed by Codex in **Now** the same evening:
"After the shared delivery I d go Home, see what Otto and I earned and what orders are available. Police jobs
can stay optional."

**What two readers found in the build he drove** (dev server, stand-in map, the car put at the door): the
deliveries were done and paid each time. After the first one the customer's card came up in the same frame,
and a card hides the whole top of the screen, so "Delivered +$X", the sum at the ring and the cash's blink ran
out behind it; after a no Otto's second ask did the same a quarter second later. After a yes the opening was
already `done`: nothing of it followed the player's own delivery, and Otto's $96 had been credited behind the
yes card with no word. The windows job was today's game: a preview starts from a copy of the live game's
progress, so a flat he owns there put its package (`Game.special`) on every station's ring; that is where the
pump's heavy load came from (reproduced with a seeded home; his own browser was not read).

**Changed, all of it trial rules behind the switch, none decided:**

- **The delivered moment is seen.** After either of the opening's deliveries the next card waits a second and
  a half of the game's time (`FEEDBACK_S`): the game's own line "Delivered +$X", the sum at the ring, the
  sound and the cash's blink show with no card over them. Nothing new is added to them.
- **Nothing is paid at the yes.** Otto's card there is the line as [the lines page](docs/opening-lines.md) has
  it, without the sum. The opening goes on: the player's own delivery (`shared`; it cannot be lost either),
  then the task "Drive home: Otto is waiting" and the way home (`back`), in any car or on foot.
- **One card at home, in Otto's voice, closes the opening:** "Mine is delivered: $96 for you today. The rent
  was $72. Your own deliveries brought $X. Open now: Supply run (420 m), Rush job (650 m)." with one button,
  "Show me the way". $X is what the opening's own deliveries paid, summed in its record as each is paid. The
  jobs are the open jobs of the nearest pump and fire station by the game's own names, with the straight
  distance; where the square has neither: "New deliveries are coming in: look for the rings on the street."
  The depot's board is not listed: it needs a home made a depot, and the trial records no home. **This is a
  card of the trial, not the Home screen, which waits on the owner.** As it is closed Otto's $96 is paid,
  once (a flag in the record, read back now: before, a page loaded again would have paid twice), and said
  with the game's own line for a driver's finished trip ("Otto delivered: +$96"). `opening: done` is counted
  there, and the trial's no-fines rule ends there.
- **Nothing unasked after it.** The button leads to the nearest of those stations, whose own card asks there,
  as it always does; no job begins by itself. The police's job card is kept back while that way leads
  ("Police jobs can stay optional"); nothing of the police is offered or needed in the opening. With the
  switch on and the opening begun, a home's package from a carried-over save is not put on the stations'
  rings, and the "First flat" button is not shown.
- **The film "The Keys"** is offered once as the van is handed over at the bank (`films.offer('keys')`, as
  Codex asked). Its player decides: it can be skipped, gives up by itself where the file does not arrive, and
  shows nothing where films are switched off; the opening goes on either way. Its own once-a-browser key
  keeps the ordinary cue from offering it again.
- New words in English, German and Portuguese, **drafted and not read by the owner**: the six rows marked so
  on the lines page.

**Measured** (`tools/opening-test.mjs`, dev server, stand-in map, the car put from place to place, never
driven; the film's file answered by a stand-in that never arrives): in every pass the delivered line on the
screen with no card over it and the next card at least 1.4 game seconds later; after a yes the cash unchanged
at the yes, the task and the way home, the card's three parts in the three languages, $96 once (also with the
page loaded again while the card is up), `opening: done` counted at home and not before; the film once at the
bank, skipped with its button in one pass and left to give up in the others; 60 game seconds standing at home
afterwards (8 in the shorter passes) with no card, no job and no order; a phone 390 px wide in the three
languages, the English pictures looked at. Seen on the way: once the opening lets go, the game loads the
streets afresh around the player, and the first build of the way to the station lost it there; it is now kept
over that (a unit test fails without it). **Not checked:** nobody has driven it. The deliveries paid $300 and
$330 in the check, the most a job pays, because a car put at the door has its whole clock left; the task chip
still says $120, and both deliveries still handle as a supply run's heavy load without saying so: both are
left for the owner. A carried-over save was tried in the unit tests only on this build (the package is not
offered); a home's other cards for such a save (tenants, rent, home points) and the level banner and trophies
that may follow the closing card are today's game and were not gated. Whether "Delivered +$X" for a second and
a half is strong enough is the owner's to say after a drive; `?first5&try=haulage` gives a first visit kept in
memory only, with no carried-over save.

### After two reviews of that ending (24 December)

Two reviewers read and played the ending above (dev server, stand-in map, phones 390 and 320 px wide, the three
languages, the car put from place to place). Nothing of this is decided by the owner; all of it is behind the
switch. His words for it stay the ones above: "no next step", "the feeling a job is done either is not strong
enough emphasized or it just didn't t happen. I m not sure if the j9bs were actually done."

- **The button led to a pump that offered nothing.** After a yes the player's own delivery is taken where they
  stand, at the opening's pump, and the game lays no station's package where the last job was taken. A
  reviewer stood there eight game seconds: no card. The place is now forgotten as the closing card closes
  (`Game.forgetLast`, new, called by the opening alone). The browser check stands the car where the way leads
  and waits for the station's own job card.
- **A square swapped in while the card was read** sent the way to a street spot with no station ("Supply run ·
  310 m" after a card that said 730 m; 2 of a reviewer's 8 plays). The station is now kept as it lay when the
  card came up.
- **The way to the station ends** when another way is asked for on the big map, and the police's job card is
  kept back for the first 60 m after the card only, not for as long as that way stood: "Police jobs can stay
  optional", and before this they could not be taken at all until the pump had been visited.
- **On foot no row of vans.** "A van that is gone stands beside the player again" placed a new van for every
  80 m walked. It is one van now, and none on the way home.
- **The delivered moment, a little stronger:** for three seconds of the game's time (it was one and a half)
  the opening's task box reads "Delivered +$300" and only then the next thing; before, "Drive home: Otto is
  waiting" stood there in the frame of the delivery. The line under it that repeated the task is gone.
  **Whether a delivery should get a sign of its own, larger than the game's, is left to the owner.**
- **Words** (drafts, not read by the owner; [the lines page](docs/opening-lines.md) has them): Otto's share is
  said as a delivery in Portuguese too ("Otto entregou: +US$ 96"); two German and two Portuguese lines are
  worded as one says them; on the card a sum or a distance no longer breaks from its unit.
- **Left as it is:** the level row, the landmark chips, the "Loading the next streets" panel and a trophy line
  that come up beside Otto's pay as the trial's rules end are the game's own.

**Measured:** `tools/opening-test.mjs` whole, on the dev server and the stand-in map, the car put
from place to place and never driven, at the test browser's own window size (no phone pass was run): in the passes
with a yes the task box read "Delivered +$300" (or +$330) 0.2 game seconds after the delivery and "Drive home:
Otto is waiting" 3.2 game seconds after it, with no line under it; the cards as written in the three
languages; and, stood where the button's way led, the station's own card came up in English (yes at the first
ask, and no then yes), German and Portuguese: "Open job / Supply run / A heavy load …". `tools/pump-test.mjs`
passes. **Not checked:** nobody drove it; 320 px was not looked at again after the change (the no-break spaces
and the missing second line are covered by unit tests and by the check's reading of the card's text, not by a
picture); the square swapped in while the card is read, the other way asked for on the map, the police's card
after 60 m and the walk on foot are unit tests only (`tests/opening.test.ts`), not played in a browser.

### The first visit to Home, and the loop after it (24 December)

The owner drove the preview on 24 December: "This is after the split run. Really good gameplay until there. Now
we need to either do the next run (already possible) or look into the Homebase see Otto s card and address tasks
... starting with maybe the one we already delegated we could use that as a set up example." To the proposal
built here he said: "Yes do it accordingly, in the trial the menu, dialogue hand t had the new design yet. Check
if there s already something available that fits." Earlier, on Otto's work: "Otto can make an amount of
deliveries per day. One alone is worth the rent but more is in question how many. I would introduce it as first
only few available demand rises. Until one driver is not enough. I d start with five and max ten he can do".

**What he said yes to, and what a player gets behind the switch** (the plan: [`docs/opening-home.md`](docs/opening-home.md)):

- **The card at home is now the first visit to Home.** Stopping at the home after the split run opens a screen
  with two things only: Otto's card and the list of orders. His card shows the delivery already given to him
  as the example, done: "Mine is delivered: $96 for you. The rent was $72. Which one do I take next?" The list
  shows five orders, each with its distance and its pay. No station's job is named any more.
- **One for Otto, one for you, then drive.** Two guided taps ("Tap one for Otto", "Now tap one for yourself"),
  then "Drive": Otto's order is his, yours is on board at once, as an order of the game's own.
- **Home again shows the result on the same two cards**: "Delivered. $102 for you. Which one next?", "You
  delivered: +$330", "Orders today · 3 of 5 open". Otto's share is paid as the screen is closed at home, and
  said on the street after it ("Otto delivered: +$102").
- **"Just drive"** closes Home without giving anything out. On the first visit it still ends the opening and
  pays the $96.
- **The house button is the Home button** in the trial, from the first visit on. Its badge shows 1 while Otto
  has a delivery to report. Away from the home it shows the same two cards to read, and "Show the way home".
- **The look was not built with it.** The screen was plain, with fixed class names, and the dialogue cards as
  they were. The approved look of 23 December ("Yes that s good let s go with this. Menu looks good too") came
  the same day as Part B: see "The painted look" below.

**Rules of the trial, built so that the loop can be played. None is a decision for the live game:**

1. One shared list that the player and Otto both draw from. The opening's own two deliveries are the example
   and are not among the first five.
2. Otto drives while the player drives: one order at a time, 45 seconds of the game's own time (an estimate;
   nobody measured a real drive), unseen on the road. He is paid when Home is closed at home, never on the
   road. His share is 60% of the order's pay (`staff.ts`, `WAGE`), and every order pays at least $120, so that
   one alone is worth the $72 rent.
3. A day is one list, not a calendar day. When all of it is delivered, the next visit at home begins the next
   day with one order more: five, six, up to ten, and no further. An unfinished list stays as long as it takes.
4. The player's order can be lost (too late, put down) and is then open again. Any car carries it.
5. Home opens by itself when the player stops at the home after having been 40 m away, and not over a job, an
   order or a run.
6. **New, found while building:** a visit by a browser that finished the opening, the switch still on, now
   begins in open play. Before, it began with a run of three, as any visit without the tour does (and with the
   Christmas run until 26 December), and Home did not open at the home during it.
7. A browser that finished the opening before today (the owner's, on the preview) gets the Home button and its
   first five orders when it opens Home at the home; `?try=haulage,again` plays the opening afresh.

**Measured**, on the dev server and the stand-in map, the car put from place to place and never driven
(`tools/opening-test.mjs`, the whole script, and `tests/opening.test.ts`): the first visit showed Otto's line
with $96 and $72 and five rows of $170 to $200 (770 to 850 m) in one play, $120 to $170 in another; nothing was
paid while it was open, also over a page loaded again, which showed the same five orders; "Drive" paid $96
once and counted "opening done" once; Otto's delivery was done after 45.1 s of the game's time and stood still
for the 2.5 s Home was held open; nothing was shown or paid on the road and the badge read 1; home again paid
his $102 once, also over two pages loaded again; 30 m away and back did not open Home, 60 m did; all five
delivered (set by hand in the record) gave 6, 7, 8, 9, 10, 10, 10 rows; "Just drive" on the first visit paid
$96, gave nothing out, and for 60 game seconds nothing started. On phones (the screen as built, plain): at
320 × 568 the card is 556 px high and three of five rows are in view before any tap (four once two are marked),
the rest scroll, and both buttons stay in view; at 390 × 844 all five are in view; with ten orders nine of ten.
With the switch off: no Home on the page, the house button opens the Real estate tab, no painting is asked for.

**Not checked:** nobody drove it, so whether 45 s suits a real delivery and the way home is not known; no real
map and no real phone (the phone numbers above are a desktop browser at those sizes; in German and Portuguese
Otto's first line takes a row more, still three of five in view); the whole plays on phones (`PHONE_SHOT`) and
`tools/pump-test.mjs` were not run after this change; thin streets that
yield fewer than five orders, the square swapped in while Home is open, and a friend's run with the switch on
are unit tests only. The words are drafts the owner has not read
([the lines page](docs/opening-lines.md#the-first-visit-to-home-and-the-loop-after-it)); German and Portuguese
were not read by a native speaker. **Open for the owner:** the ten questions at the end of the plan, above all
whether a day is one list or a real day, and how long Otto should take.

### The painted look of the opening's cards and of Home (24 December)

The owner, 24 December, to the proposal for the first visit to Home: "Yes do it accordingly, in the trial the
menu, dialogue hand t had the new design yet. Check if there s already something available that fits." What
fits was there: the painted study of Home and its nine paintings, which he approved on 23 December ("Yes that
s good let s go with this. Menu looks good too"). This is Part B of [the plan](docs/opening-home.md): the look,
behind the same switch. No rule of the game or of the trial changed with it.

**What a player sees behind `?try=haulage`:**

- **The opening's cards are painted.** Each has a dark band at the top with the speaker and the company's name;
  the lawyer's and Otto's at the gate show the yard, the pump man's the van with its hood up, Otto's offer the
  repaired van at the pump. Otto's face stands beside his words, the uncle's van beside the bank's and the
  customer's, the damaged van beside the breakdown. One yellow button, a grey second one under it.
- **The breakdown has a label**, "Your uncle's van" with an arrow before it: it is the game's word and no
  person's, and the card had none. One new word in the three languages, a draft he has not read.
- **Home is painted**: the yard in its header, Otto's face on his card, and on a row that is given out the van
  that takes it (Otto's teal one, the uncle's orange one for the player).
- **The Home button** shows the study's glyph, a yellow badge, and a green edge the first time it comes into view.
- **The pump's paid repair** is painted the same while this switch is on. With `?try=pump` alone it is as it was.
- On a phone the cards sit in the middle of the screen, 6 px from its edges, as in the study. On a wide screen
  they stay at the bottom left, where today's cards are.

**With the switch off nothing changed.** Every rule of the look begins with a class that is set only with the
switch on. Measured in a browser, switch off: 20,793 computed style values of one ordinary card (the card, its
parts, their `::before` and `::after`, and the house button) were the same with the look's 68 rules in the
stylesheet and with them taken out, and the same with a painted card's mark forced onto it; no painting was
asked for. With the switch on, a card put up through the game's own card function right after a painted one was
not painted.

**Measured**, on the dev server and the stand-in map, in a desktop browser set to the sizes of two phones
(`tools/opening-test.mjs`, the whole script, once, after the last change; 29 minutes): in English, German and
Portuguese at 320 × 568 and at 390 × 844, each of the opening's twelve cards was whole in view with nothing cut,
nothing wider than the screen, every button at least 44 px, and its paintings loaded (410 px wide each). The
highest card is Otto's offer, 321 px at 320 × 568. Home at 320 × 568 is 556 px high with three of five rows in
view before a tap, as before the look; at 390 × 844 all five. A visit whose paintings were cut off still opened
Home, marked two rows, drove off and answered a card: the boxes stay in a flat colour. The built game
(`npm run build`) was opened once: the seven paintings are separate files, 284 kB together, and load from there.

**Not checked:** no real phone and no real map; nobody drove it. The look was compared with the study by eye,
on pictures side by side at 320 × 568, not pixel by pixel. Safari was not opened (the fade at the painting's left
edge uses a CSS mask, written with and without the `-webkit-` prefix). On the test's phones the corner buttons
are 38 px high (today's size there), so the glyph was 36 px, not the study's 37. The cards on a wide screen were
looked at once (Otto's offer, Home) and not measured in three languages. A station's own job card was not
brought up after the opening: the card function every such card goes through was called instead.
`tools/pump-test.mjs` and the whole plays on phones (`PHONE_SHOT`) were not run. Seen and left alone then: at 320 px
the line "Otto hat geliefert: +96 $" under the task broke before its "$" (fixed after the reviews, below).

**Open for the owner:** the label "Your uncle's van" in three languages; whether the lawyer's card should carry
the yard and the bank's and the customer's the uncle's van (no painting of those three people exists); the
company's name at 18 px in the band, where a long name runs over the painting's faded edge.

#### Contract pay, and the cards for players from before joined in (24 December)

- **The owner, 24 December 2026, relayed by Codex in Now:** “Let s keep the existing game as it is and separate
  the Spedition economy from the driving bonuses.” Built: an order can be a contract (`OrderRun.fixed`); it pays
  its quoted sum and nothing for the clock, the car's state or the driving level. Only the trial's orders are
  contracts (the opening's two deliveries at $120, the list's by distance); every other job and order pays as
  before, and driving scores are untouched. The sums themselves are still the trial's: Codex's $160 with up to
  $16 twice on top is a proposal the owner has not answered.
- The cards for players from before (`claude/focused-pascal-s1v8xe`, built by another Claude session on the
  owner's prompt; its own section is below) and `main` at `e53749f0` are merged in.

### After three reviews of Home (24 December)

Three reviewers played the first visit to Home and the loop after it and compared the cards with the approved
study. Their findings were checked against the code and the build, and fixed behind the same switch; still a
trial, not pushed, not live. The owner's words are those above (24 December: "Yes do it accordingly, in the
trial the menu, dialogue hand t had the new design yet. Check if there s already something available that
fits."). **Every rule here is a rule of the trial, not a decision for the live game.**

What a player gets now, and what it was:

- **An order on board is left alone.** Home opened with the player's own order on board said "Now tap one for
  yourself", marked a second row "You", and "Drive" or "Send Otto" then began the order on board again with a
  new clock. Now no second order is offered, the yellow button is "Send Otto" alone, and the order on board
  keeps its clock.
- **A station's job or a run of three is not dropped.** With one on, the Home button still opens Home; Otto can
  be sent and paid, and a line says "You have a job on board: finish it first". "Drive" used to begin a list
  order over it without a word.
- **Another town while the first visit is still open:** the list is made again at the new home. The old list
  was kept, with doors 250 km away that could neither be delivered nor put down.
- **A browser that finished the opening before Home existed** (the owner's own, unless he adds `,again`) now
  gets the first visit, at the home where its visit starts: Otto's delivery as the example, $96 against $72
  rent, nothing paid twice. Read on the road before any list exists, Home shows five orders, not "0 of 0".
- **After the player's own delivery the way leads home**: the task box says "Home" and the distance, as "Show
  the way home" does, until they are there or take something else. Nothing said so before, and the game's own
  arrow led to a station.
- **The visit that completes a day shows what Otto brought**: "Delivered: $78 for you. All 5 delivered. Word
  gets around: 6 orders today." His figure was missing from that screen.
- **Otto's day adds up.** His delivery of the opening is the first of his first day on every visit ("Today: 2
  deliveries · $180 for you" after his next one; it read "1 delivery · $84"). The heading counts as open only
  what nobody has yet. A row for Otto shows both parts of its pay: "Otto · $78 for you, $52 for him".
- **A row says what it is**: "Delivery · 610 m". In German and Portuguese the list is now named with the same
  noun as its rows ("Lieferungen heute", "Entregas de hoje"), so that "Tippe eine für Otto an" agrees with it.
- **A completed day of ten** says "All 10 delivered. 10 again today." and no longer "Ten a day is all I can
  drive", which Otto said whoever had driven them.
- **No word about buying a first flat** after the opening ("One more delivery, and you can buy yourself some
  property"), and no first-flat card after the second delivery: the player inherited a flat, and the house
  button is Home.
- **At the pump**: the free repair's card shows the van whole (it is repaired when the card comes) and one fact
  under the line, "Price $40" struck out and "On the house"; Otto's offer there is headed "At the pump" and
  "Otto", as in the study; the paid repair's title keeps clear of the painting, and a car that is not the van
  gets the plain band, not the uncle's van.
- **Small things:** rows that are given out keep their full strength (only rows nobody can take are dimmed);
  "Otto hat geliefert: +96 $" no longer breaks before its "$".

**Left as it is, for the owner:** a row shows the pay by distance ($130) and the game pays more for time left
over ("Delivered +$300" in the reviewers' plays, where the car was stood at the door by hand); the player's
result on Home is the game's sum. This is the plan's open question 8. Also left: an order row has no painting
of its own (none of the nine approved paintings is a parcel or a door); the free repair's card has no bar for
the van's condition and no cash row, and the repair still happens as the van stops, not at a button (open
questions 6 and 7); Otto's example names $96 without the pay of the order it came from.

**Checked** (24 December, on the dev server and the stand-in map, a desktop Chromium, the car stood from place
to place by hand): `npx tsc --noEmit`; `npx vitest run` (102 files, 1,312 tests; `tests/opening.test.ts` has 94,
six of them new, and those six fail on the code before, as do fourteen older ones that were changed for the new
words and rules); `npm run build`; `tools/opening-test.mjs` whole, once, after the last change to the game's
code (23 minutes, passed to its last line); `tools/pump-test.mjs` (passed). In the whole script: the three
languages, 320 × 568 and 390 × 844; every card whole in view with its title clear of the painting (a new
measurement; it found the company's name 14 px inside the yard in Portuguese, which is why every title is
narrower now); the free repair's price struck out on one line; Home with an order on board; the way home after
the player's delivery; Otto's figure on the visit that turns the day; no line about a first flat on a page that
saw one delivery.

**Not checked:** a real drive, a real phone, a real map, Safari. Played in a browser: the order on board left
alone, the way home, the day turned, the cards. Held by unit tests only, not played in a browser after the fix:
a station's job or a run of three on board, another town with the first visit open, the record older than Home,
and the first-flat card after a second delivery (read in the code: the same gate as the word, which was
watched). One earlier run of the whole script stopped where the player, stood on the road for Otto's 45 s, was
knocked out by traffic and paid for it ($210); the next two runs passed that point. The German label "AN DER
TANKSTELLE" on Otto's offer reaches the painting's faded edge at 320 px; a row marked for Otto is two lines
there (62 px, was 52).
### Players from before (24 December)

Replacing today's opening for players with a save was a step of its own. The owner decided it on 24 December: "See
the story" yellow and first, "Carry on as before" below it; then "Start fresh", or "Bring my game" with only its name
on the button ("Just say bring my game"); one game online and no old version kept; the old chapters are gone, cars,
buildings and trophies stay; the minus shows for a game from before too, as a display, until Otto has paid; feedback
at the next visit and after the first job, and "Both when first time not given follow up on restart"; the box "300
else discord can be added at the end something more to say? direct feedback discord". Drawings: the private
multiplayer repository. Everything here is behind `?try=haulage`, on a preview and on the dev server only.

**What a player gets:**

- **Who is here** is decided once, as the page opens. A newcomer sees nothing new. Someone from before gets the full
  card once, on a plain visit: after a link to a place it waits in front of the game; a friend's run, a party, an
  invitation and a city to guess go first, and the card comes on the next plain visit. Who opened the game but never
  played gets one way into the story, not two choices.
- **Christmas runs come from Christmas links only** while the switch is on (the owner, 24 December, in place of an
  answer of an hour before: "The old players don t Play Christmas runs anymore and get the decision for playing as is
  or new story. New players only via Christmas links play still the Christmas runs first ... all else can begin now with
  the new tutorial"). A friend's wish (`?xmas=`), a friend's Christmas run and `?try=christmas` play as before, for
  whoever opens them; the opening, or the card, comes at the next plain visit. That someone from before still gets the
  run of a link is this session's reading. Without the switch nothing changed.
- **"Carry on as before"** leaves the game as it is today, without the Story tab. From then on a button under the start
  screen's first text and a line in the menu lead to the second card.
- **"Bring my game"** keeps everything the player owns. Their own amount is back as Otto starts to speak, and the
  "Bank $…" line is away while the minus shows. Otto pays what fits under $1,000,000 and says the sum that arrived.
- **How it was** is asked on a card, at most once a page and three times in all. The table is on the
  server since 24 December; a preview sends nothing, says so on the card, and never shows a text as sent.
- **A link straight to a place** never shows the start screen, so one line over the game says "The new story: play it",
  once a page load, for who carried on as before. The house button, or a click on the line, opens the second card.
- **The company of chapter 11 takes nobody on any more**, for everyone who has answered the card and for newcomers: no
  first driver, no new depot, no new property team. Who has a driver, a depot or a team keeps them and can end them
  under **Company**; that page is away once nothing of it is left. Taxi rides the player drives stay.
- **"Start fresh"** puts the old game aside in this browser and begins at zero. A line in the menu switches between
  the two. The code of the online save and the homes' ownership go with their game, and nothing is asked of the server.

**Rules of the trial, not decisions:** the story starts at the last place played; who has none picks a city; a click
on the Discord ends the asking as a sent text does; with a game put aside only "Bring my game" is offered; a fresh
game begins without an online save; sound, language and the like stay with the browser.

**Checked** on the dev server with the stand-in map, in Chromium: both cards with all five of Codex's old saves at
320 × 568 and 390 × 844 in three languages; the whole opening over four of them (cash as Otto speaks $9, $1,000,000,
$4,316 and $538; homes, garage, cars, driver, savings and trophies as before, also after a reload); 24 feedback cards
written full and sent on the first tap; "Start fresh" with a full storage, a page closed half-way, a double tap and a
second tab, and in a preview's build, where the live game's entries came out as they went in.

**Not checked:** a real phone and its keyboard, Safari, a screen reader, a native reader of German or Portuguese, and
the opening played to its end from "Start fresh". Nobody has played any of it.

**The owner's answers, 24 December.** Asked whether this should go live, whether the feedback table should be applied
once Codex's findings on it were fixed, whether a link straight to a place should bring the reminder too, and what should
happen to the company that opens at chapter 11: "1-3 yes 4 it had no sense yet so i d say it s gone for good. We will not
continue building it will we?" That what players already have of the company stays theirs, and that taxi rides stay, is
this session's reading. Going live still has its steps: each merge, the counts' database change and the deploy.

**The feedback table** ([`feedback.sql`](docs/supabase/feedback.sql), migration `feedback`) was applied on 24 December
after Codex's findings: the 200 a day hold under simultaneous sends (40 at once with 10 places left on a local Postgres:
10 taken, 30 "full"), blank and invisible text is refused, oversized text is refused unread. A browser can send and
cannot read. Nothing has been sent to it from the game yet.

### The owner's five answers (24 December, later)

Five questions were put to the owner on 24 December, and what he answered is built behind `?try=haulage`, on
`claude/haulage-opening`, committed and not pushed. **All of it is rules of the trial; none is a decision for the
live game.** Measurements and reasons: [`docs/opening-home.md`](docs/opening-home.md#after-the-owners-answers-24-december-later).

1. **The free repair waits for its button.** The owner: "Do we have enough space especially on phones if not leave
   it". It fits, so the drawing's card is built: the van stays at a third until "Repair for free" is tapped; the card
   shows the van's condition as a bar, the price struck out and "On the house". Measured at 320 × 568 and 390 × 844
   in English, German and Portuguese: the card is 321 px high, whole in view, nothing scrolls, nothing is cut, the
   button 44 px high. A page loaded again with the card up neither loses nor doubles the repair.
2. **A cash row on Home.** The owner: "I guess so i m not sure what you mean". One plain row under Otto's card. At
   320 × 568 three of five orders are still in view, as before, with both buttons; Home is set a little closer on
   screens up to 600 px high to make the room.
3. **Otto is out for longer.** The owner: "I think we should make it longer maybe, more realtime. So in the mechanics
   it is first almost a question if you use him cause there s not so many tasks yet. The real advantage shows in the
   build and when more tasks are available". His delivery took 45 s; now it is a drive of the order's distance: out
   and back by road (the straight distance × 1.35) at 30 km/h and 30 s of loading, which is 2 min 40 s for the
   nearest order of a list and 5 min 22 s for the farthest. The three numbers are a guess of the session's. Home
   says how many minutes he is still out.
4. **His trip goes on while the game is closed.** Asked "Let his trip go on while the game is closed, paid when you
   come back", the owner: "Yes". The time the page was closed or out of sight is taken off his delivery; it is still
   paid only at Home, once. A clock set back counts nothing; one set far forward ends his one delivery and no more.
   Chosen by the session: in a page in sight a card or Home still holds his clock.
5. **Otto off for the day.** The owner: "when all his task s are done he can be seen back in the menu feierabend für
   haute". When he is not out and nothing of today's list is left for him, his card on Home says "Feierabend für
   heute." ("Done for today." / "Por hoje, encerrei.", drafts), never while an order is open for him.

Not wanted: giving Otto the shortest order by default. Asked, the owner: "No".

**Checked:** `npx tsc --noEmit`; `npx vitest run` (1,365 tests in 104 files; the new ones fail on the code before);
`npm run build`; `tools/opening-test.mjs` whole, `tools/pump-test.mjs` and `TRIAL=1 tools/returning-test.mjs`, all on
the dev server and the stand-in map. **Not checked:** a real phone, Safari, a drive by a person (so whether three to
five minutes suit is not known), the page going out of sight in a real browser (that path is covered by unit tests
with a faked clock; the browser check covers the page loaded again), a native reader of German or Portuguese.

**Open for the owner:** the three numbers of Otto's drive; whether his clock should also run while a card or Home is
up; whether the free repair's card should carry the drawing's cash row; the new words.

## 24 December 2026 · The garage's panel no longer cut off · On #151's branch, not live

The owner, 24 December: "yes fix the garage panel on narrow phones too". The buttons beside a car's name pushed the panel
past its own edge, so the prices on "Sell" lost their last digit and the lines above it were cut. It was not only narrow phones:
in German it was cut at every size measured (124 px at 320, 54 at 390, 18 on a wide screen), in Portuguese up to 390 px
and on a phone held sideways, in English at 320 px. The name now has a line of its own and the buttons stand under it,
side by side where both fit, and Sell stays in its place as it turns into "Really sell?". This holds for every player, not only with the new opening. `tools/garage-panel-test.mjs`
measures it in three languages at eight sizes, in a test browser; no real phone and no Safari.

And "yes move the name tag out of the way too": the tag of a driver at work lay over the panel's title. It is away while a
garage's or a building's panel is up, and back as the car leaves. During a job with the driver the panel does not come up,
so the tag with its buttons is never missing then.

## 23 December 2026 · Repair at every pump · Trial on a preview, not live

The owner, asked whether the pump repairs once in the story or always: “Every pump as a rule write a handoff”.
Then: “Sorry that was wrong pumps do not repair for free i just meant every pump can do the job”, “repair costs
40”, “Short of cash it is refused”, “The first repair is free as part of the story”, and on a repair during a
job: “Would not rule this out just yet.”

Built on `claude/pump-repair` behind `?try=pump`, which works on a pull request's preview and on the dev server
and never in the live game. Stopped at a pump in a car that has taken harm, the player gets one card with the
price, “Repair · $40” and “Not now”; yes takes $40 and makes the car whole. Short of cash there is no card:
one line says what it costs, and nothing is taken. The card comes once a stop for a car, when the car has
stood for half a second, and before the station's own job card. Until 26 December a visit begins
with a Christmas run, during which the pump keeps quiet: try `?try=pump,nochristmas`.
[What is built, and the notes](docs/pump-repair.md).

**Rules of the trial, not decisions:** with `?try=pump,pumpjob` a repair is also sold during a job or an order.
A car dented on that job and then repaired still counts as dented (no fifth on top, no perfect delivery); a
car with no new dent since the load came on board loses nothing. The story's free first repair is two hooks
nothing uses yet; where it is due, the car is repaired without a card. Reach is 14 m, as beside a garage;
standing is under 0.5 m/s for half a second. The repair is asked before the station's own job at the same
stop. Still the owner's: a repair during a job or not, Mira's free pump, made-up pumps, a map square without
a pump.

**After a review by three readers, the same day:** the story's found car, handed back at the ring beside the
pump, got the repair card the moment the search ended; it is now a customer's car for as long as the player
sits in it. “Not now” was forgotten by getting out and in again; it now holds until the pump is left. The
card came up over a car rolling at 1 m/s; it now waits for a stand. The job card came before the repair and,
taken, shut the pump; the repair now comes first. A repair right after taking a job cost the fifth with no
dent to wipe; it now costs nothing.

**Checked:** type check, 1,190 unit tests, the build. Unit tests for the price, the rules, the switch, the reach,
the dent rule and each point of the review; nine of them fail on the code before the review's fixes. In a
test browser on the stand-in map, on the dev server (`tools/pump-test.mjs`, the car stood by hand at a made-up
pump): the card, condition 55 to 100 on the bar and $500 to $460; “Not now” quiet for 30 steps and back after
leaving; with $25 the line and nothing taken; a supply run on board, nothing without `pumpjob`; with it a
repair without a new dent leaves the job unmarked ($500 to $460) and one after a dent marks it; a supply
package laid at the pump by hand and the car rolled in at 1.4 m/s: the repair card first, with the car at
0 m/s, then “Supply run”, and after yes to both a supply job on board, condition 100, $460, unmarked; without
`?try=pump` nothing. The picture of the card at 390 px was taken before the review and not again.

**Not checked:** not driven by a person, not on a phone, not on a pull request's preview (none is open for this
branch), not on real map tiles or at a pump from the map. German and Portuguese were written and not seen on
the screen. The found car at the pump was tested with the game's own search code and the pump's screen in a
unit test, not in the browser with the story; getting out and in again in a unit test with a stand-in, not
with the exit button. Savings in the home town, the garage's customer cars, a chase, a party and the tour are
covered by unit tests with stand-ins only. The job card's wait is one new line in `Game.jobs` that does
nothing while no trial is on (`offerWait` is null); the live game's offers were not played. No change to the
live game or the database.

## 23 December 2026 · Counts for the haulage opening and the pump · Built, not switched on

The owner, asked whether the new counts are built in now and switched on by one database change on his word:
“Yes build the counts in”. Three kinds are in the code: `opening` (each stage once a browser, the time to the
home as a band of minutes, the van slow or wrecked, back the next day or within a week), `otto` (offered,
again, no, and the yes with the ask it came on) and `pump` (shown, free, paid, short, closed, and two words
for a repair during a job). The database drops all three until
[`play_counts_opening.sql`](docs/supabase/play_counts_opening.sql) is applied, which waits for his word; it
was written from the function live that day and changes nothing else. Nothing calls most of them yet: the
opening, Otto's card and the pump's card are not built here. In a preview the same words are listed in the
developer console with the minute they happened at, and nothing is sent. [The words and how to read them](docs/opening-counts.md).
No count carries what the browser keeps for them (the day the opening was finished, how often Otto asked, the
list of what was counted once), but all three are `3da-` keys and so go into the online save of a player who
saves under a name; the notes said “never sent” and now say this. The share of stops refused for lack of money
is `short` over `shown + short + free`, since a player short of cash gets no card.
No change to the live game or the database.
## 24 December 2026 · Hamburg night visibility · Approved for release

The owner chose “Brighter and lights” after driving Hamburg. Lift the ambient light at night, brighten street lighting and light more windows. Keep the local solar clock and both automatic graphics reductions. The [lighting tests](tests/solar.test.ts) and Hamburg browser check passed. The owner wrote “Looks great let s put the brighter nights and lights live with the automatic graphics adjustment”. Verify Hamburg after deployment.

## 24 December 2026 · Adaptive local day and night

The owner wrote “Looks great let s put the day and night cycle live with the automatic graphics adjustment if it doesn t slow down the game too much”.
[Three-city render checks](docs/graphics.md#local-daylight-and-night--24-december-2026) averaged 5.4% more time across noon and night on software WebGL. The two scenery reductions retain the local light cycle. Daylight remains selectable. Check performance on a physical tablet after release.

## 24 December 2026 · Adaptive terrain and roof finishes

The owner wrote “Looks better let s put the terrain and roof changes live with the automatic graphics adjustment if it doesn t slow down the game too much”.
[Controlled renders](docs/graphics.md#terrain-and-roof-finishes--24-december-2026) in Lisbon, Tokyo and Berlin took 3.7% longer overall on software WebGL. The first automatic reduction removes the added shading. The tablet cost is unmeasured.

## 23 December 2026 · Use only confirmed film placements

The owner wrote “Ok find where to put them if you are unsure leave it out for now”.
Keep The Keys in [manual replay](docs/short-films.md) until the handover exists. An ordinary van can be parked
without an inheritance and a passenger can be carried in any car. Wait for taxi entry to introduce the taxi.

## 23 December 2026 · Marmor vehicle and business introductions

The owner wrote “Looks great put the vehicle and business intros live at the right positions and keep the missions as is”.
[Five vehicle and six business films](docs/short-films.md) play once, on demand, with Skip and replay.
Ordinary missions and stolen-car searches keep their existing flow. The current opening uses the first kept
delivery van for The Keys until the inherited-van handover exists.

## 23 December 2026 · The Keys · Cut approved, awaiting the haulage opening

The owner on the eight-second preview said “Yes use this great”. The [recording handoff](docs/handoff-video-garage.md)
links the exact film and editable source. The new opening still needs to play it at the van handover.

## 23 December 2026 · Garage style for recordings · Owner direction

The owner on the van study said “there we should use the garage styl”. The detail is visible in close-ups
and mostly lost overhead. The [recording handoff](docs/handoff-video-garage.md) proposes a mission intro
and a short educational film for review. No change to live play.

## 23 December 2026 · Surface detail at driving height · Released in #149

The owner asked to try the [surface study](docs/graphics.md#surface-study--23-december-2026)
while keeping the game playable anywhere. Generic roof rows, paving, asphalt, ground, foliage
and water detail reuse the current map and camera. Street-level mode remains on the wishlist.

The owner wrote “Ok then put it live with the automatic graphics adjustment”.
The first connection timed out before upload. The retry succeeded. In the live Berlin WebGL test,
simulated slow and fast frames switched roof detail from full to off and back to full, and shadow
resolution from 2048 to 1024 and back. Physical iPad performance remains unmeasured.

## 23 December 2026 · Street-level mode stays on the wishlist

The owner wrote “Our focus stays on playable anywhere first”. The [roadmap](docs/roadmap.md)
keeps the optional street-level view for walking and driving unscheduled.

## 23 December 2026 · Forest edges, water and reeds · Released in [#147](https://github.com/yourplace3d/3dcity-games/pull/147)

On the Berlin-Buch replay, overhead driving drew 57–80 of 492 reed clumps. Median frame time changed
by +1.8% and −3.7% in opposite test orders (60 frames per setting per run, 480 × 360 SwiftShader).
No physical iPad timings were collected. All 1,128 tests and the GitHub browser check passed.

The owner asked for more varied woods, water and wetlands and a performance check.
The [scenery comparison](docs/graphics.md#forest-edges-water-and-reeds--23-december-2026-trial)
kept all 8,961 test trunks in place. Reeds cost one draw near the ground and none overhead.
The owner on 23 December said “Looks better put it on if it doesn t slow down the game too much”.
After variable timings on a Berlin-Buch drive, the overhead view now submits only nearby reeds.
The [moving-camera test](tests/biomes.test.ts) checks that the full batch returns when tilted.

## 22 December 2026 · Master project index · Merged in #140

The owner: “Ok merge #140 and update Now”. Claude verified the six findings of its first review
[in a cloud session](https://github.com/yourplace3d/3dcity-games/pull/140#issuecomment-7968689383) on the unmodified commit
with an empty cache, then merged at `5174ba7`. Start with `node tools/project.mjs related "symptom"`
([guide](docs/project-index.md)). [Two findings stay open](https://github.com/yourplace3d/3dcity-games/pull/140#issuecomment-7968778156)
for Codex: a repository asked for in lower case is left out without a warning, and `--repo` alone narrows a
restricted session's snapshot. No change to the live game.

## 22 December 2026 · Property and cash · Released in #143

A home marker could jump to a neighbour up to 30 m away. [Home matching](src/game/homes.ts) and
[shared claims](src/claims.ts) now use the 5 m ownership radius and preserve the 4 m redraw fallback.
Nine Berlin squares yielded 42 order-dependent comparisons before the change and zero afterwards.
[Local PostgreSQL and browser tests](tools/claims-test.mjs) checked release of an unpaid new claim.
The garage keeps the car until the full price fits. A disputed home refund uses cash, then savings,
then waits in the home save for room. Delivery receipts show actual credit. Score rules stay unchanged.
No schema change. A failed cleanup still needs a successful sync, and syncing a flat cannot downgrade
an already upgraded server claim.

## 22 December 2026 · Save recovery · Released in #141

Opening this browser's own device link skipped the server read. With $100 here and $900 online,
a simulated $10 change sent $110. The trial reads first and sends $910. A failed read blocks
unchecked writes. A missing confirmed copy needs an explicit new save. After a failed first
upload, reopening shows a retry form until the server confirms the save.
See [save tests](tests/cloud.test.ts) and [first-home check](tools/save-story-test.mjs).
Concurrent writes after a successful read still need a server revision check. No database changes.

## 22 December 2026 · Master project index · Tool for review

The owner asked for one index for Claude and Codex. A game bug can have a handoff
on a different repository’s PR. The [index](docs/project-index.md) refreshes on
use and links back to the evidence. The [checks](tools/project/project.check.mjs)
cover a note beside a same-numbered PR elsewhere. After review, branch searches
retain reachable fixes, offline reads require a choice between accounts and
failed refreshes stay visible. [Claude’s cloud review](https://github.com/yourplace3d/3dcity-games/pull/140#issuecomment-7952305654)
found blocked listings, blocked GraphQL and a Git 2.43 download problem.
The index can now read named repos through REST and reuse partial results.
Next, repeat the [handoff check](docs/project-index.md#verify-in-a-second-agent-environment)
in Claude Code. No change to the live game.

## 22 December 2026 · Code map trial · Ten reports collected

The owner — “Continue til finished”. The [trial](docs/code-map.md#the-trial-after-phase-1-is-merged)
started after [#131](https://github.com/yourplace3d/3dcity-games/pull/131). In the four game and test reports, [#130](https://github.com/yourplace3d/3dcity-games/pull/130) found vehicle builders
and tests, [#134](https://github.com/yourplace3d/3dcity-games/pull/134) located Game constants, [#123](https://github.com/yourplace3d/3dcity-games/pull/123) found all four invitation test imports
and [#133](https://github.com/yourplace3d/3dcity-games/pull/133) traced the radio update. Reproducing the startup failure still required a browser check.

Six reports addressed the map. [#132](https://github.com/yourplace3d/3dcity-games/pull/132) fixed missed calls through awaited imports. In local checks
of the next five proposals, the release diff showed the startup edit, both destructured pursuit fields
appeared, three possible calls to `Game.interruptFare` were flagged separately from four confirmed calls,
the default `game.ts` warning fell from 7,201 to 243 bytes, and `state Game.cash` listed 27 writes and 55 reads.

These reports do not measure Claude’s experience, time saved or total token use. The five proposals are
open for review. The owner decides whether to keep, change or remove the tool and whether to pursue phase 2.

## 21 December 2026 · Released · Radio startup for returning players

The owner — “Ok merge #123 first and then #133. Update Now accordingly and continue the code map trial.”
[Invitation test fix #123](https://github.com/yourplace3d/3dcity-games/pull/123) merged at `c89d366` before
[radio fix #133](https://github.com/yourplace3d/3dcity-games/pull/133) at `ebd53b4`. Together they passed
1,106 tests and the build. The local browser check went from 13 startup errors to zero.

The owner — “Ok” to deploying the radio fix. [Deploy 150](https://github.com/yourplace3d/3dcity-games/actions/runs/50887375955)
published `aa5f1dc`. At 20:06 UTC the live bundle `index-EGr_qO30.js` matched the local build byte for byte.
In headless Chromium the account controls and tuner appeared with zero page errors. The test held the
save lookup for five frames and answered all Supabase calls locally with 503. Real saves and phones were not tested.

## 21 December 2026 · Fix · Radio startup with an online save

While a returning player's save loaded, each animation frame tried to update the radio before it existed.
Start the frame loop after the tuner is ready. The [browser regression check](tools/radio-startup-test.mjs)
holds the save request locally across five frames and checks for errors through startup.

## 21 December 2026 · Code map trial · Dynamic imports (#132)

The owner — “Ok merge #132 and continue the trial.” The first report found that `tests openMaker`
missed `tests/inviteUi.test.ts`. [#132](https://github.com/yourplace3d/3dcity-games/pull/132) added a
regression test and fixed the lookup. Verified the test link and all four calls after merge. No game deployment.

## 21 December 2026 · Trial · Code map for Claude and Codex (#131)

The owner — “Ok merge #131 and start the ten-task trial with both Claude and Codex.”
[Phase 1](https://github.com/yourplace3d/3dcity-games/pull/131) merged at `2191db1`. On the cloud host,
the first query took 25.346 s and the cached query took 0.445 s. The ten PR reports will show where
the map helps agents find relevant code and which uses it misses. No game deployment.

## 20 December 2026 · Release decision · Finish the relay after a recall (#128)

The owner — “fix the relay bug in a separate PR”. [Claude’s review, item 3](docs/review-122.md#found-live)
found a $0 finish when a driver was recalled after handing over the passenger. The last leg now
stays on screen and pays $120 once at delivery, even if the driver leaves or changes cars.
Recall before handoff still ends the job. The six-minute clock and player checks still apply.

The [regression tests](tests/teamDrive.test.ts) failed on both driver changes before the fix.
The [touch check](tools/team-test.mjs) recalls the only driver and finishes the delivery.
The owner — “Ok let s put #128 live and update Now accordingly. I ll test the lifts on #122 on my iPad.”
[The relay fix](https://github.com/yourplace3d/3dcity-games/pull/128) is approved for release.
Keep the lift trial separate on #122. See [Now](#now) for deployment status.

## 20 December 2026 · Released · The start screen without "Bring your game over" (#129)

Live since 16:01 UTC (deploy run 148, `main` at `4fc5460`). The owner, told that the line would stay: "No what is
the bring your game over. That s what i don t understand or want to have". Earlier the same day: "The idea of
importing the old game saves is an old one but impractical it will be an extra step in losing active players."
Asked on 20 December whether to take it off the live game: "Yes take it off now".

*Player problem.* Since 5 December (#82) the start screen tells every browser without a home and without a game
saved online, so every newcomer: "Played before 29 November? Your game is still at the old address. Bring your
game over", right under the Scoreboard button. It was meant for the few who played before the move to
mindmacher.com and came back by a new link. Everyone else reads about an address they have never seen. *Change.*
The line, its link, its words in three languages and its code are gone. A game still comes along by itself through
the old address, as it has since 29 November: nothing asks a player to fetch one. *What it costs.* A player from
before the move who comes back by a new link is no longer told how to fetch the earlier game; how many that is was
never counted. *Evidence.* `tests/carryIn.test.ts` (two new tests fail on the page as it was);
`tools/bring-test.mjs` on the built game, eight parts, in English, German and Portuguese; three set-ups of
`tools/first-minute-test.mjs`. **Checked live:** the page and its three files are byte for byte a build of `main`;
a browser that has never played finds no such line in English, German or Portuguese.
[#129](https://github.com/yourplace3d/3dcity-games/pull/129) · [Handoff](HANDOFF.md)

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

## 19 December 2026 · Test fix · Invitation form focus

The [invite tests](tests/inviteUi.test.ts) could pass and then throw four errors while the worker was
still running. Keeping it alive for 100 ms reproduced the delayed focus after the mock document was gone.
The tests now run that timer before teardown. With the same delay all four passed cleanly. The game's
50 ms focus delay stays unchanged. This isolates the test fix from #122.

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
