import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Game } from '../src/game/game';
import {
  ARRIVE_M, ARRIVE_SPEED, arrived, begun, choose, DEBT, debtText, DELIVERY_HOLD, DELIVERY_PAY, dropFor, EDGE_M, FEEDBACK_S, fresh, inVan, KEY, LIMP_HP, loadRecord, ORDER, ORDER_MORE,
  ottoAfter, OTTO_BRINGS, OTTO_RENT, pickPlaces, PLACES, readRecord, STAGES, storeRecord, type Cand, type OpeningRecord, type PlacesWorld,
} from '../src/game/opening';
import { RoadNet } from '../src/game/roads';
import { openingTrial } from '../src/openingTrial';
import { OpeningUi, type OpeningHost } from '../src/openingUi';
import { OPENING } from '../src/linkCount';
import { metres, money as moneyOf } from '../src/i18n';
import { en } from '../src/lang/en';
import { de } from '../src/lang/de';
import { pt } from '../src/lang/pt';
import linesPage from '../docs/opening-lines.md?raw';

/** every word that would be counted, as "kind:word" */
const counted: string[] = [];
vi.mock('../src/linkCount', async (original) => ({
  ...(await original<typeof import('../src/linkCount')>()),
  countOpening: (stage: string) => void counted.push(`opening:${stage}`),
  countOpeningHomeTime: (s: number) => void counted.push(`opening:home-time:${Math.round(s)}`),
  countOpeningHarm: (w: string) => void counted.push(`opening:${w}`),
  countOtto: (w: string) => void counted.push(`otto:${w}`),
  countPump: (w: string) => void counted.push(`pump:${w}`),
  countPlay: (kind: string, word: string) => void counted.push(`${kind}:${word}`),
}));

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
  store = storage();
  vi.stubGlobal('localStorage', store);
});

afterEach(() => {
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

describe('the switch of the trial', () => {
  it('is on with ?try=haulage, on a preview or the dev server only', () => {
    expect(openingTrial('?try=haulage', true)).toEqual({ on: true, again: false });
    expect(openingTrial('?try=nochristmas,haulage', true)).toEqual({ on: true, again: false });
    expect(openingTrial('?try=haulage', false)).toEqual({ on: false, again: false });
    expect(openingTrial('?try=haulage,again', false)).toEqual({ on: false, again: false });
  });

  it('is off without the word, for another trial’s word, and for a word that only looks like it', () => {
    expect(openingTrial('', true)).toEqual({ on: false, again: false });
    expect(openingTrial('?try=pump', true)).toEqual({ on: false, again: false });
    expect(openingTrial('?try=haulages', true)).toEqual({ on: false, again: false });
    expect(openingTrial('?haulage', true)).toEqual({ on: false, again: false });
  });

  it('begins again with a second word, which alone does nothing', () => {
    expect(openingTrial('?try=haulage,again', true)).toEqual({ on: true, again: true });
    expect(openingTrial('?try=again', true)).toEqual({ on: false, again: false });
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
  const said = { coach: null as string | null, caption: null as string | null, first: false, blocked: false, touch: false, paid: 0, films: 0 };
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
/** on to Otto's offer, his card up: the stage `offer` */
function atOffer(over: Parameters<typeof screen>[0] = {}) {
  const s = atBreakdown(over);
  const { ui, game, cards, stand } = s;
  stand('pump');
  game.pump = true;
  ui.tick(0.1);
  game.car!.hp = 100;
  expect(ui.repaired()).toBe(true);
  game.pump = false;
  ui.tick(0.1);
  cards[0].answer(true);
  ui.tick(0.1);
  cards.shift();
  counted.length = 0;
  return s;
}

/** on from Otto's offer with a yes, his line read: the player's own delivery of the two is on; the stage `shared` */
function atShared(over: Parameters<typeof screen>[0] = {}) {
  const s = atOffer(over);
  s.cards[0].answer(true);
  s.cards[1].answer(true);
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
  s.end('delivered', cash);
  s.ui.tick(FEEDBACK_S);
  s.ui.tick(0.1);
  return s;
}
/** home again, Otto's closing card up */
function atHome(over: Parameters<typeof screen>[0] = {}, cash = 180) {
  const s = onWayHome(over, cash);
  s.stand('home');
  s.ui.tick(0.1);
  counted.length = 0;
  return s;
}
/** the road spot beside the town's pump, where the game lays its package */
function pumpSpot(w: ReturnType<typeof town>): { x: number; y: number } {
  const n = w.roads.nearest(w.services[0].x, w.services[0].y, 150, 'traffic')!;
  const [x, y] = w.roads.point(n.line, n.s);
  return { x, y };
}

describe('the one delivery', () => {
  it('is an order of the game’s own, from where the van stands to the customer, on the game’s clock, which does not run out', () => {
    const { ui, game, cards, record, take } = atDelivery();
    expect(record().stage).toBe('delivery');
    expect(game.orders).toHaveLength(0);
    ui.tick(0.1);
    expect(game.orders).toHaveLength(1);
    const [px, py] = game.pos();
    expect(game.order).toEqual({ id: ORDER, pick: game.world.proj.toLngLat(px, py), drop: record().places!.customer, pay: DELIVERY_PAY, say: '' });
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
    expect(cards[1]).toMatchObject({ kicker: '', text: 'The van is done for today. Get it to the pump.', yes: 'Got it', no: '' });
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
    const { ui, game, stand } = atBreakdown();
    ui.tick(0.1);
    expect(game.car!.dent).toBe(0);
    expect(game.lawOff).toBe(true);
    stand('pump');
    game.pump = true;
    ui.tick(0.1);
    game.car!.hp = 100;
    ui.repaired();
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
    const { ui, game, cards } = atOffer();
    cards[0].answer(false);
    cards[1].answer(true);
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

  it('the free repair is due only on the way to the pump, and once', () => {
    const d = atDelivery();
    expect(d.ui.repairDue()).toBe(false);
    expect(d.ui.repaired()).toBe(false);
    store = storage();
    vi.stubGlobal('localStorage', store);
    const { ui, game, cards, stand, record } = atBreakdown();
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
    game.car!.hp = 100;
    expect(ui.repaired()).toBe(true);
    expect(counted).toEqual(['opening:pump', 'opening:repaired']);
    expect(record()).toMatchObject({ stage: 'offer', free: true });
    expect(ui.repairDue()).toBe(false);
    expect(ui.repaired()).toBe(false);
    // (the delivery paid 150 in these tests; the repair took nothing)
    expect(game.cash).toBe(50 + OTTO_RENT + 150);
    ui.tick(0.1);
    expect(game.car!.hp).toBe(100);
    expect(cards[0]).toMatchObject({ kicker: 'The pump', text: 'For your uncle\'s van? This one is on the house.', yes: 'Got it', no: '' });
    expect(game.teamTarget).toBeNull();
    expect(game.guide).toBeNull();
    expect(game.rings.filter((r) => r.on)).toEqual([]);
  });

  it('a made-up pump: the opening repairs on arrival, counted as the pump’s free repair', () => {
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
    expect(game.car!.hp).toBe(100);
    expect(counted).toEqual(['opening:pump', 'pump:free', 'opening:repaired']);
    expect(record()).toMatchObject({ stage: 'offer', free: true });
    ui.tick(0.1);
    expect(cards[0].text).toBe('For your uncle\'s van? This one is on the house.');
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

  it('comes after the pump man’s line: two wait, he would take one', () => {
    const { cards } = atOffer({ name: 'Ada' });
    expect(cards).toHaveLength(1);
    expect(cards[0]).toMatchObject({ kicker: 'Otto', title: 'Ada Haulage', text: 'Two deliveries are waiting. I could take one with my van. What do you say?', yes: 'Take one, Otto', no: 'I\'ll drive myself' });
  });

  it('a no: nothing is taken, the offer stands, the player drives one, and he asks again at its end', () => {
    for (const outcome of ['delivered', 'late', 'dropped'] as const) {
      store = storage();
      vi.stubGlobal('localStorage', store);
      const { ui, game, cards, record, take, end } = atOffer();
      counted.push('otto:shown');
      const before = record();
      const cash = game.cash;
      cards[0].answer(false);
      expect(counted).toEqual(['otto:shown', 'otto:no']);
      expect(record()).toEqual({ ...before, asks: 1, s: record().s });
      expect(game.cash).toBe(cash);
      expect(ui.running()).toBe(true);
      expect(cards[1]).toMatchObject({ kicker: 'Otto', text: 'All right. The offer stands.', yes: 'Got it', no: '' });
      expect(game.orders).toHaveLength(1);
      cards[1].answer(true);
      expect(game.order).toMatchObject({ id: ORDER_MORE, pay: DELIVERY_PAY });
      const [px, py] = game.pos();
      const [dx, dy] = game.world.proj.toLocal(game.order!.drop.lon, game.order!.drop.lat);
      expect(Math.hypot(dx - px, dy - py)).toBeGreaterThanOrEqual(150);
      expect(Math.max(Math.abs(dx), Math.abs(dy))).toBeLessThanOrEqual(750 - EDGE_M);
      // while it is driven he does not ask
      ui.tick(1);
      take();
      ui.tick(1);
      expect(cards).toHaveLength(2);
      // its clock is the game's own and runs out as any does: only the first delivery's is held
      game.job!.left = 3;
      ui.tick(1);
      expect(game.job!.left).toBe(3);
      end(outcome, 130);
      ui.tick(0.1);
      if (outcome === 'delivered') {
        // the same delivered moment as any of the opening's: summed, and his ask waits a beat
        expect(cards).toHaveLength(2);
        ui.tick(FEEDBACK_S - 0.3);
        expect(cards).toHaveLength(2);
        ui.tick(FEEDBACK_S);
        ui.tick(0.1);
      }
      expect(cards[2]).toMatchObject({ kicker: 'Otto', text: 'Two again. Shall I take one this time?', yes: 'Take one, Otto', no: 'I\'ll drive myself' });
      expect(counted).toEqual(['otto:shown', 'otto:no', 'otto:shown']);
      expect(record()).toEqual({ ...before, asks: 1, s: record().s, ...(outcome === 'delivered' ? { earned: (before.earned ?? 0) + 130 } : {}) });
      expect(game.lawOff).toBe(true);
      // and a second no is the same again
      cards[2].answer(false);
      expect(record().asks).toBe(2);
      expect(cards[3].text).toBe('All right. The offer stands.');
      expect(game.cash).toBe(cash + (outcome === 'delivered' ? 130 : 0));
      counted.length = 0;
    }
  });

  it('a yes: he takes one and the rent stops; nothing is paid at the yes, and the opening is not done yet', () => {
    const { ui, game, cards, record, take, end } = atOffer();
    const cash = game.cash;
    cards[0].answer(true);
    expect(counted).toEqual(['otto:yes']);
    expect(record()).toMatchObject({ stage: 'shared', otto: true, asks: 0 });
    expect(record().brought).toBeUndefined();
    expect(ui.running()).toBe(true);
    // (his line ends in a question: the button answers it) the line of the lines page, without a sum
    expect(cards[1]).toMatchObject({ kicker: 'Otto', text: 'Good. I drive for you now, so the rent stops. Fair?', yes: 'OK', no: '' });
    expect([de.garageOfferOk, pt.garageOfferOk]).toEqual(['OK', 'OK']);
    expect(game.cash).toBe(cash);
    expect(game.orders).toHaveLength(1);
    cards[1].answer(true);
    expect(game.order).toMatchObject({ id: ORDER_MORE, pay: DELIVERY_PAY });
    expect(game.cash).toBe(cash);
    // the opening still runs: no fines, and no station's card of any kind
    ui.tick(1);
    expect(game.lawOff).toBe(true);
    expect(game.offerWait!('supply')).toBe(true);
    expect(game.offerWait!('clean')).toBe(true);
    // it cannot be lost: too late or put down, it begins again from where the player is, and nothing is said or counted
    take();
    ui.tick(1);
    end('late');
    ui.tick(0.1);
    expect(game.order).toMatchObject({ id: ORDER_MORE });
    expect(game.orders).toHaveLength(3);
    expect(record().stage).toBe('shared');
    expect(cards).toHaveLength(2);
    expect(record().earned).toBe(150);
    expect(counted).toEqual(['otto:yes']);
  });

  it('the player’s own delivery after a yes: the delivered moment, then the way and the task lead home, and nothing else speaks', () => {
    const { ui, game, cards, record, take, end, stand } = atShared();
    ui.tick(0.1);
    take();
    ui.tick(0.1);
    const orders = game.orders.length;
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
    stand('home');
    ui.tick(0.1);
    expect(cards).toHaveLength(1);
    expect(cards[0].kicker).toBe('Otto');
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

  it('home: one card in Otto’s voice closes the opening: his delivery beside the rent, the player’s own, the open jobs; his share is paid there, once, and “done” is counted there', () => {
    const { ui, game, cards, record, said, world } = atHome({ name: 'Ada' });
    const cash = game.cash;
    const home = ui.places()!.home;
    const pump = pumpSpot(world);
    const far = metres(Math.hypot(pump.x - home.x, pump.y - home.y));
    expect(cards).toHaveLength(1);
    expect(cards[0]).toMatchObject({ kicker: 'Otto', title: 'Ada Haulage', yes: 'Show me the way', no: '' });
    // (the number and its unit stay on one line)
    expect(far).toMatch(/^\d+ m$/);
    expect(cards[0].text).toBe(`Mine is delivered: $96 for you today. The rent was $72. Your own deliveries brought $330. Open now: Supply run (${far.replace(' ', '\u00a0')}).`);
    // nothing is paid or counted while it is read
    ui.tick(1);
    expect(cards).toHaveLength(1);
    expect(counted).toEqual([]);
    expect(game.cash).toBe(cash);
    expect(record().stage).toBe('back');
    expect(ui.running()).toBe(true);
    cards[0].answer(true);
    expect(counted).toEqual(['opening:done']);
    expect(game.cash).toBe(cash + OTTO_BRINGS);
    expect(record()).toMatchObject({ stage: 'done', otto: true, brought: true, earned: 330 });
    // his delivery is said as a delivery, with the delivery's sound and the cash's blink
    expect(game.toasts.at(-1)).toBe('Otto delivered: +$96');
    // the opening's own order was no station's job: the pump it was taken at hands its package out, so the
    // button does not lead to a pump where no card asks (seen in the browser: 8 s at the pump, no card)
    expect(game.forgetLast).toHaveBeenCalledTimes(1);
    expect(game.sounds).toEqual(['deliver']);
    expect(said.paid).toBe(1);
    expect(game.onSave).toHaveBeenCalled();
    // the trial's own rules end here
    expect(ui.running()).toBe(false);
    expect(game.lawOff).toBe(false);
    expect(game.cars.every((c) => c.dent === 1)).toBe(true);
    expect(game.teamTarget).toBeNull();
    expect(game.rings.every((r) => !r.on)).toBe(true);
    expect(ui.cashText(game.cash)).toBeNull();
    expect(ui.repairDue()).toBe(false);
    // none of today's words for the first minutes, from the first card to the last
    expect(counted.some((w) => w.startsWith('tour:') || w.startsWith('journey:'))).toBe(false);
  });

  it('after the closing card nothing starts by itself: the way leads to the nearest station, whose own card asks there, and the police’s card is kept back meanwhile', () => {
    const { ui, game, cards, world } = atHome();
    const pump = pumpSpot(world);
    const orders = game.orders.length;
    cards[0].answer(true);
    for (let i = 0; i < 60; i++) ui.tick(1);
    expect(game.orders).toHaveLength(orders);
    expect(game.order).toBeNull();
    expect(game.job).toBeNull();
    expect(cards).toHaveLength(1);
    expect(game.guide).toEqual(pump);
    expect(game.teamTarget).toBeNull();
    expect(ui.taskLine(' · 400 m')).toBe('Supply run · 400 m');
    // the stations' own cards ask again; the police's waits only where the card was closed, so that none comes
    // up unasked at the home: "Police jobs can stay optional", and sixty metres on they can be taken
    expect(game.offerWait!('supply')).toBe(false);
    expect(game.offerWait!('rush')).toBe(false);
    expect(game.offerWait!('clean')).toBe(true);
    game.v = 10;
    for (let i = 0; i < 5; i++) ui.tick(1);
    expect(game.offerWait!('clean')).toBe(true);
    ui.tick(1.1);
    expect(game.offerWait!('clean')).toBe(false);
    expect(game.guide).toEqual(pump);
    // there, stopped: the way ends, and the station's card is the game's own
    game.car!.x = pump.x + 5;
    game.car!.y = pump.y;
    game.v = 3;
    ui.tick(0.1);
    expect(game.guide).toEqual(pump);
    game.v = 0;
    ui.tick(0.1);
    expect(game.guide).toBeNull();
    expect(ui.taskLine(' · 5 m')).toBeNull();
    expect(game.offerWait!('clean')).toBe(false);
    expect(cards).toHaveLength(1);
    expect(game.orders).toHaveLength(orders);
  });

  it('a job taken on the way ends that way too; and where no station is near, the card says where deliveries are found and leads nowhere', () => {
    const a = atHome();
    a.cards[0].answer(true);
    a.ui.tick(1);
    expect(a.game.guide).not.toBeNull();
    a.game.job = { left: 60, clock0: 60 };
    a.ui.tick(1);
    expect(a.game.guide).toBeNull();
    expect(a.game.offerWait!('clean')).toBe(false);

    // another way asked for on the big map (to a bank, to the police) is the way from then on: the task line
    // does not name the station's job for it
    store = storage();
    vi.stubGlobal('localStorage', store);
    const g = atHome();
    g.cards[0].answer(true);
    g.ui.tick(1);
    const bank = { x: 320, y: 156 };
    g.game.guide = bank;
    g.ui.tick(1);
    expect(g.game.guide).toBe(bank);
    expect(g.ui.taskLine(' · 300 m')).toBeNull();
    g.game.guide = null;
    g.ui.tick(1);
    expect(g.game.guide).toBeNull();

    // the next square is swapped in while the card is read: the button leads to the station where it lies in
    // the new square, not to the old square's spot read in the new one (seen in the browser: "Supply run ·
    // 310 m" after a card that said 730 m)
    store = storage();
    vi.stubGlobal('localStorage', store);
    const r = atHome();
    const was = pumpSpot(r.world);
    (r.game as { world: unknown }).world = { ...r.world, proj: { toLocal: (lon: number, lat: number): [number, number] => [lon * 1000 - 50, lat * 1000], toLngLat: (x: number, y: number) => ({ lon: (x + 50) / 1000, lat: y / 1000 }) } };
    r.cards[0].answer(true);
    r.ui.tick(1);
    expect(r.game.guide!.x).toBeCloseTo(was.x - 50, 6);
    expect(r.game.guide!.y).toBeCloseTo(was.y, 6);

    // the square is loaded afresh around the player once the opening lets go of it: the way is kept over that,
    // to the same station where it lies in the new square (seen in the browser check: the way was gone)
    store = storage();
    vi.stubGlobal('localStorage', store);
    const c = atHome();
    c.cards[0].answer(true);
    c.ui.tick(1);
    const before = { ...c.game.guide! };
    const moved = { ...c.world, proj: { toLocal: (lon: number, lat: number): [number, number] => [lon * 1000 - 50, lat * 1000], toLngLat: (x: number, y: number) => ({ lon: (x + 50) / 1000, lat: y / 1000 }) } };
    (c.game as { world: unknown }).world = moved;
    c.ui.tick(1);
    expect(c.game.guide).toEqual({ x: before.x - 50, y: before.y });
    expect(c.ui.taskLine('')).toBe('Supply run');
    expect(c.game.offerWait!('clean')).toBe(true);
    // and it ends where the station lies outside the new square
    (c.game as { world: unknown }).world = { ...moved, half: 10 };
    c.ui.tick(1);
    expect(c.game.guide).toBeNull();
    expect(c.ui.taskLine('')).toBeNull();

    store = storage();
    vi.stubGlobal('localStorage', store);
    const b = onWayHome();
    b.world.services.length = 0;
    b.stand('home');
    b.ui.tick(0.1);
    expect(b.cards[0]).toMatchObject({ kicker: 'Otto', yes: 'Got it', no: '' });
    expect(b.cards[0].text).toBe('Mine is delivered: $96 for you today. The rent was $72. Your own deliveries brought $330. New deliveries are coming in: look for the rings on the street.');
    b.cards[0].answer(true);
    b.ui.tick(1);
    expect(b.game.guide).toBeNull();
    expect(b.ui.taskLine('')).toBeNull();
    expect(b.game.offerWait!('clean')).toBe(false);
  });

  it('a home’s package from a save carried into the trial is not offered once the opening is begun, nor after it; with the switch off it is left alone', () => {
    const windows = { at: { lat: 0, lon: 0 } };
    const s = atHome();
    s.game.special = windows;
    s.ui.tick(0.1);
    expect(s.game.special).toBeNull();
    s.cards[0].answer(true);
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
    s.cards[0].answer(true);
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
      s.cards[0].answer(true);
      expect(s.game.cash).toBe(most);
      expect(s.game.toasts).toEqual([said]);
      expect(s.record()).toMatchObject({ stage: 'done', brought: true });
    }
    // no delivery could be paid: nothing is said to have been earned
    store = storage();
    vi.stubGlobal('localStorage', store);
    expect(atHome({ before: true }, -150).cards[0].text).not.toContain('Your own deliveries');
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

  it('at Otto’s offer: he asks at once, with the line of a first or a later ask; the repair is not due again', () => {
    const first = atOffer();
    const next = again(first.game.cash);
    expect(next.ui.stage()).toBe('offer');
    expect(next.ui.repairDue()).toBe(false);
    next.ui.tick(0.1);
    expect(next.cards[0].text).toBe('Two deliveries are waiting. I could take one with my van. What do you say?');
    expect(next.game.car!.dent).toBe(1);
    expect(next.game.car!.hp).toBe(100);
    // after a no, on the delivery: a page loaded again asks at once, with the later line
    next.cards[0].answer(false);
    next.cards[1].answer(true);
    const third = again(first.game.cash);
    expect(third.record().asks).toBe(1);
    third.ui.tick(0.1);
    expect(third.cards[0].text).toBe('Two again. Shall I take one this time?');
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

  it('on the way home, and with the closing card up: Otto’s card comes again at home, and his share is paid once', () => {
    const first = atHome();
    const cash = first.game.cash;
    // the card was up and not answered: nothing was paid
    expect(first.record()).toMatchObject({ stage: 'back', earned: 330 });
    expect(first.record().brought).toBeUndefined();
    const next = again(cash);
    expect(next.ui.stage()).toBe('back');
    expect(next.ui.arriveLine()).toBe('Drive home: Otto is waiting');
    // the visit starts at the home: the card is there at once, with what the deliveries brought before the reload
    next.ui.tick(0.1);
    next.ui.tick(0.1);
    expect(next.cards).toHaveLength(1);
    expect(next.cards[0].text).toContain('Mine is delivered: $96 for you today. The rent was $72. Your own deliveries brought $330.');
    expect(next.game.cash).toBe(cash);
    next.cards[0].answer(true);
    expect(next.game.cash).toBe(cash + OTTO_BRINGS);
    expect(next.record()).toMatchObject({ stage: 'done', brought: true });
    // and the page loaded once more: the opening is over, nothing is paid again
    const third = screen({ cash: next.game.cash });
    expect(third.ui.wanted(third.visit)).toBe(false);
    third.ui.tick(1);
    expect(third.cards).toHaveLength(0);
    expect(third.game.cash).toBe(cash + OTTO_BRINGS);
    // a record that says he was paid, on the way home (it cannot be written so, but it is read so): not paid again
    store.kept.set(KEY, JSON.stringify({ ...next.record(), stage: 'back' }));
    const fourth = again(third.game.cash);
    fourth.ui.tick(0.1);
    fourth.ui.tick(0.1);
    fourth.cards[0].answer(true);
    expect(fourth.game.cash).toBe(cash + OTTO_BRINGS);
    expect(fourth.game.toasts).not.toContain('Otto delivered: +$96');
    expect(fourth.record().stage).toBe('done');
  });

  it('when it is done: the opening is not for this browser again, and the tour is kept away', () => {
    const first = atHome();
    first.cards[0].answer(true);
    expect(first.record().stage).toBe('done');
    const next = screen({ cash: first.game.cash });
    expect(next.ui.wanted(next.visit)).toBe(false);
    expect(next.ui.running()).toBe(false);
    expect(next.ui.begun()).toBe(true);
    expect(next.ui.begin()).toBe(false);
    next.ui.tick(1);
    expect(next.cards).toHaveLength(0);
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
    | 'openingBreakdown' | 'openingPumpSays' | 'openingOttoOffer' | 'openingOttoYes' | 'openingOttoNo' | 'openingOttoAfterYes' | 'openingOttoAfterNo' | 'openingOttoAgain']> = [
    ['4 · The customer', 'openingCustomerSays'],
    ['4 · The van breaks down', 'openingBreakdown'],
    ['5 · The pump, the free repair', 'openingPumpSays'],
    ['5 · Otto\'s offer', 'openingOttoOffer'],
    ['Yes', 'openingOttoYes'],
    ['No', 'openingOttoNo'],
    ['After a yes', 'openingOttoAfterYes'],
    ['After a no', 'openingOttoAfterNo'],
    ['Otto asks again', 'openingOttoAgain'],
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

describe("Otto's delivery after a yes is worth more than the rent given up", () => {
  it('brings more than today’s rent, and the amounts are the ones written down', async () => {
    const { OTTO_BRINGS, OTTO_RENT, DEBT } = await import('../src/game/opening');
    expect(OTTO_BRINGS).toBeGreaterThan(OTTO_RENT);
    expect([DEBT, OTTO_RENT, OTTO_BRINGS]).toEqual([750, 72, 96]);
  });
  it('the end at home is said in all three languages, as the lines page has it: the way home, his report with the sum and the rent, the player’s own, the open jobs, and the button', () => {
    const table = new Map<string, string[]>(
      (linesPage as string).split('\n').filter((l) => l.startsWith('| ')).map((l) => l.split('|').slice(1, -1).map((c) => c.trim())).map(([beat, ...lines]): [string, string[]] => [beat, lines]),
    );
    const langs = [['en', en], ['de', de], ['pt', pt]] as const;
    // (the page writes a plain space where the game's money has one that does not break)
    const money = (n: number, l: 'en' | 'de' | 'pt') => moneyOf(n, l).replace(/\u00a0/g, ' ');
    langs.forEach(([l, t], i) => {
      expect(t.openingBackHome).toBe(table.get('After the shared delivery, the task')![i]);
      expect(t.openingOttoReport(money(OTTO_BRINGS, l), money(OTTO_RENT, l))).toBe(table.get('Home · Otto reports')![i]);
      expect(t.openingYouEarned(money(330, l))).toBe(table.get('Home · the player\'s own deliveries')![i]);
      expect(t.openingOrdersOpen(`${t.jobSupply} (${metres(420, l)}), ${t.jobRush} (${metres(650, l)})`)).toBe(table.get('Home · the open jobs')![i]);
      expect(t.openingOrdersNone).toBe(table.get('Home · no station near')![i]);
      expect(t.openingNext).toBe(table.get('Home · the button')![i]);
      // his share is said as a delivery in all three (the game's line for a driver's trip is "Otto · +US$ 96" in Portuguese)
      expect(t.openingOttoPaid(money(OTTO_BRINGS, l))).toBe(table.get("Home · as Otto's share is paid")![i]);
      // the yes names no sum any more: his delivery is reported and paid at home
      expect(t.openingOttoAfterYes).not.toMatch(/\d/);
      expect('openingOttoBrings' in t).toBe(false);
    });
  });
});
