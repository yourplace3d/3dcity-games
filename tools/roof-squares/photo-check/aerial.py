# Aerial photos under the houses of each spot (acc/houses.json), at zoom 18 of the web map (0.36-0.42 m a pixel
# here), from the open orthophoto services of each country/state. Writes aerial/<spot>.jpg and aerial/<spot>.json
# (the mosaic's corner in zoom-18 pixels).
#   python -I aerial.py <work dir> [spot ...]
import json, math, os, ssl, sys, time, urllib.request, io
from concurrent.futures import ThreadPoolExecutor
from PIL import Image

SP = sys.argv[1]
Z = 18
WORLD = 2 * math.pi * 6378137
SIZE = 256 * 2 ** Z
MPP = WORLD / SIZE
# a cloud session's proxy has its own certificate authority; elsewhere the system's
CA = '/root/.ccr/ca-bundle.crt'
CTX = ssl.create_default_context(cafile=CA if os.path.exists(CA) else None)
UA = {'User-Agent': 'roof-colour-check/1.0'}

def wms(base, layer):
    return lambda x0, y0, x1, y1, w, h: (f'{base}?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS={layer}&STYLES=&CRS=EPSG:3857'
                                         f'&BBOX={x0:.3f},{y0:.3f},{x1:.3f},{y1:.3f}&WIDTH={w}&HEIGHT={h}&FORMAT=image/jpeg')
SOURCES = {
    'at': ('xyz', 'https://mapsneu.wien.gv.at/basemap/bmaporthofoto30cm/normal/google3857/{z}/{y}/{x}.jpeg', 'basemap.at orthophoto (CC BY 4.0)'),
    'fr': ('xyz', 'https://data.geopf.fr/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=ORTHOIMAGERY.ORTHOPHOTOS&STYLE=normal&TILEMATRIXSET=PM&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&FORMAT=image/jpeg', 'IGN BD ORTHO (Licence Ouverte 2.0)'),
    'nrw': ('wms', wms('https://www.wms.nrw.de/geobasis/wms_nw_dop', 'nw_dop_rgb'), 'Geobasis NRW DOP (dl-de/zero-2-0)'),
    'sn': ('wms', wms('https://geodienste.sachsen.de/wms_geosn_dop-rgb/guest', 'sn_dop_020'), 'GeoSN DOP20 (dl-de/by-2-0)'),
    'be': ('wms', wms('https://gdi.berlin.de/services/wms/truedop_2024', 'truedop_2024'), 'Berlin TrueDOP 2024 (dl-de/zero-2-0)'),
}
SPOT_SOURCE = {'SalzburgOldTown': 'at', 'AltenmarktPongau': 'at', 'Berlin': 'be', 'BerlinZehlendorf': 'be', 'Cologne': 'nrw',
               'CologneRodenkirchen': 'nrw', 'DresdenAltstadt': 'sn', 'DresdenBlasewitz': 'sn', 'Paris': 'fr', 'ParisSaintMaur': 'fr'}

def px(lon, lat):
    r = math.radians(lat)
    return ((lon + 180) / 360 * SIZE, (1 - math.log(math.tan(r) + 1 / math.cos(r)) / math.pi) / 2 * SIZE)

def get(url, tries=4):
    for k in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), context=CTX, timeout=60) as r:
                data = r.read()
                ct = r.headers.get('content-type', '')
                if 'image' not in ct:
                    raise RuntimeError(f'not an image: {ct} {data[:200]!r}')
                return data
        except Exception as e:
            if k == tries - 1:
                raise
            time.sleep(1.5 * (k + 1))

def mosaic(name, houses):
    kind, src, credit = SOURCES[SPOT_SOURCE[name]]
    xs, ys = [], []
    for h in houses:
        for lon, lat in h['ring']:
            x, y = px(lon, lat)
            xs.append(x); ys.append(y)
    B = 1024 if kind == 'wms' else 256
    bx0, by0 = int(min(xs) - 16) // B, int(min(ys) - 16) // B
    bx1, by1 = int(max(xs) + 16) // B, int(max(ys) + 16) // B
    W, H = (bx1 - bx0 + 1) * B, (by1 - by0 + 1) * B
    cache = os.path.join(SP, 'aerial', 'dl', name)
    os.makedirs(cache, exist_ok=True)
    jobs = []
    for by in range(by0, by1 + 1):
        for bx in range(bx0, bx1 + 1):
            if kind == 'xyz':
                url = src.format(z=Z, x=bx, y=by)
            else:
                x0 = bx * B * MPP - WORLD / 2
                x1 = (bx + 1) * B * MPP - WORLD / 2
                y1 = WORLD / 2 - by * B * MPP
                y0 = WORLD / 2 - (by + 1) * B * MPP
                url = src(x0, y0, x1, y1, B, B)
            jobs.append((bx, by, url, os.path.join(cache, f'{bx}_{by}.jpg')))
    def fetch(job):
        bx, by, url, f = job
        if not os.path.exists(f):
            data = get(url)
            with open(f + '.part', 'wb') as o:
                o.write(data)
            os.replace(f + '.part', f)
        return job
    with ThreadPoolExecutor(4) as ex:
        done = list(ex.map(fetch, jobs))
    img = Image.new('RGB', (W, H))
    for bx, by, url, f in done:
        img.paste(Image.open(f).convert('RGB').resize((B, B)), ((bx - bx0) * B, (by - by0) * B))
    img.save(os.path.join(SP, 'aerial', f'{name}.jpg'), quality=92)
    with open(os.path.join(SP, 'aerial', f'{name}.json'), 'w') as o:
        json.dump({'x0': bx0 * B, 'y0': by0 * B, 'w': W, 'h': H, 'z': Z, 'credit': credit, 'requests': len(jobs),
                   'bytes': sum(os.path.getsize(j[3]) for j in done)}, o)
    return W, H, len(jobs), sum(os.path.getsize(j[3]) for j in done)

houses = json.load(open(os.path.join(SP, 'acc', 'houses.json')))
only = sys.argv[2:]
for name, p in houses.items():
    if only and name not in only:
        continue
    t = time.time()
    W, H, n, b = mosaic(name, p['houses'])
    print(f'{name}: {W}x{H} px from {n} requests, {b / 1e6:.1f} MB, {time.time() - t:.0f} s', flush=True)
