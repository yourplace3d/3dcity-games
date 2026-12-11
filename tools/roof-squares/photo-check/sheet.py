# A sheet of houses from a spot: each one's aerial crop with its outline, the photo's reading (R red-brown, o other,
# ? can't tell, with the red fraction), and the game's roof before and after as two swatches under it.
#   python -I sheet.py <work dir> <spot> <out.png> [count] [seed]
import json, math, os, random, sys
from PIL import Image, ImageDraw
Image.MAX_IMAGE_PIXELS = None
SP, name, OUT = sys.argv[1:4]
N = int(sys.argv[4]) if len(sys.argv) > 4 else 48
seed = int(sys.argv[5]) if len(sys.argv) > 5 else 1
SIZE = 256 * 2 ** 18
def px(lon, lat):
    r = math.radians(lat)
    return ((lon + 180) / 360 * SIZE, (1 - math.log(math.tan(r) + 1 / math.cos(r)) / math.pi) / 2 * SIZE)
meta = json.load(open(os.path.join(SP, 'aerial', f'{name}.json')))
p = json.load(open(os.path.join(SP, 'acc', 'houses.json')))[name]
aer = json.load(open(os.path.join(SP, 'acc', f'{name}.aerial.json')))
img = Image.open(os.path.join(SP, 'aerial', f'{name}.jpg')).convert('RGB')
idx = list(range(len(p['houses'])))
# FILTER=red: only houses the photo reads red-brown (30 % or more); FILTER=other: only the rest
flt = os.environ.get('FILTER')
if flt:
    idx = [i for i in idx if aer[i] and aer[i].get('valid', 0) >= 25 and ((aer[i]['red'] >= 0.3) == (flt == 'red'))]
random.Random(seed).shuffle(idx)
idx = idx[:N]
C = 150
cols = 8
rows = math.ceil(len(idx) / cols)
sheet = Image.new('RGB', (cols * C, rows * (C + 34)), (30, 30, 30))
d = ImageDraw.Draw(sheet)
for k, i in enumerate(idx):
    hs, a = p['houses'][i], aer[i]
    pts = [px(lo, la) for lo, la in hs['ring']]
    pts = [(x - meta['x0'], y - meta['y0']) for x, y in pts]
    xs = [q[0] for q in pts]; ys = [q[1] for q in pts]
    cx, cy = (min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2
    r = max(max(xs) - min(xs), max(ys) - min(ys)) / 2 + 12
    crop = img.crop((int(cx - r), int(cy - r), int(cx + r), int(cy + r))).resize((C, C), Image.LANCZOS)
    s = C / (2 * int(r))
    cd = ImageDraw.Draw(crop)
    q = [((x - (int(cx - r))) * s, (y - (int(cy - r))) * s) for x, y in pts]
    tag = '?'
    col = (255, 230, 0)
    if a and a.get('valid', 0) >= 25:
        tag = ('R' if a['red'] >= 0.5 else 'o') + f" {a['red']:.2f}"
        col = (255, 40, 40) if a['red'] >= 0.5 else (0, 230, 255)
    cd.line(q + [q[0]], fill=col, width=1)
    X, Y = (k % cols) * C, (k // cols) * (C + 34)
    sheet.paste(crop, (X, Y))
    d.text((X + 3, Y + C + 2), f'{tag} {hs["area"]}m2', fill=(255, 255, 255))
    d.rectangle((X + 3, Y + C + 16, X + 70, Y + C + 31), fill=hs['before']['roof'])
    d.rectangle((X + 78, Y + C + 16, X + 145, Y + C + 31), fill=hs['after']['roof'])
sheet.save(OUT)
print(OUT, sheet.size)
