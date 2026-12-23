// The haulage opening (a trial behind `?try=haulage`, src/openingUi.ts), in a browser on the stand-in map
// (tools/stand-in-map.mjs), on the dev server, as far as it is built: the start, the lawyer, the bank with the
// minus on the cash and the change into the van, the drive home, Otto at the gate with today's rent, and his
// ask for the one delivery. (Taking the delivery, the pump and Otto's offer are not built yet: after the ask
// the opening ends, see `afterGate` in src/openingUi.ts.)
//
// A fresh browser, no seed. The car is stood by hand at `opening.places()`: the test browser runs too slowly
// to drive. Checked: no tour card and none of today's `tour` and `journey` words; each card's speaker and line
// as written, in English, German and Portuguese; nothing while 20 m off; the minus on the cash with
// `game.cash` unchanged; a page loaded again at the bank and on the drive home keeps its stage; the rent once;
// what the opening keeps in the browser; with the switch off the tour as today and no key; with a friend's run
// in the link, the run. It prints the ways by road it found, in metres.
// Needs Playwright (see tools/ui-test.mjs). PHONE_SHOT=<directory> keeps two pictures from a phone 390 px wide:
// opening-lawyer.png (the lawyer's card) and opening-minus.png (the cash with the minus); with PHONE_ONLY=1 that pass alone.
// NODE_PATH=$(npm root -g) node tools/opening-test.mjs
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';
import { createServer } from 'vite';
import { fakeMap } from './stand-in-map.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const server = await createServer({ server: { host: '127.0.0.1', port: 0 }, logLevel: 'error' });
await server.listen();
const base = server.resolvedUrls.local[0];
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const errors = [];

/** the lines of docs/opening-lines.md, as written, and the drafted speakers and tasks */
const WORDS = {
  en: {
    goal: 'The lawyer is expecting you.', lawyer: 'The lawyer', bank: 'The bank', company: 'Your haulage company', toBank: 'To the bank', toHome: 'Drive the van home', gotIt: 'Got it',
    lawyerSays: 'Your uncle left you his haulage company: a flat, a van and a tenant. The bank has the keys.',
    bankSays: 'Here are the keys. Your uncle still owed us a little, hence the minus. The van is outside.',
    debt: "Your uncle's debt at the bank",
    otto: "I'm Otto, I live here. I kept the rent aside since your uncle died; that settles the bank. And here is today's.",
    delivery: 'Your uncle promised one last delivery. Can you take it?',
    minus: '−$1,200', rent: '$60',
  },
  de: {
    goal: 'Der Anwalt erwartet dich.', lawyer: 'Der Anwalt', bank: 'Die Bank', company: 'Deine Spedition', toBank: 'Zur Bank', toHome: 'Fahr den Transporter nach Hause',
    lawyerSays: 'Dein Onkel hat dir seine Spedition vermacht: eine Wohnung, einen Transporter und einen Mieter. Die Schlüssel liegen bei der Bank.',
    bankSays: 'Hier sind die Schlüssel. Dein Onkel war uns noch etwas schuldig, daher das Minus. Der Transporter steht draußen.',
    debt: 'Die Schulden deines Onkels bei der Bank',
    otto: 'Ich bin Otto, ich wohne hier. Seit dein Onkel gestorben ist, habe ich die Miete zurückgelegt; damit ist die Bank erledigt. Und hier ist die von heute.',
    delivery: 'Dein Onkel hat noch eine Lieferung zugesagt. Übernimmst du sie?',
    minus: '−1.200 $', rent: '60 $',
  },
  pt: {
    goal: 'O advogado está à sua espera.', lawyer: 'O advogado', bank: 'O banco', company: 'Sua transportadora', toBank: 'Ao banco', toHome: 'Leve a van para casa',
    lawyerSays: 'Seu tio deixou para você a transportadora dele: um apartamento, uma van e um inquilino. As chaves estão no banco.',
    bankSays: 'Aqui estão as chaves. Seu tio ainda nos devia um pouco, daí o saldo negativo. A van está lá fora.',
    debt: 'A dívida do seu tio no banco',
    otto: 'Sou o Otto, moro aqui. Desde que seu tio morreu, guardei o aluguel; isso quita o banco. E aqui está o de hoje.',
    delivery: 'Seu tio prometeu uma última entrega. Você faz?',
    minus: '−US$\u00a01.200', rent: 'US$\u00a060',
  },
};
const LOCALE = { en: 'en-GB', de: 'de-DE', pt: 'pt-BR' };

/** A visit by a fresh browser with these words after `try=`: the game on the stand-in map, landed. */
async function visit(tries, { viewport = { width: 1180, height: 820 }, lang = 'en', query = '' } = {}) {
  const ctx = await browser.newContext({ viewport, locale: LOCALE[lang], ...(viewport.width < 500 ? { hasTouch: true, isMobile: true, deviceScaleFactor: 2 } : {}) });
  const page = await ctx.newPage();
  page.setDefaultTimeout(90000);
  page.on('pageerror', (e) => {
    errors.push(e.message);
    console.log('ERR', e.message);
  });
  // nothing is counted or saved
  await page.route('**/*.supabase.co/**', (r) => r.fulfill({ status: 503, json: { message: 'offline' } }));
  await fakeMap(page);
  /** the place is loaded, shown, and the camera has come down */
  const landed = async () => {
    await page.waitForFunction(() => (window.game?.world && document.body.dataset.screen === 'play') || !document.querySelector('#thin').hidden, null, { timeout: 120000 });
    // the stand-in map is "thin": play here anyway
    if (await page.locator('#btn-anyway').isVisible()) await page.locator('#btn-anyway').click();
    await page.waitForFunction(() => window.game?.world && document.body.dataset.screen === 'play', null, { timeout: 120000 });
    await page.waitForFunction(() => game.descent <= 0 && !game.rising, null, { timeout: 180000 });
    await page.evaluate(() => {
      window.steps = 0;
      game.ticks.push(() => window.steps++);
    });
  };
  await page.goto(`${base}?try=${tries.join(',')}${query}`);
  await page.waitForTimeout(1000);
  if (!query) await page.locator('#start .places button').first().click();
  await landed();
  /** the game has made `n` more steps, or waits behind a card (it makes none then) */
  const steps = async (n) => {
    const from = await page.evaluate(() => window.steps);
    await page.waitForFunction(([f, n]) => window.steps >= f + n || !document.querySelector('#mission').hidden, [from, n], { timeout: 180000 });
  };
  /** in the car the visit starts beside (the nearest free one) */
  const getIn = () =>
    page.evaluate(() => {
      if (game.car) return game.car.kind;
      const [px, py] = game.pos();
      const car = game.cars.filter((c) => c.driver === 'none' && !c.gone && c.hp > 0 && ['sedan', 'sport', 'van'].includes(c.kind)).sort((a, b) => Math.hypot(a.x - px, a.y - py) - Math.hypot(b.x - px, b.y - py))[0];
      game.seat(car);
      return car.kind;
    });
  /** the car stood at a place of the opening's, `off` metres along its street from it, stopped */
  const stand = (place, off = 0) =>
    page.evaluate(([place, off]) => {
      const p = opening.places()[place];
      const n = game.world.roads.nearest(p.x, p.y, 40, 'traffic');
      const len = game.world.roads.lines[n.line].len;
      const s = !off ? n.s : n.s > off + 5 ? n.s - off : Math.min(len, n.s + off);
      const [x, y] = game.world.roads.point(n.line, s);
      Object.assign(game.car ?? game.me, { x, y, vx: 0, vy: 0 });
      return Math.round(Math.hypot(x - p.x, y - p.y));
    }, [place, off]);
  const state = () =>
    page.evaluate(() => ({
      stage: window.opening?.stage() ?? null,
      running: !!window.opening?.running(),
      car: game.car?.kind ?? null,
      dent: game.car?.dent ?? null,
      cash: game.cash,
      shown: document.querySelector('#cash').textContent,
      red: document.querySelector('#cash').classList.contains('debt'),
      caption: document.querySelector('#opening-debt') && !document.querySelector('#opening-debt').hidden ? document.querySelector('#opening-debt').textContent : null,
      job: document.querySelector('#job').hidden ? null : document.querySelector('#job').textContent,
      coach: document.querySelector('#coach').hidden ? null : document.querySelector('#coach-text').textContent,
      tourCount: document.querySelector('#coach').hidden || document.querySelector('#coach-n').hidden ? null : document.querySelector('#coach-n').textContent,
      skip: !document.querySelector('#coach').hidden && !document.querySelector('#coach-skip').hidden,
      ringed: game.markStart,
      lawOff: game.lawOff,
      target: game.teamTarget ? { x: game.teamTarget.x, y: game.teamTarget.y } : null,
      kept: localStorage.getItem('haulage-opening'),
      keys: Object.keys(localStorage).sort(),
    }));
  /** the card that is up within `wait` steps of the game, or null */
  const card = async (wait = 60) => {
    const from = await page.evaluate(() => window.steps);
    await page.waitForFunction(([f, w]) => !document.querySelector('#mission').hidden || window.steps >= f + w, [from, wait], { timeout: 240000 });
    return page.evaluate(() =>
      document.querySelector('#mission').hidden ? null : {
        kicker: document.querySelector('#mission-kicker').textContent, title: document.querySelector('#mission-title').textContent, text: document.querySelector('#mission-text').textContent,
        yes: document.querySelector('#btn-mission-yes').textContent, no: document.querySelector('#btn-mission-no').hidden ? null : document.querySelector('#btn-mission-no').textContent,
        later: !document.querySelector('#btn-mission-later').hidden,
      });
  };
  /** the card's one button; done once that card is gone (the next one may be up already) */
  const yes = async () => {
    const was = await page.evaluate(() => document.querySelector('#mission-text').textContent);
    await page.locator('#btn-mission-yes').click();
    await page.waitForFunction((was) => document.querySelector('#mission').hidden || document.querySelector('#mission-text').textContent !== was, was);
  };
  /** what would have been counted on this page, as "kind:word" */
  const counts = () => page.evaluate(async () => (await import('/src/linkCount.ts')).notSent().map((c) => `${c.kind}:${c.detail}`));
  /** the ways by road between the places, in metres */
  const ways = () =>
    page.evaluate(() => {
      const p = opening.places();
      const r = game.world.roads;
      const way = (a, b) => {
        const f = r.field(p[b].x, p[b].y);
        const w = f && r.route(f, p[a].x, p[a].y);
        return w ? `${Math.round(w.metres)}${w.against ? ' (against a one-way street)' : ''}` : 'none';
      };
      const real = (k) => (JSON.parse(localStorage.getItem('haulage-opening')).places[k].made ? 'made up' : 'on the map');
      return { 'home → lawyer': way('home', 'lawyer'), 'lawyer → bank': way('lawyer', 'bank'), 'bank → home': way('bank', 'home'), 'home → customer': way('home', 'customer'), 'customer → pump': way('customer', 'pump'), bank: real('bank'), pump: real('pump') };
    });
  return { ctx, page, landed, steps, getIn, stand, state, card, yes, counts, ways };
}

/** One language's pass to the gate, each card read once. `shots`: a directory for the phone's two pictures. */
async function pass(lang, tries, { viewport, shots } = {}) {
  const W = WORDS[lang];
  const v = await visit(tries, { lang, viewport });
  await v.steps(3);
  assert.ok((await v.state()).job?.startsWith(W.goal), `${lang}: the task is the goal: ${(await v.state()).job}`);
  await v.getIn();
  await v.stand('lawyer');
  let c = await v.card();
  assert.deepEqual(c, { kicker: W.lawyer, title: W.company, text: W.lawyerSays, yes: lang === 'en' ? W.gotIt : c.yes, no: null, later: false }, `${lang}: the lawyer's card`);
  if (shots) {
    await v.page.screenshot({ path: path.join(shots, 'opening-lawyer.png') });
    console.log(`  ${path.join(shots, 'opening-lawyer.png')}`);
  }
  await v.yes();
  await v.steps(3);
  assert.ok((await v.state()).job.startsWith(W.toBank), `${lang}: the task is the bank: ${(await v.state()).job}`);
  await v.stand('bank');
  c = await v.card();
  assert.deepEqual({ kicker: c.kicker, text: c.text, no: c.no }, { kicker: W.bank, text: W.bankSays, no: null }, `${lang}: the bank's card`);
  await v.yes();
  await v.steps(3);
  let s = await v.state();
  assert.equal(s.shown, W.minus, `${lang}: the cash shows the minus`);
  assert.equal(s.caption, W.debt, `${lang}: the line under the cash`);
  assert.ok(s.job.startsWith(W.toHome), `${lang}: the task is home: ${s.job}`);
  if (shots) {
    await v.page.screenshot({ path: path.join(shots, 'opening-minus.png') });
    console.log(`  ${path.join(shots, 'opening-minus.png')}`);
  }
  if (viewport) {
    // on a phone: the box with the cash, taller by the line under the minus, does not lie over the task
    const over = await v.page.evaluate(() => {
      const box = (q) => document.querySelector(q).getBoundingClientRect();
      const a = box('#hud .stats');
      const b = box('#job');
      return a.right > b.left && b.right > a.left && a.bottom > b.top && b.bottom > a.top;
    });
    assert.equal(over, false, `${lang}: the cash box with the minus does not lie over the task`);
  }
  await v.stand('home');
  c = await v.card();
  assert.deepEqual({ kicker: c.kicker, title: c.title, text: c.text, no: c.no }, { kicker: 'Otto', title: W.company, text: W.otto, no: null }, `${lang}: Otto's line`);
  await v.yes();
  c = await v.card();
  assert.deepEqual({ kicker: c.kicker, text: c.text, no: c.no }, { kicker: 'Otto', text: W.delivery, no: null }, `${lang}: Otto's delivery`);
  s = await v.state();
  assert.equal(s.shown, W.rent, `${lang}: the minus is gone and today's rent is there`);
  assert.equal(s.caption, null);
  console.log(`  ${lang}: ${W.lawyer} / ${W.bank} / Otto: each card as written; the cash ${W.minus}, then ${W.rent}`);
  await v.ctx.close();
}

try {
  // PHONE_ONLY=1 with PHONE_SHOT: the phone's pass alone, for a quick look at the pictures
  if (process.env.PHONE_ONLY && process.env.PHONE_SHOT) {
    for (const lang of ['en', 'de', 'pt']) await pass(lang, ['haulage', 'nochristmas'], { viewport: { width: 390, height: 844 }, shots: lang === 'en' ? process.env.PHONE_SHOT : undefined });
    process.exit(0);
  }
  console.log('A fresh browser with ?try=haulage,nochristmas: the start');
  let v = await visit(['haulage', 'nochristmas']);
  await v.steps(4);
  let s = await v.state();
  const banner = await v.page.evaluate(() => document.querySelector('#arrive-line').textContent);
  console.log(`  banner: "${banner}"; task: "${s.job}"; line: "${s.coach}"`);
  assert.equal(s.stage, 'lawyer');
  assert.equal(s.running, true);
  assert.equal(banner, WORDS.en.goal, 'the banner’s line is the goal');
  assert.ok(s.job?.startsWith(WORDS.en.goal), `the task line is the goal: ${s.job}`);
  assert.equal(s.tourCount, null, 'no tour card ("1 of 4")');
  assert.equal(s.skip, false, 'no "Skip the tour"');
  assert.ok(s.coach?.includes('get into the car beside you'), `the get-in line: ${s.coach}`);
  assert.equal(s.ringed, true, 'the starting car is ringed');
  assert.equal(s.lawOff, true, 'no fines and no chase (a trial rule)');
  assert.equal(s.shown, '$0');
  assert.ok(s.target, 'the way leads somewhere');
  const found = await v.ways();
  console.log('  the ways by road found on the stand-in map (m):');
  for (const [k, m] of Object.entries(found)) console.log(`    ${k}: ${m}`);

  // a friend's run over the same streets, for the last check
  const friends = await v.page.evaluate(async () => {
    const { packChallenge } = await import('/src/challenge.ts');
    const p = JSON.parse(localStorage.getItem('haulage-opening')).places;
    return packChallenge({ name: 'Ada', score: 300, seconds: 200, place: 'Test', course: { start: p.home, legs: [{ from: p.lawyer, to: p.bank }, { from: p.bank, to: p.customer }, { from: p.customer, to: p.pump }] } });
  });

  console.log('The lawyer');
  assert.equal(await v.getIn(), 'sedan');
  await v.steps(3);
  s = await v.state();
  assert.ok(s.coach?.includes('to drive'), `in the car, how to drive: ${s.coach}`);
  assert.equal(s.dent, 0, 'no knock becomes harm (a trial rule)');
  let off = await v.stand('lawyer', 20);
  assert.equal(await v.card(25), null, `no card ${off} m off`);
  await v.stand('lawyer');
  let c = await v.card();
  console.log(`  the card: ${c.kicker} / ${c.title} / ${c.text} / [${c.yes}]`);
  assert.deepEqual(c, { kicker: WORDS.en.lawyer, title: WORDS.en.company, text: WORDS.en.lawyerSays, yes: 'Got it', no: null, later: false });
  await v.yes();
  await v.steps(3);
  s = await v.state();
  assert.equal(s.stage, 'bank');
  assert.ok(s.job.startsWith('To the bank'), s.job);

  console.log('A page loaded again on the way to the bank');
  let before = JSON.parse(s.kept);
  let counted = await v.counts();
  await v.page.reload();
  await v.landed();
  await v.steps(3);
  s = await v.state();
  assert.equal(s.stage, 'bank', 'the stage is kept');
  assert.deepEqual(JSON.parse(s.kept).places, before.places, 'the places are kept');
  assert.equal(s.car, null);
  assert.equal(await v.getIn(), 'sedan', 'beside the own car');
  console.log(`  stage ${s.stage}, the same places, beside a sedan`);

  console.log('The bank: its one phrase, the minus, the van');
  await v.stand('bank');
  c = await v.card();
  console.log(`  the card: ${c.kicker} / ${c.title} / ${c.text} / [${c.yes}]`);
  assert.deepEqual(c, { kicker: WORDS.en.bank, title: WORDS.en.company, text: WORDS.en.bankSays, yes: 'Got it', no: null, later: false });
  await v.page.waitForFunction(() => document.querySelector('#cash').textContent.startsWith('−'));
  assert.equal((await v.state()).shown, '−$1,200', 'the minus is up while the phrase is read');
  await v.yes();
  await v.steps(3);
  s = await v.state();
  console.log(`  after the card: #cash "${s.shown}", under it "${s.caption}", game.cash ${s.cash}, in a ${s.car}; task "${s.job}"`);
  assert.equal(s.shown, '−$1,200');
  assert.equal(s.red, true);
  assert.equal(s.caption, WORDS.en.debt);
  assert.equal(s.cash, 0, 'game.cash is unchanged: the minus is on the screen only');
  assert.equal(s.car, 'van', 'the player sits in the van');
  assert.equal(s.stage, 'home');
  assert.ok(s.job.startsWith('Drive the van home'), s.job);
  counted.push(...(await v.counts()));

  console.log('A page loaded again on the drive home');
  await v.page.reload();
  await v.landed();
  s = await v.state();
  const startCar = await v.page.evaluate(() => {
    const [px, py] = game.pos();
    return game.cars.filter((c) => c.driver === 'none' && !c.gone).sort((a, b) => Math.hypot(a.x - px, a.y - py) - Math.hypot(b.x - px, b.y - py))[0].kind;
  });
  assert.equal(startCar, 'van', 'the page starts beside a van');
  c = await v.card();
  s = await v.state();
  console.log(`  beside a ${startCar}; #cash "${s.shown}"; and Otto is at the gate`);
  assert.equal(s.shown, '−$1,200', 'the minus is still up');
  assert.equal(s.caption, WORDS.en.debt);

  console.log('Otto at the gate');
  console.log(`  the card: ${c.kicker} / ${c.title} / ${c.text} / [${c.yes}]`);
  assert.deepEqual(c, { kicker: 'Otto', title: WORDS.en.company, text: WORDS.en.otto, yes: 'Got it', no: null, later: false });
  assert.equal(s.stage, 'gate');
  await v.yes();
  c = await v.card();
  s = await v.state();
  console.log(`  after his line: #cash "${s.shown}", game.cash ${s.cash}, the line under it ${s.caption === null ? 'gone' : 'still there'}`);
  assert.equal(s.cash, 60, 'today’s rent');
  assert.equal(s.shown, '$60', 'the minus is gone');
  assert.equal(s.red, false);
  assert.equal(s.caption, null);
  console.log(`  the card: ${c.kicker} / ${c.title} / ${c.text} / [${c.yes}]`);
  assert.deepEqual(c, { kicker: 'Otto', title: WORDS.en.company, text: WORDS.en.delivery, yes: 'Take the job', no: null, later: false });
  counted.push(...(await v.counts()));
  console.log(`  kept in the browser so far: ${s.keys.join(', ')}`);
  for (const k of ['3da-coached', '3da-story', '3da-homes', '3da-garage', '3da-reno', '3da-movein']) assert.ok(!s.keys.includes(k), `${k} is not written while the opening runs`);

  console.log('A page loaded again at Otto’s second card: the rent is not handed over twice');
  await v.page.reload();
  await v.landed();
  c = await v.card();
  s = await v.state();
  assert.equal(c.text, WORDS.en.delivery);
  assert.equal(s.cash, 60);
  assert.equal(s.shown, '$60');
  await v.yes();
  await v.steps(4);
  s = await v.state();
  console.log(`  taken: stage ${s.stage} (the delivery is not built: the opening ends here), cash ${s.cash}`);
  assert.equal(s.stage, 'done');
  assert.equal(s.running, false);
  assert.equal(s.lawOff, false, 'the law is back');
  assert.equal(s.target, null);
  assert.equal(await v.page.evaluate(() => game.cars.every((c) => c.dent === 1)), true, 'knocks are harm again');
  counted.push(...(await v.counts()));

  console.log('What would have been counted, and what is kept');
  const opened = [...new Set(counted.filter((w) => w.startsWith('opening:')))];
  console.log(`  ${opened.join(', ')}`);
  console.log(`  other kinds: ${[...new Set(counted.filter((w) => !w.startsWith('opening:')).map((w) => w.split(':')[0]))].join(', ') || 'none'}`);
  for (const w of ['opening:begin', 'opening:lawyer', 'opening:bank', 'opening:home']) assert.ok(opened.includes(w), `${w} is counted`);
  assert.equal(opened.filter((w) => w.startsWith('opening:home-')).length, 1, 'one band of the time to the home');
  assert.ok(!opened.includes('opening:done'), '"done" is not counted: the later stages are not built');
  assert.deepEqual(counted.filter((w) => /^(tour|journey|firsthome):/.test(w)), [], 'none of today’s tour, journey or first-home words');
  for (const w of opened) assert.equal(counted.filter((x) => x === w).length, 1, `${w} once, over three reloads`);
  console.log(`  kept in the browser after it: ${s.keys.join(', ')}`);
  assert.ok(s.keys.includes('haulage-opening'));
  // (once it is over, today's story begins: `3da-story` and the move-in clock are the ordinary game's)
  for (const k of ['3da-coached', '3da-homes', '3da-garage']) assert.ok(!s.keys.includes(k), `${k} is not written`);
  assert.equal(JSON.parse(s.kept).stage, 'done');

  console.log('The next visit of that browser, the switch still on: no tour, no opening');
  await v.page.reload();
  await v.landed();
  await v.steps(6);
  s = await v.state();
  assert.equal(s.running, false);
  assert.equal(s.tourCount, null, 'no tour card');
  assert.deepEqual((await v.counts()).filter((w) => /^(tour|journey|opening):/.test(w)), []);
  await v.ctx.close();

  console.log('With ?try=haulage alone, until 26 December: the opening, not the Christmas run');
  v = await visit(['haulage']);
  await v.steps(4);
  s = await v.state();
  const xmas = await v.page.evaluate(() => !!game.xmas || !game.run.over);
  console.log(`  stage ${s.stage}; a Christmas run: ${xmas}`);
  assert.equal(s.running, true);
  assert.equal(xmas, false);
  assert.ok(s.job?.startsWith(WORDS.en.goal));
  await v.ctx.close();

  console.log('In German and in Portuguese: each card once');
  await pass('de', ['haulage', 'nochristmas']);
  await pass('pt', ['haulage', 'nochristmas']);

  console.log('Without ?try=haulage: today’s first visit');
  v = await visit(['nochristmas']);
  await v.steps(6);
  s = await v.state();
  const off1 = await v.page.evaluate(() => ({ ui: typeof window.opening, pump: typeof window.pump }));
  console.log(`  the tour's card: "${s.tourCount}" / "${s.coach}"; counted: ${(await v.counts()).filter((w) => w.startsWith('tour:')).join(', ')}`);
  assert.equal(off1.ui, 'undefined', 'no opening is made');
  assert.equal(off1.pump, 'undefined', 'nor a pump’s screen');
  assert.ok(s.tourCount, 'the tour’s first card, with its heading');
  assert.equal(s.skip, true);
  assert.ok((await v.counts()).includes('tour:1'), 'tour 1 is counted as today');
  assert.deepEqual((await v.counts()).filter((w) => w.startsWith('opening:')), []);
  assert.equal(s.kept, null, 'no haulage-opening key');
  assert.equal(s.lawOff, false);
  assert.equal(s.caption, null);
  await v.ctx.close();

  console.log('With ?try=haulage and a friend’s run in the link: the run');
  v = await visit(['haulage', 'nochristmas'], { query: `&c=${friends}` });
  await v.steps(6);
  s = await v.state();
  const run = await v.page.evaluate(() => ({ over: game.run.over, of: game.run.of }));
  console.log(`  a run of ${run.of}, over: ${run.over}; the opening runs: ${s.running}; its key: ${s.kept}`);
  assert.equal(s.running, false, 'the opening keeps out of a friend’s run');
  assert.equal(run.over, false, 'the run is on');
  assert.equal(s.kept, null, 'and nothing of the opening is kept');
  assert.equal(s.lawOff, false);
  assert.deepEqual((await v.counts()).filter((w) => w.startsWith('opening:')), []);
  await v.ctx.close();

  if (process.env.PHONE_SHOT) {
    console.log('On a phone (390 px wide)');
    for (const lang of ['en', 'de', 'pt']) await pass(lang, ['haulage', 'nochristmas'], { viewport: { width: 390, height: 844 }, shots: lang === 'en' ? process.env.PHONE_SHOT : undefined });
  }
  assert.deepEqual(errors, [], 'no error on the page');
  console.log('OK');
} finally {
  await browser.close();
  await server.close();
}
