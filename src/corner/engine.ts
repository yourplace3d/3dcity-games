/**
 * 3DA in the corner page (`public/corner/index.html`): the real map and the real game, drawn through the
 * glasses of a corner. The page keeps everything about the phones (which glass this is, where the eye is, the
 * pairing, the pad); this file loads the town, plays it or follows the phone that plays, and draws.
 *
 * It is built as a file of its own, `corner/3da.js` beside the page (`vite.config.ts`), and the page loads it
 * only when 3DA is asked for. Nothing here is used by the game's own page.
 *
 * The desk, as the page measures it, in metres: x to the viewer's right, y up, z towards the viewer. North in
 * the town lies away from the viewer, as it lies up the screen in the game.
 */

import { Color, Fog, Matrix4, PerspectiveCamera, Quaternion, Vector2, Vector3, Vector4, type Material, type Mesh, type Scene, type WebGLRenderer } from 'three';
import { setAssetBase } from '../base';
import { Game } from '../game/game';
import { BAKED, setBakedFolder } from '../geo/mapCache';
import type { LngLat } from '../geo/projection';
import { money } from '../i18n';
import { CITY_LIST, findPlace } from '../places';
import type { CornerDraw, Snap } from './snap';

// the game's own files (roofs, land cover) lie one folder up from this one; a test build's map beside it
setAssetBase(new URL(/* @vite-ignore */ '../', import.meta.url).href);
setBakedFolder(new URL(/* @vite-ignore */ './map/', import.meta.url).href);

type V3 = [number, number, number];

/** One glass: the lower left, lower right and upper left corner of its picture, as the page lies on it. */
export interface Glass {
  pa: V3;
  pb: V3;
  pc: V3;
}

/** Everything about the desk for one picture. */
export interface Frame {
  /** the glasses this window draws, side by side from the left */
  glass: Glass[];
  /** the eye the picture is drawn for */
  eye: V3;
  /** the point of the desk the view's middle lies on */
  anchor: V3;
  /** metres of town on one metre of desk */
  scale: number;
  /** the town stands on the glass and in front of it (Table), not only behind it */
  open: boolean;
}

/** what the stick and the brake say: x to your right, y away from you, each -1…1 */
export interface Pad {
  x: number;
  y: number;
  brake: boolean;
  /** the handbrake, held: the back wheels lock and the car swings round the way the stick points */
  hand?: boolean;
}

const basis = new Matrix4();
const quat = new Quaternion();
const va = new Vector3();
const vb = new Vector3();
const vc = new Vector3();
const vr = new Vector3();
const vu = new Vector3();
const vn = new Vector3();

/**
 * Point `cam` from the eye through a glass's corners (Kooima's generalised perspective), all in the scene's
 * measure. With `clip` nothing between the eye and the glass is drawn. False when the eye is behind the glass.
 */
export function offAxis(cam: PerspectiveCamera, pa: Vector3, pb: Vector3, pc: Vector3, pe: Vector3, far: number, clip: boolean): boolean {
  vr.subVectors(pb, pa).normalize();
  vu.subVectors(pc, pa).normalize();
  vn.crossVectors(vr, vu).normalize();
  va.subVectors(pa, pe);
  vb.subVectors(pb, pe);
  vc.subVectors(pc, pe);
  const d = -va.dot(vn);
  if (!(d > 1e-6)) return false;
  const near = clip ? d * 0.999 : d * 0.03;
  const k = near / d;
  cam.projectionMatrix.makePerspective(vr.dot(va) * k, vr.dot(vb) * k, vu.dot(vc) * k, vu.dot(va) * k, near, Math.max(far, near * 2));
  cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
  cam.position.copy(pe);
  cam.quaternion.copy(quat.setFromRotationMatrix(basis.makeBasis(vr, vu, vn)));
  cam.updateMatrixWorld(true);
  return true;
}

/** the longest step the game takes, seconds (Game.update and Game.view hold it to this) */
const GAME_STEP = 0.05;
/** the line the town is pressed down along lies this far behind the car (away from the viewer), metres */
const BEHIND = 2;
/** what is left standing of anything in front of that line, metres */
const LOW = 0.3;
/** towards the viewer the ground may rise again a little, metres up per metre */
const NEAR = 0.1;
/** behind the line the ground rises this steeply to its full height, metres up per metre back */
const BACK = 2.2;
/** a house or a tree rises as a whole: from this far in front of the line to this far behind it, by its middle (metres) */
const RISE_FROM = 3;
const RISE_TO = 7;
/** no pressing at all */
const FREE: [number, number, number, number] = [0, 1e7, 0, 0];

/**
 * In front of the car nothing may stand between it and the eye, or the nearest row of houses hides it in
 * every street that runs across (seen from 35° a house of 20 m hides 30 m of ground behind it). So the town
 * is pressed down there, as in the page's own game: in front of the car it lies flat, and from the car back
 * it stands at its full height. A house sinks and rises as a whole, by where the middle of its footprint lies
 * (the game's houses know theirs: `aFoot`, and each corner its height above the ground: `aHag`); so does a
 * tree, by where it stands. Everything else (the ground itself, signs) is held under a line that rises away
 * from the car. Done where the corners are placed, so houses keep their walls and roofs and only sink.
 * `uPress`: where the line lies (scene z), the height left there, the slope towards the viewer, the slope
 * away. `uRise`: from, to, what is left of a house (metres), and 1 while pressing is on.
 */
const PRESS_GLSL = `
vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
{
	vec4 pw = modelMatrix * mvPosition;
#if defined( PRESS_HOUSE )
	float pressBack = uPress.x - ( modelMatrix * vec4( aFoot.x, 0.0, aFoot.y, 1.0 ) ).z;
	pw.y -= uRise.w * max( 0.0, aHag - uRise.z ) * ( 1.0 - smoothstep( -uRise.x, uRise.y, pressBack ) );
#elif defined( USE_INSTANCING )
	vec4 pressAt = modelMatrix * ( instanceMatrix * vec4( 0.0, 0.0, 0.0, 1.0 ) );
	float pressUp = mix( 1.0, max( 0.04, smoothstep( -uRise.x, uRise.y, uPress.x - pressAt.z ) ), uRise.w );
	pw.y = pressAt.y + ( pw.y - pressAt.y ) * pressUp;
#else
	float pressDz = pw.z - uPress.x;
	pw.y = min( pw.y, uPress.y + ( pressDz > 0.0 ? pressDz * uPress.z : -pressDz * uPress.w ) );
#endif
	mvPosition = viewMatrix * pw;
}
gl_Position = projectionMatrix * mvPosition;
`;

export class Corner3da implements CornerDraw {
  readonly game: Game;
  /** set by the page before every picture */
  frame: Frame | null = null;
  viewR = 110;
  reach = 130;
  /** 'idle', 'loading' the streets, 'ready', or 'failed' */
  state: 'idle' | 'loading' | 'ready' | 'failed' = 'idle';
  private readonly cams = [new PerspectiveCamera(), new PerspectiveCamera()];
  private readonly fog = new Fog('#d8d2c2', 1e8, 1e9);
  private readonly uPress = { value: new Vector4(...FREE) };
  private readonly uRise = { value: new Vector4(RISE_FROM, RISE_TO, LOW, 0) };
  /** how the town is pressed down just now; on the phone that only shows, what the other phone said */
  private pressNow: [number, number, number, number] | null = null;
  private told = false;
  private readonly pressed = new WeakSet<Material>();
  private scanned = 0;
  private said = '';
  private saidUntil = 0;
  private loadingAt = '';
  private retryAt = 0;
  /** how much of real time the game got through in its last step: 1, or less on a phone that draws slowly */
  private rate = 1;

  constructor(canvas: HTMLCanvasElement, small: boolean) {
    this.game = new Game(canvas, small);
    this.game.corner = this;
    // there is no little map and no arrow here: the way lies on the road
    this.game.showRoute = true;
    const say = (t: string) => this.say(t);
    this.game.onToast = say;
    this.game.onFlash = say;
    this.game.onRide = say;
    // a station's job: there is no card to answer here, so it is taken
    this.game.onOffer = (_kind, _special, answer) => answer(true);
    this.game.scene.fog = this.fog;
  }

  private say(t: string, ms = 3500): void {
    this.said = t;
    this.saidUntil = performance.now() + ms;
  }

  // ---------------------------------------------------------------- the phone that plays

  /** Load the streets around a place and sit in a car there. */
  async start(at: LngLat): Promise<void> {
    this.state = 'loading';
    try {
      await this.game.start(at);
    } catch (e) {
      this.state = 'failed';
      throw e;
    }
    this.game.openPlay();
    this.game.boardStart();
    this.told = false;
    this.state = 'ready';
  }

  /**
   * One picture of play. `real` is how long ago the last picture was, in seconds: the game takes no step
   * longer than a twentieth of a second, so on a phone that draws more slowly than that it runs slow, and
   * the other phone must be told the speeds as they are by the clock, or it would carry the moment too far.
   */
  play(dt: number, pad: Pad, real = dt): void {
    if (this.state !== 'ready') return;
    this.rate = real > 0 ? Math.min(1, Math.min(dt, GAME_STEP) / real) : 1;
    const m = Math.hypot(pad.x, pad.y);
    this.game.tune(dt);
    this.game.update(dt, { moveX: pad.x, moveY: pad.y, stick: m > 0.12, throttle: 0, steer: 0, brake: pad.brake, handbrake: !!pad.hand });
  }

  /** The button: get out, get in, take a car. */
  action(): void {
    if (this.state === 'ready') this.game.action();
  }

  /** This moment for the other phone; `t` on this phone's clock, ms. */
  snapshot(t: number): Snap {
    const s = this.game.snapshot(t, this.reach + 70);
    s.press = this.pressNow;
    if (this.rate < 1) {
      s.cam[2] *= this.rate;
      s.cam[3] *= this.rate;
      s.pv = [s.pv[0] * this.rate, s.pv[1] * this.rate];
    }
    return s;
  }

  /** The words over the picture: the money and the job at the top, and what was last said. */
  hud(): { top: string; text: string; button: string; inCar: boolean } {
    if (this.state !== 'ready') return { top: '', text: this.state === 'failed' ? 'These streets did not load' : 'Loading the streets…', button: '', inCar: false };
    const h = this.game.hud();
    const job = h.job ? `   ${h.job.care ? '' : Math.max(0, Math.ceil(h.job.left)) + ' s · '}${Math.round(h.job.metres)} m` : h.target ? `   ${Math.round(h.target.metres)} m` : '';
    return { top: money(h.cash) + job, text: performance.now() < this.saidUntil ? this.said : '', button: h.hint === 'wrecked' ? '' : h.hint, inCar: !!this.game.car };
  }

  // ---------------------------------------------------------------- the phone that only shows

  /**
   * Draw the moment `s` of the phone that plays, `age` seconds on. Loads the square it is in when that is
   * another one. What this phone is doing: 'ok', 'loading', or 'failed' (it tries again by itself).
   */
  show(s: Snap, dt: number, age: number): 'ok' | 'loading' | 'failed' {
    const g = this.game;
    const key = `${s.o[0]},${s.o[1]}`;
    if (s.nx) g.prefetchSquare({ lon: s.nx[0], lat: s.nx[1] });
    if (!g.world || !g.sameSquare(s)) {
      const now = performance.now();
      if (this.loadingAt !== key && now > this.retryAt) {
        this.loadingAt = key;
        this.state = 'loading';
        g.followSquare({ lon: s.o[0], lat: s.o[1] })
          .then(() => (this.state = 'ready'))
          .catch(() => {
            this.state = 'failed';
            this.retryAt = performance.now() + 5000;
          })
          .finally(() => (this.loadingAt = ''));
      }
      return this.state === 'failed' ? 'failed' : 'loading';
    }
    this.told = true;
    // the line the town is pressed down along goes with the car, which has moved on since
    this.pressNow = s.press ? [s.press[0] - s.pv[1] * age, s.press[1], s.press[2], s.press[3]] : null;
    g.follow(s, dt, age);
    return 'ok';
  }

  // ---------------------------------------------------------------- drawing

  private readonly size = new Vector2();
  private readonly pa = new Vector3();
  private readonly pb = new Vector3();
  private readonly pc = new Vector3();
  private readonly pe = new Vector3();
  private readonly at = new Vector3();
  private readonly black = new Color('#000');
  private readonly was = new Color();

  render(r: WebGLRenderer, scene: Scene, x: number, y: number, gy: number): void {
    const f = this.frame;
    if (!f || !f.glass.length) return;
    const S = f.scale;
    const toScene = (p: V3, out: Vector3) => out.set(x + (p[0] - f.anchor[0]) * S, gy + (p[1] - f.anchor[1]) * S, -y + (p[2] - f.anchor[2]) * S);
    toScene(f.eye, this.pe);
    this.at.set(x, gy, -y);
    this.press(f);
    this.patch(performance.now());
    r.getSize(this.size);
    const n = f.glass.length;
    const w = this.size.x / n;
    r.setScissorTest(n > 1);
    f.glass.forEach((g, k) => {
      r.setViewport(k * w, 0, w, this.size.y);
      r.setScissor(k * w, 0, w, this.size.y);
      toScene(g.pa, this.pa);
      toScene(g.pb, this.pb);
      toScene(g.pc, this.pc);
      // metres of town across this glass
      const across = this.pa.distanceTo(this.pb);
      const reach = this.pe.distanceTo(this.at) + across * 5;
      const cam = this.cams[k];
      if (!offAxis(cam, this.pa, this.pb, this.pc, this.pe, reach, !f.open)) {
        r.getClearColor(this.was);
        r.setClearColor(this.black);
        r.clear();
        r.setClearColor(this.was);
        return;
      }
      // the far end fades into the ground's colour, by the depth along this glass's own direction; a glass
      // that lies flat looks down at the ground and has no far end
      if (Math.abs(vn.y) > 0.7) {
        this.fog.near = 1e8;
        this.fog.far = 1e9;
      } else {
        const deep = -va.copy(this.at).sub(this.pe).dot(vn);
        this.fog.near = deep + across * 0.9;
        this.fog.far = deep + across * 2.6;
      }
      r.render(scene, cam);
    });
    r.setScissorTest(false);
    r.setViewport(0, 0, this.size.x, this.size.y);
  }

  /** Where the town is pressed down for this picture. */
  private press(f: Frame): void {
    if (!this.told) {
      this.pressNow = null;
      if (f.open && this.game.world) {
        const [px, py] = this.game.pos();
        this.pressNow = [-py - BEHIND, this.game.world.groundY(px, py) + LOW, NEAR, BACK];
      }
    }
    this.uPress.value.set(...(this.pressNow ?? FREE));
    this.uRise.value.w = this.pressNow ? 1 : 0;
  }

  /** Every material of the town learns to be pressed down; looked through again now and then, as trees and squares arrive. */
  private patch(now: number): void {
    const group = this.game.world?.model.group;
    if (!group || now - this.scanned < 700) return;
    this.scanned = now;
    group.traverse((o) => {
      const mats = (o as Mesh).material;
      if (!mats) return;
      for (const m of ([] as Material[]).concat(mats)) {
        if (this.pressed.has(m)) continue;
        this.pressed.add(m);
        if (!('isMeshStandardMaterial' in m || 'isMeshLambertMaterial' in m || 'isMeshBasicMaterial' in m || 'isMeshPhongMaterial' in m)) continue;
        // the game's houses: every corner knows its house's middle and its own height above the ground
        const geo = (o as Mesh).geometry;
        const house = !!geo.getAttribute('aFoot') && !!geo.getAttribute('aHag');
        const before = m.onBeforeCompile;
        const key = m.customProgramCacheKey;
        m.onBeforeCompile = (shader, renderer) => {
          before.call(m, shader, renderer);
          let v = shader.vertexShader;
          if (!v.includes('#include <project_vertex>')) return;
          shader.uniforms.uPress = this.uPress;
          shader.uniforms.uRise = this.uRise;
          let head = 'uniform vec4 uPress;\nuniform vec4 uRise;\n';
          if (house) {
            head += '#define PRESS_HOUSE\n';
            if (!v.includes('attribute vec2 aFoot;')) head += 'attribute vec2 aFoot;\n';
            if (!v.includes('attribute float aHag;')) head += 'attribute float aHag;\n';
          }
          shader.vertexShader = head + v.replace('#include <project_vertex>', PRESS_GLSL);
        };
        m.customProgramCacheKey = () => key.call(m) + (house ? '|press-house' : '|press');
        m.needsUpdate = true;
      }
    });
  }
}

/** A new one on a canvas of its own; `small` for a phone (coarser pictures, as in the game). */
export function open3da(canvas: HTMLCanvasElement, small = false): Corner3da {
  return new Corner3da(canvas, small);
}

/** A place by its name, as the game's search finds it; null when there is none. */
export async function placeNamed(q: string): Promise<{ name: string; at: LngLat } | null> {
  const f = await findPlace(q);
  return typeof f === 'string' ? null : { name: f.name ?? f.where ?? q, at: f.at };
}

/** the cities the game knows by heart */
export const CITIES = CITY_LIST;
/** a test build plays in one district only (`VITE_BAKED_AT`): "lat,lon", or '' */
export const BAKED_AT = BAKED;

// The page's way in. It is a plain page, not built with the game: it loads this file and finds 3DA here
// (the build keeps nothing that a file of its own only exports).
(globalThis as unknown as { corner3da: unknown }).corner3da = { open: open3da, placeNamed, CITIES, BAKED_AT };
