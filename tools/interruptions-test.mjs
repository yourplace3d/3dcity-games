// What a home owner coming back is shown in the first five minutes of a visit without asking for it: every card
// and line, with its time, its kind and its words (docs/plan-returning-players.md, section 13, "Not one more
// inbox"). On real map tiles (Nuremberg unless PLACE says otherwise), with the page's clock in the test's hands:
//
// 1. A throwaway visit finds buildings for sale near where the place starts, for the profile's homes.
// 2. The visit before (yesterday at 19:00 on the page's clock) is played for 25 s standing still, so the game
//    keeps what it keeps (trophies earned at once, rent paid for yesterday, the story's names and ticks).
// 3. Today's visit (18:30) is stepped through MIN minutes of the game's own time: drawing turned off, the
//    autopilot doing the jobs. A card that waits for an answer is answered after 3 s with what puts it off
//    ("Later", "Not now", "Keep driving"), as a player who came to drive would.
//
// Profiles: a, story done, three homes (a building and two flats) bought 8 to 10 days ago, $1,500 carried;
// b, chapter 4 open, one flat bought yesterday, runs of three; c, chapter 6 open, two flats, open jobs only.
// Counted: lines and notes in #toasts, cards and signs that show by themselves (`kindOf`). Listed apart, not
// counted: what the player's own driving brings (a job's line on pickup and delivery, an offence, a fine, the
// for-sale panel on stopping, the hint to get in). The autopilot wedges itself now and then: it is helped along
// (`unstick`), and each help is listed. FAST=1 puts the car near its goal after 20 s of driving to it (`hurry`),
// to see what comes after a run of three within the minutes a player takes for one.
//
// node tools/interruptions-test.mjs   (PLACE=Nuremberg PROFILES=a,b,c MIN=5 JSON=<file> STANDIN=1 READ_S=3 FAST=1)
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { fakeMap } from './stand-in-map.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');

const PLACE = process.env.PLACE || 'Nuremberg';
const PROFILES = (process.env.PROFILES || 'a,b,c').split(',').map((s) => s.trim()).filter(Boolean);
const MIN = Number(process.env.MIN || 5);
const READ_S = Number(process.env.READ_S || 3);
const STANDIN = !!process.env.STANDIN;
const TZ = 'Europe/Berlin';
const DAY_MS = 86400000;
// today's visit at 18:30 on the page's clock, the visit before at 19:00 the day before
const now0 = new Date();
const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const TODAY = ymd(now0);
const VISIT = new Date(`${TODAY}T18:30:00+01:00`);
const BEFORE = new Date(VISIT.getTime() - DAY_MS + 30 * 60000);
const dayStr = (k) => ymd(new Date(VISIT.getTime() - k * DAY_MS));
const dayNum = (k) => Math.floor((VISIT.getTime() - k * DAY_MS) / DAY_MS);

const server = await createServer({ server: { host: '127.0.0.1', port: 0 }, logLevel: 'error' });
await server.listen();
const base = server.resolvedUrls.local[0];
const { packHomes, rentFor } = await server.ssrLoadModule('/src/game/homes.ts');
const { homeKey } = await server.ssrLoadModule('/src/game/events.ts');
const { LEVELS } = await server.ssrLoadModule('/src/game/skill.ts');
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function newPage(clockAt) {
  const ctx = await browser.newContext({ viewport: { width: 1180, height: 820 }, deviceScaleFactor: 1, locale: 'en-GB', timezoneId: TZ });
  const page = await ctx.newPage();
  page.setDefaultTimeout(180000);
  page.errors = [];
  page.on('pageerror', (e) => page.errors.push(e.message));
  // never write test saves or counts to the live service
  await page.route('**/*.supabase.co/**', (r) => r.fulfill({ status: 503, json: { message: 'offline for this test' } }));
  await page.route('**/radio-browser.info/**', (r) => r.fulfill({ status: 503, body: '' }));
  if (STANDIN) await fakeMap(page);
  if (clockAt) {
    // installed a second early, as the clock runs until it is paused
    await page.clock.install({ time: new Date(clockAt.getTime() - 1000) });
    await page.clock.pauseAt(clockAt);
  }
  return { ctx, page };
}

/** Put these keys in the store before the page's own scripts run, once a tab (not again on a reload). */
const seedScript = (kv) => {
  if (sessionStorage.getItem('ix-seeded') === '1') return;
  localStorage.clear();
  for (const [k, v] of Object.entries(kv)) localStorage.setItem(k, v);
  sessionStorage.setItem('ix-seeded', '1');
};

/**
 * Everything that shows, as it shows: lines and notes added to #toasts, and any element with an id (or a card
 * over the game) whose `hidden` goes. Each with the page clock's time and what the game is doing. As the screen
 * turns to play, drawing goes off and the autopilot on (`IX_AUTO`).
 */
const recorder = (auto) => {
  const ix = (window.__ix = { t0: null, log: [], n: 0 });
  const now = () => performance.now();
  const txt = (el) => (el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 300);
  const state = () => {
    const g = window.game;
    if (!g?.world) return {};
    return { job: g.job ? g.job.kind || 'job' : null, runOn: g.run ? !g.run.over : null, inCar: !!g.car, delivered: g.delivered, cash: g.cash };
  };
  const rec = (e) => ix.log.push({ t: now(), ...e, ...state() });
  const begin = () => {
    if (ix.t0 !== null || !window.game?.world) return;
    ix.t0 = now();
    const g = window.game;
    g.render = false;
    g.auto = auto;
    // what the game itself says about the player's own driving (a job taken, an offence, a fine) is told apart
    // from what the game brings up by itself: its lines are kept with their time, and matched in `analyse`
    ix.fromGame = [];
    const said = g.onToast;
    g.onToast = (text, kind) => {
      ix.fromGame.push({ t: now(), text: String(text).replace(/\s+/g, ' ').trim() });
      said(text, kind);
    };
    rec({ ev: 'play', pos: g.pos().map(Math.round) });
  };
  ix.begin = begin;
  const watch = () => {
    const toasts = document.getElementById('toasts');
    new MutationObserver((ms) => {
      for (const m of ms) {
        for (const n of m.addedNodes) {
          if (n.nodeType !== 1) continue;
          n.__ix = ++ix.n;
          rec({ ev: 'add', id: 'toasts', k: n.__ix, who: n.dataset?.who || '', cls: String(n.className), text: txt(n), tap: n.classList.contains('tap') });
        }
        for (const n of m.removedNodes) if (n.nodeType === 1) rec({ ev: 'remove', id: 'toasts', k: n.__ix });
      }
    }).observe(toasts, { childList: true });
    new MutationObserver((ms) => {
      for (const m of ms) {
        const el = m.target;
        if (m.attributeName === 'data-screen') {
          if (document.body.dataset.screen === 'play') begin();
          continue;
        }
        if (m.attributeName === 'class') {
          if (el.id !== 'btn-estate') continue;
          const on = el.classList.contains('nudge');
          const was = / nudge|^nudge/.test(m.oldValue || '');
          if (on !== was) rec({ ev: on ? 'show' : 'hide', id: 'nudge' });
          continue;
        }
        const id = el.id || (el.classList.contains('over') ? 'over' : '');
        if (!id) continue;
        const shown = !el.hidden;
        if (shown === (m.oldValue === null)) continue;
        rec({ ev: shown ? 'show' : 'hide', id, text: shown ? txt(el) : '' });
      }
    }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['hidden', 'data-screen', 'class'], attributeOldValue: true });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watch);
  else watch();
};

/** Step the page's clock until the place is being played (`done` true), loading as it goes. */
async function untilPlaying(page, what = 'play') {
  const t = Date.now();
  for (;;) {
    const ok = await page.evaluate(() => {
      const thin = document.getElementById('thin');
      if (thin && !thin.hidden) document.getElementById('btn-anyway')?.click();
      if (window.game?.world && document.body.dataset.screen === 'play') {
        window.__ix?.begin?.();
        return true;
      }
      return false;
    });
    if (ok) return;
    if (Date.now() - t > 240000) throw new Error(`${what}: the place did not load in 4 minutes: ${await page.locator('#status').textContent()}`);
    await page.clock.runFor(100);
    await sleep(30);
  }
}

// ------------------------------------------------------------------ the profiles

const common = {
  '3da-lang': 'en',
  '3da-coached': '1',
  '3da-discord': JSON.stringify({ card: true }),
  '3da-pointsnote': '1',
  '3da-heat-told': '1',
  '3da-reno': JSON.stringify({ stage: 'done' }),
};
const story = (o) =>
  JSON.stringify({
    v: 2,
    open: o.open,
    opened: o.open <= 10 ? dayStr(1) : '',
    last: dayStr(o.open <= 10 ? 1 : 3),
    first: dayStr(o.first),
    done: Object.fromEntries(Array.from({ length: o.open - 1 }, (_, i) => [i + 1, { day: dayStr(Math.max(1, o.first - i)) }])),
    tally: o.tally,
    kinds: o.kinds,
    said: o.said,
    inbox: [],
    pending: [],
    turn: 0,
    sofar: [],
    offered: o.offered ?? {},
    played: o.played ?? {},
  });
const ALL_SAID = ['neighbour-welcome', 'first-repair', 'regulars', 'thanks-supply', 'thanks-rush', 'thanks-clean'];
/**
 * Trophies earned by doing something, which a player at this point has: what the player holds (homes, money in
 * the bank, deliveries) is earned at once by the game itself on the visit before.
 */
const trophies = (ids) => JSON.stringify({ v: 1, got: Object.fromEntries(ids.map((id, i) => [id, dayNum(12 - Math.min(11, i))])), places: [] });

/** A profile: what it owns (`homes`: kinds and days since bought, the first one's building whole) and the keys. */
const PROFILE = {
  a: {
    title: 'a. Story done, three homes in the home town (a building, two flats, bought 8 to 10 days ago), open jobs',
    homes: [
      ['building', 10],
      ['flat', 9],
      ['flat', 8],
    ],
    keys: (h) => ({
      ...common,
      '3da-mode': 'jobs',
      '3da-rentnotes': '9',
      'drive-it-3d': JSON.stringify({ cash: 1500, delivered: 180 }),
      '3da-skill': JSON.stringify({ total: LEVELS[5] }),
      '3da-bank': JSON.stringify({ v: 1, saved: 2500 }),
      '3da-banklesson': JSON.stringify({ v: 1, stage: 'done', rent: true }),
      '3da-party': JSON.stringify({ v: 1, paid: dayStr(2), places: {}, best: {}, warned: true }),
      '3da-events': JSON.stringify({ v: 1, open: [], last: dayStr(3), first: dayStr(10), renovated: { [homeKey(h[0])]: dayNum(10) }, disputed: { [homeKey(h[1])]: dayNum(6) }, settled: 1, lower: {}, moved: {}, glad: [homeKey(h[1])] }),
      '3da-story': story({ open: 11, first: 12, tally: { paidIn: 3, parties: 2, finds: 1 }, kinds: ['supply', 'rush', 'clean'], said: [...ALL_SAID, 'find-car'], offered: { 'find-car': dayStr(3) }, played: { 'find-car': dayStr(3) } }),
      '3da-trophies': trophies(['car', 'delivery', 'run', 'home', 'bank', 'lost', 'clean', 'rush', 'book', 'found', 'party', 'renovated', 'story', 'building']),
    }),
  },
  b: {
    title: 'b. Chapter 4 open, one flat bought yesterday, runs of three',
    homes: [['flat', 1]],
    keys: (h) => ({
      ...common,
      '3da-mode': 'run',
      '3da-rentnotes': '1',
      'drive-it-3d': JSON.stringify({ cash: 300, delivered: 12 }),
      '3da-skill': JSON.stringify({ total: LEVELS[1] }),
      '3da-events': JSON.stringify({ v: 1, open: [], last: '', first: dayStr(1), renovated: { [homeKey(h[0])]: dayNum(1) }, disputed: {}, settled: 0, lower: {}, moved: {}, glad: [] }),
      '3da-story': story({ open: 4, first: 1, tally: { paidIn: 0, parties: 0, finds: 0 }, kinds: [], said: ['neighbour-welcome', 'first-repair'] }),
      '3da-trophies': trophies(['car', 'delivery', 'run', 'home']),
    }),
  },
  c: {
    title: 'c. Chapter 6 open, two flats bought 2 and 3 days ago, open jobs only',
    homes: [
      ['flat', 3],
      ['flat', 2],
    ],
    keys: (h) => ({
      ...common,
      '3da-mode': 'jobs',
      '3da-rentnotes': '3',
      'drive-it-3d': JSON.stringify({ cash: 900, delivered: 60 }),
      '3da-skill': JSON.stringify({ total: LEVELS[3] }),
      '3da-bank': JSON.stringify({ v: 1, saved: 400 }),
      '3da-banklesson': JSON.stringify({ v: 1, stage: 'done', rent: true }),
      '3da-events': JSON.stringify({ v: 1, open: [], last: '', first: dayStr(3), renovated: {}, disputed: {}, settled: 0, lower: {}, moved: {}, glad: [] }),
      '3da-story': story({ open: 6, first: 3, tally: { paidIn: 1, parties: 0, finds: 0 }, kinds: ['supply', 'rush', 'clean'], said: ALL_SAID }),
      '3da-trophies': trophies(['car', 'delivery', 'run', 'home', 'bank', 'rush', 'book']),
    }),
  },
};

// ------------------------------------------------------------------ what counts

/** What a recorded entry is: [kind, counted]. Lines and notes in #toasts are read by their words. */
function kindOf(e, fromGame = []) {
  if (e.ev === 'add') {
    const t = e.text;
    if (fromGame.some((g) => Math.abs(g.t - e.t) < 50 && g.text.slice(0, 40) === t.slice(0, 40))) return ['line on own driving', false];
    if (e.who) return [/bell|door|ring/i.test(e.cls) || /Go there now/.test(t) ? `note (${e.who}, at the door)` : `note (${e.who})`, true];
    if (/^Welcome back|^A new day/.test(t)) return ['rent line', true];
    if (/^Trophy|^\d+ trophies/.test(t)) return ['trophy line', true];
    if (/bank/i.test(t)) return ['bank line', true];
    if (/walk|Get in|press E/i.test(t) && /car/i.test(t)) return ['how-to line', true];
    return ['line', true];
  }
  if (e.ev !== 'show') return [null, false];
  const card = {
    mission: 'card',
    firsthome: 'card (first home)',
    party: 'card (party)',
    maker: 'card (wish)',
    guess: 'card (guess)',
    result: 'card (result of the run)',
    coach: 'tour card',
    arrive: 'the place\'s name',
    levelup: 'driving level up',
    openjobs: 'open jobs note',
    'btn-bell': 'doorbell',
    nudge: 'house button pulses',
    'skill-card': 'driving skill card',
  }[e.id];
  if (card) return [card, true];
  const apart = { forsale: 'for-sale panel (on stopping)', hint: 'hint (by a car or a stop)', flash: 'flash (a fine)', where: null, next: null };
  if (e.id in apart) return [apart[e.id], false];
  return [null, false];
}

const mmss = (ms) => {
  const s = Math.max(0, Math.round(ms / 1000));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
};

// ------------------------------------------------------------------ the runs

/** Buildings for sale near where the place starts: [{ id, lat, lon, kind, price, whole, street }], nearest first. */
async function findLots() {
  const { ctx, page } = await newPage(null);
  await page.addInitScript(seedScript, { ...common, '3da-mode': 'jobs' });
  await page.goto(`${base}?try=classic&n=${Math.random()}#${PLACE}`);
  await page.waitForFunction(() => (window.game?.world && document.body.dataset.screen === 'play' && window.game.world.lots.length) || document.getElementById('thin')?.hidden === false, null, { timeout: 240000 });
  if (await page.evaluate(() => document.getElementById('thin')?.hidden === false)) {
    await page.click('#btn-anyway');
    await page.waitForFunction(() => window.game?.world && document.body.dataset.screen === 'play' && window.game.world.lots.length, null, { timeout: 240000 });
  }
  const lots = await page.evaluate(() => {
    const w = game.world;
    const [px, py] = game.pos();
    return w.lots
      .filter((l) => Math.max(Math.abs(l.x), Math.abs(l.y)) < w.half - 120)
      .sort((a, b) => Math.hypot(a.x - px, a.y - py) - Math.hypot(b.x - px, b.y - py))
      .slice(0, 40)
      .map((l) => {
        const at = w.proj.toLngLat(l.x, l.y);
        return { id: l.id, lat: Math.round(at.lat * 1e5) / 1e5, lon: Math.round(at.lon * 1e5) / 1e5, kind: l.kind, price: l.price, whole: l.whole, street: l.street, metres: Math.round(Math.hypot(l.x - px, l.y - py)) };
      });
  });
  await ctx.close();
  return lots;
}

function homesFor(profile, lots) {
  const used = new Set();
  return profile.homes.map(([kind, days]) => {
    const l = lots.find((x, i) => !used.has(i) && (kind === 'building' ? x.kind === 'flats' : true));
    used.add(lots.indexOf(l));
    const paid = kind === 'building' ? l.whole : l.price;
    return { id: l.id, lat: l.lat, lon: l.lon, kind: kind === 'flat' && l.kind === 'house' ? 'house' : kind, paid, rent: rentFor(paid), street: l.street, place: PLACE.replace(/_/g, ' '), at: VISIT.getTime() - days * DAY_MS - 3 * 3600000 };
  });
}

/** The visit before: 25 s standing still, then what the game keeps. */
async function visitBefore(keys) {
  const { ctx, page } = await newPage(BEFORE);
  await page.addInitScript(seedScript, keys);
  await page.addInitScript(recorder, false);
  await page.goto(`${base}?try=classic&n=${Math.random()}#${PLACE}`);
  await untilPlaying(page, 'the visit before');
  for (let i = 0; i < 25; i++) await page.clock.runFor(1000);
  const kept = await page.evaluate(() => Object.fromEntries(Object.keys(localStorage).filter((k) => k.startsWith('3da-') || k === 'drive-it-3d').map((k) => [k, localStorage.getItem(k)])));
  const said = await page.evaluate(() => __ix.log.filter((e) => e.ev === 'add').map((e) => e.text));
  await ctx.close();
  return { kept, said, errors: page.errors };
}

/**
 * The autopilot is for filming and tests, and wedges itself now and then (against a wall from the parked car it
 * starts in, or turning on a narrow street): a car that has hardly moved for 3 s is put 12 m along its way,
 * facing along it, and someone on foot is put beside the nearest free car. Returns what was done, or null.
 */
const unstick = () => {
  const g = window.game;
  if (g.held) return null;
  if (!g.car) {
    const c = g.cars.filter((c) => !c.gone && c.driver === 'none' && c.hp > 40).sort((a, b) => Math.hypot(a.x - g.me.x, a.y - g.me.y) - Math.hypot(b.x - g.me.x, b.y - g.me.y))[0];
    if (!c) return null;
    Object.assign(g.me, { x: c.x + 2.5, y: c.y, vx: 0, vy: 0 });
    return 'put beside a car';
  }
  const goal = g.goal();
  const f = goal && g.fieldOf(goal);
  const r = f && g.world.roads.route(f, g.car.x, g.car.y, 90);
  let at = null;
  let to = null;
  if (r && r.pts.length > 1) {
    let left = 12;
    for (let i = 1; i < r.pts.length; i++) {
      left -= Math.hypot(r.pts[i][0] - r.pts[i - 1][0], r.pts[i][1] - r.pts[i - 1][1]);
      if (left <= 0 || i === r.pts.length - 1) {
        at = r.pts[i];
        to = r.pts[i + 1] ?? [2 * r.pts[i][0] - r.pts[i - 1][0], 2 * r.pts[i][1] - r.pts[i - 1][1]];
        break;
      }
    }
  } else {
    const n = g.world.roads.nearest(g.car.x, g.car.y, 200, 'traffic');
    if (!n) return null;
    at = g.world.roads.point(n.line, n.s);
    to = g.world.roads.point(n.line, Math.min(g.world.roads.lines[n.line].len, n.s + 3));
  }
  Object.assign(g.car, { x: at[0], y: at[1], vx: 0, vy: 0, th: Math.atan2(to[1] - at[1], to[0] - at[0]) });
  return 'car put along its way';
};

/**
 * FAST=1: a quicker driver than the autopilot, which takes minutes for a leg a player drives in one: once a goal
 * has been driven towards for FAST_S s (20), the car is put FAST_M m (30) short of it along its way. For seeing
 * what comes once a run of three is over.
 */
const hurry = (short) => {
  const g = window.game;
  if (g.held || !g.car) return null;
  const goal = g.goal();
  const f = goal && g.fieldOf(goal);
  const r = f && g.world.roads.route(f, g.car.x, g.car.y, 90);
  if (!r || r.pts.length < 2 || r.metres < 2 * short) return null;
  let left = short;
  for (let i = r.pts.length - 1; i > 0; i--) {
    left -= Math.hypot(r.pts[i][0] - r.pts[i - 1][0], r.pts[i][1] - r.pts[i - 1][1]);
    if (left <= 0) {
      const [at, to] = [r.pts[i - 1], r.pts[i]];
      Object.assign(g.car, { x: at[0], y: at[1], vx: 0, vy: 0, th: Math.atan2(to[1] - at[1], to[0] - at[0]) });
      return `put ${short} m short of its goal (${Math.round(r.metres)} m away)`;
    }
  }
  return null;
};

/** Today's visit: MIN minutes of the game's own time, cards answered after READ_S s with what puts them off. */
async function visitToday(keys) {
  const { ctx, page } = await newPage(VISIT);
  await page.addInitScript(seedScript, keys);
  await page.addInitScript(recorder, true);
  await page.goto(`${base}?try=classic&n=${Math.random()}#${PLACE}`);
  await untilPlaying(page);
  const answers = [];
  const nudges = [];
  const end = MIN * 60000;
  let t = 0;
  let lastReport = 0;
  const realStart = Date.now();
  const track = [];
  let goalWas = '';
  let goalT = 0;
  while (t < end) {
    await page.clock.runFor(1000);
    const where = await page.evaluate(() => [...game.pos(), !!game.car, game.held || !!document.querySelector('.over:not([hidden]), #result:not([hidden])'), (() => { const m = game.goal(); return m ? game.local(m).map(Math.round).join() : ''; })()]);
    if (process.env.FAST) {
      goalT = where[4] === goalWas ? goalT + 1 : 0;
      goalWas = where[4];
      if (goalT >= Number(process.env.FAST_S || 20) && !where[3]) {
        const did = await page.evaluate(hurry, Number(process.env.FAST_M || 30));
        if (did) nudges.push(`${mmss(t)} ${did}`);
        goalT = 0;
      }
    }
    track.push(where);
    const back = track[track.length - 4];
    if (back && !where[3] && !back[3] && where[2] === back[2] && Math.hypot(where[0] - back[0], where[1] - back[1]) < 2) {
      const did = await page.evaluate(unstick);
      if (did) {
        nudges.push(`${mmss(t)} ${did}`);
        track.length = 0;
      }
    }
    const r = await page.evaluate((readMs) => {
      const ix = window.__ix;
      const t = performance.now() - ix.t0;
      const shownAt = (id) => {
        for (let i = ix.log.length - 1; i >= 0; i--) if (ix.log[i].id === id && ix.log[i].ev === 'show') return ix.log[i].t;
        return Infinity;
      };
      const open = (id) => {
        const el = document.getElementById(id);
        return el && !el.hidden && performance.now() - shownAt(id) >= readMs ? el : null;
      };
      const button = (...ids) => ids.map((id) => document.getElementById(id)).find((b) => b && !b.hidden && b.offsetParent !== null);
      let said = null;
      const press = (card, ...ids) => {
        const b = button(...ids);
        if (!b) return;
        said = `${card}: "${b.textContent.trim()}"`;
        ix.log.push({ t: performance.now(), ev: 'answer', id: card, text: b.textContent.trim() });
        b.click();
      };
      if (open('mission')) press('mission', 'btn-mission-later', 'btn-mission-no', 'btn-mission-yes');
      else if (open('firsthome')) press('firsthome', 'btn-firsthome-go');
      else if (open('party')) press('party', 'btn-party-no');
      else if (open('result')) press('result', 'btn-close');
      else if (open('guess')) press('guess', 'btn-guess-stay', 'btn-guess-back');
      const g = window.game;
      return { t, said, pos: g.pos().map(Math.round), delivered: g.delivered, job: g.job ? g.job.kind || 'job' : null, inCar: !!g.car, auto: g.auto };
    }, READ_S * 1000);
    t = r.t;
    if (r.said) answers.push(`${mmss(t)} ${r.said}`);
    if (t - lastReport >= 60000) {
      lastReport = t;
      console.log(`    ${mmss(t)} played (${Math.round((Date.now() - realStart) / 1000)} s real): delivered ${r.delivered}, ${r.job ? `on a ${r.job} job` : 'no package'}, ${r.inCar ? 'in a car' : 'on foot'} at ${r.pos}`);
    }
  }
  const out = await page.evaluate(() => ({ t0: __ix.t0, log: __ix.log, fromGame: __ix.fromGame, delivered: game.delivered }));
  await ctx.close();
  return { ...out, answers, nudges, errors: page.errors };
}

/** The visit's timeline: counted entries with how long each stayed, and the rest apart. */
function analyse(run) {
  const { t0, log } = run;
  const end = MIN * 60000;
  const rel = log.map((e) => ({ ...e, t: e.t - t0 }));
  const fromGame = (run.fromGame ?? []).map((g) => ({ ...g, t: g.t - t0 }));
  const first = rel.find((e) => e.ev === 'play');
  const shown = [];
  const apart = [];
  for (const e of rel) {
    const [kind, counted] = kindOf(e, fromGame);
    if (!kind || e.t < -1000 || e.t > end) continue;
    // until when it stayed: its removal, or its hide
    let until = end;
    const gone = e.ev === 'add' ? rel.find((x) => x.ev === 'remove' && x.k === e.k) : rel.find((x) => x.ev === 'hide' && x.id === e.id && x.t >= e.t);
    if (gone) until = gone.t;
    const item = { t: Math.max(0, e.t), until, kind, text: e.text || '', job: e.job, runOn: e.runOn, id: e.id };
    (counted ? shown : apart).push(item);
  }
  // the bell and the callers' note under it are one ring; a sign shown again at once (hidden and shown to
  // start its fade over) is one showing
  const merged = [];
  for (const s of shown) {
    const prev = merged[merged.length - 1];
    const again = merged.find((m) => m.id === s.id && m.id !== 'toasts' && s.t - m.t < 2000);
    if (again) {
      again.until = Math.max(again.until, s.until);
      again.text = s.text || again.text;
      continue;
    }
    if (prev && Math.abs(s.t - prev.t) < 1500 && ((prev.kind === 'doorbell' && s.kind.startsWith('note')) || (s.kind === 'doorbell' && prev.kind.startsWith('note')))) {
      prev.kind = 'doorbell + note';
      prev.text = prev.text || s.text;
      prev.until = Math.max(prev.until, s.until);
      continue;
    }
    merged.push(s);
  }
  // the house button's pulse goes with a line that leads to the homes: not a thing of its own when it does
  const counted = merged.filter((s) => s.kind !== 'house button pulses' || !merged.some((o) => o !== s && Math.abs(o.t - s.t) < 1500));
  const starts = [0, ...counted.map((s) => s.t), end].sort((a, b) => a - b);
  let quiet = 0;
  let quietAt = 0;
  for (let i = 1; i < starts.length; i++) if (starts[i] - starts[i - 1] > quiet) [quiet, quietAt] = [starts[i] - starts[i - 1], starts[i - 1]];
  const together = [];
  for (let i = 0; i < counted.length; i++)
    for (let j = i + 1; j < counted.length; j++) {
      const a = counted[i], b = counted[j];
      if (b.t < a.until && a.t < b.until) together.push(`${mmss(b.t)} "${b.kind}" while "${a.kind}" (${mmss(a.t)}) was still up`);
    }
  let most = 0;
  for (const s of counted) most = Math.max(most, counted.filter((o) => o.t <= s.t && s.t < o.until).length);
  const held = rel.filter((e) => e.ev === 'show' && ['mission', 'firsthome', 'party', 'result'].includes(e.id)).reduce((sum, e) => {
    const h = rel.find((x) => x.ev === 'hide' && x.id === e.id && x.t >= e.t);
    return sum + Math.max(0, Math.min(end, h ? h.t : end) - Math.max(0, e.t));
  }, 0);
  return { start: first?.pos, counted, apart, quiet, quietAt, together, most, held, duringJob: counted.filter((s) => s.job) };
}

// ------------------------------------------------------------------ go

const report = { place: PLACE, min: MIN, readS: READ_S, standin: STANDIN, profiles: {} };
try {
  console.log(`Buildings for sale near the start of ${PLACE}${STANDIN ? ' (stand-in map)' : ''}`);
  const lots = await findLots();
  console.log(`  ${lots.length} near the start, nearest ${lots[0]?.metres} m`);
  for (const id of PROFILES) {
    const p = PROFILE[id];
    if (!p) throw new Error(`no profile ${id}`);
    console.log(`\n${p.title}`);
    const homes = homesFor(p, lots);
    const keys = { ...p.keys(homes), '3da-homes': packHomes({ v: 1, homes, paidDay: dayStr(2) }) };
    const before = await visitBefore(keys);
    console.log(`  the visit before (${dayStr(1)}): ${before.said.length} lines${before.said.length ? `: ${before.said.map((s) => s.slice(0, 60)).join(' | ')}` : ''}`);
    const kept = before.kept;
    const today = await visitToday(kept);
    const a = analyse(today);
    report.profiles[id] = { title: p.title, homes, before: before.said, ...a, answers: today.answers, nudges: today.nudges, delivered: today.delivered - JSON.parse(kept['drive-it-3d'] ?? '{"delivered":0}').delivered, errors: [...before.errors, ...today.errors], raw: today.log.map((e) => ({ ...e, t: Math.round(e.t - today.t0) })) };
    console.log(`  start at ${a.start}; deliveries in ${MIN} min: ${report.profiles[id].delivered}`);
    for (const s of a.counted) console.log(`  ${mmss(s.t)}  ${s.kind.padEnd(28)} ${s.text.slice(0, 150)}${s.job ? `  [package on board: ${s.job}]` : ''}${s.runOn ? '  [run on]' : ''}`);
    console.log(`  = ${a.counted.length} in ${MIN} min (${(a.counted.length / MIN).toFixed(1)} a minute); longest quiet ${mmss(a.quiet)} from ${mmss(a.quietAt)}; at most ${a.most} up at once; game held by cards ${mmss(a.held)}`);
    if (a.together.length) console.log(`  up together: ${a.together.join('; ')}`);
    if (today.answers.length) console.log(`  answered: ${today.answers.join('; ')}`);
    if (today.nudges.length) console.log(`  the autopilot helped (${today.nudges.length}): ${today.nudges.join('; ')}`);
    if (a.apart.length) console.log(`  not counted: ${a.apart.map((s) => `${mmss(s.t)} ${s.kind}${s.text ? ` "${s.text.slice(0, 50)}"` : ''}`).join('; ')}`);
    if (report.profiles[id].errors.length) console.log(`  page errors: ${report.profiles[id].errors.join(' | ')}`);
  }
} finally {
  if (process.env.JSON) writeFileSync(process.env.JSON, JSON.stringify(report, null, 1));
  await browser.close();
  await server.close();
}
