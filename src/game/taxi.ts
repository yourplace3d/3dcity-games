/** Street rides use the same road graph as the car, in either driving direction. */
import type { World } from './world';
import type { At } from './staff';
import { tenantNames } from './names';
import { placeAt } from './cargo';
import { T } from '../i18n';

export interface Fare {
  tenant?: string;
  passenger: string;
  destination: string;
  pick: At;
  drop: At;
  pay: number;
  metres: number;
}

export const passengerCar = (car?: { kind: string; look?: string; special?: string } | null) =>
  !!car && (car.kind === 'sedan' || car.kind === 'sport' || car.kind === 'van') &&
  car.special !== 'truck' && !['scooter', 'pickup', 'truck', 'ambulance', 'fire'].includes(car.look ?? '');

export function fareAt(w: World, pos: [number, number], sequence: number,
  covered?: (from: At, to: At) => boolean, shared?: 'lift' | 'relay' | 'wedding'): Fare | null {
  const net = w.roads;
  const onMap = (x: number, y: number) => Math.max(Math.abs(x), Math.abs(y)) < w.half - 50;
  // If the player stops beside a foot passage or a blocked kerb, try the next street over.
  let start: [number, number] | undefined;
  for (const [dx, dy] of [
    [0, 0],
    [40, 0],
    [0, 40],
    [-40, 0],
    [0, -40],
    [85, 0],
    [-85, 0],
    [0, -85],
    [0, 85],
  ]) {
    const near = net.nearest(pos[0] + dx, pos[1] + dy, 180, 'drive');
    if (!near) continue;
    const street = net.lines[near.line];
    if (street.tunnel || street.passage || street.w < 3) continue;
    const sign = street.oneway || (near.s + 32 < street.len ? 1 : -1);
    for (const by of [32, 16, 0]) {
      const [a, b] = net.point(near.line, Math.max(0, Math.min(street.len, near.s + sign * by)));
      if (!onMap(a, b) || !w.free(a, b, 1.15) || Math.hypot(a - pos[0], b - pos[1]) > 195) continue;
      start = [a, b];
      break;
    }
    if (start) break;
  }
  if (!start) return null;
  const [x, y] = start;
  const home = net.field(x, y);
  if (!home) return null;
  const pick = w.proj.toLngLat(x, y);
  const passenger = tenantNames(pick.lat, pick.lon, 'fare-' + sequence, 1)[0];
  const candidates = [...w.sights, ...w.places].filter((p) => {
    const d = Math.hypot(p.x - x, p.y - y);
    return d >= 110 && d < 720 && onMap(p.x, p.y);
  });
  const targets = candidates.slice(0, 40);
  // A village can have one long road and no mapped businesses.
  const roads: { x: number; y: number }[] = [];
  for (const [index, line] of net.lines.entries()) {
    if (!line.drive || line.tunnel || line.passage || line.w < 3) continue;
    for (const s of [0.5, 0.12, 0.88]) {
      const [a, b] = net.point(index, s * line.len);
      const d = Math.hypot(a - x, b - y);
      if (d >= 80 && d < 680 && onMap(a, b)) roads.push({ x: a, y: b });
    }
    if (roads.length >= 50) break;
  }
  // Tile order can put every local stop outside the first 40. For joint trips
  // check nearby stops first, especially places that can host a reception.
  const pools = [targets, roads];
  if (shared) {
    const local = candidates.filter(p => Math.hypot(p.x,p.y) < 400)
      .sort((a,b) => Math.hypot(a.x-x,a.y-y) - Math.hypot(b.x-x,b.y-y)).slice(0,40);
    pools.unshift(local);
    if (shared === 'wedding') pools.unshift(local.filter(p => 'kind' in p &&
      (p.kind === 'restaurant' || p.kind === 'cafe' || p.kind === 'bar')));
  }
  for (const pool of pools) {
    for (let i = 0; i < Math.min(12, pool.length); i++) {
      const p = pool[(i + sequence) % pool.length];
      const stop = net.nearest(p.x, p.y, 45, 'drive');
      if (
        !stop ||
        Math.hypot(stop.x - x, stop.y - y) < 70 ||
        net.lines[stop.line].w < 3 ||
        net.lines[stop.line].tunnel ||
        net.lines[stop.line].passage ||
        !w.free(stop.x, stop.y, 1.15)
      )
        continue;
      const drop = w.proj.toLngLat(stop.x, stop.y);
      if (covered?.(pick, drop)) continue;
      const back = net.route(home, stop.x, stop.y);
      if (!back || back.against) continue;
      const field = net.field(stop.x, stop.y);
      const path = field && net.route(field, x, y);
      if (!path || path.against || path.metres < 70 || path.metres > 1500) continue;
      const place = placeAt(w.places, stop.x, stop.y);
      const sight = w.sights.find((s) => Math.hypot(s.x - stop.x, s.y - stop.y) < 40);
      const destination = sight?.name.slice(0, 42) || (place ? T.places[place.kind].name : T.taxiCorner);
      const pay = 70 + 10 * Math.round(Math.min(path.metres, 1000) / 60);
      return { passenger, pick, drop, pay, destination, metres: path.metres };
    }
  }
  return null;
}
