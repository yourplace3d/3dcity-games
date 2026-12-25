# Every pump repairs

Written 23 December 2026 by the Claude session "serene-sagan" as a handoff, and brought in step with the build
the same day. **Built as a trial behind a switch, on the branch `claude/pump-repair`. Not live, not merged.**
This page holds the owner's word, [what is built](#what-is-built-the-trial), what the game did before, what
the rule touches, and what he has not said.

## What is built (the trial)

**Since 24 December 2026 the repair is on with the haulage opening, with no word in the address**
(`src/pumpTrial.ts`, [how](opening-build.md#as-built-the-opening-becomes-the-games-opening)); built, not merged,
not live. `?try=classic,pump` on a preview or the dev server is the repair alone in the game as it was, which is
what the rest of this section describes as `?try=pump`. A repair during a job (`pumpjob`) stays a test word.

Play it on a pull request's preview or on the dev server with **`?try=pump`** in the address. Until
26 December every visit begins with a Christmas run, and the pump keeps quiet during a job: add `nochristmas`
(`?try=pump,nochristmas`) to try it at once. In the live game the switch does nothing, whatever the address says.

- **Where.** In a car, within 14 m of the road spot beside a fuel station or of its symbol
  (`Game.pumpHere`, `PUMP_M`), standing: slower than 0.5 m/s for half a second (`PUMP_STOP`, `PUMP_WAIT`).
  Made-up pumps count like real ones.
- **What happens.** With a car whose condition is under 100: one card, "A repair at the pump", with the price
  and two buttons, "Repair · $40" and "Not now". Yes takes $40 (cash, and in the home town the savings, as the
  garage pays) and makes the car whole. Asked once a stop for a car: after any answer nothing more comes
  until the pump has been left. Getting out beside the pump and in again is not leaving it; another dented
  car taken there is asked about.
- **Short of cash** there is no card: one line, "A repair costs $40 at the pump. You have $25: not enough.",
  and nothing is taken.
- **When it keeps quiet:** another card, a menu or the map up; the first visit's tour, a guessed city, a
  friend's run (the same test the garage gets); the game held; the arrival; a doorbell; the search for a
  customer's car; a chase; a party; a recovery; on foot; a wreck (condition 0). A customer's car is never
  repaired: the garage's, on its delivery or left on the street, and the story's found car once it is
  handed back at the ring beside the pump, for as long as the player sits in it (the search ends there with
  the player still in the car). Taken again later, that car is a car like any other.
- **The station's own job waits for the repair.** At a pump with a package, a player in a dented car is
  asked about the repair first, and about the job once that has had its answer (`Game.offerWait`). So the
  car can be repaired and the job then taken at one stop. With a whole car, on foot, or with the switch off,
  the job card comes as it always did.
- **During a job or an order: nothing**, unless the address also says `pumpjob` (`?try=pump,pumpjob`).
- **The first repair of the story** costs nothing. The screen takes two optional hooks from its host,
  `free()` and `freeUsed()`. Where `free()` says yes the car is repaired at once, with no card, and a line
  says that this first repair costs nothing; a host whose `freeUsed()` answers true says so itself, and the
  pump then adds no line. With `?try=pump` alone nothing passes these hooks and every repair is paid. The
  haulage opening's trial (`?try=haulage`, [how it is built](opening-build.md#as-built)) passes them: its
  fifth drive ends at a pump, the van is made whole there for nothing, and the pump man's line is said on a
  card. That switch turns the pumps on too, without `?try=pump` in the address, and after the opening every
  pump asks $40 for as long as it is on.
- **Counts** (`countPump`, [the words](opening-counts.md)): `shown`, `paid`, `closed`, `short`, `free`, and
  `paid-job` and `short-job` with a job or an order on. In a preview nothing is sent; the words are listed in
  the developer console.

### Rules of the trial that are not decisions

Built so that the trial can be played. The owner has not agreed them for the live game.

1. **A car dented during a job and then repaired counts as dented for that job** (`Game.repairedOnJob`, only
   reachable with `pumpjob`): no fifth on top of a supply run, a mission's package does not "arrive whole",
   no perfect delivery. The owner on a repair during a job: "Would not rule this out just yet." A car that
   took no new dent since the load came on board loses nothing by the repair: the delivery is judged from
   the repaired car on, so a dent after it counts like any other. The repair therefore never takes a bonus
   that was not lost already, and the card says nothing about the job.
2. **The free repair comes without a card.** Nothing is charged, so nothing is asked. The story's build may
   want it otherwise.
3. **The free repair obeys the same quiet rules as the paid one**, the first visit's tour among them. The
   opening's repair happens inside the first visit, so the story's build has to let it through. The haulage
   opening's trial does: it never starts the tour, and it leads the last 45 m to the pump as a way asked for
   and not as a shared job's way, which would keep the pump quiet.
4. **Reach 14 m, as beside a garage; standing is under 0.5 m/s for half a second.** The garage's 1.2 m/s
   with no wait brought the card up over a car still rolling at 1 m/s, and the pump's spot is on the road
   itself. Both numbers are this build's, nobody's decision.
5. **The repair is asked before the station's own job** (above). The job's card used to come first, since it
   is offered under 1.5 m/s; taken, it silenced the pump for the whole job.

Files: `src/game/repair.ts` (the price and the rules, no screen), `src/pumpTrial.ts` (the switch),
`src/pumpUi.ts` (the card), `src/game/game.ts` (`pumpHere`, `nearPump`, `repairedOnJob`, `pausedBesideJob`,
`offerWait`),
`src/garageUi.ts` (`mend()` uses the shared `makeWhole`; `customerCar`), the three language files,
`tests/pump.test.ts`, `tools/pump-test.mjs`.

## The owner's word

The owner, 23 December 2026, asked whether the pump repairs the van once as a moment of the story or every
pump repairs as a rule: **"Every pump as a rule write a handoff"**.

So: a vehicle can be repaired at every fuel station of the game. The repair in the haulage opening (drive
five, see [the picture](spedition-opening.svg) and [the crafting tree notes](crafting-tree.md)) is then
nothing special: it is the first time the player uses a rule that holds everywhere.

Shown this page with "free or paid?" as its first open question, he answered the same day: **"Sorry that was
wrong pumps do not repair for free i just meant every pump can do the job"**.

So: **the repair at a pump costs money, and every pump offers it.** The price came the same day: **"repair
costs 40"**, and **"Short of cash it is refused"**. What is still open is under "Open with the owner" below.

And on the opening: **"The first repair is free as part of the story"**.

## What the game did before the trial (and does with the switch off)

Read on `main` at `4c47644d` by four readers, each followed by a checker (70 of 82 statements confirmed, the
rest corrected and used here as corrected). Nothing was run or played.

- **One repair exists.** The car the player drives up to their own bought garage is made whole, for nothing,
  with no button: `mend()` in `src/garageUi.ts` 431–437. It skips customers' cars and anything on rails.
  No test covers it.
- **A car's condition is one number**, 100 down to 0 (`src/game/cars.ts` 221, 426). Under 35 the car is slow
  (70% of top speed) and smokes; at 0 it blows up and the player is fined 15% of cash, at least $50
  (`src/game/game.ts` 2519, 4110). Cars do not mend by themselves. The bar is on the screen already
  (`#carhp`, `src/main.ts` 2007–2010).
- **A pump is a sign and a point**, no building, no panel, no price (`src/game/services.ts` 16–24). What it
  does today is hand out the "supply" job.
- **Where pumps are.** Real ones from the map, and made-up ones where a part of town has none (the dashed
  ring), about one per 1.2 km. Stations of a kind nearer than 250 m are thinned to one. A map square can still
  have none (`src/game/world.ts` 654–661, `src/game/game.ts` 2913–2918).
- **"The player is at a pump"** is already asked: `stationHere('fuel')`, within 35 m of the sign or of the
  road beside it (`src/game/game.ts` 3203–3214). It is private, is true on foot too, and is only called from
  the code that offers jobs, which does not run during a job or a run of three.
- **No fuel tank.** Nothing empties; a pump is not a place to fill up.

## What the rule touches

1. **Dents during a job.** A delivery compares the car's condition at the drop with its condition at the
   pick-up, once, at the end (`src/game/game.ts` 2699, 2705). A repair in between wipes the dent: the supply
   run's fifth on top comes back, and so do "arrived whole" for a mission's package and the perfect-delivery
   bonus. The supply run *starts* at a pump. The garage is safe from this today only because its panel is
   shut while a job is on (`offersPaused`, `src/game/game.ts` 691–694). This session proposed the same guard
   for the pump; the owner did not rule a repair during a job out (open point 4), so it is a switch, not a rule.
2. **A chase.** The same guard keeps the garage shut while the police are after the player. A pump without it
   would be a way to mend a car mid-chase.
3. **Customers' cars and the car-to-find.** The garage's delivery of a customer's car ends at the first new
   dent, and the garage refuses to mend such a car. The list of customers' cars is private to the garage
   screen (`src/garageUi.ts` 159–160), so a pump rule written elsewhere cannot see it. The story's found car
   is in no list at all.
4. **What a bought garage is for.** The owner, 29 November: "it comes with an automatic repair and paint shop
   that makes it so expensive ... I'd say 5000". The sale text in all three languages opens with "A repair
   and paint shop" (`src/lang/en.ts` 1200, 1216), and two browser checks assert those words
   (`tools/garage-test.mjs` 120, 173; `tools/find-test.mjs` 171). With a repair at every pump the garage
   still gives: three spots, cars that are never lost, selling a car, the bus's paint, the special cars and
   the garage's own jobs. Since the pump charges and the garage does not, **the garage keeps its reason**: a
   free repair is what the $5,000 buys, and the sale words can stay.
5. **An earlier decision on Mira.** On 26 November the owner said "Yes" to this: lending Mira $3,000 opens a
   free repair "at her pump", "for her pump only" (`docs/brainstorm-story.md` 566–591, kept at 1096). It is
   not built. With pumps charging, that reward keeps its content as it was agreed: free at hers, paid at
   every other. No conflict.
6. **The wreck fine and the limp.** A repair at hand every 1.2 km lets the player buy their way out of the
   slow, smoking stretch and of the 15% fine. The price sets how much easier the game gets: below $50 it is
   always cheaper than a wreck.
7. **Reach.** 35 m is wide: a car stopped at a junction near a pump would be mended without the player
   meaning it. The garage asks for 9 m from its spot and nearly standing still (under 1.2 m/s).
8. **Words.** The one repair line says "your garage has made this car whole" and cannot be reused. A new line
   is needed in `en.ts`, `de.ts` and `pt.ts`. The game calls the place "pump", "Tankstelle", "o posto".
   Beside it stands "More pay for a car without a new dent" (`index.html` 120), which stays true only with
   the guard of point 1.

## The smallest build (the proposal the trial was built from)

- One shared function that makes a car whole and says whether it did; the garage's `mend()` and the pump both
  call it, each with its own conditions and its own line.
- A "player is at a pump, in a car, nearly stopped" check of its own, outside the job-offer code, with the
  garage's gates: not during a guessed city, not for a customer's car; "not while a job, order, search, party
  or chase is on" as one switch (open point 4). The opening's own free repair must pass these gates: it happens
  inside the first visit.
- A card with the price and one button, in three languages, since a charge must not happen just by stopping;
  the garage's pattern of asking first and taking nothing when the player is short (`src/garageUi.ts`
  337–348); a line for "repaired" and one for "not enough money".
- A test that fails before the change (none exists for `mend()` to extend), and a browser check that reads
  the condition bar before and after.

Files: `src/game/game.ts`, `src/garageUi.ts` or a small new screen file wired in `src/main.ts`, the three
language files, one test, one browser check. An estimate: about two days.

## Open with the owner

1. **Decided: paid** (above). This is the plan of 14 November, "repair for cash at fuel stations".
2. **Decided: $40.** The owner, 23 December: "repair costs 40". One price, whatever is broken. It is below
   the least a wreck costs ($50), so a repair is always the cheaper way out.
3. **Decided: the opening's first repair is free.** The owner, 23 December: "The first repair is free as
   part of the story". So drive five costs nothing, as the population session had proposed, and every repair
   after it is paid. The build needs to know that this one has been had (one stored flag with the opening's
   stage), and the card needs a line for it in three languages.
3a. **Decided: short of cash, it is refused.** The owner, 23 December: "Short of cash it is refused". This
   is how every purchase in the game behaves today: nothing is taken, nothing is repaired, and the card says so.
4. **During a job?** This session proposed: no (point 1). The owner, 23 December: "Would not rule this out
   just yet." So it stays open. The trial has both: no repair during a job with `?try=pump`, a repair with
   `?try=pump,pumpjob`, and then the job counts as dented (a rule of the trial, above). Still his to say:
   allowed or not, and if allowed, whether the no-dent bonus is kept or lost.
5. **Mira's reward** (point 5): stays as agreed on 26 November, free at her pump? Proposed: yes.
6. **Made-up pumps** (the dashed ring): do they repair like real ones? In the trial they do.
7. **A map square with no pump:** accepted, or must every square have one?

## Not checked

Of the build: see the devlog's entry of 23 December and `HANDOFF.md`. Of the reading before it: nothing was
run, timed or played. Open pull requests and other branches were not searched for an earlier
trial of this. German and Portuguese were read only for the three garage lines. How a hired driver's car
takes harm at work was not traced.
