// Behaviour the online save does NOT have yet (docs/save-and-ownership-findings.md, risks 2 and 3).
//
// Each test states what should hold and is marked `it.fails`: it passes while the behaviour is missing and goes
// red as soon as it is fixed, which is the sign to delete `.fails`. They check what must stay true, not how it is
// done, so they stay valid whatever design is chosen: an unsent game is kept locally or sent to the server before
// it is replaced, and an upload says which revision it was made on.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const CODE = 'a'.repeat(40);
const T0 = '2026-11-16T12:00:00.000Z';
const T1 = '2026-11-17T10:00:00.000Z';
let data: Map<string, string>;
const response = (value: unknown): Response => new Response(JSON.stringify(value), { status: 200 });
const served = (cash: number) => ({ name: 'Player', updated_at: T1, data: { 'drive-it-3d': JSON.stringify({ cash }) } });
const bodies = (fetch: ReturnType<typeof vi.fn>): string[] => fetch.mock.calls.map(([, init]) => String((init as RequestInit | undefined)?.body ?? ''));
/** Whether a game with this much cash is still anywhere: in this browser, or in something sent to the server. */
const survives = (cash: number, fetch: ReturnType<typeof vi.fn>): boolean => {
  const mark = `"cash":${cash}`;
  return [...data.values()].some((v) => v.includes(mark)) || bodies(fetch).some((b) => b.includes(mark.replaceAll('"', '\\"')) || b.includes(mark));
};

beforeEach(() => {
  vi.resetModules();
  data = new Map([['3da-save-code', CODE], ['3da-save-name', 'Player'], ['3da-save-at', T0], ['drive-it-3d', JSON.stringify({ cash: 10 })]]);
  vi.stubGlobal('localStorage', {
    get length() { return data.size; },
    key: (i: number) => [...data.keys()][i] ?? null,
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => data.set(k, v),
    removeItem: (k: string) => data.delete(k),
  });
  vi.stubGlobal('window', { setTimeout });
  vi.stubGlobal('location', { search: '', pathname: '/', hash: '' });
  vi.stubGlobal('history', { replaceState: vi.fn() });
});
afterEach(() => { vi.unstubAllGlobals(); });

describe('divergent progress (known gaps)', () => {
  it.fails('keeps play that was never uploaded when another device has saved a newer game', async () => {
    // this device played offline (cash 10 to 500, marked unsent); another device saved a different game at T1
    data.set('drive-it-3d', JSON.stringify({ cash: 500 }));
    data.set('3da-save-dirty', '1');
    const fetch = vi.fn().mockResolvedValue(response(served(120)));
    vi.stubGlobal('fetch', fetch);
    const cloud = await import('../src/cloud');
    await cloud.arrive(() => true);
    expect(survives(500, fetch)).toBe(true);
  });

  it.fails('keeps play made after an upload whose reply was lost, when the page then died', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('the page froze: the reply was never read')));
    let cloud = await import('../src/cloud');
    data.set('drive-it-3d', JSON.stringify({ cash: 20 }));
    expect(await cloud.push(true)).toBe(false); // the server may hold cash 20 at T1; this device still has stamp T0
    data.set('drive-it-3d', JSON.stringify({ cash: 30 })); // play went on
    vi.resetModules(); // the tab was killed; the next visit
    const fetch = vi.fn().mockResolvedValue(response(served(20)));
    vi.stubGlobal('fetch', fetch);
    cloud = await import('../src/cloud');
    await cloud.arrive(() => true);
    expect(survives(30, fetch)).toBe(true);
  });

  it.fails('says which revision an upload was made on, so that a newer save on the server is not overwritten', async () => {
    const fetch = vi.fn()
      .mockResolvedValueOnce(response({ name: 'Player', updated_at: T0, data: { 'drive-it-3d': JSON.stringify({ cash: 10 }) } })) // arrival: our revision
      .mockResolvedValue(response(T1));
    vi.stubGlobal('fetch', fetch);
    const cloud = await import('../src/cloud');
    expect(await cloud.arrive(() => true)).toBe('ok');
    data.set('drive-it-3d', JSON.stringify({ cash: 120 }));
    expect(await cloud.push()).toBe(true);
    const upload = bodies(fetch)[1];
    expect(upload).toContain(T0); // the revision (the time of the save this game was built on) travels with the game
  });
});
