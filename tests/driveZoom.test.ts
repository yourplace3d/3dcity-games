import { expect, it } from 'vitest';
import { driveZoom, zoomChoice, zoomHeight } from '../src/game/driveZoom';
import { detailFor } from '../src/game/screenDetail';

it('keeps recognizable buses at the reported Berlin split-screen size', () => {
  const px = 813 * 2.74 / (2 * Math.tan(21 * Math.PI / 180) * 100.5);
  expect(detailFor(px,'far')).toBe('middle');
  expect(detailFor(px * 0.75,'far')).toBe('middle');
  expect(detailFor(px / 10,'middle')).toBe('far');
});
it('brings small views closer and keeps manual framing stable', () => {
  expect(zoomChoice('bad')).toBe('auto');
  expect(driveZoom('auto',542,0)).toBeGreaterThan(driveZoom('auto',860,0));
  expect(driveZoom('auto',542,35)).toBeLessThan(driveZoom('auto',542,5));
  expect(driveZoom('1.5',542,28)).toBe(1.5);
  expect(zoomHeight(60,2,0,0,1)).toBe(30);
  expect(zoomHeight(100,2,64,0,1)).toBe(80);
  expect(zoomHeight(100,2,0,30,0.5)).toBe(100);
});
