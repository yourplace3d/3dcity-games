/**
 * Tunnels for cars: the map's road tunnels, under a hill, a river or a square, driven through out of
 * sight. Before, every tunnel was left out of the game, and a road stopped dead at the tunnel's mouth:
 * in the Alps a pass road ended at a rock face, in Hamburg the Elbe tunnel was not there at all.
 *
 * The game has one ground and lays everything on it, so a tunnel is not dug: a car in one keeps the
 * ground's place on the map, but nothing up there touches it. It passes under houses and water, other
 * cars and people on the hill above don't meet it, and the walls of the tunnel keep it on its line.
 * It is drawn over the ground as a shadow of itself, as under a roof, and the tunnel as dashed edges
 * with a dark mouth at each portal (`roadMesh.ts`), the way a map draws one.
 *
 * A car gets in only at a portal, going in, and out only past one: a street that crosses over the
 * tunnel is not a way down into it (`RoadNet`: tunnels meet the open road only end to end).
 */

import type { RoadNet } from './roads';

/** How far into a tunnel from its portal a car may still drive in or out (m). */
export const PORTAL_M = 12;
/**
 * How far short of a portal a car going in is taken in (m): a car's nose is in before its middle, and
 * in a town the map often has a house right over the portal, whose wall would stop the car at the mouth.
 */
const IN_M = 4;
/** How straight a car must be going in to be taken in: the cosine of the angle to the tunnel's way (about 35°). */
const IN_COS = 0.82;
/** How far out past a portal a car is still in the tunnel's mouth (m): more than `IN_M`, so it doesn't flicker. */
const OUT_M = 5;

/** What a tunnel needs of a car. */
export interface Underground {
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** radius of the car's collision circles */
  readonly r: number;
  /** in a tunnel */
  under: boolean;
  hit(dv: number): void;
}

/** A tunnel's portal: where it is, the way in, and how wide its mouth is (half, m). */
interface Portal {
  x: number;
  y: number;
  hx: number;
  hy: number;
  half: number;
  /** the whole tunnel it is a mouth of (`RoadLine.bore`) */
  bore: number;
}

export class Tunnels {
  /** whether the square has any tunnel for cars */
  readonly any: boolean;
  private readonly portals: Portal[] = [];

  constructor(private readonly net: RoadNet) {
    net.lines.forEach((l, i) => {
      if (!l.tunnel || !l.drive) return;
      for (const e of [0, 1] as const) {
        if (!l.portal[e]) continue;
        // at its mouth, which may lie a little in from the line's end (`RoadLine.mouth`)
        const at = e ? l.len - l.mouth[1] : l.mouth[0];
        const [x, y] = net.point(i, at);
        const [hx, hy] = net.heading({ line: i, s: at, dir: e ? -1 : 1 });
        this.portals.push({ x, y, hx, hy, half: wide(l.w), bore: l.bore });
      }
    });
    this.any = this.portals.length > 0;
  }

  /** where the mouths are: nothing is to stand in front of one */
  get mouths(): Array<{ x: number; y: number }> {
    return this.portals.map((p) => ({ x: p.x, y: p.y }));
  }

  /**
   * After a car has moved: whether it is in a tunnel now, and if so, kept between the walls. Call
   * once a step for every car.
   */
  step(c: Underground): void {
    if (!this.any) {
      c.under = false;
      return;
    }
    // the portal nearest the car, in its own terms: how far in past it (negative: still out in front),
    // and how far to the side. Down in a tunnel, only its own: the other tube of a twin tunnel often has its mouth
    // a few metres beside this one, further in (Munich's Altstadtring, Hamburg's Wallring), and a car passing it
    // was taken for one leaving sideways and put up on the street, over the tunnel (into the Eisbach in Munich).
    let own = -1;
    if (c.under) {
      const n = this.net.nearest(c.x, c.y, 25, 'drive', false, true);
      if (n) own = this.net.lines[n.line].bore;
    }
    let p: Portal | null = null;
    let best = 14;
    for (const q of this.portals) {
      if (own >= 0 && q.bore !== own) continue;
      const d = Math.abs(q.x - c.x) + Math.abs(q.y - c.y);
      if (d < best) {
        best = d;
        p = q;
      }
    }
    if (p) {
      const along = (c.x - p.x) * p.hx + (c.y - p.y) * p.hy;
      const side = (c.x - p.x) * p.hy - (c.y - p.y) * p.hx;
      const room = Math.max(0.6, p.half - c.r);
      if (!c.under) {
        // in at a portal: on the road, at its mouth, and going in, nearly straight. A portal often lies
        // at a junction, with the street going on past its mouth: a car driving along that street, or
        // turning across the mouth, stays up on the street (in Monaco one was caught sideways in the mouth
        // and stuck there between the walls, 29 November).
        const v = Math.hypot(c.vx, c.vy);
        if (along > -IN_M && along < PORTAL_M && Math.abs(side) <= room + 0.5 && v > 0.3 && c.vx * p.hx + c.vy * p.hy > IN_COS * v) c.under = true;
        return;
      }
      if (along < 0) {
        // out past the portal, or still in front of its mouth, where the walls go on straight
        if (along < -OUT_M || Math.abs(side) > room + 1) {
          c.under = false;
          return;
        }
        if (Math.abs(side) > room) {
          const ux = Math.sign(side) * p.hy;
          const uy = -Math.sign(side) * p.hx;
          push(c, ux, uy, Math.abs(side) - room);
        }
        return;
      }
    }
    if (!c.under) return;
    const n = this.net.nearest(c.x, c.y, 25, 'drive', false, true);
    if (!n) {
      c.under = false;
      return;
    }
    // the walls: back between them, and the push out taken off as a knock
    const room = Math.max(0.6, wide(this.net.lines[n.line].w) - c.r);
    if (n.d > room) push(c, (c.x - n.x) / n.d, (c.y - n.y) / n.d, n.d - room);
  }
}

/** Half a tunnel's width, for a road this wide: a little more than the road. */
function wide(w: number): number {
  return Math.max(w / 2, 3) + 0.6;
}

/** Push a car `over` metres back along (-ux, -uy), off a wall, taking its speed into the wall as a knock. */
function push(c: Underground, ux: number, uy: number, over: number): void {
  c.x -= ux * over;
  c.y -= uy * over;
  const vn = c.vx * ux + c.vy * uy;
  if (vn > 0) {
    c.vx -= 1.15 * vn * ux;
    c.vy -= 1.15 * vn * uy;
    c.hit(vn);
  }
}
