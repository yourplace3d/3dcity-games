# The printed corner case: what it must have

A spec, written 14 December 2026. It is modelled in `corner-case.scad` (see [CASE-README.md](CASE-README.md)); **nothing of it is printed.** It is for the page's
Table layout as it is used now: the iPhone 16 Pro lying, the iPhone 18 Pro standing behind it, both
sideways with their tops (the cameras) to the left, 100° between the glasses.

## What it is

Two cases, one for each phone. Each holds its phone by itself. The two clip to each other by hand
and then form the corner; nothing moves and nothing is set.

## What it must have

1. **A fixed corner.** Clipped, the glasses stand at 100° (± 0.5°), and the cases land in the same
   place every time (± 0.2 mm). Then the page's numbers are set once and stay right.
2. **A click, by hand.** In from above with a click you can feel; it holds against a pull of 10 N
   on the standing phone; out again by hand, without a tool.
3. **The seam below.** It is the point of the whole case.
4. **Picture on picture, left to right.** One key in the middle of the joint puts the middle of
   one picture on the middle of the other (± 0.3 mm). The two pictures are the same length; the
   two phones are not exactly.
5. **Nothing over the glass.** No lip at the seam on either case. Elsewhere a lip of 1 mm at the
   most, and nothing in front of the standing phone's front camera (its left end).
6. **No wall on a button.** With the tops to the left the standing phone stands on its volume and
   Action buttons, and the lying phone's side button and Camera Control face the seam. Each gets a
   pocket, 1 mm deeper and longer than the button, so a phone rests on its frame and nothing is
   pressed while clipping.
7. **The camera bumps out of the way.** The lying phone's goes into a hole in the floor, and the
   floor is thicker than the bump (about 5.5 mm), so the glass lies level and does not rock. The
   standing phone's is free in the back plate.
8. **Charging while playing.** Both sockets are at the right end: an opening of 14 × 8 mm in each
   case's right wall, and slots for the speakers.
9. **It stays put under the thumbs.** The lying case carries the standing one. Four recesses for
   8 mm rubber feet, the back two under the sill.
10. **Cool.** Both phones draw at full load, perhaps while charging: the floor and the back plate
    are a grid or have large windows, not closed plates.
11. **Matt black**, at least everything near the seam. Light or shiny plastic mirrors the pictures.
12. **Printable at home.** PETG (the click has to bend), 0.4 mm nozzle, 0.2 mm layers, no supports,
    each case flat on its back. Each is about 155 × 90 mm: a 180 mm bed is enough. The pocket is
    0.3 mm larger than the phone all round. Marked L and S, and 100°.

## The seam: a lap seam

Two phones edge to edge show two black borders, one behind the other. So **one border is put out
of sight behind the other phone.** The border left to see is the lying phone's, because you look
along it at a flat angle, and the 16 Pro's is the narrower one.

![The seam, cut across](seam.svg)

1. **The lying phone's far edge is bare.** No wall and no lip there: the lying case's wall on that
   side ends 4.5 mm below the glass. The phone's own border, 2.45 mm from the picture to the
   outside of the frame, is the only black in the seam.
2. **The standing phone sits lower, behind that edge.** Its picture's lower edge is 0.75 mm below
   the lying glass (0.6 to 0.9 allowed): exactly on the sight line from the seat at 35°. Then from
   35° the standing border is hidden, and the only black is the lying phone's own border. Never
   above the sight line by much: every 0.1 mm higher shows 0.1 mm more of the standing border.
3. **1.2 mm of air** between the lying phone's edge and the standing glass. Glass never touches
   metal, and 1.2 mm is the least that keeps it so. The wider the gap, the lower the sight line
   meets the standing glass (0.75 mm below the lying glass at 35°), so a wider gap means a deeper
   picture edge and more of the standing border showing from higher up.
4. **What is hidden.** The standing phone's border (about 2.65 mm) and the wall of its case under
   it lie below the lying glass, behind the lying phone. So that wall can be 2 mm thick and strong.
5. **The joint is below and behind.** The standing case's wall rests on a sill of the lying case,
   which slopes 10° like the wall.
6. **Tongue and groove.** The standing case's back plate goes on down 5 mm into a groove in the
   sill. Two snap fingers in the groove make the click. The key of point 4 above is a notch in the
   middle of the tongue.

What you see of black, from the seat (35° above the table):

| The seam | Black between the pictures |
|---|---|
| Two ordinary cases, edge to edge | about 6.5 mm |
| Two bare phones, edge to edge | about 3.8 mm |
| This seam | about 1.4 mm |

Less is not to be had with two iPhones: one border always shows, and this is the smaller one seen
at the flatter angle.

- The sight line that grazes the lying phone's far edge meets the standing glass 0.52 mm below the
  lying glass from 25°, 0.75 mm from 35°, 1.02 mm from 45° and 1.18 mm from 50°. With the picture
  0.75 mm down, **from 35° the black is the lying border only (1.4 mm); from higher up a little of
  the standing border shows** (1.97 mm of black at 45°, 2.22 mm at 50°); **from lower down the
  lying edge hides a little of the standing picture's foot** (0.22 mm at 25°, black 1.0 mm). That
  is as it should be: the page draws each glass where it really is, and the edge hides the town
  behind it as a window sill would.
- If the bare frame glints in the seam, a strip of matt black tape on it (0.1 mm). Not a printed
  wall: 0.8 mm of wall makes the black a third wider.

## What the page needs afterwards

Three measures, taken once from the print, to go into the page as a preset:

- the lying glass above the table (drawn: 13.75 mm);
- the lying picture's far edge to the line where the standing glass would meet the table;
- the standing picture's lower edge along its glass, from that same line.

With the numbers drawn here that is about **Height + 6 mm and Seam gap − 3 mm on the lying phone,
and Height + 9.25 mm on the standing phone** (the standing picture sits 0.75 mm lower than a level one, which would have been + 10), to be checked with the page's grid.

## Not known

- **The iPhone 18 Pro's outside**: its width, thickness, corners, buttons and camera bump. The
  drawing uses the 17 Pro's (150.0 × 71.9 × 8.75 mm). Measure the phone, or take Apple's drawings
  for case makers. The 16 Pro is 149.6 × 71.5 × 8.25 mm, its picture 144.8 × 66.6 mm.
- **The snap fingers' measures.** They want a test piece: a slice of the seam 30 mm long prints in
  twenty minutes and shows whether the click holds and lets go.
- **The printer and its bed.** Never said.

`seam-figure.py` draws the picture; the measures are at its top.
