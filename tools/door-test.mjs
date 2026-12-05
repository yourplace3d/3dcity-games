// The player's own car, and the hidden gems at a home, in a browser on real tiles (Nuremberg): a home owner
// with no garage is told of the next gem on the home's panel, wins the round car
// from their home, and finds it beside them on the next visit; another car taken is theirs in its place; a
// wreck leaves them a plain car (`src/game/myCar.ts`, `GarageUi.ownCar`, `GarageUi.gemsAt`).
// node tools/door-test.mjs        (SHOTS=dir for pictures)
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
  // every line the game says is kept: one said while the camera comes down has gone by the time it is asked for
  await page.addInitScript(() => {
    window.said = [];
    new MutationObserver((ms) => {
      for (const m of ms) for (const n of m.addedNodes) if (n.parentElement?.id === 'toasts') window.said.push(n.textContent);
    }).observe(document, { childList: true, subtree: true });
  });
  const shot = async (name, what = page) => {
    if (!SHOTS) return;
    await what.screenshot({ path: `${SHOTS}/${name}.png` });
    console.log(`  ${name}`);
  };
  /** a line from the game that begins with `start`, on screen now or soon */
  const line = async (start) => {
    try {
      return await (await page.waitForFunction((p) => window.said.find((t) => t.startsWith(p)), start, { timeout: 60000 })).jsonValue();
    } catch (e) {
      console.log(`  no line "${start}":`, JSON.stringify(await page.evaluate(() => ({ held: game.held, job: !!game.job, car: game.car?.kind ?? null, panel: document.querySelector('#forsale').hidden ? null : document.querySelector('#forsale').innerText.slice(0, 300), toasts: [...document.querySelectorAll('#toasts > *')].map((t) => t.textContent) }))));
      throw e;
    }
  };
  const load = async () => {
    await page.goto(`${base}?n=${Math.random()}#Nuremberg`);
    await page.waitForFunction(() => (window.game?.world && window.garage && window.homes && document.body.dataset.screen === 'play') || document.querySelector('#status').classList.contains('error'), null, { timeout: 120000 });
    assert.equal(await page.locator('body').getAttribute('data-screen'), 'play', await page.locator('#status').textContent());
    await page.waitForFunction(() => game.landed, null, { timeout: 120000 });
  };
  /** whoever plays, in the car or on foot, stood by hand in the street of their home until its panel is up */
  const atHome = async () => {
    for (let k = 0; k < 80; k++) {
      const up = await page.evaluate((k) => {
        const lot = [...homes.owned.keys()][0];
        if (!lot || homes.world !== game.world) return false;
        const n = game.world.roads.nearest(lot.x, lot.y, 150, 'traffic');
        const [rx, ry] = n ? game.world.roads.point(n.line, n.s) : [lot.x, lot.y];
        // from its spot on the road towards the building, a little nearer at each try
        const t = Math.min(1, (k % 10) / 10);
        const who = game.car ?? game.me;
        Object.assign(who, { x: rx + (lot.x - rx) * t, y: ry + (lot.y - ry) * t, vx: 0, vy: 0 });
        const f = document.querySelector('#forsale');
        return !f.hidden && /^Your /.test(f.querySelector(':scope > b')?.textContent ?? '');
      }, k);
      if (up) {
        await page.waitForTimeout(300);
        const p = await page.evaluate(() => {
          const f = document.querySelector('#forsale');
          return f.hidden ? null : { heads: [...f.querySelectorAll(':scope > b')].map((b) => b.textContent), lines: [...f.querySelectorAll(':scope > p')].map((e) => e.textContent), gem: f.querySelector('button.gem')?.textContent ?? null };
        });
        if (p && /^Your /.test(p.heads[0])) return p;
      }
      await page.waitForTimeout(300);
    }
    console.log(JSON.stringify(await page.evaluate(() => ({ owned: homes.owned.size, same: homes.world === game.world, lot: [...homes.owned.keys()].map((l) => [Math.round(l.x), Math.round(l.y)]), pos: game.pos().map(Math.round), speed: game.speed(), held: game.held, job: !!game.job, garage: garage.here(), panel: document.querySelector('#forsale').hidden ? null : document.querySelector('#forsale').innerText.slice(0, 200) }))));
    throw new Error('the home’s panel did not come up');
  };
  /** the car stood by hand on the job's ring, again and again until `done` holds */
  const toRing = async (done) => {
    for (let k = 0; k < 80; k++) {
      await page.evaluate(() => {
        if (!game.job || !game.car) return;
        const [x, y] = game.local(game.job.to);
        Object.assign(game.car, { x, y, vx: 0, vy: 0 });
      });
      await page.waitForTimeout(300);
      if (await page.evaluate(done)) return;
    }
    throw new Error('the car stood at the ring was not taken');
  };
  const own = () => page.evaluate(() => JSON.parse(localStorage.getItem('3da-car') ?? 'null'));
  const beside = () => page.evaluate(() => game.beganBeside && { kind: game.beganBeside.kind, look: game.beganBeside.look });

  const { packHomes } = await server.ssrLoadModule('/src/game/homes.ts');
  const day = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const ymd = day(new Date());
  const before = day(new Date(Date.now() - 86400000));
  await page.goto(base);
  await page.evaluate((s) => {
    localStorage.clear();
    for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v);
  }, {
    'drive-it-3d': JSON.stringify({ cash: 1000, delivered: 40 }),
    '3da-mode': 'jobs',
    '3da-coached': '1',
    // the rent of a new day comes in on arriving
    '3da-homes': packHomes({ v: 1, homes: [{ id: '901', lat: 49.4521, lon: 11.0767, kind: 'flat', paid: 900, rent: 216, street: '', place: 'Nuremberg', at: Date.now() - 2 * 86400000 }], paidDay: before }),
    '3da-reno': JSON.stringify({ stage: 'done' }),
    '3da-bank': JSON.stringify({ v: 1, saved: 4 }),
    '3da-banklesson': JSON.stringify({ v: 1, stage: 'done', rent: true }),
    '3da-pointsnote': '1',
    '3da-rentnotes': '9',
    '3da-events': JSON.stringify({ v: 1, open: [], last: ymd, first: 'before', renovated: {}, disputed: {}, settled: 0, lower: {}, moved: {}, glad: [] }),
  });

  // a real building near the start becomes their flat: a home is found again by the map's number and its place
  await load();
  const flat = await page.evaluate(() => {
    const [px, py] = game.pos();
    const w = game.world;
    const lot = w.lots
      .filter((l) => l.kind === 'flats' && l.id && Math.max(Math.abs(l.x), Math.abs(l.y)) < w.half - 150 && w.roads.nearest(l.x, l.y, 60, 'traffic'))
      .sort((a, b) => Math.hypot(a.x - px, a.y - py) - Math.hypot(b.x - px, b.y - py))[0];
    const at = w.proj.toLngLat(lot.x, lot.y);
    return { id: lot.id, lat: at.lat, lon: at.lon };
  });
  await page.evaluate((v) => localStorage.setItem('3da-homes', v), packHomes({ v: 1, homes: [{ ...flat, kind: 'flat', paid: 900, rent: 216, street: '', place: 'Nuremberg', at: Date.now() - 2 * 86400000 }], paidDay: before }));
  await page.evaluate(() => localStorage.removeItem('3da-car'));

  console.log('A home owner with no garage arrives: a plain car beside them, and the rent’s message says nothing of gems');
  await load();
  assert.deepEqual(await beside(), { kind: 'sedan', look: '' });
  assert.equal(await own(), null);
  // the rent's message is the rent's alone: the gem is told of at the home, not in one more sentence on arriving
  const rent = await line('Welcome back.');
  assert.doesNotMatch(rent, /Driving skill/, rent);
  await shot('01-rent');

  console.log('At their home: the next gem, and how far driving skill is from it');
  let p = await atHome();
  assert.equal(p.heads.at(-1), 'Hidden gems');
  assert.equal(p.lines.at(-1), 'Driving skill 1 of 3: then a small round old car can be won.');
  assert.equal(p.gem, null);
  await shot('02-ahead', page.locator('#forsale'));

  console.log('Driving skill level 3: its mission is offered at the home');
  await page.evaluate(() => (game.skill.save.total = 200));
  await page.waitForFunction(() => !!document.querySelector('#forsale button.gem'));
  p = await atHome();
  assert.equal(p.lines.at(-1), 'A small round old car. Its mission: 5 near misses on the way to the ring, and not a dent, then back here. Then it is your own car: it stands beside you when you come back.');
  assert.equal(p.gem, 'Try it');
  await shot('03-open', page.locator('#forsale'));

  console.log('Taken: the gem with the player in it; won at its ring, it is led home');
  // traffic knocks whoever stands in the street aside: stood at the home again until the button is pressed
  for (let k = 0; k < 20 && !(await page.evaluate(() => !!game.job?.gem)); k++) {
    await atHome();
    await page.evaluate(() => document.querySelector('#forsale button.gem')?.click());
    await page.waitForTimeout(300);
  }
  await page.waitForFunction(() => game.job?.gem && game.car === game.job.care);
  assert.deepEqual(await page.evaluate(() => ({ look: game.car.look, door: game.job.gem.door, owned: garage.owned().length })), { look: 'round', door: true, owned: 0 });
  await page.evaluate(() => (game.job.gem.got = 5));
  await toRing(() => game.job?.gem?.back === true);
  assert.equal(await line('Yours: a small round old car'), 'Yours: a small round old car. Now bring it home: stop at the yellow ring there. If it does not get there, it is gone.');
  await page.waitForFunction(() => /^Yours: home · /.test(document.querySelector('#job').textContent));
  // not theirs before it is home: a page closed now begins the mission again
  await page.waitForTimeout(1500);
  assert.equal(await own(), null);
  assert.deepEqual(JSON.parse(await page.evaluate(() => localStorage.getItem('3da-garage') ?? '{}')).won ?? [], []);
  await shot('04-way-home');

  console.log('Stopped at home: the car is their own, with no garage');
  await toRing(() => !game.job);
  assert.match(await line('Home. This little round car is your own car now'), /it stands beside you when you come back\./);
  await page.waitForFunction(() => !!localStorage.getItem('3da-car'));
  assert.deepEqual(await own(), { v: 1, kind: 'sedan', colour: '#9cc3d5', special: 'round' });
  assert.deepEqual(JSON.parse(await page.evaluate(() => localStorage.getItem('3da-garage'))).won, ['round']);
  assert.deepEqual(await page.evaluate(() => ({ look: game.car?.look, gone: game.car?.gone })), { look: 'round', gone: false });
  await shot('05-home');

  console.log('The next visit: the round car stands beside them, and the home names the gem after it');
  await load();
  assert.deepEqual(await beside(), { kind: 'sedan', look: 'round' });
  await page.evaluate(() => (game.skill.save.total = 200));
  p = await atHome();
  assert.equal(p.heads.at(-1), 'Hidden gems');
  assert.equal(p.lines.at(-1), 'Driving skill 3 of 6: then a rubbish truck can be won.');
  await shot('06-next-visit');

  console.log('Another car taken: that one is theirs now, and the gem is gone with no word');
  await page.evaluate(() => {
    const [x, y] = game.pos();
    game.seat(game.place('van', x, y, 0, { colour: '#336699' }));
  });
  await page.waitForFunction(() => JSON.parse(localStorage.getItem('3da-car') ?? 'null')?.kind === 'van');
  assert.deepEqual(await own(), { v: 1, kind: 'van', colour: '#336699' });
  await load();
  assert.deepEqual(await beside(), { kind: 'van', look: '' });

  console.log('Driven and wrecked: the next visit begins beside a plain car');
  await page.evaluate(() => {
    game.seat(game.beganBeside);
  });
  await page.waitForTimeout(600);
  await page.evaluate(() => (game.car.hp = 0));
  await page.waitForFunction(() => localStorage.getItem('3da-car') === null);
  await load();
  assert.deepEqual(await beside(), { kind: 'sedan', look: '' });

  assert.deepEqual(errors, [], 'no errors on the page');
  console.log('Own car and gems at a home: checks passed');
} finally {
  await browser?.close();
  await server.close();
}
