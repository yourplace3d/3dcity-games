# The 300 m window with the most houses read in the photo, as metres east and north of the spot.
#   python -I densest.py <work dir> <spot> [half m]
import json, math, os, sys
SP, name = sys.argv[1], sys.argv[2]
half = float(sys.argv[3]) if len(sys.argv) > 3 else 150
p = json.load(open(os.path.join(SP, 'acc', 'houses.json')))[name]
aer = json.load(open(os.path.join(SP, 'acc', f'{name}.aerial.json')))
lat, lon = p['at']
pts = [((h['mid'][0] - lon) * 111320 * math.cos(math.radians(lat)), (h['mid'][1] - lat) * 111320) for h, a in zip(p['houses'], aer) if a and a.get('valid', 0) >= 25]
best = None
for e in range(-600, 601, 50):
    for n in range(-600, 601, 50):
        k = sum(1 for x, y in pts if abs(x - e) < half and abs(y - n) < half)
        if best is None or k > best[0]:
            best = (k, e, n)
print(best[1], best[2], best[0])
