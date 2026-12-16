# 3DA devlog

[Game brief](docs/game-brief.md) · [Design references](README.md#design-references) · [Earlier engineering notes](HANDOFF.md)

Add a short entry at the top for each decision, trial or release. Give the date, status, player problem, evidence and next step. Link the change or test. Keep proposals separate from releases.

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
