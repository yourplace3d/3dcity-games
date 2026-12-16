# City graphics trial

16 December 2026 · Local preview · [Devlog](../DEVLOG.md) · [Game brief](game-brief.md)

A player should recognise a place during the descent and be able to follow a delivery route immediately.
The comparison covers trees, buildings and two sights. The original roads, map footprints, collision
shapes, doors used for deliveries, home ownership and vehicle physics remain authoritative.

## Try it on a tablet

Open `trees.html` in a preview build. Change **Original** to **Optimized** without moving the camera.
**Zoom in** brings back full-size trees. The two monuments and house examples use a tilted close view
so their profiles can be compared. Normal driving still looks down. **Drive here** starts the selected
version at that place with the game's FPS display. Online map access is needed. The comparison page
is omitted from the production build.

- Compare the first descent in Tiergarten. Watch for flicker during the switch.
- In Paris and Berlin, check the wings and piers. Approach the central passage in the game and
  check that the car, the arrow and the ring are visible.
- In Zehlendorf and Setagaya, repeat the same route through several square changes. Check for sudden
  roof changes and steering pauses. Try one parcel, one Christmas delivery and a return to a painted home.
- On a physical iPad in Safari and a modest Android phone, record device, OS, cold and warm time to
  steering, FPS, slowest frame, rendered resolution and memory after sustained play. Test both
  orientations. Observe a newcomer before changing the first instruction.

For independent comparisons, use `?fps&try=classic` for the base visual path, `noimpostors` for full
trees, `noroofs` for flat roofs, `nobatches` for the single building mesh with no roof jobs, and
`nomonuments` to remove both site-specific overrides. Multiple trials use a comma. The original
mode shares this build's loader, so it is an in-build control for rendering choices.

## Measured scene cost

These are static Three.js render counters in the compiled comparison page. Chromium used software
WebGL on the Cloud computer. The tablet viewport was 1180 × 820 with an 844 × 820 canvas. Each pair
used the same view, map data, lighting, shadows and snow setting. The comparison contains terrain,
streets, buildings, trees and markers. Moving traffic, gameplay and the HUD are outside these counts.

| View | Original triangles | Trial triangles | Reduction | Original calls | Trial calls |
| --- | ---: | ---: | ---: | ---: | ---: |
| Berlin Tiergarten, 1,100 m | 915,038 | 760,914 | 16.8% | 280 | 219 |
| Berlin Tiergarten, 90 m | 755,912 | 714,491 | 5.5% | 64 | 69 |
| Paris Arc de Triomphe | 961,542 | 830,520 | 13.6% | 36 | 64 |
| Berlin Brandenburg Gate | 938,092 | 890,618 | 5.1% | 173 | 190 |
| Berlin Zehlendorf | 657,364 | 582,558 | 11.4% | 38 | 60 |
| Tokyo Setagaya | 955,469 | 714,159 | 25.3% | 44 | 64 |

Close views traded more draw calls for fewer triangles. A device limited by CPU submission or pixels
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
| Tiergarten | 1,018 | 960 | −58 | 296 | 114 | 114 |
| Zehlendorf | 573 | 586 | +13 | 563 | 414 | 266 |
| Setagaya | 892 | 943 | +51 | 1,637 | 528 | 321 |
| Arc de Triomphe | 898 | 849 | −49 | 1,148 | 65 | 65 |
| Brandenburg Gate | 861 | 851 | −10 | 495 | 14 | 14 |

The samples overlap. For example, Tokyo ranged from 860–943 ms in base mode and 896–1,030 ms in
the trial. An earlier Paris run cost 180 ms more in the trial. A negative change in this table
is insufficient evidence that loading got faster. The buffer columns count typed geometry attributes
and indices once. They omit the rest of the city, JavaScript objects, temporary work, driver copies and
peak memory during a square change. Reduced detail is the same view at half the normal rendering ratio.

In one warm run the slowest optional roof update took 39.7 ms. To check for repeated stalls, two
stress runs each simulated 30 descents per place, with 14 near-view updates per descent. In the first
run, 3 of 840 updates took over 16.7 ms. The 95th percentile of steps that added a roof group was
3.3 ms in Zehlendorf and 7.1 ms in Tokyo. The second run had zero updates over 16.7 ms, with 95th
percentiles of 2.3 and 5.8 ms. Active roof buffer accounting returned to zero on disposal. These are
CPU timings for graphics selection and construction alone. Occasional hitches remain a release risk.

The production JavaScript chunk carrying the renderer grew from 360.83 to 373.96 kB gzip versus
`8b7d399`, a 13.13 kB increase. At 10 Mbit/s that is about 11 ms of ideal transfer time before latency,
parsing and execution. Both production builds triggered Vite's large chunk warning. The shape index
adds 809 uncompressed bytes. An optional regional file is requested only near its degree square.
There is no new runtime dependency, paid data service, installation step or WebGPU requirement.

## Square boundaries

The [overlap check](../tools/square-change-test.mjs) compared Berlin Zehlendorf and the Arc de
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
   The regional choices are estimates. Houses keep their height and footprint. Building pieces share
   their whole outline and a deterministic shape. Gabled, hipped and pyramid roofs use real slopes.
   The spare component in the existing ridge attribute keeps windows below the eaves.
6. [Monuments](../src/game/monuments.ts) use the existing sight labels plus oriented local bounds.
   The test matched 15 mapped parts in Paris and 19 in Berlin, all with the window pattern disabled.
   A merged decorative mesh per monument adds simplified local detail. Geometry follows hand-fitted
   measurements and may need checking after a map update. Other landmark labels do not imply a
   bespoke 3D model. Keep the exception list small and test nearby ordinary buildings with each addition.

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
node tools/square-change-test.mjs Berlin=52.434,13.259 Paris=48.8738,2.295
ONLY=0,1,2,3,4,5,6,7,8 node tools/first-minute-test.mjs
npm run preview -- --outDir dist/graphics-test --host 127.0.0.1 --port 4177 --strictPort
```
