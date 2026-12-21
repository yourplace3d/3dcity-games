import { describe, expect, it } from 'vitest';
// `tools/carry-in.js` as the page runs it: before the game, with the address and the stores it finds
import script from '../tools/carry-in.js?raw';
import html from '../index.html?raw';
import css from '../src/styles.css?raw';
import { en } from '../src/lang/en';
import { de } from '../src/lang/de';
import { pt } from '../src/lang/pt';

function store(start: Record<string, string> = {}) {
  const m = new Map(Object.entries(start));
  return {
    get length() { return m.size; },
    key: (i: number) => [...m.keys()][i] ?? null,
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => void m.set(k, String(v)),
    removeItem: (k: string) => void m.delete(k),
    all: () => Object.fromEntries(m),
  };
}

const carried = (game: Record<string, string>): string =>
  `!carry:${btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(game)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')}`;

/**
 * Arrive at the new address: what is in its store, the query and the link's end. A `?bringover=1` comes with
 * the note the start screen leaves in the tab, unless `byLink` says the address is all there is.
 */
function arrive(here: Record<string, string>, search: string, hash: string, byLink = false) {
  const local = store(here);
  const session = store(search.includes('bringover=1') && !byLink ? { '3da-bring-ask': '1' } : {});
  let address = `/3da/${search}${hash}`;
  new Function('location', 'history', 'window', script)(
    { hash, search, pathname: '/3da/' },
    { replaceState: (_: unknown, __: string, to: string) => void (address = to) },
    { localStorage: local, sessionStorage: session },
  );
  return { here: local.all(), said: session.getItem('3da-brought'), address };
}

const homes = (n: number): string => JSON.stringify({ v: 2, d: '2026-11-20', s: ['Königstraße'], p: ['Nuremberg'], h: Array.from({ length: n }, (_, i) => [`${900 + i}`, 49.45, 11.07, 'f', 900, 0, 0, 20410]), r: 2, o: [] });
const save = (delivered: number, cash = 0): string => JSON.stringify({ cash, delivered });
const earlier = { 'drive-it-3d': save(34, 5200), '3da-homes': homes(1), '3da-coached': '1', '3da-visit-day': '2026-11-25' };

describe('a game carried from the old address (tools/carry-in.js)', () => {
  it('does nothing to an ordinary visit', () => {
    const r = arrive({ 'drive-it-3d': save(3) }, '?ref=youtube', '#Hamburg');
    expect(r.here).toEqual({ 'drive-it-3d': save(3) });
    expect(r.address).toBe('/3da/?ref=youtube#Hamburg');
    expect(r.said).toBeNull();
  });

  it('is taken where there is no game, and the carried part leaves the address', () => {
    const r = arrive({}, '', `#Hamburg${carried(earlier)}`);
    expect(r.here).toMatchObject(earlier);
    expect(r.address).toBe('/3da/#Hamburg');
    // came by itself: nothing to say, and the start screen has nothing more to offer
    expect(r.said).toBeNull();
    expect(r.here['3da-bring']).toBe('done');
  });

  it('is taken in place of a game that was begun and not played: no home, no delivery', () => {
    const r = arrive({ 'drive-it-3d': save(0), '3da-story': '{"open":1}', '3da-visit-day': '2026-12-04', '3da-lang': 'de' }, '', carried(earlier));
    expect(r.here['3da-homes']).toBe(earlier['3da-homes']);
    expect(r.here['drive-it-3d']).toBe(earlier['drive-it-3d']);
    // the game comes as a whole: nothing of the begun one is mixed into it
    expect(r.here['3da-story']).toBeUndefined();
    // today's visit here was counted already, and the language picked here stays
    expect(r.here['3da-visit-day']).toBe('2026-12-04');
    expect(r.here['3da-lang']).toBe('de');
    expect(r.address).toBe('/3da/');
  });

  it('leaves a game with deliveries alone when nobody asked', () => {
    const mine = { 'drive-it-3d': save(2, 640), '3da-visit-day': '2026-12-04' };
    const r = arrive(mine, '', carried(earlier));
    expect(r.here).toEqual(mine);
    expect(r.said).toBeNull();
  });

  it('replaces a game with deliveries and no home when the player asked', () => {
    const r = arrive({ 'drive-it-3d': save(2, 640) }, '?bringover=1', carried(earlier));
    expect(r.here['drive-it-3d']).toBe(earlier['drive-it-3d']);
    expect(r.here['3da-homes']).toBe(earlier['3da-homes']);
    expect(r.said).toBe('yes');
    expect(r.address).toBe('/3da/');
  });

  it("leaves a party invitation's own `bring` alone: what a guest brings is no way back", () => {
    const mine = { 'drive-it-3d': save(2, 640) };
    const r = arrive(mine, '?party=Grillen&from=Sam&bring=1', '#Hamburg');
    expect(r.here).toEqual(mine);
    expect(r.address).toBe('/3da/?party=Grillen&from=Sam&bring=1#Hamburg');
    expect(r.said).toBeNull();
  });

  it('replaces no game with deliveries for a link alone: only the start screen here can ask', () => {
    const mine = { 'drive-it-3d': save(2, 640) };
    const r = arrive(mine, '?bringover=1', carried(earlier), true);
    expect(r.here).toEqual(mine);
    expect(r.said).toBeNull();
    // the address is tidied all the same
    expect(r.address).toBe('/3da/');
  });

  it('never replaces a game with a home, or one saved online, even when asked', () => {
    const withHome = { 'drive-it-3d': save(6, 90), '3da-homes': homes(2) };
    expect(arrive(withHome, '?bringover=1', carried(earlier)).here).toEqual(withHome);
    const online = { 'drive-it-3d': save(0), '3da-save-code': 'x'.repeat(40) };
    expect(arrive(online, '?bringover=1', carried(earlier)).here).toEqual(online);
    // nor a saved game that only waits to be loaded here
    expect(arrive({ '3da-save-code': 'x'.repeat(40) }, '', carried(earlier)).here).toEqual({ '3da-save-code': 'x'.repeat(40) });
  });

  it('does not swap a game for an earlier one that is no further on', () => {
    // carried over days ago, played on here since: the copy at the old address is the older one
    const mine = { 'drive-it-3d': save(12, 2400) };
    const r = arrive(mine, '?bringover=1', carried({ 'drive-it-3d': save(9, 1500), '3da-coached': '1' }));
    expect(r.here['drive-it-3d']).toBe(mine['drive-it-3d']);
    expect(r.said).toBe('none');
  });

  it('says so when the old address had no game, and keeps the rest of the address', () => {
    const r = arrive({ 'drive-it-3d': save(0) }, '?ref=youtube&bringover=1', '#Hamburg');
    expect(r.said).toBe('none');
    expect(r.here['3da-bring']).toBe('none');
    expect(r.here['drive-it-3d']).toBe(save(0));
    expect(r.address).toBe('/3da/?ref=youtube#Hamburg');
  });

  it('takes a game that cannot be read for one worth keeping', () => {
    const mine = { 'drive-it-3d': '{not json' };
    expect(arrive(mine, '?bringover=1', carried(earlier)).here['drive-it-3d']).toBe('{not json');
  });

  it("drops this browser's owner code (one owner per home): the homes brought over are sent under a new one", () => {
    // An owner code is made at a purchase, also one another player was faster to. Synced once with no
    // homes, the server would no longer take homes from before 5 December under it; a fresh code, made
    // when the brought-over homes are first sent, brings them in (`homes_sync`, docs/supabase/home_claims.sql).
    const r = arrive({ 'drive-it-3d': save(0), '3da-owner': 'o'.repeat(40), '3da-owner-show': '1' }, '', carried(earlier));
    expect(r.here['3da-homes']).toBe(earlier['3da-homes']);
    expect(r.here['3da-owner']).toBeUndefined();
    expect(r.here['3da-owner-show']).toBeUndefined();
  });

  it("keeps a tester's private key in this browser, and brings one where there is none", () => {
    expect(arrive({ '3da-full-key': 'here' }, '', carried({ ...earlier, '3da-full-key': 'old' })).here['3da-full-key']).toBe('here');
    expect(arrive({}, '', carried({ ...earlier, '3da-full-key': 'old' })).here['3da-full-key']).toBe('old');
  });

  it('writes nothing but the game: no other keys, no values that are not text', () => {
    const r = arrive({}, '', carried({ ...earlier, other: 'x', '3da-preview/pr-1/x': 'y', '3da-odd': 5 as unknown as string }));
    expect(r.here.other).toBeUndefined();
    expect(r.here['3da-preview/pr-1/x']).toBeUndefined();
    expect(r.here['3da-odd']).toBeUndefined();
  });

  it('survives a carried part that is not a game', () => {
    const mine = { 'drive-it-3d': save(0) };
    expect(arrive(mine, '', '#!carry:%%%').here).toEqual(mine);
    expect(arrive(mine, '', `#${carried('nothing' as unknown as Record<string, string>)}`).here).toEqual(mine);
  });
});

/**
 * The owner, 20 December 2026: "what is the bring your game over. That s what i don t understand or want to
 * have". Until then the start screen told every browser without a home that its game was at the old address,
 * with a link through it. A game still comes along by itself through the old address (above); nothing asks a
 * player to fetch one.
 */
describe('the start screen has no line that sends a player to the old address', () => {
  it('has no place for it on the page, and no style', () => {
    expect(html).not.toMatch(/id="bring"/);
    expect(html).not.toMatch(/bringover/i);
    expect(css).not.toMatch(/#bring\b/);
  });

  it('has no words for it in any language', () => {
    for (const lang of [en, de, pt]) {
      // the five the line had (other `bring…` words belong to jobs that bring a load somewhere)
      expect(Object.keys(lang).filter((k) => ['bringLine', 'bringLink', 'bringAsk', 'bringDone', 'bringNone'].includes(k))).toEqual([]);
      expect(JSON.stringify(Object.values(lang).filter((v) => typeof v === 'string'))).not.toMatch(/old address|alten Adresse|endereço antigo/);
    }
  });
});
