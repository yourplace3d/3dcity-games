// "Start fresh" and the way back in a preview's build, whose store is an object of its own inside the live game's
// (tools/preview-storage.js): the live game's entries must come out of it as they went in.
//   VITE_PREVIEW=pr-0 npx vite build --outDir <dir> && DIR=<dir> node tools/returning-preview-test.mjs
// Nothing here is a real phone or the real map: Chromium, a drawn map, and Supabase answered with 503.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fakeMap } from './stand-in-map.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const DIR = path.resolve(process.env.DIR);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.json': 'application/json' };
const server = createServer(async (q, a) => {
  const file = path.join(DIR, decodeURIComponent(new URL(q.url, 'http://x').pathname).replace('/preview/pr-0/', '/').replace(/\/$/, '/index.html'));
  try {
    if (!file.startsWith(DIR)) throw new Error('outside');
    const body = await readFile(file);
    a.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] ?? 'application/octet-stream' }).end(body);
  } catch {
    a.writeHead(404).end();
  }
});
await new Promise((done) => server.listen(0, '127.0.0.1', done));
const origin = `http://127.0.0.1:${server.address().port}`;
const save = JSON.parse(await readFile(new URL('../tests/fixtures/returning/rich.json', import.meta.url)));
const LIVE = { ...Object.fromEntries(Object.entries(save).map(([k, v]) => [k, typeof v === 'string' ? v : JSON.stringify(v)])), '3da-save-code': 'c'.repeat(40), '3da-save-name': 'Ada', '3da-save-at': '2026-12-20T10:00:00.000Z' };
const browser = await chromium.launch({ executablePath: process.env.CHROME, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
try {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale: 'en-US', serviceWorkers: 'block', storageState: { cookies: [], origins: [{ origin, localStorage: Object.entries(LIVE).map(([name, value]) => ({ name, value })) }] } });
  const page = await context.newPage();
  page.setDefaultTimeout(60000);
  const errors = [];
  const writes = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('request', (q) => /rpc\/(save_put|save_delete|home_claim|homes_sync|feedback_put)$/.test(q.url()) && writes.push(q.url()));
  page.on('dialog', (d) => void d.accept());
  await fakeMap(page);
  await page.route('**/*.supabase.co/**', (r) => r.fulfill({ status: 503, body: '' }));
  /** the browser's own store, under the preview's */
  const real = async () => Object.fromEntries((await context.storageState()).origins.find((o) => o.origin === origin).localStorage.map((e) => [e.name, e.value]));
  const live = async () => Object.fromEntries(Object.entries(await real()).filter(([k]) => !k.startsWith('3da-preview')));
  const own = async () => Object.fromEntries(Object.entries(await real()).filter(([k]) => k.startsWith('3da-preview/pr-0/')).map(([k, v]) => [k.slice('3da-preview/pr-0/'.length), v]));
  const tap = (text) => page.locator('#returning').getByRole('button', { name: text }).tap();
  const started = async (gen) => {
    await page.waitForFunction((gen) => JSON.parse(localStorage.getItem('haulage-slot') ?? '{}').gen === gen && (window.game?.world || !document.querySelector('#thin').hidden), gen);
    if (await page.locator('#btn-anyway').isVisible()) await page.locator('#btn-anyway').click();
    await page.waitForFunction(() => document.body.dataset.screen === 'play');
  };
  const other = async () => {
    await page.evaluate(() => document.querySelector('#btn-menu').click());
    await page.locator('#btn-games').tap();
  };
  await page.goto(`${origin}/preview/pr-0/?try=haulage,nochristmas`);
  await tap('See the story');
  await tap('Start fresh');
  await started(1);
  let kept = await own();
  assert.equal(await page.evaluate(() => opening.running()), true);
  assert.equal(kept['3da-homes'], undefined);
  assert.equal(kept['3da-save-code'], undefined);
  const aside = JSON.parse(kept['haulage-game-old']).keys;
  assert.equal(JSON.parse(aside['drive-it-3d']).cash, 999990);
  assert.equal(aside['3da-save-code'], LIVE['3da-save-code']);
  await other();
  await started(2);
  kept = await own();
  assert.equal(JSON.parse(kept['3da-homes']).h.length, 2);
  assert.equal(JSON.parse(kept['3da-garage']).cars.length, 3);
  assert.equal(kept['3da-save-code'], LIVE['3da-save-code']);
  assert.ok(JSON.parse(kept['drive-it-3d']).cash > 999000);
  assert.ok(kept['haulage-game-new'] && !kept['haulage-game-old'] && !kept['haulage-journal']);
  assert.deepEqual(await live(), LIVE, 'the live game is as it was, entry for entry');
  assert.deepEqual(writes, [], 'a preview writes nothing to the server');

  // the developer console's old saves: the way anyone can try the cards
  await page.goto(`${origin}/preview/pr-0/?try=haulage&dev`);
  await page.locator('#places [data-first]').waitFor({ state: 'attached' });
  const states = page.getByText('The old story done');
  await page.getByText('🛠').first().click();
  if (!(await states.isVisible())) await page.getByRole('button', { name: 'States' }).click();
  await states.locator('..').getByRole('button', { name: 'Load' }).click();
  await page.locator('#returning article').waitFor();
  kept = await own();
  assert.equal(JSON.parse(kept['drive-it-3d']).cash, 4200);
  assert.equal(kept['haulage-game-new'], undefined, 'a clean start for the state');
  assert.deepEqual(JSON.parse(kept['haulage-returning']), { v: 1, kind: 'played' });
  assert.deepEqual(await live(), LIVE);
  assert.deepEqual(errors, []);
  console.log('preview: fresh, back, and an old save from the console; the live game untouched, nothing written to the server');
} finally {
  await browser.close();
  server.close();
}
