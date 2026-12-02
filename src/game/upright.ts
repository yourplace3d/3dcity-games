/**
 * Symbols lying flat on the ground or a roof (fuel, fire and police stations, bus and tram stops, subway
 * entrances, an add-on's marks) are discs, so their picture can turn inside them. When the view turns with
 * the car, each picture turns with it and stays upright on the screen, as it is with north up (the owner,
 * 2 December: the badges always faced the player).
 */

import type { Texture } from 'three';

const maps = new Set<Texture>();
/** The pictures' turn now (radians, counter-clockwise): 0 with north up. */
let turn = 0;

/** Keep a disc's picture upright on the screen from now on. */
export function upright<T extends Texture>(map: T): T {
  map.center.set(0.5, 0.5);
  map.rotation = turn;
  maps.add(map);
  return map;
}

/** The view's way up the screen (radians, east 0, north π/2): every flat picture turns to face it. */
export function turnSigns(yaw: number): void {
  const r = yaw - Math.PI / 2;
  if (Math.abs(r - turn) < 1e-4) return;
  turn = r;
  for (const m of maps) m.rotation = r;
}
