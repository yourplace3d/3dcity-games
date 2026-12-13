import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
// the newest change to count_play: whichever file changes it next is read here in its place
import sql from '../docs/supabase/play_counts_story.sql?raw';
import live from '../docs/supabase/play_counts_firsthome.sql?raw';
import { ALL } from '../src/game/story';
import { FIRST_HOME } from '../src/linkCount';

/** The words a line of count_play lists in its `not in (...)`: the line that begins with `start`. */
function listed(start: string): string[] {
  const line = sql.split('\n').find((l) => l.trim().startsWith(start)) ?? '';
  const list = /not in \(([^)]*)\)/.exec(line)?.[1] ?? '';
  return [...list.matchAll(/'([^']*)'/g)].map((m) => m[1]);
}

/** Every .ts file under src/, as text, by its path. */
const sources = import.meta.glob<string>('../src/**/*.ts', { query: '?raw', import: 'default', eager: true });

/** The kinds the game's code sends to count_play: the first argument of each countPlay(…), countOnce(…) and send(…). */
function kindsSent(): Set<string> {
  const kinds = new Set<string>();
  const first = (text: string, call: RegExp) => [...text.matchAll(call)].flatMap((m) => [...m[1].matchAll(/'([a-z0-9]+)'/g)].map((w) => w[1]));
  for (const text of Object.values(sources)) for (const k of first(text, /\b(?:countPlay|countOnce)\(([^,()]*)/g)) kinds.add(k);
  for (const k of first(sources['../src/linkCount.ts'] ?? '', /\bsend\(([^,()]*)/g)) kinds.add(k);
  return kinds;
}

describe('the database knows every word the game sends (docs/supabase/play_counts_story.sql)', () => {
  it('lists every kind the code sends', () => {
    const known = listed('if count_play.kind not in');
    const sent = kindsSent();
    // the search itself works: these are sent from linkCount.ts, main.ts, homesUi.ts and storyUi.ts
    for (const k of ['new', 'back', 'start', 'run', 'home', 'rent', 'chapter', 'tour', 'city', 'time', 'discord', 'firsthome', 'story']) expect(sent).toContain(k);
    // a new kind in the code needs a change to count_play with it, or the server drops it
    for (const k of sent) expect(known, `count_play drops the kind "${k}"`).toContain(k);
  });
  it('lists every step of the way to a first home, and no other', () => {
    expect(listed("if count_play.kind = 'firsthome'").sort()).toEqual([...FIRST_HOME].sort());
  });
  it('lists every chapter of the story', () => {
    const chapters = listed("if count_play.kind = 'chapter'");
    expect(ALL).toBeGreaterThanOrEqual(10);
    for (let n = 1; n <= ALL; n++) expect(chapters, `count_play drops chapter ${n}`).toContain(String(n));
  });
  it('lists every invitation word the game sends: a birthday, a party and a Christmas wish, made, opened, done', () => {
    const words = listed("if count_play.kind = 'invite'");
    for (const kind of ['bday', 'party', 'xmas']) for (const what of ['made', 'opened', 'done']) expect(words).toContain(`${kind}-${what}`);
    // the Christmas wish's, as the code sends them (main.ts; inviteUi.ts sends `${which}-made`)
    for (const w of ['xmas-opened', 'xmas-done']) expect(sources['../src/main.ts']).toContain(`countPlay('invite', '${w}')`);
    expect(sources['../src/inviteUi.ts']).toContain("countPlay('invite', `${which}-made`)");
  });
  it('lists every word of "Continue the story" the game sends, and no other: shown, its button here or to the home town, Not now', () => {
    const words = listed("if count_play.kind = 'story'");
    const story = sources['../src/storyUi.ts'] ?? '';
    const sent = [...story.matchAll(/countPlay\('story', '([a-z]+)'\)/g)].map((m) => m[1]);
    // the button's word is chosen by where the chapter waits
    if (story.includes("countPlay('story', to ? 'town' : 'go')")) sent.push('town', 'go');
    expect(words.sort()).toEqual([...new Set(sent)].sort());
    expect(words.sort()).toEqual(['go', 'later', 'offered', 'town']);
  });
  it('is written from the function live on the server, and changes it only there: the paste stops if it is not', () => {
    const fn = (text: string) => /as \$\$([\s\S]*?)\$\$;/.exec(text)?.[1] ?? '';
    // what this file adds: the Christmas wish's words (from play_counts_xmas.sql) and the kind 'story'
    const ours = (l: string) => l.includes("count_play.kind = 'invite'") || l.includes('xmas-') || l.includes("count_play.kind = 'story'") || l.includes('"Continue the story"') || l.includes('the way shown here; town:');
    const drop = (text: string) => text.split('\n').map((l) => l.replace(", 'firsthome', 'story')", ", 'firsthome')")).filter((l) => !ours(l));
    expect(drop(fn(sql))).toEqual(drop(fn(live)));
    expect(sql).toContain("is distinct from '57d598eebc88194efb74f330eeae337f' then");
  });
});

describe('counting the way to a first home', () => {
  let sent: Array<{ kind: string; detail: string }>;
  let store: Map<string, string>;

  beforeEach(() => {
    vi.resetModules();
    sent = [];
    store = new Map();
    vi.stubGlobal('navigator', { webdriver: false });
    vi.stubGlobal('location', { hostname: 'mindmacher.com' });
    vi.stubGlobal('localStorage', { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v) });
    vi.stubGlobal('fetch', vi.fn((url: string, init: { body: string }) => {
      expect(url.endsWith('/rpc/count_play')).toBe(true);
      sent.push(JSON.parse(init.body));
      return Promise.resolve(new Response(''));
    }));
  });
  afterEach(() => vi.unstubAllGlobals());

  /** the game in a page of its own, as after a reload: what the browser keeps stays */
  const page = async () => (await import('../src/linkCount')).countFirstHome;

  it('counts the card once as offered and after that as again, also on a later visit', async () => {
    let count = await page();
    count('offered');
    count('later');
    count('offered');
    count('later');
    vi.resetModules();
    count = await page();
    count('offered');
    count('yes');
    expect(sent.map((s) => `${s.kind}:${s.detail}`)).toEqual(['firsthome:offered', 'firsthome:later', 'firsthome:again', 'firsthome:later', 'firsthome:again', 'firsthome:yes']);
    expect(JSON.parse(store.get('3da-counted')!)).toEqual(['firsthome:offered', 'firsthome:yes']);
  });

  it('counts the other steps once a browser', async () => {
    let count = await page();
    for (const step of ['yes', 'arrived', 'arrived', 'bought', 'repaired'] as const) count(step);
    vi.resetModules();
    count = await page();
    for (const step of ['yes', 'arrived', 'bought', 'otherflat', 'repaired'] as const) count(step);
    expect(sent.map((s) => s.detail)).toEqual(['yes', 'arrived', 'bought', 'repaired', 'otherflat']);
  });

  it('keeps what else the browser counted once, and counts once a page where nothing can be kept', async () => {
    store.set('3da-counted', JSON.stringify(['home:first', 7]));
    let count = await page();
    count('arrived');
    expect(JSON.parse(store.get('3da-counted')!)).toEqual(['home:first', 'firsthome:arrived']);
    vi.stubGlobal('localStorage', {
      getItem: () => {
        throw new Error('blocked');
      },
      setItem: () => undefined,
    });
    vi.resetModules();
    count = await page();
    count('bought');
    count('bought');
    count('offered');
    count('offered');
    expect(sent.map((s) => s.detail)).toEqual(['arrived', 'bought', 'offered', 'again']);
  });

  it('sends nothing from a test browser', async () => {
    vi.stubGlobal('navigator', { webdriver: true });
    const count = await page();
    count('offered');
    count('later');
    expect(sent).toEqual([]);
  });
});
