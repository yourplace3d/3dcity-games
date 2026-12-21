import { drivePath, routes } from '../benchmark/metrics';
import { paint } from './models';
export const kinds = ['sport', 'police', 'police', 'van'] as const;
export const colours = [paint.sport, paint.police, paint.police, '#55bcaf'];
type Shot = { x: number; y: number; h: number; yaw: number; tilt: number };
type Frame = { t: number; shot: Shot; rows: number[] };
export type Take = (t: number) => Frame;
const path = drivePath(routes[0].points);
export const demo: Take = (t) => {
  const ms = 1500 + t * 690;
  const a = path(ms),
    angle = a.th;
  const rows = [0, -820, -1570, 1610].flatMap((offset, i) => {
    const p = path(ms + offset),
      lane = i === 3 ? 2.3 : -1.6;
    return [i, p.x - lane * Math.sin(p.th), p.y + lane * Math.cos(p.th), p.th, 100, 0, 0];
  });
  const [h, tilt, yaw] = [
    [13, 1.19, angle + 3.03],
    [74, 0.4, angle],
    [10, 1.18, angle + 1.55],
    [40, 0.03, 1.57],
    [14, 1.12, angle + 3.1],
    [22 + (t - 25) * 15, 0.75, angle + 0.6],
  ][Math.min(5, Math.floor(t / 5))];
  return { t, rows, shot: { x: rows[1], y: rows[2], h, yaw, tilt } };
};
const mix = (a: number, b: number, u: number) => a + (b - a) * u;
const arc = (a: number, b: number, u: number) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * u;
// Deliberately narrow importer for the continuous four-car Berlin take.
export function readBerlin(text: string): Take {
  const { format, version, actors, frames } = JSON.parse(text);
  const invalid = () => {
    throw Error('Choose the original Berlin.3dareplay (four cars, 30 seconds).');
  };
  if (
    format !== '3da' ||
    version !== 1 ||
    !Array.isArray(actors) ||
    actors.length !== 4 ||
    !Array.isArray(frames) ||
    frames.length !== 301
  )
    invalid();
  kinds.forEach((k, i) => {
    if (actors[i].kind !== k || actors[i].look !== '' || actors[i].colour !== colours[i]) invalid();
  });
  frames.forEach((f: Frame & { centre: { lat: number; lon: number } }, i: number) => {
    const s = f.shot,
      r = f.rows,
      c = routes[0].centre;
    if (
      f.t !== i / 10 ||
      f.centre.lat !== c.lat ||
      f.centre.lon !== c.lon ||
      !Array.isArray(r) ||
      r.length !== 28 ||
      ![s.x, s.y, s.h, s.tilt, s.yaw, ...r].every((n) => Number.isFinite(n) && Math.abs(n) < 10000) ||
      s.h < 3 ||
      kinds.some((_, j) => r[j * 7] !== j || r[j * 7 + 4] !== 100 || r[j * 7 + 5] !== 0 || r[j * 7 + 6] !== 0)
    )
      invalid();
  });
  return (t) => {
    const i = Math.floor(t * 10),
      a: Frame = frames[i],
      b: Frame = frames[Math.min(300, i + 1)];
    const u = t * 10 - i,
      p = a.shot,
      q = b.shot;
    const v = b.t === 30 || Math.floor(a.t / 5) === Math.floor(b.t / 5) ? u : 0;
    return {
      t,
      rows: a.rows.map((n, j) => (j % 7 === 3 ? arc : mix)(n, b.rows[j], u)),
      shot: {
        x: mix(p.x, q.x, v),
        y: mix(p.y, q.y, v),
        h: mix(p.h, q.h, v),
        tilt: mix(p.tilt, q.tilt, v),
        yaw: arc(p.yaw, q.yaw, v),
      },
    };
  };
}
