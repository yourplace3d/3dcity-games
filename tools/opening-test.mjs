// The haulage opening (a trial behind `?try=haulage`, src/openingUi.ts), in a browser on the stand-in map
// (tools/stand-in-map.mjs), on the dev server, from a fresh browser to "done": the start, the lawyer, the bank
// with the minus on the cash and the change into the van, the drive home, Otto at the gate with today's rent,
// his one delivery and the customer's line, the breakdown, the pump's free repair, Otto's offer with a no (a
// delivery, and he asks again) and a yes, and the pump's price afterwards.
//
// A fresh browser, no seed. The car is stood by hand at `opening.places()`: the test browser runs too slowly
// to drive, so the active seconds it prints are those of a car put from place to place, not of a drive.
// Checked: no tour card and none of today's `tour` and `journey` words; each card's speaker and line as
// written, in English, German and Portuguese; nothing while 20 m off; the minus on the cash with `game.cash`
// unchanged; a page loaded again at the bank, on the drive home (it starts in the van at the bank: the drive is
// still to be made), at Otto's second card and on the way to the pump keeps its stage; the rent once; the menu
// offers no run of three meanwhile; the delivery is called a delivery; what the opening keeps in the browser (its
// one key, and none of the counts'); after it no first-flat meter and no chapter of today's story; with the switch off the tour as
// today and no key; with a friend's run in the link, the run. It prints the ways by road it found, in metres,
// and for each whole play the active seconds and the list of the developer console's "Counts (not sent)".
// Needs Playwright (see tools/ui-test.mjs). PHONE_SHOT=<directory> keeps four pictures from a phone 390 px wide:
// opening-lawyer.png, opening-minus.png (the cash with the minus), opening-pump.png (the free repair) and
// opening-otto.png (Otto's offer); with PHONE_ONLY=1 that pass alone.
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
    customer: 'The customer', customerSays: 'Finally. I thought the company was gone. Thank you.', breakdown: 'The van is done for today. Get it to the pump.',
    toPump: 'To the pump', pump: 'The pump', aDelivery: 'The delivery', pumpSays: "For your uncle's van? This one is on the house.",
    offer: 'Two deliveries are waiting. I could take one with my van. What do you say?', yes: 'Take one, Otto', no: "I'll drive myself",
    afterYes: 'Then my delivery brings you $96 today; the rent was $72. Good. I drive for you now, so the rent stops. Fair?', afterNo: 'All right. The offer stands.', again: 'Two again. Shall I take one this time?',
    minus: '−$750', rent: '$72',
  },
  de: {
    goal: 'Der Anwalt erwartet dich.', lawyer: 'Der Anwalt', bank: 'Die Bank', company: 'Deine Spedition', toBank: 'Zur Bank', toHome: 'Fahr den Transporter nach Hause',
    lawyerSays: 'Dein Onkel hat dir seine Spedition vermacht: eine Wohnung, einen Transporter und einen Mieter. Die Schlüssel liegen bei der Bank.',
    bankSays: 'Hier sind die Schlüssel. Dein Onkel war uns noch etwas schuldig, daher das Minus. Der Transporter steht draußen.',
    debt: 'Die Schulden deines Onkels bei der Bank',
    otto: 'Ich bin Otto, ich wohne hier. Seit dein Onkel gestorben ist, habe ich die Miete zurückgelegt; damit ist die Bank erledigt. Und hier ist die von heute.',
    delivery: 'Dein Onkel hat noch eine Lieferung zugesagt. Übernimmst du sie?',
    customer: 'Die Kundin', customerSays: 'Endlich. Ich dachte, die Firma gibt es nicht mehr. Danke.', breakdown: 'Der Transporter macht es heute nicht mehr. Bring ihn zur Tankstelle.',
    toPump: 'Zur Tankstelle', pump: 'Die Tankstelle', aDelivery: 'Die Lieferung', pumpSays: 'Für den Transporter deines Onkels? Das geht aufs Haus.',
    offer: 'Zwei Lieferungen warten. Eine könnte ich mit meinem Transporter fahren. Was meinst du?', yes: 'Fahr eine, Otto', no: 'Ich fahre selbst',
    afterYes: 'Dann bringt dir meine Lieferung heute 96 $; die Miete waren 72 $. Gut. Ich fahre jetzt für dich, also fällt die Miete weg. In Ordnung?', afterNo: 'In Ordnung. Das Angebot steht.', again: 'Wieder zwei. Soll ich diesmal eine fahren?',
    minus: '−750 $', rent: '72 $',
  },
  pt: {
    goal: 'O advogado está à sua espera.', lawyer: 'O advogado', bank: 'O banco', company: 'Sua transportadora', toBank: 'Ao banco', toHome: 'Leve a van para casa',
    lawyerSays: 'Seu tio deixou para você a transportadora dele: um apartamento, uma van e um inquilino. As chaves estão no banco.',
    bankSays: 'Aqui estão as chaves. Seu tio ainda nos devia um pouco, daí o saldo negativo. A van está lá fora.',
    debt: 'A dívida do seu tio no banco',
    otto: 'Sou o Otto, moro aqui. Desde que seu tio morreu, guardei o aluguel; isso quita o banco. E aqui está o de hoje.',
    delivery: 'Seu tio prometeu uma última entrega. Você faz?',
    customer: 'O cliente', customerSays: 'Finalmente. Achei que a empresa tinha acabado. Obrigado.', breakdown: 'A van não aguenta mais hoje. Leve-a ao posto.',
    toPump: 'Ao posto', pump: 'O posto', aDelivery: 'A entrega', pumpSays: 'Para a van do seu tio? Essa é por conta da casa.',
    offer: 'Há duas entregas esperando. Eu poderia fazer uma com a minha van. O que acha?', yes: 'Faça uma, Otto', no: 'Eu mesmo dirijo',
    afterYes: 'Então minha entrega rende US$\u00a096 para você hoje; o aluguel era US$\u00a072. Ótimo. Agora dirijo para você, então o aluguel acaba. Combinado?', afterNo: 'Tudo bem. A oferta continua de pé.', again: 'Duas de novo. Faço uma desta vez?',
    minus: '−US$\u00a0750', rent: 'US$\u00a072',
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
      hp: game.car?.hp ?? null,
      bar: document.querySelector('#carbar').hidden ? null : document.querySelector('#carhp').style.width,
      order: game.order?.id ?? null,
      onBoard: game.job?.order ?? null,
      left: game.job?.left ?? null,
      delivered: game.delivered,
      guide: game.guide ? { x: game.guide.x, y: game.guide.y } : null,
      atPump: game.pumpHere(),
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
  /** the card's second button */
  const no = async () => {
    const was = await page.evaluate(() => document.querySelector('#mission-text').textContent);
    await page.locator('#btn-mission-no').click();
    await page.waitForFunction((was) => document.querySelector('#mission').hidden || document.querySelector('#mission-text').textContent !== was, was);
  };
  /** the order's goods are on board (they lie where the player stands), then the car is stood at its door, stopped */
  const carry = async (id) => {
    await page.waitForFunction((id) => game.job?.order === id, id, { timeout: 180000 });
    return page.evaluate(() => {
      const [x, y] = game.world.proj.toLocal(game.job.to.at.lon, game.job.to.at.lat);
      const [px, py] = game.pos();
      Object.assign(game.car ?? game.me, { x, y, vx: 0, vy: 0 });
      return Math.round(Math.hypot(x - px, y - py));
    });
  };
  /** what would have been counted on this page, with the active minute and second, as the developer console lists it */
  const tally = () => page.evaluate(async () => (await import('/src/linkCount.ts')).notSent().map((c) => `${c.minute}:${String(c.second).padStart(2, '0')} ${c.kind} ${c.detail}`));
  /** the active seconds: of this page (the clock behind the counts), and of the opening over its reloads (its record) */
  const seconds = () => page.evaluate(async () => ({ page: Math.round((await import('/src/linkCount.ts')).activeSeconds()), opening: Math.round(JSON.parse(localStorage.getItem('haulage-opening')).s) }));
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
  return { ctx, page, landed, steps, getIn, stand, state, card, yes, no, carry, tally, seconds, counts, ways };
}

/**
 * One whole play in a language, from a fresh browser to "done", with no page loaded again: each card read once,
 * Otto's offer answered as `answers` says. It prints the active seconds and what would have been counted.
 * `shots`: a directory for the phone's pictures.
 */
async function pass(lang, tries, { viewport, shots, answers = ['yes'] } = {}) {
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
    // nor do the minus and the line under it reach under the buttons beside the box (the radio's, the home's)
    const under = await v.page.evaluate(() => {
      const text = (q) => {
        const r = document.createRange();
        r.selectNodeContents(document.querySelector(q));
        return [...r.getClientRects()];
      };
      const out = [];
      for (const q of ['#cash', '#opening-debt'])
        for (const b of ['#btn-radio', '#btn-estate']) {
          const e = document.querySelector(b);
          if (!e || e.hidden || !e.getClientRects().length) continue;
          const k = e.getBoundingClientRect();
          if (text(q).some((t) => t.right > k.left && k.right > t.left && t.bottom > k.top && k.bottom > t.top)) out.push(`${q} under ${b}`);
        }
      return out;
    });
    assert.deepEqual(under, [], `${lang}, ${viewport.width} px: the minus and its line are clear of the buttons`);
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
  // the one delivery, the customer, the breakdown
  await v.yes();
  await v.page.waitForFunction(() => game.order?.id === 'opening' && !document.querySelector('#job').hidden, null, { timeout: 180000 });
  s = await v.state();
  assert.ok(s.job.startsWith(W.aDelivery), `${lang}: the task calls it a delivery: ${s.job}`);
  await v.carry('opening');
  c = await v.card(400);
  assert.deepEqual({ kicker: c.kicker, text: c.text, no: c.no }, { kicker: W.customer, text: W.customerSays, no: null }, `${lang}: the customer's line`);
  await v.yes();
  c = await v.card();
  assert.deepEqual({ kicker: c.kicker, text: c.text, no: c.no }, { kicker: '', text: W.breakdown, no: null }, `${lang}: the breakdown`);
  await v.yes();
  await v.steps(3);
  s = await v.state();
  assert.ok(s.job.startsWith(W.toPump), `${lang}: the task is the pump: ${s.job}`);
  assert.equal(s.hp, 33, `${lang}: the van is at a third`);
  // the pump: the first repair is free
  const cash = s.cash;
  await v.stand('pump');
  c = await v.card(400);
  assert.deepEqual({ kicker: c.kicker, text: c.text, no: c.no }, { kicker: W.pump, text: W.pumpSays, no: null }, `${lang}: the pump man's line`);
  s = await v.state();
  assert.equal(s.hp, 100, `${lang}: the van is whole`);
  assert.equal(s.cash, cash, `${lang}: and it cost nothing`);
  if (shots) {
    await v.page.screenshot({ path: path.join(shots, 'opening-pump.png') });
    console.log(`  ${path.join(shots, 'opening-pump.png')}`);
  }
  await v.yes();
  // Otto's offer, answered as asked for
  let asked = 0;
  for (const answer of answers) {
    c = await v.card(400);
    assert.deepEqual({ kicker: c.kicker, title: c.title, text: c.text, yes: c.yes, no: c.no }, { kicker: 'Otto', title: W.company, text: asked ? W.again : W.offer, yes: W.yes, no: W.no }, `${lang}: Otto's offer, ask ${asked + 1}`);
    if (shots && !asked) {
      await v.page.screenshot({ path: path.join(shots, 'opening-otto.png') });
      console.log(`  ${path.join(shots, 'opening-otto.png')}`);
    }
    asked++;
    if (answer === 'no') {
      const before = (await v.state()).cash;
      await v.no();
      c = await v.card();
      assert.deepEqual({ kicker: c.kicker, text: c.text, no: c.no }, { kicker: 'Otto', text: W.afterNo, no: null }, `${lang}: after a no`);
      assert.equal((await v.state()).cash, before, `${lang}: a no costs nothing`);
      await v.yes();
      await v.carry('opening-more');
    } else {
      await v.yes();
      c = await v.card();
      assert.deepEqual({ kicker: c.kicker, text: c.text, yes: c.yes, no: c.no }, { kicker: 'Otto', text: W.afterYes, yes: 'OK', no: null }, `${lang}: after a yes, a button that answers his question`);
      await v.yes();
    }
  }
  await v.steps(3);
  s = await v.state();
  assert.equal(s.stage, 'done', `${lang}: the opening is done`);
  assert.equal(s.running, false);
  assert.equal(s.lawOff, false);
  assert.equal(s.order, 'opening-more', `${lang}: the player drives the other delivery`);
  const quiet = await v.page.evaluate(() => ({ savings: document.querySelector('#savings').hidden, movein: document.querySelector('#movein').hidden, level: document.querySelector('#levelup').hidden }));
  assert.deepEqual(quiet, { savings: true, movein: true, level: true }, `${lang}: no first-flat meter, no move-in clock and no level banner as the opening ends`);
  const took = await v.seconds();
  const list = await v.tally();
  console.log(`  ${lang}, Otto answered ${answers.join(', then ')}: every card as written; the cash ${W.minus}, then ${W.rent}`);
  console.log(`  active seconds from the first frame to "done": ${took.page} on the page's clock, ${took.opening} in the opening's record (the car was put from place to place: not a drive)`);
  console.log('  Counts (not sent), with the active minute and second:');
  for (const l of list) console.log(`    ${l}`);
  const words = list.map((l) => l.split(' ').slice(1).join(':'));
  for (const w of ['opening:begin', 'opening:lawyer', 'opening:bank', 'opening:home', 'opening:delivered', 'opening:pump', 'opening:repaired', 'opening:done', 'pump:free', 'otto:offered'])
    assert.equal(words.filter((x) => x === w).length, 1, `${lang}: ${w} once: ${words.join(' ')}`);
  assert.equal(words.filter((x) => x === 'otto:no').length, answers.length - 1);
  assert.equal(words.filter((x) => x === 'otto:again').length, answers.length - 1);
  assert.ok(words.includes(answers.length === 1 ? 'otto:yes1' : 'otto:yes2'), `${lang}: the yes with the ask it came on: ${words.join(' ')}`);
  assert.deepEqual(words.filter((x) => /^(tour|journey|firsthome|chapter|story):/.test(x)), [], `${lang}: none of today's tour, journey, first-home or story words`);
  assert.deepEqual(words.filter((x) => /^opening:(limp|wrecked)$/.test(x)), [], `${lang}: the breakdown is not counted as harm`);
  assert.deepEqual((await v.state()).keys.filter((k) => /^3da-(counted|opening-day|otto-asks|story|movein)$/.test(k)), [], `${lang}: the counts keep nothing in the browser on a preview or the dev server, and today's story has not begun`);
  assert.deepEqual(words.filter((x) => x.startsWith('pump:') && x !== 'pump:free'), [], `${lang}: the free repair is no card and no refusal`);
  await v.ctx.close();
}

try {
  // PHONE_ONLY=1 with PHONE_SHOT: the phone's pass alone, for a quick look at the pictures
  if (process.env.PHONE_ONLY && process.env.PHONE_SHOT) {
    for (const lang of process.env.PHONE_ONLY === 'en' ? ['en'] : ['en', 'de', 'pt']) await pass(lang, ['haulage', 'nochristmas'], { viewport: { width: 390, height: 844 }, shots: lang === 'en' ? process.env.PHONE_SHOT : undefined, answers: ['no', 'yes'] });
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

  console.log('The menu on the way to the lawyer: no run of three to switch to, no company block');
  await v.page.locator('#btn-menu').click();
  const menu = await v.page.evaluate(() => ({ pane: !document.querySelector('#pane-game').hidden, run: document.querySelector('#btn-switch').hidden, business: document.querySelector('#business').hidden, story: document.querySelector('#tab-story').hidden }));
  console.log(`  ${JSON.stringify(menu)}`);
  assert.deepEqual(menu, { pane: true, run: true, business: true, story: true });
  await v.page.locator('#btn-menu-close').click();
  await v.steps(3);
  s = await v.state();
  assert.ok(s.job?.startsWith(WORDS.en.goal) && s.target, 'the task and the way are as before');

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
  assert.equal((await v.state()).shown, '−$750', 'the minus is up while the phrase is read');
  await v.yes();
  await v.steps(3);
  s = await v.state();
  console.log(`  after the card: #cash "${s.shown}", under it "${s.caption}", game.cash ${s.cash}, in a ${s.car}; task "${s.job}"`);
  assert.equal(s.shown, '−$750');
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
  await v.steps(6);
  s = await v.state();
  const from = await v.page.evaluate(() => {
    const [px, py] = game.pos();
    const p = opening.places();
    return { bank: Math.round(Math.hypot(p.bank.x - px, p.bank.y - py)), home: Math.round(Math.hypot(p.home.x - px, p.home.y - py)), vansAtHome: game.cars.filter((c) => c.kind === 'van' && !c.gone && Math.hypot(c.x - p.home.x, c.y - p.home.y) < 40).length };
  });
  console.log(`  in a ${s.car}, ${from.bank} m from the bank and ${from.home} m from the home; stage ${s.stage}; #cash "${s.shown}"; task "${s.job}"`);
  assert.equal(s.car, 'van', 'the page starts in the van');
  assert.ok(from.bank < 30 && from.home > 100, 'at the bank, where the drive home starts');
  assert.equal(from.vansAtHome, 0, 'no second van is left at the home');
  assert.equal(s.stage, 'home', 'the drive home is still to be made');
  assert.equal(await v.card(25), null, 'no card of Otto’s before the van is home');
  assert.ok(!(await v.counts()).some((w) => w.startsWith('opening:home')), 'and the home is not counted');
  assert.ok(s.job.startsWith('Drive the van home'), s.job);
  assert.equal(s.shown, '−$750', 'the minus is still up');
  assert.equal(s.caption, WORDS.en.debt);

  console.log('Home in the player’s own car: the van’s drive is not made');
  await v.page.evaluate(() => {
    const [px, py] = game.pos();
    game.seat(game.place('sedan', px, py, 0));
  });
  await v.stand('home');
  assert.equal(await v.card(25), null, 'no card in the sedan at the home');
  assert.equal((await v.state()).stage, 'home');
  await v.page.evaluate(() => {
    const own = game.car;
    game.seat(game.cars.filter((c) => c.kind === 'van' && !c.gone)[0]);
    game.remove(own);
  });
  await v.stand('home');
  c = await v.card();
  s = await v.state();

  console.log('Otto at the gate');
  console.log(`  the card: ${c.kicker} / ${c.title} / ${c.text} / [${c.yes}]`);
  assert.deepEqual(c, { kicker: 'Otto', title: WORDS.en.company, text: WORDS.en.otto, yes: 'Got it', no: null, later: false });
  assert.equal(s.stage, 'gate');
  await v.yes();
  c = await v.card();
  s = await v.state();
  console.log(`  after his line: #cash "${s.shown}", game.cash ${s.cash}, the line under it ${s.caption === null ? 'gone' : 'still there'}`);
  assert.equal(s.cash, 72, 'today’s rent');
  assert.equal(s.shown, '$72', 'the minus is gone');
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
  assert.equal(s.cash, 72);
  assert.equal(s.shown, '$72');
  await v.yes();

  console.log('The one delivery');
  assert.equal(await v.getIn(), 'van');
  await v.steps(4);
  s = await v.state();
  assert.equal(s.stage, 'delivery');
  assert.equal(s.running, true);
  const drop = await v.page.evaluate(() => {
    const o = game.order ?? { drop: game.job.to.at, pay: game.job.pay };
    const [x, y] = game.world.proj.toLocal(o.drop.lon, o.drop.lat);
    const c = opening.places().customer;
    return { off: Math.round(Math.hypot(x - c.x, y - c.y)), pay: o.pay };
  });
  assert.equal(drop.off, 0, 'the order goes to the customer');
  assert.equal(drop.pay, 120);
  await v.page.waitForFunction(() => game.order?.id === 'opening' && !document.querySelector('#job').hidden, null, { timeout: 180000 });
  s = await v.state();
  console.log(`  the task: "${s.job}"`);
  assert.ok(s.job.startsWith('The delivery'), `the task calls it a delivery, not a supply run: ${s.job}`);
  const way = await v.carry('opening');
  s = await v.state();
  // (the car is at the door already and the game may have delivered within the same step)
  console.log(`  an order of the game's own, ${way} m in a straight line to the customer, $${drop.pay} before the time left over`);
  c = await v.card(400);
  s = await v.state();
  console.log(`  the card: ${c.kicker} / ${c.title} / ${c.text} / [${c.yes}]`);
  assert.deepEqual(c, { kicker: WORDS.en.customer, title: WORDS.en.company, text: WORDS.en.customerSays, yes: 'Got it', no: null, later: false });
  assert.equal(s.stage, 'pump');
  assert.equal(s.delivered, 1, 'one delivery, counted by the game as any other');
  // (the car was put at the door at once, so nearly the whole clock is left over and paid for: a drive leaves less)
  assert.ok(s.cash >= 72 + 120 && s.cash <= 72 + 300, `paid its own pay and the time left over, as any job: ${s.cash}`);
  const paid = s.cash;
  await v.yes();
  c = await v.card();
  console.log(`  the card: ${c.kicker || '(nobody)'} / ${c.title} / ${c.text} / [${c.yes}]`);
  assert.deepEqual(c, { kicker: '', title: WORDS.en.company, text: WORDS.en.breakdown, yes: 'Got it', no: null, later: false });
  await v.yes();
  await v.steps(4);
  s = await v.state();
  console.log(`  paid: cash ${s.cash}; the van at ${s.hp}, the bar ${s.bar}; task "${s.job}"`);
  assert.equal(s.hp, 33, 'the van breaks down: a third');
  assert.ok(parseFloat(s.bar) < 35, `#carhp under 35%: ${s.bar}`);
  assert.ok(s.job.startsWith('To the pump'), s.job);
  assert.ok(s.target, 'the way to the pump is led as a shared job’s: no package on the way');
  assert.equal(s.dent, 0, 'still no knock becomes harm');
  counted.push(...(await v.counts()));

  console.log('A page loaded again on the way to the pump');
  await v.page.reload();
  await v.landed();
  await v.steps(3);
  s = await v.state();
  assert.equal(s.stage, 'pump', 'the stage is kept');
  assert.equal(await v.getIn(), 'van', 'beside a van');
  await v.steps(3);
  s = await v.state();
  console.log(`  stage ${s.stage}, in a van at ${s.hp}; task "${s.job}"`);
  assert.equal(s.hp, 33, 'the van is at a third again');
  assert.equal(s.cash, paid);

  console.log('The pump: the first repair is free');
  off = await v.stand('pump', 30);
  await v.steps(6);
  s = await v.state();
  assert.equal(s.hp, 33, `nothing ${off} m off`);
  assert.ok(s.guide && !s.target, 'near the pump the way is a way asked for, so that the pump’s own screen answers');
  await v.stand('pump');
  c = await v.card(400);
  s = await v.state();
  console.log(`  at the pump: ${s.atPump}; the van at ${s.hp}, the bar ${s.bar}; cash ${s.cash}`);
  console.log(`  the card: ${c.kicker} / ${c.title} / ${c.text} / [${c.yes}]`);
  assert.deepEqual(c, { kicker: WORDS.en.pump, title: WORDS.en.company, text: WORDS.en.pumpSays, yes: 'Got it', no: null, later: false }, 'the pump man’s line, and no card with a price');
  assert.equal(s.hp, 100, 'the van is whole');
  assert.equal(s.cash, paid, 'and it cost nothing');
  assert.equal(s.stage, 'offer');
  assert.equal(s.dent, 1, 'from here on knocks are harm');
  const pumpToasts = await v.page.evaluate(() => [...document.querySelectorAll('.toast')].map((t) => t.textContent));
  assert.ok(!pumpToasts.some((t) => t.includes('costs nothing')), `the pump says nothing of its own beside the pump man's line: ${pumpToasts.join(' | ')}`);
  await v.yes();

  console.log('Otto’s offer: a no');
  c = await v.card(400);
  console.log(`  the card: ${c.kicker} / ${c.title} / ${c.text} / [${c.yes}] [${c.no}]`);
  assert.deepEqual(c, { kicker: 'Otto', title: WORDS.en.company, text: WORDS.en.offer, yes: WORDS.en.yes, no: WORDS.en.no, later: false });
  let kept = JSON.parse((await v.state()).kept);
  await v.no();
  c = await v.card();
  console.log(`  the card: ${c.kicker} / ${c.text} / [${c.yes}]`);
  assert.deepEqual(c, { kicker: 'Otto', title: WORDS.en.company, text: WORDS.en.afterNo, yes: 'Got it', no: null, later: false });
  s = await v.state();
  assert.equal(s.cash, paid, 'a no costs nothing');
  assert.deepEqual({ ...JSON.parse(s.kept), s: 0 }, { ...kept, asks: 1, s: 0 }, 'a no changes nothing in the record but the number of noes');
  await v.yes();
  const more = await v.carry('opening-more');
  console.log(`  the player drives one: an order ${more} m off in a straight line`);
  c = await v.card(400);
  s = await v.state();
  console.log(`  at its end: ${c.kicker} / ${c.text} / [${c.yes}] [${c.no}]; deliveries ${s.delivered}, cash ${s.cash}`);
  assert.deepEqual(c, { kicker: 'Otto', title: WORDS.en.company, text: WORDS.en.again, yes: WORDS.en.yes, no: WORDS.en.no, later: false });
  assert.equal(s.stage, 'offer');
  assert.equal(s.lawOff, true, 'still no fines: the opening is not done');
  assert.equal(s.delivered, 2);

  console.log('Otto’s offer: a yes');
  await v.yes();
  c = await v.card();
  console.log(`  the card: ${c.kicker} / ${c.text} / [${c.yes}]`);
  assert.deepEqual(c, { kicker: 'Otto', title: WORDS.en.company, text: WORDS.en.afterYes, yes: 'OK', no: null, later: false });
  await v.yes();
  await v.steps(4);
  s = await v.state();
  console.log(`  stage ${s.stage}; the law is back: ${!s.lawOff}; the order on: ${s.order ?? s.onBoard}; cash ${s.cash}`);
  assert.equal(s.stage, 'done');
  assert.equal(s.running, false);
  assert.equal(s.lawOff, false, 'the law is back');
  assert.equal(s.target, null);
  assert.equal(s.guide, null);
  assert.ok(s.order === 'opening-more' || s.onBoard === 'opening-more', 'the player drives the other delivery, as ordinary play');
  assert.equal(await v.page.evaluate(() => game.cars.every((c) => c.dent === 1)), true, 'knocks are harm');
  await v.carry('opening-more');
  await v.page.waitForFunction(() => !game.job && !game.order, null, { timeout: 180000 });
  await v.steps(30);
  assert.equal(await v.card(30), null, 'no card of the opening’s after it: Otto does not ask again');
  counted.push(...(await v.counts()));
  const after = await v.tally();

  console.log('After the opening: a dented van at the pump is asked the price');
  await v.page.evaluate(() => {
    if (!game.car) game.seat(game.cars.filter((c) => c.kind === 'van' && !c.gone)[0]);
    game.car.hp = 60;
    game.cash = Math.max(game.cash, 100);
  });
  await v.steps(6);
  const pumpAt = await v.page.evaluate(() => {
    const s = game.world.services.filter((s) => s.kind === 'fuel').map((s) => game.world.roads.nearest(s.x, s.y, 150, 'traffic')).filter(Boolean)[0];
    const [x, y] = game.world.roads.point(s.line, s.s);
    Object.assign(game.car, { x, y, vx: 0, vy: 0 });
    return game.pumpHere();
  });
  assert.equal(pumpAt, true);
  c = await v.card(400);
  console.log(`  the card: ${c?.kicker} / ${c?.title} / ${c?.text} / [${c?.yes}] [${c?.no}]`);
  assert.ok(c && c.yes.includes('$40'), 'the repair is offered at $40');
  await v.no();
  s = await v.state();
  assert.equal(s.hp, 60, 'left: nothing repaired');

  console.log('What would have been counted, and what is kept');
  const opened = [...new Set(counted.filter((w) => w.startsWith('opening:')))];
  console.log(`  ${opened.join(', ')}`);
  console.log(`  otto: ${counted.filter((w) => w.startsWith('otto:')).join(', ')}; pump: ${counted.filter((w) => w.startsWith('pump:')).join(', ')}; and for the stop at the pump after it: ${(await v.counts()).filter((w) => w.startsWith('pump:') && w !== 'pump:free').join(', ')}`);
  console.log(`  other kinds: ${[...new Set(counted.filter((w) => !/^(opening|otto|pump):/.test(w)).map((w) => w.split(':')[0]))].join(', ') || 'none'}`);
  console.log('  Counts (not sent) on the last page (from the way to the pump on), with the active minute and second:');
  for (const l of after) console.log(`    ${l}`);
  for (const w of ['opening:begin', 'opening:lawyer', 'opening:bank', 'opening:home', 'opening:delivered', 'opening:pump', 'opening:repaired', 'opening:done']) assert.ok(opened.includes(w), `${w} is counted`);
  assert.equal(opened.filter((w) => w.startsWith('opening:home-')).length, 1, 'one band of the time to the home');
  assert.deepEqual(counted.filter((w) => w.startsWith('otto:')), ['otto:offered', 'otto:no', 'otto:again', 'otto:yes2']);
  assert.deepEqual(counted.filter((w) => w.startsWith('pump:')), ['pump:free']);
  assert.deepEqual(counted.filter((w) => /^(tour|journey|firsthome):/.test(w)), [], 'none of today’s tour, journey or first-home words');
  assert.deepEqual(counted.filter((w) => /^opening:(limp|wrecked)$/.test(w)), [], 'the breakdown is not counted as harm');
  // (where nothing is sent the counts are a list for the page alone: each of the five pages lists its "begin")
  for (const w of opened) assert.equal(counted.filter((x) => x === w).length, w === 'opening:begin' ? 5 : 1, `${w} once, over four reloads`);
  s = await v.state();
  console.log(`  kept in the browser after it: ${s.keys.join(', ')}`);
  assert.ok(s.keys.includes('haulage-opening'));
  // (with the switch on today's story does not begin after it either: no first-flat meter, no chapter. And the
  // counts keep nothing in the browser where nothing is sent: the opening's one key is all it remembers)
  for (const k of ['3da-coached', '3da-homes', '3da-garage', '3da-story', '3da-movein', '3da-counted', '3da-opening-day', '3da-otto-asks']) assert.ok(!s.keys.includes(k), `${k} is not written`);
  const quiet = await v.page.evaluate(() => ({ savings: document.querySelector('#savings').hidden, movein: document.querySelector('#movein').hidden }));
  assert.deepEqual(quiet, { savings: true, movein: true }, 'no first-flat meter and no move-in clock after the opening');
  assert.deepEqual(counted.filter((w) => /^(chapter|story):/.test(w)), [], 'no chapter of today’s story');
  assert.deepEqual({ ...JSON.parse(s.kept), places: null, s: 0 }, { v: 1, stage: 'done', places: null, debt: false, rent: true, free: true, asks: 1, otto: true, s: 0, brought: true });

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

  console.log('A whole play from a fresh browser, no page loaded again: Otto answered yes');
  await pass('en', ['haulage', 'nochristmas']);
  console.log('A whole play from a fresh browser: Otto answered no, then yes');
  await pass('en', ['haulage', 'nochristmas'], { answers: ['no', 'yes'] });
  console.log('In German and in Portuguese: each card once, a no and then a yes');
  await pass('de', ['haulage', 'nochristmas'], { answers: ['no', 'yes'] });
  await pass('pt', ['haulage', 'nochristmas'], { answers: ['no', 'yes'] });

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
    for (const lang of ['en', 'de', 'pt']) await pass(lang, ['haulage', 'nochristmas'], { viewport: { width: 390, height: 844 }, shots: lang === 'en' ? process.env.PHONE_SHOT : undefined, answers: ['no', 'yes'] });
    console.log('On a narrow phone (320 px wide)');
    for (const lang of ['en', 'de', 'pt']) await pass(lang, ['haulage', 'nochristmas'], { viewport: { width: 320, height: 568 }, answers: ['yes'] });
  }
  assert.deepEqual(errors, [], 'no error on the page');
  console.log('OK');
} finally {
  await browser.close();
  await server.close();
}
