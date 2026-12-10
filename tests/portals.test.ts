import type { BufferGeometry } from 'three';
import { describe, expect, it } from 'vitest';
import { makeProjector } from '../src/geo/projection';
import { entranceStyle, portalLook, portalRocks, type Mouth, type PortalRockSite } from '../src/game/portals';
import { portalParts } from '../src/game/roadMesh';

const centre = { lat: 46.6474, lon: 8.5903 };
const proj = makeProjector(centre);
/** a hillside rising to the north from y = 0, at `per` metres a metre; flat south of it */
const site = (per: number, over: Partial<PortalRockSite> = {}): PortalRockSite => ({
  proj,
  half: 750,
  ground: (_x, y) => Math.max(0, y) * per,
  builtUp: () => false,
  onRoad: () => false,
  blocked: () => false,
  ...over,
});
/** a mouth at the hill's foot, the tunnel going in to the north */
const mouth = (x = 0, half = 4): Mouth => ({ x, y: 0, hx: 0, hy: 1, half });

describe("a tunnel's mouth takes its look from where it stands", () => {
  it('goes into rock where the ground rises behind it in the open, and not on flat land', () => {
    expect(portalLook(mouth(), site(0.5)).rock).toBe(true);
    expect(portalLook(mouth(), site(0)).rock).toBe(false);
    // a town's tunnel dips into ground that rises a metre or two
    expect(portalLook(mouth(), site(0.06)).rock).toBe(false);
  });

  it('stays out of rock in a town, near one, and at the edge of the square', () => {
    expect(portalLook(mouth(), site(0.5, { builtUp: () => true })).rock).toBe(false);
    // a house 30 m to the side
    expect(portalLook(mouth(), site(0.5, { builtUp: (x) => x > 30 })).rock).toBe(false);
    // a town over a third of the ground around, none of it near
    expect(portalLook(mouth(), site(0.5, { builtUp: (x) => x < -90 })).rock).toBe(false);
    expect(portalLook(mouth(720), site(0.5)).rock).toBe(false);
  });

  it('is the same on every visit, and differs from place to place', () => {
    const looks = new Set<string>();
    for (let k = 0; k < 60; k++) {
      const m = mouth(-600 + k * 20);
      expect(portalLook(m, site(0.5))).toEqual(portalLook(m, site(0.5)));
      looks.add(JSON.stringify(portalLook(m, site(0))));
    }
    // flat land: plain, arch, stone, arch and stone
    expect(looks.size).toBe(4);
  });

  it('is the same seen from the next square', () => {
    const other = makeProjector({ lat: centre.lat + 0.002, lon: centre.lon - 0.003 });
    for (let k = 0; k < 30; k++) {
      const m = mouth(-300 + k * 20);
      const { lon, lat } = proj.toLngLat(m.x, m.y);
      const [x, y] = other.toLocal(lon, lat);
      const there = portalLook({ ...m, x, y }, { ...site(0), proj: other });
      expect(there).toEqual(portalLook(m, site(0)));
    }
  });

  it('never spans a wide mouth, of several tubes, with an arch', () => {
    for (let k = 0; k < 60; k++) expect(portalLook(mouth(-600 + k * 20, 9), site(0)).arch).toBe(false);
  });
});

describe("the rocks at a tunnel's mouth", () => {
  it('stand beside and behind the face, never in front of the opening', () => {
    let n = 0;
    for (let k = 0; k < 30; k++) {
      const m = mouth(-300 + k * 20);
      const rocks = portalRocks([m], site(0.5));
      expect(rocks.length).toBeGreaterThanOrEqual(4);
      for (const r of rocks) {
        n++;
        expect(r.kind).toBe('block');
        // across the tunnel from its middle, and along it from the face
        const [across, along] = [Math.abs(r.x - m.x), r.y - m.y];
        if (across < m.half + 1.4) expect(along).toBeGreaterThan(5);
        else expect(along).toBeGreaterThan(1.5);
        expect([r.w, r.tall, r.turn, r.tone, r.pick].every(Number.isFinite)).toBe(true);
      }
    }
    expect(n).toBeGreaterThan(120);
  });

  it('are none where the mouth is not in rock, and none on a road, in a house or in water', () => {
    expect(portalRocks([mouth()], site(0))).toEqual([]);
    expect(portalRocks([mouth()], site(0.5, { builtUp: () => true }))).toEqual([]);
    expect(portalRocks([mouth()], site(0.5, { onRoad: () => true }))).toEqual([]);
    expect(portalRocks([mouth()], site(0.5, { blocked: () => true }))).toEqual([]);
    const east = portalRocks([mouth()], site(0.5, { onRoad: (x) => x < 0 }));
    expect(east.length).toBeGreaterThan(0);
    for (const r of east) expect(r.x).toBeGreaterThanOrEqual(0);
  });

  it('are the same on every visit', () => {
    expect(portalRocks([mouth(40)], site(0.5))).toEqual(portalRocks([mouth(40)], site(0.5)));
  });
});

describe("a mouth's parts", () => {
  const face = { ...mouth(), wall: 4 };
  const whole = (g: BufferGeometry) => Array.from(g.getAttribute('position').array).every(Number.isFinite);
  it('an arch is one piece with whole numbers, as high as its crown needs', () => {
    const plain = portalParts(face, () => 0);
    const arch = portalParts(face, () => 0, { rock: false, arch: true, stone: false });
    expect(plain.concrete).toHaveLength(5);
    expect(arch.concrete).toHaveLength(3);
    for (const g of [...plain.concrete, ...arch.concrete, ...arch.dark, ...arch.earth]) expect(whole(g)).toBe(true);
    arch.concrete[0].computeBoundingBox();
    const box = arch.concrete[0].boundingBox!;
    expect(box.max.y).toBeCloseTo(5.5);
    // as wide as the opening and its two pillars
    expect(box.max.x - box.min.x).toBeCloseTo(2 * (4 + 1.4));
  });

  it('a face of stone has a coping, a face of concrete none', () => {
    expect(portalParts(face, () => 0).trim).toHaveLength(0);
    expect(portalParts(face, () => 0, { rock: false, arch: false, stone: true }).trim).toHaveLength(1);
  });
});

describe("a subway's stairs take their look from where they stand", () => {
  it('the same on every visit, and all three looks in a town', () => {
    const count = { wall: 0, rail: 0, roof: 0 };
    for (let k = 0; k < 300; k++) {
      const [x, y] = [-700 + (k % 20) * 70, -700 + Math.floor(k / 20) * 90];
      const style = entranceStyle(proj, x, y);
      expect(entranceStyle(proj, x, y)).toBe(style);
      count[style]++;
    }
    expect(count.wall).toBeGreaterThan(80);
    expect(count.rail).toBeGreaterThan(60);
    expect(count.roof).toBeGreaterThan(40);
  });
});
