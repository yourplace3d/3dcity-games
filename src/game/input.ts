/**
 * Keys and touch. Keys drive like a car (gas, brake, steer); the touch stick points where you
 * want to go on the screen, and the car turns that way. On foot both walk by screen direction.
 */

export interface Input {
  /** direction on the screen, x right and y up, length 0…1 (keys on foot, or the stick) */
  moveX: number;
  moveY: number;
  /** whether the direction comes from the touch stick */
  stick: boolean;
  /** keys in a car */
  throttle: number;
  steer: number;
  brake: boolean;
  handbrake: boolean;
}

const KEYS: Record<string, string> = {
  ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
  Space: 'handbrake', KeyE: 'action', KeyF: 'action', Enter: 'action', KeyR: 'reset', KeyG: 'route', KeyM: 'map', KeyC: 'camera',
};

export class Controls {
  private readonly down = new Set<string>();
  private stickId: number | null = null;
  private stickFrom = { x: 0, y: 0 };
  private stickAt = { x: 0, y: 0 };
  private brakeId: number | null = null;
  private handId: number | null = null;
  private handBtn: HTMLElement | null = null;
  /** The pedal is let go (it is hidden once you're out of the car, and the release may never come). */
  releaseBrake(): void {
    this.brakeId = null;
    this.brakeBtn.classList?.remove('held');
  }
  /** The handbrake's button is let go (it is hidden once you're out of the car). */
  releaseHand(): void {
    this.handId = null;
    this.handBtn?.classList.remove('held');
  }
  /**
   * A handbrake to hold on a touch screen, for whoever gives one (the corner trial, `corner/host.ts`; the game's
   * own touch layout has none, a hard turn with the brake slides the car there). Space on a keyboard.
   */
  addHandbrake(btn: HTMLElement): void {
    this.handBtn = btn;
    btn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (!this.enabled || this.handId !== null) return;
      this.handId = e.pointerId;
      btn.setPointerCapture(e.pointerId);
      btn.classList.add('held');
    });
    for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) btn.addEventListener(ev, (e) => {
      if (e.pointerId === this.handId) this.releaseHand();
    });
  }
  /**
   * A stick and buttons somewhere else (the corner trial's other phone, `corner/host.ts`), asked at every read:
   * x right and y up as the screen is seen, length 0…1. Null while there are none.
   */
  far: (() => { x: number; y: number; brake: boolean; hand: boolean } | null) | null = null;
  /** called once per press */
  onAction: () => void = () => undefined;
  onReset: () => void = () => undefined;
  onRoute: () => void = () => undefined;
  onMap: () => void = () => undefined;
  onCamera: () => void = () => undefined;
  private active = false;

  get enabled(): boolean { return this.active; }
  set enabled(value: boolean) {
    this.active = value;
    if (!value) this.clear();
  }

  /** A menu or lost focus ends the gesture, even if its release never reaches the page. */
  private clear(): void {
    this.down.clear();
    this.stickId = this.brakeId = null;
    this.knob.parentElement!.hidden = true;
    this.brakeBtn.classList?.remove('held');
    this.releaseHand();
  }

  constructor(pad: HTMLElement, private readonly knob: HTMLElement, actionBtn: HTMLElement, private readonly brakeBtn: HTMLElement) {
    addEventListener('keydown', (e) => {
      const k = KEYS[e.code];
      if (!k || !this.enabled || e.metaKey || e.ctrlKey || e.altKey) return;
      if ((e.target as HTMLElement | null)?.closest?.('input, textarea')) return;
      e.preventDefault();
      if (e.repeat) return;
      if (k === 'action') this.onAction();
      else if (k === 'reset') this.onReset();
      else if (k === 'route') this.onRoute();
      else if (k === 'map') this.onMap();
      else if (k === 'camera') this.onCamera();
      else this.down.add(k);
    });
    addEventListener('keyup', (e) => {
      const k = KEYS[e.code];
      if (k) this.down.delete(k);
    });
    addEventListener('blur', () => this.clear());
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.clear(); });

    pad.addEventListener('pointerdown', (e) => {
      if (this.stickId !== null || !this.enabled) return;
      this.stickId = e.pointerId;
      pad.setPointerCapture(e.pointerId);
      this.stickFrom = { x: e.clientX, y: e.clientY };
      this.stickAt = { ...this.stickFrom };
      knob.parentElement!.style.left = `${e.clientX}px`;
      knob.parentElement!.style.top = `${e.clientY}px`;
      knob.parentElement!.hidden = false;
      this.drawKnob();
    });
    pad.addEventListener('pointermove', (e) => {
      if (e.pointerId !== this.stickId) return;
      this.stickAt = { x: e.clientX, y: e.clientY };
      this.drawKnob();
    });
    const end = (e: PointerEvent) => {
      if (e.pointerId !== this.stickId) return;
      this.stickId = null;
      knob.parentElement!.hidden = true;
    };
    pad.addEventListener('pointerup', end);
    pad.addEventListener('pointercancel', end);
    pad.addEventListener('lostpointercapture', end);

    actionBtn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (this.enabled) this.onAction();
    });
    brakeBtn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (!this.enabled || this.brakeId !== null) return;
      this.brakeId = e.pointerId;
      brakeBtn.setPointerCapture(e.pointerId);
      brakeBtn.classList?.add('held');
    });
    for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) brakeBtn.addEventListener(ev, (e) => {
      if (e.pointerId !== this.brakeId) return;
      this.brakeId = null;
      brakeBtn.classList?.remove('held');
    });
  }

  private stickVector(): [number, number] {
    if (this.stickId === null) return [0, 0];
    const R = 56;
    let x = (this.stickAt.x - this.stickFrom.x) / R;
    let y = -(this.stickAt.y - this.stickFrom.y) / R;
    const m = Math.hypot(x, y);
    if (m > 1) {
      x /= m;
      y /= m;
    }
    return m < 0.12 ? [0, 0] : [x, y];
  }

  private drawKnob(): void {
    const [x, y] = this.stickVector();
    this.knob.style.transform = `translate(${x * 56}px, ${-y * 56}px)`;
  }

  read(): Input {
    const d = this.down;
    const kx = (d.has('right') ? 1 : 0) - (d.has('left') ? 1 : 0);
    const ky = (d.has('up') ? 1 : 0) - (d.has('down') ? 1 : 0);
    let [sx, sy] = this.stickVector();
    const f = this.active ? (this.far?.() ?? null) : null;
    if (f && sx === 0 && sy === 0 && Math.hypot(f.x, f.y) >= 0.12) {
      const m = Math.max(1, Math.hypot(f.x, f.y));
      sx = f.x / m;
      sy = f.y / m;
    }
    const stick = sx !== 0 || sy !== 0;
    const km = Math.hypot(kx, ky) || 1;
    return {
      moveX: stick ? sx : kx / km,
      moveY: stick ? sy : ky / km,
      stick,
      throttle: ky,
      steer: -kx,
      brake: this.brakeId !== null || !!f?.brake,
      handbrake: d.has('handbrake') || this.handId !== null || !!f?.hand,
    };
  }
}
