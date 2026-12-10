import { describe, expect, it } from 'vitest';
import type { BufferGeometry, InstancedMesh, MeshStandardMaterial } from 'three';
import type { AreaFeature } from '../src/geo/osm';
import type { Pt } from '../src/geo/polygon';
import { makeProjector, type LngLat } from '../src/geo/projection';
import { parseTiles, type LoadedTile } from '../src/geo/tiles';
import { builtUpTest, calmGround } from '../src/game/ground';
import {
  makeRockShape,
  maxRocks,
  MAX_ROCKS,
  placeRocks,
  ROCK_KINDS,
  ROCK_SHAPES,
  rockMeasures,
  rockMesh,
  rockPosts,
  rockReach,
  rockShape,
  rocksWanted,
  rockTest,
  rockTriangleCount,
  rockTriangles,
  STEEP_FROM,
  type Rock,
  type RockKind,
  type RockSite,
} from '../src/game/rocks';
import { snowKey } from '../src/scene/snowCover';

const positions = (g: BufferGeometry) => Array.from(g.getAttribute('position').array as Float32Array);

describe('a rock shape, made by a chain of steps from a seed', () => {
  it('the same seed gives the same shape, another seed another', () => {
    for (const kind of ROCK_KINDS) {
      expect(positions(makeRockShape(7, kind))).toEqual(positions(makeRockShape(7, kind)));
      expect(positions(makeRockShape(7, kind))).not.toEqual(positions(makeRockShape(8, kind)));
    }
    // and a boulder is no block
    expect(positions(makeRockShape(7, 'block')).length).not.toBe(positions(makeRockShape(7, 'boulder')).length);
  });

  it('is closed, with no hole and no number missing, within its kind\'s size and triangles', () => {
    for (const kind of ROCK_KINDS) {
      for (let seed = 1; seed <= 12; seed++) {
        const g = makeRockShape(seed * 131, kind);
        const p = positions(g);
        expect(p.every(Number.isFinite), `${kind} ${seed}`).toBe(true);
        expect(Array.from(g.getAttribute('normal').array as Float32Array).every(Number.isFinite)).toBe(true);
        const triangles = p.length / 9;
        expect(triangles).toBe(rockTriangles(kind));
        expect(triangles).toBeLessThanOrEqual(1500);
        // closed: every edge is shared by two triangles, which run along it in opposite directions
        const id = new Map<string, number>();
        const corner = (k: number) => {
          const key = `${p[k * 3]},${p[k * 3 + 1]},${p[k * 3 + 2]}`;
          if (!id.has(key)) id.set(key, id.size);
          return id.get(key)!;
        };
        const edges = new Map<string, number>();
        for (let t = 0; t < triangles; t++) {
          const c = [corner(t * 3), corner(t * 3 + 1), corner(t * 3 + 2)];
          expect(new Set(c).size, `${kind} ${seed}: a triangle with two corners in one place`).toBe(3);
          for (let e = 0; e < 3; e++) {
            const [a, b] = [c[e], c[(e + 1) % 3]];
            edges.set(`${a}>${b}`, (edges.get(`${a}>${b}`) ?? 0) + 1);
          }
        }
        for (const [edge, n] of edges) {
          const [a, b] = edge.split('>');
          expect(n, `${kind} ${seed}: edge ${edge}`).toBe(1);
          expect(edges.get(`${b}>${a}`), `${kind} ${seed}: edge ${edge} has no other side`).toBe(1);
        }
        // its faces look outwards: the space inside is counted positive
        let volume = 0;
        for (let t = 0; t < p.length; t += 9) {
          volume += p[t] * (p[t + 4] * p[t + 8] - p[t + 5] * p[t + 7]) - p[t + 1] * (p[t + 3] * p[t + 8] - p[t + 5] * p[t + 6]) + p[t + 2] * (p[t + 3] * p[t + 7] - p[t + 4] * p[t + 6]);
        }
        expect(volume / 6, `${kind} ${seed}`).toBeGreaterThan(0.03);
        // its measures: 1 wide along x, no wider the other way, its height within its kind's, the ground line at 0
        const { height, sink } = rockMeasures(kind);
        const lo = [Infinity, Infinity, Infinity];
        const hi = [-Infinity, -Infinity, -Infinity];
        for (let k = 0; k < p.length; k++) {
          lo[k % 3] = Math.min(lo[k % 3], p[k]);
          hi[k % 3] = Math.max(hi[k % 3], p[k]);
        }
        expect(hi[0] - lo[0]).toBeCloseTo(1, 5);
        expect(lo[0]).toBeCloseTo(-0.5, 5);
        expect(hi[2] - lo[2]).toBeLessThanOrEqual(1 + 1e-5);
        expect(hi[2] - lo[2]).toBeGreaterThan(0.3);
        const high = hi[1] - lo[1];
        expect(high).toBeGreaterThanOrEqual(height[0] - 1e-5);
        expect(high).toBeLessThanOrEqual(height[1] + 1e-5);
        expect(lo[1]).toBeCloseTo(-sink * high, 5);
        expect(hi[1]).toBeGreaterThan(0);
      }
    }
  });

  it('a spire is tall and narrow, a boulder and a block lower than wide', () => {
    expect(rockMeasures('spire').height[0]).toBeGreaterThan(2);
    expect(rockMeasures('boulder').height[1]).toBeLessThan(1);
    expect(rockMeasures('block').height[1]).toBeLessThanOrEqual(1);
    expect(rockTriangles('boulder')).toBe(80);
    expect(rockTriangles('block')).toBe(320);
    expect(rockTriangles('spire')).toBe(320);
  });

  it('has layers: bands of lighter and darker stone', () => {
    for (const kind of ROCK_KINDS) {
      const shades = new Set(Array.from(makeRockShape(3, kind).getAttribute('color').array as Float32Array).map((v) => v.toFixed(3)));
      expect(shades.size).toBeGreaterThan(4);
    }
  });

  it('a few shapes of each kind are built once and shared by every square', () => {
    for (const kind of ROCK_KINDS) {
      const all = Array.from({ length: ROCK_SHAPES }, (_, i) => rockShape(kind, i));
      expect(new Set(all).size).toBe(ROCK_SHAPES);
      expect(rockShape(kind, 2)).toBe(all[2]);
      // a square's dispose leaves a shared shape be
      all[2].dispose();
      expect(all[2].getAttribute('position').count).toBe(rockTriangles(kind) * 3);
    }
    expect(ROCK_SHAPES).toBeGreaterThanOrEqual(6);
    expect(ROCK_SHAPES).toBeLessThanOrEqual(8);
  });
});

// ------------------------------------------------------------------------------------------------ a made-up land

const HOME: LngLat = { lat: 46.5725, lon: 8.4153 };
const HOME_PROJ = makeProjector(HOME);
/** metres east and north of HOME, whichever square asks */
const fromHome = (ll: LngLat): Pt => HOME_PROJ.toLocal(ll.lon, ll.lat);

interface Land {
  /** the ground's height at a spot (metres east and north of HOME) */
  ground?: (e: number, n: number) => number;
  /** areas as rectangles in metres from HOME: kind, class, west, south, east, north */
  areas?: Array<[AreaFeature['kind'], string | undefined, number, number, number, number]>;
  cliffs?: Pt[][];
  road?: (e: number, n: number) => boolean;
  house?: (e: number, n: number) => boolean;
  water?: (e: number, n: number) => boolean;
  town?: (e: number, n: number) => boolean;
  portals?: Pt[];
  max?: number;
}

/** A square of the made-up land, centred `east` and `north` of HOME: what the game hands the rocks. */
function site(land: Land, east = 0, north = 0): RockSite {
  const centre = HOME_PROJ.toLngLat(east, north);
  const proj = makeProjector(centre);
  const home = (x: number, y: number) => fromHome(proj.toLngLat(x, y));
  const local = (e: number, n: number): Pt => {
    const ll = HOME_PROJ.toLngLat(e, n);
    return proj.toLocal(ll.lon, ll.lat);
  };
  const at = <T>(fn: ((e: number, n: number) => T) | undefined, none: T) => (x: number, y: number) => (fn ? fn(...home(x, y)) : none);
  return {
    proj,
    half: 750,
    areas: (land.areas ?? []).map(([kind, cls, w, s, e, n]) => ({ kind, cls, polys: [{ outer: [local(w, s), local(e, s), local(e, n), local(w, n)], holes: [] }] })),
    cliffs: (land.cliffs ?? []).map((line) => line.map(([e, n]) => local(e, n))),
    ground: at(land.ground, 0),
    onRoad: at(land.road, false),
    blocked: at(land.house, false),
    water: at(land.water, false),
    builtUp: at(land.town, false),
    portals: (land.portals ?? []).map(([e, n]) => {
      const [x, y] = local(e, n);
      return { x, y };
    }),
    max: land.max,
  };
}

/** a slope rising to the east at so many degrees */
const slope = (deg: number) => (e: number) => e * Math.tan((deg * Math.PI) / 180);
const count = (rocks: Rock[], kind: RockKind) => rocks.filter((r) => r.kind === kind).length;
const ALL: [number, number, number, number] = [-2000, -2000, 2000, 2000];

describe('where rocks stand', () => {
  it('none on flat ground the map calls nothing', () => {
    expect(placeRocks(site({}))).toEqual([]);
    expect(placeRocks(site({ areas: [['green', 'park', ...ALL]] }))).toEqual([]);
  });

  it('on the map\'s rock: stones thick on scree, blocks and stones on bare rock; in a wood a stone here and there', () => {
    const scree = placeRocks(site({ areas: [['rock', 'scree', ...ALL]], max: 1e9 }));
    const bare = placeRocks(site({ areas: [['rock', 'bare_rock', ...ALL]], max: 1e9 }));
    const wood = placeRocks(site({ areas: [['forest', 'wood', ...ALL]], max: 1e9 }));
    expect(count(scree, 'boulder')).toBeGreaterThan(count(bare, 'boulder') * 2);
    expect(count(bare, 'boulder')).toBeGreaterThan(count(wood, 'boulder') * 4);
    expect(count(bare, 'block')).toBeGreaterThan(count(scree, 'block') * 2);
    expect(count(wood, 'boulder')).toBeGreaterThan(100);
    expect(count(wood, 'boulder')).toBeLessThan(1500);
    expect(count(wood, 'block')).toBe(0);
    for (const r of [...scree, ...bare, ...wood]) {
      expect(r.kind).not.toBe('spire');
      if (r.kind === 'boulder') expect(r.w >= 1 && r.w <= 4).toBe(true);
      else expect(r.w >= 4 && r.w <= 15).toBe(true);
      expect(r.shape >= 0 && r.shape < ROCK_SHAPES && Number.isInteger(r.shape)).toBe(true);
    }
  });

  it('on steep ground: none below 35°, more and bigger blocks the steeper it gets', () => {
    const at = (deg: number) => placeRocks(site({ ground: slope(deg), max: 1e9 }));
    const [gentle, steep, steeper, steepest] = [20, 40, 48, 60].map(at);
    expect(STEEP_FROM).toBe(35);
    expect(gentle).toEqual([]);
    expect(count(at(34), 'block')).toBe(0);
    expect(count(steep, 'block')).toBeGreaterThan(200);
    expect(count(steeper, 'block')).toBeGreaterThan(count(steep, 'block') * 1.5);
    expect(count(steepest, 'block')).toBeGreaterThan(count(steeper, 'block') * 1.2);
    const mean = (rocks: Rock[]) => rocks.filter((r) => r.kind === 'block').reduce((s, r) => s + r.w, 0) / count(rocks, 'block');
    expect(mean(steeper)).toBeGreaterThan(mean(steep) + 0.4);
    expect(mean(steepest)).toBeGreaterThan(mean(steeper) + 0.4);
    // loose stones too, from a little gentler ground
    expect(count(at(33), 'boulder')).toBeGreaterThan(0);
    expect(count(steep, 'boulder')).toBeGreaterThan(count(at(33), 'boulder'));
  });

  it('along a cliff line: a band of blocks at its foot, on the right of the way it runs', () => {
    // a cliff running north along e = 0: its foot is to the east
    const rocks = placeRocks(site({ cliffs: [[[0, -600], [0, 600]]], max: 1e9 }));
    expect(count(rocks, 'block')).toBeGreaterThan(40);
    for (const r of rocks) {
      const [e] = fromHome(site({}).proj.toLngLat(r.x, r.y));
      expect(e).toBeGreaterThan(-6);
      expect(e).toBeLessThan(12);
    }
  });

  it('never on a road, in a building or in water, nor so close that it sticks into one', () => {
    const land: Land = {
      areas: [['rock', 'scree', ...ALL]],
      ground: slope(45),
      road: (e) => Math.abs(e - 100) < 6,
      house: (e, n) => Math.abs(e + 200) < 40 && Math.abs(n) < 40,
      water: (e) => e < -500,
      max: 1e9,
    };
    const s = site(land);
    const rocks = placeRocks(s);
    expect(rocks.length).toBeGreaterThan(2000);
    for (const r of rocks) {
      const [e, n] = fromHome(s.proj.toLngLat(r.x, r.y));
      const reach = rockReach(r);
      // its edge is tried at six or eight points round it: all of it but a sliver between two of them is clear
      expect(Math.abs(e - 100), `a ${r.kind} ${r.w.toFixed(1)} m wide at ${e.toFixed(1)}`).toBeGreaterThan(6 + reach * 0.9);
      expect(Math.abs(e + 200) < 40 + reach * 0.7 && Math.abs(n) < 40 + reach * 0.7).toBe(false);
      expect(e).toBeGreaterThan(-500);
      if (r.kind === 'boulder') expect(e).toBeGreaterThan(-500 + reach * 0.8);
      expect(r.wet).toBe(false);
    }
    // and the shade beside a rock ends before the road
    for (const r of rocks) {
      const [e] = fromHome(s.proj.toLngLat(r.x, r.y));
      if (e < 94) expect(e + r.shade / Math.SQRT2).toBeLessThanOrEqual(94 + 1);
    }
  });

  it('never on a sports ground, a field, a square or a garden, and not at a tunnel\'s mouth', () => {
    for (const [kind, cls] of [['green', 'pitch'], ['green', 'stadium'], ['green', 'playground'], ['green', 'cemetery'], ['farmland', 'vineyard'], ['plaza', undefined]] as Array<[AreaFeature['kind'], string | undefined]>) {
      // steep, and scree by the map as well: still none
      expect(placeRocks(site({ ground: slope(50), areas: [['rock', 'scree', ...ALL], [kind, cls, ...ALL]] })), `${kind} ${cls}`).toEqual([]);
    }
    const s = site({ ground: slope(50), portals: [[0, 0], [300, 200]], max: 1e9 });
    const rocks = placeRocks(s);
    expect(rocks.length).toBeGreaterThan(500);
    for (const r of rocks) for (const p of s.portals) expect(Math.hypot(r.x - p.x, r.y - p.y)).toBeGreaterThanOrEqual(14 + rockReach(r));
  });

  it('none in a town: where the ground was calmed as built-up, nothing changes', () => {
    const rocky: Land = { ground: slope(50), areas: [['rock', 'scree', ...ALL]], cliffs: [[[0, -600], [0, 600]]] };
    expect(placeRocks(site({ ...rocky, town: () => true }))).toEqual([]);
    // a town in the west half: rocks only east of it
    const s = site({ ...rocky, town: (e) => e < 0, max: 1e9 });
    const rocks = placeRocks(s);
    expect(rocks.length).toBeGreaterThan(1000);
    for (const r of rocks) expect(fromHome(s.proj.toLngLat(r.x, r.y))[0]).toBeGreaterThanOrEqual(0);
  });

  it('in the sea: stacks and blocks off a steep shore, near it; none off a flat one, none far out', () => {
    const sea: Land['areas'] = [['water', 'ocean', 0, -2000, 2000, 2000]];
    // land west of e = 0 falling steeply to the sea, which lies at 0
    const cliff = (e: number) => (e < 0 ? 60 : 0);
    const steep = placeRocks(site({ areas: sea, ground: cliff, water: (e) => e >= 0, max: 1e9 }));
    const wet = steep.filter((r) => r.wet);
    expect(count(wet, 'spire')).toBeGreaterThan(3);
    expect(count(wet, 'block')).toBeGreaterThan(3);
    const s = site({});
    for (const r of wet) {
      const [e] = fromHome(s.proj.toLngLat(r.x, r.y));
      expect(e).toBeGreaterThanOrEqual(0);
      expect(e).toBeLessThanOrEqual(28 + 3);
      if (r.kind === 'spire') expect(r.w >= 2.5 && r.w <= 5).toBe(true);
      else expect(r.w >= 4 && r.w <= 8).toBe(true);
    }
    // stacks stand in the sea alone
    expect(steep.filter((r) => r.kind === 'spire' && !r.wet)).toEqual([]);
    const flat = placeRocks(site({ areas: sea, ground: (e) => (e < 0 ? -e * 0.02 : 0), water: (e) => e >= 0, max: 1e9 }));
    expect(flat).toEqual([]);
    // a lake is not the sea
    expect(placeRocks(site({ areas: [['water', 'lake', 0, -2000, 2000, 2000]], ground: cliff, water: (e) => e >= 0, max: 1e9 })).filter((r) => r.wet)).toEqual([]);
  });

  it('the same rocks in two squares that overlap: a rock is the same on every visit and in the next square', () => {
    // hills and hollows, scree in a strip, a wood in another, a cliff across both squares
    const land: Land = {
      ground: (e, n) => 60 * Math.sin(e / 70) * Math.cos(n / 90) + e * 0.3,
      areas: [['rock', 'scree', -200, -700, 500, -100], ['rock', 'bare_rock', 100, 0, 900, 400], ['forest', 'wood', -700, 300, 1400, 700]],
      cliffs: [[[-500, -300], [300, 100], [1200, 250]]],
      max: 1e9,
    };
    for (const [east, north] of [[750, 0], [0, 750], [750, 750]]) {
      const here = site(land);
      const there = site(land, east, north);
      // where it stands on the earth and what it is. (Its width is told apart below: a block's goes by the slope,
      // which two squares measure over a few metres laid out a hair differently.)
      const key = (s: RockSite) => (r: Rock) => {
        const [e, n] = fromHome(s.proj.toLngLat(r.x, r.y));
        return `${r.kind} ${e.toFixed(2)},${n.toFixed(2)} ${r.shape} ${r.turn.toFixed(4)} ${r.tall.toFixed(3)} ${r.tone.toFixed(4)}`;
      };
      // what both squares hold, clear of either's edge (a rock at the very edge comes with the next square)
      const shared = (s: RockSite) => (r: Rock) => {
        const [e, n] = fromHome(s.proj.toLngLat(r.x, r.y));
        const lo = [Math.max(-750, east - 750) + 30, Math.max(-750, north - 750) + 30];
        const hi = [Math.min(750, east + 750) - 30, Math.min(750, north + 750) - 30];
        return e > lo[0] && e < hi[0] && n > lo[1] && n < hi[1];
      };
      const mine = placeRocks(here).filter(shared(here));
      const theirs = placeRocks(there).filter(shared(there));
      const a = mine.map(key(here)).sort();
      const b = theirs.map(key(there)).sort();
      expect(a.length).toBeGreaterThan(300);
      expect(b).toEqual(a);
      const wide = (s: RockSite, rocks: Rock[]) => new Map(rocks.map((r) => [key(s)(r), r.w]));
      const [wa, wb] = [wide(here, mine), wide(there, theirs)];
      for (const [k, w] of wa) expect(Math.abs(w - wb.get(k)!)).toBeLessThan(0.01);
    }
    // and on a second load of the same square
    expect(placeRocks(site(land))).toEqual(placeRocks(site(land)));
  });

  it('too many: the stones are thinned to what a square may hold, the blocks stay; a phone takes fewer', () => {
    const land: Land = { areas: [['rock', 'scree', ...ALL]], ground: slope(42) };
    const all = placeRocks(site({ ...land, max: 1e9 }));
    expect(all.length).toBeGreaterThan(8000);
    // counted in stones: a block counts as four, having four times a stone's triangles
    const worth = (rocks: Rock[]) => count(rocks, 'boulder') + 4 * (rocks.length - count(rocks, 'boulder'));
    const blocks = count(all, 'block');
    const most = 4 * blocks + 3000;
    const some = placeRocks(site({ ...land, max: most }));
    expect(count(some, 'block')).toBe(blocks);
    expect(count(some, 'boulder')).toBeGreaterThan(2700);
    expect(count(some, 'boulder')).toBeLessThan(3300);
    expect(worth(some)).toBeLessThan(most * 1.05);
    // a fair share everywhere: about as many in the west half as in the east
    const west = some.filter((r) => r.x < 0).length;
    expect(west / some.length).toBeGreaterThan(0.4);
    expect(west / some.length).toBeLessThan(0.6);
    // those that stay where less may stay are among those that stay where more may: the next square shows the same and more
    const fewer = placeRocks(site({ ...land, max: 4 * blocks + 1500 }));
    const kept = new Set(some.map((r) => `${r.x},${r.y}`));
    expect(fewer.every((r) => kept.has(`${r.x},${r.y}`))).toBe(true);
    expect(fewer.length).toBeLessThan(some.length - 1000);
    // blocks alone too many: they are thinned too, and no stone stays
    const tight = placeRocks(site({ ...land, max: 2 * blocks }));
    expect(count(tight, 'boulder')).toBe(0);
    expect(count(tight, 'block')).toBeGreaterThan(blocks * 0.4);
    expect(count(tight, 'block')).toBeLessThan(blocks * 0.6);
    expect(maxRocks()).toBe(MAX_ROCKS);
    expect(MAX_ROCKS).toBe(9000);
    expect(worth(placeRocks(site(land)))).toBeLessThan(MAX_ROCKS * 1.05);
  });
});

describe('rocks in the game', () => {
  const rocks = placeRocks(site({ areas: [['rock', 'bare_rock', ...ALL]], ground: slope(40), max: 1500 }));

  it('are solid: a circle for a stone, three along a block\'s long side, all inside its outline', () => {
    const boulder: Rock = { x: 10, y: 20, kind: 'boulder', shape: 0, w: 3, tall: 1, turn: 1, tone: 0.5, wet: false, shade: 0, pick: 0.5 };
    const block: Rock = { ...boulder, kind: 'block', w: 10, turn: Math.PI / 2 };
    const [one, ...more] = rockPosts([boulder]);
    expect(more).toEqual([]);
    expect([one.x, one.y]).toEqual([10, 20]);
    expect(one.r).toBeCloseTo(1.2, 9);
    const posts = rockPosts([block]);
    expect(posts.length).toBe(3);
    for (const p of posts) {
      // its long side runs north here
      expect(p.x).toBeCloseTo(10, 6);
      expect(Math.abs(p.y - 20) + p.r).toBeLessThanOrEqual(5 + 1e-9);
    }
    expect(rockPosts(rocks).length).toBe(count(rocks, 'boulder') + count(rocks, 'spire') + 3 * count(rocks, 'block'));
  });

  it('a tree gives way to a rock', () => {
    const inRock = rockTest(rocks);
    const r = rocks.find((o) => o.kind === 'block')!;
    expect(inRock(r.x, r.y)).toBe(true);
    expect(inRock(r.x + rockReach(r) * 0.5, r.y)).toBe(true);
    expect(inRock(r.x + 400, r.y + 400) && !rocks.some((o) => Math.hypot(o.x - r.x - 400, o.y - r.y - 400) < rockReach(o))).toBe(false);
    expect(rockTest([])(0, 0)).toBe(false);
  });

  it('are drawn many to a mesh, each shape once in a patch, with the shade beside them and snow on their tops', () => {
    const group = rockMesh(rocks, (x) => x * Math.tan((40 * Math.PI) / 180))!;
    expect(group.name).toBe('rocks');
    const meshes = group.children as InstancedMesh[];
    const stone = meshes.filter((m) => m.geometry.getAttribute('color'));
    const shade = meshes.filter((m) => !m.geometry.getAttribute('color'));
    expect(stone.reduce((n, m) => n + m.count, 0)).toBe(rocks.length);
    expect(shade.reduce((n, m) => n + m.count, 0)).toBe(rocks.filter((r) => r.shade > 0.5).length);
    // patches of 250 m: no more draws than patches times shapes, and the shade's
    expect(meshes.length).toBeLessThanOrEqual(36 * (ROCK_KINDS.length * ROCK_SHAPES + 1));
    for (const m of meshes) {
      expect(m.isInstancedMesh).toBe(true);
      expect(Array.from(m.instanceMatrix.array).every(Number.isFinite)).toBe(true);
      expect(m.castShadow).toBe(false);
    }
    // one material for every rock, with the snow's line in its program's key (`snowCover.ts`)
    const mat = stone[0].material as MeshStandardMaterial;
    expect(stone.every((m) => m.material === mat)).toBe(true);
    expect(mat.customProgramCacheKey()).toContain(snowKey(true, 0.4, 0.8));
    expect(mat.vertexColors).toBe(true);
    // a rock leans with the slope it stands on, and stands on the ground
    const first = stone[0];
    expect(Math.abs(first.instanceMatrix.array[1])).toBeGreaterThan(0.01);
    expect(rockMesh([], () => 0)).toBeNull();
    expect(rockTriangleCount(rocks)).toBe(count(rocks, 'boulder') * 80 + count(rocks, 'block') * 320);
  });

  it('?try=norocks leaves them out; without the word they are in', () => {
    expect(rocksWanted()).toBe(true);
  });
});

describe('what the rocks are told about the square', () => {
  it('the tiles\' rock and scree become areas of rock, and their cliff lines are kept', () => {
    const square = (x0: number, y0: number, x1: number, y1: number) => [[{ x: x0, y: y0 }, { x: x1, y: y0 }, { x: x1, y: y1 }, { x: x0, y: y1 }, { x: x0, y: y0 }]];
    const layer = (features: Array<{ type: number; properties: Record<string, unknown>; geometry: Array<Array<{ x: number; y: number }>> }>) => ({
      extent: 4096,
      length: features.length,
      feature: (i: number) => ({ type: features[i].type, properties: features[i].properties, id: i, loadGeometry: () => features[i].geometry }),
    });
    const tile = {
      layers: {
        landcover: layer([
          { type: 3, properties: { class: 'rock', subclass: 'bare_rock' }, geometry: square(100, 100, 900, 900) },
          { type: 3, properties: { class: 'rock', subclass: 'scree' }, geometry: square(1000, 100, 1900, 900) },
          { type: 3, properties: { class: 'ice', subclass: 'glacier' }, geometry: square(2000, 100, 2900, 900) },
        ]),
        mountain_peak: layer([
          { type: 2, properties: { class: 'cliff' }, geometry: [[{ x: 100, y: 2000 }, { x: 900, y: 2100 }, { x: 1500, y: 2050 }]] },
          { type: 2, properties: { class: 'ridge' }, geometry: [[{ x: 100, y: 3000 }, { x: 900, y: 3100 }]] },
          { type: 1, properties: { class: 'peak' }, geometry: [[{ x: 500, y: 500 }]] },
        ]),
      },
    };
    // the tile HOME lies in
    const n = 2 ** 14;
    const x = Math.floor(((HOME.lon + 180) / 360) * n);
    const s = Math.sin((HOME.lat * Math.PI) / 180);
    const y = Math.floor((0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * n);
    const data = parseTiles([{ z: 14, x, y, tile } as unknown as LoadedTile], HOME, 1500);
    const rock = data.features.areas.filter((a) => a.kind === 'rock');
    expect(rock.map((a) => a.cls).sort()).toEqual(['bare_rock', 'scree']);
    expect(data.features.areas.length).toBe(2);
    expect(data.cliffs.length).toBe(1);
    expect(data.cliffs[0].length).toBe(3);
  });

  it('which ground counts as built-up: within reach of a building, as the ground\'s calming has it', () => {
    const n = 193;
    const grid = { n, sizeM: 1500, elev: new Float32Array(n * n).fill(100), min: 100, max: 100 } as unknown as Parameters<typeof calmGround>[0];
    const house = { poly: { outer: [[-10, -10], [10, -10], [10, 10], [-10, 10]] as Pt[], holes: [] } };
    const { built } = calmGround(grid, [house], undefined);
    const town = builtUpTest(grid, built);
    expect(town(0, 0)).toBe(true);
    expect(town(100, -100)).toBe(true);
    expect(town(145, 0)).toBe(false);
    expect(town(-600, 600)).toBe(false);
    expect(town(9999, 0)).toBe(false);
  });
});
