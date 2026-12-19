// The trial `?try=owndoor` (`src/game/ownDoor.ts`), in a fresh browser on real map tiles (Berlin): a newcomer
// types their own street on the start screen, is put down about 300 m of road from it beside the car, and the
// first delivery ends at the place they named. Checked:
//   the start screen's words for it, in English, German and Portuguese, and the usual ones without the switch
//   a street searched, a plain run: where they are put down, one ring on the way, its drop-off at the door, the
//     words as the package comes on board and as it is delivered; the game's own driver makes the delivery, and
//     the seconds of play it took are printed
//   the same as a Christmas run: the tree goes to "your own door"
//   coordinates in the link count as a door
//   a town searched: the first delivery of today, from where the search put them
//   someone who has delivered before: starts at the street they named, as always
//   without the switch: a street searched starts at the street, and the first delivery is today's
// The place search is answered here (Photon and Nominatim are never asked), and so is every request to
// *.supabase.co (503): nothing is counted or saved. Needs Playwright (see tools/ui-test.mjs).
// SHOTS=<folder> keeps pictures. ONLY=0,2 runs some of the parts. HTTPS_PROXY, where the map tiles are reached
// through one.
// node tools/own-door-test.mjs
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { createServer } from 'vite';
const { chromium } = createRequire(import.meta.url)('playwright');
const SHOTS = process.env.SHOTS || '';
const only = process.env.ONLY ? process.env.ONLY.split(',').map(Number) : null;
// a house on Kastanienallee in Berlin, and the town the search knows only through its server
const DOOR = { lat: 52.5361, lon: 13.4094 };
const STREET = { geometry: { coordinates: [DOOR.lon, DOOR.lat] }, properties: { name: 'Kastanienallee', osm_key: 'highway', osm_value: 'residential', city: 'Berlin', country: 'Germany' } };
const TOWN = { geometry: { coordinates: [13.0591, 52.4009] }, properties: { name: 'Potsdam', osm_key: 'place', osm_value: 'city', country: 'Germany' } };
// what `src/game/ownDoor.ts` and `src/game/firstDelivery.ts` lay (m)
const OWN_WAY = [240, 380];
const RING_WAY = 170;
const DROP_WAY = 280;

const HOST = '3da.test';
const server = await createServer({ server: { host: '127.0.0.1', port: 0, allowedHosts: [HOST], hmr: false }, logLevel: 'error' });
await server.listen();
const port = new URL(server.resolvedUrls.local[0]).port;
const base = `http://${HOST}:${port}/`;
let browser;
try {
  browser = await chromium.launch({
    ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}),
    ...(process.env.HTTPS_PROXY ? { proxy: { server: process.env.HTTPS_PROXY, bypass: `127.0.0.1,localhost,${HOST}` } } : {}),
    args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', `--host-resolver-rules=MAP ${HOST} 127.0.0.1`],
  });

  /** A fresh browser on the page. `tries`: the words after `try=`; `delivered`: deliveries made before. */
  const open = async ({ tries, hash = '', locale = 'en-US', delivered = 0 }) => {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, locale });
    const page = await ctx.newPage();
    page.setDefaultTimeout(180000);
    const errors = [];
    const asked = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.addInitScript(() => Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false }));
    // never the live service, and never the public place search: both are answered here
    await page.route('**/*.supabase.co/**', (route) => route.fulfill({ status: 503, json: { message: 'Offline for this test' } }));
    await page.route('**/photon.komoot.io/**', (route) => {
      const url = new URL(route.request().url());
      if (url.pathname.startsWith('/reverse')) return route.fulfill({ json: { features: [{ properties: { city: 'Berlin' } }] } });
      const q = url.searchParams.get('q') ?? '';
      asked.push(q);
      return route.fulfill({ json: { features: /potsdam/i.test(q) ? [TOWN] : [STREET] } });
    });
    await page.route('**/nominatim.openstreetmap.org/**', (route) => route.fulfill({ json: [] }));
    const url = `${base}?try=${tries}${hash}`;
    await page.goto(base);
    if (delivered) {
      // a game kept in this browser, with deliveries made and the tour done
      await page.evaluate((n) => {
        localStorage.setItem('drive-it-3d', JSON.stringify({ cash: 500, delivered: n }));
        localStorage.setItem('3da-coached', '1');
      }, delivered);
    }
    await page.goto(url);
    return { ctx, page, errors, asked };
  };
  const playing = async (page) => {
    await page.waitForFunction(() => (window.game?.world && document.body.dataset.screen === 'play') || document.querySelector('#status').classList.contains('error'));
    assert.equal(await page.locator('body').getAttribute('data-screen'), 'play', await page.locator('#status').textContent());
    await page.waitForFunction(() => window.game.landed);
    // the lines the game says, kept
    await page.evaluate(() => {
      const g = window.game;
      window.said = [];
      const say = g.onToast;
      g.onToast = (text, ...rest) => {
        window.said.push(text);
        return say(text, ...rest);
      };
    });
  };
  const search = async (page, q) => {
    await page.locator('#q').fill(q);
    await page.locator('#q').press('Enter');
    await playing(page);
  };
  /** the game on by hand till something holds; the seconds of play it took, or null */
  const until = (page, cond, seconds) => page.evaluate(async ([cond, seconds]) => {
    const g = window.game;
    const test = new Function('g', `return ${cond}`);
    const idle = { moveX: 0, moveY: 0, stick: false, throttle: 0, steer: 0, brake: false, handbrake: false };
    g.render = false;
    let t = 0;
    for (; t < seconds && !test(g); t += 1 / 30) {
      g.update(1 / 30, idle);
      if (Math.round(t * 30) % 90 === 0) await new Promise((r) => setTimeout(r, 0));
    }
    g.render = true;
    return test(g) ? t : null;
  }, [cond, seconds]);
  /**
   * Where things are, by road: the door's place on its street (as the game finds it), the way there from the
   * car the player is in or beside, the way to the ring and its plan, and how far the car stands from the place
   * named as the crow flies.
   */
  const where = (page, door) => page.evaluate((door) => {
    const g = window.game;
    const roads = g.world.roads;
    const [dx, dy] = g.world.proj.toLocal(door.lon, door.lat);
    const n = roads.nearest(dx, dy, 200, 'traffic');
    const [sx, sy] = n ? roads.point(n.line, n.s) : [dx, dy];
    const c = g.treeCar();
    const way = (to, from) => {
      const f = roads.field(to[0], to[1]);
      const r = f && roads.route(f, from[0], from[1]);
      return r ? { metres: Math.round(r.metres), against: r.against, ahead: (() => {
        // where the way has got to after 25 m is ahead of the car
        let [x, y] = r.pts[0];
        let left = 25;
        for (let i = 1; i < r.pts.length && left > 0; i++) {
          const [ax, ay] = r.pts[i - 1];
          const [bx, by] = r.pts[i];
          const d = Math.hypot(bx - ax, by - ay);
          const t = d > 0 ? Math.min(1, left / d) : 0;
          [x, y] = [ax + (bx - ax) * t, ay + (by - ay) * t];
          left -= d;
        }
        return (x - r.pts[0][0]) * Math.cos(c.th) + (y - r.pts[0][1]) * Math.sin(c.th) > 0;
      })() } : null;
    };
    const ring = g.pickups[0] && g.pickups[0].mesh.parent ? g.pickups[0] : null;
    const off = (m) => { const [x, y] = g.local(m); return Math.round(Math.hypot(x - sx, y - sy)); };
    return {
      car: c ? Math.round(Math.hypot(c.x - dx, c.y - dy)) : null,
      home: c ? way([sx, sy], [c.x, c.y]) : null,
      own: !!g.ownDoor,
      ring: ring && c ? { way: way(g.local(ring), [c.x, c.y]), door: !!ring.plan?.door, leg: ring.plan ? Math.round(ring.plan.metres) : null, dropOff: ring.plan ? off(ring.plan.to) : null } : null,
      job: g.job ? { door: !!g.job.door, gift: g.job.gift ?? null, dropOff: off(g.job.to), wait: !!g.job.wait, way: c ? way(g.local(g.job.to), [c.x, c.y]) : null } : null,
      xmas: g.xmas ? { where: g.xmas.where, onCar: !!g.xmas.onCar } : null,
      delivered: g.delivered,
    };
  }, door);
  const shot = async (page, name) => { if (SHOTS) await page.screenshot({ path: `${SHOTS}/own-door-${name}.png` }); };
  const part = (i, name) => {
    if (only && !only.includes(i)) return false;
    console.log(`${i}: ${name}`);
    return true;
  };

  if (part(0, 'the start screen’s words')) {
    const words = {
      'en-US': ['Type your own street, take the wheel and deliver to your own door.', 'Your street, a city or lat, lon'],
      'de-DE': ['Gib deine eigene Straße ein, steig ein und liefere bis vor deine Haustür.', 'Deine Straße, eine Stadt oder Koordinaten'],
      'pt-BR': ['Digite a sua rua, entre no carro e entregue na sua porta.', 'Sua rua, uma cidade ou lat, lon'],
    };
    for (const [locale, [intro, placeholder]] of Object.entries(words)) {
      const { ctx, page, errors } = await open({ tries: 'owndoor,nochristmas', locale });
      assert.equal((await page.locator('#start .launch-body > p').first().textContent()).trim(), intro);
      assert.equal(await page.locator('#q').getAttribute('placeholder'), placeholder);
      if (locale === 'en-US') await shot(page, '0-start');
      assert.deepEqual(errors, []);
      await ctx.close();
    }
    const { ctx, page } = await open({ tries: 'nochristmas' });
    assert.equal((await page.locator('#start .launch-body > p').first().textContent()).trim(), 'Choose a city, take the wheel and make your first delivery.');
    assert.equal(await page.locator('#q').getAttribute('placeholder'), 'City, street or lat, lon');
    await ctx.close();
  }

  if (part(1, 'a street searched, a plain run: put down about 300 m off, one ring on the way, delivered to the door')) {
    const { ctx, page, errors, asked } = await open({ tries: 'owndoor,nochristmas' });
    await search(page, 'Kastanienallee 12, Berlin');
    assert.deepEqual(asked, ['Kastanienallee 12, Berlin']);
    let s = await where(page, DOOR);
    await shot(page, '1-put-down');
    assert.ok(s.own, 'the door is kept for the first delivery');
    assert.ok(s.home && s.home.metres >= OWN_WAY[0] - 15 && s.home.metres <= OWN_WAY[1] + 15, `put down a first delivery's way from the door: ${s.home?.metres} m`);
    assert.equal(s.home.against, false, 'no way against a one-way street');
    assert.ok(s.home.ahead, 'the car faces the way there');
    console.log(`  put down ${s.car} m from the place named, ${s.home.metres} m of road from its door`);
    await page.keyboard.press('e');
    await until(page, 'g.pickups.length > 0', 5);
    s = await where(page, DOOR);
    assert.ok(s.ring, 'one ring');
    assert.equal(await page.evaluate(() => window.game.pickups.length), 1);
    assert.ok(s.ring.door, 'its drop-off is the door');
    assert.ok(s.ring.way.metres <= RING_WAY && !s.ring.way.against && s.ring.way.ahead, `the ring is a short way on, ahead: ${s.ring.way.metres} m`);
    assert.ok(s.ring.dropOff <= 30, `the drop-off is on the street before the place named: ${s.ring.dropOff} m from it`);
    console.log(`  to the ring ${s.ring.way.metres} m, on to the door ${s.ring.leg} m`);
    await page.evaluate(() => { window.game.auto = true; });
    let played = await until(page, '!!g.job', 400);
    assert.ok(played !== null, 'a package on board');
    s = await where(page, DOOR);
    await shot(page, '1-on-board');
    assert.ok(s.job.door && s.job.dropOff <= 30);
    assert.ok((await page.evaluate(() => window.said)).includes('Package on board: it is for your own door, at the yellow ring'), 'said as it comes on board');
    const delivered = await until(page, 'g.delivered > 0', 500);
    assert.ok(delivered !== null, 'the first delivery');
    played += delivered;
    await shot(page, '1-delivered');
    assert.ok((await page.evaluate(() => window.said)).some((line) => line.startsWith('Delivered to your own door (1 of 3)')), 'said as it is delivered');
    console.log(`  the first delivery after ${Math.round(played)} s of play with the game's own driver`);
    // the run goes on as any: its next rings are not for the door
    await until(page, 'g.pickups.length >= 3', 20);
    assert.equal(await page.evaluate(() => window.game.pickups.some((m) => m.plan?.door)), false);
    assert.deepEqual(errors, [], 'no page errors');
    await ctx.close();
  }

  if (part(2, 'a street searched, a Christmas run: the tree goes to the door')) {
    const { ctx, page, errors } = await open({ tries: 'owndoor,christmas' });
    await search(page, 'Kastanienallee 12, Berlin');
    let s = await where(page, DOOR);
    await shot(page, '2-put-down');
    assert.deepEqual(s.xmas, { where: 'your own door', onCar: true });
    assert.ok(s.home && s.home.metres >= 150 && s.home.metres <= OWN_WAY[1] + 40, `the tree's way: ${s.home?.metres} m`);
    assert.equal(s.home.against, false);
    assert.ok(s.home.ahead, 'the car faces the way there');
    console.log(`  put down ${s.car} m from the place named, the tree's way ${s.home.metres} m`);
    await page.keyboard.press('e');
    await until(page, '!!g.job', 3);
    s = await where(page, DOOR);
    assert.equal(s.job?.gift, 'tree');
    assert.ok(s.job.wait, 'its clock waits till the car moves');
    assert.ok(s.job.dropOff <= 30, `the tree's ring is on the street before the place named: ${s.job.dropOff} m from it`);
    assert.ok((await page.evaluate(() => window.said)).includes('The tree is on the roof: bring it to your own door'));
    await page.evaluate(() => { window.game.auto = true; });
    const played = await until(page, 'g.delivered > 0', 500);
    assert.ok(played !== null, 'the tree is brought');
    await shot(page, '2-delivered');
    console.log(`  the tree at the door after ${Math.round(played)} s of play with the game's own driver`);
    assert.deepEqual(errors, [], 'no page errors');
    await ctx.close();
  }

  if (part(3, 'coordinates in the link are a door')) {
    const { ctx, page, errors } = await open({ tries: 'owndoor,nochristmas', hash: `#${DOOR.lat},${DOOR.lon}` });
    await playing(page);
    const s = await where(page, DOOR);
    assert.ok(s.own && s.home.metres >= OWN_WAY[0] - 15 && s.home.metres <= OWN_WAY[1] + 15, `put down a first delivery's way off: ${s.home?.metres} m`);
    assert.deepEqual(errors, []);
    await ctx.close();
  }

  if (part(4, 'a town searched: the first delivery of today, from where the search put them')) {
    const { ctx, page, errors } = await open({ tries: 'owndoor,nochristmas' });
    await search(page, 'Potsdam');
    let s = await where(page, { lat: TOWN.geometry.coordinates[1], lon: TOWN.geometry.coordinates[0] });
    assert.equal(s.own, false);
    await page.keyboard.press('e');
    await until(page, 'g.pickups.length > 0', 5);
    s = await where(page, { lat: TOWN.geometry.coordinates[1], lon: TOWN.geometry.coordinates[0] });
    assert.ok(s.ring && !s.ring.door, 'a ring a short way on, not for a door');
    assert.ok(s.ring.way.metres <= RING_WAY && s.ring.leg <= DROP_WAY + 10);
    assert.deepEqual(errors, []);
    await ctx.close();
  }

  if (part(5, 'someone who has delivered before starts at the street they named')) {
    const { ctx, page, errors } = await open({ tries: 'owndoor,nochristmas', delivered: 4 });
    await search(page, 'Kastanienallee 12, Berlin');
    const s = await where(page, DOOR);
    assert.equal(s.delivered, 4);
    assert.equal(s.own, false);
    assert.ok(s.home.metres < 150, `beside the place named: ${s.home.metres} m of road from its door`);
    assert.deepEqual(errors, []);
    await ctx.close();
  }

  if (part(6, 'without the switch: a street searched starts at the street, the first delivery is today’s')) {
    const { ctx, page, errors } = await open({ tries: 'nochristmas' });
    await search(page, 'Kastanienallee 12, Berlin');
    let s = await where(page, DOOR);
    assert.equal(s.own, false);
    assert.ok(s.home.metres < 150, `beside the place named: ${s.home.metres} m of road from its door`);
    await page.keyboard.press('e');
    await until(page, 'g.pickups.length > 0', 5);
    s = await where(page, DOOR);
    assert.ok(s.ring && !s.ring.door);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
  console.log('own door: all parts pass');
} finally {
  await browser?.close();
  await server.close();
}
