import { describe, expect, it } from 'vitest';
import { cellX, cellY } from '../src/geo/roofSquares';
import { mapRoofsOf, type ShapesFile } from '../src/geo/roofShapesFile';

describe('recorded roofs on a degree line', () => {
  it('takes a square of about 200 m from every file that has houses in it', () => {
    // the baker files each house by its own point: one square across 52° N has houses in two files
    const lon = 13.4;
    const cx = cellX(lon);
    const cy = cellY(52);
    const file = (square: string, lat: number, n: number): ShapesFile => ({
      square,
      at: (x, y) => (x === cx && y === cy
        ? { n, pitched: n, hipped: 0, points: [{ lon, lat, shape: 'gabled' }] } : null),
    });
    const roofs = mapRoofsOf([file('52,13', 52.0003, 4), file('51,13', 51.9997, 3)]);
    expect(roofs.within(13.39, 51.99, 13.41, 52.01).map(p => p.lat).sort()).toEqual([51.9997, 52.0003]);
    expect(roofs.square(lon, 52)).toEqual({ n: 7, pitched: 7, hipped: 0 });
  });
});
