/**
 * Where the car a player starts beside stands, and where they stand beside it.
 *
 * The owner, 13 December 2026: "fix the start car sitting in walls as well". The car was put 1 m outside the edge
 * of its street, as wide as the map gives the street, and nothing asked whether a car fits there. On a lane between
 * houses that is narrower than the map says, that is inside a house: measured that day at 24 street corners each
 * in Berlin, Hamburg, Nuremberg, Lisbon, New York, Paris, Tübingen and São Paulo, the car's middle was inside a
 * building at 24 of the 192 (9 in Lisbon, 6 in Nuremberg, 5 in Tübingen, none in Berlin and São Paulo). From one
 * such start in the old town of Nuremberg the game's own driver could not get the car out at all.
 *
 * Now, in this order:
 *   at the kerb there          as always, where a car fits (`carFits`: as the game's parked cars are put)
 *   at the kerb near by        a few metres along the same street, either way, the nearest place it fits
 *                              (`ALONG_MAX`)
 *   in the road there          a lane with houses close on both sides: as near its side as they leave room for
 *   in the middle of the road  where not even that fits: where traffic drives, rather than in a wall
 * The same after being caught, when the player is put down beside a car a few streets away, and where a wish or a
 * party puts them down a little way off (`Game.moveStart`).
 */

import type { PathState, RoadNet } from './roads';

type Pt = [number, number];
/** whether a circle of radius `r` (m) at a spot is clear of buildings, water and what stands in the street */
export type Free = (x: number, y: number, r: number) => boolean;

/** a car parked at the kerb stands this far outside the edge of its street (m), as the game's parked cars do */
export const KERB_OUT = 1;
/** a player stands this far from the middle of the car beside them (m): within reach of its door */
export const BESIDE_M = 2.4;
/** a car is looked for a place at the kerb this far along its street, either way (m), a step at a time */
export const ALONG_MAX = 24;
const ALONG_STEP = 4;
/** and for one in the road, this much nearer its middle each time (m) */
const IN_STEP = 0.5;
/** a car's body: its middle and, this far before and behind it (m), its ends, each with room around it (m) */
const END_M = 1.6;
const MIDDLE_R = 1.3;
const END_R = 1.2;
/** a player's body (m) */
const PLAYER_R = 0.5;

/**
 * Whether a car fits at a place on a street, standing along it `side` metres to the right of its middle: its
 * middle and both its ends are clear, as the game asks before it parks a car (`Game.parkCars`).
 */
export function carFits(roads: RoadNet, free: Free, p: PathState, side: number): boolean {
  const [x, y] = roads.lanePoint(p, side);
  const [hx, hy] = roads.heading(p);
  return free(x, y, MIDDLE_R) && free(x + hx * END_M, y + hy * END_M, END_R) && free(x - hx * END_M, y - hy * END_M, END_R);
}

/**
 * Where the car stands for a player who starts at `place` on a street: the place (the same, or one a little way
 * along the street) and how far to the right of the street's middle. See the top of this file for the order.
 */
export function startSpot(roads: RoadNet, free: Free, place: PathState): { place: PathState; side: number } {
  const line = roads.lines[place.line];
  const kerb = line.w / 2 + KERB_OUT;
  if (carFits(roads, free, place, kerb)) return { place, side: kerb };
  for (let d = ALONG_STEP; d <= ALONG_MAX; d += ALONG_STEP) {
    for (const s of [place.s + d, place.s - d]) {
      // not on the last metres of the street: its ends are junctions
      if (s < END_M || s > line.len - END_M) continue;
      const p = { ...place, s };
      if (carFits(roads, free, p, kerb)) return { place: p, side: kerb };
    }
  }
  for (let side = kerb - IN_STEP; side > 0; side -= IN_STEP) if (carFits(roads, free, place, side)) return { place, side };
  return { place, side: 0 };
}

/**
 * Where the player stands beside that car: on its pavement side, where they fit; else on its road side; else
 * behind it or before it; and on its road side all the same where nothing is clear.
 */
export function besideCar(roads: RoadNet, free: Free, place: PathState, side: number): Pt {
  const fits = ([x, y]: Pt): boolean => free(x, y, PLAYER_R);
  const [hx, hy] = roads.heading(place);
  const [cx, cy] = roads.lanePoint(place, side);
  const road = roads.lanePoint(place, side - BESIDE_M);
  const spots: Pt[] = [roads.lanePoint(place, side + BESIDE_M), road, [cx - hx * (END_M + 2), cy - hy * (END_M + 2)], [cx + hx * (END_M + 2), cy + hy * (END_M + 2)]];
  return spots.find(fits) ?? road;
}
