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
/** How far past the end of a tunnel's line a car must be to have left it (m). */
const OUT_M = 0.5;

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

export class Tunnels {
  /** whether the square has any tunnel for cars */
  readonly any: boolean;

  constructor(private readonly net: RoadNet) {
    this.any = net.lines.some((l) => l.tunnel && l.drive);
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
    const net = this.net;
    const n = net.nearest(c.x, c.y, 25, 'drive', false, true);
    if (!n) {
      c.under = false;
      return;
    }
    const l = net.lines[n.line];
    // half the tunnel's width, a little more than its road, less the car's own
    const room = Math.max(0.6, Math.max(l.w / 2, 3) + 0.6 - c.r);
    // the portal nearer the car, if it is near one
    const end = l.portal[0] && n.s < PORTAL_M && (!l.portal[1] || n.s <= l.len - n.s) ? 0 : l.portal[1] && l.len - n.s < PORTAL_M ? 1 : -1;
    let out = false;
    let hx = 0;
    let hy = 0;
    if (end >= 0) {
      // the way into the tunnel at that portal, and whether the car is past the portal's end
      const [dx, dy] = net.heading({ line: n.line, s: end ? l.len : 0, dir: end ? -1 : 1 });
      const [ex, ey] = net.point(n.line, end ? l.len : 0);
      hx = dx;
      hy = dy;
      out = (c.x - ex) * hx + (c.y - ey) * hy < -OUT_M;
    }
    if (!c.under) {
      // in at a portal: on the road, inside its mouth, and going in
      if (end >= 0 && !out && n.d <= room + 0.5 && c.vx * hx + c.vy * hy > 0.3) c.under = true;
      return;
    }
    if (end >= 0 && out) {
      c.under = false;
      return;
    }
    // the walls: back between them, and the push out taken off as a knock
    if (n.d > room) {
      const ux = (c.x - n.x) / n.d;
      const uy = (c.y - n.y) / n.d;
      c.x = n.x + ux * room;
      c.y = n.y + uy * room;
      const vn = c.vx * ux + c.vy * uy;
      if (vn > 0) {
        c.vx -= 1.15 * vn * ux;
        c.vy -= 1.15 * vn * uy;
        c.hit(vn);
      }
    }
  }
}
