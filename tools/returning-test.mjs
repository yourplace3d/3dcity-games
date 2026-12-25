// Players from before the haulage opening, in a browser on the stand-in map, with Codex's five old saves
// (tests/fixtures/returning/, decoded localStorage entries, seeded once before the first script).
//   node tools/returning-test.mjs             the start screen of the game as it was (?try=classic: the opening
//                                             off), and the save's readers
//   TRIAL=1 node tools/returning-test.mjs     that with the opening, and the cards: every save at 320 x 568 and
//                                             390 x 844 in English, German and Portuguese, clicked through
//   TRIAL=1 WORD= node tools/returning-test.mjs   the same with no word in the address (`?try=` and nothing
//                                             after it), as the live game is opened. Without WORD the trial's old
//                                             word `haulage` is in the address, which changes nothing any more.
// SHOTS=directory keeps pictures; CHROME=path another browser; ONLY=start,cards,links,devices,play,over,company,bring,fresh,feedback,again runs some parts.
// Nothing here is a physical phone: Chromium with touch, a drawn map, and Supabase answered with 503.
import assert from 'node:assert/strict';
import { mkdir, readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { createServer } from 'vite';
import { fakeMap } from './stand-in-map.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const { CHROME, SHOTS, TRIAL, ONLY, WORD } = process.env;
const part = (name) => !ONLY || ONLY.split(',').includes(name);
// the word alone, on any day: with the opening on, a Christmas run comes from a link only (`asksChristmas`).
// The opening is on with no word (since 24 December 2026): `WORD=` leaves the old word out
const PLAIN = WORD ?? 'haulage';
// the game as it was before the opening: only a preview and the dev server read this word
const CLASSIC = '?try=classic';
const XMAS = new Date(2026, 11, 24, 15);
const SAVES = ['poor', 'rich', 'mid-story', 'story-done', 'seen-only'];
const SIZES = [{ width: 320, height: 568 }, { width: 390, height: 844 }];
const LOCALE = { en: 'en-US', de: 'de-DE', pt: 'pt-BR' };
/** as drawn and accepted by the owner, 24 December 2026 */
const WORDS = {
  en: { title: 'The game has a new beginning', still: 'Your game is still here.', see: 'See the story', asBefore: 'Carry on as before', how: 'How do you want to start it?', fresh: 'Start fresh', bring: 'Bring my game', notNow: 'Not now', remind: 'The new story: play it' },
  de: { title: 'Das Spiel hat einen neuen Anfang', still: 'Dein Spiel ist noch da.', see: 'Die Geschichte ansehen', asBefore: 'Weiter wie bisher', how: 'Wie willst du sie beginnen?', fresh: 'Neu anfangen', bring: 'Mein Spiel mitnehmen', notNow: 'Jetzt nicht', remind: 'Die neue Geschichte: jetzt spielen' },
  pt: { title: 'O jogo tem um novo começo', still: 'Seu jogo continua aqui.', see: 'Ver a história', asBefore: 'Continuar como antes', how: 'Como você quer começar?', fresh: 'Começar do zero', bring: 'Trazer meu jogo', notNow: 'Agora não', remind: 'A nova história: jogar' },
};
const server = await createServer({ server: { host: '127.0.0.1', port: 0, hmr: false, watch: null }, logLevel: 'error' });
let browser;
/** Runs jobs a few at a time: each has a browser context of its own. */
async function each(items, job, wide = 4) {
  const left = [...items];
  await Promise.all(Array.from({ length: wide }, async () => {
    for (let item; (item = left.shift()); ) await job(item);
  }));
}
try {
  await server.listen();
  if (SHOTS) await mkdir(SHOTS, { recursive: true });
  browser = await chromium.launch({ executablePath: CHROME, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const base = server.resolvedUrls.local[0];
  const saves = Object.fromEntries(await Promise.all(SAVES.map(async (n) => [n, JSON.parse(await readFile(new URL(`../tests/fixtures/returning/${n}.json`, import.meta.url)))])));
  /** A phone with this save in it, at this address. `null` for a fresh browser. */
  async function open(save, { query = TRIAL === '1' ? `?try=${PLAIN}` : CLASSIC, lang = 'en', viewport = SIZES[1], extra = {}, day = null, online = null } = {}) {
    const data = { ...(save ? saves[save] : {}), ...extra };
    const localStorage = Object.entries(data).map(([name, v]) => ({ name, value: typeof v === 'string' ? v : JSON.stringify(v) }));
    const context = await browser.newContext({
      viewport, isMobile: true, hasTouch: true, locale: LOCALE[lang], serviceWorkers: 'block',
      storageState: { cookies: [], origins: [{ origin: new URL(base).origin, localStorage }] },
    });
    const page = await context.newPage();
    if (day) await page.clock.setSystemTime(day);
    page.setDefaultTimeout(60000);
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await fakeMap(page);
    // `online`: a stand-in for the server's saved games, by code. Without it the server is out of reach
    await page.route('**/*.supabase.co/**', (r) => {
      const fn = new URL(r.request().url()).pathname.split('/').pop();
      if (!online || !['save_get', 'save_put'].includes(fn)) return r.fulfill({ status: 503, body: '' });
      const { code, name, data } = r.request().postDataJSON();
      if (fn === 'save_put') online.set(code, { name, data, updated_at: new Date().toISOString() });
      return r.fulfill({ json: fn === 'save_put' ? online.get(code).updated_at : online.get(code) ?? null });
    });
    await page.goto(base + query);
    await page.locator('#places [data-first]').waitFor({ state: 'attached' });
    const done = async () => {
      assert.deepEqual(errors, []);
      await context.close();
    };
    return { page, done, data };
  }
  const kept = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('haulage-returning')));
  const shot = (page, name) => (SHOTS ? page.screenshot({ path: `${SHOTS}/${name}.png` }) : null);
  /** The card that is up: its words, and that all of it is on the screen, unscrolled, with buttons a thumb can hit. */
  async function card(page) {
    await page.locator('#returning article').waitFor();
    const c = await page.evaluate(() => {
      const box = (e) => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; };
      const card = document.querySelector('#returning article');
      const wide = [...card.querySelectorAll('*')].filter((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline').map((e) => e.className || e.tagName);
      const body = card.querySelector('section');
      return {
        title: card.querySelector('h1').textContent, text: body.innerText, wide, scrolls: body.scrollHeight > body.clientHeight + 1,
        box: box(card), buttons: [...card.querySelectorAll('button, a')].map((b) => ({ text: b.innerText.trim(), gold: b.classList.contains('gold'), h: b.offsetHeight, w: b.offsetWidth })),
        title2: (() => { const h = card.querySelector('h1').getBoundingClientRect(), top = card.querySelector('header').getBoundingClientRect(); return h.top >= top.top && h.bottom <= top.bottom; })(),
        screen: [innerWidth, innerHeight],
      };
    });
    assert.ok(c.box[0] >= 0 && c.box[1] >= 0 && c.box[2] <= c.screen[0] && c.box[3] <= c.screen[1], `the card is on the screen: ${c.box}`);
    assert.equal(c.scrolls, false, `nothing to scroll: ${c.title}`);
    assert.ok(c.title2, `the title fits its header: ${c.title}`);
    assert.deepEqual(c.wide, [], `nothing cut off: ${c.title}`);
    for (const b of c.buttons) assert.ok(b.h >= 44 && b.w >= 44, `${b.text}: ${b.w} x ${b.h}`);
    return c;
  }
  const tap = (page, text) => page.locator('#returning').getByRole('button', { name: text }).tap();
  const noCard = (page, why) => page.locator('#returning').count().then((n) => assert.equal(n, 0, why));

  if (part('start')) await each(SAVES, async (name) => {
    const { page, done, data } = await open(name);
    if (TRIAL === '1') await tap(page, WORDS.en.asBefore);
    await page.locator('#start').waitFor();
    // Check the actual legacy readers. A start screen alone can hide a discarded save.
    const state = await page.evaluate(async () => {
      const get = k => localStorage.getItem(k);
      const { readPlayerSave } = await import('/src/playerSave.ts');
      const { readHomes } = await import('/src/game/homes.ts');
      const { readGarage } = await import('/src/game/garage.ts');
      const { readStaff } = await import('/src/game/staff.ts');
      const { readStory } = await import('/src/game/story.ts');
      const { homeKey } = await import('/src/game/events.ts');
      const { readSaved } = await import('/src/game/bank.ts');
      const { readTrophies } = await import('/src/trophies.ts');
      const homes = readHomes(get('3da-homes')).homes;
      const cars = readGarage(get('3da-garage')).cars;
      const hires = readStaff(get('3da-staff')).hires;
      const story = readStory(get('3da-story'));
      return {
        player: get('drive-it-3d') === null ? null : readPlayerSave(get('drive-it-3d')),
        homes: homes.length, cars: cars.length, staff: hires.filter(h =>
          homes.some(x => homeKey(x) === h.home) && cars.some(c => c.id === h.car)).length,
        chapter: story.open, completed: Object.keys(story.done).length,
        savings: readSaved(get('3da-bank')), trophies: readTrophies(get('3da-trophies')).got,
      };
    });
    const rich = name === 'rich' || name === 'story-done';
    const chapter = name === 'story-done' ? 12 : name === 'mid-story' ? 7 : 0;
    assert.deepEqual(state, {
      player: data['drive-it-3d'] ?? null, homes: rich || chapter ? 2 : 0, cars: rich ? 3 : 0,
      staff: rich ? 1 : 0, chapter, completed: chapter ? chapter - 1 : 0,
      savings: rich ? 25000 : 0, trophies: data['3da-trophies']?.got ?? {},
    }, name);
    const visible = selector => page.locator(selector).isVisible();
    assert.equal(await visible('#modes'), name !== 'seen-only', name);
    assert.equal(await visible('#btn-homes'), state.homes > 0, name);
    const buttons = await page.locator('button:visible').allInnerTexts();
    console.log(name, buttons.map(s => s.split('\n')[0]).join(' | '));
    if (TRIAL !== '1') {
      await noCard(page, 'no card with the opening off');
      assert.deepEqual(await page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('haulage'))), [], 'no key with the opening off');
    }
    await shot(page, `start-${name}`);
    await done();
  });

  if (TRIAL === '1' && part('cards')) {
    const all = SAVES.flatMap((save) => SIZES.flatMap((viewport) => Object.keys(LOCALE).map((lang) => ({ save, viewport, lang }))));
    await each(all, async ({ save, viewport, lang }) => {
      const W = WORDS[lang], tag = `${save}-${viewport.width}-${lang}`, played = save !== 'seen-only';
      const { page, done, data } = await open(save, { viewport, lang });
      const one = await card(page);
      await shot(page, `${tag}-1`);
      assert.equal(one.title, W.title, tag);
      assert.equal(one.text.includes(W.still), played, `${tag}: only a game that was played is still here`);
      assert.deepEqual(one.buttons.map((b) => [b.text, b.gold]), [[W.see, true], [W.asBefore, false]], tag);
      await page.keyboard.press('Escape');
      assert.equal((await card(page)).title, W.title, `${tag}: Escape does not answer the first card`);
      assert.equal((await kept(page)).choice, undefined, tag);
      const row = page.locator('#start .rt-remind');
      if (played) {
        await tap(page, W.see);
        const two = await card(page);
        await shot(page, `${tag}-2`);
        assert.equal(two.title, W.how, tag);
        // the owner: "Just say bring my game"
        assert.ok(two.buttons.some((b) => b.text === W.bring && !b.gold), `${tag}: only its name on the button`);
        assert.ok(two.buttons[0].text.startsWith(W.fresh) && !two.buttons[0].gold && two.buttons.length === 3, `${tag}: "Start fresh", with its sentence, comes first`);
        await tap(page, W.notNow);
        assert.equal((await kept(page)).choice, 'later', tag);
        await noCard(page, tag);
        await row.waitFor();
        await page.reload();
        await row.waitFor();
        await noCard(page, `${tag}: the full card comes once`);
        assert.equal((await row.innerText()).trim(), W.remind, tag);
        // under the start screen's first text, on the screen as it opens
        const at = await row.evaluate((r) => ({ after: r.previousElementSibling.dataset.t, bottom: r.getBoundingClientRect().bottom, h: r.offsetHeight, cut: r.scrollWidth > r.clientWidth }));
        assert.ok(at.after === 'startIntro' && at.bottom <= viewport.height && at.h >= 44 && !at.cut, `${tag}: ${JSON.stringify(at)}`);
        await shot(page, `${tag}-3`);
        await row.tap();
        assert.equal((await card(page)).title, W.how, tag);
        await page.keyboard.press('Escape');
        await noCard(page, `${tag}: Escape is "Not now"`);
      } else {
        await tap(page, W.see);
        await noCard(page, `${tag}: one story entry, not two choices`);
        assert.equal((await kept(page)).choice, 'story', tag);
        assert.equal(await row.isVisible(), false, tag);
      }
      // the save is as it was (the day of the last visit is the game's own to change)
      for (const [k, v] of Object.entries(data)) if (k !== '3da-visit-day') assert.deepEqual(await page.evaluate((k) => localStorage.getItem(k), k), typeof v === 'string' ? v : JSON.stringify(v), `${tag}: ${k}`);
      await done();
    });
    console.log(`cards: ${all.length} phones clicked through`);
  }

  if (TRIAL === '1' && part('links')) {
    // a newcomer sees nothing, and stays a newcomer once they have played
    {
      const { page, done } = await open(null);
      await noCard(page, 'no card for a newcomer');
      assert.equal(await page.locator('#start .rt-remind').isVisible(), false);
      assert.deepEqual(await kept(page), { v: 1, kind: 'new' });
      await page.evaluate(() => { localStorage.setItem('drive-it-3d', '{"cash":500,"delivered":3}'); localStorage.setItem('3da-coached', '1'); });
      await page.reload();
      await page.locator('#places [data-first]').waitFor({ state: 'attached' });
      await noCard(page, 'still none at the next visit');
      await done();
    }
    // an address with a start of its own holds the card back; the next plain visit has it
    await each(['&wish=christmas', '&wish=birthday', '&invite=party', '&films', '&g=x', '&c=x', '&p=x', '&xmas=Ann'], async (q) => {
      const { page, done } = await open('poor', { query: `?try=${PLAIN}${q}` });
      await page.waitForTimeout(600);
      await noCard(page, q);
      assert.deepEqual(await kept(page), { v: 1, kind: 'played' }, q);
      assert.equal(await page.locator('#start .rt-remind').isVisible(), false, q);
      await page.goto(`${base}?try=${PLAIN}`);
      assert.equal((await card(page)).title, WORDS.en.title, q);
      await done();
    });
    // the page closed without an answer asks again; "again" in the address forgets, once
    {
      const { page, done } = await open('rich', { query: `?try=${PLAIN},again`, extra: { 'haulage-returning': { v: 1, kind: 'played', choice: 'asis' } } });
      await card(page);
      await page.reload();
      await card(page);
      await tap(page, WORDS.en.asBefore);
      assert.equal(new URL(page.url()).searchParams.get('try'), PLAIN);
      await page.reload();
      await page.locator('#start .rt-remind').waitFor();
      await noCard(page, 'answered');
      await done();
    }
    console.log('links: held back, then shown');
  }

  if (TRIAL === '1' && part('devices')) {
    // a game saved online and taken to a second device: what was answered and how far the story is come with it
    const online = new Map();
    const CODE = (n) => String(n).repeat(40);
    const saving = (n) => ({ '3da-save-code': CODE(n), '3da-save-name': 'Player' });
    const leave = async (page) => {
      const sent = page.waitForResponse((r) => r.url().endsWith('/save_put'));
      await page.evaluate(() => {
        Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' });
        document.dispatchEvent(new Event('visibilitychange'));
      });
      await sent;
    };
    const opening = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('haulage-opening')));
    const take = `?try=${PLAIN}&save=`;
    const here = (page) => page.waitForFunction(() => localStorage.getItem('3da-save-code') && !new URLSearchParams(location.search).has('save') && document.querySelector('#places [data-first]'));
    await each([
      // carried on as before: not asked again there, and the reminder is
      async () => {
        const one = await open('rich', { extra: saving(1), online });
        await card(one.page);
        await tap(one.page, WORDS.en.asBefore);
        await leave(one.page);
        await one.done();
        const two = await open(null, { query: take + CODE(1), online });
        await here(two.page);
        await two.page.locator('#start .rt-remind').waitFor();
        await noCard(two.page, 'answered on the other device');
        assert.deepEqual(await kept(two.page), { v: 1, kind: 'played', choice: 'asis' });
        await two.done();
      },
      // a newcomer who finished the opening: neither the opening again nor the card for players from before
      async () => {
        const story = { v: 1, stage: 'done', places: null, debt: false, rent: true, free: true, asks: 0, otto: true, s: 500 };
        const one = await open(null, { extra: { ...saving(2), 'drive-it-3d': { cash: 900, delivered: 6 }, 'haulage-opening': story, 'haulage-returning': { v: 1, kind: 'new' } }, online });
        await leave(one.page);
        await one.done();
        const two = await open(null, { query: take + CODE(2), online });
        await here(two.page);
        await noCard(two.page, 'a newcomer stays one');
        assert.deepEqual(await kept(two.page), { v: 1, kind: 'new' });
        assert.equal((await opening(two.page)).stage, 'done');
        await two.done();
      },
      // a game saved before the release has neither: its player is asked, once
      async () => {
        online.set(CODE(3), { name: 'Player', data: Object.fromEntries(Object.entries(saves.rich).map(([k, v]) => [k, typeof v === 'string' ? v : JSON.stringify(v)])), updated_at: new Date().toISOString() });
        const two = await open(null, { query: take + CODE(3), online });
        await here(two.page);
        assert.equal((await card(two.page)).title, WORDS.en.title);
        await two.done();
      },
    ], (run) => run());
    console.log('devices: answered on one, known on the other; the story goes on where it was');
  }
  if (TRIAL === '1' && part('play')) {
    const playing = async (page) => {
      await page.waitForFunction(() => (window.game?.world && document.body.dataset.screen === 'play') || !document.querySelector('#thin').hidden, null, { timeout: 120000 });
      if (await page.locator('#btn-anyway').isVisible()) await page.locator('#btn-anyway').click();
      await page.waitForFunction(() => document.body.dataset.screen === 'play');
    };
    const HERE = '#49.45379,11.07449';
    await each([
      // in December too, players from before get the card at once and no Christmas run after it ("The old players don t
      // Play Christmas runs anymore", the owner, 24 December); the clock is set so that this holds on any day it runs
      ...['run', 'jobs'].map((mode) => async () => {
        const { page, done } = await open('mid-story', { query: `?try=${PLAIN}${HERE}`, day: XMAS, extra: { '3da-mode': mode } });
        await tap(page, WORDS.en.asBefore);
        await playing(page);
        assert.deepEqual(await page.evaluate(() => ({ xmas: !!game.xmas, run: !game.run.over, opening: !!window.opening?.running() })), { xmas: false, run: mode === 'run', opening: false }, `${mode}: as before, without the tree`);
        await done();
      }),
      // a newcomer in December begins with the opening
      async () => {
        const { page, done } = await open(null, { query: `?try=${PLAIN}${HERE}`, day: XMAS });
        await playing(page);
        assert.deepEqual(await page.evaluate(() => ({ xmas: !!game.xmas, opening: !!window.opening?.running() })), { xmas: false, opening: true });
        await done();
      },
      // a Christmas link has its run first, whoever opens it; the next plain visit is the opening's, or the card's
      ...[null, 'poor'].flatMap((save) => ['&xmas=Anna&from=Adam', ',christmas'].map((link) => async () => {
        const { page, done } = await open(save, { query: `?try=${PLAIN}${link}${HERE}`, day: XMAS });
        await playing(page);
        await noCard(page, `${save}${link}: the link first`);
        assert.deepEqual(await page.evaluate(() => ({ xmas: !!game.xmas, opening: !!window.opening?.running() })), { xmas: true, opening: false }, `${save}${link}`);
        await page.goto(`${base}?try=${PLAIN}&n=1${HERE}`);
        if (save) await card(page);
        else {
          await playing(page);
          assert.equal(await page.evaluate(() => !!window.opening?.running()), true, 'then the opening');
        }
        await done();
      })),
      // a place in the address waits for the answer
      async () => {
        const { page, done } = await open('mid-story', { query: `?try=${PLAIN}${HERE}` });
        await card(page);
        assert.equal(await page.evaluate(() => window.game === undefined || !window.game?.world), true, 'nothing starts behind the card');
        await tap(page, WORDS.en.asBefore);
        await playing(page);
        assert.deepEqual(await page.evaluate(() => ({ xmas: !!game.xmas, opening: !!window.opening?.running() })), { xmas: false, opening: false });
        await done();
      },
      // who answered already plays on at Christmas as on any day, and the reminder leads to the story
      async () => {
        const { page, done } = await open('mid-story', { query: `?try=${PLAIN}${HERE}`, day: XMAS, extra: { 'haulage-returning': { v: 1, kind: 'played', choice: 'asis' } } });
        await playing(page);
        const s = await page.evaluate(() => ({ xmas: !!game.xmas, opening: !!window.opening?.running() }));
        assert.deepEqual(s, { xmas: false, opening: false }, 'no Christmas run');
        // the menu's line, and no Story tab: the old chapters are gone
        await page.evaluate(() => document.querySelector('#btn-menu').click());
        await page.locator('#pane-game .rt-remind').waitFor();
        assert.equal(await page.locator('#tab-story').isVisible(), false, 'no old chapters');
        await shot(page, 'menu');
        await page.locator('#pane-game .rt-remind').tap();
        assert.equal((await card(page)).title, WORDS.en.how);
        await shot(page, 'menu-2');
        await page.keyboard.press('Escape');
        await noCard(page, 'back to the menu');
        assert.equal(await page.locator('#pause').isVisible(), true, 'the menu is still there');
        await page.locator('#pane-game .rt-remind').tap();
        await tap(page, WORDS.en.bring);
        await page.waitForFunction(() => window.opening?.running(), null, { timeout: 120000 });
        await playing(page);
        assert.deepEqual(await page.evaluate(() => ({ stage: opening.stage(), xmas: !!game.xmas, homes: JSON.parse(localStorage.getItem('3da-homes')).h.length })), { stage: 'lawyer', xmas: false, homes: 2 });
        await done();
      },
      async () => {
        const { page, done } = await open('story-done', { query: `?try=${PLAIN}${HERE}` });
        await tap(page, WORDS.en.see);
        await tap(page, WORDS.en.bring);
        await playing(page);
        assert.deepEqual(await page.evaluate(() => ({ stage: window.opening?.stage(), xmas: !!game.xmas, kept: game.cash >= 4200 })), { stage: 'lawyer', xmas: false, kept: true }, 'the story first (the homes have paid the day\'s rent as well)');
        await shot(page, 'brought');
        await done();
      },
      // no place in the address: the story starts where the player last was
      async () => {
        const { page, done } = await open('poor');
        await tap(page, WORDS.en.see);
        await tap(page, WORDS.en.bring);
        await playing(page);
        assert.match(page.url(), /#49\.45379,11\.07449$/);
        assert.equal(await page.evaluate(() => opening.running()), true);
        await done();
      },
      // who only looked around picks a city, as a newcomer does
      async () => {
        const { page, done } = await open('seen-only');
        await tap(page, WORDS.en.see);
        assert.equal(await page.evaluate(() => document.body.dataset.screen), 'start');
        await page.locator('#places [data-first]').tap();
        await playing(page);
        assert.equal(await page.evaluate(() => opening.running()), true);
        await done();
      },
    ], (job) => job(), 2);
    console.log('play: as before without a Christmas run, Christmas links with theirs, and into the story from the menu, the address, the last place and a city');
  }
  // straight to a place by its link: the start screen and its reminder are never seen, so one line says it over the game
  if (TRIAL === '1' && part('over')) {
    const HERE = '#49.45379,11.07449';
    const playing = async (page) => {
      await page.waitForFunction(() => (window.game?.world && document.body.dataset.screen === 'play') || !document.querySelector('#thin').hidden, null, { timeout: 120000 });
      if (await page.locator('#btn-anyway').isVisible()) await page.locator('#btn-anyway').click();
      await page.waitForFunction(() => document.body.dataset.screen === 'play');
    };
    // (its trophies had already, as two new ones waiting behind the line cut its time short: here a frame can take a second)
    const asis = { 'haulage-returning': { v: 1, kind: 'played', choice: 'asis' }, '3da-trophies': { v: 1, got: { delivery: 20800, home: 20800 }, places: [] } };
    /** Every line that comes up from now on, written down as it is added. */
    const lines = (page) => page.evaluate(() => {
      window.said = [];
      new MutationObserver((all) => all.forEach((m) => m.addedNodes.forEach((n) => window.said.push(n.textContent)))).observe(document.querySelector('#toasts'), { childList: true });
    });
    /** A finger on the house button: at once, as a tap by name would wait for its pulse to stand still. */
    const house = async (page) => {
      const b = await page.locator('#btn-estate').boundingBox();
      await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2);
    };
    const line = (page, lang = 'en') => page.locator('#toasts .toast', { hasText: WORDS[lang].remind });
    await each([
      ...SIZES.flatMap((viewport) => Object.keys(LOCALE).map((lang) => async () => {
        const { page, done } = await open('mid-story', { query: `?try=${PLAIN}${HERE}`, viewport, lang, extra: { ...asis, '3da-mode': 'jobs' } });
        await playing(page);
        await line(page, lang).waitFor();
        const b = await line(page, lang).boundingBox();
        assert.ok(b.x >= 0 && b.x + b.width <= viewport.width, `${lang} ${viewport.width}: ${JSON.stringify(b)}`);
        // (a picture can take longer than the line stays: where one is asked for, the tap is left out)
        if (SHOTS) {
          await shot(page, `over-${viewport.width}-${lang}`);
          return done();
        }
        // on a touch screen the lines take no taps: the house button leads where the line does
        await house(page);
        assert.equal((await card(page)).title, WORDS[lang].how);
        assert.equal(await page.evaluate(() => game.held), true, 'the game waits');
        await tap(page, WORDS[lang].notNow);
        await noCard(page, 'back in the game');
        assert.deepEqual(await page.evaluate(() => [game.held, document.body.dataset.screen, document.querySelector('#pause').hidden]), [false, 'play', true]);
        await done();
      })),
      // into the story from it
      async () => {
        const { page, done } = await open('mid-story', { query: `?try=${PLAIN}${HERE}`, extra: { ...asis, '3da-mode': 'jobs' } });
        await playing(page);
        await line(page).waitFor();
        await house(page);
        await tap(page, WORDS.en.bring);
        await page.waitForFunction(() => window.opening?.running(), null, { timeout: 120000 });
        await playing(page);
        assert.equal(await page.evaluate(() => game.held), false, 'the game is not left standing');
        await done();
      },
      // not where it was just asked, not for a friend's wish, not for who is in the story, not after the start screen
      ...[
        ['asked now', HERE, {}, (page) => tap(page, WORDS.en.asBefore)],
        ['a wish', `&xmas=Anna&from=Ben${HERE}`, asis],
        ['the start screen', '', asis, (page) => page.locator('#places [data-first]').tap()],
      ].map(([why, q, extra, first]) => async () => {
        const { page, done } = await open('mid-story', { query: `?try=${PLAIN}${q}`, day: XMAS, extra: { ...extra, '3da-mode': 'jobs' } });
        await lines(page);
        await first?.(page);
        await playing(page);
        await page.waitForTimeout(12000);
        assert.equal((await page.evaluate(() => window.said)).includes(WORDS.en.remind), false, why);
        await done();
      }),
    ], (job) => job(), 2);
    console.log('over: the line for a link to a place, in three languages at two sizes, and where it stays away');
  }

  // the company of chapter 11 takes nobody on any more; a driver at work goes on, and can be called back
  if (TRIAL === '1' && part('company')) {
    const { page, done } = await open('story-done', { query: `?try=${PLAIN}#49.45379,11.07449`, extra: { 'haulage-returning': { v: 1, kind: 'played', choice: 'asis' }, '3da-mode': 'jobs' } });
    await page.waitForFunction(() => window.game?.world || !document.querySelector('#thin').hidden, null, { timeout: 120000 });
    if (await page.locator('#btn-anyway').isVisible()) await page.locator('#btn-anyway').click();
    await page.waitForFunction(() => document.body.dataset.screen === 'play' && window.garage);
    // (the save's driver is no tenant of its homes as the game names them, and is let go: one who is takes a real route)
    await page.waitForFunction(() => homes.staffPeople().length > 0 && garage.kept().length === 3);
    await page.evaluate(() => {
      const who = garage.free()[0], route = garage.routes()[0], car = garage.kept()[0];
      garage.keepStaff({ ...garage.drivers(), hires: [{ car: car.id, home: who.home, name: who.name, tenancy: who.tenancy, route, since: '2026-12-20' }] });
    });
    await page.waitForTimeout(4000);
    const open2 = () => page.evaluate(() => { document.querySelector('#btn-menu').click(); });
    const state = () => page.evaluate(() => ({ chapter: story.reached(11), hires: garage.drivers().hires.length, choices: garage.kept().flatMap((c) => garage.choices(c)).length, cars: garage.kept().length }));
    assert.deepEqual(await state(), { chapter: true, hires: 1, choices: 0, cars: 3 }, 'the driver is still at work, and no car can be given to another');
    await open2();
    await page.locator('#business .biz-open').click();
    assert.equal(await page.locator('#business .biz-assign').count(), 0, 'nobody to take on');
    assert.deepEqual(await page.locator('#business .biz-nav button').allInnerTexts(), ['Fleet'], 'no depot and no property team to begin');
    await shot(page, 'company');
    await page.locator('#business .biz-car .biz-back').click();
    assert.deepEqual(await state(), { chapter: true, hires: 0, choices: 0, cars: 3 }, 'called back: the car is there');
    await page.evaluate(() => { document.querySelector('#tab-game').click(); });
    await page.locator('#business .fare-start').waitFor();
    assert.equal(await page.locator('#business .biz-open').count(), 0, 'with nothing left of it the company is away');
    await done();
    console.log('company: closed for new drivers, the one at work stays until called back');
  }
  // the whole opening over a save with something in it: nothing of the player's is taken, moved or left behind
  if (TRIAL === '1' && part('bring')) {
    const OWN = ['3da-homes', '3da-garage', '3da-staff', '3da-trophies', '3da-bank', '3da-owner', '3da-story', '3da-coached'];
    assert.equal(saves['story-done']['3da-garage'].cars.length, 3, 'the garage is full');
    // the fixtures' driver is no tenant the game makes for that home, and today's game lets them go within seconds:
    // here they have the name of the one who lives there, so that a driver lost to the opening would be seen
    const staff = (save) => {
      const kept = structuredClone(saves[save]['3da-staff']);
      for (const h of kept.hires) h.name = 'Markus';
      return { '3da-staff': kept };
    };
    const plays = [
      { save: 'story-done', cash: 4200, extra: staff('story-done') },
      { save: 'rich', cash: 999990, extra: staff('rich') },
      { save: 'poor', cash: 9 },
      // a home that waits for a package from the stations, and a story in the middle
      { save: 'mid-story', cash: 475, extra: { '3da-reno': { stage: 'flat', units: 6 } }, work: true },
    ];
    await each(plays, async ({ save, cash, extra = {}, work = false }) => {
      const { page, done, data } = await open(save, { extra, viewport: SIZES[0] });
      page.setDefaultTimeout(120000);
      await page.route('**/films/*.mp4', () => undefined);
      await tap(page, WORDS.en.see);
      await tap(page, WORDS.en.bring);
      await page.waitForFunction(() => (window.game?.world && document.body.dataset.screen === 'play') || !document.querySelector('#thin').hidden);
      if (await page.locator('#btn-anyway').isVisible()) await page.locator('#btn-anyway').click();
      await page.waitForFunction(() => window.game?.world && document.body.dataset.screen === 'play' && game.descent <= 0 && !game.rising);
      /** what the player owns; without what any day's visit changes (the garages' fee, trophies earned meanwhile, what drivers brought) */
      const keys = async () => {
        const k = await page.evaluate((own) => Object.fromEntries(own.map((k) => [k, localStorage.getItem(k)])), OWN);
        const garage = JSON.parse(k['3da-garage'] ?? 'null');
        const staff = JSON.parse(k['3da-staff'] ?? 'null');
        const got = JSON.parse(k['3da-trophies'] ?? 'null')?.got ?? {};
        const before = data['3da-trophies']?.got ?? {};
        return {
          ...k,
          '3da-garage': garage && { cars: garage.cars, owned: garage.owned.map(({ paid: _, ...g }) => g) },
          '3da-staff': staff && { hires: staff.hires.map((h) => [h.car, h.home, h.name]), routes: staff.routes.slice(0, 1) },
          '3da-trophies': Object.fromEntries(Object.keys(before).map((t) => [t, got[t]])),
        };
      };
      const was = await keys();
      if (extra['3da-staff']) assert.equal(was['3da-staff'].hires.length, 1, `${save}: a driver is at work`);
      const start = await page.evaluate(() => game.cash);
      assert.ok(start >= cash - 300, `${save}: ${start}`);
      /** what the money box reads, as the player sees it */
      const box = () => page.evaluate(() => {
        const shown = (q) => {
          const e = document.querySelector(q);
          return e && !e.hidden && getComputedStyle(e).display !== 'none' ? e.textContent : null;
        };
        return { cash: document.querySelector('#cash').textContent, bank: shown('#saved'), owed: shown('#opening-debt'), forsale: shown('#forsale') };
      });
      let minus = null;
      let own = null;
      let cards = 0;
      let packages = 0;
      let atHome = null;
      const until = Date.now() + 150000;
      for (;;) {
        const stage = await page.evaluate(() => opening.stage());
        if (stage === 'done') break;
        assert.ok(Date.now() < until, `${save}: the opening came to its end (at ${stage})`);
        if (await page.locator('#opening-home[data-offer="true"]').isVisible()) {
          // home from the pump (since 25 December 2026): Otto's offer in Home. One tap gives him one, then "Drive"
          if (await page.locator('#opening-home .oh-ask').isVisible()) await page.locator('#opening-home .oh-ask').tap();
          await page.locator('#opening-home .oh-go').tap();
        } else if (await page.locator('#opening-home').isVisible()) {
          // home after the split run: Home closes the opening, and Otto pays as it is left
          atHome = await page.evaluate(() => ({ cash: game.cash, special: !!game.special, held: game.held }));
          await shot(page, `home-${save}`);
          await page.locator('#opening-home .oh-skip').tap();
        } else if (await page.locator('#mission').isVisible()) {
          cards++;
          if (stage === 'gate' && !own) own = await box();
          await page.locator('#btn-mission-yes').click();
        } else {
          const film = page.locator('dialog.film-player button').last();
          if (await film.isVisible()) await film.click().catch(() => {});
          if (stage === 'home' && !minus) {
            await page.locator('#opening-debt').waitFor();
            minus = await box();
            await shot(page, `minus-${save}`);
          }
          // the car is stood where the stage leads: the test browser is too slow to drive
          packages += await page.evaluate(() => {
            const stage = opening.stage();
            const p = opening.places();
            const early = stage === 'lawyer' || stage === 'bank';
            const ride = game.cars.find((c) => c.driver === 'none' && !c.gone && (c.kind === 'van') !== early);
            if (!game.car && ride) game.seat(ride);
            if (!game.car) return 0;
            const door = game.job?.order ? game.world.proj.toLocal(game.job.to.at.lon, game.job.to.at.lat) : null;
            const at = door ? { x: door[0], y: door[1] } : { lawyer: p.lawyer, bank: p.bank, home: p.home, pump: p.pump, offer: p.home, back: p.home }[stage];
            if (at) {
              const n = game.world.roads.nearest(at.x, at.y, 40, 'traffic');
              const [x, y] = game.world.roads.point(n.line, n.s);
              if (Math.hypot(x - game.car.x, y - game.car.y) > 3) Object.assign(game.car, { x, y, vx: 0, vy: 0 });
            }
            return game.special ? 1 : 0;
          });
        }
        await page.waitForTimeout(120);
      }
      const end = await page.evaluate(() => ({ cash: game.cash, special: !!game.special }));
      assert.equal(minus.cash, '−$750', save);
      assert.equal(minus.bank, null, `${save}: no savings under the minus`);
      assert.equal(minus.forsale, null, `${save}: no panel of today's game over the drive home`);
      assert.notEqual(own.cash, '−$750', `${save}: the own amount is back as Otto speaks`);
      assert.equal(own.owed, null, save);
      if (was['3da-bank']) assert.match(own.bank ?? '', /25,000/, `${save}: and the savings with it`);
      // the garages take their day's fee ($100 a car, none for one at work) once the story lets them, as on any day
      const fee = 100 * ((was['3da-garage']?.cars.length ?? 0) - (was['3da-staff']?.hires.length ?? 0));
      assert.ok(end.cash >= start - fee, `${save}: ${start}, then ${end.cash}`);
      assert.ok(end.cash <= 1000000);
      assert.equal(packages, 0, `${save}: no package for a home while the story runs`);
      assert.ok(atHome, `${save}: Home came up at the end`);
      assert.deepEqual([atHome.held, atHome.special], [true, false], `${save}: the game waits behind Home, with no package yet`);
      // Otto's 96 as Home is left, or what of it fits under the most cash there is
      const paid = Math.min(1000000, atHome.cash + 96);
      assert.ok([paid, paid - fee].includes(end.cash), `${save}: Otto's delivery is paid once: ${atHome.cash}, then ${end.cash}`);
      assert.equal(end.special, work, `${save}: the home's package is back once it is done`);
      assert.deepEqual(await keys(), was, `${save}: homes, garage, cars, drivers, savings and trophies are as they were`);
      await shot(page, `after-${save}`);
      // the first job after it: how it was is asked, and the game waits behind the card
      await page.evaluate(() => game.events.forEach((f) => f({ kind: 'delivered', job: 'plain', left: 5, cash: 0, special: false, dented: false })));
      while (!(await page.locator('#returning').count())) {
        for (const id of ['#btn-mission-no', '#btn-mission-later', '#btn-mission-yes']) if (await page.locator(id).isVisible()) { await page.locator(id).click(); break; }
        await page.waitForTimeout(200);
        assert.ok(Date.now() < until + 40000, `${save}: asked after a job`);
      }
      assert.deepEqual((await kept(page)).asked, ['job']);
      assert.equal(await page.evaluate(() => game.held), true);
      await tap(page, WORDS.en.notNow);
      await noCard(page, save);
      assert.equal(await page.evaluate(() => game.held), false);
      // a page loaded again: the game is still theirs, and the story neither comes back nor starts over
      await page.reload();
      await page.waitForFunction(() => window.game?.world || !document.querySelector('#thin').hidden);
      assert.equal(await page.evaluate(() => !!window.opening?.running()), false);
      assert.deepEqual(await keys(), was, `${save}: after a reload`);
      console.log(`bring ${save}: $${start}, "${minus.cash}", "${own.cash}" as Otto speaks, $${end.cash} at the end; ${cards} cards`);
      await done();
    });
  }
  // "Start fresh" and the way back: a real save is moved, so each game is looked at whole
  if (TRIAL === '1' && part('fresh')) {
    const HERE = '#49.45379,11.07449';
    const CLOUD = { '3da-save-code': 'c'.repeat(40), '3da-save-name': 'Ada', '3da-save-at': '2026-12-20T10:00:00.000Z', '3da-owner': 'o'.repeat(40), '3da-owner-show': '1' };
    const GAME = ['drive-it-3d', '3da-homes', '3da-garage', '3da-bank', '3da-trophies', '3da-story', '3da-skill', ...Object.keys(CLOUD)];
    /** what a game is made of, without what a day's visit changes */
    const essence = (keys) => {
      const j = (k) => JSON.parse(keys[k] ?? 'null');
      return {
        cash: j('drive-it-3d')?.cash ?? 0, homes: j('3da-homes')?.h.map((h) => h[0]) ?? [], cars: j('3da-garage')?.cars.map((c) => c.id) ?? [], bank: j('3da-bank')?.saved ?? 0,
        chapter: j('3da-story')?.open ?? 0, code: keys['3da-save-code'] ?? null, owner: keys['3da-owner'] ?? null, trophies: Object.keys(j('3da-trophies')?.got ?? {}).filter((t) => (saves['story-done']['3da-trophies'].got)[t]),
      };
    };
    const store = (page) => page.evaluate(() => Object.fromEntries(Object.keys(localStorage).map((k) => [k, localStorage.getItem(k)])));
    const playing = async (page) => {
      await page.waitForFunction(() => (window.game?.world && document.body.dataset.screen === 'play') || !document.querySelector('#thin').hidden, null, { timeout: 120000 });
      if (await page.locator('#btn-anyway').isVisible()) await page.locator('#btn-anyway').click();
      await page.waitForFunction(() => document.body.dataset.screen === 'play' && game.descent <= 0 && !game.rising, null, { timeout: 90000 });
    };
    /** every write to the server: never a deletion, and homes only under the owner they belong to */
    const watch = (page, calls) => page.on('request', (q) => { const fn = /rpc\/(\w+)$/.exec(q.url())?.[1]; if (fn && q.method() === 'POST') calls.push([fn, q.postData() ?? '']); });
    const clean = (calls) => {
      assert.equal(calls.filter(([f]) => f === 'save_delete').length, 0, 'nothing is deleted on the server');
      for (const [f, body] of calls) if (f === 'homes_sync') assert.ok(!body.includes(CLOUD['3da-owner']) || /101/.test(body), `the old owner's homes are not given up: ${body}`);
      for (const [f, body] of calls) if (f === 'save_put') assert.ok(!body.includes(CLOUD['3da-save-code']) || /101/.test(body), 'the online save gets the game it belongs to');
    };
    const menuRow = async (page) => {
      await page.evaluate(() => { if (document.querySelector('#pause').hidden) document.querySelector('#btn-menu').click(); });
      await page.locator('#btn-games').waitFor();
      return page.locator('#btn-games');
    };
    await each([
      // there, back, and there again, with saving on; the first tap is a double one
      async () => {
        const { page, done } = await open('story-done', { extra: { ...CLOUD, '3da-sound': '0' } });
        page.setDefaultTimeout(90000);
        const calls = [];
        watch(page, calls);
        page.on('dialog', (d) => void d.accept());
        const was = essence(await store(page));
        await tap(page, WORDS.en.see);
        await page.evaluate(() => { const b = document.querySelector('#returning .opt'); b.click(); b.click(); });
        await page.waitForFunction(() => window.opening?.running());
        await playing(page);
        // (with no word after it the game's tidied address has `?try` alone)
        assert.match(page.url(), new RegExp(`try=?${PLAIN}#49\\.45379,11\\.07449$`), 'where the old game was played last');
        let now = await store(page);
        let e = essence(now);
        assert.deepEqual([e.homes, e.cars, e.bank, e.code, e.owner], [[], [], 0, null, null], 'from zero, saving off, nobody\'s homes');
        assert.equal(await page.evaluate(() => game.cash), 0);
        assert.equal(now['3da-sound'], '0', 'the device is as it was');
        assert.equal(JSON.parse(now['haulage-slot']).gen, 1, 'a double tap is one change');
        assert.deepEqual(essence(JSON.parse(now['haulage-game-old']).keys), was, 'the old game is put aside, whole');
        assert.equal(now['haulage-journal'] ?? now['haulage-switch'], undefined);
        await shot(page, 'fresh');
        // something of its own, so that it is known again
        await page.evaluate(() => { game.cash = 77; game.onSave(); });
        const row = await menuRow(page);
        assert.equal((await row.innerText()).trim(), 'Switch to my old game');
        assert.ok(await row.evaluate((b) => b.offsetHeight >= 40 && b.scrollWidth <= b.clientWidth + 1));
        await shot(page, 'fresh-menu');
        await row.tap();
        await page.waitForFunction(() => JSON.parse(localStorage.getItem('haulage-slot')).gen === 2 && window.game?.world);
        await playing(page);
        now = await store(page);
        e = essence(now);
        assert.deepEqual({ ...e, cash: 0 }, { ...was, cash: 0 }, 'the old game is back');
        assert.ok(e.cash >= 4000, `with its money: ${e.cash}`);
        assert.equal(await page.evaluate(() => !!window.opening?.running()), false);
        assert.equal(JSON.parse(JSON.parse(now['haulage-game-new']).keys['drive-it-3d']).cash, 77);
        // the reminder is back; with a game put aside only "Bring my game" is offered
        await menuRow(page);
        await page.locator('#pane-game .rt-remind').tap();
        const two = await card(page);
        assert.deepEqual(two.buttons.map((b) => b.text), [WORDS.en.bring, WORDS.en.notNow]);
        await page.keyboard.press('Escape');
        assert.equal((await page.locator('#btn-games').innerText()).trim(), 'Switch to my new game');
        await page.locator('#btn-games').tap();
        await page.waitForFunction(() => JSON.parse(localStorage.getItem('haulage-slot')).gen === 3 && window.game?.world);
        await playing(page);
        assert.deepEqual(await page.evaluate(() => [game.cash, opening.running(), localStorage.getItem('3da-save-code')]), [77, true, null]);
        clean(calls);
        await done();
        console.log('fresh: a double tap is one change; the old game and back, twice');
      },
      // a store with no room for a second copy: said, and nothing is changed; and the game goes on
      async () => {
        const { page, done } = await open('rich', { extra: CLOUD, query: `?try=${PLAIN}${HERE}` });
        await card(page);
        await page.evaluate(() => {
          let n = 1 << 22;
          let text = '';
          while (n > 64) { try { localStorage.setItem('filler', text + 'x'.repeat(n)); text += 'x'.repeat(n); } catch { n >>= 1; } }
          // room for the tap's own note, not for a game
          localStorage.setItem('filler', text.slice(0, -400));
        });
        const was = await store(page);
        await tap(page, WORDS.en.see);
        await tap(page, WORDS.en.fresh);
        await page.waitForFunction(() => /could not be kept here/.test(document.querySelector('#returning section')?.innerText ?? ''));
        await card(page);
        await shot(page, 'fresh-full');
        const now = await store(page);
        for (const k of GAME) assert.equal(now[k], was[k], `untouched: ${k}`);
        assert.deepEqual(Object.keys(now).filter((k) => k.startsWith('haulage')), ['haulage-returning'], 'nothing is left lying about');
        await page.locator('#returning .gold').tap();
        await noCard(page, 'and on with the game as it is');
        await playing(page);
        assert.ok(await page.evaluate(() => game.cash) > 999000);
        await done();
        console.log('fresh: a full store changes nothing, and the player is told');
      },
      // a page that was closed half-way: the old game is copied, half of its keys are gone, and the next start ends it
      async () => {
        const { page, done, data } = await open('story-done', { extra: CLOUD });
        const text = Object.fromEntries(Object.entries({ ...data, ...CLOUD }).filter(([k]) => GAME.includes(k)).map(([k, v]) => [k, typeof v === 'string' ? v : JSON.stringify(v)]));
        await page.evaluate((keys) => {
          localStorage.setItem('haulage-game-old', JSON.stringify({ v: 1, keys }));
          localStorage.setItem('haulage-journal', JSON.stringify({ v: 1, from: 'old', to: 'new', gen: 1, zero: true }));
          for (const k of ['3da-homes', '3da-bank', 'drive-it-3d']) Storage.prototype.removeItem.call(localStorage, k);
        }, text);
        // (this page is held off by now: the half-removed game is not written to)
        await page.evaluate(() => localStorage.setItem('drive-it-3d', '{"cash":1}'));
        // the next start may even be one without the trial's word in the address
        await page.goto(base);
        await page.locator('#places [data-first]').waitFor({ state: 'attached' });
        const now = await store(page);
        assert.equal(now['haulage-journal'], undefined);
        assert.deepEqual(JSON.parse(now['haulage-game-old']).keys, text);
        for (const k of GAME.filter((k) => k !== '3da-story')) assert.equal(now[k], undefined, `not half of the old game: ${k}`);
        assert.deepEqual(JSON.parse(now['haulage-slot']), { gen: 1, slot: 'new' });
        await done();
        console.log('fresh: a change cut off half-way is ended by the next start');
      },
      // the old game open in a second tab while the first starts from zero
      async () => {
        const { page, done } = await open('story-done', { extra: CLOUD, query: `?try=${PLAIN}${HERE}` });
        await tap(page, WORDS.en.asBefore);
        await playing(page);
        const second = await page.context().newPage();
        second.setDefaultTimeout(90000);
        await fakeMap(second);
        const calls = [];
        watch(second, calls);
        watch(page, calls);
        await second.route('**/*.supabase.co/**', (q) => q.fulfill({ status: 503, body: '' }));
        await second.goto(`${base}?try=${PLAIN}`);
        await second.locator('#start .rt-remind').tap();
        // the first tab still has $4,000 in hand, and writes as it goes: into nothing
        await page.evaluate(() => {
          const had = game;
          const write = () => {
            if (!localStorage.getItem('haulage-slot')) return;
            had.cash = 5555;
            had.onSave();
            localStorage.setItem('3da-homes', 'mine');
            sessionStorage.setItem('tried', `${localStorage.getItem('drive-it-3d')} ${localStorage.getItem('3da-homes')}`);
          };
          setInterval(write, 1);
          addEventListener('pagehide', write);
        });
        await tap(second, WORDS.en.fresh);
        // and it starts again by itself, with the game that is played now
        await page.waitForFunction(() => window.opening?.running());
        const tried = await page.evaluate(() => sessionStorage.getItem('tried'));
        assert.ok(tried && !tried.includes('5555') && !tried.includes('mine'), `an old page does not write into the new game: ${tried}`);
        await second.waitForFunction(() => window.opening?.running());
        const now = await store(second);
        assert.equal(JSON.parse(now['haulage-slot']).gen, 1);
        assert.ok((JSON.parse(now['drive-it-3d'] ?? '{"cash":0}').cash) < 100);
        assert.deepEqual(essence(JSON.parse(now['haulage-game-old']).keys).homes, ['101', '102']);
        assert.deepEqual(essence(now).homes, []);
        clean(calls);
        await done();
        console.log('fresh: a second tab writes nothing into the new game, and follows');
      },
    ], (job) => job(), 4);
  }

  // the feedback card: at each later visit until something was said, on a phone and with its keyboard up
  if (TRIAL === '1' && (part('feedback') || part('again'))) {
    const FB = {
      en: { knew: 'You knew the game before', send: 'Send', closed: 'Preview: nothing you write here', notSent: 'Not sent:', kept: 'Stored without your name', thanks: 'Thank you.', direct: 'Direct feedback on Discord', discord: 'Tell us on Discord', game: 'Back to the game', full: 'The box is full for today.', failed: 'That did not go through.', staged: 'Preview: this only shows the card.' },
      de: { knew: 'Du kanntest das Spiel schon', send: 'Senden', closed: 'Vorschau: Was du hier schreibst', notSent: 'Nicht gesendet:', kept: 'Wird ohne deinen Namen', thanks: 'Danke.', direct: 'Direktes Feedback auf Discord', discord: 'Auf Discord schreiben', game: 'Zurück zum Spiel', full: 'Für heute ist das Postfach voll.', failed: 'Das kam nicht an.', staged: 'Vorschau: Das zeigt nur die Karte.' },
      pt: { knew: 'Você já conhecia o jogo', send: 'Enviar', closed: 'Prévia: nada do que você escrever', notSent: 'Não enviado:', kept: 'Fica guardado sem seu nome', thanks: 'Obrigado.', direct: 'Feedback direto no Discord', discord: 'Contar no Discord', game: 'Voltar pro jogo', full: 'A caixa está cheia por hoje.', failed: 'Não chegou.', staged: 'Prévia: isto só mostra o cartão.' },
    };
    const long = 'The van and Otto at the gate were a good start. '.repeat(8);
    /** back in a game whose story is over, the card up */
    const asked = async (word, over) => {
      const o = await open('story-done', { ...over, query: `?try=${PLAIN}${word}#49.45379,11.07449`, extra: {
        'haulage-returning': { v: 1, kind: 'played', choice: 'bring', ...over.kept }, 'haulage-opening': { v: 1, stage: 'done', places: null, debt: false, rent: true, free: true, asks: 0, otto: true, s: 60 },
      } });
      o.sent = [];
      o.page.on('request', (r) => r.url().includes('feedback') && r.url().includes('supabase') && o.sent.push(r.url()));
      o.page.setDefaultTimeout(90000);
      await o.page.route('https://discord.gg/**', (r) => r.fulfill({ status: 200, body: '' }));
      await o.page.context().route('https://discord.gg/**', (r) => r.fulfill({ status: 200, body: '' }));
      return o;
    };
    const up = async (page) => {
      await page.waitForFunction(() => window.game?.world || !document.querySelector('#thin').hidden);
      if (await page.locator('#btn-anyway').isVisible()) await page.locator('#btn-anyway').click();
      return card(page);
    };
    const box = (page) => page.locator('#rt-box');
    /** Send by a finger at the place it is seen at, once, with the box in focus */
    const sendOnce = async (page) => {
      const b = await page.locator('#returning .gold').boundingBox();
      await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2);
    };
    const runs = SIZES.flatMap((viewport) => Object.keys(LOCALE).flatMap((lang) => ['', ',fbsent', ',fbfull', ',fbfailed'].map((word) => ({ viewport, lang, word }))));
    if (part('feedback')) await each(runs, async ({ viewport, lang, word }) => {
      const W = FB[lang];
      const tag = `fb-${viewport.width}-${lang}${word.replace(',', '-')}`;
      const { page, done, sent } = await asked(word, { viewport, lang });
      let c = await up(page);
      assert.equal(c.title, W.knew);
      assert.ok(c.text.includes(word ? W.kept : W.closed), c.text);
      assert.equal(c.text.includes(W.staged), !!word);
      assert.equal(await page.locator('#returning .gold').isDisabled(), true, 'nothing to send yet');
      await shot(page, tag);
      await box(page).tap();
      await box(page).fill('ab');
      assert.equal(await page.locator('#returning .gold').isDisabled(), true, 'two characters are too few');
      await box(page).fill('');
      await box(page).pressSequentially(long.slice(0, 40));
      assert.equal(await box(page).inputValue(), long.slice(0, 40), 'the keys go to the box, not to the game');
      await page.evaluate((t) => document.execCommand('insertText', false, t), long);
      assert.equal((await box(page).inputValue()).length, 300);
      const typing = await page.evaluate(() => {
        const r = (q) => document.querySelector(q).getBoundingClientRect();
        const a = r('#returning article'), s = r('#returning .gold'), n = r('#rt-count'), b = r('#rt-box');
        return { bottom: a.bottom, inside: s.bottom <= a.bottom && n.bottom <= a.bottom && b.bottom <= s.top + 1, apart: n.right <= s.left || n.bottom <= s.top, letters: getComputedStyle(document.querySelector('#rt-box')).fontSize, count: document.querySelector('#rt-count').textContent, seen: b.height, sendH: s.height };
      });
      assert.ok(typing.bottom <= viewport.height * 0.55 + 1, `above the keyboard: ${typing.bottom}`);
      assert.ok(typing.inside && typing.apart && typing.sendH >= 44, JSON.stringify(typing));
      assert.equal(typing.letters, '16px');
      assert.equal(typing.count, '300 / 300');
      await shot(page, `${tag}-typing`);
      const text = await box(page).inputValue();
      await sendOnce(page);
      if (word === ',fbsent') {
        await page.waitForFunction((t) => document.querySelector('#rt-title').textContent === t, W.thanks);
        c = await card(page);
        assert.ok(c.text.includes(W.staged), 'the thank-you says that nothing was sent');
        assert.deepEqual(c.buttons.map((b) => [b.text, b.gold]), [[W.direct, false], [W.game, true]]);
        assert.equal((await kept(page)).sent, true);
      } else {
        await page.locator('#returning .status').waitFor();
        c = await card(page);
        assert.ok(c.text.includes({ '': W.notSent, ',fbfull': W.full, ',fbfailed': W.failed }[word]), c.text);
        assert.equal(await box(page).inputValue(), text, 'the text is still in the box');
        assert.equal((await kept(page)).sent, undefined);
        assert.deepEqual(c.buttons.filter((b) => b.gold).map((b) => b.text), [word === ',fbfull' ? W.discord : W.send]);
        assert.equal(await box(page).getAttribute('readonly') !== null, word === ',fbfull');
      }
      await shot(page, `${tag}-answer`);
      await page.keyboard.press('Escape');
      await noCard(page, 'Escape goes back to the game');
      assert.equal(await page.evaluate(() => game.held), false);
      assert.deepEqual((await kept(page)).asked, ['visit']);
      assert.deepEqual(sent, [], 'nothing was sent anywhere');
      await done();
    }, 6);
    if (part('feedback')) console.log(`feedback: ${runs.length} cards written full, sent on the first tap, and answered`);

    // once more at a restart, then no more; and the Discord ends it at once
    if (part('again')) await each([{ kept: { asked: ['job', 'visit'] }, now: ['job', 'visit', 'again'] }, { kept: { asked: ['job', 'visit', 'again'] } }, { kept: { discord: true } }, { kept: { choice: 'later' } }, { discord: true, now: ['visit'] }], async ({ now, discord, ...over }) => {
      const { page, done } = await asked('', over);
      if (now) {
        await up(page);
        if (discord) {
          const [tab] = await Promise.all([page.context().waitForEvent('page'), page.locator('#returning').getByRole('link').tap()]);
          await tab.close();
          assert.equal((await kept(page)).discord, true);
          assert.equal((await kept(page)).sent, undefined);
          assert.equal(await page.locator('#returning').count(), 1, 'the card stays');
        }
        await tap(page, WORDS.en.notNow);
        assert.deepEqual((await kept(page)).asked, now);
      } else {
        await page.waitForFunction(() => window.game?.world || !document.querySelector('#thin').hidden);
        if (await page.locator('#btn-anyway').isVisible()) await page.locator('#btn-anyway').click();
        // five seconds of play at rest, any other card of the game's put away
        await page.evaluate(() => {
          window.rested = 0;
          game.ticks.push((dt) => (window.rested += dt));
          setInterval(() => ['#btn-mission-no', '#btn-mission-later', '#btn-mission-yes'].some((q) => { const b = document.querySelector(q); return !document.querySelector('#mission').hidden && !b.hidden && (b.click(), true); }), 300);
        });
        await page.waitForFunction(() => window.rested > 5 || document.querySelector('#returning'));
        await noCard(page, JSON.stringify(over));
      }
      await done();
    });
    if (part('again')) console.log('feedback: once more at a restart, then no more; nor after the Discord, nor for who did not play the story');
  }
} finally {
  await browser?.close();
  await server.close();
}
