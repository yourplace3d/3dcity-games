import { describe, expect, it } from 'vitest';
import type { LineFeature } from '../src/geo/osm';
import { RoadNet, insideLength } from '../src/game/roads';

const road = (pts: LineFeature['pts'], bridge = false): LineFeature => ({ kind: 'minor', pts, widthM: 6, bridge });
const length = (pts: LineFeature['pts']): number => pts.slice(1).reduce((sum, p, i) => sum + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);

describe('routes and one-way streets', () => {
  const oneWay = (pts: LineFeature['pts'], oneway: 1 | -1): LineFeature => ({ ...road(pts), oneway });
  // a block of 100 m: the street along its south side goes east only
  const block = (): RoadNet => new RoadNet([
    oneWay([[0, 0], [100, 0]], 1),
    road([[0, 0], [0, 100]]),
    road([[0, 100], [100, 100]]),
    road([[100, 0], [100, 100]]),
  ], 750);

  it('go round the block rather than against a one-way street', () => {
    const net = block();
    // from the street beside it: 130 m against the one-way street, 270 m round the block
    const route = net.route(net.field(20, 0)!, 100, 50)!;
    expect(length(route.pts)).toBeCloseTo(270);
    expect(route.metres).toBeCloseTo(273); // a metre at each of three corners
    expect(route.pts.at(-1)).toEqual([20, 0]);
    expect(route.pts.some(([x, y]) => y === 0 && x > 20)).toBe(false);
    // the other way is the short one, and allowed
    const back = net.route(net.field(100, 50)!, 20, 0)!;
    expect(length(back.pts)).toBeCloseTo(130);
  });

  it('go round when the goal is behind the car on the same stretch of a one-way street', () => {
    const net = block();
    const route = net.route(net.field(20, 0)!, 80, 0)!;
    expect(length(route.pts)).toBeCloseTo(340);
    expect(route.pts[1]).toEqual([100, 0]);
    expect(route.pts.at(-1)).toEqual([20, 0]);
    // ahead of the car it is straight on
    expect(net.route(net.field(80, 0)!, 20, 0)!.pts).toEqual([[20, 0], [80, 0]]);
  });

  it('still lead against a one-way street where the map has no other way, and give its real length', () => {
    const alone = new RoadNet([oneWay([[0, 0], [100, 0]], 1)], 750);
    const route = alone.route(alone.field(20, 0)!, 80, 0)!;
    expect(route.pts).toEqual([[80, 0], [20, 0]]);
    expect(route.metres).toBe(60);
    // a one-way street that ends nowhere, two stretches of it: out again against it
    const end = new RoadNet([oneWay([[0, 0], [200, 0]], 1), road([[0, -100], [0, 100]]), road([[100, 0], [100, 100]])], 750);
    const out = end.route(end.field(0, 50)!, 180, 0)!;
    expect(out.pts.at(-1)).toEqual([0, 50]);
    expect(length(out.pts)).toBeCloseTo(230);
    expect(out.metres).toBeCloseTo(231);
  });

  it('say whether a way runs against a one-way street', () => {
    const net = block();
    // round the block, and the short way with the arrow: neither is against it
    expect(net.route(net.field(20, 0)!, 100, 50)!.against).toBe(false);
    expect(net.route(net.field(100, 50)!, 20, 0)!.against).toBe(false);
    expect(net.route(net.field(80, 0)!, 20, 0)!.against).toBe(false);
    expect(net.route(net.field(20, 0)!, 80, 0)!.against).toBe(false);
    // where the map has no other way: on the goal's own stretch, and from a stretch further on
    const alone = new RoadNet([oneWay([[0, 0], [100, 0]], 1)], 750);
    expect(alone.route(alone.field(20, 0)!, 80, 0)!.against).toBe(true);
    expect(alone.route(alone.field(80, 0)!, 20, 0)!.against).toBe(false);
    const end = new RoadNet([oneWay([[0, 0], [200, 0]], 1), road([[0, -100], [0, 100]]), road([[100, 0], [100, 100]])], 750);
    expect(end.route(end.field(0, 50)!, 180, 0)!.against).toBe(true);
    expect(end.route(end.field(180, 0)!, 0, 50)!.against).toBe(false);
    // a goal a few metres behind the car is in the same junction: no way against anything
    expect(alone.route(alone.field(50, 0)!, 55, 0)!.against).toBe(false);
  });

  it('still turn at the corner a car has just passed on a one-way street', () => {
    const net = new RoadNet([
      oneWay([[0, 0], [200, 0]], 1),
      road([[100, -100], [100, 100]]),
      road([[100, 100], [200, 100]]),
      road([[200, 0], [200, 100]]),
    ], 750);
    const f = net.field(100, 60)!;
    // three metres past the corner: still in the junction, back to it and up the side street
    const turn = net.route(f, 103, 0)!;
    expect(turn.pts).toEqual([[103, 0], [100, 0], [100, 0], [100, 60]]);
    expect(turn.metres).toBeCloseTo(64);
    // thirty metres past it: on, and round the block
    const round = net.route(f, 130, 0)!;
    expect(round.pts[1]).toEqual([200, 0]);
    expect(length(round.pts)).toBeCloseTo(310);
    // and a goal a few metres behind the car on a one-way street is simply there
    expect(net.route(net.field(150, 0)!, 155, 0)!.pts).toEqual([[155, 0], [150, 0]]);
  });

  it('take the carriageway that goes their way on a street mapped as two', () => {
    // the north one goes west, the south one east; three streets cross both
    const net = new RoadNet([
      oneWay([[0, 6], [75, 6], [225, 6], [300, 6]], -1),
      oneWay([[0, -6], [75, -6], [225, -6], [300, -6]], 1),
      road([[0, -60], [0, 60]]),
      road([[150, -60], [150, 60]]),
      road([[300, -60], [300, 60]]),
    ], 750);
    const between = (pts: LineFeature['pts'], x0: number, x1: number) => pts.filter(([x]) => x > x0 && x < x1).map(([, y]) => y);
    const west = net.route(net.field(0, 40)!, 150, -40)!;
    expect(between(west.pts, 0, 150).length).toBeGreaterThan(0);
    expect(between(west.pts, 0, 150).every((y) => y === 6)).toBe(true);
    const east = net.route(net.field(300, -40)!, 150, 40)!;
    expect(between(east.pts, 150, 300).length).toBeGreaterThan(0);
    expect(between(east.pts, 150, 300).every((y) => y === -6)).toBe(true);
    // on the south carriageway with the goal behind: on to the next crossing and back along the north one
    const round = net.route(net.field(0, 40)!, 200, -6)!;
    expect(round.pts[1]).toEqual([225, -6]);
    expect(round.pts[2]).toEqual([300, -6]);
    expect(between(round.pts, 0, 300).filter((y) => y === 6).length).toBeGreaterThan(0);
  });
});

describe('driving routes', () => {
  it('stops at a target between junctions instead of overshooting and doubling back', () => {
    const net = new RoadNet([road([[0, 0], [100, 0]]), road([[0, -100], [0, 0]])], 750);
    const field = net.field(60, 0)!;
    const route = net.route(field, 0, -80)!;
    expect(route.metres).toBe(141); // one metre to change lines at the junction
    expect(length(route.pts)).toBeCloseTo(140);
    expect(route.pts.at(-1)).toEqual([60, 0]);
    expect(route.pts.every(([x]) => x <= 60)).toBe(true);
  });

  it('can take the shorter route around a long curved stretch even when both ends are on it', () => {
    const net = new RoadNet([
      road([[0, 0], [0, 100], [100, 100], [100, 0]]),
      road([[0, 0], [100, 0]]),
    ], 750);
    const route = net.route(net.field(100, 10)!, 0, 10)!;
    expect(route.metres).toBe(122);
    expect(length(route.pts)).toBeCloseTo(120);
    expect(route.pts.at(-1)).toEqual([100, 10]);
  });

  it('follows bends on a direct approach and works in either direction', () => {
    const net = new RoadNet([road([[0, 0], [50, 0], [50, 100]])], 750);
    const forward = net.route(net.field(50, 80)!, 20, 0)!;
    const backward = net.route(net.field(20, 0)!, 50, 80)!;
    expect(forward.pts).toEqual([[20, 0], [50, 0], [50, 80]]);
    expect(backward.pts).toEqual([...forward.pts].reverse());
    expect(forward.metres).toBe(110);
    expect(backward.metres).toBe(110);
  });

  it('does not route between a bridge and the street underneath', () => {
    const net = new RoadNet([road([[-100, 0], [100, 0]], true), road([[0, -100], [0, 100]])], 750);
    expect(net.route(net.field(80, 0)!, 0, 80)).toBeNull();
  });
});

describe('railway for trains', () => {
  const rail = (pts: LineFeature['pts'], widthM = 3): LineFeature => ({ kind: 'rail', pts, widthM, bridge: false });

  it('a bit of track too short to run on gets no train, but is still track', () => {
    // a line up for 6 m between two tunnels, and a long railway elsewhere
    const net = new RoadNet([rail([[0, 0], [6, 0]]), rail([[-300, 100], [300, 100]])], 750);
    const stub = net.lines.find((l) => l.len < 10)!;
    expect(stub.train).toBe(true);
    expect(stub.short).toBe(true);
    let found = 0;
    for (let k = 0; k < 50; k++) {
      const p = net.randomPlace('train', 0, 0, 0, 600);
      if (!p) continue;
      found++;
      expect(net.lines[p.line].short).toBe(false);
    }
    expect(found).toBeGreaterThan(0);
    expect(net.nearestAlong(3, 0, 20, 'train', 1, 0)).toBeNull();
    // stops and drawing still see it
    expect(net.nearest(3, 0, 20, 'train')).not.toBeNull();
    expect(net.hasTrains).toBe(true);
  });

  it('short pieces joined into a long enough stretch do run', () => {
    const pieces = Array.from({ length: 10 }, (_, i): LineFeature => rail([[i * 25, 0], [(i + 1) * 25, 0]]));
    const net = new RoadNet(pieces, 750);
    expect(net.lines.every((l) => !l.short)).toBe(true);
    expect(net.nearestAlong(30, 0, 20, 'train', 1, 0)).not.toBeNull();
  });

  it('a short tram siding gets no tram', () => {
    const net = new RoadNet([rail([[0, 0], [40, 0]], 1.6), rail([[0, 200], [300, 200]], 1.6)], 750);
    expect(net.lines.map((l) => l.short)).toEqual([true, false]);
    expect(net.hasTrams).toBe(true);
  });

  it('back on the rails, a tram takes its own track and not one crossing it', () => {
    // a tram track east-west, and another crossing it north-south
    const net = new RoadNet([rail([[-300, 0], [300, 0]], 1.6), rail([[0, -300], [0, 300]], 1.6)], 750);
    // knocked off just beside the crossing line, facing east
    const n = net.nearestAlong(1, 4, 8, 'tram', 1, 0)!;
    expect(net.lines[n.line].pts[0]).toEqual([-300, 0]);
    // facing north, the crossing line is its own
    const m = net.nearestAlong(1, 4, 8, 'tram', 0, 1)!;
    expect(net.lines[m.line].pts[0]).toEqual([0, -300]);
  });

  it('a bit of track that only crosses a long line is still too short to run on', () => {
    const net = new RoadNet([rail([[-300, 0], [300, 0]]), rail([[0, -5], [0, 5]])], 750);
    expect(net.lines.map((l) => l.short)).toEqual([false, true]);
  });

  it('a bit of track that meets the end of a long line doubling back is too short to run on; at a corner it is part of it', () => {
    // its end on the long line's end, running back alongside it
    const back = new RoadNet([rail([[-300, 0], [300, 0]]), rail([[285, 5], [300, 0]])], 750);
    expect(back.lines.map((l) => l.short)).toEqual([false, true]);
    // a way split at a tight corner is one stretch
    const corner = new RoadNet([rail([[-300, 0], [0, 0]]), rail([[0, 0], [0, 15]])], 750);
    expect(corner.lines.map((l) => l.short)).toEqual([false, false]);
  });
});

describe('tracks and streets at different heights', () => {
  // the station's tracks on the ground; North Bridge over them, with its pavement; a street crossing them on the level further on
  const net = new RoadNet([
    { kind: 'rail', pts: [[-300, 0], [300, 0]], widthM: 3, bridge: false },
    { kind: 'primary', pts: [[0, -100], [0, 100]], widthM: 11, bridge: true },
    { kind: 'path', pts: [[9, -100], [9, 100]], widthM: 1.8, bridge: true },
    { kind: 'minor', pts: [[150, -100], [150, 100]], widthM: 6, bridge: false },
  ], 750);

  it('a car or someone on foot on the bridge passes over the trains', () => {
    expect(net.crossesApart(0, 2)).toBe(true);
    expect(net.crossesApart(9, 1, 'walk')).toBe(true);
  });

  it('not at a level crossing, and not away from the tracks', () => {
    expect(net.crossesApart(150, 1)).toBe(false);
    expect(net.crossesApart(150, 1, 'walk')).toBe(false);
    expect(net.crossesApart(0, 40)).toBe(false);
  });

  it('on foot, the pavement counts, which a car does not take', () => {
    // 9 m from the street's middle: past its lanes, on the pavement
    expect(net.crossesApart(9, 1)).toBe(false);
    expect(net.crossesApart(9, 1, 'walk')).toBe(true);
  });
});

describe('streets counted for how well a place is mapped', () => {
  it('counts only the length inside the square, as the buildings are', () => {
    expect(insideLength([0, 0], [100, 0], 750)).toBeCloseTo(100);
    expect(insideLength([700, 0], [900, 0], 750)).toBeCloseTo(50);
    expect(insideLength([-900, 800], [900, 800], 750)).toBe(0);
    expect(insideLength([-1000, -1000], [1000, 1000], 750)).toBeCloseTo(1500 * Math.SQRT2);
    // a long street through the square and far beyond it: 1.5 km, not 4 km
    const net = new RoadNet([road([[-2000, 0], [2000, 0]]), road([[3000, 3000], [5000, 3000]])], 750);
    expect(net.streetKm).toBeCloseTo(1.5);
  });
});

describe('routes and lanes under a roof', () => {
  const street = (pts: LineFeature['pts'], kind: LineFeature['kind'] = 'minor'): LineFeature => ({ kind, pts, widthM: kind === 'service' ? 3.5 : 6, bridge: false });
  /**
   * A block 200 m long and 100 m deep, a way through its middle from the south street to the north one, and a
   * building over that way from `from` to `to` metres north of the south street.
   */
  const block = (kind: LineFeature['kind'], from: number, to: number): RoadNet => {
    const net = new RoadNet([
      street([[0, 0], [200, 0]]),
      street([[0, 100], [200, 100]]),
      street([[0, 0], [0, 100]]),
      street([[200, 0], [200, 100]]),
      street([[100, 0], [100, 100]], kind),
    ], 750);
    net.cover((x, y) => Math.abs(x - 100) < 3 && y > from && y < to);
    return net;
  };
  /** from the south street to a door on the north one: 120 m through the middle, 280 m round the east end */
  const way = (net: RoadNet) => net.route(net.field(110, 100)!, 110, 0)!;
  /** whether a way went through the middle: its corners there, and nowhere near the east end */
  const through = (pts: LineFeature['pts']): boolean => pts.some(([x, y]) => x === 100 && y === 100) && !pts.some(([x]) => x > 150);

  it('go round the block rather than through a lane under a building', () => {
    const r = way(block('service', 20, 80));
    expect(through(r.pts)).toBe(false);
    expect(r.metres).toBeGreaterThan(275);
    expect(r.metres).toBeLessThan(290);
    // the roof is no one-way street
    expect(r.against).toBe(false);
  });

  it('take the lane where no roof is over it, and where nobody told of roofs', () => {
    expect(through(way(block('service', 0, 0)).pts)).toBe(true);
    const plain = new RoadNet([street([[0, 0], [200, 0]]), street([[0, 100], [200, 100]]), street([[200, 0], [200, 100]]), street([[100, 0], [100, 100]], 'service')], 750);
    const r = plain.route(plain.field(110, 100)!, 110, 0)!;
    expect(through(r.pts)).toBe(true);
    expect(r.metres).toBeLessThan(125);
  });

  it('weigh a roofed metre of a lane as twenty: a gateway is driven through where the way round is long', () => {
    // 5 m of gateway count 100: 215 m in all, against 280 m round
    expect(through(way(block('service', 40, 45)).pts)).toBe(true);
    // 10 m count 200: 310 m in all, so round
    expect(through(way(block('service', 40, 50)).pts)).toBe(false);
  });

  it('go under a roof to a place that lies behind one', () => {
    // a yard off the south street, its lane through a gateway; no other way in
    const net = new RoadNet([street([[0, 0], [200, 0]]), street([[100, 0], [100, 80]], 'service')], 750);
    net.cover((x, y) => Math.abs(x - 100) < 3 && y > 5 && y < 25);
    const r = net.route(net.field(100, 70)!, 20, 0)!;
    expect(r.pts.at(-1)).toEqual([100, 70]);
    expect(r.metres).toBeGreaterThan(149);
    expect(r.metres).toBeLessThan(152);
    expect(r.against).toBe(false);
  });

  it('go round to a place further up the same lane, beyond the roof', () => {
    const net = block('service', 20, 80);
    // in the lane's mouth on the south side, the door in its mouth on the north side: 90 m under the building, 310 m round
    const r = net.route(net.field(100, 95)!, 100, 5)!;
    expect(r.pts.some(([x]) => x === 0 || x === 200)).toBe(true);
    expect(r.pts.at(-1)).toEqual([100, 95]);
    expect(r.metres).toBeGreaterThan(300);
    expect(r.metres).toBeLessThan(320);
    // and back out of the middle of it, either way, when the car is under the roof already
    expect(net.route(net.field(110, 100)!, 100, 50)).not.toBeNull();
  });

  it('drive a side street through an arch or under a house as before, and round a long roof over it', () => {
    expect(through(way(block('minor', 40, 52)).pts)).toBe(true);
    expect(through(way(block('minor', 20, 80)).pts)).toBe(false);
  });

  it('leave a bigger street its underpass', () => {
    for (const kind of ['tertiary', 'secondary', 'primary'] as const) expect(through(way(block(kind, 20, 80)).pts)).toBe(true);
  });

  it('still tell a way against a one-way street from one under a roof', () => {
    // the east street goes south only, the west one is not there: north is reached through the lane or against the arrow
    const net = new RoadNet([
      street([[0, 0], [200, 0]]),
      street([[0, 100], [200, 100]]),
      { ...street([[200, 0], [200, 100]]), oneway: -1 },
      street([[100, 0], [100, 100]], 'service'),
    ], 750);
    net.cover((x, y) => Math.abs(x - 100) < 3 && y > 20 && y < 80);
    const r = net.route(net.field(110, 100)!, 110, 0)!;
    expect(through(r.pts)).toBe(true);
    expect(r.against).toBe(false);
    expect(r.metres).toBeLessThan(125);
  });
});

