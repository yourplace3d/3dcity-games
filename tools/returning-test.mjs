// Players from before the haulage opening, in a browser on the stand-in map, with Codex's five old saves
// (tests/fixtures/returning/, decoded localStorage entries, seeded once before the first script).
//   node tools/returning-test.mjs             the start screen as it is without the trial, and the save's readers
//   TRIAL=1 node tools/returning-test.mjs     that with ?try=haulage, and the cards: every save at 320 x 568 and
//                                             390 x 844 in English, German and Portuguese, clicked through
// SHOTS=directory keeps pictures; CHROME=path another browser; ONLY=start,cards,links,play runs some parts.
// Nothing here is a physical phone: Chromium with touch, a drawn map, and Supabase answered with 503.
import assert from 'node:assert/strict';
import { mkdir, readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { createServer } from 'vite';
import { fakeMap } from './stand-in-map.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const { CHROME, SHOTS, TRIAL, ONLY } = process.env;
const part = (name) => !ONLY || ONLY.split(',').includes(name);
const SAVES = ['poor', 'rich', 'mid-story', 'story-done', 'seen-only'];
const SIZES = [{ width: 320, height: 568 }, { width: 390, height: 844 }];
const LOCALE = { en: 'en-US', de: 'de-DE', pt: 'pt-BR' };
/** as drawn and accepted by the owner, 24 December 2026 */
const WORDS = {
  en: { title: 'The game has a new beginning', still: 'Your game is still here.', see: 'See the story', asBefore: 'Carry on as before', how: 'How do you want to start it?', bring: 'Bring my game', notNow: 'Not now', remind: 'The new story: play it' },
  de: { title: 'Das Spiel hat einen neuen Anfang', still: 'Dein Spiel ist noch da.', see: 'Die Geschichte ansehen', asBefore: 'Weiter wie bisher', how: 'Wie willst du sie beginnen?', bring: 'Mein Spiel mitnehmen', notNow: 'Jetzt nicht', remind: 'Die neue Geschichte: jetzt spielen' },
  pt: { title: 'O jogo tem um novo começo', still: 'Seu jogo continua aqui.', see: 'Ver a história', asBefore: 'Continuar como antes', how: 'Como você quer começar?', bring: 'Trazer meu jogo', notNow: 'Agora não', remind: 'A nova história: jogar' },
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
  async function open(save, { query = TRIAL === '1' ? '?try=haulage' : '', lang = 'en', viewport = SIZES[1], extra = {} } = {}) {
    const data = { ...(save ? saves[save] : {}), ...extra };
    const localStorage = Object.entries(data).map(([name, v]) => ({ name, value: typeof v === 'string' ? v : JSON.stringify(v) }));
    const context = await browser.newContext({
      viewport, isMobile: true, hasTouch: true, locale: LOCALE[lang], serviceWorkers: 'block',
      storageState: { cookies: [], origins: [{ origin: new URL(base).origin, localStorage }] },
    });
    const page = await context.newPage();
    page.setDefaultTimeout(60000);
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await fakeMap(page);
    await page.route('**/*.supabase.co/**', (r) => r.fulfill({ status: 503, body: '' }));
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
      await noCard(page, 'no card without the switch');
      assert.deepEqual(await page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('haulage'))), [], 'no key without the switch');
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
      const { page, done } = await open('poor', { query: `?try=haulage${q}` });
      await page.waitForTimeout(600);
      await noCard(page, q);
      assert.deepEqual(await kept(page), { v: 1, kind: 'played' }, q);
      assert.equal(await page.locator('#start .rt-remind').isVisible(), false, q);
      await page.goto(`${base}?try=haulage`);
      assert.equal((await card(page)).title, WORDS.en.title, q);
      await done();
    });
    // the page closed without an answer asks again; "again" in the address forgets, once
    {
      const { page, done } = await open('rich', { query: '?try=haulage,again', extra: { 'haulage-returning': { v: 1, kind: 'played', choice: 'asis' } } });
      await card(page);
      await page.reload();
      await card(page);
      await tap(page, WORDS.en.asBefore);
      assert.equal(new URL(page.url()).searchParams.get('try'), 'haulage');
      await page.reload();
      await page.locator('#start .rt-remind').waitFor();
      await noCard(page, 'answered');
      await done();
    }
    console.log('links: held back, then shown');
  }

  if (TRIAL === '1' && part('play')) {
    const playing = async (page) => {
      await page.waitForFunction(() => (window.game?.world && document.body.dataset.screen === 'play') || !document.querySelector('#thin').hidden, null, { timeout: 120000 });
      if (await page.locator('#btn-anyway').isVisible()) await page.locator('#btn-anyway').click();
      await page.waitForFunction(() => document.body.dataset.screen === 'play');
    };
    const HERE = '#49.45379,11.07449';
    await each([
      // a place in the address waits for the answer; at Christmas "as before" has its run as today, the story comes first
      async () => {
        const { page, done } = await open('mid-story', { query: `?try=haulage,christmas${HERE}` });
        await card(page);
        assert.equal(await page.evaluate(() => window.game === undefined || !window.game?.world), true, 'nothing starts behind the card');
        await tap(page, WORDS.en.asBefore);
        await playing(page);
        const s = await page.evaluate(() => ({ xmas: !!game.xmas, opening: !!window.opening?.running() }));
        assert.deepEqual(s, { xmas: true, opening: false }, 'the Christmas run, as today');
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
        const { page, done } = await open('story-done', { query: `?try=haulage,christmas${HERE}` });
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
    console.log('play: as before with its Christmas run, and into the story from the menu, the address, the last place and a city');
  }
} finally {
  await browser?.close();
  await server.close();
}
