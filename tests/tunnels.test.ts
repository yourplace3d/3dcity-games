import { describe, expect, it } from 'vitest';
import type { LineFeature } from '../src/geo/osm';
import { RoadNet } from '../src/game/roads';
import { Tunnels, type Underground } from '../src/game/tunnels';

const road = (pts: LineFeature['pts'], tunnel = false): LineFeature => ({ kind: 'primary', pts, widthM: 11, bridge: false, ...(tunnel ? { tunnel } : {}) });

// a road in from the west, a tunnel from x 100 to 300, the road on out east; a street over the hill
// crossing the tunnel at x 200, and a lane on the hill that ends right over it at x 150
const town = () =>
  new RoadNet([road([[0, 0], [100, 0]]), road([[100, 0], [200, 0], [300, 0]], true), road([[300, 0], [400, 0]]), road([[200, -60], [200, 60]]), road([[150, 60], [150, 0]])], 750);

const car = (x: number, y: number, vx: number, vy = 0): Underground & { knocks: number } => ({
  x, y, vx, vy, r: 1, under: false, knocks: 0,
  hit(dv: number) { this.knocks = Math.max(this.knocks, dv); },
});

/** Drive a car for `t` seconds, its speed kept, stepping the tunnels as the game does. */
function drive(t: Tunnels, c: ReturnType<typeof car>, seconds: number, dt = 0.02): boolean[] {
  const seen: boolean[] = [];
  for (let k = 0; k < seconds / dt; k++) {
    c.x += c.vx * dt;
    c.y += c.vy * dt;
    t.step(c);
    seen.push(c.under);
  }
  return seen;
}

describe('tunnels for cars on the network', () => {
  it('meet the open road at their portals only, never a street over them', () => {
    const net = town();
    const [, tunnel, , over, lane] = net.lines;
    expect(tunnel.tunnel).toBe(true);
    expect(tunnel.portal).toEqual([true, true]);
    expect(tunnel.ends[0].map((c) => c.line)).toContain(0);
    expect(tunnel.ends[1].map((c) => c.line)).toContain(2);
    // the street over the hill crosses it without a junction, and the lane ending on top doesn't join it
    expect(tunnel.joins).toEqual([]);
    expect(over.joins.some((j) => j.line === 1)).toBe(false);
    expect(lane.ends[1].some((c) => c.line === 1)).toBe(false);
    // no one walks in it, and nothing is put down in it
    expect(tunnel.walk).toBe(false);
    expect(net.nearest(200, 1, 20, 'drive')?.line).toBe(3);
    expect(net.nearest(175, 1, 20, 'drive')).toBeNull();
    expect(net.nearest(175, 1, 20, 'drive', false, true)?.line).toBe(1);
    for (let k = 0; k < 40; k++) expect(net.randomPlace('drive', 0, 0, 0, 2000)?.line).not.toBe(1);
  });

  it('carry a route through, as any road', () => {
    const net = town();
    const f = net.field(390, 0)!;
    const r = net.route(f, 10, 0)!;
    expect(r.metres).toBeGreaterThan(379);
    expect(r.metres).toBeLessThan(385);
    // from down in the tunnel, along it, not from the street over the hill
    const down = net.route(f, 195, 2, Infinity, true)!;
    expect(down.metres).toBeGreaterThan(194);
    expect(down.metres).toBeLessThan(200);
  });

  it('take a car in at a portal and let it out at the other', () => {
    const t = new Tunnels(town());
    const c = car(80, 1, 15);
    const seen = drive(t, c, 20);
    expect(seen.indexOf(true)).toBeGreaterThan(0);
    // in from just past the west portal, out just past the east one
    const inAt = 80 + 15 * 0.02 * (seen.indexOf(true) + 1);
    const outAt = 80 + 15 * 0.02 * (seen.lastIndexOf(true) + 2);
    // a little short of the portal going in (a car's nose is in first), a little past it coming out
    expect(inAt).toBeGreaterThan(95);
    expect(inAt).toBeLessThan(100);
    expect(outAt).toBeGreaterThan(304);
    expect(outAt).toBeLessThan(307);
    expect(c.under).toBe(false);
  });

  it('never take in a car on the street over it, or one backing away from a portal', () => {
    const t = new Tunnels(town());
    expect(drive(t, car(200, -50, 0, 12), 8).some(Boolean)).toBe(false);
    expect(drive(t, car(150, 50, 0, -12), 4).some(Boolean)).toBe(false);
    expect(drive(t, car(104, 0, -5), 3).some(Boolean)).toBe(false);
    // a street going on past the mouth: a car crossing it at a slant, a little into the tunnel's way
    expect(drive(t, car(98, -8, 4, 12), 1.5).some(Boolean)).toBe(false);
  });

  it('find the mouth past the junction where the map starts a tunnel', () => {
    expect(town().lines[1].mouth).toEqual([0, 0]);
    // the tunnel starts in the middle of a crossing (Monaco): its mouth is clear of the street across
    const net = new RoadNet([road([[0, 0], [100, 0]]), road([[100, 0], [300, 0]], true), road([[300, 0], [400, 0]]), road([[100, -50], [100, 0]]), road([[100, 50], [100, 0]])], 750);
    const [m0, m1] = net.lines[1].mouth;
    expect(m0).toBeGreaterThanOrEqual(11);
    expect(m0).toBeLessThanOrEqual(13);
    expect(m1).toBe(0);
    // a car crossing the junction along the street stays up on it; one going in is taken in at the mouth
    const t = new Tunnels(net);
    expect(drive(t, car(100, -40, 0, 12), 7).some(Boolean)).toBe(false);
    const c = car(80, 0, 12);
    const seen = drive(t, c, 3);
    const inAt = 80 + 12 * 0.02 * (seen.indexOf(true) + 1);
    expect(inAt).toBeGreaterThan(m0 + 100 - 5);
  });

  it('enters before the wall at Augustinerhof despite a shorter copy of the approach in a neighbouring tile', () => {
    const lane = (pts: LineFeature['pts'], tunnel = false): LineFeature => ({ ...road(pts, tunnel), kind: 'service', widthM: 3.5 });
    const streets = [
      lane([[-7.78, 0.77], [0, 0]]),
      lane([[0, 0], [16.34, 0]], true),
      lane([[16.34, 0], [29.18, 0.4]]),
      lane([[-7.78, 0.77], [-2.72, 0.39]]),
    ];
    const net = new RoadNet(streets, 750);
    const t = new Tunnels(net);
    // The van's centre is still 2.7 m outside when its nose meets the facade.
    const van = car(-2.8, 0.3, 5, -0.5);
    t.step(van);
    expect(van.under).toBe(true);
    expect(net.lines[1].mouth).toEqual([0, 0]);
    // An actual crossing of the same width must still set the entrance back.
    const across = lane([[0, -16], [0, 16]]);
    const crossing = new RoadNet([...streets, across], 750);
    const single = new RoadNet([...streets.slice(0, 3), across], 750);
    expect(crossing.lines[1].mouth[0]).toBeGreaterThanOrEqual(4);
    expect(crossing.lines[1].mouth).toEqual(single.lines[1].mouth);
  });

  it('follow one tunnel through its pieces, not a branch off it underground', () => {
    const net = new RoadNet([road([[0, 0], [100, 0]]), road([[100, 0], [200, 0]], true), road([[200, 0], [300, 0]], true), road([[300, 0], [400, 0]]), road([[200, 0], [240, 60]], true), road([[240, 60], [240, 200]])], 750);
    expect(net.tunnelRun(1).sort()).toEqual([1, 2]);
    expect(net.tunnelRun(2).sort()).toEqual([1, 2]);
  });

  it('leave out a tunnel that leads nowhere, as a ramp down into a car park', () => {
    const net = new RoadNet([road([[0, 0], [100, 0]]), road([[100, 0], [130, 0], [130, 20]], true)], 750);
    expect(net.lines[1].drive).toBe(false);
    expect(new Tunnels(net).any).toBe(false);
    // one that runs on out of the square is kept
    const on = new RoadNet([road([[0, 0], [100, 0]]), road([[100, 0], [900, 0]], true)], 750);
    expect(on.lines[1].drive).toBe(true);
    expect(on.lines[1].portal).toEqual([true, false]);
  });

  it('keep a car in it between its walls, with a knock', () => {
    const t = new Tunnels(town());
    const c = car(90, 0, 15);
    drive(t, c, 1.5);
    expect(c.under).toBe(true);
    // turned hard into the side, halfway along
    Object.assign(c, { x: 200, y: 0, vx: 2, vy: 20 });
    drive(t, c, 2);
    expect(c.under).toBe(true);
    expect(c.y).toBeLessThan(7);
    expect(c.knocks).toBeGreaterThan(5);
  });
});

describe('portals side by side', () => {
  it('share one face across all the tubes, and a lone portal keeps its own', async () => {
    const { shareFaces } = await import('../src/game/roadMesh');
    const tube = (x: number, y: number) => ({ x, y, hx: 0, hy: 1, half: 4, wall: 4.5 });
    const out = shareFaces([tube(0, 0), tube(8.5, 1), tube(17, -0.5), { x: 100, y: 0, hx: 1, hy: 0, half: 4, wall: 3 }]);
    expect(out).toHaveLength(2);
    const shared = out.find((f) => f.half > 5)!;
    expect(shared.half).toBeCloseTo(12.5);
    expect(shared.x).toBeCloseTo(8.5);
    expect(shared.y).toBeCloseTo(-0.5);
    expect(out.find((f) => f.x === 100)!.wall).toBe(3);
  });
});

describe('a portal on another one\'s bank', () => {
  it('is left out', async () => {
    const { shareFaces } = await import('../src/game/roadMesh');
    const out = shareFaces([{ x: 0, y: 0, hx: 0, hy: 1, half: 6, wall: 4 }, { x: 2, y: 6, hx: 1, hy: 0, half: 4, wall: 4 }]);
    expect(out).toHaveLength(1);
    expect(out[0].half).toBe(6);
  });
});

describe('two tubes, one starting further in', () => {
  it('still share a face', async () => {
    const { shareFaces } = await import('../src/game/roadMesh');
    const out = shareFaces([{ x: 0, y: 0, hx: 0, hy: 1, half: 4, wall: 4 }, { x: 9, y: 8, hx: 0.1, hy: 0.995, half: 4, wall: 4 }]);
    expect(out).toHaveLength(1);
  });
});

describe('a twin tunnel, the other tube\'s mouth beside this one', () => {
  // One tube each way, 12 m apart: this one from x 300 west to -100; the other comes out further in, at x 270, beside
  // it, and its street bends away south-east (Munich's Altstadtring by the Eisbach, Hamburg's Wallring)
  const twin = () =>
    new RoadNet([road([[400, 0], [300, 0]]), road([[300, 0], [-100, 0]], true), road([[-100, 0], [-200, 0]]),
      road([[-200, -12], [-100, -12]]), road([[-100, -12], [270, -12]], true), road([[270, -12], [290, -40], [400, -70]])], 750);

  it('keep a car down past the other tube\'s mouth, out only at its own far portal', () => {
    // 29 November 2026: driven west in Munich, a car came up 35 m in, over the tunnel, and sank in the Eisbach
    const t = new Tunnels(twin());
    const c = car(360, 0, -14);
    const seen = drive(t, c, 40);
    const at = (x: number) => seen[Math.round((360 - x) / 14 / 0.02) - 1];
    expect(at(330)).toBe(false);
    for (let x = 280; x >= -80; x -= 5) expect(at(x), `down at x ${x}`).toBe(true);
    expect(at(-180)).toBe(false);
  });
});
