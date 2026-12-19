import type { Game } from './game/game';
import { T } from './i18n';

/** Only the replay link has this button. Start one real chase without requiring a collision. */
export function pursuitTrial(stats: HTMLElement, current: () => Game | null) {
  const start = document.createElement('button');
  start.id = 'test-chase';
  start.type = 'button';
  start.hidden = true;
  start.textContent = T.testChase;
  stats.appendChild(start);
  start.addEventListener('click', () => {
    start.blur();
    const g = current();
    if (!g?.car || start.hidden || g.held || g.heat > 0) return;
    g.heat = 1;
    start.hidden = true;
    const { car, world } = g;
    // Use existing patrols when nearby. Otherwise try to place one on the same road, behind
    // the car if possible. In dense traffic the regular police spawner can take over.
    if (g.cars.some(c => c.driver === 'cop' && !c.gone && c.under === g.under &&
      Math.hypot(c.x - car.x, c.y - car.y) < 70 && !world.solids.blocked(c.x, c.y, car.x, car.y))) return;
    for (const distance of [36, 48, 26, 58, -36, -48]) {
      const n = world.roads.nearest(car.x - Math.cos(car.th) * distance, car.y - Math.sin(car.th) * distance, 14, 'drive');
      if (!n) continue;
      const [x, y] = world.roads.point(n.line, n.s);
      if (Math.hypot(x - car.x, y - car.y) < 22 || !world.free(x, y, 2.6) || world.solids.blocked(x, y, car.x, car.y)) continue;
      if (g.cars.some(c => !c.gone && Math.hypot(x - c.x, y - c.y) < 7)) continue;
      g.place('police', x, y, Math.atan2(car.y - y, car.x - x)).driver = 'cop';
      break;
    }
  });
  return (ready: boolean) => {
    const g = current();
    const show = ready && !!g?.car && g.landed && !g.held && !g.under && !g.heat && g.car.hp > 0 && g.job?.kind !== 'clean';
    if (start.hidden === show) start.hidden = !show;
  };
}
