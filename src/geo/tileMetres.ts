import type { Pt } from './polygon';
import { makeProjector, type Projector } from './projection';

/** A square's metres in a tile's own (`tileMetres`). */
export interface TileFrame {
  /** a spot */
  at(x: number, y: number): Pt;
  /** what one square metre of the square's is in the tile's: a footprint's area times this */
  area: number;
}

/**
 * Metres in a frame fixed to a tile (`tileKey`; centred on its middle), from a square's metres: the
 * same for a spot on the earth from every square. A square's own metres are scaled at its own middle,
 * so they differ from the next square's by a hair (0.01 % for squares 750 m apart): enough to change
 * a size rounded for a nudge, or which of two nearly as far neighbours is the nearer. Both are
 * scaled by longitude and latitude alone (`makeProjector`), so one is the other stretched and moved.
 * No tile ('') keeps the square's metres.
 */
export function tileMetres(proj: Projector, key: string): TileFrame {
  if (!key) return { at: (x, y) => [x, y], area: 1 };
  const [z, tx, ty] = key.split('/').map(Number);
  const n = 2 ** z;
  const lon = ((tx + 0.5) / n) * 360 - 180;
  const lat = (Math.atan(Math.sinh(Math.PI * (1 - (2 * (ty + 0.5)) / n))) * 180) / Math.PI;
  const own = makeProjector({ lat, lon });
  const sx = own.mPerDegLon / proj.mPerDegLon;
  const sy = own.mPerDegLat / proj.mPerDegLat;
  const ox = (proj.center.lon - lon) * own.mPerDegLon;
  const oy = (proj.center.lat - lat) * own.mPerDegLat;
  return { at: (x, y) => [ox + x * sx, oy + y * sy], area: sx * sy };
}
