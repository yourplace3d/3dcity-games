import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Game } from '../src/game/game';
import {
  ARRIVE_M, ARRIVE_SPEED, arrived, begun, choose, DEBT, debtText, EDGE_M, fresh, inVan, KEY, loadRecord, OTTO_RENT, pickPlaces, PLACES,
  readRecord, STAGES, storeRecord, type Cand, type OpeningRecord, type PlacesWorld,
} from '../src/game/opening';
import { RoadNet } from '../src/game/roads';
import { openingTrial } from '../src/openingTrial';
import { OpeningUi, type OpeningHost } from '../src/openingUi';
import { OPENING } from '../src/linkCount';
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
    expect(fresh()).toEqual({ v: 1, stage: 'lawyer', places: null, debt: false, rent: false, free: false, driving: false, otto: false, s: 0 });
  });

  it('keeps what it wrote, and nothing it does not know', () => {
    const places = Object.fromEntries(PLACES.map((k) => [k, { lon: 1, lat: 2 }])) as unknown as OpeningRecord['places'];
    const r: OpeningRecord = { v: 1, stage: 'home', places, debt: true, rent: false, free: false, driving: false, otto: false, s: 61.5 };
    storeRecord(r);
    expect([...store.kept.keys()]).toEqual([KEY]);
    expect(loadRecord()).toEqual(r);
    expect(readRecord(JSON.stringify({ ...r, s: -4, debt: 'yes', name: 'Ada' }))).toEqual({ ...r, s: 0, debt: false });
  });

  it('the van from the drive home on, and begun once places are laid out', () => {
    expect(STAGES.filter(inVan)).toEqual(['home', 'gate', 'delivery', 'pump', 'offer']);
    expect(begun(fresh())).toBe(false);
    expect(begun({ ...fresh(), stage: 'done' })).toBe(true);
    expect(begun({ ...fresh(), places: {} as OpeningRecord['places'] })).toBe(true);
  });
});

describe('the minus on the cash', () => {
  const money = (n: number) => `$${n.toLocaleString('en-US')}`;
  it('shows only while the debt is on: the debt less the cash carried, and never a plus', () => {
    expect(debtText(fresh(), 0, money)).toBeNull();
    const owing = { ...fresh(), stage: 'home' as const, debt: true };
    expect(debtText(owing, 0, money)).toBe('−$1,200');
    expect(debtText(owing, 50, money)).toBe('−$1,150');
    expect(debtText(owing, 5000, money)).toBe('−$1,200');
    expect(debtText({ ...owing, debt: false }, 50, money)).toBeNull();
    expect(debtText({ ...owing, stage: 'done' }, 50, money)).toBeNull();
    expect(DEBT).toBe(1200);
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

type FakeCar = { kind: string; x: number; y: number; th: number; hp: number; dent: number; gone: boolean; driver: string };

/** The opening's screen over a game that is only what it asks of one, in the town above. */
function screen(over: { trial?: OpeningHost['trial']; cash?: number; name?: string; world?: ReturnType<typeof town> } = {}) {
  const world = over.world ?? town();
  const car = (kind: string, x: number, y: number, th = 0): FakeCar => ({ kind, x, y, th, hp: 100, dent: 1, gone: false, driver: 'none' });
  const game = {
    world, cars: [car('sedan', 0, 4)] as FakeCar[], car: null as FakeCar | null, me: { x: 3, y: 5 }, v: 0, cash: over.cash ?? 0,
    ticks: [] as Array<(dt: number) => void>, landed: true, held: false, recovering: false, lawOff: false,
    teamTarget: null as { x: number; y: number } | null, guide: null, offerWait: null as (() => boolean) | null,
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
  const said = { coach: null as string | null, caption: null as string | null, first: false, blocked: false, touch: false };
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
  return { ui, game, cards, said, visit, getIn, stand, record, world };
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
    expect(s.ui.begin()).toBe(false);
    expect(s.ui.running()).toBe(false);
    expect(s.ui.begun()).toBe(false);
    expect(counted).toEqual([]);
    expect(store.kept.has(KEY)).toBe(false);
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
    expect(ui.cashText(game.cash)).toBe('−$1,150');
    const sedan = game.car!;
    cards[1].answer(true);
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
    expect(ui.cashText(game.cash)).toBe('−$1,150');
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
    // the seam: until the delivery is built, the opening ends here and leaves an ordinary game; `done` is not counted
    cards[3].answer(true);
    expect(record().stage).toBe('done');
    expect(ui.running()).toBe(false);
    expect(game.lawOff).toBe(false);
    expect(game.teamTarget).toBeNull();
    expect(game.rings.filter((r) => r.on)).toEqual([]);
    expect(game.cars.every((c) => c.dent === 1)).toBe(true);
    ui.tick(1);
    expect(cards).toHaveLength(4);
    expect(game.cash).toBe(50 + OTTO_RENT);
    expect(counted).toEqual(['opening:begin', 'opening:lawyer', 'opening:bank', 'opening:home', 'opening:home-time:200']);
    // none of today's words for the first minutes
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
    game.me = { x: 150, y: 148 };
    ui.tick(0.1);
    const vans = game.cars.filter((c) => c.kind === 'van');
    expect(vans).toHaveLength(1);
    expect(Math.hypot(vans[0].x - 150, vans[0].y - 148)).toBeLessThan(12);
    ui.tick(0.1);
    expect(game.cars.filter((c) => c.kind === 'van')).toHaveLength(1);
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

  it('at the drive home: the minus is still up, and Otto is at the gate once the camera is down', () => {
    const { next } = reload('home');
    next.ui.begin();
    expect(next.ui.cashText(50)).toBe('−$1,150');
    expect(next.ui.arriveLine()).toBe('Drive the van home');
    next.game.landed = false;
    next.ui.tick(0.1);
    expect(next.cards).toHaveLength(0);
    next.game.landed = true;
    next.ui.tick(0.1);
    next.ui.tick(0.1);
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

describe('the words', () => {
  /** the table of `docs/opening-lines.md`: beat → [English, Deutsch, Português] */
  const table = new Map<string, string[]>(
    (linesPage as string)
      .split('\n')
      .filter((l) => l.startsWith('| ') && !l.startsWith('| ---') && !l.startsWith('| Beat'))
      .map((l) => l.split('|').slice(1, -1).map((c) => c.trim()))
      .map(([beat, ...lines]): [string, string[]] => [beat, lines]),
  );
  const BEATS: Array<[string, 'openingGoal' | 'openingLawyerSays' | 'openingBankSays' | 'openingDebt' | 'openingOttoGate' | 'openingOttoDelivery' | 'openingCompanyNone']> = [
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
      for (const k of ['openingLawyer', 'openingBank', 'openingToBank', 'openingToHome'] as const) expect(t[k].length).toBeGreaterThan(5);
      expect(t.openingCompany('Ada')).toContain('Ada');
    }
    expect(en.openingCompany('Ada')).toBe('Ada Haulage');
    expect(de.openingCompany('Ada')).toBe('Spedition Ada');
    expect(pt.openingCompany('Ada')).toBe('Transportadora Ada');
  });

  it('every stage counted is a word the database is to list', () => {
    for (const w of ['begin', 'lawyer', 'bank', 'home', 'home-u3', 'home-3to5', 'home-5to8', 'home-over8']) expect(OPENING).toContain(w);
  });
});
