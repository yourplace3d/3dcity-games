/**
 * Where the way to the goal goes next, for the yellow arrow while the goal is out of the picture.
 *
 * The arrow pointed straight at the goal, as the crow flies, so in a town it could point across a block
 * while the way went round it, and the way itself was only on the little map. A player on r/WebGames
 * (5 December 2026): "It is easy to miss that this is pointed on the minimap. Maybe add an arrow on the
 * large map as well, pointing in the next direction." So in a car the arrow points to a spot some way
 * along the route instead: ahead while the road leads there, to the side before a turn, back for a
 * turnaround. On foot it still points straight, as one can cut across a square.
 */

import type { Pt } from '../geo/polygon';

/** How far along the way the arrow looks (m): further the faster the car goes. */
export const aheadOf = (speed: number): number => Math.min(70, 25 + Math.max(0, speed) * 1.2);

/**
 * The point `metres` along the polyline `pts`, counted from the point on it nearest to (x, y). Null when
 * there is no way to speak of; the last point when the way ends sooner.
 */
export function wayAhead(pts: readonly Pt[] | null, x: number, y: number, metres: number): Pt | null {
  if (!pts || pts.length < 2) return null;
  // the nearest point on the way: the route was worked out a moment ago, from where the car was then
  let seg = 0;
  let t = 0;
  let best = Infinity;
  for (let i = 0; i + 1 < pts.length; i++) {
    const [ax, ay] = pts[i];
    const [bx, by] = pts[i + 1];
    const dx = bx - ax;
    const dy = by - ay;
    const l2 = dx * dx + dy * dy;
    const u = l2 > 0 ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l2)) : 0;
    const d = Math.hypot(ax + dx * u - x, ay + dy * u - y);
    if (d < best) {
      best = d;
      seg = i;
      t = u;
    }
  }
  let left = metres;
  let [cx, cy] = [pts[seg][0] + (pts[seg + 1][0] - pts[seg][0]) * t, pts[seg][1] + (pts[seg + 1][1] - pts[seg][1]) * t];
  for (let i = seg + 1; i < pts.length; i++) {
    const [nx, ny] = pts[i];
    const l = Math.hypot(nx - cx, ny - cy);
    if (l >= left) {
      const k = l > 0 ? left / l : 0;
      return [cx + (nx - cx) * k, cy + (ny - cy) * k];
    }
    left -= l;
    [cx, cy] = [nx, ny];
  }
  return [cx, cy];
}
