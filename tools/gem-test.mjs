// A hidden gem in a browser, on real map tiles (Nuremberg): under a cover until driving skill opens it; its
// mission is driven in the gem, with near misses asked for and not a dent; failed, it can be tried again;
// passed, the car is the player's, to park at their garage, where it is never sold, only given up.
// The player is moved by hand and the near misses are counted by hand: the test browser runs too slowly to drive.
// Needs Playwright (see tools/ui-test.mjs). SHOTS=<folder> keeps screenshots.
// node tools/gem-test.mjs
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
  const stored = () => page.evaluate(() => JSON.parse(localStorage.getItem('3da-garage') ?? '{"cars":[],"done":0,"shown":[]}'));
  /** a line from the game that begins with `start`, on screen now or soon */
  const line = async (start) => {
    try {
      return await (await page.waitForFunction((p) => [...document.querySelectorAll('#toasts > *')].map((e) => e.textContent).find((t) => t.startsWith(p)), start, { timeout: 60000 })).jsonValue();
    } catch (e) {
      // not said: where things stand, for whoever reads the failure
      console.log(`  no line "${start}":`, JSON.stringify(await page.evaluate(() => ({ held: game.held, here: garage.here(), cash: game.cash, job: !!game.job, car: game.car?.kind ?? null, speed: game.speed(), card: ['mission', 'firsthome', 'result', 'pause', 'bigmap'].filter((id) => document.getElementById(id) && !document.getElementById(id).hidden), panel: document.querySelector('#forsale').hidden ? null : document.querySelector('#forsale').innerText.slice(0, 300), toasts: [...document.querySelectorAll('#toasts > *')].map((t) => t.textContent) }))));
      throw e;
    }
  };
  /** the garage's panel is up: what it offers */
  const panel = async () => {
    // traffic knocks whoever stands in the lane aside: stood at the garage again, and the panel read in one go
    for (let k = 0; k < 80; k++) {
      await toGarage();
      await page.waitForTimeout(250);
      const p = await page.evaluate(() => {
        const f = document.querySelector('#forsale');
        if (f.hidden || f.querySelector(':scope > b')?.textContent !== 'Garage' || !f.querySelector('button.care')) return null;
        return {
          heads: [...f.querySelectorAll(':scope > b')].map((b) => b.textContent),
          lines: [...f.querySelectorAll(':scope > p')].map((e) => e.textContent),
          job: f.querySelector('button.care').textContent,
          rows: [...f.querySelectorAll('.kept')].map((r) => `${r.querySelector('span').textContent}: ${[...r.querySelectorAll('button')].map((b) => `${b.textContent}${b.disabled ? ' (off)' : ''}`).join(' | ')}`),
        };
      });
      if (p) return p;
    }
    throw new Error('the garage’s panel did not come up');
  };
  /**
   * whatever the player sits in, or the player on foot, stood by hand on the garage's spot on the road. A ring
   * can lie far enough off that the game has moved on to the next part of town: then they are stood where the
   * garage lies from there, and the game brings its part of town back.
   */
  const toGarage = async () => {
    for (let k = 0; k < 120; k++) {
      const there = await page.evaluate(() => {
        const who = game.car ?? game.me;
        const spot = garage.spots[window.at];
        if (spot && garage.world === game.world) {
          Object.assign(who, { x: spot.rx, y: spot.ry, vx: 0, vy: 0 });
          return true;
        }
        const own = garage.owned()[0];
        const [x, y] = game.world.proj.toLocal(own.lon, own.lat);
        Object.assign(who, { x, y, vx: 0, vy: 0 });
        return false;
      });
      if (there) return;
      await page.waitForTimeout(1000);
    }
    throw new Error('the garage’s part of town did not come back');
  };
  /**
   * the car stood by hand on the job's ring, again and again until `done` holds: traffic knocks a car stood in
   * the lane aside before the game has seen it stop there
   */
  const toRing = async (done, arg) => {
    for (let k = 0; k < 60; k++) {
      await page.evaluate(() => {
        if (!game.job || !game.car) return;
        const [x, y] = game.local(game.job.to);
        Object.assign(game.car, { x, y, vx: 0, vy: 0 });
      });
      await page.waitForTimeout(300);
      if (await page.evaluate(done, arg)) return;
    }
    throw new Error('the car stood at the ring was not taken');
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
  await page.goto(`${base}?try=classic&n=${Math.random()}#Nuremberg`);
  await page.waitForFunction(() => (window.game?.world && window.garage && document.body.dataset.screen === 'play') || document.querySelector('#status').classList.contains('error'), null, { timeout: 120000 });
  assert.equal(await page.locator('body').getAttribute('data-screen'), 'play', await page.locator('#status').textContent());
  await page.waitForFunction(() => garage.spots.length > 0, null, { timeout: 120000 });
  await page.evaluate(() => {
    const [px, py] = game.pos();
    window.at = garage.spots.map((s, i) => [i, s.line < 0 ? Infinity : Math.hypot(s.rx - px, s.ry - py)]).sort((a, b) => a[1] - b[1])[0][0];
    // the garage is the player's: its job is its owner's (how one is bought: tools/garage-test.mjs)
    game.cash = 6000;
    garage.buyGarage(garage.spots[window.at]);
    window.at = 0;
  });
  assert.equal(await page.evaluate(() => game.cash), 1000, 'the garage cost $5,000');
  assert.equal(await page.evaluate(() => garage.owned().length), 1);

  console.log('At the player’s own garage, a beginner at driving: the gem is under a cover');
  await toGarage();
  let p = await panel();
  assert.deepEqual(p.heads, ['Garage', 'Car delivery', 'Hidden gems']);
  assert.ok(p.lines.includes('A car under a cover. Driving skill level 3 opens it.'));
  assert.equal(await page.locator('#forsale button.gem').count(), 0);
  await shot('01-covered', page.locator('#forsale'));

  console.log('Driving skill level 3: its mission is offered');
  await page.evaluate(() => (game.skill.save.total = 200));
  await page.waitForFunction(() => !!document.querySelector('#forsale button.gem'));
  p = await panel();
  assert.ok(p.lines.includes('A small round old car. Its mission: 5 near misses on the way to the ring, and not a dent. Then it is yours.'));
  assert.equal(await page.locator('#forsale button.gem').textContent(), 'Try it');
  await shot('02-open', page.locator('#forsale'));

  console.log('Taken: the gem, the player in it, a ring across town, nothing paid');
  const cash = await page.evaluate(() => game.cash);
  await page.locator('#forsale button.gem').click();
  let job = await page.evaluate(() => game.job && { care: game.job.care === game.car, pay: game.job.pay, gem: { what: game.job.gem.what, need: game.job.gem.need, got: game.job.gem.got }, look: game.car.look, top: game.car.spec.top, len: game.car.spec.len });
  assert.deepEqual(job, { care: true, pay: 0, gem: { what: 'near', need: 5, got: 0 }, look: 'round', top: 21, len: 3.7 });
  assert.match(await line('A small round old car: 5 near misses'), /and not a dent\. Then it is yours\.$/);
  await page.waitForFunction(() => !document.querySelector('#job').hidden && document.querySelector('#job').textContent.startsWith('Near misses'));
  assert.match(await page.locator('#job').textContent(), /^Near misses 0\/5, no dent · [\d.,]+ k?m$/);
  await shot('03-on-the-way');

  console.log('At the ring without the near misses: not yet');
  await page.evaluate(() => {
    window.home = { x: game.car.x, y: game.car.y };
    const [x, y] = game.local(game.job.to);
    Object.assign(game.car, { x, y, vx: 0, vy: 0 });
  });
  assert.equal(await line('5 more near misses first'), '5 more near misses first.');
  assert.equal(await page.evaluate(() => !!game.job), true);

  console.log('A dent: the mission is off, and the car cannot be kept; it can be tried again');
  await page.evaluate(() => {
    window.first = game.car;
    game.car.hp -= 6;
  });
  await page.waitForFunction(() => !game.job);
  await line('A dent. The car goes back under its cover');
  assert.deepEqual((await stored()).won ?? [], []);
  await toGarage();
  await page.waitForFunction(() => [...document.querySelectorAll('#forsale > p')].some((e) => e.textContent === 'This car is a customer’s: it cannot be kept.'));
  assert.equal(await page.locator('#forsale button.gem').textContent(), 'Try it');

  console.log('Again, with the near misses done, stopped at the ring: the car is won, and the same mission leads it home');
  await page.locator('#forsale button.gem').click();
  await page.waitForFunction(() => game.job?.gem && game.car === game.job.care && game.car !== window.first);
  await page.evaluate(() => (game.job.gem.got = 5));
  const WON = ' Now bring it to your garage: stop at the yellow ring there and it is kept. If it does not get there, it is gone.';
  await toRing(() => game.job?.gem?.back === true);
  assert.equal(await line('Yours: a small round old car'), `Yours: a small round old car.${WON}`);
  assert.deepEqual(await page.evaluate(() => ({ look: game.car?.look, gone: game.car?.gone, cash: game.cash })), { look: 'round', gone: false, cash });
  let kept = await stored();
  // written down as won only once it is parked, or lost on the way: a page closed on the way home costs no gem
  assert.deepEqual(kept.won ?? [], []);
  assert.deepEqual(kept.cars, []);
  // one mission at a time: the way home is the same job, so no package waits anywhere and the ring is at the garage
  await page.waitForFunction(() => /^Yours: to your garage · /.test(document.querySelector('#job').textContent));
  await page.waitForTimeout(3000);
  const home = await page.evaluate(() => {
    const [x, y] = game.local(game.job.to);
    const spot = garage.spots.find((s) => Math.hypot(s.rx - x, s.ry - y) < 2);
    return { job: !!game.job, pickups: game.pickups.length, atGarage: !!spot || garage.world !== game.world };
  });
  assert.deepEqual(home, { job: true, pickups: 0, atGarage: true });
  // a dent on the way home does not undo it
  await page.evaluate(() => (game.car.hp -= 6));
  await page.waitForTimeout(1000);
  assert.equal(await page.evaluate(() => game.job?.gem?.back), true);
  await shot('04-won');

  console.log('Stopped at the garage: parked and kept; never sold, only given up; and its mission is gone');
  // the car of the failed try still stands at the garage: out of the way, as the won one is stood there by hand
  await page.evaluate(() => game.remove(window.first));
  await toRing(() => !game.job);
  assert.equal(await page.evaluate(() => game.car), null, 'on foot: the car is in the garage');
  assert.deepEqual((await stored()).won, ['round']);
  kept = await stored();
  assert.equal(kept.cars.length, 1);
  assert.equal(kept.cars[0].special, 'round');
  // on foot in the road now, and traffic knocks one aside: back to the garage
  p = await panel();
  assert.deepEqual(p.rows, ['Little round car: Take it | Give it up']);
  // the next gem is still under its cover
  assert.deepEqual(p.heads, ['Garage', 'Car delivery', 'Hidden gems']);
  assert.ok(p.lines.includes('A hidden gem cannot be sold. Give it up to free its spot, and it is gone for good.'));
  await shot('05-kept', page.locator('#forsale'));

  console.log('Taken out: the car it is');
  for (let k = 0; k < 40 && (await page.evaluate(() => game.car?.look)) !== 'round'; k++) {
    await toGarage();
    await page.waitForTimeout(250);
    await page.evaluate(() => [...document.querySelectorAll('#forsale .kept button')].find((b) => b.textContent === 'Take it')?.click());
  }
  assert.deepEqual(await page.evaluate(() => ({ look: game.car?.look, top: game.car?.spec.top, kind: game.car?.kind })), { look: 'round', top: 21, kind: 'sedan' });

  console.log('Driving skill level 6: the rubbish truck, and its round of five stops');
  await page.evaluate(() => (game.skill.save.total = 2200));
  // no room at the kerb, or no place for a ring just now: the game says so, and it is tried again
  for (let k = 0; k < 40 && !(await page.evaluate(() => game.job?.gem?.what === 'stops')); k++) {
    await toGarage();
    await page.waitForTimeout(250);
    await page.evaluate(() => {
      const b = document.querySelector('#forsale button.gem');
      if (!b || b.disabled) return;
      window.gemLines = [...document.querySelectorAll('#forsale > p')].map((e) => e.textContent);
      b.click();
    });
  }
  assert.ok((await page.evaluate(() => window.gemLines)).includes('A rubbish truck. Its mission: a round of 5 stops, a bin at each, and not a dent. Then it is yours.'));
  await page.waitForFunction(() => game.job?.gem?.what === 'stops' && game.car === game.job.care);
  assert.deepEqual(await page.evaluate(() => ({ gem: { what: game.job.gem.what, need: game.job.gem.need, got: game.job.gem.got }, look: game.car.look, kind: game.car.kind, top: game.car.spec.top, len: game.car.spec.len })), { gem: { what: 'stops', need: 5, got: 0 }, look: 'truck', kind: 'van', top: 16, len: 6.9 });
  await page.waitForFunction(() => document.querySelector('#job').textContent.startsWith('Bins 0/5, no dent'));
  await shot('06-truck');
  for (let k = 1; k < 5; k++) {
    await toRing((n) => game.job?.gem?.got >= n, k);
    assert.equal(await page.evaluate(() => game.job.gem.got), k, 'one stop at a time');
    // the next ring is somewhere else
    const d = await page.evaluate(() => {
      const [x, y] = game.local(game.job.to);
      return Math.hypot(x - game.car.x, y - game.car.y);
    });
    assert.ok(d < 600, `the next stop is a little further on: ${Math.round(d)} m`);
  }
  await toRing(() => game.job?.gem?.back === true);
  assert.equal(await line('Yours: a rubbish truck'), `Yours: a rubbish truck.${WON}`);
  assert.deepEqual((await stored()).won, ['round']);
  assert.equal(await page.evaluate(() => game.car?.look), 'truck');
  // the round car taken out before stands at the garage: back in, so the truck can be stood there by hand
  await page.evaluate(() => { for (const c of garage.out.values()) game.remove(c); garage.out.clear(); });
  await toRing(() => !game.job);
  assert.deepEqual((await stored()).cars.map((c) => c.special), ['round', 'truck']);
  assert.deepEqual((await stored()).won, ['round', 'truck']);

  console.log('Driving skill level 9: the roadster, against a clock; too late once, then won');
  await page.evaluate(() => (game.skill.save.total = 8160));
  const begin = async () => {
    for (let k = 0; k < 40 && !(await page.evaluate(() => game.job?.gem?.what === 'clock')); k++) {
      await toGarage();
      await page.waitForTimeout(250);
      await page.evaluate(() => {
        // the last "Try it" in the panel is the gem opened last
        const b = [...document.querySelectorAll('#forsale button.gem')].at(-1);
        if (b && !b.disabled && [...document.querySelectorAll('#forsale > p')].some((e) => e.textContent.startsWith('A light yellow roadster.'))) b.click();
      });
    }
  };
  await begin();
  const run = await page.evaluate(() => ({ gem: game.job.gem.what, look: game.car.look, top: game.car.spec.top, dent: game.car.dent, left: game.job.left }));
  assert.deepEqual({ ...run, left: 0 }, { gem: 'clock', look: 'roadster', top: 40, dent: 2.5, left: 0 });
  assert.ok(run.left > 40 && run.left < 220, `a clock that goes by the way: ${Math.round(run.left)} s`);
  await page.waitForFunction(() => /^Against the clock, no dent · \d+:\d\d · /.test(document.querySelector('#job').textContent));
  await page.waitForFunction((l) => game.job && game.job.left < l - 1, run.left);
  await shot('07-roadster');
  await page.evaluate(() => (game.job.left = 0.05));
  await page.waitForFunction(() => !game.job);
  await line('Too late. The car goes back under its cover');
  assert.equal((await stored()).won.includes('roadster'), false);
  await begin();
  await toRing(() => game.job?.gem?.back === true);
  assert.equal(await line('Yours: a light yellow roadster'), `Yours: a light yellow roadster.${WON}`);
  // the clock has stopped: the way home takes as long as it takes
  const left = await page.evaluate(() => game.job.left);
  await page.waitForTimeout(1500);
  assert.equal(await page.evaluate(() => game.job.left), left);

  console.log('Wrecked on the way home: this one is gone for good');
  await page.evaluate(() => (game.car.hp = 0));
  await page.waitForFunction(() => !game.job);
  await line('It did not reach your garage. This one is gone.');
  const end = await stored();
  assert.deepEqual(end.won, ['round', 'truck', 'roadster']);
  assert.deepEqual(end.cars.map((c) => c.special), ['round', 'truck']);

  assert.deepEqual(errors, [], 'no errors on the page');
  console.log('Hidden gem checks passed');
} finally {
  await browser?.close();
  await server.close();
}
