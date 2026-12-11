import { describe, expect, it } from 'vitest';
import { BODY_KINDS, CAR_ELSEWHERE, CAR_HABITS, carMixAt, taxiOf, trafficLook, VAN_MIX } from '../src/game/carRegions';
import { carBody, trafficKind } from '../src/game/carBody';
import { Car } from '../src/game/cars';
import { buyGarage, none, park, readGarage } from '../src/game/garage';

const seeded = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const share = (m: Record<string, number>): number => Object.values(m).reduce((a, b) => a + b, 0);

const TOKYO = [35.68, 139.76] as const;
const NEW_YORK = [40.73, -73.99] as const;
const LONDON = [51.51, -0.12] as const;
const BERLIN = [52.52, 13.4] as const;
const ROME = [41.9, 12.5] as const;
const RIO = [-22.95, -43.2] as const;
const SAO_PAULO = [-23.55, -46.63] as const;

describe('which cars a part of the world drives', () => {
  it('has rows whose shares add up to all the cars, each with a reason', () => {
    for (const h of [...CAR_HABITS, CAR_ELSEWHERE]) {
      expect(share(h.mix)).toBeCloseTo(1, 9);
      expect(Object.values(h.mix).every((v) => v >= 0)).toBe(true);
      expect(h.why.length).toBeGreaterThan(20);
      const [s, w, n, e] = h.box;
      expect(s).toBeLessThan(n);
      expect(w).toBeLessThan(e);
    }
    expect(share(Object.fromEntries(VAN_MIX))).toBeCloseTo(1, 9);
  });

  it('blends to a whole mix everywhere, the same each time it is asked', () => {
    for (let lat = -60; lat <= 70; lat += 7) {
      for (let lon = -180; lon <= 180; lon += 11) {
        const m = carMixAt(lat, lon);
        expect(share(m.mix)).toBeCloseTo(1, 9);
        expect(carMixAt(lat, lon)).toEqual(m);
      }
    }
  });

  it('gives each city its own cars and its own taxi', () => {
    const at = ([lat, lon]: readonly [number, number]) => carMixAt(lat, lon);
    expect(at(TOKYO).mix.kei).toBeGreaterThan(0.25);
    expect(at(NEW_YORK).mix.kei).toBe(0);
    expect(at(NEW_YORK).mix.pickup).toBeGreaterThan(0.15);
    expect(at(BERLIN).mix.pickup).toBeLessThan(0.03);
    expect(at(ROME).mix.scooter).toBeGreaterThan(at(BERLIN).mix.scooter * 2);
    expect(at(TOKYO).taxi).toBe('twotone');
    expect(at(NEW_YORK).taxi).toBe('yellow');
    expect(at(LONDON).taxi).toBe('black');
    expect(at(BERLIN).taxi).toBe('ivory');
    expect(at(RIO).taxi).toBe('yellow');
    expect(at(SAO_PAULO).taxi).toBe('white');
    expect(taxiOf('black')).toEqual({ look: 'cab', colour: '#1b1d21' });
  });

  it('draws traffic in the shares of its mix', () => {
    const m = carMixAt(...TOKYO);
    const rnd = seeded(7);
    const n = 20000;
    const seen: Record<string, number> = {};
    for (let i = 0; i < n; i++) {
      const p = trafficLook('sedan', m, rnd);
      const k = p.look === '' ? 'saloon' : p.look === 'taxi' || p.look === 'taxi2' || p.look === 'cab' ? 'taxi' : p.look;
      seen[k] = (seen[k] ?? 0) + 1;
      if (k === 'taxi') expect(p).toEqual(taxiOf('twotone'));
    }
    for (const k of BODY_KINDS) expect((seen[k] ?? 0) / n).toBeCloseTo(m.mix[k], 1);
  });

  it('parks no scooter, ambulance or fire engine at the kerb', () => {
    const m = carMixAt(...ROME);
    const rnd = seeded(3);
    for (let i = 0; i < 3000; i++) {
      expect(trafficLook('sedan', m, rnd, true).look).not.toBe('scooter');
      expect(['ambulance', 'fire']).not.toContain(trafficLook('van', m, rnd, true).look);
    }
  });

  it('gives each body a kind to drive as, and its measures to collide as', () => {
    const pickup = new Car(trafficKind('pickup'), '#c8362e', undefined, 'pickup');
    expect(pickup.kind).toBe('sedan');
    expect(pickup.spec.len).toBe(5.4);
    const fire = new Car(trafficKind('fire'), '#c62a24', undefined, 'fire');
    expect(fire.kind).toBe('van');
    expect(fire.spec.len).toBeGreaterThan(7);
    // a long one collides as more circles along it, as a bus does
    expect(fire.offs.length).toBe(5);
    const scooter = new Car('sedan', '#2f6fb5', undefined, 'scooter');
    expect(scooter.r).toBeLessThan(0.5);
    expect(carBody('sedan', 'scooter', '#2f6fb5', scooter.spec).roof).toBeGreaterThan(1.5);
  });

  it('keeps a car of traffic in a garage with its body, and only with a body of its kind', () => {
    const own = buyGarage(none(), 52.5, 13.4, 1)!.garage;
    const g = park(own, { kind: 'sedan', colour: '#2f6fb5', look: 'pickup' }, 52.5, 13.4, 2)!.garage;
    expect(readGarage(JSON.stringify({ v: 1, ...g })).cars[0].look).toBe('pickup');
    const wrong = { v: 1, next: 2, cars: [{ id: 1, kind: 'sedan', colour: '#c8362e', lat: 1, lon: 1, at: 1, look: 'fire' }] };
    expect(readGarage(JSON.stringify(wrong)).cars[0].look).toBeUndefined();
    const odd = { v: 1, next: 2, cars: [{ id: 1, kind: 'van', colour: '#c8362e', lat: 1, lon: 1, at: 1, look: 'spaceship' }] };
    expect(readGarage(JSON.stringify(odd)).cars[0].look).toBeUndefined();
  });
});
