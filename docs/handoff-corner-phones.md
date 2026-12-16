# Handoff: the corner page on two iPhones (13 and 14 December 2026)

Notes of two days by session_01SDAhzJJZj3zh6AYvmgSuUN, the latest first. Everything is on the
branch `claude/quirky-galileo-31gcyc` of this repository, in **draft pull request #115** ("Corner page with
eye tracking (preview only, do not merge)"), which must stay open and unmerged: it exists for its preview.
Nothing was merged and nothing was deployed to mindmacher.com/3da.

## Where it stands, and the next thing to try: a third-person angle (14 December 2026, 18:45 UTC)

**Read this first.** The owner's last words of the day, after version 11 and its codes were sent: "Do nothing
for today anymore besides writing the handoff but write to it the point that we should try out a different
angle as well. Maybe it makes it easier as you are now shrinking the buildings which get in the way. Can you
calculate an ideal 3d third person angle? I would think going slightly above the car with the camera to be
actually in the street valleys. Don t build it yet we will need to test it. And see what you think would be
best."

### Where everything stands

| | |
|---|---|
| The corner page | **Version 11** (the even split, the section below) is on the preview of pull request #115; its deployment had finished before the codes went out. |
| The codes | Sent as a file, with two pictures of the test pair. **The owner has not yet said whether the phones took them, and has seen nothing of versions 10 or 11 on phones.** |
| Pull request #115 | Open, a draft, unmerged; `main` was merged *into* the branch on 14 December so that previews are built again. Nothing is live. Going live is still only on the owner's word. |
| The printed case | A session of its own made a first model on the branch `claude/corner-case-stl`. It found a mistake in the spec's seam. **The correction waits for the owner's go-ahead in that session** (see "The case" in the next section). |
| Asked for, not started | The third-person angle below: **calculated, not built**, on the owner's word ("Don t build it yet we will need to test it"). |

Nothing else was done after those words: the case's branch was not merged here and no files were sent from
here.

### A different angle: third person, down in the street (calculated, not built)

**Why buildings get in the way now.** Two things, and the second is the bigger one.

1. From the seat you look down on the lying phone at about 35°. At 100 m of town across, that eye is, in
   the town's own metres, **185 m behind the car and 128 m up**: a helicopter.
2. **North is always away from you.** On a street that runs from left to right the houses on your side
   stand between you and the car, and at 35° a house hides the car once it is higher than 0.7 times its
   distance from it (a house 8 m in front of the car, from 5.5 m of height). So nearly every house there
   has to be pressed flat. How far you see ahead also depends on where you drive: 156 m driving away from
   you, 50 m sideways, 23 m towards you.

**What can be chosen at all.** The two phones are a window and your eye is where it is: there is no camera
to move. What can be chosen is how the town lies behind the window: whether it **turns with the car**, how
far it is **tilted away from you**, and its **scale**. "A camera behind and above the car" is the same
thing, said from the town's side.

**The window is narrow.** From the page's own seat (eye 30 cm from the corner line, 18.7 cm above the
table) the two glasses fill 23.6° from left to right and 17.3° from top to bottom (the lying glass 6.8° of
that, the standing glass 10.7°). That is a long lens. A camera close behind the car would show little but
the car, so a true window puts the camera far behind it.

**The calculation** (`python3 tools/corner-test/chase-angle.py`, the page's own measures):

- α: how steeply the seat looks down at the car on the lying phone (34.7°). β: how steeply at the top edge
  of the standing glass (20.6°).
- The town turns with the car, so the street always runs away from you and the houses stand at its sides.
- **The town is tilted away from you by β + 2° (22.6°).** Its horizon then lies 2° under the top edge of
  the upper screen: the street runs out to the horizon and almost no glass is spent on sky. You then look
  down on the car at **α − β − 2° = 12°**, in the town's own terms.
- The scale is the metres of town across the lying phone at the car, as now. For this seat the camera is
  2.2 times that behind the car and 0.46 times that above the street.

| Across at the car | Camera behind | Camera up | Lying glass shows the street | The car looks |
|---|---|---|---|---|
| 20 m | 43 m | 9.3 m | from 9 m behind the car to 18 m ahead | 13 × 17 mm |
| **25 m** | **54 m** | **11.6 m** | from 12 m behind to 23 m ahead | 10 × 14 mm |
| 30 m | 65 m | 13.9 m | from 14 m behind to 28 m ahead | 9 × 12 mm |
| 40 m | 86 m | 18.5 m | from 19 m behind to 37 m ahead | 7 × 9 mm |
| now: 100 m, from above | 185 m | 128 m | 23 m towards you to 23 m away | 2.6 × 6.4 mm |

The standing glass shows the street from where the lying glass ends out to the horizon, with the houses
as walls on both sides.

**What this session thinks is best: 12° down, 20 to 25 m across.** The camera is then 9 to 12 m above the
street, the height of a third floor: under the roofs of a town of four or five floors, so down in the
street's valley as the owner pictures it, and above the traffic, so that no lorry hides the car. The car is
four times as wide as now. The lower screen has the car and some 35 m of street round it, under the
thumbs; the upper screen has the way ahead. That is the even split again, now for the picture too.

**What it cannot give: a camera close behind the car** (8 m back, 4 m up). The window is too narrow. A
closer camera needs a picture drawn wider than the window gives (drawn for an eye nearer than yours), and
then straight lines break at the seam as you see them: a kerb by 2° at 1.25 times as wide, 4° at 1.5 times,
7° at twice, 10° at 2.5 times. Up to about 1.25 or 1.5 times may pass unnoticed. **To be seen on the
phones, not decided here.**

**Other seats** change the tilt, hardly the result (the same script): a lower, farther seat (40 cm away,
15.7 cm up) gives a tilt of 14° and 8.8° down; a higher one (25.7 cm up) a tilt of 33° and 10.8° down. In
all three, 25 m across puts the camera 10 to 12 m up.

**Tried in the calculation and dropped:** the town's upright parallel to the standing glass (a tilt of 10°
only). It reads well, but you then look down at 25°, the camera is 23 m up, above the roofs, there is no
horizon and only 73 m of street ahead.

**What it needs when it is built, for a test** (none of it is there):

1. The view that turns with the car. The game has one (`turnView` in `game.ts`), and with it the stick
   steers as seen from the car; `view()` switches it off in the corner ("a corner's glasses never turn").
2. The tilt and the scale in the corner's drawing: `Frame` (`src/corner/view.ts`) gets the town's tilt
   beside `anchor`, `scale` and `open`; the page gives them (`frame3da`, `frameReal`).
3. **The tilt is set from the seat, once, not from the moving head**, or the town would tip whenever you
   move. The head still moves the picture as through a window.
4. The other phone must be told how the view is turned and how fast it turns (`Snap.cam`), as it is told
   where the view is. A delay between the phones shows at the seam as a break, and turning makes it
   bigger than sliding does. This is the part most likely to cost time.
5. After a corner the camera's long arm (50 m) swings through the block. What then stands between the
   eye and the car must still be taken out of the way: the pressing stays, but is needed only then.
6. Nothing may stand in front of the glass: the tilted ground should meet the lying glass at its near
   edge, or be cut there.
7. The upper screen becomes the way ahead, and the little map, the job and the money now lie over it:
   they must go to its edges or get smaller.
8. Three knobs on the page for the test: how steeply down (8° to 20°), metres across at the car (20 to
   40), and how much wider than the window (1 to 2 times).

**The order to test in, cheapest first:**

1. *Only the turning, all else as now.* One switch. It shows whether a town that turns feels right on
   the corner and with this stick, and how seldom houses then need pressing. Still from high above.
2. *The view calculated above*, with the three knobs.

## Version 11: the even split (14 December 2026, 18:30 UTC)

The owner stopped the session while version 10's tests ran, then wrote: "Send the case
spec to its own sonnet session to build a stl from it. The mini map should go like the other buttons on the
upper screen in the case of the iPhones or iPads (you can leave it in the spec that for different screens
different settings might be relevant but for now we try to equally split. Buttons driving the car and direct
interaction lower screen. Menu minimap etc upper screen".

### The case: a session of its own

`session_01SDAhzJU5Tha7HVDhwBhosL` ("Corner case: an STL from the spec", model sonnet), started from this
branch, pushes to the branch **`claude/corner-case-stl`**, and only inside `tools/corner-stand/`. Asked for:
`corner-case.scad` with all measures as parameters, three STL files (the lying case, the standing case, a
30 mm test slice of the seam), a picture, and what was checked. It sends its files to the owner itself.
It was told what is not known (the iPhone 18 Pro's measures, the buttons' places) and to say so.

- **Its first model is on that branch** (commit `9c0c0d3`, 18:27 UTC): `corner-case.scad`, the three STL
  files, `corner-case-views.png`, `corner-case-check.py`, `CASE-README.md`. Not merged into this branch.
- **It found a mistake in the spec's seam**, and it is right: `seam-figure.py` had the sign of `zg` wrong.
  The line of sight over the lying phone's edge meets the standing glass *below* the lying glass (0.75 mm
  at 35°), not above. With the standing picture 0 to 0.5 mm below the lying glass, as the spec said, a
  strip of the standing border shows and the black is about 1.9 mm, not 1.4.
- **The correction** (sent to that session at 18:35 UTC): the standing picture's lower edge sits **0.75 mm
  below the lying glass** (0.6 to 0.9), on the line of sight from 35°; then the black is the lying border
  alone, about 1.4 mm. It was asked to set `SINK = 0.75`, make the files again, and correct
  `seam-figure.py`, `seam.svg` and `CASE-SPEC.md`.
- **It has not done so: it waits for the owner's go-ahead** (a message from another session is not its
  user's word, rightly). The owner says "go" in that session, or the next session here makes the change.
  Its branch's head is `6c24b00` (the first model, and `CASE-PRINT-INSTRUCTIONS.txt`), with the standing
  picture 0.25 mm below the lying glass and about 1.9 mm of black.
- **This branch's `CASE-SPEC.md` and `seam.svg` still carry the mistake**, and the case's branch is not
  merged here. Once it is corrected, merge it (it touches only `tools/corner-stand/`) or carry the
  corrected spec over.

### The even split: which screen shows what

The spec is **`docs/corner-screens.md`**: which screen shows what is a setting, since other pairs of
screens may want another one; two phones get an even split. The lower screen (lying) has what drives the
car and what the hands do: the stick, the button, Brake, Hand brake. The upper screen (standing) has what
is read and chosen: the little map, money, the job, speed, home, sound, the menu, the start screen.

How it is built (corner page **version 11**):

- The game's own page now runs in the frame **on the standing phone** (`setPad(true, false, 'split')`,
  `game.split`). Its own stick and buttons are put away there (`body.corner-split #touch`).
- The lying phone is told and draws (the mirror, as the standing phone was in version 10), and shows the
  corner page's own pad over its picture: `farPad()`, `pad.far`. With every picture it sends
  `{p: [x, y, brake | hand·2, presses, time]}`. The channel may drop or reorder: an older one is left out.
- The phone with the game keeps it as `game.padIn`; the game asks `cornerHost.pad()` (null after 0.4 s of
  silence, so the car does not drive on by itself). `Controls.far` in `src/game/input.ts` takes it as its
  own stick; `InCorner.pressed()` turns the count of presses into the game's action.
- The game says back what its button would do and whether you sit in a car (`tell(…, button)`, sent on in
  `{h3: [top, text, button, inCar]}`), so the lying phone's button reads "Get in" / "Get out" and Brake
  and Hand brake show only in a car. `button` is null while the game waits: then the lying phone hides its
  stick and buttons, says why ("Paused on the standing phone") and shows **Exit** (`{g: 'end'}`).
- The play buttons of the corner page, on either phone:
  1. **"Play 3DA: drive on the lying phone, menu and map on the standing phone"** (`p-play4`): the even
     split. Pressed on the lying phone it asks the standing one to show the game (`{g: 'host'}`).
  2. **"Play 3DA: the whole game on this phone"** (`p-play5`): version 10's way, kept to compare (the stick
     is on the phone with the game, nothing travels before the car answers).
  3. **"Play 3DA, the simple way: this phone is the gamepad"** (`p-play3`): version 9.
- The words of the waiting phone name the phone the game is on (`CornerHost.where`).

### How it was tested (the test browser only)

- `tools/corner-test/drivesplit.mjs`, new (needs a built game with a baked map in `CORNER_DIST`, as
  `drive3da.mjs`), passed three times. Asked for on the lying phone, the frame opens on the standing one
  (874 × 402, `body.corner-split`, its own stick and buttons put away; with an iPhone's screen edges stood
  in it keeps 59 px clear at its left and 34 px at its right). The lying phone waits with "A place is being
  chosen on the standing phone" and Exit. A place tapped on the standing phone: the game plays; the little
  map, the money and ☰ are there. The lying phone shows the stick and "Get in"; a tap on it and the game
  is in a car, and Brake and Hand brake show. The two views 0.01 m of town apart on average. A finger on
  the lying phone's stick, away and to the right, arrives in the game that way; the handbrake held with a
  second finger and the brake arrive and the car obeys. The lying phone silent for a second: no pad, the
  throttle 0. ☰ on the standing phone opens the menu ("100 m of town across the lying phone", − / +,
  Leave the corner), the lying phone says "Paused on the standing phone". Exit on the lying phone ends it
  on both; asked for again on the standing phone; "Leave the corner" there ends it on both. No errors.
- `switch.mjs` passed: the game's page shows "Two phones (corner)" only after `?try=corner`, until
  `?try=nocorner`; the corner page on `mindmacher.com` (stood in by this machine) is shut without the
  switch and open with it; anywhere else it is open.
- `drivereal.mjs` (the whole game on the lying phone, now `p-play5`) and `drive3da.mjs` (the simple way;
  this time the handbrake at 8.5 m/s, 34° in 1.2 s) passed again. `npm test` 794 passed, `tsc` clean,
  `npm run build` passes.

### Main was merged into the branch, and the codes went out

- The pull request had come to **conflict with `main`** (other work landed there that afternoon), and
  GitHub builds no preview while it does: neither version 10 nor 11 reached the preview at first. `main` was
  merged into the branch (commit `55ce9f2`; two small conflicts, `styles.css` and `figures.ts`). **If a push
  brings no "Preview build" run, look at the pull request's `mergeable_state` first.**
- With the merge the other phone is told the rest of what people wear (main's hats, scarves, bags, how tall):
  `SnapPerson`'s last, optional entry.
- After the merge: `npm test` 896 passed, `tsc` clean, and `drivesplit.mjs`, `drivereal.mjs`, `drive3da.mjs`
  and `switch.mjs` passed again.
- The preview's deployment finished at 18:27 UTC (`site` holds the page of version 11, checked by its hash).
  **The codes for version 11 were sent as a file**, with two pictures of the test pair (driving, the menu).
- The owner has not answered yet, and has seen nothing of it on phones.

### What is next

1. On the phones: does the car answer quickly enough when the stick is on one phone and the game on the
   other (two hops between the phones), does the lying phone's picture run smoothly, do touches and sound
   work in a turned frame on an iPhone. **None of this is known.**
2. The standing phone now runs the game's page and looks for the face at the same time: whether it keeps up
   is not known.
3. Open in `docs/corner-screens.md`: the arrow to where you are going is on the upper screen.
4. The owner's older questions stay open: how the handbrake drives, walking to a car or a button that
   brings one.

## Version 10: the whole game on the lying phone, and the printed case (14 December 2026, 18:00 UTC)

After a `/clear` the owner wrote: "Read handoff. For the tryout just do as you see
fit. Wha was step 8 about? Write a short spec what a printed case for the phones should have. It s fixed
phones get clipped to each other. Write the best seam you can think of". That is their go-ahead for step 1
of the plan below (the preview), by this session's judgement. **Step 3 (live) is still only on their word.**

**Where it stood.** The owner interrupted the session while the tests ran, then wrote on (the section
above). Version 10 was committed and pushed at that point, which put it on the preview. **No codes for
version 10 were made or sent, and nothing was seen on phones.** Their question "what was step 8" was
answered in chat: there is no step 8, most likely version 8 is meant.

### The printed case

`tools/corner-stand/CASE-SPEC.md` (sent to the owner as a file, with the drawing `seam.svg`, drawn by
`seam-figure.py`): two cases that click together at a fixed 100°, and a **lap seam**: the lying phone's far
edge is bare, the standing phone sits lower behind it, so its border and its case wall hide below the
lying glass. Black seen from the seat: about 1.4 mm instead of about 6.5 mm with ordinary cases. Not known:
the iPhone 18 Pro's outside measures, the snap fingers' measures, the owner's printer.

### Version 10: what was built (step 1 of the plan)

- `src/corner/view.ts`, new: the drawing through a corner (`CornerView`: `render`, `press`, `patch`,
  `snapshot`), which needs only a `Game`. `Corner3da` in `engine.ts` extends it (the standing phone and
  the simple way, unchanged in what they do).
- `src/corner/host.ts`, new: what the game's page does when it finds itself in the corner page's frame
  (`window.parent.cornerHost`): `body.corner`, the glass's edges as `--safe-top/right/bottom/left`, the
  yellow **Hand brake** button of the game's own touch controls (`Controls.addHandbrake` in `input.ts`),
  "‹ Leave the corner" on the start screen, and in the pause menu "N m of town across this phone", − / +,
  "Leave the corner". Also the switch: `cornerOn()` (`?try=corner` / `?try=nocorner`, kept as
  `3da-corner`) and `cornerWay()` (the button "Two phones (corner)" on the start screen and in the menu).
- `src/corner/inGame.ts`, new, loaded only inside the frame: the game asks the corner page for the glass
  at every picture and tells it every moment for the standing phone. While the game waits (start screen,
  map, pause, a run's result) the standing phone stands still and says why.
- `game.ts`: what is written over the picture goes by the glass's view (`eyeCam()`); a corner's view never
  turns. `styles.css`: all 67 `env(safe-area-inset-…)` are now `var(--safe-…)`, set from `env()` in
  `:root`, so outside the corner nothing changes.
- The corner page (`public/corner/index.html`, `corner-version` 10; `NEWEST = 10` in `check.html`): the
  button **"Play 3DA: the real game on this phone"** (since version 11 "the whole game on this phone",
  `p-play5`) opens the game's page in a frame turned a quarter
  (`openReal`, `layoutReal`, `frameReal`, `window.cornerHost`); version 9's way stays as **"Play 3DA, the
  simple way: this phone is the gamepad"**, to compare if a turned frame is slow on iPhones. On
  `mindmacher.com` the page says only that it is a trial, unless `?try=corner` was opened in that browser.
- English only while it is a trial.

### How it was tested (the test browser only)

- `tools/corner-test/drivereal.mjs`, new (needs a built game with a baked map in `CORNER_DIST`, as
  `drive3da.mjs`): passed twice, the second time with an iPhone's screen edges stood in (the game's page
  then keeps 59 px clear at its left and 34 px at its right). The game draws through the corner; a tap
  where "Get in" is seen gets you in; the stick goes the way the finger does; the handbrake held with a
  second finger; ☰ opens the menu with the corner's block; farther gives 120 m on both phones; the saved
  game is written under the game's own names; Leave the corner and in again; no errors. The two phones'
  views 0.01 m of town apart on average.
- `drive3da.mjs` (the simple way) passed, but its car ran into a parked car in that run, so the handbrake
  was held at 1 m/s only: run it again. `drive.mjs` (the page's own game) passed. `npm test` 794 passed,
  `tsc` clean, `npm run build` passes.
- **Not run:** `tools/corner-test/switch.mjs`, new (the switch's buttons on the game's page, and the live
  gate with `mindmacher.com` stood in by this machine). `turned.mjs` was not run again.

## Version 9, and the plan for the real game (13 December 2026, 23:20 UTC)

After a `/clear` the owner wrote, as their answer to version 8's questions: "Actually
i need the handbreak. Can we put this live like the radio as a version only i can turn on? So that we can
try with the real game. That would mean of course as well organization of menu and buttons. The mini map
for example is completely missing in this version. But it is the right way". They asked for it to be
**planned**. Two things came of it: version 9 (the handbrake, which needed no decision), and the plan below,
**which the owner has not yet agreed to**. Nothing of the plan is built except the trial script.

### Version 9: a handbrake on the pad

- A yellow round button **Hand brake** beside the red Brake, held (`#gp-hand`, `pad.hand`; `Pad.hand` in
  `src/corner/engine.ts` goes to the game as `handbrake`, what Space is on a keyboard). The back wheels
  lock and the car swings round the way the stick points. Only with 3DA, only in a car. The brake held in
  a hard turn still slides the car as on any touch screen (`steerMine` in `game.ts`).
- Tested (`drive3da.mjs`, which now does this too): at 8.4 m/s, held, the pad and the car both say
  handbrake and the car turned 34° in 1.2 s; let go, the car says no; on foot the button is hidden. No
  errors, the two views as before. `npm test` 794 passed, `tsc` clean, `npm run build` passes.
- **Not seen on phones.** The codes for version 9 were sent as a file.

### The plan: the real game in the corner, switched on like the radio

**How the radio does it** (`radioOn()` in `src/radio.ts`): `?try=radio` in the address once, kept in that
browser (`3da-radio`) until `?try=noradio`; without it there is no button. The corner gets the same:
`?try=corner` / `?try=nocorner`, kept as `3da-corner`.

**The idea.** Version 7 and 8 load a cut-down 3DA into the corner page (`corner/3da.js`: one `Game`, no
menu, no little map, no saved game, the page's own pad). The game's own page is 2560 lines of exactly
what is missing (`src/main.ts`: saving, the menu, the little map, the big map, sound, the radio, jobs'
cards, homes, the story). So it is not built a second time: **on the lying phone the corner page shows the
game's own page, in a frame turned a quarter** so that it reads upright from the seat, and the game draws
through the corner instead of from above. The corner page keeps what it is good at and what was seen
working on the phones: the pairing, the eye, the Table layout, the rotation lock. The standing phone stays
as it is in version 8 (it is told, and draws).

**Tried, in the test browser** (`tools/corner-test/turned.mjs`, kept): the game's page in a frame turned
with `rotate(90deg)` inside an upright page of 402 × 874. The game sees a screen of 874 × 402 and lays
itself out as on a phone held sideways (money and level top left, the little map under them, home, sound
and menu top right, the job at the top, the brake pedal and the button at the right, the stick where the
finger goes down at the left). A finger pushed away from you moves the stick up, to your right moves it
right; a tap where the button is seen gets you into the car; a tap on ☰ opens the menu. No errors. The
picture in that trial is the game's own from above: drawing through the corner inside the frame is not
built.

**What is to be built, in this order:**

1. *The game through the corner, inside the frame* (the preview, the next version of the page).
   - `src/corner/engine.ts`: `Corner3da` split in two: the drawing (`render`, `press`, `patch`, which need
     only a `Game`) and the part with a game of its own (the standing phone, unchanged).
   - `src/corner/inGame.ts`, new, loaded by `main.ts` only when the page runs inside the corner page: sets
     `game.corner`, takes the `Frame` the corner page gives for every picture (same address, so the corner
     page reaches into the frame directly; a page's picture is drawn before its frames' in the same turn),
     and hands back `snapshot()` for the other phone. `body.corner` for what only shows there.
   - The corner page: the frame in place of `#c3` and the pad on the phone that plays; `frame3da` for a
     glass seen turned; sends `{q: Snap, a}` and `{h3}` on as now. The page's own pad is not shown for 3DA:
     the game's own stick, brake and button take over.
   - **The handbrake** as a button of the game's own touch controls (`#touch`, `Controls` in
     `src/game/input.ts`), shown only with `body.corner`: the game's touch layout for everyone else stays
     as it is, unless the owner wants it for all.
   - The pause menu gets a block shown only in the corner: metres of town across (− / +), and "Leave the
     corner". While the menu is open the other phone is told to stand still.
   - What the game writes over the picture by the camera from above (`project(this.camera)` in `game.ts`:
     sights' names, name tags, the pay that floats up, skill words) must go by the glass's view instead.
   - The glass's rounded corners and the Dynamic Island: the game keeps clear of them with
     `env(safe-area-inset-…)` (67 places in `styles.css`), which a frame turned a quarter cannot know. They
     go through variables that the corner page sets as seen from the seat; outside the corner they are
     what they are now.
   - The switch: `?try=corner` shows "Two phones (corner)" on the start screen and in the menu, which
     leads to `corner/`. On the live address the corner page says only that it is a trial unless the
     switch is on in that browser.
   - Tests: `drive3da.mjs` with the frame (stick by touches as in `turned.mjs`, handbrake, menu, the
     little map there, the two views in step, the saved game written under the game's own names).
2. *On the phones.* The owner judges: is a turned frame as quick on iPhones as the plain picture (not
   known), do touches and sound work there, how does the game's phone layout read on a glass seen at a
   slant. Then the organising: what moves to the standing phone, which faces you (the little map, the
   money, the job, the speed, what is said), and what stays under the thumbs.
3. *Live.* Only on the owner's word, as every deploy: the branch into `main` and "Deploy the game" run by
   hand. Then codes for `mindmacher.com/3da/corner/?try=corner`.

**What it means, to be said to the owner plainly:**

- On the live address the trial plays **their real saved game** (money, homes, skill), as the radio trial
  does: it is the game's own page that saves. On the preview it is the preview's own copy.
- For everyone else nothing shows. The game's own files change in three places (the hidden handbrake
  button, the variables for the glass's edges, the hook), and the face finder's 18 MB
  (`public/corner/lib/mp/`) go up with every deploy.
- Pull request #115 exists for its preview and its address is in the phones' icons and codes. Merging it
  takes the preview down; the phones then need the live codes. Ask before merging, and say this.

**Not known:**

- iPhones: a turned frame's speed, touch, sound. The first thing to see, so step 1 goes to the preview as
  soon as it draws, before any polish.
- Whether `mindmacher.com` lets a page show its own pages in a frame (it cannot be reached from this
  container; GitHub's preview does). To be looked at before the deploy.
- Typing a place on a lying phone: the keyboard comes up along a short side. The city buttons and "Back
  to the game" need no typing.
- The first tour, the cards of jobs and the big map inside the corner: unseen.

### Where things stand (the owner's "Handoff", 14 December 2026, 17:25 UTC)

The owner asked for this handoff 18 hours after version 9 and the plan were sent, with the one word. **They
have said nothing about either**: not whether the phones took version 9, not how the handbrake drives, not
whether the plan is what they meant. Start by asking; build nothing of the plan before they answer.

| What | Where, and how far |
|---|---|
| The branch | `claude/quirky-galileo-31gcyc`, all pushed, nothing left uncommitted. Version 9 is commit `00427e6`; the head before this note was `d9e6d54`. |
| Pull request #115 | Open, draft, unmerged, no conflict, no reviews, no review threads; its one comment is the preview bot's link. It must stay open and unmerged until the owner says otherwise. This session is subscribed to its activity. |
| The checks | On `d9e6d54`: all four passed ("Build preview", both "Check game and engines", "Play it and take pictures"). On `00427e6`: three passed, "Play it and take pictures" was cancelled, overtaken by the next push, not failed. |
| The published preview | Version 9: the `site` branch's `corner/index.html` equals the branch's; the last deployment is `success`, 13 December 23:20:44 UTC; the bot's comment says "Built from d9e6d54". The site itself cannot be opened from this container. |
| The codes | Version 9, sent as a file with a picture of the new pad: `…/corner/?v=9#phone-floor-tab-100-30-15-0-4` (lying) and `…#phone-back-tab-100-30-15-0-4` (standing). Again: `node tools/corner-test/codes.mjs <picture.png> <version>`, only once that version's deployment has finished. |
| Seen on phones | Version 7, by the owner's video. Versions 8 and 9 by nobody yet. |
| The plan | Put to the owner on 13 December, 23:20 UTC, with two pictures from the trial (the game's own page as the lying phone would show it, in a car, with a handbrake drawn in as a proposal; and its menu). **Not agreed, not refused.** Of it only `tools/corner-test/turned.mjs` exists. |
| Check-ins | None waiting. The one set for 00:11 UTC was cancelled when all checks were green; the next GitHub event or a message brings the session back. |
| Nothing else touched | Nothing merged, nothing deployed to mindmacher.com/3da, `yourplace3d/3da-full` untouched, no saved game read or written. |

**Asked of the owner, unanswered:**

1. Shall step 1 of the plan be built (the real game on the lying phone, on the preview)? Asked on
   13 December with the plan, and open since.
2. How does the handbrake drive on the phones (version 9)?
3. From version 8: does it run smoothly on the phones; on foot with no car near, walk (3DA's own way) or a
   button that brings a car; did the phones find the newer version by themselves ("Version 8 · tap for
   version 9" in the menu of a phone that is paired or playing).

**Open, in this order:**

1. The owner's answers. What they name about version 9 is changed in the page as before: raise
   `corner-version` and `NEWEST` in `check.html`, wait for the deployment, send new codes.
2. If they say yes to the plan: step 1 as listed above, to the preview as soon as it draws through the
   corner, since the first thing to learn is how a turned frame runs on iPhones. Tell them before starting
   what it means on the live address (their real saved game; merging #115 takes the preview's address down).
3. If they want the plan another way (everything on the standing phone, or no frame): the trial's pictures
   and `turned.mjs` are the base to talk from. The other way known is to move the pairing, the eye and the
   Table layout into the game's own page, which is the larger piece (see "Then 3DA" under version 6).
4. The lists of version 8 and 7 below, from their item 2 on (speed on the phones, the shadows of flat houses,
   the second phone at a map square's edge, a typed place, the check page).

**What goes with this container** (none of it is in the repository, all of it can be made again):

- The test build with one district of Berlin: `/tmp/claude-0/s/829054522035/scratchpad/dist-baked`, made
  with `VITE_BAKED_AT="52.5170,13.3889" npx vite build --outDir <folder> --emptyOutDir` and the map's 18
  files copied into both `<folder>/map/` (for the game's own page, which `turned.mjs` opens) and
  `<folder>/corner/map/` (for `drive3da.mjs`). The 18 files: `/home/user/corner-testmap/map/`.
- The pictures and codes that were sent (`…/scratchpad/send/`), the pictures of the tests.

**To pick up:** read this section and "The plan" above it; `npm ci`, then `npx tsc --noEmit`, `npm test`
(794), `npm run build` are the fast checks; the page is tried with `tools/corner-test/drive.mjs` (its own
game), `drive3da.mjs` (3DA on two paired pages, with the handbrake) and `turned.mjs` (the game's own page
turned in a frame), the last two with `CORNER_DIST=<the test build>`.

## Version 8 (13 December 2026, 23:00 UTC): what the owner's video of version 7 showed

Ten minutes after the codes for version 7 the owner sent a video of 10 seconds
(`IMG_0674.mov`, no words with it, and next to no sound in it): **3DA runs in the corner page on both
iPhones.** It is the first time any of it was seen on phones. What the pictures taken out of it show:

- Both phones draw 3DA with the real map (brick houses, snow on the roofs, falling snow, a road with its
  way drawn on it), full screen, with the status bar's signs along one short side (opened from the Home
  Screen, it seems).
- **The two phones are in step**: "$300 290 m" on both, and both go 290, 287, 284 while the owner pushes
  the stick.
- **The picture carries over the seam**: a brick house stands up out of the lying phone and its roof goes on
  across the standing one.
- The face is found: the standing phone says "54 cm from the seam" (at one moment "Looking for your face").
- The owner is **on foot** (the figure with the yellow ring), with $300 earned and 290 m to the next ring,
  and no car near: no second button, and the round one still said "Brake".
- **Exit lay in the glass's rounded corner under the status bar's signs** and could not be read; **+** was
  half cut by the other corner.

Not to be told from a video: whether it runs smoothly, and how the driving feels. The owner has been asked.

Version 8 (the page only; 3DA's file is unchanged) mends what was seen:

- Exit and − / + are 66 px in from the short sides (`#gp-x`, `#gp-zoom`), clear of the corners and of the
  status bar's signs.
- On foot the round button is hidden (nothing to brake), and with no car in reach the text line says
  "On foot: walk up to a car to get in".

Tested as before (`drive3da.mjs`, now with a picture on foot): the brake hidden on foot and back in a car,
no errors; the page's own game as before. The codes for version 8 were sent as a file.

Open: the owner's word on smoothness and on the driving; whether walking 290 m to the next car is wanted
in the corner (3DA's own way), or a button that brings a car when none is near. The stick's ring still lies
partly under the Dynamic Island; the knob is free, and the owner used it.

### Where things stand (the owner's "Handoff", 23:02 UTC)

The owner asked for this handoff one message after version 8 was sent, as they did after version 6. Their
last words on the thing itself are the video; **the three questions put to them are unanswered** (below).

| What | Where, and how far |
|---|---|
| The branch | `claude/quirky-galileo-31gcyc`, all pushed, nothing left uncommitted. Version 8 is commit `9bfbc8a`; version 7 is `aa654d1`. |
| Pull request #115 | Open, draft, unmerged, no conflict, no reviews, no review threads; its one comment is the preview bot's link. It must stay open and unmerged. This session is subscribed to its activity and had one safety-net check-in set for 23:05 UTC. |
| The checks | On `9bfbc8a`: "Build preview" and both "Check game and engines" passed; "Play it and take pictures" was still running at 23:01 UTC. On `f506c89` (the same game code) all four passed. |
| The published preview | Version 8: the `site` branch holds it since 23:00:54 UTC, deployment `success` at 23:01:18 UTC; the bot's comment says "Built from 9bfbc8a". The site itself cannot be opened from this container. |
| The codes | Version 8, sent as a file with a picture of the new pad: `…/corner/?v=8#phone-floor-tab-100-30-15-0-4` (lying) and `…#phone-back-tab-100-30-15-0-4` (standing). Again: `node tools/corner-test/codes.mjs <picture.png> <version>`, only once that version's deployment has finished. |
| Seen on phones | Version 7, by the owner's video. Version 8 by nobody yet. |
| Nothing else touched | Nothing merged, nothing deployed to mindmacher.com/3da, `yourplace3d/3da-full` untouched, no saved game read or written (see "Known" under version 7). |

**Asked of the owner, unanswered:**

1. Does it run smoothly on the phones? (A video cannot tell.)
2. How does the driving feel, with the stick and the brake?
3. On foot the next car can be far (in the video: 290 m to the ring, no car near). Keep 3DA's own way (you
   walk), or a button that brings a car when none is near?

Also never answered, and now there is a way to see it: whether the phones find a newer version by
themselves. A phone on version 7 that is paired or playing shows "Version 7 · tap for version 8" in the
menu; one that is neither moves to version 8 when the page comes to the front (`checkVersion`).

**Open, in this order:**

1. The owner's answers, above. Change what they name, raise the version, wait for the deployment, send
   new codes.
2. If it is slow on the phones: fewer metres across (+ on the pad), then the shadow map and what the second
   phone draws. The game already lowers its sharpness by itself when pictures come slowly (`Game.tune`).
3. Shadows of the houses that lie flat are still drawn at full height (a shadow with no house to it).
4. The second phone when the playing one crosses into the next map square: the code has never run. Test
   with two baked districts side by side.
5. A typed place, and the cities of the list other than the one the owner tried: unseen. Which city the
   video shows was not said (Hamburg is the first of the list).
6. The stick's ring lies partly under the Dynamic Island; the knob is free and the owner used it.
7. The check page (`public/corner/check.html`) goes once the page's own update has been seen to work.
8. The earlier lists further down (the face seen sideways, the angle against the cardboard, the filming idea).

**What goes with this container** (none of it is in the repository, all of it can be made again):

- The district of Berlin for the test build: `/home/user/corner-testmap/map/` (18 files, from the `map/`
  folder of the owner's own artifact "3DA"; see "What was tested, and how" under version 7 for the build).
- The owner's video (`/root/.claude/uploads/…/52c343b0-IMG_0674.mov`) and the stills taken out of it with
  `ffmpeg`; the pictures and codes that were sent.

**To pick up:** read this section and "Version 7" below it; `npm ci`, then `npx tsc --noEmit`, `npm test`,
`npm run build` are the fast checks; the page itself is plain JavaScript in `public/corner/index.html` and
is tried with `tools/corner-test/drive.mjs` (its own game) and `drive3da.mjs` (3DA, needs the test build).
Raise `corner-version` in the page and `NEWEST` in `check.html` with every change to the page.

## Version 7 (13 December 2026, 22:40 UTC): 3DA itself in the corner page

The owner wrote: "How can we emulate 3DA now ? I think you are on the wrong branch we
need the corner app", with the page's own `offAxis` function pasted under it. The branch was the right one:
the link they had been given opens the game, and the corner page is the same address with `corner/` behind
it. What they asked for is "Then 3DA" from the list below, and it is built, in this repository and inside
the corner page, not in `3da-full`. **The owner has not seen it.** Everything below was seen in the test
browser only, with one district of Berlin; nothing was seen on a phone.

### What it is

The corner page keeps everything it knew: the codes, the pairing, the Table layout, the rotation lock, the
eye, the pad. A button in the menu, **Play 3DA: this phone is the gamepad**, with a list of 13 cities and a
field for any place, loads the real game into the page and draws it in place of the made-up town:

- **The real map and the real game**: the streets, houses with their real roofs, trees, water, the traffic,
  the people, the rings and packages, the money, the season (white roofs and falling dots in December are
  3DA's own snow). The stick drives as in 3DA, the round button is the brake, the second button gets you out
  of a car and into one.
- **The car keeps its place** in the middle of the lying phone and the town moves under it, north away from
  you, as in version 6. The lying phone shows 100 m of town across (1 m of town is 1.4 mm on the glass);
  **− and +** at the top right of the pad go through 60, 80, 100, 120, 150 and 200 m, and the other phone
  follows.
- **Houses in front of the car lie flat**, each as a whole (a house sinks or stands; it is never bent), and
  rise from 3 to 7 m behind the car. Trees likewise. Their shadows are still drawn at full height: known,
  left.
- **The phone that is the gamepad plays; the other is told**, about 30 times a second: where the view is and
  how fast it moves, the player's car, the cars and people near by, the rings, the way on the road. It
  loads the same streets by itself and draws that moment carried on to now, by the clock comparison the
  page already had. When the playing phone starts loading the next map square it says so, and the other
  loads it beforehand.

### How it is built

| File | What |
|---|---|
| `src/corner/engine.ts` | 3DA for the corner page: `Corner3da`, one `Game` with its own canvas and renderer. The page gives it for every picture a `Frame` (the glass's three corners, the eye, where the view's middle sits on the desk, metres of town per metre of desk, `open` for Table), in desk metres. `render()` draws the game's scene with the projection from the page (`offAxis`, the same reckoning). The pressing down is put into the game's materials from here (`patch`, every 0.7 s, `onBeforeCompile`), so the game's own files know nothing of it. Hands itself to the page as `window.corner3da` (what a build's entry file exports is dropped). |
| `src/corner/snap.ts` | What one phone tells the other: `Snap` (version 2), and `CornerDraw`, what the game asks of whoever draws it. |
| `src/game/game.ts` | A section "corner mode" before `cloud(`: `present` (the one place the game draws: `corner.render` if there is a corner), `boardStart`, `snapshot`, `follow`, `followSquare`, `prefetchSquare`, `sameSquare`. In `view()`: `camLock` (the view where it was told to be) and `camV` (how fast it moves). Nothing changes for the game without a corner (`corner` is null). |
| `vite.config.ts` | A second entry: `src/corner/engine.ts` becomes `corner/3da.js` (6 kB), a name that stays. It shares the game's code with the game's page (`assets/places-….js`, 1.16 MB; the game's own part is `assets/index-….js`, 254 kB). |
| `src/base.ts`, `src/geo/mapCache.ts` (`setBakedFolder`), `src/game/trees.ts`, `src/geo/roofSquares.ts` | Where the game's own files lie (`roofs/`, `landcover/`, a baked map) is asked of `assetBase()` and no longer of the page's address, since the corner page is one folder further in. |
| `public/corner/index.html` | Version 7. The section "3DA: the real map and the real game": `load3da` (`import('./3da.js?v=' + VERSION)`), `start3da`, `frame3da`, `step3da`, `zoom3`. A second canvas `#c3` over the page's own. Messages: `{g:'on', w:'3da'}`, `{q: Snap, a: metres across}`, `{h3: [top, text]}`. |
| `tools/corner-test/drive3da.mjs`, `harness.mjs` | The test on two paired pages, below. |

Two things that are easy to get wrong:

- **The game takes no step longer than a twentieth of a second.** On a phone (or a test browser) that draws
  fewer than 20 pictures a second it runs slow, and its speeds are per second of the game, not of the clock.
  The playing phone therefore tells the speeds by the clock (`rate` in `engine.ts`). Without it the two
  views were 0.8 m of town apart in the test browser; with it 2 cm.
- **Moments are stamped with the start of the picture** on both phones (`performance.timeOrigin + now` of
  the picture, not the clock after drawing), so a phone that draws slowly is not also behind by its drawing.

### What was tested, and how

The map servers are out of reach from this container (only the heights are), and a wider network was
declined earlier. So the test build has one district baked in, the way the game's own artifact build has:

```
VITE_BAKED_AT="52.5170,13.3889" npx vite build --outDir <folder> --emptyOutDir
# then that district's 18 files (t-14-880{0,1,2}-537{2,3,4}.png and v-14-….txt) into <folder>/corner/map/
CORNER_DIST=<folder> node tools/corner-test/drive3da.mjs <pictures> [seconds] [sharpness]
```

The 18 files were read from the owner's own artifact "3DA" (its `map/` folder) into
`/home/user/corner-testmap/map/` of this container (5.6 MB, not in the repository; they go with the
container). Seen, in the test browser (no graphics card, 6 to 12 pictures a second):

- Both pages draw 3DA; streets meet at the seam; the money and the metres to the ring on both.
- The two views while the game drives itself: **0.02 m of town apart on average, 0.05 m at the worst**
  (15 looks, each compared at the moment it was drawn).
- The button: out of the car ("Get in" on the button), and in again. − : 120 m on both.
- Exit: both back in the page's own town. Then the other phone takes the pad and plays, and the first is
  told. No errors on either page in any run.
- The game's own page from the same build still reaches play; `npm test` 794 passed; `tsc` clean;
  `npm run build` passes. The page's own game (`drive.mjs`): as before, 1.2 mm apart on average.

**Not seen, any of it on phones:** whether it runs smoothly there (each phone draws about 420 thousand
triangles and a shadow map with a second WebGL canvas beside the page's own); the real map servers from
the corner page (only the baked district); a typed place (the search is out of reach here); the stick
(only the game's own autopilot drove, plus the brake and the button); the other phone when the playing one
crosses into the next map square (the code for it has never run); the upright corner (not Table) with 3DA;
the page's own update from version 6 to 7 on real phones.

Known: **nothing here touches a saved game.** The corner page lies on the same address as the game, and the
game's parts keep things in the browser's store under names beginning with `3da-` (skill, garage, story,
Christmas, events…); the preview's own-store script is put into the game's page only. So the page sends
those names to `corner3d-3da/…` before it loads 3DA (`ownStore` in the page; without it 3DA is not loaded),
and the test checks it (a name of the game's written from the page lands at `corner3d-3da/…`; in the
test's short drives the game itself wrote nothing at all). Money is not kept at all: every start
is at $0 (the game's page does the saving, and it is not here). A station's job is taken without asking (there is no card here to answer); no little
map, no sound controls, no shop, no houses to buy: the corner page has the stick, the brake, one button.
`corner/3da.js` names the shared file by its hash, so for the minutes after a new deployment a phone can
hold a `3da.js` whose shared file is gone; "3DA did not load: Exit, and try again" then loads it afresh.

### Where things stand

| What | Where, and how far |
|---|---|
| The branch | `claude/quirky-galileo-31gcyc`, version 7 is commit `aa654d1`, pushed 22:37 UTC. |
| Pull request #115 | Open, draft, unmerged; it must stay so. This session is subscribed to its activity. |
| The checks | On `aa654d1` and on `f506c89`: "Build preview" and both "Check game and engines" passed. "Play it and take pictures" (it plays the game's own page with the real map, so it is the one check that says the game still runs after its code was split in two files) passed on `f506c89`; on `aa654d1` it was cancelled, overtaken by the next push. |
| The published preview | Version 7: the `site` branch (commit `fe7bc6a`, 22:38:43 UTC) holds `corner/index.html` equal to the branch's, `corner/3da.js` and the `assets/places-….js` it names; deployment `success` at 22:39:10 UTC. `yourplace3d.github.io` itself cannot be opened from this container, so the page was not loaded from there. |
| The codes | `…/corner/?v=7#phone-floor-tab-100-30-15-0-4` (lying) and `…#phone-back-tab-100-30-15-0-4` (standing), made with `node tools/corner-test/codes.mjs <picture.png> 7` and sent as a file after the deployment, with two pictures of the test pair. |
| `yourplace3d/3da-full` | Untouched. Its older corner mode (two upright screens in one browser) is not what runs here. |

**Open, in this order:**

1. **What the owner sees of version 7 on the phones**: does 3DA load (how long), does it run smoothly, do
   the two phones stay together, how does it drive. If it is too slow: fewer metres across (+), the shadow
   map, the second phone's houses.
2. Still unanswered from version 6: whether the phones moved to the new version by themselves.
3. The check page (`public/corner/check.html`) goes once the page's own update has been seen to work.
4. Shadows of the pressed houses; the map-square change on the second phone, tested with two baked districts.

## Version 6 (13 December 2026, 21:35 UTC): the town follows the car

The game in the page is no longer what "The game" further down describes (that is
version 5). Version 6 is on the branch and on the published preview (deployment `success` 21:33:03 UTC, the
`site` branch's `index.html` and `check.html` equal the branch's). **The owner has not seen it yet**: they
were sent the two codes (`…/corner/?v=6#phone-floor-tab-100-30-15-0-4`, `…#phone-back-tab-100-30-15-0-4`) and
two pictures from the test browser as files.

### Where things stand (the owner's "Handoff", 21:36 UTC)

The owner asked for this handoff one message after version 6 was sent. **They have said nothing about
version 6**: not whether the phones took it, not how it drives. Start by asking.

| What | Where, and how far |
|---|---|
| The branch | `claude/quirky-galileo-31gcyc`, all pushed, nothing left uncommitted. Head before this note: `62c96ca`. |
| Pull request #115 | Open, draft, unmerged; it must stay so. This session is subscribed to its activity: check results and the preview bot's comment arrive as notifications by themselves. |
| The checks | "Check game and engines" and "Build preview" passed on `d63b706` (version 6) and on `62c96ca`. "Play it and take pictures" was cancelled on `d63b706` (overtaken by the next push, not failed) and still running on `62c96ca`. It plays the game's own build and says nothing about the corner page. |
| The published preview | Version 6: the `site` branch's `corner/index.html` and `check.html` equal the branch's; last deployment `success` at 21:35:27 UTC. |
| The codes | Sent as a file. To make them again, for any version: `node tools/corner-test/codes.mjs <picture.png> <version>`. The pictures sent lie in `/home/user/corner-qr/` of this container and go with it. |
| The game in 3DA | Not started. `yourplace3d/3da-full` is untouched this session. |

**Open, in this order:**

1. **What the owner saw of version 6**: did the phones move to it by themselves, on a tap of the version
   label, or only by the codes (the first try of the page's own update on real phones); does it run smoothly;
   do the streets hold at the seam while driving.
2. **Their verdict on the driving**: the list under "For the owner to judge" below. Change what they name,
   raise the version, wait for the deployment, send new codes.
3. **The check page** (`public/corner/check.html`) goes once the page's own update has been seen to work.
4. **Then 3DA**, as under "Then 3DA" below. Ask before starting: it is the larger piece, in another repository.
5. The earlier lists further down (the face seen sideways, the angle against the cardboard, the filming idea).

### What the owner asked, and what was answered

"So thing is that we need to follow the car. Can we do that with a 3DA branch or should we take the game how
it is now to have a little more effect and gameplay training first before we try o get it play 3DA".

Answered: in the corner page first, then 3DA, and built at once. The reasons, from the code:

- The phone set-up (pairing, Table, the rotation lock, the pad) exists only in the page.
- 3DA's corner mode (`yourplace3d/3da-full`, `src/corner/`, commit `b57f0cf`) already follows the player (the
  corner sits at `game.cam`), but knows only two upright screens in one browser (BroadcastChannel). For the
  phones it needs the pairing, the Table layout, the rotation lock and the pad moved into it, and 3da-full
  is about 80 files behind this repository, which is where the preview is published from.
- What following raises is about the two glasses, not about 3DA: where the car sits, what hides it, how the
  two phones stay in step when everything moves. The answers carry over.

3DA's own camera looks straight down with north up (`camera.up.set(0, 0, -1)` in `src/game/game.ts`), and its
touch stick "points where you want to go on the screen" (`src/game/input.ts`). Version 6 keeps both, so the
steering is what 3DA will have.

### What version 6 does (`public/corner/index.html`, the section "the game")

- **The car keeps its place**, the middle of the lying phone (`spotZ` in `buildCity`: `b + H/2`, from the
  nominal phone, so both phones agree), and the town moves under it. North stays away from you; the stick
  is as before.
- **The view runs a little ahead of the car** (`AX`, `AZF`, `AZB`, eased over about half a second), so that
  more is seen in the direction of travel. Driving towards you the car moves up to near the seam.
- **The town has no end.** It repeats every 6 blocks (`NB`, `P` = 1.92 towns, about 53 cm on the glass),
  further than can be seen; everything is reckoned the short way round (`wrapP`, `wrapZ`). One tower, 4
  parks, 2 waters, 7 blocks of big houses, the rest small houses (`followTown`, seeded, the same on both
  phones). It is drawn as three shapes many times over (three `InstancedMesh`: box, cylinder, ball; about
  1000 entries), put anew for every picture (`place`, about 0.02 ms on the test machine).
- **Whatever stands in front of the car lies flat** (`rise`): a house is flat while its far wall is in front
  of the car, and rises as the car comes level with it. Without this the near row of houses hides the car
  in every street that runs across (seen from 35° a 3 cm house hides 4 cm behind it). Trees, the tower and
  roofs do the same. The far end goes into the sky on the standing phone (the fog is set in `place`, by the
  depth along that glass's own direction; the lying phone has none).
- **The phone that is the gamepad runs the game** (`gameStep`), so the car answers the stick at once. Before,
  the other phone ran it. The other phone (`mirror: true`, `mirrorStep`) is told, every picture,
  `{s: [time, car x, z, heading, its speed x, z, view x, z, its speed x, z, stalled, the stars…]}` and carries
  that on to its own moment by the speeds. Five times a second `{h: [score, seconds left, state, best,
  the line of text]}`. The clocks: the told phone asks `{k: [its time]}` five times a second from a timer of
  its own, the pad answers `{k: [that, its own time]}`; the answer that came back quickest of the last 20
  gives the difference (`game.off`). The town's cars run on the pad's clock on both phones.
- `{g: 'on'}` / `{g: 'off'}` as before; a phone that is the pad and hears `on` gives way (the last Play wins).
  **Start** is the pad's own now. The best score is kept on the pad phone (`corner3d-best`), so a best from
  version 5, kept on the other phone, is not shown.
- **Also:** a small arrow on the road at the car towards the nearest star; stars are put on streets within
  about 0.8 towns of the car and come back near it when left far behind; a town car is hit as a long narrow
  box, so there is room to pass it on the other side of the street (before, there was none); 30 town cars
  on 12 streets, about a third as dense as before. A bump still stops the car for half a second and costs
  2 s, and now shakes the whole town by 5 mm, since the town goes with the car.
- Outside Table (the upright corner) the game runs too, the car at the town's middle behind the corner. It was
  only checked not to fail there; it is not made for it.
- The check page holds `NEWEST = 6` and asks for `?v=6` as well.

### Tested, and not

Test scripts are kept now, in `tools/corner-test/` (they were lost twice with the scratchpad):
`harness.mjs` (serves `public/corner/` under the preview's path, opens two phone pages in Playwright and
pairs them), `codes.mjs` (the two codes to scan, as a picture), `drive.mjs` (half a minute with turns, a round started; prints how far the second phone's view
is from the first's), `shots.mjs <folder> [1|2]` (pictures of both phones, and both as seen from the seat,
through `compose.py`). Playwright is not one of this project's packages; the scripts take it from the machine.

- Two paired pages, lying and standing, rotation lock (upright pages) and without it: play, drive, turn,
  pass the place where the town repeats in both directions, Exit, then the other phone as the pad. No errors.
- How well the second phone keeps to the first: the test browser draws 6 to 12 pictures a second, and there
  the views were 3.9 mm apart on average at 6 a second and 1.4 mm at 12. It goes with the square of the time
  between pictures, so on phones at 60 a second about 0.1 to 0.3 mm is to be expected. **That is a reckoning,
  not something seen.** The clock difference came out at -0.7 ms where the truth was 0.
- **Not seen on phones:** any of it. In particular how it runs (1000 shapes and a 2048 shadow map each
  picture), whether the streets hold together at the seam while driving, and whether houses rising and
  lying down reads well or is restless.
- **The page's own update is being tried for the first time:** the owner's phones are on version 5, which
  has the check. Opened afresh, unpaired, they should go to `?v=6` by themselves; paired, the version label
  says "tap for version 6". Whether that happened is not known. Ask, and do not promise it.

### For the owner to judge, once seen

- The car's place (the middle of the lying phone), and how far the view runs ahead.
- Houses in front lying flat: good, or better another way (a cut, see-through houses, a lower town).
- The size: a block is 8.9 cm, a street 1.7 cm, the car 1.2 cm, as in version 5. The lying phone shows 1.6
  blocks across and three quarters of one in depth; a smaller town would show more road.
- The stick and buttons over the two ends of the lying phone, where the road to the left and right is.
- The score and the line of text show on both phones, twice near the seam.

### Then 3DA

What has to move into the game's corner mode, in the order it would be done: (1) the corner code from
3da-full into this repository; (2) the Table layout and the rotation lock (`layoutTable`, `own.portrait`);
(3) the direct pairing (`pack`/`unpack`, the `eye` channel) in place of BroadcastChannel, with the clock
comparison and the carried-on view from `mirrorStep` (the game's `Snap` already carries cars, people and
rings); (4) the pad on the lying phone; (5) what hides the car: 3DA cuts everything between the eye and the
glass and draws houses from both sides (`openUp()` in `view.ts`), and its handoff says the nearest row
"still looks sliced". Lying flat, as here, is the thing to try there. Nothing of this is started.

## Latest (13 December 2026, 21:05 UTC): the phones show version 5 and the game plays

After the handoff below and a `/clear`, the owner wrote "It worked read handoff". Asked what worked (a
question card), they answered: **the phones show version 5**, **the game plays with the pad at the sides**,
and they got there by **scanning the QR codes again** (the `?v=5` codes).

What that settles, and what it does not:

- The site sends version 5 for the `?v=5` addresses. The case "the server sends an old page whatever the
  address" is out.
- Version 2 on the screens earlier was then not what those addresses give: most likely older tabs or icons.
  That is a conclusion, not something seen; the check page was never opened and the owner was never given
  its link.
- **Not known:** whether a Home Screen icon made from an older address shows version 5, and whether the
  page's own update (in the page from version 5) works on the real site. The first change after version 5
  will show it: phones on version 5 should move to it by themselves. Do not promise that to the owner before
  it has been seen once.
- The iPad was not asked about and not mentioned.
- The owner said the game plays. They gave no verdict on the stick's and buttons' size, the traffic's
  penalty or the car's size.

The check page (`public/corner/check.html`) stays until the page's own update has been seen working on a
phone once. Then remove it.

So the open list below now starts at its item 3 (only if asked), then the earlier handoff's list.

## Later handoff (13 December 2026, 21:00 UTC): the bracket, the gamepad game, devices stuck on an old page

Written on the owner's "Handoff", which followed their "Stop". The session had been cleared (`/clear`) before
this part, so it began from the files and the earlier handoff below, not from memory.

### The owner's devices showed version 2 (over in practice: see "Latest" above)

The page is at **version 5** on the branch and on the published preview. The owner's iPad and both iPhones
show **version 2**. Until that is solved the owner cannot see anything built after 20:23 UTC, which includes
the gamepad in the shape they asked for.

What happened (UTC; the owner's clock is one hour ahead):

| When | What |
|---|---|
| 20:12 | The first game page published (no version shown). Owner: "Ok i m in but the game version isn t loaded". |
| 20:23 | Version 2 published (a label in the controls, added so the owner could tell). They scanned codes for `…/corner/?v=2#phone-…`: "It says v2". |
| 20:29, 20:36, 20:46 | Versions 3, 4 and 5 published. Each time the deployment reported `success` and the `site` branch held the new page. |
| about 20:40 | Owner, after being told the icons would take version 4 by themselves: "Still saying v2". |
| 20:48 | A screenshot of the iPad in the DuckDuckGo browser, reached from the Claude app by a link: "Lying phone · Version 2: gamepad", no Play button (so it really is version 2's page), "Another phone (detected) 19.2 × 11.1 cm". With it: "Same for the phones". The browser hides the address, so **which address that tab had is not known**; the newest links in the chat were the `?v=5` ones, sent a minute before. |

Established:

- **The publish worked.** The "Publish preview" run succeeded after every push. Where it was looked at
  (the first game page, versions 4 and 5, the check page) the blob hash of the file on the `site` branch
  equalled `git hash-object` of the branch's, and the `github-pages` deployment's last status was `success`
  (20:36:35 for version 4, 20:46:55 for version 5, 20:56:21 for the check page below).
- **Nothing in this repository keeps pages:** no service worker anywhere (searched), and the corner page
  links no manifest.
- **What the site actually sends was never seen.** This session's network refuses `yourplace3d.github.io`
  (the web-fetch agent too). To get it the session asked once to move onto the owner's "3DA game" environment
  (it lists these four repositories; it does not allow that host yet, so a second approval would have
  followed). **The owner declined.** Nothing else was tried that way.

Not established, the two candidates:

1. **The devices show kept copies:** old tabs, icons made from older addresses, pages the phone kept. Then
   the `?v=5` links were not what was on the screens.
2. **GitHub Pages sends old copies for some addresses,** longer than its ten minutes, or without regard to
   the `?…` part. If so, the page's own update (below) is weaker than the owner was told, because it relies
   on a never-used `?t=…` address reaching the server.

**The next step, ready but not yet given to the owner:** a check page,
https://yourplace3d.github.io/3dcity-games/preview/pr-115/corner/check.html (`public/corner/check.html`,
published 20:56 UTC). Opened on a device, it fetches the corner page seven ways (the plain address, `?v=2`,
`?v=5`, each once as the device opens it and once with `cache: 'reload'`, then a never-used `?t=…` with
`no-store`) and shows for each the version it got and the answer's `age`, `x-cache`, `x-served-by`,
`cache-control`, `last-modified`, `date`. A sentence at the top says what it means, and two buttons open the
page for the lying and the standing phone under a never-used address. It sends nothing anywhere. Its path
never existed before, so no device can hold an old copy of it. **The owner said "Stop" while it was
publishing: they were told it was coming, never given the link, and have not opened it.** Offer it; do not
assume they know of it. One screenshot of it from the iPad, and one from a phone, settles which candidate it
is:

- Every row version 5: the devices had old tabs or icons. The buttons on the check page open the new page.
- "As this device opens it" old, "asked again from the server" new: the device kept copies (the check has
  just replaced them for that browser; a Home Screen icon keeps its own, separate from Safari).
- "Asked again from the server" old for `?v=2` or `?v=5`, the never-used address new: GitHub's cache holds old
  copies per address. A fresh address works; so does the page's own update.
- The never-used address old too: the server sends an old page whatever the address. Then publish the page
  under a new path (a path that never existed cannot be kept anywhere) and rethink the update, for example
  file names that carry the version.
- The check page itself "not found": the deploy does not reach that device.

**Tell the owner only what was seen.** Twice they asked "Do i need to update the home screen buttons?" and
twice were told no, the icons take the new version by themselves; that did not hold. "Close it and open it
again" was said over and over this evening and never helped.

### Where things stand

| What | Where, and how far |
|---|---|
| The branch | `claude/quirky-galileo-31gcyc`, all pushed. Before this note its head was `3216228`. |
| Pull request #115 | Open, draft. "Check game and engines" passed on `3216228`; "Preview check" (about 10 minutes, it plays the local build and says nothing about the live site) was still running when this was written. |
| The corner page | `public/corner/index.html`, **version 5** (`<meta name="corner-version" content="5">`). Published: the `site` branch's copy is the same file. |
| The check page | `public/corner/check.html`, published. Made to find the fault above; it can go once that is solved (it holds `NEWEST = 5`, to be raised with the page if it stays). |
| The game with the gamepad at the sides | In the page since version 4. Tested with two paired pages in a test browser. **Never seen on the phones.** |
| The page updating itself | In the page since version 5. Tested in a test browser. **Not confirmed on the real site,** and a device still on a page older than 5 has no such check. |
| The fixed bracket | `tools/corner-stand/corner-bracket.scad` and `.stl`. One solid in OpenSCAD. **Not printed.** |
| Codes for the phones | Pictures of two QR codes were sent as files (made with the `qrcode` package and Playwright in the scratchpad; not kept). The addresses: `…/corner/?v=5#phone-floor-tab-100-30-15-0-4` (lying) and `…#phone-back-tab-100-30-15-0-4` (standing). The pairing codes cannot be made ahead: each phone makes its own. |

### What the owner said, in order

- Of the stand, to begin with: "We actually can just build it already fixed. You can decide the angle nothing
  has to move Only thing news are is make a whole in the middle of the sockets to measure the fix glue points
  on the cases should be easy". Read as: no hinge, no clicks, a fixed angle of the session's choosing, and a
  hole through the middle of each leaf to mark where it is glued on a case.
- Of the bracket: "Ok good for a model. I continue with the cardboard stand." So the cardboard stand is what
  they use; the bracket and the printed stand are for later.
- "Can we make the game playable so that the lower cell works as the gamepad?" Asked which game (a question
  card), they chose **the corner page's town** over the real 3DA game on the standing phone.
- Of the first gamepad, which filled the lying phone's screen and moved the whole town behind the standing
  glass: "Nice try but obviously the gamepad most be like in the game at the side not hiding the screen. The
  screen is completely hidden therefore the 3d effect s lost". **The town must stay on both phones;** controls
  go at the sides, as the touch controls do in 3DA.
- "It says v2 but i may be to stupid to find the play button": the Play button showed only once the phones
  were paired. From version 3 it always shows and says to pair first.
- "So i need to try the link. Can you just put me here the two qr codes for the pairing?" They want codes to
  scan from the iPad's screen, not steps to follow.
- "Still saying v2", the screenshot, "Same for the phones", the declined environment change, "Stop",
  "Handoff".

### The fixed bracket (`tools/corner-stand/corner-bracket.scad`)

An L to glue between the two phone cases: one leaf under the lying case, one behind the standing case. Fixed
at **100°** (`angle`; it leans the standing phone back so its camera looks up at the face, as the page
suggests). Leaves 60 mm along the seam (clear of the camera bumps), 60 mm and 62 mm long, 3 mm thick. A 5 mm
hole through the middle of each leaf (`HD`), drop-shaped so it prints lying sideways: put a pen through to
mark the case. A brace behind the corner, flat underneath so it does not rock on the table. The STL lies on
its end (`print = true`): no supports, and the layers run round the corner. The README there has a section on
it. Rendered as one solid; **not printed.** Where exactly the two cases sit in the corner (the standing case's
edge on the lying leaf, the lying case pushed against it) is left to the gluing; the holes are for that.

Also committed, because the repository's stop hook asks for everything left uncommitted to be committed and
pushed: the earlier part's glue-on hinge (`corner-hinge.scad`, `.stl`; the bracket takes its place) and finer
click grooves in `corner-stand.scad`. **`corner-stand.stl` is older than that last change, and
`corner-hinge.stl` may be older than its source too: export again before printing either.**

### The game as it was in version 5 (replaced: see "Version 6" at the top)

On paired phones in Table, **Play: this phone is the gamepad** (in the controls) makes that phone the pad.
The town stays on both phones. The pad is a see-through layer over the lying phone's picture: a stick at
your left, Boost and Start at your right, the score at the top, Exit in the corner. Push the stick the way
the car should go as you see it (up is away from you, into the town and up the standing phone); pulled right
back while slow, the car reverses. A round is 60 s: collect stars (three at a time), a bump into traffic
stops the car for half a second and costs 2 s, Boost is 1.6 times the speed, the best score is kept in
`localStorage` (`corner3d-best`). Blocks, the town's edge and the roadside trees are solid.

- **Who does what.** The pad (`setPad`, `padStep`) sends `{p:[x, y, boost]}` about 30 times a second and
  `{g:'on'|'off'|'start'}` four times over (the channel may drop messages). The other phone runs the game
  (`gameMsg`, `startGame`, `newRound`, `gameStep`) and sends `{h:[score, seconds left, state, best]}` 5 times
  a second and `{s:[x, z, heading, stalled, the stars…]}` about 30 times a second. The pad draws its own copy
  of the car and stars from that (`mirrorGame`, `mirrorStep`), so the car crosses the seam. Everything is in
  the town's own measure (the town is 1 across; `ROUND`, `VMAX`, `BLOCKS`, `LINES`); the meshes are built with
  the town (`gameMeshes`, called from `buildCity`), so they come back when the layout is rebuilt.
- **Upright from your seat.** With the rotation lock the page stays upright on a phone lying sideways, so
  the pad and the score are turned a quarter (`uprightLayer`) and touches are turned back (`toYou`).
- **Tested** with two paired pages in Playwright (see "Testing without phones" below): pair with
  `window.__pair`, click `#p-play` on one, drag on `#gp-stick`, read `window.__game.state()` on both. A drag
  towards the page's right (away from you, with the lock) drove the car into the town on both pages, and the
  score reached the pad. The test scripts were in the scratchpad and are gone.
- **Told to the owner as things to look at:** the stick and the buttons cover a little of the town at the two
  ends of the lying phone; with 14 cars of traffic the 2 s penalty may be harsh. By the numbers the car is
  about 12 mm long on the glass (the owner was told 6 mm, which was the first shape's, with a smaller town).

### Versions, and the page updating itself (from version 5)

- The version is one number, `<meta name="corner-version" content="N">` at the top of the page. **Raise it
  with every change to the page.** The controls show it.
- At its start, and when it comes back to the front, the page fetches itself as `?t=<now>` with `no-store`
  (`checkVersion`). If that copy's number is higher it goes to `?v=<number>`, keeping the `#phone-…` part.
  Already at that address and still old: it stays (no loop). Paired, pairing or playing: no reload, the
  version label says "tap for version N" instead. Not on claude.ai. Hook `window.__version`.
- Tested in Playwright by serving an old copy for the icon's address, also for an icon made from `?v=2`: one
  move to `?v=5`; no loop when even that address is old; a paired phone kept its pairing and took the new
  version on a tap of the label.

### What cost time, so it need not again

- **A `?v=N` link given out before its deploy has finished pins the old page to that address.** Wait for the
  deployment: `gh api "repos/yourplace3d/3dcity-games/deployments?environment=github-pages&per_page=1"`, then
  `…/deployments/<id>/statuses` (the first is the latest), and compare `git hash-object <file>` with
  `gh api "repos/…/contents/preview/pr-115/corner/<file>?ref=site" --jq .sha`. `repos/…/pages` is refused
  here. From a push to the deployment's `success` took about a minute each time.
- **`var name` at the top of a plain script is `window.name`:** a function put there becomes a string. It
  made every row of the check page read "failed".
- **OpenSCAD 2021:** flat shapes that touch only at a point give "mesh not closed" once extruded; let them
  overlap. A picture needs `xvfb-run -a openscad -o x.png …`; without it the file is empty and nothing says so.
- **Playwright from a script outside the repository:**
  `createRequire('/home/user/3dcity-games/')('playwright')`.
- **Pairing in a test:** wait for the answering page's "Hold this phone…" before `__pair.read(code)`, and
  give the offer up to 30 s when other pages are open.
- **A picture from the phone test is the page as it lies on the glass,** a quarter turned. Say so when
  sending one, or it reads as a mistake.

### Open, in this order

1. ~~Why the devices show version 2~~ Over in practice: the phones show version 5 after the codes were
   scanned again (see "Latest" at the top).
2. ~~The owner's verdict on the gamepad at the sides~~ "Game plays, pad at sides" (see "Latest").
3. Then, if asked: the size of the stick and buttons, the traffic's penalty, the car's size.
4. The earlier handoff's list, below, from its first item on (results from the phones: the face seen
   sideways, the angle against the cardboard).

## Earlier handoff (13 December 2026, 18:10 UTC): direct pairing, the Table layout and a stand to print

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
4. **Touch on the lying phone** for games: **built** as a gamepad (the later handoff, above). Moving the
   town by touch: not built.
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
