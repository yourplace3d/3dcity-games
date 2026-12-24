import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Group } from 'three';
import { Game, type Job } from '../src/game/game';
import type { Car } from '../src/game/cars';
import { makeWhole, PUMP_M, PUMP_PRICE, PUMP_STOP, PUMP_WAIT, pumpDoes, type PumpCase } from '../src/game/repair';
import { pumpTrial } from '../src/pumpTrial';
import { PumpUi, type PumpHost } from '../src/pumpUi';
import { PUMP } from '../src/linkCount';
import { en } from '../src/lang/en';
import { de } from '../src/lang/de';
import { pt } from '../src/lang/pt';

const counted: string[] = [];
vi.mock('../src/linkCount', async (original) => ({
  ...(await original<typeof import('../src/linkCount')>()),
  countPump: (word: string) => void counted.push(word),
}));

vi.mock('three', async (importOriginal) => {
  const actual = await importOriginal<typeof import('three')>();
  return {
    ...actual,
    WebGLRenderer: class {
      shadowMap = {};
      setPixelRatio() {}
      setSize() {}
      getContext() { return { MAX_TEXTURE_SIZE: 0, getParameter: () => 4096 }; }
    },
  };
});

beforeEach(() => {
  counted.length = 0;
  vi.stubGlobal('navigator', { webdriver: true });
  vi.stubGlobal('location', { search: '' });
  vi.stubGlobal('devicePixelRatio', 1);
  vi.stubGlobal('ResizeObserver', class { observe() {} });
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('the switch of the repair', () => {
  it('is on with no word in the address, as the haulage opening is: live, on a preview, on the dev server', () => {
    expect(pumpTrial('', false)).toEqual({ on: true, jobs: false });
    expect(pumpTrial('', true)).toEqual({ on: true, jobs: false });
    expect(pumpTrial('?try=company', true)).toEqual({ on: true, jobs: false });
    // the old word is still taken
    expect(pumpTrial('?try=round,pump', true)).toEqual({ on: true, jobs: false });
  });

  it('is off in a build with its map shipped beside the page', () => {
    expect(pumpTrial('', false, true)).toEqual({ on: false, jobs: false });
    expect(pumpTrial('?try=pumpjob', false, true)).toEqual({ on: false, jobs: false });
  });

  it('is turned off with the opening by ?try=classic on a preview or the dev server; with pump beside it, it is the repair alone', () => {
    expect(pumpTrial('?try=classic', true)).toEqual({ on: false, jobs: false });
    expect(pumpTrial('?try=classic,pumps', true)).toEqual({ on: false, jobs: false });
    expect(pumpTrial('?try=classic,pump', true)).toEqual({ on: true, jobs: false });
    // the live game reads no word
    expect(pumpTrial('?try=classic', false)).toEqual({ on: true, jobs: false });
  });

  it('allows a repair during a job with pumpjob, on a preview or the dev server only, and never with the repair off', () => {
    expect(pumpTrial('?try=pump,pumpjob', true)).toEqual({ on: true, jobs: true });
    expect(pumpTrial('?try=pumpjob', true)).toEqual({ on: true, jobs: true });
    expect(pumpTrial('?try=classic,pump,pumpjob', true)).toEqual({ on: true, jobs: true });
    expect(pumpTrial('?try=classic,pumpjob', true)).toEqual({ on: false, jobs: false });
    expect(pumpTrial('?try=pump,pumpjob', false)).toEqual({ on: true, jobs: false });
    expect(pumpTrial('?try=pumpjob', false)).toEqual({ on: true, jobs: false });
  });
});

describe('the rules of a repair', () => {
  /** stopped at a pump in a dented car with money, nothing else on, the switch on */
  const at = (over: Partial<PumpCase> = {}): PumpCase => ({ on: true, jobs: false, atPump: true, stopped: true, hp: 60, busy: false, job: false, customer: false, asked: false, free: false, cash: 500, ...over });

  it('costs $40 (the owner, 23 December 2026)', () => {
    expect(PUMP_PRICE).toBe(40);
  });

  it('makes a car whole and says whether it did', () => {
    const car = { hp: 41 };
    expect(makeWhole(car)).toBe(true);
    expect(car.hp).toBe(100);
    expect(makeWhole(car)).toBe(false);
    expect(car.hp).toBe(100);
  });

  it('offers the repair to a dented car stopped at a pump', () => {
    expect(pumpDoes(at())).toBe('offer');
    expect(pumpDoes(at({ hp: 99 }))).toBe('offer');
    expect(pumpDoes(at({ cash: PUMP_PRICE }))).toBe('offer');
  });

  it('refuses short of cash', () => {
    expect(pumpDoes(at({ cash: PUMP_PRICE - 1 }))).toBe('short');
    expect(pumpDoes(at({ cash: 0 }))).toBe('short');
  });

  it('does nothing with the switch off, whatever else holds', () => {
    expect(pumpDoes(at({ on: false }))).toBe('nothing');
    expect(pumpDoes(at({ on: false, jobs: true, job: true }))).toBe('nothing');
    expect(pumpDoes(at({ on: false, free: true }))).toBe('nothing');
    expect(pumpDoes(at({ on: false, cash: 0 }))).toBe('nothing');
  });

  it('does nothing away from a pump, while moving, on foot, for a whole car or a wreck', () => {
    expect(pumpDoes(at({ atPump: false }))).toBe('nothing');
    expect(pumpDoes(at({ stopped: false }))).toBe('nothing');
    expect(pumpDoes(at({ hp: null }))).toBe('nothing');
    expect(pumpDoes(at({ hp: 100 }))).toBe('nothing');
    expect(pumpDoes(at({ hp: 0 }))).toBe('nothing');
  });

  it('asks once a stop, keeps quiet while something else is on, and never mends a customer’s car', () => {
    expect(pumpDoes(at({ asked: true }))).toBe('nothing');
    expect(pumpDoes(at({ asked: true, cash: 0 }))).toBe('nothing');
    expect(pumpDoes(at({ busy: true }))).toBe('nothing');
    expect(pumpDoes(at({ customer: true }))).toBe('nothing');
    expect(pumpDoes(at({ customer: true, jobs: true, job: true }))).toBe('nothing');
    expect(pumpDoes(at({ customer: true, free: true }))).toBe('nothing');
  });

  it('during a job only with the second word', () => {
    expect(pumpDoes(at({ job: true }))).toBe('nothing');
    expect(pumpDoes(at({ job: true, cash: 0 }))).toBe('nothing');
    expect(pumpDoes(at({ job: true, jobs: true }))).toBe('offer');
    expect(pumpDoes(at({ job: true, jobs: true, cash: 0 }))).toBe('short');
  });

  it('the story’s first repair is free, with or without money', () => {
    expect(pumpDoes(at({ free: true }))).toBe('free');
    expect(pumpDoes(at({ free: true, cash: 0 }))).toBe('free');
    expect(pumpDoes(at({ free: true, hp: 100 }))).toBe('nothing');
  });
});

describe('the words', () => {
  it('are there in all three languages, with the price as given', () => {
    for (const t of [en, de, pt]) {
      expect(t.pumpRepairYes('$40')).toContain('$40');
      expect(t.pumpRepairText('$40')).toContain('$40');
      expect(t.pumpRepaired('$40')).toContain('$40');
      expect(t.pumpShort('$40', '$12')).toContain('$40');
      expect(t.pumpShort('$40', '$12')).toContain('$12');
      expect(t.pumpFree.length).toBeGreaterThan(10);
      expect(t.pumpRepairTitle.length).toBeGreaterThan(5);
    }
    expect(en.pumpRepairYes('$40')).toBe('Repair · $40');
  });

  it('every word counted is one the database is to list', () => {
    for (const w of ['shown', 'paid', 'closed', 'short', 'free', 'paid-job', 'short-job']) expect(PUMP).toContain(w);
  });
});

/** A pump's screen over a game that is only what the screen asks of it. */
function screen(over: { trial?: PumpHost['trial']; hp?: number; cash?: number; host?: Partial<PumpHost>; game?: Record<string, unknown> } = {}) {
  const car = { hp: over.hp ?? 60, kind: 'sedan' } as Car;
  const ticks: Array<(dt: number) => void> = [];
  const mended = vi.fn();
  const game = {
    car: car as Car | null, cash: over.cash ?? 500, ticks, held: false, atArrival: false, bell: null, pausedBesideJob: false,
    job: null as Job | null, order: null as unknown, at: true, v: 0,
    events: [] as Array<(e: { kind: string }) => void>, offerWait: null as (() => boolean) | null,
    nearPump() { return this.at; },
    pumpHere() { return !!this.car && this.at; },
    speed() { return this.v; },
    repairedOnJob(before: number) { if (this.job && !this.job.care) { if (before < this.job.hp0 - 1) this.job.mended = true; else this.job.hp0 = 100; mended(before); } },
    onSave: vi.fn(),
    ...over.game,
  };
  const toasts: string[] = [];
  const cards: Array<{ title: string; text: string; yes: string; no: string; kicker?: string; answer: (yes: boolean) => void }> = [];
  const ui = new PumpUi({
    game: game as unknown as Game,
    trial: over.trial ?? { on: true, jobs: false },
    toast: (text) => void toasts.push(text),
    card: (title, text, yes, no, answer, kicker) => void cards.push({ title, text, yes, no, answer, kicker }),
    ...over.host,
  });
  return { ui, game, car, toasts, cards, ticks, mended };
}

describe('the repair at a pump, on screen', () => {
  it('shows one card with the price, and yes pays and makes the car whole', () => {
    const { ui, game, car, cards, toasts } = screen();
    ui.tick(1);
    ui.tick(1);
    expect(cards).toHaveLength(1);
    expect(cards[0]).toMatchObject({ title: 'A repair at the pump', text: 'The pump makes this car whole again for $40.', yes: 'Repair · $40', no: 'Not now', kicker: 'The pump' });
    expect(counted).toEqual(['shown']);
    expect(car.hp).toBe(60);
    expect(game.cash).toBe(500);
    cards[0].answer(true);
    expect(car.hp).toBe(100);
    expect(game.cash).toBe(460);
    expect(game.onSave).toHaveBeenCalled();
    expect(toasts).toEqual(['Repaired: the pump has made this car whole.  −$40']);
    expect(counted).toEqual(['shown', 'paid']);
    ui.tick(1);
    expect(cards).toHaveLength(1);
  });

  it('“Not now” takes nothing and does not come back until the pump has been left', () => {
    const { ui, game, car, cards, toasts } = screen();
    ui.tick(1);
    cards[0].answer(false);
    for (let i = 0; i < 5; i++) ui.tick(1);
    expect(cards).toHaveLength(1);
    expect(counted).toEqual(['shown', 'closed']);
    expect([car.hp, game.cash, toasts.length]).toEqual([60, 500, 0]);
    game.at = false;
    ui.tick(1);
    game.at = true;
    ui.tick(1);
    expect(cards).toHaveLength(2);
  });

  it('short of cash: no card, one line, nothing taken, once a stop', () => {
    const { ui, game, car, cards, toasts } = screen({ cash: 25 });
    for (let i = 0; i < 4; i++) ui.tick(1);
    expect(cards).toHaveLength(0);
    expect(toasts).toEqual(['A repair costs $40 at the pump. You have $25: not enough.']);
    expect(counted).toEqual(['short']);
    expect([car.hp, game.cash]).toEqual([60, 25]);
  });

  it('pays through the host’s purse where it has one, and takes nothing where that refuses', () => {
    let purse = 100;
    const spend = vi.fn((n: number) => (purse >= n ? ((purse -= n), true) : false));
    const a = screen({ cash: 0, host: { budget: () => purse, spend } });
    a.ui.tick(1);
    a.cards[0].answer(true);
    expect(spend).toHaveBeenCalledWith(40);
    expect([purse, a.car.hp, a.game.cash]).toEqual([60, 100, 0]);
    // the money went between the card and the answer
    const b = screen({ host: { budget: () => 100, spend: () => false } });
    b.ui.tick(1);
    b.cards[0].answer(true);
    expect(b.car.hp).toBe(60);
    expect(counted.slice(-1)).toEqual(['short']);
  });

  it('with the switch off nothing at all: no tick is added, and a step does nothing', () => {
    const { ui, ticks, cards, toasts, car } = screen({ trial: { on: false, jobs: false }, cash: 0 });
    expect(ticks).toHaveLength(0);
    ui.tick(1);
    expect([cards.length, toasts.length, counted.length, car.hp]).toEqual([0, 0, 0, 60]);
    expect(screen().ticks).toHaveLength(1);
  });

  it.each([
    ['rolling', { game: { v: PUMP_STOP } }],
    ['held', { game: { held: true } }],
    ['at the arrival', { game: { atArrival: true } }],
    ['at a doorbell', { game: { bell: { lon: 0, lat: 0 } } }],
    ['a search, a chase, a party or a recovery', { game: { pausedBesideJob: true } }],
    ['the tour, a guessed city or a friend’s run', { host: { quiet: () => true } }],
    ['another card, a menu or the map', { host: { blocked: () => true } }],
    ['a customer’s car', { host: { customer: () => true } }],
    ['a whole car', { hp: 100 }],
    ['a job without the second word', { game: { job: { kind: 'supply', hp0: 100 } } }],
    ['an order without the second word', { game: { order: { id: 'o' } } }],
    ['the garage’s delivery of a customer’s car, even with the second word', { trial: { on: true, jobs: true }, game: { job: { kind: 'plain', hp0: 100, care: {} } } }],
  ] as Array<[string, Parameters<typeof screen>[0]]>)('keeps quiet: %s', (_what, over) => {
    const { ui, cards, toasts } = screen(over);
    ui.tick(1);
    expect([cards.length, toasts.length, counted.length]).toEqual([0, 0, 0]);
  });

  it('on foot nothing', () => {
    const { ui, cards, game } = screen();
    game.car = null;
    ui.tick(1);
    expect(cards).toHaveLength(0);
  });

  it('with the second word a job on board is repaired, counted apart, and the job told how the car came', () => {
    const job = { kind: 'supply', hp0: 100 } as Job;
    const { ui, cards, car, mended } = screen({ trial: { on: true, jobs: true }, game: { job } });
    ui.tick(1);
    cards[0].answer(true);
    expect(car.hp).toBe(100);
    expect(job.mended).toBe(true);
    expect(mended).toHaveBeenCalledExactlyOnceWith(60);
    expect(counted).toEqual(['shown', 'paid-job']);
    const short = screen({ trial: { on: true, jobs: true }, cash: 3, game: { job: { kind: 'supply', hp0: 100 } } });
    short.ui.tick(1);
    expect(counted.slice(-1)).toEqual(['short-job']);
    expect(short.car.hp).toBe(60);
  });

  it('the card waits until the car stands: not while it rolls, and not at the first moment of a stop', () => {
    expect([PUMP_STOP, PUMP_WAIT]).toEqual([0.5, 0.5]);
    const { ui, game, cards } = screen();
    // creeping past, as in a queue: under the garage's 1.2 m/s, and no card
    game.v = 1;
    for (let i = 0; i < 20; i++) ui.tick(0.1);
    expect(cards).toHaveLength(0);
    game.v = 0;
    for (let i = 0; i < 4; i++) ui.tick(0.1);
    expect(cards).toHaveLength(0);
    // rolling again begins the wait anew
    game.v = 0.6;
    ui.tick(0.1);
    game.v = 0.4;
    for (let i = 0; i < 4; i++) ui.tick(0.1);
    expect(cards).toHaveLength(0);
    ui.tick(0.1);
    ui.tick(0.1);
    expect(cards).toHaveLength(1);
  });

  it('getting out beside the pump is not leaving it: “Not now” holds for that car, and another car is asked about', () => {
    const { ui, game, car, cards } = screen();
    ui.tick(1);
    cards[0].answer(false);
    game.car = null;
    for (let i = 0; i < 3; i++) ui.tick(1);
    game.car = car;
    for (let i = 0; i < 8; i++) ui.tick(1);
    expect(cards).toHaveLength(1);
    // another dented car taken at the same pump has not been asked about
    game.car = { hp: 40, kind: 'van' } as Car;
    ui.tick(1);
    expect(cards).toHaveLength(2);
    cards[1].answer(false);
    // walked away and come back: asked again
    game.car = null;
    game.at = false;
    ui.tick(1);
    game.at = true;
    game.car = car;
    ui.tick(1);
    expect(cards).toHaveLength(3);
  });

  it('the car found and handed back at the pump is the customer’s: no card while the player sits in it', () => {
    const { ui, game, car, cards, toasts } = screen({ game: { pausedBesideJob: true } });
    // the search is on: quiet
    ui.tick(1);
    // back at the ring beside the pump, the search ends (`Game.endFind`), the player still in the car
    game.pausedBesideJob = false;
    for (const f of game.events) f({ kind: 'found' });
    for (let i = 0; i < 6; i++) ui.tick(1);
    expect([cards.length, toasts.length, counted.length]).toEqual([0, 0, 0]);
    expect(game.offerWait?.()).toBe(false);
    // short of cash: no line about it either
    game.cash = 0;
    ui.tick(1);
    expect(toasts).toHaveLength(0);
    game.cash = 500;
    // out of it and into the player's own car: asked as ever; and the found car, taken later, is a car like any other
    const own = { hp: 50, kind: 'sedan' } as Car;
    game.car = own;
    ui.tick(1);
    expect(cards).toHaveLength(1);
    cards[0].answer(false);
    game.car = car;
    ui.tick(1);
    expect(cards).toHaveLength(2);
  });

  it('holds the station’s own job card back until the repair has had its answer, and only then', () => {
    const { ui, game, car, cards } = screen();
    expect(game.offerWait).not.toBeNull();
    // braking to a stop in a dented car: the job waits before the car stands
    game.v = 1.4;
    ui.tick(0.1);
    expect(cards).toHaveLength(0);
    expect(game.offerWait!()).toBe(true);
    game.v = 0;
    ui.tick(1);
    expect(cards).toHaveLength(1);
    cards[0].answer(false);
    expect(game.offerWait!()).toBe(false);
    // nothing to wait for: a whole car, on foot, away from the pump, a job on board, something else on, a customer's car
    const idle = (over: Parameters<typeof screen>[0], then?: (g: ReturnType<typeof screen>['game']) => void) => {
      const s = screen(over);
      then?.(s.game);
      return s.game.offerWait?.();
    };
    expect(idle({})).toBe(true);
    expect(idle({ cash: 0 })).toBe(true);
    expect(idle({ hp: 100 })).toBe(false);
    expect(idle({}, (g) => void (g.car = null))).toBe(false);
    expect(idle({}, (g) => void (g.at = false))).toBe(false);
    expect(idle({ game: { job: { kind: 'supply', hp0: 100 } } })).toBe(false);
    expect(idle({ game: { pausedBesideJob: true } })).toBe(false);
    expect(idle({ host: { quiet: () => true } })).toBe(false);
    expect(idle({ host: { customer: () => true } })).toBe(false);
    // with the switch off the game is not asked to wait at all
    expect(screen({ trial: { on: false, jobs: false } }).game.offerWait).toBeNull();
    expect(car.hp).toBe(60);
  });

  it('the story’s first repair costs nothing, once', () => {
    let due = true;
    const freeUsed = vi.fn(() => void (due = false));
    const { ui, game, car, cards, toasts } = screen({ cash: 0, host: { free: () => due, freeUsed } });
    ui.tick(1);
    ui.tick(1);
    expect(cards).toHaveLength(0);
    expect([car.hp, game.cash]).toEqual([100, 0]);
    expect(freeUsed).toHaveBeenCalledOnce();
    expect(toasts).toEqual([en.pumpFree]);
    expect(counted).toEqual(['free']);
  });

  // The haulage opening's trial asks before its free repair, on a card with one button ("Repair for free"), as
  // the approved study draws it: the car is not touched until that button. Until 24 December 2026 the pump
  // repaired as the car stopped. A rule of the trial.
  it('a host that asks before the free repair: the car stays as it is until the host’s button, and is repaired and counted once', () => {
    let due = true;
    let repair: (() => void) | null = null;
    const freeUsed = vi.fn(() => ((due = false), true));
    const { ui, game, car, cards, toasts } = screen({ cash: 0, host: { free: () => due, freeUsed, freeAsk: (r) => ((repair = r), true) } });
    ui.tick(1);
    ui.tick(1);
    ui.tick(1);
    // asked once, and nothing done yet
    expect(repair).not.toBeNull();
    expect([car.hp, game.cash]).toEqual([60, 0]);
    expect(freeUsed).not.toHaveBeenCalled();
    expect(counted).toEqual([]);
    expect(cards).toHaveLength(0);
    repair!();
    expect([car.hp, game.cash]).toEqual([100, 0]);
    expect(freeUsed).toHaveBeenCalledOnce();
    expect(counted).toEqual(['free']);
    expect(toasts).toEqual([]);
    // a second tap of the button does nothing more
    repair!();
    expect(freeUsed).toHaveBeenCalledOnce();
    expect(counted).toEqual(['free']);
  });

  it('asked for one car, the button repairs no other; a host that does not ask gets the repair as the car stops', () => {
    let repair: (() => void) | null = null;
    const a = screen({ cash: 0, host: { free: () => true, freeAsk: (r) => ((repair = r), true) } });
    a.ui.tick(1);
    a.ui.tick(1);
    const other = { hp: 40, kind: 'sedan' } as Car;
    a.game.car = other;
    repair!();
    expect([a.car.hp, other.hp]).toEqual([60, 40]);
    expect(counted).toEqual([]);
    let due = true;
    const b = screen({ cash: 0, host: { free: () => due, freeUsed: () => void (due = false), freeAsk: () => false } });
    b.ui.tick(1);
    b.ui.tick(1);
    expect(b.car.hp).toBe(100);
    expect(counted).toEqual(['free']);
  });

  it('a host that says the free repair itself (the opening’s pump man) gets no line from the pump', () => {
    let due = true;
    const { ui, car, toasts } = screen({ cash: 0, host: { free: () => due, freeUsed: () => ((due = false), true) } });
    ui.tick(1);
    ui.tick(1);
    expect(car.hp).toBe(100);
    expect(toasts).toEqual([]);
    expect(counted).toEqual(['free']);
  });
});

function game(): Game {
  return new Game({ clientWidth: 800, clientHeight: 600 } as HTMLCanvasElement, false);
}

describe('at a pump', () => {
  /** a pump whose symbol is at (0, 60) and whose spot on the road is at (0, 0); the player at `x` along the road */
  function near(x: number, y = 0, kind = 'fuel', invented = false) {
    const g = game();
    const car = { x, y, vx: 0, vy: 0, hp: 60 } as Car;
    Object.assign(g, {
      world: { services: [{ kind, x: 0, y: 60, ...(invented ? { invented } : {}) }], roads: { nearest: () => ({ line: 0, s: 0 }), point: () => [0, 0] } },
      car,
    });
    return g;
  }

  it('is within 14 m of its spot on the road or of its symbol, in a car', () => {
    expect(PUMP_M).toBe(14);
    expect(near(0).pumpHere()).toBe(true);
    expect(near(13.9).pumpHere()).toBe(true);
    expect(near(14.1).pumpHere()).toBe(false);
    expect(near(0, 47).pumpHere()).toBe(true);
    expect(near(0, 30).pumpHere()).toBe(false);
    // where a station's job is still offered (35 m), a repair is not
    expect(near(30).pumpHere()).toBe(false);
    expect((near(30) as unknown as { stationHere(kind: string): unknown }).stationHere('fuel')).not.toBeNull();
    expect((near(36) as unknown as { stationHere(kind: string): unknown }).stationHere('fuel')).toBeNull();
  });

  it('a made-up pump counts like a real one; a fire station does not, nor does standing there on foot', () => {
    expect(near(5, 0, 'fuel', true).pumpHere()).toBe(true);
    expect(near(5, 0, 'fire').pumpHere()).toBe(false);
    const g = near(5);
    g.car = null;
    g.me.x = 5;
    g.me.y = 0;
    expect(g.pumpHere()).toBe(false);
    // but it is the same place: getting out there is not leaving the pump
    expect(g.nearPump()).toBe(true);
    g.me.x = 30;
    expect(g.nearPump()).toBe(false);
  });
});

describe('the story’s car to find, handed back at the pump', () => {
  it('ends the search with the player still in the customer’s car at the pump, and the pump does not offer to repair it', () => {
    const g = game();
    // found, dented once on the way back, and stopped in the ring on the road spot beside the pump
    const car = { x: 0, y: 0, vx: 0, vy: 0, hp: 80, th: 0, speed: 0, kind: 'sedan' } as Car;
    const at = { lon: 0, lat: 0 };
    Object.assign(g, {
      world: { half: 1000, proj: { toLocal: () => [0, 0], toLngLat: () => at }, services: [{ kind: 'fuel', x: 0, y: 60 }], roads: { nearest: () => ({ line: 0, s: 0 }), point: () => [0, 0] } },
      local: () => [0, 0],
      car, cash: 500,
      find: { car: at, th: 0, kind: 'sedan', colour: '#fff', zone: at, r: 100, to: at },
      findCar: car, findStage: 'back', findDrop: { at, mesh: new Group() },
    });
    const cards: string[] = [], toasts: string[] = [];
    const ui = new PumpUi({ game: g, trial: { on: true, jobs: false }, toast: (t) => void toasts.push(t), card: (title) => void cards.push(title) });
    const found = vi.fn();
    g.events.push((e) => void (e.kind === 'found' && found()));
    expect(g.pumpHere()).toBe(true);
    // while the search is on the pump is quiet anyway
    ui.tick(1);
    expect(cards).toHaveLength(0);
    (g as unknown as { findTick(dt: number): void }).findTick(0.016);
    expect(found).toHaveBeenCalledOnce();
    expect([g.find, g.car === car, g.pausedBesideJob]).toEqual([null, true, false]);
    for (let i = 0; i < 5; i++) ui.tick(1);
    expect([cards.length, toasts.length, counted.length]).toEqual([0, 0, 0]);
    expect(car.hp).toBe(80);
    // the player's own car, at the same pump, is asked about
    g.car = { x: 0, y: 0, vx: 0, vy: 0, hp: 60, th: 0, speed: 0, kind: 'sedan' } as Car;
    ui.tick(1);
    expect(cards).toEqual(['A repair at the pump']);
  });
});

describe('a car repaired during a job (a rule of the trial)', () => {
  /** a supply run at its door with 30 of 30 seconds left, the car at `hp`; `mend`: repaired on the way */
  function deliver(hp: number, mend: boolean, hp0 = 100, after?: number) {
    const g = game();
    const car = { x: 0, y: 0, hp, th: 0, speed: 0 } as Car;
    const skillBonus = vi.fn(), special = vi.fn(), events: Array<{ kind: string; dented?: boolean }> = [];
    Object.assign(g, {
      world: { roads: { nearest: () => null } }, local: () => [0, 0], pos: () => [0, 0], arrived: vi.fn(),
      car, remove: vi.fn(), skillBonus, speed: () => 0, onSpecialDone: special,
      job: { to: { at: { lon: 0, lat: 0 }, mesh: new Group() }, kind: 'supply', pay: 200, left: 30, clock0: 30, hp0, car0: car, special: true, metres: 0 },
    });
    g.events.push((e) => void events.push(e as { kind: string; dented?: boolean }));
    g.run.over = false;
    if (mend) {
      const before = car.hp;
      makeWhole(car);
      g.repairedOnJob(before);
    }
    // a dent taken after the repair
    if (after !== undefined) car.hp = after;
    (g as unknown as { jobs(dt: number): void }).jobs(0);
    return { score: g.run.score, perfect: skillBonus.mock.calls.some((c) => c[0] === 'perfect'), special: special.mock.calls[0]?.[0], dented: events.find((e) => e.kind === 'delivered')?.dented };
  }

  it('a whole car earns the fifth on top and the perfect delivery; a dented one neither', () => {
    expect(deliver(100, false)).toEqual({ score: 300, perfect: true, special: false, dented: false });
    expect(deliver(70, false)).toEqual({ score: 260, perfect: false, special: true, dented: true });
  });

  it('a car dented with the load on board and repaired on the way still counts as dented', () => {
    expect(deliver(70, true)).toEqual({ score: 260, perfect: false, special: true, dented: true });
  });

  it('a car with no new dent since the load came on board loses nothing by a repair', () => {
    // the load was taken in a car at 55, which was then repaired at the same stop
    expect(deliver(55, true, 55)).toEqual({ score: 300, perfect: true, special: false, dented: false });
    expect(deliver(54.5, true, 55)).toEqual({ score: 300, perfect: true, special: false, dented: false });
  });

  it('and a dent taken after such a repair counts, though the car is better than it was at the pick-up', () => {
    expect(deliver(55, true, 55, 80)).toEqual({ score: 260, perfect: false, special: true, dented: true });
    // without the repair the same car at the door would be whole
    expect(deliver(80, false, 55)).toEqual({ score: 300, perfect: true, special: false, dented: false });
  });

  it('is marked on the job on board only: nothing without one, and never on a customer’s car delivery', () => {
    const g = game();
    g.repairedOnJob(60);
    expect(g.job).toBeNull();
    const care = { kind: 'plain', hp0: 100, care: {} } as unknown as Job;
    g.job = care;
    g.repairedOnJob(60);
    expect(care.mended).toBeUndefined();
    expect(care.hp0).toBe(100);
    // dented on the job, repaired, repaired again when whole-but-for-a-scratch: the mark stays, and `hp0` with it
    const job = { kind: 'supply', hp0: 90 } as unknown as Job;
    g.job = job;
    g.repairedOnJob(60);
    g.repairedOnJob(95);
    expect([job.mended, job.hp0]).toEqual([true, 90]);
  });

  it('what keeps an unasked card away is the same as before, with the job and the order named apart', () => {
    const g = game();
    Object.assign(g, { clock: 100 });
    expect([g.offersPaused, g.pausedBesideJob]).toEqual([false, false]);
    g.job = { kind: 'plain', hp0: 100 } as unknown as Job;
    expect([g.offersPaused, g.pausedBesideJob]).toEqual([true, false]);
    g.job = null;
    g.heat = 1;
    expect([g.offersPaused, g.pausedBesideJob]).toEqual([true, true]);
  });
});
