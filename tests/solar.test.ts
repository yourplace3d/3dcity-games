import { Color, DirectionalLight, HemisphereLight } from 'three';
import { readBook } from '../src/game/company';
import { paletteUniforms } from '../src/game/enviroPalette';
import {test,expect} from 'vitest';
import { applySolarLight, solar, streetGlow, windowGlow } from '../src/game/solar';
const winter = new Date('2026-12-24T12:00Z');
test('Lisbon starts warm, reaches Delta and goes dark in winter',()=>{
 const at=(hour:number)=>solar(38.71,hour,winter);
 expect(at(8).high).toBe(0);
 expect(at(8).day).toBeGreaterThan(.5);
 expect(at(12).high).toBeGreaterThan(.95);
 expect(at(16).east).toBeLessThan(0);
 expect(at(8).east).toBeGreaterThan(0);
 expect(at(23).day).toBe(0);
});
test('opposite seasons and midnight sun',()=>{
 expect(solar(85,12,winter).day).toBe(0);
 expect(solar(-85,0,winter).day).toBe(1);
 expect(solar(85,0,new Date('2026-06-21')).day).toBe(1);
});

test('night keeps ambient light through both scenery reductions and recovers', () => {
  const sun = new DirectionalLight(), fill = new HemisphereLight(), sky = new Color();
  const light = (level: number, hour: number | null = 23) =>
    applySolarLight(sun, fill, sky, 38.71, hour, level, winter);
  const effects = () => [streetGlow.value, windowGlow.value, paletteUniforms.uEnviro.value];
  expect(light(0)?.length()).toBeCloseTo(525);
  const night = fill.intensity;
  expect(night).toBeCloseTo(1.25);
  expect(fill.color.getHexString()).toBe('99b1e0');
  expect(effects()).toEqual([1.48, 1.8, 1]);
  light(1);
  expect(effects()).toEqual([0, 1.8, 1]);
  expect(fill.intensity).toBeGreaterThan(night);
  expect(light(2)).toBeUndefined();
  expect(effects()).toEqual([0, 0, 0]);
  expect(sun.intensity).toBeLessThan(1);
  expect(fill.intensity).toBeCloseTo(1.53);
  light(0);
  expect(effects()).toEqual([1.48, 1.8, 1]);
  light(0, 12);
  expect(fill.intensity).toBeCloseTo(1.4);
  expect(fill.color.getHexString()).toBe('dceaff');
  expect(effects()).toEqual([0, 0, 1]);
  expect(light(0, null)).toBeUndefined();
  expect(effects()).toEqual([0, 0, 0]);
  expect(sun.intensity).toBe(2.7);
  expect(sky.getHexString()).toBe('d8d2c2');
});

test('default to the local cycle, preserve an explicit daylight preference', () => {
  expect(readBook(null, '').localLight).toBe(true);
  expect(readBook('{"localLight":false}', '').localLight).toBe(true);
  const saved = readBook('{"localLight":false,"lightChoice":true}', '');
  expect(readBook(JSON.stringify(saved), '').localLight).toBe(false);
});
