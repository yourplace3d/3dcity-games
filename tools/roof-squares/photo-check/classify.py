# Each house's roof as the aerial photo shows it, against the game's roof before and after the roof squares.
#   python -I classify.py <work dir> [spot ...]
# Writes acc/<spot>.houses.json (per house: aerial red fraction, valid pixels, median colour) and prints a summary.
import json, math, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

SP = sys.argv[1]
Z = 18
SIZE = 256 * 2 ** Z
Image.MAX_IMAGE_PIXELS = None

def px(lon, lat):
    r = math.radians(lat)
    return ((lon + 180) / 360 * SIZE, (1 - math.log(math.tan(r) + 1 / math.cos(r)) / math.pi) / 2 * SIZE)

def hsv(rgb):
    """rgb: (..., 3) floats 0..1 -> h in degrees, s, v"""
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    mx = np.max(rgb, axis=-1)
    mn = np.min(rgb, axis=-1)
    d = mx - mn
    h = np.zeros_like(mx)
    m = d > 1e-6
    rm = m & (mx == r)
    gm = m & (mx == g) & ~rm
    bm = m & ~rm & ~gm
    h[rm] = (60 * ((g[rm] - b[rm]) / d[rm])) % 360
    h[gm] = 60 * ((b[gm] - r[gm]) / d[gm]) + 120
    h[bm] = 60 * ((r[bm] - g[bm]) / d[bm]) + 240
    s = np.where(mx > 1e-6, d / np.maximum(mx, 1e-6), 0)
    return h, s, mx

# a roof pixel is red-brown: red at least 15 % above green and 30 % above blue (sRGB), as the bake's rule on the
# satellite's reflectance; read only where lit enough to tell (not deep shadow) and not green (a tree, a lawn)
def red_mask(h, s, v, rgb=None):
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    return (r > 1.15 * g) & (r > 1.3 * b)
def valid_mask(h, s, v, rgb=None):
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    green = (g > r) & (g > 1.05 * b)
    return ~green & (v >= 0.18)

def loose_mask(h, s, v):
    hh = np.where(h > 180, h - 360, h)
    return (hh >= -45) & (hh <= 30) & (s >= 0.15) & (v >= 0.18)

def game_red(hexs):
    c = np.array([[int(x[1:3], 16), int(x[3:5], 16), int(x[5:7], 16)] for x in hexs], dtype=float) / 255
    h, s, v = hsv(c)
    light = (np.max(c, axis=-1) + np.min(c, axis=-1)) / 2
    return red_mask(h, s, v, c) & (light <= 0.72)

ERODE = 2  # pixels (0.7-0.8 m) taken off the outline: the eaves, a wall leaning out, a misfit of a metre

def run(name):
    meta = json.load(open(os.path.join(SP, 'aerial', f'{name}.json')))
    img = np.asarray(Image.open(os.path.join(SP, 'aerial', f'{name}.jpg')).convert('RGB'), dtype=np.float32) / 255
    H, W = img.shape[:2]
    p = json.load(open(os.path.join(SP, 'acc', 'houses.json')))[name]
    out = []
    for hs in p['houses']:
        pts = [px(lon, lat) for lon, lat in hs['ring']]
        pts = [(x - meta['x0'], y - meta['y0']) for x, y in pts]
        xs = [q[0] for q in pts]; ys = [q[1] for q in pts]
        x0, y0 = max(0, int(min(xs)) - 2), max(0, int(min(ys)) - 2)
        x1, y1 = min(W, int(max(xs)) + 3), min(H, int(max(ys)) + 3)
        if x1 - x0 < 3 or y1 - y0 < 3:
            out.append(None); continue
        m = Image.new('L', (x1 - x0, y1 - y0), 0)
        ImageDraw.Draw(m).polygon([(x - x0, y - y0) for x, y in pts], fill=255)
        if ERODE:
            m = m.filter(ImageFilter.MinFilter(2 * ERODE + 1))
        mask = np.asarray(m) > 127
        pix = img[y0:y1, x0:x1][mask]
        if len(pix) < 15:
            out.append({'n': int(len(pix)), 'valid': 0}); continue
        h, s, v = hsv(pix)
        val = valid_mask(h, s, v, pix)
        red = red_mask(h, s, v, pix) & val
        loose = loose_mask(h, s, v) & val
        nv = int(val.sum())
        med = np.median(pix[val], axis=0) if nv else np.median(pix, axis=0)
        out.append({'n': int(len(pix)), 'valid': nv, 'red': float(red.sum() / nv) if nv else None, 'loose': float(loose.sum() / nv) if nv else None,
                    'median': '#%02x%02x%02x' % tuple(int(round(c * 255)) for c in med)})
    json.dump(out, open(os.path.join(SP, 'acc', f'{name}.aerial.json'), 'w'))
    return out

if __name__ == '__main__':
    names = sys.argv[2:] or list(json.load(open(os.path.join(SP, 'acc', 'houses.json'))).keys())
    for n in names:
        if not os.path.exists(os.path.join(SP, 'aerial', f'{n}.jpg')):
            print(n, 'no photo yet'); continue
        o = run(n)
        ok = [x for x in o if x and x.get('valid', 0) >= 25]
        reds = [x for x in ok if x['red'] >= 0.5]
        print(f'{n}: {len(o)} houses, {len(ok)} read, red-brown {len(reds)} ({100 * len(reds) / max(1, len(ok)):.0f}%)', flush=True)
