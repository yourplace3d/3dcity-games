// The garage in a browser, on real map tiles (Nuremberg, then Munich): its symbol on the maps; not for sale
// before a customer's car has been brought back to it, a job begun in its panel; the garage offered as that
// car is handed over; "Not now" and its warning; bought from its panel, and the one garage of
// its city; a car driven up is parked and kept; three spots, and the fourth car finds none; a kept car taken
// out, left somewhere and taken out again; one sold, which frees its spot; all of it still there after the
// page is loaded again; the day's fee, taken, and the cars kept in while it is not paid; and another city
// with a garage of its own to buy. The player is moved by hand: the test browser runs too slowly to drive.
// Needs Playwright (see tools/ui-test.mjs). SHOTS=<folder> keeps screenshots.
// node tools/garage-test.mjs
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
  const playing = async () => {
    await page.waitForFunction(() => (window.game?.world && window.garage && document.body.dataset.screen === 'play') || document.querySelector('#status').classList.contains('error'), null, { timeout: 120000 });
    assert.equal(await page.locator('body').getAttribute('data-screen'), 'play', await page.locator('#status').textContent());
    // the garages' symbols go up on the first step of the game
    await page.waitForFunction(() => garage.spots.length > 0 && game.world.garages.length > 0, null, { timeout: 120000 });
  };
  const kept = () => page.evaluate(() => JSON.parse(localStorage.getItem('3da-garage') ?? '{"cars":[]}').cars);
  const owned = () => page.evaluate(() => JSON.parse(localStorage.getItem('3da-garage') ?? '{}').owned ?? []);
  const said = (start) => page.waitForFunction((t) => [...document.querySelectorAll('#toasts > *')].some((e) => e.textContent.startsWith(t)), start, { timeout: 60000 });
  /** the garage's panel is up, with `rows` kept cars listed (the panel is drawn anew a step after a press): its lines and its buttons, as shown */
  const panel = async (rows) => {
    await page.waitForFunction((n) => !document.querySelector('#forsale').hidden && document.querySelector('#forsale > b')?.textContent === 'Garage' && (n === null || document.querySelectorAll('#forsale .kept').length === n), rows ?? null, { timeout: 60000 });
    return page.evaluate(() => ({
      // the lines on keeping cars: what comes before the part on the garage's own job (tools/care-test.mjs)
      lines: [...document.querySelectorAll('#forsale > p')].filter((p) => !document.querySelector('#forsale > b.part') || p.compareDocumentPosition(document.querySelector('#forsale > b.part')) & Node.DOCUMENT_POSITION_FOLLOWING).map((p) => p.textContent),
      buttons: [...document.querySelectorAll('#forsale > button:not(.care)')].map((b) => `${b.textContent}${b.disabled ? ' (off)' : ''}`),
      job: !!document.querySelector('#forsale > button.care'),
      rows: [...document.querySelectorAll('#forsale .kept')].map((r) => `${r.querySelector('span').textContent}: ${[...r.querySelectorAll('button')].map((b) => b.textContent).join(' | ')}`),
    }));
  };
  /** no garage's panel: hidden, or a building's */
  const noPanel = () => page.waitForFunction(() => document.querySelector('#forsale').hidden || document.querySelector('#forsale > b')?.textContent !== 'Garage', null, { timeout: 60000 });
  /** sit in a parked car of the street and stand it, by hand, on the garage's spot on the road: what car it is */
  const driveUp = () =>
    page.evaluate(() => {
      const spot = garage.spots[window.at];
      const taken = [...garage.out.values()];
      const car = game.cars.find((c) => c.driver === 'none' && !c.gone && c.hp > 0 && c !== game.car && !taken.includes(c) && ['sedan', 'sport', 'van'].includes(c.kind));
      game.seat(car);
      Object.assign(car, { x: spot.rx, y: spot.ry, vx: 0, vy: 0 });
      return { kind: car.kind, colour: car.colour };
    });
  const word = (kind) => ({ sedan: 'car', sport: 'sports car', van: 'van' })[kind];
  const Word = (kind) => word(kind).replace(/^./, (c) => c.toUpperCase());
  const price = (kind) => ({ sedan: 100, sport: 200, van: 120 })[kind];
  const money = (n) => `$${n.toLocaleString('en-US')}`;

  console.log('A player in Nuremberg: garages on the map');
  const { packHomes } = await server.ssrLoadModule('/src/game/homes.ts');
  const today = new Date();
  const ymd = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  const seed = {
    'drive-it-3d': JSON.stringify({ cash: 6000, delivered: 40 }),
    '3da-mode': 'jobs',
    '3da-coached': '1',
    '3da-homes': packHomes({ v: 1, homes: [{ id: '901', lat: 49.4521, lon: 11.0767, kind: 'flat', paid: 900, rent: 216, street: '', place: 'Nuremberg', at: Date.now() - 12 * 86400000 }], paidDay: ymd }),
    '3da-reno': JSON.stringify({ stage: 'done' }),
    '3da-bank': JSON.stringify({ v: 1, saved: 4 }),
    '3da-banklesson': JSON.stringify({ v: 1, stage: 'done', rent: true }),
    '3da-pointsnote': '1',
    '3da-rentnotes': '9',
    // the story is on its way, and the pump's car has not been asked for yet
    '3da-story': JSON.stringify({ v: 1, open: 9, opened: '', last: ymd, first: ymd, kinds: ['supply', 'rush', 'clean'], said: ['regulars'], inbox: [], pending: [], turn: 0, sofar: [], offered: { 'find-car': ymd }, played: {}, done: Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8].map((n) => [n, { day: '2026-11-01', silent: true }])) }),
    '3da-events': JSON.stringify({ v: 1, open: [], last: ymd, first: 'before', renovated: {}, disputed: {}, settled: 1, lower: {}, moved: {}, glad: [] }),
  };
  await page.goto(`${base}?try=classic`);
  await page.evaluate((s) => {
    localStorage.clear();
    for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v);
  }, seed);
  await page.goto(`${base}?try=classic&n=${Math.random()}#Nuremberg`);
  await playing();
  const there = await page.evaluate(() => ({ garages: game.world.garages.length, real: game.world.garages.filter((g) => !g.invented).length, marks: game.world.marks.length, over: game.run.over, apart: Math.min(...game.world.garages.flatMap((a, i) => game.world.garages.slice(i + 1).map((b) => Math.hypot(a.x - b.x, a.y - b.y)))) }));
  console.log(`  ${there.garages} garages in this part of town, ${there.real} of them on the map`);
  assert.ok(there.garages >= 1 && there.marks >= there.garages, 'each garage has its symbol');
  if (there.garages > 1) assert.ok(there.apart >= 400, `garages stand apart: ${Math.round(there.apart)} m`);
  assert.equal(there.over, true, 'no run of three is on');
  // the one nearest the player that stands on a street
  await page.evaluate(() => {
    const [px, py] = game.pos();
    window.at = garage.spots.map((s, i) => [i, s.line < 0 ? Infinity : Math.hypot(s.rx - px, s.ry - py)]).sort((a, b) => a[1] - b[1])[0][0];
  });
  await page.keyboard.press('KeyM');
  await page.waitForTimeout(1500);
  assert.match(await page.locator('#bigmap-key').textContent(), /garage/);
  assert.match(await page.locator('#bigmap-key .ico[data-kind="garage"]').evaluate((el) => el.style.backgroundImage), /^url\("data:image\/png/);
  await shot('01-map');
  await page.keyboard.press('Escape');

  // where the visit starts, a building is for sale: its panel is up, and is looked for again further down
  await page.waitForFunction(() => !document.querySelector('#forsale').hidden && document.querySelector('#forsale > b')?.textContent === 'For sale', null, { timeout: 60000 });
  await page.evaluate(() => (window.start = game.pos()));

  console.log('A garage that is not yours: not for sale before a customer’s car has been brought back, a job begun here');
  assert.deepEqual(await kept(), []);
  assert.deepEqual(await owned(), []);
  await driveUp();
  let p = await panel(0);
  const FOR_SALE = 'A repair and paint shop with room for three cars of yours. $5,000, then $100 a day for each car kept.';
  assert.deepEqual(p.lines, [FOR_SALE, 'Not for sale yet. Bring a customer’s car back here first.']);
  assert.deepEqual(p.buttons, ['Find a customer’s car'], 'nothing to buy yet and nothing to park: the job that leads to it');
  assert.equal(p.job, false, 'its own job is for its owner');
  await shot('02a-not-yet', page.locator('#forsale'));
  // on a run of three too, which is what a visit begins with unless "Do jobs" was chosen: with no package on
  // board the panel is up, and says what taking a job from here does
  await page.evaluate(() => game.newRun());
  await driveUp();
  await page.waitForFunction(() => !document.querySelector('#forsale').hidden && [...document.querySelectorAll('#forsale > p')].some((e) => e.textContent === 'A job from here ends your run of three.'), null, { timeout: 60000 });
  assert.equal(await page.evaluate(() => !game.run.over && !document.querySelector('#run').hidden), true, 'a run of three is on');
  p = await panel(0);
  assert.deepEqual(p.lines, [FOR_SALE, 'Not for sale yet. Bring a customer’s car back here first.', 'A job from here ends your run of three.']);
  assert.deepEqual(p.buttons, ['Find a customer’s car']);
  // begun at the garage, with no card and no pump: the car is to come back to this garage, and the run is off
  await page.locator('#forsale > button.find').click();
  await page.waitForFunction(() => !!game.find && !!game.findCar && !game.findCar.gone, null, { timeout: 60000 });
  await said('Your run of three is off: the garage’s job comes first.');
  assert.equal(await page.evaluate(() => game.run.over), true, 'the run ended with the job taken');
  await page.waitForFunction(() => [...document.querySelectorAll('#toasts > *')].some((e) => e.textContent.includes('Someone drove off in a customer’s car: a ')), null, { timeout: 60000 });
  const sought = await page.evaluate(() => {
    const spot = garage.spots[window.at];
    const [x, y] = game.world.proj.toLocal(game.find.to.lon, game.find.to.lat);
    return { garage: game.find.garage === true, off: Math.hypot(spot.rx - x, spot.ry - y), far: Math.hypot(game.findCar.x - spot.rx, game.findCar.y - spot.ry) };
  });
  assert.equal(sought.garage, true);
  assert.ok(sought.off < 1, `its ring will lie at this garage: ${sought.off.toFixed(1)} m off`);
  assert.ok(sought.far > 120, `the car is parked away from it: ${Math.round(sought.far)} m`);
  await page.waitForFunction(() => document.querySelector('#forsale').hidden || document.querySelector('#forsale > b')?.textContent !== 'Garage', null, { timeout: 60000 });
  // out of the car driven up, into the one looked for, and with it to the ring at the garage
  const first = await page.evaluate(() => {
    if (game.car) {
      game.car.vx = 0;
      game.car.vy = 0;
      game.action();
    }
    const c = game.findCar;
    game.me.x = c.x + Math.cos(c.th + Math.PI / 2) * 2.2;
    game.me.y = c.y + Math.sin(c.th + Math.PI / 2) * 2.2;
    game.action();
    return { kind: c.kind, colour: c.colour, inIt: game.car === c };
  });
  assert.equal(first.inIt, true, 'in the car that was looked for');
  await page.waitForFunction(() => game.car === game.findCar && game.findStage === 'back' && !!game.findDrop);
  await page.evaluate(() => {
    const [x, y] = game.local(game.findDrop);
    Object.assign(game.findCar, { x, y, vx: 0, vy: 0 });
  });
  await page.waitForFunction(() => game.find === null);
  await page.waitForFunction(() => [...document.querySelectorAll('#toasts > *')].some((e) => e.textContent.includes('Handed over')), null, { timeout: 60000 });
  assert.ok((await page.evaluate(() => game.cash)) >= 6150, 'it paid');

  console.log('Handed over at the garage: the garage is offered; "Not now" warns, and it is offered again the same way');
  const OFFER = 'A repair and paint shop, with room for three cars of yours: park any car here and it is kept. Its jobs are for its owner. $5,000, then $100 a day for each car kept.';
  await page.waitForFunction(() => !document.querySelector('#mission').hidden && document.querySelector('#mission-title').textContent === 'This garage is for sale', null, { timeout: 120000 });
  assert.equal(await page.locator('#mission-text').textContent(), OFFER);
  assert.equal(await page.locator('#btn-mission-yes').textContent(), 'Buy  $5,000');
  assert.equal(await page.locator('#btn-mission-no').textContent(), 'Not now');
  await shot('02c-offer');
  await page.locator('#btn-mission-no').click();
  await said('Not now. Without a garage of your own you cannot take its jobs. It will be offered again.');
  assert.deepEqual(await owned(), []);
  // for sale from now on, in its panel; the job has been done for these five days
  await page.evaluate(() => Object.assign(game.car, { x: garage.spots[window.at].rx, y: garage.spots[window.at].ry, vx: 0, vy: 0 }));
  await page.waitForFunction(() => !!document.querySelector('#forsale > button.buy-garage'), null, { timeout: 60000 });
  p = await panel(0);
  assert.deepEqual(p.lines, [FOR_SALE, 'Without a garage of your own you cannot take its jobs.']);
  assert.deepEqual(p.buttons, ['Buy this garage  $5,000']);
  assert.equal(p.job, false);
  await shot('02b-for-sale', page.locator('#forsale'));
  // too little money: the button is off, and says how much is missing
  await page.evaluate(() => (game.cash = 1200));
  await page.waitForFunction(() => document.querySelector('#forsale > button.buy-garage')?.disabled === true);
  p = await panel(0);
  assert.deepEqual(p.buttons, ['Buy this garage  $5,000 (off)']);
  assert.equal(p.lines[1], 'You have $1,204: $3,796 to go.', 'the savings count in the home town');
  await page.evaluate(() => (game.cash = 6000));
  await page.waitForFunction(() => document.querySelector('#forsale > button.buy-garage')?.disabled === false);

  console.log('From its panel: the same card again, and bought');
  await page.locator('#forsale > button.buy-garage').click();
  await page.waitForFunction(() => !document.querySelector('#mission').hidden);
  assert.equal(await page.locator('#mission-title').textContent(), 'This garage is for sale');
  assert.equal(await page.locator('#mission-text').textContent(), OFFER);
  assert.equal(await page.locator('#btn-mission-no').textContent(), 'Not now');
  await page.locator('#btn-mission-yes').click();
  await said('The garage is yours.');
  assert.equal(await page.evaluate(() => game.cash), 1000);
  const mine = await owned();
  assert.equal(mine.length, 1);
  assert.equal(mine[0].paid, ymd, 'its first day is paid for');
  // one place for the city: the others are no longer shown
  const after = await page.evaluate(() => ({ spots: garage.spots.length, garages: game.world.garages.length, marks: game.world.marks.length }));
  assert.equal(after.spots, 1, 'the player’s garage is the only one shown in its city');
  assert.equal(after.marks, there.marks - (there.garages - 1), 'the other garages’ symbols are gone');
  await page.evaluate(() => (window.at = 0));

  console.log('A car driven up to your garage: parked, and kept');
  // the panel is drawn anew with the game's next step: the owner's, with the garage's job in it
  await page.waitForFunction(() => !!document.querySelector('#forsale > button.care'), null, { timeout: 60000 });
  p = await panel(0);
  assert.deepEqual(p.lines, ['Your garage. Park a car here and it is yours: 3 spots, $100 a day for each car.']);
  assert.deepEqual(p.buttons, [`Park this ${word(first.kind)} here`]);
  assert.deepEqual(p.rows, []);
  assert.equal(p.job, true, 'the garage’s own job is its owner’s');
  await shot('02-drive-up');
  await page.locator('#forsale > button:not(.care)').click();
  assert.equal(await page.evaluate(() => game.car), null, 'on foot, where the car stood');
  let cars = await kept();
  assert.equal(cars.length, 1);
  assert.equal(cars[0].kind, first.kind);
  assert.equal(cars[0].colour, first.colour);
  await page.waitForFunction(() => [...document.querySelectorAll('#toasts > *')].some((e) => e.textContent.startsWith('Parked.')), null, { timeout: 60000 });
  // on foot: what is kept, and nothing to park
  p = await panel(1);
  assert.deepEqual(p.lines, ['Your cars here: 1 of 3 spots taken. Each costs $100 a day.', 'A kept car is never lost: left anywhere, or wrecked, it is here again.']);
  assert.deepEqual(p.buttons, []);
  assert.deepEqual(p.rows, [`${Word(first.kind)}: Take it | Sell ${money(price(first.kind))}`]);

  console.log('Three spots: the fourth car finds none');
  const second = await driveUp();
  await page.waitForFunction((w) => document.querySelector('#forsale > button:not(.care)')?.textContent === `Park this ${w} here`, word(second.kind));
  await page.locator('#forsale > button:not(.care)').click();
  const third = await driveUp();
  await page.waitForFunction((w) => document.querySelector('#forsale > button:not(.care)')?.textContent === `Park this ${w} here`, word(third.kind));
  await page.locator('#forsale > button:not(.care)').click();
  cars = await kept();
  assert.deepEqual(cars.map((c) => c.id), [1, 2, 3]);
  // all three under the one place, the city's
  assert.equal(new Set(cars.map((c) => `${c.lat},${c.lon}`)).size, 1);
  const fourth = await driveUp();
  await page.waitForFunction(() => document.querySelector('#forsale > button:not(.care)')?.disabled === true);
  p = await panel(3);
  assert.deepEqual(p.lines[0], 'Your cars here: 3 of 3 spots taken. Each costs $100 a day.');
  assert.deepEqual(p.buttons, ['Full: sell a car to make room (off)']);
  assert.equal(p.rows.length, 3);
  await shot('03-full', page.locator('#forsale'));
  await page.locator('#forsale > button:not(.care)').click({ force: true });
  assert.equal((await kept()).length, 3, 'a press on the button that is off parks nothing');

  console.log('A kept car taken out: on the street by the garage, and the player in it');
  await page.locator('#forsale .kept').nth(1).getByText('Take it').click();
  const out = await page.evaluate(() => {
    const c = game.car;
    const other = game.cars.filter((o) => !o.gone && o !== c);
    const spot = garage.spots[window.at];
    return { kind: c.kind, colour: c.colour, hp: c.hp, driver: c.driver, out: garage.out.size, nearest: Math.min(...other.map((o) => Math.hypot(o.x - c.x, o.y - c.y))), fromSpot: Math.hypot(c.x - spot.rx, c.y - spot.ry) };
  });
  assert.equal(out.kind, second.kind);
  assert.equal(out.colour, second.colour);
  assert.equal(out.driver, 'player');
  assert.equal(out.out, 1);
  assert.ok(out.nearest > 3, `clear of the car the player came in: ${out.nearest.toFixed(1)} m`);
  assert.ok(out.fromSpot < 60, `by the garage: ${out.fromSpot.toFixed(1)} m`);
  assert.equal((await kept()).length, 3, 'taken out, it is still kept');
  // the car the player came in stays where it stood, with nobody in it
  assert.equal(await page.evaluate(([k, col]) => game.cars.filter((o) => !o.gone && o.driver === 'none' && o.kind === k && o.colour === col).length >= 1, [fourth.kind, fourth.colour]), true);
  // stood back on the garage's spot: its own panel
  await page.evaluate(() => Object.assign(game.car, { x: garage.spots[window.at].rx, y: garage.spots[window.at].ry, vx: 0, vy: 0 }));
  await page.waitForFunction(() => document.querySelector('#forsale > button:not(.care)')?.textContent === 'Leave it here');
  p = await panel(2);
  assert.equal(p.lines[1], `This ${word(second.kind)} is kept here. Leave it anywhere: it comes back.`);
  assert.equal(p.rows.length, 2, 'the other two');
  await shot('04-taken-out');

  console.log('Left somewhere, wrecked: taken out again at the garage, good as new');
  await page.evaluate(() => {
    window.left = game.car;
    // 300 m off, and wrecked there
    Object.assign(game.car, { x: game.car.x + 300, y: game.car.y, vx: 0, vy: 0 });
  });
  await noPanel();
  await driveUp();
  await page.evaluate(() => (window.left.hp = 0));
  await page.waitForFunction(() => document.querySelectorAll('#forsale .kept').length === 3);
  await page.locator('#forsale .kept').nth(1).getByText('Take it').click();
  const again = await page.evaluate(() => ({ kind: game.car.kind, colour: game.car.colour, hp: game.car.hp, same: game.car === window.left, gone: window.left.gone, out: garage.out.size }));
  assert.equal(again.kind, second.kind);
  assert.equal(again.colour, second.colour);
  assert.equal(again.hp, 100);
  assert.equal(again.same, false);
  assert.equal(again.gone, true, 'the one left about is taken away');
  assert.equal(again.out, 1);

  console.log('Leave it here: back in, and on foot');
  await page.evaluate(() => Object.assign(game.car, { x: garage.spots[window.at].rx, y: garage.spots[window.at].ry, vx: 0, vy: 0 }));
  await page.waitForFunction(() => document.querySelector('#forsale > button:not(.care)')?.textContent === 'Leave it here');
  await page.locator('#forsale > button:not(.care)').click();
  assert.equal(await page.evaluate(() => game.car === null && garage.out.size === 0), true);
  await page.waitForFunction(() => document.querySelectorAll('#forsale .kept').length === 3 && !document.querySelector('#forsale > button:not(.care)'));

  console.log('Sold, at the second press: its spot is free');
  const cash = await page.evaluate(() => game.cash);
  const sellFirst = page.locator('#forsale .kept').nth(0).locator('button.sell');
  await sellFirst.click();
  await page.waitForFunction(() => document.querySelector('#forsale .kept button.sell').textContent.startsWith('Really sell?'));
  assert.equal(await page.evaluate(() => game.cash), cash, 'nothing sold at the first press');
  assert.equal((await kept()).length, 3);
  await shot('05-really-sell', page.locator('#forsale'));
  await page.locator('#forsale .kept').nth(0).locator('button.sell').click();
  assert.equal(await page.evaluate(() => game.cash), cash + price(first.kind));
  cars = await kept();
  assert.deepEqual(cars.map((c) => c.id), [2, 3]);
  await page.waitForFunction(() => [...document.querySelectorAll('#toasts > *')].some((e) => e.textContent.startsWith('Sold: ')), null, { timeout: 60000 });
  // and the fourth car can be parked now
  const fifth = await driveUp();
  await page.waitForFunction((w) => document.querySelector('#forsale > button:not(.care)')?.textContent === `Park this ${w} here` && !document.querySelector('#forsale > button:not(.care)').disabled, word(fifth.kind));
  await page.locator('#forsale > button:not(.care)').click();
  cars = await kept();
  assert.deepEqual(cars.map((c) => c.id), [2, 3, 4], 'a number is never given twice');

  console.log('Driven off: the panel goes, and beside a building for sale the building’s comes');
  await driveUp();
  await panel();
  await page.evaluate(() => Object.assign(game.car, { x: game.car.x + 120, y: game.car.y + 120, vx: 0, vy: 0 }));
  await noPanel();
  await driveUp();
  await panel();
  // straight from the garage to where the visit began: the homes draw their panel in the step the garage lets go of it
  await page.evaluate(() => Object.assign(game.car, { x: window.start[0], y: window.start[1], vx: 0, vy: 0 }));
  await page.waitForFunction(() => !document.querySelector('#forsale').hidden && document.querySelector('#forsale > b')?.textContent === 'For sale', null, { timeout: 60000 });
  await page.waitForTimeout(1500);
  assert.equal(await page.evaluate(() => !document.querySelector('#forsale').hidden && document.querySelector('#forsale > b').textContent), 'For sale', 'the building’s panel stays up');

  console.log('The page loaded again: the cars are still there');
  await page.goto(`${base}?try=classic&n=${Math.random()}#Nuremberg`);
  await playing();
  await page.evaluate(() => {
    const [px, py] = game.pos();
    window.at = garage.spots.map((s, i) => [i, s.line < 0 ? Infinity : Math.hypot(s.rx - px, s.ry - py)]).sort((a, b) => a[1] - b[1])[0][0];
    // on foot, to the garage
    Object.assign(game.me, { x: garage.spots[window.at].rx, y: garage.spots[window.at].ry, vx: 0, vy: 0 });
  });
  p = await panel(3);
  assert.equal(p.lines[0], 'Your cars here: 3 of 3 spots taken. Each costs $100 a day.');
  assert.deepEqual(p.buttons, []);
  assert.deepEqual(p.rows.map((r) => r.split(':')[0]), [Word(second.kind), Word(third.kind), Word(fifth.kind)]);
  assert.equal(await page.evaluate(() => garage.spots.length), 1, 'still the one garage of the city');
  assert.equal(await page.evaluate(() => [...document.querySelectorAll('#forsale .kept button:not(.sell)')].every((b) => !b.disabled)), true, 'parked today: nothing to pay today');

  console.log('The next day: $100 for each car, and until it is paid the cars stay in');
  // as if the cars had been parked yesterday and nothing paid since, with too little money for the three
  const before = await page.evaluate(() => {
    game.cash = 120;
    garage.garage = { ...garage.garage, owned: garage.garage.owned.map((o) => ({ ...o, paid: '' })), cars: garage.garage.cars.map((c) => ({ ...c, at: c.at - 86400000 })) };
    garage.shown = '';
    return window.homes?.budget() ?? game.cash;
  });
  await page.waitForFunction(() => !!document.querySelector('#forsale > p.due'));
  p = await panel(3);
  assert.equal(p.lines[1], 'Today’s fee is $300 ($100 a car). Your cars stay in until it is paid.');
  assert.equal(await page.evaluate(() => [...document.querySelectorAll('#forsale .kept button:not(.sell)')].every((b) => b.disabled)), true, 'no car is taken out');
  await said('Your garage: today’s fee is $300.');
  await page.locator('#forsale .kept').nth(0).getByText('Take it').click({ force: true });
  assert.equal(await page.evaluate(() => game.car), null, 'a press on the button that is off takes nothing out');
  assert.equal((await kept()).length, 3, 'unpaid, the cars are all still there');
  assert.ok(before < 300, `too little to pay with: ${before}`);
  await shot('05b-fee-due', page.locator('#forsale'));
  // with the money for it, the fee is taken, once, and the cars can be taken out
  await page.evaluate(() => (game.cash = 1000));
  await said('Your garage: $300 for 3 cars today.');
  await page.waitForFunction(() => !document.querySelector('#forsale > p.due'));
  assert.equal(await page.evaluate(() => game.cash), 700);
  assert.equal((await owned())[0].paid, ymd);
  await page.waitForTimeout(3000);
  assert.equal(await page.evaluate(() => game.cash), 700, 'taken once for the day');
  // on foot, a car taken out: in it at once
  await page.locator('#forsale .kept').nth(0).getByText('Take it').click();
  assert.equal(await page.evaluate(() => game.car?.driver), 'player');
  assert.equal(await page.evaluate(() => game.car.kind), second.kind);

  console.log('Munich: a garage of its own to buy, with no car in it');
  await page.goto(`${base}?try=classic&n=${Math.random()}#Munich`);
  await playing();
  await page.evaluate(() => {
    const [px, py] = game.pos();
    window.at = garage.spots.map((s, i) => [i, s.line < 0 ? Infinity : Math.hypot(s.rx - px, s.ry - py)]).sort((a, b) => a[1] - b[1])[0][0];
  });
  assert.ok((await page.evaluate(() => garage.spots.length)) >= 1);
  const munich = await driveUp();
  p = await panel(0);
  // not theirs: nothing of Nuremberg's is here, and nothing can be parked; away from the home town the savings do not count
  assert.equal(p.lines[0], FOR_SALE);
  assert.equal(p.job, false);
  assert.deepEqual(p.rows, []);
  assert.deepEqual(p.buttons, ['Buy this garage  $5,000 (off)']);
  await page.evaluate(() => (game.cash = 5400));
  await page.waitForFunction(() => document.querySelector('#forsale > button.buy-garage')?.disabled === false);
  await page.locator('#forsale > button.buy-garage').click();
  await page.waitForFunction(() => !document.querySelector('#mission').hidden);
  await page.locator('#btn-mission-yes').click();
  await said('The garage is yours.');
  assert.equal(await page.evaluate(() => game.cash), 400);
  assert.equal((await owned()).length, 2, 'a garage in each city');
  await page.evaluate(() => (window.at = 0));
  await page.waitForFunction(() => !!document.querySelector('#forsale > button.care'), null, { timeout: 60000 });
  p = await panel(0);
  assert.deepEqual(p.lines, ['Your garage. Park a car here and it is yours: 3 spots, $100 a day for each car.']);
  assert.deepEqual(p.rows, [], 'no car in it that was not put there');
  await page.locator('#forsale > button:not(.care)').click();
  cars = await kept();
  assert.deepEqual(cars.map((c) => c.id), [2, 3, 4, 5]);
  assert.equal(cars[3].kind, munich.kind);
  assert.equal(new Set(cars.map((c) => `${c.lat},${c.lon}`)).size, 2, 'two cities');
  p = await panel(1);
  assert.equal(p.lines[0], 'Your cars here: 1 of 3 spots taken. Each costs $100 a day.');

  console.log('A police car is not sold, only given up; a bus is sold once it has new paint');
  await page.goto(`${base}?try=classic`);
  await page.evaluate(() => {
    // nothing to pay the day's fee with on arrival: it is paid at the garage, further down
    localStorage.setItem('drive-it-3d', JSON.stringify({ cash: 0, delivered: 40 }));
    localStorage.setItem(
      '3da-garage',
      // kept as before garages were bought: the garage those cars stand in is the player's, for nothing
      JSON.stringify({ v: 1, next: 3, cars: [{ id: 1, kind: 'police', colour: '#c8362e', lat: 49.4521, lon: 11.0767, at: 1 }, { id: 2, kind: 'bus', colour: '#8a8f96', lat: 49.4521, lon: 11.0767, at: 2 }] }),
    );
  });
  await page.goto(`${base}?try=classic&n=${Math.random()}#Nuremberg`);
  await playing();
  await page.evaluate(() => {
    const [px, py] = game.pos();
    window.at = garage.spots.map((s, i) => [i, s.line < 0 ? Infinity : Math.hypot(s.rx - px, s.ry - py)]).sort((a, b) => a[1] - b[1])[0][0];
    Object.assign(game.me, { x: garage.spots[window.at].rx, y: garage.spots[window.at].ry, vx: 0, vy: 0 });
    // today's fee for the two is paid from this
    game.cash = 700;
  });
  await said('Your garage: $200 for 2 cars today.');
  assert.equal(await page.evaluate(() => game.cash), 500);
  assert.equal((await owned()).length, 1, 'the garage of the cars kept before is the player’s');
  // someone on foot in the road is pushed about by traffic: back to the garage, and the panel as it is now
  await page.evaluate(() => Object.assign(game.me, { x: garage.spots[window.at].rx, y: garage.spots[window.at].ry, vx: 0, vy: 0 }));
  await page.waitForFunction(() => !document.querySelector('#forsale').hidden && !document.querySelector('#forsale > p.due') && document.querySelectorAll('#forsale .kept').length === 2, null, { timeout: 60000 });
  p = await panel(2);
  assert.deepEqual(p.rows, ['Police car: Take it | Give it up', 'Bus: Take it | New paint $50']);
  assert.deepEqual(p.lines.slice(1), ['A police car cannot be sold. Give it up to free its spot.', 'A bus needs new paint before it can be sold.', 'A kept car is never lost: left anywhere, or wrecked, it is here again.']);
  if (SHOTS) await shot('06-police-and-bus', page.locator('#forsale'));
  // the bus: painted for $50, then for sale
  await page.locator('#forsale .kept').nth(1).locator('button.sell').click();
  await page.waitForFunction(() => document.querySelectorAll('#forsale .kept')[1]?.querySelector('button.sell').textContent === 'Sell $150');
  assert.equal(await page.evaluate(() => game.cash), 450);
  cars = await kept();
  assert.equal(cars[1].painted, true);
  assert.notEqual(cars[1].colour, '#8a8f96');
  p = await panel(2);
  assert.deepEqual(p.lines.slice(1), ['A police car cannot be sold. Give it up to free its spot.', 'A kept car is never lost: left anywhere, or wrecked, it is here again.']);
  await page.locator('#forsale .kept').nth(1).locator('button.sell').click();
  await page.waitForFunction(() => document.querySelectorAll('#forsale .kept')[1]?.querySelector('button.sell').textContent === 'Really sell? $150');
  await page.locator('#forsale .kept').nth(1).locator('button.sell').click();
  p = await panel(1);
  assert.equal(await page.evaluate(() => game.cash), 600);
  // the police car: taken out and driven like any other, and given up for nothing, at the second press
  await page.locator('#forsale .kept').nth(0).getByText('Take it').click();
  assert.equal(await page.evaluate(() => game.car?.kind), 'police');
  await page.evaluate(() => Object.assign(game.car, { x: garage.spots[window.at].rx, y: garage.spots[window.at].ry, vx: 0, vy: 0 }));
  await page.waitForFunction(() => document.querySelector('#forsale > button:not(.care)')?.textContent === 'Leave it here');
  await page.locator('#forsale > button:not(.care)').click();
  p = await panel(1);
  assert.deepEqual(p.rows, ['Police car: Take it | Give it up']);
  await page.locator('#forsale .kept button.sell').click();
  await page.waitForFunction(() => document.querySelector('#forsale .kept button.sell')?.textContent === 'Really give it up?');
  assert.equal((await kept()).length, 1, 'nothing given up at the first press');
  await page.locator('#forsale .kept button.sell').click();
  p = await panel(0);
  assert.deepEqual(await kept(), []);
  assert.equal(await page.evaluate(() => game.cash), 600, 'nothing paid for a police car');

  assert.deepEqual(errors, [], 'no errors on the page');
  console.log('Garage checks passed');
} finally {
  await browser?.close();
  await server.close();
}
