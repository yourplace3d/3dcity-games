# The corner case: the model, and what is not known

This is the model of the case in [CASE-SPEC.md](CASE-SPEC.md). **Nothing has been printed.**
Every "ok" below is a check **in the model**. None of it says that a phone fits or that the click works.

![The corner case: clipped, as printed, and cut across the seam](corner-case-views.png)

## Files

| File | What it is |
|---|---|
| `corner-case.scad` | The model. Every measure is a named parameter at the top, with a comment. |
| `corner-case-lying.stl` | The lying case (L), as printed: flat on its floor. 153.9 × 89.0 × 13.4 mm. |
| `corner-case-standing.stl` | The standing case (S), as printed: flat on its back plate. 154.3 × 81.2 × 10.9 mm. |
| `corner-case-one.stl` | **The one-piece version**: both cases as one rigid piece. See below. |
| `corner-case-plate.stl` | Both cases on one plate, as printed: one print job. 154.3 × 175.1 mm (tight on a 180 mm bed: no skirt or brim). Made with `part="plate"`. |
| `corner-case-seam-test.stl` | The 30 mm test slice of the seam: **two small parts on one bed**, a lying piece and a standing piece. Print this first. |
| `corner-case-views.png` | The picture above. |
| `corner-case-check.py` | Runs all the checks below again, from the meshes. |

Make the STL files again (OpenSCAD 2021.01 does it in a few seconds):

```
openscad -D 'part="lying"'    -o corner-case-lying.stl     corner-case.scad
openscad -D 'part="standing"' -o corner-case-standing.stl  corner-case.scad
openscad -D 'part="seamtest"' -o corner-case-seam-test.stl corner-case.scad
```

`part="assembly"` shows both cases clipped, with two phone dummies in them. `part="section"` cuts it across the seam.

## The one-piece version

`corner-case-one.stl` (`part="one"`) is both cases as **one rigid piece**. Nothing to clip, no click, no test slice.

![The one-piece version](corner-case-one-views.png)

- **How it prints:** as it stands, the lying floor on the bed. 154.3 × 98.4 mm on the bed, **82 mm tall**. The standing plate leans back only 10°, so it needs no supports.
- **What changed to make that possible:** the standing part has no top wall (it would hang in the air; the phone leans back and stays by its weight). Its windows have pointed tops. The openings in its right wall have a 45° roof. A 10 mm heel and six ribs behind the plate stiffen the corner; they stay.
- **Cut away after printing:** the two thin posts in the standing camera window (1.6 mm wide). They only carry the window's top while printing. The camera cannot go in while they are there.
- **Bridges:** the four foot recesses, the letters "100°" underneath, and the top of the camera window (three spans of about 10 mm between the posts).
- **The seam is the same** as in the two-part version: 100°, 1.2 mm of air, the standing picture 0.75 mm below the lying glass.
- **Checked in the model:** one closed solid; the phone dummies do not cut into it (with the posts cut away); no large overhangs. **Not checked:** anything printed, how stiff the 2.5 mm plate is in real PETG, whether a real phone fits.
- **The cost:** it cannot be taken apart, and the angle cannot be changed after printing.

## How to print

1. **Print the test slice first** (`corner-case-seam-test.stl`, about twenty minutes). Clip the two pieces together. Does the click feel right? Does it let go by hand? Does the corner stand at 100°?
2. PETG (the fingers have to bend), matt black. 0.4 mm nozzle, 0.2 mm layers, **no supports**.
3. Use 4 perimeters or more. The snap fingers are 1.6 mm wide: exactly 4 lines. Infill hardly matters.
4. Each case lies as the STL file lies: L on its floor, S on its back plate (the flat side).
5. Both fit a 180 × 180 mm bed.
6. Stick four 8 mm rubber feet in the round recesses under L. The two at the back are under the sill.

**Bridges** (flat roofs, nothing else is steeper than 45°): the four round foot recesses (8.4 mm wide, 1.0 mm deep), and the engraved letters "L 100°" and "S 100°" (0.6 mm deep, strokes a few mm). The barb of the click is a slope of about 47°: allowed.

## What the parameters are for

| Group | What you set |
|---|---|
| The seam | `LEAN`, `FLOOR`, `GAP`, `WALL`, `BACK`, `TONGUE`, `PLAY`: the numbers of `seam-figure.py`. `SINK`: the standing picture sits 0.75 mm **below** the lying glass (rule 0.6 to 0.9), on the 35° sight line. |
| The phones | Lengths, widths and thicknesses. The 18 Pro uses the 17 Pro's numbers (`S_*`): **to be measured.** |
| Pockets and walls | `CLR` (0.3 mm round the phone), `CLR_X` (0.15 mm at the two ends, see below), wall thickness, how far the walls stop below the glass (`TOPDROP`), and `LIP` (0 = no lip). |
| Buttons | Where each button is, and how long (from the phone's top end), how far it stands out, and how much deeper and longer each pocket is. |
| Cameras | The lying phone's bump (a hole in the floor) and the standing phone's camera plateau (a window in the back plate). |
| Sockets and speakers | The 14 × 8 mm opening in each right wall, and the speaker slots beside it. |
| Feet and cooling | The recesses for the feet, the windows in the floor and in the back plate. |
| The click | The two snap fingers and the key with its barb. |

## The twelve musts

| # | Must | In the model |
|---|---|---|
| 1 | Fixed corner, 100° ± 0.5, same place ± 0.2 | **Angle: yes, 100.00°.** The sill and the wall are cut by the same transform. **Place: not met.** The tongue has 0.25 mm of play on each side (`PLAY`, from `seam-figure.py`), so ± 0.25, not ± 0.2. Lower `PLAY` to 0.2 if the print allows it. |
| 2 | A click by hand, holds 10 N | **Modelled, not tested.** Two snap fingers and a barb. The beam sums give about 10 N (see below). This is a guess until the slice is printed. |
| 3 | The lap seam | Yes. See "What was checked". |
| 4 | Key in the middle, ± 0.3 | The gap between the two fingers is the notch, and the key stands in the groove. The fingers' springs push the case to the middle. The phone may still move in its pocket: that is why `CLR_X` is 0.15 mm, not 0.3 (two phones at 0.15 each is 0.3). **The spec's 0.3 mm pocket and its ± 0.3 key cannot both hold, so the ends have 0.15.** It assumes each picture is in the middle of its phone's length: **not checked.** |
| 5 | Nothing over the glass | Yes. No lip (`LIP` = 0); all walls end 0.4 mm below the glass; no wall in front of the standing phone's left end. A lip needs the wall to bend when the phone goes in. That was **not tested**, so it is off. |
| 6 | No wall on a button | Pockets for Action, volume up and down (left edge) and for power and Camera Control (right edge), on both phones. Each pocket is 1 mm deeper and 1 mm longer each end than the button, plus 3 mm each end because the places are guessed. **The places are not measured.** |
| 7 | Camera bumps | Lying: a hole in the floor (floor 5.5 mm, bump taken as 4.5). Standing: a window in the back plate. **Sizes not measured.** |
| 8 | Charging while playing | 14 × 8 mm opening in each right wall, and two speaker slots (open at the top, so they print without bridges). **Places not measured.** |
| 9 | Feet | Four recesses, 8.4 mm wide, 1.0 mm deep; the back two under the sill. |
| 10 | Cool | Windows in the floor of L and in the back plate of S. Seen from below, about 40 % of L's and half of S's outline is open. |
| 11 | Matt black | **Not a model matter.** Pick matt black PETG. The seam parts are the ones that matter. |
| 12 | Printable at home | Yes in the model: one closed solid each, flat, no supports, fits 180 × 180. Pocket 0.3 mm. Marked "L 100°" and "S 100°" under the case. |

## What was checked, and how

`python3 corner-case-check.py` renders every part with OpenSCAD and measures the meshes. It passes. In short:

- **Closed solid:** each STL is watertight with one solid. (The test slice has two, on purpose.)
- **Overhangs:** every underside steeper than 45° is flat. The only ones are the bridges named above.
- **No cutting into each other (OpenSCAD intersections):** L ∩ S is empty. Each phone dummy ∩ its own case is empty (faces touch, no volume). Each phone ∩ the other case is empty. Phone ∩ phone is empty.
- **Touching:** push S 0.05 mm down and it meets L only on the sill (y 0.7 to 8.6 mm).
- **Cut across the seam at x = 25 mm, measured from the meshes:**
  - the two glasses are at **100.00°**;
  - the lying glass is 13.75 mm above the table, and its far edge is bare: the sill behind it stops 5.3 mm below the glass (5.5 mm where a button pocket is cut; spec: 4.5 or more);
  - the standing picture's lower edge is **0.74 mm below** the lying glass (rule: 0.6 to 0.9, measured along the vertical);
  - **1.20 mm of air** at glass level;
  - the closest a phone comes to the other case or phone is 0.61 mm: glass never touches metal;
  - the standing case's wall rests on the sill and does not cut into it. Wall and sill both slope 10°.
- **The click, as arithmetic only:** each finger is pushed out 0.4 mm by the barb (strain 1.2 %), then has 0.1 mm of air on each side. Beam formula, PETG taken as 2000 N/mm² along the layers, friction 0.3: about 2.8 N of spring per finger and **about 10 N** to pull the pair apart. Every number there is a guess.

## History of the seam rule

The first spec put the standing picture's edge level with the lying glass (0 to 0.5 mm below). The model
showed that left about 1.9 mm of black from the seat, because the spec's sight-line formula had the wrong sign.
Corrected: the picture's edge sits 0.75 mm below the lying glass (`SINK`, 0.6 to 0.9 allowed), on the sight line
from 35°. The black from the seat is now about 1.4 mm.

## What is NOT known: measure before printing

- **The iPhone 18 Pro:** its size is confirmed from Apple's compare page: 150.0 × 71.9 × 8.75 mm, the numbers the model already used. Still not known: corner radius, its picture's border (taken as 2.65 mm), its camera. The border decides where the standing picture sits.
- **The standing phone's camera:** the model takes a plateau across the whole width, 30 mm long, as on the 17 Pro. The window is 36 mm long. The 18 Pro may differ.
- **The 16 Pro's camera bump:** taken as 38 × 38 mm, 4.5 mm high, 3 mm from the left end and from the seam edge. Measure.
- **Buttons and sockets on both phones** (`BTN_LEFT`, `BTN_RIGHT`, `BTN_H`, `SOCK_*`, `SPK_*`): from memory. Measure from the top end of each phone. The pockets are wide on purpose.
- **Corner radius** of both phones (`R_PH`, 8 mm): a guess. Small on purpose, so the pocket stays roomy.
- **Are the pictures in the middle of the phones' length?** Assumed, for key 4.
- **The click.** The finger and barb sizes are a guess. Print the 30 mm slice. If it is too hard, make `KEY_BARB` smaller. If it is loose, make it larger. Move it in 0.1 mm steps. The rest of the model follows.
- **Feet:** their thickness is not known. The lying glass rises by what they stand out: add that to the page's height.
- **The printer:** its accuracy decides 0.1 mm of air in the click and the 0.3 mm pockets. Not known.
- **A real phone in a real case:** never tried. The pockets are 0.3 mm larger than the numbers above; Apple's numbers are rounded.
- **Rubber feet, matt black, the lip, and the 10 N pull:** not tested.
