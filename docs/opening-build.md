# The haulage opening: how to build the trial

Written 23 December 2026 by a Claude session as the designer's plan for two builders. **A plan. Nothing here
is built, and nothing here is a decision of the owner's beyond the sentences quoted under "The owner's word".**
The game was read on the branch `claude/haulage-opening` at `fe26aa26` (on top of `claude/pump-repair`).
Nothing was run, timed or played for this page: every distance, time and amount below is an estimate or a
number of this plan, to tune from play. Line numbers are those of that commit.

The trial runs behind **`?try=haulage`**, on a pull request's preview and on the dev server only, never in the
live game. With the switch off the game is today's game. It does not replace today's opening.

**Since 24 December 2026 this is no longer so:** the owner decided that the opening replaces the one there was,
and it is on with no word in the address. What the switch is now, and what differs between a preview and the
live game, is in [the last part of "As built"](#as-built-the-opening-becomes-the-games-opening). The plan below
is left as it was written.

Read with it: [the build plan](spedition-build-plan.md), [the lines](opening-lines.md),
[the numbers](opening-numbers.md), [the counts](opening-counts.md), [the pump](pump-repair.md),
[the picture](spedition-opening.svg) (older in four spots, see [contradictions](#contradictions-and-the-reading-chosen)).

## The owner's word

All of 23 December 2026. Quote these; invent no more.

- The player inherits an uncle's small haulage company: a flat, an old delivery van, a tenant, Otto. "Just use
  the word uncle." The company takes the player's name; with none, "Your haulage company".
- Five drives: to the lawyer, to the bank, the van home, one delivery, to the pump. (In the trial since 25
  December a sixth, pump to home, where Otto's offer is made:
  [opening-home.md](opening-home.md#the-owners-four-points-of-25-december-the-offer-at-home-the-bar-the-taxi-the-ring).)
- The player's own car: "It is when needed at the house no explanation game magic".
- The loan is a gag. At the bank the cash shows a minus; the bank explains it in one phrase ("Explain it at the
  bank with a sentence … One phrase is ok though"). Otto at the gate says his saved-up rent settles it: "Yes as
  a line Otto says, no sums shown". The minus is then gone. "it s just a gag at this point so it must not
  necessarily be accounted". "No debt hint at the bank, rent by the day": Otto hands over today's rent.
- Otto at the gate gives the one delivery: "He does offer the delivery and starts the tutorial doesn t he?"
- After the delivery the van breaks down. "The first repair is free as part of the story"; after it every pump
  repairs for $40 ("repair costs 40").
- Then Otto offers to drive. A no costs nothing: "the task stays same until the offer is accepted besides that
  nothing it is the tutorial". He asks again.
- "The damage physics should start only later."
- "Follow rule complexity slowly built up. commit to this": one new thing a drive, few words. No bins, no garbage truck, no gas
  station to buy, no Home screen (it waits on him).

## Rules of the trial that are not decisions

Built so that the trial can be played. Say so in the code's comments and in the devlog. The first five were
given to this plan; the rest are this plan's own.

1. Otto takes one of two deliveries and the player drives the other.
2. The van is repaired at once at the pump.
3. The van cannot be wrecked, and takes no harm, before the first repair is had.
4. No fines and no police chase until the opening is done.
5. After a yes Otto's rent stops (his line says so).
6. The home is the spot the visit starts at. No home, tenant or garage record is made: saves stay as they are.
7. At the bank the player is put into the van when the card closes. (The other way, walking to it, is in
   [open points](#open-points-for-the-owner).)
8. Otto's delivery ask at the gate has one button. It cannot be refused.
9. The delivery cannot be lost: too late or put down, it begins again from where the player is.
10. The opening ends with the yes to Otto (`done`). The delivery the player then drives is ordinary play.
    (No longer so: it ends at home, see [after the owner's drive](#after-the-owners-drive-the-end-at-home).)
11. After a no the player drives one delivery, and Otto asks again at its end.
12. Otto is not hired anywhere: his yes is a flag in the opening's record and a line. His van and his delivery
    are not shown and pay nothing. (No longer so: his delivery brings $96, paid as he reports at home.)
13. With the switch on, the trial runs for any browser whose record is not `done`, also one that has played
    before. Money earned in it is real cash of that browser's game, as in any play.
14. When the opening is done, today's story begins as for a player who skipped the tour: its chapter 1 opens.
15. The amounts: the minus 1,200, today's rent 60, the delivery's own pay 120, the van's condition after the
    breakdown 33.
16. Where no bank or no pump is in reach, a made-up spot stands in, with a ring and no symbol.

## What a first visit does today

### The start

| Step | Where | What |
| --- | --- | --- |
| A place is chosen | `go()` `src/main.ts` 571 | builds `Game` and every screen class once (597–928), then `await game.start(at, afterRun ? 'van' : 'sedan')` (945) |
| The square, the car | `Game.start` `src/game/game.ts` 1119 | loads the 1,500 m square, stands a car of the starter kind at the kerb (`parkedBeside`, 2324), the player on foot beside it, the camera at 1,100 m for the descent. `'van'` is a starter kind already |
| What is played | `go()` 951–979 | Christmas run first (`xmasNow`, 958: until 26 December every visit's first place, new players too; `?try=nochristmas` switches it off in `game/christmas.ts` 48); else a friend's link; else `startRun()` (a run of three, 126) or `game.openPlay()` |
| The banner | `arrive()` 1034 | the place's name and one line (`T.runArrive`, `T.openJobsArrive`, … 1053–1057) |
| The first card | `begin()` 1085 | party, invitation, rival, guessed city return early; a coached browser gets a toast (1124) or the open-jobs note (1114); **a new one gets `step = 0` and `game.markStart = true` (1126–1131): the tour** |

### The tour

- `step` (1507) is -1 or 0…3; `TOUR` (1500) holds the words; `tourMove` in `src/tourSteps.ts` 49 says when a
  step is passed (in a car, a package on board, the first delivery).
- `tour(h, dt)` (1600) is called every frame from `frame()` (2483). With `step < 0` it returns at once
  (1602–1607) unless the tour was skipped (`afterSkip`).
- It counts: `countTour('1')` (1610) and on each step (`tourOn`, 1539); `journey.start()` (1612) for a
  newcomer; `journey.mark(...)` (1626, 1692, 1693). `countPlay('tour', 'skipN')` 1731, `'left1'` 1741.
- `endTour()` (1560) writes `3da-coached`. `coached()` (1472) reads it; `firstLook()` (1485) shapes the start
  screen from it.
- **`journey` cannot send a word in a page where `journey.start()` never ran**: `newJourney` in
  `src/linkCount.ts` (`mark` drops everything before `begin`). Its other callers are `go()` 663–664
  (`journey.delivery()`, `'timeout'`, both behind `!storyQuiet()`), `main.ts` 1995 (`'story'`/`'jobs'`), and
  `countFirstHome` in `linkCount.ts` (`'keys'`, `'repair'`).
- **`countTour` is only called from `tour()` with `step >= 0` or `afterSkip >= 0`.**

So: a page in which `step` stays -1 sends no `tour` word and no `journey` word. That is the whole guard.

### The story's chapters 1 to 3

- `src/game/story.ts` 324 (`finished`) and 363 (`played`): chapter 1 is a delivery, chapter 2 a second one,
  chapter 3 a home bought and the first flat repaired, each counted from the chapter's `base`.
- `StoryUi.tick` (`src/storyUi.ts` 700) returns at once while `host.quiet()` is true, and so do its other
  entries (181, 201, 480, 913, 926, 943). `host.quiet` is `storyQuiet` (`main.ts` 2821).
- `storyQuiet()` also gates: the street's delivery line (653), the journey words (662–665), the savings meter
  and the move-in clock (904, 916), the doorbell (845), the company screen (808).
- The first-home offer: `HomesUi.missionTick` (`src/homesUi.ts` 609). After the first delivery it says "one
  more for a flat" unless `host.explainingFlat()` answers (`main.ts` 709); the offer card needs two deliveries,
  $200 (`FIXER_AFTER`, `FIXER_MIN`, `game/renovation.ts` 43–45) and `host.blocked()` false (`offersBlocked`,
  `main.ts` 1144). `countFirstHome` is called at 632, 716, 723, 822, 2162 of `homesUi.ts`.

## Where the trial steps in

All in `src/main.ts`, plus one switch in `src/game/game.ts`. `opening` is the one `OpeningUi`, null with the
switch off, so every `opening?.…` below is false or undefined then and the line behaves as today.

| # | Line | Change |
| --- | --- | --- |
| 1 | 34 | import `OPENING_TRIAL` and `OpeningUi` |
| 2 | by 120 | `let opening: OpeningUi \| null = null;` |
| 3 | 774–794 | the pump's screen is made when `PUMP_TRIAL.on \|\| OPENING_TRIAL.on`, with `trial: { on: true, jobs: PUMP_TRIAL.jobs }`, and gets `free: () => !!opening?.repairDue()` and `freeUsed: () => opening?.repaired()`. Its `quiet` stays as it is (`step >= 0`): the opening keeps `step` at -1, so the pump is not silenced by it ([pump notes](pump-repair.md), trial rule 3) |
| 4 | after 794 | `if (OPENING_TRIAL.on) opening = new OpeningUi({ … })` (host below), and `window.opening = opening` for the browser check. After the pump, because it wraps `game.offerWait` |
| 5 | before 945 | `const opens = !!opening?.wanted({ guess: dropping \|\| !!secret, sent: !!sent, party: !!linkParty, invite: !!linkInvite, demo: companyDemo \|\| afterRun, baked: !!BAKED });` then `game.start(at, afterRun \|\| (opens && opening!.inVan()) ? 'van' : 'sedan')` |
| 6 | 958 | `xmasNow` begins with `!opens &&`. No `nochristmas` is needed to try the opening |
| 7 | 978 | a branch before `sent \|\| mode === 'run'`: `else if (opens) { game.openPlay(); xmasStarted = true; }` (the opening is the visit's first place: no Christmas run follows it in the same visit) |
| 8 | 1053 | `arrive()`: before `game?.run.over`, `opening?.running() ? opening.arriveLine()` |
| 9 | 1113 | `begin()`: after the guessed city's block and before `if (game?.run.over && coached())`: `if (opening?.running() && opening.begin()) return;` (`begin()` picks the places; false where none can be laid out, and the visit is then today's) |
| 10 | 1126 | `else if (step < 0 && !opening?.begun())`: a browser with a record of the opening never gets the tour while the switch is on. Without this a browser that finished the opening would get the tour on its next visit, since the opening does not write `3da-coached` |
| 11 | 2821 | `storyQuiet()`: `\|\| !!opening?.running()`. This one line silences the story, the journey words of 663–664, the street's delivery line, the savings meter, the move-in clock, the doorbell and the company screen |
| 12 | 1144 | `offersBlocked()`: `\|\| !!opening?.running()` (the homes' cards and events, the garage's panel, the story's messages) |
| 13 | 696, 737, 797 | the `quiet` of the depot, the garage and the crew: `step >= 0` becomes `tutoring()`, a new `const tutoring = () => step >= 0 \|\| !!opening?.running();`. The garage's `quiet` is also what keeps `noteRoute` from writing a route for the opening's delivery (`garageUi.ts` 181). **Not** at 781, the pump's |
| 14 | 819, 845, 2485, 2487 | the same `tutoring()` in `story.blocked`, `doorbell.quiet`, `company.team.paint` and `street.paint` |
| 15 | 709 | `explainingFlat`: `opening?.running() ? 'wait' :` in front, so "one more for a flat" is not said after the opening's delivery |
| 16 | 2026 | `put('cash', opening?.cashText(h.cash) ?? fmtMoney(h.cash));` |
| 17 | 2048–2053 | a task line: `const openingTask = h.target?.kind === 'guide' && !h.job ? opening?.taskLine(far(toGoal)) ?? null : null;`, part of `hideJob`, and a branch before `bellTask` that puts it with `dataset.kind = 'story'` |
| 18 | 3086 | `if (!BAKED && OPENING_TRIAL.on) countOpeningBack();` beside `countVisit` |

`src/game/game.ts`, one switch (build A):

```ts
/** No heat and no fine while set: the haulage opening's trial (`openingUi.ts`), not a decision. False in the live game. */
lawOff = false;
```

- `offence()` 2428: `if (this.lawOff) return;` as its first line. No heat, so no chase and no "caught".
- `fine()` 2551: `const cost = this.lawOff ? 0 : …`. A player knocked down on foot (4144) still starts again
  beside a car, since something has to happen at health 0; it costs nothing.

Nothing else in `game.ts` changes. Roads, collisions, doors, saves and shared scores are not touched.

**Who gets the opening** (`wanted`): the switch is on, the record's stage is not `done`, and the visit is not a
guessed city, a friend's run, party or invitation, a Christmas wish, a company or after-run sample, or a baked
page. Those keep their own start, as the build plan's package 2 asks.

## Places, markers and arrival: what exists

- **A package's ring**: `Marker` (`game.ts` 126), laid by `markerAt` (2679) at a place on the earth; taken
  within 6.5 m.
- **An order**: `Game.startOrder(o: OrderRun)` (907, type at 227): `openPlay()`, then one ring at `o.pick`
  and nothing else (2828–2841); within 6.5 m of it `takeOrder` (2975) makes a `Job` to `o.drop` with a supply
  run's clock plus 15 s and `o.pay`; delivered within 6.5 m of the drop (2727), which pays, adds one to
  `delivered`, emits `{ kind: 'delivered', job: 'supply', order: o.id }` and calls `onJobEnd('delivered')`.
  Too late: `onJobEnd('late')` and `order` is null again (2767–2774). `Job` is a public field.
- **A way without a load**: `game.guide = { x, y }` (584), local metres: the arrow, the road line and the
  little map lead there while `run.over` and no job, order or party is on (`goal()` 3278, `hud()` 4660).
  Nothing is drawn at the spot and nothing notices arrival: whoever set it checks the distance
  (`naviTick`, `main.ts` 395, uses 30 m; the garage and the homes alike).
- **`game.teamTarget = { x, y }`** (586): as `guide`, and before it. While it is set and no job or order is
  on, `jobs()` returns at once (2693: no package is laid out, none offered), `offersPaused` is true (700–707),
  the square is kept from changing (1264–1269), and package rings are hidden (3980). `teamDrive.ts` 63–68
  sets it together with `game.ring(...)`: the pattern to follow.
- **A ring of one's own**: `game.ring(colour, x, y)` (1363) returns `{ remove }`; it goes with the square.
- **The story's destinations** are `game.guide` too (`storyUi.ts` 1040–1075), the homes' (`homesUi.ts` 627–682)
  and the bank's (1116–1128).
- **The pump's car to find**: `planFind`/`startFind` (3471, 3517), a circle and a parked car. Not needed here.
- **Being at a pump**: `Game.pumpHere()` (3251): in a car within 14 m of the road spot beside a fuel
  service, or of its symbol.
- **Real places of the square**: `world.services` (`fuel`, `fire`, `police`; `game/world.ts` 377, filled at
  666–671), `world.banks` (380, 673–676), `world.garages`, `world.lots` (396, homes' lots). Fuel, fire, police,
  banks and garages are made up where the map has none, about one per 1.2 km cell
  (`inventServices`, `game/services.ts` 288), so most squares have a pump and a bank, but not every one.
- **Roads**: `world.roads.nearest(x, y, maxD, 'traffic')` (916), `.point(line, s)` (1004),
  `.randomPlace('traffic', x, y, minD, maxD, rnd)` (1073), `.field(x, y)` (416) and
  `.route(field, fromX, fromY)` (488) for the way by road in metres and whether it runs `against` a one-way
  street. `onAlong(roads, from, metres)` and `streetAt` in `game/firstDelivery.ts` (160, 145) walk on along the
  street a car faces. `startSpot` and `besideCar` in `game/startSpot.ts` (57, 77) find the kerb for a car.
- **The square**: 1,500 m across (`AREA_SIZE_M`, `world.ts` 46). The next one loads once the player is 450 m
  from its centre (`RECENTRE_M`, 49). `guide` and `teamTarget` are local metres and go stale then; places on
  the earth (`LngLat`) do not.

## The five destinations, the smallest way

Kept in the record as places on the earth. Picked once, in `begin()`, when the square is loaded; kept over a
reload (a reload starts at the same spot, since `save(at)` and the address keep where the place was started).
Picked again only if a kept place lies outside the loaded square.

`pickPlaces` in `src/game/opening.ts`, from the start car's spot `S`:

1. **Home = `S`**, the road spot the visit starts at (trial rule 6).
2. **Pump**: of `world.services` with `kind === 'fuel'` (made-up ones count), the road spot beside each
   (`roads.nearest(s.x, s.y, 150, 'traffic')`, as `stationHere` does); keep those inside the square by 200 m.
3. **Bank**: of `world.banks`, the same.
4. Sample about 40 road spots with `roads.randomPlace('traffic', Sx, Sy, 150, 600, rnd)`, inside the square by
   200 m, and work out ways by road with `field` and `route`. A way is good if it is not `against` and lies
   in its band.
5. Choose, by `choose()` (a function of plain numbers, see tests):
   - bank `B`: the real or made-up bank with way `S→B` in 350–900 m, nearest first; else a sampled spot
     (`made: true`).
   - lawyer `L`: a sampled spot with `S→L` in 250–500 and `L→B` in 250–600, nearest to 400 and 400. First try
     `onAlong(roads, streetAt(start car), 350)`: straight on from the parked car, never against a one-way.
   - pump `P`: the fuel spot with way `S→P` in 300–1,000; else a sampled spot (`made: true`).
   - customer `C`: a sampled spot with `S→C` in 300–500 and `C→P` in 300–600.
6. If a band finds nothing, widen it once by half; if still nothing, `begin()` returns false and the visit is
   today's (a thin map).

Target ways: lawyer 300–450 m, bank 300–500, home 300–700, customer 300–500, pump 300–600: about 2.2 km in
all. At a careful 8 m/s that is under five minutes of driving; with seven short cards the whole lies near six
active minutes. **An estimate: nobody has driven it.** The browser check prints the ways it found.

**No bank in the square:** a sampled spot, ringed; the bank's card and words are the same. The map then shows
no bank symbol there, and the game claims one. Accepted for the trial (rule 16).

**No pump in reach:** `pumpHere()` needs a fuel service, so the pump's screen cannot do the repair at a
made-up spot. The opening then does it itself on arrival: `makeWhole` (`game/repair.ts`), `countPump('free')`,
the same line. One code path in build B, marked as the fallback.

**The way there, by stage:**

| Drive | Leads by | Arrival |
| --- | --- | --- |
| 1 lawyer, 2 bank, 3 home | `game.teamTarget` + `game.ring(RING.home, …)`, as `teamDrive.ts` does. It keeps packages, station cards, homes' panels and a change of square away with no new switch | within 12 m, slower than 1.2 m/s, in a car or on foot, no card up |
| 4 delivery | `game.startOrder({ id: 'opening', pick: <where the van stands>, drop: C, pay: 120, say: '' })`; `teamTarget` null | the game's own: `onJobEnd('delivered')` |
| 5 pump | `game.guide` + a ring. Not `teamTarget`: it makes `pausedBesideJob` true and the pump's screen would stay quiet (`pumpUi.ts` `busy`) | the pump's screen: `freeUsed()`; at a made-up pump the opening's own check |

In drive 5 the stations' packages are laid out again. Their cards are held back through the existing hook:
the opening wraps `game.offerWait` (580), `const before = game.offerWait; game.offerWait = () => this.running() || !!before?.();`
(the pump's screen sets it in its constructor, so the opening is made after it).

Each tick the opening puts its target back if something cleared it (`Game.start` nulls `teamTarget`, 1136),
and works the local spot out again from the place on the earth when `game.world` is another object.

## Cars, cards, cash, fines and harm

- **The own car to the van.** `game.place('van', x, y, th, { colour })` (1316) stands a van at the kerb beside
  the bank (`startSpot` + `roads.lanePoint`, as `parkedBeside` does); `game.seat(van)` (1342) puts the player
  in it and lets go of the sedan, which stays where it is. At home a sedan is stood at the kerb with
  `game.place('sedan', …)` and the one left at the bank is taken out with `game.remove(car)` (1329): "It is
  when needed at the house no explanation game magic". A reload from the stage `home` on starts beside a van
  (change 5).
- **If the van is gone** (sunk: `sink()` 1396; or dropped with a square): a new one stands beside the player,
  silently. The same magic, a trial rule.
- **A card with a person's line.** `missionCard(title, text, yes, no, answer, kicker)` (`main.ts` 1174): it
  holds the game (the clock and the active time stop). `no = ''` hides the second button (1191), so a line
  with one button is a card with `no` empty. The kicker is the speaker ("Otto"). The portrait row
  (`#contact-note`, `message()` in `src/arrival.ts` 11) is only shown for two fixed titles and belongs to
  today's cast; the opening does not use it. `workContacts.ts` builds offers for hired people and needs homes
  and a garage: not used.
- **The first seconds.** `host.firstStep(true)` (`main.ts` 1555) rings the starting car and pulses the Get in
  button, as the tour's first step does. Until the player is in the car and has driven 30 m, the opening shows
  one line in `#coach` (index.html 154; the tour leaves it alone while `step < 0`) with the tour's own words:
  `T.tourGetInKeys`/`Touch`, then `T.firstDrive.driveKeys`/`drag`. `#coach-skip` hidden. No new words.
- **The cash with a minus.** `game.cash` cannot go below 0 (`game.ts` 453) and is not touched. The record
  holds `debt: true` from the bank's card to Otto's line; `cashText(cash)` then returns
  `'−' + money(DEBT - cash)` and the opening shows the caption "Your uncle's debt at the bank" in a
  `<small id="opening-debt">` it makes itself after `#cash` (index.html 79), with a red class in
  `src/styles.css`. It calls `host.invalidate()` (`invalidateBoxes`) when the caption comes and goes, so the
  arrow keeps clear of the taller box.
- **Fines and the police**: `game.lawOff = true` while the opening runs, false at `done` and on a visit the
  opening does not own.
- **Harm**: `Car.dent` (`game/cars.ts` 262, used at 426) is how much of a knock becomes damage. The opening
  sets `game.car.dent = 0` for whichever car the player drives until the free repair is had, and back to 1 on
  the car driven at `repaired`. An existing field, no switch on `Game`. "The damage physics should start only
  later."
- **The breakdown**: at `delivered`, and for as long as the stage is `pump`, the car driven has at most 33:
  `if (car.hp > LIMP_HP) car.hp = LIMP_HP`. Under 35 a car is slow and smokes (`cars.ts` 329). Written as a
  rule of the tick, so a reload and a change of car keep it.
- **Otto's rent**: `game.cash += OTTO_RENT; game.onSave();`, once (`rent: true` in the record).

## The state machine

A stage is what the player is on the way to. Counts are `src/linkCount.ts` 426–526.

| Stage | Begins | On the screen | Ends when | Counted as it ends |
| --- | --- | --- | --- | --- |
| `lawyer` | `begin()`, first visit | banner and task: "The lawyer is expecting you."; the get-in line | stopped at `L`; the lawyer's card closed | `countOpening('begin')` as it begins; `countOpening('lawyer')` on arrival |
| `bank` | | task: the bank | stopped at `B`; the bank's card closed: `debt` on, the van stood, the player seated | `countOpening('bank')` |
| `home` | | the minus and its caption; task: home | stopped at `S` | `countOpening('home')`, `countOpeningHomeTime(record.s)` |
| `gate` | on arrival | Otto's card (the line, one button): `debt` off, rent paid once. Then his second card: the delivery (one button) | the second card closed | |
| `delivery` | | the order's own line and clock | `onJobEnd('delivered')`. Any other outcome: the order begins again from where the player is | `countOpening('delivered')`; the customer's card, then the line "The van is done for today…" |
| `pump` | | the car at 33; task: the pump | the pump's `freeUsed()` (or the made-up pump's arrival) | `countOpening('pump')` the first time `game.pumpHere()` is true (or within 14 m of a made-up pump); `countOpening('repaired')` |
| `offer` | at once, at the pump | the pump's line as a card, then Otto's offer with yes and no | yes | `countOtto('shown')` each time his card comes up; `countOtto('no')`; `countOtto('yes')` then `countOpening('done')` |
| `done` | | "Good. I drive for you now…"; one delivery begins as an ordinary order | never | |

After a **no**: "All right. The offer stands.", nothing is taken, an order begins (`record.driving = true`),
and at its end, whatever the outcome, Otto's card comes with "Two again. Shall I take one this time?".

`countOpeningHarm`: harm is off until `repaired`, and the breakdown is the story's, so it is **not** counted as
`limp`. Between `repaired` and `done` (the drives after a no) harm is on: `limp` the first time the car driven
is under 35, `wrecked` at 0. Read these two as "after a no" only, for as long as rule 3 stands.

### The one key

`haulage-opening` in `localStorage`, read and written only with the switch on. **Not** a `3da-` name: every
`3da-` key is gathered into an online save and replaced when one is loaded (`src/cloud.ts` 85–96, 225–244),
and saves stay as they are. In a preview every key is kept under the preview's own prefix anyway
(`tools/preview-storage.js`), and with `?first5` in memory only: `?first5&try=haulage` is a first visit on
every reload.

```ts
interface OpeningRecord {
  v: 1;
  stage: 'lawyer' | 'bank' | 'home' | 'gate' | 'delivery' | 'pump' | 'offer' | 'done';
  /** places on the earth; `made`: no bank or pump of the map there */
  places: { lawyer: LngLat; bank: LngLat & { made?: true }; home: LngLat; customer: LngLat; pump: LngLat & { made?: true } } | null;
  /** the minus is showing */
  debt: boolean;
  /** today's rent was handed over */
  rent: boolean;
  /** the free repair was had */
  free: boolean;
  /** after a no: a delivery is being driven before Otto asks again */
  driving: boolean;
  /** Otto said yes to */
  otto: boolean;
  /** active seconds in the opening so far, over reloads: for the time to the home */
  s: number;
}
```

Nothing else: no name, no address in words, no day. `readRecord(raw)` answers a fresh record for anything it
cannot read. Written at each change of stage and every 5 s of play (`s`).

`?try=haulage,again` clears the key as the page opens, so the owner can play it twice in one preview. Since
the review ([below](#after-the-review)) the counts keep nothing in the browser where nothing is sent, so a
second play lists every stage again. Cash is not put back: the rent and the deliveries' pay of the first play
stay in that browser's game.

### A reload, stage by stage

The page starts where the place was started, which is the home.

| Stage | After a reload |
| --- | --- |
| `lawyer`, `bank` | beside the own sedan at the start; the same places; on from there. `begin` is listed once a page where nothing is sent (a preview, the dev server), once a browser in a game that sends its counts |
| `home` | **in the van at the bank**, the minus showing: the drive home is still to be made (`atBank`; the van the visit started beside at the home is taken away). Until the review the page started at the home and the drive was skipped and counted |
| `gate` | beside the van at home; Otto's cards again; the rent only if `rent` is false |
| `delivery` | beside the van at home; the order begins again from there, clock fresh |
| `pump` | beside a whole van; in it, the tick sets 33; the way to the pump |
| `offer` | Otto's card again once the camera is down (counted `again`); `driving` is dropped: he asks at once |
| `done` | today's game. `opening.begun()` keeps the tour away; `countOpeningBack()` runs as the page opens |

Another city chosen mid-way: the stage is kept, the places are picked again there.

### What `done` leaves behind

- `running()` is false: `storyQuiet()`, `offersBlocked()` and `tutoring()` are today's again, `lawOff` false,
  harm on, the pump charges $40 at every pump for as long as the switch is on.
- **Changed by the review ([below](#after-the-review)): with the switch on the story stays quiet after `done`
  too.** As first built: the story (`3da-story`) begins on its next look: what the player has is ticked silently and **chapter 1,
  "Arrival", opens**, asking for a delivery counted from that moment (`begin`, `story.ts` 424). The delivery
  after the yes does it; "Making rent" and the first-home offer follow as today. Proposed as the least
  surprising, because it is exactly what a player who skipped the tour gets. **A trial rule (14), not agreed:**
  what becomes of chapters 1 to 3 is the build plan's "Later", on the owner's word.
- Cash, the number of deliveries, the driving skill and trophies earned are the browser's ordinary game, as
  after any play. No home, no tenant, no garage, no hire.
- The next visit starts beside a sedan, as every visit does.

## The module split

### `src/openingTrial.ts` (build A)

The pattern of `src/pumpTrial.ts`:

```ts
export interface OpeningTrial { on: boolean; again: boolean }
export function openingTrial(search: string, allowed: boolean): OpeningTrial;
export const OPENING_TRIAL: OpeningTrial; // isPreview() || import.meta.env.DEV, read once
```

### `src/game/opening.ts` (rules, no screen, no DOM; build A, extended by B)

```ts
export const KEY = 'haulage-opening';
export const DEBT = 1200, OTTO_RENT = 60, DELIVERY_PAY = 120, LIMP_HP = 33; // this plan's numbers
export const ARRIVE_M = 12, ARRIVE_SPEED = 1.2;
export type Stage = …; export const STAGES: readonly Stage[];
export interface OpeningRecord { … }
export const fresh = (): OpeningRecord;
export function readRecord(raw: string | null): OpeningRecord;
export function loadRecord(): OpeningRecord; export function storeRecord(r: OpeningRecord): void; export function clearRecord(): void;
/** from this stage on the player drives the van: the starter kind of a reload */
export const inVan = (s: Stage): boolean;            // home, gate, delivery, pump, offer
/** the ways one candidate has, and the bands: pure numbers */
export interface Cand { at: number; metres: number[]; against: boolean }
export function choose(cands: Cand[], bands: Array<[number, number]>, ideal: number[]): number | null;
/** the five places for a square, or null */
export function pickPlaces(world: PlacesWorld, start: { x: number; y: number; th: number }, rnd?: () => number): Places | null;
// build B:
/** what Otto's card does next: pure */
export function ottoAfter(r: OpeningRecord, answer: boolean): OpeningRecord;
```

`PlacesWorld` is the part of `World` it reads (`roads`, `services`, `banks`, `half`, `proj`), so a test can
hand it a small net.

### `src/openingUi.ts` (the screen; build A makes it, build B fills three stages)

```ts
export interface OpeningHost {
  game: Game;
  trial: OpeningTrial;
  toast: (text: string, kind?: 'good' | 'bad' | 'info', ms?: number) => void;
  card: (title: string, text: string, yes: string, no: string, answer: (yes: boolean) => void, kicker?: string) => void;
  /** another card, a menu, the map, a result */
  blocked: () => boolean;                 // screenBusy
  firstStep: (on: boolean) => void;
  /** the player's name for the company, '' where none is kept */
  name: () => string;                     // lastName (scores.ts 72)
  touch: () => boolean;
  invalidate: () => void;                 // invalidateBoxes
}
export class OpeningUi {
  constructor(host: OpeningHost);         // with the switch off: returns at once, reads and writes nothing
  wanted(v: { guess: boolean; sent: boolean; party: boolean; invite: boolean; demo: boolean; baked: boolean }): boolean;
  running(): boolean;                     // this place is the opening's and it is not done
  begun(): boolean;                       // a record beyond a fresh one, or done
  inVan(): boolean;
  begin(): boolean;
  arriveLine(): string;
  cashText(cash: number): string | null;
  taskLine(far: string): string | null;
  repairDue(): boolean;                   // build A: false
  repaired(): void;                       // build A: nothing
  places(): Record<string, { x: number; y: number }> | null; // local metres, for the browser check
  tick(dt: number): void;                 // public for the tests; pushed to game.ticks
}
```

**The seam between the builds.** Build A's machine has every stage in its type and a table of handlers. For
`delivery`, `pump` and `offer` build A has one stand-in, `rest()`: it sets the stage to `done` **without**
counting `done` and says nothing, so build A's pull request can be played to the gate and leaves an ordinary
game. Build B replaces `rest()` and nothing else of A's.

### Build A: the switch, the record, stages `lawyer` to `gate`, the frame

Files: `src/openingTrial.ts`, `src/game/opening.ts`, `src/openingUi.ts`, `src/main.ts` (changes 1–18, with 3's
hooks answering false until B), `src/game/game.ts` (`lawOff`), `src/styles.css` (the caption), the three
language files, `tests/opening.test.ts`, `tests/game.test.ts`, `tools/opening-test.mjs`, a devlog entry.

Tests (`tests/opening.test.ts`, set up as `tests/pump.test.ts` is: `three` mocked, `linkCount` mocked into a
list):

- the switch: on with `?try=haulage` only where allowed; `again`; off for `?try=pump`;
- with the switch off `new OpeningUi(host)` pushes no tick, wraps nothing, and never reads or writes `KEY`
  (spy on `localStorage`);
- `KEY` does not begin with `3da-`; `readRecord` gives a fresh record for null, rubbish, an unknown stage,
  another `v`;
- `choose`: inside the bands, nearest the ideal, never one that is `against`, null when none fits;
  `pickPlaces` on a small net: five places inside the square, the home is the start, a real bank and pump
  taken when in reach, `made` when not;
- arrival: nothing while moving or 20 m off; once, when stopped within 12 m; not while `blocked()`;
- the stages in order, with what is counted: `begin`, `lawyer`, `bank`, `home`, a home-time band from
  `record.s`; **`countPlay` never called with `tour` or `journey`**;
- the minus: `cashText` null before the bank, `−$1,200` after its card (and `−$1,150` with $50), null after
  Otto's line; `game.cash` unchanged by it;
- the rent once: a second `OpeningUi` on the same storage at `gate` pays nothing more;
- a reload at each of A's stages: `inVan()`, the stage kept, the places kept;
- `wanted` false for a guessed city, a sent run, a party, an invitation, a sample, a done record;
- every new word is in `en`, `de` and `pt`, and each line of [opening-lines.md](opening-lines.md) equals its
  entry (the test reads the table: "use them as written").

`tests/game.test.ts`: with `lawOff` an offence adds no heat and a fine takes nothing; without it both are as
before (a test that fails before the change).

### Build B: stages `delivery`, `pump`, `offer`, the end, their counts

Files: `src/openingUi.ts` (`rest()` replaced), `src/game/opening.ts` (`ottoAfter`), `src/main.ts` (nothing
new: change 3's hooks now answer), the three language files (B's lines), `tests/opening.test.ts`,
`tools/opening-test.mjs`, `docs/opening-counts.md` and `docs/pump-repair.md` brought in step, a devlog entry.

How:

- `delivery`: `game.teamTarget = null`, `startOrder`; `game.onJobEnd` is wrapped (keep `main.ts`'s own, call
  it first). After the take, `game.job.left = game.job.clock0 = Math.max(game.job.left, 240)`: a generous
  clock, as package 4 of the build plan asks. `game.events` listeners that see the delivery: the depot
  (`depotUi.ts` 62, an unknown id: check that it does nothing), the garage (silenced by change 13), the
  company (`companyUi.ts` 89: looks the id up, finds none), the trophies (as in any play).
- `pump`: `repairDue = () => stage === 'pump' && !record.free`; `repaired()` sets `free`, `dent = 1`, counts,
  and opens the pump's card with the line. The pump's own toast `T.pumpFree` comes too; if both read as one
  too many, drop the toast for a host that has `freeUsed` (one line in `pumpUi.ts`, with its test).
- `offer`: `card(company name, line, T.openingOttoYes, T.openingOttoNo, answer, 'Otto')`.

Tests added:

- the delivery starts an order to the customer; `late`, `caught`, `dropped` start it again and count nothing;
  `delivered` counts once, shows the customer's line, and the car driven is at 33 and stays there;
- harm: `dent` 0 on the car driven until `repaired`, 1 after;
- `repairDue()` only at `pump` with `free` false; `repaired()` counts `repaired`, and with `pumpDoes` the next
  stop is `offer` (paid) or `short`;
- the made-up pump: repaired on arrival, `countPump('free')`;
- Otto: shown counts `shown`; no counts `no`, cash unchanged, a delivery begins, and at its end the card comes
  again with the "again" line; yes counts `yes` then `done`, `running()` false, `lawOff` false;
- a reload at `delivery`, `pump`, `offer` and `done`.

### The browser check, `tools/opening-test.mjs` (A writes it to the gate, B to the end)

In the style of `tools/pump-test.mjs`: the dev server, the stand-in map (`tools/stand-in-map.mjs`),
`**/*.supabase.co/**` answered 503, the car stood by hand at `opening.places()` because the test browser is
too slow to drive. A fresh browser, no seed, `?try=haulage` (no `nochristmas`: the opening must take the
Christmas run's place by itself).

1. Landed: no tour card ("1 of 4", `T.tourStep`), the get-in line, the starting car ringed, the banner's line, the task line.
2. At each place: nothing while rolling; stopped, the card with the line as written, in English; one pass in
   German and one in Portuguese reads each card once.
3. After the bank: `#cash` begins with "−", the caption is up, `game.cash` is unchanged, the player sits in a
   van. After Otto: the minus and the caption are gone, the cash is up by the rent, once.
4. `page.reload()` at `bank`, `home` and `pump`: the stage is kept, a van from `home` on.
5. The delivery: stood at the drop, "Delivered"; `#carhp` under 35%.
6. At the pump: the bar full, the cash unchanged, no price card. Then Otto: no, a delivery, his card again,
   yes. Then a dented car at a pump is asked $40.
7. The words that would have been counted, read from the page
   (`(await import('/src/linkCount.ts')).notSent()`): `opening` begin, lawyer, bank, home, a home band,
   delivered, pump, repaired, done; `otto` offered, no, again, yes2; `pump` free; **none of kind `tour` or
   `journey`**, no `firsthome`.
8. `localStorage`: `haulage-opening` holds `done`; `3da-coached`, `3da-story` (until done), `3da-homes`,
   `3da-garage` were not written by the opening.
9. The switch off (`?try=nochristmas`, a fresh browser): the tour's first card as today, `tour` 1 kept, and no
   `haulage-opening` key. And `?try=haulage` with a seeded friend's run link: the run, not the opening.
10. A phone (390×844, touch): the cards cover no button; `PHONE_SHOT` keeps a picture of the minus.
11. It prints the five ways by road it found, in metres.

`tools/first-minute-test.mjs` and `tools/pump-test.mjs` must pass unchanged.

## The words

From [opening-lines.md](opening-lines.md), as written, under keys `opening…` in `en.ts`, `de.ts`, `pt.ts`.

**Not in that page, and needed.** Drafts of this plan for the owner to change, German and Portuguese not read
by a native speaker:

| Key | English | Deutsch | Português |
| --- | --- | --- | --- |
| `openingLawyer` (kicker) | The lawyer | Der Anwalt | O advogado |
| `openingBank` (kicker) | The bank | Die Bank | O banco |
| `openingCustomer` (kicker) | The customer | Die Kundin | A cliente |
| `openingToBank` (task) | To the bank | Zur Bank | Ao banco |
| `openingToHome` (task) | Drive the van home | Fahr den Transporter nach Hause | Leve a van para casa |
| `openingToPump` (task) | To the pump | Zur Tankstelle | Ao posto |
| `openingCompany(name)` | `${name}` Haulage | Spedition `${name}` | Transportadora `${name}` |

Reused: "Otto" as a kicker needs no key; `T.gotIt` for a card's one button; `T.takeJob` for the delivery's;
`T.thePump` for the pump's line; the tour's get-in and drive lines. The company's name is the title of the
lawyer's card and of Otto's cards: `openingCompany(name)` with a name kept in `3da-name`, else "Your haulage
company".

## As built

Added 23 December 2026 by the session that built the later stages. Both builds are on `claude/haulage-opening`.
The plan above stands as it was written; where the build differs from it, this section is right. None of it is
a decision of the owner's.

**Build A** (the switch, the record, the frame, `lawyer` to `gate`): its departures are in
[HANDOFF.md](../HANDOFF.md) (the places are picked from the player's spot; the host has `coach` and `caption`
and no `toast`; the minus shows as the bank's card opens).

**Build B** (`delivery`, `pump`, `offer`, the end):

- **The record** has `asks` (how often Otto was turned down) in place of `driving`. "A no changes nothing but
  the ask number" is then true of the record itself (`ottoAfter`), and the number picks his line: the offer the
  first time, "Two again…" after a no, over a reload too. That a delivery is being driven after a no is kept in
  the page's memory only: a page loaded again asks at once, as the plan's reload table says.
- **The delivery is seen through `game.events`** (`delivered` with the order's id `opening`), not by wrapping
  `game.onJobEnd`. Too late, caught or put down is seen as "no order and no job on": it begins again from where
  the player stands. The goods lie where the player stands, so they are on board at the next step.
- **The clock.** The plan set it to at least 240 s. A job pays $2 for every second left over, so with 240 s
  the delivery paid the most a job can, $300, instead of $120 and a little (seen in the browser check). Built
  instead: the game's own clock for the way, which holds at 20 s and never runs out (`DELIVERY_HOLD`). The pay
  is the order's $120, plus the time left over and a fifth for a van without a new dent, as any supply run.
- **`Game.takeOrder`** says nothing where an order has nothing to say (`say: ''`): before, an empty line was
  shown. The one change to `game.ts` beyond `lawOff`.
- **The breakdown's line** is a card of its own after the customer's, with no speaker.
- **The way to the pump** is led as the first three drives are (`teamTarget`: no package lies on the way and
  none is offered) until 45 m from the pump, and from there by `guide`, so that the pump's own screen answers.
  The plan led the whole drive by `guide`; a package picked up on the way would then have begun a job in a
  limping van, and the pump keeps quiet during a job. At a made-up pump it is `teamTarget` all the way and the
  opening repairs on arrival (`countPump('free')`).
- **The pump's line.** `PumpHost.freeUsed` may answer true: the host said it itself, and the pump's own line
  ("This first repair costs nothing") is then left out. The pump man's line is a card.
- **Harm** is off until the free repair is had (`Car.dent = 0`) and on from then, also between the repair and
  the yes. `limp` and `wrecked` are counted only then.
- **The yes** counts `otto` yes and `opening` done and ends the opening at once; Otto's line about the rent is
  read after it, and the delivery the player drives begins when that card closes (an order named
  `opening-more`, $120, to a street spot 250 to 500 m off; where there is none, to the farthest of the
  opening's five places). After a no the same order is driven while the opening still runs.
- **Otto's two deliveries** are his line and one order: his is not shown and pays nothing (rule 12).

**Measured** by `tools/opening-test.mjs` on the dev server and the stand-in map, the car put at each place by
hand: the whole opening to `done` with a yes, and with a no and then a yes, in English, German and Portuguese
and on a phone 390 px wide. The ways by road it laid out were 340 to 582 m. From the first frame to `done`
took 14 to 18 active seconds, which says only that every stage is reached: nobody drove it.

### After the review

Added 23 December 2026 by the session that went through three reviewers' findings. Where this differs from the
text above, this is right. All of it is trial rules; none is a decision of the owner's.

- **The van's drives are the van's.** The home is reached only in the van (before: in any car or on foot, so
  the sedan left at the bank could finish drive 3, be "broken down" and get the free repair "for your uncle's
  van"). The breakdown sets a van to 33, never another car; `repairDue()` is true only in a van; the arrival at
  the pump is counted only in a van. Not closed: Otto's delivery is an order of the game's own and can still be
  carried in the sedan that stands at the house; the breakdown and the repair then wait for the van.
- **A visit that starts on the drive home starts at the bank**, in the van (`atBank()`, in `lay()`): a page
  loaded again, or another town chosen. Seen in the browser: 7 m from the bank, 353 m from the home, no card
  until the van is stood at the home.
- **`lay()` and `begin()`.** The places are laid out in `go()` right after `game.start`, before the visit's way
  of playing is chosen; `begin()` only counts `begin`. Where no places can be laid out the visit now gets its
  Christmas run or its run of three as today, and the tour is not kept away on that visit. Left: such a visit
  from the stage `home` on still starts beside a van, since the kind of car is chosen before the place is
  loaded. Tried in the unit tests only: the stand-in map always yields places.
- **The menu** offers no "Start a run of three" while the opening runs (`btn-switch` hidden), and the company's
  block is hidden as in the tour (`tutoring()`). Before, a run started there took the arrow and the task line
  away.
- **`opening: pump`** is counted at the opening's own pump (within 45 m of it), not at any station of the map.
- **The minus is the debt alone** (−$1,200), whatever cash the browser carries. Before it was the debt less the
  cash below $1,200 and the debt from there up, so $1,100 read −$100 and $1,300 read −$1,200.
- **The counts keep nothing in the browser where nothing is sent** (`linkCount.ts`, `pageOnly()`): on a preview,
  the dev server and in a test browser the opening's and Otto's "once" is once a page, and `3da-counted`,
  `3da-opening-day` and `3da-otto-asks` are neither read nor written for them. So the trial's one key is all it
  keeps there, and `?try=haulage,again` lists every stage again. In a game that sends its counts (none does
  yet: the trial is not live) they are kept as [the counts page](opening-counts.md) says. Reading 10 below is
  from before this.
- **After `done` today's story stays quiet** for as long as the switch is on (`storyQuiet()` asks
  `opening.begun()`): no first-flat meter with its move-in clock, no chapter 1. Before, "First flat ◷ 9:59"
  came up as Otto's last card closed, for a player who had just inherited a flat. Rule 14 above is no longer
  what the code does. What follows the opening is the owner's.
- **No level banner and no driving-skill row** while the opening runs (the banner came up with Otto's second
  ask). The skill itself is earned as in any play.
- **The task line calls the opening's orders "The delivery"** / "Die Lieferung" / "A entrega" (a drafted word,
  `openingDelivery`) in place of "Supply run", and shows no clock for Otto's one delivery, whose clock is held.
- **The button under Otto's line after a yes** is "OK" (`garageOfferOk`, a word the game had), since the line
  ends in a question.
- **Portuguese:** the speaker is "O cliente", to agree with the line as written ("Obrigado.").
- **A narrow phone.** Up to 440 px the line under the cash is no wider than the room left of the radio's
  button, and up to 350 px the minus is set in 14 px. Measured at 320 px in the three languages: the minus ends
  at 77 to 99 px, the line at 82 to 97 px, the button begins at 112 px. The box itself still reaches under that
  button at 320 px, as it does in today's game.

**Left as they are, for the owner** (see [open points](#open-points-for-the-owner)): the pump is quiet during
the delivery driven after a no, so a van knocked under 35 there stays slow until the yes; a no can be repeated
for a delivery's pay each time, with no fines meanwhile; the line under the cash is a second explanation of
the minus beside the bank's one phrase.

### After the owner's drive: the end at home

Added in the night to 24 December 2026, after the owner drove the preview on the evening of the 23rd. Where
this differs from the text above (rules 10 and 12, the state machine's rows `offer` and `done`, the record,
"The yes" under build B), this is right. All of it is trial rules; none is a decision of the owner's.

The owner: "Nothing came after. You delivered yours and the game just went on with no word from Otto and no
next step. I continued with a job for my apartment the windows. But that one lead me to the pump where
immediately a heavy job started. So the feeling a job is done either is not strong enough emphasized or it
just didn't t happen. I m not sure if the j9bs were actually done. Same btw with Otto s but maybe he wasn t done
yet and a message arrives or should arrive later". Relayed by Codex in **Now**: "After the shared delivery I d
go Home, see what Otto and I earned and what orders are available. Police jobs can stay optional."

| Stage | Begins | On the screen | Ends when | Counted as it ends |
| --- | --- | --- | --- | --- |
| `offer` | at the pump | the pump's line, then Otto's offer | yes: his card "Good. I drive for you now, so the rent stops. Fair?" (no sum, nothing paid) | `countOtto('yes')` |
| `shared` | that card closed | the order `opening-more`; too late or put down, it begins again | delivered: "Delivered +$X" with no card over it | |
| `back` | the delivery | for the beat the task box says "Delivered +$X", then "Drive home: Otto is waiting", the way and a ring at the home (not said a second time as a line, since 24 December) | stopped at the home, in any car or on foot: Otto's closing card; closed | `countOpening('done')`, `brought`, +$96 |
| `done` | the card closed | "Otto delivered: +$96"; the way to the nearest station the card named | never | |

- **The beat** (`FEEDBACK_S`, 3 s of the game's time; 1.5 s until 24 December): after a `delivered` event of
  `opening` or `opening-more` the opening's next card waits, so the game's own toast, pop, sound and cash
  blink are seen, and for that time the opening's task box reads "Delivered +$X" (`justPaid`) instead of the
  next task. It covers the customer's card, Otto's second ask after a no, and the task "Drive home". The game
  stands still behind a card, so the beat is not used up by one.
- **The record** has `earned` (what the opening's deliveries paid, summed from the event's new `cash`) and
  reads `brought` back (it was written and dropped on reading until now). `inVan` is true for `shared` and
  `back`.
- **The closing card** (`OpeningUi.close`) is built from `openingOttoReport`, `openingYouEarned` and
  `openingOrdersOpen` or `openingOrdersNone`; the button is `openingNext` where a station is listed, "Got it"
  where none is. The stations are the square's nearest pump (`jobSupply`) and fire station (`jobRush`) with a
  road beside them; the police's is left out on purpose. A card of the trial, not the Home screen.
- **Paid on closing, in one go:** `brought` and the stage `done` are written together, then the cash, the
  save, the line `openingOttoPaid` ("Otto delivered: +$96"; `staffTrip` until 24 December, which names no
  delivery in Portuguese), the sound and the blink. `Game.forgetLast()` is called there too: see the next point. A page loaded again with the card up shows
  the card again and pays once; one loaded after it never pays again.
- **After it** (`next`, in the page's memory only): `game.guide` to that station until the player stops
  within 14 m of it, has a job or an order, the station lies outside the square, or another way is asked for
  on the big map (`game.guide` set to something else: that way is then shown under its own name). The task
  line shows the job's name. The game loads the streets afresh around the player once `teamTarget` is let go,
  so the station is kept as a place on the earth, taken in the square loaded **as the card came up**, and
  worked out again in whatever square is loaded later (also one swapped in while the card is read). A reload
  drops the way: the game is then today's.
- **The pump the button leads to hands out its job** (24 December). The game lays no station's package at the
  place the last job was taken (`Game.lastFrom`, 30 m). The opening's order `opening-more` is taken where the
  player stands, which after a yes is the opening's pump, usually the nearest one: the card named it, the way
  led there, and no card asked. `Game.forgetLast()` (new, called by the opening alone) clears that place as
  the closing card is closed.
- **The police's card** is kept back by `Game.offerWait` only until `POLICE_AFTER_M` (60 m) are driven after
  the closing card, so that none comes up unasked at a home beside a police station. Until 24 December it was
  kept back for as long as `next` stood, and a player who drove to the police instead could not take its job.
- **One van follows the player** (`mine`): where no free van stands within 80 m of a player on foot, the van
  they last drove (or the one last placed) is taken away as the new one is placed. Before, a new van was placed
  for every 80 m walked. On the way home (`back`) none is placed: that way is made in any car or on foot.
- **Sums and distances on the closing card** keep number and unit on one line (`whole`, no-break spaces).
- **A carried-over save:** each step, with the switch on and the opening begun, `game.special` is set to
  null, so a home's package is not handed out by the stations; `street.paint` gets no first-home invitation.
  `HomesUi` itself is not made quiet: its other cards are as today once the opening is done.
- **The film:** `OpeningHost.film` is `() => films.offer('keys')`, called as the bank's card closes, after
  the player is seated and the stage is `home`. A visit that starts on the drive home does not call it again.

`tools/opening-test.mjs` covers the list in its header; `PHONE_SHOT` also keeps `opening-delivered.png`,
`opening-home.png` and `opening-otto-report.png`.

### As built: the first visit to Home

Built 24 December 2026 from [`opening-home.md`](opening-home.md), its Part A: the rules and the screen, plain.
Part B, the approved look, was built after it the same day ([`opening-home.md`](opening-home.md#part-b-as-built)),
and three reviews of both were worked in ([`opening-home.md`](opening-home.md#after-three-reviews-24-december)). Where this differs from "After the owner's drive: the end at home"
above (the closing card, its list of stations, its button to the nearest), this is right: that card is gone.
The owner, 24 December: "This is after the split run. Really good gameplay until there. Now we need to either
do the next run (already possible) or look into the Homebase see Otto s card and address tasks ... starting
with maybe the one we already delegated we could use that as a set up example." And: "Yes do it accordingly, in
the trial the menu, dialogue hand t had the new design yet. Check if there s already something available that
fits." **All of it is rules of the trial; none is a decision for the live game.**

(Later on 24 December, on the owner's answers: Otto's time is a drive of the order's distance and goes on while
the page is closed, the free repair waits for its button, Home has a cash row and shows Otto off for the day.
All of it is in [`opening-home.md`](opening-home.md#after-the-owners-answers-24-december-later); where this page
says 45 s, "repaired on arrival" or "Got it" for the pump man, that page is right.)

Built as the plan has it: the record's one new field `board`, no new stage; the first visit in `back` with
nothing paid until a button closes it; two guided taps; "Drive", "Send Otto", "Just drive"; Otto's clock of
45 s that stands while the game is held; payment as Home is closed at home, with the toast after the screen is
gone; the lost order open again; a day as one list, five to ten; the house button as the Home button with its
badge; Home by itself after 40 m away; away from home to read, with "Show the way home"; nothing new counted.

**Where the build differs from the plan, and why:**

| The plan | As built | Why |
| --- | --- | --- |
| A band that yields no spot is tried once wider, 0.25 to 1.2 km | once more from 0.4 out to 1.2 km | at 0.25 km an order pays $100 and Otto's share is $60, under the $72 rent ("One alone is worth the rent") |
| The Home button and the way home where the home is inside the square | where a loaded street runs within 40 m of the home (`homeAt`) | the game loads the next square around the player on their own delivery; the browser check found the home at 894 m in a square of 750 m each way, on loaded streets, and Home did not open there |
| A visit after `done`: "check where it starts" | it starts at the home (9 m from it on the stand-in map), and now in open play (`homeVisit`, `main.ts`) | it began with a run of three, as any visit without the tour does, and until 26 December with the Christmas run; Home is not to open over a run |
| The button is hidden until `done` with a board | until `done`; a record at `done` with no board gets its first list when Home opens at the home | a browser that finished the opening before this build (the owner's, on the preview) would otherwise have no way into Home but `?try=haulage,again` |
| Otto's line when he has one to report comes before the line for a day just completed | the completed day's line comes first ("All 5 delivered. Word gets around: 6 orders today.") | the plan's own check asks for that line on that visit; his share is still paid as the screen closes and said on the street |
| An order the player has on board: not said | its row reads "You" and does not answer | it is in the list (not yet delivered) and must not be given out twice |
| Home opens by itself with no job, order, party or search on | also not during a run of three | a run's task and arrow would lie under it |
| The text of the screen: not said where | `OpeningUi.showHome` writes every word into a `HomeShown`; `openingHome.ts` only renders | so that the words are covered by unit tests without a page |
| "Home" as the button's label | its `aria-label` | the button has no visible label today; Part B draws the house |

**Checked in passing, as the plan asked:**

- *Do the game's ticks stand while a card holds the game?* Yes. `Game.update` returns before its ticks while
  `held` is set, and the browser check measured it: with Home open for 2.5 s Otto's clock stayed at 43.75 s
  and the game's time did not move.
- *Where does a visit start after `done`?* At the same start as before, which is the home: 9 m from it on the
  stand-in map, the home inside the square. Home does not come up unasked there; the button opens it.
- *Does Home with five rows fit 320 × 568?* Not whole, as estimated. Plain as built the card takes the full
  556 px (header 56, Otto's card 87, a row 52, the footer 111) and the body scrolls by 69 px: three of five
  rows are in view before a tap, the header and both buttons stay. At 390 × 844 all five are in view (the
  card is 625 px high); with ten orders nine of ten. The painted header of Part B is 12 px higher.

**Trial rules this build added to the plan's seventeen** (not decisions): 18. a visit after the opening, the
switch on, begins in open play; 19. Home and Otto's clock are for plain visits only (not a city to guess, a
friend's run, a party, an invitation, the company demo or a baked place); 20. a record that finished the
opening before Home existed gets its first list at the home, with Otto "Ready" and nothing paid.

**Not checked:** see the devlog's entry. In short: nobody drove it; no real map or phone; thin streets, a
square swapped in while Home is open and a friend's run are unit tests only.

**Added 25 December 2026: Otto is back with something to report.** After the owner's play on an iPad ("At this
point the game told me Otto is back from the first delivery but to me it seems nothing s going on"; "Yes build
the task box, menu button and badge"), the loop says so in three places while he has a delivery to report: the
task box ("Drive home: Otto has news" and a distance, only with nothing of the player's own on), the pause menu
(the same line, and "Drive home" as its first button, which shows the way home), and the Home button's number,
which is now also painted as the page is seen again with the menu up. One pure rule for the three
(`ottoToReport`, `reportShown` in `game/opening.ts`); `OpeningUi.reportLine` and `wayHome`; `pauseTop` and
`seenAgain` in `main.ts`. Nothing is forced and free play is as it was. The rule, the cause of the missing
number and what is open: [`opening-home.md`](opening-home.md#otto-is-back-with-something-to-report-25-december).

### As built: the opening becomes the game's opening

Added 24 December 2026. **Built on `claude/haulage-opening`; not merged, not live.**

**The owner's word.** 24 December 2026, to the session that built the cards for players from before, asked
"1. Should this go live? …": "1-3 yes". Earlier that day, to the same session: "Wait the Full implementation
can be done of the new story". What he has not yet said: his word to merge, his word for the counts' database
change, his word to deploy. Each is asked for on its own.

**The switch** (`src/openingTrial.ts`, `src/pumpTrial.ts`):

| Address | Live game | Preview, dev server |
| --- | --- | --- |
| no word | the opening, pumps repair | the same |
| `?try=classic` | not read: the opening | the game as it was before: no opening, no repair at pumps, no cards for players from before, nothing of them read or written |
| `?try=classic,pump` | not read | the repair alone in the game as it was (what `?try=pump` was) |
| `?try=again` | not read: no address clears a player's record | the opening's record and the answer of a player from before are forgotten as the page opens |
| `?try=pumpjob` | not read: no repair during a job or an order | a repair also during a job or an order (still a question of the owner's: "Would not rule this out just yet.") |
| `?try=fbsent`, `fbfull`, `fbfailed` | not read: the server's own answer | the feedback card shows that answer, and nothing is sent |
| `?try=haulage` | not read | taken, changes nothing: old links to a preview go on working |

A build with its map shipped beside the page (`BAKED`) has neither the opening nor the repair, as before.

**What differs in the live game from a preview**, all of it on purpose:

- Counts are sent (`count_play`), and the three keys of the counts are kept in the browser and travel with an
  online save ([the counts](opening-counts.md#what-is-kept-in-the-browser)). A preview keeps a list on the screen.
- The feedback card sends to the server (`feedback_put`). A preview says that nothing is sent.
- The game is saved online where the player saves under a name. A preview never writes there.
- The test words above are not read.
- The store is the browser's own (a preview has a store of its own, `tools/preview-storage.js`), so the guard
  that keeps an older tab from writing after a change of games (`guard` in `src/gameSlots.ts`) sits on the
  browser's `Storage` itself there. The dev server has run that branch in every check; a preview never has.

**Changed for the live game:** `src/slotsStart.ts` carried out a change of games ("Start fresh", the menu's way
back) on previews and the dev server only; in the live game the request would have been written and never done.
It runs in every build now. Nothing else needed more than the switch: every path of the opening already started
from `OPENING_TRIAL.on`, `opening` or `returning()`.

**What a first visit no longer meets** where the opening runs (as it has been with `?try=haulage`; no code was
removed, and all of it is as it was with `?try=classic` and in a `BAKED` build):

- the tour's four cards, "Skip the tour", and its counts (`tour`, `journey`);
- the run of three as the start of the visit, and the Christmas run by the day alone (a Christmas link still
  begins one);
- the savings meter and the word about a first flat, the card "Private mission: your first home", the way to the
  worn-down flats and its counts (`firsthome`);
- the story's twelve chapters, the first three among them, and the line "Continue the story": kept quiet for a
  browser that began or finished the opening (a rule of the trial as built; the plan's rule 14 had chapter 1
  open after it; what follows the opening is still the owner's to say). With them goes what the chapters open:
  the company at chapter 11 and its drivers.

Still there for a newcomer: the start screen with one yellow button on a first visit; the tour itself wherever
the opening keeps out (a friend's run, a party, an invitation or a wish, a city to guess, the company's sample,
and streets too thin to lay its five places).

**Players from before** keep the game's rules as built on this branch (`src/game/returning.ts`): one card at
their first visit after the release, then a light reminder. For them the twelve chapters are gone whatever they
answer, and the company takes nobody on any more; cars, homes, cash and trophies stay.

**Known gaps, not built here** (saves stay as they are unless the owner asks):

- (Closed the same day, built and waiting for the owner's word as a change to saves: what the opening and the cards
  remember, `haulage-opening` and `haulage-returning`, is part of the game saved online; `src/cloud.ts`, `STORY` in
  `src/gameSlots.ts`. A game saved before the release has neither: its player is asked by the card on a new device.)
- A game from "Start fresh" starts with saving online off, and the old game's save stays on the server as it
  was. A change of games has only ever been played where nothing is written online.
- The developer console's ready-made states and scenarios are games from before: with the opening on, loading
  one brings the card for players from before first.

**Checks:** `tools/opening-test.mjs` plays with the old word by default and with no word at all with
`NO_WORD=1`; `tools/returning-test.mjs` with `TRIAL=1` and, for no word, `TRIAL=1 WORD=`. Every other browser
check in `tools/` plays the game as it was and has `classic` in its address. A tool that plays a built `dist`
(not the dev server) needs that build made as a preview (`VITE_PREVIEW=pr-0 npm run build`) for the word to be
read: `receipts-test`, `spawn-test`, `thin-check`, `film`, `intro`, `intro-still`, `selfdrive-test`;
`bring-test` plays a plain build and has no word.

## Contradictions, and the reading chosen

Each reading is a rule of the trial, not a decision.

1. **When the minus goes.** The build plan (packages 3 and 4) and the picture: with the first delivery's pay.
   The owner's later word: Otto's saved-up rent settles it. Chosen: at Otto's line at the gate.
2. **What Otto takes** (build plan, point 1). Chosen as given: one of two, the player the other. Not shown.
3. **The van at the pump** (point 2). Chosen as given: repaired at once, the player stays in it.
4. **How the van is kept** (point 3). Chosen: not at all. The van is a car in the world and a starter kind on
   a reload; no garage record, no field in the save, because saves must not change.
5. **Harm before the delivery** (point 4). Chosen: no harm until the free repair (`Car.dent = 0`), then the
   breakdown sets 33. No floor at a third.
6. **Fines** (point 5). Chosen as given: none, and no chase, until `done`.
7. **Otto as the first hire against 19 December** (point 6: "Taxis come first in automation"). The trial hires
   nobody (rule 12), so the code writes down neither. It stays open with the owner.
8. **The base "at the address you typed"** (package 3, the picture). The trial makes no home: the home is the
   start spot. So "rent by the day" is today's rent once; a rent on later days needs a home record and waits.
9. **"Home opens"** in the picture: not built; the Home screen waits on the owner.
10. **"One key."** The opening keeps one key. The counts keep three of their own, built before on this branch
    (`3da-counted`, `3da-opening-day`, `3da-otto-asks`, [counts](opening-counts.md)), and ordinary play keeps
    the game's own (cash, deliveries, skill, trophies). Read as: one key for what the opening remembers.
11. **The key's name.** The numbers page warns that `3da-` keys travel into an online save. Chosen: a name
    outside `3da-`, so no save holds it and none replaces it.
12. **The pump needs its own switch.** The pump's screen exists only with `?try=pump`. Chosen: `?try=haulage`
    switches the pump on too; after the opening every pump charges $40 for as long as the switch is on.
13. **The pump keeps quiet in "the first visit's tour"** ([pump notes](pump-repair.md), trial rule 3: "the
    story's build has to let it through"). The opening never sets `step`, so the pump is not silenced; and
    drive 5 uses `guide`, not `teamTarget`, for the same reason.
14. **`pump: shown`** is not counted for a free repair ([counts](opening-counts.md)), and `opening: pump` is
    the arrival. Kept as written.
15. **`limp`.** The counts page: "the van under 35". Every van is under 35 after the breakdown, so that would
    say nothing. Chosen: counted only for harm after `repaired`.
16. **Until 26 December every visit begins with a Christmas run.** With the switch on the opening takes its
    place for a browser that has not finished it; afterwards Christmas is as today.
17. **The lines page has no task lines, speakers or company name with a name.** Drafted above.
18. **"The van is outside."** The bank's line reads as if the player walks to it. The trial seats them (rule 7).

## Open points for the owner

- Walking to the van at the bank instead of being seated in it.
- The three amounts and the 33 (rule 15); whether the minus should be a number at all.
- What the story does after the opening (rule 14).
- Whether Otto's delivery should be seen or paid (rule 12), and what a no should cost in time (rule 11).
- After the drive of 23 December: the words of the end at home (six rows of the lines page); whether
  "Delivered +$X" for a second and a half is enough of a "done"; the task chip's $120 beside a toast of up to
  $300; the heavy-load handling of both deliveries, which nothing announces; what the button after Otto's card
  should start once the Home screen exists; whether a save with homes should keep today's home story off after
  the opening.
- The drafted words, "The delivery" among them.
- From the review: whether the line under the cash ("Your uncle's debt at the bank", a row of the lines page)
  stays, given "One phrase is ok though"; whether a pump may repair during the delivery after a no (the pump
  notes' open point on a repair during a job) or harm should wait for the yes; what a repeated no may earn;
  what follows `done` (today's story is kept quiet for the trial); whether the trial's cash belongs in the
  browser's ordinary game (the rent is paid again on a second play with `again`).

## Not checked

Nothing was run. The ways by road, the six minutes and the behaviour of `teamTarget` outside a shared job were
read from the code, not tried. `companyUi.ts`, `depotUi.ts` and `trophies.ts` were read only at the lines
named. The stand-in map was not checked for a bank or a pump within the bands. Open pull requests that touch
`src/main.ts` were not compared with the changes listed here.
