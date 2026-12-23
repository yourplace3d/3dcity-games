/**
 * The workshop trial on screen (`game/works.ts`; `?try=works` on a preview, `worksTrial.ts`). In the panel of a
 * home of the player's: set a workshop up, and bring it its loads: drive one, ask a friend by a link, or give it
 * to a driver. For the friend who opens such a link: a card that says who asks for what, the drive, and a card at
 * the end. Each of the friend's two cards has a button that sends a link back ("accepted", "done"); the player's
 * game takes the load in when that link is opened (`hearLink`, from `main.ts` as the page opens).
 *
 * A load is driven as an order of the game's (`Game.startOrder`) marked `works`: one ring to fetch it, one to
 * bring it, no pay from the game, no score and no route for a driver.
 */

import { linkHome } from './challenge';
import type { Game } from './game/game';
import { homeKey } from './game/events';
import type { Home } from './game/homes';
import { dayOf } from './game/homes';
import type { PlaceKind } from './game/cargo';
import {
  arrive,
  askOf,
  choose,
  DRIVER_FEE,
  fine,
  FRIEND_PAY,
  GOOD_OF,
  hear,
  inReach,
  LOADS,
  loadWorks,
  newCode,
  packAsk,
  packNote,
  payFriend,
  plan,
  setUp,
  shut,
  sourceFor,
  SOURCES,
  storeWorks,
  type Arrival,
  type Ask,
  type Heard,
  type Make,
  type Note,
  type Spot,
  type Works,
} from './game/works';
import { money, T } from './i18n';

/** a place lies this far inside the part of town at least (m), for a load to be fetched there */
const INSIDE_M = 60;
/** how often the workshop looks at what is kept and at its order (s) */
const LOOK_S = 1;
/** the start of the id of an order that is a workshop's load: `works/<code>` */
const ORDER = 'works/';

export interface WorksHost {
  game: Game;
  toast: (text: string, kind?: 'good' | 'bad' | 'info', ms?: number) => void;
  /** a card over the game with a yes and a no */
  card: (title: string, text: string, yes: string, no: string, answer: (yes: boolean) => void, kicker?: string) => void;
  /** a city being guessed, the tour, a friend's run: no workshop meanwhile */
  quiet?: () => boolean;
  owned: () => Home[];
  spend: (price: number) => boolean;
  /** money for the player: as cash, the rest to the bank */
  pay: (amount: number) => void;
  /** the name the player wrote last, '' for none */
  name: () => string;
  /** what the place being played is called */
  place: () => string;
  /** a first name for a driver at a place */
  driver?: (at: Spot, seed: string) => string;
  /** what is kept changed: for saving online */
  stored?: () => void;
  resume?: () => void;
  /** a friend's mission from the link is accepted: the drive begins */
  started?: () => void;
  /** a friend's mission from the link is over or put down: the link leaves the address */
  closed?: () => void;
}

/** How a link was handed on. */
type Handed = 'sent' | 'copied' | 'show' | 'closed';

/**
 * Hand a link on: a phone's own list of apps to send with, else the clipboard. Called straight from a tap,
 * with nothing awaited before it, or the phone does not open its list.
 */
async function hand(text: string, url: string): Promise<Handed> {
  try {
    if (document.body.classList.contains('touch') && navigator.share) {
      await navigator.share({ text, url });
      return 'sent';
    }
    await navigator.clipboard.writeText(`${text} ${url}`);
    return 'copied';
  } catch (e) {
    return (e as Error | null)?.name === 'AbortError' ? 'closed' : 'show';
  }
}

/**
 * The address of a workshop link. The trial's switches go with it as this page has them, or the page that opens
 * it knows nothing of the workshop (and, opened with `nochristmas`, would begin with a Christmas run).
 */
function linkOf(param: 'w' | 'wk', text: string): string {
  const tries = (new URLSearchParams(location.search).get('try') ?? '').split(',').filter((t) => /^[a-z0-9]+$/.test(t) && t !== 'works');
  return `${linkHome(location)}?try=${['works', ...tries].join(',')}&${param}=${text}`;
}

const goodOf = (make: Make): string => T.worksGood(GOOD_OF[make]);
/** Where a load is fetched, in words. A bakery fetching at a bakery says "another bakery": the workshop is called one too. */
const whereOf = (from: { kind?: PlaceKind }, make: Make): string =>
  !from.kind ? T.worksStreet : from.kind === 'bakery' && make === 'bakery' ? T.worksOtherBakery : T.places[from.kind].name;

/** What a load's arrival is said as. */
function arrivalLine(make: Make, a: Arrival): string {
  return a.made ? T.worksMade(T.worksProduct(make), a.works.made) : T.worksArrived(goodOf(make), a.works.loads, LOADS);
}

/** What a friend's word did, in words for the player. */
export function heardLine(h: Heard, before: Works): string {
  const who = ('name' in h && h.name) || T.worksSomeone;
  const make = before.shop?.make ?? 'bakery';
  if (h.kind === 'accepted') return T.worksHeardAccepted(who);
  if (h.kind === 'done') return `${T.worksHeardDone(who)} ${arrivalLine(make, { works: h.works, made: h.made })}`;
  if (h.kind === 'late') return T.worksHeardLate(who);
  return T.worksHeardUnknown;
}

/**
 * A friend's word from a link, taken into what is kept in this browser: with no game running yet, as the page
 * opens. Says what it did, and where the workshop stands, for the page to go there.
 */
export function hearLink(note: Note): { line: string; good: boolean; at: Spot | null } {
  const before = loadWorks();
  const h = hear(before, note);
  if (h.kind === 'accepted' || h.kind === 'done') storeWorks(h.works);
  return { line: heardLine(h, before), good: h.kind === 'accepted' || h.kind === 'done', at: before.shop ? { lat: before.shop.lat, lon: before.shop.lon } : null };
}

export class WorksUi {
  private state: Works = loadWorks();
  private lookT = 0;
  /** a friend's mission being driven, from the link */
  private driving: Ask | null = null;
  /** a friend's mission whose drive was lost (too late, called off): its card comes again */
  private again: Ask | null = null;
  /** the done word is being handed on: the phone's list of apps is open */
  private telling = false;
  /** a line in the panel under the buttons: what became of a link handed on */
  private note = '';
  /** the link last handed on, shown in the panel to be copied by hand */
  private link = '';

  constructor(private readonly host: WorksHost) {
    host.game.ticks.push((dt) => this.tick(dt));
    host.game.events.push((e) => {
      if (e.kind === 'delivered' && e.order?.startsWith(ORDER)) this.delivered(e.order.slice(ORDER.length));
    });
  }

  /** What the panel shows depends on this: drawn again when it changes. */
  tag(): string {
    const s = this.state;
    const m = s.mission;
    return `works ${s.shop?.home ?? ''} ${s.shop?.make ?? ''} ${s.loads} ${s.made} ${m?.id ?? ''} ${m?.how ?? ''} ${m?.by ?? ''} ${this.note} ${this.link} ${this.host.game.order?.id ?? ''}`;
  }

  /** Whether a friend's mission from a link is on: the story and the offers wait. */
  busy(): boolean {
    return !!this.driving || !!this.again || this.telling;
  }

  private keep(s: Works): void {
    this.state = s;
    storeWorks(s);
    this.host.stored?.();
  }

  /** What is kept, read again: a link opened in another tab of this browser may have changed it. */
  private fresh(): Works {
    this.state = loadWorks();
    return this.state;
  }

  private tick(dt: number): void {
    this.lookT -= dt;
    if (this.lookT > 0) return;
    this.lookT = LOOK_S;
    const { game } = this.host;
    const s = this.fresh();
    const on = game.order?.works ? game.order.id.slice(ORDER.length) : '';
    // the home was sold, or went to another player: the workshop goes with it
    if (s.shop && !this.host.owned().some((h) => homeKey(h) === s.shop!.home)) {
      if (on && on === s.mission?.id) game.endOrder();
      this.keep(shut(s));
      return;
    }
    // the load being driven for the player's own workshop is in already (a friend's link opened in another tab,
    // the workshop closed there): the drive is over, and says so
    if (on && on !== this.driving?.id && s.mission?.id !== on) {
      game.endOrder();
      if (s.over.includes(on)) this.host.toast(T.worksOwnOver, 'info', 7000);
    }
    // the player's own drive was lost (too late, another way of playing chosen): the load waits again
    if (s.mission?.how === 'self' && on !== s.mission.id) {
      const back = choose(s, 'open');
      if (back) this.keep(back);
    }
    // a friend's drive was lost: its card comes again, once nothing else is up
    if (this.driving && on !== this.driving.id) {
      this.again = this.driving;
      this.driving = null;
    }
    if (this.again && !game.held && !game.order && !game.job && !this.host.quiet?.()) {
      const a = this.again;
      this.again = null;
      this.offer(a, true);
    }
  }

  // ------------------------------------------------------------------ the player's own workshop

  /** Where a load is fetched and where it goes, in the part of town being played: null where nothing is in reach. */
  private way(): { from: Spot & { kind?: PlaceKind }; to: Spot } | null {
    const w = this.host.game.world;
    const s = this.state.shop;
    if (!w || !s) return null;
    const [x, y] = w.proj.toLocal(s.lon, s.lat);
    if (Math.abs(x) > w.half || Math.abs(y) > w.half) return null;
    const gate = w.roads.nearest(x, y, 180, 'drive');
    const field = gate && w.roads.field(gate.x, gate.y);
    if (!gate || !field) return null;
    // every place as a link carries it, about a metre fine: what is chosen here is judged on the same numbers by `plan`
    const spot = (x: number, y: number): Spot => {
      const at = w.proj.toLngLat(x, y);
      return { lat: fine(at.lat), lon: fine(at.lon) };
    };
    const to = spot(gate.x, gate.y);
    const usable = (a: number, b: number): boolean => {
      if (Math.abs(a) > w.half - INSIDE_M || Math.abs(b) > w.half - INSIDE_M || !w.free(a, b, 1.15)) return false;
      const back = w.roads.route(field, a, b);
      return !!back && !back.against;
    };
    const good = GOOD_OF[s.make];
    const places: (Spot & { kind: PlaceKind })[] = [];
    for (const p of w.places ?? []) {
      if (!SOURCES[good].includes(p.kind)) continue;
      const point = w.roads.nearest(p.x, p.y, 50, 'drive');
      if (!point || w.roads.lines[point.line].w < 3 || !usable(point.x, point.y)) continue;
      places.push({ kind: p.kind, ...spot(point.x, point.y) });
      if (places.length >= 64) break;
    }
    const shop = sourceFor(to, good, places);
    if (shop) return { from: shop, to };
    // a town without such a shop in reach: a stop in the street, the one nearest to a walk of five minutes
    let best: Spot | null = null;
    let bestOff = Infinity;
    let seen = 0;
    for (const [i, line] of w.roads.lines.entries()) {
      if (!line.drive || line.tunnel || line.passage || line.w < 3) continue;
      for (const t of [0.5, 0.18, 0.82]) {
        const [a, b] = w.roads.point(i, line.len * t);
        const off = Math.abs(Math.hypot(a - gate.x, b - gate.y) - 400);
        if (off >= bestOff || !usable(a, b)) continue;
        const at = spot(a, b);
        if (!inReach(to, at)) continue;
        [best, bestOff] = [at, off];
      }
      if (++seen >= 400) break;
    }
    return best ? { from: best, to } : null;
  }

  /** The next load planned, if none is: false where nothing is in reach of the workshop. */
  private planned(): boolean {
    if (this.fresh().mission) return true;
    const way = this.way();
    const next = way && plan(this.state, newCode(), way.from, way.to);
    if (!next) {
      this.host.toast(T.worksNoSource, 'info', 6000);
      return false;
    }
    this.keep(next);
    return true;
  }

  /** In the panel of a home of the player's: the workshop's part. */
  draw(home: Home, panel: HTMLElement): void {
    if (this.host.quiet?.()) return;
    const key = homeKey(home);
    const s = this.state;
    const line = (text: string, cls = 'small') => {
      const p = document.createElement('p');
      p.className = cls;
      p.textContent = text;
      panel.append(p);
      return p;
    };
    const button = (text: string, click: () => void) => {
      const b = document.createElement('button');
      b.className = 'works';
      b.textContent = text;
      b.addEventListener('click', click);
      panel.append(b);
      return b;
    };
    // the word "trial" in every state of the panel
    line(T.worksKicker);
    if (!s.shop) {
      line(T.worksWhat);
      button(T.worksMakeBakery, () => this.make(home, 'bakery'));
      button(T.worksMakeRoastery, () => this.make(home, 'roastery'));
      return;
    }
    if (s.shop.home !== key) {
      line(T.worksElsewhere);
      return;
    }
    const { make } = s.shop;
    const head = document.createElement('b');
    head.className = 'depot-head';
    head.textContent = T.worksTitle(T.worksName(make));
    panel.append(head);
    line(T.worksState(goodOf(make), s.loads, LOADS, T.worksProduct(make), s.made));
    const m = s.mission;
    if (m) line(T.worksNeed(goodOf(make), whereOf(m.from, make)));
    if (m?.how === 'friend') {
      line(m.by ? T.worksAcceptedBy(m.by) : T.worksAsked);
      if (this.link) {
        const box = document.createElement('input');
        box.className = 'works-link';
        box.readOnly = true;
        box.value = this.link;
        box.addEventListener('focus', () => box.select());
        panel.append(box);
      }
    }
    if (this.note) line(this.note);
    button(T.worksSelf, () => this.self());
    button(m?.how === 'friend' ? T.worksAskAgain : T.worksAsk, () => this.ask());
    button(T.worksDriver(money(DRIVER_FEE)), () => this.driver());
    button(T.worksClose, () => this.close());
  }

  private make(home: Home, make: Make): void {
    const next = setUp(this.fresh(), homeKey(home), { lat: home.lat, lon: home.lon }, make, dayOf(Date.now()));
    if (!next) return;
    this.note = '';
    this.link = '';
    this.keep(next);
    this.host.toast(T.worksNamed(T.worksName(make), goodOf(make)), 'good', 7000);
  }

  /** The workshop is given up: the home is a home again. What a friend was paid for stays known. */
  private close(): void {
    const s = this.fresh();
    if (this.host.game.order?.works && this.host.game.order.id === ORDER + (s.mission?.id ?? '')) this.host.game.endOrder();
    this.note = '';
    this.link = '';
    this.keep(shut(s));
  }

  /** "Drive it myself": the load waits where it is fetched. */
  private self(): void {
    const { game } = this.host;
    if (game.job || game.party || game.find || game.order || game.retryFare || !game.run.over) {
      this.host.toast(T.finishRoute, 'info');
      return;
    }
    if (!this.planned()) return;
    const s = choose(this.state, 'self');
    const m = s?.mission;
    if (!s || !m || !s.shop) return;
    this.note = '';
    this.link = '';
    this.keep(s);
    game.startOrder({ id: ORDER + m.id, works: true, pick: m.from, drop: m.to, pay: 0, say: T.worksSay(goodOf(s.shop.make)) });
    this.host.resume?.();
    this.host.toast(T.worksGo(goodOf(s.shop.make), whereOf(m.from, s.shop.make)), 'info', 6000);
  }

  /** "Ask a friend": the mission's link, handed on. Straight from the tap: nothing is awaited before the phone's list opens. */
  private ask(): void {
    if (!this.planned()) return;
    const s = choose(this.state, 'friend');
    const a = s && askOf(s, this.host.name(), this.host.place());
    if (!s || !a) return;
    const url = linkOf('w', packAsk(a));
    this.link = url;
    this.note = '';
    this.keep(s);
    const who = this.host.name() || T.worksSomeone;
    void hand(T.worksShare(who, T.worksGood(GOOD_OF[a.make]), a.place), url).then((r) => {
      this.note = r === 'copied' ? T.worksCopied : r === 'sent' ? T.worksSent : T.worksCopyThis;
    });
  }

  /** "Give it to a driver": for a fee, and it is there. */
  private driver(): void {
    if (!this.planned()) return;
    const s = this.state;
    const m = s.mission;
    if (!m || !s.shop) return;
    if (!this.host.spend(DRIVER_FEE)) {
      this.host.toast(T.worksNoCash(money(DRIVER_FEE)), 'bad');
      return;
    }
    const a = arrive(s, m.id);
    if (!a) return;
    // the player's own drive for this load is over: the driver has it
    if (this.host.game.order?.id === ORDER + m.id) this.host.game.endOrder();
    this.note = '';
    this.link = '';
    this.keep(a.works);
    const name = this.host.driver?.(m.to, m.id) ?? '';
    this.host.toast(`${name ? T.worksDriverDone(name) : T.worksDriverDoneNoName} ${arrivalLine(s.shop.make, a)}`, 'good', 7000);
  }

  /** A load is at its door: the player's own, or the one driven for a friend. */
  private delivered(id: string): void {
    const s = this.fresh();
    if (this.driving?.id === id) {
      this.broughtForFriend(this.driving);
      return;
    }
    if (!s.shop || s.mission?.id !== id) return;
    const a = arrive(s, id);
    if (!a) return;
    this.note = '';
    this.link = '';
    this.keep(a.works);
    this.host.toast(arrivalLine(s.shop.make, a), 'good', 7000);
  }

  // ------------------------------------------------------------------ a friend's mission, from a link

  /** A friend's mission from the link the page was opened with, once its place is on screen: its card. */
  startSent(a: Ask): void {
    const s = this.fresh();
    // the player's own link, opened in the browser that made it: it is for someone else
    if (s.mission?.id === a.id || s.over.includes(a.id)) {
      this.host.toast(s.mission?.id === a.id ? T.worksOwn : T.worksOwnOver, 'info', 7000);
      this.host.closed?.();
      return;
    }
    this.offer(a, false);
  }

  private offer(a: Ask, again: boolean): void {
    // '' where the one who asks wrote no name: each language then says it without one
    if (this.state.paid.includes(a.id)) {
      this.doneCard(a, 'before');
      return;
    }
    const text = again ? T.worksAgainText : T.worksAskText(goodOf(a.make), whereOf(a.from, a.make), a.place, money(FRIEND_PAY));
    this.host.card(
      again ? T.worksAgainTitle : T.worksAskTitle(a.name || T.worksSomeone),
      text,
      again ? T.worksAgainYes : T.worksAccept(a.name),
      T.worksDecline,
      (yes) => {
        if (!yes) {
          this.host.closed?.();
          return;
        }
        // the word back first: the phone's list opens only straight from the tap
        if (!again) this.tell(a, 'a');
        this.driving = a;
        this.host.game.startOrder({ id: ORDER + a.id, works: true, pick: a.from, drop: a.to, pay: 0, say: T.worksSayFriend(goodOf(a.make), a.name) });
        this.host.toast(T.worksGoFriend(goodOf(a.make), whereOf(a.from, a.make)), 'info', 7000);
        this.host.started?.();
      },
      T.worksKicker,
    );
  }

  /** The friend's word back to the one who asked: a link, handed on. */
  private tell(a: Ask, state: Note['state']): Promise<Handed> {
    const me = this.host.name();
    const url = linkOf('wk', packNote({ id: a.id, state, name: me }));
    const text = state === 'a' ? T.worksTellAccepted(me || T.worksSomeone) : T.worksTellDone(me || T.worksSomeone);
    return hand(text, url).then((r) => {
      if (r === 'copied') this.host.toast(T.worksCopiedFor(a.name), 'good', 7000);
      // no list of apps and no clipboard: the link in a box, to copy by hand
      else if (r === 'show') window.prompt(T.worksCopyFor(a.name), url);
      return r;
    });
  }

  /** The load driven for a friend is at their door: the pay, once for a mission, and the card that sends word. */
  private broughtForFriend(a: Ask): void {
    this.driving = null;
    const { works, pay } = payFriend(this.state, a.id);
    this.keep(works);
    if (pay) this.host.pay(pay);
    this.doneCard(a, pay > 0 ? 'paid' : 'before');
  }

  /** `how`: just paid, brought before (the link opened again), or the word not sent (the phone's list put away). */
  private doneCard(a: Ask, how: 'paid' | 'before' | 'unsent'): void {
    this.host.card(
      T.worksDoneTitle,
      how === 'paid' ? T.worksDoneText(money(FRIEND_PAY), a.name) : how === 'before' ? T.worksDoneAgain(a.name) : T.worksDoneUnsent(a.name),
      T.worksTell(a.name),
      T.worksDecline,
      (yes) => {
        if (!yes) {
          this.host.closed?.();
          return;
        }
        // the phone's list of apps put away with nothing sent: the card again, or the word would be lost
        // and nothing else is offered while the list is open: this card may come again
        this.telling = true;
        void this.tell(a, 'd').then((r) => {
          this.telling = false;
          if (r === 'closed') this.doneCard(a, 'unsent');
          else this.host.closed?.();
        });
      },
      T.worksKicker,
    );
  }
}
