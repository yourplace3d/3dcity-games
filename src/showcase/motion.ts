import { Crowd, lookOf, FIGURE_SCALE } from '../game/figures';
import type { World } from '../game/world';
import { drivePath, routes } from '../benchmark/metrics';
import { demo, type Take } from '../geometry/clip';

// Continuous camera bearings over the road graph's short, straight segments.
export const filmDemo: Take = (t) => {
  const f = demo(t);
  const { shot } = f;
  const a = demo(Math.max(0, t - 0.65)).rows,
    b = demo(Math.min(30, t + 0.65)).rows;
  const th = Math.atan2(b[2] - a[2], b[1] - a[1]);
  const k = Math.min(5, Math.floor(t / 5)),
    u = t / 5 - k;
  const [h, tilt, yaw] = [
    [17 - 5 * u, 1.34, th + Math.PI - 0.09 + 0.26 * u],
    [107 - 40 * u, 0.82, th + 0.48 + u * 0.44],
    [11, 1.02, th + 2.35 + u * 0.53],
    [46 + 25 * u, 0.18 + u * 0.36, th + 0.24],
    [10 + 5 * u, 1.29, th - 0.29 + 0.52 * u],
    [22 + u * 100, 0.91, th + 0.22 + 0.8 * u],
  ][k];
  Object.assign(shot, { h, tilt, yaw });
  return f;
};

// Extras walk short, checked stretches of pavement. They never enter the game simulation.
export function walkers(world: World, lite: boolean) {
  const crowd = new Crowd(lite ? 12 : 26);
  const path = drivePath(routes[0].points);
  const cast: { id: number; x: number; y: number; th: number }[] = [];
  for (let m = 6; m < 352; m += 7) {
    const p = path((m * 24000) / 360),
      n = world.roads.nearest(p.x, p.y, 8, 'drive');
    if (!n) continue;
    const d = (world.roads.lines[n.line].w / 2 + 1.55) * (m % 2 ? 1 : -1);
    const x = n.x - d * Math.sin(p.th),
      y = n.y + d * Math.cos(p.th);
    if (
      [-3, -1, 1, 3].some((offset) => {
        const a = x + offset * Math.cos(p.th),
          b = y + offset * Math.sin(p.th);
        const road = world.roads.nearest(a, b, 13, 'drive');
        return (
          world.water.at(a, b) ||
          world.solids.inside(a, b) ||
          (road && road.d < world.roads.lines[road.line].w / 2 + 0.75)
        );
      })
    )
      continue;
    const look = lookOf(m * 1637);
    look.tall = (look.tall ?? 1) / FIGURE_SCALE;
    look.broad = (look.broad ?? 1) / FIGURE_SCALE;
    cast.push({ id: crowd.add(look), x, y, th: p.th });
    if (cast.length >= crowd.max) break;
  }
  return {
    group: crowd.group,
    dispose: () => crowd.dispose(),
    frame(t: number) {
      for (const p of cast) {
        const step = (t * 1.1 + p.id * 3.1) % 12,
          offset = 3 - Math.abs(6 - step);
        const x = p.x + offset * Math.cos(p.th),
          y = p.y + offset * Math.sin(p.th);
        crowd.place(
          p.id,
          x,
          world.groundY(x, y),
          -y,
          p.th + (step > 6 ? Math.PI : 0),
          { phase: t * 5.2 + p.id, swing: 0.49 },
          false,
        );
      }
    },
  };
}
