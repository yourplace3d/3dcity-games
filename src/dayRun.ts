/**
 * Today's run: one run of three a day in each well-known city, the same for everyone, with the day's best runs.
 *
 * A trial. The devlog's proposal of 19 December 2026, "A best time per city": a player alone has nobody to beat,
 * as the scoreboard is this browser's own and a run is compared only with a friend who was sent its link. The
 * owner, 19 December 2026: "Start building the last three suggestions you had form the Reddit post". Its three
 * open points have answers for the trial only, not decided: no names (a rank and the day's best runs), the best
 * of the day (the day in UTC, as the server's counts), the well-known cities only. `docs/best-time-trial.md`.
 *
 * Off unless the address says `?try=besttime` in a preview of a pull request or on a developer's machine
 * (`dayRunOn`): the live game shows none of it and never calls the two functions.
 *
 * How it goes. The first finished run of three sent for a city on a day is that day's course there; the server
 * keeps it (`docs/supabase/day_runs.sql`) and hands it to everyone after, as a run in a link is handed to a
 * friend (`challenge.ts`, `Game.newRun`). Laying it out in each browser would not give the same run: the game
 * picks its places by chance, and the map changes.
 *
 * What is sent, and when. Asking how a city's day stands sends the city's name (one of the game's own list)
 * and, once this browser has sent a run, its random number. A finished run is sent only after a button with the
 * line under it that says so: its places, its score and time, and that random number (`3da-day-id`, made in
 * this browser the first time a run is sent; the server keeps a fingerprint of it, to know a second run by the
 * same browser). No name, nothing typed, nothing about the device. Never from "Where I am" or a Where am I?
 * round, where not even the city is asked for; and only a run begun from the city's own start (its button, or
 * its name typed) can become a day's course, so that the streets round a visitor's own address are never handed
 * to everyone.
 *
 * What a time is worth. It comes from the player's browser. The server refuses what cannot be (`possible`, the
 * same bounds here and there) and counts one run a browser a day, its best. That stops a typed-in number, not
 * somebody who means it.
 */

import { beats, type Challenge } from './challenge';
import { call, newCode } from './cloud';
import type { Course } from './game/game';
import type { LngLat } from './geo/projection';
import { CITY_LIST, nearCity } from './places';
import { isPreview } from './preview';

/** a run of the day has this many deliveries: a run of three (`RUN_JOBS`) */
export const DAY_LEGS = 3;
/**
 * no run is faster than its places in a straight line at this speed (m/s): the fastest car, the garage's coupé,
 * does 42 (`specials.ts`), and the straight line is shorter than any road. Well above, so that nothing a player
 * can drive is refused; `tests/dayRun.test.ts` holds it against every car the game has
 */
export const DAY_TOP_SPEED = 60;
/**
 * the most a run of three can be worth ($). A delivery is worth its pay and $2 for each second left on its clock
 * (`jobWorth`); the pay is half its way by road in dollars and 3 % more with each delivery, and its clock 25 s
 * and its way at 7, 7.5 and 8 m/s (`Game.terms`, `RUN_STEPS` in `game.ts`); no drop-off is laid further than
 * 2,400 m by road (`Game.dropFrom`). All three at that length, delivered in no time at all, come to $5,890
 * (`mostARunPays`). If those numbers change, this one follows, here and in the SQL.
 */
export const DAY_MAX_SCORE = 6000;
/** a run takes a day at the most (ms): as a run in a link (`readChallenge`) */
export const DAY_MAX_MS = 86_400_000;
/** a delivery goes this far at the most, as the crow flies (m): no further by road, so no further in a straight line */
export const DAY_LEG_M = 2400;
/** and every place of a run lies within this of where it began (m): a run stays in its part of town */
export const DAY_FAR_M = 6000;
/**
 * a city's run begins within this of the city's middle (m). A place is a city's within 15 km (`nearCity`, at
 * 111 km a degree); a little room, as the distance here is at 111.32
 */
export const DAY_CITY_M = 16000;
/** the day's best runs shown */
export const DAY_BEST = 5;

const E5 = 1e5;
const ID = '3da-day-id';
const CITY = '3da-day-city';

/**
 * Whether the trial is on: `try=besttime` in the address, and only in a preview of a pull request or on a
 * developer's machine (as a hidden gem's try link, `TRY` in `garageUi.ts`). Never in the live game.
 */
export function dayRunOn(search: string = typeof location === 'undefined' ? '' : location.search, trial: boolean = isPreview() || !!import.meta.env?.DEV): boolean {
  if (!trial) return false;
  try {
    return (new URLSearchParams(search).get('try') ?? '').split(',').includes('besttime');
  } catch {
    return false;
  }
}
/** read once, as the page opens */
const ON = dayRunOn();

/**
 * The city a place's run of the day belongs to: the well-known city it lies in or beside, by the game's name for
 * it (as `cityOf` in `linkCount.ts` counts it), or null anywhere else: only those cities have one.
 */
export function dayCity(at: LngLat): string | null {
  return nearCity(at);
}

/** The city's place in the game's list, by its name there. */
export function cityCentre(city: string): LngLat | null {
  return CITY_LIST.find((c) => c.name === city)?.at ?? null;
}

const same = (a: LngLat, b: LngLat): boolean => Math.abs(a.lat - b.lat) < 1e-6 && Math.abs(a.lon - b.lon) < 1e-6;

/**
 * Where a city's run of the day is set from: the game's own start in it, which is its button on the start screen
 * where it has one (`starts`: those buttons' places), else its place in the list.
 */
export function cityStart(city: string, starts: readonly LngLat[]): LngLat | null {
  return starts.find((s) => nearCity(s) === city) ?? cityCentre(city);
}

/**
 * Whether a place was loaded as a city itself: by its button or its name, not an address someone typed nor where
 * they are. Only a run in such a place can become a day's course.
 */
export function ownStart(at: LngLat, starts: readonly LngLat[]): boolean {
  return starts.some((s) => same(s, at)) || CITY_LIST.some((c) => same(c.at, at));
}

/** metres between two places near each other, given in degrees: the same sum the server does */
function hop(aLat: number, aLon: number, bLat: number, bLon: number): number {
  return Math.hypot((bLat - aLat) * 111_320, (bLon - aLon) * 111_320 * Math.cos((aLat * Math.PI) / 180));
}

/**
 * A course as it is sent and kept: 14 whole numbers, each a latitude or longitude times 100,000 (about a
 * metre): where the run began, then each delivery's package and its drop-off.
 */
export type Packed = number[];

/** Whether a run's course can be a run of the day at all: three plain deliveries, nothing of Christmas. */
export function plainRun(course: Course): boolean {
  return course.legs.length === DAY_LEGS && course.legs.every((l) => !l.gift && (l.kind ?? 'plain') === 'plain');
}

/** A course packed to send, or null where it is not three deliveries. */
export function packCourse(course: Course): Packed | null {
  if (course.legs.length !== DAY_LEGS) return null;
  const out = [course.start, ...course.legs.flatMap((l) => [l.from, l.to])].flatMap((p) => [Math.round(p.lat * E5), Math.round(p.lon * E5)]);
  return isPacked(out) ? out : null;
}

/** Whether something is a packed course: 14 whole numbers that are places on the earth. */
export function isPacked(p: unknown): p is Packed {
  return Array.isArray(p) && p.length === 2 + DAY_LEGS * 4 && p.every((v, i) => Number.isSafeInteger(v) && Math.abs(v) <= (i % 2 ? 180 : 85) * E5);
}

/** The course a packed one stands for: three plain deliveries. */
export function unpackCourse(p: Packed): Course {
  const at = (i: number): LngLat => ({ lat: p[i * 2] / E5, lon: p[i * 2 + 1] / E5 });
  return { start: at(0), legs: Array.from({ length: DAY_LEGS }, (_, i) => ({ from: at(1 + i * 2), to: at(2 + i * 2), kind: 'plain' as const })) };
}

/**
 * How far a course is in straight lines (m, whole): from where it began to the first package, to its drop-off, to
 * the next package and so on. Never more than the way driven.
 */
export function courseMetres(p: Packed): number {
  let m = 0;
  for (let i = 0; i + 3 < p.length; i += 2) m += hop(p[i] / E5, p[i + 1] / E5, p[i + 2] / E5, p[i + 3] / E5);
  return Math.floor(m);
}

/**
 * Whether a packed course is one a city's run of the day can be: it begins in the city (`DAY_CITY_M` of its
 * middle), stays in its part of town (`DAY_FAR_M`), and no delivery goes further than one can be laid
 * (`DAY_LEG_M`). The server asks the same before it keeps one.
 */
export function courseOk(p: Packed, centre: LngLat): boolean {
  const [lat0, lon0] = [p[0] / E5, p[1] / E5];
  if (hop(centre.lat, centre.lon, lat0, lon0) > DAY_CITY_M) return false;
  for (let i = 2; i < p.length; i += 2) if (hop(lat0, lon0, p[i] / E5, p[i + 1] / E5) > DAY_FAR_M) return false;
  for (let i = 2; i + 3 < p.length; i += 4) if (hop(p[i] / E5, p[i + 1] / E5, p[i + 2] / E5, p[i + 3] / E5) > DAY_LEG_M) return false;
  return true;
}

/**
 * Whether a run can have been: a score no run of three can beat (`DAY_MAX_SCORE`), and a time no shorter than its
 * course in straight lines at `DAY_TOP_SPEED`. What cannot be is not sent, and the server refuses it. A run that
 * passes is not thereby true: the numbers come from the player's browser.
 */
export function possible(p: Packed, score: number, ms: number): boolean {
  if (!Number.isSafeInteger(score) || score < 0 || score > DAY_MAX_SCORE) return false;
  if (!Number.isSafeInteger(ms) || ms < 1 || ms > DAY_MAX_MS) return false;
  return ms * DAY_TOP_SPEED >= courseMetres(p) * 1000;
}

/**
 * The most a run of three is worth when each delivery goes `metres` by road and is made the moment it is taken:
 * the sum `DAY_MAX_SCORE` rests on, written out from `Game.terms` and `jobWorth` so that a test can hold it.
 */
export function mostARunPays(metres: number = DAY_LEG_M): number {
  const PACE = [7, 7.5, 8];
  let sum = 0;
  for (let i = 0; i < DAY_LEGS; i++) {
    const pay = Math.max(50, Math.round((metres * (0.5 + i * 0.03)) / 10) * 10);
    const clock = 25 + metres / PACE[i];
    sum += pay + Math.round((clock * 2) / 10) * 10;
  }
  return sum;
}

/** A run on the day's board: what it earned and how long it took. Nobody's name. */
export interface DayTime {
  score: number;
  seconds: number;
}

/** The milliseconds a run is sent and compared with, as two runs are compared (`beats`). */
export const runMs = (seconds: number): number => Math.round(seconds * 1000);

/** Whether a run is ahead of another on the day's board: as the game compares two runs anywhere (`beats`). */
export function ahead(a: DayTime, b: DayTime): boolean {
  return beats(a, { score: b.score, seconds: b.seconds } as Challenge);
}

/** How a city's run of the day stands. */
export interface Standing {
  city: string;
  /** the day the server says it is (UTC) */
  day: string;
  /** the day's course, packed as it came; null while the day has none */
  packed: Packed | null;
  /** how many browsers have a run on the board */
  runs: number;
  /** the best of them, best first */
  best: DayTime[];
  /** this browser's best today and where it stands, if it has sent one */
  mine: DayTime | null;
  rank: number | null;
}

/** What the server said to a run sent: whether it counts, whether it set the day's course, and how the day stands now. */
export interface Sent extends Standing {
  taken: boolean;
  set: boolean;
  /** why it does not count: the day has turned, the day's course is another one, or the board is full */
  why: '' | 'day' | 'course' | 'full';
}

const whole = (v: unknown, most: number): v is number => typeof v === 'number' && Number.isSafeInteger(v) && v >= 0 && v <= most;
const time = (v: unknown): DayTime | null => (Array.isArray(v) && v.length === 2 && whole(v[0], DAY_MAX_SCORE) && whole(v[1], DAY_MAX_MS) ? { score: v[0], seconds: v[1] / 1000 } : null);

/** The server's answer read strictly: null for anything that is not one, so that nothing half understood is shown. */
export function readStanding(city: string, json: unknown): Standing | null {
  if (!json || typeof json !== 'object') return null;
  const j = json as Record<string, unknown>;
  if (typeof j.day !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(j.day)) return null;
  if (j.course !== null && !isPacked(j.course)) return null;
  if (!whole(j.runs, 1e6) || !Array.isArray(j.best)) return null;
  const best = j.best.slice(0, DAY_BEST).map(time);
  if (best.some((b) => !b)) return null;
  const mine = j.mine == null ? null : time(j.mine);
  if (j.mine != null && !mine) return null;
  const rank = j.rank == null ? null : j.rank;
  if (rank !== null && (!whole(rank, 1e6) || rank < 1)) return null;
  // a day's course comes with the run that set it, and a board without a course has no runs
  if (j.course ? j.runs < 1 || best.length < 1 : j.runs > 0 || best.length > 0) return null;
  if (best.length > j.runs) return null;
  if ((mine === null) !== (rank === null)) return null;
  return { city, day: j.day, packed: j.course as Packed | null, runs: j.runs, best: best as DayTime[], mine, rank: rank as number | null };
}

/** The same for the answer to a run sent. */
export function readSent(city: string, json: unknown): Sent | null {
  const s = readStanding(city, json);
  const j = json as Record<string, unknown> | null;
  if (!s || !j || typeof j.taken !== 'boolean' || typeof j.set !== 'boolean') return null;
  const why = j.why == null ? '' : j.why;
  if (why !== '' && why !== 'day' && why !== 'course' && why !== 'full') return null;
  // a run that counts is on the board; one that does not says why
  if (j.taken ? !s.mine || why !== '' : why === '' || j.set) return null;
  return { ...s, taken: j.taken, set: j.set, why };
}

const kept = (key: string): string | null => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};

/**
 * This browser's random number for the day's boards: made the first time a run is sent (`make`), kept here, and
 * only ever sent to the two functions. It tells the server a second run by the same browser; it is nobody's name.
 */
export function playerId(make: boolean): string | null {
  const have = kept(ID);
  if (have && /^[A-Za-z0-9]{32,64}$/.test(have)) return have;
  if (!make) return null;
  try {
    const id = newCode();
    localStorage.setItem(ID, id);
    return id;
  } catch {
    return null; // nothing kept in this browser: no run is sent from it
  }
}

/** The city whose run of the day was last in play here, for the scoreboard opened from the start screen. */
export function lastCity(): string | null {
  const c = kept(CITY);
  return c && cityCentre(c) ? c : null;
}

/** Keep it, or forget it (null: a place whose city is not to be asked for, as "Where I am"). */
export function keepCity(city: string | null): void {
  try {
    if (city) localStorage.setItem(CITY, city);
    else localStorage.removeItem(CITY);
  } catch {
    /* nothing kept in this browser */
  }
}

/** how long an answer is waited for (ms): the result of a run does not wait for it */
const WAIT = 8000;

/** How a city's run of the day stands, asked of the server; null where it does not answer, or the trial is off. */
export async function dayStanding(city: string): Promise<Standing | null> {
  if (!ON || !cityCentre(city)) return null;
  try {
    const player = playerId(false);
    return readStanding(city, await call<unknown>('day_run', { city, ...(player ? { player } : {}) }, false, WAIT));
  } catch {
    return null;
  }
}

/**
 * A finished run sent for a city's day: the course it went, its score and its time. Null where it cannot have
 * been (`possible`, `courseOk`: not sent at all), where the server refuses it or does not answer, or the trial is off.
 */
export async function sendDayRun(city: string, day: string, course: Packed, score: number, seconds: number): Promise<Sent | null> {
  const centre = cityCentre(city);
  const ms = runMs(seconds);
  if (!ON || !centre || !isPacked(course) || !courseOk(course, centre) || !possible(course, score, ms)) return null;
  const player = playerId(true);
  if (!player) return null;
  try {
    return readSent(city, await call<unknown>('day_run_send', { city, day, player, score, ms, course }, false, WAIT));
  } catch {
    return null;
  }
}
