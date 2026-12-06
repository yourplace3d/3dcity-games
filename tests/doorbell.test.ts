import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Group, type Mesh, type MeshBasicMaterial } from 'three';
import { Game } from '../src/game/game';
import { RoadNet } from '../src/game/roads';
import { World } from '../src/game/world';
import { atDoor, DOOR_CAR_M, DOOR_FOOT_M, DOOR_WALK_M, friendsDue, FRIENDS_AFTER_S, lapsed, readBell, rings, seed, STOPPED, type Bell, type FriendsNow } from '../src/game/doorbell';
import { lookOf } from '../src/game/figures';
import { DoorbellUi } from '../src/doorbellUi';
import { dayOf, type Home } from '../src/game/homes';
import { homeKey } from '../src/game/events';
import { RING } from '../src/game/services';

vi.mock('three', async (importOriginal) => {
  const actual = await importOriginal<typeof import('three')>();
  return {
    ...actual,
    WebGLRenderer: class {
      shadowMap = {};
      setPixelRatio() {}
      setSize() {}
      getContext() { return { MAX_TEXTURE_SIZE: 0, getParameter: () => 4096 }; }
    },
  };
});

const TODAY = dayOf(Date.now());

beforeEach(() => {
  vi.stubGlobal('navigator', { webdriver: true });
  vi.stubGlobal('location', { search: '' });
  vi.stubGlobal('devicePixelRatio', 1);
  vi.stubGlobal('ResizeObserver', class { observe() {} });
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe('the doorbell’s rules', () => {
  it('reads what is kept, and nothing odd', () => {
    expect(readBell(null)).toEqual({ ring: null, friends: '' });
    expect(readBell('nonsense')).toEqual({ ring: null, friends: '' });
    const kept = readBell('{"v":1,"ring":{"who":"tenants","home":"w1@1,2","day":"2026-12-06","door":{"lat":49.4,"lon":11.1},"answered":true,"met":"2026-12-06"},"friends":"2026-12-05"}');
    expect(kept).toEqual({ ring: { who: 'tenants', home: 'w1@1,2', day: '2026-12-06', door: { lat: 49.4, lon: 11.1 }, answered: true, met: '2026-12-06' }, friends: '2026-12-05' });
    // someone the game does not know, a door off the earth, a day that is none
    expect(readBell('{"ring":{"who":"postman","home":"a","day":"2026-12-06"}}').ring).toBeNull();
    expect(readBell('{"ring":{"who":"friends","home":"a","day":"2026-12-06","door":{"lat":200,"lon":0}}}').ring).toEqual({ who: 'friends', home: 'a', day: '2026-12-06' });
    expect(readBell('{"ring":{"who":"friends","home":"a","day":"yesterday"},"friends":"x"}')).toEqual({ ring: null, friends: '' });
  });

  it('shows while they wait, and is quiet for the rest of a day they were put off', () => {
    const r = { who: 'tenants' as const, home: 'a', day: '2026-12-05' };
    expect(rings(null, TODAY)).toBe(false);
    expect(rings(r, '2026-12-06')).toBe(true);
    expect(rings({ ...r, met: '2026-12-06' }, '2026-12-06')).toBe(false);
    expect(rings({ ...r, met: '2026-12-06' }, '2026-12-07')).toBe(true);
  });

  it('the friends go home at the end of their evening; the tenants wait until they have talked', () => {
    expect(lapsed({ who: 'friends', home: 'a', day: '2026-12-05' }, '2026-12-06')).toBe(true);
    expect(lapsed({ who: 'friends', home: 'a', day: '2026-12-06' }, '2026-12-06')).toBe(false);
    expect(lapsed({ who: 'tenants', home: 'a', day: '2026-12-01' }, '2026-12-06')).toBe(false);
  });

  it('the friends ring once a day, from chapter 6, while a party still pays, a while into a visit with a delivery', () => {
    const none: Bell = { ring: null, friends: '' };
    const now = (o: Partial<FriendsNow> = {}): FriendsNow => ({ today: '2026-12-06', playedS: FRIENDS_AFTER_S, deliveredHere: 1, chapter: true, pays: true, homeHere: true, ...o });
    expect(friendsDue(none, now())).toBe(true);
    expect(friendsDue({ ...none, friends: '2026-12-06' }, now())).toBe(false);
    expect(friendsDue({ ...none, friends: '2026-12-05' }, now())).toBe(true);
    expect(friendsDue({ ring: { who: 'tenants', home: 'a', day: '2026-12-06' }, friends: '' }, now())).toBe(false);
    expect(friendsDue(none, now({ chapter: false }))).toBe(false);
    expect(friendsDue(none, now({ pays: false }))).toBe(false);
    expect(friendsDue(none, now({ homeHere: false }))).toBe(false);
    expect(friendsDue(none, now({ playedS: FRIENDS_AFTER_S - 1 }))).toBe(false);
    expect(friendsDue(none, now({ deliveredHere: 0 }))).toBe(false);
  });

  it('at the door: on foot right at it, in the car stopped near it; stopped a little further off, a word to walk', () => {
    expect(atDoor(DOOR_FOOT_M - 1, false, 3)).toBe('here');
    expect(atDoor(DOOR_FOOT_M + 1, false, 0)).toBeNull();
    expect(atDoor(DOOR_CAR_M - 1, true, 0)).toBe('here');
    expect(atDoor(DOOR_CAR_M - 1, true, STOPPED + 1)).toBeNull();
    expect(atDoor(DOOR_CAR_M + 5, true, 0)).toBe('walk');
    expect(atDoor(DOOR_WALK_M + 5, true, 0)).toBeNull();
  });

  it('the people at a door keep their look', () => {
    expect(seed('a')).toBe(seed('a'));
    expect(seed('a')).not.toBe(seed('b'));
    expect(lookOf(seed('w1:0'))).toEqual(lookOf(seed('w1:0')));
    const looks = new Set(Array.from({ length: 12 }, (_, i) => JSON.stringify(lookOf(seed(`k:${i}`)))));
    expect(looks.size).toBeGreaterThan(6);
  });
});

/** a square with one street east to west, a pump on it 300 m east; places on the earth are its metres */
async function playing() {
  const w = {
    half: 750,
    model: { group: new Group() },
    roads: new RoadNet([{ kind: 'minor', pts: [[-600, 0], [600, 0]], widthM: 6, bridge: false }], 750),
    proj: { toLocal: (lon: number, lat: number): [number, number] => [lon, lat], toLngLat: (x: number, y: number) => ({ lon: x, lat: y }) },
    free: () => true,
    groundY: () => 0,
    needsRecentre: () => null,
    dispose: vi.fn(),
    sights: [],
    services: [{ kind: 'fuel', x: 300, y: 8 }],
  } as unknown as World;
  vi.spyOn(World, 'load').mockResolvedValue(w);
  const g = new Game({ clientWidth: 800, clientHeight: 600 } as HTMLCanvasElement, false);
  (g as unknown as { parkCars: () => void }).parkCars = vi.fn();
  await g.start({ lon: 0, lat: 0 });
  g.car = null;
  g.me.x = 0;
  g.me.y = 0;
  const inner = g as unknown as {
    jobs: (dt: number) => void;
    placeMarkers: () => void;
    pickups: Array<{ mesh: Group; kind?: string }>;
    take: (m: unknown) => boolean;
    markerAt: (c: string, at: { lon: number; lat: number }) => { kind?: string };
    waiting: { group: Group; people: Group[]; ring: Group } | null;
  };
  return { g, inner };
}

describe('the doorbell in the game', () => {
  const door = { lon: -200, lat: 20 };

  it('tapped: a run of three and the package on board are put down, and the arrow points at the door before any other way', async () => {
    const { g, inner } = await playing();
    g.newRun();
    const m = inner.markerAt(RING.plain, { lon: 50, lat: 0 });
    expect(inner.take(m)).toBe(true);
    expect(g.job).not.toBeNull();
    // the ways others asked for: a home's, the story's
    g.guide = { x: 300, y: 0 };
    g.answerBell(door);
    expect(g.run.over).toBe(true);
    expect(g.job).toBeNull();
    const t = g.hud().target;
    expect(t?.kind).toBe('bell');
    expect(t?.colour).toBe(RING.home);
    expect(t?.metres).toBeCloseTo(Math.hypot(200, 20), 1);
  });

  it('no package is offered on the way; once they are met, the stations’ packages are back', async () => {
    const { g, inner } = await playing();
    g.run.over = true;
    for (let i = 0; i < 10; i++) inner.jobs(0.7);
    expect(inner.pickups.length).toBeGreaterThan(0);
    g.answerBell(door);
    for (let i = 0; i < 10; i++) inner.jobs(0.7);
    expect(inner.pickups).toEqual([]);
    g.bell = null;
    for (let i = 0; i < 10; i++) inner.jobs(0.7);
    expect(inner.pickups.length).toBeGreaterThan(0);
  });

  it('a new run, a party or another way of playing ends it', async () => {
    const { g } = await playing();
    g.answerBell(door);
    g.newRun();
    expect(g.bell).toBeNull();
    g.answerBell(door);
    g.startParty({ pick: { lon: 400, lat: 0 }, door: { lon: -300, lat: 0 }, say: '' });
    expect(g.bell).toBeNull();
    g.answerBell(door);
    g.openPlay();
    expect(g.bell).toBeNull();
  });

  it("the arrow to their door has the colour of the ring they wait in: pink for friends, not a home's green", async () => {
    // the owner's Paris game, 6 December 2026: after the tap the green arrow looked like the renovation's green rings
    const { g } = await playing();
    g.answerBell(door);
    expect(g.hud().target?.colour).toBe(RING.home);
    g.waitAt(door, [lookOf(1), lookOf(2), lookOf(3)], RING.party);
    expect(g.hud().target?.kind).toBe('bell');
    expect(g.hud().target?.colour).toBe(RING.party);
    expect((g as unknown as { goal: () => { colour?: string } | null }).goal.call(g)?.colour).toBe(RING.party);
    // the tenants: green
    g.waitAt(door, [lookOf(1)], RING.home);
    expect(g.hud().target?.colour).toBe(RING.home);
  });

  it('the people waiting stand at the door, side by side in their ring, turned to the player', async () => {
    const { g, inner } = await playing();
    g.waitAt(door, [lookOf(1), lookOf(2)], RING.party);
    inner.placeMarkers();
    const w = inner.waiting!;
    expect(w.group.visible).toBe(true);
    expect([w.group.position.x, w.group.position.z]).toEqual([-200, -20]);
    expect(w.people.length).toBe(2);
    expect(((w.ring.children[0] as Mesh).material as MeshBasicMaterial).color.getHexString()).toBe(RING.party.slice(1));
    // turned to the player, who is east of them
    const th = w.people[0].rotation.y;
    expect(Math.cos(th)).toBeGreaterThan(0.9);
    // the same people again: nothing is made anew
    g.waitAt(door, [lookOf(1), lookOf(2)], RING.party);
    expect(inner.waiting).toBe(w);
    g.waitAt(null);
    expect(inner.waiting).toBeNull();
  });
});

/** A stand-in for an element of the page. */
class El {
  children: El[] = [];
  dataset: Record<string, string> = {};
  className = '';
  textContent = '';
  hidden = true;
  offsetWidth = 0;
  classes = new Set<string>();
  classList = {
    add: (c: string) => this.classes.add(c),
    remove: (c: string) => this.classes.delete(c),
    toggle: (c: string, on?: boolean) => ((on ?? !this.classes.has(c)) ? this.classes.add(c) : this.classes.delete(c)),
    contains: (c: string) => this.classes.has(c),
  };
  constructor(readonly tag: string) {}
  append(...c: Array<El | string>): void {
    for (const x of c) {
      if (typeof x === 'string') {
        const t = new El('#text');
        t.textContent = x;
        this.children.push(t);
      } else this.children.push(x);
    }
  }
  removed = false;
  remove(): void {
    this.removed = true;
  }
  clicks: Array<(e: { stopPropagation: () => void }) => void> = [];
  querySelector(): El {
    if (!this.children.length) this.children.push(new El('span'));
    return this.children[0];
  }
  addEventListener(ev: string, f: (e: { stopPropagation: () => void }) => void): void {
    if (ev === 'click') this.clicks.push(f);
  }
  click(): void {
    for (const f of this.clicks) f({ stopPropagation: () => undefined });
  }
  /** the first element of this tag in it */
  find(tag: string): El | undefined {
    for (const c of this.children) {
      if (c.tag === tag) return c;
      const d = c.find(tag);
      if (d) return d;
    }
    return undefined;
  }
  blur(): void {}
  get text(): string {
    return [this.textContent, ...this.children.map((c) => c.text)].filter(Boolean).join(' ');
  }
}

describe('the doorbell on screen', () => {
  const flat: Home = { id: 'w2', lat: 20, lon: -200, kind: 'flat', paid: 1600, rent: 400, street: 'Lindenstraße', place: 'Nuremberg', at: 0 };
  /** where the callers stand and the arrow leads: a step out from the door, towards the street */
  const stand = { lat: 17.5, lon: -200 };

  async function setup(o: { talking?: boolean; tried?: 'friends' | 'tenants' } = {}) {
    vi.useFakeTimers();
    const kept = new Map<string, string>();
    vi.stubGlobal('localStorage', { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => kept.set(k, v) });
    const btn = new El('button');
    vi.stubGlobal('document', { getElementById: (id: string) => (id === 'btn-bell' ? btn : null), createElement: (tag: string) => new El(tag), body: { classList: { contains: () => false } } });
    vi.stubGlobal('addEventListener', vi.fn());
    const { g, inner: gi } = await playing();
    // open play: no run of three on
    g.openPlay();
    const sounds: string[] = [];
    g.onSound = (s) => void sounds.push(s);
    let talking = o.talking ?? true;
    let made!: DoorbellUi;
    const homes = {
      homeByKey: (k: string) => (k === homeKey(flat) ? flat : null),
      dispute: () => (talking ? { stage: 'talk', home: flat, chapter: true, here: true } : null),
      doorAt: () => ({ lat: 20, lon: -200 }),
      tenantsAtDoor: () => (talking ? { from: 'Lena · your flat on Lindenstraße', text: 'The heating has been broken for three weeks.', names: 'Lena', two: false, mood: 'broken' as const } : null),
      dayRent: () => 400,
      talkAt: vi.fn(() => talking),
      closePanel: vi.fn(),
      // as the homes do: the dispute begins, and its tenants ring
      tryDispute: vi.fn((h: Home) => {
        talking = true;
        made.ring('tenants', h);
        return true;
      }),
      mine: () => ({ homes: [flat], reno: null, saved: 0 }),
      isHere: () => true,
      wornDown: () => false,
      eventNote: () => '',
    };
    let answered: ((began: boolean) => void) | undefined;
    const party = { paysToday: () => true, thrown: () => false, offer: vi.fn((_h: Home, a?: (began: boolean) => void) => ((answered = a), true)) };
    const host = {
      game: g,
      homes: () => homes as never,
      party: () => party as never,
      story: () => ({ reached: () => true, friendFrom: () => 'Nicole' }),
      toast: vi.fn(),
      show: vi.fn(),
      cover: vi.fn(),
      blocked: () => false,
      quiet: () => false,
      runOver: vi.fn(),
      save: vi.fn(),
      asideOff: vi.fn(),
    };
    const ui = new DoorbellUi(host, o.tried ?? null);
    made = ui;
    const inner = ui as unknown as { look: () => void; playedS: number; deliveredBefore: number };
    // a while into the visit
    inner.playedS = 60;
    const look = () => inner.look();
    /** what was shown over the game: each a paper, by who wrote it */
    const shown = () => host.show.mock.calls.map((c) => c[0] as unknown as El);
    /** a package on board, in open play */
    const onBoard = () => {
      const m = gi.markerAt(RING.plain, { lon: 50, lat: 0 });
      expect(gi.take(m)).toBe(true);
    };
    return { g, gi, ui, host, homes, party, btn, sounds, look, inner, shown, onBoard, answered: () => answered, stopTalking: () => (talking = false) };
  }

  it('the tenants ring with a package on board: a chime, the bell, their note on their paper with the way there; nothing is put down', async () => {
    const { g, ui, host, btn, sounds, look, shown, onBoard } = await setup();
    onBoard();
    look();
    expect(ui.waiting?.who).toBe('tenants');
    expect(sounds).toEqual(['pickup', 'bell']);
    expect(btn.hidden).toBe(false);
    expect(btn.classes.has('ring')).toBe(true);
    // their own note, the rent that waits, and a button to go there now
    const paper = shown()[0];
    expect(paper.dataset.who).toBe('tenants');
    expect(paper.text).toContain('Lena · your flat on Lindenstraße');
    expect(paper.text).toContain('The heating has been broken for three weeks.');
    expect(paper.text).toContain('Their rent of $400 a day waits until it is settled.');
    expect(paper.find('button')?.text).toContain('Go there now');
    expect(host.toast).not.toHaveBeenCalled();
    // the open jobs' note after a run would speak of another mission: it goes
    expect(host.asideOff).toHaveBeenCalled();
    expect(g.job).not.toBeNull();
    expect(g.bell).toBeNull();
    // the tenant waits a step out from the door, towards the street, clear of the wall
    const w = (g as unknown as { waiting: { people: unknown[]; at: { lat: number; lon: number } } | null }).waiting;
    expect(w?.people.length).toBe(1);
    expect(w?.at.lon).toBeCloseTo(-200);
    expect(w?.at.lat).toBeCloseTo(17.5);
  });

  it('no ring during a run of three: it rings once the run is over (the owner, having played it)', async () => {
    const { g, ui, btn, sounds, look, shown } = await setup();
    g.newRun();
    // their dispute begins during the run, and they ring
    ui.ring('tenants', flat);
    look();
    // but nothing shows while the run is on: no chime, no bell, nobody at the door
    expect(sounds).toEqual([]);
    expect(btn.hidden).toBe(true);
    expect(shown()).toEqual([]);
    expect((g as unknown as { waiting: unknown }).waiting).toBeNull();
    expect(ui.waitsHere()).toBe(true);
    // the run's last delivery is in
    g.run.over = true;
    look();
    expect(sounds).toEqual(['bell']);
    expect(btn.hidden).toBe(false);
    expect(shown()[0].dataset.who).toBe('tenants');
  });

  it('the door holds the rest (the story, a home’s news) as it rings and a little after, and from the tap until they are met; a ring left for later lets it go on', async () => {
    // one mission at a time (the owner, 6 December 2026: "the message carried already another mission")
    const { g, ui, look, inner, sounds } = await setup();
    // their ring waits for a run to end, about to sound
    g.newRun();
    ui.ring('tenants', flat);
    look();
    expect(ui.holds()).toBe(true);
    g.run.over = true;
    look();
    expect(sounds).toEqual(['bell']);
    // rung: while its paper shows, and a little after
    expect(ui.holds()).toBe(true);
    inner.playedS += 44;
    expect(ui.holds()).toBe(true);
    // left for later: the rest goes on, the bell still there
    inner.playedS += 2;
    expect(ui.holds()).toBe(false);
    expect(ui.waitsHere()).toBe(true);
    // tapped: on the way to them, until they have been met
    ui.tap();
    look();
    expect(g.bell).not.toBeNull();
    expect(ui.holds()).toBe(true);
    inner.playedS += 600;
    look();
    expect(ui.holds()).toBe(true);
  });

  it('a ring that began now chimes at once; one that waited from before chimes a few seconds into the visit, with "still waiting"', async () => {
    const { ui, host, btn, sounds, look, inner, shown } = await setup();
    // their dispute has just begun, a second into the visit
    inner.playedS = 1;
    look();
    expect(ui.waiting?.who).toBe('tenants');
    expect(sounds).toEqual(['bell']);
    expect(btn.hidden).toBe(false);
    // the page opened again: the same ring waits from before
    const again = new DoorbellUi(host);
    const later = again as unknown as { look: () => void; playedS: number };
    later.playedS = 1;
    btn.hidden = true;
    later.look();
    expect(btn.hidden).toBe(true);
    later.playedS = 9;
    later.look();
    expect(btn.hidden).toBe(false);
    expect(shown().at(-1)!.text).toContain("We're still waiting to talk to you.");
  });

  it('tapped, on the bell or on their paper: the package is put down and the arrow is tied to them at once', async () => {
    const { g, ui, host, btn, look, shown, onBoard } = await setup();
    onBoard();
    look();
    // the button on their paper is the bell too
    const paper = shown()[0];
    paper.find('button')!.click();
    expect(paper.removed).toBe(true);
    expect(g.job).toBeNull();
    expect(g.bell).toEqual(stand);
    expect(g.hud().target?.kind).toBe('bell');
    expect(host.runOver).toHaveBeenCalled();
    look();
    expect(btn.classes.has('on')).toBe(true);
    expect(ui.taskLine(' · 200 m')).toBe('Your tenants at the door · 200 m');
  });

  it('something else begun since puts the arrow down: the bell waits again, untapped', async () => {
    const { g, ui, btn, look } = await setup();
    look();
    ui.tap();
    look();
    g.newRun();
    look();
    // during the run, nothing
    expect(btn.hidden).toBe(true);
    expect(ui.waiting?.answered).toBeFalsy();
    expect(g.bell).toBeNull();
    // after it, the bell again, untapped
    g.run.over = true;
    look();
    expect(btn.hidden).toBe(false);
    expect(btn.classes.has('on')).toBe(false);
  });

  it('at the door: their words on their own paper while the game waits, then their card; put off, they ring again tomorrow', async () => {
    const { g, ui, host, homes, btn, look, shown } = await setup();
    look();
    ui.tap();
    // on foot, by them at the door
    g.me.x = -202;
    g.me.y = 18;
    look();
    // while they speak and their card is up, the arrow stays on them
    expect(g.bell).toEqual(stand);
    const paper = shown().at(-1)!;
    expect(paper.dataset.who).toBe('tenants');
    expect(paper.text).toContain('Thanks for coming. I need to talk to you.');
    expect(host.cover).toHaveBeenCalledWith(true);
    expect(homes.closePanel).toHaveBeenCalled();
    expect(homes.talkAt).not.toHaveBeenCalled();
    vi.advanceTimersByTime(2500);
    expect(host.cover).toHaveBeenLastCalledWith(false);
    expect(homes.talkAt).toHaveBeenCalledWith(expect.objectContaining({ id: 'w2' }));
    // "Not now": they still wait, the bell is quiet today, and the arrow is let go
    expect(ui.waiting?.met).toBe(TODAY);
    look();
    expect(btn.hidden).toBe(true);
    expect(g.bell).toBeNull();
    // standing on at the door: no second card until the player has left and come back
    look();
    expect(homes.talkAt).toHaveBeenCalledTimes(1);
  });

  it('the friends ring for a party, from chapter 6: their text, met at the door without a tap, the party’s card; either way they go home', async () => {
    const { g, ui, party, look, inner, shown, answered } = await setup({ talking: false });
    // not before a delivery on this visit, and a while into it
    look();
    expect(ui.waiting).toBeNull();
    g.delivered += 1;
    inner.playedS = 200;
    look();
    expect(ui.waiting?.who).toBe('friends');
    const ring = shown()[0];
    expect(ring.dataset.who).toBe('friends');
    expect(ring.text).toContain('Nicole');
    expect(ring.text).toContain("Surprise! We're outside your flat on Lindenstraße, for the housewarming.");
    expect((g as unknown as { waiting: { people: unknown[] } | null }).waiting?.people.length).toBe(3);
    // driven home without tapping: the same meeting, in the car stopped on the street by the door
    g.seat(g.place('sedan', -190, 0, 0));
    look();
    const met = shown().at(-1)!;
    expect(met.dataset.who).toBe('friends');
    expect(met.text).toContain('There you are! Nobody got the food for the housewarming.');
    vi.advanceTimersByTime(2500);
    expect(party.offer).toHaveBeenCalled();
    answered()!(false);
    expect(ui.waiting).toBeNull();
    expect((g as unknown as { waiting: unknown }).waiting).toBeNull();
    // and not again today
    look();
    expect(ui.waiting).toBeNull();
  });

  it('in a preview, ?try=bell rings the friends a few seconds into play, whatever the rules say; ?try=tenants begins a dispute', async () => {
    const friends = await setup({ talking: false, tried: 'friends' });
    friends.inner.playedS = 1;
    friends.look();
    expect(friends.ui.waiting).toBeNull();
    // a few seconds in: no delivery made, the day's party not asked about, still they ring
    friends.inner.playedS = 9;
    friends.look();
    expect(friends.ui.waiting?.who).toBe('friends');
    expect(friends.sounds).toContain('bell');
    const tenants = await setup({ talking: false, tried: 'tenants' });
    tenants.inner.playedS = 9;
    tenants.look();
    expect(tenants.homes.tryDispute).toHaveBeenCalledWith(expect.objectContaining({ id: 'w2' }));
    expect(tenants.ui.waiting?.who).toBe('tenants');
  });

  it('a car won and on its way home is not left behind for the bell', async () => {
    const { g, ui, host, look } = await setup();
    look();
    g.job = { gem: { what: 'near', need: 5, got: 5, back: true } } as never;
    ui.tap();
    expect(g.bell).toBeNull();
    expect(host.toast.mock.calls.at(-1)![0]).toBe('First bring the car you won home to your garage. Then the door.');
  });

  it('once their dispute has moved on, nobody waits at the door', async () => {
    const { g, ui, look, stopTalking } = await setup();
    look();
    ui.tap();
    stopTalking();
    look();
    expect(ui.waiting).toBeNull();
    expect(g.bell).toBeNull();
    expect((g as unknown as { waiting: unknown }).waiting).toBeNull();
  });
});
