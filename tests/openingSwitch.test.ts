import { afterEach, describe, expect, it, vi } from 'vitest';
import { aside, SLOT, SWITCH } from '../src/gameSlots';

/**
 * The haulage opening as the game's opening (24 December 2026): what each kind of build reads as its page opens.
 * The switches are read once, as their modules load, so each case loads them anew.
 */
async function page(o: { search?: string; preview?: string; dev?: boolean; baked?: string }) {
  vi.resetModules();
  vi.stubEnv('DEV', !!o.dev);
  vi.stubEnv('VITE_PREVIEW', o.preview ?? '');
  vi.stubEnv('VITE_BAKED_AT', o.baked ?? '');
  vi.stubGlobal('location', { search: o.search ?? '', pathname: '/3da/', hash: '' });
  const { OPENING_TRIAL } = await import('../src/openingTrial');
  const { PUMP_TRIAL } = await import('../src/pumpTrial');
  const { staged } = await import('../src/feedback');
  return { opening: OPENING_TRIAL, pump: PUMP_TRIAL, staged };
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.resetModules();
});

describe('the opening as each build reads it', () => {
  it('the live game: on with no word, and no word of the address is read', async () => {
    for (const search of ['', '?try=classic', '?try=haulage,again', '?try=again,pumpjob,fbsent', '?c=abc']) {
      const p = await page({ search });
      expect(p.opening, search).toEqual({ on: true, again: false });
      expect(p.pump, search).toEqual({ on: true, jobs: false });
      // an answer of the server's is never staged there
      expect(p.staged('?try=fbsent'), search).toBeNull();
      expect(p.staged(search), search).toBeNull();
    }
  });

  it('a preview and the dev server: on with no word, off with ?try=classic, and the test words work', async () => {
    for (const where of [{ preview: 'pr-151' }, { dev: true }]) {
      expect((await page(where)).opening).toEqual({ on: true, again: false });
      expect((await page(where)).pump).toEqual({ on: true, jobs: false });
      const off = await page({ ...where, search: '?try=classic,nochristmas' });
      expect(off.opening).toEqual({ on: false, again: false });
      expect(off.pump).toEqual({ on: false, jobs: false });
      expect(off.staged('?try=classic,fbsent')).toBeNull();
      expect((await page({ ...where, search: '?try=classic,pump,pumpjob' })).pump).toEqual({ on: true, jobs: true });
      const again = await page({ ...where, search: '?try=haulage,again,fbfull' });
      expect(again.opening).toEqual({ on: true, again: true });
      expect(again.staged('?try=haulage,again,fbfull')).toBe('full');
    }
  });

  it('a build with its map beside the page keeps the game as it was', async () => {
    const p = await page({ baked: '52.52,13.40' });
    expect(p.opening).toEqual({ on: false, again: false });
    expect(p.pump).toEqual({ on: false, jobs: false });
  });
});

/** A browser's store, with what the page start needs around it. */
function browser(keys: Record<string, string>) {
  const kept = new Map(Object.entries(keys));
  class Storage {
    get length(): number {
      return kept.size;
    }
    key(i: number): string | null {
      return [...kept.keys()][i] ?? null;
    }
    getItem(k: string): string | null {
      return kept.get(k) ?? null;
    }
    setItem(k: string, v: string): void {
      kept.set(k, v);
    }
    removeItem(k: string): void {
      kept.delete(k);
    }
  }
  vi.stubGlobal('Storage', Storage);
  vi.stubGlobal('localStorage', new Storage());
  vi.stubGlobal('history', { replaceState: vi.fn() });
  vi.stubGlobal('addEventListener', vi.fn());
  vi.stubGlobal('document', { addEventListener: vi.fn(), visibilityState: 'visible' });
  return kept;
}

describe('a change of games as the page starts', () => {
  const OLD = { 'drive-it-3d': JSON.stringify({ cash: 475, delivered: 31, at: { lat: 49.45379, lon: 11.07449 } }), '3da-homes': '{"v":1,"homes":[]}', 'haulage-returning': JSON.stringify({ v: 1, kind: 'played', choice: 'later' }) };

  it('"Start fresh" is carried out in the live game: the old game goes aside whole, and one from zero is played', async () => {
    const kept = browser({ ...OLD, '3da-lang': 'de', [SWITCH]: JSON.stringify({ to: 'new', gen: 0 }) });
    await page({});
    const { changed } = await import('../src/slotsStart');
    expect(changed()).toBe('done');
    expect(JSON.parse(kept.get(aside('old'))!)).toEqual({ v: 1, keys: OLD });
    expect(kept.get('drive-it-3d')).toBeUndefined();
    expect(JSON.parse(kept.get('haulage-returning')!)).toEqual({ v: 1, kind: 'played', choice: 'fresh' });
    expect(JSON.parse(kept.get(SLOT)!)).toEqual({ gen: 1, slot: 'new' });
    // what belongs to the device stays
    expect(kept.get('3da-lang')).toBe('de');
    expect(kept.has(SWITCH)).toBe(false);
  });

  it('a browser in which no game was put aside has nothing written', async () => {
    const kept = browser({ ...OLD });
    await page({});
    const { changed } = await import('../src/slotsStart');
    expect(changed()).toBe('none');
    expect(Object.fromEntries(kept)).toEqual(OLD);
  });
});
