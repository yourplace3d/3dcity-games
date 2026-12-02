import { describe, expect, it } from 'vitest';
import { cargoFor, placeAt, PLACE_M, type CargoPlace } from '../src/game/cargo';
import { en } from '../src/lang/en';
import { de } from '../src/lang/de';

describe('what a package is, from where it goes', () => {
  const places: CargoPlace[] = [
    { kind: 'bakery', x: 100, y: 20 },
    { kind: 'pharmacy', x: 400, y: -10 },
  ];

  it('a drop-off in front of a place is that place’s, the nearest; one further off is nobody’s', () => {
    expect(placeAt(places, 110, 5)?.kind).toBe('bakery');
    expect(placeAt(places, 390, 0)?.kind).toBe('pharmacy');
    expect(placeAt(places, 250, 0)).toBeNull();
    expect(placeAt(places, 100 + PLACE_M + 1, 20)).toBeNull();
  });

  it('is one of the things such a place waits for, and the same one for the same place', () => {
    const c = cargoFor(places[0]);
    expect(en.places.bakery.cargo).toContain(c.what);
    expect(c.line).toBe(`${c.what} for the bakery`);
    expect(cargoFor({ ...places[0] })).toEqual(c);
  });

  it('has words for every kind of place in each language, as many things in German as in English', () => {
    for (const k of Object.keys(en.places) as Array<keyof typeof en.places>) {
      expect(en.places[k].cargo.length, k).toBeGreaterThan(1);
      expect(de.places[k].cargo.length, k).toBe(en.places[k].cargo.length);
      expect(de.places[k].to, k).toMatch(/^für (den|die|das) /);
    }
  });
});
