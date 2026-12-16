/**
 * The town drawn through the glasses of a corner: what the corner page (`public/corner/index.html`) asks of
 * the game. It needs only a `Game`, whoever made it: the corner page's own cut-down one (`engine.ts`), or the
 * game's own page shown in a frame inside the corner page (`inGame.ts`).
 *
 * The desk, as the page measures it, in metres: x to the viewer's right, y up, z towards the viewer. North in
 * the town lies away from the viewer, as it lies up the screen in the game.
 */

import { Color, Fog, Matrix4, PerspectiveCamera, Quaternion, Vector2, Vector3, Vector4, type Camera, type Material, type Mesh, type Scene, type WebGLRenderer } from 'three';
import type { Game } from '../game/game';
import type { CornerDraw, Snap } from './snap';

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
  /** Radians of tilt from the fixed seat and the desired depression angle. */
  tilt?: number;
}

/** Rotate eye and both glasses rigidly about the car. North points toward negative scene Z. */
export function deskRotation(tilt: number, heading: number, out = new Matrix4()): Matrix4 {
  return out.makeRotationY(heading - Math.PI / 2).multiply(pitch.makeRotationX(tilt));
}
const pitch = new Matrix4();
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
export const GAME_STEP = 0.05;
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
 * `uPress`: distance along the view heading, the height left there, the slope towards the viewer, the slope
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
	float pressBack = dot( uForward, ( modelMatrix * vec4( aFoot.x, 0.0, aFoot.y, 1.0 ) ).xz ) - uPress.x;
	pw.y -= uRise.w * max( 0.0, aHag - uRise.z ) * ( 1.0 - smoothstep( -uRise.x, uRise.y, pressBack ) );
#elif defined( USE_INSTANCING )
	vec4 pressAt = modelMatrix * ( instanceMatrix * vec4( 0.0, 0.0, 0.0, 1.0 ) );
	float pressUp = mix( 1.0, max( 0.04, smoothstep( -uRise.x, uRise.y, dot( uForward, pressAt.xz ) - uPress.x ) ), uRise.w );
	pw.y = pressAt.y + ( pw.y - pressAt.y ) * pressUp;
#else
	float pressDz = uPress.x - dot( uForward, pw.xz );
	pw.y = min( pw.y, uPress.y + ( pressDz > 0.0 ? pressDz * uPress.z : -pressDz * uPress.w ) );
#endif
	mvPosition = viewMatrix * pw;
}
gl_Position = projectionMatrix * mvPosition;
`;

export class CornerView implements CornerDraw {
  /** set before every picture by whoever knows the desk; or asked for, see `source` */
  frame: Frame | null = null;
  /** when set, asked for the desk at every picture (the game's own page asks the corner page around it) */
  source: (() => Frame | null) | null = null;
  chase = false;
  private desk: Snap['desk'];
  private readonly rotation = new Matrix4();
  private readonly uForward = { value: new Vector2(0, -1) };
  viewR = 110;
  reach = 130;
  /** how much of real time the game got through in its last step: 1, or less on a phone that draws slowly */
  rate = 1;
  /** the camera the first glass was last drawn with: what the game puts over the picture goes by it */
  camera: Camera | null = null;
  private readonly cams = [new PerspectiveCamera(), new PerspectiveCamera()];
  private readonly fog = new Fog('#d8d2c2', 1e8, 1e9);
  private readonly uPress = { value: new Vector4(...FREE) };
  private readonly uRise = { value: new Vector4(RISE_FROM, RISE_TO, LOW, 0) };
  /** how the town is pressed down just now; on the phone that only shows, what the other phone said */
  protected pressNow: [number, number, number, number] | null = null;
  protected told = false;
  private readonly pressed = new WeakSet<Material>();
  private scanned = 0;

  constructor(readonly game: Game) {
    game.corner = this;
    game.scene.fog = this.fog;
  }

  /** This moment for the other phone; `t` on the clock the two phones compare, ms. */
  snapshot(t: number): Snap {
    const s = this.game.snapshot(t, this.reach + 70);
    s.press = this.pressNow;
    s.desk = this.desk;
    if (this.rate < 1) {
      if (s.turn) s.turn[1] *= this.rate;
      s.cam[2] *= this.rate;
      s.cam[3] *= this.rate;
      s.pv = [s.pv[0] * this.rate, s.pv[1] * this.rate];
    }
    return s;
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
    const f = this.source ? this.source() : this.frame;
    if (!f || !f.glass.length) return;
    const S = f.scale;
    this.chase = f.tilt !== undefined;
    this.desk = f.tilt === undefined ? undefined : { tilt: f.tilt, scale: S, open: f.open, eye: f.eye, anchor: f.anchor };
    const heading = this.chase ? this.game.viewHeading : Math.PI / 2;
    this.uForward.value.set(Math.cos(heading), -Math.sin(heading));
    deskRotation(f.tilt ?? 0, heading, this.rotation);
    this.at.set(x, gy, -y);
    const toScene = (p: V3, out: Vector3) => out.set(p[0] - f.anchor[0], p[1] - f.anchor[1], p[2] - f.anchor[2])
      .multiplyScalar(S).applyMatrix4(this.rotation).add(this.at);
    toScene(f.eye, this.pe);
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
      const across = this.chase ? Math.max(this.pa.distanceTo(this.pb), this.pa.distanceTo(this.pc)) : this.pa.distanceTo(this.pb);
      const reach = this.pe.distanceTo(this.at) + (this.chase ? 260 : across * 5);
      const cam = this.cams[k];
      if (!offAxis(cam, this.pa, this.pb, this.pc, this.pe, reach, !f.open)) {
        r.getClearColor(this.was);
        r.setClearColor(this.black);
        r.clear();
        r.setClearColor(this.was);
        return;
      }
      if (k === 0) this.camera = cam;
      // the far end fades into the ground's colour, by the depth along this glass's own direction; a glass
      // that lies flat looks down at the ground and has no far end
      if (Math.abs(vn.y) > 0.7) {
        this.fog.near = 1e8;
        this.fog.far = 1e9;
      } else {
        const deep = -va.copy(this.at).sub(this.pe).dot(vn);
        this.fog.near = deep + (this.chase ? 65 : across * 0.9);
        this.fog.far = deep + (this.chase ? 190 : across * 2.6);
      }
      r.render(scene, cam);
    });
    r.setScissorTest(false);
    r.setViewport(0, 0, this.size.x, this.size.y);
  }

  /** Where the town is pressed down for this picture. */
  private press(f: Frame): void {
    // Recompute in the rotating frame on both phones, including the predicted car position.
    if (!this.told || this.chase) {
      this.pressNow = null;
      if (f.open && this.game.world) {
        const [px, py] = this.game.pos();
        const forward = this.uForward.value;
        this.pressNow = [px * forward.x - py * forward.y + BEHIND, this.game.world.groundY(px, py) + LOW, NEAR, BACK];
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
          shader.uniforms.uForward = this.uForward;
          shader.uniforms.uPress = this.uPress;
          shader.uniforms.uRise = this.uRise;
          let head = 'uniform vec2 uForward;\nuniform vec4 uPress;\nuniform vec4 uRise;\n';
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
