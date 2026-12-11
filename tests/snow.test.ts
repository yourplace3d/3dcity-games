import { afterEach, describe, expect, it } from 'vitest';
import { MeshStandardMaterial, type ShaderMaterial } from 'three';
import { snowAt, snowFade, Snowfall, snowing, snowState, SNOW_LAT, SNOW_LYING } from '../src/game/snow';
import { pitchMesh, type Pitch } from '../src/game/pitches';
import { PALETTE, SNOW_PALETTE } from '../src/scene/overlay';
import { SNOW_COVER, snowFragment, snowKey, snowOn, snowVertex } from '../src/scene/snowCover';

const DEC_8 = new Date(2026, 11, 8, 12);
const DEC_27 = new Date(2026, 11, 27, 12);
const NOV_30 = new Date(2026, 10, 30, 12);
const JULY = new Date(2026, 6, 1, 12);

describe('when and where snow lies', () => {
  it('at Christmas: Nuremberg, Berlin, Tokyo', () => {
    expect(snowAt(49.45, DEC_8, [])).toBe(true);
    expect(snowAt(52.52, DEC_8, [])).toBe(true);
    expect(snowAt(35.68, DEC_8, [])).toBe(true);
  });

  it('no difference made between one town\'s winters and another\'s: San Francisco, Lisbon, Seville, Rome, Athens', () => {
    // where it hardly ever snows. A snow line that left them without was built and taken out again on 9 December
    // 2026, on the owner's word: "That's the fun of it … it's just snowing everywhere. No difference"
    for (const lat of [37.77, 38.72, 37.39, 41.9, 37.98]) expect(snowAt(lat, DEC_8, [])).toBe(true);
  });

  it('everywhere on Earth, where it is summer at Christmas or never snows too: Los Angeles, Rio, Sydney, Singapore', () => {
    // the owner, 9 December 2026, of a clip: "ever wanted to see snowfall in Rio?" Until that evening snow lay
    // north of 35° only, so in none of these
    for (const lat of [34.05, -22.9, -33.87, 1.35]) expect(snowAt(lat, DEC_8, [])).toBe(true);
    // the equator, Ushuaia, both poles
    for (const lat of [0, -54.8, -90, 90]) expect(snowAt(lat, DEC_8, [])).toBe(true);
    expect(SNOW_LAT).toBe(-90);
  });

  it('only while the Christmas runs are on: 1 to 26 December', () => {
    expect(snowAt(49.45, NOV_30, [])).toBe(false);
    expect(snowAt(49.45, DEC_27, [])).toBe(false);
    expect(snowAt(49.45, JULY, [])).toBe(false);
    for (const day of [NOV_30, DEC_27, JULY]) expect(snowAt(-22.9, day, [])).toBe(false);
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

  it('not while a city is guessed, north or south', () => {
    snowState.hidden = true;
    expect(snowing(49.45)).toBe(false);
    expect(snowing(-22.9)).toBe(false);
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

  it('a material of its own keeps its own line: the round crowns and the firs are not built as one program', () => {
    // as `trees.ts` makes them: alike in all but the snow's line. three.js builds one program for one key, so the
    // same key gave the firs the crowns' line (no snow on their sides; 8 December 2026)
    const crowns = new MeshStandardMaterial({ roughness: 0.9, metalness: 0, flatShading: true });
    const firs = new MeshStandardMaterial({ roughness: 0.9, metalness: 0, flatShading: true });
    snowOn(crowns, true, 0.3, 0.9);
    snowOn(firs, true, 0, 0.35);
    expect(crowns.customProgramCacheKey()).not.toBe(firs.customProgramCacheKey());
    // and the same snow is the same program
    const more = new MeshStandardMaterial({ roughness: 0.9, metalness: 0, flatShading: true });
    snowOn(more, true, 0, 0.35);
    expect(more.customProgramCacheKey()).toBe(firs.customProgramCacheKey());
    expect(snowKey(false)).toBe('snow-one-0.45-0.80');
  });

  it('a cap: snow only above a height of the shape itself, so the trees keep their green and are not taken for rocks', () => {
    // the owner, on the preview of the rocks (10 December 2026), of Rio's woods in snow: "I think it's trees"; a crown
    // under snow on every face that looks up was a white lump with green edges
    const capped = new MeshStandardMaterial({ roughness: 0.9, metalness: 0, flatShading: true });
    const plain = new MeshStandardMaterial({ roughness: 0.9, metalness: 0, flatShading: true });
    snowOn(capped, true, 0.3, 0.9, [0.55, 0.62]);
    snowOn(plain, true, 0.3, 0.9);
    // its own program: the cap is written into its shader
    expect(capped.customProgramCacheKey()).not.toBe(plain.customProgramCacheKey());
    expect(capped.customProgramCacheKey()).toContain('cap-0.55-0.62');
    const shader = { uniforms: {}, vertexShader: '#include <common>\n#include <begin_vertex>', fragmentShader: '#include <common>\n#include <color_fragment>' };
    capped.onBeforeCompile(shader as never, null as never);
    expect(shader.vertexShader).toContain('vSnowH = position.y;');
    expect(shader.fragmentShader).toContain('uSnow * snowDrift * smoothstep(0.30, 0.90, vSnowUp) * smoothstep(0.55, 0.62, vSnowH));');
    const without = { uniforms: {}, vertexShader: '#include <common>\n#include <begin_vertex>', fragmentShader: '#include <common>\n#include <color_fragment>' };
    plain.onBeforeCompile(without as never, null as never);
    expect(without.vertexShader).not.toContain('vSnowH');
    expect(without.fragmentShader).toContain(snowFragment(0.3, 0.9));
  });

  it('on the sports grounds too, which stayed green in the snow: their turf faces the sky', () => {
    // a football pitch, 100 m by 64 m
    const pitch: Pitch = { outer: [[-50, -32], [50, -32], [50, 32], [-50, 32]], rect: { cx: 0, cy: 0, ux: 1, uy: 0, hl: 50, hw: 32 }, infill: [] };
    const mesh = pitchMesh([pitch], () => 0)!;
    const mat = mesh.material as MeshStandardMaterial;
    expect(mat.customProgramCacheKey()).toContain(snowKey(false));
    // every corner of it looks straight up, so all of it takes the snow, turf and lines
    const n = mesh.geometry.getAttribute('normal');
    for (let i = 0; i < n.count; i++) expect(n.getY(i)).toBeCloseTo(1, 5);
    // and one shader is built for the pitches of every square
    expect((pitchMesh([pitch], () => 0)!.material as MeshStandardMaterial).customProgramCacheKey()).toBe(mat.customProgramCacheKey());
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

  it('a flake is as big on the page on a screen of two pixels to each as of one: its least and most follow', () => {
    const u = (s: Snowfall) => (s.points.material as ShaderMaterial).uniforms;
    const s = new Snowfall(true);
    s.frame(1 / 60, true, shot(0, 0), 42, 1.6, 800, 2);
    expect(u(s).uRatio.value).toBe(2);
    expect(u(s).uPx.value).toBe(800);
    expect((s.points.material as ShaderMaterial).vertexShader).toContain('clamp(uSize / f * uPx, 1.6 * uRatio, 18.0 * uRatio)');
    // as before where the picture has one pixel to each of the page's
    s.frame(1 / 60, true, shot(0, 0), 42, 1.6, 400);
    expect(u(s).uRatio.value).toBe(1);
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

describe('snow in drifts', () => {
  it('thins the snow into patches by a noise read at the place on the ground, and a wall still has none', async () => {
    const { SNOW_PATCH, snowFragment: frag, snowUniforms: uni } = await import('../src/scene/snowCover');
    const data = SNOW_PATCH.value.image.data as Uint8Array;
    // a real spread of thin and thick, not one even white
    expect(Math.max(...data) - Math.min(...data)).toBeGreaterThan(100);
    expect(frag()).toContain('texture2D(uSnowPatch, vSnowXZ');
    expect(frag()).toContain('smoothstep(0.45, 0.80, vSnowUp)');
    expect(uni().uSnowPatch).toBe(SNOW_PATCH);
  });
});
