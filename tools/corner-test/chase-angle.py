# python3 tools/corner-test/chase-angle.py
# A calculation only, nothing of it is built (see "A different angle" in docs/handoff-corner-phones.md).
# The corner's Table layout as the page models it, and what a third-person (chase) view would be on it:
# how steeply each seat looks at the car and at each glass, where the eye is in the town's own metres now,
# and, for a town that turns with the car and is tilted away from you, where the camera then is, what each
# glass shows and how big the car looks. Last: how much a straight line breaks at the seam when the picture
# is drawn wider than the window gives.
# Desk frame: x right along the seam, y up, z towards you; metres. Numbers of public/corner/index.html.
import math, numpy as np
r, d = math.radians, math.degrees
LEAN = 10.0; W = 0.1448; SP = 0.0666; YF = 0.008; B = 0.004; YB = 0.004; Y0 = YF - 0.003
up = np.array([0, math.cos(r(LEAN)), -math.sin(r(LEAN))])
def seat(dist, upcm):  # the page's eye: S.dist, S.up (above the middle of the standing glass, nominal H .066)
    return np.array([0, 0.004 + 0.033 + upcm/100, dist/100])
def dep(E, P): v = P - E; return d(math.atan2(-v[1], math.hypot(v[0], v[2])))
A = np.array([0, Y0, B + SP/2])                       # the car's place now: middle of the lying phone, on the ground
near = np.array([0, YF, B + SP]); far = np.array([0, YF, B])
sb = up*YB; st = up*(YB + SP)
def look(name, E):
    a = dep(E, A); R = np.linalg.norm(E - A)
    bn, bf, bb, bt = dep(E, near), dep(E, far), dep(E, sb), dep(E, st)
    hfov = 2*d(math.atan(W/2/np.linalg.norm(E - far)))
    print(f"\n== seat: {name}: eye {E[2]*100:.0f} cm from the corner line, {E[1]*100:.1f} cm above the table")
    print(f"   to the car {a:.1f} deg down, {R*100:.1f} cm away; lying glass {bf:.1f}..{bn:.1f} deg ({bn-bf:.1f}), standing glass {bt:.1f}..{bb:.1f} deg ({bb-bt:.1f}); in all {bn-bt:.1f} deg high, {hfov:.1f} deg wide")
    # now: ground in the lying glass, north away from you
    for area in (100,):
        s = area/0.142
        h = (E[1]-Y0)*s; back = (E[2]-A[2])*s
        ahead = ((E[1]-Y0)/math.tan(r(bt)) - (E[2]-A[2]))*s
        towards = (B + SP - A[2] )*s
        print(f"   NOW ({area} m across): the eye is, in town metres, {back:.0f} m back and {h:.0f} m up; seen ahead of the car: {ahead:.0f} m driving away from you, {area/2:.0f} m sideways, {towards:.0f} m towards you")
    return a, R, bn, bf, bt
def chase(E, a, R, bn, bf, bt, margin=2.0, areas=(20, 25, 30, 40)):
    delta = a - bt - margin          # look down on the car by this much, in the town's own terms
    tilt = a - delta                 # the town leans away from you by this much
    print(f"   CHASE, horizon {margin:.0f} deg under the standing glass's top: look down {delta:.1f} deg; the town tilted away by {tilt:.1f} deg")
    for area in areas:
        s = area/W; D = R*s; H = D*math.sin(r(delta)); back = D*math.cos(r(delta))
        gn = H/math.tan(r(delta + (bn - a))); gf = H/math.tan(r(delta - (a - bf)))
        carw = 1.8/s*1000; carh = (4.5*math.sin(r(delta)) + 1.5*math.cos(r(delta)))/s*1000
        print(f"     {area} m across at the car (1:{s:.0f}): camera {back:.0f} m behind, {H:.1f} m up; lying glass shows the street from {back-gn:.0f} m behind the car to {gf-back:.0f} m ahead, the standing glass from there to the horizon; car looks {carw:.0f} x {carh:.0f} mm")
    return delta
for name, E in (("the page's own (30 / 15)", seat(30, 15)), ("lower and farther (40 / 12)", seat(40, 12)), ("higher (30 / 22)", seat(30, 22))):
    a, R, bn, bf, bt = look(name, E)
    chase(E, a, R, bn, bf, bt)
    # the town's up parallel to the standing glass (tilt 10)
    delta = a - LEAN; s = 25/W; D = R*s; H = D*math.sin(r(delta)); topd = delta - (a - bt)
    print(f"   UPRIGHT IN THE STANDING GLASS (tilt {LEAN:.0f}): look down {delta:.1f} deg; at 25 m across camera {D*math.cos(r(delta)):.0f} m behind, {H:.1f} m up; seen ahead of the car {H/math.tan(r(topd)) - D*math.cos(r(delta)):.0f} m, no horizon")

# a wider look than the window gives: the picture drawn for an eye k times as far as yours. How much a straight line breaks at the seam.
E = seat(30, 15)
nL = np.array([0, 1.0, 0]); nS = np.array([0, math.sin(r(LEAN)), math.cos(r(LEAN))])
seam = np.array([0, YF, -YF*math.tan(r(LEAN))])
def kink(k, x0, x1):
    E2 = seam + k*(E - seam)
    P0 = seam + np.array([x0, 0, 0]); P1 = np.array([x1, YF, B + SP])
    n = np.cross(P0 - E2, P1 - E2)               # the plane of sight from the drawing's eye through the line on the lying glass
    d1 = np.cross(n, nL); d2 = np.cross(n, nS)   # the line on each glass
    if d1[2] < 0: d1 = -d1
    if d2[1] < 0: d2 = -d2
    v = P0 - E; v /= np.linalg.norm(v)
    p = lambda u: (u - v*np.dot(u, v))
    a1, a2 = p(d1), p(d2)
    c = np.dot(a1, -a2)/np.linalg.norm(a1)/np.linalg.norm(a2)
    return d(math.acos(max(-1, min(1, c))))
print("\n== a wider look (drawn for an eye k times as far): break of a straight line at the seam, degrees, as you see it")
for k in (1.0, 0.8, 0.67, 0.5, 0.4):
    fov = 2*d(math.atan(math.tan(r(23.6/2))/k))
    print(f"   k {k:.2f} (about {fov:.0f} deg wide): line near the middle {kink(k, 0.01, 0.015):.1f}, a kerb {kink(k, 0.03, 0.045):.1f}, near the edge {kink(k, 0.055, 0.07):.1f}")
