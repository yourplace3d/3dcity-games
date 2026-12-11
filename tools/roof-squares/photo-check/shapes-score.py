# The roof shapes against aerial photos, step 3: the reading of a sheet (shapes-photos.py) against the game.
#   python -I shapes-score.py <sheet dir> <place>=<reading> ...
# A reading is one letter per house in the sheet's order: p pitched, f flat, ? can't tell (trees, shade, a blur, the
# outline on the wrong house). Spaces are ignored. Prints per place, and writes <sheet dir>/score.json:
#   hit: the share of readable houses where the game's roof (pitched or flat) is the photo's
#   photo / game: the pitched share of the readable houses in the photo and in the game
#   pf: pitched in the photo but left flat by the game; fp: flat in the photo but pitched by the game
import json, os, sys

DIR = sys.argv[1]
out = {}
for arg in sys.argv[2:]:
    place, reading = arg.split('=', 1)
    reading = reading.replace(' ', '')
    key = json.load(open(os.path.join(DIR, f'{place}.key.json')))
    sample = key['sample']
    if len(reading) != len(sample):
        sys.exit(f'{place}: {len(reading)} letters for {len(sample)} houses')
    n = hit = photo_p = game_p = pf = fp = unsure = 0
    for h, r in zip(sample, reading):
        if r == '?':
            unsure += 1
            continue
        if r not in 'pf':
            sys.exit(f'{place}: {r!r} is not p, f or ?')
        n += 1
        game = 'p' if h['roof'] != 'flat' else 'f'
        hit += game == r
        photo_p += r == 'p'
        game_p += game == 'p'
        pf += r == 'p' and game == 'f'
        fp += r == 'f' and game == 'p'
    o = {'readable': n, 'unsure': unsure, 'hit': hit / n if n else None, 'photo': photo_p / n if n else None,
         'game': game_p / n if n else None, 'pf': pf, 'fp': fp, 'square': key['pitched'] / max(1, key['houses']),
         'credit': key['credit'], 'reading': reading}
    out[place] = o
    print(f"{place}: {hit}/{n} right ({100 * o['hit']:.0f} %), {unsure} can't tell; pitched in the photo "
          f"{100 * o['photo']:.0f} %, in the game {100 * o['game']:.0f} % (whole square {100 * o['square']:.0f} %); "
          f'pitched roofs the game left flat {pf}, flat ones it pitched {fp}')
with open(os.path.join(DIR, 'score.json'), 'w') as f:
    json.dump(out, f, indent=1)
