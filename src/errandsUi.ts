/**
 * Errands on screen (`game/errands.ts` holds the rules and the choice of place): after a quiet pause, a friend
 * texts or the neighbour leaves a card asking for a small thing at a place every town has (a swim, fresh bread, a
 * walk in the park, a prescription, the shopping). "Go there" ties the arrow to the place, whose symbol stands on
 * its building and on the maps; stopped at its ring, it is done and pays a little. One mission at a time: an errand
 * is only offered when nothing else is on, and anything begun meanwhile (a run, a party, a car to find, the
 * doorbell, another way) puts it down.
 */

import type { Game } from './game/game';
import type { World } from './game/world';
import { AT_CAR_M, AT_FOOT_M, ASKER, errandDue, errandPay, inventPick, loadErrands, nextErrand, pickSpot, storeErrands, type ErrandKind, type ErrandsSave, type Pick } from './game/errands';
import { dayOf } from './game/homes';
import { jobCash, ringAlong } from './game/services';
import { signedArea, centroid } from './geo/polygon';
import { messageEl } from './storyUi';
import { isPreview } from './preview';
import { money, T } from './i18n';

/** each errand's colour: its symbol, its ring, the arrow and the way there */
export const ERRAND_COLOUR: Record<ErrandKind, string> = { swim: '#1e9bd7', bread: '#c98a3b', park: '#3c9a4a', pharmacy: '#17a673', groceries: '#e0a21b' };

/** seconds the story has been quiet before an errand calls in: the pause after a chapter's last line */
const QUIET_S = 60;
/** how long the ask stays over the game (ms) */
const ASK_MS = 14000;
/** seconds at the place, with the game waiting, before it is done */
const AT_S = 2.2;
/** further than this from the place (m), the errand is let go: another town */
const AWAY_M = 4000;

export interface ErrandsHost {
  game: Game;
  /** whether the player owns a home: the neighbour and the friends are there from then on */
  hasHome: () => boolean;
  /** the story: whether it has been quiet a while, and the names of who asks */
  story: () => { idle: (quietS: number) => boolean; friendFrom: () => string; neighbourFrom: () => string } | null;
  /** someone at the door has the player (`DoorbellUi.holds`) */
  doorHolds: () => boolean;
  toast: (text: string, kind?: 'good' | 'bad' | 'info', ms?: number) => void;
  /** a person's message over the game, on their own paper */
  show: (el: HTMLElement, ms: number) => void;
  /** the game waits (true) while the errand is done, or goes on */
  cover: (on: boolean) => void;
  /** something covers the game (a card, the menu, the map, the result) */
  blocked: () => boolean;
  /** no errands now: a city being guessed, a friend's run or party from a link, the tour */
  quiet: () => boolean;
  save: () => void;
}

/**
 * Trying an errand without waiting for it: `?try=errand` (one at random), or `?try=swim`, `bread`, `park`,
 * `pharmacy`, `groceries`, asks a few seconds into play, whatever the rules say. Previews and a developer's
 * machine only.
 */
const TRY: ErrandKind | 'any' | null = ((): ErrandKind | 'any' | null => {
  try {
    if (!isPreview() && !import.meta.env.DEV) return null;
    const asked = (new URLSearchParams(location.search).get('try') ?? '').split(',');
    for (const k of ['swim', 'bread', 'park', 'pharmacy', 'groceries'] as const) if (asked.includes(k)) return k;
    return asked.includes('errand') || asked.includes('errands') ? 'any' : null;
  } catch {
    return null;
  }
})();
/** seconds into play before a tried errand asks */
const TRY_AFTER_S = 8;

/** An errand asked for and taken on: where it is, on the earth, so it holds from the next part of town too. */
interface Active {
  pick: Pick;
  at: { lon: number; lat: number };
  ring: { lon: number; lat: number };
  /** what it pays, worked out as it was taken */
  pay: number;
  /** the square its ring and symbol are in, and how to take them away */
  shown: { world: World; remove: () => void } | null;
  /** the arrow's spot in that square's metres (`Game.guide`) */
  guide: { x: number; y: number } | null;
}

export class ErrandsUi {
  private save: ErrandsSave = loadErrands();
  private playedS = 0;
  /** `playedS` when the last errand was asked, done or let go */
  private lastS = 0;
  private lookT = 0;
  /** asked, not yet answered: the pick it would go to */
  private asking: Pick | null = null;
  private active: Active | null = null;
  /** at the place: it is being done */
  private doing = false;
  private tried: ErrandKind | 'any' | null;

  constructor(private readonly host: ErrandsHost, tried: ErrandKind | 'any' | null = TRY) {
    this.tried = tried;
    host.game.ticks.push((dt) => this.tick(dt));
  }

  /** The errand on now, if one was taken on: for tests and the developer console. */
  get on(): Pick | null {
    return this.active?.pick ?? null;
  }

  /** Whether an errand has the player: asked and not yet answered, or on the way to its place. The story waits meanwhile. */
  holds(): boolean {
    return !!this.asking || !!this.active;
  }

  /** Whether the arrow leads to the errand's place now: the line over the game is the errand's. */
  leads(): boolean {
    const a = this.active;
    return !!a?.guide && this.host.game.guide === a.guide && !this.host.game.job;
  }

  /** The line over the game on the way: "Swim in the river · 420 m". */
  taskLine(far: string): string {
    const p = this.active?.pick;
    return p ? T.errandLine(p.errand, p.kind, far) : '';
  }

  private tick(dt: number): void {
    if (!this.host.blocked()) this.playedS += dt;
    this.lookT -= dt;
    if (this.lookT > 0) return;
    this.lookT = 0.25;
    this.look();
  }

  private keep(s: ErrandsSave): void {
    this.save = s;
    storeErrands(s);
    this.host.save();
  }

  /** Nothing else is on: no run, package, party, car to find, way, doorbell, and nothing covers the game. */
  private free(): boolean {
    const { game } = this.host;
    return !!game.world && game.run.over && !game.job && !game.party && !game.find && !game.guide && !game.bell && !game.special && !this.host.doorHolds() && !this.host.blocked();
  }

  private look(): void {
    const { game } = this.host;
    if (!game.world || this.doing) return;
    if (this.host.quiet()) {
      if (this.active) this.drop();
      return;
    }
    if (this.active) {
      this.follow();
      return;
    }
    if (this.asking) return;
    const today = dayOf(Date.now());
    if (this.tried && this.playedS >= TRY_AFTER_S && this.free()) {
      const k = this.tried === 'any' ? nextErrand(this.save.last, Math.random()) : this.tried;
      this.tried = null;
      this.ask(k, today);
      return;
    }
    const due = errandDue(this.save, {
      today,
      playedS: this.playedS,
      sinceS: this.playedS - this.lastS,
      home: this.host.hasHome(),
      free: this.free() && !!this.host.story()?.idle(QUIET_S),
    });
    if (due) this.ask(nextErrand(this.save.last, Math.random()), today);
  }

  // ------------------------------------------------------------ where

  /** A ring's spot on a street a car can reach, beside a place: null where none is near. */
  private ringBy(w: World, x: number, y: number): [number, number] | null {
    const n = w.roads.nearest(x, y, 90, 'traffic');
    if (!n) return null;
    const s = ringAlong(w.roads, (rx, ry, r) => w.free(rx, ry, r) && !w.inWater(rx, ry), n.line, n.s);
    return s === null ? null : w.roads.point(n.line, s);
  }

  /** Where an errand would go from here: a place of its chain, else one made up on a building. */
  where(k: ErrandKind): Pick | null {
    const w = this.host.game.world;
    if (!w) return null;
    const [px, py] = this.host.game.pos();
    const ringBy = (x: number, y: number) => this.ringBy(w, x, y);
    const real = pickSpot(k, w.errandSpots, px, py, ringBy);
    if (real) return real;
    const big = w.buildings.map((b) => {
      const [x, y] = centroid(b.poly.outer);
      return { x, y, area: Math.abs(signedArea(b.poly.outer)) };
    });
    return inventPick(k, px, py, w.proj, big, ringBy);
  }

  // ------------------------------------------------------------ the ask

  private ask(k: ErrandKind, today: string): void {
    const pick = this.where(k);
    this.lastS = this.playedS;
    this.keep({ ...this.save, day: today, n: (this.save.day === today ? this.save.n : 0) + 1, last: k });
    if (!pick) return;
    this.asking = pick;
    const story = this.host.story();
    const who = ASKER[k];
    const from = (who === 'friends' ? story?.friendFrom() || T.yourFriends : story?.neighbourFrom()) || T.yourNeighbour;
    const el = messageEl(who, from, T.errandAsk(k, pick.kind));
    const row = document.createElement('div');
    row.className = 'bell-row';
    const go = document.createElement('button');
    go.className = 'bell-go errand-go';
    go.type = 'button';
    go.style.background = ERRAND_COLOUR[k];
    go.style.color = '#fff';
    go.textContent = T.errandGoBtn;
    const no = document.createElement('button');
    no.className = 'bell-go errand-no';
    no.type = 'button';
    no.textContent = T.errandNoBtn;
    let answered = false;
    const answer = (yes: boolean) => {
      if (answered) return;
      answered = true;
      el.remove();
      if (this.asking !== pick) return;
      this.asking = null;
      this.lastS = this.playedS;
      if (yes) this.take(pick);
    };
    go.addEventListener('click', (e) => {
      e.stopPropagation();
      go.blur();
      answer(true);
    });
    no.addEventListener('click', (e) => {
      e.stopPropagation();
      no.blur();
      answer(false);
    });
    row.append(go, no);
    el.append(row);
    this.host.game.onSound('pickup');
    this.host.show(el, ASK_MS);
    // not answered while it showed: put off
    setTimeout(() => answer(false), ASK_MS + 200);
  }

  /** "Go there": the arrow leads to the place, its symbol on its building and on the maps, its ring on the street. */
  take(pick: Pick): void {
    const { game } = this.host;
    const w = game.world;
    if (!w || !this.free()) {
      this.host.toast(T.errandLater, 'info', 4000);
      return;
    }
    const [px, py] = game.pos();
    const metres = Math.hypot(pick.rx - px, pick.ry - py);
    const at = w.proj.toLngLat(pick.x, pick.y);
    const ring = w.proj.toLngLat(pick.rx, pick.ry);
    this.active = { pick, at: { lon: at.lon, lat: at.lat }, ring: { lon: ring.lon, lat: ring.lat }, pay: jobCash(errandPay(pick.errand, metres), game.payLevel()), shown: null, guide: null };
    this.place();
    this.host.toast(T.errandGo(pick.errand, pick.kind), 'info', 5000);
  }

  /** The ring, the symbol and the arrow in the square loaded now (again, when the next square loads). */
  private place(): void {
    const a = this.active;
    const { game } = this.host;
    const w = game.world;
    if (!a || !w) return;
    if (a.shown?.world !== w) {
      a.shown?.remove();
      const [x, y] = w.proj.toLocal(a.at.lon, a.at.lat);
      const [rx, ry] = w.proj.toLocal(a.ring.lon, a.ring.lat);
      const colour = ERRAND_COLOUR[a.pick.errand];
      const mark = w.mark(errandIcon(a.pick.errand, a.pick.kind === null), x, y);
      const r = game.ring(colour, rx, ry);
      a.shown = {
        world: w,
        remove: () => {
          mark.remove();
          r.remove();
        },
      };
      const was = a.guide;
      a.guide = { x: rx, y: ry };
      game.guideColour = { for: a.guide, colour };
      if (!game.guide || game.guide === was) game.guide = a.guide;
    }
  }

  /** On the way: there yet? Or has something else taken the arrow? */
  private follow(): void {
    const a = this.active!;
    const { game } = this.host;
    if (a.shown?.world !== game.world) this.place();
    // something else begun since: a run, a party, a car to find, the doorbell, another way
    if (game.guide !== a.guide || !game.run.over || game.party || game.find || game.bell) {
      this.drop();
      return;
    }
    // a package taken on the way: the errand waits until it is delivered
    if (game.job) return;
    const [px, py] = game.pos();
    const d = Math.hypot(a.guide!.x - px, a.guide!.y - py);
    if (d > AWAY_M) {
      this.drop();
      return;
    }
    const there = game.car ? d < AT_CAR_M && game.speed() < 2 : d < AT_FOOT_M;
    if (there && !this.host.blocked()) this.arrive();
  }

  /** At the place: a moment with the game waiting, then what they say, and the pay. */
  private arrive(): void {
    const a = this.active!;
    const { game } = this.host;
    this.doing = true;
    this.host.cover(true);
    game.onSound(a.pick.errand === 'swim' ? 'splash' : 'door');
    setTimeout(() => {
      this.host.cover(false);
      this.doing = false;
      const story = this.host.story();
      const who = ASKER[a.pick.errand];
      const from = (who === 'friends' ? story?.friendFrom() || T.yourFriends : story?.neighbourFrom()) || T.yourNeighbour;
      this.host.show(messageEl(who, from, T.errandDone(a.pick.errand, a.pick.kind)), 7000);
      game.cash += a.pay;
      this.host.toast(T.errandPaid(money(a.pay)), 'good', 4000);
      game.onSound('deliver');
      this.keep({ ...this.save, done: this.save.done + 1 });
      this.clear();
    }, AT_S * 1000);
  }

  /** Put down: the ring, the symbol and the arrow go. Nothing is lost; another errand comes later. */
  private drop(): void {
    this.clear();
  }

  private clear(): void {
    const a = this.active;
    if (!a) return;
    const { game } = this.host;
    a.shown?.remove();
    if (a.guide && game.guide === a.guide) game.guide = null;
    if (game.guideColour?.for === a.guide) game.guideColour = null;
    this.active = null;
    this.lastS = this.playedS;
  }
}

const icons = new Map<string, HTMLCanvasElement>();

/** An errand's symbol: a round sign, 128 px, as the stations' are; a made-up place has a dashed ring. */
export function errandIcon(k: ErrandKind, invented = false): HTMLCanvasElement {
  const key = k + invented;
  const had = icons.get(key);
  if (had) return had;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  g.beginPath();
  g.arc(64, 64, 60, 0, Math.PI * 2);
  g.fillStyle = '#16181c';
  g.fill();
  g.beginPath();
  g.arc(64, 64, 50, 0, Math.PI * 2);
  g.fillStyle = ERRAND_COLOUR[k];
  g.fill();
  const ink = '#f4f1ea';
  g.fillStyle = ink;
  g.strokeStyle = ink;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  if (k === 'swim') {
    // a swimmer's head and arm over two waves
    g.beginPath();
    g.arc(46, 48, 9, 0, Math.PI * 2);
    g.fill();
    g.lineWidth = 8;
    g.beginPath();
    g.moveTo(56, 60);
    g.quadraticCurveTo(74, 40, 92, 52);
    g.stroke();
    g.lineWidth = 7;
    for (const y of [74, 90]) {
      g.beginPath();
      g.moveTo(28, y);
      for (let i = 0; i < 4; i++) g.quadraticCurveTo(36 + i * 18, y - 8, 45 + i * 18, y);
      g.stroke();
    }
  } else if (k === 'bread') {
    // a loaf, with three cuts
    g.beginPath();
    g.moveTo(28, 82);
    g.bezierCurveTo(26, 52, 46, 40, 64, 40);
    g.bezierCurveTo(82, 40, 102, 52, 100, 82);
    g.closePath();
    g.fill();
    g.strokeStyle = ERRAND_COLOUR[k];
    g.lineWidth = 5;
    for (const x of [50, 64, 78]) {
      g.beginPath();
      g.moveTo(x - 5, 66);
      g.lineTo(x + 5, 52);
      g.stroke();
    }
  } else if (k === 'park') {
    // a tree
    g.fillRect(59, 70, 10, 30);
    for (const [x, y, r] of [[64, 44, 20], [48, 60, 16], [80, 60, 16], [64, 62, 18]] as const) {
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.fill();
    }
  } else if (k === 'pharmacy') {
    // a cross
    g.fillRect(52, 30, 24, 68);
    g.fillRect(30, 52, 68, 24);
  } else {
    // a bag with handles and a leaf
    g.lineWidth = 6;
    g.beginPath();
    g.arc(64, 50, 14, Math.PI, 0);
    g.stroke();
    g.beginPath();
    g.moveTo(34, 50);
    g.lineTo(94, 50);
    g.lineTo(88, 98);
    g.lineTo(40, 98);
    g.closePath();
    g.fill();
    g.fillStyle = ERRAND_COLOUR[k];
    g.beginPath();
    g.ellipse(64, 74, 8, 14, 0.5, 0, Math.PI * 2);
    g.fill();
  }
  if (invented) {
    g.setLineDash([15, 11]);
    g.lineWidth = 9;
    g.strokeStyle = '#f4f1ea';
    g.beginPath();
    g.arc(64, 64, 55, 0, Math.PI * 2);
    g.stroke();
  }
  icons.set(key, c);
  return c;
}
