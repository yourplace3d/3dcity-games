// A player from before the move to mindmacher.com/3da (29 November 2026) and their game, in a browser. A
// browser keeps each address's store apart, so the old address (yourplace3d.github.io/3dcity-games) hands the
// game over in the link (tools/site/forwarder.html) and the new one takes it (tools/carry-in.js). Someone who
// comes back by a mindmacher.com link never passes the old address: this plays what they find. Until 20
// December 2026 the start screen told them to fetch the game ("Bring your game over"); the owner did not
// want a player to fetch anything by hand, so that line is gone and this checks that it is. A game still
// comes along by itself through the old address.
//
// Both addresses are stood in for: the old one is answered with the forwarder, the new one with the built
// game, so each has the store of its own that a real browser gives it. The map is the stand-in one.
// npm run build && node tools/bring-test.mjs (it reads dist/; SHOTS=<folder> for pictures)
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { extname } from 'node:path';
import { fakeMap } from './stand-in-map.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');

const OLD = 'https://yourplace3d.github.io/3dcity-games/';
const NEW = 'https://mindmacher.com/3da/';
const SHOTS = process.env.SHOTS || '';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json', '.xml': 'application/xml', '.json': 'application/json' };
const forwarder = await readFile(new URL('./site/forwarder.html', import.meta.url), 'utf8');
const DAY = 86400000;
const ymd = (t) => new Date(t).toISOString().slice(0, 10);

/** The game someone played at the old address: a flat in Nuremberg, some cash, the tour done. */
const earlier = {
  'drive-it-3d': JSON.stringify({ cash: 5200, delivered: 34 }),
  '3da-coached': '1',
  '3da-visit-day': ymd(Date.now() - 9 * DAY),
  '3da-homes': JSON.stringify({ v: 2, d: ymd(Date.now() - 9 * DAY), s: ['Königstraße'], p: ['Nuremberg'], h: [['901', 49.4521, 11.0767, 'f', 900, 0, 0, Math.floor((Date.now() - 12 * DAY) / DAY)]], r: 2, o: [0] }),
};

const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const errors = [];
/** A browser of its own: nothing kept at either address. */
async function fresh(locale = 'en-GB') {
  const context = await browser.newContext({ viewport: { width: 1180, height: 820 }, deviceScaleFactor: SHOTS ? 2 : 1, locale });
  const page = await context.newPage();
  page.setDefaultTimeout(60000);
  page.on('pageerror', (e) => errors.push(e.message));
  await fakeMap(page);
  // never count a visit or write a save on the live service
  await page.route('**/*.supabase.co/**', (r) => r.fulfill({ status: 503, json: { message: 'Offline for this test' } }));
  await page.route((u) => u.href.startsWith(OLD), (r) =>
    new URL(r.request().url()).pathname.endsWith('/blank') ? r.fulfill({ contentType: 'text/html', body: '<!doctype html><title>old</title>' }) : r.fulfill({ contentType: 'text/html', body: forwarder }));
  await page.route((u) => u.href.startsWith(NEW), async (r) => {
    const path = new URL(r.request().url()).pathname.slice('/3da/'.length) || 'index.html';
    try {
      await r.fulfill({ body: await readFile(new URL(`../dist/${path}`, import.meta.url)), contentType: TYPES[extname(path)] ?? 'application/octet-stream' });
    } catch {
      await r.fulfill({ status: 404, body: '' });
    }
  });
  return page;
}
/** Put a game into the old address's store, as if played there before the move. */
async function playedBefore(page, game = earlier) {
  await page.goto(`${OLD}blank`);
  await page.evaluate((g) => Object.entries(g).forEach(([k, v]) => localStorage.setItem(k, v)), game);
}
/** The start screen of the new address, loaded. */
async function landed(page) {
  await page.waitForURL((u) => u.href.startsWith(NEW));
  await page.waitForFunction(() => document.querySelectorAll('#start .places button').length > 0);
}
const here = (page) => page.evaluate(() => ({
  at: location.href,
  homes: (() => { try { return JSON.parse(localStorage.getItem('3da-homes') ?? '{}').h?.length ?? 0; } catch { return 0; } })(),
  save: localStorage.getItem('drive-it-3d'),
  day: localStorage.getItem('3da-visit-day'),
  homesButton: !document.querySelector('#btn-homes').hidden,
  // anything on the start screen that speaks of an earlier game or the old address, in any of the languages
  line: (() => {
    const said = /Bring your game over|old address|earlier game|herüberholen|alten Adresse|früheres Spiel|endereço antigo|jogo de antes/i;
    const hit = [...document.querySelectorAll('#start *')].find((e) => e.children.length === 0 && said.test(e.textContent ?? ''));
    return document.querySelector('#bring') ? '#bring is on the page' : hit ? hit.textContent.trim() : null;
  })(),
}));
/** Begin to play in the first city, then leave the page for the address given. */
async function playThenGo(page, to) {
  await page.locator('#start .places button').first().click();
  await page.locator('#btn-anyway').click({ timeout: 30000 });
  await page.waitForFunction(() => window.game?.world && document.body.dataset.screen === 'play', null, { timeout: 120000 });
  await page.goto(to);
}
const shot = async (page, name) => {
  if (!SHOTS) return;
  await page.screenshot({ path: `${SHOTS}/${name}.png` });
  console.log(`  picture: ${name}`);
};

try {
  console.log('1. Through the old address, with nothing at the new one: the game comes along');
  {
    const page = await fresh();
    await playedBefore(page);
    await page.goto(OLD);
    await landed(page);
    const s = await here(page);
    assert.equal(s.homes, 1, 'the flat is there');
    assert.ok(s.homesButton, '"Your homes" shows on the start screen');
    assert.ok(!s.at.includes('carry'), 'the carried part is off the address');
    assert.equal(s.line, null, 'nothing about an earlier game on the start screen');
    await page.context().close();
  }

  console.log('2. By a mindmacher.com link: the start screen has nothing of the earlier game, and asks nothing about it');
  {
    const page = await fresh();
    await playedBefore(page);
    await page.goto(NEW);
    await landed(page);
    const s = await here(page);
    console.log(`  homes ${s.homes}, saved game ${s.save}, a line about an earlier game: ${s.line}`);
    assert.equal(s.homes, 0, 'no home here yet');
    assert.equal(s.line, null, 'the start screen says nothing about an old address or a game to fetch');
    await shot(page, 'start-no-line');

    console.log('3. Having begun to play here, then the old address (a bookmark): the earlier game is still taken');
    await playThenGo(page, OLD);
    await landed(page);
    const t = await here(page);
    console.log(`  homes ${t.homes}, saved game ${t.save}`);
    assert.equal(t.homes, 1, 'an untouched game here gives way to the earlier one');
    assert.equal(JSON.parse(t.save).delivered, 34, 'with its deliveries');
    assert.ok(t.day >= ymd(Date.now() - DAY), 'today stays counted as visited: not counted twice');
    assert.equal(t.line, null, 'and still nothing about it on the start screen');
    await page.context().close();
  }

  console.log('4. Deliveries made here, no home: the old address by itself leaves the game here alone');
  {
    const page = await fresh();
    await playedBefore(page);
    await page.goto(NEW);
    await landed(page);
    await page.evaluate(() => localStorage.setItem('drive-it-3d', JSON.stringify({ cash: 640, delivered: 2 })));
    await page.reload();
    await landed(page);
    assert.equal((await here(page)).line, null, 'no line for a player with deliveries and no home');
    await page.goto(OLD);
    await landed(page);
    assert.equal(JSON.parse((await here(page)).save).delivered, 2, 'a bookmark of the old address does not replace a game played here');
    await page.context().close();
  }

  console.log('5. A home bought here: the old address changes nothing');
  {
    const page = await fresh();
    await playedBefore(page);
    await page.goto(NEW);
    await landed(page);
    const mine = JSON.stringify({ v: 2, d: ymd(Date.now()), s: ['Lindenstraße'], p: ['Berlin'], h: [['77', 52.52, 13.4, 'f', 700, 0, 0, Math.floor(Date.now() / DAY)], ['78', 52.521, 13.401, 'f', 720, 0, 0, Math.floor(Date.now() / DAY)]], r: 2, o: [] });
    await page.evaluate((h) => { localStorage.setItem('3da-homes', h); localStorage.setItem('drive-it-3d', JSON.stringify({ cash: 90, delivered: 6 })); }, mine);
    await page.reload();
    await landed(page);
    await page.goto(`${OLD}?bringover=1`);
    await landed(page);
    const s = await here(page);
    assert.equal(s.homes, 2, 'the homes here are kept');
    assert.equal(JSON.parse(s.save).delivered, 6, 'and the game here');
    assert.ok(!/bring|carry/.test(s.at), 'the address is tidied');
    await page.context().close();
  }

  console.log('6. A link someone posts, made up to look like the old way back: it replaces no game that was played');
  {
    const page = await fresh();
    await page.goto(NEW);
    await landed(page);
    await page.evaluate(() => localStorage.setItem('drive-it-3d', JSON.stringify({ cash: 640, delivered: 2 })));
    const made = Buffer.from(JSON.stringify(earlier)).toString('base64url');
    await page.goto(`${NEW}?bringover=1#!carry:${made}`);
    await page.reload();
    await landed(page);
    const s = await here(page);
    assert.equal(JSON.parse(s.save).delivered, 2, 'the game here is as it was');
    assert.equal(s.homes, 0, 'and nothing of the link in it');
    assert.ok(!/bring|carry/.test(s.at), 'the address is tidied all the same');
    await page.context().close();
  }

  console.log('7. A tab from before the line went, its link pressed after the update: the game still comes, and nothing breaks');
  {
    const page = await fresh();
    await playedBefore(page);
    await page.goto(NEW);
    await landed(page);
    // what the old start screen left in the tab as its link was pressed, with deliveries made here
    await page.evaluate(() => { localStorage.setItem('drive-it-3d', JSON.stringify({ cash: 640, delivered: 2 })); sessionStorage.setItem('3da-bring-ask', '1'); });
    await page.goto(`${OLD}?bringover=1`);
    await landed(page);
    await page.waitForFunction(() => !document.querySelector('#btn-homes').hidden);
    const s = await here(page);
    assert.equal(s.homes, 1, 'the flat is here');
    assert.equal(JSON.parse(s.save).delivered, 34, 'with the earlier game');
    assert.ok(!/bring|carry/.test(s.at), `nothing of it left in the address (${s.at})`);
    assert.equal(s.line, null, 'and the start screen says nothing about it');
    await page.context().close();
  }

  console.log('8. In German and in Portuguese: no such line either');
  for (const locale of ['de-DE', 'pt-BR']) {
    const page = await fresh(locale);
    await playedBefore(page);
    await page.goto(NEW);
    await landed(page);
    const s = await here(page);
    console.log(`  ${locale}: ${s.line}`);
    assert.equal(s.line, null, `nothing about an earlier game in ${locale}`);
    await page.context().close();
  }

  assert.deepEqual(errors, [], 'no errors on the page');
  console.log('Carry-over checks passed');
} finally {
  await browser.close();
}
