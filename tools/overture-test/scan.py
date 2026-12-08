"""Overture buildings in the game's squares (6 December 2026, release 2026-11-18.0): which row groups of the
release's 512 Parquet files (278 GB) touch the squares, read from each file's index over HTTPS, then only
those rows (90 MB, some 15 s). DuckDB's web reader could not be installed here, so pyarrow reads byte ranges
(httpfile.py). Run: python3 -m venv v && v/bin/pip install pyarrow requests && cd tools/overture-test &&
../../v/bin/python scan.py out.json"""
import json, math, re, sys, time, concurrent.futures as cf
import requests, pyarrow.parquet as pq, pyarrow.compute as pc
from httpfile import HttpFile

REL = '2026-11-18.0'
BASE = 'https://overturemaps-us-west-2.s3.amazonaws.com'
PLACES = {
    'Altenmarkt': (48.0006, 12.5378), 'Blasewitz': (51.0505, 13.8040), 'Queens': (40.6900, -73.8580),
    'SaoPaulo': (-23.5890, -46.6340), 'Tokyo': (35.6460, 139.6530), 'MexicoCity': (19.3467, -99.1617),
}
HALF = 750
def box(lat, lon):
    dlat = HALF / 111320; dlon = HALF / (111320 * math.cos(math.radians(lat)))
    return lon - dlon, lon + dlon, lat - dlat, lat + dlat
BOXES = {k: box(*v) for k, v in PLACES.items()}

def listing():
    keys, token = [], None
    while True:
        u = f'{BASE}/?list-type=2&prefix=release/{REL}/theme%3Dbuildings/type%3Dbuilding/&max-keys=1000' + (f'&continuation-token={requests.utils.quote(token)}' if token else '')
        x = requests.get(u, timeout=60).text
        keys += re.findall(r'<Key>([^<]+)</Key>.*?<Size>(\d+)</Size>', x)
        m = re.search(r'<NextContinuationToken>([^<]+)</NextContinuationToken>', x)
        if not m: return keys
        token = m.group(1)

def groups(key_size):
    key, size = key_size
    url = f'{BASE}/{key}'
    f = HttpFile(url, int(size))
    md = pq.ParquetFile(f).metadata
    names = [md.row_group(0).column(c).path_in_schema for c in range(md.row_group(0).num_columns)]
    ix = {n: names.index(n) for n in ('bbox.xmin', 'bbox.xmax', 'bbox.ymin', 'bbox.ymax')}
    hits = []
    for g in range(md.num_row_groups):
        rg = md.row_group(g)
        s = {n: rg.column(i).statistics for n, i in ix.items()}
        x0, x1, y0, y1 = s['bbox.xmin'].min, s['bbox.xmax'].max, s['bbox.ymin'].min, s['bbox.ymax'].max
        for place, (bx0, bx1, by0, by1) in BOXES.items():
            if x0 <= bx1 and x1 >= bx0 and y0 <= by1 and y1 >= by0:
                hits.append((url, int(size), g, place))
    return hits, f.fetched

COLS = ['id', 'bbox', 'subtype', 'class', 'height', 'num_floors', 'roof_shape', 'roof_color', 'roof_material', 'facade_color', 'facade_material', 'sources', 'geometry']

def rows(hit):
    url, size, g, place = hit
    f = HttpFile(url, size)
    t = pq.ParquetFile(f).read_row_group(g, columns=COLS)
    bx0, bx1, by0, by1 = BOXES[place]
    b = t.column('bbox').combine_chunks()
    cx = pc.divide(pc.add(b.field('xmin'), b.field('xmax')), 2)
    cy = pc.divide(pc.add(b.field('ymin'), b.field('ymax')), 2)
    keep = pc.and_(pc.and_(pc.greater_equal(cx, bx0), pc.less_equal(cx, bx1)), pc.and_(pc.greater_equal(cy, by0), pc.less_equal(cy, by1)))
    sub = t.filter(keep)
    out = []
    for r in sub.to_pylist():
        src = sorted({s['dataset'] for s in (r['sources'] or []) if s.get('property') in (None, '', 'geometry') or True})
        out.append({k: r[k] for k in ('id', 'subtype', 'class', 'height', 'num_floors', 'roof_shape', 'roof_color', 'roof_material', 'facade_color', 'facade_material')} | {'src': src, 'wkb_len': len(r['geometry'] or b''), 'bbox': r['bbox']})
    return place, out, f.fetched

if __name__ == '__main__':
    t0 = time.time()
    keys = listing()
    print('files', len(keys), flush=True)
    hits, fetched = [], 0
    with cf.ThreadPoolExecutor(24) as ex:
        for h, n in ex.map(groups, keys):
            hits += h; fetched += n
    print('row groups touching the squares', len(hits), 'index MB', round(fetched / 1e6), 's', round(time.time() - t0), flush=True)
    found = {p: [] for p in PLACES}
    fetched2 = 0
    with cf.ThreadPoolExecutor(12) as ex:
        for place, out, n in ex.map(rows, hits):
            found[place] += out; fetched2 += n
    print('rows read MB', round(fetched2 / 1e6), 's', round(time.time() - t0), flush=True)
    json.dump(found, open(sys.argv[1], 'w'))
    print({p: len(v) for p, v in found.items()})
