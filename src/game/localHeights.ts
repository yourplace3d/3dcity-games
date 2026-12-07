/**
 * Heights for buildings the map gives none. The tiles hand such a building 5 m, so a quarter of
 * six-storey blocks whose mappers drew only the outlines comes out as flat slabs between the few
 * houses with a recorded height. Such a building takes the middle height of its nearest recorded
 * neighbours instead, nudged a little so a row of them is not one level roof.
 *
 * Sheds and garages stay low: a small footprint is not raised, and does not pass its height on.
 * Where too little is recorded nearby, the 5 m stays.
 *
 * The neighbours are the recorded buildings of the tile the building stands in (all of it, not only
 * what the square shows), and the guess is made for the whole building: every square that draws it
 * has read that tile, so it comes out the same height in each.
 *
 * A village where nothing is recorded (Altenmarkt: 159 of 170 houses) came out as 5 m boxes, a floor
 * and a half. Where `villageHouse` says so (roofs tiled, a place of low houses), a house-sized building
 * with no recorded neighbours stands two floors instead, 6 to 8.5 m, a little different from house to
 * house.
 */

import { centroid, signedArea, type Polygon, type Pt } from '../geo/polygon';
import type { Projector } from '../geo/projection';
import { tileMetres, type MappedHeight, type TileFrame } from '../geo/tiles';
import { HOUSE_LARGE } from './localColours';

/** a footprint under this is a shed, a garage or a kiosk (m²) */
const SMALL = 45;
/** a building looks this far for recorded neighbours (m), takes the nearest few, and needs this many */
const REACH = 160;
const NEAREST = 9;
const ENOUGH = 4;
const CELL = 80;

export interface HeightCounts {
  /** buildings with a recorded height, those raised to their neighbours', village houses given two floors, and those left at the tiles' 5 m */
  mapped: number;
  neighbours: number;
  village: number;
  low: number;
}

function hash(a: number, b: number): number {
  let h = (Math.imul(a, 0x9e3779b1) ^ Math.imul(b, 0x85ebca6b)) >>> 0;
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d) >>> 0;
  return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
}

/**
 * Raises `height` in place where it was not recorded and the neighbours tell what it should be:
 * `recorded`, the recorded heights of the tiles read (`parseTiles`), each building's own tile's.
 * `whole`: the building's outline before it was cut to the square; `tile`: the tile it stands in.
 * Sizes and distances are measured in the tile's own metres (`tileMetres`), the same from every
 * square; `proj` is the square's. `villageHouse(tile, e, n)`: whether a house at that spot (the
 * square's metres) is one of a village, two floors where nothing is recorded around.
 */
export function localHeights(
  buildings: Array<{ poly: Polygon; height: number; heightKnown: boolean; whole?: Polygon; tile?: string }>,
  recorded: readonly MappedHeight[],
  proj: Projector,
  villageHouse?: (tile: string, e: number, n: number) => boolean,
): HeightCounts {
  const frames = new Map<string, TileFrame>();
  const frameOf = (tile: string) => {
    let f = frames.get(tile);
    if (!f) frames.set(tile, (f = tileMetres(proj, tile)));
    return f;
  };
  const cells = new Map<string, number[]>();
  const cellOf = (tile: string, x: number, y: number) => `${tile}|${Math.floor(x / CELL)}|${Math.floor(y / CELL)}`;
  const at: Pt[] = [];
  recorded.forEach((r, i) => {
    if (r.area < SMALL) return;
    at[i] = frameOf(r.tile).at(r.x, r.y);
    const k = cellOf(r.tile, at[i][0], at[i][1]);
    const list = cells.get(k);
    if (list) list.push(i);
    else cells.set(k, [i]);
  });
  const counts: HeightCounts = { mapped: 0, neighbours: 0, village: 0, low: 0 };
  const rings = Math.ceil(REACH / CELL);
  // the recorded heights are read before any is changed, so a guess never feeds the next guess
  const raised: Array<[number, number]> = [];
  buildings.forEach((b, i) => {
    if (b.heightKnown) return void counts.mapped++;
    // the whole building, also where the square cut a piece off it, in its tile's metres
    const tile = b.tile ?? '';
    const toTile = frameOf(tile);
    const shape = (b.whole ?? b.poly).outer;
    const middle = centroid(shape);
    const [x, y] = toTile.at(...middle);
    const area = Math.abs(signedArea(shape)) * toTile.area;
    if (area < SMALL) return void counts.low++;
    // the nudge comes from the building's shape and size, which are the same on every visit
    const r = hash(Math.round(area * 10), shape.length);
    const near: Array<{ d: number; h: number }> = [];
    for (let dy = -rings; dy <= rings; dy++)
      for (let dx = -rings; dx <= rings; dx++)
        for (const j of cells.get(cellOf(tile, x + dx * CELL, y + dy * CELL)) ?? []) {
          const d = Math.hypot(at[j][0] - x, at[j][1] - y);
          if (d <= REACH) near.push({ d, h: recorded[j].height });
        }
    if (near.length < ENOUGH) {
      if (area <= HOUSE_LARGE && villageHouse?.(tile, middle[0], middle[1])) {
        raised.push([i, Math.round((6 + 2.5 * r) * 10) / 10]);
        return void counts.village++;
      }
      return void counts.low++;
    }
    // as far off, to the millimetre: the lower first, not the one read first. (Parts of one building
    // stand at one spot; each square's metres differ in the last digits, which must not order them.)
    near.sort((p, q) => Math.round(p.d * 1000) - Math.round(q.d * 1000) || p.h - q.h);
    const hs = near.slice(0, NEAREST).map((p) => p.h).sort((p, q) => p - q);
    const mid = hs[hs.length >> 1];
    if (mid <= b.height) return void counts.low++;
    raised.push([i, Math.round(mid * (0.88 + 0.24 * r) * 10) / 10]);
    counts.neighbours++;
  });
  for (const [i, h] of raised) buildings[i].height = h;
  return counts;
}
