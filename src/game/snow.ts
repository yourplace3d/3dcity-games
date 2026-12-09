/**
 * Snow at Christmas (the owner, 8 December 2026: "Maybe add some snow?"). While the Christmas runs are on
 * (`christmasOn`: 1 to 26 December by the player's own clock), where winters are cold enough for snow to lie
 * (`snowLies`): north of a snow line (`SNOW_LINE`) that runs at 35° across North America east of the Rocky
 * Mountains and across Asia (New York, Chicago, Seoul, Tokyo), at 45° along America's west coast and across
 * western Europe, and from there down to 40° at Istanbul; a place's height counts, 150 m as a degree. So not in San
 * Francisco, Lisbon, Seville, Rome or Athens, where it hardly ever snows (from 8 to 9 December 2026 it snowed
 * anywhere north of 35°), nor in Los Angeles, Rio or Sydney, where it is summer or it never snows.
 *
 *  - Flakes fall over the picture (`Snowfall`). They are drawn on the screen, not in the town: from straight above
 *    every flake in view is one the camera sees, so a few hundred make a snowfall. Each is at a depth of its own
 *    between the camera and the ground, so the near ones are bigger and slide past faster as the car drives, as
 *    near things do, and all drift with a light wind. Seen from above, a flake sinking to the ground creeps
 *    towards the middle of the picture and lands.
 *  - Snow lies on what faces the sky (`SNOW_COVER`, `src/scene/snowCover.ts`): the roofs, the trees' crowns and
 *    the sports grounds.
 *  - Fields, parks, lawns and woods are painted white (`SNOW_PALETTE`); the streets keep their colours.
 *
 * Not while a city is guessed ("Where am I?"): snow would tell it lies in the north (`snowState.hidden`).
 * `?try=snow` makes it snow on any day and anywhere, `?try=nosnow` never.
 */

import { BufferAttribute, BufferGeometry, Points, ShaderMaterial } from 'three';
import { christmasOn } from './christmas';

/** snow never lies south of this latitude (°), however high the place: Tokyo is at 35.7, Los Angeles at 34.1 */
export const SNOW_LAT = 35;

/**
 * The snow line at Christmas: the latitude (°) from which snow lies at sea level, by longitude ([longitude,
 * latitude], straight between them). Winters are cold at 35° where the land lies to the west of a place (New York,
 * Seoul, Tokyo) and mild far to the north of that where the sea does (San Francisco, Lisbon, Rome); east of the
 * Adriatic the line comes south again, as the Balkans' winters are a continent's (Sarajevo, Sofia, Istanbul).
 * Drawn by hand against some 150 towns and their coldest month (`tests/snow.test.ts` has them): snow where it is
 * about 6 °C or colder.
 */
const SNOW_LINE: ReadonlyArray<readonly [number, number]> = [
  [-180, 35],
  // America's west coast, west of the Rocky Mountains: Seattle and Portland yes, San Francisco and Las Vegas no
  [-130, 45],
  [-114, 45],
  // from Salt Lake City and Flagstaff east, to the Atlantic
  [-111, 35],
  [-50, 35],
  // the Atlantic's east side: the Azores, Portugal, Spain (the high towns of its north have snow by their height)
  [-30, 46],
  [-5, 46],
  // France south of Bordeaux and Lyon, and the Ligurian coast; the plain of the Po lies north of it
  [0, 45.2],
  [8, 45],
  [10.5, 44.45],
  // Italy and the Adriatic's east coast, to Split and Dubrovnik
  [16, 44.4],
  // then south across the Balkans to the Bosporus; Greece and the Aegean stay south of it
  [22, 42],
  [30, 40.3],
  // Turkey's south coast and Cyprus no, Ankara and Tehran by their height
  [45, 40.3],
  [60, 35],
  [180, 35],
];
/** a place's height counts as latitude: this many metres as a degree further north */
const SNOW_M_PER_DEG = 150;
/**
 * a part of town driven into keeps the snow of the one before while it lies this near the snow line (°), so that
 * snow does not come and go from one square to the next round a town on the line
 */
const SNOW_SLACK = 0.3;

/** A place, for the snow: where it lies, and how high (m above the sea; taken as 0 where not known). */
export interface SnowPlace {
  lat: number;
  lon: number;
  high?: number;
}

/** The latitude from which snow lies at sea level at a longitude (`SNOW_LINE`). */
export function snowLine(lon: number): number {
  const x = ((((lon + 180) % 360) + 360) % 360) - 180;
  for (let i = 1; i < SNOW_LINE.length; i++) {
    const [x1, y1] = SNOW_LINE[i];
    if (x > x1) continue;
    const [x0, y0] = SNOW_LINE[i - 1];
    return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
  }
  return SNOW_LINE[SNOW_LINE.length - 1][1];
}

/**
 * Whether winters at a place are cold enough for snow to lie at Christmas: north of `SNOW_LAT`, and north of the
 * snow line with its height counted in. `was`: whether snow lay in the part of town the player has just driven out
 * of (null: a place newly arrived at): near the line it stays as it was (`SNOW_SLACK`).
 */
export function snowLies(p: SnowPlace, was: boolean | null = null): boolean {
  if (p.lat < SNOW_LAT) return false;
  const north = p.lat + Math.max(0, p.high ?? 0) / SNOW_M_PER_DEG - snowLine(p.lon);
  return was === null ? north >= 0 : was ? north > -SNOW_SLACK : north >= SNOW_SLACK;
}

/** A part of town as a place for the snow: its middle, and the height of its ground on average (the sea as 0). */
export function snowPlace(centre: { lat: number; lon: number }, grid: { elev: ArrayLike<number> }): SnowPlace {
  let sum = 0;
  for (let i = 0; i < grid.elev.length; i++) sum += Math.max(0, grid.elev[i]);
  return { lat: centre.lat, lon: centre.lon, high: grid.elev.length ? sum / grid.elev.length : 0 };
}

/** set by the page: a city is being guessed, so no snow */
export const snowState = { hidden: false };

function tries(): string[] {
  try {
    return (new URLSearchParams(location.search).get('try') ?? '').split(',');
  } catch {
    return [];
  }
}

/**
 * Whether snow lies now at a place where it can (`lies`: `snowLies`): at Christmas. `?try=snow` in the link:
 * anywhere and on any day; `?try=nosnow`: never.
 */
export function snowTime(lies: boolean, now: Date = new Date(), t: readonly string[] = tries()): boolean {
  if (t.includes('nosnow')) return false;
  if (t.includes('snow')) return true;
  return lies && christmasOn(now, t);
}

/** Whether snow lies at a place now: at Christmas where winters are cold; `?try=snow`, `?try=nosnow`. */
export function snowAt(p: SnowPlace, now: Date = new Date(), t: readonly string[] = tries()): boolean {
  return snowTime(snowLies(p), now, t);
}

/** Whether it snows now, in the game, at a place where snow can lie (`lies`): as `snowTime`, and not while a city is guessed. */
export function snowing(lies: boolean): boolean {
  return !snowState.hidden && snowTime(lies);
}

/**
 * flakes in all (a phone draws fewer). About one in six is in view at a time: the near ones mostly fall outside
 * the picture, as they do, and the box they wrap in is big enough for the picture to turn in.
 */
const FLAKES = 2600;
const FLAKES_SMALL = 1500;
/** a flake's size (m): a big flake's, so that from the camera's 40 to 140 m a fall of them shows */
const FLAKE_M = 0.2;
/** how much snow lies on the roofs and the trees: not all, so that a roof keeps a hint of its colour and a block
 * of houses still shows its roofs one by one */
export const SNOW_LYING = 0.85;
/** the nearest a flake comes to the camera, as a share of the camera's height above the ground */
const NEAR = 0.12;
/** a flake falls from near the camera to the ground in about this long (s) */
const FALL_S = 40;
/** the wind (m/s, east and north): light, from the west */
const WIND: [number, number] = [0.9, -0.25];

const VERTEX = /* glsl */ `
uniform vec2 uDrift;
uniform float uTime;
uniform float uAspect;
uniform float uYaw;
uniform float uSize;
uniform float uPx;
uniform float uBox;
uniform float uFade;
uniform float uRatio;
attribute float aOwn;
varying float vAlpha;

void main() {
  // how far down it is, from near the camera (NEAR) to the ground (1), falling, and again from the top
  float t = fract(position.z + uTime / ${FALL_S.toFixed(1)} * (0.8 + 0.4 * aOwn));
  float f = mix(${NEAR.toFixed(2)}, 1.0, t);
  // where it is over the ground, in the screen's half-height at the ground: it stays there as the camera moves
  // (uDrift) and is carried by the wind, swaying a little; within a square box about the middle of the picture,
  // big enough for the picture to turn in it
  vec2 g = (position.xy * 2.0 - 1.0) * uBox + uDrift + 0.012 * vec2(sin(uTime * 0.9 + aOwn * 41.0), cos(uTime * 0.7 + aOwn * 27.0));
  g = mod(g + uBox, 2.0 * uBox) - uBox;
  // on the screen: turned with the picture (up the screen is uYaw), and nearer the edge the nearer it is
  vec2 up = vec2(cos(uYaw), sin(uYaw));
  vec2 right = vec2(sin(uYaw), -cos(uYaw));
  vec2 s = vec2(dot(g, right), dot(g, up)) / f;
  gl_Position = vec4(s.x / uAspect, s.y, 0.0, 1.0);
  // from 1.6 to 18 of the page's pixels, as on a screen of one pixel to each (the test browser's): in the drawing's
  // own pixels a screen of two to each showed the near flakes half as big, and the picture's pixels change in play
  gl_PointSize = clamp(uSize / f * uPx, 1.6 * uRatio, 18.0 * uRatio);
  // in as it comes down from near the camera, out as it lands; the near ones see-through, as they are blurred
  vAlpha = uFade * smoothstep(0.0, 0.06, t) * (1.0 - smoothstep(0.88, 1.0, t)) * mix(0.5, 0.95, f);
}`;

const FRAGMENT = /* glsl */ `
varying float vAlpha;
void main() {
  float d = length(gl_PointCoord - 0.5);
  float a = vAlpha * (1.0 - smoothstep(0.18, 0.5, d));
  if (a < 0.01) discard;
  gl_FragColor = vec4(0.97, 0.98, 1.0, a);
}`;

/** The view a frame is drawn with: where the camera looks (m, east and north), its height, its turn and lean. */
export interface SnowShot {
  x: number;
  y: number;
  h: number;
  yaw: number;
  tilt: number;
}

/** Flakes falling over the picture, drawn last. Only the numbers below change a frame; the GPU moves them. */
export class Snowfall {
  readonly points: Points;
  private readonly mat: ShaderMaterial;
  private last: { x: number; y: number } | null = null;
  private drift: [number, number] = [0, 0];
  private time = 0;

  constructor(small: boolean) {
    const n = small ? FLAKES_SMALL : FLAKES;
    const pos = new Float32Array(n * 3);
    const own = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      pos[i * 3] = Math.random();
      pos[i * 3 + 1] = Math.random();
      pos[i * 3 + 2] = Math.random();
      own[i] = Math.random();
    }
    const geo = new BufferGeometry();
    geo.setAttribute('position', new BufferAttribute(pos, 3));
    geo.setAttribute('aOwn', new BufferAttribute(own, 1));
    this.mat = new ShaderMaterial({
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      uniforms: {
        uDrift: { value: [0, 0] },
        uTime: { value: 0 },
        uAspect: { value: 1 },
        uYaw: { value: Math.PI / 2 },
        uSize: { value: 0.01 },
        uPx: { value: 400 },
        uBox: { value: 2 },
        uFade: { value: 1 },
        uRatio: { value: 1 },
      },
      transparent: true,
      depthTest: false,
      depthWrite: false,
    });
    this.points = new Points(geo, this.mat);
    this.points.frustumCulled = false;
    this.points.renderOrder = 1000;
    this.points.visible = false;
  }

  /**
   * A frame: `on`, whether it snows; `shot`, the view; `fovY`, the camera's view from top to bottom (°); `aspect`,
   * its width over its height; `pxHalf`, the pixels of half the picture's height; `ratio`, the picture's pixels to
   * each of the page's (the renderer's pixel ratio, which the game lowers on a slow device).
   */
  frame(dt: number, on: boolean, shot: SnowShot, fovY: number, aspect: number, pxHalf: number, ratio = 1): void {
    // from high up (arriving, 1,100 m) the flakes would be specks: they come in as the camera comes down
    const fade = snowFade(shot.h);
    this.points.visible = on && fade > 0;
    if (!this.points.visible) {
      this.last = null;
      return;
    }
    const half = Math.max(1, shot.h) * Math.tan((fovY * Math.PI) / 360);
    // the camera moved: the flakes stay over the same ground (a jump, as to the next square, is not a move);
    // the wind carries them; with the view leaned back they sink down the picture as well
    const [mx, my] = this.last && Math.hypot(shot.x - this.last.x, shot.y - this.last.y) < 60 ? [shot.x - this.last.x, shot.y - this.last.y] : [0, 0];
    this.last = { x: shot.x, y: shot.y };
    const fall = Math.sin(shot.tilt) * 1.2 * dt;
    const box = Math.hypot(aspect, 1) * 1.05;
    this.drift = [wrap(this.drift[0] + (WIND[0] * dt - mx - Math.cos(shot.yaw) * fall) / half, box), wrap(this.drift[1] + (WIND[1] * dt - my - Math.sin(shot.yaw) * fall) / half, box)];
    this.time = (this.time + dt) % (FALL_S * 1000);
    const u = this.mat.uniforms;
    u.uDrift.value = this.drift;
    u.uTime.value = this.time;
    u.uAspect.value = aspect;
    u.uYaw.value = shot.yaw;
    u.uSize.value = FLAKE_M / half;
    u.uPx.value = pxHalf;
    u.uBox.value = box;
    u.uFade.value = fade;
    u.uRatio.value = ratio;
  }
}

/** how much of the snowfall shows with the camera this high (m): all up to 150 m, none from 400 m */
export function snowFade(h: number): number {
  return Math.min(1, Math.max(0, (400 - h) / 250));
}

/** `v` kept within -box … box, as the shader keeps the flakes */
function wrap(v: number, box: number): number {
  return ((((v + box) % (2 * box)) + 2 * box) % (2 * box)) - box;
}
