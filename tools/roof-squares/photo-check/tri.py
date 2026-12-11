# One window of a spot three ways, at one scale: the aerial photo, the game's roofs before the roof squares, and
# with them (every building's footprint in its roof colour, from above, no light or shade). Under each, the share
# of the houses' roofs that are red-brown in it (the houses read in the photo).
#   python -I tri.py <work dir> <spot> <out.png> [half m] [east m] [north m]   (east/north from the spot)
import json, math, os, sys
from PIL import Image, ImageDraw, ImageFont
Image.MAX_IMAGE_PIXELS = None
SP, name, OUT = sys.argv[1:4]
half = float(sys.argv[4]) if len(sys.argv) > 4 else 150
de = float(sys.argv[5]) if len(sys.argv) > 5 else 0
dn = float(sys.argv[6]) if len(sys.argv) > 6 else 0
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from classify import game_red
THRESH = 0.3
NAMES = {'SalzburgOldTown': 'Salzburg, old town', 'AltenmarktPongau': 'Altenmarkt im Pongau', 'Berlin': 'Berlin-Mitte', 'BerlinZehlendorf': 'Berlin-Zehlendorf',
         'Cologne': 'Cologne, centre', 'CologneRodenkirchen': 'Cologne-Rodenkirchen', 'DresdenAltstadt': 'Dresden, old town', 'DresdenBlasewitz': 'Dresden-Blasewitz',
         'Paris': 'Paris, centre', 'ParisSaintMaur': 'Saint-Maur-des-Fossés (Paris)'}
SIZE = 256 * 2 ** 18
def px(lon, lat):
    r = math.radians(lat)
    return ((lon + 180) / 360 * SIZE, (1 - math.log(math.tan(r) + 1 / math.cos(r)) / math.pi) / 2 * SIZE)
meta = json.load(open(os.path.join(SP, 'aerial', f'{name}.json')))
p = json.load(open(os.path.join(SP, 'acc', 'houses.json')))[name]
aer = json.load(open(os.path.join(SP, 'acc', f'{name}.aerial.json')))
lat, lon = p['at']
mpp = 2 * math.pi * 6378137 / SIZE * math.cos(math.radians(lat))
cx, cy = px(lon, lat)
cx += de / mpp; cy -= dn / mpp
r = half / mpp
P = 560
s = P / (2 * r)
def to_panel(lo, la):
    x, y = px(lo, la)
    return ((x - (cx - r)) * s, (y - (cy - r)) * s)
img = Image.open(os.path.join(SP, 'aerial', f'{name}.jpg')).convert('RGB')
photo = img.crop((int(cx - r - meta['x0']), int(cy - r - meta['y0']), int(cx + r - meta['x0']), int(cy + r - meta['y0']))).resize((P, P), Image.LANCZOS)
GROUND = (222, 219, 210)
def panel(which):
    im = Image.new('RGB', (P, P), GROUND)
    d = ImageDraw.Draw(im)
    for o in p.get('others', []):
        q = [to_panel(*c) for c in o['ring']]
        if all(not (-50 <= x < P + 50 and -50 <= y < P + 50) for x, y in q):
            continue
        d.polygon(q, fill=o['roof'], outline=(120, 118, 112))
    for h in p['houses']:
        q = [to_panel(*c) for c in h['ring']]
        if all(not (-50 <= x < P + 50 and -50 <= y < P + 50) for x, y in q):
            continue
        d.polygon(q, fill=h[which]['roof'], outline=(120, 118, 112))
    return im
before, after = panel('before'), panel('after')
# the houses in the window, read in the photo
inside = []
for h, a in zip(p['houses'], aer):
    x, y = to_panel(*h['mid'])
    if 0 <= x < P and 0 <= y < P and a and a.get('valid', 0) >= 25 and a.get('red') is not None:
        inside.append((h, a))
n = len(inside)
t = sum(a['red'] >= THRESH for h, a in inside)
b = int(sum(game_red([h['before']['roof'] for h, a in inside]))) if n else 0
af = int(sum(game_red([h['after']['roof'] for h, a in inside]))) if n else 0
pct = lambda k: f'{round(100 * k / n)}%' if n else '-'
font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 17)
bold = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 17)
small = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 13)
G = 10
W = 3 * P + 4 * G
out = Image.new('RGB', (W, P + 86), (250, 250, 248))
d = ImageDraw.Draw(out)
for k, (im, title, sub) in enumerate([(photo, f"{NAMES.get(name, name)}: aerial photo", f'red-brown roofs: {pct(t)} of {n} houses'),
                                      (before, 'Game before', f'red-brown roofs: {pct(b)}'),
                                      (after, 'Game with satellite roofs', f'red-brown roofs: {pct(af)}')]):
    X = G + k * (P + G)
    out.paste(im, (X, 34))
    d.text((X, 8), title, fill=(20, 20, 20), font=bold if k == 0 else font)
    d.text((X, P + 40), sub, fill=(20, 20, 20), font=font)
d.text((G, P + 64), f"{NAMES.get(name, name)}: {round(2 * half)} m across. Photo: {meta['credit']}. Game: footprints in their roof colour, from above.", fill=(90, 90, 90), font=small)
out.save(OUT, quality=90)
print(OUT, out.size, f'houses {n}: photo {t}, before {b}, after {af}')
