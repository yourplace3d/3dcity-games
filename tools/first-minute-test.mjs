// The first minute of a first visit, in a fresh browser on real map tiles (Berlin): from the start screen's
// "Play in Berlin" to the first delivery, on a phone upright (390×844, 360×740) and on its side by touch and
// on a desktop with keys, in English and in German. At each step of the tour: the card is up only once the
// camera has landed, it covers no button, the Get in button is there and highlighted and the starting car is
// ringed; and what is counted (`tour`: 1, 2, 3, 4, late, skip1, left1) is what the page sends. A newcomer's
// first delivery is a short one (`src/game/firstDelivery.ts`): one ring a short way on, its drop-off a short
// way on from there, and the seconds of play it took the game's own driver are printed. These eight set-ups are
// a plain run whatever the day (`?try=nochristmas`); a ninth is a Christmas run (`?try=christmas`): the tree is
// on the car, so getting in goes straight to "deliver it", its clock waits till the car moves, and the tree's
// way is a short one. Then: skipped at the first step (the steps after go on being counted) and left at it;
// and a browser that has done the tour, which starts as it always did.
// Needs Playwright (see tools/ui-test.mjs). SHOTS=<folder> keeps a picture of each step.
// ONLY=0,3 runs some of the nine set-ups (they take about a minute each); ONLY=-1 only what follows them.
// HTTPS_PROXY, where the map tiles are reached through one.
// node tools/first-minute-test.mjs
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { createServer } from 'vite';
const { chromium } = createRequire(import.meta.url)('playwright');
const SHOTS = process.env.SHOTS || '';
const SIZES = [
  { name: 'phone-390', viewport: { width: 390, height: 844 }, touch: true },
  { name: 'phone-360', viewport: { width: 360, height: 740 }, touch: true },
  { name: 'phone-side', viewport: { width: 844, height: 390 }, touch: true },
  { name: 'desktop', viewport: { width: 1280, height: 800 }, touch: false },
];
const SETUPS = [...SIZES.flatMap((size) => ['en', 'de'].map((lang) => ({ ...size, lang }))), { ...SIZES[0], lang: 'en', xmas: true }];
// the longest a newcomer's first ways may be (m): as `src/game/firstDelivery.ts` lays them (FIRST_RING_WAY,
// FIRST_DROP_WAY, FIRST_TREE_FAR)
const RING_WAY = 170;
const DROP_WAY = 280;
const TREE_WAY = 600;
const only = process.env.ONLY ? process.env.ONLY.split(',').map(Number) : null;
// the page counts nothing on localhost: it is served under another name, and every call to the live
// service is answered here (503) and written down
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
  const open = async (setup, coachedBefore = false) => {
    // a plain run or a Christmas run, whatever the day
    const url = `${base}?try=classic,${setup.xmas ? 'christmas' : 'nochristmas'}`;
    const ctx = await browser.newContext({ viewport: setup.viewport, hasTouch: setup.touch, isMobile: setup.touch, locale: setup.lang === 'de' ? 'de-DE' : 'en-US' });
    const page = await ctx.newPage();
    page.setDefaultTimeout(180000);
    const errors = [];
    const counted = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.addInitScript(() => Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false }));
    // Never write to the live service: answered here, and what would have been counted kept.
    await page.route('**/*.supabase.co/**', (route) => {
      try {
        const b = JSON.parse(route.request().postData() || '{}');
        if (b.kind) counted.push(`${b.kind}:${b.detail ?? ''}`);
      } catch { /* not a count */ }
      return route.fulfill({ status: 503, json: { message: 'Offline for this test' } });
    });
    await page.goto(url);
    if (coachedBefore) {
      await page.evaluate(() => localStorage.setItem('3da-coached', '1'));
      await page.goto(url);
    }
    // The card and the scene are visible before Playwright necessarily
    // intercepts the matching fetches. Keep the checks exact once they arrive.
    const tours = async (minimum = 0) => {
      const events = () => counted.filter((c) => c.startsWith('tour:')).map((c) => c.slice(5));
      const deadline = Date.now() + 2000;
      while (events().length < minimum && Date.now() < deadline) await page.waitForTimeout(20);
      return events();
    };
    return { ctx, page, errors, tours };
  };
  // the tour's card, and whether it lies over any button that can be pressed
  const look = (page) => page.evaluate(() => {
    const g = window.game;
    const shown = (el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return !el.hidden && s.display !== 'none' && s.visibility !== 'hidden' && +s.opacity > 0.05 && r.width > 0 && r.height > 0 && !el.classList.contains('off'); };
    const coach = document.getElementById('coach');
    const c = coach.getBoundingClientRect();
    const over = [];
    if (shown(coach)) for (const el of document.querySelectorAll('#play button, #play canvas#minimap, button.panel, #btn-action, #btn-brake')) {
      if (coach.contains(el) || !shown(el)) continue;
      const r = el.getBoundingClientRect();
      if (r.left < c.right - 1 && r.right > c.left + 1 && r.top < c.bottom - 1 && r.bottom > c.top + 1) over.push(el.id || el.className);
    }
    const act = document.getElementById('btn-action');
    return {
      card: shown(coach), n: document.getElementById('coach-n').textContent, text: document.getElementById('coach-text').textContent, over,
      inView: c.left >= 0 && c.top >= 0 && c.right <= innerWidth && c.bottom <= innerHeight,
      act: shown(act), actLabel: act.textContent.trim(), highlight: act.classList.contains('pulse') && (getComputedStyle(act).animationName !== 'none' || getComputedStyle(act).boxShadow !== 'none'),
      locator: shown(document.getElementById('drive-car')), demo: shown(document.getElementById('drive-demo')),
      ring: g.startMesh.visible, landed: g.landed, inCar: !!g.car, touch: document.body.classList.contains('touch'),
    };
  });
  // the game on by hand till something holds: the test browser draws a real city slowly. The seconds of play
  // it took, or null where it did not come to hold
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
  // the way by road from the car the player is in or beside to a ring (m), as the arrow counts it
  const wayTo = (page, what) => page.evaluate((what) => {
    const g = window.game;
    const m = what === 'ring' ? g.pickups[0] : g.job.to;
    const c = g.treeCar();
    const [x, y] = g.local(m);
    const f = g.world.roads.field(x, y);
    const r = f && c && g.world.roads.route(f, c.x, c.y);
    return r ? Math.round(r.metres) : null;
  }, what);
  const cardSays = (page, title) => page.waitForFunction(title =>
    !document.getElementById('coach').hidden && document.getElementById('coach-n').textContent.endsWith(' · ' + title), title);

  for (const [i, setup] of SETUPS.entries()) {
    if (only && !only.includes(i)) continue;
    const tag = `${setup.name}-${setup.lang}${setup.xmas ? '-christmas' : ''}`;
    console.log(tag);
    const { ctx, page, errors, tours } = await open(setup);
    const shot = async (name) => { if (SHOTS) await page.screenshot({ path: `${SHOTS}/${tag}-${name}.png` }); };
    const de = setup.lang === 'de';
    const start = page.locator('#places [data-first].primary');
    assert.equal((await start.textContent()).trim(), de ? 'In Berlin spielen' : 'Play in Berlin');
    await shot('0-start');
    await (setup.touch ? start.tap() : start.click());
    await page.waitForFunction(() => (window.game?.world && document.body.dataset.screen === 'play') || document.querySelector('#status').classList.contains('error'));
    assert.equal(await page.locator('body').getAttribute('data-screen'), 'play', await page.locator('#status').textContent());

    // still coming down: a city loaded is counted, and no card yet
    await page.waitForFunction(() => window.game.cam.h > 0);
    let s = await look(page);
    if (!s.landed) {
      assert.equal(s.card, false, 'no card while the camera comes down');
      assert.equal(s.ring, false, 'no starting ring while the camera comes down');
    }
    await page.waitForFunction(() => window.game.landed);
    await cardSays(page, de ? 'Einsteigen' : 'Get in');
    // The first card sets markStart after drawing. Inspect the ring on the next frame.
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => resolve())));
    s = await look(page);
    await shot('1-get-in');
    assert.deepEqual(await tours(1), ['1'], 'a city loaded is counted, nothing more yet');
    assert.equal(s.touch, setup.touch);
    assert.ok(!s.locator && !s.demo, 'no steering cue before entering the car');
    if (setup.xmas) assert.match(s.text, /^The car beside you has a Christmas tree on its roof: tap Get in/);
    else assert.match(s.text, setup.touch ? (de ? /^Tipp auf Einsteigen/ : /^Tap Get in/) : de ? /^Drück E, um ins Auto/ : /^Press E to get into/);
    assert.ok(s.ring, 'the starting car is ringed');
    assert.deepEqual(s.over, [], 'the card covers no button');
    assert.ok(s.inView, 'the card is on the screen');
    if (setup.touch) {
      assert.ok(s.act && s.highlight, 'the Get in button is there and highlighted');
      assert.equal(s.actLabel, de ? 'Einsteigen' : 'Get in');
    } else assert.match(await page.locator('#hint').textContent(), de ? /einsteigen/ : /get in/);

    // walked off, out of the car's reach: the card says how to walk back; back beside it, the first text again
    const home = await page.evaluate(() => { const g = window.game; const at = [g.me.x, g.me.y]; const c = g.startCar; const d = Math.hypot(g.me.x - c.x, g.me.y - c.y) || 1; g.me.x += ((g.me.x - c.x) / d) * 9; g.me.y += ((g.me.y - c.y) / d) * 9; return at; });
    await page.waitForFunction((de) => document.getElementById('coach-text').textContent.includes(de ? 'gelben Ring' : 'yellow ring'), de);
    s = await look(page);
    await shot('1b-walked-off');
    assert.match(s.text, setup.touch ? (de ? /^Zieh auf der linken/ : /^Drag on the left/) : de ? /^Du gehst mit/ : /^You walk with/);
    assert.ok(s.ring && !s.act, 'the car stays ringed; the button is gone out of reach');
    assert.deepEqual(s.over, []);
    await page.evaluate(([x, y]) => { window.game.me.x = x; window.game.me.y = y; }, home);
    await page.waitForFunction((de) => !document.getElementById('coach-text').textContent.includes(de ? 'gelben Ring' : 'yellow ring'), de);

    // get in: by the button, or by E
    if (setup.touch) await page.locator('#btn-action').tap({ force: true });
    else await page.keyboard.press('e');
    let played = 0;
    if (setup.xmas) {
      // the tree is on the car: getting in is having it on board, and the card goes on to "deliver it". Both
      // steps passed are counted
      await cardSays(page, de ? 'Liefern' : 'Deliver');
      s = await look(page);
      await shot('3-deliver');
      assert.ok(s.inCar && !s.ring && !s.highlight, 'in the car: no ring, no highlight');
      assert.deepEqual(await tours(3), ['1', '2', '3']);
      assert.match(s.text, /^Drag on the left/);
      assert.ok(s.locator && s.demo, 'preloaded tree straight to steering');
      assert.deepEqual(s.over, [], 'the card covers no button');
      assert.ok(s.inView);
      // its clock waits till the car moves
      const before = await page.evaluate(() => ({ wait: window.game.job.wait, left: window.game.job.left }));
      assert.equal(before.wait, true, 'the clock waits');
      await until(page, 'false', 3);
      assert.equal(await page.evaluate(() => window.game.job.left), before.left, 'three seconds standing: the clock has not run');
      // a newcomer's tree goes a short way
      const tree = await wayTo(page, 'drop');
      assert.ok(tree !== null && tree <= TREE_WAY, `the tree's way is a short one: ${tree} m`);
      console.log(`  the tree's way: ${tree} m`);
      await page.evaluate(() => { window.game.auto = true; });
    } else {
      await cardSays(page, de ? 'Abholen' : 'Pick up');
      s = await look(page);
      await shot('2-drive');
      assert.ok(s.inCar && !s.ring && !s.highlight, 'in the car: no ring, no highlight');
      assert.deepEqual(await tours(2), ['1', '2']);
      assert.match(s.text, setup.touch ? (de ? /^Zieh links/ : /^Drag on the left/) : de ? /^Halte ↑/ : /^Hold ↑/);
      assert.ok(s.locator && s.demo === setup.touch, 'teach the right input');
      assert.deepEqual(s.over, [], 'the card covers no button');
      assert.ok(s.inView);
      // a newcomer's first package waits in one ring, a short way on
      await until(page, 'g.pickups.length > 0', 5);
      assert.equal(await page.evaluate(() => window.game.pickups.length), 1, 'one ring');
      const ring = await wayTo(page, 'ring');
      assert.ok(ring !== null && ring <= RING_WAY, `the ring is a short way on: ${ring} m`);

      // the game drives: a package on board, then the first delivery
      await page.evaluate(() => { window.game.auto = true; });
      const fetched = await until(page, '!!g.job', 400);
      assert.ok(fetched !== null, 'a package on board');
      played += fetched;
      await cardSays(page, de ? 'Liefern' : 'Deliver');
      s = await look(page);
      await shot('3-deliver');
      assert.deepEqual(s.over, [], 'the card covers no button');
      assert.ok(s.inView);
      const drop = await wayTo(page, 'drop');
      assert.ok(drop !== null && drop <= DROP_WAY + 10, `its drop-off is a short way on: ${drop} m`);
      console.log(`  to the ring ${ring} m, on to its drop-off ${drop} m`);
    }
    const delivered = await until(page, 'g.delivered > 0', 500);
    assert.ok(delivered !== null, 'the first delivery');
    played += delivered;
    console.log(`  the first delivery after ${Math.round(played)} s of play with the game's own driver`);
    await cardSays(page, de ? 'Geliefert' : 'Delivered');
    s = await look(page);
    await shot('4-delivered');
    assert.ok(!s.locator && !s.demo, 'clear the steering aids after delivery');
    assert.deepEqual(s.over, [], 'the card covers no button');
    assert.ok(s.inView);
    assert.deepEqual([...new Set(await tours(4))].sort(), ['1', '2', '3', '4']);
    assert.deepEqual(errors, [], 'no page errors');
    await ctx.close();
  }

  if (!only || only.includes(-2)) {
    // On Filbert Street a property offer covered the starting car before and after Get in.
    const { ctx, page, errors } = await open({ viewport: { width: 613, height: 551 }, touch: true, lang: 'en' });
    await page.locator('#places button').filter({ hasText: 'San Francisco' }).tap();
    await cardSays(page, 'Get in');
    await until(page, 'false', 0.5);
    const first = await look(page);
    assert.ok(first.ring && first.act && !first.inCar);
    assert.ok(await page.locator('#forsale').isHidden());
    assert.ok(await page.locator('#arrow').isHidden());
    await page.locator('#btn-action').tap();
    await cardSays(page, 'Pick up');
    await until(page, 'false', 0.5);
    assert.ok(await page.evaluate(() => game.car === game.startCar));
    assert.ok(await page.locator('#forsale').isHidden());
    await page.locator('#arrow').waitFor({ state: 'visible' });
    assert.deepEqual(errors, []);
    await ctx.close();
  }

  if (!only || only.includes(-1)) {
    console.log('skipped at the first step, and left at the first step');
    for (const how of ['skip', 'leave']) {
      const { ctx, page, tours } = await open(SETUPS[0]);
      await page.locator('#places [data-first].primary').tap();
      await page.waitForFunction(() => window.game?.world && document.body.dataset.screen === 'play');
      // left while the camera still comes down: not counted as left at the first card
      if (how === 'leave') {
        if (!(await page.evaluate(() => window.game.landed))) {
          await page.evaluate(() => dispatchEvent(new Event('pagehide')));
          assert.deepEqual(await tours(1), ['1']);
        }
      }
      await page.waitForFunction(() => window.game.landed && !document.getElementById('coach').hidden);
      if (how === 'skip') {
        // on a touch screen the card lies under the steering thumb: the first tap only asks, the second skips
        await page.locator('#coach-skip').tap();
        assert.equal((await page.locator('#coach-skip').textContent()).trim(), 'Skip? Tap again');
        assert.ok((await look(page)).card, 'one tap: the tour is still on');
        assert.deepEqual(await tours(1), ['1']);
        await page.locator('#coach-skip').tap();
      } else await page.evaluate(() => { dispatchEvent(new Event('pagehide')); dispatchEvent(new Event('pagehide')); });
      await page.waitForFunction((n) => true, null);
      assert.deepEqual(await tours(2), ['1', how === 'skip' ? 'skip1' : 'left1']);
      if (how === 'skip') {
        const s = await look(page);
        assert.ok(!s.card && !s.ring && !s.highlight, 'skipped: the card, the ring and the highlight go');
        // the steps after a skip go on being counted, with no card: where those who skip leave can be read too
        await page.locator('#btn-action').tap({ force: true });
        await page.waitForFunction(() => !!window.game.car);
        await until(page, 'false', 1);
        assert.deepEqual(await tours(3), ['1', 'skip1', '2']);
        assert.ok(!(await look(page)).card, 'still no card');
      }
      await ctx.close();
    }

    console.log('a browser that has done the tour starts as before');
    for (const setup of [SETUPS[0], SETUPS[6]]) {
      const { ctx, page, errors, tours } = await open(setup, true);
      const city = page.locator('#places [data-first]');
      assert.equal((await city.textContent()).trim(), 'Berlin');
      await (setup.touch ? city.tap() : city.click());
      await page.waitForFunction(() => window.game?.world && document.body.dataset.screen === 'play');
      await page.waitForFunction(() => window.game.landed);
      const s = await look(page);
      assert.ok(!s.card && !s.ring && !s.highlight && !s.inCar, 'on foot beside the car, no card, no ring, no highlight');
      if (setup.touch) assert.ok(s.act, 'the Get in button is there');
      assert.deepEqual(await tours(0), []);
      assert.deepEqual(errors, []);
      await ctx.close();
    }
  }
  console.log('ok');
} finally {
  await browser?.close();
  await server.close();
}
