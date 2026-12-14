#!/usr/bin/env python3
"""The lap seam of the printed corner case, cut across the seam: writes seam.svg.

    python3 tools/corner-stand/seam-figure.py [seam.svg]

All measures in millimetres. u runs away from you, h up from the table. The numbers at the top are
the ones in CASE-SPEC.md; change them here and the drawing follows.
"""
import math
import sys

LEAN = 10.0      # the standing phone leans back this much (100° between the glasses)
FLOOR = 5.5      # the lying case's floor (buries the camera bump)
T_LIE = 8.25     # iPhone 16 Pro, thickness
B_LIE = 2.45     # its picture's edge to the outside of its frame
T_STAND = 8.75   # the standing phone's thickness (17 Pro; measure the 18 Pro)
B_STAND = 2.65   # its picture's edge to the outside of its frame (measure)
GAP = 1.2        # air between the lying phone's far edge and the standing glass, at glass level
WALL = 2.0       # the standing case's wall under its phone
BACK = 2.5       # the standing case's back plate
TONGUE = 5.0     # how far the back plate goes on down, into the groove
PLAY = 0.25      # clearance of the tongue in the groove
EYE = 35.0       # where you sit: degrees above the table, seen from the seam
SINK = 0.75      # the standing picture's lower edge sits this far below the lying glass, along the glass (0.6 to 0.9 allowed)

s, c = math.sin(math.radians(LEAN)), math.cos(math.radians(LEAN))
U = (s, c)       # up the standing glass
N = (c, -s)      # out of the standing phone's back
GL = FLOOR + T_LIE


def add(p, k, v):
    return (p[0] + k * v[0], p[1] + k * v[1])


Pa = (GAP - SINK * s, GL - SINK * c)   # the standing picture's lower edge: SINK below the lying glass, on the same glass plane
Pb = add(Pa, -B_STAND, U)         # the standing phone's lower edge
Pw = add(Pb, -WALL, U)            # under the standing case's wall: it rests on the sill here


def sill(u):                      # the sill's top, parallel to the wall's underside
    return Pw[1] - (u - Pw[0]) * s / c


# ---------- drawing ----------
S = 26                            # pixels per millimetre
U0, U1, H0, H1 = -25.0, 30.0, -2.6, 34.5
W, H = (U1 - U0) * S, (H1 - H0) * S


def X(p):
    return f"{(p[0] - U0) * S:.1f},{(H1 - p[1]) * S:.1f}"


def poly(pts, fill, stroke="#10201c", sw=1.5, extra=""):
    return f'<polygon points="{" ".join(X(p) for p in pts)}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}" stroke-linejoin="round" {extra}/>'


def line(a, b, stroke, sw, extra=""):
    (x1, y1), (x2, y2) = [tuple(map(float, X(p).split(","))) for p in (a, b)]
    return f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{stroke}" stroke-width="{sw}" {extra}/>'


def text(p, t, size=17, anchor="start", weight="400", fill="#10201c"):
    x, y = map(float, X(p).split(","))
    rows = t.split("\n")
    out = [f'<text x="{x}" y="{y}" font-size="{size}" text-anchor="{anchor}" font-weight="{weight}" fill="{fill}">']
    for i, r in enumerate(rows):
        out.append(f'<tspan x="{x}" dy="{0 if i == 0 else size * 1.25}">{r}</tspan>')
    out.append("</text>")
    return "".join(out)


def lead(a, b, col="#10201c"):    # a thin line from a label to what it names
    return line(a, b, col, 1.2) + f'<circle cx="{X(b).split(",")[0]}" cy="{X(b).split(",")[1]}" r="3.5" fill="{col}"/>'


CASE_L, CASE_S, BODY, PICT, DEAD = "#9db8b0", "#d9b27c", "#2b3433", "#2fd0a5", "#e2483d"
o = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W:.0f} {H:.0f}" width="{W:.0f}" height="{H:.0f}" font-family="Helvetica, Arial, sans-serif">',
     f'<rect width="{W:.0f}" height="{H:.0f}" fill="#fff"/>']

# the table
o.append(f'<rect x="0" y="{(H1 - 0) * S:.1f}" width="{W:.0f}" height="{(0 - H0) * S:.1f}" fill="#ece7df"/>')
o.append(line((U0, 0), (U1, 0), "#10201c", 1.5))

# the lying case: floor, the low wall behind the phone, the sill with its groove
g1, g2 = T_STAND - PLAY, T_STAND + BACK + PLAY        # the groove's two sides, along N from Pw
Gf, Gb = add(Pw, g1, N), add(Pw, g2, N)
depth = TONGUE + 0.3
end = Gb[0] + 3.5
lying_case = [(U0, 0), (end, 0), (end, sill(end)), Gb, add(Gb, -depth, U), add(Gf, -depth, U), Gf,
              (0, sill(0)), (0, FLOOR), (U0, FLOOR)]
o.append(poly(lying_case, CASE_L))

# the standing case: the wall under the phone, the back plate, the tongue
top = 24.5
A0 = add(Pb, 0.4, N)
stand_case = [A0, add(A0, -WALL, U), add(Pw, T_STAND, N), add(add(Pw, T_STAND, N), -TONGUE, U),
              add(add(Pw, T_STAND + BACK, N), -TONGUE, U), add(add(Pb, T_STAND + BACK, N), top, U),
              add(add(Pb, T_STAND, N), top, U), add(Pb, T_STAND, N)]
o.append(poly(stand_case, CASE_S))

# the phones
o.append(poly([(U0, FLOOR), (-1.0, FLOOR), (0, FLOOR + 1.0), (0, GL - 1.0), (-1.0, GL), (U0, GL)], BODY))
r = 1.0
o.append(poly([add(Pb, r, N), add(add(Pb, T_STAND - r, N), 0, U), add(add(Pb, T_STAND, N), r, U),
               add(add(Pb, T_STAND, N), top, U), add(Pb, top, U), add(Pb, r, U)], BODY))

# the pictures (green) and the black borders (red where you see one, grey where it is hidden)
o.append(line((U0, GL), (-B_LIE, GL), PICT, 7))
o.append(line((-B_LIE, GL), (0, GL), DEAD, 7))
o.append(line(Pa, add(Pb, top, U), PICT, 7))
# the sight line over the lying edge meets the standing glass below the lying glass; the border below that point is hidden
t = math.tan(math.radians(EYE))
dg = GAP * t / (1 + t * s / c)                        # how far BELOW the lying glass it meets the standing glass
hit = (GAP - dg * s / c, GL - dg)
hs = ((hit[0] - Pb[0]) * U[0] + (hit[1] - Pb[1]) * U[1])   # along the glass from the phone's lower edge
if hs < B_STAND:
    o.append(line(Pb, add(Pb, max(hs, 0), U), "#8a9391", 7))
    o.append(line(add(Pb, max(hs, 0), U), Pa, DEAD, 7))
else:
    o.append(line(Pb, Pa, "#8a9391", 7))

# your line of sight over the lying phone's far edge
far = (U0 + 1.0, GL + (0 - (U0 + 1.0)) * t)
o.append(line(far, hit, "#3b62d6", 2, 'stroke-dasharray="9 6"'))
o.append(text(add(far, 2.0, (1, 0.25)), f"your line of sight, {EYE:.0f}° above the table", 17, fill="#3b62d6", weight="700"))

# words
o.append(text((U0 + 0.8, FLOOR + 1.3), "lying phone", 18, fill="#fff", weight="700"))
o.append(text(add(add(Pb, 4.4, N), 19.0, U), "standing", 18, fill="#fff", weight="700", anchor="middle"))
o.append(text(add(add(Pb, 4.4, N), 17.9, U), "phone", 18, fill="#fff", weight="700", anchor="middle"))
o.append(text((U0 + 0.8, 2.2), "lying case", 16))
o.append(lead((18.0, 21.2), add(add(Pb, T_STAND + BACK / 2, N), 12.0, U)))
o.append(text((18.3, 21.0), "standing case", 16))

o.append(lead((-13.2, GL + 2.3), (-B_LIE / 2, GL + 0.25)))
o.append(text((U0 + 0.8, GL + 4.4), f"1  the only black you see:\nthe lying phone's own border, {B_LIE} mm\n(from your seat it looks like {B_LIE * math.sin(math.radians(EYE)):.1f} mm)", 16, weight="700", fill=DEAD))

o.append(lead((-2.4, GL + 15.6), add(Pa, 0.5, U)))
o.append(text((-8.4, GL + 17.4), f"2  the standing picture starts {SINK} mm\nbelow the lying glass: on the sight line", 16, weight="700", fill="#0e8a69"))

o.append(lead((-4.6, GL + 9.6), (GAP * 0.45, GL - 0.5)))
o.append(text((-10.4, GL + 11.4), f"3  {GAP} mm of air:\nno wall, no lip", 16, weight="700"))

o.append(lead((-6.3, 10.6), add(Pb, B_STAND * 0.45, U), "#fff"))
o.append(text((U0 + 0.8, 11.4), "4  the standing phone's border and its\ncase wall lie below the lying glass: hidden", 16, weight="700", fill="#fff"))

o.append(lead((18.0, 9.4), add(Pw, 5.0, N)))
o.append(text((18.3, 10.6), "5  the standing case's\nwall rests on the sill", 16, weight="700"))

o.append(lead((18.0, 4.2), add(add(Pw, T_STAND + BACK / 2, N), -TONGUE * 0.6, U)))
o.append(text((18.3, 4.6), "6  tongue in groove,\nwith the click", 16, weight="700"))

o.append(text((U0 + 0.8, H0 + 0.8), f"Cut across the seam, {S / 3.78:.0f} times life size. Green: picture. Red: black you see. Grey: black that is hidden (from your seat). {90 + LEAN:.0f}° between the glasses.", 15, fill="#444"))
o.append("</svg>")

out = sys.argv[1] if len(sys.argv) > 1 else "seam.svg"
with open(out, "w") as f:
    f.write("\n".join(o))
print(out, f"{W:.0f}x{H:.0f}",
      f"glass {GL} mm above the table; standing phone's lower edge {Pb[0]:.2f} mm behind the lying phone;",
      f"sill {sill(0):.2f} to {sill(end):.2f} mm high; groove floor {add(Gf, -depth, U)[1]:.2f} mm;",
      f"sight line meets the standing glass {dg:.2f} mm below the lying glass")
