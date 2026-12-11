# Roof colours from the satellite, for the places people play

*Written 6 December 2026 as the plan to start. Built so far: the trial below, step 1 (the tool that makes a
square's file, `tools/roof-squares/`), step 2 (the game reads the files) and step 3, the files. **Live since 7
December 2026 in eight places, 11 files, 4.8 MB, in `public/roofs/`:** the five tested against aerial photos
(the Salzburg area, the Dresden area, Berlin, Cologne and Paris; "The test in five places" below), and Tokyo,
Rostock and Wernigerode's square for the videos (later the same day, not checked against photos). The other 10
files of step 3 wait in `tools/roof-squares/waiting/`. Not yet: step 4.*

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

## The first wishlist (6 December 2026)

The places played more than ten times from 21 November to 6 December (`play_counts`, kind `city`). Their counts
stay in Supabase: this repository is public. In alphabetical order: Berlin, Cologne, Hamburg, London, New York,
Paris, Rio de Janeiro, San Francisco, Tokyo, and the one-degree squares 47,13 (the Salzburg area), 48,10 (around
Augsburg), 51,10 (the Harz and northern Thuringia) and 51,13 (the Dresden area).

A place outside the 60 named cities is counted only by its one-degree square (about 110 × 70 km in Germany), so
the whole square is made. A named city counts everything within 15 km of its point in `CITIES` (`nearCity`,
`src/places.ts`), so every one-degree square that circle touches is made (Cologne touches four; Hamburg, New
York, Rio and London two). 20 squares in all: -24,-44 -23,-44 35,139 37,-123 40,-75 40,-74 47,13 48,2 48,10
50,6 50,7 51,-1 51,0 51,6 51,7 51,10 51,13 52,13 53,9 53,10.

## For the owner

Nothing is needed from you for steps 1 to 3. Then:

1. **Step 3: live in eight places** since 7 December: the five tested (your "deploy to the game" after the
   test), then Tokyo, Rostock and Wernigerode's square for the videos (your "Bring it live"). The waiting
   squares go live the same way when you want them: a pull request that moves their files (step 3 says how),
   its preview on the iPad, then your "Deploy the game".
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
     picture tells colour, not shape. Suggested, and built so in step 2: shape as today (pitched only where
     `tiledRoofs`), colour from the satellite everywhere. Say if they should be pitched.
   - Later, should new places go live without you (the daily job uploading the files itself)? Suggested:
     not before a few weeks of pull requests that looked right.

## How it works

**The squares** are the map's tiles at zoom 17: about 300 m at the equator, 196 m in Germany, 180 m in
Rostock. Each of the game's zoom-14 tiles is 8 × 8 of them, so a house is in the same square from every one
of the game's squares and on every visit.

**A file per one-degree square**, named as in the play counts: `public/roofs/53_9.bin` for "53,9" (Hamburg),
`public/roofs/-24_-44.bin` for Rio's southern part. Beside them `public/roofs/index.json`: which squares
exist, when they were made, from which map and which picture, how many squares of about 200 m each holds, its
size, and a checksum (the game asks for a file by it, so a square made again is fetched again and not taken
from the device). Because they are in `public/`, every build carries them: the previews of pull requests and
the live game alike. No new hosting.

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
  the house's own number (from the same `seed` as now, so it never changes), otherwise not.
- A red-brown roof is the game's own tiled red (`tiles()`, as now, varied from house to house), its hue moved
  by how far the square's red is from the satellite's usual one (up to 8°: browner, or more orange) and its
  lightness a little. Not by the satellite's colour as it is: a 10 m pixel mixes the roof with what is around
  it, so the satellite's colours are far paler than the roofs, and how pale says more about the mixing than
  about the roof.
- Any other roof is a grey as light or dark as the square's other colour (the satellite's usual one as a
  mid-grey), a little different from house to house.
- The shape as now: pitched only where roofs are tiled (`tiledRoofs`) in a place of low houses. Elsewhere a
  house with an estimate gets a flat roof in that colour over the walls it had, toned as the recorded flat
  roofs are (a little lighter, never a signal colour) but measured in sRGB, as the eye sees colour, so the
  satellite's dark roofs stay darker than its light ones and the reds stay brick (see "The review" below).
- A piece of a house raised off the ground (over a passage the game cuts through it, a gateway, an upper
  floor mapped on its own) gets the house's roof, as the rest of it. The tool reads only what stands on the
  ground.
- Without an estimate: exactly today's rules.
- Walls as now. Large buildings stay as now in this first round.
- Within one visit, a one-degree square's file is used for every square of the game or for none: it is
  loaded before the first square is built, and a failure is remembered. A roof must never change colour
  when the next square loads.

## The steps

### Step 1: the tool that makes a square's file (`tools/roof-squares/bake.mjs`): built

*Built 6 December 2026 and run here, first for Rostock's and Dresden's squares, then for all 21 (step 3). Not
yet run in GitHub (step 4).*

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

### Step 2: the game reads them: built

*Built 6 December 2026.*

- **`src/geo/roofSquares.ts`** reads `roofs/index.json`, then the files of the one-degree squares a square of
  the game touches, with 500 m around it (one, at an edge up to four). The list is kept on the device for 12
  hours, as the map's style is (`cache.ts`); after that it is asked for again, and waited for 4 seconds at
  most (then the device's copy however old, or none this visit). A page in its place (a hotel's login) is
  never kept. The files go through `mapFetch`, asked for by their checksum, so they are kept on the device
  like the tiles and fetched again only once made again. Not in a build with the map shipped
  beside the page (`VITE_BAKED_AT`). Its answer for a spot: the estimate for houses or for large buildings, or
  none.
- **Once a visit:** a file is asked for once, and what came of it (the file, or nothing) is kept for the rest
  of the visit, so a roof never changes colour when the next square loads.
- **`src/game/world.ts`** loads them beside the tiles and the ground cover and hands them to `localColours`;
  `LocalColours.house` (`src/game/localColours.ts`) as in "How the game uses it" above. The houses coloured
  from the satellite are counted in the square's `roofCounts` (`satellite`, and `satelliteRed` of them
  red-brown), as the other rules are.
- `?try=noroofsquares` leaves them out, to compare.
- **The credit,** in `src/lang/en.ts`, `src/lang/de.ts` and `index.html`, as ESA's licence asks: "roof colours:
  ESA WorldCover project 2021, contains modified Copernicus Sentinel data (2021) processed by ESA WorldCover
  consortium".
- `tools/roof-squares/format.d.mts`: the format's types, for the tests, which make their files with the tool's
  own `encode`. `bake.mjs` now also writes each file's checksum into `index.json`.

**Checked** (6 December, with the 21 files of step 3):

- `npm test`: 600 tests then, 15 of them new (606, 21 of them for the roof squares, after the review below)
  (`tests/roofSquares.test.ts`): a file read as the tool wrote it, and
  anything else refused (a page, a file cut short, another version); a spot answered from the file that holds
  its square of about 200 m, also across a one-degree edge; the one-degree squares around a square of the
  game, also at the date line; red-brown in about the share the satellite saw, the same from every square,
  nothing changed without an estimate, a recorded colour kept, tall and large buildings left alone, flat
  roofs where roofs are not tiled; a file asked for once a visit by its checksum, a failure kept, the list
  read also from a server that sends it as bytes (as the trailer kit's does), none without a list, with a
  page in its place or with `?try=noroofsquares`. `npx tsc --noEmit` and `npm run build` pass.
- **With the trailer kit's server** (its own content types, `.json` and `.bin` as `application/octet-stream`):
  Rostock's old town gets the same 1,332 roofs from the satellite as on the dev server.
- **The next square** (`tools/square-change-test.mjs`: a square of the game against the squares east and
  north of it): no whole building changes colour, with the files as without.

  | place | buildings in both squares, whole / cut (east; north) | colour changed, whole | colour changed, cut: with the files (without) |
  |---|---|---|---|
  | Rostock, old town | 1,465 / 35; 1,597 / 29 | 0 | 0 (0) |
  | Dresden, Blasewitz | 1,041 / 44; 885 / 27 | 0 | 1 (1) |
  | Cologne, Deutz | 1,776 / 43; 1,396 / 24 | 0 | 1 (0) |

  The cut ones are buildings the map's own tiles cut at a square's edge: the next square holds another piece
  of the building, so another size and outline, and both go into the house's pick. Cologne's is a grey a
  shade different (#706966 and #706d66); today's rules do the same (Blasewitz, without the files).
- **Pictures** (`tools/village-shot.mjs`, before with `TRY=noroofsquares`): the houses of a square of the
  game coloured from the satellite, and the red-brown ones among them.

  | place | houses from the satellite | red-brown | what changes |
  |---|---|---|---|
  | Rostock, old town | 1,332 | 540 | the red of the tiled roofs a little browner or more orange street by street |
  | Rostock, Kröpeliner-Tor-Vorstadt | 1,070 | 205 | |
  | Dresden, Altstadt | 214 | 63 | |
  | Dresden, Blasewitz | 1,826 | 601 | was 1,382 tiled red: now a third red, the villas' slate grey |
  | Kritzmow (village by Rostock) | 979 | 468 | |
  | Weinböhla (village by Dresden) | 2,078 | 1,215 | |
  | Altenmarkt im Pongau | 669 | 360 | |
  | Salzburg, old town | 1,104 | 163 | |
  | Lübeck, old town | 3,351 | 2,118 | stays mostly red, the rest grey |
  | Paris, Marais | 588 | 24 | a little greyer, as its zinc roofs |
  | Hamburg | 282 | 21 | |
  | Queens, New York | 4,424 | 812 | today's tan, green and grey flat roofs become greys, one in six red-brown |
  | Setagaya, Tokyo | 8,370 | 846 | today's mostly terracotta becomes grey, one in ten red-brown |
  | Ealing, London | 3,715 | 1,302 | whole streets of red tile beside streets of grey slate |
  | Madureira, Rio de Janeiro | 306 | 95 | (few houses on the map there) |
  | Sunset, San Francisco | 5,393 | 430 | today's blocks of crimson and orange (taken from the recorded walls around) become grey, one in twelve red-brown; the pastel walls stay |

  Without a file (São Paulo, Mexico City) nothing changes. Walls stay as they were everywhere. Six of them
  side by side: `docs/roof-squares-before-after.jpg`.

**The review** (6 December, before going live: the code review over everything the branch adds to `main`,
each finding checked again by hand), and what was fixed:

1. **Flat roofs lost the satellite's light and dark.** `toned()` works in three.js's working space, where its
   floor of 0.42 is about 0.68 in sRGB: on a flat roof every satellite grey darker than a mid-grey came out
   the same light grey (#ababb0, #b0aeab) and every red-brown the same pale salmon (#cb8b87), house like
   house. Most of the "greyer" in the video of Rostock. Now toned in sRGB: dark #707074, usual #908f8c to
   #a09f9c, light #c0bfbd to #d0cfcd; reds brick to terracotta (#b45249 to #ad5b47). Pitched roofs were
   right and are unchanged.
2. **The first square waited on the network for the list**, with no limit, even with everything else on the
   device: on a network that holds requests the start waited until the browser gave up, and a hotel's
   login page could replace the device's copy. Now as above (12 hours on the device, 4 seconds at most).
3. **Raised parts** could get a house's roof: 3 of Lübeck's 3,556 red roofs, none in Rostock's or
   Dinkelsbühl's (`tools/roof-misfits.mjs`). Fixed first by leaving them out, then taken back: the pictures
   showed that this took the house's roof off pieces of houses (35 in Rostock's old town, 58 in Lübeck's, 66
   in the Marais). Where the game cuts a passage through a house, the piece over it starts 4 m up, and it
   came out in another colour than the rest of the house. A piece off the ground is the house's as much as
   the rest; a test now cuts a passage through a house and keeps it one colour. So this stays as it was.
4. **At the date line** a house east of 180° was looked up under a square no file has. No file is near it
   yet. Now wrapped, as `squaresNear` does.
5. The trial scripts downloaded their tiles again on every run. Now only when missing.

Checked after: 606 tests (21 for the roof squares; each new one fails without its fix, the passage one with
the first fix for raised parts), `npx tsc --noEmit`, `npm run build`; merged with `main` as a test (the
doorbell, #92, and one owner per home, #93): `npx tsc --noEmit`, 637 tests and the build pass; only `HANDOFF.md`
to merge by hand (one place: both added a section at the top, keep both).

Pictures after the fixes (`tools/village-shot.mjs`, ten of the places above): every place gets its roofs from
the satellite on as many houses as in the table above. Rostock's old town, Queens, Setagaya, Ealing and the
Sunset get brick reds and greys from dark to light where the video had one pale grey and salmon; the
Marais, Hamburg and Salzburg change little (few flat roofs from the satellite there); Lübeck's pitched roofs,
the control, are as they were. Four of them: `docs/roof-squares-review-fix.jpg`; the pieces over passages
with the first fix for raised parts and now: `docs/roof-squares-passages.jpg`.

### Step 3: the first places, as a pull request: the files made

*Made 6 December 2026, here, in one run of 34 minutes, from the map of 22 November (`20261122_124456_pt`): the
20 wished squares and Rostock's (54,12, the test square), 8.1 MB together. Eleven of them are live since 7
December (below); the other 10 wait in `tools/roof-squares/waiting/`.*

```
node tools/roof-squares/bake.mjs public/roofs 54,12 51,13 47,13 48,10 51,10 50,6 50,7 51,6 51,7 52,13 53,9 \
  53,10 48,2 51,-1 51,0 40,-74 40,-75 35,139 37,-123 -23,-44 -24,-44
```

| square | for | buildings | houses read | red-brown: houses / large | squares of about 200 m with a houses' estimate | file | time |
|---|---|---|---|---|---|---|---|
| 54,12 | Rostock (the test square) | 169,011 | 93,209 | 50 % / 23 % | 13,371 of 14,223 | 101 KB | 29 s (tiles kept) |
| 51,13 | Dresden's area | 539,801 | 354,013 | 59 % / 28 % | 34,407 of 35,733 | 272 KB | 58 s (tiles kept) |
| 47,13 | Salzburg's area | 316,365 | 206,514 | 46 % / 28 % | 33,170 of 37,956 | 250 KB | 107 s |
| 48,10 | the square around Augsburg | 828,299 | 583,555 | 68 % / 44 % | 42,187 of 45,304 | 362 KB | 119 s |
| 51,10 | the square of the Harz and northern Thuringia | 489,143 | 341,341 | 79 % / 39 % | 25,312 of 27,421 | 206 KB | 120 s |
| 50,6 | Cologne | 1,140,351 | 692,994 | 18 % / 10 % | 47,158 of 49,378 | 371 KB | 116 s |
| 50,7 | Cologne | 1,212,164 | 811,412 | 18 % / 9 % | 55,092 of 57,073 | 421 KB | 111 s |
| 51,6 | Cologne | 2,230,156 | 1,358,473 | 20 % / 12 % | 95,327 of 96,739 | 790 KB | 105 s |
| 51,7 | Cologne | 1,945,801 | 1,269,435 | 26 % / 15 % | 91,091 of 92,695 | 751 KB | 110 s |
| 52,13 | Berlin | 1,008,802 | 623,738 | 50 % / 26 % | 51,633 of 53,461 | 426 KB | 113 s |
| 53,9 | Hamburg | 758,957 | 478,942 | 31 % / 19 % | 50,626 of 53,356 | 408 KB | 126 s |
| 53,10 | Hamburg (and Lübeck) | 703,708 | 478,408 | 36 % / 20 % | 43,812 of 45,584 | 351 KB | 134 s |
| 48,2 | Paris | 1,883,228 | 1,202,066 | 66 % / 16 % | 66,089 of 67,762 | 569 KB | 106 s |
| 51,-1 | London | 1,949,705 | 1,150,042 | 40 % / 15 % | 79,692 of 82,725 | 647 KB | 102 s |
| 51,0 | London | 833,703 | 463,451 | 45 % / 17 % | 44,602 of 49,039 | 345 KB | 109 s |
| 40,-74 | New York | 1,765,394 | 1,285,746 | 19 % / 10 % | 43,131 of 43,408 | 388 KB | 65 s |
| 40,-75 | New York | 1,052,435 | 729,931 | 22 % / 15 % | 56,432 of 60,461 | 497 KB | 90 s |
| 35,139 | Tokyo | 5,476,468 | 3,202,707 | 16 % / 6 % | 67,503 of 68,548 | 644 KB | 108 s |
| 37,-123 | San Francisco | 1,000,653 | 827,740 | 33 % / 18 % | 26,172 of 27,141 | 240 KB | 72 s |
| -23,-44 | Rio de Janeiro | 379,492 | 234,469 | 46 % / 22 % | 8,560 of 9,878 | 80 KB | 102 s |
| -24,-44 | Rio de Janeiro (its south) | 5,421 | 3,557 | 38 % / 19 % | 461 of 499 | 5 KB | 47 s |

- The map's tiles took 1.8 GB to download (Tokyo's 235 MB the most; Rostock's and Dresden's were kept from
  step 1); the picture's pieces were read and not kept. One process for all of them used at most 925 MB (on Tokyo's 5.5 million buildings), so GitHub's
  runners (7 GB or more) will do.
- Paris's square reads 66 % red-brown on its houses because most of them stand in the suburbs, where tiled
  roofs are common; its large buildings read 16 %, and in the Marais only 24 of 588 houses come out red-brown.
- **Live since 7 December 2026,** in `public/roofs/` and its `index.json`, 4.8 MB:
  - 47,13, 51,13, 52,13, 48,2 and Cologne's four (50,6, 50,7, 51,6, 51,7): the five places tested against
    aerial photos (below), 3.8 MB, from the first deploy;
  - 35,139 (Tokyo), 54,12 (Rostock) and 51,10 (the Harz, with Wernigerode), for the videos of the 3DA Shorts,
    from the second deploy the same day. Not checked against aerial photos; looked at in the game before
    going live.
- **The other 10 wait** in `tools/roof-squares/waiting/` with their entries in its own `index.json` (the same
  form): 48,10, Hamburg's two, London's two, New York's two, San Francisco and Rio's two. To bring one live, `git mv` its file into `public/roofs/`, move its entry into
  `public/roofs/index.json`, and deploy as usual. The game asks only for the squares that list names.

### The test in five places (7 December 2026)

Five of the places played most, two spots each (the centre, and a suburb or village): the Salzburg area
(Salzburg's old town, Altenmarkt im Pongau), Berlin (Mitte, Zehlendorf), Cologne (the centre, Rodenkirchen),
the Dresden area (the old town, Blasewitz) and Paris (the centre, Saint-Maur-des-Fossés).

**What it costs.** The built game in a fresh browser, with and without the roof squares:

| place | its file | fast connection | slow line (1.6 Mbit/s), first start |
|---|---|---|---|
| the Salzburg area (47,13) | 0.25 MB | no difference | +1.2 s (9.9 → 11.1 s) |
| the Dresden area (51,13) | 0.27 MB | no difference | +1.5 s |
| Cologne (50,6) | 0.37 MB | no difference | +2.0 s |
| Berlin (52,13) | 0.43 MB | no difference | +2.4 s |
| Paris (48,2) | 0.57 MB | no difference | +2.9 s (21.5 → 24.4 s) |

A region's file is downloaded once a device and kept, so only the first start there pays: 12 to 20 % longer
on a slow line. Memory and frame rate do not change (the same buildings, in other colours).

**What it brings.** 13,379 houses against open aerial photos (Berlin's, North Rhine-Westphalia's, Saxony's,
basemap.at, IGN's). A house reads red-brown in the photo where 30 % of its lit roof is (the bake's rule); the
photo's share is a range, from that rule to a looser one with brown and burgundy:

| spot | red-brown in the photo | the game before | with the roof squares |
|---|---|---|---|
| Cologne-Rodenkirchen | 2–6 % | 100 % | 11 % |
| Berlin-Zehlendorf | 30–38 % | 100 % | 42 % |
| Dresden-Blasewitz | 20–29 % | 76 % | 36 % |
| Saint-Maur (Paris) | 26–51 % | 100 % | 65 % |
| Altenmarkt im Pongau | 6–14 % | 100 % | 46 % |
| Cologne, centre | 1–2 % | 40 % | 4 % |
| Berlin-Mitte | 29–35 % | 39 % | 39 %, now in the right blocks |
| Salzburg, old town | 4–10 % | 8 % | 13 % |
| Paris, centre | 2–6 % | 5 % | 3 % |
| Dresden, old town | 5–9 % | 3 % | 27 % |

- Per square of about 200 m, the game's share of red-brown roofs was 56 points off the photo's on average;
  with the roof squares 9 (suburbs and villages 67 → 10, centres 21 → 5).
- Per house, the right kind of roof (red-brown or not) 33 % → 69 %. Which house is red stays a draw; the mix
  per square is what is now right.
- The other roofs in the centres were nearly white; now mid-grey, as in the photos.
- **Still wrong:** too red where real roofs are brownish or dark (Altenmarkt, Saint-Maur, Salzburg's old town):
  the bake's rule for red-brown is probably too loose, and these photos could tune it. In Dresden's old town,
  small flat buildings take the red of the big tiled roofs around them.
- **The scripts** of this test, to run it again after a change to the bake or the game:
  `tools/roof-squares/photo-check/` (its README says how).

### Step 4: the daily wishlist (`.github/workflows/roof-squares.yml`)

- **The database:** a function that returns only what the job needs: the places played often enough, without
  their counts, since this repository, its pull requests and its job's logs are public. Written to
  `docs/supabase/roof_wishlist.sql` and applied on the owner's yes:

  ```sql
  create or replace function public.roof_wishlist(min_plays int default 11)
  returns table (detail text)
  language sql stable security definer set search_path = public as $$
    select detail from play_counts
    where kind = 'city' and detail <> 'other'
    group by detail having sum(n) >= min_plays order by 1
  $$;
  revoke all on function public.roof_wishlist(int) from public, anon, authenticated;
  grant execute on function public.roof_wishlist(int) to service_role;
  ```

  Only the secret key can call it, and it gives no counts: they stay as private as now. Which places count
  (more than ten plays, as the owner said, or played on several days, so that one day's burst does not make a
  place) is settled with the session that keeps the database.
- **The job,** every day (say 04:17 UTC) and by hand from the Actions tab:
  1. asks Supabase for the wishlist (`POST` to `rpc/roof_wishlist` at the address in `src/linkCount.ts`,
     the key from `SUPABASE_SECRET_KEY` in the `apikey` header);
  2. turns each place into one-degree squares (a named city: every square within 15 km of its point in
     `CITIES`; a square: itself);
  3. leaves out those already in `public/roofs/index.json`;
  4. makes the new ones with the tool of step 1;
  5. puts them on the branch `roof-squares/daily` and opens a pull request (or adds to the open one) listing
     the places (never their plays) and a picture of each;
  6. with nothing new: no pull request; the run's summary shows the wishlist and what is already made.
- Nothing goes live from the job itself: the owner merges and deploys as now (see "For the owner").

## Roof shapes: pitched or flat (11 December 2026, on the branch `claude/3da-roofs-cars-olzd43`)

*Milestone 1 of the handoff "3DA, real roofs by region, then real-shaped cars". Not live: it waits for the
owner to read the table below.* The owner, 10 December: the houses looked "a little Minecraft", and in São Paulo
many small houses have flat concrete roofs (laje) where a German suburb has tiled pitched ones. So the game now
builds a gabled or hipped roof in the house's own shape, or leaves it flat, house by house
(`src/game/roofShapes.ts`), the strongest signal first:

1. **A roof shape recorded on the map** (OpenStreetMap's `roof:shape`). The game's map tiles do not carry it, so
   a bake reads it into small files beside the roof squares (`tools/roof-squares/shapes.mjs`, run on GitHub by
   `.github/workflows/roof-shapes.yml`, because Overpass does not answer the cloud sessions): a house with its
   own shape recorded has it; the houses recorded in its square of about 200 m weigh in for the rest.
2. **The satellite's red-brown share** (the roof squares above): red-brown is mostly clay tiles, mostly pitched.
3. **The region's habit** (`src/game/roofRegions.ts`, the table below).
4. **The building itself:** taller than 15 m, smaller than 25 m² or larger than 600 m², round a courtyard, an
   outline no roof fits, raised over a passage, or a well-known sight: flat, everywhere. Houses in a row get
   their ridges along the street, so a terrace looks like a terrace.

A house gets the same roof in every square and on every visit. Snow lies on the slopes at Christmas (a slope
faces the sky as much as a flat roof does), windows stop under the eaves, and the painted ridge of the flat
roofs is only on the flat ones. `?try=noroofs` keeps every roof flat, as before, to compare.

### The table, for the owner to read before it ships

The handoff: "he may know places it gets wrong". Each row is a rough box on the earth, blended into its
neighbours over 1 degree; where no box reaches, the last row. The shares are of small houses (25 to 600 m², up
to 15 m), and only used where the map records nothing. "Red-brown roof seen" and "other roof seen" are used
instead of the first column where the satellite was read (the roof squares' places).

| region | a house alone: pitched | in a row: pitched | red-brown roof seen: pitched | other roof seen: pitched | of the pitched: four-sided | why |
|---|---|---|---|---|---|---|
| Britain and Ireland | 95 % | 95 % | 95 % | 95 % | 30 % | nearly every house and terrace is pitched, mostly grey slate or concrete tiles; flat only on extensions and garages |
| France north of the Massif Central, the Low Countries | 90 % | 90 % | 95 % | 85 % | 25 % | tiled or slate pitched roofs on houses and terraces (every Dutch row is pitched); flat on new cubes and garages |
| Central and northern Europe | 90 % | 90 % | 95 % | 85 % | 15 % | pitched tile roofs are the rule for houses, red in the south and east, anthracite in the west and north; flat ones are modern cubes and garages |
| Southern Europe | 60 % | 60 % | 90 % | 30 % | 40 % | low clay-tile roofs, often hipped, beside flat roof terraces, which take over in the south (Andalusia, the islands, Greece) |
| Eastern Europe and Russia | 85 % | 80 % | 90 % | 80 % | 40 % | village and suburban houses have pitched metal, slate or tile roofs; the towns are blocks of flats, taller and flat anyway |
| North Africa | 8 % | 5 % | 30 % | 5 % | 30 % | flat concrete or mud roofs, used as terraces: it seldom rains; red-brown there is as often bare earth or brick as tiles |
| The Middle East | 8 % | 5 % | 30 % | 5 % | 30 % | flat concrete roofs with a parapet and the water tank, used as terraces |
| South Asia | 15 % | 10 % | 60 % | 10 % | 30 % | flat reinforced-concrete roofs in towns, built to take another floor; pitched mostly in Kerala, the hills and the north-east |
| China and Korea | 55 % | 50 % | 50 % | 50 % | 40 % | village and old-town houses are pitched (grey tiles); in towns most small buildings are flat-roofed concrete |
| Japan | 70 % | 60 % | 90 % | 65 % | 50 % | houses have pitched roofs of dark tiles, slate or metal, gabled or hipped, but many newer ones are boxes with flat roofs (Setagaya, Tokyo, in the aerial photo: 60 % of houses pitched; 11 December 2026) |
| South-East Asia | 75 % | 55 % | 90 % | 70 % | 50 % | heavy rain: pitched tile or metal roofs on houses; the rows of shophouses in towns are often flat |
| North America | 90 % | 15 % | 60 % | 90 % | 40 % | houses have pitched asphalt-shingle roofs; the rowhouses of New York, Philadelphia and Baltimore and the shop strips are flat |
| The dry south-west of the United States | 55 % | 20 % | 85 % | 40 % | 40 % | flat-roofed stucco and adobe-style houses beside pitched tile ones (Arizona, New Mexico, west Texas) |
| Mexico | 20 % | 10 % | 80 % | 10 % | 30 % | flat concrete roofs (azoteas) on most houses in towns; clay-tile pitched roofs in old quarters and highland villages |
| Central America and the Caribbean | 35 % | 15 % | 80 % | 25 % | 40 % | flat concrete roofs in towns (they stand the hurricanes), metal or tile pitched roofs in the countryside |
| Brazil | 35 % | 20 % | 85 % | 10 % | 50 % | red clay-tile roofs (often on four sides) on older and middle-class houses; flat concrete slabs (laje) on the self-built ones, which grow a floor at a time; grey roofs are mostly the slabs |
| The rest of South America | 45 % | 20 % | 80 % | 35 % | 40 % | mixed: flat roofs in Lima, Buenos Aires and the dry north, pitched metal or tile roofs in the south and the highlands |
| Africa south of the Sahara | 70 % | 40 % | 60 % | 70 % | 40 % | corrugated metal or tile pitched roofs on most houses; flat concrete in some city quarters and in the Sahel |
| Australia and New Zealand | 95 % | 80 % | 95 % | 95 % | 60 % | hipped tile or metal roofs on nearly every house |
| elsewhere | 60 % | 40 % | 90 % | 50 % | 35 % | nothing known: about as many pitched as flat |

Changed after the photo check below: Japan (was 85 % for a house alone and 80 % for a grey roof).

### Against aerial photos (11 December 2026)

48 houses a place, drawn at random within 350 m of the start (the houses the game decides about), cut out of an
open aerial photo with their outline, numbered, and read by eye as pitched, flat or "can't tell" **without the
game's answer** on the sheet; then compared (`tools/roof-squares/photo-check/`, `shapes-*.{mjs,py}`). The
reading was mine (the session's), not a person's: trees, shade and leaning buildings leave many "can't tell".

| place | photo: pitched | the game: pitched | right per house | right per house, all flat (before) | can't tell |
|---|---|---|---|---|---|
| Cologne-Rodenkirchen (suburb) | 60 % | 77 % | 66 % (23 of 35) | 40 % | 13 |
| Salzburg, old town | 75 % | 71 % | 62 % (15 of 24) | 25 % | 24 |
| Tokyo, Setagaya | 60 % | 70 % | 57 % (17 of 30) | 40 % | 18 |
| Rio, Copacabana | 13 % | 24 % | 67 % (30 of 45) | 87 % | 3 |
| Cologne, centre | 25 % | 85 % | 35 % (14 of 40) | 75 % | 8 |
| São Paulo (Paraisópolis, Pinheiros) | not checked | 28 %, 22 % | | | |

- **The share is what to read.** Which house of a street is pitched is a draw (as with the roof colours), so
  even a perfect share gets many single houses wrong: where 60 % are pitched, a perfect share gets about half
  of the houses right one by one.
- **Right:** Salzburg's old town and the suburbs are about right. Tokyo was too pitched (87 %) and is now
  70 %, after Japan's row was lowered.
- **Wrong: central Cologne**, 85 % pitched in the game, 25 % in the photo. Its small buildings are mostly
  flat-roofed post-war blocks of 4 to 5 floors; the satellite sees grey roofs, and grey roofs in central
  Europe are mostly pitched. Nothing in a building's shape tells a rebuilt centre from an old one: Salzburg's
  old town has the same blocks against taller neighbours, and 7 of 10 of them are pitched. The map's
  recorded roof shapes are what can tell (step 1 above): the bake was running when this was written.
- **Copacabana** is a little too pitched (24 % against 13 %): Brazil's row is for the whole country.
- **São Paulo** could not be checked: GeoSampa's map service offers only the index of its photos, and no
  other open aerial photo of São Paulo answers from here. The owner knows it: Paraisópolis gets 28 % pitched
  roofs, Pinheiros 22 %.
- The photos: basemap.at (CC BY 4.0), Geobasis NRW (dl-de/zero-2-0), Prefeitura do Rio (Mosaico 2024, 15 cm),
  GSI Japan (seamless photo). The sheets are not kept in the repository; the scripts make them again.

### What it costs, and the pictures (11 December 2026)

Taken with `tools/roof-shots.mjs` at a phone's screen size (390 × 844, `PHONE=1`), each place once with every
roof flat (`?try=noroofs`) and once with the roofs. The triangles are those of the town's buildings when the
place has loaded; the times are how long building them took, once when the town loads (not each frame),
in this cloud's software-drawn browser: a real phone's times differ, the ratios are what to read.

| place | buildings | pitched | triangles, flat → with roofs | building them (ms) | deciding the roofs (ms) |
|---|---|---|---|---|---|
| São Paulo, Paraisópolis | 3,981 | 1,072 | 51,279 → 63,107 (+23 %) | 189 → 270 | 119 |
| São Paulo, Jardim Europa | 2,213 | 465 | 49,152 → 55,983 (+14 %) | 170 → 187 | 101 |
| Rio, Copacabana | 1,559 | 252 | 23,024 → 25,492 (+11 %) | 97 → 120 | 37 |
| Berlin-Zehlendorf | 2,138 | 1,395 | 48,024 → 63,489 (+32 %) | 120 → 257 | 101 |
| Salzburg, old town | 2,412 | 902 | 48,299 → 56,181 (+16 %) | 147 → 193 | 54 |
| Tokyo, Setagaya | 9,099 | 5,590 | 139,568 → 222,823 (+60 %) | 412 → 992 | 318 |
| New York, Park Slope | 6,131 | 800 | 96,185 → 102,667 (+7 %) | 296 → 312 | 219 |

- **Triangles:** a pitched roof is about 25 triangles where a flat one is 10 (a hipped rectangle 20, an L
  shape 22). Before a roof was cut only where a crease runs, Setagaya had 13,258 more triangles for 292 test
  roofs, 37.6 a roof; now 25.3. The test holds every place under 1.8 × its flat triangles and 30 a roof.
- **Time:** the most is Setagaya, the densest place of small houses anywhere in the list: about 0.9 s more to
  build its town the first time, in this software browser. Everywhere else it is 0.06 to 0.24 s more, deciding the
  roofs included. They add no draw calls: a roof goes into the same mesh as its walls
  (`src/scene/buildingsMesh.ts`). The frame rate was not measured.
- **Pictures** (left every roof flat, right with the roofs; top the game's camera tilted back, below from
  above): `roofs-saopaulo-paraisopolis.jpg`, `roofs-saopaulo-jardimeuropa.jpg`, `roofs-rio-copacabana.jpg`,
  `roofs-berlin-zehlendorf.jpg`, `roofs-salzburg.jpg`, `roofs-tokyo-setagaya.jpg`, `roofs-newyork-parkslope.jpg`.

![Tokyo, Setagaya, before and after](roofs-tokyo-setagaya.jpg)

![Berlin-Zehlendorf, before and after](roofs-berlin-zehlendorf.jpg)

## Later, not now

- **Large buildings** from their own estimate (they are greyer: São Paulo 27 % red against 70 % for houses).
- **Heights:** the same squares could carry GHSL's average building height (100 m, the whole world, CC BY 4.0)
  for buildings with nothing recorded around them, in place of the flat 5 m.
- **The satellite trees** (`docs/trees.md`, parked for the cost of hosting the world): the same job could
  make them for the wished places only, beside the roofs, at no cost.
- **Each house its own colour** for the places played most (say over 100 plays), from sharp aerial photos
  where they are open: Bavaria's DOP, Austria's basemap.at, France, the Netherlands, Switzerland, the USA.
- **A new picture** once a year or when ESA publishes one; the files say which picture they came from.
- **A tighter rule for red-brown**, tuned on the aerial photos of the test in five places, and the files made
  again (about 1.5 minutes a square).
- **Smaller files for slow lines:** a quarter of a degree instead of a whole one would cut the first start's
  extra download by about four.

## Licences

ESA's picture: CC BY 4.0, credit as above. The buildings are OpenStreetMap's (ODbL), as now. The files mix
both, so they are published as open as the map: anyone may reuse them, with both credits.
