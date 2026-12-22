import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

let data: Map<string, string>;
const json = (value: unknown, status = 200) => new Response(JSON.stringify(value), { status });

beforeEach(() => {
  vi.resetModules();
  data = new Map();
  vi.stubGlobal('localStorage', {
    get length() { return data.size; },
    key: (i: number) => [...data.keys()][i] ?? null,
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => data.set(key, value),
    removeItem: (key: string) => data.delete(key),
  });
  vi.stubGlobal('window', { setTimeout });
});
afterEach(() => vi.unstubAllGlobals());

const home = { id: 'w12', lat: 49, lon: 11, kind: 'house' as const, paid: 9000, rent: 900, street: '', place: '', at: 1764800000000 };

describe('one owner per home', () => {
  it('buys as before while the server has no claims', async () => {
    const fetch = vi.fn(async () => json({ code: 'PGRST202', message: 'Could not find the function public.home_claim' }, 404));
    vi.stubGlobal('fetch', fetch);
    const c = await import('../src/claims');
    expect(await c.claim('w12', 'house', 1, 49, 11)).toBe('free');
    expect(c.mustClaim('w12')).toBe(false);
    // and asks no more on this visit
    expect(await c.takenNear(48, 10, 49, 11)).toBeNull();
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it('claims with an owner code kept in the browser, and says when someone was faster', async () => {
    const fetch = vi.fn(async (_url: string, init: RequestInit) => {
      const body = JSON.parse(String(init.body));
      expect(body.code).toMatch(/^[A-Za-z0-9]{40}$/);
      return json(body.building === 'w12' ? 'ok' : 'taken');
    });
    vi.stubGlobal('fetch', fetch);
    const c = await import('../src/claims');
    expect(await c.claim('w12', 'house', 1, 49, 11)).toBe('ok');
    const code = data.get('3da-owner');
    expect(code).toBeTruthy();
    expect(await c.claim('w13', 'flat', 6, 49, 11)).toBe('taken');
    expect(data.get('3da-owner')).toBe(code);
    expect(c.claimsOn()).toBe(true);
  });

  it('makes the purchase wait when the server cannot be reached', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => { throw new TypeError('Failed to fetch'); }));
    const c = await import('../src/claims');
    expect(await c.claim('w12', 'house', 1, 49, 11)).toBe('offline');
    expect(c.mustClaim('w12')).toBe(true);
  });

  it('needs no claim for a building the map has no number for', async () => {
    const fetch = vi.fn();
    vi.stubGlobal('fetch', fetch);
    const c = await import('../src/claims');
    expect(await c.claim('', 'flat', 4, 49, 11)).toBe('free');
    expect(fetch).not.toHaveBeenCalled();
  });

  it('reads the claims of others, each with the place of its building', async () => {
    const fetch = vi.fn(async (_url: string, _init: RequestInit) => json([{ building: 'w12', kind: 'house', lat: 49, lon: 11, colour: '#cc3333', name: 'Mia', since: '2026-12-01T10:00:00Z' }]));
    vi.stubGlobal('fetch', fetch);
    const c = await import('../src/claims');
    const got = await c.takenNear(48.9, 10.9, 49.1, 11.1);
    expect(String(fetch.mock.calls[0][0])).toMatch(/\/rpc\/homes_taken_at$/);
    expect(got).toEqual([{ building: 'w12', kind: 'house', lat: 49, lon: 11, colour: '#cc3333', name: 'Mia', since: Date.parse('2026-12-01T10:00:00Z') }]);
  });

  it('without the reading by place on the server, no grey signs, and purchases are still claimed', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => json({ code: 'PGRST202', message: 'Could not find the function public.homes_taken_at' }, 404)));
    const c = await import('../src/claims');
    expect(await c.takenNear(48.9, 10.9, 49.1, 11.1)).toBeNull();
    expect(c.mustClaim('w12')).toBe(true);
  });

  it('sends the homes with the name only when the player chose to show it, and answers the homes lost', async () => {
    data.set('3da-save-code', 'a'.repeat(40));
    data.set('3da-save-name', 'Mia');
    let sent: Record<string, unknown> = {};
    let answer: unknown = [{ b: 'w12', la: 49, lo: 11 }];
    vi.stubGlobal('fetch', vi.fn(async (_url: string, init: RequestInit) => {
      sent = JSON.parse(String(init.body));
      return json(answer);
    }));
    const c = await import('../src/claims');
    expect(await c.sync([home, { ...home, id: '' }])).toEqual([{ id: 'w12', lat: 49, lon: 11 }]);
    expect(sent.show).toBe(false);
    expect(sent.homes).toEqual([{ b: 'w12', k: 'house', u: 1, la: 49, lo: 11, c: null, t: home.at }]);
    data.set(c.SHOW_NAME, '1');
    await c.sync([home]);
    expect(sent).toMatchObject({ name: 'Mia', show: true });
    // a number alone (the server before claims went by place) lets go of nothing: it may be many buildings'
    answer = ['w12'];
    expect(await c.sync([home])).toEqual([]);
  });

  it('sends nothing for a player without homes or an owner code', async () => {
    const fetch = vi.fn();
    vi.stubGlobal('fetch', fetch);
    const c = await import('../src/claims');
    expect(await c.sync([])).toBeNull();
    expect(fetch).not.toHaveBeenCalled();
  });
});

describe('a claim is the building at its place, not every building under its number', () => {
  // the owner's big map of New York, 6 December 2026: one building bought on West 40th Street put a grey sign on
  // 138 buildings, the 133 that share its map number among them
  const toLocal = (lon: number, lat: number): [number, number] => [lon, lat];
  const claim = (o: Partial<import('../src/claims').Claim>): import('../src/claims').Claim => ({ building: '506037800', kind: 'building', lat: 0, lon: 0, colour: null, name: null, since: 1, ...o });

  it('one claim, 133 buildings under its number: only the one at its place', async () => {
    const c = await import('../src/claims');
    const lots = Array.from({ length: 133 }, (_, i) => ({ id: '506037800', x: (i % 12) * 40, y: Math.floor(i / 12) * 40 }));
    const got = c.claimsIn([claim({ lon: 200, lat: 120 })], lots, toLocal);
    expect(got.size).toBe(1);
    expect([...got.keys()][0]).toBe(lots.find((l) => l.x === 200 && l.y === 120));
    expect([...got.values()][0]).toEqual({ kind: 'building', others: 1, colour: null, name: null, since: 1 });
  });

  it('a building 3 m off its place (drawn a little differently) is still it; a neighbour at 5 m is distinct', async () => {
    const c = await import('../src/claims');
    const lots = [{ id: '7', x: 3, y: 0 }, { id: '7', x: 10, y: 0 }, { id: '8', x: 100, y: 0 }];
    expect([...c.claimsIn([claim({ building: '7' })], lots, toLocal).keys()]).toEqual([lots[0]]);
    for (const lon of [15, 24]) expect(c.claimsIn([claim({ building: '7', lon })], lots, toLocal).size).toBe(0);
    expect(c.claimsIn([claim({ building: '7', lon: 60 })], lots, toLocal).size).toBe(0);
  });

  it('a building the map has redrawn under a new number: the one within 4 m of the place', async () => {
    const c = await import('../src/claims');
    const lots = [{ id: 'new', x: 2, y: 1 }, { id: 'other', x: 9, y: 0 }];
    expect([...c.claimsIn([claim({ building: 'old' })], lots, toLocal).keys()]).toEqual([lots[0]]);
  });

  it('flats of two players in one block are its flats held by others; a house or a whole building is one player\'s', async () => {
    const c = await import('../src/claims');
    const lots = [{ id: '9', x: 0, y: 0 }];
    const flats = c.claimsIn([claim({ building: '9', kind: 'flat', since: 5 }), claim({ building: '9', kind: 'flat', since: 3 })], lots, toLocal);
    expect(flats.get(lots[0])).toEqual({ kind: 'flats', others: 2, colour: null, name: null, since: 3 });
    const whole = c.claimsIn([claim({ building: '9', kind: 'flat' }), claim({ building: '9', kind: 'building', colour: '#112233', name: 'Mia' })], lots, toLocal);
    expect(whole.get(lots[0])).toMatchObject({ kind: 'building', colour: '#112233', name: 'Mia', others: 2 });
  });

  it('metres between two places: a degree of latitude is about 111 km', async () => {
    const c = await import('../src/claims');
    expect(c.metresApart(48, 2, 48.001, 2)).toBeCloseTo(111.2, 0);
    expect(c.metresApart(40.75716, -73.9939, 40.75716, -73.99389)).toBeLessThan(1);
  });
});
