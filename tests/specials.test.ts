import { describe, expect, it } from 'vitest';
import { Car, SPECS } from '../src/game/cars';
import { buy, buyGarage, delivered, freeSpots, giveUp, makeOf, none, park, priceOf, readGarage, sell, sellable, wonGem } from '../src/game/garage';
import { JOB_MAX } from '../src/game/services';
import { CARE_TOP, careCar, careLevel, carePay, careWay, gem, GEMS, gemOpen, isGem, isSpecial, resale, special, SPECIALS, STOP_WAY, gemClock } from '../src/game/specials';
import { en } from '../src/lang/en';
import { de } from '../src/lang/de';

const NUE: [number, number] = [49.4521, 11.0767];

describe('the car delivery: a little harder each time, up to a limit', () => {
  it('one level for each delivery done well, and no further than the top', () => {
    expect(careLevel(0)).toBe(0);
    expect(careLevel(3)).toBe(3);
    expect(careLevel(CARE_TOP + 20)).toBe(CARE_TOP);
    expect(careLevel(-2)).toBe(0);
  });

  it('the way gets longer with the level, and stays within what a town’s square holds', () => {
    for (let l = 0; l < CARE_TOP; l++) {
      expect(careWay(l + 1)[0]).toBeGreaterThan(careWay(l)[0]);
      expect(careWay(l + 1)[1]).toBeGreaterThan(careWay(l)[1]);
      expect(careWay(l)[0]).toBeLessThan(careWay(l)[1]);
    }
    expect(careWay(0)[0]).toBeGreaterThanOrEqual(400);
    // the game takes no drop-off whose way by road is 2,400 m or more
    expect(careWay(CARE_TOP)[1]).toBeLessThan(1700);
    expect(careWay(CARE_TOP + 5)).toEqual(careWay(CARE_TOP));
  });

  it('the pay grows a little, and is never more than a job pays', () => {
    expect(carePay(0)).toBe(200);
    for (let l = 0; l <= CARE_TOP + 3; l++) {
      expect(carePay(l)).toBeLessThanOrEqual(JOB_MAX);
      expect(carePay(l + 1)).toBeGreaterThanOrEqual(carePay(l));
    }
    expect(carePay(CARE_TOP)).toBe(JOB_MAX);
  });

  it('the cars come in one by one: the convertible first, all three by the fourth level', () => {
    const all = ['convertible', 'limo', 'coupe'] as const;
    expect(careCar(0, all, () => 0.99).id).toBe('convertible');
    expect(careCar(1, all, () => 0.99).id).toBe('convertible');
    expect(new Set([0, 0.5, 0.99].map((r) => careCar(2, all, () => r).id))).toEqual(new Set(['convertible', 'limo']));
    expect(new Set([0, 0.4, 0.99].map((r) => careCar(CARE_TOP, all, () => r).id))).toEqual(new Set(['convertible', 'limo', 'coupe']));
  });

  it('a car not yet delivered comes first, whatever chance says; after that, chance', () => {
    for (const r of [0, 0.5, 0.99]) {
      expect(careCar(0, [], () => r).id).toBe('convertible');
      // the limousine has come in and has not been delivered: it is the one
      expect(careCar(2, ['convertible'], () => r).id).toBe('limo');
      expect(careCar(CARE_TOP, ['convertible', 'limo'], () => r).id).toBe('coupe');
      // not before its level
      expect(careCar(1, ['convertible'], () => r).id).toBe('convertible');
      // two not yet delivered: the one that came in first
      expect(careCar(CARE_TOP, ['convertible'], () => r).id).toBe('limo');
    }
  });
});

describe('special cars', () => {
  it('each has numbers of its own, a price, and words in both languages', () => {
    expect(SPECIALS.map((s) => s.id)).toEqual(['convertible', 'limo', 'coupe']);
    for (const s of SPECIALS) {
      expect(isSpecial(s.id)).toBe(true);
      expect(s.price).toBeGreaterThan(JOB_MAX);
      // sold again, it brings less than it cost
      expect(resale(s.id)).toBeLessThan(s.price);
      expect(resale(s.id)).toBeGreaterThan(0);
      expect(en.garageCar(s.id).length).toBeGreaterThan(3);
      expect(de.garageCar(s.id).length).toBeGreaterThan(3);
      expect(en.careStart(s.id)).toMatch(/^A[n]? .*for a customer/);
      expect(de.careStart(s.id)).toMatch(/^Ein[e]? .*für einen Kunden/);
    }
    expect(isSpecial('sedan')).toBe(false);
    expect(isSpecial(undefined)).toBe(false);
    expect(en.careDone('$200', 'limo')).toBe('Handed over without a dent: +$200. The limousine is for sale at your garage now.');
    expect(en.careDone('$200', null)).toBe('Handed over without a dent: +$200.');
    expect(de.careDone('200 $', 'limo')).toBe('Ohne Delle übergeben: +200 $. Die Limousine steht jetzt in deiner Garage zum Verkauf.');
  });

  it('look like no car in traffic, and drive as their numbers say', () => {
    const body = (c: Car) => (c.mesh.children[0] as unknown as { material: { color: { getHexString: () => string } } }).material.color.getHexString();
    for (const s of SPECIALS) {
      const c = new Car(s.kind, s.colour, { top: s.top, acc: s.acc, len: s.len }, s.look);
      expect(c.look).toBe(s.look);
      expect(c.spec.top).toBe(s.top);
      expect(body(c)).toBe(s.colour.slice(1));
      // built of other boxes than the ordinary car of its kind
      expect(c.mesh.children.length).not.toBe(new Car(s.kind, s.colour).mesh.children.length);
    }
    // the limousine is longer than a car, and bumps as long as it is
    const limo = special('limo');
    const long = new Car(limo.kind, limo.colour, { top: limo.top, acc: limo.acc, len: limo.len }, limo.look);
    expect(long.spec.len).toBe(6.2);
    expect(long.a).toBeGreaterThan(new Car('sedan').a);
    expect(SPECS.sedan.len).toBe(4.3);
    // the coupé is the fastest car there is
    expect(special('coupe').top).toBeGreaterThan(Math.max(SPECS.sport.top, SPECS.police.top));
    // the convertible dents most easily
    expect(special('convertible').dent).toBe(Math.max(...SPECIALS.map((s) => s.dent)));
  });
});

describe('the garage’s part of it', () => {
  it('a delivery done well is one more, and its car is for sale from then on, once', () => {
    let g = none();
    expect(g).toMatchObject({ done: 0, shown: [] });
    g = delivered(g, 'convertible');
    g = delivered(g, 'convertible');
    g = delivered(g, 'limo');
    expect(g.done).toBe(3);
    expect(g.shown).toEqual(['convertible', 'limo']);
  });

  it('a car is bought only once it has been delivered, and takes a spot like any kept car', () => {
    // in a garage of the player's own: none is bought without one
    expect(buy(delivered(none(), 'convertible'), 'convertible', NUE[0], NUE[1], 1)).toBeNull();
    let g = buyGarage(none(), NUE[0], NUE[1], 1)!.garage;
    expect(buy(g, 'convertible', NUE[0], NUE[1], 1)).toBeNull();
    g = delivered(g, 'convertible');
    const r = buy(g, 'convertible', NUE[0], NUE[1], 5)!;
    expect(r.car).toMatchObject({ id: 1, kind: 'sedan', special: 'convertible', colour: special('convertible').colour });
    g = r.garage;
    expect(g.done).toBe(1);
    expect(freeSpots(g, NUE[0], NUE[1])).toBe(2);
    // with the three spots taken, none can be bought
    g = park(g, { kind: 'van', colour: '#e8e6df' }, NUE[0], NUE[1], 6)!.garage;
    g = park(g, { kind: 'van', colour: '#e8e6df' }, NUE[0], NUE[1], 7)!.garage;
    expect(buy(g, 'convertible', NUE[0], NUE[1], 8)).toBeNull();
    // sold again: for less than it cost, and what was delivered stays for sale
    expect(sellable(r.car)).toBe('yes');
    expect(priceOf(r.car)).toBe(resale('convertible'));
    const sold = sell(g, 1)!;
    expect(sold.price).toBe(resale('convertible'));
    expect(sold.garage.shown).toEqual(['convertible']);
    expect(makeOf('limo')).toEqual({ kind: 'sedan', colour: special('limo').colour, special: 'limo' });
  });

  it('is kept in the browser with the rest, and nonsense is left out', () => {
    const g = buy(delivered(delivered(buyGarage(none(), NUE[0], NUE[1], 1)!.garage, 'coupe'), 'limo'), 'coupe', NUE[0], NUE[1], 9)!.garage;
    expect(readGarage(JSON.stringify({ v: 2, ...g }))).toEqual(g);
    const odd = readGarage(JSON.stringify({ v: 1, next: 2, done: -4, shown: ['coupe', 'tank', 'coupe', 7], cars: [{ id: 1, kind: 'sedan', colour: '#1f4d3a', special: 'coupe', lat: 1, lon: 1, at: 1 }] }));
    expect(odd.done).toBe(0);
    expect(odd.shown).toEqual(['coupe']);
    // a coupé drives as a sports car: kept as a car, it is no coupé
    expect(odd.cars[0].special).toBeUndefined();
    // a garage kept before the job existed
    expect(readGarage(JSON.stringify({ v: 1, next: 1, cars: [] }))).toEqual(none());
  });
});

describe('hidden gems: opened by driving skill, won by a mission of their own', () => {
  it('the first is a small round old car, slower and shorter than a car, and never one a delivery brings', () => {
    expect(GEMS.map((g) => g.id)).toEqual(['round', 'truck', 'roadster']);
    const g = gem('round');
    expect(isGem('round')).toBe(true);
    expect(isSpecial('round')).toBe(true);
    expect(isGem('coupe')).toBe(false);
    expect(g.top).toBeLessThan(SPECS.sedan.top);
    expect(g.len!).toBeLessThan(SPECS.sedan.len);
    for (let l = 0; l <= CARE_TOP; l++) for (const r of [0, 0.5, 0.99]) expect(isGem(careCar(l, [], () => r).id)).toBe(false);
    // looks like no other car
    const c = new Car(g.kind, g.colour, { top: g.top, acc: g.acc, len: g.len }, g.look);
    expect(c.look).toBe('round');
    expect(c.mesh.children.length).not.toBe(new Car('sedan', g.colour).mesh.children.length);
    // the ring is within what a town's square holds
    expect(g.way[0]).toBeLessThan(g.way[1]);
    expect(g.way[1]).toBeLessThan(1700);
  });

  it('a level of driving skill opens its mission, the level alone', () => {
    expect(gem('round').level).toBe(3);
    expect(gemOpen('round', 1)).toBe(false);
    expect(gemOpen('round', 2)).toBe(false);
    expect(gemOpen('round', 3)).toBe(true);
    expect(gemOpen('round', 30)).toBe(true);
    expect(gem('round').task).toEqual({ what: 'near', n: 5 });
    // the gems open one after the other
    expect(GEMS.map((g) => g.level)).toEqual([3, 6, 9]);
    expect(gemOpen('truck', 5)).toBe(false);
    expect(gemOpen('truck', 6)).toBe(true);
  });

  it('the second is a rubbish truck: heavy, slow and long, and its mission is a round of stops', () => {
    const g = gem('truck');
    expect(g.task).toEqual({ what: 'stops', n: 5 });
    expect(g.kind).toBe('van');
    expect(g.top).toBeLessThan(SPECS.van.top);
    expect(g.acc).toBeLessThan(SPECS.van.acc);
    expect(g.len!).toBeGreaterThan(SPECS.van.len);
    const c = new Car(g.kind, g.colour, { top: g.top, acc: g.acc, len: g.len }, g.look);
    expect(c.look).toBe('truck');
    expect(c.mesh.children.length).not.toBe(new Car('van', g.colour).mesh.children.length);
    // the whole round stays within a town's square: the first ring and four more
    expect(g.way[1] + (g.task.n - 1) * STOP_WAY[1]).toBeLessThan(2400);
    expect(STOP_WAY[0]).toBeLessThan(STOP_WAY[1]);
    // kept as the van it drives as, never sold
    const r = park(wonGem(buyGarage(none(), NUE[0], NUE[1], 1)!.garage, 'truck'), makeOf('truck'), NUE[0], NUE[1], 3)!;
    expect(r.car).toMatchObject({ kind: 'van', special: 'truck' });
    expect(sellable(r.car)).toBe('no');
    expect(readGarage(JSON.stringify(r.garage))).toEqual(r.garage);
  });

  it('the third is the teaser: a light, fast roadster that breaks easily, against a clock', () => {
    const g = gem('roadster');
    expect(g.task).toEqual({ what: 'clock', n: 12 });
    expect(gemOpen('roadster', 8)).toBe(false);
    expect(gemOpen('roadster', 9)).toBe(true);
    // fast, but the coupé stays the fastest car there is
    expect(g.top).toBeGreaterThan(SPECS.sport.top);
    expect(g.top).toBeLessThan(special('coupe').top);
    // a knock does it more harm than any other special car
    expect(g.dent).toBeGreaterThan(Math.max(...SPECIALS.map((s) => s.dent)));
    const c = new Car(g.kind, g.colour, { top: g.top, acc: g.acc, len: g.len }, g.look);
    expect(c.look).toBe('roadster');
    expect(c.mesh.children.length).not.toBe(new Car('sport', g.colour).mesh.children.length);
    // the clock: a few seconds to get going, then the way at the pace asked, which the car can do with room to spare
    expect(gemClock(1200, g.task.n)).toBe(108);
    expect(gemClock(2400, g.task.n)).toBeGreaterThan(gemClock(1200, g.task.n));
    expect(g.task.n).toBeLessThan(g.top / 2);
    expect(en.gemText('roadster', 'clock', 12)).toBe('A light yellow roadster. Its mission: across town to the ring before the clock runs out, and not a dent. Then it is yours.');
    expect(de.gemText('roadster', 'clock', 12)).toBe('Ein leichter gelber Roadster. Der Auftrag: quer durch die Stadt zum Ring, bevor die Uhr abläuft, und keine Delle. Dann gehört der Wagen dir.');
    expect(en.gemLine('clock', 0, 0)).toBe('Against the clock, no dent');
    expect(de.gemLine('clock', 0, 0)).toBe('Gegen die Uhr, ohne Delle');
    expect(en.gemLate).toMatch(/^Too late\./);
    expect(de.gemLate).toMatch(/^Zu spät\./);
    expect(de.garageCar('roadster')).toBe('Roadster');
  });

  it('is won once, parked like any car, never sold, and given up for nothing', () => {
    let g = buyGarage(none(), NUE[0], NUE[1], 1)!.garage;
    expect(g.won).toEqual([]);
    // not for sale, before or after
    expect(buy(g, 'round', NUE[0], NUE[1], 2)).toBeNull();
    g = wonGem(wonGem(g, 'round'), 'round');
    expect(g.won).toEqual(['round']);
    expect(g.shown).toEqual([]);
    expect(buy(g, 'round', NUE[0], NUE[1], 2)).toBeNull();
    // won is not kept: only parking it makes it a kept car
    expect(g.cars).toEqual([]);
    const r = park(g, makeOf('round'), NUE[0], NUE[1], 3)!;
    expect(r.car).toMatchObject({ kind: 'sedan', special: 'round' });
    expect(sellable(r.car)).toBe('no');
    expect(priceOf(r.car)).toBe(0);
    expect(sell(r.garage, r.car.id)).toBeNull();
    const gone = giveUp(r.garage, r.car.id)!;
    expect(gone.cars).toEqual([]);
    // given up, it is gone for good: its mission is not offered again
    expect(gone.won).toEqual(['round']);
  });

  it('is kept in the browser, and a gem is never on the list of cars for sale', () => {
    const g = park(wonGem(buyGarage(none(), NUE[0], NUE[1], 1)!.garage, 'round'), makeOf('round'), NUE[0], NUE[1], 3)!.garage;
    expect(readGarage(JSON.stringify(g))).toEqual(g);
    const odd = readGarage(JSON.stringify({ ...g, won: ['tank', 'coupe', 7], shown: ['round', 'limo'] }));
    expect(odd.shown).toEqual(['limo']);
    // a gem kept is a gem won, whatever the list says
    expect(odd.won).toEqual(['round']);
    // a garage kept before there were gems
    expect(readGarage(JSON.stringify({ next: 1, done: 2, shown: ['limo'], cars: [] })).won).toEqual([]);
  });

  it('has its words in both languages', () => {
    expect(en.garageCar('round')).toBe('Little round car');
    expect(de.garageCar('round')).toBe('Kleines rundes Auto');
    expect(en.gemHidden(3)).toBe('A car under a cover. Driving skill level 3 opens it.');
    expect(de.gemHidden(3)).toBe('Ein Auto unter einer Plane. Fahrkönnen Stufe 3 öffnet es.');
    expect(en.gemLine('near', 2, 5)).toBe('Near misses 2/5, no dent');
    expect(de.gemLine('near', 2, 5)).toBe('Knapp vorbei 2/5, ohne Delle');
    expect(en.gemLine('stops', 1, 5)).toBe('Bins 1/5, no dent');
    expect(de.gemLine('stops', 1, 5)).toBe('Tonnen 1/5, ohne Delle');
    expect(en.garageCar('truck')).toBe('Rubbish truck');
    expect(de.garageCar('truck')).toBe('Müllwagen');
    expect(en.gemText('round', 'near', 5)).toBe('A small round old car. Its mission: 5 near misses on the way to the ring, and not a dent. Then it is yours.');
    expect(en.gemText('truck', 'stops', 5)).toBe('A rubbish truck. Its mission: a round of 5 stops, a bin at each, and not a dent. Then it is yours.');
    expect(de.gemText('truck', 'stops', 5)).toBe('Ein Müllwagen. Der Auftrag: eine Runde mit 5 Halten, an jedem eine Tonne, und keine Delle. Dann gehört der Wagen dir.');
    expect(en.gemStart('truck', 'stops', 5)).toBe('A rubbish truck: a round of 5 stops, a bin at each, and not a dent. Stop at each yellow ring. Then it is yours.');
    expect(en.gemStop(2, 5)).toBe('Bin 2 of 5. On to the next ring.');
    // too fast at a ring: nothing is handed over in a gem's mission, so the words are its own
    expect(en.gemSlow('stops')).toBe('Stop at the ring for the bin');
    expect(de.gemSlow('stops')).toBe('Halt am Ring an, um die Tonne zu leeren');
    expect(en.gemSlow('clock')).toBe('Stop at the ring, and the car is yours');
    expect(de.gemSlow('near')).toBe('Halt am Ring an, dann gehört der Wagen dir');
    for (const w of ['near', 'stops', 'clock'] as const) expect(de.gemSlow(w)).not.toMatch(/übergeben/);
    expect(de.gemStop(2, 5)).toBe('Tonne 2 von 5. Weiter zum nächsten Ring.');
    expect(de.gemWon('truck')).toBe('Deins: ein Müllwagen. Bring den Wagen jetzt in deine Garage: Halt dort am gelben Ring an, dann bleibt er dir. Kommt er nicht an, ist er weg.');
    expect(en.gemNotYet(1)).toBe('One more near miss first.');
    expect(en.gemNotYet(3)).toBe('3 more near misses first.');
    expect(en.gemWon('round')).toBe('Yours: a small round old car. Now bring it to your garage: stop at the yellow ring there and it is kept. If it does not get there, it is gone.');
    expect(de.gemWon('round')).toMatch(/^Deins: ein kleines rundes altes Auto\. .*Kommt er nicht an, ist er weg\.$/);
    // the way home is the same mission: its own line, and its own words at the garage's ring
    expect(en.gemHomeLine).toBe('Yours: to your garage');
    expect(de.gemHomeLine).toBe('Deins: zu deiner Garage');
    for (const t of [en, de]) for (const k of ['gemSlowHome', 'gemGone', 'gemNoSpot'] as const) expect(t[k].length).toBeGreaterThan(10);
    for (const t of [en, de]) for (const k of ['gemHead', 'gemOffer', 'gemFull', 'gemDented', 'gemLost', 'garageGemNote'] as const) expect(t[k].length).toBeGreaterThan(3);
  });
});
