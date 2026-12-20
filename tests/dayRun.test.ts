import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import sql from '../docs/supabase/day_runs.sql?raw';
import { beats, type Challenge } from '../src/challenge';
import {
  ahead, cityCentre, cityStart, cleanDayName, courseMetres, courseOk, dayCity, dayRunOn, isPacked, mostARunPays, ownStart, packCourse, plainRun, possible, readSent, readStanding, runMs, unpackCourse,
  DAY_BEST, DAY_CITY_M, DAY_FAR_M, DAY_LEG_M, DAY_LEGS, DAY_MAX_MS, DAY_MAX_SCORE, DAY_NAME_KEEPS, DAY_NAME_MAX, DAY_NAME_READ, DAY_NAME_SPACES, DAY_TOP_SPEED, type Packed, type Sent, type Standing,
} from '../src/dayRun';
import { DayRunUi, paintDayRun, type DayRunHost, type DayView, type EndedRun } from '../src/dayRunUi';
import uiSource from '../src/dayRunUi.ts?raw';
import { de } from '../src/lang/de';
import { en } from '../src/lang/en';
import { pt } from '../src/lang/pt';
import { chanceNames, NAME_CASES, NAME_CASES_HERE } from './dayNameCases';
import { FUNICULAR, LOOK_SPECS, SPECS } from '../src/game/cars';
import type { Course } from '../src/game/game';
import { jobWorth } from '../src/game/services';
import { SPECIALS } from '../src/game/specials';
import { cityOf } from '../src/linkCount';
import { CITY_LIST } from '../src/places';

/** the start screen's button for Berlin (`PLACES` in main.ts), and the list's place for it */
const GATE = { lat: 52.5163, lon: 13.3777 };
const STARTS = [GATE, { lat: 53.5503, lon: 9.992 }];
/** a run of three near the Brandenburg Gate */
const COURSE: Course = {
  start: GATE,
  legs: [
    { from: { lat: 52.5175, lon: 13.381 }, to: { lat: 52.519, lon: 13.388 }, kind: 'plain' },
    { from: { lat: 52.52, lon: 13.39 }, to: { lat: 52.5215, lon: 13.396 }, kind: 'plain' },
    { from: { lat: 52.52, lon: 13.399 }, to: { lat: 52.517, lon: 13.405 }, kind: 'plain' },
  ],
};
const PACKED = packCourse(COURSE) as Packed;
const DAY = '2026-12-19';

describe('the switch', () => {
  it('is off without its word, and off in the live game whatever the address says', () => {
    expect(dayRunOn('', true)).toBe(false);
    expect(dayRunOn('?try=nochristmas', true)).toBe(false);
    expect(dayRunOn('?try=besttime', false)).toBe(false);
    expect(dayRunOn('?try=nochristmas,besttime', false)).toBe(false);
  });
  it('is on in a preview or on a developer’s machine with `try=besttime`, beside other words', () => {
    expect(dayRunOn('?try=besttime', true)).toBe(true);
    expect(dayRunOn('?first5&try=nochristmas,besttime&v=1', true)).toBe(true);
    expect(dayRunOn('?try=besttimes', true)).toBe(false);
  });
});

describe('the city a run of the day belongs to', () => {
  it('is the well-known city the place lies in or beside, by the name it is counted under', () => {
    expect(dayCity(GATE)).toBe('Berlin');
    expect(dayCity({ lat: 52.45, lon: 13.3 })).toBe('Berlin');
    expect(dayCity({ lat: -22.9711, lon: -43.1822 })).toBe('Rio de Janeiro');
    for (const c of CITY_LIST) expect(dayCity(c.at)).toBe(cityOf(c.at));
  });
  it('is none anywhere else: a square of the map has no run of the day', () => {
    expect(dayCity({ lat: 49.2, lon: 10.1 })).toBeNull();
    expect(dayCity({ lat: 52.4, lon: 13.06 })).toBeNull();
  });
  it('is one city only: no two of the list lie so near that a start could be either’s', () => {
    for (const a of CITY_LIST) for (const b of CITY_LIST) {
      if (a === b) continue;
      const km = Math.hypot((a.at.lat - b.at.lat) * 111.32, (a.at.lon - b.at.lon) * 111.32 * Math.cos((a.at.lat * Math.PI) / 180));
      expect(km, `${a.name} and ${b.name}`).toBeGreaterThan((2 * DAY_CITY_M) / 1000);
    }
  });
  it('is set from the game’s own start there: its button, else its place in the list', () => {
    expect(cityStart('Berlin', STARTS)).toEqual(GATE);
    expect(cityStart('Munich', STARTS)).toEqual(cityCentre('Munich'));
    expect(cityStart('Atlantis', STARTS)).toBeNull();
  });
  it('tells a place loaded as the city itself from an address someone typed', () => {
    expect(ownStart(GATE, STARTS)).toBe(true);
    // as the address bar keeps it, to five places
    expect(ownStart({ lat: 52.5163, lon: 13.3777 }, STARTS)).toBe(true);
    expect(ownStart({ lat: 52.52, lon: 13.405 }, STARTS)).toBe(true); // "Berlin" typed
    expect(ownStart({ lat: 52.5164, lon: 13.3777 }, STARTS)).toBe(false); // eleven metres on: somebody's street
    expect(ownStart({ lat: 52.5303, lon: 13.3847 }, STARTS)).toBe(false);
  });
});

describe('a course as it is sent', () => {
  it('is 14 whole numbers, and comes back as the same three plain deliveries', () => {
    expect(PACKED).toHaveLength(14);
    expect(PACKED.slice(0, 4)).toEqual([5251630, 1337770, 5251750, 1338100]);
    expect(isPacked(PACKED)).toBe(true);
    const back = unpackCourse(PACKED);
    expect(back.legs).toHaveLength(DAY_LEGS);
    expect(packCourse(back)).toEqual(PACKED);
    for (const l of back.legs) expect(l.kind).toBe('plain');
  });
  it('is not one with another number of deliveries, or with anything but places in it', () => {
    expect(packCourse({ start: GATE, legs: COURSE.legs.slice(0, 2) })).toBeNull();
    expect(packCourse({ start: GATE, legs: [] })).toBeNull();
    expect(isPacked(PACKED.slice(0, 12))).toBe(false);
    expect(isPacked(PACKED.map((v, i) => (i === 3 ? v + 0.5 : v)))).toBe(false);
    expect(isPacked(PACKED.map(String))).toBe(false);
    expect(isPacked(PACKED.map((v, i) => (i === 0 ? 86 * 1e5 : v)))).toBe(false);
    expect(isPacked(null)).toBe(false);
  });
  it('can become a day’s only as a plain run of three: nothing of Christmas, no station’s job', () => {
    expect(plainRun(COURSE)).toBe(true);
    expect(plainRun({ start: GATE, legs: COURSE.legs.map((l) => ({ from: l.from, to: l.to })) })).toBe(true);
    expect(plainRun({ start: GATE, legs: COURSE.legs.map((l, i) => (i ? l : { ...l, gift: 'tree' as const })) })).toBe(false);
    expect(plainRun({ start: GATE, legs: COURSE.legs.map((l, i) => (i ? l : { ...l, kind: 'rush' as const })) })).toBe(false);
    expect(plainRun({ start: GATE, legs: COURSE.legs.slice(0, 2) })).toBe(false);
  });
  it('is measured in straight lines, place to place', () => {
    // 2,166 m: what the server's sum gives for the same numbers (tools/day-run-sql-test.mjs)
    expect(courseMetres(PACKED)).toBe(2166);
  });
  it('is a city’s when it begins there, stays in its part of town and no delivery goes too far', () => {
    const berlin = cityCentre('Berlin')!;
    expect(courseOk(PACKED, berlin)).toBe(true);
    expect(courseOk(PACKED, cityCentre('Hamburg')!)).toBe(false);
    const at = (i: number, lat: number, lon: number): Packed => PACKED.map((v, k) => (k === i * 2 ? Math.round(lat * 1e5) : k === i * 2 + 1 ? Math.round(lon * 1e5) : v));
    // a delivery of 3 km
    expect(courseOk(at(2, 52.5445, 13.381), berlin)).toBe(false);
    // a place 7 km from the start
    expect(courseOk(at(6, 52.58, 13.3777), berlin)).toBe(false);
    // a start 14 km out is still Berlin, one 20 km out is not
    const moved = (dLat: number): Packed => PACKED.map((v, k) => (k % 2 ? v : v + Math.round(dLat * 1e5)));
    expect(courseOk(moved(-0.12), berlin)).toBe(true);
    expect(courseOk(moved(-0.2), berlin)).toBe(false);
  });
});

describe('what cannot be', () => {
  it('is a time shorter than the course in straight lines at the top speed', () => {
    const least = Math.ceil((courseMetres(PACKED) * 1000) / DAY_TOP_SPEED);
    expect(possible(PACKED, 1500, least)).toBe(true);
    expect(possible(PACKED, 1500, least - 1)).toBe(false);
    expect(possible(PACKED, 1500, runMs(151.2))).toBe(true);
    expect(possible(PACKED, 1500, DAY_MAX_MS + 1)).toBe(false);
    expect(possible(PACKED, 1500, 0)).toBe(false);
    expect(possible(PACKED, 1500, 150000.5)).toBe(false);
  });
  it('is a score above what a run of three can pay, or below nothing', () => {
    expect(possible(PACKED, DAY_MAX_SCORE, 150000)).toBe(true);
    expect(possible(PACKED, DAY_MAX_SCORE + 10, 150000)).toBe(false);
    expect(possible(PACKED, -10, 150000)).toBe(false);
    expect(possible(PACKED, 0, 150000)).toBe(true);
  });
  it('rests on the game’s own numbers: no car is faster than the top speed', () => {
    const tops = [...Object.values(SPECS), ...Object.values(LOOK_SPECS), FUNICULAR, ...SPECIALS].map((s) => s?.top ?? 0);
    expect(Math.max(...tops)).toBe(42); // the garage's coupé
    expect(DAY_TOP_SPEED).toBeGreaterThan(Math.max(...tops) * 1.25);
  });
  it('rests on the game’s own numbers: three deliveries of the longest way, made at once, stay under the most', () => {
    // each leg as `Game.terms` and `jobWorth` have it: the pay by the way, and the whole clock left over
    const PACE = [7, 7.5, 8];
    let sum = 0;
    for (let i = 0; i < DAY_LEGS; i++) sum += jobWorth('plain', Math.max(50, Math.round((DAY_LEG_M * (0.5 + i * 0.03)) / 10) * 10), 25 + DAY_LEG_M / PACE[i], true);
    expect(mostARunPays()).toBe(sum);
    expect(sum).toBe(5890);
    expect(DAY_MAX_SCORE).toBeGreaterThanOrEqual(sum);
    // a run of usual ways is far below it
    expect(mostARunPays(700)).toBeLessThan(DAY_MAX_SCORE / 2);
  });
});

describe('the order of a day’s board', () => {
  it('is the order two runs are compared in anywhere: the higher score, then the shorter time', () => {
    const runs = [{ score: 1500, seconds: 150 }, { score: 2000, seconds: 160.004 }, { score: 2000, seconds: 150 }, { score: 900, seconds: 90 }, { score: 2000, seconds: 160.0041 }];
    for (const a of runs) for (const b of runs) expect(ahead(a, b)).toBe(beats(a, { ...b, name: '', place: '', course: COURSE } as Challenge));
    const sorted = [...runs].sort((a, b) => (ahead(a, b) ? -1 : ahead(b, a) ? 1 : 0));
    expect(sorted.map((r) => r.score)).toEqual([2000, 2000, 2000, 1500, 900]);
    expect(sorted[0].seconds).toBe(150);
    // to the millisecond, as a run is sent
    expect(ahead(runs[1], runs[4])).toBe(false);
    expect(ahead(runs[4], runs[1])).toBe(false);
  });
});

describe('the server’s answer', () => {
  const answer = { day: DAY, course: PACKED, runs: 3, best: [[2000, 150000, 'Ada'], [1500, 151200, null], [900, 90000, 'Zoë_99']], mine: [1500, 151200, null], rank: 2 };
  it('is read as how the day stands, each run with the name its player gave or none', () => {
    expect(readStanding('Berlin', answer)).toEqual({ city: 'Berlin', day: DAY, packed: PACKED, runs: 3, best: [{ score: 2000, seconds: 150, name: 'Ada' }, { score: 1500, seconds: 151.2, name: '' }, { score: 900, seconds: 90, name: 'Zoë_99' }], mine: { score: 1500, seconds: 151.2, name: '' }, rank: 2 });
    expect(readStanding('Berlin', { day: DAY, course: null, runs: 0, best: [], mine: null, rank: null })).toEqual({ city: 'Berlin', day: DAY, packed: null, runs: 0, best: [], mine: null, rank: null });
    // no more than the best five are shown
    const many = { ...answer, runs: 9, best: Array.from({ length: 8 }, (_, i) => [2000 - i * 10, 150000, null]) };
    expect(readStanding('Berlin', many)?.best).toHaveLength(DAY_BEST);
  });
  it('takes no name as it comes: whatever the server hands out is cleaned again before it is shown', () => {
    const named = (name: string): string | undefined => readStanding('Berlin', { ...answer, best: [[2000, 150000, name]], runs: 1, mine: null, rank: null })?.best[0].name;
    expect(named('<img src=x onerror=alert(1)>')).toBe('img srcx onerror');
    expect(named('  Ada\u202e  Lovelace ')).toBe('Ada Lovelace');
    expect(named('x'.repeat(500))).toBe('x'.repeat(16));
    expect(named('<>')).toBe('');
    expect(readStanding('Berlin', { ...answer, mine: [1500, 151200, '<b>me</b>'] })?.mine?.name).toBe('bmeb');
  });
  it('is nothing where it is not one: nothing half understood is shown', () => {
    const bad: unknown[] = [
      null, 'error', { message: 'Could not find the function public.day_run' },
      { ...answer, day: '19 December' }, { ...answer, course: PACKED.slice(2) }, { ...answer, runs: -1 }, { ...answer, best: 'none' },
      { ...answer, best: [[2000]] }, { ...answer, best: [[2000, 150000]] }, { ...answer, best: [[2000, 150000, 'Ada', 1]] }, { ...answer, best: [[DAY_MAX_SCORE + 10, 150000, null]] },
      // a name that is not text
      { ...answer, best: [[2000, 150000, 7]] }, { ...answer, best: [[2000, 150000, { name: 'Ada' }]] }, { ...answer, best: [[2000, 150000, ['Ada']]] }, { ...answer, mine: [1500, 151200] }, { ...answer, mine: [1500, 151200, true] },
      { ...answer, mine: [1500, 151200, null], rank: null }, { ...answer, mine: null, rank: 2 }, { ...answer, rank: 0 },
      // runs without a course, a course without the run that set it, more shown than there are
      { ...answer, course: null }, { ...answer, runs: 0, best: [], mine: null, rank: null }, { ...answer, runs: 2 },
    ];
    for (const b of bad) expect(readStanding('Berlin', b), JSON.stringify(b)).toBeNull();
  });
  it('to a run sent says whether it counts, and why not', () => {
    expect(readSent('Berlin', { ...answer, taken: true, set: false })).toMatchObject({ taken: true, set: false, why: '', rank: 2 });
    expect(readSent('Berlin', { ...answer, mine: null, rank: null, taken: false, set: false, why: 'course' })).toMatchObject({ taken: false, why: 'course' });
    const bad: unknown[] = [
      answer, { ...answer, taken: true }, { ...answer, taken: 'yes', set: false },
      // a run that counts is on the board; one that does not says why, and set nothing
      { ...answer, mine: null, rank: null, taken: true, set: false }, { ...answer, taken: false, set: false }, { ...answer, taken: false, set: true, why: 'day' },
      { ...answer, taken: false, set: false, why: 'because' }, { ...answer, taken: true, set: false, why: 'full' },
    ];
    for (const b of bad) expect(readSent('Berlin', b), JSON.stringify(b)).toBeNull();
  });
});

describe('the server has the same numbers and the same cities (docs/supabase/day_runs.sql)', () => {
  it('refuses by the bounds the game does not send beyond', () => {
    expect(sql).toContain(`score between 0 and ${DAY_MAX_SCORE}`);
    expect(sql).toContain(`score not between 0 and ${DAY_MAX_SCORE}`);
    expect(sql).toContain(`ms not between 1 and ${DAY_MAX_MS}`);
    expect(sql).toContain(`ms between 1 and ${DAY_MAX_MS}`);
    expect(sql).toContain(`day_run_send.ms::bigint * ${DAY_TOP_SPEED} < public.day_metres(a)::bigint * 1000`);
    expect(sql).toContain(`<= ${DAY_CITY_M}`);
    expect(sql).toContain(`> ${DAY_FAR_M})`);
    expect(sql).toContain(`> ${DAY_LEG_M});`);
    expect(sql).toContain(`limit ${DAY_BEST}) b`);
    expect(sql).toContain(`jsonb_array_length(course) <> ${2 + DAY_LEGS * 4}`);
  });
  it('knows every city of the game’s list at its place, and no other', () => {
    const rows = [...sql.matchAll(/\('([^']+)', (-?\d+(?:\.\d+)?), (-?\d+(?:\.\d+)?)\)/g)].map((m) => ({ name: m[1], at: { lat: Number(m[2]), lon: Number(m[3]) } }));
    expect(rows).toEqual(CITY_LIST);
  });
  it('gives a browser the two functions and nothing else', () => {
    expect(sql).toContain('create function public.day_run(city text, player text default null) returns jsonb');
    expect(sql).toContain('create function public.day_run_send(city text, day date, player text, score integer, ms integer, course jsonb, name text default null)\nreturns jsonb');
    expect(sql).toContain('grant execute on function public.day_run(text, text), public.day_run_send(text, date, text, integer, integer, jsonb, text) to anon;');
    expect([...sql.matchAll(/^grant /gm)]).toHaveLength(1);
    // every function of the file is taken from everyone first, the one that cleans a name among them
    const made = [...sql.matchAll(/^create function public\.(\w+)\(/gm)].map((m) => m[1]);
    expect(made).toEqual(['day_hop', 'day_course', 'day_metres', 'day_course_ok', 'day_name', 'day_standing', 'day_run', 'day_run_send']);
    const taken = sql.slice(sql.indexOf('revoke all on function'), sql.indexOf('from public, anon, authenticated;'));
    for (const f of made) expect(taken, f).toContain(`public.${f}(`);
    for (const t of ['day_cities', 'day_runs', 'day_times']) {
      expect(sql).toContain(`alter table public.${t} enable row level security;`);
      expect(sql).toContain(`revoke all on public.${t} from anon, authenticated;`);
    }
    expect(sql).not.toMatch(/create policy/);
  });
  it('cleans a name by the game’s own list: the same characters kept, the same spaces, the same lengths', () => {
    const body = sql.slice(sql.indexOf('create function public.day_name(raw text)'), sql.indexOf('create function public.day_standing'));
    const keeps = [...body.slice(body.indexOf("int4multirange := '{"), body.indexOf("}';")).matchAll(/\[(\d+),(\d+)\]/g)].map((m) => [Number(m[1]), Number(m[2])]);
    expect(keeps).toEqual(DAY_NAME_KEEPS);
    const spaces = body.match(/if c in \(([\d, ]+)\) or c between (\d+) and (\d+) then/);
    expect(spaces).not.toBeNull();
    const list = spaces![1].split(',').map(Number);
    for (let c = Number(spaces![2]); c <= Number(spaces![3]); c++) list.push(c);
    expect(list.sort((a, b) => a - b)).toEqual([...DAY_NAME_SPACES].sort((a, b) => a - b));
    // the three signs, the characters read, the longest name
    expect(body).toContain('elsif c in (45, 46, 95) or c <@ keep then');
    expect(body).toContain('named := named or c not in (45, 46, 95);');
    expect(['-', '.', '_'].map((ch) => ch.charCodeAt(0))).toEqual([45, 46, 95]);
    expect(body).toContain(`s text := left(raw, ${DAY_NAME_READ});`);
    expect(body).toContain(`exit when n + 1 + gap::integer > ${DAY_NAME_MAX};`);
    expect(sql).toContain(`name text check (name is null or char_length(name) between 1 and ${DAY_NAME_MAX}),`);
  });
  it('cleans whatever name is sent, hands it out with each of the best, and says how one is blanked by hand', () => {
    expect(sql).toContain('nm text := public.day_name(day_run_send.name);');
    expect(sql).toContain('jsonb_agg(jsonb_build_array(b.score, b.ms, b.name) order by');
    expect(sql).toContain("'mine', (select jsonb_build_array(m.score, m.ms, m.name) from public.day_times m");
    // a later run brings the name, ahead or not
    expect(sql).toContain('update public.day_times t set name = nm\n  where t.city = c.name and t.day = today and t.player_hash = h and t.name is distinct from nm;');
    expect(sql).toContain("--   update public.day_times set name = null where name = 'the name';");
  });
});

describe('a name for the day’s board', () => {
  const keptAt = (c: number): boolean => DAY_NAME_KEEPS.some(([a, b]) => c >= a && c <= b);
  /** what a name is made of: one space between its words, the three signs, what the list keeps */
  const wellMade = (name: string): boolean => {
    const chars = [...name];
    if (chars.length > DAY_NAME_MAX || name !== name.trim() || name.includes('  ')) return false;
    return chars.every((ch) => ch === ' ' || '-._'.includes(ch) || keptAt(ch.codePointAt(0)!)) && (name === '' || chars.some((ch) => keptAt(ch.codePointAt(0)!)));
  };

  it('is what its player typed: one space between its words, letters and digits of any script, and `. _ -`', () => {
    for (const [raw, name] of NAME_CASES) expect(cleanDayName(raw), JSON.stringify(raw)).toBe(name);
    for (const [raw, name] of NAME_CASES_HERE) expect(cleanDayName(raw), JSON.stringify(raw)).toBe(name);
  });
  it('is 16 characters at the most, and cleaned twice it is the same', () => {
    for (const [raw] of [...NAME_CASES, ...NAME_CASES_HERE]) {
      const name = cleanDayName(raw);
      expect(wellMade(name), JSON.stringify(raw)).toBe(true);
      expect(cleanDayName(name), JSON.stringify(raw)).toBe(name);
    }
    let named = 0;
    for (const points of chanceNames(3000, DAY_NAME_KEEPS, DAY_NAME_SPACES)) {
      const raw = String.fromCodePoint(...points);
      const name = cleanDayName(raw);
      expect(wellMade(name), JSON.stringify(points)).toBe(true);
      expect(cleanDayName(name), JSON.stringify(points)).toBe(name);
      if (name) named++;
    }
    // the names made by chance are not all empty, nor all names
    expect(named).toBeGreaterThan(1500);
    expect(named).toBeLessThan(3000);
  });
  it('keeps its list in order: stretches that do not touch, none of them a space or one of the three signs', () => {
    for (const [i, [a, b]] of DAY_NAME_KEEPS.entries()) {
      expect(a).toBeLessThanOrEqual(b);
      if (i) expect(a).toBeGreaterThan(DAY_NAME_KEEPS[i - 1][1] + 1);
    }
    for (const c of [...DAY_NAME_SPACES, 0x2d, 0x2e, 0x5f]) expect(keptAt(c), c.toString(16)).toBe(false);
    // of English only its letters and digits: nothing a page, an address or a command is written with
    for (let c = 0; c < 0xc0; c++) expect(keptAt(c), c.toString(16)).toBe(/[0-9A-Za-z]/.test(String.fromCharCode(c)));
  });
  it('keeps nothing that nobody sees, nothing that turns the line round, and no half of a pair', () => {
    const unseen = [
      0x0, 0x7f, 0x9f, 0xad, 0x34f, 0x61c, 0x70f, 0x115f, 0x1160, 0x17b4, 0x17b5, 0x180b, 0x180c, 0x180d, 0x180e, 0x180f,
      0x200b, 0x200c, 0x200d, 0x200e, 0x200f, 0x202a, 0x202b, 0x202c, 0x202d, 0x202e, 0x2060, 0x2061, 0x2062, 0x2063, 0x2064,
      0x2066, 0x2067, 0x2068, 0x2069, 0x206a, 0x206f, 0x2800, 0x3164, 0xd800, 0xdbff, 0xdc00, 0xdfff, 0xe000, 0xf8ff,
      0xfe00, 0xfe0f, 0xfeff, 0xffa0, 0xfff9, 0xfffb, 0xfffc, 0xfffd, 0xfffe, 0xffff, 0x1bca0, 0x1d173, 0xe0001, 0xe0020, 0xe007f, 0xe0100, 0xe01ef, 0xf0000, 0x10ffff,
    ];
    for (const c of unseen) expect(keptAt(c), c.toString(16)).toBe(false);
    // and by what this engine knows of every character: no control or format character, no space or line
    // break, none for private use, none that is to be passed over where it cannot be shown
    const no = /[\p{Cc}\p{Cf}\p{Co}\p{Cs}\p{Z}\p{Default_Ignorable_Code_Point}]/u;
    const wrong: string[] = [];
    for (const [a, b] of DAY_NAME_KEEPS) for (let c = a; c <= b; c++) if (no.test(String.fromCodePoint(c))) wrong.push(c.toString(16));
    expect(wrong).toEqual([]);
  });
});

// ---------------------------------------------------------------- the lines on the screen

/** A server for the tests: a city's day, and what was asked of it. */
function fake(opts: { delivered?: number; name?: string; stands?: Standing | null; answer?: (s: Standing, score: number, seconds: number, course: Packed, name: string) => Sent | null } = {}) {
  const asked: string[] = [];
  const sent: Array<{ city: string; day: string; course: Packed; score: number; seconds: number; name: string | undefined }> = [];
  const played: Array<{ city: string; course: Course }> = [];
  const said: string[] = [];
  /** the names kept for the player's own runs */
  const names: string[] = [];
  const state = { stands: opts.stands === undefined ? none() : opts.stands, delivered: opts.delivered ?? 40, name: opts.name ?? '', view: null as DayView | null, run: { n: 0 } as object | null };
  const host: DayRunHost = {
    starts: STARTS,
    delivered: () => state.delivered,
    play: async (city, course) => {
      played.push({ city, course });
      // the place is loaded as `go` loads it
      ui.placed(course.start, false);
      return state.run;
    },
    money: (n) => `$${n.toLocaleString('en-US')}`,
    time: (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`,
    name: () => state.name,
    keepName: (n) => names.push(n),
    toast: (t) => said.push(t),
    paint: (v) => (state.view = v),
    // the question how a day stands takes a city and nothing else
    standing: async (...args) => {
      expect(args).toHaveLength(1);
      asked.push(args[0]);
      return state.stands;
    },
    send: async (city, day, course, score, seconds, name) => {
      sent.push({ city, day, course, score, seconds, name });
      return state.stands && opts.answer ? opts.answer(state.stands, score, seconds, course, name ?? '') : null;
    },
  };
  const ui = new DayRunUi(host);
  return { ui, asked, sent, played, said, names, state };
}
const none = (): Standing => ({ city: 'Berlin', day: DAY, packed: null, runs: 0, best: [], mine: null, rank: null });
const twelve = (): Standing => ({ city: 'Berlin', day: DAY, packed: PACKED, runs: 12, best: [{ score: 2240, seconds: 151, name: 'Ada' }, { score: 2000, seconds: 160, name: '' }, { score: 1900, seconds: 170, name: 'Zoë_99' }], mine: null, rank: null });
/** what this browser keeps, for the tests to look into */
function fakeStore(): Map<string, string> {
  const store = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    get length() { return store.size; },
    key: (i: number) => [...store.keys()][i] ?? null,
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => store.set(k, v),
    removeItem: (k: string) => store.delete(k),
  });
  return store;
}
const ended = (over: Partial<EndedRun> = {}): EndedRun => ({ run: {}, score: 1500, seconds: 150, course: COURSE, friend: false, ...over });
/** the answers so far have been read */
const settle = async (): Promise<void> => {
  for (let i = 0; i < 5; i++) await Promise.resolve();
};

describe('today’s run on the screen', () => {
  let store: Map<string, string>;
  beforeEach(() => (store = fakeStore()));
  afterEach(() => vi.unstubAllGlobals());

  it('says how the day stands as a run of three ends, with a button to play it', async () => {
    const f = fake({ stands: twelve() });
    f.ui.placed(GATE, false);
    f.ui.ended(ended());
    expect(f.state.view).toBeNull(); // nothing until the server has answered
    await settle();
    expect(f.asked).toEqual(['Berlin']);
    expect(f.state.view).toMatchObject({ title: 'Today’s run in Berlin: 12 runs, best $2,240 in 2:31', button: { text: 'Play today’s run', act: 'play' } });
    expect(f.state.view?.best.map((b) => b.text)).toEqual(['$2,240 · 2:31', '$2,000 · 2:40', '$1,900 · 2:50']);
    expect(f.state.view?.note).toContain('No name');
    expect(f.sent).toEqual([]); // nothing of the run just finished is sent
  });
  it('shows each of the best with the name its player gave, and none where they gave none', async () => {
    const f = fake({ stands: { ...twelve(), mine: { score: 1900, seconds: 170, name: 'Zoë_99' }, rank: 3 } });
    f.ui.placed(GATE, false);
    f.ui.board();
    await settle();
    expect(f.state.view?.best).toEqual([{ name: 'Ada', text: '$2,240 · 2:31', you: false }, { name: '', text: '$2,000 · 2:40', you: false }, { name: 'Zoë_99', text: '$1,900 · 2:50', you: true }]);
  });
  it('begins the name field with the name the player gave their own runs, and after a press with what they left in it', async () => {
    const f = fake({ stands: twelve(), name: ' Zoë!  99 ' });
    f.ui.placed(GATE, false);
    f.ui.board();
    await settle();
    // the name of their own runs, as the board would take it; and the note for a run without and with a name
    expect(f.state.view).toMatchObject({ name: 'Zoë 99', note: en.dayRunNote, noteNamed: en.dayRunNoteName });
    expect(store.has('3da-day-name')).toBe(false); // nothing is kept for looking
    await f.ui.press('Ada');
    expect(store.get('3da-day-name')).toBe('Ada');
    f.ui.board();
    await settle();
    expect(f.state.view?.name).toBe('Ada');
    // emptied: it stays empty, whatever their own runs are called
    await f.ui.press('');
    expect(store.get('3da-day-name')).toBe('');
    f.ui.board();
    await settle();
    expect(f.state.view?.name).toBe('');
    // no button, no field
    const full = fake({ stands: twelve(), answer: (s) => ({ ...s, runs: 2000, taken: false, set: false, why: 'full' }) });
    full.ui.placed(GATE, false);
    full.ui.ended(ended());
    await settle();
    await full.ui.press();
    full.ui.ended(ended({ run: full.state.run! }));
    await settle();
    expect(full.state.view).toMatchObject({ button: null, name: null });
  });
  it('sends the name in the field with the run the press sends, cleaned, and keeps a new one for the player’s own runs', async () => {
    const f = fake({ name: 'Zoë', answer: (s, score, seconds, course, name) => ({ ...s, packed: course, runs: 1, best: [{ score, seconds, name }], mine: { score, seconds, name }, rank: 1, taken: true, set: true, why: '' }) });
    f.ui.placed(GATE, false);
    f.ui.ended(ended());
    await settle();
    expect(f.state.view).toMatchObject({ button: { act: 'make' }, name: 'Zoë' });
    // nothing has left the browser: no run, no name
    expect(f.sent).toEqual([]);
    expect(f.asked).toEqual(['Berlin']);
    await f.ui.press('  <b>Ada</b>   L. ');
    expect(f.sent).toEqual([{ city: 'Berlin', day: DAY, course: PACKED, score: 1500, seconds: 150, name: 'bAdab L.' }]);
    expect(f.names).toEqual(['bAdab L.']);
    expect(store.get('3da-day-name')).toBe('bAdab L.');
    expect(f.state.view?.best).toEqual([{ name: 'bAdab L.', text: '$1,500 · 2:30', you: true }]);
  });
  it('sends the name they already have as it is, without renaming their own runs', async () => {
    const f = fake({ name: 'Zoë!', answer: (s, score, seconds, course, name) => ({ ...s, packed: course, runs: 1, best: [{ score, seconds, name }], mine: { score, seconds, name }, rank: 1, taken: true, set: true, why: '' }) });
    f.ui.placed(GATE, false);
    f.ui.ended(ended());
    await settle();
    // pressed without a word typed: the field as it began
    await f.ui.press(f.state.view!.name!);
    expect(f.sent[0].name).toBe('Zoë');
    expect(f.names).toEqual([]);
  });
  it('sends no name from an emptied field, though the player’s own runs have one', async () => {
    const f = fake({ name: 'Zoë', answer: (s, score, seconds, course, name) => ({ ...s, packed: course, runs: 1, best: [{ score, seconds, name }], mine: { score, seconds, name }, rank: 1, taken: true, set: true, why: '' }) });
    f.ui.placed(GATE, false);
    f.ui.ended(ended());
    await settle();
    await f.ui.press('   ');
    expect(f.sent).toEqual([{ city: 'Berlin', day: DAY, course: PACKED, score: 1500, seconds: 150, name: '' }]);
    expect(f.names).toEqual([]);
    expect(store.get('3da-day-name')).toBe('');
    expect(f.state.view?.best).toEqual([{ name: '', text: '$1,500 · 2:30', you: true }]);
  });
  it('sends with a run played from the button the name the field held at that press, and not before the run ends', async () => {
    for (const stands of [twelve(), none()]) {
      const f = fake({ stands, name: 'Zoë', answer: (s, score, seconds, course, name) => ({ ...s, packed: course, runs: s.runs + 1, best: [{ score, seconds, name }], mine: { score, seconds, name }, rank: 1, taken: true, set: !s.packed, why: '' }) });
      f.ui.placed({ lat: 52.5303, lon: 13.3847 }, false);
      f.ui.board();
      await settle();
      await f.ui.press('Ada');
      expect(f.played).toHaveLength(1);
      expect(f.sent).toEqual([]); // the press starts the run: nothing is sent while it is driven
      // what the field is given later is another press's
      store.set('3da-day-name', 'Somebody else');
      f.state.name = 'Another';
      f.ui.ended(ended({ run: f.state.run!, course: stands.packed ? f.played[0].course : COURSE }));
      await settle();
      expect(f.sent.map((r) => r.name)).toEqual(['Ada']);
    }
  });
  it('plays the day’s course from the button, sends that run when it ends, and says its place', async () => {
    const f = fake({ stands: twelve(), answer: (s, score, seconds) => ({ ...s, runs: 13, mine: { score, seconds, name: '' }, rank: 3, taken: true, set: false, why: '' }) });
    f.ui.placed(GATE, false);
    f.ui.ended(ended());
    await settle();
    await f.ui.press();
    expect(f.played).toHaveLength(1);
    expect(f.played[0].city).toBe('Berlin');
    expect(packCourse(f.played[0].course)).toEqual(PACKED);
    expect(f.said).toEqual(['Today’s run in Berlin: the same three deliveries for everyone']);
    // while its place loads, it is the run that is to be played with nobody's name to beat
    expect(f.ui.starting(DayRunUi.asSent('Berlin', f.played[0].course))).toBe(false);
    f.ui.ended(ended({ run: f.state.run!, score: 1950, seconds: 162, course: f.played[0].course }));
    await settle();
    expect(f.sent).toEqual([{ city: 'Berlin', day: DAY, course: PACKED, score: 1950, seconds: 162, name: '' }]);
    expect(f.state.view).toMatchObject({ title: '3rd of 13 in Berlin today', line: '', button: { text: 'Play it again', act: 'play' } });
  });
  it('marks the player’s own among the best, and says when a second run did not better the first', async () => {
    const f = fake({ stands: twelve(), answer: (s) => ({ ...s, mine: { score: 2000, seconds: 160, name: '' }, rank: 2, taken: true, set: false, why: '' }) });
    f.ui.placed(GATE, false);
    f.ui.ended(ended());
    await settle();
    await f.ui.press();
    f.ui.ended(ended({ run: f.state.run!, score: 1200, seconds: 200 }));
    await settle();
    expect(f.state.view).toMatchObject({ title: '2nd of 12 in Berlin today', line: 'Your best today stays $2,000 in 2:40.' });
    expect(f.state.view?.best.map((b) => b.you)).toEqual([false, true, false]);
  });
  it('lets a plain run from the city’s start be made the day’s, and sends it only on the press', async () => {
    const f = fake({ answer: (s, score, seconds, course, name) => ({ ...s, packed: course, runs: 1, best: [{ score, seconds, name }], mine: { score, seconds, name }, rank: 1, taken: true, set: true, why: '' }) });
    f.ui.placed(GATE, false);
    f.ui.ended(ended());
    await settle();
    expect(f.state.view).toMatchObject({ title: 'No run in Berlin yet today', button: { text: 'Make it today’s run', act: 'make' } });
    expect(f.sent).toEqual([]);
    await f.ui.press();
    expect(f.sent).toEqual([{ city: 'Berlin', day: DAY, course: PACKED, score: 1500, seconds: 150, name: '' }]);
    expect(f.state.view).toMatchObject({ title: 'You set today’s run in Berlin', button: { text: 'Play it again' } });
    expect(f.state.view?.best).toEqual([{ name: '', text: '$1,500 · 2:30', you: true }]);
  });
  it('offers to set one, not to make this one, where the run cannot be a day’s', async () => {
    const xmas: Course = { start: GATE, legs: COURSE.legs.map((l, i) => ({ ...l, gift: (['tree', 'gifts', 'sled'] as const)[i] })) };
    const cases: Array<[string, () => ReturnType<typeof fake>, EndedRun]> = [
      ['a Christmas run', () => fake(), ended({ course: xmas })],
      ['a run that held the player’s first deliveries', () => fake({ delivered: 3 }), ended()],
      ['a run that cannot have been', () => fake(), ended({ seconds: 5 })],
    ];
    for (const [what, make, e] of cases) {
      const f = make();
      f.ui.placed(GATE, false);
      f.ui.ended(e);
      await settle();
      expect(f.state.view, what).toMatchObject({ title: 'No run in Berlin yet today', button: { text: 'Set today’s run', act: 'set' } });
    }
    // an address someone typed in Berlin: its streets are not handed to everyone
    const f = fake();
    f.ui.placed({ lat: 52.5303, lon: 13.3847 }, false);
    f.ui.ended(ended());
    await settle();
    expect(f.state.view).toMatchObject({ button: { act: 'set' } });
    await f.ui.press();
    expect(f.sent).toEqual([]);
  });
  it('sets the day’s run by a plain run from the city’s own start, sent as it ends', async () => {
    const f = fake({ answer: (s, score, seconds, course, name) => ({ ...s, packed: course, runs: 1, best: [{ score, seconds, name }], mine: { score, seconds, name }, rank: 1, taken: true, set: true, why: '' }) });
    f.ui.placed({ lat: 52.5303, lon: 13.3847 }, false);
    f.ui.board();
    await settle();
    await f.ui.press();
    // a course without deliveries: a plain run of the game's own, from the city's button
    expect(f.played).toEqual([{ city: 'Berlin', course: { start: GATE, legs: [] } }]);
    expect(f.said).toEqual(['Three deliveries: finished, they are today’s run in Berlin']);
    f.ui.ended(ended({ run: f.state.run! }));
    await settle();
    expect(f.sent).toEqual([{ city: 'Berlin', day: DAY, course: PACKED, score: 1500, seconds: 150, name: '' }]);
    expect(f.state.view).toMatchObject({ title: 'You set today’s run in Berlin' });
  });
  it('says so when somebody set the day’s run first, when the day has turned, and when the board is full', async () => {
    const refused = (why: 'course' | 'day' | 'full', s: Standing): Sent => ({ ...s, taken: false, set: false, why });
    // set by somebody else while this one was driven
    let f = fake({ answer: () => refused('course', twelve()) });
    f.ui.placed(GATE, false);
    f.ui.ended(ended());
    await settle();
    await f.ui.press();
    expect(f.state.view).toMatchObject({ title: 'Someone set today’s run in Berlin before you', line: 'Today’s run in Berlin: 12 runs, best $2,240 in 2:31', button: { text: 'Play today’s run', act: 'play' } });
    // yesterday's run finished after midnight: the new day has none yet
    f = fake({ stands: twelve(), answer: () => refused('day', { ...none(), day: '2026-12-20' }) });
    f.ui.placed(GATE, false);
    f.ui.ended(ended());
    await settle();
    await f.ui.press();
    f.ui.ended(ended({ run: f.state.run! }));
    await settle();
    expect(f.sent[0].day).toBe(DAY);
    expect(f.state.view).toMatchObject({ title: 'A new day has begun: that was yesterday’s run', button: { text: 'Set today’s run', act: 'set' } });
    f = fake({ stands: twelve(), answer: (s) => refused('full', { ...s, runs: 2000 }) });
    f.ui.placed(GATE, false);
    f.ui.ended(ended());
    await settle();
    await f.ui.press();
    f.ui.ended(ended({ run: f.state.run! }));
    await settle();
    expect(f.state.view).toMatchObject({ title: 'Today’s board in Berlin is full', button: null });
  });
  it('shows nothing where the server does not answer, and asks nothing about a friend’s run', async () => {
    let f = fake({ stands: null });
    f.ui.placed(GATE, false);
    f.ui.ended(ended());
    await settle();
    expect(f.state.view).toBeNull();
    f.ui.board();
    await settle();
    expect(f.state.view).toBeNull();
    f = fake({ stands: twelve() });
    f.ui.placed(GATE, false);
    f.ui.ended(ended({ friend: true }));
    await settle();
    expect(f.asked).toEqual([]);
    expect(f.state.view).toBeNull();
  });
  it('asks nothing at "Where I am", in a Where am I? round, or outside the well-known cities', async () => {
    for (const [at, hidden] of [[GATE, true], [{ lat: 49.2, lon: 10.1 }, false]] as const) {
      const f = fake({ stands: twelve() });
      f.ui.placed(at, hidden);
      f.ui.ended(ended());
      f.ui.board();
      await settle();
      expect(f.asked).toEqual([]);
      expect(f.state.view).toBeNull();
    }
  });
  it('shows nothing under "Scoreboard" to a player who has never delivered', async () => {
    const f = fake({ stands: twelve(), delivered: 0 });
    f.ui.placed(GATE, false);
    f.ui.board();
    await settle();
    expect(f.asked).toEqual([]);
    expect(f.state.view).toBeNull();
  });
  it('says where the player stands under "Scoreboard" once they have a run of today', async () => {
    const f = fake({ stands: { ...twelve(), mine: { score: 1900, seconds: 170, name: 'Zoë_99' }, rank: 3 } });
    f.ui.placed(GATE, false);
    f.ui.board();
    await settle();
    expect(f.state.view).toMatchObject({ title: 'Today’s run in Berlin: you are 3rd of 12', button: { text: 'Play it again' } });
    expect(f.state.view?.best.map((b) => b.you)).toEqual([false, false, true]);
  });
  it('drops an answer that comes after the next question', async () => {
    const f = fake({ stands: twelve() });
    f.ui.placed(GATE, false);
    f.ui.ended(ended());
    f.ui.placed({ lat: 49.2, lon: 10.1 }, false); // on to another place before the answer came
    await settle();
    expect(f.state.view).toBeNull();
  });
  it('writes a place on a board as English does', async () => {
    const titles: string[] = [];
    for (const rank of [1, 2, 3, 4, 11, 12, 13, 21, 22, 101, 111]) {
      const f = fake({ stands: { ...twelve(), runs: 200, mine: { score: 100, seconds: 300, name: '' }, rank } });
      f.ui.placed(GATE, false);
      f.ui.board();
      await settle();
      titles.push(f.state.view!.title.replace('Today’s run in Berlin: you are ', '').replace(' of 200', ''));
    }
    expect(titles).toEqual(['1st', '2nd', '3rd', '4th', '11th', '12th', '13th', '21st', '22nd', '101st', '111th']);
  });
});

// ---------------------------------------------------------------- the lines in the page

/** As much of a page as `paintDayRun` writes to: elements that keep what they were given, and nothing that reads markup. */
class El {
  children: El[] = [];
  textContent = '';
  className = '';
  hidden = false;
  disabled = false;
  type = '';
  value = '';
  placeholder = '';
  maxLength = -1;
  autocomplete = '';
  enterKeyHint = '';
  dataset: Record<string, string> = {};
  attrs: Record<string, string> = {};
  heard: Record<string, Array<() => void>> = {};
  constructor(readonly tag: string) {}
  append(...more: El[]): void {
    this.children.push(...more);
  }
  replaceChildren(...more: El[]): void {
    this.children = more;
  }
  setAttribute(k: string, v: string): void {
    this.attrs[k] = v;
  }
  addEventListener(kind: string, f: () => void): void {
    (this.heard[kind] ??= []).push(f);
  }
  fire(kind: string): void {
    for (const f of this.heard[kind] ?? []) f();
  }
  /** every element under this one */
  all(): El[] {
    return this.children.flatMap((c) => [c, ...c.all()]);
  }
  find(tag: string): El[] {
    return this.all().filter((e) => e.tag === tag);
  }
}

describe('the lines in the page', () => {
  const HOSTILE = '<img src=x onerror=alert(1)>';
  const view = (over: Partial<DayView> = {}): DayView => ({
    title: 'Today’s run in Berlin: 12 runs, best $2,240 in 2:31', line: '',
    best: [{ name: 'Ada', text: '$2,240 · 2:31', you: false }, { name: '', text: '$2,000 · 2:40', you: true }],
    button: { text: 'Play today’s run', act: 'play' }, name: 'Zoë', note: 'nameless', noteNamed: 'named', ...over,
  });
  const paint = (v: DayView | null, press: (name: string) => void = () => {}): El => {
    const el = new El('div');
    paintDayRun(el as unknown as HTMLElement, v, press);
    return el;
  };
  beforeEach(() => vi.stubGlobal('document', { createElement: (tag: string) => new El(tag) }));
  afterEach(() => vi.unstubAllGlobals());

  it('show each of the best with its name, or the word for none, and "you" at the player’s own', () => {
    const rows = paint(view()).find('li');
    expect(rows.map((li) => li.children.map((c) => [c.tag, c.className, c.textContent]))).toEqual([
      [['bdi', 'who', 'Ada'], ['b', '', '$2,240 · 2:31']],
      [['bdi', 'who anon', 'No name'], ['b', '', '$2,000 · 2:40'], ['small', '', 'you']],
    ]);
    expect(rows.map((li) => li.className)).toEqual(['', 'mine']);
    // the word for none in the three languages
    expect([en.noName, de.noName, pt.noName]).toEqual(['No name', 'Ohne Namen', 'Sem nome']);
  });
  it('write a name as text and never as markup, whatever it holds', () => {
    // a name that got past every cleaning: still text
    const el = paint(view({ title: HOSTILE, line: HOSTILE, best: [{ name: HOSTILE, text: HOSTILE, you: true }], name: HOSTILE, button: { text: HOSTILE, act: 'play' } }));
    expect(el.find('img')).toEqual([]);
    expect(el.all().map((e) => e.tag)).toEqual(['b', 'p', 'ol', 'li', 'bdi', 'b', 'small', 'input', 'button', 'p']);
    expect(el.find('bdi')[0].textContent).toBe(HOSTILE);
    expect(el.find('input')[0].value).toBe(HOSTILE);
    // and the page is written by nothing that reads markup
    expect(uiSource).not.toMatch(/innerHTML|outerHTML|insertAdjacentHTML|document\.write|createContextualFragment|DOMParser|setHTML/);
    expect(uiSource.match(/\.textContent = /g)?.length).toBeGreaterThanOrEqual(5);
  });
  it('put the name field over the button, 16 characters long, with what it begins with', () => {
    const el = paint(view());
    const [name] = el.find('input');
    expect(name).toMatchObject({ type: 'text', value: 'Zoë', maxLength: DAY_NAME_MAX, placeholder: 'Your name (optional)', attrs: { 'aria-label': 'Your name (optional)' } });
    const tags = el.children.map((c) => c.tag);
    expect(tags.indexOf('input')).toBe(tags.indexOf('button') - 1);
    // no button: no field and no note
    expect(paint(view({ button: null, name: null })).children.map((c) => c.tag)).toEqual(['b', 'ol']);
    expect(paint(null)).toMatchObject({ hidden: true, children: [] });
  });
  it('say under the button what is sent: that everyone sees the name, as soon as the field holds one', () => {
    const el = paint(view());
    const [name] = el.find('input');
    const note = el.children[el.children.length - 1];
    expect(note.textContent).toBe('named');
    name.value = '';
    name.fire('input');
    expect(note.textContent).toBe('nameless');
    // what would not be a name is not sent as one
    name.value = ' ... ';
    name.fire('input');
    expect(note.textContent).toBe('nameless');
    name.value = 'Ada';
    name.fire('input');
    expect(note.textContent).toBe('named');
    expect(paint(view({ name: '' })).children.at(-1)?.textContent).toBe('nameless');
  });
  it('hand the press what the field holds then, once', () => {
    const pressed: string[] = [];
    const el = paint(view(), (n) => pressed.push(n));
    const [name] = el.find('input');
    const [button] = el.find('button');
    expect(pressed).toEqual([]); // painting sends nothing
    name.value = 'Ada L.';
    button.fire('click');
    expect(pressed).toEqual(['Ada L.']);
    expect(button.disabled).toBe(true);
  });
  it('say in each language that a name is shown to everyone who opens the city’s run that day', () => {
    for (const [t, everyone, nothing] of [[en, 'Everyone', 'No name'], [de, 'sehen alle', 'Kein Name'], [pt, 'Todo mundo', 'Nenhum nome']] as const) {
      expect(t.dayRunNoteName).toContain(everyone);
      expect(t.dayRunNoteName).not.toContain(nothing);
      expect(t.dayRunNote).toContain(nothing);
      expect(t.dayRunNote).not.toContain(everyone);
    }
  });
});

// ---------------------------------------------------------------- the calls

describe('the two calls', () => {
  let store: Map<string, string>;
  let fetched: Array<{ url: string; body: Record<string, unknown> }>;
  let reply: () => Response;

  /** the module as a page would load it: `search` is the address, `preview` whether the build is one */
  async function load(search: string): Promise<typeof import('../src/dayRun')> {
    vi.resetModules();
    vi.stubGlobal('location', { search, hostname: 'yourplace3d.github.io' });
    return import('../src/dayRun');
  }

  beforeEach(() => {
    store = fakeStore();
    fetched = [];
    reply = () => new Response(JSON.stringify({ day: DAY, course: null, runs: 0, best: [], mine: null, rank: null }), { status: 200 });
    vi.stubGlobal('fetch', vi.fn(async (url: string, init: { body: string }) => {
      fetched.push({ url, body: JSON.parse(init.body) as Record<string, unknown> });
      return reply();
    }));
  });
  afterEach(() => vi.unstubAllGlobals());

  it('are never made without the switch, with a name or without', async () => {
    const d = await load('?try=nochristmas');
    expect(await d.dayStanding('Berlin')).toBeNull();
    expect(await d.sendDayRun('Berlin', DAY, PACKED, 1500, 150)).toBeNull();
    expect(await d.sendDayRun('Berlin', DAY, PACKED, 1500, 150, 'Ada')).toBeNull();
    expect(fetched).toEqual([]);
    expect(store.size).toBe(0);
  });
  it('send a name only with a run, and only the one handed over with it', async () => {
    const d = await load('?try=besttime');
    // the name of the player's own runs and the one last left in the field are in this browser
    store.set('3da-name', 'Zoë');
    store.set('3da-day-name', 'Zoë');
    store.set('3da-day-id', 'c'.repeat(40));
    await d.dayStanding('Berlin');
    expect(fetched[0].body).toEqual({ city: 'Berlin', player: 'c'.repeat(40) });
    reply = () => new Response(JSON.stringify({ day: DAY, course: PACKED, runs: 1, best: [[1500, 150000, 'Ada L.']], mine: [1500, 150000, 'Ada L.'], rank: 1, taken: true, set: true }), { status: 200 });
    // none handed over: none sent, whatever is kept here
    await d.sendDayRun('Berlin', DAY, PACKED, 1500, 150);
    await d.sendDayRun('Berlin', DAY, PACKED, 1500, 150, '');
    await d.sendDayRun('Berlin', DAY, PACKED, 1500, 150, ' ._- ');
    for (const f of fetched.slice(1)) expect(Object.keys(f.body).sort()).toEqual(['city', 'course', 'day', 'ms', 'player', 'score']);
    // one handed over: sent as the board takes it
    expect(await d.sendDayRun('Berlin', DAY, PACKED, 1500, 150, '  <i>Ada</i>   L.  ')).toMatchObject({ best: [{ name: 'Ada L.' }], mine: { name: 'Ada L.' } });
    expect(fetched[4].body).toEqual({ city: 'Berlin', day: DAY, player: 'c'.repeat(40), score: 1500, ms: 150000, course: PACKED, name: 'iAdai L.' });
    expect(JSON.stringify(fetched)).not.toContain('Zoë');
  });
  it('keep what the name field held, cleaned, apart from the name of the player’s own runs', async () => {
    const d = await load('?try=besttime');
    // before a press: the name of their own runs, as the board would take it
    expect(d.dayName('  Zoë <3 ')).toBe('Zoë 3');
    expect(d.dayName('')).toBe('');
    expect(store.size).toBe(0);
    d.keepDayName(' Ada   L. ');
    expect(store.get('3da-day-name')).toBe('Ada L.');
    expect(d.dayName('Zoë')).toBe('Ada L.');
    d.keepDayName('');
    expect(store.get('3da-day-name')).toBe('');
    expect(d.dayName('Zoë')).toBe('');
    // whatever was put there by hand is cleaned as it is read
    store.set('3da-day-name', '<b>x</b>');
    expect(d.dayName('Zoë')).toBe('bxb');
    expect(store.has('3da-name')).toBe(false);
  });
  it('ask how a city’s day stands with its name alone, until this browser has sent a run', async () => {
    const d = await load('?try=besttime');
    expect(await d.dayStanding('Berlin')).toMatchObject({ city: 'Berlin', day: DAY, packed: null, runs: 0 });
    expect(fetched).toEqual([{ url: 'https://lecaoamodyjubwuvhpcq.supabase.co/rest/v1/rpc/day_run', body: { city: 'Berlin' } }]);
    expect(store.size).toBe(0); // no number is made for asking
    // not for a place that is not one of the cities
    expect(await d.dayStanding('52,13')).toBeNull();
    expect(fetched).toHaveLength(1);
  });
  it('send a run with its places, score, time and this browser’s random number, and nothing else', async () => {
    const d = await load('?try=besttime');
    reply = () => new Response(JSON.stringify({ day: DAY, course: PACKED, runs: 1, best: [[1500, 150000, null]], mine: [1500, 150000, null], rank: 1, taken: true, set: true }), { status: 200 });
    expect(await d.sendDayRun('Berlin', DAY, PACKED, 1500, 150)).toMatchObject({ taken: true, set: true, rank: 1 });
    const id = store.get('3da-day-id')!;
    expect(id).toMatch(/^[A-Za-z0-9]{40}$/);
    expect(fetched).toEqual([{ url: 'https://lecaoamodyjubwuvhpcq.supabase.co/rest/v1/rpc/day_run_send', body: { city: 'Berlin', day: DAY, player: id, score: 1500, ms: 150000, course: PACKED } }]);
    // the same number next time, and with the question how the day stands
    await d.sendDayRun('Berlin', DAY, PACKED, 1600, 149);
    await d.dayStanding('Berlin');
    expect(fetched[1].body.player).toBe(id);
    expect(fetched[2].body).toEqual({ city: 'Berlin', player: id });
  });
  it('do not send what cannot have been', async () => {
    const d = await load('?try=besttime');
    expect(await d.sendDayRun('Berlin', DAY, PACKED, 1500, 5)).toBeNull(); // 2 km in five seconds
    expect(await d.sendDayRun('Berlin', DAY, PACKED, 9000, 150)).toBeNull();
    expect(await d.sendDayRun('Hamburg', DAY, PACKED, 1500, 150)).toBeNull(); // Berlin's streets
    expect(await d.sendDayRun('Berlin', DAY, PACKED.slice(2), 1500, 150)).toBeNull();
    expect(fetched).toEqual([]);
    expect(store.size).toBe(0);
  });
  it('come to nothing where the server does not know them, refuses, or says something else', async () => {
    const d = await load('?try=besttime');
    reply = () => new Response(JSON.stringify({ code: 'PGRST202', message: 'Could not find the function public.day_run(city) in the schema cache' }), { status: 404 });
    expect(await d.dayStanding('Berlin')).toBeNull();
    expect(await d.sendDayRun('Berlin', DAY, PACKED, 1500, 150)).toBeNull();
    reply = () => new Response(JSON.stringify({ message: 'no car is that fast' }), { status: 400 });
    expect(await d.sendDayRun('Berlin', DAY, PACKED, 1500, 150)).toBeNull();
    reply = () => new Response('<html>busy</html>', { status: 200 });
    expect(await d.dayStanding('Berlin')).toBeNull();
    vi.stubGlobal('fetch', vi.fn(async () => { throw new TypeError('Failed to fetch'); }));
    expect(await d.dayStanding('Berlin')).toBeNull();
  });
  it('keep the city last played for the scoreboard, and forget it at "Where I am"', async () => {
    const d = await load('?try=besttime');
    expect(d.lastCity()).toBeNull();
    d.keepCity('Berlin');
    expect(d.lastCity()).toBe('Berlin');
    d.keepCity(null);
    expect(d.lastCity()).toBeNull();
    store.set('3da-day-city', 'Atlantis');
    expect(d.lastCity()).toBeNull();
  });
});
