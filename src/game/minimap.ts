/**
 * The little map in the corner: the streets around you, north up like the game itself, with the
 * way to the next ring drawn in, the rings, the subway entrances, the police when they're
 * after you, and the circle to search when a car is to be found. The streets of a square are painted once; each frame only moves that picture.
 *
 * The same drawing makes the big map a tap on the little one opens: the whole loaded square,
 * standing still, with you moving on it. Two fingers (or the mouse wheel) bring it closer, up to
 * three times, or further, as far again the other way (4.5 km across), and a finger moves it about.
 * Around the loaded square, the streets are fetched for the map alone (`fetchMapStreets`).
 */

import { fetchMapStreets } from '../geo/tiles';
import type { LineKind } from '../geo/osm';
import type { Pt } from '../geo/polygon';
import type { Game } from './game';
import type { World } from './world';
import { serviceIcon } from './services';
import { subwayIcon, subwayLetter } from './subwaySign';

/** How far the map shows in each direction from you (m). */
/** the doorbell's bell, as drawn on its button in `index.html` (body and clapper, a 24 by 24 box) */
const BELL_PATH =
  'M12 2.4c.8 0 1.45.65 1.45 1.45v.62a6.3 6.3 0 0 1 4.85 6.13v3.9l1.95 2.45v1.05H3.75V17l1.95-2.45v-3.9a6.3 6.3 0 0 1 4.85-6.13v-.62c0-.8.65-1.45 1.45-1.45zM9.55 19.25h4.9a2.45 2.45 0 0 1-4.9 0z';
const RANGE_M = 260;
const BASE_PX = 1200;

const MAJOR = new Set(['motorway', 'primary', 'secondary', 'tertiary']);

/** How close the big map comes: three times the whole square, some 500 m across; and as far again the other way. */
export const MAX_ZOOM = 3;
export const MIN_ZOOM = 1 / 3;

/** A street the map draws: `drive` false (a path) is left out. */
interface MapLine {
  kind: LineKind;
  pts: Pt[];
  drive?: boolean;
}

/** each line's box, for drawing only those in sight */
const lineBoxes = new WeakMap<readonly MapLine[], Float32Array>();
function boxesOf(lines: readonly MapLine[]): Float32Array {
  let b = lineBoxes.get(lines);
  if (b) return b;
  b = new Float32Array(lines.length * 4);
  lines.forEach((l, i) => {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const [x, y] of l.pts) {
      x0 = Math.min(x0, x);
      y0 = Math.min(y0, y);
      x1 = Math.max(x1, x);
      y1 = Math.max(y1, y);
    }
    b!.set([x0, y0, x1, y1], i * 4);
  });
  lineBoxes.set(lines, b);
  return b;
}

export class Minimap {
  private readonly ctx: CanvasRenderingContext2D;
  private base: HTMLCanvasElement | null = null;
  private baseOf: World | null = null;
  /** the place is being guessed: sights keep their star and lose their name */
  secret = false;
  /** a point that blinks: a home picked from the side menu */
  spot: { x: number; y: number } | null = null;
  /** the player's depot (`depot.ts`): an orange ring round its home's mark */
  depot: { x: number; y: number } | null = null;
  /** a door where someone has rung (`doorbellUi.ts`): a gold bell there, to tap on the big map for the way */
  bell: { x: number; y: number } | null = null;
  /**
   * The big map shows only what matters (the owner, 6 December 2026: "It s way too many different small symbols
   * there. Only show the important ones and the actual selected"): no subway entrances, and of the stations, banks
   * and other marks only those at `keep` (the places named on it, the one picked) or of a kind in `keepKinds`.
   */
  quiet = false;
  keep: Array<{ x: number; y: number }> = [];
  keepKinds = new Set<string>();
  /** on the big map, what can be tapped for the way there: a short name under its mark */
  labels: Array<{ x: number; y: number; text: string }> = [];
  /** the big map: how close it is (1: the whole square), where its middle is (m), and the square it was last drawn for */
  private zoom = 1;
  private mid: [number, number] = [0, 0];
  private half = 750;
  private world: World | null = null;
  /** the streets around the square, for the big map from further off, once they have come */
  private around: { of: World; half: number; lines: MapLine[] } | null = null;
  private aroundAsked: World | null = null;
  /** the big map's streets as last drawn, and for which view: drawn again only when that changes */
  private view: HTMLCanvasElement | null = null;
  private viewKey = '';
  private viewOf: World | null = null;

  /** `whole`: show the whole loaded square instead of the streets around you. */
  constructor(private readonly canvas: HTMLCanvasElement, private readonly whole = false) {
    this.ctx = canvas.getContext('2d')!;
  }

  /** The big map back to the whole square. */
  resetView(): void {
    this.zoom = 1;
    this.mid = [0, 0];
  }

  /** Whether the big map is closer than the whole square. */
  get zoomed(): boolean {
    return this.zoom > 1.01;
  }

  /** Fetch the streets around a square for the big map, once per square; it goes on without them. */
  loadAround(world: World): void {
    if (this.aroundAsked === world) return;
    this.aroundAsked = world;
    const half = world.half / MIN_ZOOM;
    fetchMapStreets(world.centre, half * 2)
      .then((lines) => {
        if (this.aroundAsked !== world) return;
        this.around = { of: world, half, lines };
        this.keepInside();
      })
      .catch(() => {
        /* the map shows the loaded square alone */
      });
  }

  /** Metres per CSS pixel of the big map. */
  private perPx(): number {
    return (this.half * 2) / (Math.max(1, this.canvas.clientWidth) * this.zoom);
  }

  /** How far from the square's middle the big map may show: the streets around it once they are here, else the square. */
  private reach(): number {
    return this.around && this.around.of === this.world ? this.around.half : this.half;
  }

  /** Keep the big map's middle where the view stays inside what there is to show. */
  private keepInside(): void {
    const room = Math.max(0, this.reach() - this.half / this.zoom);
    this.mid = [Math.max(-room, Math.min(room, this.mid[0])), Math.max(-room, Math.min(room, this.mid[1]))];
  }

  /** Closer (`f` > 1) or further, keeping the spot under (sx, sy) (CSS pixels on the canvas) where it is. */
  zoomAt(f: number, sx: number, sy: number): void {
    const css = Math.max(1, this.canvas.clientWidth);
    const before = this.perPx();
    const x = this.mid[0] + (sx - css / 2) * before;
    const y = this.mid[1] - (sy - css / 2) * before;
    this.zoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, this.zoom * f));
    const after = this.perPx();
    this.mid = [x - (sx - css / 2) * after, y + (sy - css / 2) * after];
    this.keepInside();
  }

  /** Where a point (local metres) is on the big map, in CSS pixels from its top left. */
  screenOf(x: number, y: number): { x: number; y: number } {
    const css = Math.max(1, this.canvas.clientWidth);
    const k = this.perPx();
    return { x: css / 2 + (x - this.mid[0]) / k, y: css / 2 - (y - this.mid[1]) / k };
  }

  /** Move the big map with a finger by (dx, dy) CSS pixels. */
  pan(dx: number, dy: number): void {
    const k = this.perPx();
    this.mid = [this.mid[0] - dx * k, this.mid[1] + dy * k];
    this.keepInside();
  }

  /**
   * Streets in sight, drawn as lines (the painted picture of the square goes soft close up): `colours`
   * for the small streets and the main ones, `px` the main ones' width in canvas pixels.
   */
  private strokeLines(ctx: CanvasRenderingContext2D, lines: readonly MapLine[], cx: number, cy: number, m: number, W: number, colours: [string, string], px: number): void {
    const box = boxesOf(lines);
    const r = W / (2 * m) + 10;
    ctx.setTransform(m, 0, 0, -m, W / 2 - cx * m, W / 2 + cy * m);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const major of [false, true]) {
      ctx.strokeStyle = colours[major ? 1 : 0];
      ctx.lineWidth = ((major ? 1 : 0.5) * px) / m;
      ctx.beginPath();
      lines.forEach((l, i) => {
        if (l.drive === false || l.kind === 'service' || MAJOR.has(l.kind) !== major) return;
        if (box[i * 4 + 2] < cx - r || box[i * 4] > cx + r || box[i * 4 + 3] < cy - r || box[i * 4 + 1] > cy + r) return;
        ctx.moveTo(l.pts[0][0], l.pts[0][1]);
        for (let k = 1; k < l.pts.length; k++) ctx.lineTo(l.pts[k][0], l.pts[k][1]);
      });
      ctx.stroke();
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }

  /**
   * The big map's streets for a view, drawn once and kept while the view stays: the streets around
   * the square where it shows beyond it (a little dimmer, with the square's edge marked), and the
   * square's own, from its painted picture or, close up, as lines.
   */
  private bigStreets(world: World, W: number, cx: number, cy: number, m: number): HTMLCanvasElement {
    const around = this.around && this.around.of === world ? this.around : null;
    const key = `${W}|${this.zoom}|${cx}|${cy}|${around ? 1 : 0}`;
    if (this.view && this.viewKey === key && this.viewOf === world) return this.view;
    const c = this.view ?? document.createElement('canvas');
    if (c.width !== W || c.height !== W) {
      c.width = W;
      c.height = W;
    }
    const ctx = c.getContext('2d')!;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    // outside what was fetched: open ground
    ctx.fillStyle = '#20242a';
    ctx.fillRect(0, 0, W, W);
    const h = world.half;
    const beyond = W / (2 * m) + Math.max(Math.abs(cx), Math.abs(cy)) > h + 1;
    const px = (W / BASE_PX) * Math.sqrt(this.zoom) * 3.4;
    if (around && beyond) {
      const a = around.half;
      ctx.fillStyle = '#252a31';
      ctx.fillRect(W / 2 - (cx + a) * m, W / 2 - (a - cy) * m, a * 2 * m, a * 2 * m);
      this.strokeLines(ctx, around.lines, cx, cy, m, W, ['#5c636d', '#a7acb3'], Math.max(px, 2));
    }
    // the loaded square: its painted picture at its own size, else its streets as lines
    if (Math.abs(this.zoom - 1) > 0.01) {
      ctx.fillStyle = '#2a2f37';
      ctx.fillRect(W / 2 - (cx + h) * m, W / 2 - (h - cy) * m, h * 2 * m, h * 2 * m);
      this.strokeLines(ctx, world.roads.lines, cx, cy, m, W, ['#7f8792', '#d5d9df'], px);
    } else {
      const k = (m * h * 2) / BASE_PX;
      ctx.setTransform(k, 0, 0, k, W / 2 - ((cx + h) / (h * 2)) * BASE_PX * k, W / 2 - ((h - cy) / (h * 2)) * BASE_PX * k);
      ctx.drawImage(this.streets(world), 0, 0);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
    }
    if (beyond) {
      // where the game is: the loaded square's edge
      ctx.strokeStyle = 'rgba(255, 212, 0, 0.55)';
      ctx.lineWidth = Math.max(1.5, W / 600);
      ctx.setLineDash([W / 90, W / 120]);
      ctx.strokeRect(W / 2 - (cx + h) * m, W / 2 - (h - cy) * m, h * 2 * m, h * 2 * m);
      ctx.setLineDash([]);
    }
    this.view = c;
    this.viewKey = key;
    this.viewOf = world;
    return c;
  }

  /** The streets of a square, painted once. */
  private streets(world: World): HTMLCanvasElement {
    if (this.base && this.baseOf === world) return this.base;
    const c = this.base ?? document.createElement('canvas');
    c.width = BASE_PX;
    c.height = BASE_PX;
    const ctx = c.getContext('2d')!;
    const size = world.half * 2;
    const s = BASE_PX / size;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#2a2f37';
    ctx.fillRect(0, 0, BASE_PX, BASE_PX);
    ctx.setTransform(s, 0, 0, -s, world.half * s, world.half * s);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const major of [false, true]) {
      ctx.strokeStyle = major ? '#d5d9df' : '#7f8792';
      ctx.lineWidth = (major ? 3.4 : 1.7) / s;
      ctx.beginPath();
      for (const l of world.roads.lines) {
        if (!l.drive || l.kind === 'service' || MAJOR.has(l.kind) !== major) continue;
        ctx.moveTo(l.pts[0][0], l.pts[0][1]);
        for (let k = 1; k < l.pts.length; k++) ctx.lineTo(l.pts[k][0], l.pts[k][1]);
      }
      ctx.stroke();
    }
    this.base = c;
    this.baseOf = world;
    return c;
  }

  draw(game: Game): void {
    const el = this.canvas;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const css = el.clientWidth;
    if (!css) return;
    const W = Math.round(css * dpr);
    // a new canvas is 300 × 150: square it even when its width already fits
    if (el.width !== W || el.height !== W) {
      el.width = W;
      el.height = W;
    }
    const ctx = this.ctx;
    const view = game.mapView();
    const world = game.world;
    if (this.whole && (world.half !== this.half || world !== this.world)) {
      this.half = world.half;
      this.world = world;
      this.keepInside();
    }
    const m = (this.whole ? this.zoom : 1) * (W / (2 * (this.whole ? world.half : RANGE_M)));
    // the middle of the picture: you, or the middle of the square (where the big map was moved to)
    const cx = this.whole ? this.mid[0] : view.x;
    const cy = this.whole ? this.mid[1] : view.y;
    /** marks are a little bigger on the big map */
    const big = this.whole ? 1.35 : 1;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (this.whole) {
      ctx.drawImage(this.bigStreets(world, W, cx, cy, m), 0, 0);
    } else {
      // outside the loaded square: open ground
      ctx.fillStyle = '#20242a';
      ctx.fillRect(0, 0, W, W);
      const k = (m * world.half * 2) / BASE_PX;
      ctx.setTransform(k, 0, 0, k, W / 2 - ((cx + world.half) / (world.half * 2)) * BASE_PX * k, W / 2 - ((world.half - cy) / (world.half * 2)) * BASE_PX * k);
      ctx.drawImage(this.streets(world), 0, 0);
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const at = (x: number, y: number): [number, number] => [W / 2 + (x - cx) * m, W / 2 - (y - cy) * m];
    /** A point kept inside the frame: what is further away sits at the edge, in its direction. */
    const pinned = (x: number, y: number): [number, number, boolean] => {
      const [sx, sy] = at(x, y);
      const lim = W / 2 - 7 * dpr;
      const dx = sx - W / 2;
      const dy = sy - W / 2;
      const over = Math.max(Math.abs(dx), Math.abs(dy)) / lim;
      return over > 1 ? [W / 2 + dx / over, W / 2 + dy / over, true] : [sx, sy, false];
    };
    const dot = (x: number, y: number, r: number, fill: string, ring?: string) => {
      ctx.beginPath();
      ctx.arc(x, y, r * dpr * big, 0, Math.PI * 2);
      ctx.fillStyle = fill;
      ctx.fill();
      if (ring) {
        ctx.lineWidth = 1.5 * dpr;
        ctx.strokeStyle = ring;
        ctx.stroke();
      }
    };

    if (view.route && view.route.length > 1) {
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (const [width, colour] of [[5, 'rgba(0,0,0,0.55)'], [3, view.routeColour]] as Array<[number, string]>) {
        ctx.lineWidth = width * dpr * big;
        ctx.strokeStyle = colour;
        ctx.beginPath();
        view.route.forEach(([x, y], i) => {
          const [sx, sy] = at(x, y);
          if (i) ctx.lineTo(sx, sy);
          else ctx.moveTo(sx, sy);
        });
        ctx.stroke();
      }
    }
    /** a symbol the quiet big map leaves out */
    const hush = (x: number, y: number, kind = ''): boolean =>
      this.whole && this.quiet && !this.keepKinds.has(kind) && !this.keep.some((k) => Math.hypot(k.x - x, k.y - y) < 30);
    for (const s of world.stops) {
      if (s.kind !== 'subway' || (this.whole && this.quiet)) continue;
      const [sx, sy] = at(s.x, s.y);
      if (sx < 0 || sy < 0 || sx > W || sy > W) continue;
      const r = (this.whole ? 8 : 5.5) * dpr;
      ctx.drawImage(subwayIcon(subwayLetter(world.centre.lat, world.centre.lon)), sx - r, sy - r, r * 2, r * 2);
    }
    // the big map names the main streets: along the street, and never upside down
    if (this.whole) {
      ctx.font = `600 ${Math.round(10.5 * dpr)}px system-ui, -apple-system, "Segoe UI", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      for (const l of world.streetNames) {
        const w = ctx.measureText(l.name).width;
        // a name longer than its street's piece on the map is left out
        if (w > l.room * m * 1.15) continue;
        const [sx, sy] = at(l.x, l.y);
        let turn = -l.angle;
        // none cut off by the map's edge
        const reachX = (Math.abs(Math.cos(turn)) * w) / 2 + 6 * dpr;
        const reachY = (Math.abs(Math.sin(turn)) * w) / 2 + 6 * dpr;
        if (sx < reachX || sx > W - reachX || sy < reachY || sy > W - reachY) continue;
        if (turn > Math.PI / 2) turn -= Math.PI;
        if (turn < -Math.PI / 2) turn += Math.PI;
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(turn);
        ctx.lineWidth = 3 * dpr;
        ctx.strokeStyle = 'rgba(22, 24, 28, 0.9)';
        ctx.strokeText(l.name, 0, 0);
        ctx.fillStyle = l.rank <= 1 ? '#f4f1ea' : '#c9c4b8';
        ctx.fillText(l.name, 0, 0);
        ctx.restore();
      }
    }
    // fuel, fire and police stations: their symbol
    for (const s of world.services) {
      if (hush(s.x, s.y, s.kind)) continue;
      const [sx, sy] = at(s.x, s.y);
      if (sx < 0 || sy < 0 || sx > W || sy > W) continue;
      const r = (this.whole ? 9 : 7) * dpr;
      ctx.drawImage(serviceIcon(s.kind, !!s.invented), sx - r, sy - r, r * 2, r * 2);
    }
    // what an add-on has marked
    for (const s of world.marks) {
      if (hush(s.x, s.y)) continue;
      const [sx, sy] = at(s.x, s.y);
      if (sx < 0 || sy < 0 || sx > W || sy > W) continue;
      const r = (this.whole ? 9 : 7) * dpr;
      ctx.drawImage(s.icon, sx - r, sy - r, r * 2, r * 2);
    }
    // well-known sights: a gold star, and on the big map the name beside it
    for (const s of world.sights) {
      const [sx, sy] = at(s.x, s.y);
      if (sx < 0 || sy < 0 || sx > W || sy > W) continue;
      const r = 6.5 * dpr * big;
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        const q = i % 2 ? r * 0.45 : r;
        ctx.lineTo(sx + Math.cos(a) * q, sy + Math.sin(a) * q);
      }
      ctx.closePath();
      ctx.fillStyle = '#ffd400';
      ctx.fill();
      ctx.lineWidth = 1.2 * dpr;
      ctx.strokeStyle = '#2a2400';
      ctx.stroke();
      if (this.whole && !this.secret) {
        ctx.font = `600 ${12 * dpr}px system-ui, sans-serif`;
        ctx.textBaseline = 'middle';
        const left = sx > W * 0.7;
        ctx.textAlign = left ? 'right' : 'left';
        const tx = sx + (left ? -1 : 1) * (r + 4 * dpr);
        ctx.lineWidth = 3 * dpr;
        ctx.strokeStyle = 'rgba(16,18,22,0.9)';
        ctx.strokeText(s.name, tx, sy);
        ctx.fillStyle = '#ffe680';
        ctx.fillText(s.name, tx, sy);
      }
    }
    // each package in the colour of its ring
    for (const { at, colour } of view.pickups) {
      const [sx, sy] = pinned(at[0], at[1]);
      dot(sx, sy, 4.5, colour, '#10161c');
    }
    // a car to find: the circle to search, in the pump's orange, and the car once seen
    if (view.zone) {
      const [sx, sy] = at(view.zone.x, view.zone.y);
      ctx.beginPath();
      ctx.arc(sx, sy, Math.max(6 * dpr, view.zone.r * m), 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 138, 31, 0.18)';
      ctx.fill();
      ctx.setLineDash([6 * dpr, 4 * dpr]);
      ctx.lineWidth = 2 * dpr;
      ctx.strokeStyle = '#ff8a1f';
      ctx.stroke();
      ctx.setLineDash([]);
    }
    if (view.sought && Math.floor(performance.now() / 350) % 2 === 0) {
      const [sx, sy] = pinned(view.sought.at[0], view.sought.at[1]);
      dot(sx, sy, 5, view.sought.colour, '#fff');
    }
    if (view.drop) {
      const [sx, sy] = pinned(view.drop[0], view.drop[1]);
      dot(sx, sy, 5.5, '#ffd400', '#2a2400');
    }
    // the player's drivers at work: a small dot in their car's paint, ringed white
    for (const s of view.staff ?? []) {
      const [sx, sy, far] = pinned(s.at[0], s.at[1]);
      if (!far) dot(sx, sy, 3.5, s.colour, '#fff');
    }
    if (view.cops.length && Math.floor(performance.now() / 300) % 2 === 0) {
      for (const [x, y] of view.cops) {
        const [sx, sy, far] = pinned(x, y);
        if (!far) dot(sx, sy, 3.5, '#ff5a4d', '#fff');
      }
    }
    // the depot: an orange ring round its home's mark
    if (this.depot) {
      const [sx, sy, far] = pinned(this.depot.x, this.depot.y);
      if (!far) {
        ctx.beginPath();
        ctx.arc(sx, sy, (this.whole ? 12 : 9.5) * dpr, 0, Math.PI * 2);
        ctx.lineWidth = 2.5 * dpr;
        ctx.strokeStyle = '#ff8a1f';
        ctx.stroke();
      }
    }
    // the doorbell: a gold bell over the door where someone waits (the owner, 6 December 2026: "move the bell ...
    // as clickable in the enlarged minimap")
    if (this.bell && typeof Path2D !== 'undefined') {
      const [sx, sy] = pinned(this.bell.x, this.bell.y);
      const k = ((this.whole ? 20 : 15) * dpr) / 24;
      ctx.save();
      ctx.translate(sx - 12 * k, sy - 12 * k);
      ctx.scale(k, k);
      const p = new Path2D(BELL_PATH);
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.8)';
      ctx.stroke(p);
      ctx.fillStyle = '#ffd400';
      ctx.fill(p);
      ctx.restore();
    }
    // on the big map: the names of what can be tapped for the way there
    if (this.whole && this.labels.length) {
      ctx.font = `600 ${11 * dpr}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.lineJoin = 'round';
      for (const l of this.labels) {
        const [sx, sy] = at(l.x, l.y);
        if (sx < 0 || sy < 0 || sx > W || sy > W) continue;
        ctx.lineWidth = 3 * dpr;
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.75)';
        ctx.strokeText(l.text, sx, sy + 13 * dpr);
        ctx.fillStyle = '#fff';
        ctx.fillText(l.text, sx, sy + 13 * dpr);
      }
    }
    // a home picked from the side menu: a yellow ring that pulses around it
    if (this.spot) {
      const [sx, sy] = pinned(this.spot.x, this.spot.y);
      const t = (performance.now() % 1200) / 1200;
      ctx.beginPath();
      ctx.arc(sx, sy, (12 + 14 * t) * dpr * big, 0, Math.PI * 2);
      ctx.lineWidth = 3 * dpr;
      ctx.strokeStyle = `rgba(255, 212, 0, ${1 - t})`;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(sx, sy, 11 * dpr * big, 0, Math.PI * 2);
      ctx.lineWidth = 2.5 * dpr;
      ctx.strokeStyle = '#ffd400';
      ctx.stroke();
    }
    // you: an arrowhead the way you face
    ctx.save();
    ctx.translate(...at(view.x, view.y));
    ctx.rotate(Math.PI / 2 - view.th);
    ctx.scale(big, big);
    ctx.beginPath();
    ctx.moveTo(0, -7 * dpr);
    ctx.lineTo(5 * dpr, 6 * dpr);
    ctx.lineTo(0, 3 * dpr);
    ctx.lineTo(-5 * dpr, 6 * dpr);
    ctx.closePath();
    ctx.fillStyle = '#fff';
    ctx.fill();
    ctx.lineWidth = 1.5 * dpr;
    ctx.strokeStyle = '#1c1f24';
    ctx.stroke();
    ctx.restore();
    if (this.whole) return;
    // a mark in the corner: this map opens
    const c = W - 13 * dpr;
    const a = 5 * dpr;
    ctx.lineWidth = 1.6 * dpr;
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.beginPath();
    for (const sgn of [1, -1]) {
      ctx.moveTo(c + sgn * a, 13 * dpr - sgn * a + sgn * a * 0.9);
      ctx.lineTo(c + sgn * a, 13 * dpr - sgn * a);
      ctx.lineTo(c + sgn * a - sgn * a * 0.9, 13 * dpr - sgn * a);
    }
    ctx.moveTo(c - a, 13 * dpr + a);
    ctx.lineTo(c + a, 13 * dpr - a);
    ctx.stroke();
  }
}
