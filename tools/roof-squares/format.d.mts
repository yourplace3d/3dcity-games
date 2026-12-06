// Types for format.mjs, for the game's tests (tests/roofSquares.test.ts), which make files with it.

type Rgb = [number, number, number];

export interface Estimate {
  n: number;
  /** 0 to 1 */
  share: number;
  red: Rgb | null;
  other: Rgb | null;
  borrowed: boolean;
}

export const VERSION: number;
export const ZOOM: number;
export function cellX(lon: number): number;
export function cellY(lat: number): number;
export function lonOfX(x: number): number;
export function latOfY(y: number): number;
export function squareOfCell(cx: number, cy: number): [number, number];
export function squareName(lat0: number, lon0: number): string;
export function fileName(lat0: number, lon0: number): string;
export function parseSquare(s: string): [number, number] | null;
export function encode(o: { lat0: number; lon0: number; year: number; cells: Array<{ cx: number; cy: number; houses?: Estimate | null; large?: Estimate | null }> }): Uint8Array;
