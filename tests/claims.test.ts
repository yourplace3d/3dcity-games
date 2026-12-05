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

  it('reads the homes of others by building', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => json([{ building: 'w12', kind: 'house', others: 1, colour: '#cc3333', name: 'Mia', since: '2026-12-01T10:00:00Z' }])));
    const c = await import('../src/claims');
    const got = await c.takenNear(48.9, 10.9, 49.1, 11.1);
    expect(got?.get('w12')).toEqual({ kind: 'house', others: 1, colour: '#cc3333', name: 'Mia', since: Date.parse('2026-12-01T10:00:00Z') });
  });

  it('sends the homes with the name only when the player chose to show it, and answers the homes lost', async () => {
    data.set('3da-save-code', 'a'.repeat(40));
    data.set('3da-save-name', 'Mia');
    let sent: Record<string, unknown> = {};
    vi.stubGlobal('fetch', vi.fn(async (_url: string, init: RequestInit) => {
      sent = JSON.parse(String(init.body));
      return json(['w12']);
    }));
    const c = await import('../src/claims');
    expect(await c.sync([home, { ...home, id: '' }])).toEqual(['w12']);
    expect(sent.show).toBe(false);
    expect(sent.homes).toEqual([{ b: 'w12', k: 'house', u: 1, la: 49, lo: 11, c: null, t: home.at }]);
    data.set(c.SHOW_NAME, '1');
    await c.sync([home]);
    expect(sent).toMatchObject({ name: 'Mia', show: true });
  });

  it('sends nothing for a player without homes or an owner code', async () => {
    const fetch = vi.fn();
    vi.stubGlobal('fetch', fetch);
    const c = await import('../src/claims');
    expect(await c.sync([])).toBeNull();
    expect(fetch).not.toHaveBeenCalled();
  });
});
