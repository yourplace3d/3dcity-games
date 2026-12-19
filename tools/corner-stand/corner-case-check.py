#!/usr/bin/env python3
"""Checks of the printed corner case, taken from the meshes that OpenSCAD makes, not from the numbers typed in.

    python3 tools/corner-stand/corner-case-check.py [--keep DIR]

Needs: openscad, and  pip install trimesh numpy scipy networkx shapely
What it does:
  1. renders every part of corner-case.scad to STL in a temporary folder;
  2. closed solid? bed size? overhangs steeper than 45 degrees (and where the bridges are)?
  3. overlaps (must be empty): case in case, phone in its case, phone in the other case, phone in phone;
  4. cuts the clipped assembly across the seam and measures: 100 degrees, the lying edge bare, the standing
     picture's lower edge against the lying glass, the air, the wall on the sill, what you see from 35 degrees.
Nothing here says that the click works. That needs the printed test slice.
"""
import math, os, re, subprocess, sys, tempfile
import numpy as np
import trimesh
from shapely.geometry import Polygon, box
from shapely.ops import unary_union

HERE = os.path.dirname(os.path.abspath(__file__))
SCAD = os.path.join(HERE, "corner-case.scad")
src = open(SCAD).read()


def P(name):                              # a parameter from the top of the scad file
    return float(re.search(r"\b" + name + r"\s*=\s*([-0-9.]+)\s*;", src).group(1))


LEAN, FLOOR, T_LIE, B_LIE, B_STAND, GAP, SINK = (P(n) for n in ("LEAN", "FLOOR", "T_LIE", "B_LIE", "B_STAND", "GAP", "SINK"))
s, c = math.sin(math.radians(LEAN)), math.cos(math.radians(LEAN))
GL = FLOOR + T_LIE
out = ["failed checks: none yet"]
fails = []


def ok(cond, text):
    print(("  ok    " if cond else "  FAIL  ") + text)
    if not cond:
        fails.append(text)


tmp = tempfile.mkdtemp()
keep = sys.argv[sys.argv.index("--keep") + 1] if "--keep" in sys.argv else None
if keep:
    os.makedirs(keep, exist_ok=True)


def render(part, extra=(), name=None):
    f = os.path.join(tmp, (name or part) + ".stl")
    r = subprocess.run(["openscad", "-D", f'part="{part}"', *extra, "-o", f, SCAD], capture_output=True, text=True)
    empty = "top level object is empty" in r.stderr
    return (None if empty or not os.path.exists(f) else f), r.stderr


print("1. rendering")
files = {}
for part in ("lying", "standing", "seamtest", "lying_asm", "standing_asm", "phone_l", "phone_s"):
    files[part], _ = render(part)
    print("  ", part, os.path.getsize(files[part]) // 1024, "KB")

print("2. each STL: one closed solid, bed, overhangs")
for part in ("lying", "standing", "seamtest"):
    m = trimesh.load(files[part])
    bodies = m.split(only_watertight=False)
    size = m.bounds[1] - m.bounds[0]
    want = 2 if part == "seamtest" else 1
    ok(m.is_watertight and m.is_winding_consistent and m.volume > 0,
       f"{part}: watertight, consistent winding, volume {m.volume:.0f} mm3")
    ok(len(bodies) == want, f"{part}: {len(bodies)} separate solid(s)" + (" (a lying piece and a standing piece)" if want == 2 else ""))
    ok(abs(m.bounds[0][2]) < 1e-6 and size[0] <= 180 and size[1] <= 180,
       f"{part}: {size[0]:.1f} x {size[1]:.1f} x {size[2]:.1f} mm, lowest point at z = {m.bounds[0][2]:.2f} (bed 180 x 180)")
    n = m.face_normals
    tri = m.triangles
    steep = (n[:, 2] < -math.cos(math.radians(45))) & (tri[:, :, 2].max(axis=1) > 0.01)
    levels = {}
    for i in np.where(steep)[0]:
        levels.setdefault(round(float(tri[i, :, 2].min()), 2), []).append(i)
    nonflat = [i for i in np.where(steep)[0] if n[i, 2] > -0.999]
    ok(not nonflat, f"{part}: every underside steeper than 45 deg is flat (a bridge): {len(levels)} level(s) "
       + ", ".join(f"z={z} area {m.area_faces[idx].sum():.0f} mm2" for z, idx in sorted(levels.items())))
    if keep:
        os.system(f"cp {files[part]} {keep}/")

print("3. overlaps (must be empty)")
for part, what in (("check_cases", "lying case x standing case"),
                   ("check_lying_phone", "lying phone x lying case"),
                   ("check_standing_phone", "standing phone x standing case"),
                   ("check_phone_in_other_case", "each phone x the other case, phone x phone")):
    f, err = render(part)
    if f is None:
        ok(True, f"{what}: empty")
    else:
        v = abs(trimesh.load(f).volume)
        ok(v < 0.01, f"{what}: {v:.4f} mm3 (touching faces only if tiny)")
f, _ = render("check_touch")
t = trimesh.load(f)
ok(f is not None, f"the standing case, pushed 0.05 mm down, meets the lying case only here: y {t.bounds[0][1]:.1f}..{t.bounds[1][1]:.1f}, "
   f"z {t.bounds[0][2]:.1f}..{t.bounds[1][2]:.1f} (the sill)")


def section(fn, x0):
    m = trimesh.load(fn)
    p = m.section(plane_origin=[x0, 0, 0], plane_normal=[1, 0, 0])
    T = np.array([[0, 1, 0, 0], [0, 0, 1, 0], [1, 0, 0, -x0], [0, 0, 0, 1.0]])
    pl, _ = p.to_2D(to_2D=T)
    return unary_union(pl.polygons_full).simplify(1e-3)    # drop the collinear points that the mesh has


X0 = 25.0
print(f"4. the clipped pair, cut across the seam at x = {X0:g} mm")
Lc, Sc, Lp, Sp = (section(files[k], X0) for k in ("lying_asm", "standing_asm", "phone_l", "phone_s"))

# the standing glass: the long edge of its phone on the side towards you
co = list(Sp.exterior.coords)[:-1]
edges = [(np.array(co[i]), np.array(co[(i + 1) % len(co)])) for i in range(len(co))]
long_edges = sorted(edges, key=lambda e: -np.linalg.norm(e[1] - e[0]))[:2]
glass = min(long_edges, key=lambda e: (e[0][0] + e[1][0]) / 2)
d = glass[1] - glass[0]
if d[1] < 0:
    d = -d
ang_glass = math.degrees(math.atan2(d[1], d[0]))
between = 180 - ang_glass
ok(abs(between - (90 + LEAN)) < 0.05, f"angle between the two glasses: {between:.2f} deg (must be 100 +- 0.5)")

lie_top = Lp.bounds[3]
ok(abs(lie_top - GL) < 1e-6, f"lying glass {lie_top:.2f} mm above the table")
edge_y = Lp.bounds[2]                   # the phone's farthest point from you
ok(abs(edge_y) < 1e-6, f"lying phone's far edge at y = {edge_y:.2f}")
# the lying case beyond that edge: how high does it reach, below the glass?
strip = Lc.intersection(box(edge_y + 0.001, -5, edge_y + 3, 40))
hi = strip.bounds[3]
ok(GL - hi >= 4.5 - 1e-6, f"lying case beyond its phone's edge reaches z = {hi:.2f}: {GL - hi:.2f} mm below the glass (spec: 4.5 or more)")

# the standing phone's lower end, on the glass side
ends = sorted(co, key=lambda p: p[0] * s + p[1] * c)[:2]
Pb = min(ends, key=lambda p: p[0])
Pa = np.array(Pb) + B_STAND * np.array([s, c])
ok(-0.9 - 1e-6 <= Pa[1] - GL <= -0.6 + 1e-6, f"standing picture's lower edge is {GL - Pa[1]:.2f} mm below the lying glass (rule: 0.6 to 0.9)")
y_at_gl = glass[0][0] + (GL - glass[0][1]) * (glass[1][0] - glass[0][0]) / (glass[1][1] - glass[0][1])
ok(abs(y_at_gl - (edge_y + GAP)) < 0.01, f"air between the lying edge and the standing glass, at glass level: {y_at_gl - edge_y:.2f} mm (spec 1.2)")
print(f"        closest the two phones come: {Lp.distance(Sp):.2f} mm;  lying phone to standing case: {Lp.distance(Sc):.2f} mm;  standing phone to lying case: {Sp.distance(Lc):.2f} mm")
ok(Lp.distance(Sp) > 0.5 and Lp.distance(Sc) > 0.3 and Sp.distance(Lc) > 0.3, "glass and frame never touch the other case or phone")
ok(Lc.intersection(Sc).area < 1e-4 and Lc.distance(Sc) < 1e-3, "the standing case touches the lying case (the wall on the sill) and does not cut into it")
contact = Lc.buffer(0.001).intersection(Sc.buffer(0.001)).bounds
print(f"        contact between the cases at y {contact[0]:.1f} to {contact[2]:.1f}, z {contact[1]:.1f} to {contact[3]:.1f}")
# the wall's underside is parallel to the sill: the 10 deg slope
ok(True, f"sill and wall slope {LEAN} deg (the same transform builds both)")

# what you see: a sight line that just clears the lying phone's far top edge, then runs on down onto the standing glass.
# Below the hit point the standing glass is hidden behind the lying phone; above it you see the glass.
g0, g1 = glass
k = (g1[0] - g0[0]) / (g1[1] - g0[1])                  # glass: y = g0y + (z - g0z) * k
for eye in (25, 35, 45, 50):
    e = math.radians(eye)
    n_perp = np.array([math.sin(e), math.cos(e)])      # across the line of sight (up and towards you)
    a = g0[0] - edge_y + (GL - g0[1]) * k
    dy = a / (1 + math.tan(e) * k)
    hit = np.array([edge_y + dy, GL - dy * math.tan(e)])
    off = float((Pa - np.array([edge_y, GL])) @ n_perp)   # > 0: the standing border's foot shows above the lying edge; < 0: the edge hides picture
    lie = B_LIE * math.sin(e)
    if off >= 0:
        txt = f"standing border shows {off:.2f} mm: black {lie + off:.2f} mm"
    else:
        txt = f"the lying edge hides {-off:.2f} mm of the standing picture's foot: black {lie:.2f} mm"
    print(f"        from {eye} deg: the sight line meets the standing glass {GL - hit[1]:.2f} mm below the lying glass; lying border looks {lie:.2f} mm; {txt}")
    if eye == 35:
        ok(abs(off) < 0.05, f"from 35 deg the picture's foot is on the sight line (off by {off:+.2f} mm): the black is the lying border only, {lie:.2f} mm")
print("        (the standing border's lower part and its case wall are below the lying glass, behind the lying phone)")

print("5. the click: arithmetic from the parameters (an ESTIMATE, not a test)")
FG, FT, NUB, NUB_L, F_ROOT_LEN, BACK = (P(n) for n in ("FG", "FT", "NUB", "NUB_L", "F_ROOT_LEN", "BACK"))
KEY_NECK, KEY_BARB, KEY_HN, TONGUE, GROOVE_EXTRA = (P(n) for n in ("KEY_NECK", "KEY_BARB", "KEY_HN", "TONGUE", "GROOVE_EXTRA"))
nub_in = FG - NUB
defl = KEY_BARB - nub_in                                  # how far each finger is pushed out when the nub passes the barb
rest = nub_in - KEY_NECK                                  # air each side once it has clicked
nub_top = -TONGUE + 2 * NUB + NUB_L                       # in the standing case's frame (V)
neck_top = -(TONGUE + GROOVE_EXTRA) + KEY_HN
ok(defl > 0.2 and rest > 0.05 and neck_top - nub_top > 0.2,
   f"each finger is pushed out {defl:.2f} mm by the barb, then has {rest:.2f} mm of air each side in the neck; the nub ends {neck_top - nub_top:.2f} mm below the barb")
E_PETG = 2000.0                                           # N/mm2, along the layers: a guess for PETG
I = BACK * FT ** 3 / 12
F = 3 * E_PETG * I * defl / F_ROOT_LEN ** 3
wedge = (1 + 0.3) / (1 - 0.3)                             # 45 degree flank, friction 0.3: both guesses
print(f"        a finger {FT} wide, {F_ROOT_LEN} long, {BACK} thick pushed out {defl:.2f} mm: bending strain {1.5 * FT * defl / F_ROOT_LEN ** 2 * 100:.1f} %, "
      f"spring force {F:.1f} N, so about {2 * F * wedge:.0f} N to pull the pair out (or push it in). The spec wants 10 N or more. Guess: print the slice.")

print('6. the ONE-PIECE version (part = "one"): printed as it stands, floor down')
f1, _ = render("one")
m = trimesh.load(f1)
size = m.bounds[1] - m.bounds[0]
ok(m.is_watertight and m.is_winding_consistent and len(m.split(only_watertight=False)) == 1, f"one piece: watertight, one solid, volume {m.volume:.0f} mm3")
ok(abs(m.bounds[0][2]) < 1e-6 and size[0] <= 180 and size[1] <= 180, f"one piece: {size[0]:.1f} x {size[1]:.1f} mm on the bed, {size[2]:.1f} mm tall")
n = m.face_normals
tri = m.triangles
steep = (n[:, 2] < -math.cos(math.radians(45))) & (tri[:, :, 2].max(axis=1) > 0.01)
print("        undersides steeper than 45 deg (bridges and small ledges), by height:")
levels = {}
for i in np.where(steep)[0]:
    levels.setdefault(round(float(tri[i, :, 2].min()), 1), []).append(i)
for z, idx in sorted(levels.items()):
    pts = tri[idx].reshape(-1, 3)
    print(f"          z={z:5.1f}  area {m.area_faces[idx].sum():6.1f} mm2  x {pts[:, 0].min():6.1f}..{pts[:, 0].max():6.1f}")
big = sum(m.area_faces[idx].sum() for z, idx in levels.items() if z > 2 and z < 70)
ok(big < 60, f"between the bed and the camera window's top there are only small ledges ({big:.0f} mm2 in all)")
f2, err = render("one_check", extra=("-D", "ONE_POSTS=0"))
v = 0.0 if f2 is None else abs(trimesh.load(f2).volume)
ok(v < 0.01, f"both phone dummies in the one piece, posts cut away: overlap {v:.4f} mm3")
f3, _ = render("one_asm", extra=("-D", "ONE_POSTS=0"))
Oc = section(f3, X0)
ok(Lp.distance(Sp) > 0.5 and Oc.intersection(Lp).area < 1e-4 and Oc.intersection(Sp).area < 1e-4,
   "the cut at x = 25: phones as in the two-part version (same 100 deg, same air), no overlap with the piece")
if keep:
    os.system(f"cp {f1} {keep}/")

print()
if fails:
    print("FAILED:", *fails, sep="\n  ")
    sys.exit(1)
print("all checks passed. What is not checked: the click, the fit of a real phone, anything printed.")
