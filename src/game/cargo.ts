/**
 * What a package is, from where it goes (the owner, 2 December 2026, after a look at Svrljig Auto Theft, a
 * one-town game on the same map: there a pharmacy gets medicine and a bakery flour). A drop-off is laid at
 * a shop or public place of a kind the map records, where one lies at a fitting distance, and the package
 * is then what such a place would wait for: "Flour for the bakery". Elsewhere it stays a package.
 *
 * Places carry no name here, as the stations don't: only the kind of place is said, never the business.
 * The words are in the language tables (`T.places`); which of a kind's things a place gets is worked out
 * from where it stands, so a place always waits for the same thing.
 */

import type { Projector } from '../geo/projection';
import type { LoadedTile } from '../geo/tiles';
import { T } from '../i18n';
import { readPoints } from './services';

export type PlaceKind =
  | 'pharmacy' | 'bakery' | 'cafe' | 'restaurant' | 'bar' | 'supermarket' | 'florist' | 'hardware'
  | 'school' | 'clinic' | 'dentist' | 'butcher' | 'books' | 'hairdresser' | 'post' | 'bikes';

/** Every kind of place, for reading what was kept. */
export const PLACE_KINDS: readonly PlaceKind[] = [
  'pharmacy', 'bakery', 'cafe', 'restaurant', 'bar', 'supermarket', 'florist', 'hardware',
  'school', 'clinic', 'dentist', 'butcher', 'books', 'hairdresser', 'post', 'bikes',
];

/** The map's sub-kinds of point, by the kind of place they make. */
const SUB: Record<string, PlaceKind> = {
  pharmacy: 'pharmacy', chemist: 'pharmacy',
  bakery: 'bakery', pastry: 'bakery',
  cafe: 'cafe', ice_cream: 'cafe',
  restaurant: 'restaurant', fast_food: 'restaurant',
  bar: 'bar', pub: 'bar', biergarten: 'bar',
  supermarket: 'supermarket', convenience: 'supermarket', greengrocer: 'supermarket',
  florist: 'florist', garden_centre: 'florist',
  hardware: 'hardware', doityourself: 'hardware',
  school: 'school', kindergarten: 'school',
  hospital: 'clinic', clinic: 'clinic', doctors: 'clinic',
  dentist: 'dentist',
  butcher: 'butcher',
  books: 'books',
  hairdresser: 'hairdresser',
  post_office: 'post',
  bicycle: 'bikes',
};

export interface CargoPlace {
  kind: PlaceKind;
  x: number;
  y: number;
}

/** The places of the kinds above in a square, as metres from its middle: one within 40 m for each kind. */
export function readPlaces(tiles: LoadedTile[], proj: Projector, half: number): CargoPlace[] {
  return readPoints(tiles, proj, half, SUB);
}

/** A drop-off counts as a place's when it lies this close to it (m): the street in front of it. */
export const PLACE_M = 45;

/** The place a drop-off is at, if one lies within `PLACE_M`: the nearest. */
export function placeAt(places: readonly CargoPlace[], x: number, y: number): CargoPlace | null {
  let best: CargoPlace | null = null;
  let bd = PLACE_M;
  for (const p of places) {
    const d = Math.hypot(p.x - x, p.y - y);
    if (d < bd) {
      bd = d;
      best = p;
    }
  }
  return best;
}

/** What a package is: `what` for the job's line ("Flour"), `line` to say on pickup ("Flour for the bakery"). */
export interface Cargo {
  what: string;
  line: string;
}

/** What a place waits for: one of its kind's things, the same one for the same spot. */
export function cargoFor(p: CargoPlace): Cargo {
  const words = T.places[p.kind];
  // a spot's own number, from where it stands to the metre: the same on every visit
  const h = Math.abs((Math.round(p.x) * 73856093) ^ (Math.round(p.y) * 19349663));
  const what = words.cargo[h % words.cargo.length];
  return { what, line: T.cargoLine(what, words.to) };
}
