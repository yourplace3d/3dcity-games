import { calmBegins, calmStep, CALM_S, HORN_AGAIN_S, hornDue, noCalm, WELL_S } from '../src/game/ownChoice';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Game } from '../src/game/game';
import {
  ARRIVE_M, ARRIVE_SPEED, arrived, assign, begun, benchDue, benchPaid, choose, clearRecord, dayOver, DEBT, debtText, DELIVERY_HOLD, DELIVERY_PAY, DEMAND_MAX, DEMAND_START, demandAfter, dropFor, EDGE_M, FEEDBACK_S, firstBoard, fresh,
  HOME_AWAY_M, HOME_NEAR_M, homeView, inVan, KEY, LIMP_HP, listDone, loadRecord, makeOrders, mineDelivered, mineLost, nextDay, ORDER, ORDER_KM, ORDER_LIST, ORDER_MORE, ottoFree,
  ottoAfter, ottoReports, ottoTick, ottoToReport, OTTO_BRINGS, OTTO_DAY, OTTO_HOLD, FIRST_LIST, firstList, ottoRoom, roll, turns, grows, handOver, homeGoal, noPicks, batchS, BATCH_STOP_S, BATCH_REAL, BATCH_REAL_S_PER_ORDER, OTTO_KMH, OTTO_LOAD_S, OTTO_RENT, OTTO_ROAD, ottoAway, ottoTripS, minutesLeft, noCue, pickPlaces, PLACES, readBoard, readRecord, REPORT_BEAT_S, REPORT_SAY_S, reportShown, reportStep, settle, share, STAGES, stepOf, storeRecord, tap,
  offerView, OTTO_FIRST_PAY, homeStage, ottoPart, taxiDue, taxiSpent, afterOpening,
  type Board, type BoardOrder, type Cand, type OpeningRecord, type PlacesWorld,
} from '../src/game/opening';
import { orderPay } from '../src/game/depot';
import { DAY_MAX, WAGE } from '../src/game/staff';
import { RoadNet } from '../src/game/roads';
import { openingTrial } from '../src/openingTrial';
import { OpeningUi, type HomeAct, type HomeShown, type OpeningFact, type OpeningHost } from '../src/openingUi';
import { OPENING } from '../src/linkCount';
import { money as moneyOf } from '../src/i18n';
import { en } from '../src/lang/en';
import { de } from '../src/lang/de';
import { pt } from '../src/lang/pt';
import linesPage from '../docs/opening-lines.md?raw';

/** sums written the German way ("96 $", with a plain space), for the one test that needs them */
const sums = vi.hoisted(() => ({ german: false }));
vi.mock('../src/i18n', async (original) => {
  const real = await original<typeof import('../src/i18n')>();
  return { ...real, money: (n: number, l?: 'en' | 'de' | 'pt') => (sums.german && !l ? `${Math.round(n)} $` : real.money(n, l)) };
});

/** every word that would be counted, as "kind:word" */
const counted: string[] = [];
const dayWords: string[] = [];
/** longer than any delivery takes Otto: the farthest an order can lie (the widened band, 1.2 km) */
const TRIP_MAX = ottoTripS(1.2);
/** the wall clock of these tests (ms): it stands, and moves only where a test moves it (`vi.setSystemTime`) */
const NOW = Date.UTC(2026, 11, 24, 12);
vi.mock('../src/linkCount', async (original) => {
  const real = await original<typeof import('../src/linkCount')>();
  return {
  ...real,
  // the word by the real rule, and the state it leaves, as the game's own function gives them
  countOpeningBench: (cash: number, level: number, state: '' | 'below' | 'done') => {
    const next = real.benchWord(cash, level, state);
    if (next.word) counted.push(`opening:${next.word}`);
    return next.state;
  },
  countOpening: (stage: string) => void counted.push(`opening:${stage}`),
  countOpeningHomeTime: (s: number) => void counted.push(`opening:home-time:${Math.round(s)}`),
  countOpeningHarm: (w: string) => void counted.push(`opening:${w}`),
  countOpeningList: (n: number) => void counted.push(`opening:list${n}`),
  countOtto: (w: string) => void counted.push(`otto:${w}`),
  countOttoBatch: (n: number) => void (n === 1 || n === 2 ? dayWords.push(`otto:batch${n}`) : 0),
  countOttoDay: (w: string) => void dayWords.push(`otto:${w}`),
  countJobWhileOut: () => void dayWords.push('opening:jobwhileout'),
  countPump: (w: string) => void counted.push(`pump:${w}`),
  countPlay: (kind: string, word: string) => void counted.push(`${kind}:${word}`),
  };
});

/** a browser's storage, with every key asked for or written noted */
function storage() {
  const kept = new Map<string, string>();
  const touched: string[] = [];
  return {
    kept, touched,
    getItem: (k: string) => (touched.push(k), kept.get(k) ?? null),
    setItem: (k: string, v: string) => (touched.push(k), void kept.set(k, v)),
    removeItem: (k: string) => (touched.push(k), void kept.delete(k)),
  };
}
let store = storage();

beforeEach(() => {
  counted.length = 0;
  dayWords.length = 0;
  store = storage();
  vi.stubGlobal('localStorage', store);
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(NOW);
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

/** a town of streets every 150 m, 600 m each way from the middle, in a square of 1,500 m */
interface Town extends PlacesWorld {
  free: () => boolean;
  proj: { toLocal(lon: number, lat: number): [number, number]; toLngLat(x: number, y: number): { lon: number; lat: number } };
}
function town(over: Partial<Town> = {}): Town {
  const at: number[] = [];
  for (let v = -600; v <= 600; v += 150) at.push(v);
  const lines = at.flatMap((c) => [
    { kind: 'minor', pts: at.map((v) => [v, c] as [number, number]), widthM: 6, bridge: false },
    { kind: 'minor', pts: at.map((v) => [c, v] as [number, number]), widthM: 6, bridge: false },
  ]);
  return {
    half: 750,
    roads: new RoadNet(lines as ConstructorParameters<typeof RoadNet>[0], 750),
    services: [{ kind: 'fuel', x: -330, y: 306 }],
    banks: [{ x: 320, y: 156 }],
    proj: { toLocal: (lon, lat) => [lon * 1000, lat * 1000], toLngLat: (x, y) => ({ lon: x / 1000, lat: y / 1000 }) },
    free: () => true,
    ...over,
  };
}
/** a steady stream of numbers for the places' samples */
function dice(seed = 7): () => number {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647), s / 2147483647);
}

describe('the switch of the opening', () => {
  it('is on with no word in the address: in the live game, on a preview and on the dev server', () => {
    expect(openingTrial('', false)).toEqual({ on: true, again: false });
    expect(openingTrial('', true)).toEqual({ on: true, again: false });
    expect(openingTrial('?try=nochristmas', true)).toEqual({ on: true, again: false });
    expect(openingTrial('?c=abc#49.45,11.07', false)).toEqual({ on: true, again: false });
  });

  it('is off in a build with its map shipped beside the page, whatever the address says', () => {
    expect(openingTrial('', false, true)).toEqual({ on: false, again: false });
    expect(openingTrial('?try=haulage,again', true, true)).toEqual({ on: false, again: false });
  });

  it('is turned off by ?try=classic on a preview or the dev server, and by nothing in the live game', () => {
    expect(openingTrial('?try=classic', true)).toEqual({ on: false, again: false });
    expect(openingTrial('?try=nochristmas,classic', true)).toEqual({ on: false, again: false });
    expect(openingTrial('?try=classic,haulage,again', true)).toEqual({ on: false, again: false });
    expect(openingTrial('?try=classic', false)).toEqual({ on: true, again: false });
    // a word that only looks like it
    expect(openingTrial('?try=classics', true)).toEqual({ on: true, again: false });
    expect(openingTrial('?classic', true)).toEqual({ on: true, again: false });
  });

  it('takes the trial’s old word, which changes nothing any more', () => {
    expect(openingTrial('?try=haulage', true)).toEqual({ on: true, again: false });
    expect(openingTrial('?try=haulage', false)).toEqual({ on: true, again: false });
  });

  it('begins again with ?try=again on a preview or the dev server; the live game never reads the word', () => {
    expect(openingTrial('?try=haulage,again', true)).toEqual({ on: true, again: true });
    expect(openingTrial('?try=again', true)).toEqual({ on: true, again: true });
    expect(openingTrial('?try=haulage,again', false)).toEqual({ on: true, again: false });
    expect(openingTrial('?try=again', false)).toEqual({ on: true, again: false });
  });
});

describe('what the opening remembers', () => {
  it('is one key, outside the names an online save gathers', () => {
    expect(KEY).toBe('haulage-opening');
    expect(KEY.startsWith('3da-')).toBe(false);
  });

  it('reads a fresh record from nothing, rubbish, an unknown stage, another version, or places that are none', () => {
    const places = Object.fromEntries(PLACES.map((k) => [k, { lon: 1, lat: 2 }]));
    for (const raw of [null, '', 'x', '[]', 'null', '7', JSON.stringify({ v: 2, stage: 'bank' }), JSON.stringify({ v: 1, stage: 'moon' }),
      JSON.stringify({ v: 1, stage: 'bank', places: { lawyer: { lon: 1, lat: 2 } } }), JSON.stringify({ v: 1, stage: 'bank', places: { ...places, bank: { lon: 'a', lat: 2 } } })])
      expect(readRecord(raw)).toEqual(fresh());
    expect(fresh()).toEqual({ v: 1, stage: 'lawyer', places: null, debt: false, rent: false, free: false, asks: 0, otto: false, s: 0 });
  });

  it('keeps what it wrote, and nothing it does not know', () => {
    const places = Object.fromEntries(PLACES.map((k) => [k, { lon: 1, lat: 2 }])) as unknown as OpeningRecord['places'];
    const r: OpeningRecord = { v: 1, stage: 'home', places, debt: true, rent: false, free: false, asks: 2, otto: false, s: 61.5 };
    storeRecord(r);
    expect([...store.kept.keys()]).toEqual([KEY]);
    expect(loadRecord()).toEqual(r);
    expect(readRecord(JSON.stringify({ ...r, s: -4, debt: 'yes', name: 'Ada', asks: 'many', driving: true }))).toEqual({ ...r, s: 0, debt: false, asks: 0 });
  });

  it('keeps that Otto’s share was paid and what the deliveries brought: a page loaded again neither loses nor doubles them', () => {
    // (until 23 December `brought` was written and not read back)
    const r: OpeningRecord = { ...fresh(), stage: 'back', otto: true, brought: true, earned: 330 };
    storeRecord(r);
    expect(loadRecord()).toEqual(r);
    expect(readRecord(JSON.stringify({ ...fresh(), brought: 'yes', earned: 'much' }))).toEqual(fresh());
    expect(readRecord(JSON.stringify({ ...fresh(), earned: -5 }))).toEqual(fresh());
  });

  it('the van from the drive home on, and begun once places are laid out', () => {
    expect(STAGES.filter(inVan)).toEqual(['home', 'gate', 'delivery', 'pump', 'offer', 'shared', 'back']);
    expect(begun(fresh())).toBe(false);
    expect(begun({ ...fresh(), stage: 'done' })).toBe(true);
    expect(begun({ ...fresh(), places: {} as OpeningRecord['places'] })).toBe(true);
  });
});

describe('the minus on the cash', () => {
  const money = (n: number) => `$${n.toLocaleString('en-US')}`;
  it('shows only while the debt is on: the debt alone, whatever cash is carried, so more cash is never a bigger minus', () => {
    expect(debtText(fresh(), 0, money)).toBeNull();
    const owing = { ...fresh(), stage: 'home' as const, debt: true };
    expect(debtText(owing, 0, money)).toBe('−$750');
    expect(debtText(owing, 50, money)).toBe('−$750');
    expect(debtText(owing, 1100, money)).toBe('−$750');
    expect(debtText(owing, 1300, money)).toBe('−$750');
    expect(debtText(owing, 5000, money)).toBe('−$750');
    expect(debtText({ ...owing, debt: false }, 50, money)).toBeNull();
    expect(debtText({ ...owing, stage: 'done' }, 50, money)).toBeNull();
    expect(DEBT).toBe(750);
  });
});

describe('reaching a place', () => {
  it('stopped within twelve metres, with nothing else on the screen', () => {
    expect(arrived(ARRIVE_M, 0, false)).toBe(true);
    expect(arrived(3, ARRIVE_SPEED - 0.1, false)).toBe(true);
    expect(arrived(20, 0, false)).toBe(false);
    expect(arrived(3, ARRIVE_SPEED, false)).toBe(false);
    expect(arrived(3, 9, false)).toBe(false);
    expect(arrived(3, 0, true)).toBe(false);
  });
});

describe('choosing among candidates', () => {
  const c = (at: number, metres: number[], against = false): Cand => ({ at, metres, against });
  it('takes the one inside every band that is nearest the ideal', () => {
    expect(choose([c(0, [260, 590]), c(1, [410, 380]), c(2, [450, 450])], [[250, 500], [250, 600]], [400, 400])).toBe(1);
    expect(choose([c(4, [900]), c(5, [350]), c(6, [600])], [[350, 900]], [350])).toBe(5);
  });

  it('never one with a way against a one-way street, nor one outside a band', () => {
    expect(choose([c(0, [400, 400], true), c(1, [300, 300])], [[250, 500], [250, 600]], [400, 400])).toBe(1);
    expect(choose([c(0, [400, 700]), c(1, [249, 400])], [[250, 500], [250, 600]], [400, 400])).toBeNull();
    expect(choose([c(0, [400, 400], true)], [[250, 500], [250, 600]], [400, 400])).toBeNull();
    expect(choose([], [[0, 1]], [0])).toBeNull();
    expect(choose([c(0, [400])], [[250, 500], [250, 600]], [400, 400])).toBeNull();
  });

  it('the ends of a band count, and among equals the first', () => {
    expect(choose([c(3, [250]), c(4, [500])], [[250, 500]], [375])).toBe(3);
  });
});

describe('the five places of a square', () => {
  it('are inside the square, the home where the visit starts, the bank and the pump the map’s', () => {
    const w = town();
    const p = pickPlaces(w, { x: 2, y: 1 }, dice())!;
    expect(p).not.toBeNull();
    expect(w.proj.toLocal(p.home.lon, p.home.lat).map(Math.round)).toEqual([2, 0]);
    for (const k of PLACES) {
      const [x, y] = w.proj.toLocal(p[k].lon, p[k].lat);
      if (k !== 'home') expect(Math.max(Math.abs(x), Math.abs(y))).toBeLessThanOrEqual(w.half - EDGE_M);
    }
    expect(w.proj.toLocal(p.bank.lon, p.bank.lat).map(Math.round)).toEqual([320, 150]);
    expect(p.bank.made).toBeUndefined();
    expect(w.proj.toLocal(p.pump.lon, p.pump.lat).map(Math.round)).toEqual([-330, 300]);
    expect(p.pump.made).toBeUndefined();
    // the ways by road, in their bands
    const way = (from: keyof typeof p, to: keyof typeof p): number => {
      const [tx, ty] = w.proj.toLocal(p[to].lon, p[to].lat);
      const [fx, fy] = w.proj.toLocal(p[from].lon, p[from].lat);
      return w.roads.route(w.roads.field(tx, ty)!, fx, fy)!.metres;
    };
    expect(way('home', 'lawyer')).toBeGreaterThanOrEqual(250);
    expect(way('home', 'lawyer')).toBeLessThanOrEqual(500);
    expect(way('lawyer', 'bank')).toBeGreaterThanOrEqual(250);
    expect(way('lawyer', 'bank')).toBeLessThanOrEqual(600);
    expect(way('home', 'customer')).toBeGreaterThanOrEqual(300);
    expect(way('home', 'customer')).toBeLessThanOrEqual(500);
    expect(way('customer', 'pump')).toBeGreaterThanOrEqual(300);
    expect(way('customer', 'pump')).toBeLessThanOrEqual(600);
  });

  it('makes a bank and a pump up where the map has none in reach', () => {
    const none = pickPlaces(town({ banks: [], services: [] }), { x: 0, y: 0 }, dice())!;
    expect(none.bank.made).toBe(true);
    expect(none.pump.made).toBe(true);
    // one at the start itself is no drive: made up too
    const near = pickPlaces(town({ banks: [{ x: 10, y: 5 }], services: [{ kind: 'fuel', x: 0, y: 20 }, { kind: 'police', x: -330, y: 306 }] }), { x: 0, y: 0 }, dice())!;
    expect(near.bank.made).toBe(true);
    expect(near.pump.made).toBe(true);
  });

  it('are none where no street is near, or the streets are too few', () => {
    expect(pickPlaces(town(), { x: 75, y: 5000 }, dice())).toBeNull();
    const lane = town({ roads: new RoadNet([{ kind: 'minor', pts: [[-60, 0], [60, 0]], widthM: 6, bridge: false }] as ConstructorParameters<typeof RoadNet>[0], 750) });
    expect(pickPlaces(lane, { x: 0, y: 0 }, dice())).toBeNull();
  });
});

type FakeOrder = { id: string; pick: { lon: number; lat: number }; drop: { lon: number; lat: number }; pay: number; say: string };
type FakeCar = { kind: string; x: number; y: number; th: number; hp: number; dent: number; gone: boolean; driver: string };

/** The opening's screen over a game that is only what it asks of one, in the town above. */
function screen(over: { trial?: OpeningHost['trial']; before?: boolean; cash?: number; name?: string; world?: ReturnType<typeof town> } = {}) {
  const world = over.world ?? town();
  const car = (kind: string, x: number, y: number, th = 0): FakeCar => ({ kind, x, y, th, hp: 100, dent: 1, gone: false, driver: 'none' });
  const game = {
    world, cars: [car('sedan', 0, 4)] as FakeCar[], car: null as FakeCar | null, me: { x: 3, y: 5 }, v: 0, cash: over.cash ?? 0,
    /** the driving level as shown, from 1 */
    level: 1,
    payLevel() { return this.level; },
    ticks: [] as Array<(dt: number) => void>, landed: true, held: false, recovering: false, lawOff: false,
    teamTarget: null as { x: number; y: number } | null, guide: null as { x: number; y: number } | null, offerWait: null as ((kind?: string) => boolean) | null,
    events: [] as Array<(e: { kind: string; order?: string; cash?: number }) => void>,
    /** a home's package waiting at the stations, from a save carried into the trial */
    special: null as { at: { lat: number; lon: number } } | null,
    toasts: [] as string[], sounds: [] as string[],
    onToast(t: string) { this.toasts.push(t); },
    onSound(w: string) { this.sounds.push(w); },
    order: null as FakeOrder | null, job: null as { order?: string; left: number; clock0: number } | null, orders: [] as FakeOrder[],
    /** standing at a pump of the map */
    pump: false,
    startOrder(o: FakeOrder) { this.job = null; this.order = o; this.orders.push(o); },
    forgetLast: vi.fn(),
    pumpHere() { return !!this.car && this.pump; },
    rings: [] as Array<{ x: number; y: number; on: boolean }>,
    pos(): [number, number] { const p = this.car ?? this.me; return [p.x, p.y]; },
    speed() { return this.v; },
    ring(_: string, x: number, y: number) { const r = { x, y, on: true }; this.rings.push(r); return { remove: () => void (r.on = false) }; },
    place(kind: string, x: number, y: number, th: number) { const c = car(kind, x, y, th); this.cars.push(c); return c; },
    seat(c: FakeCar) { if (this.car) this.car.driver = 'none'; c.driver = 'player'; this.car = c; },
    remove(c: FakeCar) { if (this.car === c) { this.me = { x: c.x, y: c.y }; this.car = null; } c.gone = true; },
    onSave: vi.fn(),
  };
  const cards: Array<{ title: string; text: string; yes: string; no: string; kicker?: string; answer: (yes: boolean) => void }> = [];
  const said = {
    coach: null as string | null, caption: null as string | null, first: false, blocked: false, touch: false, paid: 0, films: 0,
    /** Home as it is shown, or null; what it reports; how often it was put up */
    home: null as HomeShown | null, act: null as ((a: HomeAct) => void) | null, homes: 0,
    /** how often "Drive a taxi" on Otto's card asked the game for a fare, and whether the game finds one */
    taxis: 0, fare: true,
    after: [] as string[],
    /** the painting each card of the opening's was given, in the order of the cards */
    looks: [] as string[],
    /** and the facts under its line, null for a card with none */
    facts: [] as Array<OpeningFact[] | null>,
  };
  const ui = new OpeningUi({
    game: game as unknown as Game,
    trial: over.trial ?? { on: true, again: false },
    card: (title, text, yes, no, answer, kicker) => void cards.push({ title, text, yes, no, answer, kicker }),
    blocked: () => said.blocked,
    firstStep: (on) => void (said.first = on),
    name: () => over.name ?? '',
    touch: () => said.touch,
    invalidate: vi.fn(),
    coach: (html) => void (said.coach = html),
    caption: (text) => void (said.caption = text),
    paid: () => void said.paid++,
    film: () => void said.films++,
    ...(over.before ? { before: () => true, packages: () => void (game.special = { at: { lat: 1, lon: 1 } }) } : {}),
    hold: (on) => void (game.held = on),
    taxi: () => (said.taxis++, said.fare),
    well: () => void said.after.push('well'),
    hint: () => void said.after.push('hint'),
    home: (shown, act) => {
      if (shown && !said.home) said.homes++;
      said.home = shown;
      said.act = shown ? act ?? null : null;
    },
    look: (which, facts) => {
      said.looks.push(which);
      said.facts.push(facts ?? null);
    },
  });
  const visit = { guess: false, sent: false, party: false, invite: false, demo: false, baked: false };
  /** in the car the visit starts beside */
  const getIn = () => game.seat(game.cars[0]);
  /** the car driven (or the player on foot) stood at a place of the opening's, `off` metres from it, at `v` m/s */
  const stand = (place: string, off = 0, v = 0) => {
    const p = ui.places()![place];
    const who = game.car ?? game.me;
    who.x = p.x + off;
    who.y = p.y;
    game.v = v;
  };
  const record = (): OpeningRecord => readRecord(store.kept.get(KEY) ?? null);
  /** the order's goods come on board, as the game takes them at its ring, with `left` seconds on the clock */
  const take = (left = 80) => void (game.job = { order: game.order!.id, left, clock0: left });
  /** the delivery on board ends: at the door, or too late, caught or put down */
  const end = (outcome: 'delivered' | 'late' | 'caught' | 'dropped', cash = 150) => {
    const id = game.job?.order ?? game.order!.id;
    game.order = game.job = null;
    if (outcome === 'delivered') {
      game.cash += cash;
      for (const f of game.events) f({ kind: 'delivered', order: id, cash });
    }
  };
  return { ui, game, cards, said, visit, getIn, stand, record, world, take, end };
}

/** a visit begun, the player in their car */
function begunVisit(over: Parameters<typeof screen>[0] = {}) {
  const s = screen(over);
  expect(s.ui.wanted(s.visit)).toBe(true);
  expect(s.ui.begin()).toBe(true);
  s.getIn();
  return s;
}

describe('with the switch off', () => {
  it('nothing of the opening is reached: no tick, nothing wrapped, the key neither read nor written', () => {
    store.kept.set(KEY, JSON.stringify({ ...fresh(), stage: 'home', debt: true }));
    const { ui, game, visit, said, cards } = screen({ trial: { on: false, again: false } });
    expect(game.ticks).toHaveLength(0);
    expect(game.offerWait).toBeNull();
    expect(ui.wanted(visit)).toBe(false);
    expect(ui.running()).toBe(false);
    expect(ui.begun()).toBe(false);
    expect(ui.begin()).toBe(false);
    expect(ui.cashText(50)).toBeNull();
    expect(ui.taskLine('')).toBeNull();
    expect(ui.places()).toBeNull();
    expect(ui.repairDue()).toBe(false);
    ui.tick(1);
    expect(game.teamTarget).toBeNull();
    expect(game.lawOff).toBe(false);
    expect(game.rings).toHaveLength(0);
    expect(game.cars[0].dent).toBe(1);
    expect(cards).toHaveLength(0);
    expect(said).toMatchObject({ coach: null, caption: null, first: false });
    expect(store.touched).not.toContain(KEY);
    expect(counted).toEqual([]);
  });

  it('“again” alone clears nothing', () => {
    store.kept.set(KEY, 'kept');
    screen({ trial: { on: false, again: true } });
    expect(store.kept.get(KEY)).toBe('kept');
  });
});

describe('who gets the opening', () => {
  it('a browser that has not finished it, on a visit of no other kind', () => {
    const { ui, visit } = screen();
    expect(ui.wanted(visit)).toBe(true);
    expect(ui.running()).toBe(true);
    for (const k of Object.keys(visit) as Array<keyof typeof visit>) {
      expect(ui.wanted({ ...visit, [k]: true })).toBe(false);
      expect(ui.running()).toBe(false);
    }
  });

  it('not one that finished it; and “again” begins it anew', () => {
    store.kept.set(KEY, JSON.stringify({ ...fresh(), stage: 'done' }));
    const done = screen();
    expect(done.ui.wanted(done.visit)).toBe(false);
    expect(done.ui.begun()).toBe(true);
    const again = screen({ trial: { on: true, again: true } });
    expect(again.ui.wanted(again.visit)).toBe(true);
    expect(again.ui.begun()).toBe(false);
  });

  it('where no places can be laid out the visit is today’s', () => {
    const s = screen({ world: town({ roads: new RoadNet([{ kind: 'minor', pts: [[-60, 0], [60, 0]], widthM: 6, bridge: false }] as ConstructorParameters<typeof RoadNet>[0], 750) }) });
    expect(s.ui.wanted(s.visit)).toBe(true);
    // asked as the place is loaded, before the visit's way of playing is chosen (`main.ts`)
    expect(s.ui.lay()).toBe(false);
    expect(s.ui.running()).toBe(false);
    expect(s.ui.begin()).toBe(false);
    expect(s.ui.begun()).toBe(false);
    expect(counted).toEqual([]);
    expect(store.kept.has(KEY)).toBe(false);
  });

  it('nor does such a visit keep the tour away from a browser that is past the first stage', () => {
    store.kept.set(KEY, JSON.stringify({ ...fresh(), stage: 'bank' }));
    const lane = town({ roads: new RoadNet([{ kind: 'minor', pts: [[-60, 0], [60, 0]], widthM: 6, bridge: false }] as ConstructorParameters<typeof RoadNet>[0], 750) });
    const s = screen({ world: lane });
    expect(s.ui.begun()).toBe(true);
    expect(s.ui.wanted(s.visit)).toBe(true);
    expect(s.ui.lay()).toBe(false);
    expect(s.ui.begun()).toBe(false);
    // the next place of that visit is asked afresh
    s.ui.wanted(s.visit);
    expect(s.ui.begun()).toBe(true);
  });

  it('laying the places out counts nothing and is done once: the opening begins as the place is shown', () => {
    const s = screen();
    s.ui.wanted(s.visit);
    expect(s.ui.lay()).toBe(true);
    const places = s.record().places;
    expect(places).not.toBeNull();
    expect(counted).toEqual([]);
    expect(s.ui.lay()).toBe(true);
    expect(s.ui.begin()).toBe(true);
    expect(s.record().places).toEqual(places);
    expect(counted).toEqual(['opening:begin']);
  });
});

describe('the opening, stage by stage', () => {
  it('begins with the goal, the way to the lawyer, the first seconds’ line, and no law', () => {
    const { ui, game, said, visit } = screen();
    ui.wanted(visit);
    expect(ui.arriveLine()).toBe('The lawyer is expecting you.');
    expect(ui.begin()).toBe(true);
    expect(counted).toEqual(['opening:begin']);
    expect(ui.begun()).toBe(true);
    game.landed = false;
    ui.tick(0.1);
    expect(said.coach).toBeNull();
    game.landed = true;
    ui.tick(0.1);
    const p = ui.places()!;
    expect(game.teamTarget).toEqual(p.lawyer);
    expect(game.rings.filter((r) => r.on)).toEqual([{ ...p.lawyer, on: true }]);
    expect(game.lawOff).toBe(true);
    expect(ui.taskLine(' · 400 m')).toBe('The lawyer is expecting you. · 400 m');
    expect(said.coach).toBe(en.tourGetInKeys);
    expect(said.first).toBe(true);
    said.touch = true;
    ui.tick(0.1);
    expect(said.coach).toBe(en.tourGetInTouch);
    // in the car: how to drive, until thirty metres are driven
    game.seat(game.cars[0]);
    game.v = 10;
    ui.tick(1);
    expect(said.coach).toBe(en.firstDrive.drag);
    expect(said.first).toBe(false);
    expect(game.cars[0].dent).toBe(0);
    ui.tick(1);
    ui.tick(1);
    ui.tick(1);
    expect(said.coach).toBeNull();
  });

  it('the lawyer: nothing while rolling or twenty metres off; stopped there, his line once', () => {
    const { ui, game, cards, said, stand, record } = begunVisit({ name: 'Ada' });
    stand('lawyer', 0, 6);
    ui.tick(0.1);
    stand('lawyer', 20);
    ui.tick(0.1);
    said.blocked = true;
    stand('lawyer');
    ui.tick(0.1);
    expect(cards).toHaveLength(0);
    expect(counted).toEqual(['opening:begin']);
    said.blocked = false;
    ui.tick(0.1);
    ui.tick(0.1);
    expect(cards).toHaveLength(1);
    expect(cards[0]).toMatchObject({ kicker: 'The lawyer', title: 'Ada Haulage', text: 'Your uncle left you his haulage company: a flat, a van and a tenant. The bank has the keys.', yes: 'Got it', no: '' });
    expect(counted).toEqual(['opening:begin', 'opening:lawyer']);
    expect(record().stage).toBe('lawyer');
    cards[0].answer(true);
    expect(record().stage).toBe('bank');
    ui.tick(0.1);
    expect(game.teamTarget).toEqual(ui.places()!.bank);
    expect(game.rings.filter((r) => r.on)).toEqual([{ ...ui.places()!.bank, on: true }]);
    expect(ui.taskLine('')).toBe('To the bank');
    expect(cards).toHaveLength(1);
  });

  it('the bank: its one phrase, the minus on the cash and nothing taken, then the van', () => {
    const { ui, game, cards, said, stand, record } = begunVisit({ cash: 50 });
    stand('lawyer');
    ui.tick(0.1);
    cards[0].answer(true);
    expect(ui.cashText(game.cash)).toBeNull();
    stand('bank');
    ui.tick(0.1);
    expect(cards[1]).toMatchObject({ kicker: 'The bank', title: 'Your haulage company', text: 'Here are the keys. Your uncle still owed us a little, hence the minus. The van is outside.', yes: 'Got it', no: '' });
    // the minus is up while the phrase is read
    expect(ui.cashText(game.cash)).toBe('−$750');
    const sedan = game.car!;
    // the film "The Keys": offered as the van is handed over, not before, and once
    expect(said.films).toBe(0);
    cards[1].answer(true);
    expect(said.films).toBe(1);
    expect(counted).toEqual(['opening:begin', 'opening:lawyer', 'opening:bank']);
    expect(record()).toMatchObject({ stage: 'home', debt: true });
    expect(game.cash).toBe(50);
    expect(game.car!.kind).toBe('van');
    expect(game.car).not.toBe(sedan);
    ui.tick(0.1);
    expect(said.caption).toBe('Your uncle\'s debt at the bank');
    expect(game.car!.dent).toBe(0);
    expect(game.teamTarget).toEqual(ui.places()!.home);
    expect(ui.taskLine('')).toBe('Drive the van home');
    expect(ui.inVan()).toBe(true);
    // the stand-in film does nothing, as a film that cannot load or is switched off: the opening goes on to
    // the home, and no second film is offered on the way or there
    stand('home');
    ui.tick(0.1);
    ui.tick(0.1);
    expect(record().stage).toBe('gate');
    expect(cards[2].kicker).toBe('Otto');
    expect(said.films).toBe(1);
  });

  it('home: Otto’s line, the minus gone, today’s rent once, then his one delivery; counted with the time it took', () => {
    const { ui, game, cards, said, stand, record } = begunVisit({ cash: 50 });
    stand('lawyer');
    ui.tick(100);
    cards[0].answer(true);
    stand('bank');
    ui.tick(100);
    cards[1].answer(true);
    stand('home', 0, 5);
    ui.tick(0.1);
    expect(counted).not.toContain('opening:home');
    stand('home');
    ui.tick(0.1);
    expect(counted).toEqual(['opening:begin', 'opening:lawyer', 'opening:bank', 'opening:home', 'opening:home-time:200']);
    expect(record().stage).toBe('gate');
    ui.tick(0.1);
    expect(cards[2]).toMatchObject({ kicker: 'Otto', text: 'I\'m Otto, I live here. I kept the rent aside since your uncle died; that settles the bank. And here is today\'s.', yes: 'Got it', no: '' });
    // the own amount is back as he speaks; until 24 December only once his card was closed
    expect(ui.cashText(game.cash)).toBeNull();
    expect(said.caption).toBeNull();
    expect(record()).toMatchObject({ debt: false, rent: false });
    expect(game.cash).toBe(50);
    cards[2].answer(true);
    expect(ui.cashText(game.cash)).toBeNull();
    expect(game.cash).toBe(50 + OTTO_RENT);
    expect(game.onSave).toHaveBeenCalledTimes(1);
    expect(record()).toMatchObject({ stage: 'gate', debt: false, rent: true });
    ui.tick(0.1);
    expect(said.caption).toBeNull();
    expect(cards[3]).toMatchObject({ kicker: 'Otto', text: 'Your uncle promised one last delivery. Can you take it?', yes: 'Take the job', no: '' });
    expect(ui.taskLine('')).toBeNull();
    // taken: the delivery begins, and nothing of today's first minutes was counted
    cards[3].answer(true);
    expect(record().stage).toBe('delivery');
    expect(ui.running()).toBe(true);
    expect(counted).toEqual(['opening:begin', 'opening:lawyer', 'opening:bank', 'opening:home', 'opening:home-time:200']);
    expect(counted.some((w) => w.startsWith('tour:') || w.startsWith('journey:'))).toBe(false);
  });

  it('the player’s own car is at the house, and the one left at the bank is gone', () => {
    const { ui, game, cards, stand } = begunVisit();
    stand('lawyer');
    ui.tick(0.1);
    cards[0].answer(true);
    stand('bank');
    // the van stands at the kerb a little way on, and the car they came in stays for now
    ui.tick(0.1);
    const own = game.car!;
    cards[1].answer(true);
    expect(own.gone).toBe(false);
    expect(game.car!.kind).toBe('van');
    stand('home');
    ui.tick(0.1);
    expect(own.gone).toBe(true);
    const home = ui.places()!.home;
    const at = game.cars.filter((c) => c.kind === 'sedan' && !c.gone);
    expect(at).toHaveLength(1);
    expect(Math.hypot(at[0].x - home.x, at[0].y - home.y)).toBeLessThan(25);
    expect(Math.hypot(at[0].x - game.car!.x, at[0].y - game.car!.y)).toBeGreaterThan(8);
  });

  it('a van that is gone stands beside the player again', () => {
    store.kept.set(KEY, JSON.stringify({ ...fresh(), stage: 'home', debt: true }));
    const { ui, game, visit } = screen();
    ui.wanted(visit);
    ui.begin();
    // (the visit began in the van at the bank: it is gone, and the player stands somewhere else)
    game.remove(game.car!);
    game.me = { x: 150, y: 148 };
    ui.tick(0.1);
    const vans = game.cars.filter((c) => c.kind === 'van' && !c.gone);
    expect(vans).toHaveLength(1);
    expect(Math.hypot(vans[0].x - 150, vans[0].y - 148)).toBeLessThan(12);
    ui.tick(0.1);
    expect(game.cars.filter((c) => c.kind === 'van' && !c.gone)).toHaveLength(1);
  });

  it('the van home is driven in the van: in the player’s own car, or on foot, the home is not reached', () => {
    const { ui, game, cards, stand, record } = begunVisit();
    stand('lawyer');
    ui.tick(0.1);
    cards[0].answer(true);
    stand('bank');
    ui.tick(0.1);
    const own = game.car!;
    cards[1].answer(true);
    const van = game.car!;
    // back into the car they came in, which stands a few metres off, and home in that
    game.seat(own);
    stand('home');
    ui.tick(0.1);
    ui.tick(0.1);
    expect(record().stage).toBe('home');
    expect(counted).not.toContain('opening:home');
    expect(cards).toHaveLength(2);
    // on foot
    game.remove(own);
    stand('home');
    ui.tick(0.1);
    expect(record().stage).toBe('home');
    // in the van
    game.seat(van);
    stand('home');
    ui.tick(0.1);
    expect(record().stage).toBe('gate');
    expect(counted).toContain('opening:home');
  });

  it('holds a station’s job card back while it runs, and asks what held it before', () => {
    const s = screen();
    expect(s.game.offerWait!()).toBe(false);
    s.ui.wanted(s.visit);
    expect(s.game.offerWait!()).toBe(true);
  });
});

describe('a page loaded again', () => {
  /** play to `stage`, then a second screen on the same storage */
  function reload(stage: 'lawyer' | 'bank' | 'home' | 'gate' | 'gate2') {
    const first = begunVisit({ cash: 50 });
    const { ui, cards, stand } = first;
    ui.tick(7);
    if (stage !== 'lawyer') {
      stand('lawyer');
      ui.tick(0.1);
      cards[0].answer(true);
    }
    if (stage === 'home' || stage === 'gate' || stage === 'gate2') {
      stand('bank');
      ui.tick(0.1);
      cards[1].answer(true);
    }
    if (stage === 'gate' || stage === 'gate2') {
      stand('home');
      ui.tick(0.1);
      ui.tick(0.1);
      if (stage === 'gate2') cards[2].answer(true);
    }
    const places = first.record().places;
    const cash = first.game.cash;
    const next = screen({ cash });
    expect(next.ui.wanted(next.visit)).toBe(true);
    return { next, places };
  }

  it('keeps the stage and the places, and starts beside the van from the drive home on', () => {
    for (const [stage, van] of [['lawyer', false], ['bank', false], ['home', true], ['gate', true]] as const) {
      counted.length = 0;
      store = storage();
      vi.stubGlobal('localStorage', store);
      const { next, places } = reload(stage);
      expect(next.ui.stage()).toBe(stage);
      expect(next.ui.inVan()).toBe(van);
      expect(next.ui.begun()).toBe(true);
      expect(next.ui.begin()).toBe(true);
      expect(next.record().places).toEqual(places);
      expect(next.record().s).toBeGreaterThanOrEqual(5);
    }
  });

  it('at the drive home: the minus is still up, and the drive is still to be made, from the bank in the van', () => {
    const { next } = reload('home');
    // the visit starts at the home, beside a van (`main.ts`)
    const start = next.game.place('van', 0, 8, 0);
    counted.length = 0;
    expect(next.ui.lay()).toBe(true);
    expect(next.ui.cashText(50)).toBe('−$750');
    expect(next.ui.arriveLine()).toBe('Drive the van home');
    const p = next.ui.places()!;
    expect(next.game.car!.kind).toBe('van');
    expect(Math.hypot(next.game.car!.x - p.bank.x, next.game.car!.y - p.bank.y)).toBeLessThan(25);
    expect(Math.hypot(next.game.car!.x - p.home.x, next.game.car!.y - p.home.y)).toBeGreaterThan(200);
    // the van the visit started beside is that van: none is left standing at the home
    expect(start.gone).toBe(true);
    expect(next.ui.begin()).toBe(true);
    next.ui.tick(0.1);
    next.ui.tick(0.1);
    expect(next.cards).toHaveLength(0);
    expect(next.record().stage).toBe('home');
    expect(counted).toEqual(['opening:begin']);
    expect(next.game.teamTarget).toEqual(p.home);
    // driven home: Otto is at the gate
    next.stand('home');
    next.ui.tick(0.1);
    next.ui.tick(0.1);
    expect(counted).toContain('opening:home');
    expect(next.cards[0]).toMatchObject({ kicker: 'Otto', yes: 'Got it' });
  });

  it('at the gate: the rent is handed over once, whichever of Otto’s cards the page was left at', () => {
    const before = reload('gate');
    before.next.ui.begin();
    before.next.ui.tick(0.1);
    expect(before.next.cards[0].text).toContain('I\'m Otto');
    before.next.cards[0].answer(true);
    expect(before.next.game.cash).toBe(50 + OTTO_RENT);

    store = storage();
    vi.stubGlobal('localStorage', store);
    const after = reload('gate2');
    expect(after.next.game.cash).toBe(50 + OTTO_RENT);
    after.next.ui.begin();
    after.next.ui.tick(0.1);
    after.next.ui.tick(0.1);
    expect(after.next.cards).toHaveLength(1);
    expect(after.next.cards[0].text).toBe('Your uncle promised one last delivery. Can you take it?');
    expect(after.next.ui.cashText(110)).toBeNull();
    expect(after.next.game.cash).toBe(50 + OTTO_RENT);
    expect(after.next.game.onSave).not.toHaveBeenCalled();
  });

  it('in another town the stage is kept and the places are laid out there', () => {
    const { next, places } = reload('bank');
    next.world.proj.toLocal = (lon, lat) => [lon * 1000 - 90000, lat * 1000];
    next.world.proj.toLngLat = (x, y) => ({ lon: (x + 90000) / 1000, lat: y / 1000 });
    expect(next.ui.begin()).toBe(true);
    expect(next.ui.stage()).toBe('bank');
    expect(next.record().places).not.toEqual(places);
    const p = next.ui.places()!;
    expect(Math.max(...Object.values(p).map((q) => Math.max(Math.abs(q.x), Math.abs(q.y))))).toBeLessThanOrEqual(750);
  });
});

/** a visit played to Otto's delivery card, which is taken: the stage `delivery` */
function atDelivery(over: Parameters<typeof screen>[0] = {}) {
  const s = begunVisit({ cash: 50, ...over });
  const { ui, cards, stand } = s;
  stand('lawyer');
  ui.tick(0.1);
  cards[0].answer(true);
  stand('bank');
  ui.tick(0.1);
  cards[1].answer(true);
  stand('home');
  ui.tick(0.1);
  ui.tick(0.1);
  cards[2].answer(true);
  ui.tick(0.1);
  cards[3].answer(true);
  cards.length = 0;
  counted.length = 0;
  return s;
}
/** on to the breakdown: the delivery made and both lines read; the stage `pump` */
function atBreakdown(over: Parameters<typeof screen>[0] = {}) {
  const s = atDelivery(over);
  const { ui, cards, take, end } = s;
  ui.tick(0.1);
  take();
  ui.tick(0.1);
  end('delivered');
  // the beat in which the game's own "Delivered" is seen, then the customer's card
  ui.tick(FEEDBACK_S);
  ui.tick(0.1);
  cards[0].answer(true);
  ui.tick(0.1);
  cards[1].answer(true);
  cards.length = 0;
  counted.length = 0;
  return s;
}
/** the free repair had: Otto's one line at the pump is up; the stage `offer` */
function atPumpLine(over: Parameters<typeof screen>[0] = {}) {
  const s = atBreakdown(over);
  const { ui, game, cards, stand } = s;
  stand('pump');
  game.pump = true;
  ui.tick(0.1);
  // the free repair is asked for on its card and had as its one button is tapped (the pump's own screen repairs, `pumpUi.ts`)
  expect(ui.askRepair(() => {
    game.car!.hp = 100;
    expect(ui.repaired()).toBe(true);
  })).toBe(true);
  cards[0].answer(true);
  game.pump = false;
  ui.tick(0.1);
  cards.shift();
  counted.length = 0;
  return s;
}
/** on to Otto's offer: his line at the pump read, the drive home made, and Home up with the offer; the stage `offer` */
function atOffer(over: Parameters<typeof screen>[0] = {}) {
  const s = atPumpLine(over);
  const { ui, cards, stand } = s;
  cards[0].answer(true);
  cards.length = 0;
  ui.tick(0.1);
  stand('home');
  ui.tick(0.1);
  expect(s.said.home).toMatchObject({ offer: true });
  counted.length = 0;
  return s;
}

/** on from Otto's offer with a yes (he is given one, then "Drive"): the player's own delivery of the two is on; the stage `shared` */
function atShared(over: Parameters<typeof screen>[0] = {}) {
  const s = atOffer(over);
  s.said.act!({ kind: 'otto' });
  s.said.act!({ kind: 'go' });
  s.cards.length = 0;
  counted.length = 0;
  return s;
}
/** that delivery made (it paid `cash`) and its beat over: the way leads home; the stage `back` */
function onWayHome(over: Parameters<typeof screen>[0] = {}, cash = 180) {
  const s = atShared(over);
  s.ui.tick(0.1);
  s.take();
  s.ui.tick(0.1);
  // (the delivery began at the home, where Otto's offer is made: it ends at its door, away from it)
  s.stand('customer');
  s.end('delivered', cash);
  s.ui.tick(FEEDBACK_S);
  s.ui.tick(0.1);
  return s;
}
function atHome(over: Parameters<typeof screen>[0] = {}, cash = 180, list: 'five' | 'first' = 'five') {
  const s = onWayHome(over, cash);
  if (list === 'five') {
    const home = s.ui.places()!.home;
    (s.ui as unknown as { record: OpeningRecord }).record.board = { ...firstBoard(makeOrders(s.game.world as unknown as PlacesWorld, home, 1, DEMAND_START), '', true), demand: DEMAND_START };
  }
  s.stand('home');
  s.ui.tick(0.1);
  counted.length = 0;
  return s;
}
describe('the one delivery', () => {
  it('is an order of the game’s own, from where the van stands to the customer, on the game’s clock, which does not run out', () => {
    const { ui, game, cards, record, take } = atDelivery();
    expect(record().stage).toBe('delivery');
    expect(game.orders).toHaveLength(0);
    ui.tick(0.1);
    expect(game.orders).toHaveLength(1);
    const [px, py] = game.pos();
    expect(game.order).toEqual({ id: ORDER, pick: game.world.proj.toLngLat(px, py), drop: record().places!.customer, pay: DELIVERY_PAY, fixed: true, say: '' });
    // no way of the opening's own: the order leads, and packages are held off by it
    expect(game.teamTarget).toBeNull();
    expect(game.guide).toBeNull();
    expect(game.rings.filter((r) => r.on)).toEqual([]);
    expect(ui.taskLine('')).toBeNull();
    take(70);
    ui.tick(0.1);
    expect(game.job).toMatchObject({ left: 70, clock0: 70 });
    game.job!.left = DELIVERY_HOLD - 0.1;
    ui.tick(0.1);
    expect(game.job).toMatchObject({ left: DELIVERY_HOLD, clock0: 70 });
    expect(game.orders).toHaveLength(1);
    expect(cards).toHaveLength(0);
    expect(counted).toEqual([]);
  });

  it('cannot be lost: too late, caught or put down, it begins again from where the player is, and nothing is counted', () => {
    const { ui, game, cards, record, take, end } = atDelivery();
    ui.tick(0.1);
    for (const [i, outcome] of (['late', 'caught', 'dropped'] as const).entries()) {
      take();
      ui.tick(0.1);
      game.car!.x += 40;
      end(outcome);
      ui.tick(0.1);
      expect(game.orders).toHaveLength(i + 2);
      const [px, py] = game.pos();
      expect(game.order).toMatchObject({ id: ORDER, pick: game.world.proj.toLngLat(px, py), drop: record().places!.customer });
    }
    expect(record().stage).toBe('delivery');
    expect(counted).toEqual([]);
    expect(cards).toHaveLength(0);
    expect(game.cash).toBe(50 + OTTO_RENT);
  });

  it('delivered: counted once, the customer’s line, then the van breaks down and stays at a third', () => {
    const { ui, game, cards, record, take, end } = atDelivery();
    ui.tick(0.1);
    take();
    ui.tick(0.1);
    expect(game.car!.hp).toBe(100);
    end('delivered', 150);
    expect(counted).toEqual(['opening:delivered']);
    expect(record().stage).toBe('pump');
    // the delivered moment: what it paid is summed in the record, and no card yet: until 23 December the
    // customer's card came up in the same frame and hid the game's own "Delivered +$X"
    expect(record().earned).toBe(150);
    ui.tick(0.1);
    expect(game.car!.hp).toBe(LIMP_HP);
    expect(cards).toHaveLength(0);
    ui.tick(FEEDBACK_S - 0.2);
    expect(cards).toHaveLength(0);
    ui.tick(0.2);
    ui.tick(0.1);
    expect(cards[0]).toMatchObject({ kicker: 'The customer', text: 'Finally. I thought the company was gone. Thank you.', yes: 'Got it', no: '' });
    ui.tick(0.1);
    expect(cards).toHaveLength(1);
    cards[0].answer(true);
    ui.tick(0.1);
    // (the breakdown is the game's word, not a person's: its label is the van's, since the painted look)
    expect(cards[1]).toMatchObject({ kicker: 'Your uncle\'s van', text: 'The van is done for today. Get it to the pump.', yes: 'Got it', no: '' });
    cards[1].answer(true);
    ui.tick(0.1);
    expect(cards).toHaveLength(2);
    expect(game.orders).toHaveLength(1);
    expect(ui.taskLine(' · 300 m')).toBe('To the pump · 300 m');
    // it stays there: a van made whole some other way, and another van got into
    game.car!.hp = 80;
    ui.tick(0.1);
    expect(game.car!.hp).toBe(LIMP_HP);
    game.seat(game.place('van', game.car!.x, game.car!.y, 0));
    ui.tick(0.1);
    expect(game.car!.hp).toBe(LIMP_HP);
    // a delivery that is not the opening's changes nothing
    for (const f of game.events) f({ kind: 'delivered', order: ORDER, cash: 40 });
    for (const f of game.events) f({ kind: 'delivered', cash: 40 });
    expect(counted).toEqual(['opening:delivered']);
    expect(record().stage).toBe('pump');
    expect(record().earned).toBe(150);
  });

  it('another delivery, and one made with the switch off, are not the opening’s', () => {
    const s = atDelivery();
    for (const f of s.game.events) f({ kind: 'delivered', order: 'd3' });
    for (const f of s.game.events) f({ kind: 'delivered' });
    expect(s.record().stage).toBe('delivery');
    expect(counted).toEqual([]);
    const off = screen({ trial: { on: false, again: false } });
    expect(off.game.events).toHaveLength(0);
  });
});

describe('harm', () => {
  it('no knock becomes harm to the car driven until the free repair is had; after it knocks are harm', () => {
    const { ui, game, cards, stand } = atBreakdown();
    ui.tick(0.1);
    expect(game.car!.dent).toBe(0);
    expect(game.lawOff).toBe(true);
    stand('pump');
    game.pump = true;
    ui.tick(0.1);
    // (asked for on its card: until the button no knock becomes harm yet)
    ui.askRepair(() => {
      game.car!.hp = 100;
      ui.repaired();
    });
    expect(game.car!.dent).toBe(0);
    cards[cards.length - 1].answer(true);
    expect(game.car!.dent).toBe(1);
    ui.tick(0.1);
    expect(game.cars.every((c) => c.dent === 1)).toBe(true);
    // the law is still off until the opening is done
    expect(game.lawOff).toBe(true);
  });

  it('is counted only after the repair: the breakdown is the story’s, not “limp”', () => {
    const s = atBreakdown();
    s.ui.tick(1);
    expect(s.game.car!.hp).toBe(LIMP_HP);
    expect(counted).toEqual([]);
    store = storage();
    vi.stubGlobal('localStorage', store);
    const { ui, game, said } = atOffer();
    // (a no to Otto: the player drives one alone)
    said.act!({ kind: 'skip' });
    counted.length = 0;
    game.car!.hp = 60;
    ui.tick(0.1);
    expect(counted).toEqual([]);
    game.car!.hp = 30;
    ui.tick(0.1);
    expect(counted).toContain('opening:limp');
    game.car!.hp = 0;
    ui.tick(0.1);
    expect(counted).toContain('opening:wrecked');
  });
});

describe('the pump', () => {
  it('the way leads there as a shared job’s, and over the last metres so that the pump’s own screen answers', () => {
    const { ui, game, stand } = atBreakdown();
    ui.tick(0.1);
    const pump = ui.places()!.pump;
    expect(game.teamTarget).toEqual(pump);
    expect(game.guide).toBeNull();
    expect(game.rings.filter((r) => r.on)).toEqual([{ ...pump, on: true }]);
    stand('pump', 30);
    ui.tick(0.1);
    expect(game.teamTarget).toBeNull();
    expect(game.guide).toEqual(pump);
    expect(ui.taskLine('')).toBe('To the pump');
    stand('pump', 90);
    ui.tick(0.1);
    expect(game.teamTarget).toEqual(pump);
    expect(game.guide).toBeNull();
  });

  // The owner, 24 December 2026, asked whether the free repair should wait for a "Repair for free" button and show
  // the van's condition bar as his approved drawing has them: "Do we have enough space especially on phones if
  // not leave it". It fits (measured, docs/opening-home.md), so it is built. Until then the van was repaired as
  // it stopped and a card said so after.
  it('the free repair is due only on the way to the pump, and once; the van stays as it is until “Repair for free” is tapped', () => {
    const d = atDelivery();
    expect(d.ui.repairDue()).toBe(false);
    expect(d.ui.repaired()).toBe(false);
    expect(d.ui.askRepair(() => undefined)).toBe(false);
    store = storage();
    vi.stubGlobal('localStorage', store);
    const { ui, game, cards, said, stand, record } = atBreakdown();
    expect(ui.repairDue()).toBe(true);
    // the arrival is counted as the pump is reached, the repair when it is had
    stand('pump');
    ui.tick(0.1);
    expect(counted).toEqual([]);
    // another station of the map on the way is not the arrival
    stand('pump', 300);
    game.pump = true;
    ui.tick(0.1);
    expect(counted).toEqual([]);
    stand('pump');
    // nor is the pump reached in another car: that one is neither broken down nor repaired for the uncle's van
    const van = game.car!;
    const other = game.place('sedan', van.x, van.y, 0);
    game.seat(other);
    ui.tick(0.1);
    expect(counted).toEqual([]);
    expect(ui.repairDue()).toBe(false);
    expect(ui.repaired()).toBe(false);
    expect(other.hp).toBe(100);
    game.seat(van);
    expect(ui.repairDue()).toBe(true);
    ui.tick(0.1);
    ui.tick(0.1);
    expect(counted).toEqual(['opening:pump']);
    // the opening itself repairs nothing at a pump of the map: the pump's screen does (`pumpUi.ts`)
    expect(game.car!.hp).toBe(LIMP_HP);
    // the pump's screen asks the opening before it repairs: a card as the approved study draws it, one button
    let mended = 0;
    const repair = () => {
      mended++;
      game.car!.hp = 100;
      ui.repaired();
    };
    expect(ui.askRepair(repair)).toBe(true);
    expect(cards).toHaveLength(1);
    expect(cards[0]).toMatchObject({ kicker: 'At the pump', title: 'Repair', text: 'For your uncle\'s van? This one is on the house.', yes: 'Repair for free', no: '' });
    expect(said.looks.at(-1)).toBe('free');
    // the van's condition as a bar, and the price struck out with what holds in its place
    expect(said.facts.at(-1)).toEqual([{ label: "Your uncle's van", now: '⅓ left', bar: LIMP_HP }, { label: 'Price', struck: '$40', now: 'On the house' }]);
    // nothing is repaired, counted or written until the button
    ui.tick(1);
    ui.tick(1);
    expect([mended, game.car!.hp, game.car!.dent]).toEqual([0, LIMP_HP, 0]);
    expect(record()).toMatchObject({ stage: 'pump', free: false });
    expect(counted).toEqual(['opening:pump']);
    expect(cards).toHaveLength(1);
    cards[0].answer(true);
    expect([mended, game.car!.hp, game.car!.dent]).toEqual([1, 100, 1]);
    expect(counted).toEqual(['opening:pump', 'opening:repaired']);
    expect(record()).toMatchObject({ stage: 'offer', free: true });
    // once: no second free repair is due, asked for or had
    expect(ui.repairDue()).toBe(false);
    expect(ui.askRepair(repair)).toBe(false);
    expect(ui.repaired()).toBe(false);
    expect(mended).toBe(1);
    // (the delivery paid 150 in these tests; the repair took nothing)
    expect(game.cash).toBe(50 + OTTO_RENT + 150);
    ui.tick(0.1);
    expect(game.car!.hp).toBe(100);
    // Otto's one line follows it, with no further card of the pump man's between: no choice here, his offer
    // is made at home (the owner, 25 December 2026), and the way leads there with a ring
    expect(cards).toHaveLength(2);
    expect(cards[1]).toMatchObject({ kicker: 'At the pump', title: 'Otto', text: 'Two deliveries are waiting. Come home, we\'ll split them.', yes: 'Got it', no: '' });
    expect(game.teamTarget).toEqual(ui.places()!.home);
    expect(game.guide).toBeNull();
    expect(game.rings.filter((r) => r.on)).toEqual([{ ...ui.places()!.home, on: true }]);
    expect(counted).toEqual(['opening:pump', 'opening:repaired']);
  });

  it('a page loaded again with the free repair’s card up, and one loaded after its button: the repair is neither lost nor had twice', () => {
    const first = atBreakdown();
    first.stand('pump');
    first.game.pump = true;
    first.ui.tick(0.1);
    first.ui.tick(0.1);
    const repair = (s: typeof first) => () => {
      s.game.car!.hp = 100;
      s.ui.repaired();
    };
    expect(first.ui.askRepair(repair(first))).toBe(true);
    const kept = first.record();
    expect(kept).toMatchObject({ stage: 'pump', free: false });
    // the page is loaded again with the card up: the van is still to be repaired, and the card comes again at the pump
    const again = () => {
      const next = screen({ cash: first.game.cash });
      expect(next.ui.wanted(next.visit)).toBe(true);
      expect(next.ui.begin()).toBe(true);
      next.game.seat(next.game.place('van', 2, 4, 0));
      return next;
    };
    counted.length = 0;
    const second = again();
    second.ui.tick(0.1);
    expect(second.cards).toHaveLength(0);
    expect(second.game.car!.hp).toBe(LIMP_HP);
    expect(second.ui.repairDue()).toBe(true);
    second.stand('pump');
    second.game.pump = true;
    second.ui.tick(0.1);
    expect(second.ui.askRepair(repair(second))).toBe(true);
    expect(second.cards[0].yes).toBe('Repair for free');
    second.cards[0].answer(true);
    expect(second.game.car!.hp).toBe(100);
    expect(second.record()).toMatchObject({ stage: 'offer', free: true });
    expect(counted.filter((w) => w === 'opening:repaired')).toHaveLength(1);
    // and a page loaded after the button: the repair was had, none is due again; the way leads home, to Otto's offer
    const third = again();
    third.game.car!.hp = 60;
    third.game.pump = true;
    expect(third.ui.repairDue()).toBe(false);
    expect(third.ui.askRepair(repair(third))).toBe(false);
    third.ui.tick(0.1);
    expect(third.game.car!.hp).toBe(60);
    expect(third.cards).toHaveLength(0);
    expect(third.ui.taskLine(' · 1 km')).toBe('Drive home: Otto is waiting · 1 km');
    expect(third.game.teamTarget).toEqual(third.ui.places()!.home);
    expect(counted.filter((w) => w === 'opening:repaired')).toHaveLength(1);
  });

  it('a made-up pump: the opening repairs there itself, behind the same card and button, counted as the pump’s free repair', () => {
    const s = atBreakdown({ world: town({ services: [] }) });
    const { ui, game, cards, stand, record } = s;
    expect(record().places!.pump.made).toBe(true);
    ui.tick(0.1);
    const pump = ui.places()!.pump;
    stand('pump', 30);
    ui.tick(0.1);
    // led as a shared job's all the way: no pump's screen waits there
    expect(game.teamTarget).toEqual(pump);
    stand('pump', 0, 5);
    ui.tick(0.1);
    expect(counted).toEqual(['opening:pump']);
    expect(game.car!.hp).toBe(LIMP_HP);
    // on foot beside it nothing is repaired
    const van = game.car!;
    game.car = null;
    game.me = { x: van.x, y: van.y };
    stand('pump');
    ui.tick(0.1);
    expect(van.hp).toBe(LIMP_HP);
    expect(record().stage).toBe('pump');
    game.seat(van);
    stand('pump');
    ui.tick(0.1);
    // the card with its one button, and nothing repaired before it is tapped
    expect(cards).toHaveLength(1);
    expect(cards[0]).toMatchObject({ title: 'Repair', text: 'For your uncle\'s van? This one is on the house.', yes: 'Repair for free', no: '' });
    ui.tick(1);
    expect(game.car!.hp).toBe(LIMP_HP);
    expect(record()).toMatchObject({ stage: 'pump', free: false });
    expect(counted).toEqual(['opening:pump']);
    cards[0].answer(true);
    expect(game.car!.hp).toBe(100);
    expect(counted).toEqual(['opening:pump', 'pump:free', 'opening:repaired']);
    expect(record()).toMatchObject({ stage: 'offer', free: true });
    ui.tick(0.1);
    expect(cards).toHaveLength(2);
    expect(cards[1].title).toBe('Otto');
  });
});

describe('Otto’s offer', () => {
  it('a no changes nothing but the number of times he was turned down', () => {
    const r: OpeningRecord = { ...fresh(), stage: 'offer', rent: true, free: true, s: 300 };
    expect(ottoAfter(r, false)).toEqual({ ...r, asks: 1 });
    expect(ottoAfter(ottoAfter(r, false), false)).toEqual({ ...r, asks: 2 });
    expect(ottoAfter({ ...r, asks: 2 }, true)).toEqual({ ...r, asks: 2, otto: true, stage: 'shared' });
    expect(r.asks).toBe(0);
  });

  it('at the pump he says one line and asks nothing: the way and the task lead home, with a ring (the sixth drive)', () => {
    const { ui, game, cards, said, record, stand } = atPumpLine({ name: 'Ada' });
    expect(cards).toHaveLength(1);
    // (at the pump the card is headed as the approved study has it: "At the pump" over his name)
    expect(cards[0]).toMatchObject({ kicker: 'At the pump', title: 'Otto', text: 'Two deliveries are waiting. Come home, we\'ll split them.', yes: 'Got it', no: '' });
    expect(record()).toMatchObject({ stage: 'offer', otto: false, asks: 0 });
    cards[0].answer(true);
    ui.tick(0.1);
    expect(cards).toHaveLength(1);
    expect(counted).toEqual([]);
    expect(game.orders).toHaveLength(1);
    const home = ui.places()!.home;
    expect(game.teamTarget).toEqual(home);
    expect(game.rings.filter((r) => r.on)).toEqual([{ ...home, on: true }]);
    expect(ui.taskLine(' · 400 m')).toBe('Drive home: Otto is waiting · 400 m');
    expect(ui.arriveLine()).toBe('Drive home: Otto is waiting');
    expect(said.home).toBeNull();
    // on the way nothing is asked, however long it takes; rolling past the home is not arriving
    for (let i = 0; i < 30; i++) ui.tick(1);
    stand('home', 0, 3);
    ui.tick(0.1);
    expect(said.home).toBeNull();
    expect(counted).toEqual([]);
    stand('home');
    ui.tick(0.1);
    expect(said.home).toMatchObject({ offer: true });
    expect(counted).toEqual(['otto:shown']);
  });

  it('the rule of the first visit: two orders, nothing to choose; given one, his is marked his and the other the player’s', () => {
    const r: OpeningRecord = { ...fresh(), stage: 'offer', rent: true, free: true };
    const v = offerView(r, false, 0.6);
    expect(v).toMatchObject({ line: 'offer', give: true, go: false });
    expect(v.rows.map((x) => [x.id, x.pay, x.mark])).toEqual([['otto', OTTO_FIRST_PAY, null], ['you', DELIVERY_PAY, null]]);
    // his is the order whose share for the player is what his delivery brings at home
    expect(share(OTTO_FIRST_PAY)).toBe(OTTO_BRINGS);
    expect(v.rows[0]).toMatchObject({ share: OTTO_BRINGS, keeps: OTTO_FIRST_PAY - OTTO_BRINGS });
    expect(v.rows[1].km).toBe(0.6);
    expect(v.rows[0].km).toBeCloseTo(0.8);
    expect(offerView(r, true, 0.6)).toMatchObject({ line: 'given', give: false, go: true, rows: [{ mark: 'otto' }, { mark: 'you' }] });
    expect(offerView({ ...r, asks: 2 }, false, 0.6).line).toBe('again');
    expect(offerView({ ...r, asks: 2 }, true, 0.6).line).toBe('given');
    // where the way leads home in the opening: to the offer too, but not while a delivery is driven alone after a no
    expect(STAGES.filter((st) => homeStage(st))).toEqual(['home', 'gate', 'offer', 'back']);
    expect(homeStage('offer', true)).toBe(false);
    expect(homeStage('back', true)).toBe(true);
  });

  it('the first visit to Home is one fixed step: Otto’s card asks for one of two orders, one tap gives it, and only “Drive” is offered beside the no', () => {
    const { ui, game, cards, said, record } = atOffer({ name: 'Ada' });
    const cash = game.cash;
    expect(cards).toHaveLength(0);
    const h = said.home!;
    expect(h).toMatchObject({ first: true, offer: true, atHome: true, title: 'Home', sub: 'Yard & haulage office', heading: 'Orders today · 2 of 2 open', own: 'Your own deliveries brought $150.', none: '' });
    expect(h.otto).toEqual({ name: 'Otto', line: 'offer', says: 'Two deliveries are waiting. Give me one, you drive the other.', today: '', bar: null, act: { kind: 'give', label: 'Give Otto one' } });
    // two rows to read: none answers a tap, and no step asks for one
    expect(h.step).toEqual({ who: '', text: '' });
    expect(h.rows).toHaveLength(2);
    expect(h.rows.map((r) => [r.pay, r.mark, r.can, r.who])).toEqual([['$160', '', false, ''], ['$120', '', false, '']]);
    for (const row of h.rows) expect(row.what).toMatch(/^Delivery · (\d+\u00a0m|\d\.\d\u00a0km)$/);
    // "Drive" waits for the tap; "Just drive" is not offered: the second button is the no
    expect(h.go).toEqual({ kind: 'drive', label: 'Drive', on: false });
    expect(h.skip).toEqual({ kind: 'self', label: 'I\'ll drive myself' });
    expect(game.held).toBe(true);
    said.act!({ kind: 'go' });
    said.act!({ kind: 'tap', id: 'otto' });
    said.act!({ kind: 'tap', id: 'you' });
    expect(said.home).toBe(h);
    expect(record()).toMatchObject({ stage: 'offer', otto: false, asks: 0 });
    // the one tap: he has one, the other is the player's, and he says what it means
    said.act!({ kind: 'otto' });
    const g = said.home!;
    expect(g.otto).toEqual({ name: 'Otto', line: 'given', says: 'Good. I drive for you now, so the rent stops.', today: '', bar: null, act: null });
    expect(g.rows.map((r) => [r.mark, r.who])).toEqual([['otto', 'Otto drives · $96 for you, $64 for him'], ['you', 'You drive']]);
    expect(g.heading).toBe('Orders today · 0 of 2 open');
    expect(g.go).toEqual({ kind: 'drive', label: 'Drive', on: true });
    expect(g.skip).toEqual({ kind: 'self', label: 'I\'ll drive myself' });
    // nothing is written, paid or counted by the tap
    said.act!({ kind: 'otto' });
    expect(record()).toMatchObject({ stage: 'offer', otto: false, asks: 0 });
    expect(counted).toEqual([]);
    expect(game.cash).toBe(cash);
    expect(game.orders).toHaveLength(1);
    expect(ui.homeButton()).toEqual({ show: false, badge: 0 });
  });

  it('a no (“I’ll drive myself”, or ×): nothing is taken, the offer stands, the player drives one, and he asks again at home after it', () => {
    for (const outcome of ['delivered', 'late', 'dropped'] as const) {
      store = storage();
      vi.stubGlobal('localStorage', store);
      const { ui, game, cards, said, record, take, end, stand } = atOffer();
      counted.push('otto:shown');
      const before = record();
      const cash = game.cash;
      // (given one and then the no all the same: nothing was written by the tap)
      if (outcome === 'late') said.act!({ kind: 'otto' });
      said.act!({ kind: 'skip' });
      expect(counted).toEqual(['otto:shown', 'otto:no']);
      expect(record()).toEqual({ ...before, asks: 1, s: record().s });
      expect(game.cash).toBe(cash);
      expect(ui.running()).toBe(true);
      expect(said.home).toBeNull();
      expect(game.held).toBe(false);
      // his answer is one line on the road, no card
      expect(cards).toHaveLength(0);
      expect(game.toasts).toEqual(['Otto: All right. The offer stands.']);
      expect(game.orders).toHaveLength(2);
      expect(game.order).toMatchObject({ id: ORDER_MORE, pay: DELIVERY_PAY });
      const [px, py] = game.pos();
      const [dx, dy] = game.world.proj.toLocal(game.order!.drop.lon, game.order!.drop.lat);
      expect(Math.hypot(dx - px, dy - py)).toBeGreaterThanOrEqual(150);
      expect(Math.max(Math.abs(dx), Math.abs(dy))).toBeLessThanOrEqual(750 - EDGE_M);
      // while it is driven he does not ask, and nothing leads home: at the home, too
      ui.tick(1);
      expect(said.home).toBeNull();
      expect(game.teamTarget).toBeNull();
      expect(game.rings.filter((r) => r.on)).toEqual([]);
      expect(ui.taskLine(' · 1 km')).toBeNull();
      take();
      ui.tick(1);
      expect(said.home).toBeNull();
      // its clock is the game's own and runs out as any does: only the first delivery's is held
      game.job!.left = 3;
      ui.tick(1);
      expect(game.job!.left).toBe(3);
      stand('customer');
      end(outcome, 130);
      ui.tick(0.1);
      // the way leads home again
      expect(game.teamTarget).toEqual(ui.places()!.home);
      if (outcome === 'delivered') {
        // the same delivered moment as any of the opening's: summed, and the task waits a beat
        expect(ui.taskLine(' · 1 km')).toBe('Delivered  +$130');
        ui.tick(FEEDBACK_S);
        ui.tick(0.1);
      }
      expect(ui.taskLine(' · 1 km')).toBe('Drive home: Otto is waiting · 1 km');
      expect(counted).toEqual(['otto:shown', 'otto:no']);
      stand('home');
      ui.tick(0.1);
      expect(said.home!.otto).toMatchObject({ line: 'again', says: 'Two again. Give me one this time?', act: { kind: 'give', label: 'Give Otto one' } });
      expect(counted).toEqual(['otto:shown', 'otto:no', 'otto:shown']);
      expect(record()).toEqual({ ...before, asks: 1, s: record().s, ...(outcome === 'delivered' ? { earned: (before.earned ?? 0) + 130 } : {}) });
      expect(game.lawOff).toBe(true);
      // and a second no is the same again
      said.act!({ kind: 'skip' });
      expect(record().asks).toBe(2);
      expect(game.toasts).toHaveLength(2);
      expect(game.order).toMatchObject({ id: ORDER_MORE });
      expect(game.cash).toBe(cash + (outcome === 'delivered' ? 130 : 0));
      counted.length = 0;
    }
  });

  it('a yes (he is given one, then “Drive”): he takes one and the rent stops; nothing is paid at the yes, and the opening is not done yet', () => {
    const { ui, game, cards, said, record, take, end } = atOffer();
    const cash = game.cash;
    said.act!({ kind: 'otto' });
    said.act!({ kind: 'go' });
    expect(counted).toEqual(['otto:yes']);
    expect(record()).toMatchObject({ stage: 'shared', otto: true, asks: 0 });
    expect(record().brought).toBeUndefined();
    expect(ui.running()).toBe(true);
    // Home is gone and the player's own of the two is on, from where they stand: no card between
    expect(said.home).toBeNull();
    expect(game.held).toBe(false);
    expect(cards).toHaveLength(0);
    expect(game.toasts).toEqual([]);
    expect(game.cash).toBe(cash);
    expect(game.orders).toHaveLength(2);
    expect(game.order).toMatchObject({ id: ORDER_MORE, pay: DELIVERY_PAY });
    // the opening still runs: no fines, and no station's card of any kind
    ui.tick(1);
    expect(game.lawOff).toBe(true);
    expect(game.offerWait!('supply')).toBe(true);
    expect(game.offerWait!('clean')).toBe(true);
    // nothing leads home while it is driven
    expect(game.teamTarget).toBeNull();
    // it cannot be lost: too late or put down, it begins again from where the player is, and nothing is said or counted
    take();
    ui.tick(1);
    end('late');
    ui.tick(0.1);
    expect(game.order).toMatchObject({ id: ORDER_MORE });
    expect(game.orders).toHaveLength(3);
    expect(record().stage).toBe('shared');
    expect(cards).toHaveLength(0);
    expect(said.home).toBeNull();
    expect(record().earned).toBe(150);
    expect(counted).toEqual(['otto:yes']);
  });

  it('the player’s own delivery after a yes: the delivered moment, then the way and the task lead home, and nothing else speaks', () => {
    const { ui, game, cards, record, take, end, stand, said } = atShared();
    ui.tick(0.1);
    take();
    ui.tick(0.1);
    const orders = game.orders.length;
    stand('customer');
    end('delivered', 180);
    // (the first delivery paid 150 in these tests)
    expect(record()).toMatchObject({ stage: 'back', earned: 330 });
    expect(counted).toEqual([]);
    ui.tick(0.1);
    expect(game.teamTarget).toEqual(ui.places()!.home);
    // the beat: the task box says what was just done, not yet the next thing (the owner: "I m not sure if the
    // j9bs were actually done"), for nearly as long as the game's own line stays up
    expect(FEEDBACK_S).toBeGreaterThanOrEqual(3);
    expect(ui.taskLine(' · 400 m')).toBe('Delivered  +$180');
    ui.tick(FEEDBACK_S - 0.2);
    expect(ui.taskLine(' · 400 m')).toBe('Delivered  +$180');
    ui.tick(0.2);
    ui.tick(0.1);
    ui.tick(0.1);
    // then the next step, in the task box alone: no line under it repeats its words
    expect(game.toasts).toEqual([]);
    expect(ui.taskLine(' · 400 m')).toBe('Drive home: Otto is waiting · 400 m');
    expect(ui.arriveLine()).toBe('Drive home: Otto is waiting');
    expect(game.rings.filter((r) => r.on)).toEqual([{ ...ui.places()!.home, on: true }]);
    expect(ui.running()).toBe(true);
    expect(game.lawOff).toBe(true);
    expect(game.offerWait!('supply')).toBe(true);
    // on the way: no card, no order, nothing paid, however long it takes
    for (let i = 0; i < 60; i++) ui.tick(1);
    stand('home', 20);
    ui.tick(0.1);
    stand('home', 0, 3);
    ui.tick(0.1);
    expect(cards).toHaveLength(0);
    expect(game.orders).toHaveLength(orders);
    expect(game.toasts).toHaveLength(0);
    // home is reached in the van or not: on foot too
    game.remove(game.car!);
    expect(said.home).toBeNull();
    stand('home');
    ui.tick(0.1);
    // (until 24 December a card in Otto's voice; now the first visit to Home)
    expect(cards).toHaveLength(0);
    expect(said.home).toMatchObject({ first: true, atHome: true });
  });

  it('the first delivery too: the task box says “Delivered” for the beat, then the way to the pump', () => {
    const { ui, take, end } = atDelivery();
    ui.tick(0.1);
    take();
    ui.tick(0.1);
    end('delivered', 150);
    ui.tick(0.1);
    expect(ui.taskLine(' · 300 m')).toBe('Delivered  +$150');
  });

  it('on foot no row of vans is left behind: one van follows the player on their own delivery, and none is placed on the way home', () => {
    const { ui, game, take, end } = atShared();
    ui.tick(0.1);
    const vans = () => game.cars.filter((c) => c.kind === 'van' && !c.gone);
    expect(vans()).toHaveLength(1);
    // out of the van, and 500 m on foot along the street
    const van = game.car!;
    const walk = (to: number) => {
      for (let x = game.me.x; x <= to; x += 20) {
        game.me = { x, y: game.me.y };
        ui.tick(0.5);
      }
    };
    game.me = { x: van.x, y: van.y };
    van.driver = 'none';
    game.car = null;
    walk(game.me.x + 500);
    expect(vans()).toHaveLength(1);
    expect(Math.hypot(vans()[0].x - game.me.x, vans()[0].y - game.me.y)).toBeLessThan(81);
    // the way home is made in any car or on foot: no van comes after the player there
    game.seat(vans()[0]);
    ui.tick(0.1);
    take();
    ui.tick(0.1);
    end('delivered', 180);
    ui.tick(FEEDBACK_S);
    const left = game.car!;
    game.me = { x: left.x, y: left.y };
    left.driver = 'none';
    game.car = null;
    const n = game.cars.length;
    walk(game.me.x + 500);
    expect(game.cars).toHaveLength(n);
    expect(vans()).toEqual([left]);
  });

  it('home: the first visit to Home takes the closing card’s place: Otto’s card with his own delivery as the example, and five orders; nothing is paid until it is closed', () => {
    const { ui, game, cards, record, said } = atHome({ name: 'Ada' });
    const cash = game.cash;
    // (until 24 December one card in Otto's voice stood here; the screen has two cards and no station's job)
    expect(cards).toHaveLength(0);
    const h = said.home!;
    expect(h).toMatchObject({ first: true, atHome: true, title: 'Home', sub: 'Yard & haulage office', heading: 'Orders today · 5 of 5 open', own: 'Your own deliveries brought $330.', none: '' });
    // his delivery of the opening is the example, done: $96 for the player against $72 rent
    expect(h.otto).toEqual({ name: 'Otto', line: 'first', says: 'Mine is delivered: $96 for you. The rent was $72. Which one do I take next?', today: 'Today: 1 delivery · $96 for you', bar: null, act: null });
    expect(h.step).toEqual({ who: 'otto', text: 'Tap up to 3 for Otto' });
    expect(h.rows).toHaveLength(DEMAND_START);
    for (const row of h.rows) {
      expect(row).toMatchObject({ who: '', mark: '', can: true });
      // (the number and its unit stay on one line)
      expect(row.what).toMatch(/^Delivery · (\d+\u00a0m|\d\.\d\u00a0km)$/);
      expect(row.pay).toMatch(/^\$\d+$/);
    }
    expect(h.go).toEqual({ kind: 'drive', label: 'Drive', on: false });
    expect(h.skip).toEqual({ kind: 'just', label: 'Just drive' });
    // the game waits behind it, as behind a card
    expect(game.held).toBe(true);
    // the list is written as it is made: a page loaded again shows the same one
    const board = record().board!;
    expect(board).toMatchObject({ day: 1, demand: 5, owed: { n: 0, sum: 0 }, own: { n: 0, sum: 0 }, ottoDay: 1, ottoN: 1, ottoSum: OTTO_BRINGS, date: '2026-12-24', made: '2026-12-24' });
    expect(board.out).toBeUndefined();
    expect(board.orders.map((o) => o.at)).toEqual(['open', 'open', 'open', 'open', 'open']);
    expect(board.orders.map((o) => o.id)).toEqual([1, 2, 3, 4, 5].map((n) => `opening-d1-${n}`));
    // nothing is paid or counted while it is open, and no stage changes
    ui.tick(1);
    expect(said.homes).toBe(2);
    expect(counted).toEqual([]);
    expect(game.cash).toBe(cash);
    expect(record().stage).toBe('back');
    expect(record().brought).toBeUndefined();
    expect(ui.running()).toBe(true);
    expect(ui.homeButton()).toEqual({ show: false, badge: 0 });

    const tapRow = (i: number) => said.act!({ kind: 'tap', id: h.rows[i].id });
    tapRow(1);
    expect(said.home!.rows[1]).toMatchObject({ mark: 'otto', who: `Otto drives · $${share(board.orders[1].pay)} for you, $${board.orders[1].pay - share(board.orders[1].pay)} for him` });
    expect(said.home!.step).toEqual({ who: 'otto', text: 'Tap up to 2 for Otto' });
    expect(said.home!.go).toEqual({ kind: 'send', label: 'Send Otto', on: true });
    tapRow(3);
    expect(said.home!.rows[3].mark).toBe('otto');
    tapRow(3);
    expect(said.home!.rows[3]).toMatchObject({ mark: 'you', who: 'You drive' });
    expect(said.home!.go).toEqual({ kind: 'drive', label: 'Drive', on: true });
    tapRow(4);
    tapRow(0);
    expect(said.home!.rows.map((r) => r.mark)).toEqual(['otto', 'otto', '', 'you', 'otto']);
    expect(said.home!.step).toEqual({ who: '', text: '' });
    tapRow(2);
    expect(said.home!.rows[2].mark).toBe('');
    tapRow(4);
    tapRow(0);
    tapRow(3);
    tapRow(1);
    tapRow(1);
    expect(said.home!.rows.map((r) => r.mark)).toEqual(['', '', '', '', '']);
    expect(said.home!.step.who).toBe('otto');
    // nothing is written by a tap
    expect(record().board).toEqual(board);
    expect(game.cash).toBe(cash);

    tapRow(0);
    tapRow(2);
    tapRow(2);
    const orders = game.orders.length;
    said.act!({ kind: 'go' });
    expect(said.home).toBeNull();
    expect(game.held).toBe(false);
    expect(counted).toEqual(['opening:done']);
    expect(game.cash).toBe(cash + OTTO_BRINGS);
    expect(record()).toMatchObject({ stage: 'done', otto: true, brought: true, earned: 330 });
    // his delivery is said as a delivery, with the delivery's sound and the cash's blink, after the screen is gone
    expect(game.toasts.at(-1)).toBe('Otto delivered: +$96');
    expect(game.sounds).toEqual(['deliver']);
    expect(said.paid).toBe(1);
    expect(game.onSave).toHaveBeenCalled();
    // the opening's own order was no station's job: the pump it was taken at hands its package out again
    expect(game.forgetLast).toHaveBeenCalledTimes(1);
    // Otto is out on his, the player's is an order of the game's own from where they stand
    // (the kept record reads the player's order as open: the game keeps no order over a page loaded again)
    const kept = JSON.parse(store.kept.get(KEY)!).board as Board;
    expect(kept.orders.map((o) => o.at)).toEqual(['otto', 'open', 'mine', 'open', 'open']);
    expect(kept.out).toEqual({ at: NOW, ids: [board.orders[0].id], left: ottoTripS(board.orders[0].km), whole: ottoTripS(board.orders[0].km) });
    expect(kept.orders[0].sent).toBe('2026-12-24');
    expect(kept.ottoDay).toBe(2);
    expect(game.orders).toHaveLength(orders + 1);
    const [px, py] = game.pos();
    expect(game.order).toEqual({ id: board.orders[2].id, pick: game.world.proj.toLngLat(px, py), drop: board.orders[2].drop, pay: board.orders[2].pay, fixed: true, say: '' });
    expect(ui.orderName(board.orders[2].id)).toBe('The delivery');
    expect(ui.held(board.orders[2].id)).toBe(false);
    // the trial's own rules end here
    expect(ui.running()).toBe(false);
    expect(game.lawOff).toBe(false);
    expect(game.cars.every((c) => c.dent === 1)).toBe(true);
    expect(game.teamTarget).toBeNull();
    expect(game.rings.every((r) => !r.on)).toBe(true);
    expect(ui.cashText(game.cash)).toBeNull();
    expect(ui.repairDue()).toBe(false);
    // the house button is the Home button from here on
    expect(ui.homeButton()).toEqual({ show: true, badge: 0 });
    // none of today's words for the first minutes, from the first card to the last
    expect(counted.some((w) => w.startsWith('tour:') || w.startsWith('journey:'))).toBe(false);
  });

  it('“Just drive” on the first visit: the opening is done and Otto’s share paid once, nothing is given out, and nothing starts by itself; the police’s card is kept back over the first metres', () => {
    const { ui, game, cards, said, record } = atHome();
    const orders = game.orders.length;
    const cash = game.cash;
    const list = record().board!;
    said.act!({ kind: 'skip' });
    expect(said.home).toBeNull();
    expect(counted).toEqual(['opening:done']);
    expect(game.cash).toBe(cash + OTTO_BRINGS);
    expect(game.toasts.at(-1)).toBe('Otto delivered: +$96');
    expect(record()).toMatchObject({ stage: 'done', brought: true });
    // the list stays as it is for the next visit
    expect(record().board).toEqual(list);
    for (let i = 0; i < 60; i++) ui.tick(1);
    expect(game.orders).toHaveLength(orders);
    expect(game.order).toBeNull();
    expect(game.job).toBeNull();
    expect(cards).toHaveLength(0);
    // (Otto's offer and the first list: two visits so far)
    expect(said.homes).toBe(2);
    expect(game.guide).toBeNull();
    expect(game.teamTarget).toBeNull();
    expect(ui.taskLine(' · 400 m')).toBeNull();
    expect(game.cash).toBe(cash + OTTO_BRINGS);
    // the stations' own cards ask again; the police's waits only where the screen was closed, so that none comes
    // up unasked at the home: "Police jobs can stay optional", and sixty metres on they can be taken
    expect(game.offerWait!('supply')).toBe(false);
    expect(game.offerWait!('rush')).toBe(false);
    expect(game.offerWait!('clean')).toBe(true);
    game.v = 10;
    for (let i = 0; i < 5; i++) ui.tick(1);
    expect(game.offerWait!('clean')).toBe(true);
    ui.tick(1.1);
    expect(game.offerWait!('clean')).toBe(false);
    expect(ui.homeButton()).toEqual({ show: true, badge: 0 });
  });

  it('the Home button away from the home: the same two cards to read, nothing to tap and nothing paid; “Show the way home” leads there, until a job is taken or another way is asked for', () => {
    const { ui, game, said, record } = atHome();
    const home = { ...ui.places()!.home };
    // Otto alone is sent
    said.act!({ kind: 'tap', id: said.home!.rows[0].id });
    said.act!({ kind: 'go' });
    expect(game.order).toBeNull();
    ui.tick(TRIP_MAX + 1);
    const owed = record().board!.owed;
    expect(owed.n).toBe(1);
    const cash = game.cash;
    const toasts = game.toasts.length;
    const away = (m: number, v = 0) => {
      game.car!.x = home.x + m;
      game.car!.y = home.y;
      game.v = v;
    };
    away(200);
    ui.tick(0.1);
    expect(said.home).toBeNull();
    ui.tapHome();
    expect(said.home).toMatchObject({ first: false, atHome: false, heading: 'Orders today · 4 of 5 open', own: '' });
    expect(said.home!.otto).toMatchObject({ line: 'away', says: "I'm back. Come home and I'll report." });
    expect(said.home!.step).toEqual({ who: '', text: '' });
    expect(said.home!.rows).toHaveLength(4);
    expect(said.home!.rows.every((r) => !r.can)).toBe(true);
    expect(said.home!.go).toEqual({ kind: 'way', label: 'Show the way home', on: true });
    expect(said.home!.skip).toEqual({ kind: 'back', label: 'Back to driving' });
    expect(game.held).toBe(true);
    // the rows do not answer
    said.act!({ kind: 'tap', id: said.home!.rows[0].id });
    expect(said.home!.rows.map((r) => r.mark)).toEqual(['', '', '', '']);
    const before = store.kept.get(KEY);
    said.act!({ kind: 'skip' });
    ui.tick(0.1);
    expect(said.home).toBeNull();
    expect(game.guide).toBeNull();
    expect(game.cash).toBe(cash);
    expect(store.kept.get(KEY)).toBe(before);
    // "Show the way home"
    ui.tapHome();
    said.act!({ kind: 'go' });
    expect(game.held).toBe(false);
    ui.tick(0.1);
    expect(game.guide).toEqual(home);
    // (Otto has something to report here, so the task says why the way leads home; with nothing to report it
    // says "Home", as below. Until 25 December 2026 it said "Home" here too)
    expect(ui.taskLine(' · 200 m')).toBe('Drive home: Otto has news · 200 m');
    expect(game.cash).toBe(cash);
    expect(game.toasts).toHaveLength(toasts);
    expect(record().board!.owed).toEqual(owed);
    // another way asked for on the big map is the way from then on
    const bank = { x: 320, y: 156 };
    game.guide = bank;
    ui.tick(0.1);
    expect(game.guide).toBe(bank);
    expect(ui.taskLine(' · 300 m')).toBeNull();
    game.guide = null;
    // a job taken on the way ends it too
    ui.tapHome();
    said.act!({ kind: 'go' });
    ui.tick(0.1);
    expect(game.guide).toEqual(home);
    game.job = { left: 60, clock0: 60 };
    ui.tick(0.1);
    expect(game.guide).toBeNull();
    game.job = null;
    // the square is loaded afresh around the player: the way is kept, to the home where it lies in the new one
    ui.tapHome();
    said.act!({ kind: 'go' });
    ui.tick(0.1);
    const world = game.world;
    (game as { world: unknown }).world = { ...world, proj: { toLocal: (lon: number, lat: number): [number, number] => [lon * 1000 - 50, lat * 1000], toLngLat: (x: number, y: number) => ({ lon: (x + 50) / 1000, lat: y / 1000 }) } };
    ui.tick(0.1);
    expect(game.guide!.x).toBeCloseTo(home.x - 50, 6);
    expect(game.guide!.y).toBeCloseTo(home.y, 6);
    // and where the home's street is not among the loaded ones (another part of town) there is no way and no Home button
    (game as { world: unknown }).world = { ...world, proj: { toLocal: (lon: number, lat: number): [number, number] => [lon * 1000 - 5000, lat * 1000], toLngLat: world.proj.toLngLat } };
    ui.tick(0.1);
    expect(game.guide).toBeNull();
    expect(ui.homeButton()).toEqual({ show: false, badge: 1 });
    ui.tapHome();
    expect(said.home).toBeNull();
    // back in the first square, led home and stopped there: the way ends and Home opens by itself, to report
    (game as { world: unknown }).world = world;
    ui.tapHome();
    said.act!({ kind: 'go' });
    away(5, 3);
    ui.tick(0.1);
    expect(game.guide).toEqual(home);
    expect(said.home).toBeNull();
    away(5);
    ui.tick(0.1);
    expect(game.guide).toBeNull();
    expect(said.home).toMatchObject({ atHome: true });
    expect(said.home!.otto.line).toBe('back');
    said.act!({ kind: 'skip' });
    expect(game.cash).toBe(cash + owed.sum);
  });

  it('a home’s package from a save carried into the trial is not offered once the opening is begun, nor after it; with the switch off it is left alone', () => {
    const windows = { at: { lat: 0, lon: 0 } };
    const s = atHome();
    s.game.special = windows;
    s.ui.tick(0.1);
    expect(s.game.special).toBeNull();
    s.said.act!({ kind: 'skip' });
    s.game.special = windows;
    s.ui.tick(0.1);
    expect(s.game.special).toBeNull();
    // a browser that never began it (its place yielded no places): today's visit, the package as it is
    store = storage();
    vi.stubGlobal('localStorage', store);
    const thin = screen({ world: town({ half: 100 }) });
    thin.ui.wanted(thin.visit);
    expect(thin.ui.begin()).toBe(false);
    thin.game.special = windows;
    thin.ui.tick(0.1);
    expect(thin.game.special).toBe(windows);
    const off = screen({ trial: { on: false, again: false } });
    off.game.special = windows;
    for (const t of off.game.ticks) t(1);
    off.ui.tick(1);
    expect(off.game.special).toBe(windows);
  });

  it('a player who brought their game has the homes’ package back once the opening is done, not before', () => {
    const windows = { at: { lat: 0, lon: 0 } };
    const s = atHome({ before: true });
    s.game.special = windows;
    s.ui.tick(0.1);
    expect(s.game.special).toBeNull();
    s.said.act!({ kind: 'skip' });
    // handed over again by the homes, and left alone from here on
    expect(s.game.special).not.toBeNull();
    s.game.special = windows;
    s.ui.tick(0.1);
    expect(s.game.special).toBe(windows);
  });

  it('near the most cash there is, Otto pays what fits and says that, not his whole sum', () => {
    const most = 1_000_000;
    const full = (game: { cash: number }, cash: number): void => {
      Object.defineProperty(game, 'cash', { get: () => cash, set: (v: number) => void (cash = Math.min(most, Math.max(0, v))), configurable: true });
    };
    for (const [had, said] of [[most - 10, 'Otto delivered: +$10'], [most, '$1,000,000: the most cash you can hold for now. Spend some on homes.']] as const) {
      store = storage();
      vi.stubGlobal('localStorage', store);
      const s = atHome({ before: true });
      full(s.game, had);
      s.game.toasts.length = 0;
      s.said.act!({ kind: 'skip' });
      expect(s.game.cash).toBe(most);
      expect(s.game.toasts).toEqual([said]);
      expect(s.record()).toMatchObject({ stage: 'done', brought: true });
    }
    // no delivery could be paid: nothing is said to have been earned
    store = storage();
    vi.stubGlobal('localStorage', store);
    expect(atHome({ before: true }, -150).said.home!.own).toBe('');
  });

  it('where the streets yield no further spot, the delivery goes to the farthest of the opening’s places', () => {
    const w = town();
    expect(dropFor(w, { x: 0, y: 0 }, dice())).not.toBeNull();
    expect(dropFor({ ...w, half: 100 }, { x: 0, y: 0 }, dice())).toBeNull();
  });
});

describe('a page loaded again, later on', () => {
  const again = (cash: number) => {
    const next = screen({ cash });
    expect(next.ui.wanted(next.visit)).toBe(true);
    expect(next.ui.begin()).toBe(true);
    next.game.seat(next.game.place('van', 2, 4, 0));
    return next;
  };

  it('at the delivery: beside the van, the order begins again from there', () => {
    const first = atDelivery();
    first.ui.tick(0.1);
    first.take();
    const next = again(first.game.cash);
    expect(next.ui.stage()).toBe('delivery');
    expect(next.ui.inVan()).toBe(true);
    next.game.landed = false;
    next.ui.tick(0.1);
    expect(next.game.orders).toHaveLength(0);
    next.game.landed = true;
    next.ui.tick(0.1);
    expect(next.game.order).toMatchObject({ id: ORDER, drop: first.record().places!.customer });
    expect(counted).toEqual(['opening:begin']);
  });

  it('on the way to the pump: the van is at a third again, and the repair is still due', () => {
    const first = atBreakdown();
    const next = again(first.game.cash);
    expect(next.ui.stage()).toBe('pump');
    expect(next.ui.arriveLine()).toBe('To the pump');
    expect(next.game.car!.hp).toBe(100);
    next.ui.tick(0.1);
    expect(next.game.car!.hp).toBe(LIMP_HP);
    expect(next.game.car!.dent).toBe(0);
    expect(next.ui.repairDue()).toBe(true);
    expect(next.game.teamTarget).toEqual(next.ui.places()!.pump);
    expect(next.cards).toHaveLength(0);
  });

  it('at Otto’s offer: the way leads home and he asks there, with the line of a first or a later ask; the repair is not due again', () => {
    const first = atOffer();
    const next = again(first.game.cash);
    expect(next.ui.stage()).toBe('offer');
    expect(next.ui.repairDue()).toBe(false);
    next.ui.tick(0.1);
    // (his line at the pump is not said again: the task says where to go)
    expect(next.cards).toHaveLength(0);
    expect(next.ui.arriveLine()).toBe('Drive home: Otto is waiting');
    expect(next.game.teamTarget).toEqual(next.ui.places()!.home);
    expect(next.game.car!.dent).toBe(1);
    expect(next.game.car!.hp).toBe(100);
    next.stand('home');
    next.ui.tick(0.1);
    expect(next.said.home!.otto.says).toBe('Two deliveries are waiting. Give me one, you drive the other.');
    // after a no, on the delivery: a page loaded again leads home, and he asks with the later line
    next.said.act!({ kind: 'skip' });
    const third = again(first.game.cash);
    expect(third.record().asks).toBe(1);
    third.ui.tick(0.1);
    expect(third.cards).toHaveLength(0);
    expect(third.game.orders).toHaveLength(0);
    expect(third.game.teamTarget).toEqual(third.ui.places()!.home);
    third.stand('home');
    third.ui.tick(0.1);
    expect(third.said.home!.otto.says).toBe('Two again. Give me one this time?');
    expect(third.game.orders).toHaveLength(0);
  });

  it('on the drive home from the bank: the film is not offered a second time', () => {
    const first = begunVisit();
    first.stand('lawyer');
    first.ui.tick(0.1);
    first.cards[0].answer(true);
    first.stand('bank');
    first.ui.tick(0.1);
    first.cards[1].answer(true);
    expect(first.said.films).toBe(1);
    const next = again(0);
    expect(next.ui.stage()).toBe('home');
    for (let i = 0; i < 5; i++) next.ui.tick(1);
    expect(next.said.films).toBe(0);
  });

  it('after a yes, on the player’s own delivery: the order begins again from there, and nothing is paid', () => {
    const first = atShared();
    const next = again(first.game.cash);
    expect(next.ui.stage()).toBe('shared');
    expect(next.ui.inVan()).toBe(true);
    expect(next.ui.running()).toBe(true);
    next.ui.tick(0.1);
    expect(next.game.order).toMatchObject({ id: ORDER_MORE, pay: DELIVERY_PAY });
    expect(next.cards).toHaveLength(0);
    expect(next.game.cash).toBe(first.game.cash);
    expect(counted).toEqual(['opening:begin']);
  });

  it('on the way home, and with the first visit to Home up: the same list again at home, and Otto’s share is paid once', () => {
    const first = atHome();
    const cash = first.game.cash;
    // Home was up and not closed: nothing was paid
    expect(first.record()).toMatchObject({ stage: 'back', earned: 330 });
    expect(first.record().brought).toBeUndefined();
    const list = first.record().board!;
    // (a row marked before the page was loaded again is not kept)
    first.said.act!({ kind: 'tap', id: list.orders[0].id });
    const next = again(cash);
    expect(next.ui.stage()).toBe('back');
    expect(next.ui.arriveLine()).toBe('Drive home: Otto is waiting');
    // the visit starts at the home: Home is there at once, with the same five orders and what the deliveries brought
    next.ui.tick(0.1);
    next.ui.tick(0.1);
    expect(next.cards).toHaveLength(0);
    expect(next.said.homes).toBe(1);
    expect(next.said.home).toMatchObject({ first: true, own: 'Your own deliveries brought $330.' });
    expect(next.said.home!.rows.map((r) => r.id)).toEqual(list.orders.map((o) => o.id));
    expect(next.said.home!.rows.every((r) => r.mark === '')).toBe(true);
    expect(next.record().board).toEqual(list);
    expect(next.game.cash).toBe(cash);
    next.said.act!({ kind: 'skip' });
    expect(next.game.cash).toBe(cash + OTTO_BRINGS);
    expect(next.record()).toMatchObject({ stage: 'done', brought: true });
    // and the page loaded once more: the opening is over, nothing is paid again, at home or from the button
    const third = screen({ cash: next.game.cash });
    expect(third.ui.wanted(third.visit)).toBe(false);
    third.ui.tick(1);
    expect(third.cards).toHaveLength(0);
    expect(third.said.home).toBeNull();
    third.ui.tapHome();
    expect(third.said.home).toMatchObject({ first: false, atHome: true });
    // (his delivery of the opening stays the first of his first day)
    expect(third.said.home!.otto).toMatchObject({ line: 'ready', says: 'Ready. Which one is mine?', today: 'Today: 1 delivery · $96 for you', bar: null, act: null });
    third.said.act!({ kind: 'skip' });
    expect(third.game.cash).toBe(cash + OTTO_BRINGS);
    expect(third.game.toasts).toEqual([]);
    // a record that says he was paid, on the way home (it cannot be written so, but it is read so): not paid again
    store.kept.set(KEY, JSON.stringify({ ...next.record(), stage: 'back' }));
    const fourth = again(third.game.cash);
    fourth.ui.tick(0.1);
    fourth.ui.tick(0.1);
    fourth.said.act!({ kind: 'skip' });
    expect(fourth.game.cash).toBe(cash + OTTO_BRINGS);
    expect(fourth.game.toasts).not.toContain('Otto delivered: +$96');
    expect(fourth.record().stage).toBe('done');
  });

  it('after the opening: the player’s order on board is open again, Otto’s clock goes on from where it was written, and what he is owed is paid once', () => {
    const first = atHome();
    const rows = first.said.home!.rows;
    first.said.act!({ kind: 'tap', id: rows[0].id });
    first.said.act!({ kind: 'tap', id: rows[1].id });
    first.said.act!({ kind: 'tap', id: rows[1].id });
    first.said.act!({ kind: 'go' });
    const cash = first.game.cash;
    first.ui.tick(0.1);
    first.take();
    first.ui.tick(20);
    const whole = ottoTripS(first.record().board!.orders[0].km);
    expect(JSON.parse(store.kept.get(KEY)!).board.out.left).toBeCloseTo(whole - 20.1, 6);
    // the page is loaded again with the player's order on board and Otto out
    const next = screen({ cash });
    expect(next.ui.wanted(next.visit)).toBe(false);
    next.ui.tick(0.1);
    expect(next.game.orders).toHaveLength(0);
    expect(next.record().board!.orders.slice(0, 2).map((o) => o.at)).toEqual(['otto', 'open']);
    expect(next.record().board!.own).toEqual({ n: 0, sum: 0 });
    next.ui.tick(whole - 22);
    expect(next.record().board!.out).toBeDefined();
    expect(next.ui.homeButton()).toEqual({ show: true, badge: 0 });
    next.ui.tick(3);
    const sum = share(next.record().board!.orders[0].pay);
    expect(next.record().board).toMatchObject({ owed: { n: 1, sum }, ottoSum: OTTO_BRINGS + sum, ottoN: 2 });
    expect(next.record().board!.out).toBeUndefined();
    expect(next.ui.homeButton()).toEqual({ show: true, badge: 1 });
    expect(next.game.cash).toBe(cash);
    expect(next.game.toasts).toEqual([]);
    // loaded again with his report waiting: kept, and paid as Home is closed at home, once
    const third = screen({ cash });
    third.ui.wanted(third.visit);
    third.ui.tick(1);
    expect(third.ui.homeButton()).toEqual({ show: true, badge: 1 });
    expect(third.game.cash).toBe(cash);
    third.ui.tapHome();
    expect(third.said.home!.otto).toEqual({ name: 'Otto', line: 'back', says: `Delivered. $${sum} for you. Which one next?`, today: `Today: 2 deliveries · $${sum + OTTO_BRINGS} for you`, bar: null, act: null });
    expect(third.game.cash).toBe(cash);
    third.said.act!({ kind: 'skip' });
    expect(third.game.cash).toBe(cash + sum);
    expect(third.game.toasts).toEqual([`Otto delivered: +$${sum}`]);
    const fourth = screen({ cash: third.game.cash });
    fourth.ui.wanted(fourth.visit);
    fourth.ui.tapHome();
    fourth.said.act!({ kind: 'skip' });
    expect(fourth.game.cash).toBe(cash + sum);
    expect(fourth.game.toasts).toEqual([]);
    expect(counted.filter((w) => w === 'opening:done')).toHaveLength(1);
  });

  it('when it is done: the opening is not for this browser again, and the tour is kept away', () => {
    const first = atHome();
    first.said.act!({ kind: 'skip' });
    expect(first.record().stage).toBe('done');
    const next = screen({ cash: first.game.cash });
    expect(next.ui.wanted(next.visit)).toBe(false);
    expect(next.ui.running()).toBe(false);
    expect(next.ui.begun()).toBe(true);
    // the visit is Home's: it begins in open play (`main.ts`), not with a run of three
    expect(next.ui.homeVisit()).toBe(true);
    expect(first.ui.homeVisit()).toBe(true);
    const run = screen();
    run.ui.wanted({ ...run.visit, sent: true });
    expect(run.ui.homeVisit()).toBe(false);
    expect(screen({ trial: { on: false, again: false } }).ui.homeVisit()).toBe(false);
    expect(next.ui.begin()).toBe(false);
    next.ui.tick(1);
    expect(next.cards).toHaveLength(0);
    // (the visit starts at the home: Home does not come up unasked there)
    expect(next.said.home).toBeNull();
    expect(next.game.orders).toHaveLength(0);
    expect(next.game.lawOff).toBe(false);
    expect(next.ui.repairDue()).toBe(false);
  });
});

describe('with the switch off, the later stages', () => {
  it('are not reached from any kept stage: no order, no card, no repair, no count', () => {
    for (const stage of ['delivery', 'pump', 'offer', 'shared', 'back', 'done'] as const) {
      store = storage();
      vi.stubGlobal('localStorage', store);
      const places = Object.fromEntries(PLACES.map((k, i) => [k, { lon: 0.15 * i, lat: 0 }]));
      store.kept.set(KEY, JSON.stringify({ ...fresh(), stage, places, rent: true }));
      store.touched.length = 0;
      const { ui, game, cards, visit } = screen({ trial: { on: false, again: false } });
      game.seat(game.place('van', 2, 4, 0));
      game.pump = true;
      expect(ui.wanted(visit)).toBe(false);
      expect(ui.begin()).toBe(false);
      ui.tick(1);
      for (const f of game.events) f({ kind: 'delivered', order: ORDER });
      expect(ui.repairDue()).toBe(false);
      expect(ui.repaired()).toBe(false);
      expect(game.events).toHaveLength(0);
      expect(game.orders).toHaveLength(0);
      expect(game.car!.hp).toBe(100);
      expect(game.car!.dent).toBe(1);
      expect(cards).toHaveLength(0);
      expect(counted).toEqual([]);
      expect(store.touched).not.toContain(KEY);
    }
  });
});

describe('the words', () => {
  /** the table of `docs/opening-lines.md`: beat → [English, Deutsch, Português] */
  const table = new Map<string, string[]>(
    (linesPage as string)
      .split('\n')
      .filter((l) => l.startsWith('| ') && !l.startsWith('| ---') && !l.startsWith('| Beat'))
      .map((l) => l.split('|').slice(1, -1).map((c) => c.trim()))
      .map(([beat, ...lines]): [string, string[]] => [beat, lines]),
  );
  const BEATS: Array<[string, 'openingGoal' | 'openingLawyerSays' | 'openingBankSays' | 'openingDebt' | 'openingOttoGate' | 'openingOttoDelivery' | 'openingCompanyNone' | 'openingCustomerSays'
    | 'openingBreakdown' | 'openingPumpSays' | 'openingOttoComeHome' | 'openingOttoGive' | 'openingGiveOtto' | 'openingOttoGiven' | 'openingOttoNo' | 'openingOttoAfterNo' | 'openingOttoGiveAgain']> = [
    ['4 · The customer', 'openingCustomerSays'],
    ['4 · The van breaks down', 'openingBreakdown'],
    ['5 · The pump, the free repair', 'openingPumpSays'],
    ['5 · Otto at the pump', 'openingOttoComeHome'],
    ['6 · Otto\'s offer, at home', 'openingOttoGive'],
    ['Otto\'s offer, the button on his card', 'openingGiveOtto'],
    ['Given one', 'openingOttoGiven'],
    ['No', 'openingOttoNo'],
    ['After a no', 'openingOttoAfterNo'],
    ['Otto asks again', 'openingOttoGiveAgain'],
    ['Start, the goal', 'openingGoal'],
    ['1 · The lawyer', 'openingLawyerSays'],
    ['2 · The bank', 'openingBankSays'],
    ['2 · Under the cash', 'openingDebt'],
    ['3 · Otto at the gate', 'openingOttoGate'],
    ['3 · Otto gives the delivery', 'openingOttoDelivery'],
    ['The company\'s name, none saved', 'openingCompanyNone'],
  ];

  it('are the lines of the lines page, as written, in all three languages', () => {
    for (const [beat, key] of BEATS) {
      const lines = table.get(beat);
      expect(lines, beat).toHaveLength(3);
      expect(en[key]).toBe(lines![0]);
      expect(de[key]).toBe(lines![1]);
      expect(pt[key]).toBe(lines![2]);
    }
  });

  it('the speakers, the tasks and the company with a name are there in all three', () => {
    for (const t of [en, de, pt]) {
      for (const k of ['openingLawyer', 'openingBank', 'openingToBank', 'openingToHome', 'openingCustomer', 'openingToPump'] as const) expect(t[k].length).toBeGreaterThan(5);
      expect(t.openingCompany('Ada')).toContain('Ada');
    }
    expect(en.openingCompany('Ada')).toBe('Ada Haulage');
    expect(de.openingCompany('Ada')).toBe('Spedition Ada');
    expect(pt.openingCompany('Ada')).toBe('Transportadora Ada');
  });

  it('the customer who says “Obrigado” is a man in Portuguese: the speaker agrees with the line as written', () => {
    expect(pt.openingCustomerSays.endsWith('Obrigado.')).toBe(true);
    expect(pt.openingCustomer).toBe('O cliente');
  });

  it('the opening’s orders are called a delivery in the task line, not by the game’s name for a supply run; no clock is shown for the one whose clock is held', () => {
    expect([en.openingDelivery, de.openingDelivery, pt.openingDelivery]).toEqual(['The delivery', 'Die Lieferung', 'A entrega']);
    const { ui } = atDelivery();
    expect(ui.orderName(ORDER)).toBe('The delivery');
    expect(ui.orderName(ORDER_MORE)).toBe('The delivery');
    expect(ui.orderName('d3')).toBeNull();
    expect(ui.held(ORDER)).toBe(true);
    expect(ui.held(ORDER_MORE)).toBe(false);
    const off = screen({ trial: { on: false, again: false } });
    expect(off.ui.orderName(ORDER)).toBeNull();
    expect(off.ui.held(ORDER)).toBe(false);
  });

  it('every stage counted is a word the database is to list', () => {
    for (const w of ['begin', 'lawyer', 'bank', 'home', 'home-u3', 'home-3to5', 'home-5to8', 'home-over8', 'delivered', 'pump', 'repaired', 'done', 'limp', 'wrecked']) expect(OPENING).toContain(w);
  });
});

/**
 * The painted look (Part B of docs/opening-home.md; the study the owner approved on 23 December 2026: "Yes that
 * s good let s go with this. Menu looks good too"). The class only says which painting a card gets; the
 * stylesheet and the browser check (`tools/opening-test.mjs`) do the rest.
 */
describe('the painted look of the opening’s cards', () => {
  it('each card says which painting it gets, one for each card and in their order; Otto’s line at the pump is the pump’s, and his offer at home is no card', () => {
    const { cards, said } = atOffer();
    // the lawyer, the bank, Otto at the gate twice, the customer, the breakdown, the pump man, Otto's line at the pump
    expect(said.looks).toEqual(['lawyer', 'bank', 'gate', 'gate', 'customer', 'breakdown', 'free', 'offer']);
    // his offer is in Home: neither it nor its answers are cards
    said.act!({ kind: 'skip' });
    expect(cards).toHaveLength(0);
    expect(said.looks).toHaveLength(8);
  });

  it('the breakdown’s label is the van’s, in all three languages, as the lines page has it', () => {
    const row = (linesPage as string).split('\n').find((l) => l.startsWith('| 4 · The van breaks down, the label |'))!.split('|').slice(2, 5).map((c) => c.trim());
    expect([en.openingVan, de.openingVan, pt.openingVan]).toEqual(row);
    expect(row).toEqual(["Your uncle's van", 'Onkels Transporter', 'A van do seu tio']);
  });
});

describe("Otto's delivery after a yes is worth more than the rent given up", () => {
  it('brings more than today’s rent, and the amounts are the ones written down', async () => {
    const { OTTO_BRINGS, OTTO_RENT, DEBT } = await import('../src/game/opening');
    expect(OTTO_BRINGS).toBeGreaterThan(OTTO_RENT);
    expect([DEBT, OTTO_RENT, OTTO_BRINGS]).toEqual([750, 72, 96]);
  });
  it('the end at home is said in all three languages, as the lines page has it: the way home, the player’s own, Otto’s share, and every line of Home', () => {
    const table = new Map<string, string[]>(
      (linesPage as string).split('\n').filter((l) => l.startsWith('| ')).map((l) => l.split('|').slice(1, -1).map((c) => c.trim())).map(([beat, ...lines]): [string, string[]] => [beat, lines]),
    );
    const langs = [['en', en], ['de', de], ['pt', pt]] as const;
    // (the page writes a plain space where the game's money has one that does not break)
    const money = (n: number, l: 'en' | 'de' | 'pt') => moneyOf(n, l).replace(/\u00a0/g, ' ');
    langs.forEach(([l, t], i) => {
      const row = (beat: string): string => {
        expect(table.has(beat), beat).toBe(true);
        return table.get(beat)![i];
      };
      expect(t.openingBackHome).toBe(row('After the shared delivery, the task'));
      expect(t.openingYouEarned(money(330, l))).toBe(row('Home · the player\'s own deliveries'));
      // his share is said as a delivery in all three (the game's line for a driver's trip is "Otto · +US$ 96" in Portuguese)
      expect(t.openingOttoPaid(money(OTTO_BRINGS, l))).toBe(row("Home · as Otto's share is paid"));
      // the yes names no sum any more: his delivery is reported and paid at home
      expect(t.openingOttoGiven).not.toMatch(/\d/);
      // the card at the pump and its two buttons are gone from the game: the offer is made in Home (25 December)
      for (const k of ['openingOttoOffer', 'openingOttoYes', 'openingOttoAfterYes', 'openingOttoAgain']) expect(k in t, k).toBe(false);
      expect(t.openingOttoTaxi).toBe(row('Home · Otto is out, the taxi (once a game)'));
      expect(t.openingTaxi).toBe(row("Home · the taxi's button on Otto's card"));
      expect('openingOttoBrings' in t).toBe(false);
      // the closing card's own lines are not shown since the first visit to Home, and are gone from the game
      for (const k of ['openingOttoReport', 'openingOrdersOpen', 'openingOrdersNone', 'openingNext']) expect(k in t, k).toBe(false);
      // Home, drafted 24 December
      expect(t.openingHome).toBe(row('Home · the title'));
      expect(t.openingHomeSub).toBe(row('Home · under the title'));
      expect(t.openingOttoFirst(money(OTTO_BRINGS, l), money(OTTO_RENT, l))).toBe(row('Home · Otto, the first visit'));
      expect(t.openingOttoBack(money(96, l))).toBe(row('Home · Otto reports a delivery'));
      // (how long he is still out: the page writes a plain space between the number and its unit)
      expect(t.openingOttoOut(4).replace(/\u00a0/g, ' ')).toBe(row('Home · Otto is out'));
      expect(t.openingOutRow(4).replace(/\u00a0/g, ' ')).toBe(row('Home · the row Otto is out on'));
      // the owner's answers of 24 December: the free repair's card, the cash row
      expect(t.openingRepair).toBe(row('The free repair, the title'));
      expect(t.openingRepairFree).toBe(row('The free repair, the button'));
      expect(t.openingThirdLeft).toBe(row("The free repair, the van's condition"));
      expect(t.openingCash).toBe(row('Home · the cash row'));
      expect(t.openingOttoOff).toBe(row('Home · Otto is off for the day'));
      expect(t.openingOttoReady).toBe(row('Home · Otto is free'));
      expect(t.openingOttoAway).toBe(row('Home · Otto is back, the player is not'));
      expect(t.openingOttoNewDay(5, 6)).toBe(row('Home · a day completed'));
      expect(t.openingOttoFull(10)).toBe(row('Home · a day of ten completed'));
      expect('openingOttoLimit' in t).toBe(false);
      expect(t.openingOttoBrought(money(78, l))).toBe(row('Home · a day completed, Otto still has one to report'));
      expect(t.openingPickBusy).toBe(row('Home · a job of another kind is on board'));
      expect(t.openingOrderRow('610 m')).toBe(row('Home · a row'));
      expect(t.openingAtPump).toBe(row("Otto's offer at the pump, the label"));
      expect(t.openingPrice).toBe(row('The free repair, the price'));
      expect(t.openingOnHouse).toBe(row('The free repair, in place of the price'));
      expect(t.openingOttoToday(1, money(96, l))).toBe(row('Home · Otto\'s day, one delivery'));
      expect(t.openingOttoToday(2, money(192, l))).toBe(row('Home · Otto\'s day, more'));
      expect(t.openingOrders(3, 5)).toBe(row('Home · the orders'));
      expect(t.openingOrdersNoneToday).toBe(row('Home · no orders'));
      expect(t.openingOwn(money(214, l))).toBe(row('Home · the player\'s result'));
      expect(t.openingPickOtto).toBe(row('Home · the first tap'));
      expect(t.openingPickYou).toBe(row('Home · the second tap'));
      expect(t.openingForOtto(money(96, l), money(64, l))).toBe(row('Home · a row for Otto'));
      expect(t.openingForYou).toBe(row('Home · a row for the player'));
      expect(t.openingDrive).toBe(row('Home · the yellow button'));
      expect(t.openingSendOtto).toBe(row('Home · the yellow button, Otto alone'));
      expect(t.openingJustDrive).toBe(row('Home · the second button'));
      expect(t.openingWayHome).toBe(row('Home · away from home, the yellow button'));
      expect(t.openingBackToDriving).toBe(row('Home · away from home, the second button'));
    });
  });

});

/**
 * The first visit to Home and the loop after it (`docs/opening-home.md`). The owner, 24 December 2026: "Now we
 * need to either do the next run (already possible) or look into the Homebase see Otto s card and address tasks
 * ... starting with maybe the one we already delegated we could use that as a set up example." The rules below
 * are rules of the trial, built so that the loop can be played, not decisions for the live game.
 */
describe('Home: the rules of the list', () => {
  const order = (n: number, over: Partial<BoardOrder> = {}): BoardOrder => ({ id: `${ORDER_LIST}1-${n}`, drop: { lon: 0.1 * n, lat: 0.2 }, km: 0.6, pay: 160, at: 'open', ...over });
  const board = (over: Partial<Board> = {}): Board => ({ ...firstBoard([1, 2, 3, 4, 5].map((n) => order(n))), demand: DEMAND_START, ...over });
  const done = (r: OpeningRecord = fresh()): OpeningRecord => ({ ...r, stage: 'done', otto: true, brought: true, visited: true });

  it('the numbers: five in a full list, ten at most, three addresses at once and five a day for Otto, four in the first list, and Otto’s share is the 60% a driver leaves', () => {
    expect([DEMAND_START, DEMAND_MAX, OTTO_DAY, OTTO_HOLD, FIRST_LIST]).toEqual([5, 10, 5, 3, 4]);
    expect(WAGE).toBe(0.4);
    expect(share(160)).toBe(96);
    expect(share(orderPay(0.6))).toBe(OTTO_BRINGS);
    // "One alone is worth the rent": the nearest order's share is not under the rent given up
    expect(share(orderPay(ORDER_KM[0]))).toBeGreaterThanOrEqual(OTTO_RENT);
    expect(HOME_AWAY_M).toBeGreaterThan(HOME_NEAR_M);
  });

  it('a day’s list: as many as asked for, each inside the square and far enough to be worth the rent, no two at one spot, named for the game’s own orders', () => {
    const w = town();
    const list = makeOrders(w, { x: 2, y: 0 }, 1, 5, dice());
    expect(list).toHaveLength(5);
    expect(list.map((o) => o.id)).toEqual(['opening-d1-1', 'opening-d1-2', 'opening-d1-3', 'opening-d1-4', 'opening-d1-5']);
    const spots = list.map((o) => w.proj.toLocal(o.drop.lon, o.drop.lat));
    list.forEach((o, i) => {
      const [x, y] = spots[i];
      expect(Math.max(Math.abs(x), Math.abs(y))).toBeLessThanOrEqual(w.half - EDGE_M);
      expect(o.km).toBeCloseTo(Math.hypot(x - 2, y) / 1000, 2);
      expect(o.km).toBeGreaterThanOrEqual(ORDER_KM[0]);
      expect(o.km).toBeLessThanOrEqual(ORDER_KM[1]);
      expect(o.pay).toBe(orderPay(o.km));
      expect(o.pay).toBeGreaterThanOrEqual(120);
      expect(share(o.pay)).toBeGreaterThanOrEqual(OTTO_RENT);
      expect(o.at).toBe('open');
      for (let j = 0; j < i; j++) expect(Math.hypot(x - spots[j][0], y - spots[j][1])).toBeGreaterThanOrEqual(80);
    });
    // ten on the longest day, and never more than ten
    expect(makeOrders(w, { x: 2, y: 0 }, 6, 10, dice(3))).toHaveLength(10);
    expect(makeOrders(w, { x: 2, y: 0 }, 6, 14, dice(3))).toHaveLength(10);
    expect(makeOrders(w, { x: 2, y: 0 }, 6, 10, dice(3)).every((o) => o.id.startsWith('opening-d6-'))).toBe(true);
    // thin streets: as many as they yield, or none
    const lane = town({ roads: new RoadNet([{ kind: 'minor', pts: [[-60, 0], [60, 0]], widthM: 6, bridge: false }] as ConstructorParameters<typeof RoadNet>[0], 750) });
    expect(makeOrders(lane, { x: 0, y: 0 }, 1, 5, dice())).toEqual([]);
  });

  it('is kept with the record and read back; a board that cannot be read is dropped alone; the player’s order on board reads as open', () => {
    const b = assign(board({ owed: { n: 1, sum: 96 }, own: { n: 2, sum: 400 }, ottoDay: 2, ottoSum: 96 }), `${ORDER_LIST}1-1`, null);
    const r = { ...done(), board: b };
    storeRecord(r);
    expect([...store.kept.keys()]).toEqual([KEY]);
    // (with Otto out, the moment of the writing goes with his clock)
    expect(loadRecord()).toEqual({ ...r, board: { ...b, out: { ...b.out, at: NOW } } });
    expect(b.out).toEqual({ ids: [`${ORDER_LIST}1-1`], left: ottoTripS(0.6), whole: ottoTripS(0.6) });
    // an order of the player's is open again after a page loaded again: the game keeps none
    const mine = assign(board(), `${ORDER_LIST}1-1`, `${ORDER_LIST}1-2`);
    expect(mine.orders[1].at).toBe('mine');
    expect(readBoard(JSON.parse(JSON.stringify(mine)))!.orders.map((o) => o.at)).toEqual(['otto', 'open', 'open', 'open', 'open']);
    // damaged in any part: the board goes, the rest of the record stands
    const rest = { ...done(), earned: 330 };
    for (const bad of [
      'x', 7, [], { ...b, orders: 'none' }, { ...b, day: 0 }, { ...b, demand: 11 }, { ...b, demand: 'five' }, { ...b, owed: null }, { ...b, own: { n: 1 } }, { ...b, ottoDay: -1 }, { ...b, ottoSum: 'x' },
      { ...b, orders: [...b.orders, { ...order(6), drop: { lon: 'a', lat: 1 } }] }, { ...b, orders: [...b.orders, order(2)] }, { ...b, orders: [...b.orders, order(7, { at: 'lost' as 'open' })] },
      { ...b, orders: [...b.orders, order(8, { at: 'done' })] }, { ...b, orders: [...b.orders, order(9, { id: 'd9' })] }, { ...b, orders: [...b.orders, order(9, { pay: -1 })] },
      // Otto out on no order of his, on another one than his, or his order with nobody out
      { ...b, out: { id: `${ORDER_LIST}1-3`, left: 10 } }, { ...b, out: undefined }, { ...board(), out: { id: `${ORDER_LIST}1-1`, left: 10 } }, { ...b, out: { id: `${ORDER_LIST}1-1`, left: 'soon' } },
      { ...b, orders: Array.from({ length: 11 }, (_, i) => order(i + 1)), out: undefined },
    ]) {
      expect(readBoard(bad), JSON.stringify(bad).slice(0, 80)).toBeNull();
      expect(readRecord(JSON.stringify({ ...rest, board: bad }))).toEqual(rest);
    }
    // a clock that reads longer than a delivery takes is a delivery's time at most
    expect(readBoard({ ...b, out: { id: `${ORDER_LIST}1-1`, left: 9999 } })!.out!.left).toBe(ottoTripS(0.6));
    // and a record kept before the board existed has none
    expect(readRecord(JSON.stringify(rest)).board).toBeUndefined();
  });

  it('“Drive” gives one to Otto and one to the player; more for Otto while he is out, a sixth on a day, and an order that is not open are refused', () => {
    const b = board();
    const [a1, a2, a3] = b.orders.map((o) => o.id);
    const both = assign(b, a1, a2);
    expect(both.orders.map((o) => o.at)).toEqual(['otto', 'mine', 'open', 'open', 'open']);
    expect(both.out).toEqual({ ids: [a1], left: ottoTripS(0.6), whole: ottoTripS(0.6) });
    expect(both.ottoDay).toBe(1);
    expect(ottoFree(both)).toBe(false);
    // Otto alone, the player alone
    expect(assign(b, a1, null).orders.map((o) => o.at)).toEqual(['otto', 'open', 'open', 'open', 'open']);
    const alone = assign(b, null, a2);
    expect(alone.orders.map((o) => o.at)).toEqual(['open', 'mine', 'open', 'open', 'open']);
    expect(alone.out).toBeUndefined();
    expect(alone.ottoDay).toBe(0);
    // refused, the board as it was
    expect(assign(both, a3, null)).toBe(both);
    expect(assign(both, null, a3)).toBe(both);
    expect(assign(both, null, a1)).toBe(both);
    expect(assign(b, a1, a1)).toBe(b);
    expect(assign(b, [a1, a1], null)).toBe(b);
    expect(assign(b, null, null)).toBe(b);
    expect(assign(b, [], null)).toBe(b);
    expect(assign(b, 'opening-d1-9', null)).toBe(b);
    const full = board({ ottoDay: OTTO_DAY });
    expect(ottoFree(full)).toBe(false);
    expect(assign(full, a1, null)).toBe(full);
    expect(assign(board({ ottoDay: OTTO_DAY - 1 }), a1, null).ottoDay).toBe(OTTO_DAY);
  });

  it('Otto’s delivery runs down with the time given it, finishes once and is owed once; nothing runs without one', () => {
    const b = assign(board({ orders: [order(1, { pay: 200 }), order(2)] }), `${ORDER_LIST}1-1`, null);
    let t = ottoTick(b, 20);
    expect(t.out).toEqual({ ids: [`${ORDER_LIST}1-1`], left: ottoTripS(0.6) - 20, whole: ottoTripS(0.6) });
    expect(t.owed).toEqual({ n: 0, sum: 0 });
    expect(ottoTick(b, 0)).toBe(b);
    t = ottoTick(t, ottoTripS(0.6) - 20);
    expect(t.out).toBeUndefined();
    expect('out' in t).toBe(false);
    expect(t.orders[0]).toMatchObject({ at: 'done', by: 'otto' });
    expect(t.owed).toEqual({ n: 1, sum: 120 });
    expect(t.ottoSum).toBe(120);
    expect(t.ottoN).toBe(1);
    expect(ottoTick(t, 500)).toBe(t);
    expect(ottoFree(t)).toBe(true);
    // a second one adds to what is owed
    t = ottoTick(assign(t, `${ORDER_LIST}1-2`, null), TRIP_MAX);
    expect(t.owed).toEqual({ n: 2, sum: 216 });
    expect(t.ottoDay).toBe(2);
    expect(dayOver(t)).toBe(true);
  });

  it('the player’s order: delivered, it is done and what the game paid is their own; lost, it is open again and nothing else', () => {
    const b = assign(board(), null, `${ORDER_LIST}1-2`);
    const d = mineDelivered(b, `${ORDER_LIST}1-2`, 214);
    expect(d.orders[1]).toMatchObject({ at: 'done', by: 'me' });
    expect(d.own).toEqual({ n: 1, sum: 214 });
    expect(mineDelivered(d, `${ORDER_LIST}1-2`, 214)).toBe(d);
    expect(mineDelivered(b, `${ORDER_LIST}1-3`, 214)).toBe(b);
    const l = mineLost(b, `${ORDER_LIST}1-2`);
    expect(l.orders.map((o) => o.at)).toEqual(['open', 'open', 'open', 'open', 'open']);
    expect(l.own).toEqual({ n: 0, sum: 0 });
    expect(mineLost(l, `${ORDER_LIST}1-2`)).toBe(l);
  });

  it('closing Home at home pays Otto’s first delivery once and what he is owed once', () => {
    const first = settle({ ...fresh(), stage: 'back', otto: true, board: board() });
    expect(first.pay).toBe(OTTO_BRINGS);
    expect(first.record.brought).toBe(true);
    expect(settle(first.record).pay).toBe(0);
    const owing = { ...done(), board: board({ owed: { n: 2, sum: 216 }, own: { n: 1, sum: 214 }, ottoSum: 216 }) };
    const paid = settle(owing);
    expect(paid.pay).toBe(216);
    expect(paid.record.board).toMatchObject({ owed: { n: 0, sum: 0 }, own: { n: 0, sum: 0 }, ottoSum: 216 });
    expect(settle(paid.record).pay).toBe(0);
    // a record with no board yet (kept before Home existed)
    expect(settle({ ...fresh(), stage: 'back', otto: true })).toEqual({ pay: OTTO_BRINGS, same: false, record: { ...fresh(), stage: 'back', otto: true, brought: true, visited: true } });
    // and one that never said yes to him (a build before the end at home could end so): nothing of his to pay
    expect(settle({ ...fresh(), stage: 'done' }).pay).toBe(0);
  });

  it('a day is one list: every order delivered ends it, and the next asks for one more, five to ten and no further; an unfinished list is no day over', () => {
    const all = (b: Board): Board => ({ ...b, orders: b.orders.map((o) => ({ ...o, at: 'done' as const, by: 'me' as const })) });
    expect(dayOver(board())).toBe(false);
    expect(dayOver({ ...all(board()), orders: [...all(board()).orders.slice(1), order(1)] })).toBe(false);
    expect(dayOver(all(board()))).toBe(true);
    // a list of none is no day
    expect(dayOver(board({ orders: [] }))).toBe(false);
    let b = board({ owed: { n: 1, sum: 96 }, own: { n: 4, sum: 800 }, ottoDay: 1, ottoSum: 96 });
    const asked: number[] = [b.demand];
    for (let i = 0; i < 8; i++) {
      b = nextDay(all(b), Array.from({ length: demandAfter(b.demand) }, (_, n) => order(n + 1)));
      asked.push(b.demand);
    }
    expect(asked).toEqual([5, 6, 7, 8, 9, 10, 10, 10, 10]);
    expect(b.day).toBe(9);
    expect(b).toMatchObject({ owed: { n: 1, sum: 96 }, own: { n: 4, sum: 800 }, ottoDay: 1, ottoSum: 96 });
    expect(b.orders.every((o) => o.at === 'open')).toBe(true);
  });

  it('the taps: Otto’s first, as many as he has room for, then the player’s; a row of Otto’s tapped again becomes the player’s, then loses its mark; while Otto is out or at his limit the one tap is the player’s', () => {
    const b = board();
    const [a1, a2, a3, a4, a5] = b.orders.map((o) => o.id);
    const none = noPicks();
    expect(stepOf(b, none)).toBe('otto');
    let p = tap(b, none, a1);
    expect(p).toEqual({ otto: [a1], me: null });
    expect(stepOf(b, p)).toBe('otto');
    p = tap(b, tap(b, p, a2), a3);
    expect(p).toEqual({ otto: [a1, a2, a3], me: null });
    expect(stepOf(b, p)).toBe('you');
    p = tap(b, p, a4);
    expect(p).toEqual({ otto: [a1, a2, a3], me: a4 });
    expect(stepOf(b, p)).toBeNull();
    expect(tap(b, p, a5)).toBe(p);
    expect(tap(b, p, a4)).toEqual({ otto: [a1, a2, a3], me: null });
    expect(tap(b, p, a1)).toEqual({ otto: [a2, a3], me: a4 });
    expect(tap(b, { otto: [a1], me: null }, a1)).toEqual({ otto: [], me: a1 });
    expect(tap(b, { otto: [], me: a1 }, a1)).toEqual({ otto: [], me: null });
    expect(tap(b, { otto: [a1], me: null }, a1, true)).toEqual({ otto: [], me: null });
    const out = assign(b, a1, null);
    expect(stepOf(out, none)).toBe('you');
    expect(tap(out, none, a1)).toBe(none);
    expect(tap(out, none, a2)).toEqual({ otto: [], me: a2 });
    expect(stepOf(board({ ottoDay: OTTO_DAY }), none)).toBe('you');
    const one = board({ orders: board().orders.slice(0, 1) });
    expect(stepOf(one, { otto: [one.orders[0].id], me: null })).toBeNull();
    expect(tap(one, { otto: [one.orders[0].id], me: null }, one.orders[0].id)).toEqual({ otto: [], me: one.orders[0].id });
    const two = board({ ottoDay: 3 });
    expect(ottoRoom(two)).toBe(2);
    expect(tap(two, tap(two, tap(two, none, a1), a2), a3)).toEqual({ otto: [a1, a2], me: a3 });
  });

  it('what Home shows: the example on the first visit; later Otto’s report, his day, the player’s result, the orders not yet delivered; away from home nothing to tap', () => {
    const day1 = (over: Partial<Board> = {}): Board => board({ ottoN: 1, ottoSum: OTTO_BRINGS, ...over });
    const first = homeView({ ...fresh(), stage: 'back', otto: true, earned: 330, board: day1() }, true);
    expect(first).toMatchObject({ first: true, atHome: true, today: { n: 1, sum: OTTO_BRINGS }, open: 5, of: 5, own: { kind: 'earned', sum: 330 }, step: 'otto', go: { kind: 'drive', on: false }, skip: 'just' });
    expect(first.otto).toMatchObject({ line: 'first', sum: OTTO_BRINGS, rent: OTTO_RENT });
    expect(first.rows.map((r) => [r.pay, r.share, r.mark, r.can])).toEqual(Array(5).fill([160, 96, null, true]));

    const out = { ...done(), board: assign(day1(), `${ORDER_LIST}1-1`, null) };
    const o = homeView(out, true);
    // (his delivery of the opening is the first of his first day; the order he is out on is not open)
    expect(o).toMatchObject({ first: false, today: { n: 1, sum: OTTO_BRINGS }, open: 4, own: null, step: 'you' });
    expect(o.otto.line).toBe('out');
    expect(o.rows[0]).toMatchObject({ mark: 'out', can: false });
    expect(homeView(out, true, { otto: [], me: `${ORDER_LIST}1-2` }).go).toEqual({ kind: 'drive', on: true });
    // the order the player has on board says so and does not answer
    expect(homeView({ ...done(), board: assign(day1(), null, `${ORDER_LIST}1-2`) }, true).rows[1]).toMatchObject({ mark: 'you', can: false });

    const back = { ...done(), board: mineDelivered(assign(ottoTick(out.board, TRIP_MAX), null, `${ORDER_LIST}1-2`), `${ORDER_LIST}1-2`, 214) };
    const b = homeView(back, true);
    expect(b).toMatchObject({ today: { n: 2, sum: 192 }, open: 3, of: 5, own: { kind: 'own', sum: 214 }, step: 'otto' });
    expect(b.otto).toMatchObject({ line: 'back', sum: 96 });
    expect(b.rows.map((r) => r.id)).toEqual([3, 4, 5].map((n) => `${ORDER_LIST}1-${n}`));
    expect(homeView(back, true, { otto: [`${ORDER_LIST}1-3`], me: null }).go).toEqual({ kind: 'send', on: true });
    // away from home: the same, to read
    const away = homeView(back, false);
    expect(away).toMatchObject({ atHome: false, step: null, go: { kind: 'way', on: true }, skip: 'back', open: 3 });
    expect(away.otto.line).toBe('away');
    expect(away.rows.every((r) => !r.can)).toBe(true);
    expect(homeView(out, false).otto.line).toBe('out');
    expect(homeView({ ...done(), board: day1() }, false).otto.line).toBe('ready');
    // a day just completed; and the day of ten
    expect(homeView({ ...done(), board: nextDay(day1(), [1, 2, 3, 4, 5, 6].map((n) => order(n))) }, true, undefined, 5).otto).toMatchObject({ line: 'newDay', done: 5, next: 6 });
    expect(homeView({ ...done(), board: day1({ demand: 10 }) }, true, undefined, 10).otto).toMatchObject({ line: 'full', done: 10 });
    // Otto is out on the last one: no row to tap, no yellow button
    const last = { ...done(), board: assign(day1({ orders: [order(1)] }), `${ORDER_LIST}1-1`, null) };
    expect(homeView(last, true)).toMatchObject({ step: null, go: null, skip: 'just', open: 0 });
    // no orders in these streets
    expect(homeView({ ...done(), board: day1({ orders: [] }) }, true)).toMatchObject({ open: 0, of: 0, rows: [], go: null, skip: 'just' });
  });
});

describe('Home: the loop after the opening', () => {
  /** the first visit closed with one order for Otto and one for the player; the home's spot, and what the two orders are */
  function driving() {
    const s = atHome();
    const home = { ...s.ui.places()!.home };
    const rows = s.said.home!.rows;
    s.said.act!({ kind: 'tap', id: rows[0].id });
    s.said.act!({ kind: 'tap', id: rows[1].id });
    s.said.act!({ kind: 'tap', id: rows[1].id });
    s.said.act!({ kind: 'go' });
    const [his, mine] = s.record().board!.orders;
    /** the car stood `m` metres from the home, at `v` m/s */
    const at = (m: number, v = 0) => {
      const who = s.game.car ?? s.game.me;
      who.x = home.x + m;
      who.y = home.y;
      s.game.v = v;
    };
    return { ...s, home, his, mine, at };
  }

  it('Otto drives while the player drives, unseen and unpaid on the road; home again shows both results on the same two cards and pays his share there, once', () => {
    const { ui, game, said, record, take, end, his, mine, at, cards } = driving();
    const cash = game.cash;
    const toasts = game.toasts.length;
    ui.tick(0.1);
    take();
    // his clock is the game's own
    ui.tick(ottoTripS(his.km) - 2);
    expect(record().board!.out).toBeDefined();
    expect(ui.homeButton()).toEqual({ show: true, badge: 0 });
    ui.tick(2);
    expect(record().board!.orders[0]).toMatchObject({ at: 'done', by: 'otto' });
    expect(record().board!.out).toBeUndefined();
    expect(record().board!.owed).toEqual({ n: 1, sum: share(his.pay) });
    // nothing is shown or paid on the road: the Home button's badge alone says he is back
    expect(game.cash).toBe(cash);
    expect(game.toasts).toHaveLength(toasts);
    expect(cards).toHaveLength(0);
    expect(ui.homeButton()).toEqual({ show: true, badge: 1 });
    ui.tick(300);
    expect(record().board!.owed).toEqual({ n: 1, sum: share(his.pay) });
    // the player's own, away from the home: the game pays it, the list notes it
    at(400);
    ui.tick(0.1);
    end('delivered', 214);
    expect(record().board!.orders[1]).toMatchObject({ at: 'done', by: 'me' });
    expect(record().board!.own).toEqual({ n: 1, sum: 214 });
    expect(game.cash).toBe(cash + 214);
    // rolling past the home does not open it; stopping there does
    at(5, 6);
    ui.tick(0.1);
    expect(said.home).toBeNull();
    at(5);
    ui.tick(0.1);
    expect(said.homes).toBe(3);
    expect(said.home).toMatchObject({ first: false, atHome: true, heading: 'Orders today · 3 of 5 open', own: 'You delivered: +$214' });
    expect(said.home!.otto).toEqual({ name: 'Otto', line: 'back', says: `Delivered. $${share(his.pay)} for you. Which one next?`, today: `Today: 2 deliveries · $${share(his.pay) + OTTO_BRINGS} for you`, bar: null, act: null });
    expect(said.home!.rows).toHaveLength(3);
    expect(said.home!.rows.some((r) => r.id === his.id || r.id === mine.id)).toBe(false);
    expect(said.home!.step.who).toBe('otto');
    // nothing is paid while it is open
    ui.tick(1);
    expect(game.cash).toBe(cash + 214);
    said.act!({ kind: 'skip' });
    expect(game.cash).toBe(cash + 214 + share(his.pay));
    expect(game.toasts.at(-1)).toBe(`Otto delivered: +$${share(his.pay)}`);
    expect(record().board).toMatchObject({ owed: { n: 0, sum: 0 }, own: { n: 0, sum: 0 }, ottoSum: OTTO_BRINGS + share(his.pay) });
    expect(ui.homeButton()).toEqual({ show: true, badge: 0 });
    // standing there it does not open again; nor after a few metres; after forty metres away and back it does
    for (let i = 0; i < 20; i++) ui.tick(1);
    at(HOME_AWAY_M - 5);
    ui.tick(0.1);
    at(0);
    ui.tick(0.1);
    expect(said.homes).toBe(3);
    at(HOME_AWAY_M + 5);
    ui.tick(0.1);
    at(0);
    ui.tick(0.1);
    expect(said.homes).toBe(4);
    // (the home may lie beyond the square's edge, on streets that are loaded all the same: the game loads the
    // next square around the player on their own delivery. Seen in the browser check: Home did not open there)
    said.act!({ kind: 'skip' });
    const world = game.world;
    (game as { world: unknown }).world = { ...world, half: 10 };
    at(HOME_AWAY_M + 5);
    ui.tick(0.1);
    at(0);
    ui.tick(0.1);
    expect(said.homes).toBe(5);
    expect(said.home).toMatchObject({ atHome: true });
    (game as { world: unknown }).world = world;
    // nothing more to report: his day stands, nothing is paid a second time
    expect(said.home!.otto).toMatchObject({ line: 'ready', today: `Today: 2 deliveries · $${share(his.pay) + OTTO_BRINGS} for you` });
    expect(said.home!.own).toBe('');
    const before = game.toasts.length;
    said.act!({ kind: 'skip' });
    expect(game.cash).toBe(cash + 214 + share(his.pay));
    expect(game.toasts).toHaveLength(before);
    expect(counted).toEqual(['opening:done']);
  });

  it('Home does not come up over a job, an order, a card or a menu; and the player’s order lost is open again, with nothing paid and none begun again', () => {
    const { ui, game, said, record, take, end, mine, at } = driving();
    const cash = game.cash;
    ui.tick(0.1);
    take();
    at(100);
    ui.tick(0.1);
    // home with the order still on board: no Home
    at(0);
    ui.tick(0.1);
    expect(said.home).toBeNull();
    const orders = game.orders.length;
    end('late');
    ui.tick(0.1);
    // (the tick that notes the loss; Home may open on it, the car stands at the home with nothing on)
    expect(record().board!.orders[1]).toMatchObject({ id: mine.id, at: 'open' });
    expect(record().board!.own).toEqual({ n: 0, sum: 0 });
    expect(game.orders).toHaveLength(orders);
    expect(game.cash).toBe(cash);
    if (said.home) said.act!({ kind: 'skip' });
    // a station's job on board, a card or a menu up: no Home
    at(100);
    ui.tick(0.1);
    at(0);
    game.job = { left: 60, clock0: 60 };
    ui.tick(0.1);
    expect(said.home).toBeNull();
    game.job = null;
    said.blocked = true;
    ui.tick(0.1);
    expect(said.home).toBeNull();
    ui.tapHome();
    expect(said.home).toBeNull();
    said.blocked = false;
    ui.tick(0.1);
    expect(said.home).not.toBeNull();
    // the lost order is in the list again
    expect(said.home!.rows.map((r) => r.id)).toContain(mine.id);
  });

  it('all of a day’s orders delivered: the next visit at home shows the next day, one order longer, up to ten and no further; an unfinished list stays as it is', () => {
    const { ui, record } = driving();
    /** every order of the list delivered, by hand, as the kept record */
    const finish = () => {
      const r = record();
      store.kept.set(KEY, JSON.stringify({ ...r, board: { ...r.board!, out: undefined, orders: r.board!.orders.map((o) => ({ ...o, at: 'done', by: 'me' })) } }));
    };
    // unfinished: the same list, nothing refilled
    ui.tick(TRIP_MAX + 1);
    // (a page loaded again: the player's order, still on board, is open again)
    const visit = (s: ReturnType<typeof screen>) => {
      expect(s.ui.wanted(s.visit)).toBe(false);
      s.ui.tapHome();
      return s.said.home!;
    };
    let s = screen();
    let h = visit(s);
    expect(h.heading).toBe('Orders today · 4 of 5 open');
    expect(h.rows).toHaveLength(4);
    expect(s.record().board).toMatchObject({ day: 1, demand: 5 });
    s.said.act!({ kind: 'skip' });
    const seen: number[] = [];
    for (let day = 2; day <= 8; day++) {
      finish();
      s = screen();
      h = visit(s);
      seen.push(h.rows.length);
      const was = Math.min(10, day + 3);
      const now = Math.min(10, day + 4);
      expect(s.record().board).toMatchObject({ day, demand: now });
      expect(s.record().board!.orders.every((o) => o.at === 'open' && o.id.startsWith(`opening-d${day}-`))).toBe(true);
      expect(h.heading).toBe(`Orders today · ${now} of ${now} open`);
      expect(h.otto.line).toBe(was === 10 ? 'full' : 'newDay');
      // (the line of a completed day of ten says nothing of what Otto can drive: he may have driven none of them)
      expect(h.otto.says).toBe(was === 10 ? 'All 10 delivered. 10 again today.' : `All ${was} delivered. Word gets around: ${now} orders today.`);
      s.said.act!({ kind: 'skip' });
      // opened again on the same day: the same list, no new day
      s.ui.tapHome();
      expect(s.said.home!.otto.line).toBe('ready');
      expect(s.record().board!.day).toBe(day);
      s.said.act!({ kind: 'skip' });
    }
    expect(seen).toEqual([6, 7, 8, 9, 10, 10, 10]);
    // away from the home a completed day is not turned: the list is made where the home is
    finish();
    s = screen();
    s.ui.wanted(s.visit);
    s.game.me = { x: s.game.me.x + 300, y: s.game.me.y };
    s.ui.tapHome();
    expect(s.said.home).toMatchObject({ atHome: false, heading: 'Orders today · 0 of 10 open' });
    expect(s.record().board!.day).toBe(8);
  });

  it('a browser that finished the opening before Home existed gets its first list at the home; and with the switch off nothing of Home is read, written, shown or made', () => {
    const old = { ...fresh(), stage: 'done' as const, otto: true, brought: true, earned: 330, places: atHome().record().places };
    store = storage();
    vi.stubGlobal('localStorage', store);
    store.kept.set(KEY, JSON.stringify(old));
    const s = screen({ cash: 500 });
    expect(s.ui.wanted(s.visit)).toBe(false);
    s.ui.tick(1);
    expect(s.ui.homeButton()).toEqual({ show: true, badge: 0 });
    expect(s.said.home).toMatchObject({ first: true, atHome: true, heading: 'Orders today · 4 of 4 open', own: 'Your own deliveries brought $330.' });
    expect(s.said.home!.otto).toMatchObject({ line: 'three', says: 'I can remember three addresses. Give me three, one is left for you.', today: '', bar: null, act: null });
    s.said.act!({ kind: 'skip' });
    expect(s.game.cash).toBe(500);
    expect(s.game.toasts).toEqual([]);
    expect(s.record()).toMatchObject({ stage: 'done', brought: true, visited: true });
    expect(counted).toEqual([]);
    // closed once at the home, it is the first visit no longer
    s.ui.tapHome();
    expect(s.said.home).toMatchObject({ first: false });
    expect(s.said.home!.otto.line).toBe('ready');
    s.said.act!({ kind: 'skip' });
    // the same record read on the road before any list exists: the list is made around the home, not "0 of 0 open"
    store.kept.set(KEY, JSON.stringify(old));
    const road = screen({ cash: 500 });
    road.ui.wanted(road.visit);
    road.game.me = { x: road.game.me.x + 120, y: road.game.me.y };
    road.ui.tapHome();
    expect(road.said.home).toMatchObject({ first: true, atHome: false, heading: 'Orders today · 4 of 4 open', none: '' });
    expect(road.said.home!.rows).toHaveLength(4);
    expect(road.said.home!.go).toMatchObject({ kind: 'way' });
    road.said.act!({ kind: 'skip' });
    // (read away from home it is still the first visit: that ends where Home is closed at the home)
    expect(road.record().visited).toBeUndefined();
    store.kept.set(KEY, JSON.stringify(s.record()));

    // the switch off, with that record and its board kept
    store.touched.length = 0;
    const kept = store.kept.get(KEY);
    const off = screen({ trial: { on: false, again: false }, cash: 500 });
    expect(off.ui.wanted(off.visit)).toBe(false);
    expect(off.ui.homeButton()).toBeNull();
    off.ui.tapHome();
    off.ui.tick(60);
    for (const f of off.game.events) f({ kind: 'delivered', order: `${ORDER_LIST}1-1`, cash: 200 });
    expect(off.said.home).toBeNull();
    expect(off.game.held).toBe(false);
    expect(off.ui.orderName(`${ORDER_LIST}1-1`)).toBeNull();
    expect(off.game.cash).toBe(500);
    expect(off.game.orders).toHaveLength(0);
    expect(store.touched).not.toContain(KEY);
    expect(store.kept.get(KEY)).toBe(kept);
    // and a friend's run, a party or a city to guess with the switch on: the button is today's, Home keeps out
    const run = screen({ cash: 500 });
    run.ui.wanted({ ...run.visit, sent: true });
    expect(run.ui.homeButton()).toBeNull();
    run.ui.tapHome();
    run.ui.tick(60);
    expect(run.said.home).toBeNull();
  });
  // ---- after the reviews of 24 December: each of these fails on the code before
  it('with the player’s own order on board, Home offers no second one for them and "Send Otto" leaves the one on board alone: its clock is not begun again', () => {
    const { ui, game, said, record, take, his } = driving();
    ui.tick(0.1);
    take(124);
    const job = game.job;
    const orders = game.orders.length;
    // still at the home, Otto out, the Home button: nothing can be tapped, and no row is offered "for yourself"
    ui.tapHome();
    expect(said.home!.step).toEqual({ who: '', text: '' });
    expect(said.home!.rows.map((r) => [r.mark, r.can])).toEqual([['out', false], ['you', false], ['', false], ['', false], ['', false]]);
    expect(said.home!.go).toBeNull();
    // (and one of his on the road is not "open": three are)
    expect(said.home!.heading).toBe('Orders today · 3 of 5 open');
    said.act!({ kind: 'tap', id: said.home!.rows[2].id });
    expect(said.home!.rows.filter((r) => r.mark === 'you')).toHaveLength(1);
    said.act!({ kind: 'go' });
    expect(said.home).not.toBeNull();
    said.act!({ kind: 'skip' });
    expect(game.orders).toHaveLength(orders);
    // Otto is back: he can be sent again, the player still has theirs
    ui.tick(TRIP_MAX);
    const cash = game.cash;
    ui.tapHome();
    expect(said.home!.step).toEqual({ who: 'otto', text: 'Tap up to 3 for Otto' });
    const third = said.home!.rows[1].id;
    said.act!({ kind: 'tap', id: said.home!.rows[1].id });
    expect(said.home!.step).toEqual({ who: 'otto', text: 'Tap up to 2 for Otto' });
    said.act!({ kind: 'tap', id: said.home!.rows[2].id });
    expect(said.home!.rows[2].mark).toBe('otto');
    said.act!({ kind: 'tap', id: said.home!.rows[2].id });
    expect(said.home!.rows[2].mark).toBe('');
    expect(said.home!.rows.filter((r) => r.mark === 'you')).toHaveLength(1);
    expect(said.home!.go).toEqual({ kind: 'send', label: 'Send Otto', on: true });
    said.act!({ kind: 'go' });
    expect(said.home).toBeNull();
    const trip = ottoTripS(record().board!.orders.find((o) => o.id === third)!.km);
    expect(record().board!.out).toEqual({ at: NOW, ids: [third], left: trip, whole: trip });
    expect(game.cash).toBe(cash + share(his.pay));
    // the order on board is the one it was, with the clock it had: not begun again
    expect(game.orders).toHaveLength(orders);
    expect(game.job).toBe(job);
    expect(game.job!.left).toBe(124);
    // (as it is kept: read back, an order of the player's is open again)
    expect((JSON.parse(store.kept.get(KEY)!) as OpeningRecord).board!.orders.map((o) => o.at)).toEqual(['done', 'mine', 'otto', 'open', 'open']);
  });

  it('with a station’s job on board or a run of three on, Home sends Otto and gives the player none: what is on board is not dropped', () => {
    for (const what of ['job', 'run'] as const) {
      store = storage();
      vi.stubGlobal('localStorage', store);
      const s = atHome();
      s.said.act!({ kind: 'skip' });
      const g = s.game as typeof s.game & { run?: { over: boolean } };
      if (what === 'job') g.job = { left: 156, clock0: 160 };
      else g.run = { over: false };
      const job = g.job;
      const orders = s.game.orders.length;
      // it does not open by itself with something on; the button opens it
      s.ui.tick(0.1);
      expect(s.said.home).toBeNull();
      s.ui.tapHome();
      const rows = s.said.home!.rows;
      expect(s.said.home!.step.who).toBe('otto');
      s.said.act!({ kind: 'tap', id: rows[0].id });
      expect(s.said.home!.step).toEqual({ who: 'busy', text: 'You have a job on board: finish it first' });
      s.said.act!({ kind: 'tap', id: rows[1].id });
      expect(s.said.home!.rows[1].mark).toBe('otto');
      s.said.act!({ kind: 'tap', id: rows[1].id });
      expect(s.said.home!.rows[1].mark).toBe('');
      expect(s.said.home!.go).toEqual({ kind: 'send', label: 'Send Otto', on: true });
      s.said.act!({ kind: 'go' });
      expect(s.game.orders, what).toHaveLength(orders);
      expect(g.job).toBe(job);
      expect(s.record().board!.orders.map((o) => o.at)).toEqual(['otto', 'open', 'open', 'open', 'open']);
      // with nothing marked, the yellow button is Otto's and cannot be pressed
      s.ui.tick(TRIP_MAX);
      s.ui.tapHome();
      expect(s.said.home!.go).toEqual({ kind: 'send', label: 'Send Otto', on: false });
    }
  });

  it('another town chosen while the first visit to Home is still to be closed: the list is made again at the new home, with doors in its streets', () => {
    const first = atHome();
    const old = first.record();
    expect(old.board!.orders).toHaveLength(5);
    // the same browser, a town 250 km to the east
    const east = town({ proj: { toLocal: (lon, lat) => [lon * 1000 - 250_000, lat * 1000], toLngLat: (x, y) => ({ lon: (x + 250_000) / 1000, lat: y / 1000 }) } });
    const s = screen({ world: east });
    expect(s.ui.wanted(s.visit)).toBe(true);
    expect(s.ui.begin()).toBe(true);
    expect(s.record().stage).toBe('back');
    expect(s.record().places!.home).not.toEqual(old.places!.home);
    expect(s.record().board).toBeUndefined();
    s.ui.tick(0.1);
    s.ui.tick(0.1);
    expect(s.said.home).toMatchObject({ first: true, atHome: true });
    const orders = s.record().board!.orders;
    expect(orders.length).toBeGreaterThan(0);
    for (const o of orders) {
      const [x, y] = east.proj.toLocal(o.drop.lon, o.drop.lat);
      expect(Math.max(Math.abs(x), Math.abs(y))).toBeLessThanOrEqual(east.half - EDGE_M);
    }
    // nothing was paid for the list left behind
    expect(s.game.cash).toBe(0);
  });

  it('the player’s order of the list delivered: nothing leads home by itself; stopped there, Home opens with both results', () => {
    const { ui, game, said, take, end, at } = driving();
    ui.tick(0.1);
    take();
    at(400);
    ui.tick(0.1);
    expect(game.guide).toBeNull();
    end('delivered', 214);
    for (let i = 0; i < 60; i++) ui.tick(1);
    expect(game.guide).toBeNull();
    expect(ui.taskLine(' · 400 m')).toBeNull();
    at(0);
    ui.tick(0.1);
    expect(game.guide).toBeNull();
    expect(said.home).toMatchObject({ first: false, atHome: true });
  });

  it('a day’s list finished is counted with its length, once: by the player’s delivery, by Otto’s on the road, or by his while the page was closed', () => {
    // the rule: only the change that delivers the last order completes a list
    const o = (at: BoardOrder['at']): BoardOrder => ({ id: `${ORDER_LIST}1-${at}`, drop: { lon: 11, lat: 49 }, km: 0.6, pay: 100, at });
    const b = (...at: Array<BoardOrder['at']>) => ({ ...firstBoard(at.map(o)) });
    expect(listDone(b('done', 'open'), b('done', 'done'))).toBe(2);
    expect(listDone(b('open', 'open'), b('done', 'open'))).toBeNull();
    expect(listDone(b('done', 'done'), b('done', 'done'))).toBeNull();
    expect(listDone(b(), b())).toBeNull();

    const { record } = driving();
    /** the kept record with the list as `at` says, Otto out for ten more seconds where an order is his */
    const kept = (at: Array<BoardOrder['at']>) => {
      const r = record();
      const orders = r.board!.orders.map((x, i) => ({ ...x, at: at[i], ...(at[i] === 'done' ? { by: 'me' } : {}) }));
      const his = orders.find((x) => x.at === 'otto');
      store.kept.set(KEY, JSON.stringify({ ...r, board: { ...r.board!, orders, out: his ? { id: his.id, left: 10, at: NOW } : undefined } }));
    };
    const visit = () => {
      const s = screen();
      expect(s.ui.wanted(s.visit)).toBe(false);
      return s;
    };
    const lists = () => counted.filter((w) => w.startsWith('opening:list'));

    // Otto's delivery is the last one, and he makes it while the player drives
    kept(['otto', 'done', 'done', 'done', 'done']);
    counted.length = 0;
    let s = visit();
    s.ui.tick(9);
    expect(lists()).toEqual([]);
    s.ui.tick(2);
    expect(lists()).toEqual(['opening:list5']);
    s.ui.tick(60);
    // a page loaded again finds the list finished: not counted a second time
    s = visit();
    s.ui.tick(60);
    expect(lists()).toEqual(['opening:list5']);

    // he makes it while the page is closed
    kept(['otto', 'done', 'done', 'done', 'done']);
    counted.length = 0;
    vi.setSystemTime(NOW + 3600000);
    s = visit();
    expect(lists()).toEqual(['opening:list5']);
    s = visit();
    expect(lists()).toEqual(['opening:list5']);
    vi.setSystemTime(NOW);

    // two orders left: one for Otto, one for the player. Whichever is delivered last completes the list
    for (const last of ['mine', 'his'] as const) {
      kept(['done', 'open', 'open', 'done', 'done']);
      counted.length = 0;
      s = visit();
      s.ui.tapHome();
      const open = s.said.home!.rows.filter((x) => x.can);
      s.said.act!({ kind: 'tap', id: open[0].id });
      s.said.act!({ kind: 'tap', id: open[1].id });
      s.said.act!({ kind: 'tap', id: open[1].id });
      s.said.act!({ kind: 'go' });
      // (the kept record reads the player's order as open: a page loaded again has it not on board)
      const game = s.game;
      expect(game.order?.id).toBe(open[1].id);
      const deliver = () => {
        for (const f of game.events) f({ kind: 'delivered', order: open[1].id, cash: 200 });
      };
      const otto = () => s.ui.tick(TRIP_MAX + 1);
      (last === 'mine' ? otto : deliver)();
      expect(lists(), last).toEqual([]);
      (last === 'mine' ? deliver : otto)();
      expect(lists(), last).toEqual(['opening:list5']);
      expect(dayOver(s.record().board!)).toBe(true);
    }
  });

  it('the benchmark: which list is judged, and when it is paid for whole', () => {
    const o = (at: BoardOrder['at'], by?: 'me' | 'otto'): BoardOrder => ({ id: `${ORDER_LIST}1-${Math.random()}`, drop: { lon: 11, lat: 49 }, km: 0.6, pay: 100, at, ...(by ? { by } : {}) });
    const r = (over: Partial<OpeningRecord> = {}): OpeningRecord => ({ ...fresh(), stage: 'done', board: firstBoard([o('done', 'me')]), ...over });
    // the first day's list of five: to be judged; one of fewer (thin streets), or a first completion on a later
    // day (a record from before this was counted): none of the three words, ever
    expect(benchDue(r(), 1, 5)).toMatchObject({ benchDue: true });
    expect(benchDue(r(), 1, 5).bench).toBeUndefined();
    expect(benchDue(r(), 1, 4)).toMatchObject({ bench: 'done' });
    expect(benchDue(r(), 1, 4).benchDue).toBeUndefined();
    expect(benchDue(r(), 2, 6)).toMatchObject({ bench: 'done' });
    // "belowcash" was sent: every later list is judged, whatever its length, until the second word
    expect(benchDue(r({ bench: 'below' }), 2, 6)).toMatchObject({ bench: 'below', benchDue: true });
    expect(benchDue(r({ bench: 'below' }), 7, 3)).toMatchObject({ bench: 'below', benchDue: true });
    // all sent, or one already waiting: as it was
    const done = r({ bench: 'done' });
    expect(benchDue(done, 3, 7)).toBe(done);
    const waiting = r({ benchDue: true });
    expect(benchDue(waiting, 1, 5)).toBe(waiting);
    // paid for whole: nothing of Otto's is owed
    expect(benchPaid(r({ benchDue: true }))).toBe(true);
    expect(benchPaid(r())).toBe(false);
    expect(benchPaid(r({ benchDue: true, board: { ...firstBoard([o('done', 'otto')]), owed: { n: 1, sum: 60 } } }))).toBe(false);
    expect(benchPaid({ ...fresh(), benchDue: true })).toBe(false);
  });

  it('the benchmark in the record: kept and read back, absent in an older record, gone with an opening begun anew', () => {
    const old = { v: 1, stage: 'done', places: null, debt: false, rent: true, free: true, asks: 0, otto: true, s: 300, brought: true, visited: true };
    // a record kept before it existed: nothing sent yet, and the rest of it stands
    expect(readRecord(JSON.stringify(old))).toEqual(old);
    expect(readRecord(JSON.stringify({ ...old, bench: 'below', benchDue: true }))).toEqual({ ...old, bench: 'below', benchDue: true });
    expect(readRecord(JSON.stringify({ ...old, bench: 'done' }))).toEqual({ ...old, bench: 'done' });
    // what cannot be read there is dropped alone, as is a field this build does not know (a later build's)
    expect(readRecord(JSON.stringify({ ...old, bench: 'cashonly', benchDue: 1, later: { x: 1 } }))).toEqual(old);
    // written and loaded
    storeRecord({ ...fresh(), stage: 'done', bench: 'below' });
    expect(loadRecord()).toMatchObject({ stage: 'done', bench: 'below' });
    // "Start fresh" clears the record: the opening counts anew
    clearRecord();
    expect(loadRecord()).toEqual(fresh());
    expect(fresh().bench).toBeUndefined();
    expect(fresh().benchDue).toBeUndefined();
  });

  it('the benchmark\'s word is counted once the first list is finished and paid for whole: at the player\'s own last delivery, or as Home pays Otto\'s share', () => {
    // (the record as the first visit to Home left it: day 1, five orders)
    const base = driving().record();
    /** the kept record with the list as `at` says, Otto out for ten more seconds where an order is his */
    const kept = (at: Array<BoardOrder['at']>, over: Partial<OpeningRecord> = {}, board: Partial<Board> = {}) => {
      const orders = base.board!.orders.map((x, i) => ({ ...x, at: at[i], ...(at[i] === 'done' ? { by: 'me' } : {}) }));
      const his = orders.find((x) => x.at === 'otto');
      store.kept.set(KEY, JSON.stringify({ ...base, ...over, board: { ...base.board!, orders, out: his ? { id: his.id, left: 10, at: NOW } : undefined, ...board } }));
      counted.length = 0;
      return orders;
    };
    const visit = (cash: number, level = 1) => {
      const s = screen({ cash });
      s.game.level = level;
      expect(s.ui.wanted(s.visit)).toBe(false);
      return s;
    };
    const words = () => counted.filter((w) => /cash/.test(w));
    let orders: ReturnType<typeof kept>;
    let s: ReturnType<typeof visit>;

    // THE PLAYER DRIVES THE LAST ORDER, and Otto is owed nothing: paid at the door, counted there
    // (taken at Home, as the game gives it out; Otto has had his ten of the day, so the tap is the player's)
    const lastMine = (cash: number, level: number, pay: number, over: Partial<OpeningRecord> = {}, board: Partial<Board> = {}) => {
      orders = kept(['done', 'done', 'done', 'done', 'open'], over, { ottoDay: OTTO_DAY, ...board });
      const t = visit(cash, level);
      t.ui.tapHome();
      t.said.act!({ kind: 'tap', id: orders[4].id });
      t.said.act!({ kind: 'go' });
      expect(t.game.order?.id).toBe(orders[4].id);
      t.take();
      t.end('delivered', pay);
      return t;
    };
    s = lastMine(1300, 3, 150);
    expect(counted.filter((w) => w.startsWith('opening:'))).toEqual(['opening:list5', 'opening:belowcash']);
    expect(s.record()).toMatchObject({ bench: 'below' });
    expect(s.record().benchDue).toBeUndefined();
    // the same list is not judged again: not by a page loaded again, not as Home turns the day and is closed
    s = visit(5000, 3);
    s.ui.tapHome();
    expect(s.said.home!.heading).toContain('6');
    s.said.act!({ kind: 'skip' });
    expect(words()).toEqual(['opening:belowcash']);
    // with $1,500 or more as it is paid: at level 1, and at level 2 or higher (the level as shown)
    s = lastMine(1350, 1, 150);
    expect(words()).toEqual(['opening:cashonly']);
    expect(s.record()).toMatchObject({ bench: 'done' });
    s = lastMine(1350, 2, 150);
    expect(words()).toEqual(['opening:cashandskill']);
    expect(s.record()).toMatchObject({ bench: 'done' });

    // THE PLAYER DRIVES THE LAST ORDER WHILE OTTO IS STILL OWED: not at the door, but as Home pays his share
    // (two left: one for Otto, who is back first, and one for the player)
    orders = kept(['done', 'done', 'done', 'open', 'open']);
    const his = share(orders[3].pay);
    s = visit(1350 - his + 10, 1);
    s.ui.tapHome();
    s.said.act!({ kind: 'tap', id: orders[3].id });
    s.said.act!({ kind: 'tap', id: orders[4].id });
    s.said.act!({ kind: 'tap', id: orders[4].id });
    s.said.act!({ kind: 'go' });
    s.take();
    s.ui.tick(TRIP_MAX + 1);
    expect(s.record().board!.owed).toEqual({ n: 1, sum: his });
    s.end('delivered', 150);
    expect(counted.filter((w) => w.startsWith('opening:'))).toEqual(['opening:list5']);
    expect(s.record()).toMatchObject({ benchDue: true });
    // (under $1,500 at the door; his share makes it $1,510)
    expect(s.game.cash).toBe(1510 - his);
    // (Home read away from the home pays nothing and counts nothing)
    s.game.me.x += 500;
    s.ui.tapHome();
    s.said.act!({ kind: 'skip' });
    expect(words()).toEqual([]);
    s.game.me.x -= 500;
    s.ui.tapHome();
    expect(words()).toEqual([]);
    s.said.act!({ kind: 'skip' });
    expect(s.game.cash).toBe(1510);
    expect(words()).toEqual(['opening:cashonly']);
    expect(s.record()).toMatchObject({ bench: 'done' });
    expect(s.record().benchDue).toBeUndefined();

    // OTTO DRIVES THE LAST ORDER, on the road: nothing as he finishes, the word as Home pays his share
    for (const closed of [false, true]) {
      orders = kept(['otto', 'done', 'done', 'done', 'done']);
      const his = share(orders[0].pay);
      if (closed) vi.setSystemTime(NOW + 3600000);
      s = visit(1500 - his, 2);
      if (!closed) s.ui.tick(11);
      expect(counted.filter((w) => w.startsWith('opening:')), String(closed)).toEqual(['opening:list5']);
      expect(s.record()).toMatchObject({ benchDue: true });
      // a page loaded again still waits for Home
      s = visit(1500 - his, 2);
      s.ui.tick(60);
      expect(words()).toEqual([]);
      s.ui.tapHome();
      expect(words()).toEqual([]);
      s.said.act!({ kind: 'skip' });
      // with his share the cash is $1,500: counted with it, not without
      expect(s.game.cash).toBe(1500);
      expect(words(), String(closed)).toEqual(['opening:cashandskill']);
      expect(s.record()).toMatchObject({ bench: 'done' });
      s.ui.tapHome();
      s.said.act!({ kind: 'skip' });
      expect(words()).toEqual(['opening:cashandskill']);
      vi.setSystemTime(NOW);
    }
  });

  it('an opening that sent "belowcash" sends once more, at the first later list paid for with $1,500 or more; one that is past its first list sends none', () => {
    const r = driving().record();
    const later = (day: number, bench: OpeningRecord['bench'], cash: number, level = 1) => {
      const orders = r.board!.orders.map((x, i) => ({ ...x, id: `${ORDER_LIST}${day}-${i + 1}`, at: i ? 'done' : 'otto', ...(i ? { by: 'me' } : {}) }));
      store.kept.set(KEY, JSON.stringify({ ...r, ...(bench ? { bench } : {}), board: { ...r.board!, day, orders, out: { id: orders[0].id, left: 10, at: NOW } } }));
      counted.length = 0;
      const s = screen({ cash });
      s.game.level = level;
      s.ui.wanted(s.visit);
      s.ui.tick(11);
      s.ui.tapHome();
      s.said.act!({ kind: 'skip' });
      return { words: counted.filter((w) => /cash/.test(w)), bench: s.record().bench, due: s.record().benchDue };
    };
    // the second day's list still under $1,500: nothing, and it goes on waiting
    expect(later(2, 'below', 800)).toEqual({ words: [], bench: 'below', due: undefined });
    // the third at $1,500 or more: the second word, by the level of that moment
    expect(later(3, 'below', 1500)).toEqual({ words: ['opening:cashonly'], bench: 'done', due: undefined });
    expect(later(3, 'below', 1500, 4)).toEqual({ words: ['opening:cashandskill'], bench: 'done', due: undefined });
    // and no third word, however rich
    expect(later(4, 'done', 99999, 9)).toEqual({ words: [], bench: 'done', due: undefined });
    // a record kept before this was counted, already past its first day: none of the three
    expect(later(2, undefined, 99999, 9)).toEqual({ words: [], bench: 'done', due: undefined });
  });

  it('the visit that completes a day still shows what Otto has to report; his day counts his delivery of the opening on every visit of the first day', () => {
    const { ui, said, record, his } = driving();
    ui.tick(TRIP_MAX);
    const r = record();
    store.kept.set(KEY, JSON.stringify({ ...r, board: { ...r.board!, orders: r.board!.orders.map((o) => (o.at === 'done' ? o : { ...o, at: 'done', by: 'me' })) } }));
    const s = screen();
    s.ui.wanted(s.visit);
    s.ui.tapHome();
    expect(s.said.home!.otto).toMatchObject({ line: 'newDay', says: `Delivered: $${share(his.pay)} for you. All 5 delivered. Word gets around: 6 orders today.` });
    expect(said.home).toBeNull();
    s.said.act!({ kind: 'skip' });
    expect(s.game.toasts).toEqual([`Otto delivered: +$${share(his.pay)}`]);
  });

  it('the line that pays Otto’s share keeps the sum and its unit on one line', () => {
    sums.german = true;
    try {
      const s = atHome();
      s.said.act!({ kind: 'skip' });
      expect(s.game.toasts.at(-1)).toBe('Otto delivered: +96\u00a0$');
    } finally {
      sums.german = false;
    }
  });
});

/**
 * The owner played the preview on 25 December 2026 and asked for: the bar of Otto's delivery in Home and his line
 * about the taxi ("you can see a progress bar in home menu? Then a text box. Try taxi in the meantime to earn
 * money."), rows that are told apart ("it s not easy to distinguish"), and a ring at the home ("maybe the ring
 * of home was missing?").
 */
describe('Home while Otto is out: the bar, the taxi once a game; and the ring on the way home', () => {
  const order = (n: number, over: Partial<BoardOrder> = {}): BoardOrder => ({ id: `${ORDER_LIST}1-${n}`, drop: { lat: 0, lon: 0 }, km: 0.9, pay: 200, at: 'open', ...over });
  const done = (): OpeningRecord => ({ ...fresh(), stage: 'done', rent: true, free: true, otto: true, brought: true, visited: true, board: firstBoard([order(1), order(2)]) });
  const out = (): OpeningRecord => {
    const r = done();
    return { ...r, board: assign(r.board!, `${ORDER_LIST}1-1`, null) };
  };

  it('the rule of the bar: what is behind him of the whole trip of his order, 0 to 1, by either clock', () => {
    const whole = ottoTripS(0.9);
    expect(ottoPart(undefined)).toBe(0);
    expect(ottoPart(done().board)).toBe(0);
    const b = out().board!;
    expect(ottoPart(b)).toBe(0);
    expect(ottoPart(ottoTick(b, whole / 4))).toBeCloseTo(0.25, 6);
    expect(ottoPart(ottoTick(b, whole - 1))).toBeCloseTo(1 - 1 / whole, 6);
    // back: no bar
    expect(ottoPart(ottoTick(b, whole))).toBe(0);
    // the wall clock: a page closed for half his trip
    expect(ottoPart(ottoAway({ ...b, out: { ...b.out!, at: 1000 } }, 1000 + (whole / 2) * 1000))).toBeCloseTo(0.5, 6);
    // a record with more left than the whole (it cannot be, and is never under 0)
    expect(ottoPart({ ...b, out: { ...b.out!, left: whole * 2 } })).toBe(0);
    expect(homeView({ ...out(), board: ottoTick(b, whole / 4) }, true).otto.part).toBeCloseTo(0.25, 6);
    expect(homeView(done(), true).otto.part).toBe(0);
  });

  it('the rule of the taxi’s line: Otto out, nothing on the player’s board, once a game; the record keeps that it was shown', () => {
    expect(taxiDue(out(), 'out', true)).toBe(true);
    expect(taxiDue(out(), 'out', false)).toBe(false);
    for (const line of ['first', 'back', 'ready', 'away', 'newDay', 'full', 'off'] as const) expect(taxiDue(out(), line, true), line).toBe(false);
    expect(taxiDue({ ...out(), taxi: true }, 'out', true)).toBe(false);
    expect(taxiDue({ ...out(), stage: 'back' }, 'out', true)).toBe(false);
    // kept over a page loaded again, and absent in a record from before
    expect(readRecord(JSON.stringify({ ...out(), taxi: true })).taxi).toBe(true);
    expect('taxi' in readRecord(JSON.stringify(out()))).toBe(false);
    expect('taxi' in readRecord(JSON.stringify({ ...out(), taxi: 1 }))).toBe(false);
  });

  /** Otto sent with the first row and Home closed, the player at home with nothing on board */
  const sent = () => {
    const s = atHome();
    s.said.act!({ kind: 'tap', id: s.said.home!.rows[0].id });
    s.said.act!({ kind: 'go' });
    const his = s.record().board!.orders[0];
    return { ...s, his, whole: ottoTripS(his.km) };
  };

  it('on the screen: his card has the bar while he is out, and the first time his line offers the taxi with one button; the button closes Home and asks the game for a fare', () => {
    const { ui, game, said, record, whole } = sent();
    expect(record().taxi).toBeUndefined();
    ui.tick(whole / 2);
    ui.tapHome();
    const o = said.home!.otto;
    expect(o).toEqual({ name: 'Otto', line: 'out', says: "Boss, let me take care of business. You've got more important things to do.", today: 'Today: 1 delivery · $96 for you', bar: o.bar, act: { kind: 'taxi', label: 'Drive a taxi' } });
    expect(o.bar).toBeCloseTo(0.5, 6);
    // not used up by being shown: by how Home is closed (`taxiSpent`)
    expect(record().taxi).toBeUndefined();
    // the list is as ever beside it: the player can still take an order instead
    expect(said.home!.go).toEqual({ kind: 'drive', label: 'Drive', on: false });
    expect(said.home!.skip).toEqual({ kind: 'just', label: 'Just drive' });
    expect(said.taxis).toBe(0);
    const cash = game.cash;
    said.act!({ kind: 'otto' });
    expect(said.home).toBeNull();
    expect(game.held).toBe(false);
    expect(said.taxis).toBe(1);
    // a fare began: the offer is used up
    expect(record().taxi).toBe(true);
    // nothing of the list is given out or paid by it
    expect(game.cash).toBe(cash);
    expect(record().board!.orders.filter((x) => x.at === 'mine')).toEqual([]);
    // the next time: his usual line, no button, the bar still
    ui.tick(1);
    ui.tapHome();
    expect(said.home!.otto).toMatchObject({ line: 'out', says: `I'm on the road with one. Back in about ${minutesLeft(whole / 2 - 1)}\u00a0min.`, act: null });
    expect(said.home!.otto.bar).toBeGreaterThan(0.5);
    said.act!({ kind: 'otto' });
    expect(said.home).not.toBeNull();
    expect(said.taxis).toBe(1);
    said.act!({ kind: 'skip' });
    // he is back: no bar
    ui.tick(whole);
    ui.tapHome();
    expect(said.home!.otto).toMatchObject({ line: 'back', bar: null, act: null });
  });

  it('no fare to be found: the tap closes Home, the offer is kept, and the next visit makes it again; a fare that begins uses it up', () => {
    expect(taxiSpent(true, false)).toBe(false);
    expect(taxiSpent(true, true)).toBe(true);
    expect(taxiSpent(false, false)).toBe(true);
    const { ui, game, said, record, whole } = sent();
    ui.tick(whole / 4);
    said.fare = false;
    ui.tapHome();
    expect(said.home!.otto.act).toEqual({ kind: 'taxi', label: 'Drive a taxi' });
    said.act!({ kind: 'otto' });
    // Home is closed and the game was asked (it says itself that it found nobody); nothing is kept
    expect(said.home).toBeNull();
    expect(game.held).toBe(false);
    expect(said.taxis).toBe(1);
    expect(record().taxi).toBeUndefined();
    expect(readRecord(localStorage.getItem('haulage-opening')).taxi).toBeUndefined();
    // the next visit: his line and its button again, and now a passenger is found
    ui.tick(1);
    said.fare = true;
    ui.tapHome();
    expect(said.home!.otto).toMatchObject({ line: 'out', says: "Boss, let me take care of business. You've got more important things to do.", act: { kind: 'taxi', label: 'Drive a taxi' } });
    said.act!({ kind: 'otto' });
    expect(said.taxis).toBe(2);
    expect(record().taxi).toBe(true);
    expect(readRecord(localStorage.getItem('haulage-opening')).taxi).toBe(true);
    ui.tick(1);
    ui.tapHome();
    expect(said.home!.otto.act).toBeNull();
  });

  it('Home with the taxi’s line open as the page is closed: nothing was kept, the line is there again', () => {
    const { ui, said, record } = sent();
    ui.tapHome();
    expect(said.home!.otto.act).toEqual({ kind: 'taxi', label: 'Drive a taxi' });
    expect(record().taxi).toBeUndefined();
  });

  it('the street’s Taxi button after the opening: for who finished it, not while it runs, not in a friend’s run', () => {
    expect(afterOpening(true, false, false)).toBe(true);
    expect(afterOpening(true, true, false)).toBe(false);
    expect(afterOpening(false, false, false)).toBe(false);
    expect(afterOpening(true, false, true)).toBe(false);
  });

  it('the taxi is not offered over a job on board, nor on the visit that sends him; it waits for a visit with nothing on', () => {
    const { ui, game, said, record } = sent();
    game.job = { order: 'station', left: 60, clock0: 60 };
    ui.tapHome();
    expect(said.home!.otto).toMatchObject({ line: 'out', act: null });
    expect(said.home!.otto.says).toMatch(/^I'm on the road/);
    expect(record().taxi).toBeUndefined();
    said.act!({ kind: 'skip' });
    game.job = null;
    ui.tapHome();
    expect(said.home!.otto.act).toEqual({ kind: 'taxi', label: 'Drive a taxi' });
    // closed without it: an offer, not a must, and not made again
    said.act!({ kind: 'skip' });
    expect(said.taxis).toBe(0);
    ui.tapHome();
    expect(said.home!.otto.act).toBeNull();
  });

  it('the rows are told apart in words: “Otto drives” against “You drive”', () => {
    const { said } = atHome();
    const rows = said.home!.rows;
    said.act!({ kind: 'tap', id: rows[0].id });
    said.act!({ kind: 'tap', id: rows[1].id });
    said.act!({ kind: 'tap', id: rows[1].id });
    expect(said.home!.rows[0].who).toMatch(/^Otto drives · \$\d+ for you, \$\d+ for him$/);
    expect(said.home!.rows[1].who).toBe('You drive');
    expect([de.openingForYou, pt.openingForYou]).toEqual(['Du fährst', 'Você leva']);
    expect([de, pt].map((t) => t.openingForOtto('96', '64'))).toEqual(['Otto fährt · 96 für dich, 64 für ihn', 'Otto leva · 96 para você, 64 para ele']);
  });

  it('a ring at the home whenever the way leads there after the opening, and none otherwise', () => {
    const s = atHome();
    const { ui, game, said } = s;
    const home = ui.places()!.home;
    const rings = () => game.rings.filter((r) => r.on);
    const at = (off: number, v = 0) => {
      Object.assign(game.car ?? game.me, { x: home.x + off, y: home.y });
      game.v = v;
    };
    // Otto is sent and the player takes one: no way home, no ring
    said.act!({ kind: 'tap', id: said.home!.rows[0].id });
    said.act!({ kind: 'tap', id: said.home!.rows[1].id });
    said.act!({ kind: 'tap', id: said.home!.rows[1].id });
    said.act!({ kind: 'go' });
    ui.tick(0.1);
    expect(rings()).toEqual([]);
    s.take();
    at(400);
    ui.tick(0.1);
    expect(rings()).toEqual([]);
    s.end('delivered', 200);
    ui.tick(0.1);
    expect(game.guide).toBeNull();
    expect(rings()).toEqual([]);
    ui.tapHome();
    said.act!({ kind: 'go' });
    ui.tick(0.1);
    expect(game.guide).toEqual(home);
    expect(rings()).toEqual([{ ...home, on: true }]);
    // one ring, however long the drive
    for (let i = 0; i < 20; i++) ui.tick(1);
    expect(rings()).toHaveLength(1);
    // a job begun on the way: the way home ends, and its ring with it
    game.job = { order: 'station', left: 60, clock0: 60 };
    ui.tick(0.1);
    expect(game.guide).toBeNull();
    expect(rings()).toEqual([]);
    game.job = null;
    // "Show the way home" in Home, read on the road
    ui.tapHome();
    said.act!({ kind: 'go' });
    ui.tick(0.1);
    expect(rings()).toEqual([{ ...home, on: true }]);
    // arrived: the ring goes as Home opens
    at(0);
    ui.tick(0.1);
    expect(said.home).not.toBeNull();
    expect(rings()).toEqual([]);
    said.act!({ kind: 'skip' });
    // driving about with nothing to lead home: none
    at(300);
    for (let i = 0; i < 30; i++) ui.tick(1);
    expect(game.guide).toBeNull();
    expect(rings()).toEqual([]);
  });

  it('Otto’s report brings no way and no ring; “Drive home” in the pause menu brings both', () => {
    const s = atHome();
    const { ui, game, said, record } = s;
    const home = ui.places()!.home;
    const rings = () => game.rings.filter((r) => r.on);
    said.act!({ kind: 'tap', id: said.home!.rows[0].id });
    said.act!({ kind: 'go' });
    Object.assign(game.car ?? game.me, { x: home.x + 300, y: home.y });
    ui.tick(ottoTripS(record().board!.orders[0].km) - 0.05);
    ui.tick(0.1);
    expect(ui.homeButton()).toEqual({ show: true, badge: 1 });
    expect(rings()).toEqual([]);
    ui.tick(REPORT_BEAT_S);
    expect(rings()).toEqual([]);
    ui.tick(REPORT_SAY_S);
    ui.tick(0.1);
    expect(game.guide).toBeNull();
    expect(rings()).toEqual([]);
    ui.wayHome();
    ui.tick(0.1);
    expect(game.guide).toEqual(home);
    expect(rings()).toEqual([{ ...home, on: true }]);
  });
});

/**
 * The owner's answers of 24 December 2026 to three open points, built in the trial only. Every number and rule
 * here is the trial's, not a decision for the live game.
 */
describe('Otto’s time for a delivery is a real drive’s, by the order’s distance', () => {
  const order = (n: number, over: Partial<BoardOrder> = {}): BoardOrder => ({ id: `${ORDER_LIST}1-${n}`, drop: { lon: 0.1 * n, lat: 0.2 }, km: 0.6, pay: 160, at: 'open', ...over });
  const done = (r: OpeningRecord = fresh()): OpeningRecord => ({ ...r, stage: 'done', otto: true, brought: true, visited: true });

  // "I think we should make it longer maybe, more realtime. So in the mechanics it is first almost a question if
  // you use him cause there s not so many tasks yet. The real advantage shows in the build and when more tasks
  // are available". Until then every delivery took him 45 s of play.
  it('out and back along roads at a town’s pace, and the loading: minutes, not 45 seconds', () => {
    // the three numbers are this session's guess for the trial
    expect([OTTO_ROAD, OTTO_KMH, OTTO_LOAD_S]).toEqual([1.35, 30, 30]);
    // 0.4 km: 1.08 km by road at 30 km/h is 129.6 s, and 30 s of loading
    expect(ottoTripS(0.4)).toBe(160);
    expect(ottoTripS(0.6)).toBe(224);
    expect(ottoTripS(0.9)).toBe(322);
    // the widened band's farthest order
    expect(ottoTripS(1.2)).toBe(419);
    // every order of a list takes him between 2 min 40 s and 5 min 22 s, and a farther one longer
    const [near, far] = ORDER_KM.map(ottoTripS);
    expect([near, far]).toEqual([160, 322]);
    for (let km = ORDER_KM[0]; km < ORDER_KM[1]; km += 0.05) expect(ottoTripS(km + 0.05)).toBeGreaterThan(ottoTripS(km));
    expect(ottoTripS(0)).toBe(OTTO_LOAD_S);
  });

  it('the order given to him sets his clock; a kept clock is never longer than that order takes', () => {
    const b = { ...firstBoard([order(1, { km: 0.4, pay: 120 }), order(2, { km: 0.9, pay: 200 })]) };
    expect(assign(b, `${ORDER_LIST}1-1`, null).out).toEqual({ ids: [`${ORDER_LIST}1-1`], left: 160, whole: 160 });
    const far = assign(b, `${ORDER_LIST}1-2`, null);
    expect(far.out).toEqual({ ids: [`${ORDER_LIST}1-2`], left: 322, whole: 322 });
    // 45 s on he is still out; he is done only when the whole drive is
    expect(ottoTick(far, 45).out).toEqual({ ids: [`${ORDER_LIST}1-2`], left: 277, whole: 322 });
    expect(ottoTick(far, 321).owed).toEqual({ n: 0, sum: 0 });
    expect(ottoTick(far, 322).owed).toEqual({ n: 1, sum: share(200) });
    expect(readBoard({ ...far, out: { id: `${ORDER_LIST}1-2`, left: 9999 } })!.out!.left).toBe(322);
    expect(readBoard({ ...far, out: { id: `${ORDER_LIST}1-2`, left: 100.5 } })!.out!.left).toBe(100.5);
  });

  it('Home says how many minutes he is still out, on his line and on his row, in three languages', () => {
    expect([1, 59, 60, 61, 160, 322].map(minutesLeft)).toEqual([1, 1, 1, 2, 3, 6]);
    expect(minutesLeft(0)).toBe(1);
    const out = { ...done(), board: assign(firstBoard([order(1, { km: 0.9, pay: 200 }), order(2)]), `${ORDER_LIST}1-1`, null) };
    const v = homeView(out, true);
    expect(v.otto).toMatchObject({ line: 'out', left: 322 });
    expect(v.rows[0]).toMatchObject({ mark: 'out', left: 322 });
    expect('left' in v.rows[1]).toBe(false);
    expect(homeView({ ...out, board: ottoTick(out.board, 200) }, true).rows[0].left).toBe(122);
    // he is not out: nothing left
    expect(homeView(done(), true).otto.left).toBe(0);
    expect(en.openingOttoOut(3)).toBe("I'm on the road with one. Back in about 3\u00a0min.");
    expect(de.openingOttoOut(3)).toBe('Ich bin mit einer unterwegs. In etwa 3\u00a0Min. zurück.');
    expect(pt.openingOttoOut(3)).toBe('Estou na rua com uma. Volto em uns 3\u00a0min.');
    expect([en, de, pt].map((t) => t.openingOutRow(6))).toEqual(['Otto · back in about 6\u00a0min', 'Otto · in etwa 6\u00a0Min. zurück', 'Otto · volta em uns 6\u00a0min']);
  });

  it('on the screen: sent with “Send Otto”, Home read again says the minutes left, and they run down with the game’s clock alone', () => {
    const { ui, game, said, record } = atHome();
    said.act!({ kind: 'tap', id: said.home!.rows[0].id });
    said.act!({ kind: 'go' });
    const his = record().board!.orders[0];
    const whole = ottoTripS(his.km);
    expect(whole).toBeGreaterThanOrEqual(160);
    expect(record().board!.out).toEqual({ at: NOW, ids: [his.id], left: whole, whole });
    ui.tapHome();
    // (the first time Home shows him out, his line is the taxi's, with the same minutes: once a game)
    expect(said.home!.otto).toMatchObject({ line: 'out', says: "Boss, let me take care of business. You've got more important things to do.", bar: 0 });
    expect(said.home!.rows[0]).toMatchObject({ mark: 'out', can: false, who: `Otto · back in about ${minutesLeft(whole)}\u00a0min` });
    said.act!({ kind: 'skip' });
    // 45 s on he is still out (he was back by then until this change), and nothing is owed or paid
    const cash = game.cash;
    ui.tick(45);
    expect(record().board!.out!.left).toBeCloseTo(whole - 45, 6);
    expect(record().board!.owed).toEqual({ n: 0, sum: 0 });
    expect(ui.homeButton()).toEqual({ show: true, badge: 0 });
    // a minute and a bit before he is back
    ui.tick(whole - 45 - 61);
    ui.tapHome();
    expect(said.home!.otto.says).toBe("I'm on the road with one. Back in about 2\u00a0min.");
    // while Home holds the game no step is made (`Game.update` makes none while `held`); and a step that does
    // come with Home up moves nothing of his
    expect(game.held).toBe(true);
    const left = record().board!.out!.left;
    ui.tick(500);
    expect(record().board!.out!.left).toBe(left);
    said.act!({ kind: 'skip' });
    // a page loaded again at the same moment: the clock is as it was written
    const next = screen({ cash });
    expect(next.ui.wanted(next.visit)).toBe(false);
    expect(next.record().board!.out!.left).toBe(left);
    next.ui.tick(0.1);
    next.ui.tick(left - 0.2);
    expect(next.record().board!.out!.left).toBeCloseTo(0.1, 6);
    next.ui.tick(0.2);
    expect(next.record().board!.out).toBeUndefined();
    expect(next.record().board!.owed).toEqual({ n: 1, sum: share(his.pay) });
    // and still paid only at Home: nothing on the road
    expect(next.game.cash).toBe(cash);
    expect(next.ui.homeButton()).toEqual({ show: true, badge: 1 });
    next.ui.tapHome();
    next.said.act!({ kind: 'skip' });
    expect(next.game.cash).toBe(cash + share(his.pay));
  });
});

describe('Otto’s share is not cut by the drivers’ limit for a day', () => {
  it('three calendar days, five orders each driven by Otto in a batch of three and one of two: each share is paid whole, far beyond $600', () => {
    expect(DAY_MAX).toBe(600);
    const list = (day: number, n: number): BoardOrder[] => Array.from({ length: n }, (_, i) => {
      // near and far orders, as a list has them: $120 to $200
      const km = [0.4, 0.55, 0.7, 0.9][i % 4];
      return { id: `${ORDER_LIST}${day}-${i + 1}`, drop: { lon: 0.01 * i, lat: 0.2 }, km, pay: orderPay(km), at: 'open' as const };
    });
    let r: OpeningRecord = { ...fresh(), stage: 'done', otto: true, brought: true, visited: true, board: { ...firstBoard(list(1, DEMAND_START)), demand: DEMAND_START } };
    let paid = 0;
    let due = 0;
    let n = 0;
    for (let day = 1; day <= 3; day++) {
      const today = `2026-12-2${3 + day}`;
      r = { ...r, board: roll(r.board!, today) };
      for (const batch of [r.board!.orders.slice(0, 3), r.board!.orders.slice(3, 5)]) {
        r = { ...r, board: assign(r.board!, batch.map((o) => o.id), null) };
        const whole = batchS(batch.map((o) => o.km));
        expect(r.board!.out).toEqual({ ids: batch.map((o) => o.id), left: whole, whole });
        r = { ...r, board: ottoTick(r.board!, whole) };
        const s = settle(r, today);
        expect(s.pay).toBe(batch.reduce((sum, o) => sum + share(o.pay), 0));
        paid += s.pay;
        due += s.pay;
        n += batch.length;
        r = s.record;
      }
      expect(r.board!.ottoDay).toBe(OTTO_DAY);
      expect(dayOver(r.board!)).toBe(true);
      r = { ...r, board: { ...nextDay(r.board!, list(day + 1, DEMAND_START)), demand: DEMAND_START } };
    }
    expect(n).toBe(15);
    expect(paid).toBe(due);
    expect(paid).toBeGreaterThan(DAY_MAX * 2);
    expect(list(1, 5).reduce((sum, o) => sum + share(o.pay), 0)).toBeLessThan(DAY_MAX);
    expect([...list(1, 5), ...list(2, 5)].reduce((sum, o) => sum + share(o.pay), 0)).toBeGreaterThan(DAY_MAX);
  });

  it('on the screen: three calendar days of his five, handed over and closed at Home, pay every one of his shares', () => {
    const { ui, game, said, record } = atHome();
    said.act!({ kind: 'skip' });
    let paid = 0;
    let due = 0;
    let sent = 0;
    for (let day = 1; day <= 3; day++) {
      vi.setSystemTime(NOW + day * 86400000);
      for (;;) {
        const before = game.cash;
        ui.tapHome();
        let n = 0;
        for (const row of said.home!.rows.filter((x) => x.can)) {
          if (said.home!.step.who !== 'otto') break;
          due += share(record().board!.orders.find((o) => o.id === row.id)!.pay);
          said.act!({ kind: 'tap', id: row.id });
          n++;
        }
        said.act!({ kind: n ? 'go' : 'skip' });
        paid += game.cash - before;
        if (!n) break;
        sent += n;
        ui.tick(TRIP_MAX * 2);
      }
      expect(record().board!.ottoDay).toBe(OTTO_DAY);
    }
    expect(sent).toBe(15);
    expect(paid).toBe(due);
    expect(paid).toBeGreaterThan(DAY_MAX * 2);
  });
});

describe('the cash row on Home', () => {
  // The owner, 24 December 2026, asked whether Home should show the cash it covers at the top of the screen:
  // "I guess so i m not sure what you mean". One plain row, as the approved study draws it.
  it('shows the player’s cash now: before Otto’s share on the first visit, with it on the next, in three languages', () => {
    const { ui, game, said } = atHome();
    const cash = game.cash;
    expect(said.home!.cash).toEqual({ label: 'Cash', sum: `$${cash}` });
    said.act!({ kind: 'skip' });
    expect(game.cash).toBe(cash + OTTO_BRINGS);
    ui.tapHome();
    expect(said.home!.cash).toEqual({ label: 'Cash', sum: `$${cash + OTTO_BRINGS}` });
    // a sum with cents in it is shown in whole dollars, as the cash at the top is
    game.cash += 0.6;
    said.act!({ kind: 'skip' });
    ui.tapHome();
    expect(said.home!.cash.sum).toBe(`$${cash + OTTO_BRINGS}`);
    expect([en.openingCash, de.openingCash, pt.openingCash]).toEqual(['Cash', 'Bargeld', 'Dinheiro']);
  });
});

describe('Otto’s trip goes on while the game is closed', () => {
  // The owner, 24 December 2026, asked "Let his trip go on while the game is closed, paid when you come back":
  // "Yes". Until then his clock stood across a closed page. A rule of the trial.
  const order = (n: number, over: Partial<BoardOrder> = {}): BoardOrder => ({ id: `${ORDER_LIST}1-${n}`, drop: { lon: 0.1 * n, lat: 0.2 }, km: 0.6, pay: 160, at: 'open', ...over });
  const out = (at?: number): Board => {
    const b = assign(firstBoard([order(1), order(2)]), `${ORDER_LIST}1-1`, null);
    return at === undefined ? b : { ...b, out: { ...b.out!, at } };
  };

  it('the rule: the time since the record was written is taken off his delivery; done once at its end; never negative, never more than his trip', () => {
    const whole = ottoTripS(0.6);
    expect(whole).toBe(224);
    // a minute away
    expect(ottoAway(out(NOW), NOW + 60000).out).toEqual({ ids: [`${ORDER_LIST}1-1`], left: whole - 60, whole, at: NOW + 60000 });
    // the same moment read twice counts once
    const once = ottoAway(out(NOW), NOW + 60000);
    expect(ottoAway(once, NOW + 60000)).toEqual(once);
    // away for longer than his delivery: done by him and owed once, nothing more
    for (const away of [whole * 1000, 3600000, 365 * 86400000, Number.MAX_SAFE_INTEGER - NOW]) {
      const back = ottoAway(out(NOW), NOW + away);
      expect(back.out).toBeUndefined();
      expect(back.owed).toEqual({ n: 1, sum: share(160) });
      expect(back.orders.map((o) => o.at)).toEqual(['done', 'open']);
      expect(ottoAway(back, NOW + away + 3600000)).toEqual(back);
    }
    // a clock set back: nothing is counted and nothing given back, and the time is counted from the new moment
    const setBack = ottoAway(out(NOW), NOW - 86400000);
    expect(setBack.out).toEqual({ ids: [`${ORDER_LIST}1-1`], left: whole, whole, at: NOW - 86400000 });
    expect(ottoAway(setBack, NOW - 86400000 + 10000).out!.left).toBe(whole - 10);
    // a record from before this rule has no moment: nothing counted, and counted from now on
    expect(ottoAway(out(), NOW + 3600000).out).toEqual({ ids: [`${ORDER_LIST}1-1`], left: whole, whole, at: NOW + 3600000 });
    // no clock that can be read, and nobody out: as it was
    expect(ottoAway(out(NOW), NaN)).toEqual(out(NOW));
    const none = firstBoard([order(1)]);
    expect(ottoAway(none, NOW + 1e9)).toBe(none);
    // the moment is kept with the record; one that cannot be read is dropped and counts nothing
    expect(readBoard(JSON.parse(JSON.stringify(out(NOW))))!.out).toEqual({ ids: [`${ORDER_LIST}1-1`], left: whole, whole, at: NOW });
    for (const bad of [-1, 'x', null, Infinity]) expect(readBoard({ ...out(), out: { id: `${ORDER_LIST}1-1`, left: 100, at: bad } })!.out).toEqual({ ids: [`${ORDER_LIST}1-1`], left: 100, whole });
  });

  /** Otto sent out from the first visit to Home, the player on the road with nothing on board */
  const sent = () => {
    const s = atHome();
    s.said.act!({ kind: 'tap', id: s.said.home!.rows[0].id });
    s.said.act!({ kind: 'go' });
    const his = s.record().board!.orders[0];
    return { ...s, his, whole: ottoTripS(his.km) };
  };
  const again = (cash: number) => {
    const next = screen({ cash });
    expect(next.ui.wanted(next.visit)).toBe(false);
    return next;
  };

  it('a page closed for a minute: a minute of his delivery is gone as it is loaded again; nothing is paid or owed yet', () => {
    const { ui, game, record, his, whole } = sent();
    ui.tick(10);
    expect(record().board!.out).toEqual({ ids: [his.id], left: whole - 10, whole, at: NOW });
    const cash = game.cash;
    vi.setSystemTime(NOW + 60000);
    const next = again(cash);
    expect(next.record().board!.out).toEqual({ ids: [his.id], left: whole - 70, whole, at: NOW + 60000 });
    expect(next.record().board!.owed).toEqual({ n: 0, sum: 0 });
    expect(next.game.cash).toBe(cash);
    // from there his clock is the game's own again
    next.ui.tick(20);
    expect(next.record().board!.out!.left).toBeCloseTo(whole - 90, 6);
    // and Home says the minutes left after the time away
    next.ui.tapHome();
    expect(next.said.home!.otto.says).toBe("Boss, let me take care of business. You've got more important things to do.");
    // (the bar follows the time away as his minutes do)
    expect(next.said.home!.otto.bar).toBeCloseTo(90 / whole, 6);
  });

  it('a page closed for longer than his delivery: he is back, owed once and paid once at Home, also over more pages loaded', () => {
    const { game, his } = sent();
    const cash = game.cash;
    vi.setSystemTime(NOW + 3600000);
    const next = again(cash);
    expect(next.record().board!.out).toBeUndefined();
    expect(next.record().board!.owed).toEqual({ n: 1, sum: share(his.pay) });
    expect(next.record().board!.orders[0]).toMatchObject({ at: 'done', by: 'otto' });
    // nothing is paid at the loading, and nothing on the road: the Home button's badge says he is back
    expect(next.game.cash).toBe(cash);
    expect(next.ui.homeButton()).toEqual({ show: true, badge: 1 });
    // loaded again a day later, before Home was seen: still owed once
    vi.setSystemTime(NOW + 86400000);
    const third = again(cash);
    expect(third.record().board!.owed).toEqual({ n: 1, sum: share(his.pay) });
    expect(third.game.cash).toBe(cash);
    third.ui.tapHome();
    expect(third.said.home!.otto).toMatchObject({ line: 'back', says: `Delivered. $${share(his.pay)} for you. Which one next?` });
    third.said.act!({ kind: 'skip' });
    expect(third.game.cash).toBe(cash + share(his.pay));
    // and after it was paid: no page loaded later pays it again
    vi.setSystemTime(NOW + 2 * 86400000);
    const fourth = again(cash + share(his.pay));
    expect(fourth.record().board!.owed).toEqual({ n: 0, sum: 0 });
    fourth.ui.tapHome();
    fourth.said.act!({ kind: 'skip' });
    expect(fourth.game.cash).toBe(cash + share(his.pay));
  });

  it('a clock set back while the page was closed takes nothing from him and gives him nothing; one set a year on ends his one delivery and no more', () => {
    const a = sent();
    a.ui.tick(10);
    vi.setSystemTime(NOW - 7 * 86400000);
    const back = again(a.game.cash);
    expect(back.record().board!.out).toEqual({ ids: [a.his.id], left: a.whole - 10, whole: a.whole, at: NOW - 7 * 86400000 });
    vi.setSystemTime(NOW + 365 * 86400000);
    const on = again(a.game.cash);
    expect(on.record().board!.out).toBeUndefined();
    expect(on.record().board!.owed).toEqual({ n: 1, sum: share(a.his.pay) });
    expect(on.record().board!.orders.filter((o) => o.at === 'done')).toHaveLength(1);
  });

  it('the page out of sight and seen again without loading: the time between counts the same; in a page in sight a card or Home still holds his clock', () => {
    const { ui, game, said, record, his, whole } = sent();
    ui.tick(10);
    // out of sight: the moment is written
    vi.setSystemTime(NOW + 5000);
    ui.away(true);
    expect(record().board!.out).toEqual({ ids: [his.id], left: whole - 10, whole, at: NOW + 5000 });
    vi.setSystemTime(NOW + 65000);
    ui.away(false);
    expect(record().board!.out).toEqual({ ids: [his.id], left: whole - 70, whole, at: NOW + 65000 });
    // seen again a second time with no going between: nothing more
    ui.away(false);
    expect(record().board!.out!.left).toBe(whole - 70);
    // in sight, Home up for five minutes of the wall clock: his clock stands (the game is held)
    ui.tapHome();
    expect(game.held).toBe(true);
    vi.setSystemTime(NOW + 365000);
    ui.tick(300);
    said.act!({ kind: 'skip' });
    // (his clock is written every five seconds of the game's time)
    ui.tick(5);
    expect(record().board!.out!.left).toBeCloseTo(whole - 75, 6);
    // gone with Home up until he is done: Home, seen again, says so, and pays as it is closed at home
    const cash = game.cash;
    ui.tapHome();
    ui.away(true);
    vi.setSystemTime(NOW + 3600000);
    ui.away(false);
    expect(record().board!.out).toBeUndefined();
    expect(said.home!.otto.line).toBe('back');
    said.act!({ kind: 'skip' });
    expect(game.cash).toBe(cash + share(his.pay));
  });

  it('with the switch off nothing of it is read, written or counted', () => {
    const { game } = sent();
    const kept = store.kept.get(KEY);
    vi.setSystemTime(NOW + 3600000);
    const off = screen({ cash: game.cash, trial: { on: false, again: false } });
    off.ui.away(true);
    off.ui.away(false);
    off.ui.tick(100);
    expect(store.kept.get(KEY)).toBe(kept);
  });
});

describe('Otto takes three addresses, five a day', () => {
  const D1 = '2026-12-24';
  const D2 = '2026-12-25';
  const order = (n: number, over: Partial<BoardOrder> = {}): BoardOrder => ({ id: `${ORDER_LIST}1-${n}`, drop: { lon: 0.1 * n, lat: 0.2 }, km: [0.4, 0.6, 0.9, 0.5, 0.7][(n - 1) % 5], pay: 160, at: 'open', ...over });
  const first = (over: Partial<Board> = {}): Board => ({ ...firstBoard([1, 2, 3, 4].map((n) => order(n)), D1, true), ...over });
  const later = (over: Partial<Board> = {}): Board => ({ ...firstBoard([1, 2, 3, 4, 5].map((n) => order(n)), D2), demand: DEMAND_START, ...over });
  const done = (b: Board, over: Partial<OpeningRecord> = {}): OpeningRecord => ({ ...fresh(), stage: 'done', otto: true, brought: true, visited: true, board: b, ...over });
  const ids = (b: Board, ...n: number[]): string[] => n.map((i) => b.orders[i - 1].id);

  describe('the rules', () => {
    it('the first board: four orders, made today, his delivery of the opening the first of his five; he has room for three', () => {
      const b = first();
      expect(b).toMatchObject({ day: 1, demand: FIRST_LIST, date: D1, made: D1, ottoDay: 1, ottoN: 1, ottoSum: OTTO_BRINGS });
      expect(firstList(b)).toBe(true);
      expect(ottoRoom(b)).toBe(OTTO_HOLD);
      expect(firstBoard([order(1)], D1)).toMatchObject({ ottoDay: 0, ottoN: 0, ottoSum: 0 });
      expect(firstList(later())).toBe(false);
      expect(firstList({ ...first(), day: 2 })).toBe(false);
    });

    it('a hand-over: up to three at once as one trip, charged to the day they are sent; a fourth address, a sixth on the day and anything while he is out are refused', () => {
      const b = first();
      const three = assign(b, ids(b, 1, 2, 3), b.orders[3].id);
      expect(three.orders.map((o) => o.at)).toEqual(['otto', 'otto', 'otto', 'mine']);
      expect(three.orders.map((o) => o.sent)).toEqual([D1, D1, D1, undefined]);
      expect(three.ottoDay).toBe(4);
      const whole = batchS([0.4, 0.6, 0.9]);
      expect(three.out).toEqual({ ids: ids(b, 1, 2, 3), left: whole, whole });
      expect(ottoRoom(three)).toBe(0);
      const five = later();
      expect(assign(five, ids(five, 1, 2, 3, 4), null)).toBe(five);
      expect(assign(three, [three.orders[3].id], null)).toBe(three);
      const four = later({ ottoDay: 4 });
      expect(ottoRoom(four)).toBe(1);
      expect(assign(four, ids(four, 1, 2), null)).toBe(four);
      expect(assign(four, ids(four, 1), null).ottoDay).toBe(OTTO_DAY);
      expect(ottoRoom(later({ ottoDay: OTTO_DAY }))).toBe(0);
      let day = assign(five, ids(five, 1, 2, 3), null);
      day = ottoTick(day, TRIP_MAX * 3);
      expect(ottoRoom(day)).toBe(2);
      day = ottoTick(assign(day, ids(five, 4, 5), null), TRIP_MAX * 3);
      expect(day.ottoDay).toBe(5);
      expect(ottoRoom(day)).toBe(0);
      expect(day.owed.n).toBe(5);
    });

    it('a batch is one trip: the farthest address there and back and a minute for each further one; never more than the three driven one by one', () => {
      expect(BATCH_STOP_S).toBe(60);
      expect(batchS([])).toBe(0);
      expect(batchS([0.6])).toBe(ottoTripS(0.6));
      expect(batchS([0.4, 0.4, 0.4])).toBe(ottoTripS(0.4) + 120);
      expect(batchS([0.4, 0.9, 0.6])).toBe(ottoTripS(0.9) + 120);
      expect([batchS([0.4, 0.4, 0.4]), batchS([0.9, 0.9, 0.9]), batchS([1.2, 1.2, 1.2])]).toEqual([280, 442, 539]);
      for (const kms of [[0.4, 0.4, 0.4], [0.9, 0.9, 0.9], [0.4, 0.9], [1.2, 0.4, 0.4]]) expect(batchS(kms)).toBeLessThanOrEqual(kms.reduce((n, km) => n + ottoTripS(km), 0));
      expect(BATCH_REAL).toBe(false);
      expect(BATCH_REAL_S_PER_ORDER).toBe(3600);
      expect(batchS([0.4, 0.9, 0.6], true)).toBe(3 * 3600);
      expect(batchS([0.6], true)).toBe(3600);
      const b = later();
      expect(assign(b, ids(b, 1, 2, 3), null).out!.whole).toBe(batchS([0.4, 0.6, 0.9]));
      const out = assign(b, ids(b, 1, 2, 3), null);
      expect(ottoPart(out)).toBe(0);
      expect(ottoPart(ottoTick(out, out.out!.whole / 4))).toBeCloseTo(0.25, 6);
    });

    it('the batch ends at once: every order of it is his, done and owed once; ticking on changes nothing', () => {
      const b = first();
      const out = assign(b, ids(b, 1, 2, 3), null);
      const half = ottoTick(out, out.out!.whole - 1);
      expect(half.owed).toEqual({ n: 0, sum: 0 });
      expect(half.orders.filter((o) => o.at === 'otto')).toHaveLength(3);
      const back = ottoTick(half, 1);
      expect(back.out).toBeUndefined();
      expect(back.orders.slice(0, 3).every((o) => o.at === 'done' && o.by === 'otto' && o.sent === D1)).toBe(true);
      expect(back.owed).toEqual({ n: 3, sum: 3 * share(160) });
      expect(back).toMatchObject({ ottoN: 4, ottoSum: OTTO_BRINGS + 3 * share(160) });
      expect(ottoTick(back, 9999)).toBe(back);
    });

    it('the calendar day: on another one his five begin again; the list, what he is owed, a trip he is out on and the player’s own are carried; the same day changes nothing', () => {
      const b = first();
      const out = { ...assign(b, ids(b, 1, 2, 3), null), owed: { n: 1, sum: 96 }, own: { n: 1, sum: 200 } };
      expect(roll(out, D1)).toBe(out);
      expect(roll(out, 'tomorrow')).toBe(out);
      const next = roll(out, D2);
      expect(next).toMatchObject({ date: D2, made: D1, ottoDay: 0, ottoN: 0, ottoSum: 0, owed: { n: 1, sum: 96 }, own: { n: 1, sum: 200 } });
      expect(next.out).toEqual(out.out);
      expect(next.orders).toEqual(out.orders);
      const none = { ...later({ ottoDay: 2, ottoN: 2, ottoSum: 192 }), date: '', made: '' };
      expect(roll(none, D2)).toMatchObject({ date: D2, made: D2, ottoDay: 2, ottoN: 2, ottoSum: 192 });
      expect(roll(next, D1)).toMatchObject({ date: D1, ottoDay: 0, owed: { n: 1, sum: 96 } });
    });

    it('a trip over midnight is carried: charged to the day it was sent, done and paid on the next, once; the new day has its five', () => {
      const b = later({ date: D1, made: D1 });
      let r = done(assign(b, ids(b, 1, 2, 3), null));
      expect(r.board!.ottoDay).toBe(3);
      r = { ...r, board: roll(r.board!, D2) };
      expect(r.board!).toMatchObject({ ottoDay: 0, date: D2 });
      expect(ottoRoom(r.board!)).toBe(0);
      r = { ...r, board: ottoTick(r.board!, TRIP_MAX * 3) };
      expect(r.board!.owed).toEqual({ n: 3, sum: 3 * share(160) });
      expect(ottoRoom(r.board!)).toBe(3);
      const paid = settle(r, D2);
      expect(paid.pay).toBe(3 * share(160));
      expect(paid.same).toBe(false);
      expect(paid.record.board!.orders.slice(0, 3).map((o) => [o.sent, o.paid])).toEqual([[D1, D2], [D1, D2], [D1, D2]]);
      expect(settle(paid.record, D2)).toMatchObject({ pay: 0, same: false });
    });

    it('each order is settled exactly once: a closed game, a changed date and Home closed twice never pay twice', () => {
      const b = first();
      const sent = { ...assign(b, ids(b, 1, 2, 3), null) };
      const whole = sent.out!.whole;
      let r = done({ ...sent, out: { ...sent.out!, at: NOW } });
      r = { ...r, board: ottoAway(r.board!, NOW + 3600000) };
      expect(r.board!.owed).toEqual({ n: 3, sum: 3 * share(160) });
      r = { ...r, board: ottoAway(ottoTick(ottoAway(r.board!, NOW + 7200000), whole), NOW + 9000000) };
      r = readRecord(JSON.stringify(r));
      expect(r.board!.owed).toEqual({ n: 3, sum: 3 * share(160) });
      expect(r.board!.orders.filter((o) => o.by === 'otto')).toHaveLength(3);
      const paid = settle(r, D1);
      expect(paid).toMatchObject({ pay: 3 * share(160), same: true });
      expect(paid.record.board!.orders.slice(0, 3).every((o) => o.paid === D1)).toBe(true);
      let again = paid.record;
      for (const today of [D1, D2, D1]) {
        again = readRecord(JSON.stringify({ ...again, board: ottoAway(ottoTick(roll(again.board!, today), 9999), NOW + 86400000) }));
        const s = settle(again, today);
        expect(s.pay).toBe(0);
        expect(s.same).toBe(false);
        again = s.record;
      }
      expect(again.board!.orders.slice(0, 3).map((o) => [o.sent, o.paid])).toEqual([[D1, D1], [D1, D1], [D1, D1]]);
      expect(assign(again.board!, ids(b, 1), null)).toBe(again.board);
    });

    it('one more order on the first list: for a player who comes home with nothing of it open or on board, on its day, until Otto has had his five or the list has ten', () => {
      const b = first();
      expect(grows(b)).toBe(false);
      const sent = assign(b, ids(b, 1, 2, 3), b.orders[3].id);
      expect(grows(sent)).toBe(false);
      const mine = mineDelivered(sent, b.orders[3].id, 200);
      expect(grows(mine)).toBe(true);
      expect(grows(ottoTick(mine, TRIP_MAX * 3))).toBe(true);
      expect(grows({ ...ottoTick(mine, TRIP_MAX * 3), ottoDay: OTTO_DAY })).toBe(false);
      const all = ottoTick(mine, TRIP_MAX * 3);
      expect(turns(all)).toBe(false);
      expect(grows(roll(all, D2))).toBe(false);
      expect(turns(roll(all, D2))).toBe(true);
      expect(grows({ ...all, orders: Array.from({ length: 10 }, (_, i) => order(i + 1, { at: 'done', by: 'me' })) })).toBe(false);
      const five = later();
      const over = { ...five, orders: five.orders.map((o) => ({ ...o, at: 'done' as const, by: 'me' as const })) };
      expect(grows(over)).toBe(false);
      expect(turns(over)).toBe(true);
      const next = nextDay({ ...roll(all, D2), ottoDay: 2 }, [1, 2, 3, 4, 5].map((n) => order(n)), D2);
      expect(next).toMatchObject({ day: 2, demand: DEMAND_START, made: D2, ottoDay: 2 });
      const w = town();
      expect(makeOrders(w, { x: 2, y: 0 }, 1, 1, dice(), 4).map((o) => o.id)).toEqual(['opening-d1-5']);
    });

    it('what Home shows on the first day: three addresses, then "one more today", then his last, then off', () => {
      const b = first();
      const v = homeView({ ...done(b), stage: 'back', brought: false, visited: false }, true);
      expect(v.otto).toMatchObject({ line: 'three', n: 0, more: 0 });
      expect(v).toMatchObject({ step: 'otto', room: 3, open: 4, of: 4, today: { n: 1, sum: OTTO_BRINGS } });
      const p = { otto: ids(b, 1, 2, 3), me: null };
      const marked = homeView(done(b), true, p);
      expect(marked).toMatchObject({ step: 'you', room: 0, go: { kind: 'send', on: true } });
      expect(marked.rows.map((r) => r.mark)).toEqual(['otto', 'otto', 'otto', null]);
      expect(marked.otto.line).toBe('ready');
      const out = assign(b, p.otto, b.orders[3].id);
      expect(homeView(done(out), true).otto).toMatchObject({ line: 'out', n: 3, left: out.out!.whole });
      expect(homeView(done(out), true).rows.map((r) => [r.mark, r.left])).toEqual([['out', out.out!.whole], ['out', out.out!.whole], ['out', out.out!.whole], ['you', undefined]]);
      const back = { ...ottoTick(mineDelivered(out, b.orders[3].id, 200), TRIP_MAX * 3) };
      const grown = { ...back, orders: [...back.orders, order(5)] };
      const g = homeView(done(grown), true);
      expect(g.otto).toMatchObject({ line: 'back', sum: 3 * share(160), more: 1 });
      expect(g).toMatchObject({ step: 'otto', room: 1, open: 1, of: 5, today: { n: 4, sum: OTTO_BRINGS + 3 * share(160) } });
      const last = homeView(done(grown), true, { otto: [grown.orders[4].id], me: null });
      expect(last.otto).toMatchObject({ line: 'last', n: 1 });
      expect(homeView(done(grown), true, tap(grown, { otto: [grown.orders[4].id], me: null }, grown.orders[4].id)).otto.line).toBe('back');
      const sent = assign(grown, [grown.orders[4].id], null);
      expect(sent.ottoDay).toBe(OTTO_DAY);
      expect(homeView(done({ ...sent, owed: { n: 0, sum: 0 } }), true).otto).toMatchObject({ line: 'out', n: 1 });
      const off = { ...ottoTick(sent, TRIP_MAX), owed: { n: 1, sum: 96 } };
      expect(homeView(done(off), true).otto).toMatchObject({ line: 'off', sum: 96, more: 0 });
      expect(homeView(done({ ...off, owed: { n: 0, sum: 0 } }), true)).toMatchObject({ rows: [], go: null, step: null });
      const five = later();
      const two = ottoTick(assign(five, ids(five, 1, 2, 3), null), TRIP_MAX * 3);
      expect(homeView(done(two), true).otto).toMatchObject({ line: 'back', more: 2 });
      expect(homeView(done({ ...two, owed: { n: 0, sum: 0 } }), true).otto).toMatchObject({ line: 'ready', more: 2 });
      expect(homeView(done(two), true, { otto: ids(five, 4), me: null }).otto.line).toBe('back');
      expect(homeView(done(two), true, { otto: ids(five, 4, 5), me: null }).otto).toMatchObject({ line: 'last', n: 2 });
      expect(homeView(done(five), true).otto).toMatchObject({ line: 'ready', more: 0 });
    });

    it('Home is no mission goal on the first list; from the second list on it is as it was', () => {
      const b = first();
      const back = ottoTick(assign(b, ids(b, 1, 2, 3), null), TRIP_MAX * 3);
      expect(homeGoal(done(back))).toBe(false);
      expect(homeGoal(done(later()))).toBe(true);
      expect(homeGoal({ ...done(later()), stage: 'back' })).toBe(false);
      expect(homeGoal({ ...fresh(), stage: 'done' })).toBe(false);
      expect(reportShown(done(back), { idle: true, atHome: false, homeOpen: false })).toEqual({ badge: 3, lead: true });
    });

    it('a hand-over is the first of the calendar day or a later one; his delivery of the opening is none', () => {
      const b = first();
      const one = assign(b, ids(b, 1, 2, 3), null);
      expect(handOver(b, one)).toBe(1);
      expect(handOver(b, assign(b, null, b.orders[0].id))).toBeNull();
      const back = { ...ottoTick(one, TRIP_MAX * 3), orders: [...ottoTick(one, TRIP_MAX * 3).orders, order(5)] };
      expect(handOver(back, assign(back, [back.orders[4].id], null))).toBe(2);
      const five = later();
      const a = assign(five, ids(five, 1, 2, 3), null);
      expect(handOver(five, a)).toBe(1);
      const next = ottoTick(a, TRIP_MAX * 3);
      expect(handOver(next, assign(next, ids(five, 4, 5), null))).toBe(2);
      expect(handOver(a, a)).toBeNull();
    });

    it('the benchmark waits for the first day’s five: the first list with four done is not judged yet, and nothing is given up', () => {
      const r = done(first());
      expect(benchDue(r, 1, 4, true)).toBe(r);
      expect(benchDue(r, 1, 5, true)).toEqual({ ...r, benchDue: true });
      expect(benchDue(r, 1, 5)).toEqual({ ...r, benchDue: true });
      expect(benchDue(r, 1, 4)).toEqual({ ...r, bench: 'done' });
    });
  });

  describe('a record of the live build of 25 December is read into today’s form, and nothing is lost or paid twice', () => {
    const live = (over: Record<string, unknown> = {}): Record<string, unknown> => ({
      day: 1, demand: 5, orders: [1, 2, 3, 4, 5].map((n) => order(n)), owed: { n: 0, sum: 0 }, own: { n: 0, sum: 0 }, ottoDay: 0, ottoSum: 0, ...over,
    });
    const kept = (board: Record<string, unknown>, over: Partial<OpeningRecord> = {}): string => JSON.stringify({ ...fresh(), stage: 'done', otto: true, brought: true, visited: true, earned: 330, ...over, board });

    it('a list of five in progress: its orders, what is owed and the player’s own stand; it is no first list, and Home leads as it did', () => {
      const r = readRecord(kept(live({
        orders: [order(1, { at: 'done', by: 'otto' }), order(2, { at: 'done', by: 'me' }), order(3, { at: 'mine' }), order(4), order(5)],
        owed: { n: 1, sum: 96 }, own: { n: 1, sum: 214 }, ottoDay: 1, ottoSum: 96,
      })));
      const b = r.board!;
      expect(b.orders.map((o) => o.at)).toEqual(['done', 'done', 'open', 'open', 'open']);
      expect(b).toMatchObject({ day: 1, demand: 5, owed: { n: 1, sum: 96 }, own: { n: 1, sum: 214 }, date: '', made: '' });
      expect(b.ottoDay).toBe(0);
      expect(b).toMatchObject({ ottoN: 2, ottoSum: 96 + OTTO_BRINGS });
      expect(firstList(b)).toBe(false);
      expect(homeGoal(r)).toBe(true);
      expect(ottoReports(r)).toBe(true);
      const today = roll(b, D2);
      expect(today).toMatchObject({ date: D2, made: D2, ottoDay: 0, owed: { n: 1, sum: 96 } });
      const paid = settle({ ...r, board: today }, D2);
      expect(paid.pay).toBe(96);
      expect(settle(readRecord(JSON.stringify(paid.record)), D2).pay).toBe(0);
      expect(ottoRoom(today)).toBe(3);
    });

    it('Otto out with a single order: a batch of one with the clock it had, which goes on by the wall clock and is paid once; the order is charged to the day the record is first read at Home', () => {
      const trip = ottoTripS(0.4);
      const r = readRecord(kept(live({
        orders: [order(1, { at: 'otto' }), order(2), order(3), order(4), order(5)], out: { id: `${ORDER_LIST}1-1`, left: trip - 50, at: NOW }, ottoDay: 1,
      })));
      expect(r.board!.out).toEqual({ ids: [`${ORDER_LIST}1-1`], left: trip - 50, whole: trip, at: NOW });
      expect(r.board!.ottoDay).toBe(1);
      expect(ottoPart(r.board)).toBeCloseTo(50 / trip, 6);
      const today = roll(r.board!, D2);
      expect(today.orders[0].sent).toBe(D2);
      expect(today.ottoDay).toBe(1);
      expect(ottoAway(today, NOW + 60000).out!.left).toBe(trip - 110);
      const back = ottoAway(today, NOW + 3600000);
      expect(back.out).toBeUndefined();
      expect(back.owed).toEqual({ n: 1, sum: share(160) });
      const paid = settle({ ...r, board: back }, D2);
      expect(paid).toMatchObject({ pay: share(160), same: true });
      expect(settle(paid.record, D2).pay).toBe(0);
      expect(ottoRoom(paid.record.board!)).toBe(3);
      expect(OTTO_DAY - paid.record.board!.ottoDay).toBe(4);
      const older = readRecord(kept(live({ orders: [order(1, { at: 'otto' }), order(2)], out: { id: `${ORDER_LIST}1-1`, left: 100 } })));
      expect(older.board!.out).toEqual({ ids: [`${ORDER_LIST}1-1`], left: 100, whole: trip });
      expect(ottoAway(older.board!, NOW + 3600000).out!.left).toBe(100);
    });

    it('the day counters in the old form: a list’s count of nine is not held against him today, and a later list’s tally is kept as it was', () => {
      const r = readRecord(kept(live({ day: 4, demand: 8, orders: [1, 2, 3, 4, 5, 6, 7, 8].map((n) => order(n, n <= 3 ? { at: 'done', by: 'otto' } : {})), ottoDay: 9, ottoSum: 288, owed: { n: 2, sum: 192 } })));
      expect(r.board!).toMatchObject({ day: 4, demand: 8, ottoDay: 0, ottoN: 3, ottoSum: 288, owed: { n: 2, sum: 192 } });
      expect(ottoRoom(roll(r.board!, D2))).toBe(3);
      const open = readRecord(kept(live(), { stage: 'back', brought: false, visited: false }));
      expect(homeView(open, true).otto.line).toBe('first');
      const paid = settle({ ...open, board: roll(open.board!, D2) }, D2);
      expect(paid.pay).toBe(OTTO_BRINGS);
      expect(settle(paid.record, D2).pay).toBe(0);
      const again = readRecord(JSON.stringify(paid.record));
      expect(again.board).toEqual(paid.record.board);
    });

    it('on the screen: that record loaded with Otto back from his one order: paid once at Home, then three rows can be his', () => {
      const before = atHome();
      const places = before.record().places;
      const home = { ...before.ui.places()!.home };
      store = storage();
      vi.stubGlobal('localStorage', store);
      const board = live({ orders: [order(1, { at: 'otto' }), order(2), order(3), order(4), order(5)], out: { id: `${ORDER_LIST}1-1`, left: 100, at: NOW - 3600000 }, ottoDay: 1 });
      store.kept.set(KEY, kept(board, { places }));
      const s = screen({ cash: 500 });
      s.ui.wanted(s.visit);
      s.ui.tick(0.1);
      expect(s.record().board!.owed).toEqual({ n: 1, sum: share(160) });
      expect(s.ui.homeButton()).toEqual({ show: true, badge: 1 });
      Object.assign(s.game.car ?? s.game.me, { x: home.x, y: home.y });
      s.ui.tapHome();
      expect(s.said.home!.otto.line).toBe('back');
      expect(s.said.home!.step).toEqual({ who: 'otto', text: 'Tap up to 3 for Otto' });
      const rows = s.said.home!.rows.map((x) => x.id);
      for (const id of rows.slice(0, 3)) s.said.act!({ kind: 'tap', id });
      expect(s.said.home!.step).toEqual({ who: 'you', text: 'Now tap one for yourself' });
      s.said.act!({ kind: 'go' });
      expect(s.game.cash).toBe(500 + share(160));
      expect(s.record().board!).toMatchObject({ date: D1, ottoDay: 4, owed: { n: 0, sum: 0 } });
      expect(s.record().board!.out!.ids).toEqual(rows.slice(0, 3));
      s.ui.tapHome();
      s.said.act!({ kind: 'skip' });
      expect(s.game.cash).toBe(500 + share(160));
    });
  });

  describe('the first day on the screen', () => {
    const second = () => {
      const s = atHome({}, 180, 'first');
      const home = { ...s.ui.places()!.home };
      const at = (m: number, v = 0) => {
        Object.assign(s.game.car ?? s.game.me, { x: home.x + m, y: home.y });
        s.game.v = v;
      };
      return { ...s, home, at };
    };
    const texts = (h: HomeShown) => h.rows.map((r) => r.mark);

    it('the second visit: four orders; Otto says he remembers three addresses; three taps are his, the fourth the player’s; "Drive" sends him with three and begins the player’s', () => {
      const { ui, game, said, record } = second();
      const h = said.home!;
      expect(h).toMatchObject({ first: true, atHome: true, heading: 'Orders today · 4 of 4 open' });
      expect(h.otto).toEqual({ name: 'Otto', line: 'three', says: 'I can remember three addresses. Give me three, one is left for you.', today: 'Today: 1 delivery · $96 for you', bar: null, act: null });
      expect(h.step).toEqual({ who: 'otto', text: 'Tap up to 3 for Otto' });
      expect(h.rows).toHaveLength(FIRST_LIST);
      expect(record().board).toMatchObject({ day: 1, demand: FIRST_LIST, date: D1, made: D1, ottoDay: 1, ottoN: 1, ottoSum: OTTO_BRINGS });
      const cash = game.cash;
      said.act!({ kind: 'tap', id: h.rows[0].id });
      expect(said.home!.step).toEqual({ who: 'otto', text: 'Tap up to 2 for Otto' });
      said.act!({ kind: 'tap', id: h.rows[1].id });
      expect(said.home!.step).toEqual({ who: 'otto', text: 'Tap one for Otto' });
      said.act!({ kind: 'tap', id: h.rows[2].id });
      expect(said.home!.step).toEqual({ who: 'you', text: 'Now tap one for yourself' });
      expect(said.home!.go).toEqual({ kind: 'send', label: 'Send Otto', on: true });
      expect(said.home!.otto.line).toBe('three');
      said.act!({ kind: 'tap', id: h.rows[3].id });
      expect(texts(said.home!)).toEqual(['otto', 'otto', 'otto', 'you']);
      expect(said.home!.rows[3].who).toBe('You drive');
      expect(said.home!.step).toEqual({ who: '', text: '' });
      expect(said.home!.go).toEqual({ kind: 'drive', label: 'Drive', on: true });
      said.act!({ kind: 'go' });
      expect(said.home).toBeNull();
      expect(counted).toEqual(['opening:done']);
      expect(game.cash).toBe(cash + OTTO_BRINGS);
      const b = record().board!;
      expect(b.orders.map((o) => o.at)).toEqual(['otto', 'otto', 'otto', 'open']);
      const whole = batchS(b.orders.slice(0, 3).map((o) => o.km));
      expect(b.out).toEqual({ ids: b.orders.slice(0, 3).map((o) => o.id), left: whole, whole, at: NOW });
      expect(b.ottoDay).toBe(4);
      expect(b.orders.slice(0, 3).every((o) => o.sent === D1)).toBe(true);
      expect(game.order).toMatchObject({ id: b.orders[3].id, pay: b.orders[3].pay, fixed: true });
      expect(dayWords).toEqual(['otto:batch1']);
      ui.tick(whole / 2);
      ui.tapHome();
      expect(said.home!.otto).toMatchObject({ line: 'out', says: `I'm on the road with 3. Back in about ${minutesLeft(whole / 2)}\u00a0min.`, act: null });
      expect(said.home!.otto.bar).toBeCloseTo(0.5, 6);
      expect(said.home!.rows.slice(0, 3).map((r) => r.who)).toEqual(Array(3).fill(`Otto · back in about ${minutesLeft(whole / 2)}\u00a0min`));
    });

    it('after that Home is no mission goal: his batch comes back and nothing leads home, no line of his, no task; the badge and the menu’s line stay; the player’s own delivered leads nowhere', () => {
      const { ui, game, said, record, take, end, at } = second();
      const rows = said.home!.rows;
      for (const r of rows) said.act!({ kind: 'tap', id: r.id });
      said.act!({ kind: 'go' });
      ui.tick(0.1);
      take();
      at(400);
      const toasts = game.toasts.length;
      end('delivered', 214);
      for (let i = 0; i < 5; i++) ui.tick(1);
      expect(game.guide).toBeNull();
      ui.tick(TRIP_MAX * 3);
      expect(record().board!.owed.n).toBe(3);
      expect(ui.homeButton()).toEqual({ show: true, badge: 3 });
      for (let i = 0; i < 60; i++) ui.tick(1);
      expect(game.toasts).toHaveLength(toasts);
      expect(game.guide).toBeNull();
      expect(ui.taskLine(' · 400 m')).toBeNull();
      expect(ui.reportMenu((m) => ` · ${Math.round(m)} m`)).toBe('Drive home: Otto has news · 400 m');
      expect(counted.filter((w) => w.startsWith('opening:list') || /cash/.test(w))).toEqual([]);
    });

    it('coming home by themselves: what Otto brought is paid, one more order is on the list; given to Otto it is his last for today; then he is off, and the benchmark is counted with the day’s five paid', () => {
      const { ui, game, said, record, take, end, at } = second();
      for (const r of said.home!.rows) said.act!({ kind: 'tap', id: r.id });
      said.act!({ kind: 'go' });
      ui.tick(0.1);
      take();
      at(400);
      end('delivered', 214);
      ui.tick(TRIP_MAX * 3);
      const owed = record().board!.owed.sum;
      expect(record().board!.owed.n).toBe(3);
      at(0);
      ui.tick(0.1);
      const h = said.home!;
      expect(h).toMatchObject({ first: false, atHome: true, heading: 'Orders today · 1 of 5 open' });
      expect(h.otto).toMatchObject({ line: 'back', says: `Delivered: $${owed} for you. I can take one more today, the rest tomorrow.`, today: `Today: 4 deliveries · $${OTTO_BRINGS + owed} for you` });
      expect(h.rows).toHaveLength(1);
      expect(record().board!.orders.map((o) => o.id)).toEqual([1, 2, 3, 4, 5].map((n) => `opening-d1-${n}`));
      expect(h.step).toEqual({ who: 'otto', text: 'Tap one for Otto' });
      said.act!({ kind: 'tap', id: h.rows[0].id });
      expect(said.home!.otto).toMatchObject({ line: 'last', says: "That's my last one for today. More tomorrow." });
      expect(said.home!.go).toEqual({ kind: 'send', label: 'Send Otto', on: true });
      said.act!({ kind: 'tap', id: h.rows[0].id });
      expect(said.home!.rows[0]).toMatchObject({ mark: 'you', who: 'You drive' });
      expect(said.home!.otto.line).toBe('back');
      expect(said.home!.go).toEqual({ kind: 'drive', label: 'Drive', on: true });
      said.act!({ kind: 'tap', id: h.rows[0].id });
      expect(said.home!.rows[0].mark).toBe('');
      said.act!({ kind: 'tap', id: h.rows[0].id });
      const cash = game.cash;
      dayWords.length = 0;
      said.act!({ kind: 'go' });
      expect(game.cash).toBe(cash + owed);
      expect(game.toasts.at(-1)).toBe(`Otto delivered: +$${owed}`);
      expect(dayWords).toEqual(['otto:collect-sameday', 'otto:batch2', 'otto:daylimit']);
      expect(record().board!).toMatchObject({ ottoDay: OTTO_DAY, owed: { n: 0, sum: 0 } });
      expect(record().board!.orders.slice(0, 3).every((o) => o.paid === D1 && o.sent === D1)).toBe(true);
      const last = record().board!.orders[4];
      expect(record().board!.out).toEqual({ ids: [last.id], left: ottoTripS(last.km), whole: ottoTripS(last.km), at: NOW });
      ui.tapHome();
      expect(said.home!.otto.line).toBe('out');
      expect(said.home!.go).toBeNull();
      said.act!({ kind: 'skip' });
      ui.tick(TRIP_MAX);
      expect(counted.filter((w) => /cash/.test(w))).toEqual([]);
      ui.tapHome();
      expect(said.home!.otto).toMatchObject({ line: 'off', says: `Delivered: $${share(last.pay)} for you. Done for today.`, today: `Today: 5 deliveries · $${OTTO_BRINGS + owed + share(last.pay)} for you` });
      expect(said.home!.rows).toEqual([]);
      expect(said.home!.heading).toBe('Orders today · 0 of 5 open');
      const before = game.cash;
      said.act!({ kind: 'skip' });
      expect(game.cash).toBe(before + share(last.pay));
      expect(counted.filter((w) => /cash/.test(w))).toEqual(['opening:belowcash']);
      expect(counted.filter((w) => w.startsWith('opening:list'))).toEqual([]);
      for (let i = 0; i < 3; i++) {
        ui.tapHome();
        expect(said.home!.rows).toEqual([]);
        expect(said.home!.otto.says).toBe('Done for today.');
        said.act!({ kind: 'skip' });
      }
      expect(game.cash).toBe(before + share(last.pay));
      expect(record().board!.orders).toHaveLength(5);
      vi.setSystemTime(NOW + 86400000);
      ui.tapHome();
      expect(said.home!.heading).toBe('Orders today · 5 of 5 open');
      expect(said.home!.otto.says).toBe('All 5 delivered. Word gets around: 5 orders today.');
      expect(said.home!.step).toEqual({ who: 'otto', text: 'Tap up to 3 for Otto' });
      expect(record().board!).toMatchObject({ day: 2, demand: DEMAND_START, date: D2, made: D2, ottoDay: 0 });
    });

    it('the one more order driven by the player: another is found at the next visit, and Otto keeps his one; the game closed while he is out pays once afterwards', () => {
      const { ui, game, said, record, take, end, at, home } = second();
      for (const r of said.home!.rows) said.act!({ kind: 'tap', id: r.id });
      said.act!({ kind: 'go' });
      ui.tick(0.1);
      take();
      at(400);
      end('delivered', 214);
      ui.tick(1);
      at(0);
      ui.tick(0.1);
      expect(said.home!.otto.line).toBe('out');
      expect(said.home!.rows.filter((r) => r.can)).toHaveLength(1);
      expect(said.home!.step).toEqual({ who: 'you', text: 'Now tap one for yourself' });
      said.act!({ kind: 'tap', id: said.home!.rows.find((r) => r.can)!.id });
      said.act!({ kind: 'go' });
      expect(game.order!.id).toBe('opening-d1-5');
      ui.tick(0.1);
      take();
      at(400);
      end('delivered', 150);
      const closed = JSON.parse(store.kept.get(KEY)!);
      expect(closed.board.out).toBeDefined();
      vi.setSystemTime(NOW + 3600000);
      const next = screen({ cash: game.cash });
      next.ui.wanted(next.visit);
      next.ui.tick(0.1);
      const owed = next.record().board!.owed;
      expect(owed.n).toBe(3);
      Object.assign(next.game.car ?? next.game.me, { x: home.x, y: home.y });
      next.ui.tapHome();
      expect(next.record().board!.orders.map((o) => o.id)).toContain('opening-d1-6');
      expect(next.said.home!.otto.says).toBe(`Delivered: $${owed.sum} for you. I can take one more today, the rest tomorrow.`);
      const cash = next.game.cash;
      next.said.act!({ kind: 'skip' });
      expect(next.game.cash).toBe(cash + owed.sum);
      const third = screen({ cash: next.game.cash });
      third.ui.wanted(third.visit);
      third.ui.tick(0.1);
      Object.assign(third.game.car ?? third.game.me, { x: home.x, y: home.y });
      third.ui.tapHome();
      third.said.act!({ kind: 'skip' });
      expect(third.game.cash).toBe(cash + owed.sum);
      expect(record().board!.owed).toEqual({ n: 0, sum: 0 });
    });

    it('a regular job taken while he is out is asked to be counted; one that was on board before he left, or an order of the list, is not', () => {
      const { ui, game, said } = second();
      for (const r of said.home!.rows.slice(0, 3)) said.act!({ kind: 'tap', id: r.id });
      said.act!({ kind: 'go' });
      dayWords.length = 0;
      ui.tick(1);
      expect(dayWords).toEqual([]);
      game.job = { left: 100, clock0: 100 };
      ui.tick(1);
      ui.tick(1);
      expect(dayWords).toEqual(['opening:jobwhileout']);
      game.job = null;
      ui.tick(1);
      game.job = { order: 'ride', left: 100, clock0: 100 };
      ui.tick(1);
      expect(dayWords).toEqual(['opening:jobwhileout', 'opening:jobwhileout']);
      game.job = null;
      ui.tick(1);
      game.job = { order: 'opening-d1-4', left: 100, clock0: 100 };
      ui.tick(1);
      expect(dayWords).toHaveLength(2);
      game.job = null;
      ui.tick(TRIP_MAX * 3);
      game.job = { left: 100, clock0: 100 };
      ui.tick(1);
      expect(dayWords).toHaveLength(2);
    });

    it('the words, in three languages, and in the page of lines', () => {
      const page = linesPage as string;
      const row = (name: string, col: number): string => {
        const line = page.split('\n').find((l) => l.startsWith(`| ${name} |`));
        expect(line, name).toBeDefined();
        return line!.split('|')[col + 1].trim();
      };
      [en, de, pt].forEach((t, i) => {
        expect(t.openingOttoThree).toBe(row('Home · Otto, the first list: three addresses', i + 1));
        expect(t.openingOttoLast(1)).toBe(row('Home · Otto is given his last of the day', i + 1));
        expect(t.openingOttoLast(2)).toBe(row('Home · Otto is given his last two of the day', i + 1));
        expect(t.openingOttoMore(1)).toBe(row('Home · Otto has one left today', i + 1));
        expect(t.openingOttoMore(2)).toBe(row('Home · Otto has two left today', i + 1));
        expect(t.openingOttoOutN(3, 6).replace(/\u00a0/g, ' ')).toBe(row('Home · Otto is out with three', i + 1));
        expect(t.openingPickOttoN(3)).toBe(row('Home · the first taps, three for Otto', i + 1));
      });
      expect(de.openingOttoThree).toBe('Drei Adressen kann ich mir merken. Gib mir drei, eine bleibt für dich.');
      expect(de.openingOttoLast(1)).toBe('Das ist meine letzte für heute. Morgen wieder.');
    });
  });
});

describe('Otto is off for the day once nothing of today’s list is left for him', () => {
  // The owner, 24 December 2026: "when all his task s are done he can be seen back in the menu feierabend für
  // haute" (he means "Feierabend für heute"). A rule of the trial; the words are drafts.
  const order = (n: number, over: Partial<BoardOrder> = {}): BoardOrder => ({ id: `${ORDER_LIST}1-${n}`, drop: { lon: 0.1 * n, lat: 0.2 }, km: 0.6, pay: 160, at: 'open', ...over });
  const done = (b: Board): OpeningRecord => ({ ...fresh(), stage: 'done', otto: true, brought: true, visited: true, board: b });
  const by = (who: 'otto' | 'me') => ({ at: 'done' as const, by: who });

  it('the rule: not while an order is open for him or he is out; with the last one the player’s, or his five of the day reached, he is off', () => {
    const b = firstBoard([order(1, by('otto')), order(2, by('otto')), order(3, { at: 'mine' })]);
    // every order delivered or taken, he is not out, nothing to report: off, at home and away from it
    expect(homeView(done(b), true).otto.line).toBe('off');
    expect(homeView(done(b), false).otto.line).toBe('off');
    // one still open for him: not off
    const open = firstBoard([order(1, by('otto')), order(2), order(3, { at: 'mine' })]);
    expect(homeView(done(open), true).otto.line).toBe('ready');
    // he is out on the last one: out, not off
    const last = assign(firstBoard([order(1, by('otto')), order(2)]), `${ORDER_LIST}1-2`, null);
    expect(homeView(done(last), true).otto.line).toBe('out');
    // back from it with the player's still on board: he reports, and is off (the sum is with it)
    const back = ottoTick({ ...last, orders: [...last.orders, order(3, { at: 'mine' })] }, TRIP_MAX);
    expect(homeView(done(back), true).otto).toMatchObject({ line: 'off', sum: share(160) });
    // (away from home he asks the player home first, as ever)
    expect(homeView(done(back), false).otto.line).toBe('away');
    const ten = { ...firstBoard([order(1), order(2)]), ottoDay: OTTO_DAY };
    expect(homeView(done(ten), true).otto.line).toBe('off');
    expect(homeView(done({ ...ten, ottoDay: OTTO_DAY - 1 }), true).otto.line).toBe('ready');
    expect(homeView({ ...done(b), visited: false }, true).otto.line).toBe('three');
    expect(homeView({ ...done({ ...b, demand: DEMAND_START }), visited: false }, true).otto.line).toBe('first');
    expect(homeView(done(b), true, noPicks(), 5).otto.line).toBe('newDay');
    expect(homeView(done(firstBoard([])), true).otto.line).toBe('ready');
  });

  it('on the screen: Otto has delivered all but the player’s own, which is on board: Home shows him off for the day, in three languages', () => {
    const { ui, game, said, record, take } = atHome();
    // the player takes one, Otto one after the other all the rest
    const rows = said.home!.rows.map((r) => r.id);
    said.act!({ kind: 'tap', id: rows[0] });
    said.act!({ kind: 'tap', id: rows[1] });
    said.act!({ kind: 'tap', id: rows[1] });
    said.act!({ kind: 'go' });
    ui.tick(0.1);
    take();
    expect(game.order?.id).toBe(rows[1]);
    for (let i = 2; i <= rows.length; i++) {
      ui.tick(TRIP_MAX);
      ui.tapHome();
      // while one is open for him he is never off
      if (i < rows.length) {
        expect(said.home!.otto.line).toBe('back');
        expect(said.home!.otto.says).not.toContain('Done for today');
        said.act!({ kind: 'tap', id: rows[i] });
        said.act!({ kind: 'go' });
      }
    }
    // the last of his is done; the player's own is still on board. He reports it and is off
    const last = record().board!.orders.find((o) => o.id === rows[rows.length - 1])!;
    expect((JSON.parse(store.kept.get(KEY)!) as OpeningRecord).board!.orders.map((o) => o.at).sort()).toEqual(['done', 'done', 'done', 'done', 'mine']);
    expect(said.home!.otto).toMatchObject({ line: 'off', says: `Delivered: $${share(last.pay)} for you. Done for today.` });
    expect(said.home!.rows.map((r) => [r.mark, r.can])).toEqual([['you', false]]);
    const cash = game.cash;
    said.act!({ kind: 'skip' });
    expect(game.cash).toBe(cash + share(last.pay));
    // read again: paid, nothing to report, off
    ui.tapHome();
    expect(said.home!.otto).toMatchObject({ line: 'off', says: 'Done for today.' });
    said.act!({ kind: 'skip' });
    expect(game.cash).toBe(cash + share(last.pay));
    expect([en.openingOttoOff, de.openingOttoOff, pt.openingOttoOff]).toEqual(['Done for today.', 'Feierabend für heute.', 'Por hoje, encerrei.']);
  });
});

describe('Otto is back with something to report: the task, the menu and the badge', () => {
  // The owner, 25 December 2026, with Otto's first delivery of the list done: "At this point the game told me
  // Otto is back from the first delivery but to me it seems nothing s going on." And to the proposal of a task
  // line, a button in the pause menu and the Home button's badge: "Yes build the task box, menu button and badge".
  const order = (n: number, over: Partial<BoardOrder> = {}): BoardOrder => ({ id: `${ORDER_LIST}1-${n}`, drop: { lon: 0.1 * n, lat: 0.2 }, km: 0.6, pay: 160, at: 'open', ...over });
  const done = (board?: Board, over: Partial<OpeningRecord> = {}): OpeningRecord => ({ ...fresh(), stage: 'done', otto: true, brought: true, visited: true, ...(board ? { board } : {}), ...over });
  const out = (): Board => assign(firstBoard([order(1), order(2)]), `${ORDER_LIST}1-1`, null);
  const far = (m: number): string => ` · ${Math.round(m)} m`;
  /** Otto sent out from the first visit to Home, the player at the home with nothing on board */
  const sent = () => {
    const s = atHome();
    const home = { ...s.ui.places()!.home };
    s.said.act!({ kind: 'tap', id: s.said.home!.rows[0].id });
    s.said.act!({ kind: 'go' });
    const his = s.record().board!.orders[0];
    /** the player `off` metres from the home, at `v` m/s (the opening's places are no longer the screen's once it is done) */
    const stand = (_: 'home', off = 0, v = 0) => {
      Object.assign(s.game.car ?? s.game.me, { x: home.x + off, y: home.y });
      s.game.v = v;
    };
    return { ...s, stand, home, his, whole: ottoTripS(his.km) };
  };

  it('the rule: he reports from the moment his delivery ends, by the game’s clock or the wall clock, until Home is closed at the home', () => {
    // out: nothing yet
    expect(ottoToReport(done(out()))).toBe(0);
    expect(ottoReports(done(out()))).toBe(false);
    // done by the game's clock
    const ticked = done(ottoTick(out(), TRIP_MAX));
    expect(ticked.board!.out).toBeUndefined();
    expect(ottoToReport(ticked)).toBe(1);
    expect(ottoReports(ticked)).toBe(true);
    // done by the wall clock, while the page was closed
    const b = out();
    const away = done(ottoAway({ ...b, out: { ...b.out!, at: NOW } }, NOW + 3600000));
    expect(away.board!.out).toBeUndefined();
    expect(ottoReports(away)).toBe(true);
    // kept and read again: still
    expect(ottoReports(readRecord(JSON.stringify(away)))).toBe(true);
    // two finished before a visit: two
    expect(ottoToReport(done({ ...out(), owed: { n: 2, sum: 192 } }))).toBe(2);
    // Home closed at the home: reported
    expect(ottoReports(settle(ticked).record)).toBe(false);
    // it is what `settle` pays, also for a record that finished the opening before his first share was paid
    const old = done(undefined, { brought: false });
    expect(ottoToReport(old)).toBe(1);
    expect(settle(old).pay).toBe(OTTO_BRINGS);
    expect(ottoReports(settle(old).record)).toBe(false);
    expect(ottoReports(done(undefined, { otto: false, brought: false }))).toBe(false);
    // never during the opening's five drives: its last drive home has its own task
    for (const stage of STAGES.filter((x) => x !== 'done')) expect(ottoToReport({ ...ticked, stage })).toBe(0);
  });

  it('what is shown: the badge wherever he reports; the line only with nothing of the player’s own on, away from the home, Home not up', () => {
    const r = done(ottoTick(out(), TRIP_MAX));
    expect(reportShown(r, { idle: true, atHome: false, homeOpen: false })).toEqual({ badge: 1, lead: true });
    // a job or an order of the player's own wins: its task has the box
    expect(reportShown(r, { idle: false, atHome: false, homeOpen: false })).toEqual({ badge: 1, lead: false });
    expect(reportShown(r, { idle: true, atHome: true, homeOpen: false })).toEqual({ badge: 1, lead: false });
    expect(reportShown(r, { idle: true, atHome: false, homeOpen: true })).toEqual({ badge: 1, lead: false });
    expect(reportShown(done(out()), { idle: true, atHome: false, homeOpen: false })).toEqual({ badge: 0, lead: false });
    expect(reportShown(settle(r).record, { idle: true, atHome: false, homeOpen: false })).toEqual({ badge: 0, lead: false });
  });

  it('the beat, as a rule: free driving first, then his line once, then the way; a tap skips it; a job holds it and no second line follows', () => {
    // The owner, 25 December 2026: "Arrow could lead home after some time let s say a few seconds felt like free
    // driving no mission then it pos up. Must keep the tension like in the original so maybe some message pops up
    // in the aftermath to stretch time?" The 6 s and the 4 s are this session's reading for the trial
    expect([REPORT_BEAT_S, REPORT_SAY_S]).toEqual([6, 4]);
    const free = { due: true, free: true };
    /** the game's time in steps of a tenth of a second: when his line was said and when the way first led (s), or null */
    const run = (secs: number, at: (t: number) => Parameters<typeof reportStep>[2], from = noCue()) => {
      let cue = from;
      const seen = { said: [] as number[], led: null as number | null, leads: 0 };
      for (let k = 1; k <= secs * 10; k++) {
        const r = reportStep(cue, 0.1, at(k / 10));
        cue = r.cue;
        if (r.say) seen.said.push(k / 10);
        if (r.lead) seen.leads++;
        if (r.lead && seen.led === null) seen.led = k / 10;
      }
      return { cue, ...seen };
    };
    // nothing to report: nothing, however long
    expect(run(60, () => ({ due: false, free: true }))).toEqual({ cue: noCue(), said: [], led: null, leads: 0 });
    // the plain case: nothing for 6 s, his line at 6 s, once; the way from 10 s on, and it stays
    const plain = run(30, () => free);
    expect(plain.said).toHaveLength(1);
    expect(Math.abs(plain.said[0]! - (REPORT_BEAT_S))).toBeLessThan(0.15);
    expect(Math.abs(plain.led! - (REPORT_BEAT_S + REPORT_SAY_S))).toBeLessThan(0.15);
    expect(plain.leads).toBeGreaterThan(195);
    expect(plain.cue).toMatchObject({ said: true, led: true });
    // the game held, a card up (no step at all, or a step of no time): the beat stands
    expect(reportStep({ t: 3, said: false, led: false }, 0, free)).toEqual({ cue: { t: 3, said: false, led: false }, say: false, lead: false });
    // a job in the beat: the beat begins again after it, whole
    const job = run(30, (t) => ({ due: true, free: t <= 4 || t > 12 }));
    expect(job.said).toHaveLength(1);
    expect(Math.abs(job.said[0]! - (12 + REPORT_BEAT_S))).toBeLessThan(0.15);
    expect(Math.abs(job.led! - (12 + REPORT_BEAT_S + REPORT_SAY_S))).toBeLessThan(0.15);
    // a job between his line and the way: no second line, and the rest of the wait after it
    const late = run(40, (t) => ({ due: true, free: t <= 8 || t > 20 }));
    expect(late.said).toHaveLength(1);
    expect(Math.abs(late.said[0]! - (REPORT_BEAT_S))).toBeLessThan(0.15);
    expect(Math.abs(late.led! - (20 + 2))).toBeLessThan(0.15);
    // a job once the way has led: nothing leads during it; after it the way leads at once, with no beat and no line
    const after = run(60, (t) => ({ due: true, free: t <= 15 || t > 40 }));
    expect(after.said).toHaveLength(1);
    expect(reportStep(after.cue, 0.1, { due: true, free: false })).toMatchObject({ say: false, lead: false });
    expect(reportStep(after.cue, 0.1, free)).toMatchObject({ say: false, lead: true });
    expect(Math.abs(after.leads - (50 + 200))).toBeLessThanOrEqual(2);
    // a tap in the beat (the Home button, "Drive home"), or the way leading home already: at once, and no line ever
    const tap = run(30, (t) => ({ due: true, free: true, skip: t === 3 }));
    expect(tap).toMatchObject({ said: [], led: 3 });
    expect(tap.leads).toBe(271);
    // a tap while something is on: nothing leads over it, and afterwards at once
    const busy = reportStep(noCue(), 0.1, { due: true, free: false, skip: true });
    expect(busy).toMatchObject({ say: false, lead: false, cue: { said: true, led: true } });
    expect(reportStep(busy.cue, 0.1, free)).toMatchObject({ say: false, lead: true });
    // Home has reported: all of it is forgotten, and his next report has its own beat and line
    const next = run(30, (t) => ({ due: t <= 12 || t > 15, free: true }));
    expect(next.said).toHaveLength(2);
    expect(Math.abs(next.said[1]! - (15 + REPORT_BEAT_S))).toBeLessThan(0.15);
    expect(reportStep(plain.cue, 0.1, { due: false, free: true })).toEqual({ cue: noCue(), say: false, lead: false });
  });

  /** the game's time in steps of a tenth of a second */
  const pass = (ui: OpeningUi, secs: number) => {
    for (let k = 0; k < Math.round(secs * 10); k++) ui.tick(0.1);
  };
  const says = (game: { toasts: string[] }) => game.toasts.filter((t) => t.startsWith('Otto: '));

  it('on the screen: his delivery ends on the road; the badge at once; nothing for 6 s; his line, once; no way home until the player asks for it', () => {
    const { ui, game, said, record, stand, home, his, whole } = sent();
    stand('home', 200);
    ui.tick(1);
    // he is out: nothing
    expect(ui.homeButton()).toEqual({ show: true, badge: 0 });
    expect(ui.reportMenu(far)).toBeNull();
    pass(ui, whole);
    expect(record().board!.owed).toEqual({ n: 1, sum: share(his.pay) });
    // the quiet signs are there at once: the badge, and the pause menu's line
    expect(ui.homeButton()).toEqual({ show: true, badge: 1 });
    expect(ui.reportMenu(far)).toBe('Drive home: Otto has news · 200 m');
    // the beat: free driving, no task, no way, no line
    pass(ui, REPORT_BEAT_S - 1.5);
    expect(ui.taskLine(' · 260 m')).toBeNull();
    expect(game.guide).toBeNull();
    expect(says(game)).toEqual([]);
    // his line, on the road: no card, no Home, the game not held, and still no way
    pass(ui, 2);
    expect(says(game)).toEqual(["Otto: I'm back. Come home and I'll report."]);
    expect(said.home).toBeNull();
    expect(game.held).toBe(false);
    expect(game.guide).toBeNull();
    expect(ui.taskLine(' · 260 m')).toBeNull();
    pass(ui, 60);
    expect(game.guide).toBeNull();
    expect(ui.taskLine(' · 260 m')).toBeNull();
    const cash = game.cash;
    ui.wayHome();
    ui.tick(0.1);
    expect(game.guide).toMatchObject({ x: home.x, y: home.y });
    expect(ui.taskLine(' · 260 m')).toBe('Drive home: Otto has news · 260 m');
    game.job = { left: 60, clock0: 60 };
    ui.tick(0.1);
    expect(game.guide).toBeNull();
    expect(ui.taskLine(' · 260 m')).toBeNull();
    expect(ui.homeButton()!.badge).toBe(1);
    pass(ui, 30);
    game.job = null;
    pass(ui, 60);
    expect(game.guide).toBeNull();
    const bank = { x: 320, y: 156 };
    game.guide = bank;
    pass(ui, 3);
    expect(game.guide).toBe(bank);
    game.guide = null;
    ui.wayHome();
    expect(game.guide).toMatchObject({ x: home.x, y: home.y });
    expect(says(game)).toHaveLength(1);
    // home: Home opens by itself and reports; while it is up no line; closed there, all of it is gone
    stand('home');
    ui.tick(0.1);
    expect(said.home!.otto).toMatchObject({ line: 'back' });
    expect(ui.reportMenu(far)).toBeNull();
    expect(game.guide).toBeNull();
    said.act!({ kind: 'skip' });
    expect(game.cash).toBe(cash + share(his.pay));
    expect(ui.homeButton()).toEqual({ show: true, badge: 0 });
    stand('home', 200);
    pass(ui, 30);
    expect(ui.reportMenu(far)).toBeNull();
    expect(ui.taskLine('')).toBeNull();
    expect(game.guide).toBeNull();
    ui.wayHome();
    expect(game.guide).toBeNull();
    expect(says(game)).toHaveLength(1);
  });

  it('a tap in the beat skips it: “Drive home” in the menu, or the Home button; no line of his follows', () => {
    // "Drive home" in the pause menu
    const a = sent();
    a.stand('home', 200);
    pass(a.ui, a.whole + 2);
    expect(a.game.guide).toBeNull();
    a.ui.wayHome();
    expect(a.game.guide).toMatchObject({ x: a.home.x, y: a.home.y });
    expect(a.ui.taskLine(' · 260 m')).toBe('Drive home: Otto has news · 260 m');
    pass(a.ui, 30);
    expect(says(a.game)).toEqual([]);
    expect(a.game.guide).toMatchObject({ x: a.home.x, y: a.home.y });
    store.kept.clear();
    const b = sent();
    b.stand('home', 200);
    pass(b.ui, b.whole + 2);
    b.ui.tapHome();
    expect(b.said.home!.otto).toMatchObject({ line: 'away', says: en.openingOttoAway });
    expect(b.ui.reportMenu(far)).toBeNull();
    b.said.act!({ kind: 'skip' });
    b.ui.tick(0.1);
    expect(b.ui.homeButton()!.badge).toBe(1);
    expect(b.game.guide).toBeNull();
    expect(b.ui.taskLine(' · 260 m')).toBeNull();
    pass(b.ui, 30);
    expect(b.game.guide).toBeNull();
    expect(says(b.game)).toEqual([]);
    // near the home there is no "drive home"; the badge stays
    b.stand('home', HOME_NEAR_M - 1, 5);
    expect(b.ui.reportMenu(far)).toBeNull();
    expect(b.ui.homeButton()!.badge).toBe(1);
  });

  it('a job on board as he comes back: nothing until it ends, then the whole beat; a card up holds it', () => {
    const { ui, game, said, stand, whole } = sent();
    stand('home', 200);
    game.job = { left: 600, clock0: 600 };
    pass(ui, whole + 30);
    expect(ui.homeButton()!.badge).toBe(1);
    expect(ui.reportMenu(far)).toBeNull();
    expect(says(game)).toEqual([]);
    expect(game.guide).toBeNull();
    game.job = null;
    pass(ui, REPORT_BEAT_S - 1);
    expect(says(game)).toEqual([]);
    // something else of the game's is up (a card): the beat waits
    said.blocked = true;
    pass(ui, 20);
    expect(says(game)).toEqual([]);
    said.blocked = false;
    pass(ui, REPORT_BEAT_S + 0.5);
    expect(says(game)).toHaveLength(1);
    pass(ui, 60);
    expect(game.guide).toBeNull();
  });

  it('the wall clock: he ended his delivery while the page was closed, or out of sight: the badge and the menu at once, the beat from then', () => {
    const a = sent();
    vi.setSystemTime(NOW + 3600000);
    const next = screen({ cash: a.game.cash });
    expect(next.ui.wanted(next.visit)).toBe(false);
    expect(next.ui.homeButton()).toEqual({ show: true, badge: 1 });
    const home = readRecord(store.kept.get(KEY) ?? null).places!.home;
    const [hx, hy] = next.world.proj.toLocal(home.lon, home.lat);
    Object.assign(next.game.me, { x: hx + 300, y: hy });
    expect(next.ui.reportMenu(far)).toBe('Drive home: Otto has news · 300 m');
    pass(next.ui, REPORT_BEAT_S + REPORT_SAY_S + 0.5);
    expect(says(next.game)).toHaveLength(1);
    expect(next.game.guide).toBeNull();
    // out of sight and seen again, no page loaded
    vi.setSystemTime(NOW);
    store.kept.clear();
    const b = sent();
    b.stand('home', 200);
    b.ui.tick(1);
    b.ui.away(true);
    expect(b.ui.reportMenu(far)).toBeNull();
    vi.setSystemTime(NOW + 3600000);
    b.ui.away(false);
    expect(b.ui.homeButton()).toEqual({ show: true, badge: 1 });
    expect(b.ui.reportMenu(far)).toBe('Drive home: Otto has news · 200 m');
    // (the game waits behind the menu: no step; the beat begins as it goes on)
    expect(b.game.guide).toBeNull();
    pass(b.ui, REPORT_BEAT_S + 0.5);
    expect(says(b.game)).toHaveLength(1);
    pass(b.ui, 60);
    expect(b.game.guide).toBeNull();
  });

  it('not during the opening’s drives, not on a visit that is not a plain one, not with the switch off', () => {
    // the last drive home of the opening: its own task, and no badge
    const w = onWayHome();
    store.kept.clear();
    expect(w.ui.reportMenu(far)).toBeNull();
    expect(w.ui.taskLine('')).toBe(en.openingBackHome);
    w.ui.wayHome();
    expect(w.ui.taskLine('')).toBe(en.openingBackHome);
    // he reports, and the next visit is a friend's run, or the switch is off
    const a = sent();
    a.stand('home', 200);
    a.ui.tick(a.whole + 1);
    expect(a.ui.reportMenu(far)).not.toBeNull();
    const run = screen({ cash: a.game.cash });
    run.ui.wanted({ ...run.visit, sent: true });
    Object.assign(run.game.me, { x: 400, y: 400 });
    expect(run.ui.homeButton()).toBeNull();
    expect(run.ui.reportMenu(far)).toBeNull();
    for (let k = 0; k < 200; k++) run.ui.tick(0.1);
    expect(run.game.toasts.filter((t) => t.startsWith('Otto: '))).toEqual([]);
    run.ui.wayHome();
    expect(run.game.guide).toBeNull();
    const off = screen({ cash: a.game.cash, trial: { on: false, again: false } });
    off.ui.wanted(off.visit);
    Object.assign(off.game.me, { x: 400, y: 400 });
    expect(off.ui.homeButton()).toBeNull();
    expect(off.ui.reportMenu(far)).toBeNull();
    for (let k = 0; k < 200; k++) off.ui.tick(0.1);
    expect(off.game.toasts.filter((t) => t.startsWith('Otto: '))).toEqual([]);
    off.ui.wayHome();
    expect(off.game.guide).toBeNull();
  });

  it('the words, in three languages, and in the page of lines', () => {
    expect([en.openingOttoNews, de.openingOttoNews, pt.openingOttoNews]).toEqual(['Drive home: Otto has news', 'Fahr nach Hause: Otto berichtet', 'Vá para casa: Otto tem novidades']);
    expect([en.openingGoHome, de.openingGoHome, pt.openingGoHome]).toEqual(['Drive home', 'Nach Hause', 'Para casa']);
    for (const l of [en, de, pt]) {
      expect(linesPage).toContain(l.openingOttoNews);
      expect(linesPage).toContain(`| ${l.openingGoHome} |`);
    }
  });
});

describe('after the opening nothing takes over: praise, 20 quiet seconds, one hint', () => {
  const pass = (ui: OpeningUi, secs: number) => {
    for (let k = 0; k < Math.round(secs * 10); k++) ui.tick(0.1);
  };
  const closed = () => {
    const s = atHome();
    s.said.act!({ kind: 'skip' });
    const { home } = s.record().places!;
    const [x, y] = s.world.proj.toLocal(home.lon, home.lat);
    Object.assign(s.game.car ?? s.game.me, { x: x + 300, y });
    return s;
  };

  it('praise once nothing is on, then 20 seconds of nothing with no station’s card, then the hint, once; a page loaded again gives none', () => {
    const { ui, game, said, record } = closed();
    expect(said.after).toEqual([]);
    expect(game.offerWait!('rush')).toBe(true);
    pass(ui, WELL_S + 0.2);
    expect(said.after).toEqual(['well']);
    pass(ui, CALM_S - 1);
    expect(said.after).toEqual(['well']);
    for (const kind of ['rush', 'clean', 'supply']) expect(game.offerWait!(kind)).toBe(true);
    expect(game.guide).toBeNull();
    pass(ui, 1.2);
    expect(said.after).toEqual(['well', 'hint']);
    expect(game.offerWait!('rush')).toBe(false);
    expect(record().hinted).toBe(true);
    pass(ui, 120);
    expect(said.after).toEqual(['well', 'hint']);
    const next = screen();
    next.ui.wanted(next.visit);
    Object.assign(next.game.me, { x: 400, y: 400 });
    pass(next.ui, 60);
    expect(next.said.after).toEqual([]);
  });

  it('something begun in the quiet ends it with no hint; a card or the map holds the count; loaded again before the hint, it still comes, with no second praise', () => {
    const a = closed();
    pass(a.ui, WELL_S + 5);
    a.said.blocked = true;
    pass(a.ui, 60);
    a.said.blocked = false;
    expect(a.said.after).toEqual(['well']);
    const next = screen();
    next.ui.wanted(next.visit);
    Object.assign(next.game.me, { x: 400, y: 400 });
    pass(next.ui, CALM_S + 0.5);
    expect(next.said.after).toEqual(['hint']);
    store.kept.clear();
    const b = closed();
    pass(b.ui, WELL_S + 5);
    b.game.order = { id: 'ride', pick: { lon: 0, lat: 0 }, drop: { lon: 0, lat: 0 }, pay: 100 } as typeof b.game.order;
    b.ui.tick(0.1);
    b.game.order = null;
    pass(b.ui, 60);
    expect(b.said.after).toEqual(['well']);
  });

  it('the count itself: it waits for the end of the player’s own order before the praise', () => {
    let c = calmBegins();
    for (let i = 0; i < 100; i++) c = calmStep(c, 1, { free: false, shown: true }).calm;
    expect(c).toEqual(calmBegins());
    const w = calmStep(c, WELL_S, { free: true, shown: true });
    expect(w).toMatchObject({ well: true, hint: false });
    expect(calmStep(w.calm, CALM_S, { free: true, shown: true })).toEqual({ calm: noCalm(), well: false, hint: true });
    expect(calmStep(noCalm(), 100, { free: true, shown: true })).toMatchObject({ well: false, hint: false });
  });

  it('a train sounds its horn as it comes into the picture, not again while it is there or just out of it', () => {
    expect(hornDue(undefined, 50)).toBe(true);
    expect(hornDue(50, 50.1)).toBe(false);
    expect(hornDue(50, 50 + HORN_AGAIN_S - 1)).toBe(false);
    expect(hornDue(50, 51 + HORN_AGAIN_S)).toBe(true);
  });

  it('the record keeps the hint and the taxi’s introduction, each once a game', () => {
    const r: OpeningRecord = { ...fresh(), stage: 'done', hinted: true, cab: true };
    expect(readRecord(JSON.stringify(r))).toMatchObject({ hinted: true, cab: true });
    expect(readRecord(JSON.stringify({ ...fresh(), stage: 'done' }))).not.toHaveProperty('cab');
    const { ui, record } = closed();
    expect(ui.cabDue()).toBe(true);
    ui.cabSeen();
    expect(ui.cabDue()).toBe(false);
    expect(record().cab).toBe(true);
  });
});
