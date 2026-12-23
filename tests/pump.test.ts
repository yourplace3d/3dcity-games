import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Group } from 'three';
import { Game, type Job } from '../src/game/game';
import type { Car } from '../src/game/cars';
import { makeWhole, PUMP_M, PUMP_PRICE, pumpDoes, type PumpCase } from '../src/game/repair';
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

describe('the switch of the trial', () => {
  it('is on with ?try=pump, on a preview or the dev server only', () => {
    expect(pumpTrial('?try=pump', true)).toEqual({ on: true, jobs: false });
    expect(pumpTrial('?try=round,pump', true)).toEqual({ on: true, jobs: false });
    expect(pumpTrial('?try=pump', false)).toEqual({ on: false, jobs: false });
    expect(pumpTrial('?try=pump,pumpjob', false)).toEqual({ on: false, jobs: false });
  });

  it('is off without the word, and for a word that only looks like it', () => {
    expect(pumpTrial('', true)).toEqual({ on: false, jobs: false });
    expect(pumpTrial('?try=company', true)).toEqual({ on: false, jobs: false });
    expect(pumpTrial('?try=pumps', true)).toEqual({ on: false, jobs: false });
    expect(pumpTrial('?pump', true)).toEqual({ on: false, jobs: false });
  });

  it('allows a repair during a job with a second word, which alone does nothing', () => {
    expect(pumpTrial('?try=pump,pumpjob', true)).toEqual({ on: true, jobs: true });
    expect(pumpTrial('?try=pumpjob', true)).toEqual({ on: false, jobs: false });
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
    pumpHere() { return !!this.car && this.at; },
    speed() { return this.v; },
    repairedOnJob() { if (this.job && !this.job.care) { this.job.mended = true; mended(); } },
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
    ui.tick();
    ui.tick();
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
    ui.tick();
    expect(cards).toHaveLength(1);
  });

  it('“Not now” takes nothing and does not come back until the pump has been left', () => {
    const { ui, game, car, cards, toasts } = screen();
    ui.tick();
    cards[0].answer(false);
    for (let i = 0; i < 5; i++) ui.tick();
    expect(cards).toHaveLength(1);
    expect(counted).toEqual(['shown', 'closed']);
    expect([car.hp, game.cash, toasts.length]).toEqual([60, 500, 0]);
    game.at = false;
    ui.tick();
    game.at = true;
    ui.tick();
    expect(cards).toHaveLength(2);
  });

  it('short of cash: no card, one line, nothing taken, once a stop', () => {
    const { ui, game, car, cards, toasts } = screen({ cash: 25 });
    for (let i = 0; i < 4; i++) ui.tick();
    expect(cards).toHaveLength(0);
    expect(toasts).toEqual(['A repair costs $40 at the pump. You have $25: not enough.']);
    expect(counted).toEqual(['short']);
    expect([car.hp, game.cash]).toEqual([60, 25]);
  });

  it('pays through the host’s purse where it has one, and takes nothing where that refuses', () => {
    let purse = 100;
    const spend = vi.fn((n: number) => (purse >= n ? ((purse -= n), true) : false));
    const a = screen({ cash: 0, host: { budget: () => purse, spend } });
    a.ui.tick();
    a.cards[0].answer(true);
    expect(spend).toHaveBeenCalledWith(40);
    expect([purse, a.car.hp, a.game.cash]).toEqual([60, 100, 0]);
    // the money went between the card and the answer
    const b = screen({ host: { budget: () => 100, spend: () => false } });
    b.ui.tick();
    b.cards[0].answer(true);
    expect(b.car.hp).toBe(60);
    expect(counted.slice(-1)).toEqual(['short']);
  });

  it('with the switch off nothing at all: no tick is added, and a step does nothing', () => {
    const { ui, ticks, cards, toasts, car } = screen({ trial: { on: false, jobs: false }, cash: 0 });
    expect(ticks).toHaveLength(0);
    ui.tick();
    expect([cards.length, toasts.length, counted.length, car.hp]).toEqual([0, 0, 0, 60]);
    expect(screen().ticks).toHaveLength(1);
  });

  it.each([
    ['moving', { game: { v: 1.2 } }],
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
    ui.tick();
    expect([cards.length, toasts.length, counted.length]).toEqual([0, 0, 0]);
  });

  it('on foot nothing', () => {
    const { ui, cards, game } = screen();
    game.car = null;
    ui.tick();
    expect(cards).toHaveLength(0);
  });

  it('with the second word a job on board is repaired, counted apart, and the job told', () => {
    const job = { kind: 'supply', hp0: 100 } as Job;
    const { ui, cards, car, mended } = screen({ trial: { on: true, jobs: true }, game: { job } });
    ui.tick();
    cards[0].answer(true);
    expect(car.hp).toBe(100);
    expect(job.mended).toBe(true);
    expect(mended).toHaveBeenCalledOnce();
    expect(counted).toEqual(['shown', 'paid-job']);
    const short = screen({ trial: { on: true, jobs: true }, cash: 3, game: { job: { kind: 'supply', hp0: 100 } } });
    short.ui.tick();
    expect(counted.slice(-1)).toEqual(['short-job']);
    expect(short.car.hp).toBe(60);
  });

  it('the story’s first repair costs nothing, once', () => {
    let due = true;
    const freeUsed = vi.fn(() => void (due = false));
    const { ui, game, car, cards, toasts } = screen({ cash: 0, host: { free: () => due, freeUsed } });
    ui.tick();
    ui.tick();
    expect(cards).toHaveLength(0);
    expect([car.hp, game.cash]).toEqual([100, 0]);
    expect(freeUsed).toHaveBeenCalledOnce();
    expect(toasts).toEqual([en.pumpFree]);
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
  });
});

describe('a car repaired during a job (a rule of the trial)', () => {
  /** a supply run at its door with 30 of 30 seconds left, the car at `hp`; `mend`: repaired on the way */
  function deliver(hp: number, mend: boolean) {
    const g = game();
    const car = { x: 0, y: 0, hp, th: 0, speed: 0 } as Car;
    const skillBonus = vi.fn(), special = vi.fn(), events: Array<{ kind: string; dented?: boolean }> = [];
    Object.assign(g, {
      world: { roads: { nearest: () => null } }, local: () => [0, 0], pos: () => [0, 0], arrived: vi.fn(),
      car, remove: vi.fn(), skillBonus, speed: () => 0, onSpecialDone: special,
      job: { to: { at: { lon: 0, lat: 0 }, mesh: new Group() }, kind: 'supply', pay: 200, left: 30, clock0: 30, hp0: 100, car0: car, special: true, metres: 0 },
    });
    g.events.push((e) => void events.push(e as { kind: string; dented?: boolean }));
    g.run.over = false;
    if (mend) {
      makeWhole(car);
      g.repairedOnJob();
    }
    (g as unknown as { jobs(dt: number): void }).jobs(0);
    return { score: g.run.score, perfect: skillBonus.mock.calls.some((c) => c[0] === 'perfect'), special: special.mock.calls[0]?.[0], dented: events.find((e) => e.kind === 'delivered')?.dented };
  }

  it('a whole car earns the fifth on top and the perfect delivery; a dented one neither', () => {
    expect(deliver(100, false)).toEqual({ score: 300, perfect: true, special: false, dented: false });
    expect(deliver(70, false)).toEqual({ score: 260, perfect: false, special: true, dented: true });
  });

  it('a dented car repaired on the way still counts as dented', () => {
    expect(deliver(70, true)).toEqual({ score: 260, perfect: false, special: true, dented: true });
  });

  it('is marked on the job on board only: nothing without one, and never on a customer’s car delivery', () => {
    const g = game();
    g.repairedOnJob();
    expect(g.job).toBeNull();
    const care = { kind: 'plain', hp0: 100, care: {} } as unknown as Job;
    g.job = care;
    g.repairedOnJob();
    expect(care.mended).toBeUndefined();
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
