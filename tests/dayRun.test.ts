import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import sql from '../docs/supabase/day_runs.sql?raw';
import { beats, type Challenge } from '../src/challenge';
import {
  ahead, cityCentre, cityStart, courseMetres, courseOk, dayCity, dayRunOn, isPacked, mostARunPays, ownStart, packCourse, plainRun, possible, readSent, readStanding, runMs, unpackCourse,
  DAY_BEST, DAY_CITY_M, DAY_FAR_M, DAY_LEG_M, DAY_LEGS, DAY_MAX_MS, DAY_MAX_SCORE, DAY_TOP_SPEED, type Packed, type Sent, type Standing,
} from '../src/dayRun';
import { DayRunUi, type DayRunHost, type DayView, type EndedRun } from '../src/dayRunUi';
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
  const answer = { day: DAY, course: PACKED, runs: 3, best: [[2000, 150000], [1500, 151200], [900, 90000]], mine: [1500, 151200], rank: 2 };
  it('is read as how the day stands', () => {
    expect(readStanding('Berlin', answer)).toEqual({ city: 'Berlin', day: DAY, packed: PACKED, runs: 3, best: [{ score: 2000, seconds: 150 }, { score: 1500, seconds: 151.2 }, { score: 900, seconds: 90 }], mine: { score: 1500, seconds: 151.2 }, rank: 2 });
    expect(readStanding('Berlin', { day: DAY, course: null, runs: 0, best: [], mine: null, rank: null })).toEqual({ city: 'Berlin', day: DAY, packed: null, runs: 0, best: [], mine: null, rank: null });
    // no more than the best five are shown
    const many = { ...answer, runs: 9, best: Array.from({ length: 8 }, (_, i) => [2000 - i * 10, 150000]) };
    expect(readStanding('Berlin', many)?.best).toHaveLength(DAY_BEST);
  });
  it('is nothing where it is not one: nothing half understood is shown', () => {
    const bad: unknown[] = [
      null, 'error', { message: 'Could not find the function public.day_run' },
      { ...answer, day: '19 December' }, { ...answer, course: PACKED.slice(2) }, { ...answer, runs: -1 }, { ...answer, best: 'none' },
      { ...answer, best: [[2000]] }, { ...answer, best: [[2000, 150000, 'Ada']] }, { ...answer, best: [[DAY_MAX_SCORE + 10, 150000]] },
      { ...answer, mine: [1500, 151200], rank: null }, { ...answer, mine: null, rank: 2 }, { ...answer, rank: 0 },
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
    expect(sql).toContain('grant execute on function public.day_run(text, text), public.day_run_send(text, date, text, integer, integer, jsonb) to anon;');
    expect([...sql.matchAll(/^grant /gm)]).toHaveLength(1);
    for (const t of ['day_cities', 'day_runs', 'day_times']) {
      expect(sql).toContain(`alter table public.${t} enable row level security;`);
      expect(sql).toContain(`revoke all on public.${t} from anon, authenticated;`);
    }
    expect(sql).not.toMatch(/create policy/);
  });
});

// ---------------------------------------------------------------- the lines on the screen

/** A server for the tests: a city's day, and what was asked of it. */
function fake(opts: { delivered?: number; stands?: Standing | null; answer?: (s: Standing, score: number, seconds: number, course: Packed) => Sent | null } = {}) {
  const asked: string[] = [];
  const sent: Array<{ city: string; day: string; course: Packed; score: number; seconds: number }> = [];
  const played: Array<{ city: string; course: Course }> = [];
  const said: string[] = [];
  const state = { stands: opts.stands === undefined ? none() : opts.stands, delivered: opts.delivered ?? 40, view: null as DayView | null, run: { n: 0 } as object | null };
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
    toast: (t) => said.push(t),
    paint: (v) => (state.view = v),
    standing: async (city) => {
      asked.push(city);
      return state.stands;
    },
    send: async (city, day, course, score, seconds) => {
      sent.push({ city, day, course, score, seconds });
      return state.stands && opts.answer ? opts.answer(state.stands, score, seconds, course) : null;
    },
  };
  const ui = new DayRunUi(host);
  return { ui, asked, sent, played, said, state };
}
const none = (): Standing => ({ city: 'Berlin', day: DAY, packed: null, runs: 0, best: [], mine: null, rank: null });
const twelve = (): Standing => ({ city: 'Berlin', day: DAY, packed: PACKED, runs: 12, best: [{ score: 2240, seconds: 151 }, { score: 2000, seconds: 160 }, { score: 1900, seconds: 170 }], mine: null, rank: null });
const ended = (over: Partial<EndedRun> = {}): EndedRun => ({ run: {}, score: 1500, seconds: 150, course: COURSE, friend: false, ...over });
/** the answers so far have been read */
const settle = async (): Promise<void> => {
  for (let i = 0; i < 5; i++) await Promise.resolve();
};

describe('today’s run on the screen', () => {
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
  it('plays the day’s course from the button, sends that run when it ends, and says its place', async () => {
    const f = fake({ stands: twelve(), answer: (s, score, seconds) => ({ ...s, runs: 13, mine: { score, seconds }, rank: 3, taken: true, set: false, why: '' }) });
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
    expect(f.sent).toEqual([{ city: 'Berlin', day: DAY, course: PACKED, score: 1950, seconds: 162 }]);
    expect(f.state.view).toMatchObject({ title: '3rd of 13 in Berlin today', line: '', button: { text: 'Play it again', act: 'play' } });
  });
  it('marks the player’s own among the best, and says when a second run did not better the first', async () => {
    const f = fake({ stands: twelve(), answer: (s) => ({ ...s, mine: { score: 2000, seconds: 160 }, rank: 2, taken: true, set: false, why: '' }) });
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
    const f = fake({ answer: (s, score, seconds, course) => ({ ...s, packed: course, runs: 1, best: [{ score, seconds }], mine: { score, seconds }, rank: 1, taken: true, set: true, why: '' }) });
    f.ui.placed(GATE, false);
    f.ui.ended(ended());
    await settle();
    expect(f.state.view).toMatchObject({ title: 'No run in Berlin yet today', button: { text: 'Make it today’s run', act: 'make' } });
    expect(f.sent).toEqual([]);
    await f.ui.press();
    expect(f.sent).toEqual([{ city: 'Berlin', day: DAY, course: PACKED, score: 1500, seconds: 150 }]);
    expect(f.state.view).toMatchObject({ title: 'You set today’s run in Berlin', button: { text: 'Play it again' } });
    expect(f.state.view?.best).toEqual([{ text: '$1,500 · 2:30', you: true }]);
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
    const f = fake({ answer: (s, score, seconds, course) => ({ ...s, packed: course, runs: 1, best: [{ score, seconds }], mine: { score, seconds }, rank: 1, taken: true, set: true, why: '' }) });
    f.ui.placed({ lat: 52.5303, lon: 13.3847 }, false);
    f.ui.board();
    await settle();
    await f.ui.press();
    // a course without deliveries: a plain run of the game's own, from the city's button
    expect(f.played).toEqual([{ city: 'Berlin', course: { start: GATE, legs: [] } }]);
    expect(f.said).toEqual(['Three deliveries: finished, they are today’s run in Berlin']);
    f.ui.ended(ended({ run: f.state.run! }));
    await settle();
    expect(f.sent).toEqual([{ city: 'Berlin', day: DAY, course: PACKED, score: 1500, seconds: 150 }]);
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
    const f = fake({ stands: { ...twelve(), mine: { score: 1900, seconds: 170 }, rank: 3 } });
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
      const f = fake({ stands: { ...twelve(), runs: 200, mine: { score: 100, seconds: 300 }, rank } });
      f.ui.placed(GATE, false);
      f.ui.board();
      await settle();
      titles.push(f.state.view!.title.replace('Today’s run in Berlin: you are ', '').replace(' of 200', ''));
    }
    expect(titles).toEqual(['1st', '2nd', '3rd', '4th', '11th', '12th', '13th', '21st', '22nd', '101st', '111th']);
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
    store = new Map();
    fetched = [];
    reply = () => new Response(JSON.stringify({ day: DAY, course: null, runs: 0, best: [], mine: null, rank: null }), { status: 200 });
    vi.stubGlobal('localStorage', {
      get length() { return store.size; },
      key: (i: number) => [...store.keys()][i] ?? null,
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => store.set(k, v),
      removeItem: (k: string) => store.delete(k),
    });
    vi.stubGlobal('fetch', vi.fn(async (url: string, init: { body: string }) => {
      fetched.push({ url, body: JSON.parse(init.body) as Record<string, unknown> });
      return reply();
    }));
  });
  afterEach(() => vi.unstubAllGlobals());

  it('are never made without the switch', async () => {
    const d = await load('?try=nochristmas');
    expect(await d.dayStanding('Berlin')).toBeNull();
    expect(await d.sendDayRun('Berlin', DAY, PACKED, 1500, 150)).toBeNull();
    expect(fetched).toEqual([]);
    expect(store.size).toBe(0);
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
    reply = () => new Response(JSON.stringify({ day: DAY, course: PACKED, runs: 1, best: [[1500, 150000]], mine: [1500, 150000], rank: 1, taken: true, set: true }), { status: 200 });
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
