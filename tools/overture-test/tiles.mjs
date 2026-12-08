// Overture's own buildings tiles (PMTiles, one file for the world) for the six squares: tiles, size, load time,
// buildings and which fields they carry. Needs the PMTiles reader beside it: cd tools/overture-test &&
// npm i --no-save pmtiles@4 undici@6 && node tiles.mjs. Overture says these hosted tiles are for inspection,
// not production.
import { PMTiles, FetchSource } from 'pmtiles';
import { createRequire } from 'node:module';
const req = createRequire(new URL('../../package.json', import.meta.url));
const { VectorTile } = await import(req.resolve('@mapbox/vector-tile'));
const Pbf = (await import(req.resolve('pbf'))).default;
// node's fetch does not use the proxy on its own
const { ProxyAgent, setGlobalDispatcher } = await import('undici').catch(() => ({}));
if (ProxyAgent && process.env.HTTPS_PROXY) setGlobalDispatcher(new ProxyAgent(process.env.HTTPS_PROXY));
const p = new PMTiles(new FetchSource('https://overturemaps-extras-us-west-2.s3.amazonaws.com/tiles/2026-11-18.0/buildings.pmtiles'));
const h = await p.getHeader();
console.log('zoom', h.minZoom, '-', h.maxZoom, 'tile type', h.tileType, 'compression', h.tileCompression);
const places = { Altenmarkt: [48.0006, 12.5378], Blasewitz: [51.0505, 13.8040], Queens: [40.6900, -73.8580], SaoPaulo: [-23.5890, -46.6340], Tokyo: [35.6460, 139.6530], MexicoCity: [19.3467, -99.1617] };
const z = h.maxZoom;
const tileOf = (lat, lon) => { const n = 2 ** z; const x = Math.floor(((lon + 180) / 360) * n); const r = (lat * Math.PI) / 180; return [x, Math.floor(((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * n)]; };
for (const [name, [lat, lon]] of Object.entries(places)) {
  // the tiles a 1.5 km square touches
  const dlat = 750 / 111320, dlon = 750 / (111320 * Math.cos((lat * Math.PI) / 180));
  const [x0, y0] = tileOf(lat + dlat, lon - dlon), [x1, y1] = tileOf(lat - dlat, lon + dlon);
  let bytes = 0, features = 0, tiles = 0;
  const keys = {};
  const t = Date.now();
  for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) {
    const r = await p.getZxy(z, x, y);
    if (!r) continue;
    tiles++; bytes += r.data.byteLength;
    const vt = new VectorTile(new Pbf(new Uint8Array(r.data)));
    for (const ln of Object.keys(vt.layers)) {
      const l = vt.layers[ln];
      for (let i = 0; i < l.length; i++) { features++; for (const k of Object.keys(l.feature(i).properties)) keys[k] = (keys[k] ?? 0) + 1; }
    }
  }
  console.log(`${name}: ${tiles} tiles at z${z}, ${Math.round(bytes / 1024)} KB, ${features} features, ${((Date.now() - t) / 1000).toFixed(1)} s | fields: ${Object.entries(keys).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${Math.round(100 * n / features)}%`).join(', ')}`);
}
