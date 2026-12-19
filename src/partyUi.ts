/**
 * Parties at the player's homes (`game/party.ts`): the card that starts one, the symbol of its food
 * place, the card at the end with the invitation, and a friend's party opened from a link.
 *
 * The invitation asks once, softly, and takes no for an answer (the owner, 23 November: "so it doesn't
 * feel like pushing too much"): "Someone still missing for tonight's party?" with "Send them a link" or
 * "No, we're a full house". Sending earns nothing, and no link is counted.
 */

import { linkHome } from './challenge';
import { homeKey } from './game/events';
import type { Game } from './game/game';
import { dayOf, type Home } from './game/homes';
import { loadParties, narrowWalk, OCCASIONS, packParty, PARTY_MIN, PARTY_POINTS, pickFood, pointsDue, storeParties, WALK_MAX, type FoodSpot, type SentParty } from './game/party';
import type { Invite } from './game/invite';
import type { FoodKind } from './game/services';
import { openSpot, RING_CLEAR_M, ringAlong, serviceIcon, skySpot } from './game/services';
import { POINTS_MAX } from './game/homePoints';
import type { World } from './game/world';
import type { RouteField } from './game/roads';
import type { LngLat } from './geo/projection';
import type { HomesUi } from './homesUi';
import { isCoords } from './homesList';
import { T } from './i18n';
import { countPlay } from './linkCount';

/** the occasion of a birthday invitation: "birthday party" in `OCCASIONS` */
const BIRTHDAY = OCCASIONS.indexOf('birthday party');
const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
/** 1:42, 0:58 */
export const clockText = (s: number) => {
  const r = Math.round(Math.max(0, s));
  return `${Math.floor(r / 60)}:${String(r % 60).padStart(2, '0')}`;
};
/** "12 s", "1:05" for a difference in time */
const gap = (s: number) => (s < 60 ? T.gapSeconds(s) : clockText(s));
/** a door is the road beside the home: a lane a car may take (an old town's too) within this, else a main road within `DOOR_FAR` */
const DOOR_NEAR = 60;
const DOOR_FAR = 200;
/** the food places looked at for a home: straight-line distance (m) */
const LOOK_MIN = 250;
const LOOK_MAX = 1150;
const LOOK_MOST = 60;
/** a made-up food place is never further than this by road (m) */
const MADE_UP_FAR = 1600;
/** a home's food place this near the edge of the part of town loaded now (m) is kept without checking the road to it */
const EDGE_M = 150;
/** a car fits where a circle this wide (m, its half width and a little) is clear of walls */
const CAR_FIT = 1.05;

export interface PartyHost {
  game: Game;
  homes: () => HomesUi | null;
  toast: (text: string, kind?: 'good' | 'bad' | 'info', ms?: number) => void;
  /** a card over the game that waits for an answer; with no `no`, a single button */
  card: (title: string, text: string, yes: string, no: string, answer: (yes: boolean) => void, kicker?: string) => void;
  /** the game waits behind the party's own card (true), or goes on (false) */
  cover: (on: boolean) => void;
  /** the name of the place being played */
  place: () => string;
  /** the name written last time, and keeping a new one */
  name: () => string;
  keepName: (name: string) => void;
  /** a party from a link is over and its card closed: the link may leave the address */
  closed?: () => void;
  /** something kept changed (for saving online) */
  save?: () => void;
  /** a party has started: whatever run was on is over */
  started?: () => void;
  /** an invitation's end card closed: on into the game as usual, with a run of three */
  playRuns?: () => void;
}

/** Where the food goes at a home: the door or the corner, the walk up a narrow lane, and whether the whole way could be seen. */
interface Lay {
  ll: LngLat;
  walk: number;
  corner: boolean;
  known: boolean;
}

/** The party being played. */
interface Playing {
  /** the home, as `homeKey` names it, for the player's own party; null for a friend's */
  key: string | null;
  /** "your flat on Königstraße", "Lena's place" */
  where: string;
  /** "your", "Lena's", "your friend's": whose party it is */
  whose: string;
  /** whose party, for the texts: null the player's own, '' a friend with no name, else the friend's name */
  host: string | null;
  /** "flat", for the player's own; '' for a friend's */
  kind: string;
  occasion: number;
  spot: FoodSpot;
  home: LngLat;
  door: LngLat;
  /** the last metres to the door on foot, up a lane too narrow for a car (0: none) */
  walk: number;
  /** the lanes to the door are too narrow for a car, and further than a party asks to walk: `door` is the corner */
  corner: boolean;
  /** "walk from here" has been said */
  told?: boolean;
  /** a friend's party from a link: their name and time */
  sent: SentParty | null;
  /** a birthday invitation from a link (`game/invite.ts`): whose birthday, and who invites */
  invite?: Invite;
}

/** Who sent their time back in a link ("Max", "a friend"); '' for the host's own invitation. */
export function backBy(s: SentParty): string {
  return s.back ? s.by || T.aFriend : '';
}

/** The line under the place's name as a party's link opens. */
export function arriveLine(s: SentParty): string {
  const back = backBy(s);
  return T.partyArrive(back, clockText(s.seconds), s.name, s.occasion);
}

/** How a party ends at a home whose lanes are narrow: a word for the card, one for the pickup. */
function laneWords(walk: number, corner: boolean, whose: string): { card: string; say: string } {
  return { card: T.laneCard(walk, corner, whose), say: T.laneSay(walk, corner) };
}

export class PartyUi {
  private store = loadParties();
  private playing: Playing | null = null;
  /** the food place's symbol, and the square it is on */
  private mark: { remove: () => void } | null = null;
  private markIn: World | null = null;
  /** the party just played, to send: what goes in the link */
  private finished: (SentParty & { own: boolean }) | null = null;
  /** the way by road to the door of a party up a narrow lane, for saying where to leave the car */
  private doorField: { world: World; f: ReturnType<World['roads']['field']> } | null = null;
  private laneT = 0;
  /** the end card closing goes on to a run of three: an invitation's, from a link */
  private toRuns = false;

  constructor(private readonly host: PartyHost) {
    host.game.onPartyEnd = (end, seconds) => this.ended(end, seconds);
    host.game.ticks.push((dt) => this.tick(dt));
    $('btn-party-send').addEventListener('click', () => void this.send());
    $('btn-party-no').addEventListener('click', () => this.close());
    $('party-link').addEventListener('focus', (e) => (e.target as HTMLInputElement).select());
  }

  private today(): string {
    return dayOf(Date.now());
  }

  /** Whether a party can be thrown at a home now: in the part of town being played, repaired, and nothing else on. */
  can(home: Home): boolean {
    const g = this.host.game;
    const homes = this.host.homes();
    return !!homes && homes.isHere(home) && !homes.wornDown(home) && !g.job && !g.order && !g.retryFare && !g.party && !g.find && !this.playing;
  }

  /** A party has been thrown at a home of the player's: one that paid its points, or left a best time (for the trophies). */
  thrown(): boolean {
    return !!this.store.paid || Object.keys(this.store.best).length > 0;
  }

  /** The home points a party now would pay: the first of the day, as many of `PARTY_POINTS` as fit under `POINTS_MAX`. */
  private pays(): number {
    if (!pointsDue(this.store, this.today())) return 0;
    return Math.max(0, Math.min(PARTY_POINTS, POINTS_MAX - (this.host.homes()?.pointsNow() ?? 0)));
  }

  /** The button beside a home: with the points, while a party would still pay them. */
  label(_home: Home): string {
    const n = this.pays();
    return T.throwParty(n);
  }

  /** What the button depends on, so the panel is drawn again when it changes. */
  tag(): string {
    return `${this.pays()} ${!!this.playing}`;
  }

  /** On the job bar: what is on board. */
  hudLabel(): string {
    const p = this.playing;
    if (p?.invite?.bring) return p.invite.bring;
    return p ? T.partyHud(p.spot.food === 'shop') : T.party;
  }

  /** For the menu: what the party is, while one is on. */
  pauseLine(): string {
    const p = this.playing;
    if (p?.invite?.bring) return T.bringPause(p.invite.bring, p.where);
    // a birthday wish: the one driving is the birthday person, so it is their own party
    return p ? T.partyPause(p.spot.food === 'shop', p.occasion, p.invite?.kind === 'bday' ? null : p.host) : '';
  }

  /** Whether a party today would still pay its home points: the friends ring for one (`doorbellUi.ts`). */
  paysToday(): boolean {
    return this.pays() > 0;
  }

  /**
   * The card that starts a party at a home: what it asks, and what it pays. `answered`: told whether the party
   * began (the doorbell's friends go home either way). False where no card could come.
   */
  offer(home: Home, answered?: (began: boolean) => void): boolean {
    const homes = this.host.homes();
    const world = this.host.game.world;
    const lot = homes?.lotOfHome(home);
    if (!homes || !world || !lot || !this.can(home)) return false;
    const key = homeKey(home);
    const plan = this.plan(world, key, lot);
    if (!plan) {
      this.host.toast(T.partyNoRoute, 'bad', 6000);
      return false;
    }
    const { door, spot } = plan;
    const occ = Math.floor(Math.random() * OCCASIONS.length);
    const due = pointsDue(this.store, this.today());
    const pays = this.pays();
    const best = this.store.best[key];
    // a run of three under way, or one a friend sent, stops for the party
    const run = !this.host.game.run.over;
    const where = T.homeRef(home.kind, home.street, 'dat');
    const lane = laneWords(door.walk, door.corner, 'your');
    const at = door;
    const it = spot;
    this.host.card(
      T.partyAtHome(occ, home.kind),
      T.partyOffer(spot.food === 'shop', !!spot.invented, lane.card, pays, PARTY_POINTS, !!due, best ? clockText(best) : null, run),
      T.letsGo,
      T.notNow,
      (yes) => {
        if (!yes || !this.can(home)) {
          answered?.(false);
          return;
        }
        // the home's food place is kept as the party starts, with what the whole way showed
        if (plan.keep) {
          this.store = { ...this.store, places: { ...this.store.places, [key]: plan.keep } };
          storeParties(this.store);
          this.host.save?.();
        }
        this.begin({ key, where, whose: 'your', host: null, kind: home.kind, occasion: occ, spot: it, home: { lat: home.lat, lon: home.lon }, door: at.ll, walk: at.walk, corner: at.corner, sent: null });
        answered?.(true);
      },
      T.party,
    );
    return true;
  }

  /** A friend's party from a link: the card, then the same run, against their time. The player starts at their home. */
  startSent(s: SentParty): void {
    // the opener's own home: a friend's time sent back, played as their own party (its points and best time)
    const homes = this.host.homes();
    // (not the first flat while it is still worn down: no party there, as `can` says)
    const mine = homes?.mine().homes.find((h) => Math.abs(h.lat - s.home.lat) < 2e-5 && Math.abs(h.lon - s.home.lon) < 2e-5 && !homes.wornDown(h));
    const whose = mine ? 'your' : s.name ? `${s.name}’s` : 'your friend’s';
    // a door sent on from before doors were kept out from under roofs: the door as it is laid now
    const world = this.host.game.world;
    const [hx, hy] = world ? world.proj.toLocal(s.home.lon, s.home.lat) : [0, 0];
    const moved = world && !this.doorShows(world, s.door) ? this.doorsOf(world, hx, hy)[0] : undefined;
    const p: Playing = {
      key: mine ? homeKey(mine) : null,
      where: mine ? T.homeRef(mine.kind, mine.street, 'dat') : T.friendPlace(s.name),
      whose,
      host: mine ? null : s.name,
      kind: mine?.kind ?? '',
      occasion: s.occasion,
      spot: { food: s.food, invented: s.invented, shop: s.shop, pick: s.pick },
      home: s.home,
      door: moved ? moved.ll : s.door,
      walk: moved ? 0 : s.walk,
      corner: moved ? false : s.corner,
      sent: s,
    };
    const lane = laneWords(p.walk, p.corner, mine ? 'your' : s.name ? 'their' : 'the');
    const back = backBy(s);
    const text = T.partySent(s.food === 'shop', back, !!mine, s.name, s.by, s.occasion, s.seconds ? clockText(s.seconds) : null, lane.card);
    this.host.card(
      mine ? T.partyAtHome(s.occasion, mine.kind) : T.partyFriendTitle(s.occasion, s.name),
      text + (mine && this.pays() ? T.partyPaysToday(this.pays()) : ''),
      T.letsGo,
      '',
      () => this.begin(p),
      T.invitation,
    );
  }

  /**
   * A birthday invitation from a link (`game/invite.ts`): the party is at `at`, where the player starts. The
   * pizza comes from a restaurant near it; the card says whose birthday it is and who invites, then the
   * party starts as any other, with Happy Birthday on the car radio (`songOn`).
   */
  startInvite(inv: Invite, at: LngLat): boolean {
    const world = this.host.game.world;
    if (!world || this.playing) return false;
    const [x, y] = world.proj.toLocal(at.lon, at.lat);
    const party = inv.kind === 'party';
    // a birthday: the pizza; a party: drinks and snacks, brought along on the way
    const plan = this.plan(world, null, { x, y }, party ? 'shop' : 'restaurant');
    if (!plan) {
      this.host.toast(T.inviteNoRoute, 'bad', 7000);
      return false;
    }
    const { door, spot } = plan;
    // a guest comes from further off: put down on a road beyond the food place, away from the party
    if (party) {
      const start = this.guestStart(world, spot, door.ll);
      if (start) this.host.game.moveStart(start);
    }
    const host = party ? inv.from : inv.name;
    const p: Playing = {
      key: null,
      where: party ? T.partyInviteWhere(inv.from) : T.inviteWhere(inv.name),
      whose: party ? (host ? `${host}’s` : 'the') : 'your',
      host,
      kind: '',
      occasion: party ? 0 : BIRTHDAY,
      spot,
      home: at,
      door: door.ll,
      walk: door.walk,
      corner: door.corner,
      sent: null,
      invite: inv,
    };
    const lane = laneWords(door.walk, door.corner, party ? (host ? 'their' : 'the') : 'your');
    countPlay('invite', `${inv.kind}-opened`);
    if (party) this.host.card(T.partyInviteTitle(inv.from), T.partyInviteText(inv.from, inv.plan, spot.food === 'shop', !!spot.invented, lane.card, inv.bring ?? ''), T.letsGo, '', () => this.begin(p), T.invitation);
    else this.host.card(T.inviteTitle(inv.name), T.inviteText(inv.name, inv.from, !!spot.invented, lane.card), T.letsGo, '', () => this.begin(p), T.birthdayWish);
    return true;
  }

  /**
   * Where a guest coming to a party starts: on a road 250 to 550 m from the food place, well inside the part of
   * town loaded, and of a few tried the one furthest from the party's door, so the way leads past the food.
   */
  private guestStart(world: World, spot: FoodSpot, door: LngLat): ReturnType<World['roads']['randomPlace']> {
    const [px, py] = world.proj.toLocal(spot.pick.lon, spot.pick.lat);
    const [dx, dy] = world.proj.toLocal(door.lon, door.lat);
    const inside = world.half - 120;
    let best: ReturnType<World['roads']['randomPlace']> = null;
    let far = -1;
    for (let i = 0; i < 12; i++) {
      const at = world.roads.randomPlace('traffic', px, py, 250, 550);
      if (!at) continue;
      const [x, y] = world.roads.point(at.line, at.s);
      if (Math.abs(x) > inside || Math.abs(y) > inside) continue;
      const d = Math.hypot(x - dx, y - dy);
      if (d > far) {
        far = d;
        best = at;
      }
    }
    return best;
  }

  /** Whether Happy Birthday plays on the car radio now: a birthday invitation's pizza is being fetched or brought. */
  songOn(): boolean {
    return this.playing?.invite?.kind === 'bday' && !!this.host.game.party;
  }

  /** For the radio's bar while the song plays: "Happy Birthday, Mia!" */
  songName(): string {
    return T.inviteSong(this.playing?.invite?.name ?? '');
  }

  /** The party is called off from the menu. */
  callOff(): void {
    if (!this.playing) return;
    this.host.game.endParty();
    this.drop();
    this.host.toast(T.partyCalledOff, 'info');
    this.host.closed?.();
  }

  private begin(p: Playing): void {
    const g = this.host.game;
    this.playing = p;
    p.told = false;
    this.doorField = null;
    const lane = laneWords(p.walk, p.corner, p.whose);
    this.host.started?.();
    g.startParty({ pick: p.spot.pick, door: p.door, walk: p.walk, say: p.invite?.bring ? T.bringOnBoard(p.invite.bring, p.where, lane.say) : T.partyOnBoard(p.spot.food === 'shop', p.where, lane.say) });
    this.markFood();
  }

  /** The symbol of the food place, on the square being played. */
  private markFood(): void {
    this.mark?.remove();
    this.mark = null;
    const p = this.playing;
    const world = this.host.game.world;
    this.markIn = world;
    if (!p || !world) return;
    const [x, y] = world.proj.toLocal(p.spot.shop.lon, p.spot.shop.lat);
    if (Math.abs(x) > world.half || Math.abs(y) > world.half) return;
    this.mark = world.mark(serviceIcon(p.spot.food, p.spot.invented), x, y);
  }

  private drop(): void {
    this.mark?.remove();
    this.mark = null;
    this.playing = null;
  }

  private tick(dt: number): void {
    const g = this.host.game;
    if (!this.playing) return;
    // gone without an end: another place loaded, or a new run
    if (!g.party) {
      this.drop();
      return;
    }
    if (g.world !== this.markIn) this.markFood();
    // up a narrow lane: where to leave the car, said once as the car gets there, by road (not from a street
    // that only passes near), looked at twice a second
    const p = this.playing;
    this.laneT -= dt;
    if (p.walk && !p.told && g.job?.party && g.car && g.world && this.laneT <= 0) {
      this.laneT = 0.5;
      const [dx, dy] = g.world.proj.toLocal(p.door.lon, p.door.lat);
      const [x, y] = g.pos();
      if (Math.hypot(dx - x, dy - y) < p.walk + 40) {
        if (this.doorField?.world !== g.world) this.doorField = { world: g.world, f: g.world.roads.field(dx, dy) };
        const r = this.doorField.f && g.world.roads.route(this.doorField.f, x, y, 0);
        if (r && r.metres < p.walk + 15) {
          p.told = true;
          this.host.toast(T.partyWalk(p.where), 'info', 6000);
        }
      }
    }
  }

  /**
   * The way of a home's party: its food place, and where the food goes. A home keeps its food place once one
   * is picked ("built" once, in the owner's word): it is never picked again, wherever the part of town loaded
   * now ends. The lane at the door can be a yard's driveway no road leads to: then the street in front. A lane
   * too narrow for a car is walked, up to `WALK_MAX`; further than that, the street in front where a car gets
   * nearer, else the corner nearest the home where a car can go. `keep`: what to keep with the home as the party
   * starts (the food place, and what the whole way showed), or null.
   */
  private plan(world: World, key: string | null, lot: { x: number; y: number }, only?: FoodKind): { door: Lay; spot: FoodSpot; keep: FoodSpot | null } | null {
    const kept = key && this.store.places[key] ? this.standKept(world, this.store.places[key]) : null;
    const doors = this.doorsOf(world, lot.x, lot.y);
    const nearer = (a: LngLat, b: LngLat) => {
      const [ax, ay] = world.proj.toLocal(a.lon, a.lat);
      const [bx, by] = world.proj.toLocal(b.lon, b.lat);
      return Math.hypot(ax - lot.x, ay - lot.y) < Math.hypot(bx - lot.x, by - lot.y);
    };
    let best: { door: Lay; spot: FoodSpot } | null = null;
    for (const d of doors) {
      // the road search from a door, once for both the food place and the way
      const f = world.roads.field(d.at[0], d.at[1]);
      if (!f) continue;
      const spot = kept ?? this.pickFoodFor(world, f, d.at, only);
      if (!spot) continue;
      const lay = this.lay(world, f, d.ll, spot);
      if (!lay) continue;
      if (!best || (best.door.corner && (!lay.corner || nearer(lay.ll, best.door.ll)))) best = { door: lay, spot };
      if (!best.door.corner) break;
    }
    // the home's food place, and no way from it that a car can take seen from this part of town (the road to
    // it runs outside it, say): this one party fetches from another place, and the home keeps its own, and its
    // best time
    if (!best && kept) {
      for (const d of doors) {
        const f = world.roads.field(d.at[0], d.at[1]);
        const spot = f && this.pickFoodFor(world, f, d.at, only);
        const lay = f && spot ? this.lay(world, f, d.ll, spot) : null;
        if (spot && lay) return { door: lay, spot, keep: null };
      }
    }
    if (!best) return null;
    const { door } = best;
    const keep = door.known ? { ...best.spot, lane: { walk: door.walk, corner: door.corner, door: door.ll } } : kept ? null : best.spot;
    return { ...best, keep };
  }

  /**
   * A home's food place kept from before, its pickup a step along the street where it lies against a wall
   * or under a roof (up to 24 m, `ringAlong`, `openSpot`): kept so, the runs still compare. One on a street
   * that runs into or under a building further than that stays as it is, and the party fetches from
   * another place (`lay`).
   */
  private standKept(world: World, kept: FoodSpot): FoodSpot {
    const [px, py] = world.proj.toLocal(kept.pick.lon, kept.pick.lat);
    if (Math.abs(px) > world.half - 10 || Math.abs(py) > world.half - 10 || openSpot(world)(px, py, RING_CLEAR_M)) return kept;
    const n = world.roads.nearest(px, py, 30, 'traffic');
    const s = n && ringAlong(world.roads, openSpot(world), n.line, n.s);
    if (!n || s === null) return kept;
    const [x, y] = world.roads.point(n.line, s);
    return { ...kept, pick: world.proj.toLngLat(x, y) };
  }

  /**
   * Where the food goes at a door, for the way from its food place: the door itself; up a lane too narrow
   * for a car, the door with the last metres on foot (`walk`), never more than `WALK_MAX`; beyond that, the
   * corner where the car stops (`corner`). Null where this door won't do: no road from the food place leads
   * to it (a yard's driveway), or the car would stop right at the food place.
   */
  private lay(world: World, f: RouteField, door: LngLat, spot: FoodSpot): Lay | null {
    const [px, py] = world.proj.toLocal(spot.pick.lon, spot.pick.lat);
    const half = world.half - 10;
    const inside = Math.abs(px) < half && Math.abs(py) < half;
    // a home's food place kept from before, on a street that runs into a building: this party fetches
    // from another place (`plan`)
    if (inside && !openSpot(world)(px, py, RING_CLEAR_M)) return null;
    const r = inside ? world.roads.route(f, px, py) : null;
    if (!r) {
      // well inside the part of town loaded now and no road to this door: another door
      if (inside && Math.abs(px) < half - EDGE_M && Math.abs(py) < half - EDGE_M) return null;
      // the food place out of it, or near its edge: as last worked out where the whole way could be seen
      // (a door kept from before doors were kept out from under roofs: the door as it is laid now)
      const lane = spot.lane && this.doorShows(world, spot.lane.door) ? spot.lane : null;
      return lane ? { ll: lane.door, walk: lane.walk, corner: lane.corner, known: false } : { ll: door, walk: 0, corner: false, known: false };
    }
    const n = narrowWalk(r.pts, (x, y) => !world.solids.inside(x, y) && !world.solids.push({ x, y }, CAR_FIT));
    if (!n) return { ll: door, walk: 0, corner: false, known: true };
    if (n.walk <= WALK_MAX) return { ll: door, walk: Math.max(5, Math.round(n.walk / 5) * 5), corner: false, known: true };
    // the corner where the car stops, unless that is right at the food place: then the food would be delivered as it is picked up
    if (r.metres - n.walk < PARTY_MIN) return null;
    return { ll: world.proj.toLngLat(n.stop[0], n.stop[1]), walk: 0, corner: true, known: true };
  }

  /**
   * Where the food may be brought to at a home: the lane at its door, else the nearest main road. Each under the
   * open sky, a step along its street at most (`skySpot`, `ringAlong`): the camera looks straight down, and a door
   * on a lane that runs under a building is hidden by its roof, with nothing to show the way in. In New York a
   * service lane runs 61 m under a block from West 43rd Street to West 44th, the door of the homes above it lay in
   * the middle of it, and the owner stood 40 m from it in the street with the pizza (13 December 2026: "i couldn't
   * deliver the pizza in New York"). Where both lie under a roof (a home over a bus station), the streets round
   * about, the nearest first.
   */
  private doorsOf(world: World, x: number, y: number): Array<{ at: [number, number]; ll: LngLat }> {
    const sky = skySpot(world);
    const door = (n: { line: number; s: number } | null): Array<{ at: [number, number]; ll: LngLat }> => {
      const s = n ? ringAlong(world.roads, sky, n.line, n.s) : null;
      if (!n || s === null) return [];
      const at = world.roads.point(n.line, s);
      return [{ at, ll: world.proj.toLngLat(at[0], at[1]) }];
    };
    const doors = [world.roads.nearest(x, y, DOOR_NEAR, 'drive'), world.roads.nearest(x, y, DOOR_FAR, 'traffic')].flatMap(door);
    if (doors.length) return doors;
    const round: Array<{ at: [number, number]; ll: LngLat }> = [];
    for (const r of [50, 100, 150]) {
      for (let k = 0; k < 8; k++) {
        const a = (k * Math.PI) / 4;
        for (const d of door(world.roads.nearest(x + Math.cos(a) * r, y + Math.sin(a) * r, DOOR_NEAR, 'traffic'))) {
          if (!round.some((o) => Math.hypot(o.at[0] - d.at[0], o.at[1] - d.at[1]) < 20)) round.push(d);
        }
      }
    }
    const off = (d: { at: [number, number] }) => Math.hypot(d.at[0] - x, d.at[1] - y);
    return round.filter((d) => off(d) <= DOOR_FAR).sort((a, b) => off(a) - off(b)).slice(0, 3);
  }

  /**
   * Whether a door kept from before (with a home's food place, or in a party sent on) still shows: one in the part
   * of town loaded that lies in a building or under a roof does not. One outside it cannot be told, and stays.
   */
  private doorShows(world: World, door: LngLat): boolean {
    const [x, y] = world.proj.toLocal(door.lon, door.lat);
    return Math.abs(x) > world.half - 10 || Math.abs(y) > world.half - 10 || skySpot(world)(x, y);
  }

  /** A food place for a home that has none yet: of those a road leads to from the door (`f`), the best fit; else one made up. */
  private pickFoodFor(world: World, f: RouteField, door: [number, number], only?: FoodKind): FoodSpot | null {
    const half = world.half - 10;
    const [dx, dy] = door;
    const near = world.food
      .filter((p) => !only || p.food === only)
      .map((p) => ({ p, d: Math.hypot(p.x - dx, p.y - dy) }))
      .filter((c) => Math.abs(c.p.x) < half && Math.abs(c.p.y) < half);
    // the ones at a fitting distance first; a few dozen are enough to choose from
    const fit = near.filter((c) => c.d >= LOOK_MIN && c.d <= LOOK_MAX);
    const look = (fit.length ? fit : near).sort((a, b) => Math.abs(a.d - 650) - Math.abs(b.d - 650)).slice(0, LOOK_MOST);
    const cands = look.flatMap(({ p }) => {
      const n = world.roads.nearest(p.x, p.y, 150, 'traffic');
      // where a car can stand: not on a street the map has running into a building, a step along it at most
      const s = n && ringAlong(world.roads, openSpot(world), n.line, n.s);
      if (!n || s === null) return [];
      const [rx, ry] = world.roads.point(n.line, s);
      const metres = world.roads.route(f, rx, ry, 0)?.metres;
      if (metres === undefined || !Number.isFinite(metres)) return [];
      return [{ metres, invented: !!p.invented, food: p.food, shop: world.proj.toLngLat(p.x, p.y), pick: world.proj.toLngLat(rx, ry) }];
    });
    let pick = pickFood(cands);
    // no food place on the map that a road leads to: one made up beside a street, at a fitting distance by
    // road (a spot across a river can be kilometres round by road)
    if (!pick) {
      const made: typeof cands = [];
      for (let i = 0; i < 12; i++) {
        const at = world.roads.randomPlace('traffic', dx, dy, i < 8 ? 500 : 250, i < 8 ? 1000 : 1400);
        if (!at) continue;
        const s = ringAlong(world.roads, openSpot(world), at.line, at.s);
        if (s === null) continue;
        const [rx, ry] = world.roads.point(at.line, s);
        const metres = world.roads.route(f, rx, ry, 0)?.metres;
        if (metres === undefined || !Number.isFinite(metres) || metres > MADE_UP_FAR) continue;
        const [hx, hy] = world.roads.heading({ ...at, s });
        const side = world.roads.lines[at.line].w / 2 + 7;
        made.push({ metres, invented: true, food: 'restaurant', shop: world.proj.toLngLat(rx + hy * side, ry - hx * side), pick: world.proj.toLngLat(rx, ry) });
      }
      pick = pickFood(made);
    }
    if (!pick) return null;
    return { food: pick.food, invented: pick.invented, shop: pick.shop, pick: pick.pick };
  }

  /** The food got to the door, got cold, or was lost to a fine. */
  private ended(end: 'done' | 'cold' | 'lost', seconds: number): void {
    const p = this.playing;
    this.drop();
    if (!p) return;
    const shop = p.spot.food === 'shop';
    if (end !== 'done') {
      this.host.card(
        p.invite?.bring ? T.bringFailTitle(end === 'lost', p.invite.bring) : T.partyFailTitle(end === 'lost', shop),
        p.invite?.bring ? T.bringFailText(end === 'lost', p.invite.bring, p.where) : T.partyFailText(end === 'lost', shop, p.where),
        T.tryAgain,
        T.notNow,
        (yes) => {
          if (!yes) return this.host.closed?.();
          if (!this.host.game.job && !this.host.game.party && !this.host.game.order && !this.host.game.retryFare) this.begin(p);
        },
        T.party,
      );
      return;
    }
    const t = clockText(seconds);
    let text: string;
    // against the time in the link it came by
    const s = p.sent;
    const them = s ? s.by || s.name || T.yourFriend : '';
    const d = s ? seconds - s.seconds : 0;
    const versus = !s?.seconds ? '' : T.partyVersus(d, them, gap(Math.abs(d)));
    // counted: an invitation's delivery made, and of which kind; nothing about it
    if (p.invite) countPlay('invite', `${p.invite.kind}-done`);
    if (p.invite?.kind === 'party') {
      text = T.partyInviteDone(p.invite.from, p.invite.plan, shop, t, p.invite.bring ?? '');
    } else if (p.invite) {
      text = T.inviteDone(p.invite.name, t);
    } else if (!p.key) {
      const own = this.host.homes()?.mine().homes.length ?? 0;
      text = T.partyGuestDone(shop, t, versus, !!own);
    } else {
      const key = p.key;
      // a run to another food place than the home's own (an older link) is no best time for it
      const ownRun = (() => {
        const kept = this.store.places[key];
        return !!kept && Math.abs(kept.pick.lat - p.spot.pick.lat) < 2e-5 && Math.abs(kept.pick.lon - p.spot.pick.lon) < 2e-5;
      })();
      const before = this.store.best[key];
      const due = pointsDue(this.store, this.today());
      const added = due ? (this.host.homes()?.partyPoints(PARTY_POINTS) ?? 0) : 0;
      // a party pays what fits under the most points that wait, once a day; with no room it pays nothing, and the day's points wait for a later party
      this.store = { ...this.store, paid: added ? this.today() : this.store.paid, best: ownRun ? { ...this.store.best, [key]: before ? Math.min(before, Math.round(seconds)) : Math.round(seconds) } : this.store.best };
      storeParties(this.store);
      this.host.save?.();
      const record = ownRun && before && seconds < before - 0.5 ? T.partyRecord(gap(before - seconds)) : '';
      const points = T.partyPoints(added, !!due, PARTY_POINTS);
      // tenants it went well with in a dispute come to the next party at their home, once
      const guests = this.host.homes()?.guests(key) ?? '';
      text = T.partyHostDone(shop, p.where, t, versus, `${record}${points}${guests ? ` ${guests}` : ''}`);
    }
    this.finished = {
      own: !!p.key,
      // a friend sending their time back: it stays the host's party
      name: p.sent?.name ?? p.host ?? '',
      by: '',
      seconds: Math.round(seconds),
      place: p.sent?.place || this.host.place(),
      occasion: p.occasion,
      food: p.spot.food,
      invented: p.spot.invented,
      home: p.home,
      door: p.door,
      shop: p.spot.shop,
      pick: p.spot.pick,
      walk: p.walk,
      corner: p.corner,
      back: false,
    };
    this.endCard(p, text);
  }

  /** The end of a party: how it went, and once, softly, an invitation. */
  private endCard(p: Playing, text: string): void {
    const them = p.invite?.from || p.sent?.name || p.invite?.name || T.yourFriend;
    const guest = !p.key;
    const shop = p.spot.food === 'shop';
    $('party-title').textContent = p.invite?.bring ? T.bringTitle(p.invite.bring, p.where) : guest ? T.partyGuestTitle(shop, p.occasion, p.invite?.kind === 'bday' ? null : p.host) : T.partyCanStart(p.occasion);
    $('party-text').textContent = text;
    $('party-ask').textContent = guest ? T.partyAskGuest(them) : T.partyAskHost(p.occasion);
    $('btn-party-send').textContent = guest ? T.partySendGuest(them) : T.partySendHost;
    // an invitation from a link: from here on into the game as usual, a run of three
    this.toRuns = !!p.invite && !!this.host.playRuns;
    $('btn-party-no').textContent = this.toRuns ? T.inviteToRuns : guest ? T.partyNoGuest : T.partyNoHost;
    $<HTMLInputElement>('party-name').value = this.host.name();
    $('party-note').textContent = p.invite?.kind === 'bday'
      ? T.wishNoteBack
      : guest
      ? T.partyNoteGuest(p.invite ? p.host || T.yourFriend : them, p.occasion)
      : T.partyNoteHost(p.kind, shop, clockText(this.finished?.seconds ?? 0), !this.store.warned);
    $('party-link').hidden = true;
    this.host.cover(true);
    $('party').hidden = false;
  }

  private async send(): Promise<void> {
    const f = this.finished;
    if (!f) return;
    const name = $<HTMLInputElement>('party-name').value.trim().slice(0, 16);
    if (name) this.host.keepName(name);
    if (f.own && !this.store.warned) {
      this.store = { ...this.store, warned: true };
      storeParties(this.store);
      this.host.save?.();
    }
    // the host's own party carries their name; a friend's time sent back carries the friend's as who set it,
    // and "a friend" where they gave none, so it is never read as the host's own time
    const code = packParty({ ...f, name: f.own ? name : f.name, by: f.own ? name : name || T.aFriend, back: !f.own });
    const url = `${linkHome(location)}?p=${code}#${f.home.lat.toFixed(5)},${f.home.lon.toFixed(5)}`;
    const text = f.own
      ? T.partyShareHost(f.occasion, f.place && !isCoords(f.place) ? f.place : '', f.food === 'shop', clockText(f.seconds))
      : T.partyShareGuest(f.occasion, f.food === 'shop', clockText(f.seconds));
    const box = $<HTMLInputElement>('party-link');
    box.value = url;
    box.hidden = false;
    const note = $('party-note');
    const after = f.own ? T.partyAfterHost : T.partyAfterGuest;
    // after one, the way out reads as the end of the list, not as a no
    $('btn-party-send').textContent = f.own ? T.partyAgainHost : T.partyAgainGuest;
    $('btn-party-no').textContent = this.toRuns ? T.inviteToRuns : f.own ? T.partyDoneHost : T.keepDriving;
    try {
      // a phone offers its own list of apps to send with
      if (document.body.classList.contains('touch') && navigator.share) {
        await navigator.share({ text, url });
        note.textContent = after;
        return;
      }
      await navigator.clipboard.writeText(`${text} ${url}`);
      note.textContent = T.linkCopied(after);
    } catch {
      box.select();
      note.textContent = T.copyLink(after);
    }
  }

  private close(): void {
    $('party').hidden = true;
    this.host.cover(false);
    this.finished = null;
    this.host.closed?.();
    if (this.toRuns) {
      this.toRuns = false;
      this.host.playRuns?.();
    }
  }
}
