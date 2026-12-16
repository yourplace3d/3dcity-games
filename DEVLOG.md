# 3DA devlog

[Game brief](docs/game-brief.md) · [Design references](README.md#design-references) · [Earlier engineering notes](HANDOFF.md)

Add a short entry at the top for each decision, trial or release. Give the date, status, player problem, evidence and next step. Link the change or test. Keep proposals separate from releases.

## 16 December 2026 · Local trial · Recognising a city on the first drive

**Player problem.** A monument can acquire apartment windows. Nearby houses look flat. The overhead arrival also draws thousands of tree models too small to distinguish.

**Decision.** Protect the mapped parts of the Arc de Triomphe and Brandenburg Gate. Build roof slopes only around the camera, with less detail when the game is under load. Keep the existing roads, vehicle controls, homes and collision shapes. The [comparison page source](trees.html) runs in preview builds only.

**Evidence.** All 34 matched monument parts lost their housing patterns. Berlin’s aerial scene used 16.8% fewer triangles and 61 fewer draw calls. Close views took more calls. In a separate stress test three of 840 graphics updates exceeded 16.7 ms. The [first-drive test](tools/first-minute-test.mjs) completed nine automated delivery cases. [Methods, data and results](docs/graphics.md)

**Next.** Compare those routes on iPad Safari and a modest Android phone. Watch for a hitch at the end of the descent, then drive across several square boundaries. Check that newcomers can follow the route unaided before expanding the trial. No release decision yet.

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
