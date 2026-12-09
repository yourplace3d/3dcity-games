# Handoff for a review and debugging session: Christmas, snow and the Christmas trophy (8 December 2026)

From session_01SDAhzEu4XYHTEvAgqUSt1E, on the owner's "Write handoff for a review and debugging session". Three
pull requests went live on one day, each tested, none reviewed by anyone else. This is what they changed, how to
test it, and where a second look is most worth it. Read `README.md` ("Christmas", "Snow at Christmas", the
trophies) and the top entries of `HANDOFF.md` first; the plan behind it is section 13 of
`docs/plan-returning-players.md`.

## What is live

| Pull request | Live (8 December, UTC) | What |
|---|---|---|
| #104, `91df79e` | 18:41, "Deploy the game" run 125 | Christmas runs: every visit's first run, 1 to 26 December; the tree on the start car, the presents, Santa's sled (the car in a sleigh), all to one home; trees standing lit until 6 January; O Tannenbaum and Jingle Bells; "Send Merry Christmas to…" wish links (`?xmas=`) |
| #105, `8e95f6f` | 20:27, run 126 | Snow north of 35° at Christmas (falling flakes, snow on roofs and trees, white parks); the Christmas wishes counted on the game's side; the lit tree off old-town lanes |
| #106 | not live: still open on 9 December (the session was cleared while its checks ran) | The Christmas trophy (a new "Seasons" group); the wish card from `?wish=christmas` without an address; the handoffs |

## Where the code is, and how the parts talk

- **A visit begins** in `go()` (`src/main.ts`): `startXmas()` asks `ChristmasUi.course()` (`src/christmasUi.ts`)
  for a run laid out from where the player is, then `Game.newRun(course, { where })`. No run laid out (or not
  the season, `christmasOn` in `src/game/christmas.ts`): the usual run of three. Not while a city is guessed, a
  friend's run, party or birthday link plays; a Christmas wish link (`?xmas=`) is one (`wishRun`).
- **Laying out** (`course`, `layOut`): the player's own homes first (`HomesUi.ownIn`), else families' homes
  (`familyLots`, a house 250 to 550 m off as the crow flies, at most `FAMILY_WAY_MAX` 1.1 km by road from the
  car with the tree, else up to 2.4 km); the presents and the sled from places of their kind (`planGifts`); the
  tree's spot at the home (`treeBy`, `treeNear` up to 40 m along the lane). A wish with an address puts the
  friend about 800 m off by road first (`startAway`, `Game.moveStart`).
- **The run** (`src/game/game.ts`): a laid-out course is a sent run (`Game.set`), one ring at a time. The tree
  waits on the start car (`waitOn`, `treeCar`); getting in takes it; that car lost, the tree waits in a ring.
  Each leg's job carries `gift`; its delivery emits `{ kind: 'gift' }`, heard by `ChristmasUi.heard` (the tree
  kept in `3da-xmas`) and by the trophies (`earnedIn`, the sled). The loads' meshes ride on whatever carries them
  (`drawTrees`, `src/game/christmasLoads.ts`).
- **The wish card** (`src/inviteUi.ts`, `openMaker`): wired once, shared by the birthday, party and Christmas
  cards; `here` (where a wish with no address starts) may be a function, asked when the link is made.
- **Snow** (`src/game/snow.ts`): `snowing(lat)` per frame in `Game.snow()`; `Snowfall` draws points in screen
  space at depths of their own, moved by uniforms only; `SNOW_COVER` (`src/scene/snowCover.ts`) is one uniform
  read by the buildings' shader (`patchBuildingMaterial`, `src/scene/materials.ts`) and the trees' (`snowOn`,
  `src/game/trees.ts`); the ground's white is the palette at paint time (`SNOW_PALETTE`, `src/scene/overlay.ts`,
  set per square in `World.load`). `snowState.hidden` (set in `main.ts`) while a city is guessed.
- **Counts:** `countPlay('invite', 'xmas-made' | 'xmas-opened' | 'xmas-done')`; the server drops them until the
  owner pastes `docs/supabase/play_counts_xmas.sql` (not applied; it checks the live function's md5 first).
- **Words:** `src/lang/en.ts` and `de.ts` (`xmas*`, `giftName`, `trophyText.xmas`, `makerXmasNowhere`).

## How to test

- `npx tsc --noEmit`, `npx vitest run` (710 tests; `tests/christmas.test.ts`, `snow.test.ts`,
  `trophies.test.ts`, `playCounts.test.ts`), `npm run build`.
- `node tools/christmas-test.mjs`: the whole Christmas on real Nuremberg tiles in headless Chromium, about 15
  minutes here (`SHOTS=<folder>` keeps pictures). **Touch no file of the working tree while it runs**: the Vite
  dev server reloads the page on any change on disk (an edit, a `git rebase`), and the test then fails with "game
  is not defined" or a line never seen.
- In a browser: `?try=christmas`, `?try=nochristmas`, `?try=snow`, `?try=nosnow` (commas for several);
  `window.game`, `window.xmas` are there to poke; `game.director = (dt, f) => ({ ...f, h: 140 })` moves the
  camera; `game.render = false` speeds a script up.
- The live game (https://mindmacher.com/3da/) in Playwright: answer `**/*.supabase.co/**` with 503 so nothing is
  counted or saved; compare the page's `assets/index-*.js` with a build of `main`.

## Worth a careful look, most first

1. **The flakes are drawn over everything** (`depthTest: false`, `renderOrder` 1000): over the rings and the
   player's car too. Check a resize or an iPhone turned sideways (`uAspect`, `pxHalf` = `canvas.height / 2`
   under the adaptive pixel ratio), and a GPU whose largest point is small (`gl_PointSize` up to 18 px).
2. **The ground's snow is painted once per square**: in "Where am I?" a guessed city stays without white parks
   after its name is out, until the next square loads; a square loaded on 26 December keeps them past midnight.
3. **The tree waiting on the start car** (`waitOn`): the car towed, wrecked, taken by someone else, or left
   behind while the next square loads; the friend moved by `startAway` while the camera arrives.
4. **The wish card shared by three kinds**: the birthday and party cards pass no `here`; check they behave as
   before (`?wish=birthday`, `?invite=party`), and the Christmas card from the result and from the address.
5. **`wishRun`**: a wish's run abandoned (open jobs, another place) must not send `xmas-done`; any run's end
   clears it.
6. **Program cache keys**: the windows' patch sets its own fixed key over the buildings' (`bldg-ao-windows-4`).
   Fine while every building gets one shader; wrong if two different patches ever share it.
7. **Per frame**: `snowing()` reads `location.search` and makes a `new Date()` each frame (microseconds); cache
   it if a profile ever shows it. `treeNear`'s search to 40 m is up to about 1,600 checks, once a layout.
8. **Pay parity** was measured for a tree on a car (Nuremberg $887 a run against $884 for a run of three, Berlin
   $878 against $890); not for a tree fetched from a florist (no car near the start).
9. **Stale tools:** `tools/trophies-test.mjs` counts 30 trophies (32 now); `tools/firsthome-time.mjs` expects a
   plain first run, which in December is the Christmas run (`?try=nochristmas` there).

## Not to decide in a review (the owner's)

New Year's Eve (27 to 31 December); whether the music is too much; the counts' SQL paste; the proposals of
section 13. A fix found goes on a branch of its own; no pull request is opened unasked, and merging and deploying
are the owner's word ("show me the preview", "put it live").

## Rules of this project

- Commits end with the attribution lines; no model names in the repository.
- Play counts never go into the repository, its pull requests or its jobs' logs: it is public.
- Browser tests answer `*.supabase.co` with 503. A new count word needs the owner's paste on the server.
- A force-push is refused here: mend with a follow-up commit.

## What the review found (9 December 2026)

`HANDOFF.md`, "The review of Christmas, snow and the Christmas trophy": the findings, what was fixed on
`claude/christmas-review-fixes`, and that #106 was never merged. Of the nine places above: 1 (the flakes' size in
the page's pixels), 2 (the ground painted again as the snow comes or goes), 3 (the trees after the next square; the
tree on the start car itself), 5 (as written: only a finished wish's run is counted), 8 (measured:
`tools/christmas-pay.mjs`) and 9 (both tools) are done; 4 and 6 hold as they are (the firs' and the crowns' shared
key was the same kind of fault as 6 warns of, in `snowOn`); 7 is as it was.

After the review, the same evening: it snows everywhere at Christmas, south of 35° too (`SNOW_LAT` is −90), on the
owner's word. `HANDOFF.md`, "Snow everywhere at Christmas".
