import type { Pt } from '../geo/polygon';
import type { Game } from './game';

// Estimate a walk to the same curb the taxi uses. Sample the loaded map only.
// Walking can cut across open ground, use bridges and ignore one-way signs.
export function liftWalk(world: Pick<Game['world'], 'free'>, start: Pt) {
  const step = 4;
  const clear = new Map<number, boolean>();
  const key = (x: number, y: number) => x * 65536 + y;
  const free = (x: number, y: number) => {
    const k = key(x, y);
    let ok = clear.get(k);
    if (ok === undefined) {
      ok = world.free(start[0] + x, start[1] + y, 0.4);
      clear.set(k, ok);
    }
    return ok;
  };
  // Bound the whole menu, even if a destination is cut off. An unfinished
  // search gives walking the straight-line time, never an infinite detour.
  let budget = 10000;
  return (end: Pt) => {
    const dx = end[0] - start[0],
      dy = end[1] - start[1];
    const straight = Math.hypot(dx, dy);
    const visible = (x: number, y: number, gap: number) => {
      const n = Math.ceil(gap / 2);
      for (let i = 1; i < n; i++)
        if (!world.free(start[0] + x + ((dx - x) * i) / n, start[1] + y + ((dy - y) * i) / n, 0.4))
          return false;
      return true;
    };
    if (!budget || visible(0, 0, straight)) return straight;

    // A* in metre buckets. Allow diagonal shortcuts and discount the grid's
    // maximum angular penalty so a close call favours walking.
    type Node = { x: number; y: number; cost: number; gap: number };
    const buckets: Node[][] = [];
    let first = 0;
    const best = new Map<number, number>([[0, 0]]);
    buckets[0] = [{ x: 0, y: 0, cost: 0, gap: straight }];
    const limit = Math.max(0, budget - 3500);
    while (budget > limit && first < buckets.length) {
      const node = buckets[first]?.pop();
      if (!node) {
        first++;
        continue;
      }
      const { x, y, cost, gap } = node;
      if (cost > best.get(key(x, y))!) continue;
      budget--;
      if (gap <= step * 2 && visible(x, y, gap))
        return Math.max(straight, (cost + gap) * Math.cos(Math.PI / 8));
      for (let i = -step; i <= step; i += step)
        for (let j = -step; j <= step; j += step) {
          if (!i && !j) continue;
          const u = x + i,
            v = y + j,
            k = key(u, v);
          const next = cost + (i && j ? step * Math.SQRT2 : step);
          if (next >= (best.get(k) ?? Infinity) || !free(u, v) || !free(x + i / 2, y + j / 2)) continue;
          best.set(k, next);
          const remaining = Math.hypot(dx - u, dy - v);
          const at = Math.max(first, Math.floor(next + remaining - straight));
          (buckets[at] ??= []).push({ x: u, y: v, cost: next, gap: remaining });
        }
    }
    return straight;
  };
}
