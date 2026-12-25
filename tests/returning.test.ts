import { describe, expect, it, vi } from 'vitest';
import { sendFeedback, staged } from '../src/feedback';
import { askDue, cardDue, companyGone, evidence, inStory, KEY, ownStart, readReturning, reminds, sorted, type Choice, type Returning } from '../src/game/returning';
import { fresh, KEY as OPENING_KEY } from '../src/game/opening';
import poor from './fixtures/returning/poor.json';
import rich from './fixtures/returning/rich.json';
import midStory from './fixtures/returning/mid-story.json';
import storyDone from './fixtures/returning/story-done.json';
import seenOnly from './fixtures/returning/seen-only.json';

/** Codex's five synthetic saves: localStorage entries, decoded. */
const SAVES = { poor, rich, 'mid-story': midStory, 'story-done': storyDone, 'seen-only': seenOnly };

const store = (keys: Record<string, unknown>) => (k: string): string | null => {
  const v = keys[k];
  return v === undefined ? null : typeof v === 'string' ? v : JSON.stringify(v);
};
const save = (name: keyof typeof SAVES): Record<string, unknown> => SAVES[name];
const at = (choice?: Choice, kind: Returning['kind'] = 'played'): Returning => ({ v: 1, kind, ...(choice ? { choice } : {}) });

describe('players from before the haulage opening', () => {
  it("sorts Codex's five old saves", () => {
    for (const name of ['poor', 'rich', 'mid-story', 'story-done'] as const) expect(evidence(store(save(name))), name).toBe('played');
    expect(evidence(store(save('seen-only')))).toBe('seen');
  });
  it('takes a browser with nothing, or with settings alone, for a newcomer', () => {
    expect(evidence(store({}))).toBe('new');
    expect(evidence(store({ '3da-lang': 'de', '3da-mode': 'jobs', '3da-sound': '0' }))).toBe('new');
  });
  it('takes a look around, the tour or a place with nothing earned for having been here only', () => {
    expect(evidence(store({ '3da-coached': '1' }))).toBe('seen');
    expect(evidence(store({ 'drive-it-3d': { cash: 0, delivered: 0, at: { lat: 1, lon: 1 } } }))).toBe('seen');
    // today's first chapter opens by itself on a first visit
    expect(evidence(store({ '3da-visit-day': '2026-12-20', '3da-story': { v: 2, open: 1, done: {} } }))).toBe('seen');
  });
  it('knows a game by any one thing owned', () => {
    expect(evidence(store({ '3da-bank': { v: 1, saved: 5 } }))).toBe('played');
    expect(evidence(store({ '3da-homes': save('rich')['3da-homes'] }))).toBe('played');
    expect(evidence(store({ '3da-garage': save('rich')['3da-garage'] }))).toBe('played');
    expect(evidence(store({ '3da-save-code': 'x'.repeat(40) }))).toBe('played');
  });
  it('is not misled by damaged keys', () => {
    const broken = Object.fromEntries(['drive-it-3d', '3da-homes', '3da-bank', '3da-garage', '3da-story', '3da-trophies', '3da-skill'].map((k) => [k, '{']));
    expect(() => evidence(store(broken))).not.toThrow();
  });
  it('decides once: a newcomer who has played since stays one', () => {
    expect(sorted(store({ ...save('rich'), [KEY]: at(undefined, 'new') })).kind).toBe('new');
    expect(sorted(store({ [KEY]: at('asis') }))).toEqual(at('asis'));
  });
  it('gives no card to someone already in the opening, or through it', () => {
    expect(sorted(store({ ...save('poor'), [OPENING_KEY]: { ...fresh(), stage: 'gate' } })).kind).toBe('new');
    expect(sorted(store({ ...save('poor'), [OPENING_KEY]: fresh() })).kind).toBe('played');
    expect(sorted(store({ ...save('poor'), '3da-opening-day': '2026-12-24' })).kind).toBe('new');
  });
  it('sorts again when its own record cannot be read', () => {
    expect(readReturning('{')).toBeNull();
    expect(readReturning('{"v":1,"kind":"x"}')).toBeNull();
    expect(readReturning(JSON.stringify({ ...at('asis'), asked: ['job', 'x'], sent: 1 }))).toEqual({ ...at('asis'), asked: ['job'] });
    expect(sorted(store({ ...save('poor'), [KEY]: '{' })).kind).toBe('played');
  });
  it('shows the card until it is answered, then the reminder until the story is chosen', () => {
    expect([cardDue(at()), inStory(at()), reminds(at())]).toEqual([true, false, false]);
    for (const c of ['asis', 'later'] as const) expect([cardDue(at(c)), inStory(at(c)), reminds(at(c))], c).toEqual([false, false, true]);
    for (const c of ['story', 'bring', 'fresh'] as const) expect([cardDue(at(c)), inStory(at(c)), reminds(at(c))], c).toEqual([false, true, false]);
    expect([cardDue(at(undefined, 'new')), inStory(at(undefined, 'new')), reminds(at(undefined, 'new'))]).toEqual([false, true, false]);
  });
  it('waits for a plain visit', () => {
    for (const q of ['?c=x', '?p=x', '?g=x', '?bday=Ann', '?xmas=Ann&home', '?party=x', '?wish=christmas', '?invite=party', '?einladen', '?films', '?try=haulage,christmas']) expect(ownStart(q), q).toBe(true);
    for (const q of ['', '?try=haulage', '?try=haulage,nochristmas', '?try=haulage,again', '?utm_source=x']) expect(ownStart(q), q).toBe(false);
  });
});

describe('when a player from before is asked how the new beginning was', () => {
  const r = (over: Partial<Returning> = {}): Returning => ({ v: 1, kind: 'played', choice: 'bring', ...over });
  const later = { doneBefore: true, job: false };

  it('after the first job that follows the opening, at the next visit, and once more at a restart', () => {
    expect(askDue(r(), { doneBefore: false, job: false })).toBeNull();
    expect(askDue(r(), { doneBefore: false, job: true })).toBe('job');
    expect(askDue(r({ asked: ['job'] }), { doneBefore: false, job: true })).toBeNull();
    expect(askDue(r({ asked: ['job'] }), later)).toBe('visit');
    expect(askDue(r({ asked: ['job', 'visit'] }), later)).toBe('again');
    expect(askDue(r({ asked: ['job', 'visit', 'again'] }), later)).toBeNull();
    // who left before any job is asked at the next visit all the same
    expect(askDue(r(), later)).toBe('visit');
  });

  it('never again once they wrote or went to the Discord', () => {
    expect(askDue(r({ sent: true }), later)).toBeNull();
    expect(askDue(r({ asked: ['job'], discord: true }), later)).toBeNull();
  });

  it('not a newcomer, nor someone who carried on as before', () => {
    expect(askDue({ v: 1, kind: 'new' }, later)).toBeNull();
    for (const choice of ['asis', 'later', undefined] as const) expect(askDue(r({ choice }), later)).toBeNull();
    for (const choice of ['story', 'bring', 'fresh'] as const) expect(askDue(r({ choice }), later)).toBe('visit');
  });

  it('a text goes nowhere from a preview or the dev server, and is never said to be sent', async () => {
    const asked = vi.fn();
    vi.stubGlobal('fetch', asked);
    vi.stubGlobal('location', { search: '?try=haulage' });
    expect(await sendFeedback('It was good', 'bring')).toBe('closed');
    vi.stubEnv('DEV', false);
    vi.stubEnv('VITE_PREVIEW', 'pr-151');
    expect(await sendFeedback('It was good', 'bring')).toBe('closed');
    vi.unstubAllEnvs();
    expect(asked).not.toHaveBeenCalled();
    // the words that show a server's answers count with the opening on, in a build that reads test words
    expect(staged('?try=haulage,fbsent', false)).toBeNull();
    expect([staged('?try=haulage,fbsent', true), staged('?try=haulage,fbfull', true), staged('?try=haulage,fbfailed', true), staged('?try=haulage', true)]).toEqual(['sent', 'full', 'failed', null]);
    vi.unstubAllGlobals();
  });

  it("the live game sends the text as the server's function takes it, and says what the server said", async () => {
    vi.stubEnv('DEV', false);
    vi.stubEnv('VITE_PREVIEW', '');
    vi.stubGlobal('location', { search: '' });
    vi.stubGlobal('localStorage', { getItem: () => null });
    let answer = new Response('"ok"', { status: 200 });
    const asked = vi.fn(async (_url: string, _o: { body: string }) => answer);
    vi.stubGlobal('fetch', asked);
    expect(await sendFeedback('Gut 🚚', 'bring')).toBe('sent');
    expect(asked.mock.calls[0][0]).toMatch(/\/rpc\/feedback_put$/);
    expect(JSON.parse(asked.mock.calls[0][1].body)).toEqual({ topic: 'opening-back', choice: 'riches', lang: 'en', body: 'Gut 🚚' });
    for (const [text, status, said] of [['"full"', 200, 'full'], ['"no"', 200, 'failed'], ['{}', 503, 'failed']] as const) {
      answer = new Response(text, { status });
      expect(await sendFeedback('Again', 'fresh')).toBe(said);
    }
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it('the company takes nobody on any more, but for who has not been asked yet, and with the switch off', () => {
    expect(companyGone(null)).toBe(false);
    expect(companyGone(at())).toBe(false);
    for (const choice of ['asis', 'later', 'story', 'bring', 'fresh'] as const) expect(companyGone(at(choice)), choice).toBe(true);
    expect(companyGone({ v: 1, kind: 'new' })).toBe(true);
  });
});
