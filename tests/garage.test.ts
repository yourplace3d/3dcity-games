import { describe, expect, it } from 'vitest';
import { BUS_PAINTS, buyGarage, canKeep, carsAt, carsOf, CITY_KM, FEE, feeDue, freeSpots, GARAGE_PRICE, giveUp, none, ownAt, PAINT_COST, park, payFee, priceOf, readGarage, repaint, sell, sellable, SPOTS, type Garage, type Make } from '../src/game/garage';
import { Car } from '../src/game/cars';
import { JOB_MAX } from '../src/game/services';
import { en } from '../src/lang/en';
import { de } from '../src/lang/de';
import { kmBetween } from '../src/game/bank';

// two garages in Nuremberg, a few km apart; one in Munich
const NUE: [number, number] = [49.4521, 11.0767];
const NUE2: [number, number] = [49.4301, 11.1202];
const MUC: [number, number] = [48.1372, 11.5755];
const red: Make = { kind: 'sedan', colour: '#c8362e' };
const quick: Make = { kind: 'sport', colour: '#2f6fb5' };
const van: Make = { kind: 'van', colour: '#e8e6df' };

/** A day and the ones after it, at noon (ms): a fee is counted by the calendar day. */
const DAY = 86400000;
const D0 = new Date(2026, 10, 29, 12).getTime();

/** The garage at a place is the player's: bought, where they have none there yet. */
function owning(g: Garage, at: [number, number], now = 1000): Garage {
  return ownAt(g, at[0], at[1]) ? g : buyGarage(g, at[0], at[1], now)!.garage;
}

/** Park these, one after another, in the player's garage at a place (bought first, where it is not theirs yet). */
function parked(g: Garage, makes: Make[], at: [number, number], now = 1000): Garage {
  g = owning(g, at, now);
  for (const m of makes) {
    const r = park(g, m, at[0], at[1], now);
    if (!r) throw new Error('full');
    g = r.garage;
  }
  return g;
}

describe('which cars a garage keeps', () => {
  it('any car one can get hold of, and nothing on rails', () => {
    for (const kind of ['sedan', 'sport', 'van', 'police', 'bus'] as const) expect(canKeep(kind)).toBe(true);
    expect(canKeep('tram')).toBe(false);
    expect(canKeep('train')).toBe(false);
  });

  it('in words, in both languages', () => {
    expect(en.garageCar('sport')).toBe('Sports car');
    expect(en.garagePark('police')).toBe('Park this police car here');
    // German has its own sentence for each: der Sportwagen, das Auto
    expect(de.garageCar('sport')).toBe('Sportwagen');
    expect(de.garagePark('sport')).toBe('Diesen Sportwagen hier abstellen');
    expect(de.garagePark('sedan')).toBe('Dieses Auto hier abstellen');
    expect(de.garageMine('bus')).toMatch(/^Dieser Bus steht/);
  });
});

describe('parking', () => {
  it('keeps the car: its kind, its paint, and what makes it a make of its own', () => {
    const mine = owning(none(), NUE);
    const r = park(mine, { kind: 'sport', colour: '#E0569B', top: 44, acc: 13, dent: 1.5 }, NUE[0], NUE[1], 1234)!;
    expect(r.car).toEqual({ id: 1, kind: 'sport', colour: '#e0569b', top: 44, acc: 13, dent: 1.5, lat: NUE[0], lon: NUE[1], at: 1234 });
    expect(r.garage.cars).toEqual([r.car]);
    // an ordinary car has none of that to keep
    expect(park(mine, { ...red, dent: 1 }, NUE[0], NUE[1], 1)!.car).toEqual({ id: 1, kind: 'sedan', colour: '#c8362e', lat: NUE[0], lon: NUE[1], at: 1 });
  });

  it('three spots, and the fourth car finds none', () => {
    expect(SPOTS).toBe(3);
    const g = parked(none(), [red, quick, van], NUE);
    expect(carsAt(g, NUE[0], NUE[1]).map((c) => c.kind)).toEqual(['sedan', 'sport', 'van']);
    expect(freeSpots(g, NUE[0], NUE[1])).toBe(0);
    expect(park(g, red, NUE[0], NUE[1], 2)).toBeNull();
  });

  it('never gives a number twice, though a car was sold in between', () => {
    let g = parked(none(), [red, quick], NUE);
    g = sell(g, 2)!.garage;
    const r = park(g, van, NUE[0], NUE[1], 5)!;
    expect(r.car.id).toBe(3);
    expect(r.garage.cars.map((c) => c.id)).toEqual([1, 3]);
  });
});

describe('a garage is bought, one for a city', () => {
  it('nothing is kept where the player owns no garage', () => {
    expect(ownAt(none(), NUE[0], NUE[1])).toBeNull();
    expect(park(none(), red, NUE[0], NUE[1], 1)).toBeNull();
    expect(freeSpots(none(), NUE[0], NUE[1])).toBe(0);
    expect(carsAt(none(), NUE[0], NUE[1])).toEqual([]);
  });

  it('costs what the owner said, and is the one garage of its city', () => {
    expect(GARAGE_PRICE).toBe(5000);
    const r = buyGarage(none(), NUE[0], NUE[1], D0)!;
    expect(r.own).toMatchObject({ lat: NUE[0], lon: NUE[1], at: D0 });
    expect(r.garage.owned).toEqual([r.own]);
    expect(freeSpots(r.garage, NUE[0], NUE[1])).toBe(SPOTS);
    // another garage of the same city is not for sale to them, and belongs to the one they have
    expect(kmBetween(...NUE, ...NUE2)).toBeLessThan(CITY_KM);
    expect(buyGarage(r.garage, NUE2[0], NUE2[1], D0)).toBeNull();
    expect(ownAt(r.garage, NUE2[0], NUE2[1])).toBe(r.own);
    // a car parked from anywhere in the city is kept at that one garage
    const p = park(r.garage, van, NUE2[0], NUE2[1], D0)!;
    expect([p.car.lat, p.car.lon]).toEqual(NUE);
  });

  it('is local: another city has a garage of its own to buy, with no car in it', () => {
    expect(kmBetween(...NUE, ...MUC)).toBeGreaterThan(CITY_KM);
    let g = parked(none(), [red, quick, van], NUE);
    expect(ownAt(g, MUC[0], MUC[1])).toBeNull();
    expect(carsAt(g, MUC[0], MUC[1])).toEqual([]);
    expect(park(g, red, MUC[0], MUC[1], 2)).toBeNull();
    g = parked(g, [red], MUC);
    expect(g.owned).toHaveLength(2);
    expect(carsAt(g, MUC[0], MUC[1]).map((c) => c.id)).toEqual([4]);
    expect(carsAt(g, NUE[0], NUE[1]).map((c) => c.id)).toEqual([1, 2, 3]);
    expect(freeSpots(g, MUC[0], MUC[1])).toBe(2);
    expect(freeSpots(g, NUE[0], NUE[1])).toBe(0);
  });

  it('between two cities of the player’s, a place belongs to the nearer garage, whichever was bought first', () => {
    // Neumarkt is a city of its own, 25 to 50 km from Nuremberg; BETWEEN is within reach of both, nearer Neumarkt
    const NEU: [number, number] = [49.2803, 11.4628];
    const BETWEEN: [number, number] = [49.3206, 11.3531];
    expect(kmBetween(...NUE, ...NEU)).toBeGreaterThan(CITY_KM);
    expect(kmBetween(...NUE, ...BETWEEN)).toBeLessThan(CITY_KM);
    expect(kmBetween(...NEU, ...BETWEEN)).toBeLessThan(kmBetween(...NUE, ...BETWEEN));
    for (const nurembergFirst of [true, false]) {
      let g = nurembergFirst ? parked(none(), [red], NUE) : parked(none(), [van], NEU);
      g = nurembergFirst ? parked(g, [van], NEU) : parked(g, [red], NUE);
      expect(ownAt(g, BETWEEN[0], BETWEEN[1])).toMatchObject({ lat: NEU[0], lon: NEU[1] });
      expect(carsAt(g, BETWEEN[0], BETWEEN[1]).map((c) => c.kind)).toEqual(['van']);
      expect(carsAt(g, NUE[0], NUE[1]).map((c) => c.kind)).toEqual(['sedan']);
    }
  });
});

/** the fee as it was, before the owner took it out for now */
const FEE_WAS = 100;

describe('the day’s fee', () => {
  it('is none for now; as it was, $100 for each car kept, once for a day, and nothing on the day a car is parked', () => {
    // the rules stand, with no fee for now (the owner, 3 December 2026): tried with the $100 it was
    expect(FEE).toBe(0);
    expect(feeDue(parked(none(), [red], NUE, D0), ownAt(parked(none(), [red], NUE, D0), NUE[0], NUE[1])!, D0 + DAY)).toBe(0);
    let g = parked(none(), [red, quick], NUE, D0);
    const own = () => ownAt(g, NUE[0], NUE[1])!;
    // the day it is bought and the cars are parked: nothing
    expect(feeDue(g, own(), D0, undefined, FEE_WAS)).toBe(0);
    expect(feeDue(g, own(), D0 + 3600000, undefined, FEE_WAS)).toBe(0);
    // the next day: both cars
    expect(feeDue(g, own(), D0 + DAY, undefined, FEE_WAS)).toBe(2 * FEE_WAS);
    // a third car parked that day costs from the day after
    g = park(g, van, NUE[0], NUE[1], D0 + DAY)!.garage;
    expect(feeDue(g, own(), D0 + DAY, undefined, FEE_WAS)).toBe(2 * FEE_WAS);
    g = payFee(g, own(), D0 + DAY);
    expect(feeDue(g, own(), D0 + DAY, undefined, FEE_WAS)).toBe(0);
    expect(feeDue(g, own(), D0 + 2 * DAY, undefined, FEE_WAS)).toBe(3 * FEE_WAS);
  });

  it('is counted by the days one comes back, like rent: nothing piles up over days away', () => {
    let g = parked(none(), [red, quick, van], NUE, D0);
    const own = ownAt(g, NUE[0], NUE[1])!;
    expect(feeDue(g, own, D0 + 14 * DAY, undefined, FEE_WAS)).toBe(3 * FEE_WAS);
    g = payFee(g, own, D0 + 14 * DAY);
    expect(feeDue(g, ownAt(g, NUE[0], NUE[1])!, D0 + 14 * DAY, undefined, FEE_WAS)).toBe(0);
  });

  it('is each garage’s own, and none where no car is kept', () => {
    let g = parked(none(), [red], NUE, D0);
    g = owning(g, MUC, D0);
    expect(feeDue(g, ownAt(g, MUC[0], MUC[1])!, D0 + DAY, undefined, FEE_WAS)).toBe(0);
    expect(feeDue(g, ownAt(g, NUE[0], NUE[1])!, D0 + DAY, undefined, FEE_WAS)).toBe(FEE_WAS);
    // paid in Nuremberg, Munich's day is untouched
    g = payFee(g, ownAt(g, NUE[0], NUE[1])!, D0 + DAY);
    g = parked(g, [van], MUC, D0);
    expect(feeDue(g, ownAt(g, MUC[0], MUC[1])!, D0 + DAY, undefined, FEE_WAS)).toBe(FEE_WAS);
    // a car sold is a car less to pay for
    g = sell(g, 1)!.garage;
    expect(feeDue(g, ownAt(g, NUE[0], NUE[1])!, D0 + 2 * DAY, undefined, FEE_WAS)).toBe(0);
  });

  it('never costs a car: unpaid, they are all still there', () => {
    const g = parked(none(), [red, quick, van], NUE, D0);
    const own = ownAt(g, NUE[0], NUE[1])!;
    expect(feeDue(g, own, D0 + DAY, undefined, FEE_WAS)).toBeGreaterThan(0);
    expect(carsOf(g, own)).toHaveLength(3);
  });
});

describe('selling', () => {
  it('frees the spot and pays the car’s price', () => {
    const g = parked(none(), [red, quick, van], NUE);
    const r = sell(g, 2)!;
    expect(r.price).toBe(priceOf(quick));
    expect(r.garage.cars.map((c) => c.id)).toEqual([1, 3]);
    expect(freeSpots(r.garage, NUE[0], NUE[1])).toBe(1);
    expect(park(r.garage, red, NUE[0], NUE[1], 3)).not.toBeNull();
    // no such car
    expect(sell(g, 99)).toBeNull();
  });

  it('pays less than a job done well, whatever the car: taking cars to sell them is not the better job', () => {
    for (const kind of ['sedan', 'sport', 'van', 'bus'] as const) {
      expect(priceOf({ kind, colour: '#000000' })).toBeGreaterThan(0);
      expect(priceOf({ kind, colour: '#000000' })).toBeLessThan(JOB_MAX);
    }
  });

  it('a police car is not sold (the owner: "Police cars don’t sell"): it can only be given up, for nothing', () => {
    const cop: Make = { kind: 'police', colour: '#c8362e' };
    expect(sellable(cop)).toBe('no');
    const g = parked(none(), [red, cop, van], NUE);
    expect(sell(g, 2)).toBeNull();
    expect(freeSpots(g, NUE[0], NUE[1])).toBe(0);
    const after = giveUp(g, 2)!;
    expect(after.cars.map((c) => c.id)).toEqual([1, 3]);
    expect(freeSpots(after, NUE[0], NUE[1])).toBe(1);
    expect(giveUp(g, 99)).toBeNull();
  });

  it('a bus is sold once it has new paint (the owner: "buses can but need new paint")', () => {
    const bus: Make = { kind: 'bus', colour: '#8a8f96' };
    expect(sellable(bus)).toBe('paint');
    expect(sellable(red)).toBe('yes');
    let g = parked(none(), [red, bus], NUE);
    expect(sell(g, 2)).toBeNull();
    const r = repaint(g, 2, () => 0)!;
    g = r.garage;
    expect(r.car).toMatchObject({ id: 2, kind: 'bus', painted: true, colour: BUS_PAINTS[0] });
    expect(sellable(r.car)).toBe('yes');
    // painted again: another paint than the one it has
    expect(repaint(g, 2, () => 0)!.car.colour).toBe(BUS_PAINTS[1]);
    for (const p of BUS_PAINTS) expect(p).not.toBe('#e8b923');
    const sold = sell(g, 2)!;
    expect(sold.price).toBe(priceOf(bus));
    // after its paint, a bus brings no more than an ordinary car: taking one from its driver earns nothing extra
    expect(sold.price - PAINT_COST).toBeLessThanOrEqual(priceOf(red));
    // only a bus is painted
    expect(repaint(g, 1)).toBeNull();
    expect(repaint(g, 99)).toBeNull();
  });

  it('a painted bus is kept painted, and shows its paint on the street', () => {
    const g = repaint(parked(none(), [{ kind: 'bus', colour: '#8a8f96' }], NUE), 1, () => 0)!.garage;
    expect(readGarage(JSON.stringify({ v: 1, ...g })).cars[0]).toMatchObject({ painted: true, colour: BUS_PAINTS[0] });
    // paint is a bus's alone: a car kept as painted is read as the car it is
    expect(readGarage(JSON.stringify({ v: 1, next: 2, cars: [{ id: 1, kind: 'sedan', colour: '#c8362e', lat: 1, lon: 1, at: 1, painted: true }] })).cars[0].painted).toBeUndefined();
    const body = (c: Car) => (c.mesh.children[0] as unknown as { material: { color: { getHexString: () => string } } }).material.color.getHexString();
    expect(body(new Car('bus', BUS_PAINTS[0], undefined, 'painted'))).toBe(BUS_PAINTS[0].slice(1));
    // a bus of the town is yellow, whatever colour it was given
    expect(body(new Car('bus', BUS_PAINTS[0]))).toBe('e8b923');
  });
});

describe('what is kept in the browser', () => {
  it('is read back as it was', () => {
    const g = payFee(parked(parked(none(), [red, { kind: 'sport', colour: '#e0569b', top: 44 }], NUE, D0), [van], MUC, D0), { lat: 0, lon: 0, at: 0, paid: '' }, D0);
    const paid = payFee(g, ownAt(g, NUE[0], NUE[1])!, D0 + DAY);
    expect(readGarage(JSON.stringify({ v: 2, ...paid }))).toEqual(paid);
    expect(paid.owned.map((o) => o.paid)).toEqual(['2026-11-30', '2026-11-29']);
  });

  it('cars kept before garages were bought stay: the garage they stand in is the player’s, for nothing', () => {
    const old = { v: 1, next: 3, done: 2, shown: ['convertible'], cars: [{ id: 1, kind: 'sedan', colour: '#c8362e', lat: NUE[0], lon: NUE[1], at: 5 }, { id: 2, kind: 'van', colour: '#e8e6df', lat: MUC[0], lon: MUC[1], at: 7 }] };
    const g = readGarage(JSON.stringify(old));
    expect(g.owned).toEqual([{ lat: NUE[0], lon: NUE[1], at: 5, paid: '' }, { lat: MUC[0], lon: MUC[1], at: 7, paid: '' }]);
    expect(carsAt(g, NUE[0], NUE[1]).map((c) => c.id)).toEqual([1]);
    expect(carsAt(g, MUC[0], MUC[1]).map((c) => c.id)).toEqual([2]);
    expect(g.done).toBe(2);
  });

  it('never two garages in one city, and nonsense is no garage', () => {
    const g = readGarage(JSON.stringify({ v: 2, next: 1, cars: [], owned: [{ lat: NUE[0], lon: NUE[1], at: 1, paid: '2026-11-29' }, { lat: NUE2[0], lon: NUE2[1], at: 2, paid: 'x' }, { lat: 'north', lon: 1 }, null, { lat: MUC[0], lon: MUC[1], at: 3, paid: 'yesterday' }] }));
    expect(g.owned).toEqual([{ lat: NUE[0], lon: NUE[1], at: 1, paid: '2026-11-29' }, { lat: MUC[0], lon: MUC[1], at: 3, paid: '' }]);
  });

  it('nothing, or nonsense, is an empty garage', () => {
    expect(readGarage(null)).toEqual(none());
    expect(readGarage('{')).toEqual(none());
    expect(readGarage('{"cars":7}')).toEqual(none());
  });

  it('leaves out what is no car of the garage’s, and never gives a kept number again', () => {
    const car = { id: 4, kind: 'sedan', colour: '#c8362e', lat: 49.45, lon: 11.08, at: 5 };
    const g = readGarage(
      JSON.stringify({
        v: 1,
        next: 2,
        cars: [car, { ...car, id: 5, kind: 'tram' }, { ...car, id: 6, colour: 'red' }, { ...car, id: 7, lat: 'north' }, { ...car, id: 4, kind: 'van' }, null, { ...car, id: 8, top: -3, dent: 'soft' }],
      }),
    );
    expect(g.cars).toEqual([car, { ...car, id: 8 }]);
    expect(g.next).toBe(9);
    // the garage those cars stand in is the player's
    expect(g.owned).toEqual([{ lat: 49.45, lon: 11.08, at: 5, paid: '' }]);
  });
});
