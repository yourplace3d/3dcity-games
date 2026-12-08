# The roof squares against aerial photos, and what they cost

The scripts of the test in five places (7 December 2026; results in `docs/roof-squares.md`, "The test in five
places"). They compare the game's roofs before and after the roof squares with open aerial photos, house by
house, and measure what the files cost a player. Run them again after changing the bake's rule for red-brown
or the game's use of the files.

**Needs:** the repository's packages (`npm ci`), Playwright with Chromium, Python 3 with `pillow` and `numpy`
(`python3 -m venv v && v/bin/pip install pillow numpy`). Hosts: `tiles.openfreemap.org` (the map) and the photo
services in `aerial.py`: `mapsneu.wien.gv.at` (basemap.at), `data.geopf.fr` (IGN), `www.wms.nrw.de`,
`geodienste.sachsen.de`, `gdi.berlin.de`. A cloud session's environment must allow them.

All files go to a work directory of your choice (`W` below), never into the repository: the photos are
several megabytes a spot.

```sh
W=/tmp/photo-check; mkdir -p $W/acc $W/aerial
T=tools/roof-squares/photo-check
# 1. every house of each spot with its roof without and with the roof squares, through the game's own modules
node $T/houses.mjs . $W/acc/houses.json \
  SalzburgOldTown=47.799,13.044 AltenmarktPongau=47.3833,13.4 Berlin=52.52,13.405 BerlinZehlendorf=52.434,13.259 \
  Cologne=50.9375,6.9603 CologneRodenkirchen=50.889,6.995 DresdenAltstadt=51.0504,13.7373 \
  DresdenBlasewitz=51.0505,13.804 Paris=48.8566,2.3522 ParisSaintMaur=48.799,2.499
# 2. the aerial photos under them (zoom 18, 0.36 to 0.42 m a pixel; downloads kept in $W/aerial/dl)
v/bin/python -I $T/aerial.py $W
# 3. each house's roof as the photo shows it: the share of its lit roof that is red-brown
v/bin/python -I $T/classify.py $W
# 4. the comparison: per spot, per square of about 200 m, and per house (writes $W/acc/compare-0.3.json)
v/bin/python -I $T/compare.py $W 0.3
# 5. pictures: the photo, the game before, the game after, in the window with the most houses
read E N K < <(v/bin/python -I $T/densest.py $W CologneRodenkirchen)
v/bin/python -I $T/tri.py $W CologneRodenkirchen $W/rodenkirchen.png 150 $E $N
```

- `aerial.py` knows which service covers which spot (`SPOT_SOURCE`); a new spot needs its line there.
- `overlay.py` draws the houses' outlines on the photo (red: read red-brown, cyan: not, yellow: can't tell), to
  check the reading by eye; `sheet.py` makes a sheet of single houses with the game's two colours under each.
- **The reading's limits:** a roof in shade, under trees or with solar panels reads less red than it is, so the
  photo's share is given as a range, from the bake's rule (30 % of the lit roof red-brown) to a looser one that
  takes brown and burgundy too.

**The cost test** needs a production build (`npm run build`), then loads each spot in a fresh browser with and
without the roof squares, on a fast connection and on a slow one (1.6 Mbit/s), and writes one line a load:

```sh
node $T/cost.mjs . $W/cost.jsonl 3 2 Salzburg=47.799,13.044 Dresden=51.0504,13.7373 Cologne=50.9375,6.9603 \
  Berlin=52.52,13.405 Paris=48.8566,2.3522
```

Plays are not counted by any of these: the database is answered "offline" in the test browsers.
