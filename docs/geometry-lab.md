# Berlin vehicle comparison · preview only

Open geometry-lab.html in a PR preview. The initial four-car demo follows the public Zehlendorf drive benchmark. For the private scripted chase, save the original Berlin.3dareplay to Files, tap **Open replay** and check for **BERLIN REPLAY**. No recording is hosted, uploaded or persisted. Reloading returns to the demo. This importer accepts the specific continuous four-vehicle v1 Berlin layout only. Native, Studio drafts, changing origins and other casts need a broader adapter.

Pause and drag the timeline to 0 s, then compare with 11 s. Choose **Combined** and **Compare stills**. Both pictures come from the same WebGL canvas. Long-press an image to save. **Wireframe** shows the target bodies. The mint trace turns amber above 33.3 ms. For repeatable timing, keep Safari visible in one orientation, tap **Run benchmark** and then **Export JSON**. Repeat in the other orientation and record tablet model and OS separately.

## Scope and evidence

Based on main at 398e23f (live code aa5f1dc plus notes). The original car material already uses one body draw with flat normals, vertex colours and shine/glow attributes. Equal bodies share buffers. Police lamps have separate emissive materials. The existing instanced crowd, road surfaces, tree patches with overhead cards, markers, monuments, transparent effects, building cells, streamed square replacement and resolution controller remain untouched. See [city rendering](graphics.md) and [trees](trees.md).

Before indexing, 12 views using Game.watch and real tiles gave 583,873–607,340 submitted triangles and 63–126 calls. One sport and two police bodies total 2,702 triangles before culling and shadows. This is a small share even with shadow draws. The replay stays in one square. It does not measure city transitions, simulation, missions, live traffic or saves.

## Methods

- Game.start loads one map. Game.director and Game.watch render sampled poses with the game's ground, lighting and 42° camera. Playback interpolates headings on the short arc and holds the outgoing shot for the final fraction of a sample before each five-second edit. Verified against the original sampler at 24 Hz, with matching actors at all 721 instants. The five edit holds are deliberate. The van stays stock throughout.
- Original uses stock geometry. Mesh only applies offline remaps. Adaptive LOD selects plain templates. Combined uses the same levels indexed. Projected length uses view depth, render height and vertical FOV, with 20% focus and 5% police bias. Initial boundaries are 140, 70 and 30 pixels, with 10% hysteresis and reset at cuts. Interactive playback samples the existing VisualQuality controller. Fixed passes hold pressure at zero and keep resolution, optional roof detail and snowfall fixed to isolate body cost.
- The lab warms six views, then takes two passes per mode in opposite order. Default 120 poses per pass at 250 ms intervals, or 24 at 1.25 s with ?quick=1. These are replay timestamps. FPS uses actual browser frame intervals, including stalls. Low 1% uses the slowest ceil(N/100) intervals. Prep covers sampling and actor setup. Watch includes scene work and CPU submission, potentially driver stalls. GPU queries cover watch where available and results can lag. First view is elapsed navigation time to the first demo frame callback with ordinary caches, shared across modes.
- Body totals count the three target instances, including off-camera bodies. Bytes count unique active typed arrays. The lab retains all templates for instant switching, reported separately as poolBytes. Scene bytes include attached geometry and instance buffers at the first view. Texture bytes estimate RGBA8 and mipmaps on directly assigned material textures only. Neither measures peak RAM, GPU copies or render targets.

## Rebuild and extend

Run npm ci, then node tools/geometry/optimize.mjs when the models change. Pinned meshoptimizer 1.1.1 (MIT, Arseny Kapoulkine) runs only in Node. Exact attribute tuples are deduplicated and reorderMesh optimizes cache order and vertex fetch. Generated corner maps reference the procedural originals. The browser builds shared templates once and switches geometry references. No runtime simplifier, Wasm, added game request or physics change. Tests compare every triangle including winding, colours, normal and surface attributes.

| Body | Stock | Five-sided wheels | Simplified body | Distant proxy |
| --- | ---: | ---: | ---: | ---: |
| Sport | 898 | 674 | 292 | 112 |
| Police | 902 | 678 | 280 | 100 |

Use VITE_PREVIEW=pr-lab npm run build followed by npm run preview. With Playwright installed separately, set URL to the served geometry-lab.html, REPLAY to a private local path and CHROME_PATH to Chromium, then run node tools/geometry/benchmark.mjs. Keep OUT outside the checkout. The script blocks Supabase and saves captures plus raw results. Normal builds omit this page. No gameplay strings change.

Next, measure hardware Safari and a modest phone. Check repeated camera cuts, close wheels, light bars, memory after reload and context restoration (reload discards local input). Compare dense traffic before attempting instancing. Compare indexing against automatic seam-aware simplification only if a larger asset warrants it. Quantization, overdraw sorting, compression, impostors, general replay import and changes to other asset classes remain open. No production recommendation follows from software timings alone.

## 21 December 2026 · compiled preview, private recording

Chromium SwiftShader on Linux with touch emulation, 1024 × 768 viewport, 625 × 547 drawing buffer, 2,118 buildings from real tiles. Two 24-pose passes per mode. Portrait controls also checked at 768 × 1024. No physical hardware test. First view took 3.75 s. Attached geometry occupied 28.0 MiB and material texture estimate was 21.7 MiB. The lab retains 884,256 bytes across all target body templates including originals.

| Mode | FPS passes | Mean of P95s (ms) | Average active body bytes | Scene triangles | Calls |
| --- | --- | ---: | ---: | ---: | ---: |
| Original | 4.22 / 4.90 | 308 | 237,600 | 595,519 | 81 |
| Mesh only | 4.37 / 4.53 | 539 | 163,568 | 595,519 | 81 |
| Adaptive LOD | 4.43 / 4.29 | 297 | 206,426 | 594,394 | 81 |
| Combined | 4.45 / 4.44 | 437 | 144,558 | 594,394 | 81 |

Combined saves 563 body triangles on average (20.8%) and 39.2% of active body buffers. The scene saves 0.19% including shadow work. At 0 s, 852 body triangles remain and 1,906 pixels change. At 11 s only 126 pixels on the farther police car change. Coarser wheels, simplified glass and missing mirrors are compromises. These two stills do not rule out temporal popping.

Software graphics time (210–240 ms per pass mean) dominates replay preparation (under 0.16 ms) and CPU watch (1.8–4.1 ms). This cannot isolate fill, shadows and geometry individually. The 2.5% lower mean FPS for Combined falls inside the original run spread and the tail worsens. Keep the experiment in preview. Test lossless indexing first under heavier traffic, with device memory and load measurements before any rollout.

## Berlin film comparison · PR 134

Open [the showcase](https://yourplace3d.github.io/3dcity-games/preview/pr-134/showcase.html) and switch between Original and Cinematic. Split view pauses and copies a single original frame to a 2D canvas. Drag the divider or scrub the timeline to compare another instant. Play returns to Cinematic. The lab remains available at geometry-lab.html. Neither entry ships in the live build.

The built-in demo follows the same vehicle tracks with new camera moves. Open replay switches to the local original Berlin recording with its own camera track. Both looks use the stock car bodies. The trial adds stylized lighting, depth haze, facade and road shading, reflections, headlight glow, extra trim, instanced trees, lamps and moving pedestrians. These decorative placements are artistic guesses along the benchmark route and can intersect scenery. They never enter collision, map or save data. Some foreground objects fade to protect the chase framing. Reflections approximate the sky and trees. No extra image downloads.

Test both runs four passes with 120 poses each in original, cinematic, cinematic, original order. Resolution changes invalidate the run. Both looks use the same drawing buffer with the current playback scale held fixed. This is separate from the vehicle benchmark. Both the visible set and shader cost change here. Optional map details can still finish loading. Short software runs are useful to check the controls and additional draws. Only measurements on the intended devices can establish the cost there.

Run tools/geometry/showcase.mjs with the same environment variables as the geometry lab script, setting URL to the showcase preview and optionally appending ?quick for a short functional check. It checks all six demo angles, the comparison slider, optional private import, both passes for each look, JSON download and portrait controls. Keep the results local.

### Index compatibility

The first version silently used the original police mesh if a browser produced two fewer triangles. The builder now stores a source face permutation. Every prepared corner is checked against the local body, including material and normal data. A mismatch triggers one-time exact indexing of that local template in its original face order. This fallback does not run meshoptimizer in the browser. Inspect indexSources in geometry lab exports to distinguish meshoptimizer, local indexing and original buffers per model and level.

Compiled Chromium SwiftShader smoke check at 800 × 520 on the original chase, 12 samples per pass. Original averaged about 598k triangles and 94 calls at 4.59 / 4.31 FPS. Cinematic averaged 702k triangles and 133 calls at 3.64 / 3.69 FPS. The look adds visible cost. Keep it optional and test on hardware before expanding.

## Berlin architecture comparison · PR 134

Open `berlin.html` in the preview. Drag the white handle to reveal either image. Both sides use one WebGL renderer, the same map, roof state, daylight, shadows and camera, with one still held in a 2D canvas. Play starts an orbit in the selected single view. Pause, scrub or zoom before comparing. The stop selector also accepts `?stop=0` through `?stop=6` in menu order. No recording is required. These are dedicated architectural camera paths through two real map squares. There is no traffic or simulation load.

- **Original** uses the game's World, building cells, scheduled roof meshes, materials and monuments in a controlled Three.js scene.
- **Batch only** retains original surfaces. Each building part belongs to one 64 m patch with bounds expanded over its actual vertices. Camera and shadow frusta select independent draw ranges in a shared index buffer. Cell index changes invalidate the selection when a pitched roof replaces an extrusion. The batch shares the game's vertex attributes and releases its own index on district changes. The extra buffer trades memory and CPU work for fewer submissions. Coplanar overlaps can change draw order.
- **Enhanced** adds procedural facade shading, roof texture, a ribbed Reichstag dome and portico, gate trim and a model of the TV Tower at the game's compressed height. These are artistic approximations. The two merged detail levels use projected pixels with hysteresis. Unmatched sites keep mapped geometry. Collision, navigation and map data stay untouched.

**Test all** warms each look, then samples the same orbit twice in opposite mode order, 120 frames per pass. Keep the viewport fixed and the tab visible. Export JSON includes frame intervals, draw counts, map part count and estimated buffer bytes. Counts cover the whole scene including shadow passes. Memory fields exclude textures, driver allocations and JS objects. Use `?quick` for a 12-sample smoke check. With Playwright installed, run `URL=http://localhost:5173/berlin.html?quick node tools/geometry/berlin.mjs` against Vite, optionally setting CHROME_PATH and OUT.

In the first 1000 × 650 SwiftShader smoke check at the Reichstag, original / batch / enhanced averaged 167 / 116 / 120 calls and 814k / 791k / 811k triangles. Enhanced FPS was 14% lower than original despite the draw savings. Gate framing affects the balance and the wide Government Quarter view can add calls. Keep the experiment in preview. Compare on physical Safari and Android before considering production, including close inspection of roof edges, shadows and landmark transitions.

## Berlin park life · PR 134

Open `park.html` on the preview. Use **Next stop** or the location menu, drag the split handle, or play a single mode. Dragging the timeline changes both the viewpoint and the walking pose. The real map square is shared with the architecture comparison. The camera, lighting, map and staged paths match at each sample. Snow is disabled in this daylight trial. No private recordings, imported models or new tree textures are needed.

- Original uses the production tree patches, soft ground shadows, aerial impostors and Crowd renderer.
- LOD only selects visible tree instances, shares shape buffers, simplifies small crowns, combines left and right limbs, drops empty accessory slots and uses animated proxies for distant walkers. At overhead distances the existing tree cards take over in both experimental modes.
- Enhanced adds layered firs, irregular crowns, low shrubs and wildflowers at existing tree sites. Nearby walkers get face and garment details attached to the original animated transforms. The vegetation is illustrative. Shrub placement and species are not surveyed.
- The three woodland views isolate trees. The plaza, promenade and overhead views add 48 figures in repeatable walking lanes with seeded outfits. The lanes loop at their ends. This controlled scene measures graphics without gameplay, navigation or traffic. In particular the walkers are not a recording of live NPC decisions.

**Test all** compares 120 matched times per look in two passes each. Keep the viewport fixed. **Export JSON** includes per-frame intervals, draw counts, triangles, mapped tree count, staged walker count and overhead patch count. Counts include the entire rendered scene with shadows. Use `URL=http://localhost:5173/park.html?quick node tools/geometry/berlin.mjs` with Playwright for a short repeatable check. See `tests/park.test.ts` for the geometry, colour, pose, hysteresis and disposal checks.

The first 1000 × 650 Tiergarten split in Chromium used 733,562 triangles and 90 calls for Original and 747,924 triangles and 70 calls for Enhanced. Extra close detail can increase geometry. Evaluate frame times and memory on physical Safari and Android before any gameplay integration. Check the shrub silhouettes at paths, the switches between pedestrian levels and seasonal blending before considering release.

At Pariser Platz, two warm 12-sample software passes gave 942,738 / 867,986 / 879,347 scene triangles and 201 / 94 / 98 calls for Original / LOD only / Enhanced. Mean FPS changed by +6.4% for LOD only and −4.4% for Enhanced. The enhanced passes had worse P95 times. The headless software renderer and short samples make the timing exploratory. Keep both trials separate until hardware testing.

## Adaptive playable preview · PR 134

Use `?graphics=adaptive&first5&try=nosnow,nochristmas,chase` on the preview home page, then Play in Berlin. The existing first5 sandbox keeps this visit in memory only. Use the selector above the road, or in the pause menu on a small screen. The FPS reading is a recent browser frame rate and the triangle figure is for the preceding render, including shadow draws. Use the chase button after entering the car. Other locations can be selected normally.

* Original releases trial buffers and uses the existing renderer and adaptive resolution.
* Adaptive starts with building batches, compacted crowd slots, inexpensive distant bodies and tree culling. Four fast sampling windows above 50 FPS unlock extra detail. The game’s scenery controller can lower detail and shadow resolution under pressure and restore them after recovery. Very dense forests, overhead cards and snow keep the game's tree path.
* Cinematic requests detailed foliage, nearby pedestrians, landmarks and facade shading immediately. The game's highest pressure level can still suppress extras. These switches do not alter simulation or physics.
* Append `&omit=trees,people,buildings,cars` with any subset for isolation. Vehicle recipes apply to standard sport and police geometry matching the exact original paint and mesh. The player, pursuit cars and delivery vehicle keep full geometry. Model variants are cached with a 12-entry cap and at most one new variant per frame.
* `park.html?stop=1&mesh=studio` shows the alternative indexed pedestrian mesh using the same poses in a controlled plaza comparison. The new cross sections shape the jaw, coat, sleeves, knees, hands and shoes. The game uses those shapes for nearby crowd members at higher quality. Player and mission figures retain their original meshes.

Run `tools/geometry/play.mjs` with Node against Vite on port 5199 with VITE_PREVIEW set, or pass URL. The check switches profiles, enters a car, starts a chase, accelerates and moves the car to a road near the square boundary to trigger actual streaming. In a Chromium software-rendered 1024 × 768 plaza still with 48 walkers, Original submitted 956,874 triangles in 201 calls and Enhanced submitted 921,969 in 97. This is a staged scene. Compare frame times on physical devices before deciding on rollout.
