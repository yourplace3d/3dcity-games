# City graphics trial

19 December 2026 · [PR 119 preview](https://github.com/yourplace3d/3dcity-games/pull/119) · [Devlog](../DEVLOG.md) · [Game brief](game-brief.md)

A player should recognise a place during the descent and be able to follow a delivery route immediately.
The comparison covers eight locations, including five monuments. The original roads, map footprints, collision
shapes, doors used for deliveries, home ownership and vehicle physics remain authoritative.

## Benchmark on an iPad

1. Open the [drive benchmark](https://yourplace3d.github.io/3dcity-games/preview/pr-119/benchmark.html)
   in Safari. Choose Berlin or Tokyo. Tap **Run both drives** and keep the tab visible in one orientation.
   Allow about a minute plus loading. Avoid screen recording while measuring.
2. Read **Drive FPS** together with **Mean resolution**. Lower resolution can raise FPS. **More measurements**
   includes the 95th percentile frame time, the slowest frame, the share over 50 ms and final shadow size.
3. Optionally add the iPad model and iPadOS version. Tap **Copy results** and paste into the chat, use
   **Share results** where supported, or attach the **Save .txt** file. The report can be selected by hand.
   Only the last completed pair is kept in preview storage, without the device note. Nothing is sent automatically.
4. For a second sample, save the first report, then run the same route again. The order reverses to help
   reveal cache or thermal effects. A background tab, screen resize or context loss invalidates a run.

The [replay](../src/benchmark/replay.ts) runs the preview's classic and optimized renderers in fresh,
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

Safari does not expose total tab memory. **Geometry memory** counts CPU array buffers of attached
scene geometry and instances at the finish, including hidden levels of detail. Shared buffers count once.
The detailed view includes a second sample before descent and the final texture count. Neither sample
includes texture bytes, GPU copies, unused capacity outside these arrays, workers or the rest of the tab.
These are snapshots. They cannot establish peak RAM or rule out a leak.

To reproduce, build with `VITE_PREVIEW=pr-119 npm run build -- --outDir dist/pr119`. With Playwright
installed, run `node tools/drive-benchmark-test.mjs` for Berlin or set `WEBKIT=1` for Tokyo.
`CHROME_PATH` can select an installed Chromium. The script checks real downloads, simulates native
sharing and clipboard access, then checks the manual fallback, interruption and recovery.

## Try it on a tablet

Open [the comparison](https://yourplace3d.github.io/3dcity-games/preview/pr-119/trees.html). Change **Original** to **Optimized** without moving the camera.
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

## Bus detail pilot · 21 December 2026

Use `?try=coach` on this branch. Reload without it for the original. The box-car comparison still takes priority.
Only standard-length buses opt in. Keep carRegions.ts in charge of the local traffic mix and taxi liveries.
City buses are yellow in every region in this build. A garage repaint retains its chosen colour.
The pilot supplies no fictional local route or logo and leaves the simulation, saves, cargo height and road order unchanged.

ScreenDetail uses projected size in drawing-buffer pixels, so dynamic resolution also reduces detail.
For a bus it projects 2.74 m at the vehicle origin. Initial thresholds are 50 and 180 px with 15% hysteresis.
To prevent flicker, a returning camera must cross 57.5 and 207 px before recovering each finer model.
Each bus uses three cached geometries with the original vertex-colour material. One mesh draws per pass.
The Blender reference stays outside the bundle. This avoids its 12 primitives, texture and mismatched length.

| Bus | Triangles | Attribute bytes |
| --- | ---: | ---: |
| Original | 664 | 87,648 |
| Close | 1,592 | 210,144 |
| Middle | 632 | 83,424 |
| Far | 132 | 17,424 |

All levels together use 310,992 attribute bytes per unique appearance, plus object and driver overhead.
The original can also remain cached when cargo asks for its roof. All-close views are more expensive.
Ten close, thirty middle and sixty far buses would submit 42,800 triangles versus 66,400 originally.
That is an illustrative mix, not a measured frame-rate improvement.

At 02af021 the Vite events chunk was 398.26 kB gzipped. The pilot measured 400.10 kB.
Local Chromium with SwiftShader, one bus alone, shadows off, a square 512 px view at 60 degrees and distances
6, 14 and 55 m, recorded one draw per frame and the three counts above using renderer.info.render.
For comparison images run the following from the repository with Playwright available and an existing output folder.

```sh
ONLY=after node tools/car-shots.mjs /tmp \
  'current:view=tiles&set=long&pick=0&from=coach' \
  'pilot:view=tiles&set=long&pick=0&from=coach&try=coach' \
  'side:view=tiles&set=long&pick=0,1&from=side&try=coach' \
  'drive:view=long&try=coach'
```

Before enabling by default, compare fixed Berlin and Tokyo drives at matched resolution on iPad.
Record load, p95 frame time, peak memory, shadow cost and visible transitions. Keep the existing regional
vehicle, roof and building selectors in charge of each subsequent family. Compare matched street and overhead
views before expanding beyond this pilot. The current graphics benchmark compares city modes and cannot
by itself isolate the bus switch.

## Vehicle comparison and fleet · PR 130

21 December 2026 · [Play Berlin](https://yourplace3d.github.io/3dcity-games/preview/pr-130/?try=fleet#Berlin) · [Play Tokyo](https://yourplace3d.github.io/3dcity-games/preview/pr-130/?try=fleet#Tokyo) · [Fleet benchmark](https://yourplace3d.github.io/3dcity-games/preview/pr-130/benchmark.html?test=fleet)

### Play and measure

The fleet is the default in the pr-130 preview build. Explicit `?try=fleet` selects it elsewhere on this branch.
Use `?try=standard` for current vehicle shapes, `?try=coach` for buses alone or `?try=boxcars` for the older comparison.
This is a test. Keep production unchanged.

In Safari choose Berlin or Tokyo, keep the same orientation and tap **Run both drives**. The first run compares
the original vehicles with the trial. A second pair reverses order. Choose **Save .txt** or **Copy results**
after each pair. The report stays local until shared. Note your device and iPadOS version. Compare p95,
frames over 50 ms, mean resolution, shadow size and peak geometry alongside FPS. For a second check,
switch to full scale before running to hold resolution and disable scenery adaptation in both passes.
Fixed mode is a stress test. Ordinary play keeps adaptive quality.

- `benchmark.html?test=fleet` compares the whole trial. `?test=coach` isolates buses. Add `&scale=fixed`
  to either for a controlled replay. The bare benchmark retains its original city comparison.
- Both vehicle passes use the same city renderer, map preparation, clear weather, driver and camera.
  Seventeen stationary vehicles use a repeatable local mix with two buses, a taxi and a van reserved.
  Their positions are synthetic, with opposite curb offsets in Berlin and Tokyo. No live routing or scores.
- The 24 s drive moves continuously at 15 m/s and passes the first bus at 120 m after eight seconds. Visible bus time
  adds submitted bus-seconds per detail level. Two visible buses contribute two seconds per second.
  Peak calls and triangles cover the descent and drive. Peak geometry samples scene attribute buffers
  roughly once per second plus endpoints. GPU allocations, textures and total Safari memory are excluded.
- To reproduce with Playwright, build with `VITE_PREVIEW=pr-130 npm run build`, then use
  `BUILD_DIR=dist VEHICLES=fleet node tools/drive-benchmark-test.mjs`. Set `TOKYO=1` for Tokyo.

### Vehicle detail

Traffic selection stays in carRegions.ts. Keep regional taxi colours, the tall cab and two-tone roof,
the kei silhouette and the existing city-bus and garage paint rules. The same seed and model choice feed
all three views. Standard passenger cars, sports cars, taxis, cargo vans, box vans, buses, trams and trains
use screen detail. Police lights, emergency vehicles, scooters, garage specials and the short funicular
retain their original models. No changes to steering, collision dimensions, boarding, roof anchors or saves.

The bus pilot figures above describe the earlier eager allocation. The updated trial creates a level on
first use and retains one per active vehicle. Identical appearances share it until the last reference
switches or leaves the scene. The original roof lookup may still cache a separate body. Offscreen vehicles
beyond a margin use inexpensive shadow silhouettes. The same two thresholds apply across the fleet,
using 85% of length for short road vehicles and body height plus 0.44 m for transit. Verify the transition
near tall buildings, on slopes, while zooming and after crossing map boundaries. Measure on hardware before
deciding whether to expand beyond the preview.

Touch Chromium on Linux with software WebGL at 1180 × 820, DPR 1, completed both adaptive pairs.
Berlin recorded 144 peak calls in both passes and 29.96 / 28.84 MiB peak sampled geometry.
Tokyo recorded 160 peak calls in both passes and 52.33 / 51.35 MiB. Timing, scene load order and roof jobs
vary on this host. These checks verify the report flow only. iPad performance and fixed-scale comparisons remain open.


## Driving zoom and continuous replay · #130

The Berlin report on 21 December (benchmark-BrHSIlxv, 580 × 542 CSS px, rendered at 870 × 813)
recorded 60 FPS and a 17 ms p95 on both passes. The slowest frames were 19 and 20 ms.
The old script held the driver at 120 m from 8 to 10 seconds. Its intentional stop could feel
like a freeze. This evidence covers the measured drive only. The new comparison keeps moving
and measures the worst interval overlapping seconds 4–12. Repeat both passes in the new build.
The time spent zoomed in changed, so do not compare absolute figures across replay versions.

At 100.5 m a bus projected to 29 pixels on that viewport. The pilot recorded 5.58 visible
bus-seconds at far detail, none at middle. The new overview cutoff is 18 px with 15% hysteresis.
The 180 px close threshold and regional vehicle rules are unchanged.

In the pause menu choose Auto, 1×, 1.5× or 2×. Auto uses the shorter CSS dimension and speed so
a render-scale change cannot cause camera oscillation. Zoom eases in after descent. Clearance
above roofs and room ahead may limit the requested magnification. Traffic uses the unzoomed radius.
The selection is saved in preview storage. Use `?try=standard&zoom=1` for the old framing and vehicles.
The benchmark ignores the saved zoom and uses the same fixed camera path in both passes.

## Showroom and optional tilt · #130

Open the [showroom](https://yourplace3d.github.io/3dcity-games/preview/pr-130/showroom.html).
Drag to rotate, pinch to zoom and tap the circular arrow to reset. Select the taxi and switch
between Berlin, Tokyo, London, New York and São Paulo. The game supplies the taxi look and paint
through `carMixAt` and `taxiOf`. The bus starts in city yellow. Swatches preview garage paint on
the bus and sedan. Drive opens the selected city with its usual starting vehicle and saves intact.

The showroom uses the actual close meshes, studio lights and soft contact shadows. It renders
on demand and caps device pixel ratio at 2. Game lighting and weather still vary by place.
The new bodies use vertex colours, including a baked glass gradient, without model or texture downloads.

| Mesh | Close triangles | Middle | Far |
| --- | ---: | ---: | ---: |
| Bus | 4,880 | 1,168 | 132 |
| Sedan | 2,956 | 710 | 144 |
| Taxi, single or two-tone | 3,488 | 726 | 144 |
| London cab | 3,484 | 720 | 144 |

These counts supersede the first bus trial above. At 132 attribute bytes per triangle, one
close bus uses about 629 KiB before driver overhead. Each appearance shares geometry at each level.
During normal play these vehicles can switch to close detail within 9 m of the player at 32 or more
projected pixels. The extra detail stops beyond 12 m or below 26 pixels. Regular distance rules
still apply elsewhere.

Use **Pause → Tilt camera** with any driving zoom. The camera eases back by up to 25 degrees,
limited near roofs. The switch is stored on the device. Use `?try=fleet&tilt=1` or `tilt=0` for
a specific initial view. Check visibility behind buildings and zoom transitions in actual play.
The scripted benchmark controls its own camera and does not exercise the manual tilt or player
proximity rule. The earlier Tokyo 60 FPS sample predates these meshes.
