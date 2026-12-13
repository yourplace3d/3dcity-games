// Corner bracket: glue it between two phone cases for the corner page's Table layout, one phone
// lying, one standing behind it, both sideways. Fixed: nothing moves. One leaf goes under the lying
// case, the other behind the standing case. A hole through the middle of each leaf marks where the
// leaf's centre goes on the case: hold the bracket on, put a pen through, and glue on the mark.
//
// Axes (in use): x along the seam, y towards you (the lying leaf), z up. The glue faces are the
// inside faces of the corner. Exported on its end (x up), so it prints without supports and the
// layers run around the corner, where it bends.

/* [Angle] */
// Angle between the screens (100 leans the standing phone back, its camera up towards your face)
angle = 100;

/* [Leaves] */
// Width along the seam (60 keeps clear of the camera bumps at the phones' left ends)
W = 60;
// Lying leaf, from the corner towards you
D = 60;
// Standing leaf, up from the corner
PH = 62;
// Leaf thickness
T = 3;
// Brace behind the corner: how far up the standing leaf it runs, and how far back it reaches on the table
B = 16; BT = 5;

/* [Marking holes] */
// Hole diameter (a pen tip, or a pin to prick the mark)
HD = 5;

/* [Export] */
// true: lie it on its end, for printing; false: as it stands in use
print = true;

$fn = 48;
eps = 0.01;

lean = angle - 90;                       // the standing leaf leans back this much past upright
u = [-sin(lean), cos(lean)];             // up the standing leaf's glue face, in (y, z)
n = [-cos(lean), -sin(lean)];            // out of its back

// ---------- the profile across the seam, in (y, z) ----------
module profile() {
  // lying leaf: glue face on top, at z = 0
  translate([0, -T]) square([D, T]);
  // standing leaf: glue face from the corner up along u
  polygon([[0, 0], PH*u, PH*u + T*n, T*n]);
  // brace behind the corner: fills from the standing leaf's back down to the table, flat underneath
  c = corner();
  polygon([[0, 0], [0, -T], [c[0] - BT, -T], T*n + B*u - 0.5*n]);
}
// where the standing leaf's back meets the lying leaf's underside
function corner() = let(k = (-T - T*n[1]) / u[1]) T*n + k*u;

// a hole that prints without support when x is up: round, with a 45° point towards +x
module drop(d, h) {
  linear_extrude(h, center = true)
    union() { circle(d = d); polygon([[d/2 * sqrt(2), 0], [d/2 * cos(45), d/2 * sin(45)], [d/2 * cos(45), -d/2 * sin(45)]]); }
}

module bracket() {
  difference() {
    rotate([90, 0, 90]) translate([0, 0, -W/2]) linear_extrude(W) profile();
    // through the middle of the lying leaf
    translate([0, D/2, -T/2]) drop(HD, T + 2);
    // through the middle of the standing leaf
    let(p = (PH/2)*u + (T/2)*n)
      translate([0, p[0], p[1]]) rotate([lean, 0, 0]) rotate([90, 0, 0]) drop(HD, T + 2);
  }
}

if (print) translate([0, 0, W/2]) rotate([0, -90, 0]) bracket();
else color("#e8e1d4") bracket();
