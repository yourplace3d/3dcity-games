import { describe, expect, it } from 'vitest';
import { dayOf, findLots, packHomes, homesIn, lotKind, readHomes, rentDue, rentFor, rentPerVisit, roundPrice, upkeepShare, type Home, type LotBuilding } from '../src/game/homes';

const box = (x: number, y: number, w: number, h: number, height: number, id: string): LotBuilding => ({
  poly: { outer: [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], holes: [] },
  height,
  id,
});
const around = { areas: [], lines: [], keepClear: [], sights: [], streets: [{ name: 'Lindenstraße', pts: [[-300, 0], [300, 0]] as Array<[number, number]> }], half: 750 };

describe('homes', () => {
  it('splits buildings into flats, houses and what is not for sale', () => {
    expect(lotKind(20, 1)).toBeNull(); // a garage
    expect(lotKind(120, 2)).toEqual({ kind: 'house', units: 1 });
    expect(lotKind(2000, 1)).toBeNull(); // a hall
    expect(lotKind(300, 5)?.kind).toBe('flats');
    expect(lotKind(300, 5)?.units).toBe(17);
  });

  it('prices so that the cheapest flats cost about one run and dear spots cost more', () => {
    const b: LotBuilding[] = [];
    for (let i = 0; i < 40; i++) b.push(box(-200 + i * 12, 5, 10, 20, i % 2 ? 17 : 7, String(i)));
    const lots = findLots(b, around);
    const flats = lots.filter((l) => l.kind === 'flats').map((l) => l.price);
    expect(Math.min(...flats)).toBeGreaterThanOrEqual(600);
    expect(Math.min(...flats)).toBeLessThanOrEqual(800);
    expect(Math.max(...flats)).toBeGreaterThan(Math.min(...flats) * 2.5);
    expect(lots.every((l) => l.street === 'Lindenstraße')).toBe(true);
    // the whole building is its flats together
    for (const l of lots.filter((x) => x.kind === 'flats')) expect(l.whole).toBeGreaterThanOrEqual(l.price * l.units * 0.9);
  });

  it('keeps nothing for sale next to a sight or a school', () => {
    const lots = findLots([box(0, 10, 10, 20, 17, 'a'), box(200, 10, 10, 20, 17, 'b')], { ...around, keepClear: [[5, 20]] });
    expect(lots.map((l) => l.id)).toEqual(['b']);
  });

  it('rounds prices to two figures that matter', () => {
    expect(roundPrice(783)).toBe(780);
    expect(roundPrice(4321)).toBe(4300);
    expect(roundPrice(18420)).toBe(18000);
  });

  it('pays rent once for each day one comes back, however long one was away', () => {
    const monday = new Date(2026, 10, 16, 9).getTime();
    const h = readHomes(JSON.stringify({ v: 1, homes: [{ id: '1', lat: 0, lon: 0, kind: 'flat', paid: 700, rent: 0, street: '', place: '', at: 0 }], paidDay: dayOf(monday) }));
    expect(rentFor(700, true)).toBe(168);
    expect(h.homes[0].rent).toBe(168); // from the price, whatever was kept (an old save: the old rent)
    // one home at driving level 1 keeps 4/5 of its rent after upkeep
    expect(rentDue(h, monday + 6 * 3600 * 1000)).toBe(0); // the same day
    expect(rentDue(h, new Date(2026, 10, 17, 0, 5).getTime())).toBe(134); // just after midnight
    expect(rentDue(h, new Date(2026, 10, 30).getTime())).toBe(134); // two weeks away: still one day
  });

  it('reads what an earlier version kept', () => {
    const h = readHomes(JSON.stringify({ v: 1, homes: [], paidUntil: new Date(2026, 10, 16, 12).getTime() }));
    expect(h.paidDay).toBe('2026-11-16');
  });

  it('keeps valid old homes when other saved entries are corrupt', () => {
    const valid = { id: '7', lat: 49, lon: 11, kind: 'flat', paid: 700, street: '', place: '', at: 0 };
    const h = readHomes(JSON.stringify({ v: 1, homes: [null, {}, valid, { ...valid, paid: '700' }, { ...valid, lat: null }, { ...valid, kind: 'shed' }], paidDay: '2026-11-16' }));
    expect(h.homes).toEqual([{ ...valid, rent: 168, old: true }]);
    expect(rentDue(h, new Date(2026, 10, 17).getTime())).toBe(134);
  });

  it('skips corrupt packed homes without discarding the rest or accepting non-numeric rent', () => {
    const valid = ['7', 49, 11, 'f', 700, 0, 0, 20000];
    const h = readHomes(JSON.stringify({ v: 2, h: [null, [], valid, ['8', 49, 11, 'f', 'bad', 0, 0, 20000], ['9', 49, 11, 'invalid', 700, 0, 0, 20000]], s: ['Street'], p: ['City'], d: '2026-11-16' }));
    expect(h.homes).toHaveLength(1);
    expect(h.homes[0]).toMatchObject({ id: '7', rent: 168, street: 'Street', place: 'City' });
  });

  it('retains a packed home if the optional street and place dictionaries are missing', () => {
    const h = readHomes(JSON.stringify({ v: 2, h: [['7', 49, 11, 'f', 700, 0, 0, 20000]], d: '2026-11-16' }));
    expect(h.homes).toHaveLength(1);
    expect(h.homes[0]).toMatchObject({ id: '7', street: '', place: '' });
  });

  it('finds each home as one building: its map number nearby, or where it stood when the map has redrawn it', () => {
    const h = readHomes(JSON.stringify({ v: 1, homes: [{ id: '7', lat: 0, lon: 0, kind: 'house', paid: 1, rent: 1, street: '', place: '', at: 0 }], paidDay: '2026-11-16' }));
    const local = (lon: number, lat: number): [number, number] => [lon, lat]; // the home stands at 0,0
    // a group of buildings sharing number 7: the nearest is the home, the others are not
    const group = [{ id: '7', x: 9, y: 0 }, { id: '7', x: 3, y: 0 }, { id: '7', x: 200, y: 0 }];
    expect([...homesIn(h, group, local).keys()]).toEqual([group[1]]);
    // redrawn under a new number: the building standing where it stood
    expect([...homesIn(h, [{ id: '8', x: 1, y: 1 }, { id: '9', x: 20, y: 0 }], local).keys()]).toEqual([{ id: '8', x: 1, y: 1 }]);
    // nothing near
    expect(homesIn(h, [{ id: '7', x: 50, y: 0 }], local).size).toBe(0);
  });

  it('keeps a thousand homes short enough for an online save, and reads them back', () => {
    const homes = Array.from({ length: 1000 }, (_, i) => ({ id: String(2980179962 + i), lat: 49.45095336 + i * 1e-4, lon: 11.07809990 - i * 1e-4, kind: (['flat', 'house', 'building'] as const)[i % 3], paid: 700 + i, rent: 0, street: `Street ${i % 40}`, place: i % 2 ? 'Nuremberg' : 'Berlin', at: 1794854100829 }));
    const text = packHomes({ v: 1, homes, paidDay: '2026-11-16' });
    expect(text.length).toBeLessThan(60000);
    const back = readHomes(text);
    expect(back.paidDay).toBe('2026-11-16');
    expect(back.homes).toHaveLength(1000);
    expect(back.homes[1]).toMatchObject({ id: '2980179963', kind: 'house', paid: 701, rent: rentFor(701), street: 'Street 1', place: 'Nuremberg' });
    expect(Math.abs(back.homes[1].lat - homes[1].lat)).toBeLessThan(1e-5);
  });

  describe('the rent of 1 December', () => {
    const at = 1794854100829;
    const home = (paid: number, old = false): Home => ({ id: String(paid), lat: 49, lon: 11, kind: 'flat', paid, rent: rentFor(paid, old), ...(old ? { old: true as const } : {}), street: '', place: '', at });

    it('pays 10 % for a home bought now, and 24 % for one bought before', () => {
      expect(rentFor(700)).toBe(70);
      expect(rentFor(4700)).toBe(470);
      expect(rentFor(700, true)).toBe(168);
    });

    it('keeps the old rent for every home of a save made before it', () => {
      const h = readHomes(JSON.stringify({ v: 2, h: [['7', 49, 11, 'f', 700, 0, 0, 20000], ['8', 49, 11, 'h', 4700, 0, 0, 20000]], d: '2026-11-16' }));
      expect(h.homes.map((x) => [x.old, x.rent])).toEqual([[true, 168], [true, 1128]]);
    });

    it('keeps which homes have the old rent through a save, and new ones get the new rent', () => {
      const back = readHomes(packHomes({ v: 1, homes: [home(700, true), home(4700)], paidDay: '2026-12-01' }));
      expect(back.homes.map((x) => [x.old ?? false, x.rent])).toEqual([[true, 168], [false, 470]]);
      // and once more: nothing drifts
      expect(readHomes(packHomes(back)).homes.map((x) => x.rent)).toEqual([168, 470]);
    });

    it('takes upkeep from all homes together: each one adds less, a higher level keeps more', () => {
      expect(upkeepShare(0, 1)).toBe(1);
      expect(upkeepShare(1, 1)).toBeCloseTo(4 / 5);
      expect(upkeepShare(4, 1)).toBeCloseTo(1 / 2);
      expect(upkeepShare(4, 5)).toBeCloseTo(8 / 12);
      expect(upkeepShare(30, 5)).toBeCloseTo(8 / 38);
      // level 10 is the top, like job pay
      expect(upkeepShare(10, 25)).toBeCloseTo(13 / 23);
      expect(upkeepShare(10, 25)).toBe(upkeepShare(10, 10));
      // more homes always bring more rent, never less
      let last = 0;
      for (let n = 1; n <= 60; n++) {
        const r = rentPerVisit({ v: 1, homes: Array.from({ length: n }, () => home(4700)), paidDay: '' }, 5);
        expect(r).toBeGreaterThan(last);
        last = r;
      }
    });
  });
});

it('reserves the closest matching building for its owner regardless of save order', () => {
  const local = (lon: number, lat: number): [number, number] => [lon, lat];
  const home = { id: '7', lat: 0, lon: 0, kind: 'house' as const, paid: 700, rent: 80, street: '', place: '', at: 1 };
  const lot = { id: '7', x: 0, y: 0 };
  const save = { v: 1 as const, homes: [home], paidDay: '' };
  const twins = [{ ...lot, x: -2 }, { ...lot, x: 2 }];
  expect(homesIn(save, twins, local).size).toBe(0);
  expect(homesIn(save, twins.reverse(), local).size).toBe(0);
  for (const lon of [3, 5, 24]) {
    const other = { ...home, lon };
    for (const homes of [[other, home], [home, other]]) {
      expect(homesIn({ v: 1, homes, paidDay: '' }, [lot], local).get(lot)).toBe(home);
    }
    if (lon >= 5) expect(homesIn({ v: 1, homes: [other], paidDay: '' }, [lot], local).size).toBe(0);
  }
});
