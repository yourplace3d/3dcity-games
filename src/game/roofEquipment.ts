import { pointInRing, ringBounds, signedArea } from '../geo/polygon';
import type { Projector } from '../geo/projection';
import { roofFrame, roofRise } from '../geo/roof';
import { tileMetres } from '../geo/tileMetres';
import type { BuildingSpec } from '../scene/buildingsMesh';
import { houseDraw, houseSeed } from './localColours';
import type { RoofShapesInput } from './roofShapes';

export const BOX_LIMIT = 30;
export interface RoofBox {
  x: number; y: number; elevation: number;
  width: number; height: number; depth: number;
  yaw: number; pitch: number; colour: number;
}

/** Small, deliberately local guesses. Keep unknown areas plain. */
export function roofRegion(lat: number, lon: number) {
  if (lat > 48.6 && lat < 49.1 && lon > 2 && lon < 2.7) return 'paris';
  if (lat > 47.4 && lat < 55.1 && lon > 6 && lon < 15) return 'central';
  if (lat > 35 && lat < 36.2 && lon > 138.9 && lon < 140.4) return 'tokyo';
  if (lat > 40.45 && lat < 41 && lon > -74.3 && lon < -73.6) return 'nyc';
  if (lat > -24.4 && lat < -21.8 && lon > -47.5 && lon < -42.7) return 'brazil';
  if (lat > 32 && lat < 41 && lon > 12 && lon < 36) return 'med';
}

/** The same recipe in both render paths. No extra map requests. Boxes live
 * entirely in visual space, in metres above the same grid minimum as the roof. */
export function roofEquipment(pieces: BuildingSpec[], proj: Projector, sights: RoofShapesInput['sights'],
    elevations: Float32Array, tops: Float32Array, min: number) {
  const boxes: RoofBox[] = [];
  for (let i = 0; i < pieces.length && boxes.length <= BOX_LIMIT - 4; i++) {
    const s = pieces[i], poly = s.whole ?? s.poly;
    if (s.minHeight > 0.5 || poly.holes.length || tops[i] < 4) continue;
    const [l,b,r,t] = ringBounds(poly.outer);
    if (sights?.some(p => p.x > l-10 && p.x < r+10 && p.y > b-10 && p.y < t+10)) continue;
    const { lat, lon } = proj.toLngLat((l+r)/2, (b+t)/2);
    const region = roofRegion(lat, lon);
    if (!region) continue;
    const slope = s.roof;
    if (slope && region !== 'central' && region !== 'paris') continue;
    const area = Math.abs(signedArea(poly.outer)) * tileMetres(proj, s.tile ?? '').area;
    if (area < 60 || area > 1050) continue;
    const { seed } = houseSeed(s.id, poly.outer, area);
    const u = houseDraw(seed, area, 0x7d49b1);
    if (u > (slope || region === 'paris' ? 0.65 : 0.38)) continue;
    const f = slope ?? roofFrame(poly, 'gabled', tops[i]);
    if (!f || f.halfW < 3 || f.halfL < 4) continue;
    const { ux, uy, cx, cy } = f;
    const yaw = Math.atan2(uy, ux);
    const top = elevations[i] - min + tops[i];
    const eaves = slope && !s.floors ? Math.max(top - slope.rise, elevations[i] - min + 0.5) : top;
    const start = boxes.length;
    let fits = true;
    const box = (a: number, v: number, base: number, width: number, height: number, depth: number,
                 colour: number, pitch = 0) => {
      const x = cx + a * ux - v * uy, y = cy + a * uy + v * ux;
      // Use the actual piece, including any clipping at a passage or map edge.
      for (const da of [-width/2, width/2]) for (const dv of [-depth/2, depth/2]) {
        if (!pointInRing([x+da*ux-dv*uy, y+da*uy+dv*ux], s.poly.outer)) fits = false;
      }
      boxes.push({ x, y, elevation: base + height/2, width, height, depth, colour, yaw, pitch });
    };
    if (slope && slope.shape !== 'pyramidal' && region === 'central' && u < 0.25) {
      // One glazed skylight or two dark panels. Place them on the south-facing plane.
      const v = (ux > 0 ? -1 : 1) * f.halfW * 0.52;
      const rise = roofRise(slope, cx-v*uy, cy+v*ux);
      const pitch = -Math.atan(slope.rise / slope.halfW) * Math.sign(v);
      const solar = u < 0.13;
      for (const a of solar ? [-0.86, 0.86] : [0]) {
        box(a, v, eaves+rise+0.055, solar ? 1.65 : 1.05, 0.12, 1.65, solar ? 0x34485b : 0x92b5c7, pitch);
      }
    } else if (slope || region === 'paris') {
      const apex = eaves + (slope?.rise ?? 0);
      const a = Math.min(1.7, f.halfL * 0.25);
      box(a, 0, apex-1.6, 1.32, 2.55, 0.76, region === 'paris' ? 0xd8c6aa : 0xa66448);
      box(a, 0, apex+0.95, 1.54, 0.18, 0.94, 0x685e54);
      if (region === 'paris') for (const offset of [-0.36, 0.36]) {
        box(a+offset, 0, apex+1.13, 0.36, 0.5, 0.36, 0xb06342);
      }
    } else if (region === 'brazil' || region === 'med' || (region === 'nyc' && tops[i] >= 18 && u < 0.12)) {
      const ny = region === 'nyc';
      const size = ny ? 2.5 : 1.7, h = ny ? 2.75 : 1.25;
      box(0, 0, top, size-0.45, 0.48, size-0.45, 0x766c62);
      box(0, 0, top+0.48, size, h, size, ny ? 0x94684c : region === 'med' ? 0xe9e5d7 : 0x53789a);
      box(0, 0, top+0.48+h, size+0.12, 0.15, size+0.12, 0x515e62);
    } else {
      for (const a of region === 'tokyo' && u < 0.15 ? [-1, 1] : [0]) {
        box(a, 0, top, 1.65, 0.8, 1.25, 0xcfcec5);
        box(a, 0, top+0.8, 1.22, 0.09, 0.88, 0x636e72);
      }
    }
    if (!fits) boxes.length = start;
  }
  return boxes;
}
