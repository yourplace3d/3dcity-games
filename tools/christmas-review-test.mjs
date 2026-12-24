// What the review of Christmas, snow and the Christmas trophy found (8 December 2026), played in a browser on
// real map tiles, each as it should be now; on the code before the review each check fails:
//  - the firs have their own snow: not the round crowns' shader program, whose line left them green
//  - a Christmas wish's link whose run cannot begin (`?try=nochristmas`: as from 27 December) is a visit as usual
//    under the wish's greeting: no tree promised, the way of playing chosen, the story's tab, and the link gone from
//    the address
//  - a city played after a Where am I? round left unguessed has its parks white; so has a city once its name is out
//  - Rio has its Christmas run and its snow, as everywhere on Earth (the owner's word: no difference is made; from
//    the evening of 9 December 2026 south of 35° too, where the review had left it without)
//  - a Christmas wish's link is counted as made (`xmas-made`) without an address too
//  - the trees at homes stand in the next square's metres as soon as it is in
// The page's counting is let on (a host name of its own, `game.test`), and every request to *.supabase.co is
// answered here with 503: nothing reaches the service. SHOTS=<folder> keeps a picture of a fir in the snow.
// node tools/christmas-review-test.mjs [names…]   (all when none given)
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { createServer } from 'vite';
const { chromium } = createRequire(import.meta.url)('playwright');
const SHOTS = process.env.SHOTS || '';
const want = process.argv.slice(2);
const on = (n) => !want.length || want.includes(n);

const server = await createServer({ server: { host: '127.0.0.1', port: 0, allowedHosts: ['game.test'] }, logLevel: 'error' });
await server.listen();
let browser;
try {
  const port = server.httpServer.address().port;
  const base = `http://game.test:${port}/`;
  browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--host-resolver-rules=MAP game.test 127.0.0.1'] });
  const { packGuess } = await server.ssrLoadModule('/src/guess.ts');
  const errors = [];
  const today = new Date();
  const ymd = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  const quiet = {
    '3da-mode': 'run',
    '3da-coached': '1',
    '3da-pointsnote': '1',
    '3da-rentnotes': '9',
    '3da-events': JSON.stringify({ v: 1, open: [], last: ymd, first: 'before', renovated: {}, disputed: {}, settled: 0, lower: {}, moved: {}, glad: [] }),
  };
  const NUREMBERG = '#49.45210,11.07670';

  async function newPage({ counting = false } = {}) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    page.setDefaultTimeout(90000);
    page.counts = [];
    page.on('pageerror', (e) => errors.push(e.message));
    // Never write test saves or counts to the live service.
    await page.route('**/*.supabase.co/**', (route) => {
      const body = route.request().postData();
      if (body) page.counts.push(body);
      return route.fulfill({ status: 503, json: { message: 'Offline for this test' } });
    });
    // the page counts nothing for a browser driven by a script (`linkCount.ts`): here it may, to see what it sends
    if (counting) await page.addInitScript(() => Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false }));
    return page;
  }
  const seed = (page, s) =>
    page.evaluate((s) => {
      localStorage.clear();
      for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v);
    }, s);
  const playing = (page) => page.waitForFunction(() => (window.game?.world && document.body.dataset.screen === 'play') || document.querySelector('#status').classList.contains('error'), null, { timeout: 180000 });
  const landed = (page) => page.waitForFunction(() => window.game?.landed, null, { timeout: 180000 });

  if (on('firs')) {
    console.log('The firs in the snow: a shader program of their own, with their own line');
    const page = await newPage();
    await page.goto(`${base}?try=classic`);
    await seed(page, quiet);
    await page.goto(`${base}?try=classic,christmas&n=${Math.random()}${NUREMBERG}`);
    await playing(page);
    await landed(page);
    await page.waitForTimeout(3000);
    const r = await page.evaluate(() => {
      const gl = game.renderer.getContext();
      const seen = {};
      game.scene.traverse((o) => {
        if (!o.isInstancedMesh) return;
        const kind = o.geometry.type === 'ConeGeometry' ? 'fir' : o.geometry.type === 'DodecahedronGeometry' ? 'crown' : null;
        const p = kind && game.renderer.properties.get(o.material).currentProgram;
        if (!p || seen[kind]) return;
        const line = gl.getShaderSource(p.fragmentShader).match(/uSnow \* smoothstep\(([\d.]+), ([\d.]+), vSnowUp\)/);
        const m = new o.matrixWorld.constructor();
        o.getMatrixAt(0, m);
        seen[kind] = { program: p.id, line: line ? `${line[1]}..${line[2]}` : null, at: [m.elements[12], -m.elements[14]] };
      });
      return seen;
    });
    console.log(`  crowns: program ${r.crown?.program}, ${r.crown?.line}; firs: program ${r.fir?.program}, ${r.fir?.line}`);
    assert.ok(r.crown && r.fir, 'round crowns and firs drawn in Nuremberg');
    assert.notEqual(r.fir.program, r.crown.program, 'not one program');
    assert.equal(r.crown.line, '0.30..0.90');
    assert.equal(r.fir.line, '0.00..0.35');
    if (SHOTS) {
      await page.evaluate((at) => (game.director = () => ({ x: at[0], y: at[1], h: 22, yaw: Math.PI / 2, tilt: 0 })), r.fir.at);
      await page.waitForTimeout(5000);
      await page.screenshot({ path: `${SHOTS}/fir-in-snow.png` });
    }
    await page.close();
  }

  if (on('late-wish')) {
    console.log('A Christmas wish opened when its run cannot begin: the visit as usual');
    const page = await newPage();
    await page.goto(`${base}?try=classic`);
    await seed(page, quiet);
    await page.goto(`${base}?xmas=Anna&from=Adam&try=classic,nochristmas&n=${Math.random()}${NUREMBERG}`);
    await playing(page);
    await page.waitForTimeout(1500);
    const r = await page.evaluate(() => ({ line: document.querySelector('#arrive-line').textContent, address: location.search, run: !game.run.over, xmas: game.xmas, load: !!game.load }));
    console.log(`  "${r.line}"; the address ${r.address}`);
    // the wish's greeting all the same, saying why no tree is on a car
    assert.equal(r.line, 'Merry Christmas, Anna! Adam sent you a tree: it waited until 26 December', 'the greeting, and no tree promised');
    assert.deepEqual([r.xmas, r.load], [null, false], 'no Christmas run, no tree on a car');
    assert.ok(!r.address.includes('xmas='), 'the link is gone from the address');
    assert.ok(r.run, 'a run of three, as chosen');
    await page.locator('#btn-menu').click();
    assert.equal(await page.locator('#tab-story').isHidden(), false, 'the story is not kept quiet');
    await page.close();
  }

  // a round of Where am I? in Berlin, sent by a friend
  const round = packGuess({ name: 'Test', points: 900, seconds: 25, wrong: 0, round: { city: 'Berlin', at: { lat: 52.52, lon: 13.405 }, options: ['Berlin', 'Hamburg', 'Paris', 'London'] } });
  if (on('guess')) {
    console.log('Where am I? at Christmas: no snow while the city is guessed, and its parks white once its name is out');
    const page = await newPage();
    await page.goto(`${base}?try=classic`);
    await seed(page, quiet);
    await page.goto(`${base}?try=classic,christmas&g=${round}`);
    await playing(page);
    await landed(page);
    assert.deepEqual(await page.evaluate(() => [game.world.model.overlay.snow, !!game.snowfall?.points.visible]), [false, false], 'no snow while guessed');
    await page.locator('#btn-guess').click();
    await page.getByRole('button', { name: 'Berlin', exact: true }).click();
    await page.locator('#btn-guess-stay').click();
    await page.waitForFunction(() => game.world.model.overlay.snow && game.snowfall?.points.visible, null, { timeout: 30000 });
    console.log('  Berlin, its name out: snow falls and the parks are white');
    await page.close();

    console.log('A round left unguessed, then Nuremberg: its parks white');
    const page2 = await newPage();
    await page2.goto(`${base}?try=classic`);
    await seed(page2, quiet);
    await page2.goto(`${base}?try=classic,christmas&g=${round}`);
    await playing(page2);
    await page2.locator('#btn-menu').click();
    await page2.locator('#btn-city').click();
    await page2.locator('#mode-run').click();
    await page2.locator('#q').fill('Nuremberg');
    await page2.locator('#q').press('Enter');
    await page2.waitForFunction(() => window.game?.world && Math.abs(game.world.proj.toLngLat(0, 0).lat - 49.45) < 0.2 && document.body.dataset.screen === 'play', null, { timeout: 180000 });
    await landed(page2);
    assert.deepEqual(await page2.evaluate(() => [game.world.model.overlay.snow, !!game.snowfall?.points.visible]), [true, true], 'snow lies and falls');
    console.log('  Nuremberg: snow lies and falls');
    await page2.close();
  }

  if (on('anywhere')) {
    // the owner, 9 December 2026: "That's the fun of it … it's just snowing everywhere. No difference", and of a
    // clip: "ever wanted to see snowfall in Rio?" Copacabana, on Avenida Atlântica by the beach
    console.log('Rio at Christmas: the Christmas run, and snow as everywhere');
    const page = await newPage();
    await page.goto(`${base}?try=classic`);
    await seed(page, quiet);
    await page.goto(`${base}?try=classic,christmas&n=${Math.random()}#-22.97110,-43.18220`);
    await playing(page);
    await landed(page);
    const r = await page.evaluate(() => ({ run: !!game.xmas, ground: game.world.model.overlay.snow, flakes: !!game.snowfall?.points.visible }));
    console.log(`  ${JSON.stringify(r)}`);
    assert.deepEqual(r, { run: true, ground: true, flakes: true });
    await page.close();
  }

  if (on('wish-count')) {
    console.log('A Christmas wish counted as made, without an address and with one');
    const page = await newPage({ counting: true });
    await page.goto(`${base}?try=classic`);
    await seed(page, quiet);
    await page.goto(`${base}?wish=christmas&try=classic,christmas&n=${Math.random()}${NUREMBERG}`);
    await playing(page);
    await page.waitForTimeout(1500);
    const made = async (address) => {
      page.counts.length = 0;
      await page.locator('#maker-name').fill('Anna');
      await page.locator('#maker-from').fill('Adam');
      await page.locator('#maker-address').fill(address);
      await page.locator('#btn-maker-make').click();
      await page.waitForFunction(() => !document.querySelector('#maker-done').hidden);
      await page.waitForTimeout(1000);
      return page.counts.filter((b) => b.includes('-made'));
    };
    assert.deepEqual(await made(''), ['{"kind":"invite","detail":"xmas-made"}'], 'without an address');
    assert.deepEqual(await made('Nuremberg'), ['{"kind":"invite","detail":"xmas-made"}'], 'with one');
    console.log('  counted both times');
    await page.close();
  }

  if (on('next-square')) {
    console.log('The next square in: the trees at homes stand in its metres at once');
    const page = await newPage();
    await page.goto(`${base}?try=classic`);
    // a tree kept from before, 60 m north of the start
    const tree = { lat: 49.4521 + 60 / 111320, lon: 11.0767 };
    await seed(page, { ...quiet, '3da-xmas': JSON.stringify({ trees: [{ ...tree, until: '2999-01-06' }] }) });
    await page.goto(`${base}?try=classic,christmas&n=${Math.random()}${NUREMBERG}`);
    await playing(page);
    await landed(page);
    assert.equal(await page.evaluate(() => game.treeMeshes.length), 1, 'the tree stands');
    await page.evaluate((t) => {
      const orig = game.onSquare;
      window.__atSwap = null;
      game.onSquare = (s) => {
        orig(s);
        if (s !== 'ready' || window.__atSwap) return;
        // the moment the next square is in, before a frame: where each tree's mesh is, against where its tree is
        const [x, y] = game.world.proj.toLocal(t.lon, t.lat);
        const inSquare = Math.abs(x) <= game.world.half && Math.abs(y) <= game.world.half;
        window.__atSwap = { putUp: game.treesIn === game.world, off: game.treeMeshes.map((m) => Math.hypot(m.position.x - x, -m.position.z - y)), inSquare };
      };
      // on foot, 560 m from the square's middle on the side the start is (the next square loads past 450 m), so
      // that the next square's middle is 750 m that way and the tree in it
      const [px, py] = game.pos();
      Object.assign(game.me, { x: px < 0 ? -560 : 560, y: py, vx: 0, vy: 0 });
    }, tree);
    await page.waitForFunction(() => window.__atSwap, null, { timeout: 180000 });
    const r = await page.evaluate(() => window.__atSwap);
    console.log(`  put up in the new square: ${r.putUp}; ${r.off.map((d) => `${d.toFixed(1)} m`).join(', ') || 'none'} off where the tree is`);
    assert.ok(r.inSquare, 'the tree in the next square');
    assert.ok(r.putUp, 'put up in the new square');
    assert.equal(r.off.length, 1);
    assert.ok(r.off[0] < 1, 'where the tree is');
    await page.close();
  }

  assert.deepEqual(errors, [], 'no page errors');
  console.log('All good.');
} finally {
  await browser?.close();
  await server.close();
}
