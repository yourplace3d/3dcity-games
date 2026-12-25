import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
// the newest change to count_play: whichever file changes it next is read here in its place
import sql from '../docs/supabase/play_counts_opening.sql?raw';
import live from '../docs/supabase/play_counts_outcomes.sql?raw';
import { ALL } from '../src/game/story';
import { FIRST_HOME, DURATION, JOURNEY, PUMP, OPENING, OPENING_STAGES, OPENING_HOME_TIME, OPENING_HARM, OPENING_BACK, OPENING_LIST, OPENING_BENCH, OPENING_DAY_WORDS, OTTO_DAY_WORDS, BENCH_CASH, BENCH_LEVEL, OTTO, SKILL, benchWord, homeTimeBand, levelWord, listWord } from '../src/linkCount';
import { LAST_STEP } from '../src/tourSteps';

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
  for (const k of first(sources['../src/linkCount.ts'] ?? '', /\b(?:send|record)\(([^,()]*)/g)) kinds.add(k);
  return kinds;
}

describe('the database knows every word the game sends (docs/supabase/play_counts_opening.sql)', () => {
  it('accepts only known journey steps', () => {
    expect(listed("if count_play.kind = 'journey'")).toEqual([...JOURNEY]);
  });
  it('lists every kind the code sends', () => {
    const known = listed('if count_play.kind not in');
    const sent = kindsSent();
    // the search itself works: these are sent from linkCount.ts, main.ts, homesUi.ts and storyUi.ts
    for (const k of ['new', 'back', 'start', 'run', 'home', 'rent', 'chapter', 'tour', 'city', 'time', 'duration', 'discord', 'firsthome', 'story', 'result']) expect(sent).toContain(k);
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
  it("lists every word of the first-time tour the game sends: its steps, a skip at each, the page left, the first package lost", () => {
    const words = listed("if count_play.kind = 'tour'");
    const main = sources['../src/main.ts'] ?? '';
    // the steps: '1' as play begins, the others as they are reached (`tourOn`), and the first package lost
    expect(main).toContain("countTour('1')");
    expect(main).toContain('countTour(String(n + 1))');
    expect(main).toContain("countTour('late')");
    expect(main).toContain("countPlay('tour', what)");
    for (let n = 1; n <= LAST_STEP + 1; n++) expect(words, `count_play drops the tour's step ${n}`).toContain(String(n));
    for (const reason of ['late', 'caught', 'offence', 'dropped', 'dented', 'wrecked']) expect(words).toContain(reason);
    // a skip, with the step it happened at: any but the last, whose button says "Got it"
    expect(main).toContain("countPlay('tour', `skip${step + 1}`)");
    for (let n = 1; n <= LAST_STEP; n++) expect(words).toContain(`skip${n}`);
    // every other word of the tour the code sends as it stands
    for (const [, w] of main.matchAll(/countPlay\('tour', '([a-z0-9]+)'\)/g)) expect(words, `count_play drops the tour's "${w}"`).toContain(w);
    expect(words).toContain('left1');
  });
  it('lists every word of the result of a run the game sends, and no other: shown, New run, on with something else', () => {
    const words = listed("if count_play.kind = 'result'");
    const sent = [...(sources['../src/main.ts'] ?? '').matchAll(/countPlay\('result', '([a-z]+)'\)/g)].map((m) => m[1]);
    expect(words.sort()).toEqual([...new Set([...sent, 'interrupted', 'closed'])].sort());
    expect(words.sort()).toEqual(['again', 'closed', 'finished', 'interrupted', 'on', 'shown']);
  });
  it('accepts the active time milestones', () => {
    expect(listed("if count_play.kind = 'duration'")).toEqual(DURATION);
    // a longer band beside 20m, since 24 December 2026
    expect([...DURATION]).toEqual(['touched', '1m', '5m', '20m', '40m']);
  });
  it('is written from the function live on the server, and changes it only there: the paste stops if it is not', () => {
    const fn = (text: string) => /as \$\$([\s\S]*?)\$\$;/.exec(text)?.[1] ?? '';
    // the four new kinds and their lines (each with the two lines of comment above it) and the word '40m' taken out again
    const previous = fn(sql)
      .replace(", 'pump', 'opening', 'otto', 'skill')", ')')
      .replace("('touched', '1m', '5m', '20m', '40m')", "('touched', '1m', '5m', '20m')")
      .replace(/^(?:  --.*\n){2}  if count_play.kind = '(?:pump|opening|otto|skill)'.*\n/gm, '');
    expect(previous).not.toEqual(fn(sql));
    expect(previous).toEqual(fn(live));
    // the md5 of the function as it was live on 23 December 2026, which is the outcomes file's
    expect(sql).toContain("is distinct from '6493d73f167672b36a719810984df64a' then");
    expect(sql.startsWith("-- Proposed only. Apply separately after the owner's word.")).toBe(true);
  });
  it('lists every word of the pump, the haulage opening and Otto, and no other', () => {
    expect(listed("if count_play.kind = 'pump'")).toEqual([...PUMP]);
    expect(listed("if count_play.kind = 'opening'")).toEqual([...OPENING].filter((w) => !(OPENING_DAY_WORDS as readonly string[]).includes(w)));
    expect(listed("if count_play.kind = 'otto'")).toEqual([...OTTO].filter((w) => !(OTTO_DAY_WORDS as readonly string[]).includes(w)));
    expect([...PUMP]).toEqual(['shown', 'free', 'paid', 'short', 'closed', 'paid-job', 'short-job']);
    expect([...OPENING]).toEqual([...OPENING_STAGES, ...OPENING_HOME_TIME, ...OPENING_HARM, ...OPENING_BACK, ...OPENING_LIST, ...OPENING_BENCH, ...OPENING_DAY_WORDS]);
    expect([...OTTO].slice(-4)).toEqual([...OTTO_DAY_WORDS]);
    expect([...OPENING_LIST]).toEqual(['list5', 'list6', 'list7', 'list8', 'list9', 'list10']);
    expect([...OPENING_BENCH]).toEqual(['belowcash', 'cashonly', 'cashandskill']);
    expect(new Set(OPENING).size).toBe(OPENING.length);
    for (const k of ['pump', 'opening', 'otto']) expect(listed('if count_play.kind not in')).toContain(k);
  });
  it('says beside the benchmark\'s words, in the code and in the file, that $1,500 and level 2 fix no price and no rule, and quotes the owner', () => {
    expect([BENCH_CASH, BENCH_LEVEL]).toEqual([1500, 2]);
    for (const text of [sql, sources['../src/linkCount.ts'] ?? '']) {
      expect(text.replace(/\s*\n\s*(?:--|\*)\s*/g, ' ')).toMatch(/benchmarks for research only: they fix no price and no rule of the business tree/i);
      expect(text.replace(/\s*\n\s*(?:--|\*)\s*/g, ' ')).toContain('"Yes approved, pass it to the builder"');
    }
    expect(sql).toContain('no identifier, no balance, no history');
  });
  it('gives a list finished and paid for one of the three words, and an opening two words at most', () => {
    // nothing sent yet: under $1,500, at it with level 1, at it with level 2 or higher (the level as shown)
    expect(benchWord(1499, 5, '')).toEqual({ word: 'belowcash', state: 'below' });
    expect(benchWord(0, 1, '')).toEqual({ word: 'belowcash', state: 'below' });
    expect(benchWord(1500, 1, '')).toEqual({ word: 'cashonly', state: 'done' });
    expect(benchWord(1500, 2, '')).toEqual({ word: 'cashandskill', state: 'done' });
    expect(benchWord(90000, 30, '')).toEqual({ word: 'cashandskill', state: 'done' });
    // "belowcash" was sent: nothing at a later list still under it, then one word more and no other
    expect(benchWord(1499.99, 4, 'below')).toEqual({ word: null, state: 'below' });
    expect(benchWord(1500, 1, 'below')).toEqual({ word: 'cashonly', state: 'done' });
    expect(benchWord(2000, 3, 'below')).toEqual({ word: 'cashandskill', state: 'done' });
    for (const cash of [0, 1500, 1e6]) expect(benchWord(cash, 9, 'done')).toEqual({ word: null, state: 'done' });
    // what is no sum sends nothing and changes nothing
    expect(benchWord(NaN, 2, '')).toEqual({ word: null, state: '' });
  });
  it('lists every word of a driving level reached, and no other: the number the player reads, 2 to 6 and 7 or more', () => {
    expect(listed("if count_play.kind = 'skill'")).toEqual([...SKILL]);
    expect([...SKILL]).toEqual(['level2', 'level3', 'level4', 'level5', 'level6', 'level7plus']);
    expect(listed('if count_play.kind not in')).toContain('skill');
    // the game counts its levels from 0 and shows one more (`T.levelUpName(level + 1, …)` in main.ts): the word has the number shown
    expect(sources['../src/main.ts']).toContain('T.levelUpName(level + 1, ');
    expect([1, 2, 3, 4, 5, 6, 7, 29].map(levelWord)).toEqual(['level2', 'level3', 'level4', 'level5', 'level6', 'level7plus', 'level7plus', 'level7plus']);
    // the first level is held from the start, and what is no level has no word
    expect([0, -1, 1.5, NaN, Infinity].map(levelWord)).toEqual([null, null, null, null, null]);
    // sent as the level is reached, before anything keeps the banner away
    expect(sources['../src/main.ts']).toMatch(/function levelUp\(level: number, from\?: number\): void \{\n(?:\s*\/\/.*\n)*\s*if \(!BAKED\) countLevel\(level, from\);/);
  });
  it('puts a time to the home in one of four bands of minutes', () => {
    expect([0, 179, 180, 299, 300, 479, 480, 5000].map(homeTimeBand)).toEqual(['home-u3', 'home-u3', 'home-3to5', 'home-3to5', 'home-5to8', 'home-5to8', 'home-over8', 'home-over8']);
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

describe('counting the haulage opening, Otto and the pump', () => {
  let sent: string[];
  let fetched: ReturnType<typeof vi.fn>;
  let store: Map<string, string>;

  beforeEach(() => {
    vi.resetModules();
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2027, 0, 10, 12));
    sent = [];
    store = new Map();
    vi.stubGlobal('navigator', { webdriver: false });
    vi.stubGlobal('location', { hostname: 'mindmacher.com' });
    vi.stubGlobal('localStorage', { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v) });
    fetched = vi.fn((_url: string, init: { body: string }) => {
      const { kind, detail } = JSON.parse(init.body) as { kind: string; detail: string };
      sent.push(`${kind}:${detail}`);
      return Promise.resolve(new Response(''));
    });
    vi.stubGlobal('fetch', fetched);
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  /** the game in a page of its own, as after a reload: what the browser keeps stays */
  const page = async () => {
    vi.resetModules();
    return import('../src/linkCount');
  };

  it('counts the pump every time', async () => {
    const c = await page();
    for (const w of ['shown', 'short', 'shown', 'paid', 'closed'] as const) c.countPump(w);
    expect(sent).toEqual(['pump:shown', 'pump:short', 'pump:shown', 'pump:paid', 'pump:closed']);
    expect(store.size).toBe(0);
  });

  it('counts each stage of the opening and the time to the home once a browser', async () => {
    let c = await page();
    for (const s of ['begin', 'begin', 'lawyer', 'bank', 'home'] as const) c.countOpening(s);
    c.countOpeningHomeTime(200);
    c.countOpeningHomeTime(700);
    c = await page();
    for (const s of ['begin', 'home', 'delivered'] as const) c.countOpening(s);
    c.countOpeningHomeTime(10);
    expect(sent).toEqual(['opening:begin', 'opening:lawyer', 'opening:bank', 'opening:home', 'opening:home-3to5', 'opening:delivered']);
    // the time itself is nowhere: not sent, not kept
    expect(JSON.stringify([...store]) + sent.join()).not.toMatch(/200|700/);
  });

  it('takes the time to the home from the active clock, which sends what it sent before', async () => {
    const c = await page();
    const words: string[] = [];
    const tick = c.countTime(Promise.resolve(), (kind, detail) => words.push(`${kind}:${detail}`));
    await Promise.resolve();
    for (let i = 0; i < 400; i++) tick(1);
    expect(c.activeSeconds()).toBe(400);
    c.countOpeningHomeTime();
    expect(sent).toEqual(['opening:home-5to8']);
    expect(words).toEqual(['duration:touched', 'duration:1m', 'duration:5m']);
  });

  it('counts a finished list of orders every time, with its length, and no list the game never asks for', async () => {
    const c = await page();
    expect([4, 5, 6, 7, 8, 9, 10, 11, 0, 5.5, NaN].map(listWord)).toEqual([null, 'list5', 'list6', 'list7', 'list8', 'list9', 'list10', null, null, null, null]);
    for (const n of [5, 6, 10, 10, 3, 11]) c.countOpeningList(n);
    expect(sent).toEqual(['opening:list5', 'opening:list6', 'opening:list10', 'opening:list10']);
    // nothing is kept for it
    expect(store.size).toBe(0);
  });

  it('counts the benchmark\'s word and gives back what the opening has sent; it keeps nothing in the browser itself', async () => {
    const c = await page();
    expect(c.countOpeningBench(700, 1, '')).toBe('below');
    expect(c.countOpeningBench(1200, 2, 'below')).toBe('below');
    expect(c.countOpeningBench(1600, 2, 'below')).toBe('done');
    expect(c.countOpeningBench(5000, 3, 'done')).toBe('done');
    expect(c.countOpeningBench(1500, 1, '')).toBe('done');
    expect(sent).toEqual(['opening:belowcash', 'opening:cashandskill', 'opening:cashonly']);
    // the word alone goes out: no sum, no level
    expect(fetched.mock.calls.map((x) => (x[1] as { body: string }).body).join()).not.toMatch(/\d{3}|level/);
    expect(store.size).toBe(0);
  });

  it('counts a driving level reached once a browser for each word, and no level held before', async () => {
    let c = await page();
    // level 2 and 3 on the banner, level 3 again, the first level and no level
    for (const n of [1, 2, 2, 0, NaN]) c.countLevel(n);
    expect(sent).toEqual(['skill:level2', 'skill:level3']);
    c = await page();
    // a page loaded again: neither is sent again; levels 7, 8 and 30 share one word, sent once
    for (const n of [1, 2, 6, 7, 29, 4]) c.countLevel(n);
    expect(sent).toEqual(['skill:level2', 'skill:level3', 'skill:level7plus', 'skill:level5']);
    // no backfill: nothing was sent for level 4 or 6, which this browser passed in one bank or held already
    expect(JSON.parse(store.get('3da-counted')!)).toEqual(['skill:level2', 'skill:level3', 'skill:level7plus', 'skill:level5']);
    expect([...store.keys()]).toEqual(['3da-counted']);
  });

  it('counts forty minutes of active play as it counts twenty: once a page, after the others', async () => {
    const c = await page();
    const words: string[] = [];
    const tick = c.countTime(Promise.resolve(), (kind, detail) => words.push(`${kind}:${detail}`));
    await Promise.resolve();
    for (let i = 0; i < 2399; i++) tick(1);
    expect(words).toEqual(['duration:touched', 'duration:1m', 'duration:5m', 'duration:20m']);
    tick(1);
    for (let i = 0; i < 3000; i++) tick(1);
    expect(words).toEqual(['duration:touched', 'duration:1m', 'duration:5m', 'duration:20m', 'duration:40m']);
  });

  it('counts the van slow and wrecked once a page load', async () => {
    let c = await page();
    for (const w of ['limp', 'limp', 'wrecked', 'wrecked'] as const) c.countOpeningHarm(w);
    c = await page();
    c.countOpeningHarm('limp');
    expect(sent).toEqual(['opening:limp', 'opening:wrecked', 'opening:limp']);
  });

  it('counts a return after the opening on the next day and within a week, once a browser, from a day kept in it', async () => {
    let c = await page();
    c.countOpeningBack(); // not finished: nothing
    c.countOpening('done');
    expect(store.get('3da-opening-day')).toBe('2027-01-10');
    c.countOpeningBack(); // the same day: nothing
    expect(sent).toEqual(['opening:done']);
    vi.setSystemTime(new Date(2027, 0, 11, 9));
    c = await page();
    c.countOpeningBack();
    c.countOpeningBack();
    vi.setSystemTime(new Date(2027, 0, 14, 9));
    c = await page();
    c.countOpeningBack();
    expect(sent).toEqual(['opening:done', 'opening:back-next', 'opening:back-week']);
    // the day is never sent
    expect(sent.join()).not.toContain('2027');
  });

  it('counts a return on the same day once a day, half an hour or more after the game was last in sight', async () => {
    const heard: Record<string, () => void> = {};
    const doc = { visibilityState: 'visible', addEventListener: (k: string, f: () => void) => void (heard[k] = f) };
    vi.stubGlobal('addEventListener', (k: string, f: () => void) => void (heard[k] = f));
    vi.stubGlobal('document', doc);
    vi.setSystemTime(new Date(2027, 0, 10, 9, 0));
    let c = await page();
    c.countSameDayBack(); // the opening not finished: nothing, whatever the gap
    vi.setSystemTime(new Date(2027, 0, 10, 10, 0));
    c = await page();
    c.countSameDayBack();
    expect(sent).toEqual([]);
    store.set('3da-opening-day', '2027-01-10');
    vi.setSystemTime(new Date(2027, 0, 10, 10, 20)); // a reload twenty minutes on: no return
    c = await page();
    c.countSameDayBack();
    expect(sent).toEqual([]);
    vi.setSystemTime(new Date(2027, 0, 10, 10, 50)); // thirty minutes after that look
    c = await page();
    c.countSameDayBack();
    expect(sent).toEqual(['opening:back-sameday']);
    vi.setSystemTime(new Date(2027, 0, 10, 15, 0)); // a third visit that day: not again
    c = await page();
    c.countSameDayBack();
    expect(sent).toEqual(['opening:back-sameday']);
    vi.setSystemTime(new Date(2027, 0, 11, 8, 0)); // the next morning is the first visit of its day
    c = await page();
    c.countSameDayBack();
    expect(sent).toEqual(['opening:back-sameday']);
    vi.setSystemTime(new Date(2027, 0, 11, 9, 0));
    c = await page();
    c.countSameDayBack();
    expect(sent).toEqual(['opening:back-sameday', 'opening:back-sameday']);
    // a tab left open and looked at again: out of sight at 9:10 on the 12th, in sight again at 9:45
    vi.setSystemTime(new Date(2027, 0, 12, 9, 0));
    c = await page();
    c.countSameDayBack();
    vi.setSystemTime(new Date(2027, 0, 12, 9, 10));
    doc.visibilityState = 'hidden';
    heard.visibilitychange();
    vi.setSystemTime(new Date(2027, 0, 12, 9, 30));
    doc.visibilityState = 'visible';
    heard.visibilitychange();
    expect(sent).toHaveLength(2);
    doc.visibilityState = 'hidden';
    heard.visibilitychange();
    vi.setSystemTime(new Date(2027, 0, 12, 10, 0));
    doc.visibilityState = 'visible';
    heard.visibilitychange();
    expect(sent).toEqual(['opening:back-sameday', 'opening:back-sameday', 'opening:back-sameday']);
    vi.setSystemTime(new Date(2027, 0, 11, 9, 0));
    store.set('3da-seen-at', String(Date.now()));
    // the moment is kept in the browser and never sent
    expect(store.get('3da-seen-at')).toBe(String(new Date(2027, 0, 11, 9, 0).getTime()));
    expect(fetched.mock.calls.map((x) => (x[1] as { body: string }).body).join()).not.toMatch(/2027|\d{6}/);
  });

  it('counts a return on the fourth day as within a week only, and none after a week', async () => {
    store.set('3da-opening-day', '2027-01-06');
    let c = await page();
    c.countOpeningBack();
    expect(sent).toEqual(['opening:back-week']);
    sent.length = 0;
    store.clear();
    store.set('3da-opening-day', '2027-01-02');
    c = await page();
    c.countOpeningBack();
    store.set('3da-opening-day', 'yesterday');
    c.countOpeningBack();
    expect(sent).toEqual([]);
  });

  it("counts Otto's card as offered once and again after that, and each no", async () => {
    let c = await page();
    c.countOtto('shown');
    c.countOtto('no');
    c.countOtto('shown');
    c.countOtto('no');
    c = await page();
    c.countOtto('shown');
    expect(sent).toEqual(['otto:offered', 'otto:no', 'otto:again', 'otto:no', 'otto:again']);
    expect(store.get('3da-otto-asks')).toBe('3');
  });

  it("sends Otto's yes with the ask it came on: the first, the second, a later one, and only once", async () => {
    for (const [asks, word] of [[1, 'yes1'], [2, 'yes2'], [3, 'yes3plus'], [6, 'yes3plus']] as const) {
      store.clear();
      sent.length = 0;
      let c = await page();
      for (let i = 0; i < asks; i++) {
        if (i) c.countOtto('no');
        c = await page();
        c.countOtto('shown');
      }
      c.countOtto('yes');
      c.countOtto('yes');
      expect(sent.at(-1)).toBe(`otto:${word}`);
      expect(sent.filter((w) => w.startsWith('otto:yes'))).toHaveLength(1);
      // the number stays in the browser: only the word goes out
      expect(sent.every((w) => (OTTO as readonly string[]).includes(w.slice(5)))).toBe(true);
    }
  });

  it('counts Otto on one page where the browser keeps nothing', async () => {
    vi.stubGlobal('localStorage', {
      getItem: () => {
        throw new Error('blocked');
      },
      setItem: () => {
        throw new Error('blocked');
      },
    });
    const c = await page();
    c.countOtto('shown');
    c.countOtto('shown');
    c.countOtto('yes');
    expect(sent).toEqual(['otto:offered', 'otto:again', 'otto:yes2']);
  });

  const all = (c: typeof import('../src/linkCount')): void => {
    c.countPump('shown');
    c.countOpening('begin');
    c.countOpening('done');
    c.countOpeningHomeTime(100);
    c.countOpeningHarm('limp');
    c.countOtto('shown');
    c.countOtto('no');
    c.countOtto('yes');
    c.countLevel(1);
    c.countOpeningBench(100, 1, '');
    c.countFirstHome('offered');
    c.countPlay('run');
  };

  it('sends nothing from a test browser', async () => {
    vi.stubGlobal('navigator', { webdriver: true });
    all(await page());
    expect(fetched).not.toHaveBeenCalled();
  });

  it.each(['localhost', '127.0.0.1'])('sends nothing from a build served on %s', async (hostname) => {
    vi.stubEnv('DEV', false);
    vi.stubGlobal('location', { hostname });
    const c = await page();
    all(c);
    expect(fetched).not.toHaveBeenCalled();
    // and a build that is neither a preview nor the dev server keeps no list
    expect(c.notSent()).toEqual([]);
  });

  it('sends nothing from a preview, and keeps there what would have been counted, with the active minute and second', async () => {
    vi.stubEnv('VITE_PREVIEW', 'pr-999');
    const c = await page();
    expect(c.notSent()).toEqual([]);
    const tick = c.countTime(Promise.resolve(), () => undefined);
    c.countOpening('begin');
    for (let i = 0; i < 125; i++) tick(1);
    c.countPump('shown');
    c.countPump('shown');
    tick(0.9);
    c.countOtto('shown');
    all(c);
    expect(fetched).not.toHaveBeenCalled();
    expect(c.notSent().slice(0, 4)).toEqual([
      { kind: 'opening', detail: 'begin', minute: 0, second: 0 },
      { kind: 'pump', detail: 'shown', minute: 2, second: 5 },
      { kind: 'pump', detail: 'shown', minute: 2, second: 5 },
      { kind: 'otto', detail: 'offered', minute: 2, second: 5 },
    ]);
    // once a browser holds in a preview too: "begin" is on the list once
    expect(c.notSent().filter((w) => w.detail === 'begin')).toHaveLength(1);
    expect(c.notSent().map((w) => `${w.kind}:${w.detail}`)).toContain('run:');
    // the list is in the page's memory alone, and so is what the opening and Otto count once: the trial keeps
    // its one key and no `3da-` key, which would travel into an online save. Only the way to a first home,
    // which is today's game, notes itself in the browser as it does live
    expect([...store.keys()]).toEqual(['3da-counted']);
    expect(JSON.parse(store.get('3da-counted')!)).toEqual(['firsthome:offered']);
    expect(c.notSent().map((w) => `${w.kind}:${w.detail}`)).toContain('skill:level2');
    // the benchmark's word is tallied there like the others, and nothing of it is sent or kept
    expect(c.notSent().map((w) => `${w.kind}:${w.detail}`)).toContain('opening:belowcash');
    for (const v of store.values()) expect(v).not.toMatch(/minute|second|pump|opening|otto|skill/);
  });

  it('Otto\'s batches and a job while he is out are counted once a calendar day: again on the next day, and a third hand-over is none', async () => {
    vi.stubEnv('VITE_PREVIEW', 'pr-999');
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 11, 25, 10));
    const c = await page();
    const words = () => c.notSent().map((w) => `${w.kind}:${w.detail}`).filter((w) => /batch|daylimit|collect|jobwhileout/.test(w));
    c.countOttoBatch(1);
    c.countOttoBatch(1);
    c.countOttoBatch(2);
    c.countOttoBatch(2);
    c.countOttoBatch(3);
    c.countOttoBatch(0);
    c.countOttoDay('daylimit');
    c.countOttoDay('daylimit');
    c.countOttoDay('collect-sameday');
    c.countOttoDay('collect-sameday');
    c.countJobWhileOut();
    c.countJobWhileOut();
    expect(words()).toEqual(['otto:batch1', 'otto:batch2', 'otto:daylimit', 'otto:collect-sameday', 'opening:jobwhileout']);
    vi.setSystemTime(new Date(2026, 11, 26, 0, 5));
    c.countOttoBatch(1);
    c.countOttoDay('daylimit');
    c.countJobWhileOut();
    c.countJobWhileOut();
    expect(words().slice(5)).toEqual(['otto:batch1', 'otto:daylimit', 'opening:jobwhileout']);
    expect(store.has('3da-day-counted')).toBe(false);
    vi.useRealTimers();
  });

  it('where nothing is sent, the opening and Otto are counted for the page alone: a second play in that browser lists them again', async () => {
    vi.stubEnv('VITE_PREVIEW', 'pr-999');
    // what an earlier build of the trial left in this browser is not read either
    store.set('3da-counted', JSON.stringify(['opening:begin', 'otto:yes', 'skill:level2']));
    store.set('3da-otto-asks', '4');
    store.set('3da-opening-day', '2027-01-09');
    const before = JSON.stringify([...store]);
    for (let play = 0; play < 2; play++) {
      const c = await page();
      c.countOpeningBack();
      c.countOpening('begin');
      c.countOpening('begin');
      c.countOpeningHomeTime(100);
      c.countOtto('shown');
      c.countOtto('yes');
      c.countOpening('done');
      c.countLevel(1);
      c.countLevel(1);
      expect(c.notSent().map((w) => `${w.kind}:${w.detail}`)).toEqual(['opening:begin', 'opening:home-u3', 'otto:offered', 'otto:yes1', 'opening:done', 'skill:level2']);
    }
    expect(JSON.stringify([...store])).toBe(before);
    expect(fetched).not.toHaveBeenCalled();
  });

  it('keeps no list on the live game', async () => {
    vi.stubEnv('DEV', false);
    const c = await page();
    all(c);
    expect(fetched).toHaveBeenCalled();
    expect(c.notSent()).toEqual([]);
  });

  it('keeps no list in a program-driven browser on the live game either, where nothing is sent', async () => {
    vi.stubEnv('DEV', false);
    vi.stubGlobal('navigator', { webdriver: true });
    const c = await page();
    all(c);
    expect(fetched).not.toHaveBeenCalled();
    expect(c.notSent()).toEqual([]);
  });

  it('keeps the list short', async () => {
    vi.stubEnv('VITE_PREVIEW', 'pr-999');
    const c = await page();
    for (let i = 0; i < 620; i++) c.countPump(i < 600 ? 'shown' : 'paid');
    expect(c.notSent()).toHaveLength(500);
    expect(c.notSent().at(-1)?.detail).toBe('paid');
  });
});

describe('a jump over a driving level', () => {
  it('counts every level passed, and none held before', async () => {
    const { levelsPassed } = await import('../src/linkCount');
    expect(levelsPassed(0, 1)).toEqual([1]);
    expect(levelsPassed(0, 2)).toEqual([1, 2]);
    expect(levelsPassed(2, 5)).toEqual([3, 4, 5]);
    // no level before given, or a wrong one: the level landed on alone
    expect(levelsPassed(NaN, 3)).toEqual([3]);
    expect(levelsPassed(4, 3)).toEqual([3]);
    expect(levelsPassed(0, 0)).toEqual([]);
  });
});
