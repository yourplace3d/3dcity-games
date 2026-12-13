# Handoff: the corner page on two iPhones, direct pairing, the Table layout and a stand to print (13 December 2026)

From session_01SDAhzJJZj3zh6AYvmgSuUN, on the owner's "Handoff". It carries on from `HANDOFF-corner.md` in
`yourplace3d/3da-full` (corner mode in the game, the first prototype). Everything here is on the branch
`claude/quirky-galileo-31gcyc` of this repository, in **draft pull request #115**, which must stay open and
unmerged: it exists for its preview. Nothing was deployed to mindmacher.com/3da.

## Where things are

| What | Where |
|---|---|
| The corner page (one file, its libraries beside it) | `public/corner/index.html`, `public/corner/lib/` (three.js, qrcode.js, jsQR 1.4.0, MediaPipe face landmarker in `lib/mp/`, 18 MB) |
| The page, live, camera working | https://yourplace3d.github.io/3dcity-games/preview/pr-115/corner/ (the preview of #115; gone when #115 is closed) |
| The same page on claude.ai | https://claude.ai/artifact/9ybvPtZHYCEzfrLAAe9FEq (the owner's artifact, private; no MediaPipe or jsQR there, because claude.ai blocks the camera; its phone codes lead to the preview above) |
| The stand to print | `tools/corner-stand/` (OpenSCAD source, STL, `views.png`, `README.md`) |

Merging #115 would also put the page into the live game at mindmacher.com/3da/corner/. Ask before that, as
before any deploy. If #115 is ever closed, the artifact's phone codes break: change `SITE` in the page.

## What the page does now (all built this session)

- **Direct pairing, no server** (the owner chose this over Supabase for now). "Pair the phones" on both: the
  first phone (left or lying) shows a QR with a WebRTC offer, the other reads it with its front camera and
  shows its answer, the first reads that. Data channel `eye` (negotiated, unordered). The description is cut
  down to about 110 letters (`pack`/`unpack`/`sdpFrom`: ice ufrag and pwd, the sha-256 fingerprint, host
  candidates, an mDNS name packed into 22 letters). Both phones on the same Wi-Fi; no STUN. The camera starts
  before the offer so Safari shows the phone's own address.
- **The eye shared**: the phone that sees a face sends its eye (corner world coordinates) about 30 times a
  second; the other draws for it when it sees no face itself (`phoneEye`). The label says "Eyes from the
  other phone".
- **Table layout** (`mode: 'table'`, links `#phone-floor-tab-…` / `#phone-back-tab-…`): one phone lies flat,
  one stands behind it, both sideways, the long edges meeting; the angle between the screens leans the
  standing one back (default 100°). `layoutTable()`; the town stands on the lying phone and rises into the
  standing one.
- **Rotation lock**: iOS lets a page stay only upright, so with the lock on, a phone lying sideways shows the
  page upright, and the page draws for the glass as it lies (`own.portrait` in Table, `rot` 1 = top to the
  left, -1 with "Picture upside down? Turn"). Checked pixel for pixel against the sideways picture. Eye
  tracking follows the glass (`q.ex`, `q.ey`), not the page.
- **Faces seen sideways**: the face finder only finds upright faces, so the camera picture is turned a quarter
  before it is searched where needed, and while no face is found it tries 0, a quarter each way (`trk.rot`).
- **Angle control** on the phones in 5° steps (the stand's clicks); a paired phone follows; the address keeps it.
- **Full screen** only from Add to Home Screen (the "Full screen" button says so; hidden once started there).
- iPhone 18 Pro / Pro Max named in the model list (same screens as the 17 Pro / Pro Max: 402 × 874 and
  440 × 956 points at 460 ppi, from Apple's spec page).

## What the owner tried and said

- Two phones: **iPhone 18 Pro standing** (it tracks; newer front camera) and **iPhone 16 Pro lying**, both in
  cases (clear on the standing one). Paired, Home Screen, rotation lock, cameras on the left: worked, both
  pictures upright. Photo: in a cardboard box, the standing phone on the lying one's far edge.
- Upright corner first: **the two front cameras can't both see a face** at 90° (each faces 45° away; the
  camera reaches about 30° across its width). That led to pairing and the Table layout.
- "Looking for your face" on the standing phone: **the iPad held up to take the photo hid the owner's face**.
  The sideways-face fix went in anyway (it was a real gap); not yet confirmed with a real face.
- The cases put the seam a little off; asked for a stand: **one piece, one fits all, adjustable, print in
  place, "like the DJI Osmo clamp"** (spring jaws). The owner may build it in cardboard first.
- Did not know 100° was suggested over 90°: leaning back points the standing camera up at a face above it.

## The stand (`tools/corner-stand`, v2)

Base and back plate on a cone-pin hinge printed in place; click fins at both ends, 90° to 135° in 5° steps,
numbers on them; ribs so cases and camera bumps don't matter (left 50 mm kept free for the bumps, cameras on
the left); the lying phone pushed back against the standing one. v2 added Osmo-style jaws: a slider in a
dovetail slot through each plate, a jaw on it, a zig-zag spring on the bed pulling it in; equal springs
centre each phone. 192 × 172 × 43.5 mm. **Not printed.** Checked in OpenSCAD 2021: two separate bodies, no
clash at any click from flat to 90°, sliders clear over their whole travel (the tests that showed this were
`intersection()` files in the session scratchpad; easy to redo with `use <corner-stand.scad>` and
`base(false)`, `plate(true, false)`, `jaw(…, springs = false)`). Spring strain about 1.5 % at full travel:
PETG. Unknown: the owner's printer and bed (never answered; it fits 200 × 200).

## Open, in the order the owner will likely want it

1. **Results from the phones**: does pairing connect between Safari and Brave, does the 18 Pro find a face
   sideways with the lock on, does the angle match the cardboard. Nothing of this was seen working on iPhones
   except pairing and the upright pictures.
2. **The owner's video idea**: the phones follow the iPad's camera instead of a face, for filming. Plan
   offered (not built): a small QR taped beside the iPad's camera as the "face"; jsQR already gives its
   corners, its known size gives the distance. Asked whether to build it; no answer yet.
3. A **stand preset** on the page (the seam and heights of the printed stand), once it is printed.
4. **Touch on the lying phone** for games: **built** as a gamepad (below). Moving the town by touch: not built.

## The game: the lying phone as a gamepad (13 December, later)

The owner, building the cardboard stand: "Can we make the game playable so that the lower cell works as the
gamepad?", and chose the corner page's town over the real 3DA game. On paired phones, **Play: this phone is
the gamepad** (in the controls, paired only) turns that phone into a pad: a stick (push the way the car
should go, as seen from where you sit; pulled right back while slow, it reverses), Boost (×1.6) and Start.
The pad sends `{p:[x,y,boost]}` about 30 times a second and `{g:'on'|'off'|'start'}` four times over; the
other phone runs the game (`startGame`, `gameStep`) with the whole town moved behind the standing glass
(`layoutTable`: `G.L = Lb*1.05`, behind the seam) and sends `{h:[score, seconds left, state, best]}` 5 times
a second. A green car drives the streets (blocks, the town's edge and the roadside trees are solid), three
stars to collect, 60 s a round, a bump into traffic stops you for half a second and costs 2 s, best score in
`localStorage` (`corner3d-best`). Both screens turn their buttons and score to read upright from your seat
when the rotation lock keeps the page upright on a sideways phone (`uprightLayer`, `toYou`). Tested with
two paired Playwright pages (a drag on the pad's stick drove the car into the town; the score reached the
pad); hook `window.__game`. **Changed the same evening** on the owner's "the gamepad must be like in the game at the side not hiding
the screen … the 3d effect is lost": the pad no longer covers the lying phone and the town is no longer moved
behind the standing glass. The town stays on both phones as in Table; the pad is a see-through overlay (stick
at your left, Boost and Start at your right, score at the top, Exit in the corner) and the pad phone keeps its
own copy of the car and stars (`mirrorGame`, `mirrorStep`), placed from `{s:[x, z, heading, stalled, stars…]}`
which the other phone sends about 30 times a second. The controls show the page's version (so the
owner can tell which page a Home Screen icon runs). The Play button always
shows and asks to pair first. **The owner saw version 2 on the phones** (pad covering the screen); the
overlay version not yet.
5. From before: two phones over the internet (Supabase Realtime) only if direct pairing is not enough;
   corner mode in the game itself (3da-full, behind 3dcity-games); walking the streets on corner screens
   (analysis given: easier in 3DA than in Your Place, `yourplace3d/3d-city-floor-view`).

## Testing without phones

- Serve `public/corner/` under a path like the preview's and drive it with Playwright, Chromium flags
  `--use-fake-ui-for-media-stream --use-fake-device-for-media-stream`. Hooks for tests: `window.__pair`
  (`code()`, `read(code)`, `open()`, `send([x,y,z])`, `remote()`, `eye()`), `window.__trk()`,
  `window.__angle()`. Two phone pages pair by handing each code to the other with `read`; WebRTC connects
  over mDNS on one machine.
- The fake camera shows no face, so face finding can't be tested this way. Using a face picture to test needs
  the owner's say-so first (see `HANDOFF-corner.md` in 3da-full).
- The owner follows on an iPad: send pictures as files, not Markdown images of container paths.

## Versions, and why the phones kept showing an old page (13 December, late)

The owner's Home Screen icons kept showing version 2 after 3 and 4 were published ("Still saying v2"),
although the publish had succeeded (the `site` branch held the new page; deployment `success`). An icon opens
the address it was made from, and both the phone and GitHub Pages' cache (per address, query included) may
keep a page for 10 minutes each. Fixed in the page from **version 5** on:

- The version is one number, `<meta name="corner-version" content="N">` at the top of
  `public/corner/index.html`. **Raise it with every change to the page.** The controls show it.
- At start, and whenever the page comes back to the front, it fetches itself as `?t=<now>` (an address
  nothing can have kept). If that copy's number is higher it goes to `?v=<number>`, keeping the `#phone-…`
  part. Already at that address and still old: it stays (no loop). Paired, pairing or playing: no reload,
  the version label offers "tap for version N" instead. Not on claude.ai.
- Tested with Playwright by serving an old copy for the icon's address (also an icon made from `?v=2`):
  one move to `?v=5`; no loop; a paired phone keeps its pairing and takes the new version on a tap. Hook
  `window.__version`.
- A phone that still holds a page older than 5 has no such check: it needs one fresh load (a `?v=5` link in
  Safari, or waiting out the caches), after which its icon keeps itself up to date.
