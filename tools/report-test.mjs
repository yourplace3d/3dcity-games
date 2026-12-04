// The developer console's "Send to Claude" (src/devConsole.ts), in a browser on the stand-in map: with the first
// home's card up, the picture shows the street and the card, and the report says the picture is not black.
// node tools/report-test.mjs (SHOTS=<folder> keeps the picture)
import assert from 'node:assert/strict';
import { copyFileSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { createServer } from 'vite';
import { fakeMap } from './stand-in-map.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const SHOTS = process.env.SHOTS || '';
const server = await createServer({ server: { host: '127.0.0.1', port: 0 }, logLevel: 'error' });
await server.listen();
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
try {
  const page = await browser.newPage({ viewport: { width: 1180, height: 820 }, acceptDownloads: true });
  const base = server.resolvedUrls.local[0];
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.route('**/*.supabase.co/**', (route) => route.fulfill({ status: 503, json: { message: 'Offline for this test' } }));
  await fakeMap(page);
  await page.goto(`${base}?dev`);
  await page.evaluate(() => {
    localStorage.clear();
    localStorage.setItem('3da-coached', '1');
    localStorage.setItem('drive-it-3d', JSON.stringify({ cash: 9000, delivered: 40 }));
  });
  await page.goto(`${base}?dev`);
  await page.locator('#start .places button').first().click();
  await page.locator('#btn-anyway').click({ timeout: 60000 });
  await page.waitForFunction(() => window.game?.world && document.body.dataset.screen === 'play', null, { timeout: 90000 });
  await page.evaluate(() => (game.descent = 0));
  await page.waitForTimeout(2000);
  // the first home bought: its card comes up, and the game waits behind it
  await page.evaluate(() => {
    const [px, py] = game.pos();
    const lots = game.world.lots.filter((l) => Math.hypot(l.x - px, l.y - py) < 500).sort((a, b) => Math.hypot(a.x - px, a.y - py) - Math.hypot(b.x - px, b.y - py));
    lots.some((l) => homes.buy(l, 'flat') || homes.buy(l, 'house'));
  });
  await page.waitForFunction(() => !document.querySelector('#firsthome').hidden, null, { timeout: 15000 });
  // the console: Send to Claude, Send
  await page.keyboard.press('Backquote');
  await page.getByRole('button', { name: '📤 Send to Claude' }).click();
  const downloads = [];
  page.on('download', (d) => downloads.push(d));
  await page.getByRole('button', { name: '📤 Send', exact: true }).click();
  await page.waitForFunction(() => true);
  for (let i = 0; i < 40 && downloads.length < 2; i++) await page.waitForTimeout(250);
  assert.equal(downloads.length, 2, 'the report and its picture');
  const json = downloads.find((d) => d.suggestedFilename().endsWith('.json'));
  const jpg = downloads.find((d) => d.suggestedFilename().endsWith('.jpg'));
  const report = JSON.parse(readFileSync(await json.path(), 'utf8'));
  console.log({ v: report.v, version: report.version, picture: report.picture, camera: report.camera, shots: report.shots, problems: report.problems });
  assert.equal(report.v, 2);
  assert.equal(report.picture, 'ok');
  assert.ok(report.version && report.version !== 'unknown');
  assert.equal(report.shots, undefined);
  assert.ok(report.now.showing.some((s) => s.startsWith('#firsthome')));
  if (SHOTS) copyFileSync(await jpg.path(), `${SHOTS}/report-picture.jpg`);
  assert.deepEqual(errors, []);
  console.log('ok');
} finally {
  await browser.close();
  await server.close();
}
