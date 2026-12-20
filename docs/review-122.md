# Reviews of #122, the roadmap trial, and of its release

Reviews by Claude, newest first. Findings only: none of them changed a branch or the live game.

## #128, and the lifts on #122 at `e92da85` (20 December 2026)

By session_01SDAhzEu4XYHTEvAgqUSt1E, on the owner's "Check Now on what Codex did and review it". Findings only:
nothing was changed on either branch.

### #128: the relay after a recall

`e649a5a`, one commit from `main`, 5 files, +50 −6. Once Anna has handed over the passenger, `TeamDrive.tick`
stops checking her hire and her car (`c.released`), and the chip stays up even when she was the only driver. A
recall before the handoff still ends the job; the six-minute limit and the player's own checks stand.

- **Checked:** types, 1,095 tests and the build pass; it merges into today's `main` without a conflict. The two new
  driver cases fail on `main`'s `teamDrive.ts` and pass with the fix. `team-test` (stand-in map, with its new
  recall after the handoff) and `crew-release-test` pass. My recall probe from the review below, run again on
  #128: the relay goes on after the recall, pays $120 once ("Passenger relay completed with Anna · +$120"), the
  arrow clears, and no second job can start without a driver.
- **Verdict:** ready, nothing found. Going live is the owner's word.

### #122 at `e92da85`: the lifts

On the owner's "improve the lifts on #122". A lift is now measured against a walk round buildings and water to the
same curb (a search on a 4 m grid, `src/game/liftWalk.ts`), pickup included, and the list fills a few entries
per frame instead of all at once. Types, 1,111 tests and the build pass. The same five starts as below, on real
tiles:

| Start | Lifts at `27c5d67` | Lifts now | Quicker than the walk by |
| --- | --- | --- | --- |
| Nuremberg, the trial's start | 1 | 4 | 3–12 s |
| Nuremberg, Lorenz | 2 | 3 | 9–12 s |
| Berlin Mitte | 4 | 4 | 2 s, 2 s, 30 s, 31 s |
| Midtown Manhattan | 0 | 0 | |
| Lisbon, Baixa | 0 | 0 | |

- **Better where it counts:** in Nuremberg the lifts now save seconds that matter, and the list says so
  ("~69 s total · ~81 s walk").
- **The arrow's place** was offered at none of the five starts.
- **Filling the list** took 112–204 ms in all at the two Nuremberg starts, in 15–52 steps of at most 20–22 ms,
  with nothing else running; before, one block of 154–165 ms. At most about one dropped frame. Not measured on
  an iPad.
- **Where there are none:** Anna drives at most 11 m/s and the player walks at 6.2 m/s, so a lift must be nearly
  as direct as the walk. One-way grids (Manhattan) and hills (Lisbon) leave nothing. If lifts should work there
  too, the lever is Anna's speed; that is the owner's call.
- **For later:** #122's `teamDrive.ts` does not have #128's fix. Whichever reaches `main` second has to keep both.

### Recommendations

1. **Owner:** #128 can go live on your word. Play the lift link in Nuremberg on the iPad (Codex's link in Now).
2. **Codex:** when the lifts go towards `main`, build on #128.

## Live with #125, and #122 at `27c5d67` (20 December 2026)

By session_01SDAhzEu4XYHTEvAgqUSt1E, on the owner's "Check Now on what was done and review it", after the fix
request that followed the review below. **What was done since:** Codex fixed #122 in one commit, `27c5d67`;
the owner said "So let s put it live then?", and #125 took the gameplay of `27c5d67` to `main` (`898e610`,
deploy 146). The team code on `main` is the same file for file as on `27c5d67`, but it is switched on for every
player with a local taxi driver (`teamEnabled()`), and on previews only with `?try=team`. #127 (the first-home
save) followed (`1bc455b`, deploy 147). The live site serves the same build as `main` (the same asset names).

**Checked, on `main` at `0b3dbdc5`:** `npx tsc --noEmit` clean; 1,092 tests in 96 files pass; the build builds.
`team-test` passes on the stand-in map and on real Nuremberg tiles; `crew-release-test` (the production build,
preview flags off) and #127's `save-story-test` pass. Probes of my own, kept out of the repository: the HUD at
1180 × 820, 820 × 1180, 390 × 844 and 613 × 551; lift offers and job waits on real tiles at five starts
(Nuremberg twice, Berlin Mitte, Midtown Manhattan, Lisbon's Baixa), the player's car placed at each stop when an
assumed 9 m/s average gets it there, as before; recalling the driver after a relay's handoff. **Not checked:** an
iPad or a phone, driving by hand, the frame rate.

### The fix request, item by item

| Asked | Done | Checked |
| --- | --- | --- |
| Lift: the arrow's place, times, nothing walking beats | Arrow, map pin, homes, banks and named places 120–650 m away, each with road metres and seconds; a lift only where it beats a straight walk | Yes, but see item 1 below |
| Wedding: Anna's guests near the venue | A curb 32–125 m before the venue on her way there | Waits at the venue of 0.1–11 s in six weddings |
| Relay: Anna back to work at the handoff | Yes | Yes |
| Phones: toasts clear of the chip, pointer off the tag | Yes | Toasts now 10 px under the chip at 390 × 844 and 613 × 551; `team-test` finds no overlap |
| Story line, the map holding still | The line shows and the chip moves below it; the next area loads 160 m from the edge away from a stop | `team-test`'s layout and map checks |
| A switch | Opt-in on #122; on in production by the owner's release | Yes |
| `TeamDrive` tests | Five cases and ten ways a job ends | Pass; none after the handoff (below) |
| "Any police light" in the notes | Yes, in `docs/company-trial.md` on #122 | Yes |

### Found, live

1. **The lift seldom has anywhere to go.** It is offered only where it beats a *straight* walk at full speed
   (6.2 m/s), though a walker is pushed round buildings (`w.solids.push(me)`). Codex says so in the notes. At five
   starts: none in Manhattan or Lisbon; one in Nuremberg (19.9 s against 22.8 s on foot); two at Lorenz and four in
   Berlin, most of them 0.2–7 s quicker than walking straight. The arrow's place was offered at none of the five.
   The useful ones were the banks about 1 km away by road, at Lorenz and in Berlin: 101 s by lift against 160–162 s
   walking the same roads. Anna stood 6–33 m away in these runs (the trial puts her there); a real driver out on
   her route is further off, so live players will likely see fewer. Measuring the walk along a path (as
   `tools/walk-to-stop.mjs` does) instead of in a straight line would let more of the useful lifts through.
2. **The joint jobs now pay best on short legs.** With the shorter pairing, four jobs in a row paid $600 in 168 s
   at Lorenz, 243 s at the Nuremberg start and 323 s in Lisbon: about $110–215 a minute, not counting the few
   seconds between jobs (estimates). A relay over 145 m pays $120 where the same fare alone pays $90. No cooldown,
   no daily limit, no wage. That matters if the money scoreboard comes; the terms are the owner's.
3. **Recalling the driver after the handoff ends the player's relay without pay.** Anna is back on shift, but the
   job still checks her (`TeamDrive.tick`: the hire and her car). In the browser: handoff, then Fleet's recall →
   "Trip ended. No charge.", $0. From the code, the same happens if her car is put back on the road. Small fix:
   stop checking the driver once she is released; a test for it.
4. **One relay still waited.** Five relays waited 0–4.4 s at the handoff; in Lisbon one waited 110 s, Anna needing
   114 s to reach a handoff the player reached in 4 s. The chip now shows how far away she is; a job could also be
   refused when the wait would exceed half a minute or so.
5. **A pause on tap, maybe.** Opening the lift list took 11–165 ms (154 and 165 ms in Nuremberg; one call each, in
   this container); starting a joint job 13–119 ms. Not measured on an iPad.

### Found, on the trial only

- **The sample driver can vanish.** In Berlin and Manhattan the team link's driver was dropped within the first
  seconds of play, and joint jobs could not start. In Berlin she was hired as Nicole: the sample shift hires before
  the story has its cast; once it has, a tenant's name avoids the cast's names (Berlin's cast has a Nicole), so the
  tenant is renamed Sandra and the 3 s check (`GarageUi.reconcile`) no longer finds the driver. Manhattan showed
  the same drop; its names were not checked. In Nuremberg the names do not collide. Real players hire in chapter
  11, long after the cast is fixed, so the live game should not see it; from the code, not tried.

### #127

Read, and its check passes: the first-home card keeps the online save on the card, next to **Continue the
story**, and a preview cannot write. Nothing found.

### Recommendations

1. **Owner:** play a lift and a relay on the iPad, live or on #122. Decide whether the lift is for saving time
   (then compare against a real walk) and whether joint jobs should pay by distance.
2. **Codex:** the relay after the handoff (item 3, a few lines and a test); on #122, the story's cast before the
   sample hire; measure opening the lift list on the iPad.

## At `23b2d79`: the crew, calling Anna and the joint jobs (20 December 2026)

By session_01SDAhzEu4XYHTEvAgqUSt1E, on the owner's request of 20 December, in Codex's suggested words: "Please
review Codex's latest implementation on #122, commit 23b2d79. Focus on persistent employee relationships, calling
Anna for a pickup, NPC driving, both joint missions, HUD conflicts, economic balance, performance and
compatibility with our existing gameplay and saves. Review only." **In scope:** `30e2b44` (career records, the
manager, named clients) and `23b2d79` (portraits, name tags, the lift, the relay and the wedding). The six commits
between `cc61c85` and `30e2b44` (Nuremberg passages, #120's graphics, the station rotation, the first driver) were
read only where the new code leans on them.

**Checked, on `23b2d79`:** `npx tsc --noEmit` clean; `npx vitest run` 1,089 tests in 96 files pass; `npm run
build` builds; the branch merges into today's `main` without a conflict. Browser checks in Chromium (SwiftShader,
touch): `tools/team-test.mjs` passes on the stand-in map and on real Nuremberg tiles (`REAL_MAP=1`);
`fleet-test`, `company-test` and `contacts-test` pass; `street-test` failed once in four runs (its first, right
after `company-test`) and passed three times, cause not found. Two probes of my own, kept out of the repository:
the HUD at 1180 × 820, 820 × 1180 and 390 × 844, and timings on real Nuremberg tiles from the trial's start, with
Anna driven by the game and the player's car put at each stop when an assumed 9 m/s average would get it there.
**Not checked:** a real iPad or phone, driving by hand, the frame rate, the FM stream beyond the test's check of
the tuner.

### Verdict

The team layer plays end to end and is carefully built: a job pays once, its save is its own, and each way out
(×, the menu, a police light, another car, recalling the driver, leaving the area, six minutes) ends it without
pay; the test tries ×, the rest is read from the code. Two things fall short of "calling Anna to pick me up" on
the first try: **the lift goes to few places and, in Nuremberg, was little or no quicker than walking**, and **the
wedding is mostly waiting for Anna**. The joint jobs pay less per minute than a fare driven alone. Still a trial,
and still not for merging as it is: none of it is switched off for the live game.

### Persistent relationships (`30e2b44`)

- **Sound.** Its own key, `3da-relationships` (v1), capped at 128 people and 32 shops, checked field by field on
  load; a damaged record leaves the fleet as it is. A person is the home, the household and the name, so a new
  tenant in the same flat starts afresh. The manager's title comes back after a reload only for someone with three
  paid taxi trips, and joint jobs are counted apart (`lifts`, `relays`, `weddings`), never towards promotion. Older
  records without the new counts load with 0. Unit tests cover these; `fleet-test` plays a saved passenger to
  manager, a second line and two employees across a reload.
- **Faces.** 16 portraits (`src/crew.webp`, 155 KB, loaded with the first face): Anna and Julia have their own,
  every other woman's name shares six, every man's name eight, and a name missing from the region's lists gets the
  first man's face (`crewFace`). Two drivers can look alike; the name tag tells them apart.

### Calling Anna

- **Few places.** A lift goes only to the player's garages and the two ends of the driver's own route, each at
  least 40 m away (`TeamDrive.destinations`). The stand-in map and Nuremberg each offered one. The place the arrow
  points to (a station job, a home, the bank) is not among them.
- **Slow for the distance.** In Nuremberg that one place, a restaurant, was 223 m away in a straight line and
  1,078 m by road; the ride took 110 s after a 2.5 s wait. On foot (6.2 m/s, `WALK_SPEED`) the same trip takes
  between about 36 s (straight) and 173 s (the same roads): the lift saves little or nothing. Anna averaged
  9.8 m/s against her 11 m/s top; the time is the detour, not her speed.
- **Clean.** The action button hides during a lift; boarding works only beside her stopped car; the player steps
  out beside it at the end; no charge; the lift is counted in Fleet. The radio plays in her cab.

### How Anna drives

- **On the road graph.** A diverted car follows its road path by distance (`src/game/crewPath.ts`), never jumps
  more than 0.55 m in a 0.05 s step (asserted in both maps), and no longer circles a narrow turn. Unit tests cover
  the narrow lane, the gap left for the second car, and a car already at the curb.
- **Through other cars.** A guided car skips physics (`Car.step`), and company cars already pass through traffic
  and people ("scenery", `game.ts`). Now the player rides in one with the camera on it: expect cars to pass through
  each other on a ride. Not seen in my screenshots; not checked on an iPad.
- **Parked during a relay.** After the handoff Anna waits at the handoff point until the player delivers, and goes
  back to work only then (`TeamDrive.leave`).
- **The map holds still.** During a team job the next area loads only within 24 m of the loaded edge, not from
  450 m out as usual (`Game.maybeLoadNext`). A player who drives away mid-job meets the edge before new streets
  load. From the code; not tried.

### The two joint jobs

- **Pays once.** The payout comes only on the step into "done" (`src/game/team.ts`, unit-tested), is credited up
  to `MAX_CASH`, and shows in the log and a toast.
- **The wedding wait.** In Nuremberg, the player at 9 m/s (an assumption) stood at the venue for 96 s in one
  wedding and 182 s in the other; the whole jobs took 135 s and 204 s of the 360 s limit. Anna collects her guests
  at one of her route's two ends (`guestsAt`), which can be far from the venue by road.
- **The relay wait.** Anna needed 47 s and 19 s to reach a handoff 32 m and 26 m from the player.
- **Any police light ends it.** `heat > 0` ends a job without pay: knocking someone over, a hard crash into
  traffic, or a police car seeing a wrong way down a one-way street. `docs/company-trial.md` says "a police chase".
- **No cooldown.** Four jobs ran back to back.

### Money

| In Nuremberg (estimates) | By road | Pays | Took | Per minute |
| --- | --- | --- | --- | --- |
| Relay | 934 m | $120 | 107 s | $67 |
| Relay | 1,024 m | $120 | 117 s | $62 |
| Wedding | 340 m | $180 | 135 s | $80 |
| Wedding | 176 m | $180 | 204 s | $53 |
| A fare driven alone | 1,000 m | $240 | about 111 s | about $130 |

A fare alone pays $70 plus $10 per 60 m, up to 1,000 m (`fareAt`). The relay pays a flat $120, half a long fare;
the wedding $180 for short legs and a long wait. Both go in full to the player, outside the drivers' daily limit,
with no wage, and the driver earns nothing while lent. No exploit: on these numbers there is no money reason to
pick a joint job over a fare. Lifts are free; with so few destinations that is harmless.

### HUD

- **iPad**, 1180 × 820 and 820 × 1180: toasts sit centred at the top (64 px), the chip at the left under the cash
  (126–178 px). No overlap. In landscape the open crew sheet covers the little map while it is open.
- **Phones** (up to 640 px wide): toasts move to the left at 160 px and slip under the chip (z-index 6). At
  390 × 844 they overlap by 9 px; at 613 × 551 the chip covers the top of a toast (`team-test` screenshot). Every
  toast of a team job lands there.
- **The pickup:** the yellow target pointer covers Anna's name tag at the curb (1180 × 820).
- **The story's task line** is hidden whenever the chip shows (`#hud:has(#team-hud:not([hidden]))` in
  `styles.css`). The chip shows whenever a local driver is at work and nothing else runs, so in chapter 11 the
  story's arrow to the garage could show without its line. From the code; not seen.

### Performance

Small per frame: a few field reads, at most four name tags placed with one projection each, the chip's text at
most every 180 ms. Not measured on a device. The whole of #122 against `main`: the first script 272 → 331 KB
(94 → 114 KB gzip), the city script 1,228 → 1,278 KB (380 → 400 KB gzip), the styles 63 → 81 KB, and two pictures
loaded when first shown (`contacts.webp` 65 KB, `crew.webp` 155 KB).

### Compatibility with the game and saves

- **The game.** The changes to `game.ts` act only while a team job runs (`teamTarget`, `passengerIn`): offers wait,
  station packages hide, `pos()` follows the cab, and the action button does nothing mid-ride (× ends the ride).
  Nothing is counted (`countPlay`) and no database is touched.
- **Saves.** The team link keeps its own save (`3da-preview-team/`), the crew link another (`3da-preview-crew/`);
  neither copies nor writes the live game's keys (`tools/preview-storage.js`). The drivers (`staff.ts`,
  `crewUi.ts`) are new on #122 and not on `main`, so no live save has drivers to clash with.
- **Not switched off.** The chip, the name tags, lifts and joint jobs come with the drivers, in any save with a
  local taxi driver (`CompanyUi` always builds `TeamUi`). Only Anna's sample shift is behind `teamTrial()`.

### Recommendations

1. **On the owner's iPad,** play these first: a lift (is it worth the wait?) and a wedding (how long at the
   venue?). They are the weak spots in the numbers.
2. **The lift:** offer the place the arrow points to; show each destination's time or distance by road; leave out
   those that walking beats.
3. **The wedding:** pick Anna's guests near the venue, so that her part is not much longer than the player's.
4. **The relay:** let Anna go back to work at the handoff. If relays should pay like the work they are, pay by the
   fare's rule instead of a flat $120.
5. **Phones:** move the toasts below the chip while it shows, as they already move below the job line; keep the
   target pointer off a driver's tag.
6. **Before any of it goes towards `main`:** put the team layer behind a switch, as the sample shift already is;
   add unit tests for `TeamDrive` itself (what ends a job, one payout, the way back to work); correct "a police
   chase" in `docs/company-trial.md`.

The trial's terms (a free lift, $120, $180, six minutes) are the owner's to decide; the numbers above are for
that.

## At `cc61c85` (19 December 2026)

By the Claude session "3DA: what brings players back" (session_01SDAhzEu4XYHTEvAgqUSt1E), on the owner's "review
codex pr 122 and tell me what you think". **Reviewed at `cc61c85`** (12 commits, 49 files, +5,061 −334). #122 has
moved since (20 commits at `30e2b44` on 20 December: the crew, Anna's proposal, the station rotation); that part is
not reviewed here, and what follows was not checked again on it. Findings only: nothing was changed on #122.

**Checked:** on `cc61c85`, `npx tsc --noEmit` clean, `npx vitest run` 1,050 tests pass, `vite build` builds.
**Not checked:** its browser checks (`tools/company-test.mjs`, `tools/street-test.mjs`), and nobody here played it.

### Verdict

A good playtest of the whole roadmap, which is what the owner asked for. It is safe as a trial and must not be
merged as it is. Fixes from the owner's iPad playtest are inside it and would help the live game sooner as a small
pull request of their own from `main`.

### Good

- **Isolated:** the sample starts (`company`, `afterrun`) need a preview build, `first5` and the memory-backed store
  (`src/companyTrial.ts`). No `countPlay` was added; no database change.
- **The cap:** depot levels raise the drivers' daily limit ($600, $900, $1,200), so a second van is not pointless
  (the roadmap's section 5).
- **One thing at a time:** story lines and offers wait during a fare or a depot order (`offersPaused`,
  `StoryUi.onMission`); an interrupted fare is retried or dismissed before other offers (`retryFare`).

### Watch

1. **Nothing is switched off for the live game.** "Pick up a passenger" (`#next-fare`, after any run) and the
   Company menu (from chapter 11) are not behind a preview switch. Merged, every player gets them. Bring parts
   over one small pull request at a time.
2. **The iPad fixes are inside it:** the property card opened by a tap from the lower left instead of covering the
   car (`src/streetUi.ts`, with `clearOf.ts` no longer moving the property panel), the camera's landing on slow
   devices, the shadow grid against shimmer (`src/game/shadowGrid.ts`), the stuck-car button (`Game.straighten`).
   Two of them need the owner's own yes, not a ride along:
   - **The first flat's offer waits for a tap** (`HomesUi.homeInvite`, `readInvite`): the step the 23 December
     counts read, and inside the hold. It may also mean fewer see the offer.
   - **Braking changes for everyone** (`Game.steerMine`, `brakeHold`): a brake near standstill stops the car dead
     (`c.vx = c.vy = 0`) and waits 0.24 s before reversing. The roadmap says measure before changing the car.
3. **Scope:** stock, property staff, a second branch, city travel and local sun light go well past "the smallest
   loop first" (roadmap, section 3). Played all at once, feedback spreads thin: its guide's steps 1 to 3 (fare,
   hire, recall) first.
4. **Provisional rules that are the owner's questions** (roadmap section 7): drivers earn only during play (the
   owner answered both ways on 3 and 6 December); a working car pays no fee, a parked one still pays $100; a home
   can be rented and be the depot at once. Built so that they can be played; not decided.

### Smaller

- The drawn SVG faces of the opening (`src/arrival.ts`) become one generated picture, `src/contacts.webp`
  (65 KB, 864 × 288): the owner's taste, and a download in the first minute.
- Some new code is dense and uncommented (`Game.lightAt`, `straighten`, `brakeHold`, parts of `main.ts`), unlike
  the rest: it matters when parts are brought over.
- Chapter 11 counts only taxi fares as routes a driver can work (`StoryUi.staffCount`, `r.fare`).
- No company milestone is counted yet (the roadmap's section 9): local only, in `3da-company`.

### Since

Codex split one piece out on 20 December: #123, the invitation timer's test fix. Whether the rest of the iPad
fixes come out the same way is the owner's call, asked on 19 December and not answered.
