# The game's roofs before and after the roof squares against the aerial photo, per spot and per square of about
# 200 m (the roof squares' own cells). A house reads red-brown in the photo where 30 % or more of its lit roof
# pixels are (THRESH); the game's roof is red-brown by the same rule on its colour.
#   python -I compare.py <work dir> [threshold]
import json, os, sys
import numpy as np
SP = sys.argv[1]
THRESH = float(sys.argv[2]) if len(sys.argv) > 2 else 0.3
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from classify import game_red

def lab_l(hexs):
    c = np.array([[int(x[1:3], 16), int(x[3:5], 16), int(x[5:7], 16)] for x in hexs], dtype=float) / 255
    lin = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    y = lin @ np.array([0.2126, 0.7152, 0.0722])
    f = np.where(y > 216 / 24389, np.cbrt(y), (24389 / 27 * y + 16) / 116)
    return 116 * f - 16

houses = json.load(open(os.path.join(SP, 'acc', 'houses.json')))
rows = {}
for name, p in houses.items():
    f = os.path.join(SP, 'acc', f'{name}.aerial.json')
    if not os.path.exists(f):
        continue
    aer = json.load(open(f))
    hs = [(h, a) for h, a in zip(p['houses'], aer) if a and a.get('valid', 0) >= 25 and a.get('red') is not None]
    truth = np.array([a['red'] >= THRESH for h, a in hs])
    # the photo's share as a range: strict (the bake's rule, THRESH of the roof) to loose (red-family with brown and burgundy, 20 %)
    loose = np.array([a['loose'] >= 0.2 or a['red'] >= THRESH for h, a in hs])
    before = game_red([h['before']['roof'] for h, a in hs])
    after = game_red([h['after']['roof'] for h, a in hs])
    changed = np.array([h['before']['roof'] != h['after']['roof'] for h, a in hs])
    sat = np.array([h['after']['house'] and h['est'] is not None for h, a in hs])
    pitched_before = np.array([h['before']['pitched'] for h, a in hs])
    # per cell
    cells = {}
    for k, (h, a) in enumerate(hs):
        c = cells.setdefault(tuple(h['cell']), {'n': 0, 't': 0, 'l': 0, 'b': 0, 'a': 0, 'est': h['est']['share'] if h['est'] else None})
        c['n'] += 1; c['t'] += truth[k]; c['l'] += loose[k]; c['b'] += before[k]; c['a'] += after[k]
    big = [c for c in cells.values() if c['n'] >= 5]
    w = np.array([c['n'] for c in big], dtype=float)
    t = np.array([c['t'] / c['n'] for c in big]); tl = np.array([c['l'] / c['n'] for c in big]); b = np.array([c['b'] / c['n'] for c in big]); a_ = np.array([c['a'] / c['n'] for c in big])
    # how far the game's share is from the photo's range (none inside it), per square, weighted by its houses
    off = lambda g: np.maximum(0, np.maximum(t - g, g - tl))
    mae_b = float(np.sum(w * off(b)) / np.sum(w)) if len(big) else float('nan')
    mae_a = float(np.sum(w * off(a_)) / np.sum(w)) if len(big) else float('nan')
    corr = float(np.corrcoef(a_, t)[0, 1]) if len(big) > 2 and np.std(t) > 0 and np.std(a_) > 0 else float('nan')
    # the other roofs' lightness: the photo's middle colour of each house read not red-brown
    other = ~truth
    l_photo = float(np.median(lab_l([a['median'] for (h, a), o in zip(hs, other) if o]))) if other.any() else float('nan')
    l_after = float(np.median(lab_l([h['after']['roof'] for (h, a), o, r in zip(hs, other, after) if o and not r]))) if (other & ~after).any() else float('nan')
    l_before = float(np.median(lab_l([h['before']['roof'] for (h, a), o, r in zip(hs, other, before) if o and not r]))) if (other & ~before).any() else float('nan')
    rows[name] = dict(houses=len(p['houses']), read=len(hs), changed=int(changed.sum()), satellite=int(sat.sum()), pitched=int(pitched_before.sum()),
                      truth=float(truth.mean()), loose=float(loose.mean()), before=float(before.mean()), after=float(after.mean()),
                      agree_before=float((before == truth).mean()), agree_after=float((after == truth).mean()),
                      cells=len(big), mae_before=mae_b, mae_after=mae_a, corr=corr,
                      l_photo=l_photo, l_after=l_after, l_before=l_before)

print(f'threshold {THRESH}')
print(f"{'spot':20} {'houses':>6} {'read':>5} {'changed':>7} | {'red: photo':>10} {'before':>6} {'after':>6} | {'agree b/a':>9} | {'cells':>5} {'err b':>6} {'err a':>6} {'corr':>5} | L* other: photo/before/after")
for n, r in rows.items():
    print(f"{n:20} {r['houses']:6d} {r['read']:5d} {r['changed']:7d} | {100*r['truth']:4.0f}-{100*r['loose']:3.0f}% {100*r['before']:5.0f}% {100*r['after']:5.0f}% | {100*r['agree_before']:3.0f}/{100*r['agree_after']:3.0f}% | {r['cells']:5d} {100*r['mae_before']:5.0f}% {100*r['mae_after']:5.0f}% {r['corr']:5.2f} | {r['l_photo']:4.0f} {r['l_before']:4.0f} {r['l_after']:4.0f}")
json.dump(rows, open(os.path.join(SP, 'acc', f'compare-{THRESH}.json'), 'w'), indent=1)
