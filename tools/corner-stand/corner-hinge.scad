// Corner hinge: glue it between two phone cases for the corner page's Table layout, one phone
// lying, one standing behind it, both sideways. One leaf goes under the lying case, the other
// behind the standing case; it clicks from 90° to 135° in 5° steps. One piece, printed flat and
// open, no supports: the hinge (cone pins) and the clicks are printed in place.
//
// Axes (as printed): x along the hinge, y towards you (the lying leaf), z up. The standing leaf is
// printed flat behind the hinge. Both glue faces are the top faces as printed.

/* [Angle] */
// Angle between the leaves for the preview (180 = as printed, flat)
angle = 180;

/* [Leaves] */
// Width along the seam (60 keeps clear of the camera bumps at the phones' left ends)
W = 60;
// Lying leaf, from the hinge towards you
D = 60;
// Standing leaf, up from the hinge
PH = 62;
// Leaf thickness
T = 3;
// Grooves in the glue faces, for the glue to hold
grooves = true;

/* [Hinge] */
// Axis height as printed (the glue faces sit this minus T from the axis)
A = 5.5;
// Knuckle radius
KR = 5.5;
// Cone pin radius (its base is 1 mm wider)
PR = 2.5;
// Clearance around moving parts (0.3 to 0.45 for most printers)
C = 0.4;
// Knuckles along the hinge (odd)
NK = 5;

/* [Clicks] */
A0 = 90; A1 = 135; AS = 5;
// Radius of the click path
R = 26;

$fn = 48;
eps = 0.01;
half = W/2;
kw = W/NK;
FX = half + 3;                    // inner face of a click fin
FT = 3;                           // fin thickness
RF = R + 7;                       // fin radius

function kx(i) = -half + i*kw;
function onbase(i) = i % 2 == 0;
function path(a, r) = let(f = 180 - a) [-r*cos(f), A + r*sin(f)];

module glue_grooves(y0, y1) if (grooves)
  for (y = [y0 + 4 : 6 : y1 - 3]) translate([-half + 3, y - 0.5, T - 0.6]) cube([W - 6, 1, 1]);

// ---------- the lying leaf, with the pins and the fins ----------
module leaf_a() {
  difference() {
    union() {
      translate([-half, 0, 0]) cube([W, D, T]);
      for (i = [0:NK-1]) if (onbase(i)) {
        translate([kx(i) + (i == 0 ? 0 : C/2), 0, A]) rotate([0, 90, 0]) cylinder(r = KR, h = kw - (i == 0 || i == NK-1 ? C/2 : C));
        translate([kx(i) + (i == 0 ? 0 : C/2), 0, 0]) cube([kw - (i == 0 || i == NK-1 ? C/2 : C), KR, A]);
        if (i > 0) translate([kx(i) + C/2 + eps, 0, A]) rotate([0, -90, 0]) cylinder(r1 = PR + 1, r2 = 0.6, h = PR + 0.4);
        if (i < NK-1) translate([kx(i+1) - C/2 - eps, 0, A]) rotate([0, 90, 0]) cylinder(r1 = PR + 1, r2 = 0.6, h = PR + 0.4);
      }
      for (m = [0, 1]) mirror([m, 0, 0]) {
        fin(m);
        translate([half - eps, KR + 1, 0]) cube([FX - half + FT, 12, T]);
      }
    }
    for (i = [0:NK-1]) if (!onbase(i))
      translate([kx(i) - C/2, -eps - KR, -eps]) cube([kw + C, 2*KR + 0.5 + C + eps, A + KR + 1]);
    glue_grooves(KR + 1, D);
  }
}

// a click fin, grooves on its inner face, the angles on its outer face
module fin(m = 0) {
  difference() {
    translate([FX, 0, 0]) rotate([90, 0, 90]) linear_extrude(FT) union() {
      intersection() { translate([0, A]) circle(r = RF, $fn = 96); translate([-RF, A]) square([RF + 4, RF]); }
      translate([-RF, 0]) square([RF + 10, A + eps]);
    }
    for (a = [for (x = [A0:AS:A1]) x, 180]) let(p = path(a, R))
      translate([FX - eps, p[0], p[1]]) rotate([a, 0, 0]) rotate([0, 90, 0])
        hull() { translate([0, -1.4, 0]) cylinder(r = 0.7, h = 1.2, $fn = 16); translate([0, 1.4, 0]) cylinder(r = 0.7, h = 1.2, $fn = 16); }
    for (a = [A0:10:A1]) let(p = path(a, R + 4.6))
      translate([FX + FT - 0.6, p[0], p[1]]) rotate([a, 0, 0]) rotate([90, 0, 90])
        linear_extrude(1) mirror([0, m]) text(str(a), size = 2.2, halign = "center", valign = "center", font = "Liberation Sans:style=Bold");
  }
}

// ---------- the standing leaf, printed flat behind the hinge ----------
module leaf_b(arms = true) {
  difference() {
    union() {
      translate([-half, -PH, 0]) cube([W, PH - KR - C, T]);
      for (i = [0:NK-1]) if (!onbase(i)) {
        translate([kx(i) + C/2, 0, A]) rotate([0, 90, 0]) cylinder(r = KR, h = kw - C);
        translate([kx(i) + C/2, -KR - C - eps, 0]) cube([kw - C, KR + C + eps, A]);
      }
      if (arms) for (m = [0, 1]) mirror([m, 0, 0]) arm();
    }
    for (i = [0:NK-1]) if (!onbase(i)) {
      translate([kx(i) + C/2 - eps - C*0.41, 0, A]) rotate([0, 90, 0]) cylinder(r1 = PR + 1 + C*1.41, r2 = 0.6, h = PR + 0.4 + C*1.41);
      translate([kx(i+1) - C/2 + eps + C*0.41, 0, A]) rotate([0, -90, 0]) cylinder(r1 = PR + 1 + C*1.41, r2 = 0.6, h = PR + 0.4 + C*1.41);
    }
    glue_grooves(-PH, -KR - C);
  }
}
// a springy arm beside the leaf's end, its nub clicks into the fin's grooves
module arm() {
  at = 1.4;
  x0 = FX - C - at;
  translate([x0, -R - 18, 0]) cube([at, 21, A + 3]);
  translate([half - eps, -R - 18, 0]) cube([x0 - half + 2*eps, 6, T]);
  translate([x0 + at - eps, -R, A]) rotate([0, 90, 0]) cylinder(r = 0.6, h = C + 0.8, $fn = 16);
}

module hinge(a = 180) {
  color("#e8e1d4") leaf_a();
  color("#d9cfbd") translate([0, 0, A]) rotate([a - 180, 0, 0]) translate([0, 0, -A]) leaf_b();
}
hinge(angle);
