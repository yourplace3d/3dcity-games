# Corner stand

A stand for the corner page's **Table** layout: one phone lies flat, the other stands behind it,
both sideways. One piece, printed open and flat, with no supports and nothing to put together:
the hinge, the angle clicks and the spring jaws are printed in place.

![The stand as printed, folded to 100° with two phones, and a spring jaw](views.png)

- **Fits any iPhone, with or without a case:** up to 166 mm long, 7 to 14 mm thick. Both phones
  rest on ribs. The lying one is pushed back against the standing one, so the seam closes
  whatever their thickness.
- **Spring jaws, as on a phone gimbal's clamp:** each phone is gripped at both ends by a jaw on a
  slider, pulled in by a zig-zag spring. Equal springs on both ends keep each phone in the middle,
  so the two pictures line up left to right. Pull a jaw out with a finger to put a phone in. They
  grip phones from 124 to 170 mm long, and stay lower than the glass so they never shade the camera.
- **Cameras on the left.** The left 50 mm have no ribs, so the camera bumps don't rock the phones,
  and the standing phone's front camera is free.
- **Angle:** it clicks from 90° to 135° in 5° steps, on both ends. The number is on the fins. Set
  the same angle on a phone (tap for the controls, then **Angle**); a paired phone follows.
- **Size as printed:** 192 × 172 × 43.5 mm, which fits a 200 × 200 mm bed.

## Printing

- PETG (best for the springs), or PLA. Layers 0.2 mm, 3 walls, 15 % infill, no supports, flat as
  it comes. The springs' bars are 1 mm thick: two lines of a 0.4 mm nozzle (`ST` in the file).
- The hinge has 0.4 mm of clearance (`C` in the file). If it comes off the bed stuck, print again
  with 0.45; if it is loose, 0.35.
- Before the first use, fold it up and down a few times and slide each jaw out and back, gently,
  to free the hinge, the arms and the sliders.

## Changing it

`corner-stand.scad` is OpenSCAD with its measurements as parameters at the top: width, depth,
rib heights, the hinge clearance, the click angles. `corner-stand.stl` is the file as it is.
Preview it folded with `openscad -D angle=100 corner-stand.scad`.

Not printed yet. Checked in OpenSCAD: two separate parts (base and back plate) that do not touch at
any click, from flat to 90°, and sliders and jaws that stay clear of their slots over their whole
travel.

## The fixed bracket (`corner-bracket.scad`)

The simple version: an L that you glue between the two phone cases. Nothing moves. It is fixed at
**100°**, which leans the standing phone back so its camera points up at your face; set **Angle**
to 100 on the phones. One leaf goes under the lying case, the other behind the standing case.

- **Marking holes:** a 5 mm hole goes through the middle of each leaf. Put the cases on the phones,
  stand them in place with the seam closed, hold the bracket on, and mark each case through its
  hole with a pen. That mark is where the middle of each leaf goes when you glue it.
- **Size:** each leaf 60 × 60 mm (62 mm on the standing one), 3 mm thick, with a brace behind the
  corner that sits flat on the table. 60 mm along the seam keeps it clear of the camera bumps.
- **Printing:** `corner-bracket.stl` comes on its end, so it needs no supports and the layers run
  around the corner. The holes have a pointed top so they print clean. Roughen the glue faces a
  little; for TPU or silicone cases use a glue made for them.
- **Another angle:** `openscad -D angle=95 -o corner-bracket.stl corner-bracket.scad`.
