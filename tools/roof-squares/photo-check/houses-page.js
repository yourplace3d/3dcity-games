// Runs in the page for houses.mjs: the game's own modules from the dev server. For each place, every building whose
// colour `LocalColours.house` decides with or without the roof squares: its outline (lon, lat), and its roof
// both ways, as the game's world.ts asks (the middle of the whole outline, the game's height).
const T = await import('/src/geo/tiles.ts');
const P = await import('/src/geo/polygon.ts');
const PR = await import('/src/geo/projection.ts');
const H = await import('/src/game/localHeights.ts');
const L = await import('/src/game/localColours.ts');
const R = await import('/src/geo/roofSquares.ts');
const gameHeight = (h) => (h <= 18 ? h : 18 + (h - 18) * 0.3);
const places = __PLACES__;
const out = {};
for (const [name, [lat, lon]] of Object.entries(places)) {
  const c = { lat, lon };
  const tiles = await T.fetchTiles(T.tilesForSquare(c, 1500, T.DATA_ZOOM));
  const data = T.parseTiles(tiles, c, 1500);
  const proj = PR.makeProjector(c);
  const lowPlace = (tile) => (data.tallShare.get(tile) ?? 1) < L.LOW_PLACE;
  H.localHeights(data.buildings, data.heights, proj, (tile, e, n) => {
    const ll = proj.toLngLat(e, n);
    return lowPlace(tile) && L.tiledRoofs(ll.lat, ll.lon);
  });
  const roofs = await R.loadRoofSquares(c, 1500);
  const before = L.localColours(data.colours, proj, lowPlace, null);
  const after = L.localColours(data.colours, proj, lowPlace, roofs);
  const seen = new Set();
  const houses = [];
  const others = [];
  let buildings = 0;
  for (const b of data.buildings) {
    // a building cut at a tile's edge comes in pieces sharing one whole outline; the map's number is shared by many
    const key = b.whole ?? null;
    if (key !== null) {
      if (seen.has(key)) continue;
      seen.add(key);
    }
    buildings++;
    const whole = b.whole ?? b.poly;
    const [x0, y0, x1, y1] = P.ringBounds(whole.outer);
    const e = (x0 + x1) / 2;
    const n = (y0 + y1) / 2;
    const spec = { id: b.id, tile: b.tile, height: gameHeight(b.height), poly: b.poly, whole: b.whole };
    const hb = before.house(e, n, spec);
    const ha = after.house(e, n, spec);
    if (!hb && !ha) {
      // the rest, for the pictures: their roof is the same either way
      others.push({ ring: whole.outer.map(([x, y]) => { const p = proj.toLngLat(x, y); return [Math.round(p.lon * 1e6) / 1e6, Math.round(p.lat * 1e6) / 1e6]; }), roof: `#${before.at(e, n, b.id, b.tile).getHexString()}` });
      continue;
    }
    const roofB = hb ? hb.roof : before.at(e, n, b.id, b.tile);
    const roofA = ha ? ha.roof : after.at(e, n, b.id, b.tile);
    const ll = proj.toLngLat(e, n);
    const est = roofs?.houses(ll.lon, ll.lat) ?? null;
    houses.push({
      id: b.id ?? null,
      ring: whole.outer.map(([x, y]) => { const p = proj.toLngLat(x, y); return [Math.round(p.lon * 1e7) / 1e7, Math.round(p.lat * 1e7) / 1e7]; }),
      mid: [Math.round(ll.lon * 1e7) / 1e7, Math.round(ll.lat * 1e7) / 1e7],
      area: Math.round(Math.abs(P.signedArea(whole.outer))),
      height: Math.round(b.height * 10) / 10,
      low: lowPlace(b.tile ?? ''),
      before: { roof: `#${roofB.getHexString()}`, house: !!hb, pitched: !!hb?.pitched },
      after: { roof: `#${roofA.getHexString()}`, house: !!ha, pitched: !!ha?.pitched },
      cell: [R.cellX(ll.lon), R.cellY(ll.lat)],
      est: est && { n: est.n, share: Math.round(est.share * 1000) / 1000, borrowed: est.borrowed },
    });
  }
  out[name] = { at: [lat, lon], buildings, houses, others, countsBefore: before.counts, countsAfter: after.counts, roofs: !!roofs };
}
return JSON.stringify(out);
