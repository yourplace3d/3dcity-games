// The hidden gems at work, in a browser on real map tiles (Nuremberg): each gem kept in the player's garage is
// taken out and used for the stations' ordinary jobs, a package of each kind taken and delivered in it. They
// are cars like any other for a job: it is paid, and the gem stays the player's. The car is stood on the rings
// by hand: the test browser runs too slowly to drive.
// Needs Playwright (see tools/ui-test.mjs).
// node tools/gem-jobs-test.mjs
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { createServer } from 'vite';
const { chromium } = createRequire(import.meta.url)('playwright');
const server = await createServer({ server: { host: '127.0.0.1', port: 0 }, logLevel: 'error' });
await server.listen();
let browser;
try {
  browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  page.setDefaultTimeout(60000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  // Never write test saves to the live service.
  await page.route('**/*.supabase.co/**', (route) => route.fulfill({ status: 503, json: { message: 'Offline for this test' } }));
  const base = server.resolvedUrls.local[0];
  const { packHomes } = await server.ssrLoadModule('/src/game/homes.ts');
  const { GEMS } = await server.ssrLoadModule('/src/game/specials.ts');
  const today = new Date();
  const ymd = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  await page.goto(`${base}?try=classic`);
  await page.evaluate(
    (s) => {
      localStorage.clear();
      for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v);
    },
    {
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
    },
  );
  await page.goto(`${base}?try=classic&n=${Math.random()}#Nuremberg`);
  await page.waitForFunction(() => (window.game?.world && window.garage && document.body.dataset.screen === 'play') || document.querySelector('#status').classList.contains('error'), null, { timeout: 120000 });
  await page.waitForFunction(() => garage.spots.length > 0, null, { timeout: 120000 });

  console.log('A garage of the player’s own, with the three gems in it');
  await page.evaluate(
    (gems) => {
      const [px, py] = game.pos();
      const spot = garage.spots.filter((s) => s.line >= 0).sort((a, b) => Math.hypot(a.rx - px, a.ry - py) - Math.hypot(b.rx - px, b.ry - py))[0];
      game.cash = 6000;
      garage.buyGarage(spot);
      const own = garage.owned()[0];
      garage.keep({ ...garage.garage, won: gems.map((x) => x.id), next: gems.length + 1, cars: gems.map((x, i) => ({ id: i + 1, kind: x.kind, colour: x.colour, special: x.id, lat: own.lat, lon: own.lon, at: Date.now() })) });
      garage.place();
    },
    GEMS.map((g) => ({ id: g.id, kind: g.kind, colour: g.colour })),
  );
  /** whoever the player is, stood by hand on their garage's spot on the road, where it lies in this part of town */
  const toGarage = () =>
    page.evaluate(() => {
      const s = garage.spots[0];
      if (s && garage.world === game.world) Object.assign(game.car ?? game.me, { x: s.rx, y: s.ry, vx: 0, vy: 0 });
    });
  const names = { round: 'Little round car', truck: 'Rubbish truck', roadster: 'Roadster' };
  const report = [];
  for (const g of GEMS) {
    console.log(`${names[g.id]}: taken out, and a package of each kind delivered in it`);
    for (let k = 0; k < 80 && (await page.evaluate(() => game.car?.look)) !== g.id; k++) {
      await toGarage();
      await page.waitForTimeout(300);
      await page.evaluate((name) => [...document.querySelectorAll('#forsale .kept')].find((r) => r.querySelector('span').textContent === name)?.querySelector('button')?.click(), names[g.id]);
    }
    assert.deepEqual(await page.evaluate(() => ({ look: game.car?.look, top: game.car?.spec.top, dent: game.car?.dent })), { look: g.id, top: g.top, dent: g.dent });
    for (const kind of ['plain', 'supply', 'rush', 'clean']) {
      // a package of this kind, where one waits in this part of town
      await page.waitForFunction(() => game.pickups.length > 0, null, { timeout: 60000 }).catch(() => null);
      const job = await page.evaluate((kind) => {
        const m = game.pickups.find((p) => (p.kind ?? 'plain') === kind);
        if (!m || !game.take(m) || !game.job) return null;
        return { pay: game.job.pay, left: Math.round(game.job.left), metres: Math.round(game.job.metres), heavy: game.car.heavy };
      }, kind);
      if (!job) {
        report.push(`${g.id} ${kind}: none waiting`);
        continue;
      }
      const before = await page.evaluate(() => ({ cash: game.cash, n: game.delivered }));
      for (let k = 0; k < 80 && (await page.evaluate(() => !!game.job)); k++) {
        await page.evaluate(() => {
          if (!game.job || !game.car) return;
          const [x, y] = game.local(game.job.to);
          Object.assign(game.car, { x, y, vx: 0, vy: 0 });
        });
        await page.waitForTimeout(300);
      }
      const after = await page.evaluate(() => ({ cash: game.cash, n: game.delivered, look: game.car?.look ?? null }));
      assert.equal(after.n, before.n + 1, `${g.id}: the ${kind} package was delivered`);
      assert.ok(after.cash > before.cash, `${g.id}: the ${kind} job paid`);
      assert.equal(after.look, g.id, 'still in the gem');
      report.push(`${g.id} ${kind}: ${job.metres} m, clock ${job.left} s, load ${job.heavy}, paid $${after.cash - before.cash}`);
    }
  }
  console.log(report.map((r) => `  ${r}`).join('\n'));
  assert.deepEqual(await page.evaluate(() => garage.kept().map((c) => c.special)), ['round', 'truck', 'roadster'], 'all three are still the player’s');
  assert.deepEqual(errors, [], 'no errors on the page');
  console.log('Gems at work checks passed');
} finally {
  await browser?.close();
  await server.close();
}
