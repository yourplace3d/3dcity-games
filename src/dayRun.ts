/**
 * Today's run: one run of three a day in each well-known city, the same for everyone, with the day's best runs.
 *
 * A trial. The devlog's proposal of 19 December 2026, "A best time per city": a player alone has nobody to beat,
 * as the scoreboard is this browser's own and a run is compared only with a friend who was sent its link. The
 * owner, 19 December 2026: "Start building the last three suggestions you had form the Reddit post". Of its three
 * open points the owner decided one the same day, "Names can be entered self so yes all else best practice": a
 * name, optional, typed by the player themselves (`cleanDayName`). The other two are built as they were: the best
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
 * line under it that says so: its places, its score and time, that random number (`3da-day-id`, made in
 * this browser the first time a run is sent; the server keeps a fingerprint of it, to know a second run by the
 * same browser), and the name in the field over the button, if the player left one there: the server hands it,
 * with the run, to everyone who opens the city's run that day while that run is among the day's best five, and
 * the line says that everyone can see it. Nothing else typed, nothing about the device. Never from "Where I
 * am" or a Where am I? round, where not even the city is asked for; and only a run begun from the city's own
 * start (its button, or its name typed) can become a day's course, so that the streets round a visitor's own
 * address are never handed to everyone.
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
/** a name on the day's board is this long at the most (characters): as a name on the player's own board */
export const DAY_NAME_MAX = 16;
/** and no more than this much of what was typed is looked at for one (characters) */
export const DAY_NAME_READ = 64;
/**
 * What a name on the day's board is made of, beside the space and `. _ -`: the letters and digits of English, and
 * beyond them every character from À on that is a letter of some script, as near as a short list can say it:
 * everything up to the end of the half-width letters (U+FFDC) and the Chinese characters after them, less the
 * blocks of punctuation, symbols and emoji, the characters nobody sees (joiners, marks that turn the direction of
 * writing, fillers) and private ones, and less the signs inside the Latin, Greek, Cyrillic, Armenian, Hebrew,
 * Arabic and Syriac blocks. So no `<`, `&`, quote or slash, no emoji, nothing invisible. Measured against
 * Unicode 17 (19 December 2026): none of what is kept is a control, a format or a space character; 531 are signs
 * of other scripts that are no letters (a Devanagari full stop, the Thai baht sign), which mean nothing to a
 * browser, and 5,146 are numbers that are no character yet. The server keeps the same list (`day_name` in `docs/supabase/day_runs.sql`; `tests/dayRun.test.ts`
 * fails when the two differ), written out there as here so that neither depends on what a browser or a database
 * holds to be a letter.
 */
export const DAY_NAME_KEEPS: ReadonlyArray<readonly [number, number]> = [
  [0x30, 0x39], [0x41, 0x5a], [0x61, 0x7a], [0xc0, 0xd6], [0xd8, 0xf6], [0xf8, 0x2c1], [0x2c6, 0x2d1],
  [0x2e0, 0x2e4], [0x2ec, 0x2ec], [0x2ee, 0x2ee], [0x300, 0x34e], [0x350, 0x374], [0x376, 0x37d], [0x37f, 0x383],
  [0x386, 0x386], [0x388, 0x3f5], [0x3f7, 0x481], [0x483, 0x559], [0x560, 0x588], [0x590, 0x5bd], [0x5bf, 0x5bf],
  [0x5c1, 0x5c2], [0x5c4, 0x5c5], [0x5c7, 0x5f2], [0x620, 0x669], [0x66e, 0x6d3], [0x6d5, 0x6dc], [0x6df, 0x6e8],
  [0x6ea, 0x6fc], [0x6ff, 0x6ff], [0x710, 0x7f5], [0x7fb, 0x7fd], [0x800, 0x82f], [0x83f, 0x85d], [0x85f, 0x887],
  [0x889, 0x88f], [0x892, 0x8e1], [0x8e3, 0x115e], [0x1161, 0x167f], [0x1681, 0x17b3], [0x17b6, 0x180a], [0x1810, 0x1fff],
  [0x2c00, 0x2dff], [0x3005, 0x3007], [0x3021, 0x302f], [0x3031, 0x3035], [0x3038, 0x303c], [0x3040, 0x3163], [0x3165, 0x318f],
  [0x31a0, 0x31bf], [0x31f0, 0x31ff], [0x3400, 0x4dbf], [0x4e00, 0xa48f], [0xa4d0, 0xd7ff], [0xf900, 0xfd3d], [0xfd50, 0xfdce],
  [0xfdf0, 0xfdfb], [0xfe70, 0xfefe], [0xff10, 0xff19], [0xff21, 0xff3a], [0xff41, 0xff5a], [0xff66, 0xff9f], [0xffa1, 0xffdc],
  [0x20000, 0x323af],
];
/** what counts as a space in a name: the space, tab and line ends, and the spaces of other widths and scripts */
export const DAY_NAME_SPACES: readonly number[] = [0x9, 0xa, 0xb, 0xc, 0xd, 0x20, 0x85, 0xa0, 0x1680, 0x2000, 0x2001, 0x2002, 0x2003, 0x2004, 0x2005, 0x2006, 0x2007, 0x2008, 0x2009, 0x200a, 0x2028, 0x2029, 0x202f, 0x205f, 0x3000];
/** `. _ -`: kept in a name, and no name on their own */
const NAME_MARKS: readonly number[] = [0x2d, 0x2e, 0x5f];

const E5 = 1e5;
const ID = '3da-day-id';
const CITY = '3da-day-city';
const NAME = '3da-day-name';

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

/**
 * A name as the day's board takes it, from whatever was typed: spaces of every kind are one space, and none at
 * either end; only what a name is made of stays (`DAY_NAME_KEEPS`, and `. _ -`); 16 characters at the most; and
 * '' where no letter or digit is left. The server does the same to whatever it is sent (`day_name` in the SQL,
 * step for step), and what the server hands out goes through here again before it is shown.
 */
export function cleanDayName(raw: string): string {
  let out = '';
  let n = 0;
  let read = 0;
  /** a space is owed before the next character kept */
  let gap = false;
  let named = false;
  for (const ch of raw) {
    if (read++ >= DAY_NAME_READ) break;
    const c = ch.codePointAt(0) as number;
    if (DAY_NAME_SPACES.includes(c)) {
      gap = n > 0;
      continue;
    }
    const mark = NAME_MARKS.includes(c);
    if (!mark && !DAY_NAME_KEEPS.some(([a, b]) => c >= a && c <= b)) continue;
    const more = gap ? 2 : 1;
    if (n + more > DAY_NAME_MAX) break;
    out += (gap ? ' ' : '') + ch;
    n += more;
    gap = false;
    named ||= !mark;
  }
  return named ? out : '';
}

/** A run: what it earned and how long it took. */
export interface DayTime {
  score: number;
  seconds: number;
}

/** A run on the day's board: with the name its player gave it, '' where they gave none. */
export interface DayRow extends DayTime {
  name: string;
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
  best: DayRow[];
  /** this browser's best today and where it stands, if it has sent one */
  mine: DayRow | null;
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
/** a run as the server writes it: [score, milliseconds, name or null]. The name is cleaned here again, whatever came */
const row = (v: unknown): DayRow | null =>
  Array.isArray(v) && v.length === 3 && whole(v[0], DAY_MAX_SCORE) && whole(v[1], DAY_MAX_MS) && (v[2] === null || typeof v[2] === 'string')
    ? { score: v[0], seconds: v[1] / 1000, name: cleanDayName(v[2] ?? '') }
    : null;

/** The server's answer read strictly: null for anything that is not one, so that nothing half understood is shown. */
export function readStanding(city: string, json: unknown): Standing | null {
  if (!json || typeof json !== 'object') return null;
  const j = json as Record<string, unknown>;
  if (typeof j.day !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(j.day)) return null;
  if (j.course !== null && !isPacked(j.course)) return null;
  if (!whole(j.runs, 1e6) || !Array.isArray(j.best)) return null;
  const best = j.best.slice(0, DAY_BEST).map(row);
  if (best.some((b) => !b)) return null;
  const mine = j.mine == null ? null : row(j.mine);
  if (j.mine != null && !mine) return null;
  const rank = j.rank == null ? null : j.rank;
  if (rank !== null && (!whole(rank, 1e6) || rank < 1)) return null;
  // a day's course comes with the run that set it, and a board without a course has no runs
  if (j.course ? j.runs < 1 || best.length < 1 : j.runs > 0 || best.length > 0) return null;
  if (best.length > j.runs) return null;
  if ((mine === null) !== (rank === null)) return null;
  return { city, day: j.day, packed: j.course as Packed | null, runs: j.runs, best: best as DayRow[], mine, rank: rank as number | null };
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

/**
 * The name the field over a send button begins with: what the player last left there, '' if they emptied it;
 * before they have pressed one, the name they gave their own runs (`fallback`: `lastName` in `scores.ts`), so
 * that nobody is asked twice.
 */
export function dayName(fallback: string): string {
  const had = kept(NAME);
  return cleanDayName(had ?? fallback);
}

/** Keep what the field held at a press: also '', for someone who took their name out. */
export function keepDayName(name: string): void {
  try {
    localStorage.setItem(NAME, cleanDayName(name));
  } catch {
    /* nothing kept in this browser */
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
 * A finished run sent for a city's day: the course it went, its score and its time, and the name its player left
 * in the field (`name`, cleaned; none is sent where it is ''). Null where it cannot have been (`possible`,
 * `courseOk`: not sent at all), where the server refuses it or does not answer, or the trial is off.
 */
export async function sendDayRun(city: string, day: string, course: Packed, score: number, seconds: number, name = ''): Promise<Sent | null> {
  const centre = cityCentre(city);
  const ms = runMs(seconds);
  if (!ON || !centre || !isPacked(course) || !courseOk(course, centre) || !possible(course, score, ms)) return null;
  const player = playerId(true);
  if (!player) return null;
  try {
    const named = cleanDayName(name);
    return readSent(city, await call<unknown>('day_run_send', { city, day, player, score, ms, course, ...(named ? { name: named } : {}) }, false, WAIT));
  } catch {
    return null;
  }
}
