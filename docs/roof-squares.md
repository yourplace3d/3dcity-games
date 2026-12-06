# Roof colours from the satellite, for the places people play

*Written 6 December 2026 as the plan to start. Built so far: the trial below, and step 1 (the tool that makes
a square's file, `tools/roof-squares/`). No file is in the game yet.*

## The idea (owner, 6 December 2026)

> "Take the clusters and read the houses of sat data, give an estimate. Use for our defaults. Add cities /
> regions with a request more often than ten from the Supabase to a wishlist looked at daily and implement
> new data based on that."

In short:

1. **Squares of about 200 m** (the clusters). For each, the roofs of its houses are read once from a free
   satellite picture: how many are red-brown, and their typical red and their typical other colour.
2. **These become the defaults.** A house with no colour on the map takes its square's estimate: in a square
   with 60 % red, 60 % of the houses get its red and the rest its other colour. A recorded colour still wins.
3. **Only where people play.** Every place played more than ten times goes on a wishlist. A job looks at it
   every day and makes the files for new places. Everywhere else the game stays exactly as it is.

The data is read once and kept, not loaded live: the "momentary picture" the owner asked for. Overture stays
out (the owner's decision of 6 December).

## What the trial showed (6 December)

**The source:** ESA WorldCover's Sentinel-2 composite of 2021: one cloud-free picture of the whole earth,
10 m a pixel, red, green, blue and infrared. CC BY 4.0. One file per one-degree square, named by its
south-west corner like our play counts (`rgbnir/2021/N53/ESA_WorldCover_10m_2021_v200_N53E009_S2RGBNIR.tif`
on `esa-worldcover-s2.s3.eu-central-1.amazonaws.com`). Bands in the file: 1 red, 2 green, 3 blue, 4 infrared,
reflectance × 10,000. Its required credit, from the file: "ESA WorldCover project 2021 / Contains modified
Copernicus Sentinel data (2021) processed by ESA WorldCover consortium".

**How a roof was read:** the pixel under the middle of each building on the game's tiles. A pixel with no
picture (0), or where trees cover the roof (infrared well above red: (nir − red) / (nir + red) ≥ 0.3), is
left out. Red-brown: red > 1.12 × green and red > 1.3 × blue.

**Seven places** (the game's 1.5 km squares, houses of 80 to 250 m² up to 15 m):

| place | houses read | red-brown |
|---|---|---|
| Mexico City (Coyoacán) | 192 | 84 % |
| Altenmarkt (northern half only: the square crosses into the next picture file) | 181 | 72 % |
| São Paulo | 1,923 | 70 % |
| Lübeck | 1,944 | 62 % |
| Dresden-Blasewitz (trees over many roofs) | 769 | 31 % |
| Queens | 2,596 | 14 % |
| Tokyo | 3,173 | 8 % |

Today's rule gives São Paulo and Mexico City no red roofs at all.

**Rostock** (the owner's Apple Maps screenshot, 13,073 buildings, 200 m squares): `docs/roof-squares-rostock.png`.
The rows of red roofs top left come out 67 to 100 %, the old town 50 to 83 %, the dense blocks in the middle
0 to 15 %, the slab estates at the bottom 0 to 10 %. That is what the photo shows.

**What it cannot do:** at 10 m a small house is one pixel, mixed with its garden and the street. It tells a
neighbourhood's colours, not each house's: which house gets red stays a guess, the share is measured.
Red-brown also catches brown metal and bare ground; Mexico City's 84 % is not checked on the ground.

**The trial's scripts:** `tools/roof-squares/trial/` (`sample.mjs` and `share.mjs` for the seven places,
`rostock.mjs` and `draw.py` for the picture). They need `npm i --no-save geotiff@2.1.3 undici@6` in the
repository first; `undici` only so node's downloads go through the cloud session's proxy.

## Today's wishlist (6 December 2026, about 13:45 UTC)

Places with more than ten plays counted since 21 November (`play_counts`, kind `city`):

| place | plays | | place | plays |
|---|---|---|---|---|
| 51,13 (Dresden area) | 433 | | New York | 16 |
| Cologne | 149 | | Tokyo | 13 |
| 47,13 (Salzburg area) | 98 | | San Francisco | 12 |
| 48,10 | 83 | | Rio de Janeiro | 12 |
| Berlin | 60 | | London | 11 |
| 51,10 | 27 | | | |
| Hamburg | 23 | | | |
| Paris | 19 | | | |

Next in line: 36,-96 with 10. A place outside the 60 named cities is counted only by its one-degree square
(about 110 × 70 km in Germany), so the whole square is made. A named city counts everything within 15 km of
its point in `CITIES` (`nearCity`, `src/places.ts`), so every one-degree square that circle touches is made
(Cologne touches four; Hamburg, New York, Rio and London two). 20 squares in all:
51,13 47,13 48,10 51,10 50,6 50,7 51,6 51,7 52,13 53,9 53,10 48,2 40,-74 40,-75 35,139 37,-123 -23,-44
-24,-44 51,-1 51,0.

## For the owner

Nothing is needed from you for steps 1 to 3. Then:

1. **Step 3:** play the preview on the iPad, as with every pull request, and say whether it goes live.
   Going live stays your "Deploy the game", as now.
2. **Before step 4, three things on GitHub and Supabase** (step 4 says what each is for):
   - **Supabase:** Project Settings → API Keys → the **secret key** (on older screens "service_role", under
     "Legacy API keys"). Copy it.
   - **GitHub**, the game's repository: Settings → Secrets and variables → Actions → New repository secret,
     name `SUPABASE_SECRET_KEY`, the key as its value. It stays secret: only the daily job sees it.
   - **GitHub:** Settings → Actions → General → Workflow permissions → tick "Allow GitHub Actions to create
     and approve pull requests", so the daily job can bring new places as a pull request.
   - And your yes to the new database function (step 4), as for every change to the database.
3. **Decisions, whenever you like:**
   - Houses outside Europe: their colours come from the satellite, but do they get pitched roofs too? The
     picture tells colour, not shape. Suggested: shape as today (pitched only where `tiledRoofs`), colour
     from the satellite everywhere.
   - Later, should new places go live without you (the daily job uploading the files itself)? Suggested:
     not before a few weeks of pull requests that looked right.

## How it works

**The squares** are the map's tiles at zoom 17: about 300 m at the equator, 196 m in Germany, 180 m in
Rostock. Each of the game's zoom-14 tiles is 8 × 8 of them, so a house is in the same square from every one
of the game's squares and on every visit.

**A file per one-degree square**, named as in the play counts: `public/roofs/53_9.bin` for "53,9" (Hamburg),
`public/roofs/-24_-44.bin` for Rio's southern part. Beside them `public/roofs/index.json`: which squares
exist, when they were made, from which picture, and the plays that brought them. Because they are in
`public/`, every build carries them: the previews of pull requests and the live game alike. No new hosting.

**What a square holds**, for houses (25 to 600 m² and up to 15 m high: the game's `HOUSE_SMALL`,
`HOUSE_LARGE` and `HOUSE_HIGH`) and, apart, for large buildings (the rest): how many were read, the share of
red-brown roofs, the middle red and the middle other colour. A roof is read from the pixel under the middle
of a building of 60 m² or more, with the garden in that pixel taken out (see step 1). A square with fewer
than 6 readings takes them from the 3 × 3 squares around it, or from the 5 × 5 where those have too few;
with still fewer it has no estimate and the game's rules apply there. The colours go into the file as the
satellite saw them, garden taken out (converted roughly to sRGB: `(min(1, v / 10000 × 3.2))^(1 / 2.2)`); how
bright and how red they are drawn is the game's business and will need tuning against pictures.

**How the game uses it**, in `LocalColours.house` (`src/game/localColours.ts`):

- A colour recorded on the map wins, as now.
- Else, with an estimate for the house's square: red-brown with the chance of the square's share, picked by
  the house's own number (the same `seed` as now, so it never changes), in the square's red, varied a little
  from house to house as `tiles()` does now; otherwise the square's other colour.
- Without an estimate: exactly today's rules.
- Walls as now. Large buildings stay as now in this first round.
- Within one visit, a one-degree square's file is used for every square of the game or for none: it is
  loaded before the first square is built, and a failure is remembered. A roof must never change colour
  when the next square loads.

## The steps

### Step 1: the tool that makes a square's file (`tools/roof-squares/bake.mjs`): built

*Built 6 December 2026 and run here for Rostock's and Dresden's squares. Not yet run in GitHub, and no file is
in `public/` yet (that is step 3).*

```
npm i --no-save geotiff@2.1.3 undici@6
node tools/roof-squares/bake.mjs public/roofs 54,12 51,13 …
node tools/roof-squares/draw.mjs public/roofs rostock.png 12.085,54.071,12.165,54.100 --scale 0.268
```

- `bake.mjs` makes `<lat>_<lon>.bin` for each one-degree square given and adds it to `index.json` (when it
  was made, from which map and which picture, its size). `draw.mjs` draws the files over the buildings of an
  area, to look at them. `format.mjs` is the file (described at its top, version 1), `sources.mjs` the
  reading.
- **Buildings:** the game's own tiles, OpenFreeMap at zoom 14, every tile of the square, 8 downloads at a
  time. What was read from each tile is kept in `.cache/roof-squares/` (a few KB a tile, not in git), so a
  second run downloads no tiles. A building counts in the tile its middle is in: the tiles cut buildings at
  their edges, and join several into one feature.
- **The picture:** only its pieces (1024 × 1024 pixels) with buildings in them are read, and nothing is kept.
- **The file:** 6 to 12 bytes for each square of about 200 m with an estimate: where it is, what it holds,
  then for houses and for large buildings the readings, the share and the two colours (as numbers into a
  palette of at most 256 colours).

**The garden taken out.** The trial left out every pixel greener than NDVI 0.3, as trees over the roof. In the
whole of Rostock's square that left out 85,000 of 102,000 houses: a 10 m pixel of a village house is half
lawn and trees, and only 62 % of the houses ended in a square with an estimate. Letting the greener pixels in
as they are does not work: the green makes red roofs look grey-olive, and the share of red-brown falls the
greener the pixel is. So each pixel is read as roof plus some garden. How much garden: from how far its
infrared is above a roof's (a roof is taken to reflect 1.4 times its red in infrared, a garden reflects some
8 times; 1.2 and 1.6 were tried too, and do about the same). The garden's colour: the middle of the clearly
green pixels (NDVI 0.75 or more) 20 m around the square's houses. That much garden is taken out of the
pixel's red, green and blue (`roofOf` in `sources.mjs`). Pixels of NDVI 0.6 or more are still left out: there
the garden is more than half of the pixel.

The check: the greener houses against the clean ones (NDVI under 0.25) in the same square of about 200 m. The
share of red-brown among them, in points more (+) or less (−):

| NDVI of the pixel | Rostock, as the trial | Rostock, garden out | Dresden, as the trial | Dresden, garden out |
|---|---|---|---|---|
| 0.25 to 0.30 | −1 | +3 | −3 | +1 |
| 0.30 to 0.35 | −4 | +5 | −10 | −2 |
| 0.35 to 0.40 | −11 | +2 | −18 | −5 |
| 0.40 to 0.45 | −20 | −1 | −29 | −8 |
| 0.45 to 0.50 | −27 | −1 | −39 | −11 |
| 0.50 to 0.55 | −36 | +1 | −50 | −14 |
| 0.55 to 0.60 | −43 | −1 | −59 | −16 |

In Rostock the garden-out reading gives the greener houses the share of the clean ones beside them. In
Dresden the greener houses stay less red by any reading that holds up under green (red against blue alone
says the same), so there it is most likely the houses themselves, such as the villa quarters' slate roofs,
not the reading. Sharp aerial photos would settle it; their services cannot be reached from here.

**Measured** (in a cloud session; a first run downloads the tiles, a second only the picture):

| | Rostock (54,12) | Dresden (51,13) |
|---|---|---|
| buildings of 25 m² or more | 169,011 from 3,634 tiles (19 MB) | 539,801 from 3,478 tiles (55 MB) |
| pieces of the picture read | 74 of 144 (about half of its 239 MB; the rest is mostly sea) | all 144 (the whole file, 485 MB) |
| time, first run | 97 s (tiles 65 s, picture 31 s) | 125 s (tiles 61 s, picture 62 s) |
| time, tiles kept | 32 s | 65 s |
| houses read (60 m² or more) | 93,209 (with the trial's rule 20,248) | 354,013 (129,058) |
| red-brown among them | 50 % | 59 % |
| houses with an estimate | 99 % (62 %) | 100 % (91 %) |
| houses with an estimate from their own square (not the ones around) | 74 % (22 %) | 87 % (50 %) |
| large buildings with an estimate | 85 % (71 %) | 87 % (70 %) |
| squares of about 200 m in the file | 13,407 | 34,544 |
| the file | 100,953 bytes (40,225) | 272,073 bytes (186,071) |
| memory | at most 225 MB | at most 256 MB |

So a square is some 100 to 300 KB and one to two minutes, most of it the picture; today's 20 wished squares
would be a few MB.

**Against the trial** (`docs/roof-squares-rostock.png`, Rostock's middle, 12.085 to 12.165 E, 54.071 to
54.100 N). With the trial's own rule, the file gives the trial's map: for its 7,043 houses a share of 31 %
against the trial's 31 %, correlation 0.80, 89 % of the houses on the same side of a half. The rest comes from
the squares (the trial's were 200 m in metres, the file's are the map's) and the houses (the trial's were
under 400 m²). With the garden taken out: correlation 0.72, the same in the old town (64 % against 61 %) and
the dense blocks (16 %, 16 %), redder at the leafy edges (the rows of houses top left 81 % against 71 %, the
slab estates 21 % against 12 %), and estimates where the trial had none. Drawn from the file:
`docs/roof-squares-rostock-file.png` (above the share per square, below the colours this gives the
buildings, red made stronger to see it).

### Step 2: the game reads them

- A new `src/geo/roofSquares.ts`: reads `roofs/index.json`, then the files of the one-degree squares a
  square of the game touches (one, sometimes up to four), through `mapFetch` so they are kept on the device
  like the tiles. Not in a build with the map shipped beside the page (`VITE_BAKED_AT`). An answer for a spot:
  the estimate for houses or for large buildings, or none.
- `src/game/world.ts`: load them before `localColours` and hand them in; `LocalColours.house` as above.
- `?try=noroofsquares` turns it off, to compare (as `?try=softground`).
- The credit, in `src/lang/en.ts`, `src/lang/de.ts` and `index.html`: "Roof colours from ESA WorldCover 2021
  (contains modified Copernicus Sentinel data)".
- **Checks:**
  - `npm test` (new tests: reading a file, the square at a spot near the edges, the pick staying the same),
    `npm run build`.
  - `tools/square-change-test.mjs` on Rostock, Lübeck and São Paulo: no whole building may change colour.
  - `tools/village-shot.mjs` before and after for Rostock, Lübeck, Altenmarkt, São Paulo, Mexico City,
    Queens and Tokyo.

### Step 3: the first places, as a pull request

- Make the files for the wishlist above (the 20 squares) and put them in `public/roofs/`.
- A pull request with steps 1 and 2 and these files; its preview to be played on the iPad, with pictures of
  before and after in the pull request. Merging and going live: the owner.

### Step 4: the daily wishlist (`.github/workflows/roof-squares.yml`)

- **The database:** a function that returns only what the job needs, the places with more than a number of
  plays, written to `docs/supabase/roof_wishlist.sql` and applied on the owner's yes:

  ```sql
  create or replace function public.roof_wishlist(min_plays int default 11)
  returns table (detail text, plays bigint)
  language sql stable security definer set search_path = public as $$
    select detail, sum(n)::bigint from play_counts
    where kind = 'city' and detail <> 'other'
    group by detail having sum(n) >= min_plays order by 2 desc
  $$;
  revoke all on function public.roof_wishlist(int) from public, anon, authenticated;
  grant execute on function public.roof_wishlist(int) to service_role;
  ```

  Only the secret key can call it: the counts stay as private as now.
- **The job,** every day (say 04:17 UTC) and by hand from the Actions tab:
  1. asks Supabase for the wishlist (`POST` to `rpc/roof_wishlist` at the address in `src/linkCount.ts`,
     the key from `SUPABASE_SECRET_KEY` in the `apikey` header);
  2. turns each place into one-degree squares (a named city: every square within 15 km of its point in
     `CITIES`; a square: itself);
  3. leaves out those already in `public/roofs/index.json`;
  4. makes the new ones with the tool of step 1;
  5. puts them on the branch `roof-squares/daily` and opens a pull request (or adds to the open one) listing
     the places, their plays, and a picture of each;
  6. with nothing new: no pull request; the run's summary shows the wishlist and what is already made.
- Nothing goes live from the job itself: the owner merges and deploys as now (see "For the owner").

## Later, not now

- **Large buildings** from their own estimate (they are greyer: São Paulo 27 % red against 70 % for houses).
- **Heights:** the same squares could carry GHSL's average building height (100 m, the whole world, CC BY 4.0)
  for buildings with nothing recorded around them, in place of the flat 5 m.
- **The satellite trees** (`docs/trees.md`, parked for the cost of hosting the world): the same job could
  make them for the wished places only, beside the roofs, at no cost.
- **Each house its own colour** for the places played most (say over 100 plays), from sharp aerial photos
  where they are open: Bavaria's DOP, Austria's basemap.at, France, the Netherlands, Switzerland, the USA.
- **A new picture** once a year or when ESA publishes one; the files say which picture they came from.

## Licences

ESA's picture: CC BY 4.0, credit as above. The buildings are OpenStreetMap's (ODbL), as now. The files mix
both, so they are published as open as the map: anyone may reuse them, with both credits.
