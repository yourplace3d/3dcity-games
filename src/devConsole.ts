/**
 * The developer console: for testing and for filming, hidden from players. `?dev` in the address turns it
 * on in that browser (`?dev=off` turns it off again); a small 🛠 button then opens it, or the key left of 1
 * (` or ^) on a keyboard. Loaded only when it is on, so players never download it.
 *
 * - **States**: ready-made test scenarios (a city, a driving level, homes, the tenants' dispute...), game
 *   states saved by hand and loaded again, and the way back to one's own game. A state is the game's keys
 *   in the browser (`3da-…`) and where the player stood; loading one starts the page again in it
 *   (`devEarly.ts` puts the keys in place first). Saving online is left out of every state, so a test state
 *   is never sent to a player's online save; one's own game, kept before the first load, keeps it.
 * - **Quick start**: straight into a city, skipping the start screen and the search.
 * - **Send to Claude**: the game as it is (keys, place, what is on screen, errors) and a picture of the view, as
 *   two files for the share sheet (or downloads); a report file opened again becomes a state to load.
 * - **Record**: all the buttons hidden, and the camera moved smoothly from a start to an end (height, lean
 *   and which way is up), for clean clips. Keys: 1 sets the start, 2 the end, 3 plays, H hides the buttons.
 */

import { MAX_CASH, type Game, type Shot } from './game/game';
import { LEVELS } from './game/skill';
import { dayOf, packHomes, rentFor, type Home, type Lot } from './game/homes';
import { homeKey } from './game/events';
import { CITY_LIST } from './places';
import { CLOUD_KEYS, DEV_APPLY, gameKey } from './devEarly';
import { previewName } from './preview';
import { cameraIn, cameraOf, isBlack, wrapLines, type PictureState } from './devReport';
import { drivingLevel, loadSkill } from './game/skill';

const STATES = 'dev-console-states';
const BACKUP = 'dev-console-backup';
/** In this tab only: what to do once the next place has loaded (homes to buy there). */
const AFTER = 'dev-console-after';
const SHOTS = 'dev-console-shots';
const DAY_MS = 86400000;

interface Saved {
  name: string;
  /** the place, as the address takes it: `lat,lon` */
  place: string;
  keys: Record<string, string>;
  when: string;
  /** Record's camera points, from a report read back in */
  camera?: { start: Shot | null; end: Shot | null };
}

interface After {
  /** the place's name, kept with each home */
  place: string;
  homes: number;
  old: boolean;
  rentDue: boolean;
  dispute?: 'talk' | 'insist';
}

interface Scenario {
  title: string;
  note: string;
  city: string;
  keys: () => Record<string, string>;
  after?: Omit<After, 'place'>;
}

type Win = { game?: Game };
const win = window as unknown as Win;
const game = (): Game | null => win.game ?? null;

// ------------------------------------------------------------------ the browser's store

function gameKeys(withCloud: boolean): Record<string, string> {
  const out: Record<string, string> = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && gameKey(k) && (withCloud || !CLOUD_KEYS.includes(k))) out[k] = localStorage.getItem(k) ?? '';
  }
  return out;
}

const readJson = <T>(key: string, none: T): T => {
  try {
    return (JSON.parse(localStorage.getItem(key) ?? 'null') as T) ?? none;
  } catch {
    return none;
  }
};

const savedStates = (): Saved[] => readJson<Saved[]>(STATES, []).filter((s) => s && typeof s.name === 'string' && s.keys);
const storeStates = (s: Saved[]): void => localStorage.setItem(STATES, JSON.stringify(s));

/** Where the player is now, as `lat,lon`; the place in the address when no place is loaded. */
function hereNow(): string {
  const g = game();
  if (g?.world) {
    const [x, y] = g.pos();
    const at = g.world.proj.toLngLat(x, y);
    return `${at.lat.toFixed(5)},${at.lon.toFixed(5)}`;
  }
  return decodeURIComponent(location.hash.replace(/^#/, ''));
}

/** Start the page again in `place` with these keys in the store (and `after` to do once it has loaded). */
function restart(place: string, keys: Record<string, string> | null, after: After | null = null, own = false): void {
  // one's own game is kept before the first state replaces it
  if (keys && !own && localStorage.getItem(BACKUP) === null) localStorage.setItem(BACKUP, JSON.stringify({ name: 'My own game', place: hereNow(), keys: gameKeys(true), when: new Date().toISOString() } satisfies Saved));
  if (keys) sessionStorage.setItem(DEV_APPLY, JSON.stringify(keys));
  if (after) sessionStorage.setItem(AFTER, JSON.stringify(after));
  else sessionStorage.removeItem(AFTER);
  history.replaceState(null, '', `${location.pathname}${location.search}#${place.replace(/ /g, '_')}`);
  location.reload();
}

// ------------------------------------------------------------------ ready-made scenarios

const today = (): string => dayOf(Date.now());
const lang = (): Record<string, string> => {
  const l = localStorage.getItem('3da-lang');
  return l ? { '3da-lang': l } : {};
};
const storyDone = (upTo: number, open: number): string =>
  JSON.stringify({
    v: 2,
    open,
    opened: today(),
    last: today(),
    first: dayOf(Date.now() - 20 * DAY_MS),
    kinds: ['supply', 'rush', 'clean'],
    said: ['regulars'],
    inbox: [],
    pending: [],
    turn: 0,
    sofar: [],
    offered: {},
    played: {},
    done: Object.fromEntries(Array.from({ length: upTo }, (_, i) => [i + 1, { day: today() }])),
  });

/** A player who is on the way: the tour, the first cards and the story behind them, at driving level `level`. */
function onTheWay(o: { level: number; cash: number; delivered?: number; chapter?: number }): Record<string, string> {
  const chapter = o.chapter ?? 9;
  return {
    ...lang(),
    '3da-mode': 'jobs',
    '3da-coached': '1',
    '3da-discord': JSON.stringify({ card: true }),
    'drive-it-3d': JSON.stringify({ cash: o.cash, delivered: o.delivered ?? 150 }),
    '3da-skill': JSON.stringify({ total: LEVELS[Math.max(0, Math.min(LEVELS.length - 1, o.level - 1))] }),
    '3da-reno': JSON.stringify({ stage: 'done' }),
    '3da-bank': JSON.stringify({ v: 1, saved: 0 }),
    '3da-banklesson': JSON.stringify({ v: 1, stage: 'done', rent: true }),
    '3da-pointsnote': '1',
    '3da-rentnotes': '9',
    '3da-events': JSON.stringify({ v: 1, open: [], last: today(), first: 'before', renovated: {}, disputed: {}, settled: chapter > 8 ? 1 : 0, lower: {}, moved: {}, glad: [] }),
    '3da-story': storyDone(Math.min(8, chapter - 1), chapter),
  };
}

const SCENARIOS: Scenario[] = [
  { title: 'New player', note: 'Nothing saved: the start, the tour and chapter 1. Hamburg.', city: 'Hamburg', keys: () => lang() },
  {
    title: 'Paris · level 6 · 30 new homes',
    note: 'Bought this week at the new 10 % rent. Rent is due: the morning line shows rent and upkeep.',
    city: 'Paris',
    keys: () => onTheWay({ level: 6, cash: 2500 }),
    after: { homes: 30, old: false, rentDue: true },
  },
  {
    title: 'Paris · level 6 · 30 old homes',
    note: 'Bought before 1 December, so they keep 24 % rent, with the new upkeep. Rent is due.',
    city: 'Paris',
    keys: () => onTheWay({ level: 6, cash: 2500 }),
    after: { homes: 30, old: true, rentDue: true },
  },
  {
    title: 'Paris · level 1 · 30 new homes',
    note: 'The same 30 homes at level 1: more upkeep than at level 6. Rent is due.',
    city: 'Paris',
    keys: () => onTheWay({ level: 1, cash: 2500 }),
    after: { homes: 30, old: false, rentDue: true },
  },
  { title: 'Hamburg · level 1 · open jobs', note: 'Story done, no homes: what a job pays at level 1.', city: 'Hamburg', keys: () => onTheWay({ level: 1, cash: 0 }) },
  { title: 'Hamburg · level 10 · open jobs', note: 'The same at level 10: jobs pay 1.9 times as much.', city: 'Hamburg', keys: () => onTheWay({ level: 10, cash: 0 }) },
  {
    title: 'Tenants: their note waits',
    note: 'Chapter 8 in Hamburg: 6 homes, the tenants of the building stopped paying. Drive to them and choose.',
    city: 'Hamburg',
    keys: () => onTheWay({ level: 5, cash: 3000, chapter: 8 }),
    after: { homes: 6, old: false, rentDue: false, dispute: 'talk' },
  },
  {
    title: 'Tenants: you insisted',
    note: 'The same, with "insist on all of it" chosen: the rush job waits at a fire station.',
    city: 'Hamburg',
    keys: () => onTheWay({ level: 5, cash: 3000, chapter: 8 }),
    after: { homes: 6, old: false, rentDue: false, dispute: 'insist' },
  },
  { title: 'Hamburg · rich', note: 'Story done and the most cash there is, to try buying homes.', city: 'Hamburg', keys: () => onTheWay({ level: 4, cash: MAX_CASH }) },
];

/** Once the place has loaded: buy homes on the buildings for sale nearest the player, then start again. */
function afterLoad(): void {
  const raw = sessionStorage.getItem(AFTER);
  if (!raw) return;
  const after = JSON.parse(raw) as After;
  const t0 = Date.now();
  const timer = setInterval(() => {
    const g = game();
    // a place with little on the map asks first: play it anyway
    const anyway = document.getElementById('btn-anyway');
    if (anyway && document.getElementById('thin')?.hidden === false) anyway.click();
    if (Date.now() - t0 > 180000) {
      clearInterval(timer);
      sessionStorage.removeItem(AFTER);
      note('The place did not load in 3 minutes: no homes bought.');
      return;
    }
    if (!g?.world || document.body.dataset.screen !== 'play' || !g.world.lots.length) return;
    clearInterval(timer);
    sessionStorage.removeItem(AFTER);
    const w = g.world;
    const [px, py] = g.pos();
    const lots = w.lots.filter((l: Lot) => Math.max(Math.abs(l.x), Math.abs(l.y)) < w.half - 120).sort((a: Lot, b: Lot) => Math.hypot(a.x - px, a.y - py) - Math.hypot(b.x - px, b.y - py));
    // the first a whole building, where there is one with flats (the tenants live there), the rest flats and houses
    const first = lots.find((l) => l.kind === 'flats');
    const picked = (first ? [first, ...lots.filter((l) => l !== first)] : lots).slice(0, after.homes);
    const place = after.place;
    const homes: Home[] = picked.map((l, i) => {
      const at = w.proj.toLngLat(l.x, l.y);
      const kind: Home['kind'] = i === 0 && l.kind === 'flats' ? 'building' : l.kind === 'house' ? 'house' : 'flat';
      const paid = kind === 'building' ? l.whole : l.price;
      return { id: l.id, lat: Math.round(at.lat * 1e5) / 1e5, lon: Math.round(at.lon * 1e5) / 1e5, kind, paid, rent: rentFor(paid, after.old), ...(after.old ? { old: true as const } : {}), street: l.street, place, at: Date.now() - (5 + i) * DAY_MS };
    });
    const keys = gameKeys(false);
    keys['3da-homes'] = packHomes({ v: 1, homes, paidDay: after.rentDue ? dayOf(Date.now() - DAY_MS) : today() });
    if (after.dispute && homes[0]) {
      const h = homes[0];
      const events = JSON.parse(keys['3da-events'] ?? '{}') as Record<string, unknown>;
      keys['3da-events'] = JSON.stringify({
        ...events,
        v: 1,
        open: [{ home: homeKey(h), kind: 'dispute', began: today(), waiting: h.rent, mood: 'broken', stage: after.dispute, chapter: true }],
        last: today(),
        disputed: { [homeKey(h)]: Math.floor(Date.now() / DAY_MS) },
      });
    }
    restart(hereNow(), keys);
  }, 500);
}


// ------------------------------------------------------------------ a report for Claude

/** What went wrong on the page since the console started: the newest last. */
const problems: string[] = [];
function listen(): void {
  const keep = (text: string): void => {
    problems.push(`${new Date().toISOString().slice(11, 19)} ${text}`.slice(0, 600));
    if (problems.length > 30) problems.shift();
  };
  addEventListener('error', (e) => keep(`error: ${e.message} (${e.filename?.split('/').pop()}:${e.lineno})`));
  addEventListener('unhandledrejection', (e) => keep(`rejected: ${String((e as PromiseRejectionEvent).reason)}`));
  const was = console.error.bind(console);
  console.error = (...args: unknown[]) => {
    keep(`console: ${args.map((a) => (a instanceof Error ? a.message : String(a))).join(' ')}`);
    was(...args);
  };
}

interface Report {
  kind: '3da-dev-report';
  /** 2 since 4 December 2026: `camera` for Record's points (was `shots`), `picture` and `version` */
  v: 2;
  when: string;
  note: string;
  build: string;
  /** the commit the game was built from */
  version: string;
  address: string;
  place: string;
  device: { agent: string; width: number; height: number; ratio: number; touch: boolean };
  now: Record<string, unknown>;
  keys: Record<string, string>;
  /** Record's camera points: left out when none is set */
  camera?: { start: Shot | null; end: Shot | null };
  /** how the picture came out: `black` says the 3D view could not be read */
  picture: PictureState;
  problems: string[];
}

/** The cards, lines and buttons on screen, as the player sees them: not the 3D view, not the console. */
function onScreen(): HTMLElement[] {
  return [...document.querySelectorAll<HTMLElement>('body > *:not(#dev-root):not(#stage)')].filter(
    (e) => !e.hidden && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden' && getComputedStyle(e).display !== 'none',
  );
}

/**
 * The boxes to draw over the picture: each element on screen, or where one covers most of the screen (a card's
 * dark backdrop, the HUD's frame), the boxes inside it, a few levels down.
 */
function boxesOf(list: HTMLElement[], depth = 0): HTMLElement[] {
  const screen = innerWidth * innerHeight;
  const out: HTMLElement[] = [];
  for (const e of list) {
    const r = e.getBoundingClientRect();
    if (r.width < 2 || r.height < 2 || getComputedStyle(e).visibility === 'hidden' || Number(getComputedStyle(e).opacity) < 0.05) continue;
    if (r.width * r.height > screen * 0.5 && depth < 3) {
      out.push(...boxesOf([...e.children].filter((c): c is HTMLElement => c instanceof HTMLElement && !c.hidden), depth + 1));
    } else out.push(e);
  }
  return out;
}

/** Each box drawn as a dark rounded box with its words, where it is on screen. */
function drawOver(ctx: CanvasRenderingContext2D, k: number): void {
  // a card over the game darkens it, as on screen
  if (onScreen().some((e) => e.classList.contains('over'))) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  }
  for (const e of boxesOf(onScreen())) {
    const r = e.getBoundingClientRect();
    const [x, y, w, h] = [r.left * k, r.top * k, r.width * k, r.height * k];
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, Math.min(12 * k, h / 2));
    ctx.fillStyle = 'rgba(28, 32, 40, 0.88)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.lineWidth = k;
    ctx.stroke();
    ctx.clip();
    const size = Math.max(10, Math.min(20, parseFloat(getComputedStyle(e).fontSize) || 14)) * k;
    ctx.font = `${size}px system-ui, -apple-system, sans-serif`;
    ctx.fillStyle = '#eef';
    ctx.textBaseline = 'top';
    const pad = Math.min(10 * k, w / 6);
    const lines = wrapLines(e.innerText || '', w - pad * 2, (t) => ctx.measureText(t).width, Math.max(1, Math.floor((h - pad) / (size * 1.25))));
    lines.forEach((line, i) => ctx.fillText(line, x + pad, y + pad + i * size * 1.25));
    // a drawn picture inside it (the minimap) as it is
    for (const c of e instanceof HTMLCanvasElement ? [e] : [...e.querySelectorAll('canvas')]) {
      const cr = c.getBoundingClientRect();
      try {
        if (cr.width > 0 && cr.height > 0) ctx.drawImage(c, cr.left * k, cr.top * k, cr.width * k, cr.height * k);
      } catch {
        /* a canvas that can't be read: its box stays */
      }
    }
    ctx.restore();
  }
}

/**
 * The picture of the game as the player sees it, as a JPEG: the 3D view drawn afresh (`Game.snapshot`), and over
 * it the HUD, lines, cards and buttons on screen, each as a box with its words. `black`: the 3D view came out
 * black, so the report says so.
 */
async function picture(): Promise<{ blob: Blob | null; state: PictureState }> {
  const g = game();
  if (!g?.world) return { blob: null, state: 'none' };
  const k = Math.min(devicePixelRatio || 1, 2);
  const out = g.snapshot(innerWidth * k, innerHeight * k);
  const ctx = out?.getContext('2d');
  if (!out || !ctx) return { blob: null, state: 'none' };
  // the black check on a small copy: reading back the whole picture is slow on an iPad, and the share sheet
  // must open soon after the tap
  const small = document.createElement('canvas');
  small.width = 48;
  small.height = 36;
  const sc = small.getContext('2d');
  sc?.drawImage(out, 0, 0, small.width, small.height);
  const black = !sc || isBlack(sc.getImageData(0, 0, small.width, small.height).data, small.width, small.height);
  drawOver(ctx, k);
  const blob = await new Promise<Blob | null>((done) => out.toBlob((b) => done(b), 'image/jpeg', 0.85));
  return { blob, state: !blob ? 'none' : black ? 'black' : 'ok' };
}

function report(note: string, pic: PictureState): Report {
  const g = game();
  const [x, y] = g?.world ? g.pos() : [0, 0];
  const camera = cameraOf(rec.a, rec.b);
  return {
    kind: '3da-dev-report',
    v: 2,
    when: new Date().toISOString(),
    note,
    build: previewName() || 'live',
    version: __COMMIT__,
    address: location.href,
    place: hereNow(),
    device: { agent: navigator.userAgent, width: innerWidth, height: innerHeight, ratio: devicePixelRatio, touch: document.body.classList.contains('touch') },
    now: g?.world
      ? {
          screen: document.body.dataset.screen,
          cash: g.cash,
          delivered: g.delivered,
          level: drivingLevel(loadSkill().total),
          at: { x: Math.round(x), y: Math.round(y) },
          inCar: !!g.car,
          job: g.job ? String((g.job as { kind?: string }).kind ?? 'yes') : null,
          runOver: g.run.over,
          // the lines and cards on screen, as the player reads them
          showing: onScreen()
            .filter((e) => e.innerText.trim())
            .map((e) => `${e.id ? `#${e.id}: ` : ''}${e.innerText.replace(/\s+/g, ' ').trim().slice(0, 300)}`)
            .slice(0, 12),
        }
      : { screen: document.body.dataset.screen },
    keys: gameKeys(false),
    ...(camera ? { camera } : {}),
    picture: pic,
    problems: [...problems],
  };
}

/** Hand the report on: the share sheet where there is one (to the Claude app, say), else downloads. */
async function sendReport(note: string): Promise<void> {
  const stamp = new Date().toISOString().slice(0, 16).replace(/[-:]/g, '').replace('T', '-');
  const name = `3da-report-${stamp}`;
  // the picture first: the report says how it came out
  const pic = await picture();
  const files = [new File([JSON.stringify(report(note, pic.state), null, 1)], `${name}.json`, { type: 'application/json' })];
  if (pic.blob) files.push(new File([pic.blob], `${name}.jpg`, { type: 'image/jpeg' }));
  if (navigator.canShare?.({ files })) {
    try {
      await navigator.share({ files, title: name, text: note || 'A report from the developer console' });
      return void reportSaid('Shared. Send it to Claude in the project thread.');
    } catch (e) {
      // closed without sharing: nothing more to do
      if ((e as Error).name === 'AbortError') return void reportSaid('Not shared.');
    }
  }
  for (const f of files) {
    const a = el('a', { href: URL.createObjectURL(f), download: f.name });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  }
  reportSaid(`Downloaded ${files.map((f) => f.name).join(' and ')}. Attach them in the project thread.`);
}
function reportSaid(text: string): void {
  note(text);
}

/** A report read back in: its game and place become a state that can be loaded. */
function fromReport(r: Partial<Report> & { shots?: { a?: Shot | null; b?: Shot | null } }): Saved | null {
  if (r?.kind !== '3da-dev-report' || !r.keys || typeof r.place !== 'string') return null;
  // Record's points: `camera` now, `shots` in reports before version 2
  const cam = cameraIn(r);
  const camera = cameraOf(cam.start, cam.end);
  return { name: `Report ${r.when?.slice(0, 16).replace('T', ' ') ?? ''}${r.note ? `: ${r.note.slice(0, 40)}` : ''}`, place: r.place, keys: r.keys, when: r.when ?? new Date().toISOString(), ...(camera ? { camera } : {}) };
}

// ------------------------------------------------------------------ recording

const rec = {
  on: false,
  /** the buttons are hidden */
  bare: false,
  a: null as Shot | null,
  b: null as Shot | null,
  zoom: 1,
  tilt: 0,
  seconds: 8,
  /** the move under way: seconds since it began; null when none */
  t: null as number | null,
  /** the buttons were shown before the move, and come back after it */
  restore: false,
};
const HOLD_BEFORE = 1;
const HOLD_AFTER = 1.5;

const wrapA = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a));
const smoother = (p: number): number => p * p * p * (p * (p * 6 - 15) + 10);

function between(a: Shot, b: Shot, p: number): Shot {
  const e = smoother(Math.max(0, Math.min(1, p)));
  return {
    x: a.x + (b.x - a.x) * e,
    y: a.y + (b.y - a.y) * e,
    // height in equal ratios, so a climb looks even
    h: Math.exp(Math.log(a.h) + (Math.log(b.h) - Math.log(a.h)) * e),
    yaw: a.yaw + wrapA(b.yaw - a.yaw) * e,
    tilt: a.tilt + (b.tilt - a.tilt) * e,
  };
}

function direct(dt: number, follow: Shot): Shot {
  if (rec.t !== null && rec.a && rec.b) {
    rec.t += dt;
    const total = HOLD_BEFORE + rec.seconds + HOLD_AFTER;
    const s = between(rec.a, rec.b, (rec.t - HOLD_BEFORE) / rec.seconds);
    if (rec.t >= total) stopMove();
    return s;
  }
  // framing: the camera follows as usual, at the height and lean set
  return { ...follow, h: follow.h * rec.zoom, tilt: rec.tilt };
}

function setBare(on: boolean): void {
  rec.bare = on;
  document.body.classList.toggle('dev-bare', on);
  refresh();
}

function mark(which: 'a' | 'b'): void {
  const g = game();
  if (!g?.world) return note('Load a place first.');
  const s = g.shot();
  rec[which] = { ...s, h: s.h * rec.zoom, tilt: rec.tilt };
  localStorage.setItem(SHOTS, JSON.stringify({ a: rec.a, b: rec.b, place: location.hash }));
  note(which === 'a' ? 'Start set.' : 'End set.');
  refresh();
}

function playMove(): void {
  const g = game();
  if (!g?.world) return note('Load a place first.');
  if (!rec.a || !rec.b) return note('Set a start and an end first.');
  rec.on = true;
  g.director = direct;
  rec.restore = !rec.bare;
  setBare(true);
  show(false);
  rec.t = 0;
}

function stopMove(): void {
  rec.t = null;
  if (rec.restore) setBare(false);
  rec.restore = false;
}

function setRecording(on: boolean): void {
  rec.on = on;
  const g = game();
  if (g) g.director = on ? direct : null;
  if (!on) {
    rec.t = null;
    setBare(false);
  }
  refresh();
}

// ------------------------------------------------------------------ the panel

const CSS = `
#dev-root { position: fixed; z-index: 100000; font: 14px/1.35 system-ui, -apple-system, sans-serif; color: #eef; }
#dev-open { position: fixed; left: calc(6px + env(safe-area-inset-left)); top: 42%; width: 40px; height: 40px; border-radius: 50%; border: 0; background: rgba(20, 24, 32, 0.55); color: #fff; font-size: 19px; z-index: 100001; }
body.dev-bare #dev-open { opacity: 0.18; }
#dev-panel:not([hidden]) ~ #dev-open { display: none; }
#dev-panel .dev-head { display: flex; justify-content: space-between; align-items: center; gap: 6px; }
#dev-panel .dev-head .dev-row { margin: 0; flex-wrap: nowrap; }
#dev-panel input[type=file] { font-size: 12px; max-width: 100%; }
body.dev-moving #dev-open { display: none; }
#dev-panel { position: fixed; left: calc(8px + env(safe-area-inset-left)); top: calc(8px + env(safe-area-inset-top)); width: min(380px, calc(100vw - 16px)); max-height: calc(100dvh - 16px - env(safe-area-inset-top) - env(safe-area-inset-bottom)); overflow: hidden auto; box-sizing: border-box; white-space: normal; text-align: left; background: rgba(18, 21, 28, 0.96); border: 1px solid #3a4152; border-radius: 12px; padding: 10px 12px 12px; box-shadow: 0 8px 30px rgba(0,0,0,0.5); -webkit-user-select: text; user-select: text; touch-action: auto; }
#dev-panel h3 { margin: 4px 0 8px; font-size: 15px; }
#dev-panel .dev-tabs { display: flex; gap: 4px; margin-bottom: 10px; }
#dev-panel .dev-tabs button { flex: 1; }
#dev-panel .dev-tabs button[aria-pressed='true'] { background: #e0457b; border-color: #e0457b; }
#dev-panel button { font: inherit; color: #fff; background: #2c3342; border: 1px solid #454e63; border-radius: 8px; padding: 7px 10px; min-height: 36px; cursor: pointer; }
#dev-panel button:disabled { opacity: 0.45; }
#dev-panel .dev-item { display: grid; grid-template-columns: 1fr auto; gap: 2px 8px; align-items: center; padding: 7px 0; border-top: 1px solid #2c3240; }
#dev-panel .dev-item small { grid-column: 1; color: #aab; font-size: 12px; }
#dev-panel .dev-item b { font-weight: 600; }
#dev-panel .dev-item .dev-acts { grid-row: 1 / span 2; grid-column: 2; display: flex; gap: 4px; }
#dev-panel input[type=text], #dev-panel textarea { font: inherit; width: 100%; box-sizing: border-box; padding: 7px 8px; border-radius: 8px; border: 1px solid #454e63; background: #11141b; color: #fff; }
#dev-panel textarea { height: 70px; font-size: 11px; }
#dev-panel .dev-row { display: flex; gap: 6px; align-items: center; margin: 6px 0; flex-wrap: wrap; }
#dev-panel .dev-row > input[type=text] { flex: 1; width: auto; }
#dev-panel .dev-cities { display: flex; flex-wrap: wrap; gap: 4px; margin: 6px 0; }
#dev-panel .dev-cities button { padding: 5px 8px; min-height: 32px; font-size: 13px; }
#dev-panel label.dev-slider { display: grid; grid-template-columns: 90px 1fr 52px; align-items: center; gap: 6px; margin: 6px 0; }
#dev-panel input[type=range] { width: 100%; }
#dev-panel .dev-hint { white-space: normal; overflow-wrap: anywhere; color: #aab; font-size: 12px; margin: 6px 0; }
#dev-panel .dev-say { color: #ffd479; font-size: 13px; min-height: 18px; margin-top: 6px; }
#dev-panel .dev-on { background: #2f7d4f; border-color: #2f7d4f; }
body.dev-bare > :not(#stage):not(#dev-root):not(#touch) { visibility: hidden !important; }
body.dev-bare #touch button, body.dev-bare #stick { visibility: hidden !important; }
`;

let root: HTMLDivElement;
let panel: HTMLDivElement;
let tab: 'states' | 'start' | 'record' | 'send' = (sessionStorage.getItem('dev-console-tab') as 'states' | 'start' | 'record') || 'states';
let said = '';
/** the note being written for a report, kept while the panel is redrawn */
let draft = '';

function el<K extends keyof HTMLElementTagNameMap>(tag: K, props: Partial<HTMLElementTagNameMap[K]> = {}, ...kids: Array<Node | string>): HTMLElementTagNameMap[K] {
  const e = Object.assign(document.createElement(tag), props);
  for (const k of kids) e.append(k);
  return e;
}
const btn = (text: string, onclick: () => void, extra: Partial<HTMLButtonElement> = {}): HTMLButtonElement => el('button', { textContent: text, onclick, type: 'button', ...extra });

function note(text: string): void {
  said = text;
  const s = panel?.querySelector('.dev-say');
  if (s) s.textContent = text;
}

function show(open: boolean): void {
  panel.hidden = !open;
  if (open) refresh();
}

function refresh(): void {
  if (!panel || panel.hidden) return;
  panel.replaceChildren();
  panel.append(el('div', { className: 'dev-head' }, el('h3', { textContent: 'Developer console' }), el('div', { className: 'dev-row' }, btn('📤 Send to Claude', () => {
    tab = 'send';
    refresh();
  }), btn('✕', () => show(false), { title: 'Close (`)' }))));
  const tabs = el('div', { className: 'dev-tabs' });
  for (const [id, name] of [['states', 'States'], ['start', 'Quick start'], ['record', 'Record']] as const) {
    tabs.append(btn(name, () => {
      tab = id;
      sessionStorage.setItem('dev-console-tab', id);
      refresh();
    }, { ariaPressed: String(tab === id) } as Partial<HTMLButtonElement>));
  }
  panel.append(tabs);
  if (tab === 'states') statesTab();
  else if (tab === 'send') sendTab();
  else if (tab === 'start') startTab();
  else recordTab();
  panel.append(el('div', { className: 'dev-say', textContent: said }));
}

function statesTab(): void {
  panel.append(el('div', { className: 'dev-hint', textContent: 'Loading a state starts the page again in it. Saving online is off in every state, so nothing reaches your online save.' }));
  const backup = readJson<Saved | null>(BACKUP, null);
  if (backup) {
    panel.append(
      el('div', { className: 'dev-row' }, btn('↩ Back to my own game', () => {
        localStorage.removeItem(BACKUP);
        restart(backup.place, backup.keys, null, true);
      }), el('span', { className: 'dev-hint', textContent: `kept ${new Date(backup.when).toLocaleString()}` })),
    );
  }
  panel.append(el('h3', { textContent: 'Test scenarios' }));
  for (const s of SCENARIOS) {
    panel.append(el('div', { className: 'dev-item' }, el('b', { textContent: s.title }), el('small', { textContent: s.note }), el('div', { className: 'dev-acts' }, btn('Load', () => {
      note(`Loading ${s.title}…`);
      restart(s.city, s.keys(), s.after ? { ...s.after, place: s.city } : null);
    }))));
  }
  panel.append(el('h3', { textContent: 'Saved states' }));
  const name = el('input', { type: 'text', placeholder: 'Name, e.g. "before the last delivery"' });
  panel.append(
    el('div', { className: 'dev-row' }, name, btn('Save now', () => {
      const states = savedStates().filter((s) => s.name !== (name.value.trim() || 'Unnamed'));
      states.unshift({ name: name.value.trim() || 'Unnamed', place: hereNow(), keys: gameKeys(false), when: new Date().toISOString() });
      storeStates(states);
      note('Saved.');
      refresh();
    })),
  );
  const states = savedStates();
  if (!states.length) panel.append(el('div', { className: 'dev-hint', textContent: 'None yet. A saved state keeps the whole game and where you stand.' }));
  for (const s of states) {
    panel.append(el('div', { className: 'dev-item' }, el('b', { textContent: s.name }), el('small', { textContent: `${new Date(s.when).toLocaleString()} · ${s.place}` }), el('div', { className: 'dev-acts' }, btn('Load', () => {
      // a report's camera points come along to Record
      if (s.camera) localStorage.setItem(SHOTS, JSON.stringify({ a: s.camera.start, b: s.camera.end, place: `#${s.place.replace(/ /g, '_')}` }));
      restart(s.place, s.keys);
    }), btn('✕', () => {
      storeStates(savedStates().filter((x) => x.name !== s.name));
      refresh();
    }, { title: 'Delete' }))));
  }
  // to carry states from one device to another
  const box = el('textarea', { placeholder: 'Copy the saved states from here, or paste states (or a report file\'s text) from another device and press Add.' });
  panel.append(
    el('h3', { textContent: 'Move states to another device' }),
    box,
    el('div', { className: 'dev-row' }, el('span', { className: 'dev-hint', textContent: 'Or open a report file:' }), fileInput()),
    el('div', { className: 'dev-row' }, btn('Show my states', () => {
      box.value = JSON.stringify(savedStates());
      box.select();
      void navigator.clipboard?.writeText(box.value).then(() => note('Copied.'), () => undefined);
    }), btn('Add pasted states', () => {
      try {
        const parsed = JSON.parse(box.value) as Saved[] | Partial<Report>;
        // a report from the developer console is one state too
        const got = (Array.isArray(parsed) ? parsed : [fromReport(parsed)]).filter((s): s is Saved => !!s && typeof s.name === 'string' && !!s.keys && typeof s.place === 'string');
        const names = new Set(got.map((s) => s.name));
        storeStates([...got, ...savedStates().filter((s) => !names.has(s.name))]);
        note(`Added ${got.length}.`);
        refresh();
      } catch {
        note('That is not a list of states.');
      }
    })),
  );
}

function fileInput(): HTMLInputElement {
  const input = el('input', { type: 'file', accept: '.json,application/json' });
  input.onchange = async () => {
    const f = input.files?.[0];
    if (!f) return;
    try {
      const state = fromReport(JSON.parse(await f.text()) as Partial<Report>);
      if (!state) return note('That is not a report from the developer console.');
      storeStates([state, ...savedStates().filter((s) => s.name !== state.name)]);
      note(`Added "${state.name}" to the saved states.`);
      refresh();
    } catch {
      note('That file could not be read.');
    }
  };
  return input;
}

function sendTab(): void {
  panel.append(
    el('h3', { textContent: 'Send to Claude' }),
    el('div', { className: 'dev-hint', textContent: 'Packs the game as it is now (everything saved, where you stand, what is on screen, any errors) and a picture of what you see (the 3D view, with the cards and lines drawn over it as boxes) into two files. On the iPad the share sheet opens: pick Claude, or save to Files and attach them in the project thread. Claude can load the same state and see what you see. Nothing is sent anywhere by itself.' }),
  );
  const box = el('textarea', { placeholder: 'What happened, or what should change? (optional)' });
  box.value = draft;
  box.oninput = () => (draft = box.value);
  panel.append(
    box,
    el('div', { className: 'dev-row' }, btn('📤 Send', () => {
      void sendReport(box.value.trim()).then(() => {
        draft = '';
      });
    }), btn('Back', () => {
      tab = 'states';
      refresh();
    })),
  );
}

function startTab(): void {
  panel.append(el('div', { className: 'dev-hint', textContent: 'Straight into a city with your game as it is: no start screen, no search.' }));
  const skip = el('input', { type: 'checkbox', checked: true });
  panel.append(el('label', { className: 'dev-row' }, skip, ' Skip the tour (and play the open jobs)'));
  const go = (place: string): void => {
    const keys = skip.checked ? { ...gameKeys(true), '3da-coached': '1', '3da-mode': 'jobs' } : null;
    // only the tour's keys change: one's own game is not replaced, so no copy of it is kept
    if (keys) sessionStorage.setItem(DEV_APPLY, JSON.stringify(keys));
    sessionStorage.removeItem(AFTER);
    history.replaceState(null, '', `${location.pathname}${location.search}#${place.replace(/ /g, '_')}`);
    location.reload();
  };
  const cities = el('div', { className: 'dev-cities' });
  for (const c of CITY_LIST) cities.append(btn(c.name, () => go(c.name)));
  const typed = el('input', { type: 'text', placeholder: 'Any place, or lat,lon' });
  panel.append(cities, el('div', { className: 'dev-row' }, typed, btn('Go', () => typed.value.trim() && go(typed.value.trim()))));
  if (game()?.world) panel.append(el('div', { className: 'dev-row' }, btn('Here again (reload this spot)', () => go(hereNow()))));
}

function slider(label: string, min: number, max: number, step: number, value: number, shown: (v: number) => string, set: (v: number) => void): HTMLLabelElement {
  const out = el('span', { textContent: shown(value) });
  const input = el('input', { type: 'range', min: String(min), max: String(max), step: String(step), value: String(value) });
  input.oninput = () => {
    set(Number(input.value));
    out.textContent = shown(Number(input.value));
  };
  return el('label', { className: 'dev-slider' }, label, input, out);
}

function recordTab(): void {
  const g = game();
  if (!g?.world) {
    panel.append(el('div', { className: 'dev-hint', textContent: 'Load a place first (Quick start).' }));
    return;
  }
  panel.append(
    el('div', { className: 'dev-row' }, btn(rec.on ? 'Camera: set by you' : 'Camera: follows as usual', () => setRecording(!rec.on), { className: rec.on ? 'dev-on' : '' }), btn(rec.bare ? 'Show the buttons' : 'Hide the buttons', () => setBare(!rec.bare), { className: rec.bare ? 'dev-on' : '' })),
    el('div', { className: 'dev-hint', textContent: 'Turn the camera on, then frame each end of the shot: drive or walk there, set the height and lean, and set it. Play hides everything, holds a second at the start, moves, and holds at the end.' }),
  );
  if (!rec.on) return;
  panel.append(
    slider('Height', 0.3, 8, 0.05, rec.zoom, (v) => `${v.toFixed(2)}×`, (v) => (rec.zoom = v)),
    slider('Lean', 0, 55, 1, Math.round((rec.tilt * 180) / Math.PI), (v) => `${v}°`, (v) => (rec.tilt = (v * Math.PI) / 180)),
    slider('Move', 2, 30, 0.5, rec.seconds, (v) => `${v} s`, (v) => (rec.seconds = v)),
    el('div', { className: 'dev-row' }, btn(`Set start${rec.a ? ' ✓' : ''} (1)`, () => mark('a')), btn(`Set end${rec.b ? ' ✓' : ''} (2)`, () => mark('b')), btn('▶ Play (3)', playMove, { disabled: !rec.a || !rec.b })),
    el('div', { className: 'dev-hint', textContent: 'Keys: 1 start, 2 end, 3 play, H hide the buttons, ` this panel. On a touch screen the faint 🛠 at the left edge brings the panel back. Traffic and people are only around your car, so keep the shot near it.' }),
  );
}

// ------------------------------------------------------------------ start

export function startDevConsole(): void {
  listen();
  document.head.append(el('style', { textContent: CSS }));
  root = el('div', { id: 'dev-root' });
  panel = el('div', { id: 'dev-panel', hidden: true });
  const open = btn('🛠', () => show(panel.hidden), { id: 'dev-open', title: 'Developer console (`)' });
  open.setAttribute('aria-label', 'Developer console');
  root.append(panel, open);
  document.body.append(root);
  // the panel's own taps and keys are not the game's
  for (const ev of ['pointerdown', 'touchstart', 'keydown'] as const) panel.addEventListener(ev, (e) => e.stopPropagation());
  addEventListener(
    'keydown',
    (e) => {
      if ((e.target as HTMLElement | null)?.closest?.('input, textarea') || e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
      if (e.code === 'Backquote' || e.code === 'IntlBackslash' || e.key === '^') {
        e.preventDefault();
        show(panel.hidden);
      } else if (rec.on && e.code === 'Digit1') mark('a');
      else if (rec.on && e.code === 'Digit2') mark('b');
      else if (rec.on && e.code === 'Digit3') playMove();
      else if (e.code === 'KeyH' && game()?.world) setBare(!rec.bare);
    },
    true,
  );
  // the camera's ends kept for the same place, across a reload
  const shots = readJson<{ a: Shot | null; b: Shot | null; place: string } | null>(SHOTS, null);
  if (shots && shots.place === location.hash) {
    rec.a = shots.a;
    rec.b = shots.b;
  }
  // the 🛠 is hidden while the camera moves
  setInterval(() => document.body.classList.toggle('dev-moving', rec.t !== null), 200);
  afterLoad();
}
