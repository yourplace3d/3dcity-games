// One owner per home, in a browser on the stand-in map (tools/stand-in-map.mjs), against a local Postgres that holds the
// functions of docs/supabase/home_claims.sql: the game's calls to the server are answered from it.
// 1. Without the functions (as before they are applied): a flat is bought at once, as before.
// 2. With them: a building another player owns shows as sold, with no buy button; a block where another
//    player has a flat says so, sells a flat only after the server says yes, and not the whole building; a
//    home from before the start that another player bought first is taken back and paid for; the name
//    switch sends the name. (The stand-in map has only blocks of flats, no houses.)
// 3. A building is its number and its place (home_claims_positions.sql, 6 December 2026): the stand-in map's
//    numbers repeat from tile to tile, as the real map gives one number to groups of buildings. Another building
//    under the number of one sold stays for sale, with no grey sign; the grey sign is above the building only,
//    not on the maps; a home lost to someone who bought first goes, and another home under its number stays.
// Needs Playwright (see tools/ui-test.mjs) and a Postgres the test may write to:
//   PGHOST=/tmp/pgd PGPORT=5544 PGUSER=pg PGDATABASE=postgres node tools/claims-test.mjs
// The database's public schema is dropped and made again.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { createServer } from 'vite';
import { fakeMap } from './stand-in-map.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');

const sql = (q) => execFileSync('psql', ['-qAt', '-v', 'ON_ERROR_STOP=1', '-c', q], { encoding: 'utf8' }).trim();
const lit = (v) => (v === null || v === undefined ? 'null' : typeof v === 'number' || typeof v === 'boolean' ? String(v) : `$q$${typeof v === 'string' ? v : JSON.stringify(v)}$q$`);
const fresh = () => {
  sql('set client_min_messages = warning; drop schema if exists public cascade; create schema public; do $$ begin create role anon; exception when others then null; end $$; do $$ begin create role authenticated; exception when others then null; end $$;');
  sql(`create function public.code_hash(code text) returns text language sql immutable set search_path = '' as $f$
    select case when code ~ '^[A-Za-z0-9]{32,64}$' then encode(sha256(convert_to(code, 'utf8')), 'hex') end; $f$;`);
  execFileSync('psql', ['-q', '-v', 'ON_ERROR_STOP=1', '-f', new URL('../docs/supabase/home_claims.sql', import.meta.url).pathname]);
  execFileSync('psql', ['-q', '-v', 'ON_ERROR_STOP=1', '-f', new URL('../docs/supabase/home_claims_positions.sql', import.meta.url).pathname]);
  // switched on an hour ago: homes bought before that are from before the start
  sql(`update public.home_claims_start set at = now() - interval '1 hour'`);
};
/** a call of the game's, answered by the local database */
const answer = (fn, args) => {
  const named = Object.entries(args).map(([k, v]) => `${k} => ${lit(v)}${k === 'homes' ? '::jsonb' : ''}`).join(', ');
  if (fn === 'homes_taken' || fn === 'homes_taken_at') return JSON.parse(sql(`select coalesce(json_agg(x), '[]') from public.${fn}(${named}) x`));
  return JSON.parse(sql(`select to_json(public.${fn}(${named}))`));
};

const server = await createServer({ server: { host: '127.0.0.1', port: 0 }, logLevel: 'error' });
await server.listen();
let browser;
try {
  browser = await chromium.launch({ executablePath: process.env.CHROME, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  page.setDefaultTimeout(60000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  let mode = 'missing';
  let interrupt = false;
  const calls = [];
  await fakeMap(page);
  // never the live service: claims go to the local database, or are missing; the save is offline
  await page.route('**/*.supabase.co/**', async (route) => {
    const fn = new URL(route.request().url()).pathname.split('/').pop();
    if (!['homes_taken', 'homes_taken_at', 'home_claim', 'homes_sync'].includes(fn)) return route.fulfill({ status: 503, json: { message: 'Offline for this test' } });
    calls.push(fn);
    if (mode === 'missing') return route.fulfill({ status: 404, json: { code: 'PGRST202', message: `Could not find the function public.${fn}` } });
    try {
      const json = answer(fn, JSON.parse(route.request().postData() ?? '{}'));
      if (interrupt && fn === 'home_claim' && json === 'ok') {
        interrupt = false;
        await page.evaluate(() => { game.cash = 0; homes.saved = 0; });
      }
      return route.fulfill({ status: 200, json });
    } catch (e) {
      return route.fulfill({ status: 400, json: { message: String(e.message).slice(0, 200) } });
    }
  });
  const base = server.resolvedUrls.local[0];
  const { packHomes } = await server.ssrLoadModule('/src/game/homes.ts');
  const today = new Date();
  const ymd = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  const seed = (homes) => ({
    'drive-it-3d': JSON.stringify({ cash: 900000, delivered: 500 }),
    '3da-mode': 'jobs',
    '3da-coached': '1',
    '3da-homes': packHomes({ v: 1, homes, paidDay: ymd }),
    '3da-reno': JSON.stringify({ stage: 'done' }),
    '3da-banklesson': JSON.stringify({ v: 1, stage: 'done', rent: true }),
    '3da-points': JSON.stringify({ points: 20 }),
    '3da-pointsnote': '1',
    '3da-rentnotes': '9',
    '3da-events': JSON.stringify({ v: 1, open: [], last: ymd, first: 'before', renovated: {}, disputed: {}, settled: 0, lower: {}, moved: {}, glad: [] }),
  });
  const load = async (s) => {
    await page.goto(`${base}?try=classic`);
    await page.evaluate((s) => {
      localStorage.clear();
      for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v);
    }, s);
    await page.goto(`${base}?try=classic,nochristmas&n=${Math.random()}`);
    await page.locator('#start .places button').first().click();
    await page.locator('#btn-anyway').click({ timeout: 30000 });
    await page.waitForFunction(() => window.game?.world && document.body.dataset.screen === 'play' && window.homes?.world === window.game.world, null, { timeout: 90000 });
    if (!process.env.SHOTS) await page.evaluate(() => { game.render = false; });
    await page.waitForTimeout(2500);
    if (await page.locator('#coach-skip').isVisible()) await page.locator('#coach-skip').click();
  };
  // whole buildings open with the 6th home
  const filler = Array.from({ length: 10 }, (_, i) => ({ id: `x${i}`, lat: 1, lon: 1, kind: 'flat', paid: 900, rent: 90, street: '', place: 'Far away', at: Date.now() - 20 * 86400000 }));
  /** blocks of flats near the middle, nearest first, by their place in the list of lots (the stand-in map's numbers repeat from tile to tile) */
  const blocks = () =>
    page.evaluate(() => {
      const w = game.world;
      const seen = new Set();
      return w.lots
        .map((l, i) => ({ l, i }))
        .filter(({ l }) => l.kind === 'flats' && l.id && !homes.owned.has(l))
        .sort((a, b) => Math.hypot(a.l.x, a.l.y) - Math.hypot(b.l.x, b.l.y))
        .filter(({ l }) => !seen.has(l.id) && seen.add(l.id))
        .slice(0, 4)
        .map(({ l, i }) => ({ i, id: l.id, units: l.units, price: l.price, ...w.proj.toLngLat(l.x, l.y) }));
    });
  /** another building under the same number, at least 60 m away (the stand-in map repeats its numbers) */
  const twinOf = (i) =>
    page.evaluate((i) => {
      const w = game.world;
      const l = w.lots[i];
      const j = w.lots.findIndex((m, k) => k !== i && m.id === l.id && m.kind === l.kind && Math.hypot(m.x - l.x, m.y - l.y) > 60);
      if (j < 0) return null;
      const m = w.lots[j];
      return { i: j, id: m.id, units: m.units, ...w.proj.toLngLat(m.x, m.y) };
    }, i);
  const buyAt = (i, what) => page.evaluate(([i, what]) => homes.buy(game.world.lots[i], what), [i, what]);
  const owns = (id) => page.evaluate((id) => homes.homes.homes.some((h) => h.id === id), id);
  /** stop beside the lot: the panel's text and buttons */
  const panelAt = async (i) => {
    await page.evaluate((i) => {
      if (!game.car) game.seat(game.cars.find((c) => c.driver === 'none' && !c.gone && c.hp > 0));
      const lot = game.world.lots[i];
      const [x, y] = lot.poly.outer[0];
      Object.assign(game.car, { x: x - 2, y: y - 2, vx: 0, vy: 0 });
      homes.shown = '';
      document.getElementById('forsale').hidden = true;
    }, i);
    await page.waitForFunction(() => !document.getElementById('forsale').hidden, null, { timeout: 20000 });
    await page.waitForTimeout(400);
    return page.evaluate(() => ({ text: document.getElementById('forsale').innerText, buttons: [...document.querySelectorAll('#forsale button:not(.swatch)')].map((b) => ({ text: b.textContent, disabled: b.disabled })) }));
  };

  console.log('1. Without the server functions: bought at once, as before');
  mode = 'missing';
  await load(seed(filler));
  const [m1] = await blocks();
  assert.ok(m1, 'a block of flats near the middle');
  assert.equal(await buyAt(m1.i, 'flat'), true, 'bought at once');
  assert.ok(await owns(m1.id));
  assert.ok(calls.length > 0, 'it asked');
  console.log('   ok:', m1.id, [...new Set(calls)].join(', '));

  console.log('2. With them');
  fresh();
  mode = 'db';
  calls.length = 0;
  await load(seed(filler));
  const [a, b, c] = await blocks();
  // another player: the whole of A (painted, name shown), a flat in B, and the whole of C, all from before the start
  const other = 'o'.repeat(40);
  answer('homes_sync', { code: other, name: 'Mia', show: true, homes: [
    { b: a.id, k: 'building', u: a.units, la: a.lat, lo: a.lon, c: '#c0392b', t: Date.now() - 30 * 86400000 },
    { b: b.id, k: 'flat', u: b.units, la: b.lat, lo: b.lon, c: null, t: Date.now() - 30 * 86400000 },
    { b: c.id, k: 'building', u: c.units, la: c.lat, lo: c.lon, c: null, t: Date.now() - 30 * 86400000 },
  ] });
  // this player had a flat in C too, bought later, before the start
  const mineC = { id: c.id, lat: c.lat, lon: c.lon, kind: 'flat', paid: 12345, rent: 1234, street: '', place: 'Here', at: Date.now() - 5 * 86400000 };
  await load({ ...seed([...filler, mineC]), 'drive-it-3d': JSON.stringify({ cash: 999999, delivered: 500 }) });
  await page.waitForFunction((id) => !homes.homes.homes.some((h) => h.id === id), c.id, { timeout: 30000 });
  assert.deepEqual(await page.evaluate(() => [game.cash, homes.saved]), [1000000, 12344]);
  const said = await page.evaluate(() => [...document.querySelectorAll('#toasts > *')].map((e) => e.textContent).join(' | '));
  assert.match(said, /bought it first/, said);
  console.log('   C, bought first by another player before the start: taken back. Said:', said.match(/Another player bought it first[^|]*/)?.[0]);
  await page.waitForFunction(() => homes.taken.size > 0, null, { timeout: 30000 });
  const sold = await panelAt(a.i);
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/claims-sold.png` });
  assert.match(sold.text, /Sold/);
  assert.match(sold.text, /Mia/);
  assert.equal(sold.buttons.filter((x) => /Buy/.test(x.text)).length, 0, 'no buy button on a sold building');
  console.log('   A:', sold.text.replace(/\n/g, ' / '));
  const part = await panelAt(b.i);
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/claims-partly.png` });
  assert.match(part.text, new RegExp(`1 of ${b.units} flats are owned by other players`));
  const all = part.buttons.find((x) => /Buy all/.test(x.text));
  assert.ok(all?.disabled && /other players own flats here/.test(all.text), JSON.stringify(part.buttons));
  console.log('   B:', part.text.replace(/\n/g, ' / '));
  // a flat in B: a yes from the server first, then it is the player's
  assert.equal(await buyAt(b.i, 'flat'), false, 'waits for the server');
  await page.waitForFunction((id) => homes.homes.homes.some((h) => h.id === id), b.id, { timeout: 20000 });
  assert.equal(sql(`select count(*) from public.home_claims where building = '${b.id}'`), '2');
  // and the whole building can't be had now
  assert.equal(answer('home_claim', { code: other, building: b.id, kind: 'building', units: b.units, lat: b.lat, lon: b.lon }), 'taken');
  console.log('   B: a flat bought after the server said yes');
  // the name switch: with a save name, in the real estate
  await page.evaluate(() => {
    localStorage.setItem('3da-save-code', 's'.repeat(40));
    localStorage.setItem('3da-save-name', 'Tester');
  });
  await page.click('#btn-menu');
  await page.click('#tab-estate');
  await page.waitForSelector('#estate-name:not([hidden])');
  await page.locator('#estate-name').scrollIntoViewIfNeeded();
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/claims-estate.png` });
  await page.check('#estate-name-on');
  await page.waitForTimeout(4500);
  assert.equal(sql(`select count(*) from public.home_owners where name = 'Tester'`), '1');
  console.log('   the name switch sends the name');

  console.log('3. A building is its number and its place');
  fresh();
  calls.length = 0;
  await load(seed(filler));
  const [d] = await blocks();
  // two more blocks of flats at least 60 m from D: the stand-in map repeats a number only from tile to tile, wider
  // than a square, so here they are given D's number, as the real map gives one number to a group of buildings
  const far = await page.evaluate((di) => {
    const w = game.world;
    const a = w.lots[di];
    return w.lots
      .map((l, i) => ({ l, i }))
      .filter(({ l, i }) => i !== di && l.kind === 'flats' && !homes.owned.has(l) && Math.hypot(l.x - a.x, l.y - a.y) > 60)
      .sort((p, q) => Math.hypot(p.l.x - a.x, p.l.y - a.y) - Math.hypot(q.l.x - a.x, q.l.y - a.y))
      .slice(0, 2)
      .map(({ l, i }) => ({ i, units: l.units, ...w.proj.toLngLat(l.x, l.y) }));
  }, d.i);
  assert.equal(far.length, 2, 'two more blocks of flats');
  const [twin, third] = far;
  // another player owns the whole of D, from before the start; this player had a flat in D (bought later, before
  // the start: lost to them) and a flat in the twin, under D's number
  answer('homes_sync', { code: other, name: '', show: false, homes: [{ b: d.id, k: 'building', u: d.units, la: d.lat, lo: d.lon, c: null, t: Date.now() - 30 * 86400000 }] });
  const inD = { id: d.id, lat: d.lat, lon: d.lon, kind: 'flat', paid: 2222, rent: 222, street: '', place: 'Here', at: Date.now() - 5 * 86400000 };
  const inTwin = { id: d.id, lat: twin.lat, lon: twin.lon, kind: 'flat', paid: 3333, rent: 333, street: '', place: 'Here', at: Date.now() - 5 * 86400000 };
  await load(seed([...filler, inD, inTwin]));
  // each home known by what it cost (a save keeps places to 5 decimals, so not by an exact place)
  await page.waitForFunction(() => !homes.homes.homes.some((h) => h.paid === 2222), null, { timeout: 30000 });
  await page.waitForTimeout(1500);
  const kept = await page.evaluate(() => homes.homes.homes.some((h) => h.paid === 3333));
  assert.ok(kept, 'the flat in the twin, under the same number, stays');
  assert.equal(sql(`select count(*) from public.home_claims where building = '${d.id}'`), '2', 'the other player\'s building and this player\'s flat in the twin');
  console.log('   the flat in D, lost to the one who bought first, went; the flat in its twin under the same number stayed');
  // the twin and a third block carry D's number, as on the real map; the claims are read again
  await page.evaluate(async ([ti, ki, id]) => {
    game.world.lots[ti].id = id;
    game.world.lots[ki].id = id;
    await homes.loadTaken(game.world);
  }, [twin.i, third.i, d.id]);
  await page.waitForFunction(() => homes.taken.size > 0, null, { timeout: 30000 });
  const marks = await page.evaluate(([di, ki]) => {
    const w = game.world;
    const at = w.lots[di];
    return { d: homes.soldOut(at), third: homes.taken.has(w.lots[ki]), grey: homes.takenMarks.length, onMapsAtD: w.marks.filter((m) => Math.hypot(m.x - at.x, m.y - at.y) < 1).length, sameNumber: w.lots.filter((l) => l.id === at.id).length };
  }, [d.i, third.i]);
  console.log('  ', JSON.stringify(marks));
  assert.equal(marks.sameNumber >= 3, true, 'three buildings under one number');
  assert.equal(marks.d, true, 'D is sold');
  assert.equal(marks.third, false, 'a third building under its number is not taken');
  assert.equal(marks.grey, 1, 'one grey sign, above D');
  // the grey sign is above the building only: nothing on the maps where D stands
  assert.equal(marks.onMapsAtD, 0, 'no grey sign on the maps');
  const panel = await panelAt(third.i);
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/claims-same-number.png` });
  assert.ok(!/Sold/.test(panel.text) && panel.buttons.some((x) => /Buy/.test(x.text) && !x.disabled), JSON.stringify(panel));
  console.log('   a third building under the same number is for sale:', panel.text.split('\n')[0]);
  // and the server sells a flat there
  assert.equal(answer('home_claim', { code: 't'.repeat(40), building: d.id, kind: 'flat', units: third.units, lat: third.lat, lon: third.lon }), 'ok');
  console.log('4. An accepted purchase that is no longer affordable releases the reservation');
  fresh();
  await load(seed(filler));
  const [unpaid] = await blocks();
  interrupt = true;
  await buyAt(unpaid.i, 'flat');
  await page.waitForFunction(() => !homes.claiming && game.cash === 0, null, { timeout: 20000 });
  assert.equal(await owns(unpaid.id), false);
  assert.equal(sql(`select count(*) from public.home_claims where building = '${unpaid.id}'`), '0');
  assert.deepEqual(errors, []);
  console.log('All good.');
} finally {
  await browser?.close();
  await server.close();
}
