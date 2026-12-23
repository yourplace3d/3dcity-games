# Handoff: every pump repairs

Written 23 December 2026 by the Claude session "serene-sagan", for whoever builds it. **Nothing is built.**
This page holds the owner's word, what the game does today, what the rule touches, and what he has not said.

## The owner's word

The owner, 23 December 2026, asked whether the pump repairs the van once as a moment of the story or every
pump repairs as a rule: **"Every pump as a rule write a handoff"**.

So: a vehicle can be repaired at every fuel station of the game. The repair in the haulage opening (drive
five, see [the picture](spedition-opening.svg) and [the crafting tree notes](crafting-tree.md)) is then
nothing special: it is the first time the player uses a rule that holds everywhere.

That is all he said. Free or paid, and everything under "Open with the owner" below, is not decided.

## What the game does today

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
   shut while a job is on. **A pump repair needs the same guard: none while a job, an order, a search or a
   party is on** (`offersPaused`, `src/game/game.ts` 691–694), unless the owner wants otherwise.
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
   the garage's own jobs. If the pump is free too, "repair" is no longer a reason to buy one.
5. **An earlier decision on Mira.** On 26 November the owner said "Yes" to this: lending Mira $3,000 opens a
   free repair "at her pump", "for her pump only" (`docs/brainstorm-story.md` 566–591, kept at 1096). It is
   not built. Under the new rule that reward has no content, unless it becomes "free at hers, paid elsewhere".
6. **The wreck fine and the limp.** A repair at hand every 1.2 km makes the 15% fine easy to avoid and ends
   the slow, smoking stretch early. That may be exactly what is wanted for a newcomer; it is a change to how
   hard the game is.
7. **Reach.** 35 m is wide: a car stopped at a junction near a pump would be mended without the player
   meaning it. The garage asks for 9 m from its spot and nearly standing still (under 1.2 m/s).
8. **Words.** The one repair line says "your garage has made this car whole" and cannot be reused. A new line
   is needed in `en.ts`, `de.ts` and `pt.ts`. The game calls the place "pump", "Tankstelle", "o posto".
   Beside it stands "More pay for a car without a new dent" (`index.html` 120), which stays true only with
   the guard of point 1.

## The smallest build (a proposal)

- One shared function that makes a car whole and says whether it did; the garage's `mend()` and the pump both
  call it, each with its own conditions and its own line.
- A "player is at a pump, in a car, nearly stopped" check of its own, outside the job-offer code, with the
  garage's gates: not during the first-visit tour or a guessed city, not while a job, order, search, party or
  chase is on, not for a customer's car.
- A toast in three languages. If it costs money: the garage's pattern of asking first and taking nothing when
  the player is short (`src/garageUi.ts` 337–348), and then it needs a card with a button, since a charge
  must not happen just by stopping.
- A test that fails before the change (none exists for `mend()` to extend), and a browser check that reads
  the condition bar before and after.

Files: `src/game/game.ts`, `src/garageUi.ts` or a small new screen file wired in `src/main.ts`, the three
language files, one test, one browser check. An estimate: about a day free, about two with a price and a card.

## Open with the owner

1. **Free or paid?** The notes hold both: "repair for cash at fuel stations" (the plan of 14 November) and
   free (Mira's reward). Paid keeps the garage's free repair worth something and gives money a use early.
   Free is simpler and kinder to a newcomer. A middle: free in the opening's drive five, paid afterwards.
2. **If paid, how much?** For scale: a delivery pays $50 to $300; a wreck costs at least $50.
3. **By stopping, or by a button?** Today's garage repairs by stopping. A paid repair needs a button.
4. **During a job?** Proposed: no (point 1).
5. **Mira's reward** (point 5): dropped, or changed to "free at her pump"?
6. **The garage's sale words** (point 4): do they still open with "A repair and paint shop"?
7. **Made-up pumps** (the dashed ring): do they repair like real ones? As the code stands they would.
8. **A map square with no pump:** accepted, or must every square have one?

## Not checked

Nothing was run, timed or played. Open pull requests and other branches were not searched for an earlier
trial of this. German and Portuguese were read only for the three garage lines. How a hired driver's car
takes harm at work was not traced.
