/**
 * Corner mode (`engine.ts`): what the game hands its picture to, and what the phone that plays tells the
 * phone that only shows. Types only: the game imports this file, never the engine.
 */

import type { Camera, Scene, WebGLRenderer } from 'three';

/** In place of the picture from above: the town through the glasses of a corner. */
export interface CornerDraw {
  /** Table view follows the car. Other layouts keep north up. */
  chase: boolean;
  /** how far around the player traffic and people come and go, metres */
  viewR: number;
  /** how far around the view's middle the town is lit and shaded, metres */
  reach: number;
  /** the view's middle (game metres, and the ground's height there) */
  render(r: WebGLRenderer, scene: Scene, x: number, y: number, gy: number): void;
  /** the camera the glass was last drawn with, once there is one: what the game puts over the picture (a sight's name, the arrow) goes by it */
  camera: Camera | null;
}

/** [id, kind, colour, look, x, y, heading] */
export type SnapCar = [number, string, string, string, number, number, number];
/**
 * [id, shirt, trousers, skin, hair, x, y, heading, step, swing, lying down, the rest of what they wear]: the
 * rest (a hat, a scarf, a bag, the hair's cut, how tall and broad) as the look's other fields in JSON, left
 * out when there are none
 */
export type SnapPerson = [number, string, string, string, string, number, number, number, number, number, number, string?];
/** [colour, x, y, z, size] in the scene */
export type SnapRing = [string, number, number, number, number];

/** One moment of the game, for a phone that draws it without playing. */
export interface Snap {
  v: 2;
  /** when, on the clock of the phone that plays (ms) */
  t: number;
  /** centre of the loaded square: lon, lat */
  o: [number, number];
  /** the view's middle and how it moves: x, y, per second x, y */
  cam: [number, number, number, number];
  /** Heading in the map plane and radians per real second. */
  turn?: [number, number];
  /** Leader's last rendered pose. Only the glass corners are device-specific. */
  desk?: { tilt: number; scale: number; open: boolean; eye: [number, number, number]; anchor: [number, number, number] };
  /** you on foot: x, y, heading */
  me: [number, number, number];
  /** the car you are in, by id, or -1; and how you move, per second */
  car: number;
  pv: [number, number];
  cars: SnapCar[];
  people: SnapPerson[];
  rings: SnapRing[];
  /** the line on the road: a number that changes with it, its colour, and now and then its points (x, y, x, y…) */
  way: [number, string, number[] | null] | null;
  /** how the town is pressed down in front of the car (`engine.ts`), so both phones do the same */
  press: [number, number, number, number] | null;
  /** the square the phone that plays is loading to move on to (lon, lat), so the other loads it too */
  nx: [number, number] | null;
}
