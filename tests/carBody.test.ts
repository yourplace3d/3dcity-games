import { describe, expect, it } from 'vitest';
import type { BufferGeometry } from 'three';
import { carBody, TRAFFIC_LOOKS, trafficKind, type BodyKind, type BodyLook } from '../src/game/carBody';
import { LOOK_SPECS, SPECS } from '../src/game/cars';
import { GEMS, SPECIALS } from '../src/game/specials';

/** Every car the game draws: the kinds in traffic, and each special and gem as the garage makes it. */
const CARS: Array<{ name: string; kind: BodyKind; look: BodyLook; len?: number }> = [
  ...(Object.keys(SPECS) as BodyKind[]).map((kind) => ({ name: kind, kind, look: '' as BodyLook })),
  { name: 'painted bus', kind: 'bus', look: 'painted' },
  ...[...SPECIALS, ...GEMS].map((s) => ({ name: s.id, kind: s.kind as BodyKind, look: s.look as BodyLook, len: s.len })),
  ...TRAFFIC_LOOKS.map((look) => ({ name: look, kind: trafficKind(look) as BodyKind, look })),
];

/** a car's triangles at most: a long one (bus, tram, train) has more */
const CAP = 1100;
const LONG_CAP = 2600;

/** Each edge as often one way round as the other: every part closed, every face turned out. */
function closed(g: BufferGeometry): { open: number; volume: number } {
  const p = g.getAttribute('position');
  const key = (i: number): string => `${Math.round(p.getX(i) * 1e4)},${Math.round(p.getY(i) * 1e4)},${Math.round(p.getZ(i) * 1e4)}`;
  const count = new Map<string, number>();
  let volume = 0;
  for (let t = 0; t < p.count; t += 3) {
    const k = [key(t), key(t + 1), key(t + 2)];
    if (k[0] === k[1] || k[1] === k[2] || k[0] === k[2]) continue;
    for (let e = 0; e < 3; e++) {
      const a = k[e];
      const b = k[(e + 1) % 3];
      count.set(`${a}>${b}`, (count.get(`${a}>${b}`) ?? 0) + 1);
    }
    const [ax, ay, az] = [p.getX(t), p.getY(t), p.getZ(t)];
    const [bx, by, bz] = [p.getX(t + 1), p.getY(t + 1), p.getZ(t + 1)];
    const [cx, cy, cz] = [p.getX(t + 2), p.getY(t + 2), p.getZ(t + 2)];
    volume += (ax * (by * cz - bz * cy) - ay * (bx * cz - bz * cx) + az * (bx * cy - by * cx)) / 6;
  }
  let open = 0;
  for (const [e, n] of count) {
    const [a, b] = e.split('>');
    if ((count.get(`${b}>${a}`) ?? 0) !== n) open++;
  }
  return { open, volume };
}

describe('car bodies', () => {
  for (const c of CARS) {
    it(`builds ${c.name} closed, turned out, without NaN and under its cap`, () => {
      const spec = { ...SPECS[c.kind], ...(LOOK_SPECS as Record<string, object>)[c.look], ...(c.len ? { len: c.len } : {}) };
      const b = carBody(c.kind, c.look, '#c8362e', spec);
      const pos = b.geometry.getAttribute('position').array as Float32Array;
      expect(pos.every(Number.isFinite)).toBe(true);
      expect((b.geometry.getAttribute('normal').array as Float32Array).every(Number.isFinite)).toBe(true);
      const { open, volume } = closed(b.geometry);
      expect(open).toBe(0);
      expect(volume).toBeGreaterThan(0);
      expect(b.triangles).toBeLessThanOrEqual(spec.len > 7 ? LONG_CAP : CAP);
      // its measures: as long and as wide as the car collides (the mirrors and lamps stand out a little)
      b.geometry.computeBoundingBox();
      const bb = b.geometry.boundingBox!;
      expect(bb.max.x - bb.min.x).toBeGreaterThan(spec.len - 0.05);
      expect(bb.max.x - bb.min.x).toBeLessThan(spec.len + 0.12);
      expect(bb.max.z - bb.min.z).toBeLessThan(spec.wid + 0.4);
      expect(bb.min.y).toBeGreaterThanOrEqual(-1e-6);
      expect(b.roof).toBeGreaterThan(0.8);
      expect(b.roof).toBeLessThan(4.6);
    });
  }

  it('makes a body once for each kind, look, colour and size', () => {
    expect(carBody('sedan', '', '#2f6fb5', SPECS.sedan)).toBe(carBody('sedan', '', '#2f6fb5', SPECS.sedan));
    expect(carBody('sedan', '', '#2f6fb5', SPECS.sedan)).not.toBe(carBody('sedan', '', '#e8e6df', SPECS.sedan));
  });
});

describe('coach trial', () => {
  for (const [detail, cap] of [['near', LONG_CAP], ['middle', 1000], ['far', 150]] as const) {
    it(`keeps both ${detail} buses closed, on budget and at the original cargo height`, () => {
      const city = carBody('bus', '', '#fff', SPECS.bus, detail);
      expect(city).toBe(carBody('bus', '', '#123456', SPECS.bus, detail));
      const painted = carBody('bus', 'painted', '#123456', SPECS.bus, detail);
      expect(city.geometry.attributes.color.array).not.toEqual(painted.geometry.attributes.color.array);
      for (const body of [city, painted]) {
        expect(closed(body.geometry).open).toBe(0);
        expect(closed(body.geometry).volume).toBeGreaterThan(0);
        expect(body.triangles).toBeLessThanOrEqual(cap);
        expect(body.roof).toBe(carBody('bus', '', '#fff', SPECS.bus).roof);
        body.geometry.computeBoundingBox();
        const bounds = body.geometry.boundingBox!;
        expect(bounds.max.x - bounds.min.x).toBeCloseTo(SPECS.bus.len, 0);
        expect(bounds.max.z - bounds.min.z).toBeLessThan(SPECS.bus.wid + 0.4);
        expect(bounds.min.y).toBeGreaterThanOrEqual(0);
      }
    });
  }
});
