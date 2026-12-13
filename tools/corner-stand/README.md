# Corner stand

A stand for the corner page's **Table** layout: one phone lies flat, the other stands behind it,
both sideways. One piece, printed open and flat, with no supports and nothing to put together:
the hinge and the angle clicks are printed in place.

![The stand as printed, folded to 100° with two phones, and its click fin](views.png)

- **Fits any iPhone, with or without a case:** up to 166 mm long, 7 to 14 mm thick. Both phones
  rest on ribs. The lying one is pushed back against the standing one, so the seam closes
  whatever their thickness.
- **Cameras on the left.** The left 50 mm have no ribs, so the camera bumps don't rock the phones,
  and the standing phone's front camera is free.
- **Angle:** it clicks from 90° to 135° in 5° steps, on both ends. The number is on the fins. Set
  the same angle on a phone (tap for the controls, then **Angle**); a paired phone follows.
- **Size as printed:** 188 × 172 × 43.5 mm, which fits a 200 × 200 mm bed.

## Printing

- PETG, or PLA. Layers 0.2 mm, 3 walls, 15 % infill, no supports, flat as it comes.
- The hinge has 0.4 mm of clearance (`C` in the file). If it comes off the bed stuck, print again
  with 0.45; if it is loose, 0.35.
- Before the first use, fold it up and down a few times, gently, to free the hinge and the arms.

## Changing it

`corner-stand.scad` is OpenSCAD with its measurements as parameters at the top: width, depth,
rib heights, the hinge clearance, the click angles. `corner-stand.stl` is the file as it is.
Preview it folded with `openscad -D angle=100 corner-stand.scad`.

Not printed yet. Checked in OpenSCAD: two separate parts (base and back plate) that do not touch at
any click, from flat to 90°.
