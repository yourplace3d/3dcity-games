# City graphics trial

19 December 2026 · [PR 119 release](https://github.com/yourplace3d/3dcity-games/pull/119) · [Devlog](../DEVLOG.md) · [Game brief](game-brief.md)

A player should recognise a place during the descent and be able to follow a delivery route immediately.
The original comparison covers eight locations, including five monuments. The original roads, map footprints, collision
shapes, doors used for deliveries, home ownership and vehicle physics remain authoritative.

## Graphics lab on PR 120

The [draft](https://github.com/yourplace3d/3dcity-games/pull/120) hosts four independent comparisons.
Closing or merging it removes the Pages preview. Leave it open for device tests. A follow-up release
needs separate review. The live game does not enable these trials.

| Test | First column | Second column | Fixed camera |
| --- | --- | --- | --- |
| [PR 119](https://yourplace3d.github.io/3dcity-games/preview/pr-120/benchmark.html) | Original, classic buildings and trees | Optimized, the release from PR 119 | [Eight places](https://yourplace3d.github.io/3dcity-games/preview/pr-120/trees.html) |
| [Buildings](https://yourplace3d.github.io/3dcity-games/preview/pr-120/benchmark.html?lab=1) | Current, the PR 119 renderer | Compact, grouped draws and smaller window buffers | [Compare buildings](https://yourplace3d.github.io/3dcity-games/preview/pr-120/trees.html?lab=1) |
| [Surfaces](https://yourplace3d.github.io/3dcity-games/preview/pr-120/benchmark.html?lab=2) | Compact | Detail, the same buildings with extra surface detail | [Compare surfaces](https://yourplace3d.github.io/3dcity-games/preview/pr-120/trees.html?lab=2) |
| [Roofs](https://yourplace3d.github.io/3dcity-games/preview/pr-120/benchmark.html?lab=3) | Detail | Roofs, with large flat roofs and courtyard edges | [Berlin Mitte](https://yourplace3d.github.io/3dcity-games/preview/pr-120/trees.html?lab=3) |

**Current** and **Optimized** select the same path in this build. **Drive here** in a fixed view keeps
the selected rendering mode. The comparison links never change the live game or its player progress.

### Streetfront comparison in Berlin

On 19 December we compared [Streetfront](https://streetfront.streetfront.workers.dev/) and 3DA
at the same block in Berlin. Roof rims, vents and planted paths helped us judge scale from above.
The comparison informs the artwork. All rendering and geometry here use 3DA's own map data and code.

In a **600 × 600 m** square centred on **52.5208, 13.4094** in 3DA `e6245bb`, **38 of 171** outlines
exceeded a rooftop equipment limit. Their span was over 75 m, their area over 1,050 m² or they
contained holes. After clipping footprints to the square and removing overlaps, those 38 covered
**73% of the sampled building footprint area**. This describes one block. It measures footprint
coverage, which can differ from visible roof area at a given zoom.

**Trial order.** Start with subtle flat-roof rims and weathering. Try a few instanced vents only
where they clear courtyards, protected landmarks and gameplay markers. Test greenery, crossings
and cloud shadows separately. Keep adaptive WebGL, gameplay and the default renderer intact.

### Large flat roofs and courtyards

**Preview only, 19 December 2026.** [Open Berlin Mitte](https://yourplace3d.github.io/3dcity-games/preview/pr-120/trees.html?lab=3)
and tap **Detail** and **Roofs**. The map, lighting, camera and other surfaces stay fixed. Choose
**Five courtyards** to look straight down into the block or **Driving height** to inspect the finish
near the car. **Zoom out** returns to the plain overview. **Drive here** keeps the selected renderer.

[Run the paired drive](https://yourplace3d.github.io/3dcity-games/preview/pr-120/benchmark.html?lab=3)
on Berlin Mitte. Both fresh loads use the same 360 m path through the original neighbourhood.
Zehlendorf and Setagaya remain available. Under **More measurements**, check the time with roof
detail and the peak counts of nearby roofs, openings and visible vent units. Counts refer to the
loaded batch, which can extend beyond the screen. A zero for Detail is expected. Copy both reports
after running in both orders. The iPad M5 results below predate this trial.

[The trial](../src/game/flatRoofs.ts) uses the existing building tops and courtyard rings. A low
parapet follows the outer and inner walls. A translucent mineral finish reuses the ground grain.
Vents are visual estimates, seeded from the building and aligned with long walls. A clearance
circle must fit inside the footprint and miss every opening. Signs displace vents. The trial skips
sights, painted homes, slopes, raised-only and incomplete roofs. A building split by a road passage
gets one perimeter. The passage, building height, doors, collisions and map data stay unchanged.

- Consider roofs above 1,050 m², over 75 m across or with interior openings. Skip very small,
  narrow, complex or enormous shapes. Reconsider nearby roofs after 25 m of travel.
- Add detail under 240 m and drop it by 275 m, with a 145 m neighbourhood radius, up to 24 outlines
  and a budget of 640 edges. A square change pauses new work. Under pressure, drop vents first,
  then the entire overlay. No extra data requests, shadow casters, GPU features or dependencies.
- Reuse one indexed draw with 4,480 vertices and 21,760 indices of capacity (125.6 KiB).
  Up to 16 vent units share the equipment draw, with 48 extra instance slots (3.6 KiB).
  When equipment would otherwise be empty, it can require its own draw. Buffers stay available
  across camera switches and are disposed with the square.

**Fixed views in Chromium** at 1180 × 820 CSS pixels, 844 × 820 canvas, after the jobs settled.
Only the large-roof layer changed. Counts include the entire render.

| Berlin view | Triangles, Detail → Roofs | Draws, Detail → Roofs |
| --- | ---: | ---: |
| Mitte rooftops | 810,460 → 812,640 | 78 → 79 |
| Five courtyards | 754,424 → 757,121 | 65 → 66 |
| Driving height | 791,574 → 793,512 | 57 → 58 |

A Linux WebKit portrait run at 820 × 1180 ended at 33.14 → 33.27 MiB of geometry and 18 → 18
textures. A 630-lot Berlin marker sweep in Chromium found zero clips. These are software-rendered
checks. Adaptive scale and shadow resolution differed during the WebKit passes. Measure loading,
FPS, frame times and memory again in iPad Safari and on a modest phone before a release decision.

In software Chromium at **613 × 551**, the [Mitte replay](https://yourplace3d.github.io/3dcity-games/preview/pr-120/benchmark.html?lab=3)
on `d8f5efb` ran Detail then Roofs. Geometry at the finish rose from 33.12 to 33.25 MiB. Both
finished with 18 textures. The roof layer was active throughout the second drive, peaking at
13 roofs, five openings and 16 vents. With only 18 and 21 frames over the two 24-second drives,
this checks the features and memory counts only. To repeat the small-window check, set
`SMALL=1 LAB=3` when running `tools/drive-benchmark-test.mjs`.

### iPad baseline from the released renderer

Four paired reports on 19 December 2026, iPad Pro 11″ M5, build `benchmark-CdkIUDdo`. All values
are Original → Optimized regardless of run order. Berlin B ran Optimized first. The small viewport
was 580×522 CSS pixels (870×783 rendered), the larger one 1130×698 (1695×1047 rendered). Both had DPR 2.

| Route | Map prep, ms | First view, s | City load, ms | Descent FPS | Slowest drive frame, ms |
| --- | ---: | ---: | ---: | ---: | ---: |
| Berlin A | 835 | 0.90 → 0.74 | 402 → 363 | 60.0 → 58.7 | 18 → 18 |
| Berlin B | 20 | 0.47 → 0.50 | 351 → 367 | 60.0 → 60.0 | 18 → 20 |
| Tokyo small | 893 | 0.68 → 0.65 | 524 → 516 | 60.0 → 59.8 | 18 → 24 |
| Tokyo large | 287 | 0.71 → 0.71 | 548 → 536 | 60.0 → 58.2 | 32 → 22 |

| Route | Buildings | Finish triangles | Finish calls | Finish geometry, MiB |
| --- | ---: | ---: | ---: | ---: |
| Berlin A and B | 2,118 | 658,688 → 585,186 | 37 → 59 | 27.24 → 28.19 |
| Tokyo small | 9,073 | 958,061 → 725,846 | 48 → 79 | 47.44 → 50.60 |
| Tokyo large | 9,073 | 959,251 → 729,325 | 50 → 83 | 47.44 → 50.60 |

Every 24 s drive returned 1,440 frames, 60.0 FPS, 100% render scale, 17 ms p95 and zero frames
over 50 ms. Shadow maps stayed at 2048 px. At this ceiling the test cannot show GPU headroom.
The descent dipped to 58.2 on the larger Tokyo run. First view varied with order and cache state.
More calls and more geometry memory justified a separate trial. These reports predate Compact and Detail.

### Building trial

`?try=batchtrial` uses [one building index](../src/game/buildingBatch.ts) for 125 m cells. It packs
shadow-only, shared and camera-only triangles in order and selects the corresponding range per pass.
The index changes when the visible set or roof replacements change. Nearby roof jobs can share
one mesh. A size guard includes the extra joined index and reserved equipment in a 2 MiB limit
before falling back to separate roof meshes. The worker, repainting, roof marker heights and overhead
mesh stay in use. Signed 16-bit window attributes replace 32-bit floats at 1/4096 precision.
The trade-off is CPU copying and buffer uploads during visibility or roof changes. Check the slowest
frames and repeated square changes on actual devices.

[Fixed samples](../tools/building-batch-test.mjs) in software Chromium, 1130×698 CSS pixels, one
settled sample every four seconds from 0 to 24 s, with the synchronous roof builder to remove worker
timing variation. These are counts from Current → Compact. A moving replay may finish with different
roof jobs and adaptive resolution.

| Route | Seven-sample mean calls | Finish calls | Finish triangles | Finish geometry, MiB |
| --- | ---: | ---: | ---: | ---: |
| Berlin | 62.4 → 42.7 | 61 → 40 | 587,032 → 572,814 | 28.19 → 26.81 |
| Tokyo | 81.3 → 51.0 | 83 → 53 | 729,365 → 703,062 | 50.60 → 46.38 |

At 8 and 24 seconds in each city, no pixel changed by more than 10 levels in any 8-bit RGB channel.
The Berlin marker test with the worker found zero covered centres out of 893 hits and zero clipped
edges out of 6,064 hits. These checks cover selected views and exclude device timing.

### Surface trial

`?try=citytrial` builds on Compact. It adds sills in the central and northern European style and
lintels in the East Asian style, using existing regional weights. These details are estimates.
Protected landmarks keep bare walls. Nearby trees and distant cards use the same varied canopy colour.
Asphalt and terrain share one [generated texture](../src/game/surfaceGrain.ts), a 128×128 single-channel
tile using about 21.3 KiB with mipmaps. The extra texture sample and wall shading cost GPU time.
No external image download or extra geometry is needed.

For subsequent changes, keep the same reference route and change one layer at a time. Compare both
orders at the same viewport. A proposed review threshold is a repeatable rise over 5% in median first
view or 10% in geometry memory. Collect several paired runs before drawing conclusions. Aim to keep
60 FPS on capable devices and playable 30 FPS on slower devices, checking p95, stalls, descent and
resolution together. These are review targets. Physical Safari and Android validation of both new
modes, including longer drives across squares, is still outstanding.

## Benchmark on an iPad

1. Open the [drive benchmark](https://yourplace3d.github.io/3dcity-games/preview/pr-120/benchmark.html)
   in Safari. Choose Berlin or Tokyo. Tap **Run both drives** and keep the tab visible in one orientation.
   Allow about a minute plus loading. Avoid screen recording while measuring.
2. Read **Drive FPS** together with **Mean resolution**. Lower resolution can raise FPS. **More measurements**
   includes the 95th percentile frame time, the slowest frame, the share over 50 ms and final shadow size.
3. Optionally add the iPad model and iPadOS version. Tap **Copy results** and paste into the chat, use
   **Share results** where supported, or attach the **Save .txt** file. The report can be selected by hand.
   Each comparison keeps its own last result in preview storage, without the device note. Nothing is sent automatically.
4. For a second sample, save the first report, then run the same route again. The order reverses to help
   reveal cache or thermal effects. A background tab, screen resize or context loss invalidates a run.

The [replay](../src/benchmark/replay.ts) runs the selected pair of renderers in fresh,
sequential frames. Both use the game's WebGL settings, adaptive resolution, identical golden sedan,
4.5-second descent and 360 m street path over 24 seconds. The path follows rounded OpenStreetMap
centreline points in a single map square. The game camera is scripted by wall time. Live traffic,
parked vehicles, snow, steering, missions and the normal HUD are excluded to isolate graphics.
This does not measure a complete gameplay session or predict FPS on other devices.

The preparatory step requests the map, terrain and roof data using the ordinary cache. Network and
browser cache behaviour can still vary. **City load** measures renderer construction and Game.start.
**First view** continues through the next animation frame after the first render. Both exclude page
download and shared preparation. The [measurements](../src/benchmark/metrics.ts) use completed frame
intervals divided by elapsed time, keep slow intervals and time-weight the linear resolution scale.
Frame intervals come from browser animation callbacks, which can be capped by the device.
Mean draw calls and triangles are arithmetic means over completed driving frames. The separately
labelled finish count is a single frame at the route end. Older saved reports lack these means.

Safari does not expose total tab memory. **Geometry memory** counts CPU array buffers of attached
scene geometry and instances at the finish, including hidden levels of detail. Shared buffers count once.
The detailed view includes a second sample before descent and the final texture count. Neither sample
includes texture bytes, GPU copies, unused capacity outside these arrays, workers or the rest of the tab.
These are snapshots. They cannot establish peak RAM or rule out a leak.

To reproduce, build with `VITE_PREVIEW=pr-120 npm run build -- --outDir dist/pr119`. With Playwright
installed, run `node tools/drive-benchmark-test.mjs` for Berlin or set `WEBKIT=1` for Tokyo.
`CHROME_PATH` can select an installed Chromium. The script checks real downloads, simulates native
sharing and clipboard access, then checks the manual fallback, interruption and recovery.
Set `LAB=1` for Buildings, `LAB=2` for Surfaces or `LAB=3` for Roofs with either this script or
`tools/graphics-test.mjs`. Set `BUILD_DIR=dist/pr119` for the build above. Lab 3 uses Berlin Mitte
in both browsers. `LAB=3 WORKER=1 node tools/roof-marker-check.mjs` checks signs in the same square.
Use `LAB=1 WORKER=1 node tools/roof-marker-check.mjs` to check icon clearance. Run
`node tools/building-batch-test.mjs` for the fixed samples and pixel comparisons.

## Try it on a tablet

Open [the comparison](https://yourplace3d.github.io/3dcity-games/preview/pr-120/trees.html). Change **Original** to **Optimized** without moving the camera.
**Zoom in** brings back full-size trees. The monument and house examples use a tilted close view
so their profiles can be compared. Normal driving still looks down. **Drive here** starts the selected
version at that place with the game's FPS display. Online map access is needed. The comparison page
is omitted from the production build.

- Compare the first descent in Tiergarten. Watch for flicker during the switch.
- In Paris and Berlin, check the wings and piers. Approach the central passage in the game and
  check that the car, the arrow and the ring are visible.
- In Zehlendorf the garage sign is a sample placed on a real lot before the roofs arrive. Check its
  whole rim, then zoom out and back in. Look for skylights and chimneys. In Tokyo check the paired vents.
- In Giza compare the four faces and the entrance. Check the cap and taper of the Washington Monument
  and the Buenos Aires Obelisk. Tall landmarks use the same height compression as the rest of the city.
- In Zehlendorf and Setagaya, repeat the same route through several square changes. Check for sudden
  roof changes and steering pauses. Try one parcel, one Christmas delivery and a return to a painted home.
- On a physical iPad in Safari and a modest Android phone, record device, OS, cold and warm time to
  steering, FPS, slowest frame, rendered resolution and memory after sustained play. Test both
  orientations. Observe a newcomer before changing the first instruction.

For independent comparisons, use `?fps&try=classic` for the base visual path, `noimpostors` for full
trees, `noroofs` for flat roofs, `nobatches` for the single building mesh with no roof jobs, and
`nomonuments` to remove the five site-specific overrides. Use `noworker` to compare the same roof
builder on the main thread, `noequipment` to skip rooftop objects and `fixedscenery` to isolate the new
timing loop while keeping adaptive resolution. `plainwater` and `plainleaves` isolate the water and
canopy colours. Multiple trials use a comma. The original
mode shares this build's loader, so it is an in-build control for rendering choices.

## Marker regression and performance

Claude's latest update on this branch (`4050a5e`) preserves floors by putting an estimated slope above
them. The old sign height still used the flat top. In the [Zehlendorf check](../tools/roof-marker-check.mjs)
645 of 850 centres over detailed roofs were covered, across 1,296 lots. After the first fix that was
zero of 850. With regional details on, 893 centres hit geometry and zero were covered in either mode.
Eight rays per rim found 6,064 points over detailed geometry. All were clear in both modes.
A separate unit test covers a marker whose centre is outside the wall. Markers added before or after
a roof job are raised on a visual change and return to their base height when detail is removed.

In Chromium with real cached map data, the [stress test](../tools/graphics-bench.mjs) simulated 30
descents per location and timed 14 near-view updates per descent. Each number below is the time
on the main thread for an update that **added** a group. Worker computation continues between frames.

| Place | Synchronous median / p95 | Worker median / p95 | Groups added, sync / worker |
| --- | ---: | ---: | ---: |
| Zehlendorf | 1.6 / 3.5 ms | 0.6 / 1.0 ms | 205 / 192 |
| Setagaya | 1.6 / 10.4 ms | 0.5 / 1.3 ms | 169 / 166 |

Across **all** 840 near-view updates, three synchronous updates and one worker-mode update exceeded
16.7 ms. The two paths finished different numbers of groups in the fixed time. These samples cover
selection and construction on the game thread only. They exclude GPU rendering and cannot predict
device FPS. Worker startup, allocation and slow frames remain worth checking on phones.

## Measured scene cost

These are static Three.js render counters in the compiled comparison page. Chromium used software
WebGL on the Cloud computer. The tablet viewport was 1180 × 820 with an 844 × 820 canvas. Each pair
used the same view, map data, lighting, shadows and snow setting. The comparison contains terrain,
streets, buildings, trees and markers. Moving traffic, gameplay and the HUD are outside these counts.

| View | Original triangles | Trial triangles | Change | Original calls | Trial calls |
| --- | ---: | ---: | ---: | ---: | ---: |
| Berlin Tiergarten, 1,100 m | 915,038 | 760,914 | 16.8% fewer | 280 | 219 |
| Berlin Tiergarten, 90 m | 755,912 | 714,491 | 5.5% fewer | 64 | 69 |
| Paris Arc de Triomphe | 961,542 | 830,712 | 13.6% fewer | 36 | 65 |
| Berlin Brandenburg Gate | 938,092 | 890,618 | 5.1% fewer | 173 | 190 |
| Berlin Zehlendorf | 657,308 | 579,588 | 11.8% fewer | 43 | 63 |
| Tokyo Setagaya | 955,469 | 734,078 | 23.2% fewer | 44 | 74 |
| Great Pyramid of Giza | 511,900 | 512,004 | +104 triangles | 45 | 45 |
| Washington Monument | 1,114,136 | 1,102,417 | 1.1% fewer | 110 | 125 |
| Buenos Aires Obelisk | 1,057,378 | 1,021,563 | 3.4% fewer | 68 | 92 |

Most close views traded more draw calls for fewer triangles. Giza uses the full overview mesh. A device limited by CPU submission or pixels
may see little gain or a slowdown. The counters cannot predict a phone's FPS. The isolated forest test
at 800 × 600 had 9,031 trees. At 1,100 m it went from 446,228 to 36,126 triangles and 257 to 193 calls.
At 90 m both rendered 31,460 triangles and 17 calls. The close and tilted image pairs matched pixel
for pixel. An overhead snow check also passed.

## Time and memory

Five warm builds per mode per site, alternating the order after warming each path. The table shows
medians for `World.load` in Chromium with the terrain texture set to 1,024 pixels. It includes deliberate
yields, parsing and city construction. Locally cached real map responses remove most network variability.
It excludes first visit downloads, GPU rendering, driver input, the descent and optional roof work.

| Square | Base ms | Trial ms | Change ms | Extra cell indices KiB | Active slopes KiB | Reduced detail KiB |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Tiergarten | 1,088 | 1,063 | −25 | 296 | 114 | 114 |
| Zehlendorf | 660 | 601 | −59 | 563 | 414 | 266 |
| Setagaya | 971 | 995 | +24 | 1,637 | 528 | 321 |
| Arc de Triomphe | 1,103 | 1,033 | −70 | 1,148 | 65 | 65 |
| Brandenburg Gate | 1,000 | 1,021 | +21 | 495 | 14 | 14 |

The samples overlap. For example, Tokyo ranged from 929–1,073 ms in base mode and 904–1,078 ms in
the trial. A negative change in this table is insufficient evidence that loading got faster. The
timing routes keep the original benchmark coordinates. The two residential comparison cameras
have moved slightly to show more rooftop detail. The buffer columns count typed geometry attributes
and indices once. They omit the rest of the city, JavaScript objects, temporary work, driver copies and
peak memory during a square change. Reduced detail uses half the normal rendering ratio. The last warm
run per site settled optional detail 202–266 ms after loading, using timer yields in a development build.
Driving can start before these details arrive. Active slope bytes returned to zero after disposal.

The main production renderer chunk grew from 374.12 kB gzip at `4050a5e` to 378.38 kB.
The lazy worker adds 12.43 kB gzip when needed. Both builds trigger Vite's large chunk warning.
The shape index adds 809 uncompressed bytes. An optional regional file is requested only near its
degree square. No new runtime dependency, paid data service, installation step or WebGPU requirement.

## Square boundaries

The earlier 16 December [overlap check](../tools/square-change-test.mjs) compared Berlin Zehlendorf and the Arc de
Triomphe with their eastern and northern neighbours on both the trial and the main build. Same-square
repeats were identical. The neighbouring squares had the same discrepancies in both versions.
For example, the northern Paris pair had four window differences and two height differences among
1,438 matched whole buildings. This test checks the base buildings. It does not exercise every
transition of the progressive slopes during a drive.

## How it works

1. [Trees](trees.md) use the existing 125 m patches. Five generated textures store crown masks,
   normals and shade. The switch uses the current render resolution and restores geometry on tilt.
2. [Building detail](../src/game/buildingDetail.ts) uses the single overview mesh above the city.
   Below 365 m, 250 m groups share its vertex attributes and get separate index buffers so Three.js
   can cull each group for the camera and shadows. The single mesh returns above 440 m.
3. Below 240 m the nearest 125 m areas can add real slopes. The scheduler processes one group of at
   most 36 building pieces per frame and pauses after costly steps. It skips new work during square
   loading. It waits up to 1.5 s for optional records while the base city remains playable. Late
   records supersede estimates. The flat copies are removed from each cell as their replacements
   arrive. A return above 275 m drops the slopes.
4. Normal detail targets 180 m with at most 12 active groups and 6 MiB of slope buffers. Reduced
   detail targets 120 m, four groups and 2 MiB. It starts below 70% of full render ratio and leaves
   at 83%. If lowering resolution repeatedly fails to improve performance the game keeps the smaller
   roof budget. The existing pixel ratio controller remains in charge of resolution.
5. [Roof decisions](../src/game/roofShapes.ts) favour recorded shapes and then local statistics,
   satellite-derived colour estimates and [19 regional rules](../src/game/roofRegions.ts).
   The regional choices are estimates. Floor counts place the slopes above the walls. Measured tops
   keep the ridge at the recorded height. Cut pieces share their whole outline and a deterministic shape.
   The spare component in the existing ridge attribute keeps windows below the eaves.
6. The [queue](../src/game/roofQueue.ts) sends one local job at a time. Map lookups stay beside the
   decoded map. Only selected samples, nearby outlines and the required heights cross to the worker.
   It groups pieces, tests shared walls, chooses shapes, triangulates and transfers typed buffers back.
   The game thread accepts a result only for the current candidate. It owns GPU resources and picking.
   If a worker cannot start, errors or stalls for three seconds, the same builder runs one group at a
   time on the main thread. Leaving the square terminates the worker.
7. [Regional details](../src/game/roofEquipment.ts) are deterministic visual guesses. Central Europe
   gets chimneys, panels and skylights, Paris gets chimney pots, Tokyo gets vents, and parts of Brazil,
   the eastern Mediterranean and New York get water tanks. These small boxes share one instanced draw
   with at most 360 instances and 26.7 KiB reserved for transforms and colours. They are skipped near
   sights, on raised pieces and where the corners fall outside the roof. They have no collision surfaces.
8. The [scenery controller](../src/game/visualQuality.ts) reduces one level when at least half the frames
   in a three-second window take over 25 ms. It restricts rooftop extras to nearby groups and permits
   earlier overhead tree cards. The second step hides the extras, sets the smaller roof budget and
   changes the sun shadow target from 2,048 to 1,024 pixels per side. Four consecutive windows with
   at least 85% of frames faster than 53 FPS restore one level. A tab pause or map change resets sampling.
   [The WebGL check](../tools/scenery-test.mjs) exercises both shadow transitions with synthetic intervals.
   The independent resolution controller can still keep the smaller roof budget.
9. [Monuments](../src/game/monuments.ts) use existing sight labels plus local bounds. The Arc and Gate
   retain the merged stonework meshes. Giza uses a common pyramid profile for the main outline and the
   raised entrance. The two obelisks taper the visible vertices and keep the original base. The five-site check found 42 mapped parts with no residential windows.
   The profiles are approximate and the offsets need rechecking if the provider changes the outlines.
10. The existing water mesh carries three extra colour bytes per vertex. A few samples of the bank mask
    and small normal variations give the edges and channels different colours under the moving sun.
    The canopy palette varies with latitude. Both changes reuse existing geometry and draw calls.

## Data and provenance

The [optional roof records](../public/roofs/shapes.json) are derived from
[© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) under
[ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). The binary data and generation tools are
included in the source. The [Berlin sample](../public/roofs/shapes/52_13.bin) covers five buffered
locations, with 9,099 tagged building ways and 4,694 retained points in 27,234 bytes. It is partial
coverage. The [Salzburg region file](../public/roofs/shapes/47_13.bin) has 13,009 tagged buildings
in 77,570 bytes. There is no global per-building download. Map tiles in the comparisons are from
[OpenFreeMap](https://openfreemap.org/). See [roof colours](roof-squares.md) for the satellite layer.

To regenerate Berlin, use a [Geofabrik Berlin extract](https://download.geofabrik.de/europe/germany/berlin.html)
and Python with the osmium package in the development environment. The trial used the 15 December 2026
extract. Start from the repository root.

```sh
python tools/roof-squares/berlin-sample.py berlin.osm.pbf
node tools/roof-squares/shapes.mjs public/roofs 52,13 --cache .cache/berlin-sample --step 1
```

The previous tree branch and patch were unavailable, so the tree renderer and comparison were rebuilt
from the handoff. The roof math, regional rules, Salzburg data and bake tools were adapted from
`8dfe4df` on the existing roof branch. The game brief and earlier devlog entries came from
`8793a79`. No unrelated game branch was merged.

## Reproduce

Use the repository's Node toolchain. Playwright is a local development tool. Set `CHROME_PATH`
to a Chromium executable or install the matching Playwright browser. The city checks require map
access. In Cloud the map responses were replayed from a local cache of real tiles. No live scores
or saves were written. The first-visit checks used the game's automatic driver and stepped the
descent on the slow software renderer. They test the flow without measuring human comprehension.

```sh
npm ci
npm test
npm run build
npm install --no-save --package-lock=false playwright
VITE_PREVIEW=local-graphics npm run build -- --outDir dist/graphics-test
node tools/tree-impostor-test.mjs
node tools/graphics-test.mjs
SNOW=1 node tools/graphics-test.mjs
node tools/graphics-bench.mjs
node tools/graphics-bench.mjs --stress
node tools/graphics-bench.mjs --stress --sync
node tools/graphics-bench.mjs --sights
node tools/roof-marker-check.mjs
WORKER=1 node tools/roof-marker-check.mjs
node tools/scenery-test.mjs
node tools/square-change-test.mjs Berlin=52.434,13.259 Paris=48.8738,2.295
ONLY=0,1,2,3,4,5,6,7,8 node tools/first-minute-test.mjs
npm run preview -- --outDir dist/graphics-test --host 127.0.0.1 --port 4177 --strictPort
```
