// The roof squares (docs/roof-squares.md): files made by the tool, read by the game; a house's roof from
// what the satellite saw around it, the same from every square; a file used for a whole visit or not at all.
import { Color } from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { encode, cellX as toolX, cellY as toolY, squareOfCell as toolSquare, type Estimate } from '../tools/roof-squares/format.mjs';
import type { Polygon, Pt } from '../src/geo/polygon';
import { makeProjector, type LngLat } from '../src/geo/projection';
import { cellX, cellY, readRoofFile, roofSquaresOf, squareOfCell, squaresNear, type RoofSquares } from '../src/geo/roofSquares';
import { localColours } from '../src/game/localColours';
import { carvePassages } from '../src/game/passages';

const est = (share: number, red: [number, number, number] | null, other: [number, number, number] | null, n = 40, borrowed = false): Estimate => ({ n, share, red, other, borrowed });

// Rostock's old town
const ROSTOCK: LngLat = { lat: 54.0887, lon: 12.1405 };

describe('a roof squares file', () => {
  it('is read as the tool wrote it', () => {
    const cx = cellX(ROSTOCK.lon);
    const cy = cellY(ROSTOCK.lat);
    expect([cx, cy]).toEqual([toolX(ROSTOCK.lon), toolY(ROSTOCK.lat)]);
    const cells = [
      { cx, cy, houses: est(0.6, [170, 130, 120], [150, 148, 145]), large: est(0.2, [160, 135, 125], [140, 140, 140], 300, true) },
      { cx: cx + 1, cy, houses: est(0, null, [120, 120, 125], 12, true) },
      { cx: cx + 300, cy: cy + 2, large: est(1, [180, 120, 110], null, 7) },
    ];
    const file = readRoofFile(encode({ lat0: 54, lon0: 12, year: 2021, cells }));
    expect(file.square).toBe('54,12');
    const a = file.at(cx, cy)!;
    expect(a.houses).toEqual({ n: 40, share: Math.round(0.6 * 255) / 255, red: [170, 130, 120], other: [150, 148, 145], borrowed: false });
    expect(a.large).toEqual({ n: 255, share: Math.round(0.2 * 255) / 255, red: [160, 135, 125], other: [140, 140, 140], borrowed: true });
    const b = file.at(cx + 1, cy)!;
    expect(b.houses?.share).toBe(0);
    expect(b.houses?.other).toEqual([120, 120, 125]);
    expect(b.houses?.borrowed).toBe(true);
    expect(b.large).toBeNull();
    expect(file.at(cx + 300, cy + 2)?.houses).toBeNull();
    expect(file.at(cx + 300, cy + 2)?.large?.red).toEqual([180, 120, 110]);
    // a square of about 200 m with nothing, and one outside the file
    expect(file.at(cx + 2, cy)).toBeNull();
    expect(file.at(cx - 5, cy - 5)).toBeNull();
  });

  it('refuses anything else', () => {
    const good = encode({ lat0: 54, lon0: 12, year: 2021, cells: [{ cx: cellX(12.1), cy: cellY(54.1), houses: est(0.5, [170, 130, 120], [150, 150, 150]) }] });
    expect(() => readRoofFile(new TextEncoder().encode('<!doctype html><html></html>'))).toThrow();
    expect(() => readRoofFile(good.subarray(0, good.length - 1))).toThrow();
    const other = good.slice();
    other[3] = 2;
    expect(() => readRoofFile(other)).toThrow();
  });
});

describe('the one-degree squares', () => {
  it('give a square of about 200 m the file its middle is in, as the tool does', () => {
    for (const [lon, lat] of [[12.9999, 54.5], [13.0001, 54.5], [12.5, 54.0001], [12.5, 53.9999], [-0.0001, 51.5], [-74.0001, 40.7]]) {
      const [cx, cy] = [cellX(lon), cellY(lat)];
      const [la, lo] = toolSquare(cx, cy);
      expect(squareOfCell(cx, cy)).toBe(`${la},${lo}`);
    }
  });

  it('answer a spot from the file that holds its square of about 200 m, also across an edge', () => {
    const lat = 54.5;
    const cy = cellY(lat);
    // the square of about 200 m across 13° E: its middle is east of it, so 54,13's file holds it
    const cx = cellX(13);
    expect(squareOfCell(cx, cy)).toBe('54,13');
    const west = readRoofFile(encode({ lat0: 54, lon0: 12, year: 2021, cells: [{ cx: cx - 1, cy, houses: est(0.1, [170, 130, 120], [150, 150, 150]) }] }));
    const east = readRoofFile(encode({ lat0: 54, lon0: 13, year: 2021, cells: [{ cx, cy, houses: est(0.9, [170, 130, 120], [150, 150, 150]) }] }));
    const roofs = roofSquaresOf([west, east]);
    // a spot in it west of 13° E, in the one-degree square 54,12, and one east of 13°
    expect(cellX(12.9998)).toBe(cx);
    expect(roofs.houses(12.9998, lat)?.share).toBeCloseTo(0.9, 2);
    expect(roofs.houses(13.001, lat)?.share).toBeCloseTo(0.9, 2);
    // the square west of it is 54,12's
    expect(roofs.houses(12.999, lat)?.share).toBeCloseTo(0.1, 2);
    // without the east file its square has nothing: never the west file's
    expect(roofSquaresOf([west]).houses(12.9998, lat)).toBeNull();
  });

  it('are found around a square of the game, also at the date line', () => {
    expect(squaresNear({ lat: 54.5, lon: 12.5 }, 1250)).toEqual(['54,12']);
    expect(squaresNear({ lat: 54.0005, lon: 12.9995 }, 1250).sort()).toEqual(['53,12', '53,13', '54,12', '54,13']);
    expect(squaresNear({ lat: -17.5, lon: 179.999 }, 1250).sort()).toEqual(['-18,-180', '-18,179']);
  });

  it('answer a spot east of the date line from a square of the game west of it', () => {
    const [lon, lat] = [-179.9995, -17.5];
    const file = readRoofFile(encode({ lat0: -18, lon0: -180, year: 2021, cells: [{ cx: cellX(lon), cy: cellY(lat), houses: est(0.4, [170, 130, 120], [150, 150, 150]) }] }));
    const roofs = roofSquaresOf([file]);
    expect(roofs.houses(lon, lat)?.share).toBeCloseTo(0.4, 2);
    // the same spot as a square centred at 179.999 E has it: 180.0005
    expect(roofs.houses(lon + 360, lat)?.share).toBeCloseTo(0.4, 2);
  });
});

/** A house as a rectangle of w × d metres, its corner `de`, `dn` metres from `at`, in the metres of a square around `centre`. */
function house(at: LngLat, centre: LngLat, de: number, dn: number, w: number, d: number): Polygon {
  const v = makeProjector(at);
  const sq = makeProjector(centre);
  const pt = (e: number, n: number): Pt => {
    const ll = v.toLngLat(de + e, dn + n);
    return sq.toLocal(ll.lon, ll.lat);
  };
  return { outer: [pt(0, 0), pt(w, 0), pt(w, d), pt(0, d)], holes: [] };
}
const middle = (p: Polygon): [number, number] => {
  const xs = p.outer.map((q) => q[0]);
  const ys = p.outer.map((q) => q[1]);
  return [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2];
};
const hex = (c: Color | undefined) => c?.getHexString();
const hslOf = (c: Color) => {
  const hsl = { h: 0, s: 0, l: 0 };
  c.getHSL(hsl, 'srgb');
  return hsl;
};

/** the same estimate everywhere */
const everywhere = (share: number, n = 60): RoofSquares => {
  const e = { n, share, red: [162, 139, 127] as [number, number, number], other: [150, 148, 144] as [number, number, number], borrowed: false };
  return { houses: () => e, large: () => null };
};

describe('a house’s roof from the satellite', () => {
  it('is red-brown in about the share the satellite saw, the rest in its other colour', () => {
    for (const share of [0, 0.3, 0.7, 1]) {
      const colours = localColours([], makeProjector(ROSTOCK), () => true, everywhere(share));
      let red = 0;
      for (let k = 0; k < 1000; k++) {
        const poly = house(ROSTOCK, ROSTOCK, (k % 40) * 30, Math.floor(k / 40) * 30, 9 + (k % 7), 8 + (k % 5));
        const got = colours.house(...middle(poly), { id: String(5000 + k), tile: '', height: 7, poly })!;
        expect(got.pitched).toBe(true);
        const { h, s } = hslOf(got.roof);
        if (s > 0.3 && h * 360 < 30) red++;
      }
      expect(colours.counts.satellite).toBe(1000);
      expect(colours.counts.satelliteRed).toBe(red);
      expect(red / 1000, `share ${share}`).toBeCloseTo(share, 1);
    }
  });

  it('is the same from every square', () => {
    const north = { lat: ROSTOCK.lat + 750 / 111250, lon: ROSTOCK.lon };
    for (let k = 0; k < 30; k++) {
      const seen = [ROSTOCK, north].map((centre) => {
        const colours = localColours([], makeProjector(centre), () => true, everywhere(0.5));
        const poly = house(ROSTOCK, centre, -200 + k * 21, 300 - k * 13, 8 + (k % 7) * 1.3, 7 + (k % 4) * 2.1);
        const got = colours.house(...middle(poly), { id: '5', tile: '14/8742/5265', height: 7, poly });
        return [hex(got?.walls), hex(got?.roof)];
      });
      expect(seen[1], `house ${k}`).toEqual(seen[0]);
    }
  });

  it('leaves a house as it was where the satellite saw nothing', () => {
    const none: RoofSquares = { houses: () => null, large: () => null };
    const a = localColours([], makeProjector(ROSTOCK));
    const b = localColours([], makeProjector(ROSTOCK), () => true, none);
    for (let k = 0; k < 20; k++) {
      const poly = house(ROSTOCK, ROSTOCK, k * 25, 0, 9 + (k % 5), 8 + (k % 3));
      const asked = { id: String(1000 + k), tile: '', height: 6, poly };
      const [x, y] = middle(poly);
      expect(b.house(x, y, asked)).toEqual(a.house(x, y, asked));
    }
    expect(b.counts.satellite).toBe(0);
  });

  it('keeps a recorded colour, and leaves tall and large buildings alone', () => {
    const colours = localColours([{ x: 0, y: 0, colour: '#6b8e9b', height: 6, id: 'recorded' }], makeProjector(ROSTOCK), () => true, everywhere(1));
    const poly = house(ROSTOCK, ROSTOCK, -6, -5, 12, 10);
    expect(colours.house(...middle(poly), { id: 'recorded', height: 6, poly })).toBeNull();
    const other = house(ROSTOCK, ROSTOCK, 300, 300, 12, 10);
    expect(colours.house(...middle(other), { id: 'a', height: 18, poly: other })).toBeNull();
    const big = house(ROSTOCK, ROSTOCK, 300, 300, 30, 25);
    expect(colours.house(...middle(big), { id: 'a', height: 8, poly: big })).toBeNull();
  });

  it('gives the piece of a house over a passage the roof of the rest of it', () => {
    // where a street runs through a house the game cuts a way through it (`carvePassages`): the piece over
    // the way starts above the ground, and is still that house. Today's tiled red, the satellite's, and flat.
    for (const [roofs, low] of [[null, true], [everywhere(1), true], [everywhere(0.5), false]] as const) {
      const colours = localColours([], makeProjector(ROSTOCK), () => low, roofs);
      const whole = house(ROSTOCK, ROSTOCK, 120, 80, 14, 10);
      const [x, y] = middle(whole);
      const { shapes } = carvePassages([{ poly: whole, whole, height: 9, minHeight: 0, id: 'gate', tile: '' }], [{ kind: 'service', widthM: 3.5, pts: [[x, y - 30], [x, y + 30]], bridge: false }]);
      expect(shapes.filter((s) => s.minHeight > 0.5)).toHaveLength(1);
      expect(shapes.filter((s) => s.minHeight === 0)).toHaveLength(2);
      const look = shapes.map((s) => colours.house(x, y, s)).map((g) => g && { walls: hex(g.walls), roof: hex(g.roof), pitched: g.pitched });
      expect(look[0]).not.toBeNull();
      expect(look[0]!.pitched).toBe(low);
      for (const l of look) expect(l).toEqual(look[0]);
    }
  });

  it('is flat over the walls it had where roofs are not tiled, or in a city’s middle', () => {
    const QUEENS: LngLat = { lat: 40.7282, lon: -73.7949 };
    for (const [at, lowPlace] of [[QUEENS, () => true], [ROSTOCK, () => false]] as const) {
      const plain = localColours([], makeProjector(at), lowPlace);
      const seen = localColours([], makeProjector(at), lowPlace, everywhere(0));
      const poly = house(at, at, 40, 60, 10, 9);
      const [x, y] = middle(poly);
      const asked = { id: '77', tile: '', height: 8, poly };
      expect(plain.house(x, y, asked)).toBeNull();
      const got = seen.house(x, y, asked)!;
      expect(got.pitched).toBe(false);
      expect(hex(got.walls)).toBe(hex(plain.at(x, y, '77', '')));
      // the satellite's usual grey as a mid-grey
      const { s, l } = hslOf(got.roof);
      expect(s).toBeLessThan(0.2);
      expect(l).toBeGreaterThan(0.45);
      expect(l).toBeLessThan(0.75);
    }
  });

  it('keeps the satellite’s light and dark on a flat roof, house different from house, and its reds brick', () => {
    const flat = (other: [number, number, number], share = 0) => {
      const e = { n: 60, share, red: [162, 139, 127] as [number, number, number], other, borrowed: false };
      // Rostock's old town: not a place of low houses, so flat
      const colours = localColours([], makeProjector(ROSTOCK), () => false, { houses: () => e, large: () => null });
      return Array.from({ length: 40 }, (_, k) => {
        const poly = house(ROSTOCK, ROSTOCK, k * 25, 0, 9 + (k % 5), 8 + (k % 3));
        const got = colours.house(...middle(poly), { id: String(k), tile: '', height: 6, poly })!;
        expect(got.pitched).toBe(false);
        return hslOf(got.roof);
      });
    };
    const mean = (xs: Array<{ l: number }>) => xs.reduce((a, x) => a + x.l, 0) / xs.length;
    const [dark, usual, light] = [flat([90, 90, 95]), flat([150, 148, 144]), flat([200, 198, 195])];
    expect(mean(usual)).toBeGreaterThan(mean(dark) + 0.05);
    expect(mean(light)).toBeGreaterThan(mean(usual) + 0.05);
    expect(Math.max(...usual.map((c) => c.l)) - Math.min(...usual.map((c) => c.l))).toBeGreaterThan(0.03);
    // red-brown as brick, not a pale salmon
    for (const c of flat([150, 148, 144], 1)) {
      expect(c.l).toBeLessThan(0.62);
      expect(c.s).toBeGreaterThan(0.3);
    }
  });

  it('moves the red with the red the satellite saw, but not where it saw too few', () => {
    const at = (red: [number, number, number], n = 60) => {
      const e = { n, share: 1, red, other: [150, 150, 150] as [number, number, number], borrowed: false };
      const colours = localColours([], makeProjector(ROSTOCK), () => true, { houses: () => e, large: () => null });
      let [h, s, l] = [0, 0, 0];
      for (let k = 0; k < 40; k++) {
        const poly = house(ROSTOCK, ROSTOCK, k * 25, 0, 9 + (k % 5), 8 + (k % 3));
        const got = hslOf(colours.house(...middle(poly), { id: String(k), tile: '', height: 6, poly })!.roof);
        [h, s, l] = [h + (got.h * 360) / 40, s + got.s / 40, l + got.l / 40];
      }
      return { h, s, l };
    };
    const usual = at([162, 139, 127]);
    // darker, lighter
    expect(at([130, 108, 98]).l).toBeLessThan(usual.l - 0.04);
    expect(at([190, 160, 146]).l).toBeGreaterThan(usual.l + 0.03);
    // more orange; and as red as the game's own tiles however pale the satellite saw it
    const orange = at([180, 140, 110]);
    expect(orange.h).toBeGreaterThan(usual.h + 4);
    expect(at([150, 140, 135]).s).toBeCloseTo(usual.s, 5);
    // two red roofs read: as if it were the usual red
    expect(at([130, 108, 98], 2).l).toBeCloseTo(usual.l, 2);
  });
});

describe('loading the roof squares', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.doUnmock('../src/geo/cache');
    vi.resetModules();
  });

  /** the device's store of small things (`cache.ts`, IndexedDB in a browser), in memory: kept across visits */
  const keepOnDevice = () => {
    const store = new Map<string, { t: number; v: unknown }>();
    vi.doMock('../src/geo/cache', () => ({
      cacheGet: async (k: string, ttl = Infinity) => {
        const e = store.get(k);
        return e && Date.now() - e.t < ttl ? e.v : null;
      },
      cacheSet: async (k: string, v: unknown) => void store.set(k, { t: Date.now(), v }),
    }));
    return store;
  };
  const DAY = 24 * 3600 * 1000;

  const serve = (files: Record<string, Uint8Array | string | null>) => {
    const asked: string[] = [];
    vi.stubGlobal('fetch', async (url: string) => {
      asked.push(url);
      const path = url.split('?')[0];
      const body = files[path];
      if (body === undefined) return new Response('', { status: 404 });
      if (body === null) throw new TypeError('network down');
      return new Response(typeof body === 'string' ? body : new Blob([body as Uint8Array<ArrayBuffer>]), { headers: { 'content-type': typeof body === 'string' ? 'application/json' : 'application/octet-stream' } });
    });
    return asked;
  };
  const rostockFile = () => encode({ lat0: 54, lon0: 12, year: 2021, cells: [{ cx: cellX(ROSTOCK.lon), cy: cellY(ROSTOCK.lat), houses: est(0.6, [170, 130, 120], [150, 150, 150]) }] });
  const index = JSON.stringify({ format: 1, zoom: 17, squares: { '54,12': { file: '54_12.bin', sha: 'abc123' } } });

  it('asks for a file once a visit, by its checksum', async () => {
    const asked = serve({ '/roofs/index.json': index, '/roofs/54_12.bin': rostockFile() });
    const { loadRoofSquares } = await import('../src/geo/roofSquares');
    const a = await loadRoofSquares(ROSTOCK, 1500);
    const b = await loadRoofSquares({ lat: ROSTOCK.lat + 0.007, lon: ROSTOCK.lon }, 1500);
    expect(a?.houses(ROSTOCK.lon, ROSTOCK.lat)?.share).toBeCloseTo(0.6, 2);
    expect(b?.houses(ROSTOCK.lon, ROSTOCK.lat)?.share).toBeCloseTo(0.6, 2);
    expect(asked).toEqual(['/roofs/index.json', '/roofs/54_12.bin?v=abc123']);
    // a square of the game far from any file has none
    expect(await loadRoofSquares({ lat: 48.1, lon: 11.5 }, 1500)).toBeNull();
  });

  it('keeps a file that failed failed for the rest of the visit', async () => {
    const files: Record<string, Uint8Array | string | null> = { '/roofs/index.json': index, '/roofs/54_12.bin': null };
    const asked = serve(files);
    const { loadRoofSquares } = await import('../src/geo/roofSquares');
    expect(await loadRoofSquares(ROSTOCK, 1500)).toBeNull();
    // the network back: still none, and not asked again
    files['/roofs/54_12.bin'] = rostockFile();
    expect(await loadRoofSquares(ROSTOCK, 1500)).toBeNull();
    expect(asked.filter((u) => u.includes('.bin'))).toHaveLength(1);
  });

  it('keeps the list on the device for 12 hours, then asks the network again', async () => {
    const store = keepOnDevice();
    const files: Record<string, Uint8Array | string | null> = { '/roofs/index.json': index, '/roofs/54_12.bin': rostockFile() };
    const asked = serve(files);
    const first = await (await import('../src/geo/roofSquares')).loadRoofSquares(ROSTOCK, 1500);
    expect(first?.houses(ROSTOCK.lon, ROSTOCK.lat)?.share).toBeCloseTo(0.6, 2);
    expect(asked[0]).toBe('/roofs/index.json');
    // the next visit, the network down for the list: the device's copy, not asked for
    vi.resetModules();
    files['/roofs/index.json'] = null;
    asked.length = 0;
    expect(await (await import('../src/geo/roofSquares')).loadRoofSquares(ROSTOCK, 1500)).not.toBeNull();
    expect(asked).not.toContain('/roofs/index.json');
    // 13 hours later the list is asked for again, and a file made again since is fetched by its new checksum
    vi.resetModules();
    store.get('roofs:index')!.t -= 13 * 3600 * 1000;
    files['/roofs/index.json'] = index.replace('abc123', 'def456');
    asked.length = 0;
    await (await import('../src/geo/roofSquares')).loadRoofSquares(ROSTOCK, 1500);
    expect(asked).toEqual(['/roofs/index.json', '/roofs/54_12.bin?v=def456']);
  });

  it('waits a few seconds at most for the list, then goes on with the list the device had, or none', async () => {
    const store = keepOnDevice();
    // a network that holds the request for the list until it is given up (weak signal, a hotel's login)
    vi.stubGlobal('fetch', (url: string, init?: RequestInit) =>
      url.startsWith('/roofs/index.json')
        ? new Promise<Response>((_, reject) => init?.signal?.addEventListener('abort', () => reject(new Error('given up'))))
        // With fake timers, avoid waiting on a real Node Blob stream after the mocked timeout.
        : Promise.resolve(new Response(rostockFile() as Uint8Array<ArrayBuffer>)),
    );
    for (const old of [false, true]) {
      vi.resetModules();
      const { loadRoofSquares, LIST_WAIT_MS } = await import('../src/geo/roofSquares');
      vi.useFakeTimers();
      if (old) store.set('roofs:index', { t: Date.now() - 2 * DAY, v: index });
      let done = false;
      const got = loadRoofSquares(ROSTOCK, 1500).finally(() => (done = true));
      await vi.advanceTimersByTimeAsync(LIST_WAIT_MS - 500);
      expect(done).toBe(false);
      await vi.advanceTimersByTimeAsync(600);
      expect(done).toBe(true);
      const roofs = await got;
      if (old) expect(roofs?.houses(ROSTOCK.lon, ROSTOCK.lat)?.share).toBeCloseTo(0.6, 2);
      else expect(roofs).toBeNull();
      vi.useRealTimers();
    }
  });

  it('never keeps a page as the list (a hotel’s login), and keeps the one it had', async () => {
    const store = keepOnDevice();
    store.set('roofs:index', { t: Date.now() - 2 * DAY, v: index });
    vi.stubGlobal('fetch', async (url: string) =>
      url.startsWith('/roofs/index.json')
        ? new Response('<!doctype html><title>Log in to the Wi-Fi</title>', { headers: { 'content-type': 'text/html' } })
        : new Response(new Blob([rostockFile() as Uint8Array<ArrayBuffer>])),
    );
    const roofs = await (await import('../src/geo/roofSquares')).loadRoofSquares(ROSTOCK, 1500);
    expect(roofs?.houses(ROSTOCK.lon, ROSTOCK.lat)?.share).toBeCloseTo(0.6, 2);
    expect(store.get('roofs:index')?.v).toBe(index);
  });

  it('reads the list from a server that does not call it JSON (the trailer kit sends it as bytes)', async () => {
    vi.stubGlobal('fetch', async (url: string) => {
      const path = url.split('?')[0];
      if (path === '/roofs/index.json') return new Response(index, { headers: { 'content-type': 'application/octet-stream' } });
      if (path === '/roofs/54_12.bin') return new Response(new Blob([rostockFile() as Uint8Array<ArrayBuffer>]));
      return new Response('', { status: 404 });
    });
    const { loadRoofSquares } = await import('../src/geo/roofSquares');
    expect((await loadRoofSquares(ROSTOCK, 1500))?.houses(ROSTOCK.lon, ROSTOCK.lat)?.share).toBeCloseTo(0.6, 2);
  });

  it('has none without a list, or with the page in its place (a dev server), or turned off', async () => {
    serve({ '/roofs/54_12.bin': rostockFile() });
    expect(await (await import('../src/geo/roofSquares')).loadRoofSquares(ROSTOCK, 1500)).toBeNull();
    vi.resetModules();
    serve({ '/roofs/index.json': new TextEncoder().encode('<!doctype html>') });
    expect(await (await import('../src/geo/roofSquares')).loadRoofSquares(ROSTOCK, 1500)).toBeNull();
    vi.resetModules();
    // the page, called a page: not even read
    vi.stubGlobal('fetch', async () => new Response(index, { headers: { 'content-type': 'text/html' } }));
    expect(await (await import('../src/geo/roofSquares')).loadRoofSquares(ROSTOCK, 1500)).toBeNull();
    vi.unstubAllGlobals();
    vi.resetModules();
    serve({ '/roofs/index.json': index, '/roofs/54_12.bin': rostockFile() });
    vi.stubGlobal('location', { search: '?try=noroofsquares' });
    expect(await (await import('../src/geo/roofSquares')).loadRoofSquares(ROSTOCK, 1500)).toBeNull();
  });
});
