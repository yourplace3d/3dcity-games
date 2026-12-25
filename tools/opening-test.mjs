// The haulage opening (the game's opening since 24 December 2026; until then a trial behind `?try=haulage`,
// src/openingUi.ts, src/openingTrial.ts), in a browser on the stand-in map
// (tools/stand-in-map.mjs), on the dev server, from a fresh browser to "done": the start, the lawyer, the bank
// with the minus on the cash and the change into the van, the drive home, Otto at the gate with today's rent,
// his one delivery and the customer's line, the breakdown, the pump's free repair, Otto's one line there and the drive home, his offer in Home with a no (a
// delivery, and he asks again at home) and a yes, the player's own delivery of the two, the way home, the first visit
// to Home there (his share paid once, also over a page loaded again), the loop after it, and the pump's price.
//
// Since 24 December the closing card is THE FIRST VISIT TO HOME (src/openingHome.ts, docs/opening-home.md), and
// this plays it: stopping at the home opens Home and no card; it shows Otto's card with his delivery as the
// example ($96 against $72 rent) and five orders, and names no station; nothing is paid while it is open, also
// over a page loaded again (the same five orders); one row tapped for Otto and one for the player, a marked row
// tapped again loses its mark; "Drive" pays Otto's $96 once, counts "opening done" once and puts the player's
// order on board; Otto's delivery takes as long as a real drive of its distance (minutes of the game's time:
// the check reads that his clock runs with the game's time, then moves it to its last seconds by hand and does
// not wait the minutes out), stands while Home holds the game, and shows
// and pays nothing on the road (the Home button's badge shows 1); the player's is driven; stopping at home
// again opens Home with both results and closing it pays his share once, also across a page loaded again;
// standing there it does not open again, 40 m away and back it does; the button away from home shows the same
// to read and leads home; a lost order is open again; all five delivered makes six the next day, and on to ten
// and no further (the deliveries set by hand in the kept record); "Just drive" on the first visit ends the
// opening with nothing given out and nothing starting by itself for 60 s; Home's size on two phones; and with
// the switch off none of it exists. HOME_ONLY=1 plays one visit from a record set at the way home (about three
// minutes) and the switch-off check, for work on Home alone; FOUR_ONLY=1 (or =en) the four points of 25 December alone; LOOK_ONLY=1 (or =en) checks the painted look alone; HOME_SHOT=<directory> keeps pictures of Home.
// After the owner's drive of 23 December it also checks: the film "The Keys" is offered once at the bank
// (its file is answered by a stand-in that never arrives) and the opening goes on when it is skipped; after each
// of the opening's deliveries the game's own line "Delivered +$X" is on the screen with no card over it, and the
// next card comes about three seconds of the game's time later, and the task box says "Delivered +$X" meanwhile;
// after a yes nothing is paid at the yes,
// the task and the way lead home, the card there says what Otto's delivery brought, what the player's own
// brought and which jobs are open; "opening done" is counted there; and for 60 seconds of the game's time
// afterwards no job and no order starts and no card comes up (the car stands still at home). After the reviews
// of 24 December: the card's sums and distances do not break from their units; and the car is then stood where
// the button's way leads, where the station's own job card must ask (it did not: the opening's order had been
// taken at that pump, and the game lays no package where the last job was taken).
//
// After the owner's answers of 24 December: the free repair waits for its button (the card of the approved study:
// the van's condition with its bar, the price struck out, "On the house", one yellow button "Repair for free";
// the van stays at a third until it is tapped, also over a page loaded again with the card up, and a page loaded
// after the button gets no second one); Home has one plain row with the player's cash, in view with at least
// three rows of the list at 320 × 568; and Home says how many minutes Otto is still out.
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
// The painted look (Part B of docs/opening-home.md, 24 December): each card of a play names its painting
// (`data-opening` on #mission) and the painting is loaded (decoded from the address the stylesheet computed); the
// card's corners, its one yellow button, buttons of 44 px, nothing wider than the screen, nothing cut; Home's
// yard, Otto's face and the vans of marked rows; the Home button's glyph, its yellow badge and its green edge
// while new; in the three languages on two phones every card of the opening put up through the opening's own
// card function; a card of today's game put up after a painted one is not painted; a visit whose paintings never
// arrive still plays Home and a card; and with the switch off no class, no request, and one ordinary card whose
// computed style (every property of the card, its parts and their ::before and ::after, and of the house
// button) is the same with the look's rules in the stylesheet and with them taken out of it.
// Needs Playwright (see tools/ui-test.mjs). PHONE_SHOT=<directory> keeps four pictures from a phone 390 px wide:
// opening-lawyer.png, opening-minus.png (the cash with the minus), opening-pump.png (the free repair) and
// opening-otto.png (Otto's offer), opening-delivered.png (the delivered moment of the player's own delivery),
// opening-home.png (the first visit to Home) and opening-otto-report.png (his share paid); with PHONE_ONLY=1 that
// pass alone.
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
    customer: 'The customer', customerSays: 'Finally. I thought the company was gone. Thank you.', van: "Your uncle's van", breakdown: 'The van is done for today. Get it to the pump.',
    toPump: 'To the pump', pump: 'The pump', aDelivery: 'The delivery', pumpSays: "For your uncle's van? This one is on the house.",
    comeHome: "Two deliveries are waiting. Come home, we'll split them.", give: 'Two deliveries are waiting. Give me one, you drive the other.', giveBtn: 'Give Otto one', no: "I'll drive myself",
    given: 'Good. I drive for you now, so the rent stops.', afterNo: 'All right. The offer stands.', again: 'Two again. Give me one this time?',
    taxi: "Boss, let me take care of business. You've got more important things to do.", taxiBtn: 'Drive a taxi', noFare: 'No connected route here. Try another street.',
    minus: '−$750', rent: '$72',
    ottoNews: 'Drive home: Otto has news', goHome: 'Drive home',
    delivered: 'Delivered', backHome: 'Drive home: Otto is waiting', earned: (n) => `Your own deliveries brought $${n}.`,
    money: (n) => `$${n}`, home: 'Home', homeSub: 'Yard & haulage office', ottoFirst: 'Mine is delivered: $96 for you. The rent was $72. Which one do I take next?',
    today: (n, sum) => `Today: ${n} ${n === 1 ? 'delivery' : 'deliveries'} · ${sum} for you`, orders: (open, of) => `Orders today · ${open} of ${of} open`,
    pickOtto: 'Tap one for Otto', pickYou: 'Now tap one for yourself', forOtto: (sum, keeps) => `Otto drives · ${sum} for you, ${keeps} for him`, row: (far) => `Delivery · ${far}`, atPump: 'At the pump', price: 'Price', onHouse: 'On the house', pickBusy: 'You have a job on board: finish it first', brought: (sum) => `Delivered: ${sum} for you.`, you: 'You drive', drive: 'Drive', sendOtto: 'Send Otto', just: 'Just drive',
    ottoBack: (sum) => `Delivered. ${sum} for you. Which one next?`, ottoOut: (min) => `I'm on the road with one. Back in about ${min} min.`, outRow: (min) => `Otto · back in about ${min} min`, ottoOff: 'Done for today.', ottoReady: 'Ready. Which one is mine?', ottoAway: "I'm back. Come home and I'll report.",
    newDay: (done, next) => `All ${done} delivered. Word gets around: ${next} orders today.`, full: 'All 10 delivered. 10 again today.', own: (sum) => `You delivered: +${sum}`,
    wayHome: 'Show the way home', backToDriving: 'Back to driving', ottoPaid: (sum) => `Otto delivered: +${sum}`,
    ottoTrip: 'Otto delivered: +$96', jobs: ['Supply run', 'Rush job'], repairTitle: 'Repair', repairFree: 'Repair for free', thirdLeft: '⅓ left', cash: 'Cash',
  },
  de: {
    goal: 'Der Anwalt erwartet dich.', lawyer: 'Der Anwalt', bank: 'Die Bank', company: 'Deine Spedition', toBank: 'Zur Bank', toHome: 'Fahr den Transporter nach Hause',
    lawyerSays: 'Dein Onkel hat dir seine Spedition vermacht: eine Wohnung, einen Transporter und einen Mieter. Die Schlüssel liegen bei der Bank.',
    bankSays: 'Hier sind die Schlüssel. Dein Onkel war uns noch etwas schuldig, daher das Minus. Der Transporter steht draußen.',
    debt: 'Die Schulden deines Onkels bei der Bank',
    otto: 'Ich bin Otto, ich wohne hier. Seit dein Onkel gestorben ist, habe ich die Miete zurückgelegt; damit ist die Bank erledigt. Und hier ist die von heute.',
    delivery: 'Dein Onkel hat noch eine Lieferung zugesagt. Übernimmst du sie?',
    customer: 'Die Kundin', customerSays: 'Endlich. Ich dachte, die Firma gibt es nicht mehr. Danke.', van: 'Onkels Transporter', breakdown: 'Der Transporter macht es heute nicht mehr. Bring ihn zur Tankstelle.',
    toPump: 'Zur Tankstelle', pump: 'Die Tankstelle', aDelivery: 'Die Lieferung', pumpSays: 'Für den Transporter deines Onkels? Das geht aufs Haus.',
    comeHome: 'Zwei Lieferungen warten. Komm nach Hause, wir teilen sie auf.', give: 'Zwei Lieferungen warten. Gib mir eine, die andere fährst du.', giveBtn: 'Otto eine geben', no: 'Ich fahre selbst',
    given: 'Gut. Ich fahre jetzt für dich, also fällt die Miete weg.', afterNo: 'In Ordnung. Das Angebot steht.', again: 'Wieder zwei. Gibst du mir diesmal eine?',
    taxi: 'Chef, lass mich das Geschäft machen. Du hast Wichtigeres zu tun.', taxiBtn: 'Taxi fahren', noFare: 'Hier fehlt eine Verbindung. Fahr eine Straße weiter.',
    minus: '−750 $', rent: '72 $',
    ottoNews: 'Fahr nach Hause: Otto berichtet', goHome: 'Nach Hause', ottoAway: 'Ich bin zurück. Komm nach Hause, dann berichte ich.',
    delivered: 'Geliefert', backHome: 'Fahr nach Hause: Otto wartet', earned: (n) => `Deine eigenen Lieferungen haben ${n} $ gebracht.`,
    money: (n) => `${n} $`, home: 'Zuhause', homeSub: 'Hof & Spedition', ottoFirst: 'Meine ist ausgeliefert: 96 $ für dich. Die Miete waren 72 $. Welche fahre ich als Nächste?',
    today: (n, sum) => `Heute: ${n} ${n === 1 ? 'Lieferung' : 'Lieferungen'} · ${sum} für dich`, orders: (open, of) => `Lieferungen heute · ${open} von ${of} offen`,
    pickOtto: 'Tippe eine für Otto an', pickYou: 'Jetzt eine für dich', forOtto: (sum, keeps) => `Otto fährt · ${sum} für dich, ${keeps} für ihn`, row: (far) => `Lieferung · ${far}`, atPump: 'An der Tankstelle', price: 'Preis', onHouse: 'Aufs Haus', you: 'Du fährst', drive: 'Losfahren', sendOtto: 'Otto losschicken', just: 'Einfach fahren',
    ottoTrip: 'Otto hat geliefert: +96\u00a0$', jobs: ['Versorgungsfahrt', 'Eilauftrag'], repairTitle: 'Reparatur', repairFree: 'Kostenlos reparieren', thirdLeft: '⅓ übrig', cash: 'Bargeld',
  },
  pt: {
    goal: 'O advogado está à sua espera.', lawyer: 'O advogado', bank: 'O banco', company: 'Sua transportadora', toBank: 'Ao banco', toHome: 'Leve a van para casa',
    lawyerSays: 'Seu tio deixou para você a transportadora dele: um apartamento, uma van e um inquilino. As chaves estão no banco.',
    bankSays: 'Aqui estão as chaves. Seu tio ainda nos devia um pouco, daí o saldo negativo. A van está lá fora.',
    debt: 'A dívida do seu tio no banco',
    otto: 'Sou o Otto, moro aqui. Desde que seu tio morreu, guardei o aluguel; isso quita o banco. E aqui está o de hoje.',
    delivery: 'Seu tio prometeu uma última entrega. Você faz?',
    customer: 'O cliente', customerSays: 'Finalmente. Achei que a empresa tinha acabado. Obrigado.', van: 'A van do seu tio', breakdown: 'A van não aguenta mais hoje. Leve-a ao posto.',
    toPump: 'Ao posto', pump: 'O posto', aDelivery: 'A entrega', pumpSays: 'Para a van do seu tio? Essa é por conta da casa.',
    comeHome: 'Há duas entregas esperando. Venha para casa, vamos dividir.', give: 'Há duas entregas esperando. Me dê uma, a outra é sua.', giveBtn: 'Dar uma ao Otto', no: 'Eu mesmo dirijo',
    given: 'Ótimo. Agora dirijo para você, então o aluguel acaba.', afterNo: 'Tudo bem. A oferta continua de pé.', again: 'Duas de novo. Me dá uma desta vez?',
    taxi: 'Chefe, deixa o negócio comigo. Você tem coisas mais importantes a fazer.', taxiBtn: 'Dirigir táxi', noFare: 'Sem trajeto aqui. Tente outra rua.',
    minus: '−US$\u00a0750', rent: 'US$\u00a072',
    ottoNews: 'Vá para casa: Otto tem novidades', goHome: 'Para casa', ottoAway: 'Já voltei. Venha para casa que eu conto.',
    delivered: 'Entregue', backHome: 'Dirija para casa: o Otto está esperando', earned: (n) => `As suas entregas renderam US$\u00a0${n}.`,
    money: (n) => `US$ ${n}`, home: 'Casa', homeSub: 'Pátio e transportadora', ottoFirst: 'A minha já foi entregue: US$ 96 para você. O aluguel era US$ 72. Qual eu faço agora?',
    today: (n, sum) => `Hoje: ${n} ${n === 1 ? 'entrega' : 'entregas'} · ${sum} para você`, orders: (open, of) => `Entregas de hoje · ${open} de ${of} em aberto`,
    pickOtto: 'Toque em uma para o Otto', pickYou: 'Agora uma para você', forOtto: (sum, keeps) => `Otto leva · ${sum} para você, ${keeps} para ele`, row: (far) => `Entrega · ${far}`, atPump: 'No posto', price: 'Preço', onHouse: 'Por conta da casa', you: 'Você leva', drive: 'Dirigir', sendOtto: 'Mandar o Otto', just: 'Só dirigir',
    ottoTrip: 'Otto entregou: +US$\u00a096', jobs: ['Carga pesada', 'Serviço urgente'], repairTitle: 'Conserto', repairFree: 'Consertar grátis', thirdLeft: 'Resta ⅓', cash: 'Dinheiro',
  },
};
const LOCALE = { en: 'en-GB', de: 'de-DE', pt: 'pt-BR' };

/**
 * NO_WORD=1 plays everything with no word in the address at all, as the live game is opened: `haulage` (which
 * changes nothing any more) and `nochristmas` (with the opening on, no run is a Christmas run by the day alone)
 * are left out. The visits that look at the game as it was keep their word, `classic`, which turns the opening off.
 */
const NO_WORD = !!process.env.NO_WORD;
const wordsOf = (tries) => (NO_WORD && !tries.includes('classic') ? tries.filter((w) => w !== 'haulage' && w !== 'nochristmas') : tries);

/** A visit by a fresh browser with these words after `try=`: the game on the stand-in map, landed. */
async function visit(tries, { viewport = { width: 1180, height: 820 }, lang = 'en', query = '', noArt = false } = {}) {
  const ctx = await browser.newContext({ viewport, locale: LOCALE[lang], ...(viewport.width < 500 ? { hasTouch: true, isMobile: true, deviceScaleFactor: 2 } : {}) });
  const page = await ctx.newPage();
  page.setDefaultTimeout(90000);
  page.on('pageerror', (e) => {
    errors.push(e.message);
    console.log('ERR', e.message);
  });
  // every request for a painting of Home's (the approved look, not built yet: none with the switch off, ever)
  const art = [];
  page.on('request', (r) => void (r.url().includes('home-art') && art.push(r.url())));
  // a visit whose paintings never arrive (`noArt`): the cards and Home must still work
  if (noArt) await page.route('**/home-art/**', (r) => r.abort());
  // nothing is counted or saved
  await page.route('**/*.supabase.co/**', (r) => r.fulfill({ status: 503, json: { message: 'offline' } }));
  await fakeMap(page);
  // the film's file never arrives (a stand-in): its player gives up by itself after a little over two seconds
  await page.route('**/films/*.mp4', () => undefined);
  // every film player put on the page is noted (kept over a page loaded again, with the pages numbered)
  await page.addInitScript(() => {
    const page = Number(sessionStorage.getItem('test-page') ?? 0) + 1;
    sessionStorage.setItem('test-page', String(page));
    const note = () => sessionStorage.setItem('test-films', `${sessionStorage.getItem('test-films') ?? ''}${page};`);
    const show = HTMLDialogElement.prototype.showModal;
    HTMLDialogElement.prototype.showModal = function () {
      if (this.classList.contains('film-player')) note();
      return show.call(this);
    };
  });
  /** the place is loaded, shown, and the camera has come down */
  const landed = async () => {
    await page.waitForFunction(() => (window.game?.world && document.body.dataset.screen === 'play') || !document.querySelector('#thin').hidden, null, { timeout: 120000 });
    // the stand-in map is "thin": play here anyway
    if (await page.locator('#btn-anyway').isVisible()) await page.locator('#btn-anyway').click();
    await page.waitForFunction(() => window.game?.world && document.body.dataset.screen === 'play', null, { timeout: 120000 });
    await page.waitForFunction(() => game.descent <= 0 && !game.rising, null, { timeout: 180000 });
    await page.evaluate(() => {
      window.steps = 0;
      // the game's own time (s), and when the last delivery was made and what it paid
      window.gameS = 0;
      window.deliveredAt = null;
      game.ticks.push((dt) => {
        window.steps++;
        window.gameS += dt;
      });
      game.events.push((e) => {
        if (e.kind === 'delivered') window.deliveredAt = { s: window.gameS, cash: e.cash, order: e.order };
      });
    });
  };
  /** the pages on which a film player came up, as "1;1;2;" */
  const films = () => page.evaluate(() => sessionStorage.getItem('test-films') ?? '');
  /** the film player that is up is skipped with its own button; false where none is up (any more) */
  const skipFilm = async () => {
    try {
      await page.locator('dialog.film-player button').last().click({ timeout: 1500 });
      return true;
    } catch {
      return false;
    }
  };
  /**
   * The delivered moment, right after `carry`: the game's own line at the top is on the screen (and, where the
   * sample is quick enough, the sum at the ring and the cash's blink), and no card lies over them. Returns what was seen; `shot`: a picture of it.
   */
  const deliveredMoment = async (word, shot) => {
    await page.waitForFunction(() => window.deliveredAt !== null, null, { timeout: 180000 });
    const seen = await page.evaluate((word) => ({
      toast: [...document.querySelectorAll('#toasts .toast')].map((t) => t.textContent).find((t) => t.includes(word)) ?? null,
      pop: [...document.querySelectorAll('#pops .pop')].map((t) => t.textContent).join(' ') || null,
      blink: document.querySelector('#cash').classList.contains('paid'),
      card: !document.querySelector('#mission').hidden,
      hud: getComputedStyle(document.querySelector('#hud')).visibility,
      paid: window.deliveredAt.cash,
      cash: document.querySelector('#cash').textContent,
    }), word);
    if (shot) await page.screenshot({ path: shot });
    return seen;
  };
  /** how long after the last delivery, in the game's seconds, the game stands now (behind a card it stands still) */
  const sinceDelivered = () => page.evaluate(() => window.gameS - window.deliveredAt.s);
  /** `secs` seconds of the game's time pass with the car where it is: what came up or began meanwhile, if anything */
  const quietFor = async (secs) => {
    const from = await page.evaluate(() => window.gameS);
    const seen = [];
    for (;;) {
      const now = await page.evaluate(() => ({
        s: window.gameS, card: document.querySelector('#mission').hidden ? null : document.querySelector('#mission-text').textContent,
        job: game.job ? game.job.kind : null, order: game.order?.id ?? null, film: !!document.querySelector('dialog.film-player'),
      }));
      if (await page.evaluate(() => document.querySelector('#opening-home')?.hidden === false)) seen.push('Home');
      if (now.card) seen.push(`card: ${now.card}`);
      if (now.job) seen.push(`job: ${now.job}`);
      if (now.order) seen.push(`order: ${now.order}`);
      if (now.film) seen.push('film');
      if (seen.length || now.s >= from + secs) return { seen, secs: Math.round(now.s - from) };
      await page.waitForTimeout(400);
    }
  };
  const words = wordsOf(tries);
  const asked = [...(words.length ? [`try=${words.join(',')}`] : []), ...(query ? [query.replace(/^&/, '')] : [])].join('&');
  await page.goto(`${base}${asked ? `?${asked}` : ''}`);
  await page.waitForTimeout(1000);
  if (!query) await page.locator('#start .places button').first().click();
  await landed();
  /** the game has made `n` more steps, or waits behind a card (it makes none then) */
  const steps = async (n) => {
    const from = await page.evaluate(() => window.steps);
    await page.waitForFunction(([f, n]) => window.steps >= f + n || !document.querySelector('#mission').hidden || document.querySelector('#opening-home')?.hidden === false, [from, n], { timeout: 180000 });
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
      held: game.held,
      // the house button: in the trial, the Home button
      button: ((b) => ({ shown: !b.hidden && b.getClientRects().length > 0, label: b.getAttribute('aria-label'), badge: document.querySelector('#estate-free').hidden ? null : document.querySelector('#estate-free').textContent }))(document.querySelector('#btn-estate')),
    }));
  /** Home as it is on the screen within `wait` steps of the game, or null: every part's words (null for a part that is hidden) */
  const home = async (wait = 60) => {
    const from = await page.evaluate(() => window.steps);
    await page.waitForFunction(([f, w]) => document.querySelector('#opening-home')?.hidden === false || window.steps >= f + w, [from, wait], { timeout: 240000 });
    return page.evaluate(() => {
      const r = document.querySelector('#opening-home');
      if (!r || r.hidden) return null;
      const seen = (e) => !!e && !e.hidden && e.getClientRects().length > 0;
      const t = (q) => (seen(r.querySelector(q)) ? r.querySelector(q).textContent : null);
      const go = r.querySelector('.oh-go');
      const skip = r.querySelector('.oh-skip');
      return {
        first: r.dataset.first, offer: r.dataset.offer, act: r.querySelector('.oh-otto').dataset.act, ask: t('.oh-ask'),
        bar: seen(r.querySelector('.oh-bar')) ? Number(r.querySelector('.oh-bar').getAttribute('aria-valuenow')) : null,
        barBox: seen(r.querySelector('.oh-bar')) ? [Math.round(r.querySelector('.oh-bar').getBoundingClientRect().width), Math.round(r.querySelector('.oh-bar i').getBoundingClientRect().width)] : null,
        at: r.dataset.at, title: t('.oh-title'), sub: t('.oh-sub'), line: r.querySelector('.oh-otto').dataset.line, name: t('.oh-name'), says: t('.oh-says'), today: t('.oh-today'),
        cash: [t('.oh-cash span'), t('.oh-cash b')], heading: t('.oh-h'), own: t('.oh-own'), step: t('.oh-step'), stepFor: r.querySelector('.oh-step').dataset.for, none: t('.oh-none'),
        rows: [...r.querySelectorAll('.oh-row')].map((b) => ({ id: b.dataset.id, mark: b.dataset.mark, can: !b.disabled, dim: getComputedStyle(b).opacity, what: b.querySelector('.oh-what').textContent, pay: b.querySelector('.oh-pay').textContent, who: seen(b.querySelector('.oh-who')) ? b.querySelector('.oh-who').textContent : null })),
        go: seen(go) ? { kind: go.dataset.kind, label: go.textContent, on: !go.disabled } : null, skip: { kind: skip.dataset.kind, label: skip.textContent },
        // what the screen holds beside its header and its footer: Otto's card and the orders, and nothing else
        parts: [...r.querySelector('.oh-body').children].filter(seen).map((e) => e.className),
        card: !document.querySelector('#mission').hidden, held: game.held, text: r.textContent,
      };
    });
  };
  /** a row of Home tapped, by its place in the list */
  const tapRow = (i) => page.locator('#opening-home .oh-row').nth(i).click();
  /** one of Home's two buttons; done once the screen is gone */
  const homeButton = async (which) => {
    await page.locator(`#opening-home .oh-${which}`).click();
    await page.waitForFunction(() => document.querySelector('#opening-home').hidden);
  };
  /** the car (or the player on foot) stood on the home's street, `off` metres from the home, stopped; the home is read from the kept record */
  const nearHome = (off = 0) =>
    page.evaluate((off) => {
      const p = JSON.parse(localStorage.getItem('haulage-opening')).places.home;
      const [hx, hy] = game.world.proj.toLocal(p.lon, p.lat);
      const n = game.world.roads.nearest(hx, hy, 40, 'traffic');
      const len = game.world.roads.lines[n.line].len;
      const s = !off ? n.s : n.s > off + 5 ? n.s - off : Math.min(len, n.s + off);
      const [x, y] = game.world.roads.point(n.line, s);
      Object.assign(game.car ?? game.me, { x, y, vx: 0, vy: 0 });
      return Math.round(Math.hypot(x - hx, y - hy));
    }, off);
  /** the opening's board as it is kept in the browser */
  const board = () => page.evaluate(() => JSON.parse(localStorage.getItem('haulage-opening')).board ?? null);
  /** the lines under the task that are up now */
  const toasts = () => page.evaluate(() => [...document.querySelectorAll('#toasts .toast')].map((t) => t.textContent));
  /** the card that is up within `wait` steps of the game, or null */
  const card = async (wait = 60) => {
    const from = await page.evaluate(() => window.steps);
    await page.waitForFunction(([f, w]) => !document.querySelector('#mission').hidden || window.steps >= f + w || document.querySelector('#opening-home')?.hidden === false, [from, wait], { timeout: 240000 });
    return page.evaluate(() =>
      document.querySelector('#mission').hidden ? null : {
        kicker: document.querySelector('#mission-kicker').textContent, title: document.querySelector('#mission-title').textContent, text: document.querySelector('#mission-text').textContent,
        yes: document.querySelector('#btn-mission-yes').textContent, no: document.querySelector('#btn-mission-no').hidden ? null : document.querySelector('#btn-mission-no').textContent,
        later: !document.querySelector('#btn-mission-later').hidden,
      });
  };
  /**
   * The look of the card that is up (the painted look of the trial, `body.haulage #mission[data-opening]`): which
   * painting it names, whether the paintings the stylesheet computed for it are loaded (their natural width, 0
   * for one that did not arrive, null where there is none), and what must fit.
   */
  const look = () => page.evaluate(async () => {
    const m = document.querySelector('#mission');
    const c = m.querySelector('.card');
    const text = m.querySelector('#mission-text');
    const box = (e) => e.getBoundingClientRect();
    const art = async (e, pseudo) => {
      const st = getComputedStyle(e, pseudo);
      const u = /url\("?([^")]+)"?\)/.exec(st.backgroundImage)?.[1];
      if (st.content === 'none' || !u) return null;
      const i = new Image();
      i.src = u;
      await i.decode().catch(() => undefined);
      return { file: u.split('/').pop().replace(/\.webp.*$/, ''), wide: i.naturalWidth, w: Math.round(parseFloat(st.width)), h: Math.round(parseFloat(st.height)) };
    };
    const buttons = [...m.querySelectorAll('.row button')].filter((b) => !b.hidden);
    const b = box(c);
    const title = m.querySelector('#mission-title');
    return {
      opening: m.dataset.opening ?? null, body: document.body.classList.contains('haulage'),
      radius: getComputedStyle(c).borderTopLeftRadius, padding: getComputedStyle(c).paddingTop,
      head: await art(c, '::before'), face: await art(text, '::before'),
      card: [Math.round(b.width), Math.round(b.height)],
      inView: b.left >= -0.5 && b.top >= -0.5 && b.right <= innerWidth + 0.5 && b.bottom <= innerHeight + 0.5,
      scrolls: c.scrollHeight > c.clientHeight + 1,
      wide: Math.max(document.documentElement.scrollWidth, ...[...c.querySelectorAll('*')].filter((e) => !e.hidden).map((e) => Math.ceil(box(e).right))) - innerWidth,
      pageScrolls: document.documentElement.scrollHeight > innerHeight + 1,
      small: buttons.map(box).filter((r) => r.width < 43.5 || r.height < 43.5).length,
      buttonsIn: buttons.map(box).every((r) => r.bottom <= innerHeight + 0.5 && r.top >= b.top),
      yellow: buttons.filter((e) => getComputedStyle(e).backgroundColor === 'rgb(255, 212, 0)').length,
      // how far the title's words reach into the part of the band where the painting is at full strength (its left 22% fades in)
      titleOver: (() => {
        const st = getComputedStyle(c, '::before');
        if (st.content === 'none' || st.backgroundImage === 'none') return -1;
        const r = document.createRange();
        r.selectNodeContents(title);
        const right = Math.max(...[...r.getClientRects()].map((q) => q.right));
        return Math.round(right - (b.right - parseFloat(st.width) * 0.78));
      })(),
      // the facts under the line, a row each: its label, a sum struck out (or null), what holds, and its bar in % (or null)
      fact: (() => {
        const f = document.querySelector('#opening-fact');
        if (!f || f.hidden || !f.getClientRects().length) return null;
        return [...f.querySelectorAll('p')].map((p) => {
          const [label, struck, now] = [...p.children];
          const bar = p.nextElementSibling?.classList.contains('bar') ? p.nextElementSibling : null;
          return {
            label: label.textContent, struck: struck.hidden ? null : struck.textContent, now: now.textContent, line: struck.hidden ? null : getComputedStyle(struck).textDecorationLine,
            oneLine: [label, struck, now].every((e) => e.hidden || e.getClientRects().length === 1) && box(p).height < 44,
            bar: bar ? Math.round((box(bar.firstElementChild).width / box(bar).width) * 100) : null,
          };
        });
      })(),
      titleCut: title.scrollHeight > title.clientHeight + 1, textCut: text.scrollHeight > text.clientHeight + 1 || text.scrollWidth > text.clientWidth + 1,
    };
  });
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
      window.deliveredAt = null;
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
  return { ctx, page, landed, steps, getIn, stand, state, card, yes, no, carry, tally, seconds, counts, ways, films, skipFilm, deliveredMoment, sinceDelivered, quietFor, home, tapRow, homeButton, nearHome, board, toasts, art, look, noArt };
}

/** which paintings a card of the opening's carries: in its band, and beside its words (the plan's B3) */
const PAINTED = {
  lawyer: ['yard', null], bank: [null, 'van-uncle'], gate: ['yard', 'otto'], customer: [null, 'van-uncle'], breakdown: [null, 'van-damaged'],
  pump: ['pump-damaged', null], free: ['pump-damaged', null], repair: [null, null], offer: ['pump-repaired', 'otto'], otto: [null, 'otto'],
};
/** how large the painting beside the words is, and how high the band */
const FACE = { gate: [56, 56], offer: [76, 76], otto: [76, 76], bank: [53, 42], customer: [53, 42], breakdown: [53, 42] };
/**
 * The card that is up is painted as `want` (a key of PAINTED), or, with `want` null, is a card of today's game:
 * no mark on it and the card's own corners and padding. Measured on whatever screen the visit has.
 */
async function painted(v, what, want) {
  const m = await v.look();
  if (!want) {
    // (today's card has no band: its own padding all round, and no painting; its yes is yellow as it always was)
    assert.deepEqual({ opening: m.opening, head: m.head, face: m.face, padded: m.padding !== '0px' }, { opening: null, head: null, face: null, padded: true }, `${what}: a card of today's game is not painted`);
    return m;
  }
  const [head, face] = PAINTED[want];
  const loaded = v.noArt ? 0 : 410;
  assert.equal(m.body, true, `${what}: the class of the trial is on the body`);
  assert.equal(m.opening, want, `${what}: the card names its painting`);
  assert.deepEqual(m.head && { file: m.head.file, wide: m.head.wide, h: m.head.h }, head && { file: head, wide: loaded, h: want === 'pump' || want === 'free' || want === 'offer' ? 92 : 68 }, `${what}: the band's painting, loaded`);
  assert.deepEqual(m.face && { file: m.face.file, wide: m.face.wide, w: m.face.w, h: m.face.h }, face && { file: face, wide: loaded, w: FACE[want][0], h: FACE[want][1] }, `${what}: the painting beside the words, loaded`);
  assert.deepEqual({ radius: m.radius, padding: m.padding, yellow: m.yellow }, { radius: '18px', padding: '0px', yellow: 1 }, `${what}: the painted card, with one yellow button`);
  assert.ok(m.wide <= 0, `${what}: nothing is wider than the screen: ${m.wide}`);
  assert.deepEqual({ inView: m.inView, scrolls: m.scrolls, page: m.pageScrolls, small: m.small, buttonsIn: m.buttonsIn, titleCut: m.titleCut, textCut: m.textCut },
    { inView: true, scrolls: false, page: false, small: 0, buttonsIn: true, titleCut: false, textCut: false }, `${what}: the whole card is in view, nothing is cut, every button is at least 44 px`);
  // the title keeps to the dark part of the band: its words do not lie on the painting (the paid repair's did)
  assert.ok(m.titleOver <= 0, `${what}: the title's words end ${m.titleOver} px inside the painting`);
  // facts under the line on the free repair's card alone: the van's condition with its bar, the price struck out
  if (want !== 'free') assert.equal(m.fact, null, `${what}: no fact row`);
  return m;
}

/** the facts of the free repair's card, as they must read: the van at a third with its bar, the price struck out, "On the house" */
const freeFacts = (W) => [
  { label: W.van, struck: null, now: W.thirdLeft, line: null, oneLine: true, bar: 33 },
  { label: W.price, struck: W.money(40), now: W.onHouse, line: 'line-through', oneLine: true, bar: null },
];
/** the facts as the card shows them, with plain spaces in the sums */
const factsOf = (m) => (m.fact ?? []).map((f) => ({ ...f, struck: f.struck === null ? null : plain(f.struck) }));
/** what a delivery `km` from the home takes Otto, in the game's seconds (`ottoTripS` in src/game/opening.ts) */
const tripS = (km) => Math.round(((km * 2 * 1.35) / 30) * 3600 + 30);

/**
 * After the free repair's button: Otto's one line at the pump (no choice), then the task and the way lead home
 * with a ring there. The sixth drive of the opening. `shot`: a file for the picture of his line.
 */
async function pumpLine(v, lang, shot = null) {
  const W = WORDS[lang];
  const c = await v.card(400);
  assert.deepEqual({ kicker: c.kicker, title: c.title, text: c.text, no: c.no, later: c.later }, { kicker: W.atPump, title: 'Otto', text: W.comeHome, no: null, later: false }, `${lang}: Otto's one line at the pump, with one button and no choice`);
  if (lang === 'en') assert.equal(c.yes, W.gotIt);
  await painted(v, `${lang}: Otto's line at the pump`, 'offer');
  if (shot) {
    await v.page.screenshot({ path: shot });
    console.log(`  ${shot}`);
  }
  await v.yes();
  await v.steps(4);
  const s = await v.state();
  const home = await v.page.evaluate(() => opening.places().home);
  assert.equal(s.stage, 'offer');
  assert.ok(s.job?.startsWith(W.backHome), `${lang}: the task leads home: ${s.job}`);
  assert.deepEqual(s.target, { x: home.x, y: home.y }, `${lang}: the way leads home`);
  assert.equal(s.order ?? s.onBoard, null, `${lang}: no order on the way home`);
  assert.equal(await v.card(30), null, `${lang}: nothing is asked on the way`);
  assert.ok(!(await v.counts()).some((w) => w.startsWith('otto:')), `${lang}: Otto's offer is not counted before it is shown, at home`);
  console.log(`  ${lang}: at the pump Otto says "${c.text}" [${c.yes}]; then the task "${s.job}", the way to the home`);
}

/**
 * Otto's offer in Home, from the car stopped at the home in the stage `offer`: one fixed step. Two orders that
 * answer no tap, his card with one button, "Drive" waiting, and the no as the second button. Returns Home as read.
 * `asked`: how often he asked before. `shot`: a name for the pictures (HOME_SHOT).
 */
async function offerAtHome(v, lang, asked = 0, shot = null) {
  const W = WORDS[lang];
  let h = await v.home(400);
  assert.ok(h, `${lang}: stopping at the home opens Home with Otto's offer`);
  const s = await v.state();
  assert.deepEqual({ first: h.first, offer: h.offer, at: h.at, card: h.card, held: h.held, line: h.line, act: h.act }, { first: 'true', offer: 'true', at: 'home', card: false, held: true, line: asked ? 'again' : 'offer', act: 'give' }, `${lang}: the first visit is Otto's offer, and no card`);
  assert.equal(plain(h.says), asked ? W.again : W.give, `${lang}: Otto asks for one of the two`);
  assert.equal(h.ask, W.giveBtn, `${lang}: one button on his card`);
  assert.equal(h.rows.length, 2, `${lang}: two orders`);
  for (const row of h.rows) {
    assert.deepEqual({ mark: row.mark, can: row.can, who: row.who, dim: row.dim }, { mark: '', can: false, who: null, dim: '1' }, `${lang}: a row is read, not tapped, and not dimmed`);
    assert.match(plain(row.what), new RegExp('^' + W.row('(\\d+ m|\\d[.,]\\d km)') + '$'), `${lang}: a row says what it is and how far: ${row.what}`);
  }
  assert.deepEqual(h.rows.map((r) => plain(r.pay)), [W.money(160), W.money(120)], `${lang}: his pays $160, the player's $120`);
  assert.equal(h.step, null, `${lang}: no step asks for a row`);
  assert.deepEqual(h.go, { kind: 'drive', label: W.drive, on: false }, `${lang}: "Drive" waits for the tap on his card`);
  assert.deepEqual(h.skip, { kind: 'self', label: W.no }, `${lang}: the second button is the no; "Just drive" is not offered`);
  assert.equal(s.stage, 'offer');
  // a row tapped does nothing
  await v.page.locator('#opening-home .oh-row').nth(0).click({ force: true });
  assert.equal((await v.home()).rows[0].mark, '', `${lang}: a row tapped is not marked`);
  if (shot) await homeShot(v, `${shot}-offer-${lang}.png`);
  console.log(`  ${lang}: Home, Otto's offer${asked ? ' again' : ''}: ${plain(h.says)} [${h.ask}] · ${h.heading} · ${h.rows.map((r) => `${plain(r.what)} ${plain(r.pay)}`).join(', ')} · [${h.go.label}${h.go.on ? '' : ', off'}] [${h.skip.label}]`);
  return h;
}

/** Otto's offer answered with a yes: the one tap on his card, what Home shows then, and "Drive". */
async function offerYes(v, lang, shot = null) {
  const W = WORDS[lang];
  const kept = (await v.state()).kept;
  await v.page.locator('#opening-home .oh-ask').click();
  const h = await v.home();
  assert.deepEqual({ line: h.line, act: h.act, ask: h.ask, says: plain(h.says) }, { line: 'given', act: '', ask: null, says: W.given }, `${lang}: given one, he says the rent stops, and the button is gone`);
  assert.deepEqual(h.rows.map((r) => [r.mark, plain(r.who)]), [['otto', W.forOtto(W.money(96), W.money(64))], ['you', W.you]], `${lang}: his is marked his and the other the player's, in words`);
  assert.deepEqual(h.go, { kind: 'drive', label: W.drive, on: true });
  assert.deepEqual(h.skip, { kind: 'self', label: W.no });
  assert.equal((await v.state()).kept, kept, `${lang}: nothing is written by the tap`);
  if (shot) await homeShot(v, `${shot}-given-${lang}.png`);
  await v.homeButton('go');
}

/** Otto's offer answered with a no (the second button): nothing but the count of noes changes, he says one line, and the player's delivery is on. */
async function offerNo(v, lang) {
  const W = WORDS[lang];
  const before = await v.state();
  await v.homeButton('skip');
  const s = await v.state();
  const lines = await v.toasts();
  assert.ok(lines.some((t) => t === `Otto: ${W.afterNo}`), `${lang}: after a no he says one line, on the road: ${lines.join(' | ')}`);
  assert.equal(await v.card(20), null, `${lang}: and no card`);
  assert.equal(s.cash, before.cash, `${lang}: a no costs nothing`);
  assert.deepEqual({ ...JSON.parse(s.kept), s: 0 }, { ...JSON.parse(before.kept), asks: JSON.parse(before.kept).asks + 1, s: 0 }, `${lang}: a no changes nothing in the record but the number of noes`);
}

/**
 * One whole play in a language, from a fresh browser to "done", with no page loaded again: each card read once,
 * Otto's offer answered as `answers` says. It prints the active seconds and what would have been counted.
 * `shots`: a directory for the phone's pictures.
 */
async function pass(lang, tries, { viewport, shots, answers = ['yes'], how = 'drive', secs = 8 } = {}) {
  const W = WORDS[lang];
  const v = await visit(tries, { lang, viewport });
  await v.steps(3);
  assert.ok((await v.state()).job?.startsWith(W.goal), `${lang}: the task is the goal: ${(await v.state()).job}`);
  await v.getIn();
  await v.stand('lawyer');
  let c = await v.card();
  assert.deepEqual(c, { kicker: W.lawyer, title: W.company, text: W.lawyerSays, yes: lang === 'en' ? W.gotIt : c.yes, no: null, later: false }, `${lang}: the lawyer's card`);
  await painted(v, `${lang}: the lawyer's card`, 'lawyer');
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
  await painted(v, `${lang}: the bank's card`, 'bank');
  assert.equal(await v.films(), '', `${lang}: no film before the van is handed over`);
  await v.yes();
  // "The Keys" comes up as the van is handed over; left alone, its player gives up by itself (its file never arrives)
  await v.steps(3);
  assert.equal(await v.films(), '1;', `${lang}: the film is offered once at the bank`);
  assert.equal(await v.page.evaluate(() => !!document.querySelector('dialog.film-player')), false, `${lang}: and the game goes on after it`);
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
  await painted(v, `${lang}: Otto at the gate`, 'gate');
  await v.yes();
  c = await v.card();
  assert.deepEqual({ kicker: c.kicker, text: c.text, no: c.no }, { kicker: 'Otto', text: W.delivery, no: null }, `${lang}: Otto's delivery`);
  await painted(v, `${lang}: Otto's delivery`, 'gate');
  s = await v.state();
  assert.equal(s.shown, W.rent, `${lang}: the minus is gone and today's rent is there`);
  assert.equal(s.caption, null);
  // the one delivery, the customer, the breakdown
  await v.yes();
  await v.page.waitForFunction(() => game.order?.id === 'opening' && !document.querySelector('#job').hidden, null, { timeout: 180000 });
  s = await v.state();
  assert.ok(s.job.startsWith(W.aDelivery), `${lang}: the task calls it a delivery: ${s.job}`);
  await v.carry('opening');
  const first = await v.deliveredMoment(W.delivered);
  assert.ok(first.toast && !first.card && first.hud === 'visible', `${lang}: the first delivery's own "delivered" is seen, with no card over it: ${JSON.stringify(first)}`);
  c = await v.card(400);
  assert.deepEqual({ kicker: c.kicker, text: c.text, no: c.no }, { kicker: W.customer, text: W.customerSays, no: null }, `${lang}: the customer's line`);
  await painted(v, `${lang}: the customer's line`, 'customer');
  assert.ok((await v.sinceDelivered()) >= 2.9, `${lang}: the customer's card waits a beat: ${await v.sinceDelivered()}`);
  await v.yes();
  c = await v.card();
  assert.deepEqual({ kicker: c.kicker, text: c.text, no: c.no }, { kicker: W.van, text: W.breakdown, no: null }, `${lang}: the breakdown`);
  await painted(v, `${lang}: the breakdown`, 'breakdown');
  await v.yes();
  await v.steps(3);
  s = await v.state();
  assert.ok(s.job.startsWith(W.toPump), `${lang}: the task is the pump: ${s.job}`);
  assert.equal(s.hp, 33, `${lang}: the van is at a third`);
  // the pump: the first repair is free
  const cash = s.cash;
  await v.stand('pump');
  c = await v.card(400);
  // the card of the approved study: asked for before the repair, with one button
  assert.deepEqual({ kicker: c.kicker, title: c.title, text: c.text, yes: c.yes, no: c.no }, { kicker: W.atPump, title: W.repairTitle, text: W.pumpSays, yes: W.repairFree, no: null }, `${lang}: the free repair's card`);
  const free = await painted(v, `${lang}: the free repair's card`, 'free');
  assert.deepEqual(factsOf(free), freeFacts(W), `${lang}: the van's condition with its bar, the price struck out, on the house`);
  s = await v.state();
  assert.deepEqual({ hp: s.hp, stage: s.stage, free: JSON.parse(s.kept).free }, { hp: 33, stage: 'pump', free: false }, `${lang}: the van stays as it is until the button`);
  assert.ok(!(await v.counts()).includes('pump:free'), `${lang}: and nothing is counted yet`);
  if (shots) {
    await v.page.screenshot({ path: path.join(shots, 'opening-pump.png') });
    console.log(`  ${path.join(shots, 'opening-pump.png')}`);
  }
  await v.yes();
  s = await v.state();
  assert.equal(s.hp, 100, `${lang}: "${W.repairFree}": the van is whole`);
  assert.equal(s.cash, cash, `${lang}: and it cost nothing`);
  // Otto's one line at the pump, then home: his offer is made there, in Home, answered as asked for
  await pumpLine(v, lang, shots && path.join(shots, 'opening-otto.png'));
  let asked = 0;
  for (const answer of answers) {
    await v.stand('home');
    await offerAtHome(v, lang, asked);
    if (shots && !asked) {
      await v.page.screenshot({ path: path.join(shots, 'opening-offer.png') });
      console.log(`  ${path.join(shots, 'opening-offer.png')}`);
    }
    if (asked) assert.ok((await v.sinceDelivered()) >= 2.9, `${lang}: Otto's second ask waits a beat after the delivery: ${await v.sinceDelivered()}`);
    asked++;
    if (answer === 'no') {
      await offerNo(v, lang);
      await v.carry('opening-more');
      const more = await v.deliveredMoment(W.delivered);
      assert.ok(more.toast && !more.card && more.hud === 'visible', `${lang}: after a no the delivery's own "delivered" is seen too: ${JSON.stringify(more)}`);
      await v.page.waitForFunction((w) => !document.querySelector('#job').hidden && document.querySelector('#job').textContent.startsWith(w), W.backHome, { timeout: 180000 });
    } else {
      const cashAtYes = (await v.state()).cash;
      await offerYes(v, lang);
      await ending(v, lang, { cashAtYes, shots, how, secs, viewport });
    }
  }
  s = await v.state();
  assert.equal(await v.films(), '1;', `${lang}: one film in the whole play`);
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
  assert.deepEqual(words.filter((x) => x.startsWith('pump:') && x !== 'pump:free'), [], `${lang}: the free repair is no priced card and no refusal`);
  await v.ctx.close();
}

/**
 * The end of the opening after a yes, from Otto's "the rent stops" card answered: the player's own delivery
 * with its delivered moment, the way home, the first visit to Home there, his share paid once, "done".
 * `cashAtYes`: the cash before the yes. `reload`: the page is loaded again while Home is up. `how`: Home is
 * closed with "Drive" (one order for Otto, one for the player: the player's is then on board) or with "Just
 * drive" (`just`: then the time after it is watched for `secs` game seconds, in which nothing starts by itself).
 */
async function ending(v, lang, { cashAtYes, shots, reload = false, secs = 8, counted = null, how = 'drive', viewport = null } = {}) {
  const W = WORDS[lang];
  await v.steps(4);
  let s = await v.state();
  assert.equal(s.stage, 'shared', `${lang}: after the yes the player's own delivery is on, the opening not done`);
  assert.equal(s.running, true);
  assert.equal(s.lawOff, true, `${lang}: still no fines`);
  assert.ok(s.order === 'opening-more' || s.onBoard === 'opening-more', `${lang}: the player drives the other delivery`);
  assert.equal(s.cash, cashAtYes, `${lang}: nothing is paid at the yes`);
  assert.equal(JSON.parse(s.kept).brought, undefined);
  await v.carry('opening-more');
  const m = await v.deliveredMoment(W.delivered, shots && path.join(shots, 'opening-delivered.png'));
  if (shots) console.log(`  ${path.join(shots, 'opening-delivered.png')}`);
  console.log(`  ${lang}: the delivered moment: line "${m.toast}", at the ring "${m.pop}", the cash "${m.cash}" blinking: ${m.blink}, a card over it: ${m.card}; paid ${m.paid}`);
  assert.ok(m.toast && m.toast.includes(W.delivered), `${lang}: the game's own delivered line is up`);
  assert.equal(m.card, false, `${lang}: no card over the delivered moment`);
  assert.equal(m.hud, 'visible');
  await v.page.waitForFunction(() => opening.stage() === 'back');
  // for the beat the task box says what was done, not the next thing
  const box = await v.page.evaluate(() => ({ job: document.querySelector('#job').hidden ? null : document.querySelector('#job').textContent, since: window.gameS - window.deliveredAt.s }));
  console.log(`  ${lang}: the task box ${box.since.toFixed(1)} game seconds after the delivery: "${box.job}"`);
  if (box.since < 2.5) assert.ok(box.job?.includes(W.delivered), `${lang}: the task box says "delivered" for the beat: ${box.job}`);
  // then the task and the way lead home; no line under the box repeats it
  await v.page.waitForFunction((w) => !document.querySelector('#job').hidden && document.querySelector('#job').textContent.startsWith(w), W.backHome, { timeout: 180000 });
  const said = await v.page.evaluate((w) => [...document.querySelectorAll('#toasts .toast')].some((t) => t.textContent === w), W.backHome);
  s = await v.state();
  const home = await v.page.evaluate(() => opening.places().home);
  console.log(`  ${lang}: the task "${s.job}", ${(await v.sinceDelivered()).toFixed(1)} game seconds after the delivery; said as a line: ${said}`);
  assert.equal(said, false, `${lang}: the way home is not said a second time under the task`);
  assert.ok((await v.sinceDelivered()) >= 2.9, `${lang}: the task changes after the beat: ${await v.sinceDelivered()}`);
  assert.deepEqual(s.target, { x: home.x, y: home.y }, `${lang}: the way leads home`);
  assert.equal(s.order ?? s.onBoard, null, `${lang}: no order on the way home`);
  assert.equal(s.cash, cashAtYes + m.paid, `${lang}: the delivery's pay and nothing else`);
  assert.equal(await v.card(40), null, `${lang}: no card on the way home`);
  assert.equal(s.stage, 'back');
  await v.stand('home');
  const r = await firstVisit(v, lang, { cash: cashAtYes + m.paid, reload, how, secs, counted, shots, viewport });
  return { paid: m.paid, ...r };
}

/** a line's words with plain spaces (in Home a sum or a distance and its unit are held together) */
const plain = (t) => (t ?? '').replace(/\u00a0/g, ' ');
/** a picture of Home for the builder of its look, where HOME_SHOT names a directory */
async function homeShot(v, name) {
  if (!process.env.HOME_SHOT) return;
  await v.page.screenshot({ path: path.join(process.env.HOME_SHOT, name) });
  console.log(`  ${path.join(process.env.HOME_SHOT, name)}`);
}

/**
 * The first visit to Home, from the car stopped at the home in the stage `back`: Home and no card, Otto's card
 * with his delivery as the example and five orders, nothing paid while it is open (`cash`: the cash before it),
 * also over a page loaded again (`reload`); then closed with "Drive" after one row tapped for Otto and one for
 * the player, or with "Just drive" (`how: 'just'`). His share is paid once, "done" is counted once.
 */
async function firstVisit(v, lang, { cash, reload = false, how = 'drive', secs = 8, counted = null, shots = null, viewport = null } = {}) {
  const W = WORDS[lang];
  let h = await v.home(400);
  assert.ok(h, `${lang}: stopping at the home opens Home`);
  assert.equal(h.card, false, `${lang}: and no card`);
  let s = await v.state();
  const earned = JSON.parse(s.kept).earned;
  console.log(`  ${lang}: Home: ${h.title} / ${h.sub} · ${h.name}: ${plain(h.says)} / ${plain(h.today)} · ${h.heading} / ${plain(h.own)} / ${h.step} · ${h.rows.map((r) => `${plain(r.what)} ${plain(r.pay)}`).join(', ')} · [${h.go?.label}${h.go?.on ? '' : ' (off)'}] [${h.skip.label}]`);
  // no number parts from its unit at the end of a line
  for (const t of [h.says, h.today, h.own, h.cash[1], ...h.rows.flatMap((r) => [r.what, r.pay])]) assert.ok(!/\d [$m]|\$ \d/.test(t), `${lang}: sums and distances hold together: ${t}`);
  assert.deepEqual({ first: h.first, at: h.at, title: h.title, sub: h.sub, name: h.name, line: h.line }, { first: 'true', at: 'home', title: W.home, sub: W.homeSub, name: 'Otto', line: 'first' }, `${lang}: the first visit, at home`);
  assert.equal(plain(h.says), W.ottoFirst, `${lang}: Otto's delivery as the example, done: $96 against $72 rent`);
  assert.ok(plain(h.says).includes(W.money(96)) && plain(h.says).includes(W.money(72)));
  assert.equal(plain(h.today), W.today(1, W.money(96)), `${lang}: his day: one delivery`);
  assert.equal(h.heading, W.orders(5, 5), `${lang}: five orders, all open`);
  assert.equal(plain(h.own), plain(W.earned(earned)), `${lang}: what the player's own deliveries brought`);
  assert.equal(h.step, W.pickOtto, `${lang}: the first tap is for Otto`);
  assert.deepEqual(h.parts, ['oh-otto', 'oh-cash', 'oh-h', 'oh-own', 'oh-step', 'oh-rows'], `${lang}: Otto's card, the cash row and the orders, and nothing else`);
  // the cash row: what the player has now, which is the cash before Otto's share is paid
  assert.deepEqual([h.cash[0], plain(h.cash[1])], [W.cash, W.money(cash)], `${lang}: the cash row shows the cash now`);
  assert.equal(h.rows.length, 5, `${lang}: five rows`);
  for (const row of h.rows) {
    assert.deepEqual({ mark: row.mark, can: row.can, who: row.who }, { mark: '', can: true, who: null });
    assert.match(plain(row.what), new RegExp('^' + W.row('\\d+ m') + '$'), `${lang}: a row says what it is and how far: ${row.what}`);
    assert.ok(Number(row.pay.replace(/\D/g, '')) >= 120, `${lang}: a row's pay is worth the rent given up: ${row.pay}`);
  }
  assert.ok(!W.jobs.some((j) => h.text.includes(j)), `${lang}: no station's job is named: ${h.text}`);
  assert.deepEqual(h.go, { kind: 'drive', label: W.drive, on: false }, `${lang}: "Drive" waits for a row`);
  assert.deepEqual(h.skip, { kind: 'just', label: W.just });
  assert.equal(h.held, true, `${lang}: the game waits behind Home`);
  assert.equal(s.cash, cash, `${lang}: nothing is paid while Home is open`);
  assert.equal(s.stage, 'back');
  assert.equal(JSON.parse(s.kept).brought, undefined);
  assert.ok(!(await v.counts()).includes('opening:done'), `${lang}: not counted done before Home is closed`);
  const list = await v.board();
  assert.deepEqual({ day: list.day, demand: list.demand, n: list.orders.length, at: [...new Set(list.orders.map((o) => o.at))], out: list.out ?? null }, { day: 1, demand: 5, n: 5, at: ['open'], out: null }, `${lang}: the list is kept as it is made`);
  if (shots) {
    await v.page.screenshot({ path: path.join(shots, 'opening-home.png') });
    console.log(`  ${path.join(shots, 'opening-home.png')}`);
  }
  await homeShot(v, `home-first-${lang}-${viewport?.width ?? 'desktop'}.png`);
  if (reload) {
    // a row marked, which is not kept
    await v.tapRow(2);
    counted?.push(...(await v.counts()));
    await v.page.reload();
    await v.landed();
    const again = await v.home(400);
    s = await v.state();
    console.log(`  a page loaded again with Home up: stage ${s.stage}, cash ${s.cash}; Home again with ${again?.rows.length} rows, marks: ${again?.rows.map((r) => r.mark || '-').join('')}`);
    assert.equal(s.stage, 'back');
    assert.equal(s.cash, cash, 'nothing was paid before the reload, and nothing by it');
    assert.deepEqual(await v.board(), list, 'the same five orders, places and pay');
    assert.deepEqual(again.rows.map((r) => [r.id, r.what, r.pay, r.mark]), h.rows.map((r) => [r.id, r.what, r.pay, '']), 'and the same rows, none marked');
    assert.equal(plain(again.own), plain(W.earned(earned)), 'with what the deliveries brought before the reload');
  }
  if (how === 'just') await v.homeButton('skip');
  else {
    const share = (row) => W.money(Math.round(Number(row.pay.replace(/\D/g, '')) * 0.6));
    const keeps = (row) => W.money(Number(row.pay.replace(/\D/g, '')) - Math.round(Number(row.pay.replace(/\D/g, '')) * 0.6));
    await v.tapRow(0);
    h = await v.home();
    assert.deepEqual({ mark: h.rows[0].mark, who: plain(h.rows[0].who) }, { mark: 'otto', who: W.forOtto(share(h.rows[0]), keeps(h.rows[0])) }, `${lang}: the first row tapped is Otto's: 60% of its pay for the player, the rest for him`);
    assert.equal(h.step, W.pickYou);
    assert.deepEqual(h.go, { kind: 'send', label: W.sendOtto, on: true });
    await v.tapRow(1);
    h = await v.home();
    assert.deepEqual({ mark: h.rows[1].mark, who: h.rows[1].who }, { mark: 'you', who: W.you }, `${lang}: the second is the player's`);
    assert.equal(h.step, null);
    assert.deepEqual(h.go, { kind: 'drive', label: W.drive, on: true });
    await homeShot(v, `home-marked-${lang}-${viewport?.width ?? 'desktop'}.png`);
    // a marked row tapped again: the mark goes
    await v.tapRow(1);
    h = await v.home();
    assert.equal(h.rows[1].mark, '', `${lang}: a marked row tapped loses its mark`);
    await v.tapRow(1);
    assert.deepEqual(await v.board(), list, `${lang}: nothing is written by a tap`);
    assert.equal((await v.state()).cash, cash);
    await v.homeButton('go');
  }
  await v.page.waitForFunction(() => opening.stage() === 'done');
  const seen = await v.page.evaluate((w) => ({ trip: [...document.querySelectorAll('#toasts .toast')].some((t) => t.textContent === w), card: !document.querySelector('#mission').hidden, home: !document.querySelector('#opening-home').hidden }), W.ottoTrip);
  if (shots) {
    await v.page.screenshot({ path: path.join(shots, 'opening-otto-report.png') });
    console.log(`  ${path.join(shots, 'opening-otto-report.png')}`);
  }
  await v.steps(3);
  s = await v.state();
  console.log(`  ${lang}: closed with "${how === 'just' ? W.just : W.drive}": stage ${s.stage}, cash ${s.cash} (+${s.cash - cash}); "${W.ottoTrip}" on the screen: ${seen.trip}, a card or Home over it: ${seen.card || seen.home}; the Home button: ${JSON.stringify(s.button)}; on board: ${s.order ?? s.onBoard ?? 'nothing'}`);
  assert.equal(s.stage, 'done', `${lang}: the opening is done at home`);
  assert.equal(s.running, false);
  assert.equal(s.lawOff, false, `${lang}: the law is back`);
  assert.equal(s.target, null);
  assert.equal(s.cash, cash + 96, `${lang}: Otto's share is paid there, once`);
  assert.deepEqual(seen, { trip: true, card: false, home: false }, `${lang}: and said as a delivery, on the street, with nothing over it`);
  assert.equal(JSON.parse(s.kept).brought, true);
  assert.equal((await v.counts()).filter((w) => w === 'opening:done').length, 1, `${lang}: "opening done" once`);
  assert.equal(await v.page.evaluate(() => game.cars.every((c) => c.dent === 1)), true, 'knocks are harm');
  assert.deepEqual(s.button, { shown: true, label: W.home, badge: null }, `${lang}: the house button is the Home button, with no badge`);
  const now = await v.board();
  if (how === 'just') {
    assert.deepEqual(now, list, `${lang}: "Just drive" gives nothing out`);
    assert.equal(s.order ?? s.onBoard, null, `${lang}: no order on board`);
    assert.equal(s.guide, null);
    // nothing starts by itself afterwards: no job, no order, no card, no film, and Home does not come up again
    const q = await v.quietFor(secs);
    console.log(`  ${lang}: ${q.secs} game seconds after it, standing at home: ${q.seen.join('; ') || 'no card, no job, no order, no Home'}`);
    assert.deepEqual(q.seen, [], `${lang}: nothing unasked after "Just drive"`);
    assert.equal((await v.state()).cash, cash + 96, `${lang}: and nothing more is paid`);
  } else {
    assert.deepEqual(now.orders.map((o) => o.at), ['otto', 'mine', 'open', 'open', 'open'], `${lang}: one for Otto, one for the player`);
    assert.deepEqual({ id: now.out?.id, day: now.ottoDay }, { id: list.orders[0].id, day: 1 }, `${lang}: Otto is out on his`);
    assert.equal(s.order ?? s.onBoard, list.orders[1].id, `${lang}: the player's order is on board`);
    await v.page.waitForFunction((w) => !document.querySelector('#job').hidden && document.querySelector('#job').textContent.startsWith(w), W.aDelivery, { timeout: 180000 });
  }
  return { earned, list };
}

/**
 * The loop after the first visit was closed with "Drive" (English, a desktop): Otto's order and the player's
 * are out. `end.list`: the day's list as it was made. `counted`: the counts of the pages so far.
 */
/** the pause menu's first tab as it is on the screen: its line, its first row's buttons that show, and "Drive home" */
const menuTop = (v) => v.page.evaluate(() => {
  const row = [...document.querySelectorAll('#pane-game > .row button')].filter((b) => !b.hidden && b.getClientRects().length > 0);
  const w = document.querySelector('#btn-home-way');
  const shown = !w.hidden && w.getClientRects().length > 0;
  return {
    up: !document.querySelector('#pause').hidden, line: document.querySelector('#pause-line').textContent, row: row.map((b) => b.id),
    way: shown ? { text: w.textContent, back: getComputedStyle(w).backgroundColor, asContinue: getComputedStyle(w).backgroundColor === getComputedStyle(document.querySelector('#btn-continue')).backgroundColor } : null,
  };
});
/** the home of the kept record, in the loaded square */
const homeSpot = (v) => v.page.evaluate(() => {
  const p = JSON.parse(localStorage.getItem('haulage-opening')).places.home;
  const [x, y] = game.world.proj.toLocal(p.lon, p.lat);
  return { x, y };
});
/** what of Otto's report is on the road now: his line, the task, the way, the arrow's distance, and the game's time */
const beatNow = (v) => v.page.evaluate(() => {
  const p = JSON.parse(localStorage.getItem('haulage-opening')).places.home;
  const [hx, hy] = game.world.proj.toLocal(p.lon, p.lat);
  const job = document.querySelector('#job');
  return {
    s: window.gameS, said: [...document.querySelectorAll('#toasts .toast')].map((t) => t.textContent).find((t) => t.startsWith('Otto: ')) ?? null,
    job: job.hidden ? null : job.textContent, home: !!game.guide && Math.hypot(game.guide.x - hx, game.guide.y - hy) < 1,
    arrow: document.querySelector('#arrow').hidden ? null : document.querySelector('#arrow-m').textContent,
    card: !document.querySelector('#mission').hidden, up: document.querySelector('#opening-home')?.hidden === false, held: game.held,
  };
});
/**
 * The beat (the owner, 25 December 2026: "Arrow could lead home after some time let s say a few seconds felt like
 * free driving no mission then it pos up ... maybe some message pops up in the aftermath to stretch time?"),
 * watched from now, with Otto back and nothing on board: nothing at first, then his line with no card and the
 * game not held, then the task and the way home. Returns the game's seconds to his line and from it to the way,
 * and what was on the screen at both moments. `shot(name)` keeps a picture of each.
 */
async function beat(v, W, what, shot = null) {
  const t0 = (await beatNow(v)).s;
  let first = await beatNow(v);
  assert.deepEqual({ said: first.said, job: first.job, home: first.home }, { said: null, job: null, home: false }, `${what}: at first nothing: no line of his, no task, no way home`);
  // sampled until his line is up: nothing of it before
  let say = null;
  for (;;) {
    const b = await beatNow(v);
    if (b.said) {
      say = b;
      break;
    }
    assert.deepEqual({ job: b.job, home: b.home }, { job: null, home: false }, `${what}: nothing leads before his line (${(b.s - t0).toFixed(1)} s)`);
    assert.ok(b.s - t0 < 30, `${what}: his line comes: ${(b.s - t0).toFixed(1)} s and none`);
    await v.page.waitForTimeout(120);
  }
  assert.equal(say.said, `Otto: ${W.ottoAway}`, `${what}: his line`);
  assert.deepEqual({ card: say.card, up: say.up, held: say.held, job: say.job, home: say.home }, { card: false, up: false, held: false, job: null, home: false }, `${what}: his line is on the road: no card, no Home, the game not held, and nothing leads yet`);
  assert.ok(say.s - t0 >= 4.5 && say.s - t0 <= 8, `${what}: his line after about 6 s of the game's time: ${(say.s - t0).toFixed(1)}`);
  if (shot) await shot('say');
  let led = null;
  for (;;) {
    const b = await beatNow(v);
    if (b.home && b.job) {
      led = b;
      break;
    }
    assert.ok(b.s - say.s < 20, `${what}: the way comes: ${(b.s - say.s).toFixed(1)} s and none`);
    await v.page.waitForTimeout(120);
  }
  assert.ok(led.s - say.s >= 3 && led.s - say.s <= 6, `${what}: the task and the way about 4 s after his line: ${(led.s - say.s).toFixed(1)}`);
  assert.ok(led.job.startsWith(W.ottoNews) && FAR.test(led.job), `${what}: the task: ${led.job}`);
  // the arrow and the task agree (the arrow's distance is on the screen while its goal is out of view)
  await v.steps(3);
  const both = await beatNow(v);
  if (both.arrow) assert.equal(both.job.split(' · ').pop(), both.arrow, `${what}: the task's distance is the arrow's`);
  if (shot) await shot('task');
  console.log(`  ${what}: nothing for ${(say.s - t0).toFixed(1)} s of the game's time, then "${say.said}" (no card, the game not held), ${(led.s - say.s).toFixed(1)} s later the task "${both.job}" and the way home; the arrow: ${both.arrow || 'at its ring'}`);
  return { say: say.s - t0, led: led.s - say.s };
}
/** a task line that ends in a distance, as the game writes one */
const FAR = / · [\d.,]+\s?(m|km)$/;

async function loop(v, lang, end, counted) {
  const W = WORDS[lang];
  const [his, mine] = end.list.orders;
  const share = (o) => Math.round(o.pay * 0.6);
  const left = () => v.page.evaluate(() => opening.record.board.out?.left ?? null);
  /** Home opened with the button */
  const open = async () => {
    await v.page.locator('#btn-estate').click();
    const h = await v.home(400);
    assert.ok(h, 'the Home button opens Home');
    return h;
  };
  let s = await v.state();
  const cash0 = s.cash;
  const t0 = await v.page.evaluate(() => window.gameS);
  // every line that comes up under the task from here to the first page loaded again
  await v.page.evaluate(() => {
    window.saidLines = [];
    new MutationObserver(() => {
      for (const t of document.querySelectorAll('#toasts .toast')) if (!window.saidLines.includes(t.textContent)) window.saidLines.push(t.textContent);
    }).observe(document.querySelector('#toasts'), { childList: true, subtree: true, characterData: true });
  });
  const left0 = await left();
  // his time is a real drive's, by the order's distance (until 24 December 45 s of play, whatever the order)
  const whole = tripS(his.km);
  console.log(`  Otto is out on an order ${Math.round(his.km * 1000)} m from the home: ${left0.toFixed(1)} s of his ${whole} left (${(whole / 60).toFixed(1)} min of play)`);
  assert.ok(whole >= 160 && whole <= 419, `a delivery takes him minutes: ${whole} s`);
  assert.ok(left0 <= whole && left0 > whole - 10, `his delivery takes ${whole} s of the game's time: ${left0}`);

  // while Home holds the game, his clock stands (and the game makes no step)
  let h = await open();
  // Home says how long he is still out, in whole minutes of play, on his line and on his row
  const mins = Math.max(1, Math.ceil((await left()) / 60));
  assert.deepEqual({ at: h.at, line: h.line, says: plain(h.says) }, { at: 'home', line: 'out', says: W.ottoOut(mins) }, 'at home, Otto out: his line says the minutes left');
  assert.deepEqual([h.cash[0], h.cash[1]], [W.cash, W.money(cash0)], 'the cash row shows the cash now, his share of the opening in it');
  // (until the reviews of 24 December the open rows answered here: "Now tap one for yourself", a second row
  // marked "You", and "Drive" began the order on board again)
  assert.deepEqual(h.rows.map((r) => [r.mark, r.can, r.who && plain(r.who)]), [['out', false, W.outRow(mins)], ['you', false, W.you], ['', false, null], ['', false, null], ['', false, null]], 'his row says Otto, the player’s own says so, and with both out no row answers');
  assert.deepEqual({ step: h.step, go: h.go, heading: h.heading }, { step: null, go: null, heading: W.orders(3, 5) }, 'no second order is offered to the player, no yellow button, and the two that are out are not "open"');
  assert.deepEqual(h.rows.map((r) => r.dim), ['1', '1', '0.75', '0.75', '0.75'], 'the rows given out keep their full strength, the others are dimmed');
  const clock = await v.page.evaluate(() => game.job?.left ?? null);
  const held = { left: await left(), s: await v.page.evaluate(() => window.gameS) };
  await v.page.waitForTimeout(2500);
  const after = { left: await left(), s: await v.page.evaluate(() => window.gameS) };
  console.log(`  2.5 s with Home open: his clock ${held.left.toFixed(2)} → ${after.left.toFixed(2)}, the game's time ${held.s.toFixed(2)} → ${after.s.toFixed(2)}`);
  assert.deepEqual(after, held, 'the game and his clock stand while Home is open');
  await v.homeButton('skip');
  assert.equal((await v.state()).cash, cash0, 'nothing to report yet: nothing paid');
  {
    // the game runs again once Home is closed, so a tick or two may have passed before this reads the clock;
    // an order begun again would have its whole clock back, which is far more
    const now = await v.page.evaluate(() => game.job?.left ?? null);
    assert.ok(now !== null && now <= clock && clock - now < 1, `and the order on board has the clock it had: it was not begun again (${clock} → ${now})`);
  }

  // the player's order, driven: the game's own "Delivered", with nothing of the opening over it
  await v.carry(mine.id);
  const m = await v.deliveredMoment(W.delivered);
  console.log(`  the player's order delivered: line "${m.toast}", paid ${m.paid}; a card over it: ${m.card}; Home over it: ${await v.page.evaluate(() => !document.querySelector('#opening-home').hidden)}`);
  assert.ok(m.toast && !m.card && m.hud === 'visible', 'the game’s own "Delivered" shows');
  assert.equal(await v.page.evaluate(() => !document.querySelector('#opening-home').hidden), false, 'and Home is not over it');
  let b = await v.board();
  assert.deepEqual(b.own, { n: 1, sum: m.paid }, 'what the game paid is the player’s own result');
  assert.equal(b.orders[1].at, 'done');
  // "come home": the way leads home from here, and the task box says so (until the reviews of 24 December
  // nothing did, and the game's arrow led to a station). And no word about buying a first flat: the player
  // inherited one, and the house button is Home
  await v.steps(8);
  const homeward = await v.page.evaluate(async () => {
    const { T } = await import('/src/i18n.ts');
    const p = JSON.parse(localStorage.getItem('haulage-opening')).places.home;
    const [hx, hy] = game.world.proj.toLocal(p.lon, p.lat);
    const job = document.querySelector('#job');
    return { guide: !!game.guide && Math.hypot(game.guide.x - hx, game.guide.y - hy) < 1, job: job.hidden ? null : job.textContent };
  });
  console.log(`  after it: the way leads home: ${homeward.guide}; the task: ${homeward.job}`);
  assert.equal(homeward.guide, true, 'the way leads home after the player’s own delivery');
  assert.ok(homeward.job?.startsWith(W.home), `the task box says Home: ${homeward.job}`);

  // Otto's clock runs with the game's own time and with nothing else: it fell by what the game's time rose by
  // since "Drive" (the 2.5 s with Home open are in neither). He is still out: his drive takes minutes
  await v.steps(20);
  const ran = await v.page.evaluate(() => ({ left: opening.record.board.out?.left ?? null, s: window.gameS }));
  console.log(`  his clock: ${left0.toFixed(1)} → ${ran.left?.toFixed(1)} s while the game's time rose by ${(ran.s - t0).toFixed(1)} s`);
  assert.ok(ran.left !== null, 'he is still out');
  assert.ok(Math.abs(left0 - ran.left - (ran.s - t0)) < 1.5, `his clock runs with the game's time: ${left0 - ran.left} against ${ran.s - t0}`);
  assert.equal((await v.board()).owed.n, 0, 'and nothing is owed while he is out');
  // (the rest of his minutes is not waited for: the check moves his clock near its end by hand)
  await v.page.evaluate(() => void (opening.record.board.out.left = 3));
  await v.page.waitForFunction(() => !opening.record.board.out, null, { timeout: 600000 });
  await v.steps(3);
  s = await v.state();
  b = await v.board();
  console.log(`  Otto's delivery done (his clock moved to its last 3 s by hand); cash ${s.cash} (${cash0} + ${m.paid}); the Home button: ${JSON.stringify(s.button)}; lines up: ${(await v.toasts()).join(' | ') || 'none'}; lines since "Drive": ${(await v.page.evaluate(() => window.saidLines)).join(' | ')}; the car at ${await v.page.evaluate(() => game.car?.hp ?? 'on foot')}`);
  assert.deepEqual(b.owed, { n: 1, sum: share(his) }, 'his share is owed, once');
  assert.equal(s.cash, cash0 + m.paid, 'and not paid on the road');
  assert.ok(!(await v.toasts()).some((t) => t.includes('Otto')), 'no line says so on the road');
  assert.deepEqual(s.button, { shown: true, label: W.home, badge: '1' }, 'the Home button’s badge shows 1');
  assert.equal(await v.home(10), null, 'Home does not come up away from the home');

  // OTTO IS BACK WITH SOMETHING TO REPORT (the owner, 25 December 2026: "At this point the game told me Otto is
  // back from the first delivery but to me it seems nothing s going on"; "Yes build the task box, menu button and
  // badge"). The way already leads home here (the player's own delivery was just made): the task says why
  assert.ok(s.job?.startsWith(W.ottoNews) && FAR.test(s.job), `the task box says Otto has news, with a distance: ${s.job}`);
  // an order of the player's own on board: its task has the box, the menu offers no way home, the badge stays
  await v.page.evaluate(() => {
    const [px, py] = game.pos();
    const at = game.world.proj.toLngLat(px, py);
    game.startOrder({ id: 'test-order', pick: at, drop: game.world.proj.toLngLat(px + 150, py), pay: 50, fixed: true, say: '' });
  });
  await v.steps(6);
  s = await v.state();
  await v.page.locator('#btn-menu').click();
  let top = await menuTop(v);
  console.log(`  with an order on board: the task "${s.job}"; the badge ${s.button.badge}; the menu: "${top.line}" [${top.row.join('] [')}]`);
  assert.ok(s.job && !s.job.includes(W.ottoNews), `the order's task shows: ${s.job}`);
  assert.equal(s.button.badge, '1', 'the badge stays');
  assert.deepEqual({ up: top.up, way: top.way, news: top.line.includes(W.ottoNews) }, { up: true, way: null, news: false }, 'the menu offers no way home over an order');
  await v.page.locator('#btn-continue').click();
  // the order is put down: the line is back, with the straight distance; no way was set, nothing came up
  await v.page.evaluate(() => game.endOrder());
  await v.page.waitForFunction((w) => !document.querySelector('#job').hidden && document.querySelector('#job').textContent.startsWith(w), W.ottoNews, { timeout: 180000 });
  s = await v.state();
  assert.ok(FAR.test(s.job), `the line is back after the order, with a distance: ${s.job}`);
  assert.deepEqual(s.guide, await homeSpot(v), 'and the way leads home again at once, with no second wait');
  assert.equal(s.held, false, 'and the game is not held');
  assert.ok(!(await v.page.evaluate(() => window.saidLines)).some((t) => t.startsWith('Otto: ')), 'no line of Otto’s on the road: the way led home already as he came back');
  assert.equal(await v.home(6), null, 'nothing comes up');
  // the pause menu: the same line, and "Drive home" first, yellow as "Continue" is; the other buttons as ever
  await v.page.locator('#btn-menu').click();
  top = await menuTop(v);
  console.log(`  nothing on board: the task "${s.job}"; the menu: "${top.line}" [${top.row.join('] [')}]; "${top.way?.text}" on ${top.way?.back}`);
  assert.ok(top.up && top.line.startsWith(W.ottoNews) && FAR.test(top.line), `the menu's line says the same: ${top.line}`);
  assert.deepEqual(top.row, ['btn-home-way', 'btn-continue', 'btn-switch', 'btn-city'], '"Drive home" is the first button, before the three of every day');
  assert.deepEqual({ text: top.way.text, asContinue: top.way.asContinue }, { text: W.goHome, asContinue: true }, 'and it is yellow as "Continue" is');
  await homeShot(v, 'guide-menu-en-desktop.png');
  await v.page.locator('#btn-home-way').click();
  await v.page.waitForFunction(() => document.querySelector('#pause').hidden);
  await v.steps(4);
  s = await v.state();
  assert.deepEqual(s.guide, await homeSpot(v), 'tapped: the menu is closed and the way leads home');
  assert.ok(s.job?.startsWith(W.ottoNews) && FAR.test(s.job), `and the task still says why: ${s.job}`);
  assert.equal(s.cash, cash0 + m.paid, 'nothing is paid by any of it');
  await homeShot(v, 'guide-task-en-desktop.png');

  // home again: Home opens by itself, with both results on the same two cards
  await v.nearHome(0);
  h = await v.home(400);
  assert.ok(h, 'stopping at the home opens Home by itself');
  console.log(`  home again: ${h.name}: ${h.says} / ${h.today} · ${h.heading} / ${h.own} / ${h.step}`);
  assert.deepEqual({ first: h.first, at: h.at, line: h.line, says: h.says, today: h.today, heading: h.heading, own: h.own, n: h.rows.length },
    { first: 'false', at: 'home', line: 'back', says: W.ottoBack(W.money(share(his))), today: W.today(2, W.money(share(his) + 96)), heading: W.orders(3, 5), own: W.own(W.money(m.paid)), n: 3 });
  assert.deepEqual(h.parts, ['oh-otto', 'oh-cash', 'oh-h', 'oh-own', 'oh-step', 'oh-rows']);
  assert.equal((await v.state()).cash, cash0 + m.paid, 'nothing is paid while Home is open');
  await homeShot(v, 'home-again-en-desktop.png');

  // (this page saw one delivery, the player's own of the list: today's game says "One more delivery, and you can
  // buy yourself some property" after a first one. Not in the trial: the player inherited a flat)
  const lines = await v.page.evaluate(async () => ({ said: window.saidLines, flat: (await import('/src/i18n.ts')).T.oneMoreForFlat, delivered: game.delivered }));
  console.log(`  lines under the task since "Drive" (deliveries on this page: ${lines.delivered}): ${lines.said.join(' | ')}`);
  assert.ok(lines.said.some((t) => t.includes(W.delivered)), 'the lines were watched');
  assert.ok(!lines.said.includes(lines.flat), `no word about buying a first flat: ${lines.said.join(' | ')}`);
  // a page loaded again with Home open: it is closed, nothing was paid, his report is kept
  counted.push(...(await v.counts()));
  await v.page.reload();
  await v.landed();
  await v.steps(6);
  s = await v.state();
  const from = await v.nearHome(0).catch(() => null);
  console.log(`  a page loaded again with Home open: cash ${s.cash}; the Home button ${JSON.stringify(s.button)}; Home up: ${(await v.home(10)) !== null}`);
  assert.equal(s.cash, cash0 + m.paid, 'nothing paid by the reload');
  assert.equal(s.button.badge, '1', 'his report is kept');
  assert.equal(from, 0, 'the home is in this square');
  assert.equal(await v.home(20), null, 'standing at the home after the reload, Home does not come up by itself');
  assert.equal(await v.page.evaluate(() => game.run.over), true, 'the visit after the opening begins in open play, not with a run of three');
  h = await open();
  assert.deepEqual({ line: h.line, own: h.own, heading: h.heading }, { line: 'back', own: W.own(W.money(m.paid)), heading: W.orders(3, 5) }, 'the same result after the reload');
  await v.homeButton('skip');
  await v.steps(2);
  s = await v.state();
  const paid = await v.toasts();
  console.log(`  closed with "Just drive": cash ${s.cash} (+${s.cash - cash0 - m.paid}); lines up: ${paid.join(' | ')}; the badge: ${s.button.badge}`);
  assert.equal(s.cash, cash0 + m.paid + share(his), 'Otto’s share is paid as Home is closed at home');
  assert.ok(paid.includes(W.ottoPaid(W.money(share(his)))), 'and said as a delivery after the screen is gone');
  assert.equal(s.button.badge, null);
  assert.deepEqual((await v.board()).owed, { n: 0, sum: 0 });
  // Home has reported: away from the home again, the line, the menu's button and the badge are gone
  await v.nearHome(200);
  await v.steps(6);
  s = await v.state();
  await v.page.locator('#btn-menu').click();
  {
    const top = await menuTop(v);
    console.log(`  after the report, 200 m from the home: the task ${JSON.stringify(s.job)}; the badge ${s.button.badge}; the menu: "${top.line}" [${top.row.join('] [')}]`);
    assert.equal(s.job, null, 'no task line once Home has reported');
    assert.equal(s.button.badge, null);
    assert.deepEqual({ way: top.way, row: top.row, news: top.line.includes(W.ottoNews) }, { way: null, row: ['btn-continue', 'btn-switch', 'btn-city'], news: false }, 'and the menu is as ever');
  }
  await v.page.locator('#btn-continue').click();
  // and once: over another page loaded again, and another closing of Home
  counted.push(...(await v.counts()));
  await v.page.reload();
  await v.landed();
  await v.steps(6);
  await v.nearHome(0);
  h = await open();
  assert.deepEqual({ line: h.line, says: h.says, own: h.own, today: h.today }, { line: 'ready', says: W.ottoReady, own: null, today: W.today(2, W.money(share(his) + 96)) }, 'nothing more to report: his day counts his delivery of the opening and the one of the list');
  await v.homeButton('skip');
  await v.steps(2);
  assert.equal((await v.state()).cash, cash0 + m.paid + share(his), 'paid once, over a page loaded again');
  const cash1 = cash0 + m.paid + share(his);

  // standing there it does not open again; nor after 30 m; after 60 m away and back it does
  assert.equal(await v.home(40), null, 'closed while standing there: it stays closed');
  let d = await v.nearHome(30);
  await v.steps(5);
  await v.nearHome(0);
  assert.equal(await v.home(40), null, `${d} m away and back: not yet`);
  d = await v.nearHome(60);
  await v.steps(5);
  await v.nearHome(0);
  assert.ok(await v.home(400), `${d} m away and back: Home opens by itself`);
  console.log(`  closed while standing at the home: stays closed; 30 m away and back: closed; ${d} m away and back: open`);
  await v.homeButton('skip');

  // the button away from the home: the same two cards to read, and the way home
  d = await v.nearHome(200);
  await v.steps(5);
  h = await open();
  console.log(`  ${d} m from the home, the button: ${h.name}: ${h.says} · ${h.heading} · rows that answer: ${h.rows.filter((r) => r.can).length} of ${h.rows.length} · [${h.go?.label}] [${h.skip.label}]`);
  assert.ok(d > 40, `away from the home: ${d} m`);
  assert.deepEqual({ at: h.at, line: h.line, step: h.step, n: h.rows.length, can: h.rows.some((r) => r.can), go: h.go, skip: h.skip },
    { at: 'away', line: 'ready', step: null, n: 3, can: false, go: { kind: 'way', label: W.wayHome, on: true }, skip: { kind: 'back', label: W.backToDriving } });
  assert.deepEqual(h.parts, ['oh-otto', 'oh-cash', 'oh-h', 'oh-rows'], 'the same two cards and the cash row');
  await v.page.evaluate(() => document.querySelector('#opening-home .oh-row').click());
  assert.ok((await v.home()).rows.every((r) => r.mark === ''), 'the rows do not answer');
  await homeShot(v, 'home-away-en-desktop.png');
  const keptAway = (await v.state()).kept;
  await v.homeButton('go');
  await v.steps(4);
  s = await v.state();
  const homeAt = await v.page.evaluate(() => {
    const p = JSON.parse(localStorage.getItem('haulage-opening')).places.home;
    const [x, y] = game.world.proj.toLocal(p.lon, p.lat);
    return { x, y };
  });
  console.log(`  "Show the way home": the task "${s.job}"; cash ${s.cash}`);
  assert.deepEqual(s.guide, homeAt, 'the way leads home');
  assert.ok(s.job?.startsWith(W.home), `the task names Home: ${s.job}`);
  assert.equal(s.cash, cash1, 'nothing is paid away from home');
  assert.deepEqual({ ...JSON.parse(s.kept), s: 0 }, { ...JSON.parse(keptAway), s: 0 }, 'and nothing is written by it');
  await v.nearHome(0);
  h = await v.home(400);
  assert.ok(h && h.at === 'home', 'led home and stopped there: Home opens by itself');
  assert.equal((await v.state()).guide, null, 'and the way ends');

  // a lost order: the player's alone, its clock run out by hand
  await v.tapRow(0);
  await v.tapRow(1);
  await v.tapRow(0);
  h = await v.home();
  assert.deepEqual(h.rows.map((r) => r.mark), ['', 'you', ''], 'Otto’s mark taken off again: the player’s alone');
  assert.deepEqual(h.go, { kind: 'drive', label: W.drive, on: true });
  const lost = h.rows[1].id;
  await v.homeButton('go');
  await v.page.waitForFunction((id) => game.job?.order === id, lost, { timeout: 180000 });
  assert.equal((await v.board()).out, undefined, 'Otto was given none');
  await v.page.evaluate(() => void (game.job.left = 0.01));
  await v.page.waitForFunction((id) => JSON.parse(localStorage.getItem('haulage-opening')).board.orders.find((o) => o.id === id).at === 'open' && !game.order && !game.job, lost, { timeout: 180000 });
  await v.steps(10);
  s = await v.state();
  console.log(`  the player's order, too late: open again; cash ${s.cash}; on board: ${s.order ?? s.onBoard ?? 'nothing'}`);
  assert.equal(s.cash, cash1, 'nothing was paid for it');
  assert.equal(s.order ?? s.onBoard, null, 'and it is not begun again by itself');
  assert.deepEqual((await v.board()).own, { n: 0, sum: 0 });

  // a page loaded again with the player's order on board and Otto out
  h = await open();
  assert.equal(h.rows.length, 3, 'the lost order is in the list again');
  await v.tapRow(0);
  await v.tapRow(1);
  const [ottos, players] = h.rows.map((r) => r.id);
  await v.homeButton('go');
  await v.page.waitForFunction((id) => game.job?.order === id, players, { timeout: 180000 });
  // (his clock is written every five seconds of the game's time)
  const ottosWhole = tripS(end.list.orders.find((o) => o.id === ottos).km);
  await v.page.waitForFunction((w) => (JSON.parse(localStorage.getItem('haulage-opening')).board.out?.left ?? w) < w, ottosWhole, { timeout: 180000 });
  b = await v.board();
  assert.equal(b.orders.find((o) => o.id === players).at, 'mine');
  assert.ok(Number.isFinite(b.out.at) && Math.abs(b.out.at - Date.now()) < 120000, `the moment of the writing is kept with his clock: ${b.out.at}`);
  counted.push(...(await v.counts()));
  // Otto's trip goes on while the game is closed. The page is loaded again as if it had been closed for a minute:
  // as the next page starts, before the game reads its record, the moment kept with his clock is moved back by
  // what `test-away` says (the page writes the true moment as it goes, so it cannot be moved before)
  await v.page.addInitScript(() => {
    const ms = Number(localStorage.getItem('test-away'));
    if (!ms) return;
    localStorage.removeItem('test-away');
    const r = JSON.parse(localStorage.getItem('haulage-opening') ?? 'null');
    if (!r?.board?.out?.at) return;
    r.board.out.at -= ms;
    localStorage.setItem('haulage-opening', JSON.stringify(r));
  });
  const closedFor = async (ms) => {
    await v.page.evaluate((ms) => localStorage.setItem('test-away', String(ms)), ms);
    const t = Date.now();
    await v.page.reload();
    // (the record as the page left it, read before the game goes on)
    await v.page.waitForFunction(() => window.opening?.record?.board, null, { timeout: 180000 });
    const first = await v.page.evaluate(() => opening.record.board.out?.left ?? null);
    await v.landed();
    await v.steps(4);
    return { first, wall: (Date.now() - t) / 1000 };
  };
  const written = await v.page.evaluate(() => opening.record.board.out.left);
  const minute = await closedFor(60000);
  s = await v.state();
  const live = await v.page.evaluate(() => ({ left: opening.record.board.out?.left ?? null, at: opening.record.board.orders.map((o) => o.at) }));
  console.log(`  a page loaded again after a minute closed, with the player's order on board and Otto out: on board now: ${s.order ?? s.onBoard ?? 'nothing'}; the list: ${live.at.join(', ')}; his clock: ${written.toFixed(1)} s as the page went, ${minute.first?.toFixed(1)} s as the next one read it, ${live.left?.toFixed(1)} s now (the loading took ${minute.wall.toFixed(1)} s); cash ${s.cash}`);
  assert.equal(s.order ?? s.onBoard, null, 'the game keeps no order over a reload');
  assert.ok(!live.at.includes('mine') && live.at.filter((a) => a === 'open').length === 2, 'the player’s order is open again');
  // the minute is gone from his delivery, and with it only the seconds the loading itself took
  assert.ok(minute.first !== null && minute.first <= written - 60 + 0.5 && minute.first >= written - 60 - minute.wall - 1, `the minute the page was closed is taken off his delivery: ${written} → ${minute.first}`);
  assert.ok(live.left !== null && live.left <= minute.first, 'and his clock goes on from there');
  assert.equal(s.cash, cash1, 'nothing paid, nothing lost');
  assert.equal((await v.board()).owed.n, 0, 'and nothing owed yet');
  // THE PAGE OUT OF SIGHT, AND SEEN AGAIN (no page loaded): the menu comes up by itself as the page goes, and the
  // game waits behind it; Otto ends his delivery meanwhile, by the wall clock. Seen again, the Home button has its
  // number and the menu its line and button at once. (Until 25 December the button was painted in a running
  // frame only: it showed no number until the menu was closed, which is what the owner saw on his iPad)
  await v.nearHome(200);
  await v.steps(6);
  const gone = await v.page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { get: () => window.testHidden === true, configurable: true });
    window.testHidden = true;
    document.dispatchEvent(new Event('visibilitychange'));
    return { menu: !document.querySelector('#pause').hidden, badge: document.querySelector('#estate-free').hidden ? null : document.querySelector('#estate-free').textContent, out: !!opening.record.board.out };
  });
  assert.deepEqual(gone, { menu: true, badge: null, out: true }, 'out of sight: the menu is up, Otto is still out');
  const back = await v.page.evaluate(() => {
    // an hour later by the wall clock
    const real = Date.now;
    Date.now = () => real.call(Date) + 3600000;
    window.testHidden = false;
    document.dispatchEvent(new Event('visibilitychange'));
    Date.now = real;
    delete document.hidden;
    return { out: !!opening.record.board.out, owed: opening.record.board.owed.n, badge: document.querySelector('#estate-free').hidden ? null : document.querySelector('#estate-free').textContent };
  });
  {
    const top = await menuTop(v);
    console.log(`  the page out of sight for an hour with Otto out, and seen again: Otto out: ${back.out}; owed ${back.owed}; the Home button's badge at once: ${back.badge}; the menu: "${top.line}" [${top.row.join('] [')}]`);
    assert.deepEqual(back, { out: false, owed: 1, badge: '1' }, 'seen again: he is back, and the badge shows 1 with the menu still up');
    assert.ok(top.up && top.line.startsWith(W.ottoNews) && FAR.test(top.line), `the menu that came up by itself says so: ${top.line}`);
    assert.equal(top.row[0], 'btn-home-way', 'with "Drive home" first');
    await homeShot(v, 'guide-seen-again-en-desktop.png');
  }
  // "Continue": the beat begins as the game goes on. Nothing, his line, the task and the way home
  await v.page.locator('#btn-continue').click();
  await v.page.waitForFunction(() => document.querySelector('#pause').hidden);
  await beat(v, W, 'seen again and "Continue"', async (k) => homeShot(v, `beat-${k}-en-desktop.png`));
  assert.equal((await v.state()).cash, cash1, 'nothing paid on the road');
  {
    // FREE PLAY IS NOT BLOCKED while the way leads home: a station's package is still there, and stopping at
    // it asks as ever; the job taken has the task and the way; after it both lead home again, with no second line
    const at = await v.page.evaluate(() => {
      game.moved = true;
      const [px, py] = game.pos();
      const m = game.pickups.filter((q) => q.kind).map((q) => ({ q, p: game.local(q) })).sort((a, b) => Math.hypot(a.p[0] - px, a.p[1] - py) - Math.hypot(b.p[0] - px, b.p[1] - py))[0];
      if (!m) return null;
      Object.assign(game.car ?? game.me, { x: m.p[0], y: m.p[1], vx: 0, vy: 0 });
      return { kind: m.q.kind, n: game.pickups.length };
    });
    assert.ok(at, 'a station’s package lies out while the way leads home');
    const c = await v.card(400);
    assert.ok(c, `stopped at a station's package (${at.kind}) with the way leading home: its card asks`);
    await v.yes();
    await v.page.waitForFunction(() => !!game.job, null, { timeout: 180000 });
    await v.steps(6);
    s = await v.state();
    console.log(`  with the way leading home, stopped at a station's package (${at.kind}, ${at.n} lying out): the card "${c.title}"; taken: the task "${s.job}"; the way home: ${JSON.stringify(s.guide)}`);
    assert.ok(s.job && !s.job.includes(W.ottoNews), `the job's task has the box: ${s.job}`);
    assert.equal(s.guide, null, 'and the way is the job’s');
    assert.equal(s.button.badge, '1');
    // the job is put down (its clock run out by hand)
    await v.page.evaluate(() => void (game.job.left = 0.01));
    await v.page.waitForFunction(() => !game.job, null, { timeout: 180000 });
    await v.page.waitForFunction((w) => !document.querySelector('#job').hidden && document.querySelector('#job').textContent.startsWith(w), W.ottoNews, { timeout: 180000 });
    const t = (await beatNow(v)).s;
    s = await v.state();
    assert.deepEqual(s.guide, await homeSpot(v), 'after the job the way leads home again at once');
    // and no second line of his in the next 12 s of the game's time
    for (;;) {
      const b = await beatNow(v);
      assert.equal(b.said, null, 'no second line of Otto’s');
      if (b.s - t >= 12) break;
      await v.page.waitForTimeout(250);
    }
    assert.equal((await v.state()).cash, cash1, 'nothing paid on the road');
  }
  // closed for twelve days: he ends his one delivery, and no more than that. Nothing is paid at the loading
  const days12 = await closedFor(12 * 86400000);
  s = await v.state();
  b = await v.board();
  console.log(`  a page loaded again after twelve days closed: Otto out: ${!!b.out}; owed ${JSON.stringify(b.owed)}; cash ${s.cash}; the Home button: ${JSON.stringify(s.button)}`);
  assert.equal(days12.first, null, 'he was back as the page read its record');
  assert.equal(b.owed.n, 1, 'owed once');
  assert.equal(s.button.badge, '1');
  assert.equal(s.cash, cash1);
  const owedNow = (await v.board()).owed.sum;
  assert.equal(owedNow, share(end.list.orders.find((o) => o.id === ottos)));

  // the days: all of a list delivered (set by hand in the record) makes the next one order longer, up to ten
  const finish = () => v.page.evaluate(() => {
    const b = opening.record.board;
    b.orders = b.orders.map((o) => ({ ...o, at: 'done', by: o.by ?? 'me' }));
    delete b.out;
    localStorage.setItem('haulage-opening', JSON.stringify(opening.record));
  });
  const days = [];
  let cash = cash1;
  for (let day = 2; day <= 8; day++) {
    await finish();
    await v.nearHome(0);
    // (what Otto still has to report is said on the visit that turns the day too: it showed no figure of his)
    const owed = (await v.board()).owed.sum;
    h = await open();
    b = await v.board();
    const was = Math.min(10, day + 3);
    const now = Math.min(10, day + 4);
    days.push(h.rows.length);
    console.log(`  day ${b.day}: ${h.rows.length} rows; ${h.name}: ${h.says} · ${h.heading}`);
    assert.deepEqual({ day: b.day, demand: b.demand, rows: h.rows.length, heading: h.heading, line: h.line, says: h.says },
      { day, demand: now, rows: now, heading: W.orders(now, now), line: was === 10 ? 'full' : 'newDay', says: (owed ? W.brought(W.money(owed)) + ' ' : '') + (was === 10 ? W.full : W.newDay(was, now)) });
    if (day === 2) assert.ok(owed > 0, 'the first day turned has a delivery of Otto’s to report');
    assert.ok(b.orders.every((o) => o.pay >= 120 && o.at === 'open'), 'each worth the rent given up');
    if (day === 2) await homeShot(v, 'home-day2-en-desktop.png');
    if (day === 7) await homeShot(v, 'home-ten-en-desktop.png');
    await v.homeButton('skip');
    await v.steps(2);
    if (day === 2) {
      cash += owedNow;
      assert.equal((await v.state()).cash, cash, 'what Otto was owed from the day before is paid as this visit closes');
    }
  }
  assert.deepEqual(days, [6, 7, 8, 9, 10, 10, 10], 'five, then one more for each day completed, up to ten and no further');
  // an unfinished list stays: opened again, the same day
  h = await open();
  assert.deepEqual({ rows: h.rows.length, line: h.line, day: (await v.board()).day }, { rows: 10, line: 'ready', day: 8 }, 'an unfinished list does not refill');
  await v.homeButton('skip');
  await v.steps(2);
  // Otto is off for the day once nothing of the list is left for him: here his ten of a day are reached (set by
  // hand in the record) while orders are open. With one less he is ready, and with orders open for him never off
  const given = (n) => v.page.evaluate((n) => {
    opening.record.board.ottoDay = n;
    localStorage.setItem('haulage-opening', JSON.stringify(opening.record));
  }, n);
  await given(10);
  h = await open();
  console.log(`  Otto with his ten of the day given: ${h.name}: ${h.says} (${h.line}); rows that answer: ${h.rows.filter((r) => r.can).length} of ${h.rows.length}`);
  assert.deepEqual({ line: h.line, says: h.says }, { line: 'off', says: W.ottoOff }, 'off for the day');
  await homeShot(v, 'home-otto-off-en-desktop.png');
  await v.homeButton('skip');
  await v.steps(2);
  await given(9);
  h = await open();
  assert.deepEqual({ line: h.line, says: h.says }, { line: 'ready', says: W.ottoReady }, 'with an order still open for him he is not off');
  await v.homeButton('skip');
  await v.steps(2);
  await given(0);
  s = await v.state();
  assert.equal(s.cash, cash, 'and nothing was paid for the days set by hand');
  assert.equal(s.order ?? s.onBoard, null);
  counted.push(...(await v.counts()));
  assert.equal(counted.filter((w) => w === 'opening:done').length, 1, '"opening done" once over all of it');
  assert.deepEqual([...new Set(counted.filter((w) => /^(opening|otto):/.test(w)).map((w) => w.split(':')[1]))].filter((w) => !['begin', 'lawyer', 'bank', 'home', 'delivered', 'pump', 'repaired', 'done', 'offered', 'no', 'again', 'yes2'].includes(w) && !w.startsWith('home-')), [], 'Home counts nothing new');
}

/** A fresh browser put at the way home (the stage `back`) by its kept record, and the page loaded again: it starts at the home. */
async function atWayHome(lang, viewport) {
  const v = await visit(['haulage', 'nochristmas'], { lang, viewport });
  await v.steps(3);
  await v.page.evaluate(() => {
    Object.assign(opening.record, { stage: 'back', debt: false, rent: true, free: true, otto: true, earned: 330 });
    localStorage.setItem('haulage-opening', JSON.stringify(opening.record));
  });
  await v.page.reload();
  await v.landed();
  return v;
}

/**
 * The free repair over pages loaded again (English, a desktop), from a record set on the way to the pump: the
 * card is up and the page is loaded again (the van is still to be repaired, and the card comes again at the
 * pump); the button is tapped and the page is loaded again (the repair was had: none is due, and Otto asks).
 * The repair is neither lost nor had twice.
 */
async function repairOverReload() {
  const v = await visit(['haulage', 'nochristmas']);
  await v.steps(3);
  await v.page.evaluate(() => {
    Object.assign(opening.record, { stage: 'pump', debt: false, rent: true, free: false, earned: 120 });
    localStorage.setItem('haulage-opening', JSON.stringify(opening.record));
  });
  const atPump = async () => {
    await v.page.reload();
    await v.landed();
    await v.steps(3);
    assert.equal(await v.getIn(), 'van', 'a page loaded again on the way to the pump starts beside a van');
    await v.steps(3);
    return v.state();
  };
  let s = await atPump();
  assert.deepEqual({ stage: s.stage, hp: s.hp }, { stage: 'pump', hp: 33 });
  await v.stand('pump');
  let c = await v.card(400);
  assert.equal(c?.yes, WORDS.en.repairFree, 'the free repair’s card is up');
  // the page is loaded again with the card up
  s = await atPump();
  console.log(`  a page loaded again with the free repair's card up: stage ${s.stage}, the van at ${s.hp}, the repair had: ${JSON.parse(s.kept).free}; counted on this page: ${(await v.counts()).filter((w) => /repaired|pump:/.test(w)).join(', ') || 'no repair'}`);
  assert.deepEqual({ stage: s.stage, hp: s.hp, free: JSON.parse(s.kept).free }, { stage: 'pump', hp: 33, free: false }, 'the van is still to be repaired: the repair was not lost and not had');
  await v.stand('pump');
  c = await v.card(400);
  assert.deepEqual({ title: c?.title, yes: c?.yes, no: c?.no }, { title: WORDS.en.repairTitle, yes: WORDS.en.repairFree, no: null }, 'the card comes again at the pump');
  const cash = s.cash;
  await v.yes();
  s = await v.state();
  const once = (await v.counts()).filter((w) => w === 'pump:free' || w === 'opening:repaired');
  assert.deepEqual({ stage: s.stage, hp: s.hp, cash: s.cash, free: JSON.parse(s.kept).free, once }, { stage: 'offer', hp: 100, cash, free: true, once: ['opening:repaired', 'pump:free'] }, 'the button: repaired, for nothing, counted once');
  // and loaded again after the button: no free repair is due; a van in need of one at the pump gets no card, and the way leads home to Otto's offer
  await v.page.reload();
  await v.landed();
  await v.steps(3);
  await v.getIn();
  await v.page.evaluate(() => {
    game.car.hp = 60;
    const p = opening.places().pump;
    Object.assign(game.car, { x: p.x, y: p.y, vx: 0, vy: 0 });
  });
  c = await v.card(400);
  s = await v.state();
  console.log(`  a page loaded again after the button: stage ${s.stage}; at the pump with the van at ${s.hp}: the card "${c?.text}" [${c?.yes}]; counted on this page: ${(await v.counts()).filter((w) => /repaired|pump:/.test(w)).join(', ') || 'no repair'}`);
  assert.deepEqual({ stage: s.stage, hp: s.hp, text: c?.text ?? null }, { stage: 'offer', hp: 60, text: null }, 'no second free repair, and no card');
  assert.ok(s.job?.startsWith(WORDS.en.backHome), `the task leads home, to Otto’s offer: ${s.job}`);
  assert.deepEqual((await v.counts()).filter((w) => w === 'pump:free' || w === 'opening:repaired'), [], 'and none is counted again');
  await v.ctx.close();
}

/** HOME_ONLY: the first visit and the loop, from a record set at the way home (English, a desktop). */
async function homeAlone() {
  console.log('Home alone, from a record set at the way home: the first visit (a page loaded again with it up), closed with “Drive”');
  let v = await atWayHome('en');
  const counted = [];
  const cash = (await v.state()).cash;
  const end = await firstVisit(v, 'en', { cash, reload: true, counted });
  console.log('The loop after it');
  await loop(v, 'en', end, counted);
  await v.ctx.close();
  console.log('And closed with “Just drive”');
  v = await atWayHome('en');
  await firstVisit(v, 'en', { cash: (await v.state()).cash, how: 'just', secs: 60 });
  await v.ctx.close();
}

/**
 * The look of Home as it is on the screen: the paintings the stylesheet computed, loaded (their natural width;
 * 0 for one that did not arrive), their boxes, and the one yellow button.
 */
async function homeLook(v) {
  return v.page.evaluate(async () => {
    const r = document.querySelector('#opening-home');
    const art = async (e, pseudo) => {
      if (!e) return null;
      const st = getComputedStyle(e, pseudo);
      const u = /url\("?([^")]+)"?\)/.exec(st.backgroundImage)?.[1];
      if ((pseudo && st.content === 'none') || !u) return null;
      const i = new Image();
      i.src = u;
      await i.decode().catch(() => undefined);
      return { file: u.split('/').pop().replace(/\.webp.*$/, ''), wide: i.naturalWidth, w: Math.round(parseFloat(st.width)), h: Math.round(parseFloat(st.height)) };
    };
    const card = r.querySelector('.oh');
    return {
      body: document.body.classList.contains('haulage'), radius: getComputedStyle(card).borderTopLeftRadius,
      yard: await art(r.querySelector('.oh-head'), '::before'), face: await art(r.querySelector('.oh-face'), null),
      otto: await art(r.querySelector('.oh-row[data-mark="otto"], .oh-row[data-mark="out"]'), '::after'), you: await art(r.querySelector('.oh-row[data-mark="you"]'), '::after'),
      plain: await art(r.querySelector('.oh-row[data-mark=""]'), '::after'),
      yellow: [...r.querySelectorAll('button')].filter((b) => !b.hidden && getComputedStyle(b).backgroundColor === 'rgb(255, 212, 0)').length,
    };
  });
}

/**
 * Every card of the opening on this screen, in the page's language: put up through the opening's own card
 * function and its own mark (`opening.host.card`, `opening.host.look`: what `OpeningUi` calls), with the words
 * of the game's own table, measured (`painted`) and answered by its button. Then the pump's paid repair through
 * the pump's card function, and last a card through the game's card function alone, as every card of today's
 * game comes: it must not be painted. With HOME_SHOT a picture of each.
 */
async function cardsOnPhone(v, lang, viewport) {
  const cards = await v.page.evaluate(async () => {
    const { T, money } = await import('/src/i18n.ts');
    const price = money(40);
    return [
      ['lawyer', 'lawyer', T.openingLawyer, T.openingLawyerSays, T.gotIt, ''], ['bank', 'bank', T.openingBank, T.openingBankSays, T.gotIt, ''],
      ['gate', 'gate', 'Otto', T.openingOttoGate, T.gotIt, ''], ['gate-delivery', 'gate', 'Otto', T.openingOttoDelivery, T.takeJob, ''],
      ['customer', 'customer', T.openingCustomer, T.openingCustomerSays, T.gotIt, ''], ['breakdown', 'breakdown', T.openingVan, T.openingBreakdown, T.gotIt, ''],
      ['free-repair', 'free', T.openingAtPump, T.openingPumpSays, T.openingRepairFree, '', '', [{ label: T.openingVan, now: T.openingThirdLeft, bar: 33 }, { label: T.openingPrice, struck: price, now: T.openingOnHouse }], T.openingRepair],
      ['offer', 'offer', T.openingAtPump, T.openingOttoComeHome, T.gotIt, '', '', null, 'Otto'],
      ['paid-repair', 'pump', T.thePump, T.pumpRepairText(price), T.pumpRepairYes(price), T.notNow, T.pumpRepairTitle],
    ];
  });
  const gone = () => v.page.waitForFunction(() => document.querySelector('#mission').hidden);
  const sizes = [];
  // (the paid repair's painting is the uncle's van: the car at the pump is one here)
  await v.page.evaluate(() => {
    const [px, py] = game.pos();
    if (game.car?.kind !== 'van') game.seat(game.cars.filter((c) => c.kind === 'van' && !c.gone && c.driver === 'none')[0] ?? game.place('van', px, py, 0));
  });
  for (const [name, look, kicker, text, yes, no, title, fact, head] of cards) {
    await v.page.evaluate(([look, kicker, text, yes, no, title, fact, head]) => {
      // (the paid repair is the pump's own card: its host's card function marks it by itself)
      if (title) return void pump.host.card(title, text, yes, no, () => undefined, kicker);
      opening.host.card(head || opening.company(), text, yes, no, () => undefined, kicker);
      opening.host.look(look, fact ?? undefined);
    }, [look, kicker, text, yes, no, title ?? '', fact ?? null, head ?? '']);
    const m = await painted(v, `${lang}, ${viewport.width} × ${viewport.height}, ${name}`, look);
    if (fact) assert.deepEqual(factsOf(m), freeFacts(WORDS[lang]), `${lang}, ${viewport.width} px, ${name}: the van's condition with its bar, the price struck out on one line, on the house`);
    sizes.push(`${name} ${m.card[1]}`);
    await homeShot(v, `card-${name}-${lang}-${viewport.width}.png`);
    await v.page.locator('#btn-mission-yes').click();
    await gone();
  }
  console.log(`  ${lang}, ${viewport.width} × ${viewport.height}: the opening's cards, each whole in view, px high: ${sizes.join(', ')}`);
  // a card of today's game after a painted one: the game's card function takes the mark off
  await v.page.evaluate(() => {
    opening.host.card(opening.company(), 'x', 'y', '', () => undefined, 'Otto');
    opening.host.look('gate');
  });
  await painted(v, `${lang}: a painted card`, 'gate');
  await v.page.locator('#btn-mission-yes').click();
  await gone();
  await v.page.evaluate(() => opening.host.card('A job', 'An ordinary card of the game.', 'Yes', 'No', () => undefined));
  const m = await painted(v, `${lang}, ${viewport.width} px: a card of today's game after a painted one`, null);
  console.log(`  ${lang}, ${viewport.width} px: a card through the game's own card function right after a painted one: mark ${m.opening}, corners ${m.radius}, padding ${m.padding}`);
  await v.page.locator('#btn-mission-no').click();
  await gone();
}

/**
 * A visit whose paintings never arrive (every request for `home-art` is cut off): Home still opens with its
 * words, rows and buttons, a row can be marked and "Drive" ends the first visit; a card still shows its words
 * and answers. The boxes of the paintings stay in the colour under them.
 */
async function withoutPaintings() {
  const viewport = { width: 320, height: 568 };
  const v = await visit(['haulage', 'nochristmas'], { viewport, noArt: true });
  await v.steps(3);
  await v.page.evaluate(() => {
    Object.assign(opening.record, { stage: 'back', debt: false, rent: true, free: true, otto: true, earned: 330 });
    localStorage.setItem('haulage-opening', JSON.stringify(opening.record));
  });
  await v.page.reload();
  await v.landed();
  const h = await v.home(400);
  assert.ok(h, 'without paintings: Home opens');
  const l = await homeLook(v);
  assert.deepEqual({ yard: l.yard?.wide, face: l.face?.wide }, { yard: 0, face: 0 }, 'the paintings did not arrive (the check cut them off)');
  assert.equal(plain(h.says), WORDS.en.ottoFirst);
  assert.equal(h.rows.length, 5);
  await v.tapRow(0);
  await v.tapRow(1);
  await homeShot(v, 'home-without-paintings-320.png');
  await v.homeButton('go');
  await v.page.waitForFunction(() => opening.stage() === 'done');
  await v.steps(3);
  const s = await v.state();
  assert.ok(s.order ?? s.onBoard, 'without paintings: "Drive" put the order on board');
  await v.page.evaluate(() => {
    opening.host.card('Otto', 'Two deliveries are waiting.', 'Take one, Otto', "I'll drive myself", (yes) => void (window.answered = yes), 'At the pump');
    opening.host.look('offer');
  });
  const m = await painted(v, 'without paintings: Otto’s offer', 'offer');
  await homeShot(v, 'card-without-paintings-320.png');
  await v.page.locator('#btn-mission-no').click();
  await v.page.waitForFunction(() => document.querySelector('#mission').hidden);
  assert.equal(await v.page.evaluate(() => window.answered), false, 'without paintings: the card answers');
  console.log(`  without paintings (every request for home-art cut off; ${v.art.length} were asked for): Home opened, two rows marked, "Drive" ended the first visit; a card ${m.card.join(' × ')} px answered`);
  assert.ok(v.art.length > 0, 'the paintings were asked for');
  await v.ctx.close();
}

/**
 * The owner's four points of 25 December on a phone, in a language, from a record set on the way to the pump:
 * Otto's one line at the pump; the drive home and the first visit to Home as one fixed step (measured: all of
 * it in view, every button 44 px); after the player's own delivery the list, with Otto's row and the player's
 * told apart; Otto sent alone, and Home read again: the bar of his delivery and, once, his line about the taxi
 * with its button, which closes Home and begins a fare as the game's own button does; and the ring at the home
 * while the way leads there. With HOME_SHOT a picture of each, named "v4-...".
 */
async function fourPoints(lang, viewport) {
  const W = WORDS[lang];
  const at = `${lang}, ${viewport.width} px`;
  const v = await visit(['haulage', 'nochristmas'], { lang, viewport });
  await v.steps(3);
  await v.page.evaluate(() => {
    Object.assign(opening.record, { stage: 'pump', debt: false, rent: true, free: false, earned: 150 });
    localStorage.setItem('haulage-opening', JSON.stringify(opening.record));
  });
  await v.page.reload();
  await v.landed();
  await v.steps(3);
  await v.getIn();
  await v.stand('pump');
  let c = await v.card(400);
  assert.equal(c?.yes, W.repairFree, `${at}: the free repair's card`);
  await v.yes();
  // 1. his one line at the pump, and the way home
  await pumpLine(v, lang, process.env.HOME_SHOT && path.join(process.env.HOME_SHOT, `v4-pump-line-${lang}-${viewport.width}.png`));
  const ringAt = () => v.page.evaluate(() => {
    const home = opening.places()?.home ?? null;
    const r = opening.ring ?? opening.homeRing;
    return { ring: r ? { x: r.at.x, y: r.at.y } : null, home: home && { x: home.x, y: home.y } };
  });
  // (a ring stands only inside the loaded square, as every ring of the opening: read 60 m from the home, where
  // the game has the square around the player)
  await v.stand('home', 60);
  await v.page.waitForFunction(() => !!opening.ring, null, { timeout: 180000 });
  let ring = await ringAt();
  assert.deepEqual(ring.ring, ring.home, `${at}: a ring at the home on the drive from the pump`);
  assert.equal(await v.home(20), null, `${at}: 60 m from the home nothing opens`);
  // 2. the first visit: one fixed step
  await v.stand('home');
  await offerAtHome(v, lang);
  const fits = () => v.page.evaluate(() => {
    const r = document.querySelector('#opening-home');
    const box = (e) => e.getBoundingClientRect();
    const inView = (e) => { const b = box(e); return b.top >= -0.5 && b.bottom <= innerHeight + 0.5 && b.left >= -0.5 && b.right <= innerWidth + 0.5; };
    const body = r.querySelector('.oh-body');
    const seen = (e) => !!e && !e.hidden && e.getClientRects().length > 0;
    const buttons = [r.querySelector('.oh-ask'), r.querySelector('.oh-go'), r.querySelector('.oh-skip'), r.querySelector('.oh-x')].filter(seen);
    const st = getComputedStyle(r.querySelector('.oh-otto'));
    return {
      wide: Math.max(document.documentElement.scrollWidth, ...[...r.querySelectorAll('*')].map((e) => Math.ceil(box(e).right))) - innerWidth,
      bodyScrolls: body.scrollHeight > body.clientHeight + 1, allIn: buttons.every(inView) && [...r.querySelectorAll('.oh-row')].every(inView) && inView(r.querySelector('.oh-otto')),
      small: buttons.filter((b) => box(b).height < 43.5 || box(b).width < 43.5).length,
      otto: Math.round(box(r.querySelector('.oh-otto')).height), saysLines: Math.round(box(r.querySelector('.oh-says')).height / parseFloat(getComputedStyle(r.querySelector('.oh-says')).lineHeight)),
      edge: st.borderTopColor, yellow: buttons.filter((b) => getComputedStyle(b).backgroundColor === 'rgb(255, 212, 0)' && !b.disabled).length,
      broken: [...r.querySelectorAll('.oh-what, .oh-pay')].filter((e) => e.getClientRects().length > 1).length,
      whoLines: [...r.querySelectorAll('.oh-who')].filter(seen).map((e) => Math.round(box(e).height / parseFloat(getComputedStyle(e).lineHeight))),
    };
  });
  let m = await fits();
  console.log(`  ${at}: the first visit: Otto's card ${m.otto} px high, his line on ${m.saysLines} lines; all in view without scrolling: ${m.allIn && !m.bodyScrolls}; wider than the screen by ${m.wide}`);
  assert.deepEqual({ wide: m.wide <= 0, scrolls: m.bodyScrolls, allIn: m.allIn, small: m.small, broken: m.broken }, { wide: true, scrolls: false, allIn: true, small: 0, broken: 0 }, `${at}: the first visit fits the phone whole, every button 44 px`);
  // his card is outlined in the yellow of its one button, and that button is the only yellow one that answers
  assert.deepEqual({ edge: m.edge, yellow: m.yellow }, { edge: 'rgb(255, 212, 0)', yellow: 1 }, `${at}: Otto's card is the highlighted one, with the one yellow button that answers`);
  await homeShot(v, `v4-first-home-${lang}-${viewport.width}.png`);
  const cashAtYes = (await v.state()).cash;
  await v.page.locator('#opening-home .oh-ask').click();
  m = await fits();
  assert.deepEqual({ wide: m.wide <= 0, scrolls: m.bodyScrolls, allIn: m.allIn, small: m.small, broken: m.broken }, { wide: true, scrolls: false, allIn: true, small: 0, broken: 0 }, `${at}: given one, it still fits whole`);
  console.log(`  ${at}: given one: his line on ${m.saysLines} lines, the rows' second lines on ${m.whoLines.join(' and ')}`);
  await homeShot(v, `v4-first-given-${lang}-${viewport.width}.png`);
  await v.page.locator('#opening-home .oh-ask').waitFor({ state: 'hidden' });
  await v.homeButton('go');
  let s = await v.state();
  assert.deepEqual({ stage: s.stage, cash: s.cash, otto: JSON.parse(s.kept).otto }, { stage: 'shared', cash: cashAtYes, otto: true }, `${at}: "${W.drive}" is the yes: he drives one, nothing is paid`);
  assert.ok((await v.counts()).includes('otto:yes1'), `${at}: counted as the yes of the first ask: ${(await v.counts()).filter((w) => w.startsWith('otto:')).join(', ')}`);
  ring = await ringAt();
  assert.equal(ring.ring, null, `${at}: no ring at the home while the player's own delivery is on`);
  await v.carry('opening-more');
  await v.page.waitForFunction(() => opening.stage() === 'back', null, { timeout: 180000 });
  await v.page.waitForFunction((w) => !document.querySelector('#job').hidden && document.querySelector('#job').textContent.startsWith(w), W.backHome, { timeout: 180000 });
  // 3. the list: Otto's row and the player's are told apart
  await v.stand('home');
  let h = await v.home(400);
  assert.deepEqual({ offer: h?.offer, line: h?.line, rows: h?.rows.length }, { offer: 'false', line: 'first', rows: 5 }, `${at}: home again: the day's list, with choosing as built`);
  await v.tapRow(0);
  await v.tapRow(1);
  const told = await v.page.evaluate(() => {
    const look = (q) => {
      const e = document.querySelector(`#opening-home .oh-row[data-mark="${q}"]`);
      const st = getComputedStyle(e);
      return { edge: st.borderTopColor, back: st.backgroundColor, who: e.querySelector('.oh-who').textContent, ink: getComputedStyle(e.querySelector('.oh-who')).color };
    };
    return { otto: look('otto'), you: look('you') };
  });
  console.log(`  ${at}: the marked rows: Otto's "${plain(told.otto.who)}" edged ${told.otto.edge} on ${told.otto.back}; the player's "${told.you.who}" edged ${told.you.edge} on ${told.you.back}`);
  assert.deepEqual({ you: told.you.edge, otto: told.otto.edge, who: told.you.who }, { you: 'rgb(255, 212, 0)', otto: 'rgb(112, 225, 230)', who: W.you }, `${at}: the player's row has the yellow edge, Otto's his blue-green, and each says who drives`);
  assert.notEqual(told.you.back, told.otto.back, `${at}: and their grounds differ`);
  assert.ok(plain(told.otto.who).startsWith(W.forOtto('', '').split(' · ')[0]), `${at}: Otto's row says that he drives: ${told.otto.who}`);
  await homeShot(v, `v4-rows-${lang}-${viewport.width}.png`);
  // Otto alone is sent
  await v.tapRow(1);
  await v.homeButton('go');
  await v.page.waitForFunction(() => opening.stage() === 'done');
  await v.steps(30);
  // 4. Home read again with Otto out and nothing on board: the bar, and once his line about the taxi
  const left = () => v.page.evaluate(() => opening.record.board?.out?.left ?? null);
  const whole = await v.page.evaluate(() => {
    const b = opening.record.board;
    return Math.round(((b.orders.find((o) => o.id === b.out.id).km * 2 * 1.35) / 30) * 3600 + 30);
  });
  // (a quarter of his trip is put behind him by hand: the bar is read at more than nothing)
  await v.page.evaluate((w) => void (opening.record.board.out.left = w * 0.75), whole);
  await v.page.locator('#btn-estate').click();
  h = await v.home(400);
  const mins = Math.max(1, Math.ceil((await left()) / 60));
  assert.deepEqual({ line: h.line, says: plain(h.says), act: h.act, ask: h.ask }, { line: 'out', says: W.taxi, act: 'taxi', ask: W.taxiBtn }, `${at}: Otto out, the first time: his line about the taxi and its button`);
  assert.ok(h.bar >= 24 && h.bar <= 27 && h.barBox[0] > 60 && Math.abs(h.barBox[1] / h.barBox[0] - h.bar / 100) < 0.02, `${at}: the bar shows a quarter of his trip: ${h.bar}%, ${h.barBox.join(' of ')} px`);
  assert.equal(JSON.parse((await v.state()).kept).taxi, undefined, `${at}: shown is not used up: the record keeps nothing yet`);
  m = await fits();
  console.log(`  ${at}: Otto out: "${plain(h.says)}" [${h.ask}] on ${m.saysLines} lines, the bar ${h.barBox[1]} of ${h.barBox[0]} px (${h.bar}%); his card ${m.otto} px high; wider than the screen by ${m.wide}`);
  assert.deepEqual({ wide: m.wide <= 0, small: m.small, broken: m.broken }, { wide: true, small: 0, broken: 0 }, `${at}: it fits the width, every button 44 px`);
  await homeShot(v, `v5-bar-taxi-${lang}-${viewport.width}.png`);
  // no passenger to be found (for the moment of the tap no spot of the map is free to stop at, so the game's
  // own search for a fare comes back empty): Home closes, the game says so itself, and the offer is kept
  await v.page.evaluate(() => {
    const free = game.world.free;
    game.world.free = () => false;
    document.querySelector('#opening-home .oh-ask').click();
    game.world.free = free;
  });
  await v.page.waitForFunction(() => document.querySelector('#opening-home').hidden);
  const none = await v.page.evaluate(() => ({ order: game.order?.id ?? null, lines: [...document.querySelectorAll('#toasts .toast')].map((t) => t.textContent), kept: JSON.parse(localStorage.getItem('haulage-opening')).taxi ?? null }));
  console.log(`  ${at}: "${W.taxiBtn}" with no passenger to be found: the order on is ${none.order}; lines: ${none.lines.join(' | ') || 'none'}; kept: ${none.kept}`);
  assert.deepEqual({ order: none.order, said: none.lines.includes(W.noFare), kept: none.kept }, { order: null, said: true, kept: null }, `${at}: no fare: none begins, the game says so in its own words, the offer is not used up`);
  await v.steps(6);
  await v.page.locator('#btn-estate').click();
  h = await v.home(400);
  assert.deepEqual({ says: plain(h.says), act: h.act, ask: h.ask }, { says: W.taxi, act: 'taxi', ask: W.taxiBtn }, `${at}: the next visit makes the offer again`);
  const before = await v.state();
  await v.page.locator('#opening-home .oh-ask').click();
  await v.page.waitForFunction(() => document.querySelector('#opening-home').hidden);
  await v.steps(6);
  const fare = await v.page.evaluate(() => ({ order: game.order?.id ?? null, fare: !!game.order?.fare, job: document.querySelector('#job').hidden ? null : document.querySelector('#job').textContent, lines: [...document.querySelectorAll('#toasts .toast')].map((t) => t.textContent) }));
  console.log(`  ${at}: "${W.taxiBtn}": Home closed; the order on is ${fare.order} (a fare: ${fare.fare}); the task "${fare.job}"; lines: ${fare.lines.join(' | ') || 'none'}`);
  assert.deepEqual({ order: fare.order, fare: fare.fare }, { order: 'ride', fare: true }, `${at}: a fare begins, as by the game's own "Pick up a passenger"`);
  assert.equal((await v.state()).cash, before.cash, `${at}: and nothing is paid by it`);
  assert.equal(JSON.parse((await v.state()).kept).taxi, true, `${at}: a fare began: now the record keeps that the offer is used up`);
  // the fare is put down by hand; Home read again: his usual line, no button, the bar still
  await v.page.evaluate(() => game.endOrder());
  await v.steps(6);
  await v.page.locator('#btn-estate').click();
  h = await v.home(400);
  assert.deepEqual({ line: h.line, act: h.act, ask: h.ask, says: plain(h.says), bar: h.bar !== null }, { line: 'out', act: '', ask: null, says: W.ottoOut ? W.ottoOut(Math.max(1, Math.ceil((await left()) / 60))) : plain(h.says), bar: true }, `${at}: the second time: his usual line, the bar, and no button`);
  assert.notEqual(plain(h.says), W.taxi, `${at}: not the taxi's line a second time`);
  await v.homeButton('skip');
  // regular work after the opening, for a newcomer (nothing kept from before): standing still in the van, the
  // street's own "Taxi" button is there (until 25 December it never was for them), and the menu offers a run
  const work = async () => {
    for (let i = 0; i < 40; i++) {
      await v.steps(10);
      if (await v.page.evaluate(() => !document.querySelector('#street-taxi').hidden && document.querySelector('#street-taxi').getClientRects().length > 0)) break;
    }
    return v.page.evaluate(() => ({
      who: JSON.parse(localStorage.getItem('haulage-returning') ?? 'null')?.kind ?? null, car: game.car?.kind ?? null, open: game.run.over,
      taxi: !document.querySelector('#street-taxi').hidden && document.querySelector('#street-taxi').getClientRects().length > 0,
      packages: game.pickups.length, kinds: [...new Set(game.pickups.map((m) => m.kind ?? 'plain'))].sort().join(','),
      waits: ['plain', 'supply', 'clean'].filter((k) => game.offerWait?.(k)).join(','),
    }));
  };
  let w = await work();
  console.log(`  ${at}: after the opening, Otto out, nothing on (${w.who}, in the ${w.car}): the street's Taxi button ${w.taxi ? 'is there' : 'is NOT there'}; ${w.packages} packages and jobs laid out (${w.kinds}); held back: ${w.waits || 'none'}`);
  assert.deepEqual({ who: w.who, open: w.open, taxi: w.taxi }, { who: 'new', open: true, taxi: true }, `${at}: a newcomer after the opening has the street's Taxi button`);
  assert.ok(w.packages > 0, `${at}: and packages or jobs are laid out`);
  // 5. the ring at the home while the way leads there, and none otherwise
  await v.nearHome(60);
  await v.steps(6);
  ring = await ringAt();
  assert.equal(ring.ring, null, `${at}: driving about with nothing that leads home: no ring`);
  await v.page.locator('#btn-estate').click();
  h = await v.home(400);
  assert.deepEqual({ kind: h.go.kind, on: h.go.on }, { kind: 'way', on: true });
  if (W.wayHome) assert.equal(h.go.label, W.wayHome);
  const wayHome = h.go.label;
  await v.homeButton('go');
  await v.steps(6);
  ring = await v.page.evaluate(() => {
    const p = JSON.parse(localStorage.getItem('haulage-opening')).places.home;
    const [x, y] = game.world.proj.toLocal(p.lon, p.lat);
    const r = opening.homeRing;
    return { ring: r ? { x: Math.round(r.at.x), y: Math.round(r.at.y) } : null, home: { x: Math.round(x), y: Math.round(y) }, guide: !!game.guide };
  });
  assert.deepEqual({ ring: ring.ring, guide: ring.guide }, { ring: ring.home, guide: true }, `${at}: "${wayHome}": the way leads home, with a ring there`);
  w = await work();
  console.log(`  ${at}: while the way leads home: the street's Taxi button ${w.taxi ? 'is there' : 'is NOT there'}; ${w.packages} packages and jobs laid out; held back: ${w.waits || 'none'}`);
  assert.equal(w.taxi, true, `${at}: the Taxi button is there while the way leads home too`);
  // (a picture with the ring in it: 13 m off, just outside where stopping is arriving)
  await v.nearHome(13);
  await v.steps(20);
  assert.equal(await v.home(10), null, `${at}: 13 m from the home nothing opens yet`);
  await homeShot(v, `v4-ring-${lang}-${viewport.width}.png`);
  await v.nearHome(0);
  h = await v.home(400);
  assert.ok(h, `${at}: stopping in the ring opens Home`);
  assert.equal(await v.page.evaluate(() => opening.homeRing), null, `${at}: and the ring is gone`);
  await v.homeButton('skip');
  console.log(`  ${at}: the ring at the home while the way leads there, gone on arrival, and none before`);
  await v.ctx.close();
}

/**
 * Home on a phone, from a record set at the way home: with the first visit's five orders and with a day of
 * ten (the days set by hand). Measured: nothing wider than the screen, the page does not scroll, every button
 * and row at least 44 px, the header and both footer buttons in view, only the body scrolls.
 */
async function homeOnPhone(lang, viewport) {
  const W = WORDS[lang];
  const v = await atWayHome(lang, viewport);
  const measure = () => v.page.evaluate(() => {
    const r = document.querySelector('#opening-home');
    const box = (e) => e.getBoundingClientRect();
    const inView = (e) => { const b = box(e); return b.top >= -0.5 && b.bottom <= innerHeight + 0.5 && b.left >= -0.5 && b.right <= innerWidth + 0.5; };
    const body = r.querySelector('.oh-body');
    /** inside the body's own window: not scrolled out of it */
    const shown = (e) => { const b = box(e); const w = box(body); return b.top >= w.top - 0.5 && b.bottom <= w.bottom + 0.5; };
    const rows = [...r.querySelectorAll('.oh-row')];
    const targets = [...rows, r.querySelector('.oh-go'), r.querySelector('.oh-skip'), r.querySelector('.oh-x')].filter((e) => e && !e.hidden).map(box);
    return {
      card: Math.round(box(r.querySelector('.oh')).height), head: Math.round(box(r.querySelector('.oh-head')).height), otto: Math.round(box(r.querySelector('.oh-otto')).height),
      cash: Math.round(box(r.querySelector('.oh-cash')).height), cashIn: shown(r.querySelector('.oh-cash')), cashLines: r.querySelector('.oh-cash b').getClientRects().length,
      row: rows.length ? Math.round(box(rows[0]).height) : 0, foot: Math.round(box(r.querySelector('.oh-foot')).height),
      wide: Math.max(document.documentElement.scrollWidth, ...[...r.querySelectorAll('*')].map((e) => Math.ceil(box(e).right))) - innerWidth,
      pageScrolls: document.documentElement.scrollHeight > innerHeight + 1,
      small: targets.filter((b) => b.height < 43.5 || b.width < 43.5).length,
      headIn: inView(r.querySelector('.oh-head')), ottoIn: shown(r.querySelector('.oh-otto')), goIn: inView(r.querySelector('.oh-go')), skipIn: inView(r.querySelector('.oh-skip')),
      rows: rows.length, rowsIn: rows.filter(shown).length, bodyScrolls: body.scrollHeight > body.clientHeight + 1, over: Math.max(0, body.scrollHeight - body.clientHeight),
      // a sum or a distance that broke from its unit: a text node laid out on more lines than one
      broken: [...r.querySelectorAll('.oh-what, .oh-pay')].filter((e) => e.getClientRects().length > 1).length,
    };
  });
  const check = async (what, m) => {
    console.log(`  ${lang}, ${viewport.width} × ${viewport.height}, ${what}: the card ${m.card} px high (header ${m.head}, Otto's card ${m.otto}, the cash row ${m.cash}, a row ${m.row}, footer ${m.foot}); ${m.rowsIn} of ${m.rows} rows in view without scrolling; the body scrolls: ${m.bodyScrolls}${m.bodyScrolls ? ` (${m.over} px more)` : ''}`);
    // the cash row is in view with Otto's card, on one line; and it did not cost the list a row: three in view on the short phone, as before it
    assert.deepEqual({ cashIn: m.cashIn, lines: m.cashLines }, { cashIn: true, lines: 1 }, `${lang}, ${viewport.width} px, ${what}: the cash row is in view, its sum on one line`);
    assert.ok(m.rowsIn >= Math.min(3, m.rows), `${lang}, ${viewport.width} px, ${what}: at least three rows of the list are in view: ${m.rowsIn}`);
    assert.ok(m.wide <= 0, `${lang}, ${viewport.width} px, ${what}: nothing is wider than the screen: ${m.wide}`);
    assert.equal(m.pageScrolls, false, `${lang}, ${viewport.width} px, ${what}: the page itself does not scroll`);
    assert.equal(m.small, 0, `${lang}, ${viewport.width} px, ${what}: every button and row is at least 44 px`);
    assert.deepEqual({ head: m.headIn, go: m.goIn, skip: m.skipIn }, { head: true, go: true, skip: true }, `${lang}, ${viewport.width} px, ${what}: the header and both footer buttons are in view`);
    assert.equal(m.broken, 0, `${lang}, ${viewport.width} px, ${what}: no sum or distance breaks from its unit`);
  };
  let h = await v.home(400);
  assert.ok(h, `${lang}: Home on the phone`);
  assert.equal(plain(h.says), W.ottoFirst);
  await check('the first visit, five orders', await measure());
  // the look: the yard in the header, Otto's face, one yellow button, and no van on a row nobody has
  let l = await homeLook(v);
  assert.deepEqual(l, { body: true, radius: '18px', yard: { file: 'yard', wide: 410, w: l.yard?.w, h: 68 }, face: { file: 'otto', wide: 410, w: 56, h: 56 }, otto: null, you: null, plain: null, yellow: 1 }, `${lang}, ${viewport.width} px: Home's paintings, loaded`);
  assert.ok(l.yard.w <= 183 && l.yard.w >= 150, `the yard's box: ${l.yard.w}`);
  await homeShot(v, `home-first-${lang}-${viewport.width}.png`);
  await v.tapRow(0);
  await v.tapRow(1);
  await check('two rows marked', await measure());
  l = await homeLook(v);
  assert.deepEqual({ otto: l.otto, you: l.you, yellow: l.yellow }, { otto: { file: 'van-otto', wide: 410, w: 53, h: 42 }, you: { file: 'van-uncle', wide: 410, w: 53, h: 42 }, yellow: 1 }, `${lang}, ${viewport.width} px: the vans of the two marked rows, loaded`);
  console.log(`  ${lang}, ${viewport.width} px: the paintings loaded: the yard ${l.yard.w} × ${l.yard.h}, Otto ${l.face.w} × ${l.face.h}, Otto's van and the uncle's ${l.otto.w} × ${l.otto.h}`);
  await homeShot(v, `home-marked-${lang}-${viewport.width}.png`);
  await v.tapRow(1);
  await v.tapRow(0);
  await v.homeButton('skip');
  await v.page.waitForFunction(() => opening.stage() === 'done');
  await v.steps(3);
  // the Home button among the corner buttons: in view, at least 44 px wide, and not over the cash
  const button = await v.page.evaluate(() => {
    const b = document.querySelector('#btn-estate').getBoundingClientRect();
    const c = document.querySelector('#cash').getBoundingClientRect();
    return { w: Math.round(b.width), h: Math.round(b.height), inView: b.left >= 0 && b.right <= innerWidth && b.top >= 0, overCash: b.right > c.left && c.right > b.left && b.bottom > c.top && c.bottom > b.top };
  });
  console.log(`  ${lang}, ${viewport.width} px: the Home button ${button.w} × ${button.h} px, in view: ${button.inView}, over the cash: ${button.overCash}`);
  assert.deepEqual({ inView: button.inView, overCash: button.overCash }, { inView: true, overCash: false });
  // its look: the study's glyph at 37 px, and a green edge while it is new on this page
  const glyph = await v.page.evaluate(() => {
    const b = document.querySelector('#btn-estate');
    const g = b.querySelector('svg').getBoundingClientRect();
    return { d: b.querySelector('.house').getAttribute('d'), w: Math.round(g.width), h: Math.round(g.height), fresh: b.dataset.new ?? null, edge: getComputedStyle(b).borderTopColor };
  });
  // (37 px where the button is high enough; the button keeps today's size, and in one 38 px high the glyph is 36)
  const size = Math.min(37, button.h - 2);
  assert.deepEqual(glyph, { d: 'M10 22l10-10 10 10h-3v1h6v8H22v-7h-5v7h-4v-9z', w: size, h: size, fresh: 'true', edge: 'rgb(95, 211, 138)' }, `${lang}, ${viewport.width} px: the Home glyph, new`);
  console.log(`  ${lang}, ${viewport.width} px: the Home glyph ${glyph.w} × ${glyph.h} px, with the green edge of a new button`);
  await homeShot(v, `home-button-${lang}-${viewport.width}.png`);
  // a day of ten: the days completed by hand
  await v.page.evaluate(() => {
    const b = opening.record.board;
    b.demand = 9;
    b.orders = b.orders.map((o) => ({ ...o, at: 'done', by: 'me' }));
    localStorage.setItem('haulage-opening', JSON.stringify(opening.record));
  });
  await v.page.locator('#btn-estate').click();
  h = await v.home(400);
  assert.ok(h, `${lang}: the Home button opens Home on the phone`);
  assert.equal(h.rows.length, 10, `${lang}: ten rows`);
  await check('a day of ten', await measure());
  await homeShot(v, `home-ten-${lang}-${viewport.width}.png`);
  await v.homeButton('skip');
  // Home was seen: the button is no longer new
  assert.equal(await v.page.evaluate(() => document.querySelector('#btn-estate').dataset.new ?? null), null, `${lang}: the Home button is not new once Home was opened`);
  // the badge, with something of Otto's to report (set by hand): yellow
  await v.page.evaluate(() => void (opening.record.board.owed = { n: 1, sum: 96 }));
  await v.steps(3);
  const badge = await v.page.evaluate(() => {
    const e = document.querySelector('#estate-free');
    const st = getComputedStyle(e);
    opening.record.board.owed = { n: 0, sum: 0 };
    return { shown: !e.hidden, text: e.textContent, back: st.backgroundColor, ink: st.color };
  });
  assert.deepEqual(badge, { shown: true, text: '1', back: 'rgb(255, 212, 0)', ink: 'rgb(28, 31, 36)' }, `${lang}: the Home button's badge`);
  await v.steps(3);
  // Otto has something to report (set by hand), 200 m from the home with nothing on board: the task line fits the
  // phone, the menu has its line and "Drive home" first, and tapping it leads home
  await v.page.evaluate(() => void (opening.record.board.owed = { n: 1, sum: 96 }));
  await v.nearHome(200);
  // the beat on the phone: nothing, his line (it fits the phone), then the task and the arrow home
  await beat(v, W, `${lang}, ${viewport.width} px`, async (k) => {
    if (k === 'say') {
      const t = await v.page.evaluate(() => {
        const e = [...document.querySelectorAll('#toasts .toast')].find((q) => q.textContent.startsWith('Otto: '));
        if (!e) return null;
        const b = e.getBoundingClientRect();
        const r = document.createRange();
        r.selectNodeContents(e);
        const seen = (q) => { const x = document.querySelector(q); return !!x && !x.hidden && x.getClientRects().length > 0; };
        const over = ['#hud .stats', '#btn-estate', '#btn-menu', '#btn-radio', '#minimap', '#job'].filter(seen).filter((q) => { const a = document.querySelector(q).getBoundingClientRect(); return a.right > b.left && b.right > a.left && a.bottom > b.top && b.bottom > a.top; });
        return { box: [Math.round(b.left), Math.round(b.top), Math.round(b.width), Math.round(b.height)], lines: new Set([...r.getClientRects()].map((q) => Math.round(q.top))).size, inView: b.left >= -0.5 && b.right <= innerWidth + 0.5, over, wide: document.documentElement.scrollWidth - innerWidth };
      });
      if (t) {
        console.log(`  ${lang}, ${viewport.width} px, Otto's line on the road: a box ${t.box[2]} × ${t.box[3]} px at ${t.box[0]}, ${t.box[1]}, on ${t.lines} line(s); over: ${t.over.join(', ') || 'nothing'}`);
        assert.deepEqual({ inView: t.inView, wide: t.wide, over: t.over }, { inView: true, wide: 0, over: [] }, `${lang}, ${viewport.width} px: Otto's line fits the phone and lies over nothing`);
        assert.ok(t.lines <= 3, `${lang}, ${viewport.width} px: Otto's line on three lines at most: ${t.lines}`);
      }
    }
    await homeShot(v, `beat-${k}-${lang}-${viewport.width}.png`);
  });
  await v.page.waitForFunction((w) => !document.querySelector('#job').hidden && document.querySelector('#job').textContent.startsWith(w), W.ottoNews, { timeout: 180000 });
  const task = await v.page.evaluate(() => {
    const box = (q) => document.querySelector(q)?.getBoundingClientRect();
    const seen = (q) => { const e = document.querySelector(q); return !!e && !e.hidden && e.getClientRects().length > 0; };
    const j = box('#job');
    const r = document.createRange();
    r.selectNodeContents(document.querySelector('#job'));
    const lines = new Set([...r.getClientRects()].map((q) => Math.round(q.top))).size;
    const over = ['#hud .stats', '#btn-estate', '#btn-menu', '#btn-radio', '#minimap'].filter((q) => seen(q)).filter((q) => { const a = box(q); return a.right > j.left && j.right > a.left && a.bottom > j.top && j.bottom > a.top; });
    return { text: document.querySelector('#job').textContent, box: [Math.round(j.left), Math.round(j.top), Math.round(j.width), Math.round(j.height)], lines, over, inView: j.left >= -0.5 && j.right <= innerWidth + 0.5 && j.top >= -0.5, wide: document.documentElement.scrollWidth - innerWidth, cut: document.querySelector('#job').scrollWidth > document.querySelector('#job').clientWidth + 1 };
  });
  console.log(`  ${lang}, ${viewport.width} × ${viewport.height}, Otto has news: the task "${task.text}" in a box ${task.box[2]} × ${task.box[3]} px at ${task.box[0]}, ${task.box[1]}, on ${task.lines} line(s); over: ${task.over.join(', ') || 'nothing'}`);
  assert.ok(task.text.startsWith(W.ottoNews) && FAR.test(task.text), `${lang}: the task line with its distance: ${task.text}`);
  assert.deepEqual({ inView: task.inView, over: task.over, wide: task.wide, cut: task.cut }, { inView: true, over: [], wide: 0, cut: false }, `${lang}, ${viewport.width} px: the task line fits the phone and lies over nothing`);
  assert.ok(task.lines <= 2, `${lang}, ${viewport.width} px: the task line on two lines at most: ${task.lines}`);
  await homeShot(v, `guide-task-${lang}-${viewport.width}.png`);
  await v.page.locator('#btn-menu').click();
  const top = await menuTop(v);
  const fits = await v.page.evaluate(() => {
    const b = document.querySelector('#btn-home-way').getBoundingClientRect();
    const c = document.querySelector('#pause > .card').getBoundingClientRect();
    return { in: b.left >= c.left && b.right <= c.right + 0.5 && b.right <= innerWidth, h: Math.round(b.height), w: Math.round(b.width), lines: document.querySelector('#btn-home-way').getClientRects().length, wide: document.documentElement.scrollWidth - innerWidth };
  });
  console.log(`  ${lang}, ${viewport.width} px, the menu: "${top.line}" [${top.row.join('] [')}]; "${top.way?.text}" ${fits.w} × ${fits.h} px`);
  assert.ok(top.line.startsWith(W.ottoNews) && FAR.test(top.line), `${lang}: the menu's line: ${top.line}`);
  assert.equal(top.row[0], 'btn-home-way', `${lang}: "Drive home" is the first button`);
  assert.deepEqual({ text: top.way.text, asContinue: top.way.asContinue, in: fits.in, wide: fits.wide }, { text: W.goHome, asContinue: true, in: true, wide: 0 }, `${lang}, ${viewport.width} px: the button, yellow, inside the menu`);
  await homeShot(v, `guide-menu-${lang}-${viewport.width}.png`);
  await v.page.locator('#btn-home-way').click();
  await v.page.waitForFunction(() => document.querySelector('#pause').hidden);
  await v.steps(4);
  assert.deepEqual((await v.state()).guide, await homeSpot(v), `${lang}: tapped, the way leads home`);
  // home: Home opens by itself and reports; closed there, the line, the button's number and the way are gone
  await v.nearHome(0);
  assert.ok(await v.home(400), `${lang}: led home, Home opens by itself`);
  await v.homeButton('skip');
  await v.steps(3);
  {
    const s = await v.state();
    assert.deepEqual({ job: s.job, badge: s.button.badge, guide: s.guide }, { job: null, badge: null, guide: null }, `${lang}: after the report nothing of it is left`);
  }
  // A TAP IN THE BEAT skips it: he is back again (set by hand), and "Drive home" in the menu is tapped at once.
  // The way and the task at once, and no line of his in the next 12 s of the game's time
  await v.page.evaluate(() => void (opening.record.board.owed = { n: 1, sum: 96 }));
  await v.nearHome(200);
  await v.steps(4);
  {
    const b = await beatNow(v);
    assert.deepEqual({ said: b.said, job: b.job, home: b.home }, { said: null, job: null, home: false }, `${lang}: in the beat nothing leads`);
    await v.page.locator('#btn-menu').click();
    await v.page.locator('#btn-home-way').click();
    await v.page.waitForFunction(() => document.querySelector('#pause').hidden);
    await v.steps(4);
    const now = await beatNow(v);
    assert.ok(now.home && now.job?.startsWith(W.ottoNews), `${lang}: tapped in the beat: the way and the task at once: ${now.job}`);
    for (;;) {
      const q = await beatNow(v);
      assert.equal(q.said, null, `${lang}: no line of Otto's after the tap`);
      if (q.s - now.s >= 12) break;
      await v.page.waitForTimeout(250);
    }
    console.log(`  ${lang}, ${viewport.width} px: "${W.goHome}" tapped ${(now.s - b.s).toFixed(1)} s into the beat: the task "${now.job}" and the way at once; no line of Otto's in the 12 s after`);
    await v.nearHome(0);
    assert.ok(await v.home(400), `${lang}: home again, Home opens by itself`);
    await v.homeButton('skip');
    await v.steps(3);
  }
  await cardsOnPhone(v, lang, viewport);
  await v.ctx.close();
}

/** With the switch off (a visit without `haulage`): nothing of Home exists, and the house button is today's. */
async function switchOff(v) {
  const off = await v.page.evaluate(() => {
    const b = document.querySelector('#btn-estate');
    return { home: !!document.querySelector('#opening-home'), body: document.body.classList.contains('haulage'), label: b.getAttribute('aria-label'), mark: b.dataset.home ?? null, kept: localStorage.getItem('haulage-opening'), ui: typeof window.opening };
  });
  await v.page.evaluate(() => document.querySelector('#btn-estate').click());
  await v.page.waitForTimeout(300);
  const menu = await v.page.evaluate(() => ({ estate: !document.querySelector('#pane-estate')?.hidden, home: !!document.querySelector('#opening-home') }));
  console.log(`  with the switch off: Home on the page: ${off.home}; the house button "${off.label}"; its tap opens the Real estate tab: ${menu.estate}; requests for home-art: ${v.art.length}`);
  assert.deepEqual(off, { home: false, body: false, label: off.label, mark: null, kept: null, ui: 'undefined' }, 'no Home, no class on the body, no key');
  assert.notEqual(off.label, 'Home');
  assert.deepEqual(menu, { estate: true, home: false }, 'the house button opens the Real estate tab, as today');
  assert.deepEqual(v.art, [], 'no file of home-art is asked for');
  await v.page.locator('#btn-menu-close').click();
  // One ordinary card, with the switch off: every computed property of the card, its parts and their ::before
  // and ::after, and of the house button, (a) as the page is, (b) with the mark of a painted card forced onto it
  // (nothing may match without the body's class), (c) with every rule of the look taken out of the stylesheet.
  // All three must be the same: the look's rules, present, change nothing here.
  const same = await v.page.evaluate(async () => {
    const $ = (id) => document.getElementById(id);
    const was = { hidden: $('mission').hidden, kicker: $('mission-kicker').textContent, title: $('mission-title').textContent, text: $('mission-text').textContent, yes: $('btn-mission-yes').textContent, no: $('btn-mission-no').textContent, noHidden: $('btn-mission-no').hidden };
    $('mission-kicker').textContent = 'Private mission open now';
    $('mission-title').textContent = 'Supply run';
    $('mission-text').textContent = 'An ordinary card of the game, two lines of it, to be compared.';
    $('btn-mission-yes').textContent = 'Take the job';
    $('btn-mission-no').textContent = 'Not now';
    $('btn-mission-no').hidden = false;
    $('mission').hidden = false;
    const parts = ['#mission', '#mission .card', '#mission-kicker', '#mission-title', '#mission-text', '#mission .row', '#btn-mission-yes', '#btn-mission-no', '#btn-estate', '#btn-estate svg', '#btn-estate .house', '#btn-estate .track', '#estate-free', 'body'];
    const snap = () => {
      const out = {};
      for (const sel of parts) for (const pseudo of [null, '::before', '::after']) {
        const st = getComputedStyle(document.querySelector(sel), pseudo);
        for (const k of st) out[`${sel}${pseudo ?? ''} ${k}`] = st.getPropertyValue(k);
      }
      return out;
    };
    const diff = (a, b) => Object.keys(a).filter((k) => a[k] !== b[k]).map((k) => `${k}: ${a[k]} / ${b[k]}`);
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    const present = snap();
    $('mission').dataset.opening = 'gate';
    const marked = snap();
    delete $('mission').dataset.opening;
    // the look's rules, counted and taken out (also those inside a media rule)
    let rules = 0;
    const strip = (list) => {
      for (let i = list.cssRules.length - 1; i >= 0; i--) {
        const r = list.cssRules[i];
        if (r.cssRules && !r.selectorText) strip(r);
        else if (/body\.haulage|#opening-home/.test(r.selectorText ?? '')) {
          list.deleteRule(i);
          rules++;
        }
      }
    };
    for (const sheet of document.styleSheets) strip(sheet);
    const left = [...document.styleSheets].flatMap((s) => [...s.cssRules]).filter((r) => /body\.haulage|#opening-home/.test(r.cssText)).length;
    const without = snap();
    const card = getComputedStyle(document.querySelector('#mission .card'));
    const seen = { radius: card.borderTopLeftRadius, padding: card.paddingTop, background: card.backgroundColor, properties: Object.keys(present).length };
    Object.assign($('mission'), { hidden: was.hidden });
    $('mission-kicker').textContent = was.kicker; $('mission-title').textContent = was.title; $('mission-text').textContent = was.text;
    $('btn-mission-yes').textContent = was.yes; $('btn-mission-no').textContent = was.no; $('btn-mission-no').hidden = was.noHidden;
    return { rules, left, marked: diff(present, marked), without: diff(present, without), seen };
  });
  console.log(`  with the switch off, one ordinary card: ${same.seen.properties} computed values (the card, its parts, their ::before and ::after, the house button); with the mark of a painted card forced on: ${same.marked.length} differ; with the look's ${same.rules} rules taken out of the stylesheet: ${same.without.length} differ. The card: corners ${same.seen.radius}, padding ${same.seen.padding}, ${same.seen.background}`);
  assert.ok(same.rules >= 60 && same.left === 0, `the look's rules were in the stylesheet and were taken out: ${same.rules}, left ${same.left}`);
  assert.deepEqual(same.marked, [], 'with the switch off a card is not painted even with the mark on it');
  assert.deepEqual(same.without, [], 'with the switch off the card and the house button are styled the same with and without the look’s rules');
  assert.deepEqual(v.art, [], 'and still no file of home-art was asked for');
}

try {
  // FOUR_ONLY=1 (or =en): the four points of 25 December alone, on the two phones (about two minutes a language and phone)
  if (process.env.FOUR_ONLY) {
    for (const viewport of [{ width: 320, height: 568 }, { width: 390, height: 844 }]) for (const lang of process.env.FOUR_ONLY === 'en' ? ['en'] : ['en', 'de', 'pt']) await fourPoints(lang, viewport);
    assert.deepEqual(errors, [], 'no error on the page');
    console.log('OK (the four points alone)');
    process.exit(0);
  }
  // HOME_ONLY=1: Home alone, from a record set at the way home, and the switch-off check
  if (process.env.HOME_ONLY) {
    await homeAlone();
    for (const viewport of [{ width: 320, height: 568 }, { width: 390, height: 844 }]) for (const lang of process.env.HOME_ONLY === 'en' ? ['en'] : ['en', 'de', 'pt']) {
      await homeOnPhone(lang, viewport);
      await fourPoints(lang, viewport);
    }
    const off = await visit(['classic', 'nochristmas']);
    await off.steps(6);
    await switchOff(off);
    await off.ctx.close();
    await withoutPaintings();
    assert.deepEqual(errors, [], 'no error on the page');
    console.log('OK (Home alone)');
    process.exit(0);
  }
  // LOOK_ONLY=1 (or =en): the painted look alone: Home and every card of the opening on the two phones, the
  // switch-off comparison, and a visit without paintings
  if (process.env.LOOK_ONLY) {
    for (const viewport of [{ width: 320, height: 568 }, { width: 390, height: 844 }]) for (const lang of process.env.LOOK_ONLY === 'en' ? ['en'] : ['en', 'de', 'pt']) await homeOnPhone(lang, viewport);
    const off = await visit(['classic', 'nochristmas']);
    await off.steps(6);
    await switchOff(off);
    await off.ctx.close();
    await withoutPaintings();
    assert.deepEqual(errors, [], 'no error on the page');
    console.log('OK (the look alone)');
    process.exit(0);
  }
  // PHONE_ONLY=1 with PHONE_SHOT: the phone's pass alone, for a quick look at the pictures
  if (process.env.PHONE_ONLY && process.env.PHONE_SHOT) {
    for (const lang of process.env.PHONE_ONLY === 'en' ? ['en'] : ['en', 'de', 'pt']) await pass(lang, ['haulage', 'nochristmas'], { viewport: { width: 390, height: 844 }, shots: lang === 'en' ? process.env.PHONE_SHOT : undefined, answers: ['no', 'yes'] });
    process.exit(0);
  }
  console.log(NO_WORD ? 'A fresh browser with no word in the address: the start' : 'A fresh browser with ?try=haulage,nochristmas: the start');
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
  assert.equal(await v.films(), '', 'no film before the van is handed over');
  await v.yes();
  // the film "The Keys": offered as the van is handed over, and skipped with its own button
  await v.page.waitForFunction(() => sessionStorage.getItem('test-films'));
  const skipped = await v.skipFilm();
  await v.page.waitForFunction(() => !document.querySelector('dialog.film-player'));
  console.log(`  the film: offered on page ${await v.films()} ${skipped ? 'skipped with its button' : 'gone by itself before the button could be pressed (its file never arrives)'}; kept: ${await v.page.evaluate(() => localStorage.getItem('3da-film-keys'))}`);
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
  assert.equal(await v.films(), '2;', 'the film is not offered a second time (it came up on page 2 of this browser, the page before this one)');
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
  assert.equal(s.cash, 72 + 120, `a contract: paid its quoted sum and nothing on top: ${s.cash}`);
  const paid = s.cash;
  await v.yes();
  c = await v.card();
  console.log(`  the card: ${c.kicker || '(nobody)'} / ${c.title} / ${c.text} / [${c.yes}]`);
  assert.deepEqual(c, { kicker: WORDS.en.van, title: WORDS.en.company, text: WORDS.en.breakdown, yes: 'Got it', no: null, later: false });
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
  // the approved study's card: the pump man's line, and one button. Nothing is repaired until it is tapped
  assert.deepEqual(c, { kicker: WORDS.en.atPump, title: WORDS.en.repairTitle, text: WORDS.en.pumpSays, yes: WORDS.en.repairFree, no: null, later: false }, 'the free repair is asked for on its card, with one button and no price to pay');
  const freeCard = await painted(v, 'the free repair’s card', 'free');
  console.log(`  its facts: ${factsOf(freeCard).map((f) => `${f.label}: ${f.struck ? `(struck) ${f.struck} ` : ''}${f.now}${f.bar === null ? '' : `, bar ${f.bar}%`}`).join(' · ')}; the card ${freeCard.card.join(' × ')} px`);
  assert.deepEqual(factsOf(freeCard), freeFacts(WORDS.en), 'the van’s condition with its bar at a third, the price struck out, on the house');
  assert.deepEqual({ hp: s.hp, stage: s.stage, dent: s.dent, free: JSON.parse(s.kept).free, held: s.held }, { hp: 33, stage: 'pump', dent: 0, free: false, held: true }, 'the van stays as it is while the card is up');
  assert.ok(!(await v.counts()).some((w) => w === 'pump:free' || w === 'opening:repaired'), 'and no repair is counted yet');
  await v.page.waitForTimeout(1500);
  assert.equal((await v.state()).hp, 33, 'still at a third a second and a half later');
  await v.yes();
  s = await v.state();
  console.log(`  "${WORDS.en.repairFree}": the van at ${s.hp}, the bar ${s.bar}; cash ${s.cash}; stage ${s.stage}`);
  assert.equal(s.hp, 100, 'the van is whole');
  assert.equal(s.cash, paid, 'and it cost nothing');
  assert.equal(s.stage, 'offer');
  assert.equal(s.dent, 1, 'from here on knocks are harm');
  assert.equal(JSON.parse(s.kept).free, true, 'and the record says so at once');
  const pumpToasts = await v.page.evaluate(() => [...document.querySelectorAll('.toast')].map((t) => t.textContent));
  assert.ok(!pumpToasts.some((t) => t.includes('costs nothing')), `the pump says nothing of its own beside the card: ${pumpToasts.join(' | ')}`);

  console.log('Otto at the pump: one line, then home');
  await pumpLine(v, 'en');
  console.log('Otto’s offer, at home: a no');
  await v.stand('home');
  await offerAtHome(v, 'en');
  await offerNo(v, 'en');
  const more = await v.carry('opening-more');
  console.log(`  the player drives one: an order ${more} m off in a straight line`);
  await v.page.waitForFunction((w) => !document.querySelector('#job').hidden && document.querySelector('#job').textContent.startsWith(w), WORDS.en.backHome, { timeout: 180000 });
  s = await v.state();
  console.log(`  at its end the task is "${s.job}"; deliveries ${s.delivered}, cash ${s.cash}`);
  assert.equal(s.stage, 'offer');
  assert.equal(s.lawOff, true, 'still no fines: the opening is not done');
  assert.equal(s.delivered, 2);
  // home again: he asks with the later line
  await v.stand('home');
  await offerAtHome(v, 'en', 1);

  console.log('Otto’s offer: a yes');
  const paidBeforeYes = (await v.state()).cash;
  await offerYes(v, 'en');
  console.log('After the yes: the player’s own delivery, the way home, the first visit to Home (a page loaded again with it up), closed with “Drive”');
  const end = await ending(v, 'en', { cashAtYes: paidBeforeYes, reload: true, counted });
  // (the counts of this page are added to `counted` by `loop`, before its first page loaded again)
  const after = await v.tally();
  console.log('The loop after it: Otto drives while the player drives, home again, the button, reloads, a lost order, the days');
  await loop(v, 'en', end, counted);

  console.log('After the opening: a dented van at the pump is asked the price');
  await v.page.evaluate(() => {
    // (the pages loaded again after the opening start beside a sedan: a van is stood there)
    const [px, py] = game.pos();
    if (game.car?.kind !== 'van') game.seat(game.cars.filter((c) => c.kind === 'van' && !c.gone && c.driver === 'none')[0] ?? game.place('van', px, py, 0));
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
  // the pump's own card, with the opening's trial on: painted as the opening's pump is, yellow to repair
  const paidLook = await painted(v, 'the paid repair', 'pump');
  console.log(`  painted: ${paidLook.opening}, the band ${paidLook.head.file} (${paidLook.head.wide} px loaded), the card ${paidLook.card.join(' × ')} px`);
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
  for (const w of opened) assert.equal(counted.filter((x) => x === w).length, w === 'opening:begin' ? 6 : 1, `${w} once, over five reloads`);
  s = await v.state();
  console.log(`  kept in the browser after it: ${s.keys.join(', ')}`);
  assert.ok(s.keys.includes('haulage-opening'));
  // (with the switch on today's story does not begin after it either: no first-flat meter, no chapter. And the
  // counts keep nothing in the browser where nothing is sent: the opening's own key, and who is here, are all it remembers)
  for (const k of ['3da-coached', '3da-homes', '3da-garage', '3da-story', '3da-movein', '3da-counted', '3da-opening-day', '3da-otto-asks']) assert.ok(!s.keys.includes(k), `${k} is not written`);
  const quiet = await v.page.evaluate(() => ({ savings: document.querySelector('#savings').hidden, movein: document.querySelector('#movein').hidden }));
  assert.deepEqual(quiet, { savings: true, movein: true }, 'no first-flat meter and no move-in clock after the opening');
  assert.deepEqual(counted.filter((w) => /^(chapter|story):/.test(w)), [], 'no chapter of today’s story');
  assert.deepEqual({ ...JSON.parse(s.kept), places: null, s: 0, board: null }, { v: 1, stage: 'done', places: null, debt: false, rent: true, free: true, asks: 1, otto: true, s: 0, brought: true, earned: end.earned, board: null, visited: true });
  // (the second key says who is here, sorted once as the page first opened: `game/returning.ts`)
  assert.deepEqual(s.keys.filter((k) => k.includes('haulage') || k.includes('opening')).sort(), ['haulage-opening', 'haulage-returning'], 'Home keeps what it keeps in the opening’s one key');
  assert.deepEqual(await v.page.evaluate(() => JSON.parse(localStorage.getItem('haulage-returning'))), { v: 1, kind: 'new' }, 'a newcomer: no card, and nothing else is kept about them');
  const cashAtEnd = s.cash;

  console.log('The next visit of that browser, the switch still on: no tour, no opening');
  await v.page.reload();
  await v.landed();
  await v.steps(6);
  s = await v.state();
  assert.equal(s.running, false);
  console.log(`  cash ${s.cash} (${cashAtEnd} before the page was loaded again)`);
  assert.equal(s.cash, cashAtEnd, 'Otto’s share is not paid again');
  // where a visit starts after "done" (the opening no longer owns the place): measured here, written into docs/opening-build.md
  const start = await v.page.evaluate(() => {
    const p = JSON.parse(localStorage.getItem('haulage-opening')).places.home;
    const [x, y] = game.world.proj.toLocal(p.lon, p.lat);
    const [px, py] = game.pos();
    return { fromHome: Math.round(Math.hypot(x - px, y - py)), inside: Math.max(Math.abs(x), Math.abs(y)) <= game.world.half };
  });
  console.log(`  this visit starts ${start.fromHome} m from the home (the home inside the square: ${start.inside}); the Home button: ${JSON.stringify(s.button)}; Home up by itself: ${(await v.home(10)) !== null}`);
  assert.equal(await v.home(10), null, 'Home does not come up unasked as a visit starts');
  assert.equal(await v.page.evaluate(() => game.run.over), true, 'the visit begins in open play, not with a run of three: Home’s loop goes on');
  assert.equal(s.tourCount, null, 'no tour card');
  assert.deepEqual((await v.counts()).filter((w) => /^(tour|journey|opening):/.test(w)), []);
  await v.ctx.close();

  console.log('The free repair over pages loaded again: with its card up, and after its button');
  await repairOverReload();

  console.log(`With ${NO_WORD ? 'no word' : '?try=haulage alone'}, until 26 December: the opening, not the Christmas run`);
  v = await visit(['haulage']);
  await v.steps(4);
  s = await v.state();
  const xmas = await v.page.evaluate(() => !!game.xmas || !game.run.over);
  console.log(`  stage ${s.stage}; a Christmas run: ${xmas}`);
  assert.equal(s.running, true);
  assert.equal(xmas, false);
  assert.ok(s.job?.startsWith(WORDS.en.goal));
  await v.ctx.close();

  console.log('A whole play from a fresh browser, no page loaded again: Otto answered yes, and the first visit to Home is closed with “Just drive”');
  await pass('en', ['haulage', 'nochristmas'], { how: 'just', secs: 60 });
  console.log('A whole play from a fresh browser: Otto answered no, then yes');
  await pass('en', ['haulage', 'nochristmas'], { answers: ['no', 'yes'] });
  console.log('In German and in Portuguese: each card once, a no and then a yes');
  await pass('de', ['haulage', 'nochristmas'], { answers: ['no', 'yes'] });
  await pass('pt', ['haulage', 'nochristmas'], { answers: ['no', 'yes'] });

  console.log('With ?try=classic: the first visit as it was before the opening');
  v = await visit(['classic', 'nochristmas']);
  await v.steps(6);
  s = await v.state();
  const off1 = await v.page.evaluate(() => ({ ui: typeof window.opening, pump: typeof window.pump }));
  console.log(`  the tour's card: "${s.tourCount}" / "${s.coach}"; counted: ${(await v.counts()).filter((w) => w.startsWith('tour:')).join(', ')}`);
  assert.equal(off1.ui, 'undefined', 'no opening is made');
  assert.equal(off1.pump, 'undefined', 'nor a pump’s screen');
  await switchOff(v);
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
  console.log('Home on two phones, from a record set at the way home: 320 × 568 and 390 × 844, in three languages, with five orders and with ten');
  for (const viewport of [{ width: 320, height: 568 }, { width: 390, height: 844 }]) for (const lang of ['en', 'de', 'pt']) {
    await homeOnPhone(lang, viewport);
    await fourPoints(lang, viewport);
  }
  console.log('A visit whose paintings never arrive');
  await withoutPaintings();
  assert.deepEqual(errors, [], 'no error on the page');
  console.log('OK');
} finally {
  await browser.close();
  await server.close();
}
