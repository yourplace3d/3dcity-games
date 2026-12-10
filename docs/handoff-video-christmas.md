# Handoff to the video session: Christmas in 3DA (8 December 2026)

From session_01SDAhzEu4XYHTEvAgqUSt1E, which built Christmas (#104) and the snow, on the owner's "send me a
handoff for the video session". Everything here is what a player sees, so it fits the Shorts' rule. The details
are in `README.md` ("Christmas", "Snow at Christmas") in `yourplace3d/3dcity-games`.

**With the review's pull request (9 December; `HANDOFF.md` has it):** the firs carry snow and the sports grounds
lie under it; a Christmas wish opened after 26 December greets without a tree; and the Christmas trophy, which was
not live on 8 December, though the handoff said so.

**From the evening of 9 December it snows everywhere at Christmas,** in Rio, Sydney and Dubai too (until then
north of 35° only). A clip's script on that, with links and camera values: `docs/handoff-video-snow-in-rio.md`.

## Live since 8 December, 18:41 UTC (https://mindmacher.com/3da/)

- **Every visit begins with a Christmas run**, 1 to 26 December by the player's own clock, for every player, new
  or not, whichever way of playing they chose. Not in "Where am I?", nor on a friend's run, party or birthday link.
- **The tree is already on the roof of the car the player starts beside**, seen as the camera comes down: "The
  car beside you has a Christmas tree on its roof". Getting in starts the run.
- **A run of three, all to one home**: the player's own flat or house in the part of town loaded, else "a family
  on <street>":
  1. **the tree**, lying on the roof, tied down, with O Tannenbaum on the car radio (the song bar: "♪ O Christmas
     Tree", in German "♪ O Tannenbaum"). Brought home, it stands lit by the door, lights twinkling and a glow on
     the ground, until 6 January;
  2. **the presents**, from a bookshop or shop, the biggest on the roof: red with a gold ribbon and bow (green on
     a red car);
  3. **Santa's missing sled**, from the post office (else a bike shop or hardware store): the car sits in Santa's
     sleigh, red with a gold edge, two reindeer in front (the left one's nose red) trotting as fast as the car
     goes, with Jingle Bells.
  On foot, the tree rides on the shoulder, the present in the arms, the sled is pulled behind.
- **The end**: "Merry Christmas!" ("Frohe Weihnachten!") and the button "Send Merry Christmas to…" ("Frohe
  Weihnachten schicken an …"): a card that makes a wish link (whom it is for, who sends it, an address if wanted).
  The link (`?xmas=Anna&from=Adam`, `&home=1` with an address) starts the friend beside a car with a tree on its
  roof: "Merry Christmas, Anna! Adam sent you a tree: it's on the car beside you". `?wish=christmas` opens the
  card straight away.

## Snow (live from 8 December, evening, #105)

At Christmas, everywhere (until the evening of 9 December north of 35° only: not Los Angeles, Rio or Sydney): flakes falling
over the picture, bigger and faster near the camera as the car drives; snow on the roofs and a cap of it on the trees
(from 10 December 2026, evening, on their tops alone: before, from close above, a crown was all white and was taken
for a rock);
fields, parks, lawns and woods white. The streets stay as they are. In a leaned-back view the flakes fall down the
picture.

## Filming it

- **Any day:** `?try=christmas` turns the Christmas runs on (after 26 December too), `?try=nochristmas` off.
  `?try=snow` makes it snow anywhere on any day, `?try=nosnow` never. Several at once with
  commas: `?try=christmas,nosnow`.
- **A trailer script that expects a plain run of three:** in December the first run of every visit is the
  Christmas run. Add `?try=nochristmas` to keep a scene as it was.
- **German:** the browser's language (Playwright: `newContext({ locale: 'de-DE' })`), or `3da-lang` = `de` in
  localStorage.
- **A street of lit trees:** the trees brought home are kept in localStorage `3da-xmas`, the newest 12, e.g.
  `{"trees":[{"lat":49.4521,"lon":11.0767,"until":"2027-01-06"}]}`; each stands by the building at that point,
  off the street.
- **The camera:** `game.director = (dt, follow) => ({ x, y, h, yaw, tilt })` places it (metres east and north in
  the square, height, turn, lean back); `game.director = null` hands it back. From straight above at 16 to 24 m the
  loads show best (the tree on the roof, the present, the sleigh and its reindeer).
- **Stills of every step:** `SHOTS=<folder> node tools/christmas-test.mjs` on real Nuremberg tiles: the tree on the
  car at the start, on the roof, standing at the home, the present, the sleigh, the result and the wish card. Its
  helpers move a run along by script (`driveTo` puts the car on the next ring; `noHurry` gives a load all the time
  it needs while the slow test browser takes pictures).
- **Places that looked good:** Nuremberg's old town at Geiersberg, `#49.45570,11.07340` (snowy pitched roofs,
  flakes over the dark street; leaned back at 45 m with tilt 0.9, the walls, windows and falling snow); Berlin's
  Kulturforum by the Tiergarten, `#52.51280,13.36700` (a white park, snow on the trees, dark roads).
- **Not shown:** in "Where am I?" there are no Christmas runs, no trees at homes and no snow: they would give
  the city away.
