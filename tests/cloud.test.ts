import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const CODE = 'a'.repeat(40);
const AT = '2026-11-16T12:00:00.000Z';
let data: Map<string, string>;

function response(value: unknown): Response {
  return new Response(JSON.stringify(value), { status: 200 });
}

beforeEach(() => {
  vi.resetModules();
  data = new Map([
    ['3da-save-code', CODE], ['3da-save-name', 'Player'], ['3da-save-at', AT],
    ['drive-it-3d', JSON.stringify({ cash: 10 })],
  ]);
  vi.stubGlobal('localStorage', {
    get length() { return data.size; },
    key: (i: number) => [...data.keys()][i] ?? null,
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => data.set(key, value),
    removeItem: (key: string) => data.delete(key),
  });
  vi.stubGlobal('window', { setTimeout });
});
afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); });

describe('online saving', () => {
  it('keeps a change made during an upload marked as unsaved', async () => {
    let finish!: (res: Response) => void;
    vi.stubGlobal('fetch', vi.fn(() => new Promise<Response>((resolve) => { finish = resolve; })));
    const cloud = await import('../src/cloud');
    data.set('drive-it-3d', JSON.stringify({ cash: 20 }));
    const sent = cloud.push();
    data.set('drive-it-3d', JSON.stringify({ cash: 30 }));
    finish(response('2026-11-17T10:00:00.000Z'));
    expect(await sent).toBe(true);
    expect(data.get('3da-save-dirty')).toBe('1');
  });

  it('sends consecutive snapshots in order, including a change while the first upload runs', async () => {
    let firstDone!: (res: Response) => void;
    const fetch = vi.fn()
      .mockImplementationOnce(() => new Promise<Response>((resolve) => { firstDone = resolve; }))
      .mockResolvedValue(response('2026-11-17T10:00:01.000Z'));
    vi.stubGlobal('fetch', fetch);
    const cloud = await import('../src/cloud');
    data.set('drive-it-3d', JSON.stringify({ cash: 20 }));
    const first = cloud.push();
    data.set('drive-it-3d', JSON.stringify({ cash: 30 }));
    const second = cloud.push();
    expect(fetch).toHaveBeenCalledTimes(1);
    firstDone(response('2026-11-17T10:00:00.000Z'));
    await Promise.all([first, second]);
    expect(fetch).toHaveBeenCalledTimes(2);
    expect(JSON.parse(fetch.mock.calls[1][1].body).data['drive-it-3d']).toBe(JSON.stringify({ cash: 30 }));
    expect(data.has('3da-save-dirty')).toBe(false);
    expect(data.get('3da-save-at')).toBe('2026-11-17T10:00:01.000Z');
  });

  it('finishes an upload before deleting the save and blocks new uploads during deletion', async () => {
    let finish!: (res: Response) => void;
    const fetch = vi.fn()
      .mockImplementationOnce(() => new Promise<Response>((resolve) => { finish = resolve; }))
      .mockResolvedValue(response(null));
    vi.stubGlobal('fetch', fetch);
    const cloud = await import('../src/cloud');
    data.set('drive-it-3d', JSON.stringify({ cash: 20 }));
    const upload = cloud.push();
    const deletion = cloud.stopSaving();
    expect(await cloud.push()).toBe(false);
    expect(fetch).toHaveBeenCalledTimes(1);
    finish(response('2026-11-17T10:00:00.000Z'));
    await upload;
    expect(await deletion).toBe(true);
    expect(fetch.mock.calls.map((args) => String(args[0]).split('/').pop())).toEqual(['save_put', 'save_delete']);
    expect(data.has('3da-save-code')).toBe(false);
    expect(data.has('3da-save-at')).toBe(false);
    expect(data.get('drive-it-3d')).toBe(JSON.stringify({ cash: 20 }));
  });

  it('marks a save larger than the upload limit as unsaved', async () => {
    const cloud = await import('../src/cloud');
    data.set('3da-addon', 'x'.repeat(120000));
    expect(await cloud.push()).toBe(false);
    expect(data.get('3da-save-dirty')).toBe('1');
  });

  it('retains changes during a failed deletion and resumes saving afterwards', async () => {
    vi.useFakeTimers();
    vi.stubGlobal('window', { setTimeout });
    let rejectDelete!: (error: Error) => void;
    const fetch = vi.fn()
      .mockImplementationOnce(() => new Promise<Response>((_, reject) => { rejectDelete = reject; }))
      .mockResolvedValue(response('2026-11-17T10:00:00.000Z'));
    vi.stubGlobal('fetch', fetch);
    const cloud = await import('../src/cloud');
    const deletion = cloud.stopSaving();
    data.set('drive-it-3d', JSON.stringify({ cash: 30 }));
    cloud.changed();
    expect(data.get('3da-save-dirty')).toBe('1');
    await vi.advanceTimersByTimeAsync(5000);
    expect(fetch).toHaveBeenCalledTimes(1);
    rejectDelete(new Error('offline'));
    expect(await deletion).toBe(false);
    expect(data.get('3da-save-dirty')).toBe('1');
    expect(cloud.savingOn()).toBe(true);
    await vi.advanceTimersByTimeAsync(5000);
    expect(fetch).toHaveBeenCalledTimes(2);
    expect(String(fetch.mock.calls[1][0])).toMatch(/save_put$/);
    expect(JSON.parse(fetch.mock.calls[1][1].body).data['drive-it-3d']).toBe(JSON.stringify({ cash: 30 }));
    expect(data.has('3da-save-dirty')).toBe(false);
  });

  it('preserves the current game and save code if a linked save does not fit in local storage', async () => {
    const original = new Map(data);
    const imported = 'b'.repeat(40);
    vi.stubGlobal('location', { search: `?save=${imported}`, pathname: '/', hash: '' });
    vi.stubGlobal('history', { replaceState: vi.fn() });
    localStorage.setItem = (key: string, value: string) => {
      if (value.length > 100) throw new DOMException('Full', 'QuotaExceededError');
      data.set(key, value);
    };
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response({
      name: 'Other player', updated_at: '2026-11-17T10:00:00.000Z',
      data: { 'drive-it-3d': JSON.stringify({ cash: 1000 }), '3da-homes': 'x'.repeat(200) },
    })));
    const cloud = await import('../src/cloud');
    expect(await cloud.arrive(() => true)).toBe('ok');
    expect(data).toEqual(original);
  });

  it('imports a linked save and preserves private keys and unrelated storage', async () => {
    const imported = 'b'.repeat(40);
    data.set('3da-full-key', 'private');
    data.set('other-app', 'keep');
    vi.stubGlobal('location', { search: `?save=${imported}`, pathname: '/', hash: '' });
    vi.stubGlobal('history', { replaceState: vi.fn() });
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response({
      name: 'Other player', updated_at: '2026-11-17T10:00:00.000Z',
      data: { 'drive-it-3d': JSON.stringify({ cash: 1000 }), '3da-full-key': 'replace', '3da-save-code': 'replace', 'other-app': 'replace' },
    })));
    const cloud = await import('../src/cloud');
    expect(await cloud.arrive(() => true)).toBe('reload');
    expect(data.get('drive-it-3d')).toBe(JSON.stringify({ cash: 1000 }));
    expect(data.get('3da-save-code')).toBe(imported);
    expect(data.get('3da-full-key')).toBe('private');
    expect(data.get('other-app')).toBe('keep');
    expect(data.has('3da-save-dirty')).toBe(false);
  });
});

describe('save reconciliation on arrival', () => {
  const newer = { name: 'Player', updated_at: '2026-11-17T10:00:00.000Z', data: { 'drive-it-3d': '{"cash":900}' } };
  beforeEach(() => {
    vi.stubGlobal('location', { search: '', pathname: '/', hash: '#play' });
    vi.stubGlobal('history', { replaceState: vi.fn() });
  });

  it('checks a matching device link like an ordinary visit and preserves other URL parts', async () => {
    location.search = '?save=' + CODE + '&try=saving';
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response(newer)));
    const cloud = await import('../src/cloud');
    const ask = vi.fn();
    expect(await cloud.arrive(ask)).toBe('reload');
    expect(history.replaceState).toHaveBeenCalledWith(null, '', '/?try=saving#play');
    expect(ask).not.toHaveBeenCalled();
    expect(data.get('drive-it-3d')).toBe(newer.data['drive-it-3d']);
  });

  it('leaves the local game intact when a different device link is declined', async () => {
    location.search = '?save=' + 'b'.repeat(40);
    const original = new Map(data);
    const fetch = vi.fn().mockResolvedValue(response(newer));
    vi.stubGlobal('fetch', fetch);
    const cloud = await import('../src/cloud');
    expect(await cloud.arrive(() => false)).toBe('ok');
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(data).toEqual(original);
    data.set('drive-it-3d', '{"cash":110}');
    expect(await cloud.push(true)).toBe(false);
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it('does not acknowledge an upload without a server timestamp', async () => {
    data.clear();
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response(null)));
    const cloud = await import('../src/cloud');
    expect(await cloud.startSaving('Player')).toBe(false);
    expect(cloud.saveConfirmed()).toBe(false);
    expect(data.get('3da-save-dirty')).toBe('1');
  });

  it('never sends a stale copy during a slow startup or after a failed read', async () => {
    let finish!: (res: Response) => void;
    const fetch = vi.fn().mockImplementationOnce(() => new Promise<Response>(resolve => { finish = resolve; }))
      .mockResolvedValue(response(newer));
    vi.stubGlobal('fetch', fetch);
    const cloud = await import('../src/cloud');
    const arrival = cloud.arrive(() => true);
    data.set('drive-it-3d', '{"cash":110}');
    expect(await cloud.push(true)).toBe(false);
    finish(new Response('{}', { status: 503 }));
    await arrival;
    expect(await cloud.push(true)).toBe(false);
    expect(await cloud.push()).toBe(false);
    expect(fetch.mock.calls.every(([url]) => url.endsWith('/save_get'))).toBe(true);
    expect(data.get('3da-save-dirty')).toBe('1');
    expect(data.get('drive-it-3d')).toBe('{"cash":110}');
  });

  it('resumes uploads once a failed read is retried and the revision still matches', async () => {
    const fetch = vi.fn().mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValueOnce(response({ ...newer, updated_at: AT })).mockResolvedValueOnce(response(newer.updated_at));
    vi.stubGlobal('fetch', fetch);
    const cloud = await import('../src/cloud');
    await cloud.arrive(() => true);
    data.set('drive-it-3d', '{"cash":110}');
    expect(await cloud.push()).toBe(true);
    expect(fetch.mock.calls.map(([url]) => url.split('/').pop())).toEqual(['save_get', 'save_get', 'save_put']);
    expect(data.has('3da-save-dirty')).toBe(false);
  });

  it('requires an explicit new save with a fresh code when a confirmed copy is missing', async () => {
    const fetch = vi.fn().mockResolvedValueOnce(response(null)).mockResolvedValue(response(AT));
    vi.stubGlobal('fetch', fetch);
    const cloud = await import('../src/cloud');
    await cloud.arrive(() => true);
    data.set('drive-it-3d', '{"cash":110}');
    expect(await cloud.push(true)).toBe(false);
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(cloud.saveConfirmed()).toBe(false);
    expect(await cloud.startSaving('Player')).toBe(true);
    expect(data.get('3da-save-code')).not.toBe(CODE);
    expect(cloud.saveConfirmed()).toBe(true);
  });

  it('keeps the first upload pending through a failed reload and retries with the original code', async () => {
    data.clear();
    data.set('drive-it-3d', '{"cash":10}');
    vi.stubGlobal('fetch', vi.fn().mockRejectedValueOnce(new Error('offline')).mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValueOnce(response(null)).mockResolvedValueOnce(response(AT)));
    const first = await import('../src/cloud');
    expect(await first.startSaving('Player')).toBe(false);
    const code = data.get('3da-save-code');
    vi.resetModules();
    const next = await import('../src/cloud');
    await next.arrive(() => true);
    expect(next.saveConfirmed()).toBe(false);
    expect(await next.startSaving('Player')).toBe(true);
    expect(next.saveConfirmed()).toBe(true);
    expect(data.get('3da-save-code')).toBe(code);
  });
});

describe('the story in a saved game', () => {
  const STORY = { 'haulage-opening': '{"v":1,"stage":"done"}', 'haulage-returning': '{"v":1,"kind":"played","choice":"asis"}' };
  const OTHER = 'b'.repeat(40);
  const NEWER = '2026-11-17T10:00:00.000Z';
  const visit = async (search: string, saved: Record<string, string>) => {
    vi.stubGlobal('location', { search, pathname: '/', hash: '' });
    vi.stubGlobal('history', { replaceState: vi.fn() });
    const fetch = vi.fn().mockImplementation(async () => response({ name: 'Player', data: saved, updated_at: NEWER }));
    vi.stubGlobal('fetch', fetch);
    return (await import('../src/cloud')).arrive(() => true);
  };
  const here = () => Object.fromEntries(Object.keys(STORY).map((k) => [k, data.get(k)]));

  it('is sent with the game', async () => {
    const fetch = vi.fn().mockResolvedValue(response(NEWER));
    vi.stubGlobal('fetch', fetch);
    const cloud = await import('../src/cloud');
    for (const [k, v] of Object.entries(STORY)) data.set(k, v);
    data.set('haulage-game-old', 'a game put aside stays here');
    expect(await cloud.push()).toBe(true);
    const sent = JSON.parse(fetch.mock.calls[0][1].body).data;
    expect(sent).toMatchObject(STORY);
    expect(sent).not.toHaveProperty('haulage-game-old');
  });

  it('carries the opening\'s record as it is written, a field this code does not know included, and takes an older one without it', async () => {
    // (the benchmark's count is kept in the record: `bench`, `benchDue`; cloud.ts sends and takes the text whole)
    const { readRecord } = await import('../src/game/opening');
    const withBench = '{"v":1,"stage":"done","places":null,"s":0,"bench":"below","benchDue":true,"later":{"x":1}}';
    const fetch = vi.fn().mockResolvedValue(response(NEWER));
    vi.stubGlobal('fetch', fetch);
    const cloud = await import('../src/cloud');
    data.set('haulage-opening', withBench);
    expect(await cloud.push()).toBe(true);
    expect(JSON.parse(fetch.mock.calls[0][1].body).data['haulage-opening']).toBe(withBench);
    vi.resetModules();
    data.clear();
    expect(await visit(`?save=${OTHER}`, { 'drive-it-3d': '{"cash":50}', 'haulage-opening': withBench })).toBe('reload');
    expect(data.get('haulage-opening')).toBe(withBench);
    expect(readRecord(data.get('haulage-opening')!)).toMatchObject({ stage: 'done', bench: 'below', benchDue: true });
    // a save from before the benchmark was counted: read as nothing sent yet
    vi.resetModules();
    data.clear();
    expect(await visit(`?save=${OTHER}`, { 'drive-it-3d': '{"cash":50}', ...STORY })).toBe('reload');
    const old = readRecord(data.get('haulage-opening')!);
    expect(old.stage).toBe('done');
    expect(old.bench).toBeUndefined();
    expect(old.benchDue).toBeUndefined();
  });

  it('comes to a new device with the game, over what that device had just written of a newcomer', async () => {
    data.clear();
    data.set('haulage-returning', '{"v":1,"kind":"new"}');
    expect(await visit(`?save=${OTHER}`, { 'drive-it-3d': '{"cash":50}', ...STORY })).toBe('reload');
    expect(here()).toEqual(STORY);
  });

  it('goes on where the other device was', async () => {
    data.set('haulage-opening', '{"v":1,"stage":"bank"}');
    data.set('haulage-returning', '{"v":1,"kind":"new"}');
    expect(await visit('', { 'drive-it-3d': '{"cash":50}', ...STORY })).toBe('reload');
    expect(here()).toEqual(STORY);
  });

  it('is taken when nothing else of the game changed', async () => {
    data.set('haulage-returning', '{"v":1,"kind":"played"}');
    expect(await visit('', { 'drive-it-3d': data.get('drive-it-3d')!, ...STORY })).toBe('reload');
    expect(here()).toEqual(STORY);
  });

  it('stays as it is here when the same game was saved by a build from before', async () => {
    for (const [k, v] of Object.entries(STORY)) data.set(k, v);
    expect(await visit('', { 'drive-it-3d': '{"cash":50}' })).toBe('reload');
    expect(data.get('drive-it-3d')).toBe('{"cash":50}');
    expect(here()).toEqual(STORY);
  });

  it('starts no reload for a copy of the game here that only lacks it', async () => {
    for (const [k, v] of Object.entries(STORY)) data.set(k, v);
    expect(await visit('', { 'drive-it-3d': data.get('drive-it-3d')! })).toBe('ok');
    expect(here()).toEqual(STORY);
  });

  it('goes with the game it belongs to when another one is taken, so that its player is sorted anew', async () => {
    for (const [k, v] of Object.entries(STORY)) data.set(k, v);
    expect(await visit(`?save=${OTHER}`, { 'drive-it-3d': '{"cash":50}' })).toBe('reload');
    expect(here()).toEqual({ 'haulage-opening': undefined, 'haulage-returning': undefined });
  });
});
