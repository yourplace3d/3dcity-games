// Corner stand: two phones for the corner page's Table layout, one lying, one standing behind it.
// One piece, printed open and flat, no supports: the hinge, the angle clicks and the spring jaws
// are printed in place. Fits any iPhone, with or without a case: both phones rest on ribs, the lying
// one pushed back against the standing one, so the seam closes whatever their thickness, and spring
// jaws grip each phone's ends (as on a phone gimbal's clamp), so both sit centred and line up.
//
// Axes (as printed): x along the hinge, y towards you (the lying phone), z up. The back plate is
// printed lying flat behind the hinge and folds up to the angle you click it to.

/* [Angle] */
// Angle between the two screens for the preview (180 = as printed, flat)
angle = 180;

/* [Size] */
// Width along the seam (longest phone with case, plus a little)
W = 180;
// Depth of the base, in front of the hinge
D = 100;
// Height of the back plate
PH = 72;
// Base and plate thickness
T = 3;
// Rib height on the base (clears a camera bump under the lying phone)
RB = 7;
// Rib height on the back plate (clears the standing phone's camera bump and the hinge)
RP = 8;
// Ribs across, from the middle (the left 50 mm stay free for the camera bumps)
ribs = [-25, 30, 70];

/* [Jaws] */
// Where the jaws stand at rest (inner face, from the middle): phones from twice this long are gripped
JR = 62;
// Spring: zig-zag bars, their thickness (1.0 = two or three lines of a 0.4 mm nozzle)
SB = 10; ST = 1.0;
// Jaw height above the ribs (lower than the glass of most phones, so it never shades the camera)
JH = 8;
// Middle of the jaws' band: on the base (from the hinge) and up the back plate
JB = 34; JP = 30;

/* [Hinge] */
// Hinge axis height as printed
A = 5.5;
// Knuckle radius
KR = 5.5;
// Cone pin radius (its base is 1 mm wider)
PR = 2.5;
// Clearance around moving parts (0.3 to 0.45 for most printers)
C = 0.4;
// Knuckles along the hinge (odd)
NK = 7;

/* [Clicks] */
// First and last angle that clicks, and the step
A0 = 90; A1 = 135; AS = 5;
// Radius of the click path
R = 30;

$fn = 48;
eps = 0.01;
half = W/2;
kw = W/NK;                        // one knuckle's length
FX = half + 3;                    // inner face of a click fin
FT = 3;                           // fin thickness
RF = R + 8;                       // fin radius

function kx(i) = -half + i*kw;    // start of knuckle i
function onbase(i) = i % 2 == 0;  // even knuckles belong to the base, odd ones to the plate

// ---------- the base: phone floor, ribs, base knuckles with the pin, click fins ----------
module base(jaws = true) {
  difference() {
    union() {
      translate([-half, 0, 0]) cube([W, D, T]);
      difference() {
        for (x = ribs) translate([x - 1.5, KR + 0.5, T - eps]) cube([3, D - KR - 2.5, RB + eps]);
        band(JB);
      }
      for (i = [0:NK-1]) if (onbase(i)) {
        translate([kx(i) + (i == 0 ? 0 : C/2), 0, A]) rotate([0, 90, 0])
          cylinder(r = KR, h = kw - (i == 0 || i == NK-1 ? C/2 : C));
        translate([kx(i) + (i == 0 ? 0 : C/2), 0, 0]) cube([kw - (i == 0 || i == NK-1 ? C/2 : C), KR, A]);
      }
      // cone pins into the plate's knuckles beside it (45°: they print without support)
      for (i = [0:NK-1]) if (onbase(i)) {
        if (i > 0) translate([kx(i) + C/2 + eps, 0, A]) rotate([0, -90, 0]) cylinder(r1 = PR + 1, r2 = 0.6, h = PR + 0.4);
        if (i < NK-1) translate([kx(i+1) - C/2 - eps, 0, A]) rotate([0, 90, 0]) cylinder(r1 = PR + 1, r2 = 0.6, h = PR + 0.4);
      }
      // fins at both ends, joined to the base by a foot
      for (m = [0, 1]) mirror([m, 0, 0]) {
        fin(m);
        translate([half - eps, KR + 1, 0]) cube([FX - half + FT, 14, T]);
      }
    }
    // room under the plate's knuckles to turn
    for (i = [0:NK-1]) if (!onbase(i))
      translate([kx(i) - C/2, -eps - KR, -eps]) cube([kw + C, 2*KR + 0.5 + C + eps, A + KR + 1]);
    for (m = [0, 1]) mirror([m, 0, 0]) slot(JB, T);
  }
  if (jaws) for (m = [0, 1]) mirror([m, 0, 0]) jaw(JB, T, T + RB + JH);
}

// ---------- spring jaws (one side; the other is its mirror) ----------
// A slider in a dovetail slot through the plate, printed on the bed inside it; a jaw on the slider;
// a zig-zag spring, also on the bed, pulls the slider in towards the middle.
SP0 = 20;                         // where the spring is anchored
SL = 15;                          // slider length
module slot(yb, tk) {
  // the spring's room
  translate([SP0, yb - 8, -eps]) cube([JR - 12 + 0.5 - SP0, 16, tk + 2*eps]);
  // the slider's: a dovetail, wider at the bed, to the plate's end
  translate([JR - 12 + 0.5 - eps, 0, 0]) rotate([90, 0, 90])
    linear_extrude(half - 1.4 - (JR - 12 + 0.5) + eps)
      polygon([[yb - 5, -eps], [yb + 5, -eps], [yb + 4, tk + eps], [yb - 4, tk + eps]]);
}
module jaw(yb, tk, top, springs = true) {
  x0 = JR - 12;                   // slider's inner end, at rest
  // slider
  translate([x0, 0, 0]) rotate([90, 0, 90]) linear_extrude(SL)
    polygon([[yb - 5 + C, 0], [yb + 5 - C, 0], [yb + 4 - C, tk], [yb - 4 + C, tk]]);
  // jaw, its inner face at JR
  translate([JR, yb - 4 + C, tk - eps]) cube([3, 8 - 2*C, top - tk + eps]);
  // spring: bars across the band, joined at alternate ends
  if (springs) for (k = [0:SB-1]) let(x = SP0 + 1.5 + k*(x0 - SP0 - 1.5)/SB)
    translate([x - ST/2, yb - 7.5, 0]) cube([ST, 15, tk]);
  if (springs) for (k = [-1:SB-2]) let(xa = k < 0 ? SP0 - 0.5 : SP0 + 1.5 + k*(x0 - SP0 - 1.5)/SB, xb = SP0 + 1.5 + (k+1)*(x0 - SP0 - 1.5)/SB)
    translate([xa, yb + (k % 2 == 0 ? 6.5 : -7.5), 0]) cube([xb - xa, ST, tk]);
  // the last bar to the slider, at the middle
  if (springs) translate([SP0 + 1.5 + (SB-1)*(x0 - SP0 - 1.5)/SB, yb - ST/2, 0]) cube([x0 - (SP0 + 1.5 + (SB-1)*(x0 - SP0 - 1.5)/SB) + eps, ST, tk]);
}
// the band the jaw runs in, kept free of ribs
module band(yb) for (m = [0, 1]) mirror([m, 0, 0]) translate([SP0 - 1, yb - 9.5, -1]) cube([half - SP0 + 2, 19, 40]);

// a click fin: a quarter disc behind and above the axis, grooves on its inner face
// (m = 1 for the left one, a mirror copy: its numbers are flipped back so they read the right way)
module fin(m = 0) {
  difference() {
    translate([FX, 0, 0]) rotate([90, 0, 90]) linear_extrude(FT) union() {
      intersection() {
        translate([0, A]) circle(r = RF, $fn = 96);
        translate([-RF, A]) square([RF + 4, RF]);
      }
      translate([-RF, 0]) square([RF + 12, A + eps]);
    }
    // grooves where the plate's nub clicks in, and one where it is printed
    for (a = [for (x = [A0:AS:A1]) x, 180]) groove(a);
    // the angles, cut into the outer face every 10°, reading outwards along the radius
    for (a = [A0:10:A1]) let(p = path(a, R + 5.3))
      translate([FX + FT - 0.6, p[0], p[1]]) rotate([a, 0, 0]) rotate([90, 0, 90])
        linear_extrude(1) mirror([0, m]) text(str(a), size = 2.4, halign = "center", valign = "center", font = "Liberation Sans:style=Bold");
  }
}
// where the nub is, at an angle between the screens: [y, z]
function path(a, r) = let(f = 180 - a) [-r*cos(f), A + r*sin(f)];
module groove(a) {
  p = path(a, R);
  translate([FX - eps, p[0], p[1]]) rotate([a, 0, 0]) rotate([0, 90, 0])
    hull() { translate([0, -1.6, 0]) cylinder(r = 1.1, h = 1.2, $fn = 16); translate([0, 1.6, 0]) cylinder(r = 1.1, h = 1.2, $fn = 16); }
}

// ---------- the back plate, printed flat behind the hinge ----------
module plate(arms = true, jaws = true) {
  difference() {
    union() {
      translate([-half, -PH, 0]) cube([W, PH - KR - C, T + 1]);
      difference() {
        for (x = ribs) translate([x - 1.5, -PH, T + 1 - eps]) cube([3, PH - KR - C, A + RP - (T + 1) + eps]);
        band(-JP);
      }
      for (i = [0:NK-1]) if (!onbase(i)) {
        translate([kx(i) + C/2, 0, A]) rotate([0, 90, 0]) cylinder(r = KR, h = kw - C);
        translate([kx(i) + C/2, -KR - C - eps, 0]) cube([kw - C, KR + C + eps, A]);
      }
      if (arms) for (m = [0, 1]) mirror([m, 0, 0]) arm();
    }
    for (m = [0, 1]) mirror([m, 0, 0]) slot(-JP, T + 1);
    // sockets for the base's cone pins, a clearance larger all round
    for (i = [0:NK-1]) if (!onbase(i)) {
      translate([kx(i) + C/2 - eps - C*0.41, 0, A]) rotate([0, 90, 0]) cylinder(r1 = PR + 1 + C*1.41, r2 = 0.6, h = PR + 0.4 + C*1.41 + 0.6*0);
      translate([kx(i+1) - C/2 + eps + C*0.41, 0, A]) rotate([0, -90, 0]) cylinder(r1 = PR + 1 + C*1.41, r2 = 0.6, h = PR + 0.4 + C*1.41);
    }
  }
  if (jaws) for (m = [0, 1]) mirror([m, 0, 0]) jaw(-JP, T + 1, A + RP + JH);
}
// a springy arm beside the plate's end, with a nub that clicks into the fin's grooves
module arm() {
  at = 1.4;                          // thin: it bends sideways
  x0 = FX - C - at;
  translate([x0, -R - 22, 0]) cube([at, 25, A + 3]);
  translate([half - eps, -R - 22, 0]) cube([x0 - half + 2*eps, 6, T + 1]);   // root, joined to the plate
  translate([x0 + at - eps, -R, A]) rotate([0, 90, 0]) cylinder(r = 0.95, h = C + 0.8, $fn = 16);
}

// ---------- put together ----------
module stand(a = 180) {
  color("#e8e1d4") base();
  color("#d9cfbd") translate([0, 0, A]) rotate([a - 180, 0, 0]) translate([0, 0, -A]) plate();
}
stand(angle);

