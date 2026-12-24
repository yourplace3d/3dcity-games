// Christmas played in a browser, on real map tiles (Nuremberg). A player with no home there: the visit begins with
// a Christmas run to a family, the tree already on the car they start beside; in it, the tree rides home with
// O Tannenbaum on the radio, then stands lit at the home; a present on the roof; the car in Santa's sleigh, two
// reindeer in front, with Jingle Bells. The run ends with "Merry Christmas!" and "Send Merry Christmas to…", a
// wish whose link starts a friend beside a car with a tree, as a run's link starts them on the same run. Then a
// player with a flat in the town, who plays open jobs: the visit begins with the Christmas run all the same, to
// their own flat. And a first visit ever: the Christmas run pays as a run of three, and the first flat is offered
// after it. The player is moved by hand: the test browser runs too slowly to drive. `?try=christmas` makes
// any day Christmas. SHOTS=<folder> keeps a screenshot of each step, and close ones of each load from above.
// node tools/christmas-test.mjs
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { createServer } from 'vite';
const { chromium } = createRequire(import.meta.url)('playwright');
const SHOTS = process.env.SHOTS || '';
const server = await createServer({ server: { host: '127.0.0.1', port: 0 }, logLevel: 'error' });
await server.listen();
let browser;
try {
  // HTTPS_PROXY, where the map tiles are reached through one
  browser = await chromium.launch({ ...(process.env.HTTPS_PROXY ? { proxy: { server: process.env.HTTPS_PROXY, bypass: '127.0.0.1,localhost' } } : {}), args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const base = server.resolvedUrls.local[0];
  const { readChallenge } = await server.ssrLoadModule('/src/challenge.ts');
  const { packHomes } = await server.ssrLoadModule('/src/game/homes.ts');
  const errors = [];

  async function newPage() {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    page.setDefaultTimeout(60000);
    page.on('pageerror', (e) => errors.push(e.message));
    // Never write test saves to the live service.
    await page.route('**/*.supabase.co/**', (route) => route.fulfill({ status: 503, json: { message: 'Offline for this test' } }));
    // Every line the game shows, kept as it appears: a line is on screen for 3.3 s of the clock, and while the next
    // part of town loads this browser may draw no frame for longer, so a line looked for on screen alone was missed.
    await page.addInitScript(() => {
      window.__lines = [];
      new MutationObserver((changes) => {
        for (const c of changes) for (const n of c.addedNodes) if (n.nodeType === 1 && n.parentElement?.id === 'toasts') window.__lines.push(n.textContent);
      }).observe(document, { childList: true, subtree: true });
    });
    return page;
  }
  const shot = async (page, name) => {
    if (!SHOTS) return;
    await page.screenshot({ path: `${SHOTS}/${name}.png` });
    console.log(`  ${name}`);
  };
  /** a line from the game with `part` in it, shown since it was last looked for (once each), or soon; its text */
  const line = async (page, part) => {
    const h = await page.waitForFunction(
      (p) => {
        const i = window.__lines.findIndex((t) => t.includes(p));
        return i < 0 ? null : window.__lines.splice(i, 1)[0];
      },
      part,
      { timeout: 60000 },
    );
    return h.jsonValue();
  };
  const playing = (page) => page.waitForFunction(() => (window.game?.world && document.body.dataset.screen === 'play') || document.querySelector('#status').classList.contains('error'), null, { timeout: 120000 });
  /** into the parked car nearest the player */
  const getIn = (page) =>
    page.evaluate(() => {
      const [px, py] = game.pos();
      const c = game.cars.filter((o) => o.driver === 'none' && o.kind === 'sedan').sort((a, b) => Math.hypot(a.x - px, a.y - py) - Math.hypot(b.x - px, b.y - py))[0];
      game.me.x = c.x + Math.cos(c.th + Math.PI / 2) * 2.2;
      game.me.y = c.y + Math.sin(c.th + Math.PI / 2) * 2.2;
      game.action();
      return !!game.car;
    });
  /**
   * The car stood by hand on a ring, the next package's or the drop-off's, until it is taken there. Put far, the
   * car makes the next part of town load, and the town's metres move under it: it is stood there again.
   */
  const driveTo = async (page, which) => {
    for (let k = 0; k < 40; k++) {
      const done = await page.evaluate((w) => {
        const m = w === 'drop' ? game.job?.to : game.pickups[0];
        if (!m || (w === 'pickup' && game.job)) return true;
        const [x, y] = game.local(m);
        Object.assign(game.car ?? game.me, { x, y, vx: 0, vy: 0 });
        return false;
      }, which);
      if (done) return;
      await page.waitForTimeout(1000);
    }
    throw new Error(`never got to the ${which}`);
  };
  /** the load on board gets all the time it needs: pictures in the slow test browser take minutes */
  const noHurry = (page) => page.evaluate(() => game.job && (game.job.left = 900));
  /** a picture from straight above, close (`Game.director`): over the player, or over a spot (metres east, north) */
  const closeUp = async (page, name, h = 18, at = null) => {
    if (!SHOTS) return;
    await page.evaluate(([h, at]) => {
      game.director = () => {
        const [x, y] = at ?? game.pos();
        return { x, y, h, yaw: 0, tilt: 0 };
      };
    }, [h, at]);
    await page.waitForTimeout(4000);
    await shot(page, name);
    await page.evaluate(() => (game.director = null));
  };
  /** the next part of town loaded and the camera down again, for a picture */
  const settled = (page) => page.waitForFunction(() => document.querySelector('#next').hidden, null, { timeout: 120000 }).then(() => page.waitForTimeout(4000));
  const stored = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('3da-xmas') ?? 'null'));
  const seed = (page, s) =>
    page.evaluate((s) => {
      localStorage.clear();
      for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v);
    }, s);
  const today = new Date();
  const ymd = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  const quiet = {
    '3da-mode': 'run',
    '3da-coached': '1',
    '3da-pointsnote': '1',
    '3da-rentnotes': '9',
    '3da-events': JSON.stringify({ v: 1, open: [], last: ymd, first: 'before', renovated: {}, disputed: {}, settled: 0, lower: {}, moved: {}, glad: [] }),
  };

  // ---------------------------------------------------------------- a player with no home here
  console.log('A player with no home in Nuremberg: the visit begins with a Christmas run, the tree on the car beside them');
  let page = await newPage();
  await page.goto(`${base}?try=classic`);
  await seed(page, { ...quiet, 'drive-it-3d': JSON.stringify({ cash: 120, delivered: 5 }) });
  await page.goto(`${base}?try=classic,christmas&n=${Math.random()}#Nuremberg`);
  await playing(page);
  assert.equal(await page.locator('body').getAttribute('data-screen'), 'play', await page.locator('#status').textContent());
  const where = await page.evaluate(() => game.xmas?.where);
  assert.match(where ?? '', /^a family/, `the run goes to a family: ${where}`);
  console.log('  to', where);
  assert.deepEqual(await page.evaluate(() => game.xmas), { where, onCar: true });
  const arrive = await page.locator('#arrive-line').textContent();
  assert.equal(arrive, `Christmas: the tree is on your car. Bring it to ${where}`);
  // the tree on the roof of the car the player starts beside, before they are in it
  assert.equal(await page.evaluate(() => !game.job && game.load?.gift === 'tree' && game.load.mesh.parent === game.startCar.mesh), true, 'the tree on the start car');
  assert.equal(await line(page, 'Christmas tree on its roof'), 'The car beside you has a Christmas tree on its roof: press E to get in');
  // snow in Nuremberg at Christmas (`snow.ts`): white on the parks and lawns, and, once the camera is down, falling
  await page.waitForFunction(() => game.landed);
  assert.deepEqual(await page.evaluate(() => [game.world.model.overlay.snow, !!game.snowfall?.points.visible]), [true, true], 'snow lies and falls');
  const legs = await page.evaluate(() => game.set.legs.map((l) => ({ gift: l.gift, to: l.to, from: game.local({ at: l.from }), home: game.local({ at: l.to }) })));
  assert.deepEqual(legs.map((l) => l.gift), ['tree', 'gifts', 'sled']);
  assert.ok(legs.every((l) => l.to.lat === legs[0].to.lat && l.to.lon === legs[0].to.lon), 'all three to one home');
  for (const [i, l] of legs.entries()) {
    const d = Math.hypot(l.from[0] - l.home[0], l.from[1] - l.home[1]);
    console.log(`  ${l.gift}: ${Math.round(d)} m from the home as the crow flies`);
    // a place of its kind a little nearer or further than a street would be (`planGifts`), as a run's drop-offs at
    // places are; the tree from the car, the family's home as far off as a run's first delivery, to its street
    assert.ok(d > [250, 350, 450][i] * 0.8 - 1 && d < [550, 700, 850][i] * 1.2 + 1, `${l.gift} as far as a run's delivery ${i + 1}`);
  }
  assert.ok(await page.evaluate(() => Math.hypot(game.startCar.x - game.local({ at: game.set.legs[0].from })[0], game.startCar.y - game.local({ at: game.set.legs[0].from })[1]) < 1), 'the tree’s leg begins at the start car');
  await settled(page);
  await shot(page, '01-tree-on-the-car-at-the-start');
  await closeUp(page, '01b-tree-on-the-car-at-the-start-close', 16, await page.evaluate(() => [game.startCar.x, game.startCar.y]));

  console.log('Into the car: the tree on board at once, O Tannenbaum on the radio');
  assert.ok(await getIn(page), 'in a car');
  await page.waitForFunction(() => game.job?.gift === 'tree');
  await noHurry(page);
  assert.equal(await line(page, 'The tree is on the roof'), `The tree is on the roof: bring it to ${where}`);
  await page.waitForFunction(() => !document.querySelector('#job').hidden && document.querySelector('#job').textContent.startsWith('Christmas tree'));
  assert.equal(await page.evaluate(() => game.load?.gift === 'tree' && game.load.mesh.parent === game.car.mesh), true, 'the tree lies on the car');
  await page.waitForFunction(() => !document.querySelector('#song-bar').hidden);
  assert.equal(await page.locator('#song-bar').textContent(), '♪ O Christmas Tree');
  await settled(page);
  await shot(page, '02-tree-on-the-roof');
  await closeUp(page, '02b-tree-on-the-roof-close');

  console.log('Home: the tree stands, lit, until 6 January');
  await driveTo(page, 'drop');
  await page.waitForFunction(() => !game.job);
  assert.match(await line(page, 'The tree is up'), /^The tree is up, lit until 6 January \(1\/3\)  \+\$\d+/);
  assert.equal(await page.evaluate(() => game.treeMeshes.length), 1, 'one tree standing');
  assert.equal(await page.evaluate(() => !game.load), true, 'off the roof');
  const kept = await stored(page);
  assert.equal(kept.trees.length, 1);
  assert.match(kept.trees[0].until, /^\d{4}-01-06$/);
  await page.waitForFunction(() => document.querySelector('#song-bar').hidden);
  const treeOff = await page.evaluate(() => {
    const t = game.treeMeshes[0].position;
    const [hx, hy] = game.local({ at: game.set.legs[0].to });
    return Math.hypot(t.x - hx, -t.z - hy);
  });
  console.log(`  the tree stands ${treeOff.toFixed(1)} m from the home's ring`);
  assert.ok(treeOff < 60, 'by the home');
  // off the street cars drive on, where the home has room for it (`treeNear`)
  const clear = await page.evaluate(() => {
    const m = game.treeMeshes[0].position;
    const n = game.world.roads.nearest(m.x, -m.z, 25, 'traffic');
    return n ? n.d - game.world.roads.lines[n.line].w / 2 : 99;
  });
  console.log(`  its trunk ${clear.toFixed(1)} m from the edge of the street`);
  await settled(page);
  await shot(page, '03-tree-at-the-home');
  const treeAt = await page.evaluate(() => [game.treeMeshes[0].position.x, -game.treeMeshes[0].position.z]);
  await closeUp(page, '03b-tree-at-the-home-close', 24, treeAt);

  console.log('The presents: one on the roof');
  await page.waitForFunction(() => game.pickups.length === 1);
  await driveTo(page, 'pickup');
  await page.waitForFunction(() => game.job?.gift === 'gifts');
  await noHurry(page);
  assert.equal(await line(page, 'The presents are on board'), `The presents are on board, the biggest on the roof: bring them to ${where}`);
  assert.equal(await page.evaluate(() => game.load?.gift === 'gifts' && game.load.mesh.parent === game.car.mesh), true, 'a present on the car');
  await settled(page);
  await closeUp(page, '04a-present-on-the-roof-close');
  await driveTo(page, 'drop');
  await page.waitForFunction(() => !game.job);
  assert.match(await line(page, 'under the tree'), /^The presents are under the tree \(2\/3\)/);
  console.log('Santa’s sled: the car in his sleigh, two reindeer in front, Jingle Bells');
  await page.waitForFunction(() => game.pickups.length === 1);
  await driveTo(page, 'pickup');
  await page.waitForFunction(() => game.job?.gift === 'sled');
  await noHurry(page);
  assert.equal(await line(page, 'Santa’s sled, found!'), `Santa’s sled, found! Your car is in it now: drive it to ${where}`);
  assert.equal(await page.evaluate(() => game.load?.gift === 'sled' && game.load.mesh.parent === game.car.mesh && game.load.mesh.userData.deer.legs.length === 8), true, 'the car in the sleigh, two reindeer');
  await page.waitForFunction(() => !document.querySelector('#song-bar').hidden && document.querySelector('#song-bar').textContent === '♪ Jingle Bells');
  await settled(page);
  await closeUp(page, '04b-sleigh-close', 24);
  await shot(page, '04c-sleigh');
  await driveTo(page, 'drop');
  await page.waitForFunction(() => !game.job);
  assert.match(await line(page, 'just in time'), /^Santa’s sled is home, just in time \(3\/3\)/);
  assert.equal(await page.evaluate(() => !game.load), true, 'out of the sleigh');

  console.log('Merry Christmas: the result, a Christmas wish to send, and a link that keeps the run');
  await page.waitForFunction(() => !document.querySelector('#result').hidden, null, { timeout: 60000 });
  assert.equal(await page.locator('#result-title').textContent(), 'Merry Christmas!');
  assert.equal(await page.locator('#btn-xmas-wish').isVisible(), true, 'Send Merry Christmas to… on the result');
  assert.equal(await page.locator('#btn-xmas-wish').textContent(), 'Send Merry Christmas to…');
  await shot(page, '05-result');
  await page.locator('#btn-xmas-wish').click();
  await page.waitForFunction(() => !document.querySelector('#maker').hidden && document.querySelector('#maker-form').dataset.kind === 'xmas');
  assert.equal(await page.locator('#result').isHidden(), true, 'the card over the result');
  assert.equal(await page.locator('#maker-form h2:visible').textContent(), 'Merry Christmas');
  await page.locator('#maker-name').fill('Anna');
  await page.locator('#maker-from').fill('Adam');
  await page.locator('#btn-maker-make').click();
  await page.waitForFunction(() => !document.querySelector('#maker-done').hidden);
  assert.equal(await page.locator('#maker-status').textContent(), 'No address: they start where you are.');
  const wish = await page.locator('#maker-link').inputValue();
  assert.match(wish, /\?xmas=Anna&from=Adam#\d+\.\d{5},\d+\.\d{5}$/);
  await shot(page, '05b-christmas-wish');
  await page.locator('#btn-maker-back').click();
  await page.waitForFunction(() => document.querySelector('#maker').hidden && !document.querySelector('#result').hidden);
  await page.locator('#btn-challenge').click();
  await page.waitForFunction(() => document.querySelector('#challenge-link').value.includes('?c='));
  const link = await page.locator('#challenge-link').inputValue();
  const sent = readChallenge(new URL(link).searchParams.get('c'));
  assert.deepEqual(sent.course.legs.map((l) => l.gift), ['tree', 'gifts', 'sled']);
  assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('3da-xmas')).trees.length), 1, 'still one tree');
  await page.close();

  console.log('A friend opens the link: the same run, the tree on their roof too');
  page = await newPage();
  await page.goto(`${base}?try=classic`);
  await seed(page, { '3da-coached': '1' });
  // (`?try=christmas`, as everywhere in this test: out of season a friend's Christmas run is a plain one, below)
  const friends = link.replace(/^https?:\/\/[^/]+\/(?:3dcity-games\/)?/, base);
  assert.ok(friends.includes('?c='), friends);
  await page.goto(friends.replace('?c=', '?try=classic,christmas&c='));
  await playing(page);
  const theirs = await page.evaluate(() => game.xmas);
  assert.equal(theirs.where, '');
  console.log(`  the tree ${theirs.onCar ? 'on the car they start beside, as the sender’s' : 'in a ring where the sender’s car stood'}`);
  await page.waitForFunction(() => game.pickups.length === 1);
  const first = await page.evaluate(() => game.pickups[0].at);
  assert.ok(Math.abs(first.lat - sent.course.legs[0].from.lat) < 1e-4 && Math.abs(first.lon - sent.course.legs[0].from.lon) < 1e-4, 'where the tree waited for the sender');
  assert.ok(await getIn(page), 'in a car');
  if (!theirs.onCar) await driveTo(page, 'pickup');
  await page.waitForFunction(() => game.job?.gift === 'tree');
  await noHurry(page);
  assert.equal(await line(page, 'The tree is on the roof'), 'The tree is on the roof: bring it to the yellow ring');
  await page.close();

  console.log('The same link out of season (?try=nochristmas): a run of three from the same places, no tree');
  page = await newPage();
  await page.goto(`${base}?try=classic`);
  await seed(page, { '3da-coached': '1' });
  await page.goto(friends.replace('?c=', '?try=classic,nochristmas&c='));
  await playing(page);
  assert.equal(await page.evaluate(() => game.xmas), null);
  assert.deepEqual(await page.evaluate(() => game.set.legs.map((l) => l.gift ?? null)), [null, null, null], 'plain deliveries');
  // the first package lies where the tree's car stood for the sender, which is where the friend starts: beside it
  // they have it at once, as the tree was theirs from the start; a step off, it waits in its ring
  await page.waitForFunction(() => game.job || game.pickups.length === 1);
  if (!(await page.evaluate(() => !!game.job))) {
    const plainFirst = await page.evaluate(() => game.pickups[0].at);
    assert.ok(Math.abs(plainFirst.lat - sent.course.legs[0].from.lat) < 1e-4 && Math.abs(plainFirst.lon - sent.course.legs[0].from.lon) < 1e-4, 'the first package where the tree waited');
    assert.ok(await getIn(page), 'in a car');
    await driveTo(page, 'pickup');
    await page.waitForFunction(() => game.job);
  }
  const plainJob = await page.evaluate(() => ({ gift: game.job.gift ?? null, to: game.job.to.at, load: !!game.load }));
  assert.equal(plainJob.gift, null, 'a package, not the tree');
  assert.ok(Math.abs(plainJob.to.lat - sent.course.legs[0].to.lat) < 1e-4 && Math.abs(plainJob.to.lon - sent.course.legs[0].to.lon) < 1e-4, 'to where the tree went');
  assert.equal(plainJob.load, false, 'no tree on a car, nor on a shoulder');
  assert.equal(await page.evaluate(() => game.treeMeshes.length), 0, 'and none stands at a home');
  await page.close();

  // ---------------------------------------------------------------- a Christmas wish, opened
  console.log('Anna opens the wish: a tree on the car beside her, to a family where Adam is');
  page = await newPage();
  await page.goto(`${base}?try=classic`);
  await seed(page, { '3da-coached': '1', '3da-mode': 'jobs' });
  // `try=christmas`: the wish works on any day the test is run
  await page.goto(wish.replace(/^https?:\/\/[^/]+\/(?:3dcity-games\/)?/, base).replace('?', '?try=classic,christmas&'));
  await playing(page);
  assert.equal(await page.locator('#arrive-line').textContent(), 'Merry Christmas, Anna! Adam sent you a tree: it’s on the car beside you');
  const annas = await page.evaluate(() => game.xmas);
  assert.equal(annas.onCar, true);
  assert.match(annas.where, /^a family/);
  assert.equal(new URL(page.url()).searchParams.has('xmas'), false, 'played once: the link leaves the address');
  assert.ok(await getIn(page), 'in a car');
  await page.waitForFunction(() => game.job?.gift === 'tree');
  assert.equal(await line(page, 'The tree is on the roof'), `The tree is on the roof: bring it to ${annas.where}`);
  // a wish to someone's own address: the run goes home there
  const lot = await page.evaluate(() => {
    const [px, py] = game.pos();
    const l = game.world.lots.find((o) => Math.hypot(o.x - px, o.y - py) > 280 && Math.hypot(o.x - px, o.y - py) < 500);
    return game.world.proj.toLngLat(l.x, l.y);
  });
  await page.close();
  console.log('A wish with an address: put down a little way off, and the tree goes to that home');
  page = await newPage();
  await page.goto(`${base}?try=classic`);
  await seed(page, { '3da-coached': '1' });
  await page.goto(`${base}?xmas=Anna&from=Adam&home=1&try=classic,christmas#${lot.lat.toFixed(5)},${lot.lon.toFixed(5)}`);
  await playing(page);
  assert.deepEqual(await page.evaluate(() => game.xmas), { where: 'your home', onCar: true });
  // put down a little way off, as a party's guest is: the tree's way home by road as long as a run's first delivery
  const homeWay = await page.evaluate(() => {
    const [fx, fy] = game.local({ at: game.set.legs[0].from });
    const [tx, ty] = game.local({ at: game.set.legs[0].to });
    const f = game.world.roads.field(tx, ty);
    return Math.round(game.world.roads.route(f, fx, fy).metres);
  });
  console.log(`  put down ${homeWay} m from that home by road`);
  assert.ok(homeWay >= 150 && homeWay <= 1100, `a run's first delivery away: ${homeWay} m`);
  await page.close();

  // ---------------------------------------------------------------- the wish's card from the game's address
  // `?wish=christmas` opens the card before the place in the address has loaded: a wish with no address said
  // "Write the address first" (live on 8 December); now it starts the friend where the player is once there is a place
  console.log('The wish card from the game’s address: no address needed once a place is played; none yet, and it says so');
  page = await newPage();
  await page.goto(`${base}?try=classic`);
  await seed(page, { '3da-coached': '1' });
  await page.goto(`${base}?wish=christmas&try=classic,christmas#49.45570,11.07340`);
  await page.waitForFunction(() => !document.querySelector('#maker').hidden && document.querySelector('#maker-form').dataset.kind === 'xmas');
  await playing(page);
  await page.locator('#maker-name').fill('Anna');
  await page.locator('#maker-from').fill('Ben');
  await page.locator('#btn-maker-make').click();
  await page.waitForFunction(() => !document.querySelector('#maker-done').hidden);
  assert.equal(await page.locator('#maker-status').textContent(), 'No address: they start where you are.');
  assert.match(await page.locator('#maker-link').inputValue(), /\?xmas=Anna&from=Ben#49\.45\d{3},11\.07\d{3}$/);
  await page.close();
  page = await newPage();
  await page.goto(`${base}?try=classic`);
  await seed(page, { '3da-coached': '1' });
  await page.goto(`${base}?wish=christmas&try=classic,christmas`);
  await page.waitForFunction(() => !document.querySelector('#maker').hidden && document.querySelector('#maker-form').dataset.kind === 'xmas');
  await page.locator('#maker-name').fill('Anna');
  await page.locator('#btn-maker-make').click();
  await page.waitForFunction(() => document.querySelector('#maker-status').textContent.startsWith('Write their address'));
  assert.equal(await page.locator('#maker-done').isHidden(), true, 'no link without a place');
  await page.close();

  // ---------------------------------------------------------------- a first visit ever
  // the owner, 8 December: "it shouldn't work differently than the normal three runs or first players will have no
  // money to start after the three runs": a new player's Christmas run pays as a run of three, and the first flat
  // is offered after it, as after a run of three
  console.log('A first visit ever: the Christmas run pays as a run of three does, and the first flat comes after it');
  page = await newPage();
  await page.goto(`${base}?try=classic`);
  await page.evaluate(() => localStorage.clear());
  await page.goto(`${base}?try=classic,christmas&n=${Math.random()}#Nuremberg`);
  await playing(page);
  // the tour's cards are read, not played: skipped, as in tools/story-test.mjs
  await page.locator('#coach-skip').click({ timeout: 60000 }).catch(() => undefined);
  assert.deepEqual(await page.evaluate(() => [game.cash, game.delivered]), [0, 0], 'nothing yet');
  assert.equal(await page.evaluate(() => game.xmas?.onCar), true, 'the tree on the car beside them');
  assert.ok(await getIn(page), 'in a car');
  const firstPaid = [];
  for (const [i, gift] of ['tree', 'gifts', 'sled'].entries()) {
    if (i) {
      await page.waitForFunction(() => game.pickups.length === 1);
      await driveTo(page, 'pickup');
    }
    await page.waitForFunction((g) => game.job?.gift === g, gift);
    // its pay by the way's length by road, as any run's delivery (`Game.terms`), before the time left on top (the
    // way measured from the course, as `take` does: the job's own `metres` is the way left, as the crow flies)
    firstPaid.push(
      await page.evaluate((n) => {
        const leg = game.set.legs[n];
        const [fx, fy] = game.local({ at: leg.from });
        const [tx, ty] = game.local({ at: leg.to });
        const f = game.world.roads.field(tx, ty);
        const r = f && game.world.roads.route(f, fx, fy);
        return { metres: r ? Math.round(r.metres) : -1, pay: Math.min(300, game.job.pay) };
      }, i),
    );
    await driveTo(page, 'drop');
    await page.waitForFunction((n) => game.delivered === n, i + 1);
  }
  const firstCash = await page.evaluate(() => game.cash);
  const before = firstPaid.reduce((a, l) => a + l.pay, 0);
  console.log(`  ${firstPaid.map((l) => `${l.metres} m: $${l.pay}`).join(', ')} before the time left ($${before}); $${firstCash} with it`);
  // the first flat costs at least $200 (`FIXER_MIN`), offered after two deliveries (`FIXER_AFTER`)
  assert.ok(before >= 200, `enough for the first flat even with no time left: $${before}`);
  assert.ok(firstCash >= before, 'the time left on top');
  await page.waitForFunction(() => !document.querySelector('#result').hidden, null, { timeout: 60000 });
  assert.equal(await page.locator('#result-title').textContent(), 'Merry Christmas!');
  assert.equal(await page.locator('#result-home b').textContent(), 'Next: your first home');
  await page.locator('#btn-close').click();
  await page.waitForFunction(() => !document.querySelector('#mission').hidden, null, { timeout: 90000 });
  assert.equal(await page.locator('#mission-title').textContent(), 'Private mission: your first home');
  console.log('  then the card: Private mission: your first home');
  await page.close();

  // ---------------------------------------------------------------- a player with a flat here
  console.log('A player with a flat in Nuremberg, who plays open jobs: the visit begins with Christmas, to their own flat');
  page = await newPage();
  await page.goto(`${base}?try=classic`);
  await seed(page, { ...quiet, '3da-mode': 'jobs' });
  const place = '#49.45210,11.07670';
  await page.goto(`${base}?try=classic&n=${Math.random()}${place}`);
  await playing(page);
  // a building of flats on a named street, a few hundred metres off, as the map has it: the player's flat
  const flat = await page.evaluate(() => {
    const [px, py] = game.pos();
    const l = game.world.lots.find((o) => o.kind === 'flats' && o.id && o.street && Math.hypot(o.x - px, o.y - py) > 200 && Math.hypot(o.x - px, o.y - py) < 450);
    const at = game.world.proj.toLngLat(l.x, l.y);
    return { id: l.id, lat: at.lat, lon: at.lon, street: l.street };
  });
  await seed(page, {
    ...quiet,
    '3da-mode': 'jobs',
    'drive-it-3d': JSON.stringify({ cash: 1000, delivered: 40 }),
    '3da-homes': packHomes({ v: 1, homes: [{ id: flat.id, lat: flat.lat, lon: flat.lon, kind: 'flat', paid: 900, rent: 216, street: flat.street, place: 'Nuremberg', at: Date.now() - 86400000 }], paidDay: ymd }),
    '3da-reno': JSON.stringify({ stage: 'done' }),
    '3da-bank': JSON.stringify({ v: 1, saved: 4 }),
    '3da-banklesson': JSON.stringify({ v: 1, stage: 'done', rent: true }),
    // a tree brought last time, at the flat
    '3da-xmas': JSON.stringify({ trees: [{ lat: flat.lat, lon: flat.lon, until: '2999-01-06' }] }),
  });
  await page.goto(`${base}?try=classic,christmas&n=${Math.random()}${place}`);
  await playing(page);
  const mine = await page.evaluate(() => game.xmas?.where);
  console.log('  to', mine);
  assert.equal(mine, `your flat on ${flat.street}`);
  assert.equal(await page.evaluate(() => game.treeMeshes.length), 1, 'last time’s tree still stands');
  assert.ok(await getIn(page), 'in a car');
  await page.waitForFunction(() => game.job?.gift === 'tree');
  await noHurry(page);
  assert.equal(await line(page, 'The tree is on the roof'), `The tree is on the roof: bring it to your flat on ${flat.street}`);
  await driveTo(page, 'drop');
  await page.waitForFunction(() => !game.job);
  await line(page, 'The tree is up');
  // the new tree is kept where it was laid out to stand, by the flat
  const laid = await page.evaluate(() => xmas.laid.tree);
  const trees = (await stored(page)).trees;
  assert.ok(trees.some((t) => Math.abs(t.lat - laid.lat) < 1e-6 && Math.abs(t.lon - laid.lon) < 1e-6), 'kept where it stands');
  const fromFlat = await page.evaluate((f) => {
    const [x, y] = game.world.proj.toLocal(f.lon, f.lat);
    const t = game.treeMeshes.map((m) => Math.hypot(m.position.x - x, -m.position.z - y)).sort((a, b) => a - b);
    return t;
  }, flat);
  console.log(`  trees standing ${fromFlat.map((d) => `${d.toFixed(0)} m`).join(', ')} from the flat's middle`);
  assert.ok(fromFlat.every((d) => d < 80), 'by the flat');
  await settled(page);
  await shot(page, '06-own-flat');
  await page.close();

  // ---------------------------------------------------------------- not Christmas
  console.log('Out of season (?try=nochristmas): a run of three packages, as always');
  page = await newPage();
  await page.goto(`${base}?try=classic`);
  await seed(page, { ...quiet });
  await page.goto(`${base}?try=classic,nochristmas&n=${Math.random()}#Nuremberg`);
  await playing(page);
  assert.equal(await page.evaluate(() => game.xmas), null);
  assert.equal(await page.locator('#arrive-line').textContent(), 'Three deliveries make a run');
  // and no snow (`snow.ts`)
  await page.waitForFunction(() => game.landed);
  assert.deepEqual(await page.evaluate(() => [game.world.model.overlay.snow, !!game.snowfall?.points.visible]), [false, false], 'no snow');
  await page.close();

  assert.deepEqual(errors, [], 'no page errors');
  console.log('All good.');
} finally {
  await browser?.close();
  await server.close();
}
