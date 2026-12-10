/**
 * Which cars a part of the world drives: a nudge for traffic, like the roofs' habits (`roofRegions.ts`). Rough boxes
 * on the earth, each a region's habit, faded into its neighbours' over `CAR_FADE_DEG` so that nothing flips at a
 * border; where no box reaches, `CAR_ELSEWHERE`.
 *
 * A row's `mix` is the share of each body among the cars of traffic (not its vans, sports cars, buses or police,
 * which come as before): the plain saloon, the hatchback, the estate, the SUV, the pickup, the small tall kei car,
 * the scooter with its rider, and the taxi, in the region's own look (`taxi`). Each row says why in a line. They are
 * rough habits from what is generally known of each region's streets, not counted, and wrong for many a street.
 * The vans' own mix (`VAN_MIX`) is the same everywhere.
 *
 * No makes and no names of real cars: the kinds are the plain kinds every town has.
 *
 * Written 10 December 2026, for the owner to read before it ships.
 */

import type { TrafficLook } from './carBody';

/** A car of traffic: the plain saloon (''), or one of traffic's other bodies. */
export type CarBodyKind = 'saloon' | 'hatch' | 'estate' | 'suv' | 'pickup' | 'kei' | 'scooter' | 'taxi';
export const BODY_KINDS: CarBodyKind[] = ['saloon', 'hatch', 'estate', 'suv', 'pickup', 'kei', 'scooter', 'taxi'];

/**
 * A region's taxi: `yellow`, `ivory` (light cream) or `white` paint with a lit sign on the roof; `black`, the tall
 * black cab; `twotone`, dark green with a pale cab; `sign`, any colour with the sign.
 */
export type TaxiLook = 'yellow' | 'black' | 'ivory' | 'white' | 'twotone' | 'sign';

export interface CarHabit {
  /** the region in a few words, for the docs and the tests */
  name: string;
  /** south, west, north, east (degrees) */
  box: [number, number, number, number];
  /** how much more it counts than an overlapping larger box, inside it (a region carved out of another) */
  weight?: number;
  /** the share of each body among traffic's cars: together 1 */
  mix: Record<CarBodyKind, number>;
  taxi: TaxiLook;
  /** why, in a line */
  why: string;
}

/** how far outside a region its habit still reaches, fading (degrees) */
export const CAR_FADE_DEG = 1;

const mix = (saloon: number, hatch: number, estate: number, suv: number, pickup: number, kei: number, scooter: number, taxi: number): Record<CarBodyKind, number> => ({ saloon, hatch, estate, suv, pickup, kei, scooter, taxi });

export const CAR_HABITS: CarHabit[] = [
  //                                                  saloon hatch estate suv  pickup kei scooter taxi
  {
    name: 'Japan',
    box: [30, 129.4, 46, 146],
    mix: mix(0.12, 0.2, 0.04, 0.1, 0.01, 0.32, 0.08, 0.13),
    taxi: 'twotone',
    why: 'a third of the cars are kei cars, tall little boxes; few pickups; taxis in two colours',
  },
  {
    name: 'China and Korea',
    box: [18, 97, 54, 129.6],
    mix: mix(0.34, 0.1, 0.02, 0.26, 0.02, 0, 0.16, 0.1),
    taxi: 'twotone',
    why: 'saloons and SUVs, electric scooters by the many; taxis often in two colours',
  },
  {
    name: 'South Asia',
    box: [5, 61, 37, 93],
    mix: mix(0.12, 0.25, 0.02, 0.1, 0.03, 0, 0.38, 0.1),
    taxi: 'yellow',
    why: 'small hatchbacks and a sea of motorbikes and scooters; taxis yellow (or black and yellow)',
  },
  {
    name: 'South-East Asia',
    box: [-11, 92, 18, 141],
    mix: mix(0.1, 0.15, 0.02, 0.1, 0.08, 0, 0.45, 0.1),
    taxi: 'sign',
    why: 'motorbikes and scooters by far the most; pickups at work; taxis in every colour, with a sign',
  },
  {
    name: 'Britain and Ireland',
    box: [49.9, -10.7, 59, 1.8],
    mix: mix(0.14, 0.36, 0.12, 0.2, 0.02, 0, 0.03, 0.13),
    taxi: 'black',
    why: 'hatchbacks and estates, more SUVs lately; the tall black cab',
  },
  {
    name: 'France and the Low Countries',
    box: [46, -5, 53.6, 7.5],
    mix: mix(0.1, 0.4, 0.12, 0.2, 0.01, 0, 0.07, 0.1),
    taxi: 'sign',
    why: 'small hatchbacks above all; taxis in any colour with a lit sign on the roof',
  },
  {
    name: 'Central and northern Europe',
    box: [46.5, 5.5, 71, 32],
    mix: mix(0.14, 0.3, 0.18, 0.22, 0.01, 0, 0.05, 0.1),
    taxi: 'sign',
    why: 'hatchbacks and estates, a fifth SUVs; taxis in any colour with a sign',
  },
  {
    name: 'Germany',
    box: [47.2, 5.8, 55.1, 15.1],
    weight: 2,
    mix: mix(0.14, 0.3, 0.18, 0.22, 0.01, 0, 0.05, 0.1),
    taxi: 'ivory',
    why: 'as central Europe, but its taxis are light ivory (cream)',
  },
  {
    name: 'Southern Europe',
    box: [35, -10, 46, 30],
    mix: mix(0.08, 0.4, 0.05, 0.14, 0.01, 0, 0.22, 0.1),
    taxi: 'white',
    why: 'small hatchbacks and many scooters; most taxis white',
  },
  {
    name: 'Eastern Europe and Russia',
    box: [44, 22, 70, 180],
    mix: mix(0.3, 0.25, 0.08, 0.22, 0.03, 0, 0.02, 0.1),
    taxi: 'yellow',
    why: 'saloons and hatchbacks, SUVs; taxis often yellow',
  },
  {
    name: 'North America',
    box: [24, -170, 72, -52],
    mix: mix(0.3, 0.04, 0.02, 0.32, 0.22, 0, 0.01, 0.09),
    taxi: 'yellow',
    why: 'SUVs and pickups are most of what is sold, then saloons; the yellow taxi of New York',
  },
  {
    name: 'Mexico',
    box: [14.5, -118, 29, -86.7],
    weight: 2,
    mix: mix(0.3, 0.25, 0.02, 0.15, 0.12, 0, 0.06, 0.1),
    taxi: 'sign',
    why: 'small saloons and hatchbacks, pickups; taxis in each city’s own colours',
  },
  {
    name: 'Central America and the Caribbean',
    box: [7, -92, 23.3, -59],
    mix: mix(0.25, 0.2, 0, 0.15, 0.18, 0, 0.1, 0.12),
    taxi: 'sign',
    why: 'saloons, hatchbacks and many pickups; motorbikes; taxis with a sign',
  },
  {
    name: 'Brazil',
    box: [-34, -58, 5.5, -34],
    mix: mix(0.2, 0.38, 0.02, 0.15, 0.07, 0, 0.08, 0.1),
    taxi: 'white',
    why: 'small hatchbacks above all, motorbikes; taxis white (São Paulo)',
  },
  {
    name: 'Rio de Janeiro',
    box: [-23.1, -43.8, -22.7, -43.1],
    weight: 3,
    mix: mix(0.2, 0.38, 0.02, 0.15, 0.07, 0, 0.08, 0.1),
    taxi: 'yellow',
    why: 'as Brazil, but its taxis are yellow',
  },
  {
    name: 'The rest of South America',
    box: [-56, -82, 13, -58],
    mix: mix(0.28, 0.26, 0.02, 0.15, 0.12, 0, 0.07, 0.1),
    taxi: 'yellow',
    why: 'saloons and hatchbacks, pickups; taxis mostly yellow',
  },
  {
    name: 'North Africa and the Middle East',
    box: [12, -18, 38, 63],
    mix: mix(0.36, 0.15, 0.02, 0.22, 0.12, 0, 0.03, 0.1),
    taxi: 'white',
    why: 'saloons and SUVs, pickups at work; taxis often white',
  },
  {
    name: 'Africa south of the Sahara',
    box: [-35, -18, 12, 52],
    mix: mix(0.28, 0.2, 0.03, 0.15, 0.16, 0, 0.08, 0.1),
    taxi: 'sign',
    why: 'saloons and hatchbacks, many of them older, and pickups; motorbike taxis in many towns',
  },
  {
    name: 'Australia and New Zealand',
    box: [-48, 112, -10, 179],
    mix: mix(0.18, 0.2, 0.05, 0.3, 0.16, 0, 0.02, 0.09),
    taxi: 'sign',
    why: 'SUVs and utes (pickups) beside hatchbacks; taxis with a sign',
  },
];

export const CAR_ELSEWHERE: CarHabit = {
  name: 'elsewhere',
  box: [-90, -180, 90, 180],
  mix: mix(0.3, 0.26, 0.05, 0.2, 0.07, 0, 0.04, 0.08),
  taxi: 'sign',
  why: 'nothing known: saloons and hatchbacks, SUVs, a few of the rest',
};

/** The vans of traffic, everywhere: the plain van, the box van, and now and then an ambulance or a fire engine. */
export const VAN_MIX: Array<[TrafficLook | '', number]> = [
  ['', 0.72],
  ['boxvan', 0.2],
  ['ambulance', 0.05],
  ['fire', 0.03],
];

export interface CarMix {
  mix: Record<CarBodyKind, number>;
  taxi: TaxiLook;
}

/** The cars at a place: the regions' mixes blended by how far inside each the place is, and the taxi of the one it is most inside. */
export function carMixAt(lat: number, lon: number): CarMix {
  const out = Object.fromEntries(BODY_KINDS.map((k) => [k, 0])) as Record<CarBodyKind, number>;
  const parts: Array<{ habit: CarHabit; w: number }> = [];
  let inside = 0;
  let sum = 0;
  let taxi: TaxiLook = CAR_ELSEWHERE.taxi;
  let best = 0;
  for (const habit of CAR_HABITS) {
    const [s, w, n, e] = habit.box;
    const into = Math.min(lat - s, n - lat, lon - w, e - lon);
    const share = Math.max(0, Math.min(1, (into + CAR_FADE_DEG) / (2 * CAR_FADE_DEG)));
    if (share <= 0) continue;
    const weighed = share * (habit.weight ?? 1);
    parts.push({ habit, w: weighed });
    inside = Math.max(inside, share);
    sum += weighed;
    if (share >= 0.5 && weighed > best) {
      best = weighed;
      taxi = habit.taxi;
    }
  }
  const rest = 1 - inside;
  for (const { habit, w } of parts) for (const k of BODY_KINDS) out[k] += (habit.mix[k] * w * inside) / sum;
  for (const k of BODY_KINDS) out[k] += CAR_ELSEWHERE.mix[k] * rest;
  return { mix: out, taxi };
}

/** A taxi's body and paint, by the region's look; null paint: any colour. */
export function taxiOf(t: TaxiLook): { look: TrafficLook; colour: string | null } {
  switch (t) {
    case 'yellow':
      return { look: 'taxi', colour: '#f2c318' };
    case 'ivory':
      return { look: 'taxi', colour: '#efe3b8' };
    case 'white':
      return { look: 'taxi', colour: '#f2f2ee' };
    case 'black':
      return { look: 'cab', colour: '#1b1d21' };
    case 'twotone':
      return { look: 'taxi2', colour: '#2f4f3a' };
    default:
      return { look: 'taxi', colour: null };
  }
}

/**
 * A car of traffic at a place with this mix: its body (look) and, where the body has one, its paint (null: any).
 * `parked`: a car standing at the kerb, never a scooter (its rider on it), an ambulance or a fire engine.
 */
export function trafficLook(kind: 'sedan' | 'van', m: CarMix, rnd: () => number, parked = false): { look: TrafficLook | ''; colour: string | null } {
  if (kind === 'van') {
    const vans = VAN_MIX.filter(([l]) => !parked || (l !== 'ambulance' && l !== 'fire'));
    const total = vans.reduce((a, [, w]) => a + w, 0);
    let r = rnd() * total;
    for (const [look, w] of vans) if ((r -= w) < 0) return { look, colour: look === 'ambulance' ? '#f2f2ee' : look === 'fire' ? '#c62a24' : null };
    return { look: '', colour: null };
  }
  const kinds = BODY_KINDS.filter((k) => !parked || k !== 'scooter');
  const total = kinds.reduce((a, k) => a + m.mix[k], 0);
  let r = rnd() * total;
  for (const k of kinds) {
    if ((r -= m.mix[k]) >= 0) continue;
    if (k === 'saloon') break;
    if (k === 'taxi') return taxiOf(m.taxi);
    return { look: k, colour: null };
  }
  return { look: '', colour: null };
}
