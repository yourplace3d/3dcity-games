import { regionAt } from './names';
import { dayOf } from './homes';
import type { At } from './staff';

const stages = [
  'pickup',
  'fare',
  'firstHome',
  'fixed',
  'rent',
  'garage',
  'taxiHire',
  'taxiShift',
  'recall',
  'van',
  'depot',
  'secondHome',
  'branch',
  'freight',
] as const;
export type Stage = (typeof stages)[number];

export interface RecordBook {
  milestones: Partial<Record<Stage, number>>;
  day: string;
  fares: number;
  best: number;
  trips: number;
  hires: number;
  recalls: number;
  city: string;
  cities: { name: string; best: number }[];
  team: number;
  branch?: At & { name: string };
  freight?: { from: At; to: At; goods: string };
  localLight: boolean;
  lightChoice?: boolean;
  last?: { base: number; wage: number; net: number };
}

const KEY = '3da-company';
const valid = (n: unknown) => (typeof n === 'number' && Number.isFinite(n) && n >= 0 ? Math.floor(n) : 0);
const point = (a?: At) =>
  !!a && Number.isFinite(a.lat) && Number.isFinite(a.lon) && Math.abs(a.lat) <= 90 && Math.abs(a.lon) <= 180;
export function readBook(raw: string | null, day: string): RecordBook {
  let obj: Partial<RecordBook> = {};
  try {
    obj = JSON.parse(raw ?? '{}') || {};
  } catch {
    /* start empty */
  }
  const today = obj.day === day;
  const data: RecordBook = {
    milestones: {},
    day,
    fares: today ? valid(obj.fares) : 0,
    best: valid(obj.best),
    trips: today ? valid(obj.trips) : 0,
    hires: valid(obj.hires),
    recalls: valid(obj.recalls),
    city: typeof obj.city === 'string' ? obj.city.slice(0, 70) : '',
    cities: (Array.isArray(obj.cities) ? obj.cities : [])
      .filter((c) => c && typeof c.name === 'string')
      .slice(0, 50)
      .map((c) => ({ name: c.name.slice(0, 70), best: valid(c.best) })),
    team: Math.min(valid(obj.team), 3),
    // Older books always saved false by default. Only pin daylight after a deliberate choice.
    localLight: obj.lightChoice !== true || obj.localLight !== false,
    lightChoice: obj.lightChoice === true,
  };
  for (const key of stages) {
    const t = valid(obj.milestones?.[key]);
    if (t) data.milestones[key] = t;
  }
  if (obj.last && today) data.last = { base: valid(obj.last.base), wage: valid(obj.last.wage), net: valid(obj.last.net) };
  if (obj.branch && point(obj.branch) && typeof obj.branch.name === 'string')
    data.branch = { lat: obj.branch.lat, lon: obj.branch.lon, name: obj.branch.name.slice(0, 70) };
  if (obj.freight && point(obj.freight.from) && point(obj.freight.to) && typeof obj.freight.goods === 'string')
    data.freight = { from: obj.freight.from, to: obj.freight.to, goods: obj.freight.goods.slice(0, 60) };
  return data;
}
export function loadBook(): RecordBook {
  let raw = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    /* private window */
  }
  return readBook(raw, dayOf(Date.now()));
}
export function saveBook(b: RecordBook) {
  try {
    localStorage.setItem(KEY, JSON.stringify(b));
  } catch {
    /* in memory only */
  }
}

// Local observations only. Avoid writing a second time on reload or on a shift replay.
export function markStage(b: RecordBook, key: Stage, now = Date.now()) {
  if (b.milestones[key]) return false;
  b.milestones[key] = now;
  return true;
}

// The same origin supplies the same goods even after travelling or changing language.
export function goodsAt(p: At) {
  const regions: Record<string, number> = {
    german: 5,
    french: 0,
    belgian: 0,
    dutch: 7,
    british: 3,
    spanish: 4,
    portuguese: 4,
    greek: 4,
    italian: 4,
    brazilian: 1,
    'latin-american': 1,
    japanese: 2,
    korean: 2,
    thai: 2,
    vietnamese: 1,
    indian: 3,
    chinese: 3,
    kenyan: 3,
    australian: 6,
    scandinavian: 6,
    finnish: 6,
  };
  return regions[regionAt(p.lat, p.lon).key] ?? Math.abs(Math.round(p.lat * 3 + p.lon)) % 8;
}

export const TARGET = 3;
export const DAILY_BONUS = 100;
export function recordFare(b: RecordBook, city: string, fare: number): number {
  b.city = city.slice(0, 70);
  b.fares++;
  b.best = Math.max(b.best, fare);
  const old = b.cities.find((c) => c.name === b.city);
  b.cities = [{ name: b.city, best: Math.max(old?.best ?? 0, fare) }, ...b.cities.filter((c) => c.name !== b.city)].slice(0, 50);
  return b.fares === TARGET ? DAILY_BONUS : 0;
}

// A fixed wage per visit day. No bills accrue while away. Reduced upkeep scales with portfolio size.
export const wages = [0, 25, 65, 125];
export const minHomes = [0, 5, 8, 12];
export function propertyTeam(level: number, n: number) {
  return Math.min(level, n >= 12 ? 3 : n >= 8 ? 2 : n >= 5 ? 1 : 0);
}
export function managedShare(base: number, team: number) {
  return base + (1 - base) * [0, 0.25, 0.5, 0.75][team];
}
export function localHour(lon: number, now: Date) {
  // Local solar time also works away from named cities without a timezone database.
  return (24 + now.getUTCHours() + now.getUTCMinutes() / 60 + now.getUTCSeconds() / 3600 + lon / 15) % 24;
}
