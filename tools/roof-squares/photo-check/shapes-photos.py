# The roof shapes against aerial photos, step 2: each sampled house (from shapes-houses.mjs) cut out of an open
# aerial photo, its outline drawn thin, numbered, on a sheet per place, WITHOUT the game's answer: whoever reads
# the sheet says pitched or flat for each number blind, and shapes-score.py compares.
#   python -I shapes-photos.py <houses.json> <out dir> [place ...]
# Writes <out dir>/<place>.png (the sheet) and <place>.key.json (number -> the game's roof, area, height).
import io, json, math, os, ssl, sys, time, urllib.request
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageDraw

SRC, OUT = sys.argv[1:3]
only = sys.argv[3:]
WORLD = 2 * math.pi * 6378137
CA = '/root/.ccr/ca-bundle.crt'
CTX = ssl.create_default_context(cafile=CA if os.path.exists(CA) else None)
UA = {'User-Agent': 'roof-shape-check/1.0'}

# where each place's photo comes from: (kind, url, finest zoom for tiles, credit)
SOURCES = {
    'at': ('xyz', 'https://mapsneu.wien.gv.at/basemap/bmaporthofoto30cm/normal/google3857/{z}/{y}/{x}.jpeg', 19, 'basemap.at orthophoto (CC BY 4.0)'),
    'nrw': ('wms', 'https://www.wms.nrw.de/geobasis/wms_nw_dop?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS=nw_dop_rgb&STYLES=&CRS=EPSG:3857&BBOX={x0:.2f},{y0:.2f},{x1:.2f},{y1:.2f}&WIDTH={w}&HEIGHT={h}&FORMAT=image/jpeg', 0, 'Geobasis NRW DOP (dl-de/zero-2-0)'),
    'rio': ('wms', 'https://pgeo3.rio.rj.gov.br/arcgis/rest/services/Imagens/Mosaico_2024/ImageServer/exportImage?bbox={x0:.2f},{y0:.2f},{x1:.2f},{y1:.2f}&bboxSR=3857&imageSR=3857&size={w},{h}&format=jpg&f=image', 0, 'Prefeitura do Rio, Mosaico 2024 (15 cm)'),
    'gsi': ('xyz', 'https://cyberjapandata.gsi.go.jp/xyz/seamlessphoto/{z}/{x}/{y}.jpg', 18, 'GSI Japan seamless photo'),
}
def source(place):
    for key, s in (('Salzburg', 'at'), ('Cologne', 'nrw'), ('Rio', 'rio'), ('Tokyo', 'gsi')):
        if place.startswith(key):
            return SOURCES[s]
    return None

def merc(lon, lat):
    r = math.radians(lat)
    return lon / 360 * WORLD, math.log(math.tan(math.pi / 4 + r / 2)) * 6378137

def get(url, tries=4):
    for k in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), context=CTX, timeout=60) as r:
                data = r.read()
                if 'image' not in r.headers.get('content-type', ''):
                    raise RuntimeError(f'not an image: {data[:200]!r}')
                return data
        except Exception:
            if k == tries - 1:
                raise
            time.sleep(1.5 * (k + 1))

TILES = {}
def tile(url):
    if url not in TILES:
        TILES[url] = Image.open(io.BytesIO(get(url))).convert('RGB')
    return TILES[url]

def photo(src, x0, y0, x1, y1, w, h):
    """The photo of the box (EPSG:3857 metres) at w x h pixels."""
    kind, url, z, _ = src
    if kind == 'wms':
        return Image.open(io.BytesIO(get(url.format(x0=x0, y0=y0, x1=x1, y1=y1, w=w, h=h)))).convert('RGB')
    n = 2 ** z
    m = WORLD / (256 * n)
    px0, px1 = (x0 + WORLD / 2) / m, (x1 + WORLD / 2) / m
    py0, py1 = (WORLD / 2 - y1) / m, (WORLD / 2 - y0) / m
    tx0, tx1, ty0, ty1 = int(px0 // 256), int(px1 // 256), int(py0 // 256), int(py1 // 256)
    mos = Image.new('RGB', ((tx1 - tx0 + 1) * 256, (ty1 - ty0 + 1) * 256))
    for ty in range(ty0, ty1 + 1):
        for tx in range(tx0, tx1 + 1):
            mos.paste(tile(url.format(z=z, x=tx, y=ty)), ((tx - tx0) * 256, (ty - ty0) * 256))
    box = (px0 - tx0 * 256, py0 - ty0 * 256, px1 - tx0 * 256, py1 - ty0 * 256)
    return mos.crop(tuple(int(round(v)) for v in box)).resize((w, h), Image.LANCZOS)

C = 230
COLS = 6
data = json.load(open(SRC))
os.makedirs(OUT, exist_ok=True)
for place, p in data.items():
    if only and place not in only:
        continue
    src = source(place)
    if not src:
        print(f'{place}: no open aerial photo known here, skipped')
        continue
    houses = p['sample']
    def crop(h):
        pts = [merc(lo, la) for lo, la in h['ring']]
        xs = [q[0] for q in pts]; ys = [q[1] for q in pts]
        cx, cy = (min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2
        # the house and a few metres round it, square
        r = max(max(xs) - min(xs), max(ys) - min(ys)) / 2 + 5
        img = photo(src, cx - r, cy - r, cx + r, cy + r, C, C)
        s = C / (2 * r)
        q = [((x - (cx - r)) * s, ((cy + r) - y) * s) for x, y in pts]
        d = ImageDraw.Draw(img)
        d.line(q + [q[0]], fill=(255, 230, 0), width=1)
        return img
    with ThreadPoolExecutor(4) as ex:
        crops = list(ex.map(crop, houses))
    rows = math.ceil(len(crops) / COLS)
    sheet = Image.new('RGB', (COLS * C, rows * (C + 18)), (30, 30, 30))
    d = ImageDraw.Draw(sheet)
    for k, img in enumerate(crops):
        X, Y = (k % COLS) * C, (k // COLS) * (C + 18)
        sheet.paste(img, (X, Y))
        d.text((X + 4, Y + C + 3), f'{k + 1}   {houses[k]["area"]} m2', fill=(255, 255, 255))
    sheet.save(os.path.join(OUT, f'{place}.png'))
    with open(os.path.join(OUT, f'{place}.key.json'), 'w') as o:
        json.dump({'credit': src[3], 'houses': p['houses'], 'pitched': p['pitched'],
                   'sample': [{'n': k + 1, **{f: h[f] for f in ('roof', 'area', 'height', 'next', 'nextHigh', 'nextBig') if f in h}}
                              for k, h in enumerate(houses)]}, o)
    print(f'{place}: {len(crops)} houses on {os.path.join(OUT, place + ".png")} ({src[3]})', flush=True)
