import { afterEach, describe, expect, it, vi } from 'vitest';
import { BufferAttribute, BufferGeometry } from 'three';
import { roomsOn, styleWindows, windowsOn } from '../src/game/windows';
import { makeProjector, type LngLat } from '../src/geo/projection';

/**
 * Walls of box-shaped buildings, as `buildingsMesh` lays them out (scene x east, z south; every point
 * carries the middle of its footprint in `aFoot` and its height above the ground in `aHag`), drawn in
 * the square around `centre`.
 */
function walls(centre: LngLat, houses: Array<{ at: LngLat; w: number; d: number; high: number }>): BufferGeometry {
  const proj = makeProjector(centre);
  const pos: number[] = [];
  const foot: number[] = [];
  const hag: number[] = [];
  for (const h of houses) {
    const [e, n] = proj.toLocal(h.at.lon, h.at.lat);
    for (const [de, dn] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      for (const up of [0, h.high]) {
        pos.push(e + (de * h.w) / 2, up, -(n + (dn * h.d) / 2));
        foot.push(e, -n);
        hag.push(up);
      }
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute('aFoot', new BufferAttribute(new Float32Array(foot), 2));
  g.setAttribute('aHag', new BufferAttribute(new Float32Array(hag), 1));
  return g;
}

/** Each building's pattern: the eight values of its first point. */
function patterns(g: BufferGeometry, count: number): string[] {
  const a = g.getAttribute('aWinA');
  const b = g.getAttribute('aWinB');
  const out: string[] = [];
  for (let i = 0; i < count; i++) {
    const v = i * 8;
    out.push([a.getX(v), a.getY(v), a.getZ(v), a.getW(v), b.getX(v), b.getY(v), b.getZ(v), b.getW(v)].map((x) => x.toFixed(4)).join(','));
  }
  return out;
}

describe('windows', () => {
  // Dresden's Altstadt, and the squares east and north of it, 750 m apart as the game's grid lays them
  const here = { lat: 51.0504, lon: 13.7373 };
  const east = { lat: 51.0504, lon: 13.7373 + 750 / (111320 * Math.cos((51.0504 * Math.PI) / 180)) };
  const north = { lat: 51.0504 + 750 / 111320, lon: 13.7373 };
  // houses of every kind between the three middles: small, several floors, tall, very large
  const houses = Array.from({ length: 60 }, (_, i) => ({
    at: { lat: 51.0504 + ((i * 37) % 61) * 0.0001, lon: 13.7373 + ((i * 53) % 89) * 0.0001 },
    w: 8 + (i % 7) * 6,
    d: 9 + (i % 5) * 5,
    high: [6, 8, 12, 18, 30, 40][i % 6],
  }));

  it('a building keeps its windows when the next square loads', () => {
    const drawn = [here, east, north].map((c) => {
      const g = walls(c, houses);
      styleWindows(g, [], c.lat, c.lon);
      return patterns(g, houses.length);
    });
    expect(drawn[1]).toEqual(drawn[0]);
    expect(drawn[2]).toEqual(drawn[0]);
    // and buildings still differ from one another
    expect(new Set(drawn[0]).size).toBeGreaterThan(20);
  });

  it('packs signed window values within half a quantization step', () => {
    const raw = walls(here,houses), compact = walls(here,houses);
    styleWindows(raw,[],here.lat,here.lon);
    styleWindows(compact,[],here.lat,here.lon,true);
    for (const key of ['aWinA','aWinB']) {
      const a = raw.attributes[key].array, b = compact.attributes[key].array;
      expect(b.byteLength).toBe(a.byteLength/2);
      expect(Math.max(...Array.from(a,(x,i)=>Math.abs(x-b[i]/4096)))).toBeLessThan(0.000123);
    }
  });

  it('keeps regional trim off landmarks and uses the existing local style for homes', () => {
    for (const [at,trim] of [[here,0.125],[{lat:35.65,lon:139.65},0.25]] as const) {
      const g = walls(at,[{at,w:10,d:10,high:8}]);
      styleWindows(g,[],at.lat,at.lon,true,true);
      expect(g.attributes.aWinB.getZ(0)/4096 % 1).toBe(trim);
      styleWindows(g,[{x:0,y:0}],at.lat,at.lon,true,true);
      expect(g.attributes.aWinA.getX(0)).toBe(0);
      expect(g.attributes.aWinB.getZ(0)).toBe(0);
    }
  });

  it('a sight stays bare', () => {
    const g = walls(here, [houses[2]]);
    const [e, n] = makeProjector(here).toLocal(houses[2].at.lon, houses[2].at.lat);
    styleWindows(g, [{ x: e, y: n }], here.lat, here.lon);
    expect(g.getAttribute('aWinA').getX(0)).toBe(0);
  });
});

describe('windowsOn', () => {
  const store = new Map<string, string>();
  const at = (search: string) => {
    vi.stubGlobal('location', { search });
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, v),
      removeItem: (k: string) => void store.delete(k),
    });
  };
  afterEach(() => vi.unstubAllGlobals());

  it('is on for everyone, off with ?try=nowindows until ?try=windows', () => {
    store.clear();
    at('');
    expect(windowsOn()).toBe(true);
    at('?try=nowindows');
    expect(windowsOn()).toBe(false);
    at('');
    expect(windowsOn()).toBe(false);
    at('?try=windows');
    expect(windowsOn()).toBe(true);
    at('');
    expect(windowsOn()).toBe(true);
  });

  it('a browser that had the trial on keeps them', () => {
    store.clear();
    store.set('3da-windows', '1');
    at('');
    expect(windowsOn()).toBe(true);
  });
});

describe('roomsOn', () => {
  const store = new Map<string, string>();
  const at = (search: string) => {
    vi.stubGlobal('location', { search });
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, v),
      removeItem: (k: string) => void store.delete(k),
    });
  };
  afterEach(() => vi.unstubAllGlobals());

  it('is on for everyone, off with ?try=norooms until ?try=rooms, and apart from the windows', () => {
    store.clear();
    at('');
    expect(roomsOn()).toBe(true);
    at('?try=norooms');
    expect(roomsOn()).toBe(false);
    expect(windowsOn()).toBe(true);
    at('');
    expect(roomsOn()).toBe(false);
    at('?try=rooms');
    expect(roomsOn()).toBe(true);
    at('');
    expect(roomsOn()).toBe(true);
  });
});
