// The try links of a preview in a browser (Nuremberg): `?try=round`, `?try=truck`, `?try=roadster` each give the
// player the nearest garage and begin that gem's mission at once, whatever their driving skill. The dev server
// stands in for a preview build; the live game takes no such link (`TRY` in src/garageUi.ts).
// node tools/try-link-test.mjs
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { createServer } from 'vite';
const { chromium } = createRequire(import.meta.url)('playwright');
const SHOTS = process.env.SHOTS || '';
const server = await createServer({ server: { host: '127.0.0.1', port: 0 }, logLevel: 'error' });
await server.listen();
let browser;
try {
  browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: SHOTS ? 2 : 1 });
  page.setDefaultTimeout(60000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  // Never write test saves to the live service.
  await page.route('**/*.supabase.co/**', (route) => route.fulfill({ status: 503, json: { message: 'Offline for this test' } }));
  const base = server.resolvedUrls.local[0];
  const shot = async (name, what = page) => {
    if (!SHOTS) return;
    await what.screenshot({ path: `${SHOTS}/${name}.png` });
    console.log(`  ${name}`);
  };
  const { packHomes } = await server.ssrLoadModule('/src/game/homes.ts');
  const today = new Date();
  const ymd = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  await page.goto(`${base}?try=classic`);
  await page.evaluate((s) => {
    localStorage.clear();
    for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v);
  }, {
    'drive-it-3d': JSON.stringify({ cash: 1000, delivered: 40 }),
    '3da-mode': 'jobs',
    '3da-coached': '1',
    '3da-homes': packHomes({ v: 1, homes: [{ id: '901', lat: 49.4521, lon: 11.0767, kind: 'flat', paid: 900, rent: 216, street: '', place: 'Nuremberg', at: Date.now() - 86400000 }], paidDay: ymd }),
    '3da-reno': JSON.stringify({ stage: 'done' }),
    '3da-bank': JSON.stringify({ v: 1, saved: 4 }),
    '3da-banklesson': JSON.stringify({ v: 1, stage: 'done', rent: true }),
    '3da-pointsnote': '1',
    '3da-rentnotes': '9',
    // nothing new happens at the home today: its card would hold the game
    '3da-events': JSON.stringify({ v: 1, open: [], last: ymd, first: 'before', renovated: {}, disputed: {}, settled: 0, lower: {}, moved: {}, glad: [] }),
  });
  const want = { round: { what: 'near', look: 'round' }, truck: { what: 'stops', look: 'truck' }, roadster: { what: 'clock', look: 'roadster' } };
  for (const [id, w] of Object.entries(want)) {
    console.log(`?try=${id}: a garage of one's own, and the mission on at once`);
    await page.goto(`${base}?try=classic,${id}&n=${Math.random()}#Nuremberg`);
    await page.waitForFunction(() => (window.game?.world && window.garage && document.body.dataset.screen === 'play') || document.querySelector('#status').classList.contains('error'), null, { timeout: 120000 });
    await page.waitForFunction(() => !!game.job?.gem, null, { timeout: 120000 });
    assert.deepEqual(await page.evaluate(() => ({ what: game.job.gem.what, look: game.car?.look, mine: game.car === game.job.care, owned: garage.owned().length })), { ...w, mine: true, owned: 1 });
  }
  assert.deepEqual(errors, [], 'no errors on the page');
  console.log('Try link checks passed');
} finally {
  await browser?.close();
  await server.close();
}
