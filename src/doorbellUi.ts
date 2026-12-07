/**
 * The doorbell on screen (`game/doorbell.ts` holds its rules): the bell that pops up with a chime, the people
 * waiting at the door, the tap that puts everything else down and ties the arrow to the door, and the meeting
 * there: their message on their own paper, then the mission's card.
 *
 * The owner, 6 December 2026: "Can we not make the mission immediately start but have a doorbell symbol popping
 * up, and then it's not a problem if it happens during other tasks, as it really only starts when driven home.
 * But a tap on the doorbell will start the pre-mission part and cancel what's going on. Important that we tie
 * the arrow to it from the moment the reminder is clicked."
 */

import type { Game } from './game/game';
import type { HomesUi } from './homesUi';
import { homeName } from './homesUi';
import type { PartyUi } from './partyUi';
import { dayOf, type Home } from './game/homes';
import { homeKey } from './game/events';
import { AGAIN_AFTER_S, atDoor, friendsDue, lapsed, LEFT_M, loadBell, rings, seed, storeBell, TOWN_M, type Bell, type Caller, type Ring } from './game/doorbell';
import { lookOf, type Look } from './game/figures';
import { RING } from './game/services';
import type { Mumble } from './sound';
import { messageEl } from './storyUi';
import { isPreview } from './preview';
import { money, T } from './i18n';
import type { Case } from './lang/en';

/** seconds their message shows at the door, with the game waiting, before the mission's card */
const MEET_S = 2.4;
/** how long the line said as the bell rings stays (ms) */
const RANG_MS = 13000;
/**
 * seconds of play after a ring in which nothing else is announced (the story's lines, a home's news): its paper and a
 * little after it. A ring left for later then lets the rest go on, and a tap on the bell still puts that down
 */
const HOLD_S = 45;
/** the callers stand this far out from the door, towards the street (m): clear of the wall, with their ring */
const STEP_OUT_M = 2.5;

export interface DoorbellHost {
  game: Game;
  homes: () => HomesUi | null;
  party: () => PartyUi | null;
  /** the story: whether it has come to a chapter, and the friend who writes next */
  story: () => { reached: (n: number) => boolean; friendFrom: () => string } | null;
  /** a line over the game */
  toast: (text: string, kind?: 'good' | 'bad' | 'info', ms?: number) => void;
  /** a person's message over the game, on their own paper */
  show: (el: HTMLElement, ms: number) => void;
  /** the game waits (true) while the people at the door speak, or goes on */
  cover: (on: boolean) => void;
  /** something covers the game (a card, the menu, the map, the result) */
  blocked: () => boolean;
  /** no doorbell now: a city being guessed, a friend's run or party from a link, the tour */
  quiet: () => boolean;
  /** a run that was on has been put down: a friend's run leaves the address */
  runOver: () => void;
  /** something kept changed (for saving online) */
  save: () => void;
  /** the note on the open jobs after a run is put away: the bell's way is the next step, not the stations' */
  asideOff?: () => void;
}

const keyOf = (r: Ring) => `${r.who}|${r.home}|${r.day}`;
/** the bell, as drawn on its button in `index.html` */
const BELL_D = 'M12 2.4c.8 0 1.45.65 1.45 1.45v.62a6.3 6.3 0 0 1 4.85 6.13v3.9l1.95 2.45v1.05H3.75V17l1.95-2.45v-3.9a6.3 6.3 0 0 1 4.85-6.13v-.62c0-.8.65-1.45 1.45-1.45z';
const CLAPPER_D = 'M9.55 19.25h4.9a2.45 2.45 0 0 1-4.9 0z';

/**
 * Trying the doorbell without waiting for it: `?try=bell` (the friends, for a party) or `?try=tenants` (a dispute
 * begins) rings at the nearest home of the player's in the part of town being played, a few seconds into play.
 * Only in a preview of a pull request and on a developer's machine, never in the live game. Read once, as the
 * page opens, before the address is tidied.
 */
const TRY: Caller | null = ((): Caller | null => {
  try {
    if (!isPreview() && !import.meta.env.DEV) return null;
    const asked = (new URLSearchParams(location.search).get('try') ?? '').split(',');
    return asked.includes('bell') || asked.includes('friends') ? 'friends' : asked.includes('tenants') ? 'tenants' : null;
  } catch {
    return null;
  }
})();

export class DoorbellUi {
  private bell: Bell = loadBell();
  private readonly btn = document.getElementById('btn-bell') as HTMLButtonElement | null;
  private lookT = 0;
  /** seconds played on this visit, while nothing covered the game */
  private playedS = 0;
  private deliveredBefore = -1;
  /** the ring whose chime has sounded on this visit (`keyOf`): the bell shows from then on */
  private rang = '';
  /** `playedS` when the bell last rang */
  private rangAtS = -Infinity;
  /** rings that began on this visit: their first line says what they want, a ring that waited says they still wait */
  private fresh = new Set<string>();
  /** the door the arrow was tied to (`Game.bell`), to tell when something else has taken it since */
  private applied: { lat: number; lon: number } | null = null;
  /** the player has been away from the door since they last met there: coming back counts as arriving */
  private left = true;
  /** "walk to the door" has been said, until the car moves on */
  private walkSaid = false;
  /** they are speaking at the door: the card follows */
  private meeting = false;
  /** who stands at the door, kept for the ring (`keyOf`) */
  private looked: { key: string; looks: Look[] } | null = null;
  /** the door of the ring's home, as last worked out for the square loaded, and where the callers stand by it */
  private doorIn: { world: unknown; key: string; door: { lat: number; lon: number } | null; stand: { lat: number; lon: number } | null } | null = null;

  /** `?try=bell` or `?try=tenants`, still to ring (`TRY`) */
  private tried: Caller | null;

  constructor(private readonly host: DoorbellHost, tried: Caller | null = TRY) {
    this.tried = tried;
    // a tap from before the page was closed is not kept: the bell waits again, and nothing is put down unasked
    const r = this.bell.ring;
    if (r?.answered) this.bell = { ...this.bell, ring: { ...r, answered: false } };
    host.game.ticks.push((dt) => this.tick(dt));
    this.btn?.addEventListener('click', () => {
      this.btn?.blur();
      this.tap();
    });
    addEventListener('keydown', (e) => {
      if (e.code !== 'KeyT' || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      if ((e.target as HTMLElement | null)?.closest?.('input, textarea')) return;
      if (!this.btn || this.btn.hidden) return;
      this.tap();
    });
  }

  private set(b: Bell): void {
    this.bell = b;
    storeBell(b);
    this.host.save();
  }

  /** Who rang and waits now, for tests and the developer console. */
  get waiting(): Ring | null {
    return this.bell.ring;
  }

  private tick(dt: number): void {
    const { game } = this.host;
    if (!this.host.blocked()) this.playedS += dt;
    if (this.deliveredBefore < 0) this.deliveredBefore = game.delivered;
    this.lookT -= dt;
    if (this.lookT > 0) return;
    this.lookT = 0.25;
    this.look();
  }

  /** "your flat on Königstraße", in the case a sentence needs */
  private at(h: Home): (c: Case) => string {
    return (c: Case) => homeName(h, c);
  }

  // ------------------------------------------------------------ who rings

  /**
   * Someone rings at a home's door now: the bell pops up with its chime as soon as it may. One ring at a time:
   * with another waiting, nothing (a dispute's tenants ring once that one is over). Returns whether it rang.
   */
  ring(who: Caller, h: Home): boolean {
    if (this.bell.ring) return false;
    const today = dayOf(Date.now());
    const r: Ring = { who, home: homeKey(h), day: today };
    this.fresh.add(keyOf(r));
    this.set({ ring: r, friends: who === 'friends' ? today : this.bell.friends });
    this.lookT = 0;
    return true;
  }

  /** A dispute's tenants who wait to talk and have not rung (a dispute from before the doorbell, or one that began while another rang). */
  private tenantsWaiting(): Ring | null {
    const d = this.host.homes()?.dispute();
    if (!d || d.stage !== 'talk' || !d.here) return null;
    return this.ring('tenants', d.home) ? this.bell.ring : null;
  }

  /** `?try=` (previews only): the friends or the tenants ring now at the nearest home here, whatever the rules say. */
  private tryRing(): void {
    const { game } = this.host;
    const homes = this.host.homes();
    if (!homes || this.host.blocked()) return;
    const [px, py] = game.pos();
    const dist = (x: Home) => {
      const [hx, hy] = game.world.proj.toLocal(x.lon, x.lat);
      return Math.hypot(hx - px, hy - py);
    };
    const h = homes.mine().homes.filter((x) => homes.isHere(x) && !homes.wornDown(x) && !homes.eventNote(x)).sort((a, b) => dist(a) - dist(b))[0];
    if (!h) return;
    const who = this.tried;
    this.tried = null;
    if (who === 'tenants') homes.tryDispute(h);
    else this.ring('friends', h);
  }

  /** The friends, for a party: once a day from the story's chapter 6, at a home here, while a party still pays. */
  private friendsCome(today: string): Ring | null {
    const { game } = this.host;
    const homes = this.host.homes();
    const party = this.host.party();
    const story = this.host.story();
    if (!homes || !party || !story || game.party || this.host.blocked()) return null;
    const mine = homes.mine().homes;
    // a home with nothing open: not one being renovated, nor one whose tenants are in a dispute (one mission at a door)
    const here = mine.filter((x) => homes.isHere(x) && !homes.wornDown(x) && !homes.eventNote(x));
    const due = friendsDue(this.bell, {
      today,
      playedS: this.playedS,
      deliveredHere: game.delivered - Math.max(0, this.deliveredBefore),
      chapter: story.reached(6),
      pays: party.paysToday(),
      homeHere: here.length > 0,
    });
    if (!due) return null;
    // the first home where it stands here, else the nearest of the homes here
    const [px, py] = game.pos();
    const dist = (x: Home) => {
      const [hx, hy] = game.world.proj.toLocal(x.lon, x.lat);
      return Math.hypot(hx - px, hy - py);
    };
    const h = here.includes(mine[0]) ? mine[0] : [...here].sort((a, b) => dist(a) - dist(b))[0];
    return this.ring('friends', h) ? this.bell.ring : null;
  }

  // ------------------------------------------------------------ each look

  private look(): void {
    const { game } = this.host;
    const homes = this.host.homes();
    if (!homes || !game.world || this.meeting) return;
    // no ring while a city is guessed, and none during a run of three (the owner, 6 December 2026, having played
    // it: the friends rang during a run's last delivery). The bell rings once the run's result has been seen
    if (this.host.quiet() || !game.run.over) {
      this.away();
      return;
    }
    const today = dayOf(Date.now());
    let r = this.bell.ring;
    let h = r ? homes.homeByKey(r.home) : null;
    // over by itself (the friends' evening), the home no longer the player's, or the tenants no longer waiting to talk
    if (r && (!h || lapsed(r, today) || (r.who === 'tenants' && !homes.tenantsAtDoor(h)))) {
      this.set({ ...this.bell, ring: null });
      r = null;
      h = null;
    }
    if (!r && this.tried && this.playedS >= AGAIN_AFTER_S) this.tryRing();
    r = this.bell.ring;
    if (!r) {
      r = this.tenantsWaiting() ?? this.friendsCome(today);
    }
    h = r ? homes.homeByKey(r.home) : null;
    if (!r || !h) {
      this.away();
      return;
    }
    // the door: found where the home is in the part of town being played (once for each square), and kept for the next
    if (this.doorIn?.world !== game.world || this.doorIn.key !== r.home) {
      const found = homes.doorAt(h);
      this.doorIn = { world: game.world, key: r.home, door: found, stand: found && this.standBy(found) };
    }
    const door = this.doorIn.door;
    if (door && (!r.door || Math.abs(r.door.lat - door.lat) > 1e-7 || Math.abs(r.door.lon - door.lon) > 1e-7)) {
      r = { ...r, door };
      this.set({ ...this.bell, ring: r });
    }
    const at = this.spot(r, h);
    const [dx, dy] = game.world.proj.toLocal(at.lon, at.lat);
    const [px, py] = game.pos();
    const d = Math.hypot(dx - px, dy - py);
    // in another town: the bell waits there, and comes back with the town
    if (d > TOWN_M) {
      this.away();
      return;
    }

    // they stand at the door, in a ring: green for the tenants, pink for a party
    if (r.door) game.waitAt(at, this.looks(r, h), r.who === 'friends' ? RING.party : RING.home);
    else game.waitAt(null);
    // tapped: the arrow is the door's until they are met. Something else begun since (a run, a party, a car
    // to find) has put it down: the bell waits again, untapped
    if (r.answered) {
      if (!this.applied || game.bell !== this.applied) {
        r = { ...r, answered: false };
        this.set({ ...this.bell, ring: r });
        this.applied = null;
      } else if (this.applied.lat !== at.lat || this.applied.lon !== at.lon) {
        // the door found (or where they stand by it) more exactly than where the arrow first pointed
        game.bell = { lat: at.lat, lon: at.lon };
        this.applied = game.bell;
      }
    } else if (this.applied) {
      // met at the door, their card answered: the arrow is let go
      if (game.bell === this.applied) game.bell = null;
      this.applied = null;
    }
    // the chime: at once for a ring that just began, a few seconds into a visit for one that waited from before
    // it (after the place's name has been read)
    const shows = rings(r, today);
    const key = keyOf(r);
    if (shows && this.rang !== key && (this.fresh.has(key) || this.playedS >= AGAIN_AFTER_S) && !this.host.blocked()) {
      this.rang = key;
      this.chime(r, h);
    }
    if (shows && this.rang === key) this.showBell(r.who === 'friends', !!r.answered);
    else this.hideBell();
    // at the door
    if (d > LEFT_M) this.left = true;
    if (game.speed() > 3) this.walkSaid = false;
    const free = !game.job && !game.party && !game.find && !this.host.blocked();
    const where = r.door ? atDoor(d, !!game.car, game.speed()) : null;
    if (where === 'here' && this.left && free) this.meet(r, h);
    else if (where === 'walk' && free && !this.walkSaid && (shows || r.answered)) {
      this.walkSaid = true;
      this.host.toast(T.bellWalk, 'info', 6000);
    }
  }

  /** Whether someone waits at a door in this town, and the bell shows or rings next: the run's end then says nothing of the open jobs. */
  waitsHere(): boolean {
    const { game } = this.host;
    const r = this.bell.ring;
    const h = r && this.host.homes()?.homeByKey(r.home);
    if (!r || !h || !game.world || this.host.quiet() || !rings(r, dayOf(Date.now()))) return false;
    const at = this.spot(r, h);
    const [x, y] = game.world.proj.toLocal(at.lon, at.lat);
    const [px, py] = game.pos();
    return Math.hypot(x - px, y - py) <= TOWN_M;
  }

  /** Where the bell shows on the maps (local metres): someone waits at a door in this town and the bell is up. */
  mapSpot(): { x: number; y: number } | null {
    const r = this.bell.ring;
    const h = r && this.host.homes()?.homeByKey(r.home);
    if (!r || !h || !this.btn || this.btn.hidden || !this.waitsHere()) return null;
    const at = this.spot(r, h);
    const [x, y] = this.host.game.world.proj.toLocal(at.lon, at.lat);
    return { x, y };
  }

  /**
   * Whether the door has the player now, so that nothing else is announced meanwhile (one mission at a time, the
   * owner, 6 December 2026: "the message carried already another mission"): a ring about to sound, its paper and a
   * little after it (`HOLD_S`), and from the tap until they have been met. A ring left for later lets the rest go on.
   */
  holds(): boolean {
    const r = this.bell.ring;
    if (!r || !this.waitsHere()) return false;
    return this.rang !== keyOf(r) || !!r.answered || this.playedS - this.rangAtS < HOLD_S;
  }

  /** No bell here now (another town, no ring, a city guessed, a run on): the people at the door and the arrow go too. */
  private away(): void {
    const { game } = this.host;
    this.hideBell();
    game.waitAt(null);
    if (this.applied && game.bell === this.applied) game.bell = null;
    this.applied = null;
    const r = this.bell.ring;
    if (r?.answered) this.set({ ...this.bell, ring: { ...r, answered: false } });
  }

  /**
   * Where the callers stand, and where the arrow leads and arriving counts from: a step out from the door, as worked
   * out in the square loaded; else the door as kept; else the home itself, until its door is found.
   */
  private spot(r: Ring, h: Home): { lat: number; lon: number } {
    const d = this.doorIn;
    const stand = d && d.key === r.home && d.world === this.host.game.world ? d.stand : null;
    return stand ?? r.door ?? { lat: h.lat, lon: h.lon };
  }

  /** Where the callers stand: a step out from the door towards the street, so the wall hides neither them nor their ring. */
  private standBy(door: { lat: number; lon: number }): { lat: number; lon: number } {
    const w = this.host.game.world;
    const [dx, dy] = w.proj.toLocal(door.lon, door.lat);
    const n = w.roads.nearest(dx, dy, 200, 'traffic');
    if (!n) return door;
    const [rx, ry] = w.roads.point(n.line, n.s);
    const d = Math.hypot(rx - dx, ry - dy);
    if (d < 1) return door;
    const k = Math.min(STEP_OUT_M, d / 2) / d;
    const [x, y] = [dx + (rx - dx) * k, dy + (ry - dy) * k];
    if (!w.free(x, y, 0.4)) return door;
    const ll = w.proj.toLngLat(x, y);
    return { lat: ll.lat, lon: ll.lon };
  }

  /** Who waits at the door: one tenant or two, three friends; each keeps their look while the ring lasts. */
  private looks(r: Ring, h: Home): Look[] {
    const key = keyOf(r);
    if (this.looked?.key === key) return this.looked.looks;
    const n = r.who === 'friends' ? 3 : this.host.homes()?.tenantsAtDoor(h)?.two ? 2 : 1;
    const s = seed(key);
    const looks = Array.from({ length: n }, (_, i) => lookOf(seed(`${s}:${i}`)));
    this.looked = { key, looks };
    return looks;
  }

  // ------------------------------------------------------------ the bell

  /**
   * It rings: the chime, the bell popping up, and the callers' own words on their own paper (the owner: "The
   * text was not written in the notepad style"), with the way there on it as a button, beside the bell.
   */
  private chime(r: Ring, h: Home): void {
    this.rangAtS = this.playedS;
    this.host.game.onSound('bell');
    const b = this.btn;
    if (b) {
      b.classList.remove('ring');
      void b.offsetWidth;
      b.classList.add('ring');
    }
    // the open jobs' note after a run would speak of another mission
    this.host.asideOff?.();
    this.host.show(this.paper(r, h), RANG_MS);
  }

  /** The callers' message as the bell rings: the friends' text, the tenants' note; then the button to go there now. */
  private paper(r: Ring, h: Home): HTMLElement {
    const homes = this.host.homes();
    const fresh = this.fresh.has(keyOf(r));
    let el: HTMLElement;
    if (r.who === 'friends') {
      const from = this.host.story()?.friendFrom() || T.yourFriends;
      el = messageEl('friends', from, fresh ? T.friendsRing(this.at(h), !this.host.party()?.thrown()) : T.bellStill(true));
    } else {
      const t = homes?.tenantsAtDoor(h);
      el = messageEl('tenants', t?.from ?? T.yourTenants, fresh ? (t?.text ?? T.bellStill(false)) : T.bellStill(false));
      // what it costs meanwhile, in the game's voice
      const rent = document.createElement('small');
      rent.className = 'bell-note';
      rent.textContent = T.bellRent(money(homes?.dayRent(h) ?? 0));
      el.append(rent);
    }
    const row = document.createElement('div');
    row.className = 'bell-row';
    const go = document.createElement('button');
    go.className = 'bell-go';
    go.type = 'button';
    go.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${BELL_D}"/><path d="${CLAPPER_D}"/></svg>`;
    go.append(T.bellGoBtn);
    go.title = T.bellTitle;
    go.addEventListener('click', (e) => {
      e.stopPropagation();
      go.blur();
      this.tap();
      el.remove();
    });
    const or = document.createElement('small');
    or.textContent = T.bellOr;
    row.append(go, or);
    el.append(row);
    return el;
  }

  /** The bell, and who rang under it: not how far, which would be a second way to follow beside the arrow's (the owner: "only one gps a time") */
  private showBell(friends: boolean, answered: boolean): void {
    const b = this.btn;
    if (!b) return;
    b.hidden = false;
    b.classList.toggle('on', answered);
    const m = b.querySelector<HTMLElement>('.m');
    const text = T.bellWho(friends);
    if (m && m.textContent !== text) m.textContent = text;
  }

  private hideBell(): void {
    if (this.btn && !this.btn.hidden) this.btn.hidden = true;
  }

  /**
   * The bell is tapped: whatever was on is put down (a run of three, a package on board, a car looked for, a
   * party), and from now the arrow leads to the door. Not a car won and on its way home to the garage: losing it
   * for a doorbell would be too hard ("lost is lost").
   */
  tap(): void {
    const { game } = this.host;
    const homes = this.host.homes();
    const r = this.bell.ring;
    const h = r && homes?.homeByKey(r.home);
    if (!r || !h || !game.world || this.meeting || this.host.blocked() || this.host.quiet()) return;
    if (game.job?.gem?.back) {
      this.host.toast(T.bellGemFirst, 'info', 6000);
      return;
    }
    const at = this.spot(r, h);
    if (!(r.answered && this.applied && game.bell === this.applied)) {
      game.answerBell(at);
      this.applied = game.bell;
      this.host.runOver();
      this.set({ ...this.bell, ring: { ...r, answered: true } });
    }
    this.host.asideOff?.();
    // their note is answered too, however the bell was tapped (on the note, the button or the big map)
    if (typeof document.querySelectorAll === 'function') document.querySelectorAll(`#toasts .msg[data-who="${r.who}"]`).forEach((n) => n.remove());
    this.host.toast(T.bellGo(this.at(h)), 'info', 6000);
    this.lookT = 0;
  }

  /** The line over the game on the way to the door, with how far it is (" · 640 m"). */
  taskLine(far: string): string {
    return T.bellLine(this.bell.ring?.who === 'friends', far);
  }

  // ------------------------------------------------------------ at the door

  /** At the door: their words on their own paper while the game waits a moment, then the mission's card. */
  private meet(r: Ring, h: Home): void {
    const { game } = this.host;
    const homes = this.host.homes();
    if (!homes) return;
    let el: HTMLElement;
    let voice: Mumble;
    if (r.who === 'tenants') {
      const t = homes.tenantsAtDoor(h);
      if (!t) return;
      el = messageEl('tenants', t.from, T.tenantsMeet(t.two));
      voice = t.mood === 'tight' ? 'mumbleSad' : 'mumbleAngry';
    } else {
      const from = this.host.story()?.friendFrom() || T.yourFriends;
      el = messageEl('friends', from, T.friendsAtDoor(!this.host.party()?.thrown()));
      voice = 'mumbleHappy';
    }
    this.left = false;
    // the arrow stays on them while they speak and their card is up (no package's ring takes it meanwhile); it
    // is let go at the next look after the card
    // met: the bell is quiet until tomorrow, should they be put off
    this.set({ ...this.bell, ring: { ...r, answered: false, met: dayOf(Date.now()) } });
    this.hideBell();
    // the building's own panel waits while they speak (on foot at the door, it opens beside it)
    homes.closePanel();
    game.onSound('door');
    game.onSound(voice);
    this.host.show(el, (MEET_S + 7) * 1000);
    this.meeting = true;
    this.host.cover(true);
    setTimeout(() => {
      this.meeting = false;
      this.host.cover(false);
      this.card(r, h);
    }, MEET_S * 1000);
  }

  /** The mission's card: the tenants' choice ("Not now": they ring again tomorrow), or the party (the friends go home either way). */
  private card(r: Ring, h: Home): void {
    if (r.who === 'tenants') {
      if (!this.host.homes()?.talkAt(h)) this.done();
      return;
    }
    const shown = this.host.party()?.offer(h, () => this.done()) ?? false;
    if (!shown) this.done();
  }

  /** The ring is over: nobody waits at the door any more. */
  private done(): void {
    this.set({ ...this.bell, ring: null });
    this.host.game.waitAt(null);
    this.hideBell();
  }
}
