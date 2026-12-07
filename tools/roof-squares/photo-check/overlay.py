# A window of a spot's aerial photo with the houses' outlines: red where the photo reads red-brown, cyan where not,
# yellow where it can't tell. To check the reading by eye.
#   python -I overlay.py <work dir> <spot> <out.png> [half-size m] [dx m] [dy m]
import json, math, os, sys
from PIL import Image, ImageDraw
Image.MAX_IMAGE_PIXELS = None
SP, name, OUT = sys.argv[1:4]
half = float(sys.argv[4]) if len(sys.argv) > 4 else 120
dx = float(sys.argv[5]) if len(sys.argv) > 5 else 0
dy = float(sys.argv[6]) if len(sys.argv) > 6 else 0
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
cx += dx / mpp - meta['x0']; cy -= dy / mpp + meta['y0']
r = half / mpp
img = Image.open(os.path.join(SP, 'aerial', f'{name}.jpg')).convert('RGB')
crop = img.crop((int(cx - r), int(cy - r), int(cx + r), int(cy + r)))
scale = 2
crop = crop.resize((crop.width * scale, crop.height * scale), Image.LANCZOS)
d = ImageDraw.Draw(crop)
for hs, a in zip(p['houses'], aer):
    pts = [px(lo, la) for lo, la in hs['ring']]
    pts = [((x - meta['x0'] - (cx - r)) * scale, (y - meta['y0'] - (cy - r)) * scale) for x, y in pts]
    if all(not (0 <= x < crop.width and 0 <= y < crop.height) for x, y in pts):
        continue
    if not a or a.get('valid', 0) < 25:
        col = (255, 230, 0)
    else:
        col = (255, 40, 40) if a['red'] >= 0.5 else (0, 230, 255)
    d.line(pts + [pts[0]], fill=col, width=2)
crop.save(OUT)
print(OUT, crop.size)
