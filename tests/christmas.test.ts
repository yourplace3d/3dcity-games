import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Group } from 'three';
import {
  christmasOn,
  familyLot,
  familyLots,
  FAMILY_FAR,
  FAMILY_NEAR,
  GIFTS,
  LAST_DAY,
  MAX_WAY,
  MIN_WAY,
  O_TANNENBAUM,
  plainLegs,
  planGifts,
  readXmas,
  standing,
  treeNear,
  treeKept,
  treeSpot,
  treeUntil,
  TREE_REACH,
  TREE_FAR_M,
  TREE_OFF_WALL,
  TREES_KEPT,
  withTree,
  type XmasSquare,
} from '../src/game/christmas';
import { RoadNet } from '../src/game/roads';
import type { CargoPlace } from '../src/game/cargo';
import { Game, RUN_BANDS, type GameEvent } from '../src/game/game';
import { Car } from '../src/game/cars';
import { World } from '../src/game/world';
import { packChallenge, readChallenge } from '../src/challenge';
import { inviteLink, readInvite, wantsMaker } from '../src/game/invite';
import { en } from '../src/lang/en';
import { earnedIn } from '../src/trophies';
import { de } from '../src/lang/de';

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

describe('when it is Christmas', () => {
  it('1 to 26 December, by the player’s clock', () => {
    expect(christmasOn(new Date(2026, 11, 1))).toBe(true);
    expect(christmasOn(new Date(2026, 11, 8))).toBe(true);
    expect(christmasOn(new Date(2026, 11, 26, 23, 59))).toBe(true);
    expect(christmasOn(new Date(2026, 11, 27))).toBe(false);
    expect(christmasOn(new Date(2026, 10, 30))).toBe(false);
    expect(christmasOn(new Date(2027, 0, 2))).toBe(false);
  });

  it('turned on or off in the link, whatever the day', () => {
    expect(christmasOn(new Date(2027, 6, 1), ['christmas'])).toBe(true);
    expect(christmasOn(new Date(2026, 11, 8), ['nochristmas'])).toBe(false);
    expect(christmasOn(new Date(2026, 11, 8), ['radio', 'christmas'])).toBe(true);
  });

  it('a tree stands until the 6 January to come', () => {
    expect(treeUntil(new Date(2026, 11, 8))).toBe('2027-01-06');
    expect(treeUntil(new Date(2026, 11, 26))).toBe('2027-01-06');
    expect(treeUntil(new Date(2027, 0, 3))).toBe('2027-01-06');
    expect(treeUntil(new Date(2027, 0, 7))).toBe('2028-01-06');
  });

  it('a tree brought after 6 January is not kept: it would stand lit until the next January', () => {
    // a friend's Christmas run from a link plays on any day: its tree, brought on 1 March, stood all year
    const march = withTree({ trees: [] }, { lat: 49.45, lon: 11.07, until: treeUntil(new Date(2027, 2, 1)) });
    expect(standing(march, '2027-08-01').length).toBe(1);
    expect(treeKept(new Date(2027, 2, 1))).toBe(false);
    expect(treeKept(new Date(2027, 0, 7))).toBe(false);
    expect(treeKept(new Date(2026, 10, 30))).toBe(false);
    // from 1 December to 6 January it is, and in the link's trial on any day
    expect(treeKept(new Date(2026, 11, 1))).toBe(true);
    expect(treeKept(new Date(2026, 11, 31))).toBe(true);
    expect(treeKept(new Date(2027, 0, 6))).toBe(true);
    expect(treeKept(new Date(2027, 6, 1), ['christmas'])).toBe(true);
  });
});

/** a grid of streets 300 m apart, from -600 to 600 each way, every stretch from crossing to crossing */
function grid(): RoadNet {
  const lines = [];
  for (const c of [-600, -300, 0, 300, 600]) {
    for (let a = -600; a < 600; a += 300) {
      lines.push({ kind: 'minor' as const, pts: [[a, c], [a + 300, c]] as Array<[number, number]>, widthM: 6, bridge: false });
      lines.push({ kind: 'minor' as const, pts: [[c, a], [c, a + 300]] as Array<[number, number]>, widthM: 6, bridge: false });
    }
  }
  return new RoadNet(lines, 750);
}

function square(places: CargoPlace[] = []): XmasSquare {
  return { half: 750, roads: grid(), places, free: () => true };
}

const door: [number, number] = [0, 0];
const crow = (a: [number, number], b: [number, number]) => Math.hypot(a[0] - b[0], a[1] - b[1]);

describe('where each is fetched', () => {
  it('the tree, the presents and Santa’s sled, each as far from the home as a run’s delivery of its number', () => {
    const sq = square();
    for (let k = 0; k < 10; k++) {
      const legs = planGifts(sq, door, [120, 0], RUN_BANDS);
      expect(legs?.map((l) => l.gift)).toEqual([...GIFTS]);
      legs!.forEach((l, i) => {
        const [near, far] = RUN_BANDS[i];
        expect(crow(l.at, door)).toBeGreaterThanOrEqual(near - 1);
        expect(crow(l.at, door)).toBeLessThanOrEqual(far + 1);
        const way = sq.roads.route(sq.roads.field(door[0], door[1])!, l.at[0], l.at[1])!.metres;
        expect(way).toBeGreaterThanOrEqual(MIN_WAY);
        expect(way).toBeLessThanOrEqual(MAX_WAY);
        // a street there: no place of the kind on this map
        expect(l.from).toBeNull();
      });
      // never two rings of the run on top of each other
      for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) expect(crow(legs![i].at, legs![j].at)).toBeGreaterThanOrEqual(80);
    }
  });

  it('from a place of its kind where the map has one at that distance: the tree from the florist, the sled from the post office', () => {
    const places: CargoPlace[] = [
      { kind: 'florist', x: 300, y: 110 },
      { kind: 'hardware', x: -300, y: 120 },
      { kind: 'books', x: 0, y: -520 },
      { kind: 'post', x: -590, y: 300 },
      // a florist too far for the tree
      { kind: 'florist', x: 600, y: 600 },
    ];
    const legs = planGifts(square(places), door, [250, 50], RUN_BANDS)!;
    expect(legs[0]).toMatchObject({ gift: 'tree', from: 'florist' });
    expect(crow(legs[0].at, [300, 110])).toBeLessThan(45);
    expect(legs[1]).toMatchObject({ gift: 'gifts', from: 'books' });
    expect(legs[2]).toMatchObject({ gift: 'sled', from: 'post' });
  });

  it('the tree’s place is the one nearest the player', () => {
    const places: CargoPlace[] = [
      { kind: 'florist', x: 300, y: 110 },
      { kind: 'florist', x: -300, y: 110 },
    ];
    expect(planGifts(square(places), door, [-280, 0], RUN_BANDS)![0].at[0]).toBeLessThan(0);
    expect(planGifts(square(places), door, [280, 0], RUN_BANDS)![0].at[0]).toBeGreaterThan(0);
  });

  it('a florist out of the player’s reach is passed over: the tree from a street nearer them, so the run begins where they are', () => {
    // the only florist lies across the home from the player, 700 m off: as far from the door as a first delivery goes
    const florist: [number, number] = [300, 110];
    const me: [number, number] = [-400, 0];
    expect(crow(florist, me)).toBeGreaterThan(TREE_REACH);
    // the same streets tried each time
    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const legs = planGifts(square([{ kind: 'florist', x: florist[0], y: florist[1] }]), door, me, RUN_BANDS, rnd)!;
    expect(legs[0]).toMatchObject({ gift: 'tree', from: null });
    expect(crow(legs[0].at, me)).toBeLessThan(TREE_REACH);
    // within reach it is the florist's, as before
    expect(planGifts(square([{ kind: 'florist', x: florist[0], y: florist[1] }]), door, [250, 50], RUN_BANDS)![0]).toMatchObject({ from: 'florist' });
    // and only the tree's place is held to it: the sled comes from the post office, however far from the player
    const far = planGifts(square([{ kind: 'post', x: 590, y: 300 }]), door, me, RUN_BANDS, rnd)!;
    expect(far[2]).toMatchObject({ gift: 'sled', from: 'post' });
  });

  it('the presents and the sled from other sides of the home, where they can', () => {
    const places: CargoPlace[] = [
      { kind: 'florist', x: 300, y: 110 },
      // a bookshop on the same side as the florist, and one across the home
      { kind: 'books', x: 560, y: 0 },
      { kind: 'books', x: -560, y: 0 },
    ];
    const legs = planGifts(square(places), door, [250, 0], RUN_BANDS)!;
    expect(legs[1].at[0]).toBeLessThan(0);
  });

  it('with the tree on the player’s car, only the presents and the sled, from other sides than the player', () => {
    const places: CargoPlace[] = [
      // a bookshop on the player's side of the home, and one across it
      { kind: 'books', x: 400, y: 0 },
      { kind: 'books', x: -400, y: 0 },
    ];
    const legs = planGifts(square(places), door, [380, 0], RUN_BANDS, Math.random, ['gifts', 'sled'])!;
    expect(legs.map((l) => l.gift)).toEqual(['gifts', 'sled']);
    expect(legs[0]).toMatchObject({ from: 'books' });
    expect(legs[0].at[0]).toBeLessThan(0);
    legs.forEach((l, i) => {
      const [near, far] = RUN_BANDS[i + 1];
      expect(crow(l.at, door)).toBeGreaterThanOrEqual(near * 0.8 - 1);
      expect(crow(l.at, door)).toBeLessThanOrEqual(far * 1.2 + 1);
    });
  });

  it('none where no road leads to the home', () => {
    const sq = square();
    expect(planGifts(sq, [5000, 5000], [0, 0], RUN_BANDS)).toBeNull();
  });
});

describe('a family’s home, where the player has none here', () => {
  const lot = (x: number, y: number, kind: 'flats' | 'house', street = 'Lindenstraße') => ({ x, y, kind, street });

  it('a house near the player, else a building of flats', () => {
    const houses = [lot(300, 0, 'house'), lot(0, 320, 'flats')];
    for (let k = 0; k < 20; k++) expect(familyLot(houses, [0, 0], 750)).toBe(houses[0]);
    expect(familyLot([lot(0, 320, 'flats')], [0, 0], 750)?.kind).toBe('flats');
  });

  it('a few to try, best first: the first four by chance, so it is not the same family each time', () => {
    const many = [100, 260, 300, 340, 380, 400, 420, 460, 500, 540, 560].map((d, i) => lot(d, i, 'house'));
    const tries = familyLots(many, [0, 0], 750);
    expect(tries.length).toBe(8);
    // never one too near or too far; those nearest the middle (400 m) among the first
    expect(tries.every((l) => l.x >= FAMILY_NEAR && l.x <= FAMILY_FAR)).toBe(true);
    expect(new Set(tries.slice(0, 4).map((l) => l.x))).toEqual(new Set([380, 400, 420, 340]));
    // and in another order now and then
    const orders = new Set(Array.from({ length: 30 }, () => familyLots(many, [0, 0], 750).slice(0, 4).map((l) => l.x).join()));
    expect(orders.size).toBeGreaterThan(1);
  });

  it('none too near or too far, nor at the edge of the part of town', () => {
    expect(familyLot([lot(FAMILY_NEAR - 20, 0, 'house'), lot(FAMILY_FAR + 20, 0, 'house')], [0, 0], 750)).toBeNull();
    expect(familyLot([lot(720, 0, 'house')], [400, 0], 750)).toBeNull();
  });
});

describe('where the tree stands at a home', () => {
  it('a step out from the wall, towards the street', () => {
    const [x, y] = treeSpot([0, 10], [0, 0]);
    expect(x).toBeCloseTo(0);
    expect(y).toBeCloseTo(10 - TREE_OFF_WALL);
  });

  it('never further than halfway to the street', () => {
    expect(treeSpot([0, 2], [0, 0])[1]).toBeCloseTo(1);
    expect(treeSpot([3, 3], [3, 3])).toEqual([3, 3]);
  });
});

describe('a spot with room for the tree', () => {
  // a wall along y = 10, the door at (0, 9.6); the street's middle at y = 0, cars on it within 4 m of that
  const room = (_x: number, y: number) => y < 10 - 1.3;
  const offStreet = (_x: number, y: number) => y > 4;

  it('the nearest to the door with room, off the street, on the street’s side', () => {
    const [x, y] = treeNear([0, 9.6], [0, 0], room, offStreet);
    expect(y).toBeGreaterThan(4);
    expect(y).toBeLessThan(10 - 1.3);
    expect(Math.hypot(x, y - 9.6)).toBeLessThanOrEqual(3);
  });

  it('along the houses where a lane has no room at the door, never across the street', () => {
    // a lane of houses: no room anywhere but a gap 9 m along, and room across the street that is never taken
    const lane = (x: number, y: number) => (y < 8.7 && y > 4 && x > 7 && x < 11) || y < -6;
    const [x, y] = treeNear([0, 9.6], [0, 0], lane, offStreet);
    expect(x).toBeGreaterThan(7);
    expect(y).toBeGreaterThan(4);
  });

  it('further along a lane of houses, a courtyard 25 m off, rather than in the lane at the door', () => {
    // the houses right on the lane: no room off the street but a courtyard 24 to 27 m along
    const court = (x: number, y: number) => y < 8.7 && y > 4 && x > 24 && x < 27;
    const [x, y] = treeNear([0, 9.6], [0, 0], court, offStreet);
    expect(x).toBeGreaterThan(24);
    expect(x).toBeLessThan(27);
    expect(y).toBeGreaterThan(4);
    expect(TREE_FAR_M).toBeGreaterThanOrEqual(27);
  });

  it('in front of the door, a step out, where there is no room near it', () => {
    expect(treeNear([0, 9.6], [0, 0], () => false, () => true)).toEqual(treeSpot([0, 9.6], [0, 0]));
  });
});

describe('the trees kept', () => {
  const at = (lat: number, lon: number, until = '2027-01-06') => ({ lat, lon, until });

  it('one to a spot, the newest; the newest twelve kept', () => {
    let s = readXmas(null);
    s = withTree(s, at(52.5, 13.4));
    // 10 m off: the same spot
    s = withTree(s, at(52.50009, 13.4, '2028-01-06'));
    expect(s.trees).toEqual([at(52.50009, 13.4, '2028-01-06')]);
    for (let i = 0; i < 20; i++) s = withTree(s, at(52.5 + i * 0.001, 13.5));
    expect(s.trees.length).toBe(TREES_KEPT);
    expect(s.trees[TREES_KEPT - 1]).toEqual(at(52.519, 13.5));
  });

  it('standing until their day, and gone after it', () => {
    const s = { trees: [at(1, 1, '2027-01-06'), at(2, 2, '2026-01-06')] };
    expect(standing(s, '2026-12-08')).toEqual([at(1, 1)]);
    expect(standing(s, '2027-01-06')).toEqual([at(1, 1)]);
    expect(standing(s, '2027-01-07')).toEqual([]);
  });

  it('anything odd in what is kept is left out', () => {
    expect(readXmas('not json').trees).toEqual([]);
    expect(readXmas(JSON.stringify({ trees: [at(1, 1), { lat: 'x', lon: 1, until: '2027-01-06' }, { lat: 1, lon: 1, until: 'soon' }, null] })).trees).toEqual([at(1, 1)]);
  });
});

describe('O Tannenbaum on the car radio', () => {
  it('its notes fill its beats, bar by bar in 3/4 after one beat of pick-up', () => {
    const total = O_TANNENBAUM.notes.reduce((n, [, b]) => n + b, 0);
    expect(total).toBe(O_TANNENBAUM.beats);
    expect((O_TANNENBAUM.beats - 1) % 3).toBe(0);
  });

  it('its chords in order, within the tune', () => {
    const at = O_TANNENBAUM.chords.map(([, b]) => b);
    expect([...at].sort((a, b) => a - b)).toEqual(at);
    expect(at[0]).toBe(1);
    expect(at[at.length - 1]).toBeLessThan(O_TANNENBAUM.beats);
  });
});

describe('a Christmas run in a link', () => {
  const course = {
    start: { lat: 52.52, lon: 13.4 },
    legs: [
      { from: { lat: 52.521, lon: 13.401 }, to: { lat: 52.523, lon: 13.405 }, kind: 'plain' as const, gift: 'tree' as const },
      { from: { lat: 52.519, lon: 13.398 }, to: { lat: 52.523, lon: 13.405 }, kind: 'plain' as const, gift: 'gifts' as const },
      { from: { lat: 52.526, lon: 13.41 }, to: { lat: 52.523, lon: 13.405 }, kind: 'plain' as const, gift: 'sled' as const },
    ],
  };

  it('keeps what each leg is', () => {
    const back = readChallenge(packChallenge({ name: 'Mia', score: 700, seconds: 200, place: 'Berlin', course }));
    expect(back?.course.legs.map((l) => l.gift)).toEqual(['tree', 'gifts', 'sled']);
    expect(back?.course.legs.every((l) => l.kind === 'plain')).toBe(true);
  });

  it('a plain run stays one', () => {
    const plain = { ...course, legs: course.legs.map(({ from, to }) => ({ from, to, kind: 'rush' as const })) };
    const back = readChallenge(packChallenge({ name: '', score: 1, seconds: 1, place: '', course: plain }));
    expect(back?.course.legs.every((l) => l.gift === undefined && l.kind === 'rush')).toBe(true);
  });

  it('out of season its legs are plain deliveries, from the same places to the same', () => {
    const legs = plainLegs(course.legs);
    expect(legs).toEqual(course.legs.map(({ from, to }) => ({ from, to, kind: 'plain' })));
    expect(legs.some((l) => 'gift' in l)).toBe(false);
    // the run as it was sent is left as it is
    expect(course.legs.map((l) => l.gift)).toEqual(['tree', 'gifts', 'sled']);
  });
});

describe('a Christmas wish in a link', () => {
  it('whom it is for, who sends it, and whether the place in it is their own home', () => {
    const link = inviteLink('https://example.test/3da/', { kind: 'xmas', name: 'Anna', from: 'Adam', plan: '', home: true }, { lat: 52.52, lon: 13.4 });
    expect(link).toBe('https://example.test/3da/?xmas=Anna&from=Adam&home=1#52.52000,13.40000');
    expect(readInvite(new URL(link).searchParams)).toEqual({ kind: 'xmas', name: 'Anna', from: 'Adam', plan: '', home: true });
    const here = inviteLink('https://example.test/3da/', { kind: 'xmas', name: '', from: '', plan: '' }, { lat: 1, lon: 2 });
    expect(readInvite(new URL(here).searchParams)).toEqual({ kind: 'xmas', name: '', from: '', plan: '' });
  });

  it('its card by its own link, the birthday’s as before', () => {
    expect(wantsMaker(new URLSearchParams('wish=christmas'))).toBe('xmas');
    expect(wantsMaker(new URLSearchParams('wish=Weihnachten'))).toBe('xmas');
    expect(wantsMaker(new URLSearchParams('wish=birthday'))).toBe('bday');
    expect(wantsMaker(new URLSearchParams('wish'))).toBe('bday');
  });
});

describe('the words, in both languages', () => {
  it('for each load, on board and brought home', () => {
    for (const T of [en, de]) {
      for (const g of GIFTS) {
        expect(T.giftName[g]).toBeTruthy();
        expect(T.xmasOnBoard(g, T.xmasMine('flat', 'Lindenstraße'))).toContain('Lindenstraße');
        expect(T.xmasOnBoard(g, '')).toBeTruthy();
        expect(T.xmasDelivered(g)).toBeTruthy();
      }
    }
    expect(de.giftName.sled).toBe('Schlitten');
    expect(en.giftName.sled).toBe('Santa’s sled');
    expect(de.xmasOnBoard('tree', de.xmasMine('flat', 'Lindenstraße'))).toBe('Der Baum ist auf dem Dach: Bring ihn zu deiner Wohnung in der Lindenstraße');
    expect(de.xmasOnBoard('gifts', de.xmasFamily('Kaiserdamm'))).toBe('Die Geschenke sind an Bord, das größte auf dem Dach: Bring sie zu einer Familie am Kaiserdamm');
    expect(en.xmasOnBoard('sled', en.xmasFamily(''))).toBe('Santa’s sled, found! Your car is in it now: drive it to a family round the corner');
    expect(de.xmasOnBoard('sled', de.xmasMine('house', 'Lindenstraße'))).toBe('Der Schlitten des Weihnachtsmanns, gefunden! Dein Auto sitzt jetzt darin: Fahr ihn zu deinem Haus in der Lindenstraße');
    expect(en.xmasArrive(en.xmasYours(), true)).toBe('Christmas: the tree is on your car. Bring it to your home');
    expect(de.xmasArrive(de.xmasYours(), true)).toBe('Weihnachten: Der Baum ist auf deinem Auto. Bring ihn zu dir nach Hause');
    expect(en.xmasInviteArrive('Anna', 'Adam')).toBe('Merry Christmas, Anna! Adam sent you a tree: it’s on the car beside you');
    expect(de.xmasInviteArrive('', '')).toBe('Frohe Weihnachten! Ein Baum für dich: Er ist auf dem Auto neben dir');
  });

  it('for a wish whose run cannot begin: the greeting, and why no tree is on a car', () => {
    // opened out of season
    expect(en.xmasInviteLate('Anna', 'Adam', true)).toBe('Merry Christmas, Anna! Adam sent you a tree: it waited until 26 December');
    expect(de.xmasInviteLate('Anna', 'Adam', true)).toBe('Frohe Weihnachten, Anna! Adam hat dir einen Baum geschickt: Er hat bis zum 26. Dezember gewartet');
    expect(en.xmasInviteLate('', '', true)).toBe('Merry Christmas! A tree for you: it waited until 26 December');
    expect(de.xmasInviteLate('', '', true)).toBe('Frohe Weihnachten! Ein Baum für dich: Er hat bis zum 26. Dezember gewartet');
    // at Christmas, where no run can be laid out to a home
    expect(en.xmasInviteLate('Anna', '', false)).toBe('Merry Christmas, Anna! A tree for you, but there is no home near here to bring it to');
    expect(de.xmasInviteLate('', 'Adam', false)).toBe('Frohe Weihnachten! Adam hat dir einen Baum geschickt, aber hier in der Nähe ist kein Zuhause für ihn');
    // the day in the words is the runs' last, and neither says a tree is on a car
    for (const T of [en, de]) {
      expect(T.xmasInviteLate('Anna', 'Adam', true)).toContain(String(LAST_DAY));
      for (const over of [true, false]) expect(T.xmasInviteLate('Anna', 'Adam', over)).not.toMatch(/beside you|neben dir/);
    }
  });
});

describe('a Christmas run in the game', () => {
  beforeEach(() => {
    vi.stubGlobal('navigator', { webdriver: true });
    vi.stubGlobal('location', { search: '' });
    vi.stubGlobal('devicePixelRatio', 1);
    vi.stubGlobal('ResizeObserver', class { observe() {} });
  });
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  /** one frame of the Christmas drawing, and the load as it is carried */
  const draw = (g: Game, dt = 0.016) => (g as unknown as { drawTrees: (dt: number) => void }).drawTrees(dt);
  const load = (g: Game) => (g as unknown as { load: { gift: string; mesh: Group } | null }).load;

  async function playing() {
    const w = {
      half: 750,
      model: { group: new Group() },
      roads: new RoadNet([{ kind: 'minor', pts: [[-700, 0], [700, 0]], widthM: 6, bridge: false }], 750),
      proj: { toLocal: (lon: number, lat: number): [number, number] => [lon, lat], toLngLat: (x: number, y: number) => ({ lon: x, lat: y }) },
      free: () => true,
      groundY: () => 0,
      needsRecentre: () => null,
      dispose: vi.fn(),
      sights: [],
      services: [],
    } as unknown as World;
    vi.spyOn(World, 'load').mockResolvedValue(w);
    const g = new Game({ clientWidth: 800, clientHeight: 600 } as HTMLCanvasElement, false);
    (g as unknown as { parkCars: () => void }).parkCars = vi.fn();
    await g.start({ lon: 0, lat: 0 });
    g.car = null;
    g.me.x = 0;
    g.me.y = 0;
    const jobs = (dt = 0.016) => (g as unknown as { jobs: (dt: number) => void }).jobs.call(g, dt);
    const pickups = () => (g as unknown as { pickups: Array<{ at: { lon: number; lat: number } }> }).pickups;
    return { g, jobs, pickups };
  }

  // the home's ring at x = -300; the tree 400 m east of it, the presents 500 m, the sled 650 m
  const home = { lon: -300, lat: 0 };
  const course = {
    start: { lon: 0, lat: 0 },
    legs: [
      { from: { lon: 100, lat: 0 }, to: home, kind: 'plain' as const, gift: 'tree' as const },
      { from: { lon: 200, lat: 0 }, to: home, kind: 'plain' as const, gift: 'gifts' as const },
      { from: { lon: 350, lat: 0 }, to: home, kind: 'plain' as const, gift: 'sled' as const },
    ],
  };

  it('one ring at a time, where the tree waits; on board, it is the tree, and it rides on the roof', async () => {
    const { g, jobs, pickups } = await playing();
    const said: string[] = [];
    g.onToast = (t) => said.push(t);
    g.newRun(course, { where: 'your flat on Lindenstraße' });
    expect(g.xmas).toEqual({ where: 'your flat on Lindenstraße' });
    jobs();
    expect(pickups().map((m) => m.at)).toEqual([{ lon: 100, lat: 0 }]);
    g.me.x = 100;
    jobs();
    expect(g.job?.gift).toBe('tree');
    expect(g.hud().job?.cargo).toBe('Christmas tree');
    expect(said.at(-1)).toBe('The tree is on the roof: bring it to your flat on Lindenstraße');
    // the tree is drawn with whoever carries it: on foot, on the shoulder
    draw(g);
    expect(load(g)?.gift).toBe('tree');
    expect(load(g)?.mesh.parent).toBe(g.me.mesh);
  });

  it('each load on the car it rides in: the tree, a present on the roof, the car in Santa’s sleigh with its reindeer', async () => {
    const { g, jobs } = await playing();
    g.newRun(course, { where: '' });
    const car = new Car('sedan', '#c8362e');
    for (const [i, gift] of (['tree', 'gifts', 'sled'] as const).entries()) {
      g.car = null;
      g.me.x = course.legs[i].from.lon;
      jobs();
      jobs();
      expect(g.job?.gift).toBe(gift);
      // into the car: the load goes with it
      g.car = car;
      draw(g);
      expect(load(g)?.gift).toBe(gift);
      expect(load(g)?.mesh.parent).toBe(car.mesh);
      if (gift === 'sled') {
        // two reindeer, four legs each, still while the car stands and trotting as it goes
        const legs = (load(g)!.mesh.userData.deer as { legs: Group[] }).legs;
        expect(legs.length).toBe(8);
        expect(legs[0].rotation.z).toBe(0);
        car.vx = 10;
        car.vy = 0;
        draw(g, 0.1);
        expect(Math.abs(legs[0].rotation.z) + Math.abs(legs[1].rotation.z)).toBeGreaterThan(0);
      }
      // brought home: the load is off the car
      g.car = null;
      g.me.x = home.lon;
      jobs();
      draw(g);
      expect(load(g)).toBeNull();
      expect(car.mesh.children.some((c) => c.userData.deer)).toBe(false);
    }
  });

  it('the tree on the car the player starts beside: seen on it, and on board as they get in', async () => {
    const { g, jobs, pickups } = await playing();
    const car = new Car('sedan', '#2f6fb5');
    Object.assign(car, { x: 100, y: 0, driver: 'none' });
    g.cars.push(car);
    g.me.x = 97;
    g.newRun(course, { where: 'a family on Wespennest' });
    expect(g.xmas).toEqual({ where: 'a family on Wespennest', onCar: true });
    // on foot beside it: nothing on board, the tree on the car's roof, the arrow to the car
    jobs();
    jobs();
    expect(g.job).toBeNull();
    draw(g);
    expect(load(g)?.gift).toBe('tree');
    expect(load(g)?.mesh.parent).toBe(car.mesh);
    expect(pickups().map((m) => m.at)).toEqual([{ lon: 100, lat: 0 }]);
    // in it: on board, the clock running, and the tree still on the same roof
    g.car = car;
    jobs();
    expect(g.job?.gift).toBe('tree');
    draw(g);
    expect(load(g)?.mesh.parent).toBe(car.mesh);
    // the car gone before anyone got in: the tree waits in a ring where it stood
    const { g: g2, jobs: jobs2, pickups: pickups2 } = await playing();
    const gone = new Car('sedan');
    Object.assign(gone, { x: 100, y: 0, driver: 'none' });
    g2.cars.push(gone);
    g2.newRun(course, { where: '' });
    jobs2();
    gone.gone = true;
    jobs2();
    jobs2();
    expect(pickups2().map((m) => m.at)).toEqual([{ lon: 100, lat: 0 }]);
    g2.me.x = 100;
    jobs2();
    expect(g2.job?.gift).toBe('tree');
  });

  it('the clock of a tree taken by getting in waits until the car first moves', async () => {
    const { g, jobs } = await playing();
    const car = new Car('sedan', '#2f6fb5');
    Object.assign(car, { x: 100, y: 0, driver: 'none' });
    g.cars.push(car);
    g.me.x = 97;
    g.newRun(course, { where: 'a family' });
    jobs();
    g.car = car;
    jobs();
    const clock = g.job!.left;
    expect(g.job?.wait).toBe(true);
    // sitting in it, reading how to drive: no time is lost
    for (let i = 0; i < 10; i++) jobs(1);
    expect(g.job?.left).toBe(clock);
    // rolling at walking pace is not driving off yet; faster is
    car.vx = 0.5;
    jobs(1);
    expect(g.job?.left).toBe(clock);
    car.vx = 3;
    jobs(1);
    expect(g.job?.wait).toBeUndefined();
    expect(g.job?.left).toBe(clock - 1);
    // and it does not stop again when the car does
    car.vx = 0;
    jobs(1);
    expect(g.job?.left).toBe(clock - 2);
  });

  it('a tree driven through its ring is on a clock that runs at once, as any package', async () => {
    const { g, jobs } = await playing();
    g.newRun(course, { where: '' });
    jobs();
    g.me.x = 100;
    jobs();
    const clock = g.job!.left;
    expect(g.job?.wait).toBeUndefined();
    jobs(1);
    expect(g.job?.left).toBe(clock - 1);
  });

  it('a tree that ran out of time is on no car any more: it waits in a ring where its leg began', async () => {
    const { g, jobs, pickups } = await playing();
    const said: string[] = [];
    g.onToast = (t) => said.push(t);
    const car = new Car('sedan', '#2f6fb5');
    Object.assign(car, { x: 100, y: 0, driver: 'none' });
    g.cars.push(car);
    g.me.x = 97;
    g.newRun(course, { where: 'a family' });
    jobs();
    g.car = car;
    jobs();
    expect(g.xmas?.onCar).toBe(true);
    // driven off, and the clock runs out on the way
    car.vx = 5;
    car.x = 40;
    jobs(0.1);
    g.job!.left = 0.05;
    jobs(0.1);
    expect(g.job).toBeNull();
    expect(said.at(-1)).toBe('Too late: the job is gone');
    expect(g.xmas).toEqual({ where: 'a family' });
    // the tree is fetched again where the car stood at the start
    jobs();
    expect(pickups().map((m) => m.at)).toEqual([{ lon: 100, lat: 0 }]);
    // a new run has its own tree on the car the player is in
    car.x = 100;
    g.newRun(course, { where: 'a family' });
    expect(g.xmas?.onCar).toBe(true);
    // and keeps it when the run before is put down with its tree still on board
    jobs();
    expect(g.job?.gift).toBe('tree');
    g.newRun(course, { where: 'a family' });
    expect(g.job).toBeNull();
    expect(g.xmas?.onCar).toBe(true);
  });

  it('the tree on the car standing where its leg begins, not on another parked within reach of it', async () => {
    const { g } = await playing();
    // parked cars stand 7 m apart at the least (`parkCars`): one 7.5 m off, earlier in the list
    const beside = new Car('sedan');
    Object.assign(beside, { x: 107.5, y: 0, driver: 'none' });
    const start = new Car('sedan');
    Object.assign(start, { x: 100, y: 0, driver: 'none' });
    g.cars.push(beside, start);
    g.newRun(course, { where: '' });
    draw(g);
    expect(load(g)?.mesh.parent).toBe(start.mesh);
  });

  it('the car with the tree lost before anyone got in: no longer said to be on the car beside them', async () => {
    const { g, jobs } = await playing();
    const car = new Car('sedan');
    Object.assign(car, { x: 100, y: 0, driver: 'none' });
    g.cars.push(car);
    g.newRun(course, { where: 'a family' });
    jobs();
    expect(g.xmas?.onCar).toBe(true);
    car.hp = 0;
    jobs();
    expect(g.xmas).toEqual({ where: 'a family' });
  });

  it('the next square in: the trees at homes stand in its metres at once, before a frame is drawn', async () => {
    const { g } = await playing();
    g.setTrees([{ lat: 0, lon: 50 }]);
    draw(g);
    const meshes = () => (g as unknown as { treeMeshes: Group[] }).treeMeshes;
    expect(meshes()[0].position.x).toBe(50);
    // a square 750 m east: the same tree is 700 m west of its middle
    const next = {
      half: 750,
      model: { group: new Group() },
      roads: new RoadNet([{ kind: 'minor', pts: [[-700, 0], [700, 0]], widthM: 6, bridge: false }], 750),
      proj: { toLocal: (lon: number, lat: number): [number, number] => [lon - 750, lat], toLngLat: (x: number, y: number) => ({ lon: x + 750, lat: y }) },
      free: () => true,
      groundY: () => 0,
      needsRecentre: () => null,
      dispose: vi.fn(),
      sights: [],
      services: [],
    } as unknown as World;
    (g as unknown as { swap: (w: World) => void }).swap(next);
    expect(meshes().map((m) => m.position.x)).toEqual([-700]);
  });

  it('brought home: the tree is up, it is said, and the run keeps what each leg was for a link', async () => {
    const { g, jobs } = await playing();
    const said: string[] = [];
    const heard: GameEvent[] = [];
    g.onToast = (t) => said.push(t);
    g.events.push((e) => heard.push(e));
    g.newRun(course, { where: 'your flat' });
    jobs();
    g.me.x = 100;
    jobs();
    g.me.x = -300;
    jobs();
    expect(said.at(-1)).toMatch(/^The tree is up, lit until 6 January \(1\/3\)/);
    expect(heard).toContainEqual({ kind: 'gift', gift: 'tree', at: home });
    expect(g.course.legs[0]).toMatchObject({ gift: 'tree', to: home });
    expect(g.run.done).toBe(1);
    // the next one: the presents, from their own place
    jobs();
    expect((g as unknown as { pickups: Array<{ at: unknown }> }).pickups.map((m) => m.at)).toEqual([{ lon: 200, lat: 0 }]);
  });

  it('pays and scores as any run: the same clock and pay for the same way', async () => {
    const { g, jobs } = await playing();
    g.newRun(course, { where: '' });
    jobs();
    g.me.x = 100;
    jobs();
    const xmasJob = { ...g.job! };
    const { g: g2, jobs: jobs2 } = await playing();
    g2.newRun({ ...course, legs: course.legs.map(({ from, to }) => ({ from, to, kind: 'plain' as const })) });
    jobs2();
    g2.me.x = 100;
    jobs2();
    expect(g2.job?.gift).toBeUndefined();
    expect(xmasJob.clock0).toBeCloseTo(g2.job!.clock0!);
    expect(xmasJob.pay).toBe(g2.job!.pay);
  });

  it('a friend’s Christmas run is one too, said without a home’s name; a plain run is not', async () => {
    const { g, jobs } = await playing();
    const said: string[] = [];
    g.onToast = (t) => said.push(t);
    g.newRun(course);
    expect(g.xmas).toEqual({ where: '' });
    jobs();
    g.me.x = 100;
    jobs();
    expect(said.at(-1)).toBe('The tree is on the roof: bring it to the yellow ring');
    g.newRun();
    expect(g.xmas).toBeNull();
    g.newRun(course);
    g.openPlay();
    expect(g.xmas).toBeNull();
  });

  it('a friend’s Christmas run out of season: a run of three from the same places, and nothing of Christmas in it', async () => {
    const { g, jobs, pickups } = await playing();
    const heard: GameEvent[] = [];
    g.events.push((e) => heard.push(e));
    // a car parked where the tree's car stood for the sender
    const car = new Car('sedan');
    Object.assign(car, { x: 100, y: 0, driver: 'none' });
    g.cars.push(car);
    g.newRun({ ...course, legs: plainLegs(course.legs) });
    expect(g.xmas).toBeNull();
    jobs();
    // the first package in a ring where the tree waited, and no tree on that car
    expect(pickups().map((m) => m.at)).toEqual([{ lon: 100, lat: 0 }]);
    draw(g);
    expect(load(g)).toBeNull();
    for (const leg of course.legs) {
      g.me.x = leg.from.lon;
      jobs();
      jobs();
      expect(g.job).toBeTruthy();
      expect(g.job?.gift).toBeUndefined();
      g.me.x = home.lon;
      jobs();
    }
    // the run is done, as a run of three: no load's coming home is heard, so no tree is kept and no trophy earned
    expect(g.run.over).toBe(true);
    expect(heard.some((e) => e.kind === 'run')).toBe(true);
    expect(heard.some((e) => e.kind === 'gift')).toBe(false);
    expect(heard.flatMap((e) => earnedIn(e, true, null))).not.toContain('xmas');
    // as a Christmas run it would have been
    expect(earnedIn({ kind: 'gift', gift: 'sled', at: home }, true, null)).toContain('xmas');
  });

  it('the trees at homes are put up where they stand in the square loaded, and again when it changes', async () => {
    const { g } = await playing();
    g.setTrees([{ lat: 0, lon: 50 }, { lat: 0, lon: 5000 }]);
    draw(g);
    const meshes = (g as unknown as { treeMeshes: Group[] }).treeMeshes;
    expect(meshes.length).toBe(1);
    expect(meshes[0].position.x).toBe(50);
    // not shown while a city is guessed: a tree at the player's home would give it away
    g.hideTrees = true;
    draw(g);
    expect(meshes[0].visible).toBe(false);
    g.hideTrees = false;
    draw(g);
    expect(meshes[0].visible).toBe(true);
    g.setTrees([]);
    draw(g);
    expect((g as unknown as { treeMeshes: Group[] }).treeMeshes.length).toBe(0);
  });
});
