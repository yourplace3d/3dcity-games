// The printed corner case: two cases that clip together at 100° (lap seam).
// One case for the lying iPhone 16 Pro (L), one for the standing iPhone 18 Pro (S).
// Built from tools/corner-stand/CASE-SPEC.md. The seam's numbers are those of seam-figure.py.
//
// Axes of the ASSEMBLY (the table): x along the seam, tops (cameras) to the left = -x, the
// charging end to the right = +x. y runs away from you (towards the standing phone), z up.
// The lying case is printed as it stands (floor down). The standing case has its own frame
// (X along the phone, V up the glass from the wall's underside, W out of the glass towards you);
// it is printed on its back (the back plate on the bed, glass side up).
//
// Choose what to output with:  openscad -D 'part="lying"' -o corner-case-lying.stl corner-case.scad
//   "assembly"  both cases clipped, with two phone dummies in them (for looking)
//   "lying"     the lying case, as printed
//   "standing"  the standing case, as printed
//   "plate"     both cases side by side on one plate, as printed: one print job
//   "one"       ONE rigid piece: both cases joined at 100 degrees, nothing to clip. Printed as it stands, floor down
//   "one_assembly"  the one piece with two phone dummies in it (for looking)
//   "seamtest"  the 30 mm test slice of the seam (a lying piece and a standing piece, as printed)
//   "section"   the assembly cut across the seam (for the picture)
//   "printed_pair"  both cases as printed, side by side (for the picture only)
//   "lying_asm", "standing_asm", "phone_l", "phone_s"  the single parts in the table frame (for measuring)
//   "check_*"   overlap checks (the result must be empty), see CASE-README.md
part = "assembly";

/* [The seam: the numbers of seam-figure.py] */
// The standing phone leans back this much (100 degrees between the glasses)
LEAN = 10;
// The lying case's floor (buries the camera bump)
FLOOR = 5.5;
// Air between the lying phone's far edge and the standing glass, at glass level
GAP = 1.2;
// The standing case's wall under its phone
WALL = 2.0;
// The standing case's back plate
BACK = 2.5;
// How far the back plate goes on down, into the groove
TONGUE = 5.0;
// Clearance of the tongue in the groove (each side)
PLAY = 0.25;
// The standing picture's lower edge sits this far BELOW the lying glass. 0.75 puts it exactly on the sight line
// from the seat (35 deg above the table), so the standing border is hidden from there. Allowed: 0.6 to 0.9.
SINK = 0.75;

/* [Lying phone: iPhone 16 Pro (measured by Apple's spec)] */
L_LEN = 149.6;     // length
L_WID = 71.5;      // width
T_LIE = 8.25;      // thickness
B_LIE = 2.45;      // picture's edge to the outside of the frame (seam-figure.py)

/* [Standing phone: iPhone 18 Pro. Size from Apple's compare page (150.0 x 71.9 x 8.75). Border and camera still TO BE MEASURED] */
S_LEN = 150.0;     // length (Apple's spec)
S_WID = 71.9;      // width (Apple's spec)
T_STAND = 8.75;    // thickness (Apple's spec)
B_STAND = 2.65;    // picture's edge to the outside of the frame (to be measured)

/* [Both phones: NOT MEASURED, best guess] */
// Corner radius of the phone seen from the back (guess; small on purpose, the pocket then stays roomy)
R_PH = 8.0;
// Picture 144.8 x 66.6 is assumed to sit in the middle of the length (not checked)

/* [Pockets and walls] */
// Clearance of a pocket around the phone (sides and top). Spec: 0.3
CLR = 0.3;
// Clearance at the two ENDS of the phone only. 0.15, so that the two pictures stay within 0.3 of each other (spec must 4)
CLR_X = 0.15;
// Thickness of the walls
WALL_L = 2.0;
// The walls end this far below the glass (nothing over the glass)
TOPDROP = 0.4;
// Lip over the glass, 0 = none. Spec: 1 mm at most. NOT tested: a lip needs the walls to flex to put the phone in.
LIP = 0;

/* [Buttons: positions NOT MEASURED, best guess] */
// Measured from the phone's top end (the left end) to the middle of the button, and its length.
// Left edge of the phone seen from the front: Action, volume up, volume down. [middle, length]
BTN_LEFT = [[23, 9], [40, 14], [56, 14]];
// Right edge of the phone seen from the front: power button, Camera Control. [middle, length]
BTN_RIGHT = [[45, 18], [96, 14]];
// How far a button stands out of the frame (guess)
BTN_H = 0.5;
// The pocket is this much deeper than the button, and this much longer at each end (spec: 1)
BTN_EXTRA = 1.0;
// More length at each end, because the places are not measured
BTN_UNSURE = 3.0;

/* [Cameras: sizes NOT MEASURED] */
// Lying phone: the camera bump on its back (square, seen from the back top-left = next to the seam, left end)
BUMP_L = 38;
// its height (guess)
BUMP_LH = 4.5;
// its distance from the phone's left end and from the seam edge (guess)
BUMP_L_IN = 3;
// room round the bump
BUMP_ROOM = 4;
// Standing phone: the camera plateau, a band across the whole width (as on the 17 Pro; the 18 Pro is not known)
BAND_S = 30;
// its height (guess)
BAND_SH = 4.0;
// the window in the back plate reaches this far from the left end
BAND_WIN = 36;
// the floor or plate keeps a ring this wide round the window
RING = 1.5;

/* [Sockets and speakers (right end): NOT MEASURED] */
// Opening for the plug: width x height (spec 14 x 8), in the middle of the phone's width and thickness
SOCK_W = 14; SOCK_H = 8;
// Speaker slots: distance of their middle from the plug's middle, their length, and their height
SPK_OFF = 18; SPK_LEN = 18; SPK_H = 5;

/* [Feet and cooling] */
// Rubber feet: diameter of the round recesses (feet are 8 mm), their depth
FOOT_D = 8.4; FOOT_DEPTH = 1.0;
// Feet from the middle (x), the front ones from the seam (y), the back ones from the seam (y, under the sill)
FOOT_X = 50; FOOT_Y_FRONT = -60; FOOT_Y_BACK = 4.5;
// Cooling windows: width, pitch along x; length, pitch across (the bars between are 5 mm)
WIN_X = 19; PITCH_X = 24; WIN_Y = 17; PITCH_Y = 22;

/* [The click (a guess until the test slice is printed)] */
// Half width of the gap between the two snap fingers (the key's notch in the tongue)
FG = 3.55;
// Finger width (4 lines of a 0.4 nozzle) and the free slot beside it
FT = 1.6; FSLOT = 1.0;
// Where the fingers are fixed: this far up from the tongue's end
F_ROOT_LEN = 9.0;
// The nub on each finger's tip: how far it stands out, and how long its flat is
NUB = 0.5; NUB_L = 0.2;
// The key in the groove: neck half width, barb half width, neck height, and the height of the barb's slope (the key is 1.2 taller than that)
KEY_NECK = 2.95; KEY_BARB = 3.45; KEY_HN = 2.0; KEY_RAMP = 0.55;
// Extra depth of the groove below the tongue's end
GROOVE_EXTRA = 0.3;
// The sill goes on this far beyond the groove
SILL_TAIL = 3.5;

/* [The one-piece version (part = "one")] */
// The base goes on this far behind the standing plate (a heel, so it does not tip back)
ONE_HEEL = 10;
// The back feet sit this far behind the seam in the one-piece version
ONE_FOOT_Y_BACK = 14;
// Thin posts in the standing camera window. They only carry the print: CUT THEM AWAY afterwards. Their width, and how many
ONE_POST = 1.6; ONE_POSTS = 2;
// Ribs behind the standing plate, from the heel up the plate (they stay; they stiffen the corner): height, thickness, places
ONE_RIB_H = 25; ONE_RIB_T = 2.4; ONE_RIB_X = [-75.5, -24, 0, 24, 48, 75.5];

/* [Marks] */
LABEL_SIZE = 5; LABEL_DEPTH = 0.6;

/* [Test slice] */
// Length of the test slice of the seam
SLICE = 30;
// Section for the picture: where it is cut across the seam
SECTION_X = 25;

$fn = 32;
ONE = (part == "one" || part == "one_asm" || part == "one_assembly" || part == "one_section" || part == "one_check");
eps = 0.01;

// ======================= derived: the seam (as in seam-figure.py) =======================
s = sin(LEAN); c = cos(LEAN);
GL = FLOOR + T_LIE;                           // the lying glass above the table
Pa = [GAP - SINK * s, GL - SINK * c];         // standing picture's lower edge (y, z)
Pb = [Pa[0] - B_STAND * s, Pa[1] - B_STAND * c];   // standing phone's lower edge
Pw = [Pb[0] - WALL * s, Pb[1] - WALL * c];    // the wall's underside rests on the sill here
function sill(u) = Pw[1] - (u - Pw[0]) * s / c;
SEAMU = CLR;                                  // the lying pocket ends here; the sill starts here
SILL_END = Pw[0] + (T_STAND + BACK + PLAY) * c + (ONE ? ONE_HEEL : SILL_TAIL);

// ======================= derived: lying case =======================
HX = L_LEN / 2 + CLR_X;                       // pocket half length
XL = HX + WALL_L;                             // case half length
U_NEAR = L_WID + CLR;                         // pocket's near limit
UN_OUT = U_NEAR + WALL_L;
RP = R_PH + CLR; RO = RP + WALL_L;
HW_L = GL - TOPDROP;                          // wall top
BTN_DEEP = BTN_H + BTN_EXTRA;                 // pocket depth, from the phone's face
MIDZ = FLOOR + T_LIE / 2;
Z_SOCK = MIDZ - SOCK_H / 2;                   // the plug opening starts here and goes up
Z_SPK = MIDZ - SPK_H / 2;
UC_L = -L_WID / 2;                            // middle of the lying phone's width

// ======================= derived: standing case (local frame X, V, W) =======================
SXH = S_LEN / 2 + CLR_X;
SXO = SXH + WALL_L;
V_LO = WALL;                                  // the phone's lower end rests on the wall here
V_HI = V_LO + S_WID + CLR;                    // pocket top
V_TOP = V_HI + WALL_L;
RPS = R_PH + CLR; ROS = RPS + WALL_L;
W_WTOP = -TOPDROP;
W_PL0 = -(T_STAND + BACK);                    // back plate's outside
W_PL1 = -T_STAND;                             // back plate's inside = the phone's back
VC_S = V_LO + S_WID / 2;
GRV0 = T_STAND - PLAY;                        // groove: from the glass plane, along N
GRV1 = T_STAND + BACK + PLAY;

function ovl(a0, a1, b0, b1) = a0 < b1 && b0 < a1;

module rrect(x0, x1, y0, y1, r) {
    hull() for (x = [x0 + r, x1 - r], y = [y0 + r, y1 - r]) translate([x, y]) circle(r);
}

// the standing frame -> the table. local (X,V,W) -> (x, Pw + V*U + W*(-N))
module to_stand() {
    multmatrix([[1, 0, 0, 0], [0, s, -c, Pw[0]], [0, c, s, Pw[1]], [0, 0, 0, 1]]) children();
}

// extrude a 2D shape between two heights
module slab(z0, z1) { translate([0, 0, z0]) linear_extrude(z1 - z0) children(); }

// ---------- test slice clipping ----------
SLICE_ON = (part == "seamtest");
module clip_lying() {
    if (SLICE_ON) intersection() { children(); translate([-SLICE / 2, -4.5, -1]) cube([SLICE, 60, 60]); }
    else children();
}
module clip_standing() {
    if (SLICE_ON) intersection() { children(); translate([-SLICE / 2, -6, -20]) cube([SLICE, 13.5, 40]); }
    else children();
}

// ======================= the lying case =======================
module pocketL2d() rrect(-HX, HX, -U_NEAR, SEAMU, RP);
module outerL2d() hull() {
    for (sx = [-1, 1]) translate([sx * (XL - RO), -UN_OUT + RO]) circle(RO);
    translate([-XL, SEAMU - eps]) square([2 * XL, eps]);
}
function feet_l() = [[-FOOT_X, FOOT_Y_FRONT], [FOOT_X, FOOT_Y_FRONT], [-FOOT_X, ONE ? ONE_FOOT_Y_BACK : FOOT_Y_BACK], [FOOT_X, ONE ? ONE_FOOT_Y_BACK : FOOT_Y_BACK]];
BUMP_HX1 = -L_LEN / 2 + BUMP_L_IN + BUMP_L + BUMP_ROOM;      // camera hole: right edge
BUMP_HU0 = -(BUMP_L_IN + BUMP_L + BUMP_ROOM);                // camera hole: far-from-seam edge

module cam_hole_l2d() intersection() {
    offset(delta = -RING) pocketL2d();
    translate([-HX - 1, BUMP_HU0]) square([BUMP_HX1 + HX + 1, -BUMP_HU0 + SEAMU + 1]);
}

module floor_windows2d() {
    n_x = 6; n_y = 3;
    x00 = -(n_x * PITCH_X - (PITCH_X - WIN_X)) / 2;
    y00 = -(L_WID - 6) ;           // from 6 mm inside the near edge
    for (i = [0 : n_x - 1], j = [0 : n_y - 1]) {
        x0 = x00 + i * PITCH_X; x1 = x0 + WIN_X;
        y0 = y00 + j * PITCH_Y; y1 = y0 + WIN_Y;
        bad_cam = ovl(x0, x1, -HX - 1, BUMP_HX1 + 3) && ovl(y0, y1, BUMP_HU0 - 3, SEAMU + 1);
        bad_foot = len([for (f = feet_l()) if (ovl(x0, x1, f[0] - FOOT_D / 2 - 3, f[0] + FOOT_D / 2 + 3)
                         && ovl(y0, y1, f[1] - FOOT_D / 2 - 3, f[1] + FOOT_D / 2 + 3)) 1]) > 0;
        if (!bad_cam && !bad_foot) translate([x0, y0]) square([WIN_X, WIN_Y]);
    }
}

module floor2d() difference() {
    outerL2d();
    floor_windows2d();
    cam_hole_l2d();
}

module btn_rects_lying_near() {       // pockets in the near wall (Action, volume): from the phone's face outwards
    for (b = BTN_LEFT) {
        xc = -L_LEN / 2 + b[0]; hl = b[1] / 2 + BTN_EXTRA + BTN_UNSURE;
        translate([xc - hl, -L_WID - BTN_DEEP]) square([2 * hl, BTN_DEEP + 0.2]);
    }
}
module ringL2d() difference() {
    outerL2d();
    pocketL2d();
    btn_rects_lying_near();
}
module sock_rect(uc, w) translate([HX - 0.1, uc - w / 2]) square([WALL_L + 1, w]);
module sock_cut_l() sock_rect(UC_L, SOCK_W);
module spk_cut_l() for (m = [-1, 1]) sock_rect(UC_L + m * SPK_OFF, SPK_LEN);

module lying_walls() {
    // the right end has the plug opening and the speaker slots, open to the top
    slab(FLOOR, Z_SOCK) ringL2d();
    slab(Z_SOCK, Z_SPK) difference() { ringL2d(); sock_cut_l(); }
    slab(Z_SPK, HW_L) difference() { ringL2d(); sock_cut_l(); spk_cut_l(); }
    if (LIP > 0) lip_lying();
}

module lip_lying() {                  // a lip along the near wall (not tested: see LIP)
    uin = -U_NEAR;
    hx = HX - RP;
    rotate([90, 0, 90]) linear_extrude(height = 2 * hx, center = true)
        polygon([[uin - WALL_L, HW_L - eps], [uin, HW_L - eps], [uin, GL + 0.15 + LIP], [uin + LIP, GL + 0.15],
                 [uin + LIP, GL + 0.65], [uin, GL + 0.65 + LIP], [uin - WALL_L, GL + 0.65 + LIP]]);
}

module sill_block() difference() {
    rotate([90, 0, 90]) linear_extrude(height = 2 * XL, center = true)
        polygon([[SEAMU, 0], [SILL_END, 0], [SILL_END, sill(SILL_END)], [SEAMU, sill(SEAMU)]]);
    // the groove, slanted like the standing case's back plate
    if (!ONE) to_stand() translate([-XL - 1, -(TONGUE + GROOVE_EXTRA), -GRV1]) cube([2 * XL + 2, TONGUE + GROOVE_EXTRA + 8, GRV1 - GRV0]);
    // pockets in the sill's face for the side button and Camera Control
    for (b = BTN_RIGHT) {
        xc = -L_LEN / 2 + b[0]; hl = b[1] / 2 + BTN_EXTRA + BTN_UNSURE;
        translate([xc - hl, SEAMU - 0.2, FLOOR]) cube([2 * hl, BTN_DEEP - SEAMU + 0.2, 30]);
    }
}

// the key and the barb of the click, standing in the groove (profile in X and V, across the groove)
module key_block() {
    hn = KEY_HN; r = KEY_RAMP; h = hn + r + 0.3 + 0.9;      // 0.3 flat, then a 45 degree lead-in
    to_stand() translate([0, -(TONGUE + GROOVE_EXTRA), 0])
        translate([0, 0, -GRV1 - 0.1]) linear_extrude(GRV1 - GRV0 + 0.2)
            polygon([[-KEY_NECK, -0.1], [KEY_NECK, -0.1], [KEY_NECK, hn], [KEY_BARB, hn + r],
                     [KEY_BARB, hn + r + 0.3], [KEY_BARB - 0.9, h], [-(KEY_BARB - 0.9), h], [-KEY_BARB, hn + r + 0.3], [-KEY_BARB, hn + r], [-KEY_NECK, hn]]);
}

module label_cut(txt, x, y) {
    translate([x, y, -eps]) linear_extrude(LABEL_DEPTH + eps) mirror([1, 0]) text(txt, size = LABEL_SIZE, halign = "center", valign = "center");
}

module lying_case() {
    difference() {
        union() {
            clip_lying() slab(0, FLOOR) floor2d();
            clip_lying() lying_walls();
            clip_lying() sill_block();
            if (!ONE) clip_lying() key_block();
        }
        for (f = feet_l()) translate([f[0], f[1], -eps]) cylinder(d = FOOT_D, h = FOOT_DEPTH + eps);
        label_cut(ONE ? "100°" : "L  100°", 0, 3.5);
    }
}

// ======================= the standing case (local frame) =======================
// the bottom corners have the phone's own radius (the phone rests on the wall, no clearance there)
module pocketS2d() hull() {
    for (sx = [-1, 1]) translate([sx * (SXH - R_PH), V_LO + R_PH]) circle(R_PH);
    for (sx = [-1, 1]) translate([sx * (SXH - RPS), V_HI - RPS]) circle(RPS);
}
module outerS2d() hull() {
    for (sx = [-1, 1]) translate([sx * (SXO - ROS), V_TOP - ROS]) circle(ROS);
    translate([-SXO, 0]) square([2 * SXO, eps]);
}
module plate_outer2d() union() { outerS2d(); translate([-SXO, -TONGUE]) square([2 * SXO, TONGUE + eps]); }

module finger_cut2d() difference() {
    union() {
        translate([-FG, -TONGUE - 1]) square([2 * FG, 1 + F_ROOT_LEN]);
        for (sx = [-1, 1]) scale([sx, 1]) translate([FG + FT, -TONGUE - 1]) square([FSLOT, 1 + F_ROOT_LEN]);
    }
    for (sx = [-1, 1]) scale([sx, 1])
        polygon([[FG, -TONGUE], [FG - NUB, -TONGUE + NUB], [FG - NUB, -TONGUE + NUB + NUB_L], [FG, -TONGUE + 2 * NUB + NUB_L]]);
}

CAM_X1 = -SXH + BAND_WIN;                     // the camera window's right edge
module cam_win_s2d() intersection() {
    offset(delta = -RING) pocketS2d();
    translate([-SXO - 1, -2]) square([CAM_X1 + SXO + 1, V_TOP + 4]);
}

module plate_windows2d() {
    n_x = 6; n_y = 3;
    x00 = -(n_x * PITCH_X - (PITCH_X - WIN_X)) / 2;
    v00 = 8;
    for (i = [0 : n_x - 1], j = [0 : n_y - 1]) {
        x0 = x00 + i * PITCH_X; x1 = x0 + WIN_X;
        v0 = v00 + j * PITCH_Y; v1 = v0 + WIN_Y - 1;
        if (!ovl(x0, x1, -SXO - 1, CAM_X1 + 3) && v1 < V_HI - 4)
            translate([x0, v0]) square([WIN_X, v1 - v0]);
    }
}

module plate2d() difference() {
    plate_outer2d();
    plate_windows2d();
    cam_win_s2d();
    finger_cut2d();
}

module btn_rects_standing() {
    for (b = BTN_LEFT) {           // bottom wall (the phone stands on these buttons)
        xc = -S_LEN / 2 + b[0]; hl = b[1] / 2 + BTN_EXTRA + BTN_UNSURE;
        translate([xc - hl, V_LO - BTN_DEEP]) square([2 * hl, BTN_DEEP + 0.2]);
    }
    for (b = BTN_RIGHT) {          // top wall
        xc = -S_LEN / 2 + b[0]; hl = b[1] / 2 + BTN_EXTRA + BTN_UNSURE;
        translate([xc - hl, V_LO + S_WID - 0.2]) square([2 * hl, BTN_DEEP + 0.2]);
    }
}
module ringS2d() difference() {
    outerS2d();
    pocketS2d();
    btn_rects_standing();
    // the wall is open where the fingers are, so that they can bend
    translate([-(FG + FT + FSLOT), -1]) square([2 * (FG + FT + FSLOT), V_LO + 1.2]);
}
module sock_rect_s(vc, w) translate([SXH - 0.1, vc - w / 2]) square([WALL_L + 1, w]);
module sock_cut_s() sock_rect_s(VC_S, SOCK_W);
module spk_cut_s() for (m = [-1, 1]) sock_rect_s(VC_S + m * SPK_OFF, SPK_LEN);

module lip_standing() {
    vin = V_HI;
    hx = SXH - RPS;
    rotate([90, 0, 90]) linear_extrude(height = 2 * hx, center = true)
        polygon([[vin + WALL_L, W_WTOP - eps], [vin, W_WTOP - eps], [vin, 0.15 + LIP], [vin - LIP, 0.15],
                 [vin - LIP, 0.65], [vin, 0.65 + LIP], [vin + WALL_L, 0.65 + LIP]]);
}

module standing_local() {
    wmid = -T_STAND / 2;
    difference() {
        union() {
            clip_standing() slab(W_PL0, W_PL1) plate2d();
            clip_standing() union() {
                slab(W_PL1, wmid - SOCK_H / 2) ringS2d();
                slab(wmid - SOCK_H / 2, wmid - SPK_H / 2) difference() { ringS2d(); sock_cut_s(); }
                slab(wmid - SPK_H / 2, W_WTOP) difference() { ringS2d(); sock_cut_s(); spk_cut_s(); }
            }
            if (LIP > 0) clip_standing() lip_standing();
        }
        translate([0, 0, W_PL0]) label_cut_local("S  100°", 36, 1.5);
    }
}
module label_cut_local(txt, x, v) {
    translate([x, v, -eps]) linear_extrude(LABEL_DEPTH + eps) mirror([1, 0]) text(txt, size = LABEL_SIZE, halign = "center", valign = "center");
}

// ======================= the one-piece version =======================
// The standing part is fused to the sill. No tongue, no groove, no click. It is printed as it stands: the standing plate
// leans back only 10 degrees. So: no top wall (it would hang in the air), windows with a pointed top, openings in the
// right end wall with a 45 degree roof, and thin posts in the camera window (cut them away after printing).
module peak_window(x0, v0, w, h) {          // a window whose top is a point (prints without a bridge)
    pk = w * 0.6;
    translate([x0, v0]) polygon([[0, 0], [w, 0], [w, h - pk], [w / 2, h], [0, h - pk]]);
}
module plate_windows_one2d() {
    n_x = 6; n_y = 3;
    x00 = -(n_x * PITCH_X - (PITCH_X - WIN_X)) / 2;
    for (i = [0 : n_x - 1], j = [0 : n_y - 1]) {
        x0 = x00 + i * PITCH_X; v0 = 8 + j * PITCH_Y;
        if (!ovl(x0, x0 + WIN_X, -SXO - 1, CAM_X1 + 3)) peak_window(x0, v0, WIN_X, WIN_Y + 2);
    }
}
module cam_posts2d() {                      // the posts that carry the top of the camera window while printing
    x0 = -SXH + RING; x1 = CAM_X1;
    if (ONE_POSTS > 0) for (i = [1 : ONE_POSTS]) translate([x0 + (x1 - x0) * i / (ONE_POSTS + 1) - ONE_POST / 2, 0]) square([ONE_POST, V_TOP]);
}
module plate_one2d() difference() {
    intersection() { plate_outer2d(); union() { outerS2d(); translate([-XL, -TONGUE]) square([2 * XL, TONGUE + 1]); } }
    plate_windows_one2d();
    difference() { cam_win_s2d(); cam_posts2d(); }
}
module ring_one2d() difference() {
    union() { outerS2d(); translate([-XL, -0.1]) square([2 * XL, 0.2]); }   // 0.1 mm into the sill, so the two fuse

    pocketS2d();
    btn_rects_standing();
    translate([-SXO - 1, V_HI - RPS]) square([2 * SXO + 2, 40]);     // no top wall, and no rounded top corners of the walls
}
// an opening in the right end wall, from W = w0 out to the front, with a roof that rises 45 degrees outwards
module notch_one(vc, w, w0) {
    v0 = vc - w / 2; v1 = vc + w / 2; wt = W_WTOP + 1; d = wt - w0;
    translate([SXH - 0.1, 0, 0]) rotate([90, 0, 90]) linear_extrude(WALL_L + 1)
        polygon([[v0, w0], [v1, w0], [v1 + d, wt], [v0, wt]]);
}
module standing_one_local() {
    wmid = -T_STAND / 2;
    slab(W_PL0, W_PL1) plate_one2d();
    difference() {
        slab(W_PL1, W_WTOP) ring_one2d();
        notch_one(VC_S, SOCK_W, wmid - SOCK_H / 2);
        for (m = [-1, 1]) notch_one(VC_S + m * SPK_OFF, SPK_LEN, wmid - SPK_H / 2);
    }
}
function plate_back(v) = [Pw[0] + v * s - W_PL0 * c, Pw[1] + v * c + W_PL0 * s];   // a point on the plate's back (y, z)
module one_ribs() {
    for (x = ONE_RIB_X) translate([x, 0, 0]) rotate([90, 0, 90]) linear_extrude(height = ONE_RIB_T, center = true)
        polygon([plate_back(-2), plate_back(ONE_RIB_H), [SILL_END, sill(SILL_END)], [SILL_END, sill(SILL_END) - 2]]);
}
module one_piece() union() { lying_case(); to_stand() standing_one_local(); one_ribs(); }
module one_assembly() {
    color("#9db8b0") one_piece();
    color("#2b3433") phone_lying();
    color("#2b3433") phone_standing();
    color("#2fd0a5") picture_lying();
    color("#2fd0a5") picture_standing();
}

// as printed: back plate on the bed
module standing_printed() translate([0, TONGUE, -W_PL0]) standing_local();
module lying_printed() translate([0, UN_OUT, 0]) lying_case();

// ======================= phone dummies (for looking and checking) =======================
module phone_lying() {
    translate([0, 0, FLOOR]) linear_extrude(T_LIE) rrect(-L_LEN / 2, L_LEN / 2, -L_WID, 0, R_PH);
    translate([0, 0, FLOOR - BUMP_LH]) linear_extrude(BUMP_LH + eps)
        rrect(-L_LEN / 2 + BUMP_L_IN, -L_LEN / 2 + BUMP_L_IN + BUMP_L, -(BUMP_L_IN + BUMP_L), -BUMP_L_IN, 5);
}
module phone_standing_local() {
    translate([0, 0, -T_STAND]) linear_extrude(T_STAND) rrect(-S_LEN / 2, S_LEN / 2, V_LO, V_LO + S_WID, R_PH);
    translate([0, 0, -T_STAND - BAND_SH]) linear_extrude(BAND_SH + eps)
        rrect(-S_LEN / 2 + 3, -S_LEN / 2 + 3 + BAND_S, V_LO + 3, V_LO + S_WID - 3, 6);
}
module phone_standing() to_stand() phone_standing_local();
module standing_case() to_stand() standing_local();

// the lit picture of each phone (only for the colour in the pictures; it has no thickness that matters)
module picture_lying() translate([0, 0, GL - 0.03]) linear_extrude(0.05)
    rrect(-L_LEN / 2 + B_LIE, L_LEN / 2 - B_LIE, -L_WID + B_LIE, -B_LIE, 5);
module picture_standing() to_stand() translate([0, 0, -0.03]) linear_extrude(0.05)
    rrect(-S_LEN / 2 + B_LIE, S_LEN / 2 - B_LIE, V_LO + B_STAND, V_LO + S_WID - B_STAND, 5);

module assembly() {
    color("#9db8b0") lying_case();
    color("#d9b27c") standing_case();
    color("#2b3433") phone_lying();
    color("#2b3433") phone_standing();
    color("#2fd0a5") picture_lying();
    color("#2fd0a5") picture_standing();
}

// ======================= what is output =======================
if (part == "assembly") assembly();
else if (part == "lying") lying_printed();
else if (part == "standing") standing_printed();
else if (part == "seamtest") {
    translate([0, 0, 0]) translate([0, 4.5, 0]) lying_case();
    translate([0, 40, 0]) translate([0, 6, -W_PL0]) standing_local();
}
else if (part == "plate") {             // both cases on ONE plate, as printed: one print job (175 mm deep, fits 180 x 180)
    lying_printed();
    translate([0, UN_OUT + SILL_END + 5, 0]) standing_printed();
}
else if (part == "printed_pair") {      // for the picture only: both cases as printed, side by side
    color("#9db8b0") translate([-80, 0, 0]) lying_printed();
    color("#d9b27c") translate([80, 0, 0]) standing_printed();
}
else if (part == "one") translate([0, UN_OUT, 0]) one_piece();
else if (part == "one_assembly") one_assembly();
else if (part == "one_asm") one_piece();        // the one piece in the table frame (for measuring)
else if (part == "one_section") difference() { one_assembly(); translate([SECTION_X, -300, -50]) cube([400, 600, 200]); }
else if (part == "one_check") union() {      // must be empty: the phone dummies must not cut into the piece or each other
    intersection() { one_piece(); phone_lying(); }
    intersection() { one_piece(); phone_standing(); }
    intersection() { phone_lying(); phone_standing(); }
}
else if (part == "section")
    difference() { assembly(); translate([SECTION_X, -300, -50]) cube([400, 600, 200]); }
// overlap checks: each must come out empty
else if (part == "check_cases") intersection() { lying_case(); standing_case(); }
else if (part == "check_lying_phone") intersection() { lying_case(); phone_lying(); }
else if (part == "check_standing_phone") intersection() { standing_case(); phone_standing(); }
else if (part == "check_phone_in_other_case") union() {
    intersection() { lying_case(); phone_standing(); }
    intersection() { standing_case(); phone_lying(); }
    intersection() { phone_lying(); phone_standing(); }
}
else if (part == "check_touch") intersection() { lying_case(); translate([0, 0, -0.05]) standing_case(); }
else if (part == "lying_asm") lying_case();         // the cases in the table frame (for measuring)
else if (part == "standing_asm") standing_case();
else if (part == "phone_l") phone_lying();
else if (part == "phone_s") phone_standing();
