import { afterEach, describe, expect, it } from 'vitest';
import type { ShaderMaterial } from 'three';
import { snowAt, snowFade, Snowfall, snowing, snowState, SNOW_LAT, SNOW_LYING } from '../src/game/snow';
import { PALETTE, SNOW_PALETTE } from '../src/scene/overlay';
import { SNOW_COVER, snowFragment, snowVertex } from '../src/scene/snowCover';

const DEC_8 = new Date(2026, 11, 8, 12);
const DEC_27 = new Date(2026, 11, 27, 12);
const NOV_30 = new Date(2026, 10, 30, 12);
const JULY = new Date(2026, 6, 1, 12);

describe('when and where snow lies', () => {
  it('at Christmas, north of 35°: Nuremberg, Berlin, Tokyo', () => {
    expect(snowAt(49.45, DEC_8, [])).toBe(true);
    expect(snowAt(52.52, DEC_8, [])).toBe(true);
    expect(snowAt(35.68, DEC_8, [])).toBe(true);
    expect(SNOW_LAT).toBe(35);
  });

  it('not where it is summer at Christmas or never snows: Los Angeles, Rio, Sydney, Singapore', () => {
    expect(snowAt(34.05, DEC_8, [])).toBe(false);
    expect(snowAt(-22.9, DEC_8, [])).toBe(false);
    expect(snowAt(-33.87, DEC_8, [])).toBe(false);
    expect(snowAt(1.35, DEC_8, [])).toBe(false);
  });

  it('only while the Christmas runs are on: 1 to 26 December', () => {
    expect(snowAt(49.45, NOV_30, [])).toBe(false);
    expect(snowAt(49.45, DEC_27, [])).toBe(false);
    expect(snowAt(49.45, JULY, [])).toBe(false);
  });

  it('?try=snow anywhere on any day, ?try=nosnow never; ?try=christmas and nochristmas carry it', () => {
    expect(snowAt(-22.9, JULY, ['snow'])).toBe(true);
    expect(snowAt(49.45, DEC_8, ['nosnow'])).toBe(false);
    expect(snowAt(49.45, DEC_8, ['christmas', 'nosnow'])).toBe(false);
    expect(snowAt(49.45, JULY, ['christmas'])).toBe(true);
    expect(snowAt(49.45, DEC_8, ['nochristmas'])).toBe(false);
  });

  afterEach(() => {
    snowState.hidden = false;
  });

  it('not while a city is guessed: snow would tell it lies in the north', () => {
    snowState.hidden = true;
    expect(snowing(49.45)).toBe(false);
  });
});

describe('snow lying', () => {
  it('lies white on the fields, parks, lawns and woods; the streets and the ground keep their colours', () => {
    for (const k of ['farmland', 'green', 'forest'] as const) {
      expect(SNOW_PALETTE[k]).toBeDefined();
      expect(SNOW_PALETTE[k]).not.toBe(PALETTE[k]);
    }
    for (const k of ['ground', 'roadFill', 'roadCasing', 'path', 'water'] as const) expect(SNOW_PALETTE[k]).toBeUndefined();
  });

  it('on what faces the sky, by one amount for every material, not all of it', () => {
    expect(snowFragment()).toContain('smoothstep(0.45, 0.80, vSnowUp)');
    expect(snowFragment(0, 0.35)).toContain('smoothstep(0.00, 0.35, vSnowUp)');
    // a mesh of many is stretched by its own matrix: the normal is put right as three.js does for the light
    expect(snowVertex(true)).toContain('dot(snowM[1], snowM[1])');
    expect(snowVertex(false)).not.toContain('instanceMatrix');
    expect(SNOW_COVER.value).toBe(0);
    expect(SNOW_LYING).toBeGreaterThan(0.5);
    expect(SNOW_LYING).toBeLessThan(1);
  });
});

describe('the snowfall', () => {
  const shot = (x: number, y: number, h = 50) => ({ x, y, h, yaw: Math.PI / 2, tilt: 0 });
  const drift = (s: Snowfall) => (s.points.material as ShaderMaterial).uniforms.uDrift.value as [number, number];

  it('shows while it snows, and from high up not at all', () => {
    const s = new Snowfall(false);
    s.frame(0.016, true, shot(0, 0), 42, 1.6, 400);
    expect(s.points.visible).toBe(true);
    s.frame(0.016, false, shot(0, 0), 42, 1.6, 400);
    expect(s.points.visible).toBe(false);
    s.frame(0.016, true, shot(0, 0, 1100), 42, 1.6, 400);
    expect(s.points.visible).toBe(false);
    expect(snowFade(100)).toBe(1);
    expect(snowFade(275)).toBeCloseTo(0.5);
    expect(snowFade(400)).toBe(0);
  });

  it('stays over the ground as the camera moves: a camera going east leaves the flakes behind, to the west', () => {
    const s = new Snowfall(true);
    s.frame(1 / 60, true, shot(0, 0), 42, 1.6, 400);
    const [x0] = drift(s);
    s.frame(1 / 60, true, shot(5, 0), 42, 1.6, 400);
    const [x1] = drift(s);
    // 5 m at 50 m up is a tenth of the screen's half-height and more; the wind's part a frame is tiny
    const half = 50 * Math.tan((42 * Math.PI) / 360);
    expect(x1 - x0).toBeCloseTo(-5 / half, 1);
  });

  it('a jump, as to the next square, is not a move', () => {
    const s = new Snowfall(true);
    s.frame(1 / 60, true, shot(0, 0), 42, 1.6, 400);
    const [x0, y0] = drift(s);
    s.frame(1 / 60, true, shot(1500, -900), 42, 1.6, 400);
    const [x1, y1] = drift(s);
    expect(Math.abs(x1 - x0)).toBeLessThan(0.01);
    expect(Math.abs(y1 - y0)).toBeLessThan(0.01);
  });

  it('keeps its drift within the box the flakes wrap in, however long it snows', () => {
    const s = new Snowfall(true);
    const box = Math.hypot(1.6, 1) * 1.05;
    for (let i = 0; i < 2000; i++) s.frame(0.05, true, shot(i * 3, 0), 42, 1.6, 400);
    const [x, y] = drift(s);
    expect(Math.abs(x)).toBeLessThanOrEqual(box);
    expect(Math.abs(y)).toBeLessThanOrEqual(box);
  });
});
