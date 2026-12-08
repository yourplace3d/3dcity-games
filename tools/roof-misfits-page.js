// Runs in the page for tools/roof-misfits.mjs: the game's own modules, imported from the dev server.
const T = await import('/src/geo/tiles.ts');
const P = await import('/src/geo/polygon.ts');
const PR = await import('/src/geo/projection.ts');
const H = await import('/src/game/localHeights.ts');
const L = await import('/src/game/localColours.ts');
const NONRES = new Set(['industrial', 'commercial', 'retail', 'school', 'university', 'college', 'hospital', 'railway', 'military', 'garages', 'cemetery', 'kindergarten', 'stadium', 'bus_station', 'library', 'theme_park', 'zoo']);
const POIS = new Set(['shop', 'restaurant', 'cafe', 'fast_food', 'bar', 'pub', 'bank', 'pharmacy', 'grocery', 'clothing_store', 'hotel', 'fuel', 'car', 'office', 'place_of_worship', 'town_hall', 'police', 'fire_station', 'post', 'hospital', 'school', 'kindergarten']);
const places = __PLACES__;
const out = [];
for (const [name, [lat, lon]] of Object.entries(places)) {
  const c = { lat, lon };
  const tiles = await T.fetchTiles(T.tilesForSquare(c, 1500, T.DATA_ZOOM));
  const data = T.parseTiles(tiles, c, 1500);
  const proj = PR.makeProjector(c);
  H.localHeights(data.buildings, data.heights, proj);
  // land use and points of interest, in the square's metres
  const lu = [], pois = [];
  for (const t of tiles) {
    const n = 2 ** t.z;
    const toLocal = (ext) => (px, py) => { const X = (t.x + px / ext) / n, Y = (t.y + py / ext) / n; return proj.toLocal(X * 360 - 180, (Math.atan(Math.sinh(Math.PI * (1 - 2 * Y))) * 180) / Math.PI); };
    const l = t.tile.layers.landuse;
    for (let i = 0; l && i < l.length; i++) { const f = l.feature(i); if (f.type !== 3 || !NONRES.has(f.properties.class)) continue; const tl = toLocal(l.extent); for (const ring of f.loadGeometry()) lu.push({ cls: f.properties.class, ring: ring.map((p) => tl(p.x, p.y)) }); }
    const p = t.tile.layers.poi;
    for (let i = 0; p && i < p.length; i++) { const f = p.feature(i); if (f.type !== 1 || !POIS.has(f.properties.class)) continue; const tl = toLocal(p.extent); const q = f.loadGeometry()[0][0]; pois.push(tl(q.x, q.y)); }
  }
  const colours = L.localColours(data.colours, proj, (tile) => (data.tallShare.get(tile) ?? 1) < L.LOW_PLACE);
  const counts = { houses: 0, nonResLand: 0, raised: 0, long: 0, withPoi: 0, any: 0 };
  const byClass = {};
  for (const b of data.buildings) {
    const whole = b.whole ?? b.poly;
    const [x0, y0, x1, y1] = P.ringBounds(whole.outer);
    const got = colours.house((x0 + x1) / 2, (y0 + y1) / 2, { id: b.id, tile: b.tile, height: b.height, poly: b.poly, whole });
    if (!got) continue;
    counts.houses++;
    const mid = P.centroid(whole.outer);
    const land = lu.find((a) => P.pointInRing(mid, a.ring));
    if (land) { counts.nonResLand++; byClass[land.cls] = (byClass[land.cls] ?? 0) + 1; }
    const raised = b.minHeight > 0.5;
    if (raised) counts.raised++;
    // smallest rectangle's sides
    let best = Infinity, ratio = 1;
    const o = whole.outer;
    for (let i = 0; i < o.length; i++) { const [ax, ay] = o[i], [bx, by] = o[(i + 1) % o.length]; const len = Math.hypot(bx - ax, by - ay); if (len < 0.5) continue; const ux = (bx - ax) / len, uy = (by - ay) / len; let lo = 1e9, hi = -1e9, lo2 = 1e9, hi2 = -1e9; for (const [x, y] of o) { const a = x * ux + y * uy, d = -x * uy + y * ux; lo = Math.min(lo, a); hi = Math.max(hi, a); lo2 = Math.min(lo2, d); hi2 = Math.max(hi2, d); } const A = (hi - lo) * (hi2 - lo2); if (A < best) { best = A; ratio = Math.max(hi - lo, hi2 - lo2) / Math.max(0.1, Math.min(hi - lo, hi2 - lo2)); } }
    const long = ratio > 3;
    if (long) counts.long++;
    const poi = pois.some((q) => P.pointInRing(q, whole.outer));
    if (poi) counts.withPoi++;
    if (land || raised || long || poi) counts.any++;
  }
  out.push(`${name}: red-roof houses ${counts.houses}; in non-residential land ${counts.nonResLand} ${JSON.stringify(byClass)}; raised ${counts.raised}; long and thin (>3:1) ${counts.long}; with a shop or service inside ${counts.withPoi}; any of these ${counts.any} (${Math.round((100 * counts.any) / Math.max(1, counts.houses))}%)`);
}
return out.join('\n');
