import type { Pt } from '../geo/polygon';
import { T } from '../i18n';
import { liftWalk } from './liftWalk';
import { CrewPath } from './crewPath';
import { WALK_SPEED, type Game } from './game';
import type { Hire } from './staff';
import { fareAt, type Fare } from './taxi';

export interface Stop {
  point: Pt;
  name: string;
}
export interface Quote extends Stop {
  metres: number;
  seconds: number;
  wait: number;
  walk: number;
}

export const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1]);
type Cab = Pick<NonNullable<Game['car']>, 'x' | 'y' | 'vx' | 'vy' | 'th' | 'under'>;

/** Find a legal curb on the loaded square, away from tunnels and buildings. */
export function curb(game: Game, p: Pt, range: number): Pt | null {
  const w = game.world,
    roads = w.roads;
  const n = roads.nearest(...p, range, 'drive');
  if (!n) return null;
  const road = roads.lines[n.line];
  if (road.tunnel || road.passage) return null;
  for (const by of [0, 4, -4, 9, -9]) {
    const [x, y] = roads.point(n.line, Math.max(0, Math.min(road.len, n.s + by)));
    if (
      Math.max(Math.abs(x), Math.abs(y)) < w.half - 40 &&
      dist([x, y], p) <= range &&
      !w.inWater(x, y) &&
      w.free(x, y, 1.1)
    )
      return [x, y];
  }
  return null;
}

/** Forecast the same turns, acceleration and braking used by the crew. Never move a real vehicle. */
function forecast(start: Cab, pts: Pt[], shared = false) {
  const car = { x: start.x, y: start.y, th: start.th, vx: start.vx, vy: start.vy, under: false };
  const path = new CrewPath(car, pts, shared);
  for (let i = 1; i <= 3600; i++) if (path.step(car, 0.1)) return { car, seconds: i / 10 };
  return { car, seconds: Infinity };
}

function road(game: Game, from: Pt, to: Pt, under = false) {
  const net = game.world.roads;
  const field = net.field(...to);
  const path = field && net.route(field, ...from, Infinity, under);
  return path && !path.against && path.pts.length > 1 && dist(path.pts.at(-1)!, to) <= 6 ? path : null;
}

function approach(game: Game, cab: Cab, to: Pt) {
  const start: Pt = [cab.x, cab.y];
  const pts = dist(start, to) < 5 ? [to] : road(game, start, to, cab.under)?.pts;
  return pts && forecast(cab, pts);
}

// Yield after each route so the sheet can paint between checks. A rejected
// candidate still costs a route search, so it gets a turn too.
export function* liftOptions(game: Game, driver: Hire, car: Cab, fixed: Stop[], pin?: Pt) {
  const w = game.world,
    pos = game.pos();
  const pickup = curb(game, pos, 36);
  const arrival = pickup && approach(game, car, pickup);
  if (!pickup || !arrival) return;
  const walking = liftWalk(w, pos);
  const wait = Math.max(arrival.seconds, walking(pickup) / WALK_SPEED);
  if (!Number.isFinite(wait) || wait >= 360) return;
  const choices: Quote[] = [];
  const seen: Pt[] = [];
  const add = (point: Pt, name: string): Quote | undefined => {
    if (
      dist(pos, point) < 40 ||
      choices.length >= 5 ||
      choices.some((s) => s.name === name && name !== T.mapHome)
    )
      return;
    const at = curb(game, point, 50);
    if (!at || dist(pos, at) < 35 || seen.some((p) => dist(p, at) < 12)) return;
    seen.push(at);
    const path = road(game, pickup, at);
    if (!path || wait + path.metres / 11 >= 360) return;
    const { seconds } = forecast(arrival.car, path.pts);
    const total = seconds + wait;
    if (total >= 360) return;
    // Keep the walk budget for close calls. Always check a requested stop.
    if (name !== T.teamPin && name !== T.teamGoal && total > (1.5 * dist(pos, at)) / WALK_SPEED) return;
    const walk = walking(at) / WALK_SPEED;
    if (Math.ceil(total) >= Math.floor(walk)) return;
    const quote = { point: at, name, seconds, wait, walk, metres: Math.round(path.metres) };
    choices.push(quote);
    return quote;
  };
  if (pin) yield add(pin, T.teamPin);
  const arrow = game.navigationPoint();
  if (arrow) yield add(arrow, T.teamGoal);
  for (const s of fixed) if (s.name !== T.teamBank) yield add(s.point, s.name);
  const banks = fixed
    .filter((s) => s.name === T.teamBank)
    .sort((a, b) => dist(pos, a.point) - dist(pos, b.point));
  for (const bank of banks.slice(0, 2)) yield add(bank.point, bank.name);
  const local = (p: { lon: number; lat: number }) => w.proj.toLocal(p.lon, p.lat);
  yield add(local(driver.route.to), driver.route.fare ?? T.taxiCorner);
  yield add(local(driver.route.from), T.teamStart);
  // One field to the pickup ranks streets across the whole neighbourhood.
  // A one-way street may be different going out. Only the outbound route
  // and crew simulation in add() can qualify a stop for the list.
  if (choices.length >= 4) return;
  const field = w.roads.field(...pickup);
  const nearby = [...w.stops.filter((s) => s.name), ...w.places].flatMap((p) => {
    const point: Pt = [p.x, p.y];
    const metres = dist(point, pos);
    if (metres < 120 || metres > 650) return [];
    const back = field && w.roads.route(field, ...point, 0);
    const benefit = metres / WALK_SPEED - (back?.metres ?? Infinity) / 10;
    return [{ point, name: 'name' in p ? p.name : T.places[p.kind].name, metres, benefit }];
  });
  const closest = [...nearby].sort((a, b) => a.metres - b.metres);
  nearby.sort((a, b) => b.benefit - a.benefit);
  for (let i = 0; i < nearby.length && choices.length < 4 && seen.length < 24; i++) {
    for (const p of [closest[i], nearby[i]]) {
      if (choices.length >= 4 || seen.length >= 24) break;
      yield add(p.point, p.name);
    }
  }
  if (choices.length < 4 && !choices.some((s) => s.name === T.teamBank))
    for (const bank of banks.slice(2)) yield add(bank.point, bank.name);
  // A sparse map may have no named places. Offer a reachable stop along this street.
  if (!choices.length && !nearby.length) {
    const n = w.roads.nearest(...pickup, 8, 'drive');
    if (n)
      for (const offset of [300, -300, 150, -150]) {
        const at = Math.min(w.roads.lines[n.line].len, Math.max(0, n.s + offset));
        yield add(w.roads.point(n.line, at), T.taxiCorner);
        if (choices.length) break;
      }
  }
}
// A stop a short way back along the actual approach. A close point across a river
// or behind a one-way junction can otherwise cost several minutes.
function back(pts: Pt[], metres: number): Pt {
  for (let i = pts.length - 1; i > 0; i--) {
    const a = pts[i],
      b = pts[i - 1],
      length = dist(a, b);
    if (length > 0 && metres <= length)
      return [a[0] + ((b[0] - a[0]) * metres) / length, a[1] + ((b[1] - a[1]) * metres) / length];
    metres -= length;
  }
  return pts[0];
}

export interface Booking {
  pick: Pt;
  drop: Stop;
  guests: Pt;
  driverSeconds: number;
  playerSeconds: number;
}

export function sharedStops(game: Game, cab: Cab, task: 'relay' | 'wedding', sequence: number) {
  const w = game.world,
    pos = game.pos(),
    start: Pt = [cab.x, cab.y];
  const local = (p: Fare['drop']) => w.proj.toLocal(p.lon, p.lat);
  const met = new Set<string>();
  let best: Booking | undefined;
  let delay = Infinity;
  const consider = (pick: Pt, drop: Stop, guests: Pt, driverSeconds: number, playerSeconds: number) => {
    const wait = driverSeconds - playerSeconds;
    if (Math.max(driverSeconds, playerSeconds) > 330 || wait >= delay) return;
    best = { pick, drop, guests, driverSeconds, playerSeconds };
    delay = wait;
  };
  // Use one field per venue for both cars. Stop looking once their arrivals
  // are close. Sparse maps can still use the best reachable longer booking.
  for (let attempt = 0; attempt < 5 && delay > 12; attempt++) {
    const seek = (near: boolean) =>
      fareAt(
        w,
        pos,
        sequence + attempt,
        (_, to) => (near && !!w.needsRecentre(...local(to))) || met.has(local(to).map(Math.round).join(',')),
        task,
      );
    const fare = seek(true) ?? seek(false);
    if (!fare) break;
    const pick = local(fare.pick),
      point = local(fare.drop);
    met.add(point.map(Math.round).join(','));
    const drop = { point, name: fare.destination };
    if (task === 'relay') {
      const via = road(game, start, pick, cab.under);
      const points: Pt[] = [pick];
      if (via && via.metres > 90) {
        for (const portion of [0.42, 0.68]) {
          const at = curb(game, back(via.pts, via.metres * portion), 8);
          if (at && dist(at, point) > 45 && dist(at, pos) > 18) points.push(at);
        }
      }
      for (const meeting of points) {
        const f = w.roads.field(...meeting);
        if (!f) continue;
        const mine = w.roads.route(f, ...pos),
          theirs = w.roads.route(f, ...start, Infinity, cab.under);
        if (!mine || mine.against || !theirs || theirs.against || mine.metres > 600) continue;
        if (meeting !== pick && !road(game, meeting, point)) continue;
        const eta = forecast(cab, theirs.pts, true).seconds;
        consider(meeting, drop, meeting, eta, mine.metres / 9);
        if (delay <= 12) break;
      }
      continue;
    }
    const field = w.roads.field(...point);
    const path = field && w.roads.route(field, ...start, Infinity, cab.under);
    if (!field || !path || path.against) continue;
    const toPick = road(game, pos, pick);
    if (!toPick) continue;
    const player = (toPick.metres + fare.metres) / 9;
    for (const by of [85, 50, 125, 32]) {
      const at = curb(game, back(path.pts, Math.min(by, path.metres * 0.8)), 8);
      if (!at || dist(at, pick) < 20 || dist(at, point) < 22) continue;
      const last = w.roads.route(field, ...at);
      if (!last || last.against || last.metres > 150) continue;
      const collected = approach(game, cab, at);
      if (!collected) continue;
      const eta = collected.seconds + forecast(collected.car, last.pts, true).seconds;
      consider(pick, drop, at, eta, player);
      break;
    }
  }
  return best;
}
