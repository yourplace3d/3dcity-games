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
