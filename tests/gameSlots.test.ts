import { describe, expect, it } from 'vitest';
import { aside, FROM_ZERO, JOURNAL, lastPlace, ofGame, played, putAside, same, settle, SLOT, slotNow, SWITCH, type Slot } from '../src/gameSlots';
import rich from './fixtures/returning/rich.json';
import storyDone from './fixtures/returning/story-done.json';

const text = (save: Record<string, unknown>): Record<string, string> => Object.fromEntries(Object.entries(save).map(([k, v]) => [k, typeof v === 'string' ? v : JSON.stringify(v)]));
const DEVICE = { '3da-lang': 'de', '3da-sound': '0', '3da-visit-day': '2026-12-24', '3da-film-keys': '1', '3da-full-key': 'k', '3da-name': 'Ada', 'dev-console': '1' };
const OLD: Record<string, string> = {
  ...text(rich), '3da-owner': 'o'.repeat(40), '3da-owner-show': '1', '3da-save-code': 'c'.repeat(40), '3da-save-name': 'Ada', '3da-save-at': '2026-12-24T10:00:00Z', '3da-save-dirty': '1',
  'haulage-returning': JSON.stringify({ v: 1, kind: 'played', choice: 'later' }),
};
const LATER: Record<string, string> = { ...FROM_ZERO, 'drive-it-3d': JSON.stringify({ cash: 72, delivered: 1, at: { lat: 52.5, lon: 13.4 } }), '3da-homes': '{"v":2}', '3da-save-code': 'n'.repeat(40) };
for (const k of Object.keys(DEVICE)) delete OLD[k];

class Dead extends Error {}
/** A browser's store: with a size, refusing its nth write, or dead from its nth change on, as a page that is closed. */
function disk(from: Record<string, string>, o: { room?: number; refuse?: (n: number) => boolean; die?: number } = {}) {
  const kept = new Map(Object.entries(from));
  let writes = 0;
  let changes = 0;
  const step = (): void => {
    if (++changes > (o.die ?? Infinity)) throw new Dead();
  };
  return {
    kept,
    changes: () => changes,
    get length() { return kept.size; },
    key: (i: number) => [...kept.keys()][i] ?? null,
    getItem: (k: string) => kept.get(k) ?? null,
    setItem: (k: string, v: string) => {
      step();
      writes++;
      const size = [...kept].reduce((n, [a, b]) => n + (a === k ? 0 : a.length + b.length), k.length + v.length);
      if (size > (o.room ?? Infinity) || o.refuse?.(writes)) throw new Error('QuotaExceededError');
      kept.set(k, v);
    },
    removeItem: (k: string) => { step(); kept.delete(k); },
  };
}
const ask = (to: Slot, gen: number) => ({ [SWITCH]: JSON.stringify({ to, gen }) });
const device = (s: ReturnType<typeof disk>) => Object.fromEntries(Object.keys(DEVICE).map((k) => [k, s.kept.get(k)]));
/** The three places a change begins from, with the games that must never be lost. */
const STARTS: Array<{ name: string; to: Slot; gen: number; live: Record<string, string>; comes: Record<string, string>; put: Record<string, string>; games: Array<Record<string, string>> }> = [
  { name: 'from zero', to: 'new' as Slot, gen: 0, live: OLD, comes: FROM_ZERO, put: {}, games: [OLD] },
  { name: 'back to the old game', to: 'old' as Slot, gen: 1, live: LATER, comes: OLD, put: { [SLOT]: JSON.stringify({ gen: 1, slot: 'new' }), [aside('old')]: JSON.stringify({ v: 1, keys: OLD }) }, games: [OLD, LATER] },
  { name: 'to the new game again', to: 'new' as Slot, gen: 2, live: OLD, comes: LATER, put: { [SLOT]: JSON.stringify({ gen: 2, slot: 'old' }), [aside('new')]: JSON.stringify({ v: 1, keys: LATER }) }, games: [OLD, LATER] },
];
const begin = (x: (typeof STARTS)[number]) => ({ ...DEVICE, ...x.live, ...x.put, ...ask(x.to, x.gen) });
/** both games are there, whole: one played, the other put aside, and nothing else is left lying about */
function whole(s: ReturnType<typeof disk>, x: (typeof STARTS)[number], why: string): 'there' | 'back' {
  const live = played(s);
  const from: Slot = x.to === 'old' ? 'new' : 'old';
  expect(device(s), why).toEqual(DEVICE);
  expect(s.kept.has(JOURNAL), why).toBe(false);
  expect(s.kept.has(SWITCH), why).toBe(false);
  if (slotNow(s).slot === x.to) {
    expect(same(live, x.comes), why).toBe(true);
    expect(putAside(s, from), why).toEqual(x.live);
    expect(s.kept.has(aside(x.to)), why).toBe(false);
    expect(slotNow(s).gen, why).toBe(x.gen + 1);
    return 'there';
  }
  expect(same(live, x.live), why).toBe(true);
  expect(slotNow(s).gen, why).toBe(x.gen);
  if (x.games.length > 1) expect(putAside(s, x.to), why).toEqual(x.comes);
  return 'back';
}

describe('two games in one browser', () => {
  it('knows what belongs to a game and what to the device', () => {
    for (const k of [...Object.keys(rich), ...Object.keys(storyDone), '3da-owner', '3da-owner-show', '3da-save-code', '3da-save-name', '3da-save-at', '3da-save-dirty', '3da-scores', 'haulage-opening', 'haulage-returning'])
      if (!(k in DEVICE)) expect(ofGame(k), k).toBe(true);
    for (const k of [...Object.keys(DEVICE), SLOT, SWITCH, JOURNAL, aside('old'), 'drive-it-3d-route']) expect(ofGame(k), k).toBe(false);
  });

  it('does nothing without being asked', () => {
    const s = disk({ ...DEVICE, ...OLD });
    expect(settle(s)).toBe('none');
    expect(s.changes()).toBe(0);
  });

  it('starts from zero, goes back, and comes again, with saving and homes in the game they belong to', () => {
    const s = disk(begin(STARTS[0]));
    expect(settle(s)).toBe('done');
    expect(whole(s, STARTS[0], 'fresh')).toBe('there');
    // saving is off and nobody's homes are held: nothing can be sent for the old game from the new one
    for (const k of ['3da-save-code', '3da-save-name', '3da-owner', '3da-homes', 'drive-it-3d']) expect(s.getItem(k)).toBeNull();
    for (const [k, v] of Object.entries(LATER)) s.setItem(k, v);
    s.setItem(SWITCH, JSON.stringify({ to: 'old', gen: 1 }));
    expect(settle(s)).toBe('done');
    expect(whole(s, STARTS[1], 'back')).toBe('there');
    s.setItem(SWITCH, JSON.stringify({ to: 'new', gen: 2 }));
    expect(settle(s)).toBe('done');
    expect(whole(s, STARTS[2], 'again')).toBe('there');
  });

  it('is done once: a second tap, or another tab’s, asks for a change that was made', () => {
    const s = disk(begin(STARTS[0]));
    settle(s);
    const after = new Map(s.kept);
    expect(settle(s)).toBe('none');
    s.setItem(SWITCH, JSON.stringify({ to: 'new', gen: 0 }));
    expect(settle(s)).toBe('none');
    s.setItem(SWITCH, JSON.stringify({ to: 'old', gen: 0 }));
    expect(settle(s)).toBe('none');
    s.setItem(SWITCH, 'rubbish');
    expect(settle(s)).toBe('none');
    expect(s.kept).toEqual(after);
  });

  for (const x of STARTS) {
    it(`${x.name}: a page closed after any step is taken up by the next one, and by the one after that`, () => {
      const probe = disk(begin(x));
      expect(settle(probe)).toBe('done');
      const steps = probe.changes();
      expect(steps).toBeGreaterThan(4);
      const ends = new Set<string>();
      for (let die = 0; die < steps; die++) {
        const s = disk(begin(x), { die });
        try { settle(s); } catch (e) { expect(e).toBeInstanceOf(Dead); }
        // each game is whole somewhere at every moment
        const places = [played(s), putAside(s, 'old'), putAside(s, 'new')];
        for (const g of x.games) expect(places.some((p) => p && same(p, g)), `closed after ${die}`).toBe(true);
        // and the page after it is closed too, at each of its steps
        for (let again = 0; again <= steps; again++) {
          const t = disk(Object.fromEntries(s.kept), { die: again });
          try { settle(t); } catch (e) { expect(e).toBeInstanceOf(Dead); }
          const u = disk(Object.fromEntries(t.kept));
          settle(u);
          if (u.kept.has(JOURNAL)) settle(u);
          ends.add(whole(u, x, `closed after ${die}, then ${again}`));
        }
      }
      expect(ends.has('there')).toBe(true);
    });

    it(`${x.name}: a full store, at any size of it, changes nothing or everything`, () => {
      const start = begin(x);
      const size = Object.entries(start).reduce((n, [k, v]) => n + k.length + v.length, 0);
      const ends = new Set<string>();
      for (let room = size; room < size * 2.5; room += 37) {
        const s = disk(start, { room });
        const said = settle(s);
        const end = whole(s, x, `room ${room - size}`);
        expect(said).toBe(end === 'there' ? 'done' : 'failed');
        ends.add(end);
      }
      expect(ends).toEqual(new Set(['there', 'back']));
    });

    it(`${x.name}: a store that refuses one write, or every write from some point on, loses nothing`, () => {
      for (let n = 1; n < 60; n++) for (const refuse of [(w: number) => w === n, (w: number) => w >= n]) {
        const s = disk(begin(x), { refuse });
        const said = settle(s);
        if (said !== 'stuck') {
          whole(s, x, `refused ${n}`);
          continue;
        }
        const places = [played(s), putAside(s, 'old'), putAside(s, 'new')];
        for (const g of x.games) expect(places.some((p) => p && same(p, g)), `refused ${n}`).toBe(true);
        const t = disk(Object.fromEntries(s.kept));
        expect(settle(t)).toBe('done');
        expect(whole(t, x, `after ${n}`)).toBe('there');
      }
    });
  }

  it('never writes over a game that is put aside', () => {
    const other = JSON.stringify({ v: 1, keys: text(storyDone) });
    // both names taken: nothing can go aside
    const s = disk({ ...DEVICE, ...OLD, [aside('old')]: other, [aside('new')]: JSON.stringify({ v: 1, keys: LATER }), ...ask('new', 0) });
    expect(settle(s)).toBe('failed');
    expect(s.getItem(aside('old'))).toBe(other);
    expect(same(played(s), OLD)).toBe(true);
    // one that cannot be read is not taken for none
    const t = disk({ ...DEVICE, ...OLD, [aside('new')]: '{', ...ask('new', 0) });
    expect(settle(t)).toBe('failed');
    expect(t.getItem(aside('new'))).toBe('{');
    expect(same(played(t), OLD)).toBe(true);
  });

  it('a third game taken from a link leaves the one put aside alone, and can be changed for it', () => {
    const third = text(storyDone);
    for (const k of Object.keys(DEVICE)) delete third[k];
    const s = disk({ ...DEVICE, ...third, ...STARTS[1].put, ...ask('old', 1) });
    expect(settle(s)).toBe('done');
    expect(same(played(s), OLD)).toBe(true);
    expect(putAside(s, 'new')).toEqual(third);
  });

  it('knows where a game was played last', () => {
    expect(lastPlace(LATER)).toBe('52.50000,13.40000');
    expect(lastPlace({})).toBeNull();
    expect(lastPlace(null)).toBeNull();
    expect(lastPlace({ 'drive-it-3d': '{' })).toBeNull();
  });
});
