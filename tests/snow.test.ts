import { afterEach, describe, expect, it } from 'vitest';
import { MeshStandardMaterial, type ShaderMaterial } from 'three';
import { snowAt, snowFade, Snowfall, snowing, snowLies, snowLine, snowPlace, snowState, snowTime, SNOW_LAT, SNOW_LYING } from '../src/game/snow';
import { pitchMesh, type Pitch } from '../src/game/pitches';
import { PALETTE, SNOW_PALETTE } from '../src/scene/overlay';
import { SNOW_COVER, snowFragment, snowKey, snowOn, snowVertex } from '../src/scene/snowCover';

const DEC_8 = new Date(2026, 11, 8, 12);
const DEC_27 = new Date(2026, 11, 27, 12);
const NOV_30 = new Date(2026, 10, 30, 12);
const JULY = new Date(2026, 6, 1, 12);

const NUREMBERG = { lat: 49.45, lon: 11.08, high: 310 };

/**
 * Towns, where they lie (°), how high (m), and whether snow lies there at Christmas: yes where the coldest month is
 * about 6 °C or colder on average, as far as towns are known for it. The snow line was drawn against these.
 */
const TOWNS: Array<[string, number, number, number, boolean]> = [
  // the cities the game knows by heart (`places.ts`)
  ['Berlin', 52.52, 13.405, 35, true], ['Hamburg', 53.55, 9.99, 10, true], ['Munich', 48.14, 11.58, 520, true], ['Cologne', 50.94, 6.96, 50, true],
  ['Frankfurt', 50.11, 8.68, 110, true], ['Stuttgart', 48.78, 9.18, 250, true], ['Nuremberg', 49.45, 11.08, 310, true], ['Freiburg', 48.0, 7.84, 280, true],
  ['Vienna', 48.21, 16.37, 170, true], ['Zurich', 47.38, 8.54, 410, true], ['Paris', 48.86, 2.35, 35, true], ['London', 51.51, -0.13, 15, true],
  ['Amsterdam', 52.37, 4.9, 0, true], ['Brussels', 50.85, 4.35, 60, true], ['Madrid', 40.42, -3.7, 650, false], ['Madrid, the north', 40.47, -3.69, 740, false],
  ['Barcelona', 41.39, 2.17, 12, false], ['Lisbon', 38.72, -9.14, 50, false], ['Rome', 41.9, 12.5, 30, false], ['Milan', 45.46, 9.19, 120, true],
  ['Prague', 50.08, 14.44, 230, true], ['Warsaw', 52.23, 21.01, 100, true], ['Copenhagen', 55.68, 12.57, 10, true], ['Stockholm', 59.33, 18.07, 20, true],
  ['Oslo', 59.91, 10.75, 20, true], ['Helsinki', 60.17, 24.94, 15, true], ['Dublin', 53.35, -6.26, 10, true], ['Istanbul', 41.01, 28.98, 40, true],
  ['Istanbul, Kadıköy', 40.99, 29.03, 20, true], ['Athens', 37.98, 23.73, 90, false], ['New York', 40.76, -73.99, 10, true], ['Los Angeles', 34.05, -118.24, 90, false],
  ['Chicago', 41.88, -87.63, 180, true], ['San Francisco', 37.77, -122.42, 20, false], ['San Francisco, Twin Peaks', 37.75, -122.45, 280, false], ['Seattle', 47.61, -122.33, 50, true],
  ['Boston', 42.36, -71.06, 10, true], ['Washington', 38.91, -77.04, 20, true], ['Toronto', 43.65, -79.38, 80, true], ['Ottawa', 45.42, -75.7, 70, true],
  ['Montreal', 45.5, -73.57, 30, true], ['Vancouver', 49.28, -123.12, 10, true], ['Tokyo', 35.68, 139.77, 20, true], ['Osaka', 34.69, 135.5, 10, false],
  ['Seoul', 37.57, 126.98, 40, true], ['Beijing', 39.9, 116.41, 45, true], ['Miami', 25.76, -80.19, 2, false], ['Mexico City', 19.43, -99.13, 2240, false],
  ['Rio de Janeiro', -22.9, -43.17, 10, false], ['Sydney', -33.87, 151.21, 20, false], ['Cape Town', -33.92, 18.42, 20, false], ['Shanghai', 31.23, 121.47, 5, false],
  ['Delhi', 28.63, 77.22, 215, false], ['Cairo', 30.04, 31.24, 25, false], ['Singapore', 1.35, 103.82, 15, false],
  // mild winters north of 35°: none
  ['Seville', 37.39, -5.98, 10, false], ['Porto', 41.15, -8.61, 80, false], ['Málaga', 36.72, -4.42, 10, false], ['Valencia', 39.47, -0.38, 15, false],
  ['Granada', 37.18, -3.6, 690, false], ['Bilbao', 43.26, -2.93, 20, false], ['Zaragoza', 41.65, -0.88, 240, false], ['Palma', 39.57, 2.65, 15, false],
  ['Bordeaux', 44.84, -0.58, 15, false], ['Toulouse', 43.6, 1.44, 150, false], ['Marseille', 43.3, 5.37, 20, false], ['Nice', 43.7, 7.26, 15, false],
  ['Montpellier', 43.61, 3.88, 30, false], ['Genoa', 44.41, 8.93, 20, false], ['Florence', 43.77, 11.25, 50, false], ['Pisa', 43.72, 10.4, 5, false],
  ['Naples', 40.85, 14.27, 20, false], ['Bari', 41.12, 16.87, 5, false], ['Palermo', 38.12, 13.36, 15, false], ['Catania', 37.5, 15.09, 10, false],
  ['Cagliari', 39.22, 9.12, 10, false], ['Valletta', 35.9, 14.51, 50, false], ['Zadar', 44.12, 15.23, 5, false], ['Split', 43.51, 16.44, 10, false],
  ['Dubrovnik', 42.65, 18.09, 10, false], ['Podgorica', 42.44, 19.26, 45, false], ['Tirana', 41.33, 19.82, 110, false], ['Thessaloniki', 40.64, 22.94, 15, false],
  ['Heraklion', 35.34, 25.13, 30, false], ['Izmir', 38.42, 27.14, 5, false], ['Antalya', 36.9, 30.7, 40, false], ['Adana', 37.0, 35.33, 25, false],
  ['Nicosia', 35.17, 33.36, 150, false], ['Tunis', 36.81, 10.18, 10, false], ['Algiers', 36.75, 3.06, 20, false], ['Tangier', 35.78, -5.81, 20, false],
  ['Ponta Delgada', 37.74, -25.67, 20, false], ['Rasht', 37.28, 49.58, 0, false], ['Sacramento', 38.58, -121.49, 10, false], ['San Jose', 37.34, -121.89, 25, false],
  ['Fresno', 36.74, -119.79, 95, false], ['Bakersfield', 35.37, -119.02, 125, false], ['Redding', 40.59, -122.39, 170, false], ['Eureka', 40.8, -124.16, 10, false],
  ['Las Vegas', 36.17, -115.14, 610, false], ['Las Vegas, Summerlin', 36.19, -115.33, 900, false],
  // cold winters: snow
  ['Sarajevo', 43.86, 18.41, 520, true], ['Sofia', 42.7, 23.32, 560, true], ['Skopje', 42.0, 21.43, 245, true], ['Plovdiv', 42.14, 24.75, 165, true],
  ['Belgrade', 44.79, 20.45, 115, true], ['Bucharest', 44.43, 26.1, 75, true], ['Zagreb', 45.81, 15.98, 125, true], ['Ljubljana', 46.06, 14.51, 295, true],
  ['Budapest', 47.5, 19.04, 105, true], ['Kyiv', 50.45, 30.52, 170, true], ['Moscow', 55.75, 37.62, 150, true], ['Ankara', 39.93, 32.86, 940, true],
  ['Edirne', 41.68, 26.56, 40, true], ['Varna', 43.21, 27.91, 30, true], ['Tbilisi', 41.72, 44.8, 500, true], ['Yerevan', 40.18, 44.51, 1000, true],
  ['Tehran', 35.69, 51.39, 1190, true], ['Baku', 40.41, 49.87, -28, true], ['Turin', 45.07, 7.69, 240, true], ['Bologna', 44.49, 11.34, 55, true],
  ['Venice', 45.44, 12.32, 2, true], ['Lyon', 45.76, 4.84, 175, true], ['Geneva', 46.2, 6.14, 375, true], ['Innsbruck', 47.27, 11.39, 575, true],
  ['Andorra la Vella', 42.51, 1.52, 1020, true], ['Burgos', 42.34, -3.7, 860, true], ['León', 42.6, -5.57, 840, true], ['Ávila', 40.66, -4.7, 1130, true],
  ['Denver', 39.74, -104.99, 1610, true], ['Salt Lake City', 40.76, -111.89, 1290, true], ['Reno', 39.53, -119.81, 1370, true], ['South Lake Tahoe', 38.94, -119.98, 1900, true],
  ['Flagstaff', 35.2, -111.65, 2100, true], ['Santa Fe', 35.69, -105.94, 2190, true], ['Albuquerque', 35.08, -106.65, 1620, true], ['Boise', 43.62, -116.2, 820, true],
  ['Spokane', 47.66, -117.43, 570, true], ['Portland', 45.52, -122.68, 15, true], ['Minneapolis', 44.98, -93.27, 255, true], ['Nashville', 36.16, -86.78, 170, true],
  ['Raleigh', 35.78, -78.64, 95, true], ['Oklahoma City', 35.47, -97.52, 365, true], ['St. John’s', 47.56, -52.71, 60, true], ['Reykjavík', 64.15, -21.94, 20, true],
  ['Sapporo', 43.06, 141.35, 20, true], ['Kyoto', 35.01, 135.77, 50, true], ['Tashkent', 41.3, 69.24, 450, true], ['Almaty', 43.24, 76.89, 800, true],
];

describe('where snow lies at Christmas', () => {
  it('where winters are cold: north of the snow line, a place’s height counted in', () => {
    const wrong = TOWNS.filter(([, lat, lon, high, lies]) => snowLies({ lat, lon, high }) !== lies).map(([name]) => name);
    expect(wrong).toEqual([]);
    expect(TOWNS.length).toBeGreaterThan(140);
  });

  it('not where it hardly ever snows: San Francisco, Lisbon, Seville, Rome (it did, north of 35°, until 9 December 2026)', () => {
    for (const p of [{ lat: 37.77, lon: -122.42 }, { lat: 38.72, lon: -9.14 }, { lat: 37.39, lon: -5.98 }, { lat: 41.9, lon: 12.5 }]) {
      expect(p.lat).toBeGreaterThan(SNOW_LAT);
      expect(snowAt(p, DEC_8, [])).toBe(false);
    }
  });

  it('the line: at 35° across eastern North America and Asia, at 45° on America’s west coast and 46° on Europe’s, down to 40° towards Istanbul', () => {
    expect(snowLine(-74)).toBe(35);
    expect(snowLine(127)).toBe(35);
    expect(snowLine(-122.4)).toBe(45);
    expect(snowLine(-9.14)).toBe(46);
    expect(snowLine(12.5)).toBeGreaterThan(44);
    expect(snowLine(29)).toBeCloseTo(40.5, 1);
    // one line round the earth
    expect(snowLine(180)).toBe(snowLine(-180));
    expect(snowLine(190)).toBeCloseTo(snowLine(-170), 6);
    // never south of 35°
    for (let lon = -180; lon <= 180; lon += 0.5) expect(snowLine(lon)).toBeGreaterThanOrEqual(SNOW_LAT);
  });

  it('a place’s height counts, 150 m as a degree: Reno, Ankara and Burgos lie south of the line and have snow', () => {
    for (const [lat, lon, high] of [[39.53, -119.81, 1370], [39.93, 32.86, 940], [42.34, -3.7, 860]]) {
      expect(snowLies({ lat, lon })).toBe(false);
      expect(snowLies({ lat, lon, high })).toBe(true);
    }
    // 150 m north of the line by height alone: at the line
    expect(snowLies({ lat: 44, lon: -122, high: 149 })).toBe(false);
    expect(snowLies({ lat: 44, lon: -122, high: 151 })).toBe(true);
  });

  it('never south of 35°, however high: Mexico City, Kabul', () => {
    expect(snowLies({ lat: 19.43, lon: -99.13, high: 2240 })).toBe(false);
    expect(snowLies({ lat: 34.53, lon: 69.17, high: 1800 })).toBe(false);
    expect(SNOW_LAT).toBe(35);
  });

  it('a part of town driven into keeps the snow of the one before, near the line', () => {
    // a little north of the line (45° at this longitude), and a little south of it
    const north = { lat: 45.1, lon: -122 };
    const south = { lat: 44.9, lon: -122 };
    expect(snowLies(north)).toBe(true);
    expect(snowLies(south)).toBe(false);
    expect(snowLies(north, false)).toBe(false);
    expect(snowLies(south, true)).toBe(true);
    expect(snowLies(north, true)).toBe(true);
    expect(snowLies(south, false)).toBe(false);
    // well past it, the place decides
    expect(snowLies({ lat: 45.5, lon: -122 }, false)).toBe(true);
    expect(snowLies({ lat: 44.5, lon: -122 }, true)).toBe(false);
  });

  it('a part of town as a place: its middle, and its ground’s height on average, the sea as nothing', () => {
    expect(snowPlace({ lat: 49.45, lon: 11.08 }, { elev: new Float32Array([300, 310, 320, 330]) })).toEqual({ lat: 49.45, lon: 11.08, high: 315 });
    expect(snowPlace({ lat: 43.5, lon: 16.4 }, { elev: new Float32Array([-30, -10, 20, 60]) }).high).toBe(20);
    expect(snowPlace({ lat: 0, lon: 0 }, { elev: new Float32Array(0) }).high).toBe(0);
  });
});

describe('when snow lies', () => {
  it('only while the Christmas runs are on: 1 to 26 December', () => {
    expect(snowAt(NUREMBERG, DEC_8, [])).toBe(true);
    expect(snowAt(NUREMBERG, NOV_30, [])).toBe(false);
    expect(snowAt(NUREMBERG, DEC_27, [])).toBe(false);
    expect(snowAt(NUREMBERG, JULY, [])).toBe(false);
  });

  it('?try=snow anywhere on any day, ?try=nosnow never; ?try=christmas and nochristmas carry it', () => {
    expect(snowAt({ lat: -22.9, lon: -43.17 }, JULY, ['snow'])).toBe(true);
    expect(snowAt(NUREMBERG, DEC_8, ['nosnow'])).toBe(false);
    expect(snowAt(NUREMBERG, DEC_8, ['christmas', 'nosnow'])).toBe(false);
    expect(snowAt(NUREMBERG, JULY, ['christmas'])).toBe(true);
    expect(snowAt(NUREMBERG, DEC_8, ['nochristmas'])).toBe(false);
    // and where snow cannot lie, Christmas alone brings none
    expect(snowAt({ lat: 41.9, lon: 12.5 }, JULY, ['christmas'])).toBe(false);
    expect(snowTime(false, DEC_8, [])).toBe(false);
    expect(snowTime(false, DEC_8, ['snow'])).toBe(true);
  });

  afterEach(() => {
    snowState.hidden = false;
  });

  it('not while a city is guessed: snow would tell it lies in the north', () => {
    snowState.hidden = true;
    expect(snowing(true)).toBe(false);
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
