import { afterEach, expect, it, vi } from 'vitest';
import { HomesUi } from '../src/homesUi';
import type { Home, Lot } from '../src/game/homes';
import { claimsState } from '../src/claims';

afterEach(() => vi.unstubAllGlobals());

it('does not pay the player to upgrade a flat when the newly loaded square prices the building lower', () => {
  vi.stubGlobal('navigator', { webdriver: true });
  // one owner per home not switched on: bought at once, as before
  claimsState('off');
  const home: Home = { id: '1', lat: 49, lon: 11, kind: 'flat', paid: 2700, rent: 648, street: '', place: '', at: 0 };
  const lot: Lot = { id: '1', x: 0, y: 0, poly: { outer: [[0, 0], [10, 0], [10, 10]], holes: [] }, kind: 'flats', floors: 3, units: 2, price: 700, whole: 1400, street: '' };
  const game = { cash: 100 };
  const ui: HomesUi = Object.assign(Object.create(HomesUi.prototype), {
    host: { game, save: vi.fn(), toast: vi.fn() },
    // whole buildings open with the 6th home
    homes: { v: 1, homes: [home, ...Array.from({ length: 5 }, (_, i) => ({ ...home, id: `o${i}`, kind: 'flat' as const }))], paidDay: '2026-11-17' },
    owned: new Map([[lot, home]]),
    taken: new Map(),
    world: { proj: { toLngLat: () => ({ lat: 49, lon: 11 }) } },
    payRent: vi.fn(() => 0),
    look: vi.fn(),
  });
  expect(ui.buy(lot, 'building')).toBe(true);
  expect(game.cash).toBe(100);
  expect(home.paid).toBe(2700);
  expect(home.kind).toBe('building');
});

it.each(['normal', 'travel', 'spent'])('claim %s buys a home only once the server says it is free, and not when another player was faster', async scenario => {
  vi.stubGlobal('navigator', { webdriver: true });
  const kept = new Map<string, string>();
  vi.stubGlobal('localStorage', { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => kept.set(k, v), removeItem: (k: string) => kept.delete(k), key: () => null, length: 0 });
  claimsState('unknown');
  // the house's mark on the roof is drawn on a canvas
  const pen = new Proxy({}, { get: () => () => undefined, set: () => true });
  vi.stubGlobal('document', { createElement: () => ({ getContext: () => pen }) });
  const answers = ['taken', [], 'ok'];
  vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify(answers.shift()), { status: 200 })));
  const lot: Lot = { id: 'w7', x: 0, y: 0, poly: { outer: [[0, 0], [10, 0], [10, 10]], holes: [] }, kind: 'house', floors: 2, units: 1, price: 700, whole: 700, street: '' };
  const game = { cash: 5000 };
  const toast = vi.fn();
  const ui: HomesUi = Object.assign(Object.create(HomesUi.prototype), {
    host: { game, save: vi.fn(), toast, place: () => 'Erlangen' },
    homes: { v: 1, homes: Array.from({ length: 3 }, (_, i) => ({ id: `o${i}`, lat: 49, lon: 11, kind: 'flat' as const, paid: 700, rent: 70, street: '', place: '', at: 0 })), paidDay: '2026-12-05' },
    owned: new Map(),
    marks: new Map(),
    taken: new Map(),
    takenMarks: [],
    claiming: null,
    points: 20,
    daily: { used: '', played: '' },
    events: { first: '2026-11-01' },
    world: { proj: { toLngLat: () => ({ lat: 49, lon: 11 }) }, half: 1000, lots: [lot], mark: () => ({ remove: vi.fn() }) },
    payRent: vi.fn(() => 0),
    look: vi.fn(),
  });
  // someone else has it: nothing is paid, and the panel knows
  expect(ui.buy(lot, 'house')).toBe(false);
  await vi.waitFor(() => expect(toast).toHaveBeenCalled());
  expect(game.cash).toBe(5000);
  expect(toast.mock.calls[0][0]).toMatch(/another player/i);
  // free: bought once the answer is in
  (ui as unknown as { taken: Map<Lot, unknown> }).taken.clear();
  const after = vi.fn();
  expect(ui.buy(lot, 'house', after)).toBe(false);
  if (scenario !== 'normal') {
    if (scenario === 'travel') Object.assign(ui, { world: {} });
    else game.cash = 0;
    await vi.waitFor(() => expect(fetch).toHaveBeenCalledTimes(4));
    const [url, options] = vi.mocked(fetch).mock.calls[3];
    expect(String(url)).toContain('homes_sync');
    expect(JSON.parse(String(options?.body)).homes).toHaveLength(3);
    expect(game.cash).toBe(scenario === 'travel' ? 5000 : 0);
    expect(after).not.toHaveBeenCalled();
    expect(toast).toHaveBeenCalledTimes(2);
    return;
  }
  await vi.waitFor(() => expect(after).toHaveBeenCalled());
  expect(game.cash).toBe(4300);
  expect((ui as unknown as { homes: { homes: Home[] } }).homes.homes.at(-1)?.id).toBe('w7');
});
