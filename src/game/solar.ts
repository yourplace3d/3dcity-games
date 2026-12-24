import { Color, Vector3, type HemisphereLight, type DirectionalLight } from 'three';
import { setPalette } from './enviroPalette';

const rad = Math.PI / 180;
function ease(a: number, b: number, x: number) {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

/** Approximate solar position from the map's latitude and local mean solar hour.
 * Use altitude directly so a polar day or night needs no special sunrise calculation. */
export function solar(lat: number, hour: number, date: Date) {
  const year = date.getUTCFullYear();
  const n = (Date.UTC(year, date.getUTCMonth(), date.getUTCDate()) - Date.UTC(year, 0, 0)) / 86400000;
  const dec = 23.44 * rad * Math.sin(2 * Math.PI * (n - 81) / 365);
  const h = (hour - 12) * 15 * rad, phi = lat * rad;
  const north = Math.cos(phi) * Math.sin(dec) - Math.sin(phi) * Math.cos(dec) * Math.cos(h);
  const east = -Math.cos(dec) * Math.sin(h);
  const vertical = Math.sin(phi) * Math.sin(dec) + Math.cos(phi) * Math.cos(dec) * Math.cos(h);
  const elevation = Math.asin(Math.max(-1, Math.min(1, vertical))) / rad;
  return { north, east, elevation, day: ease(-6, 5, elevation), high: ease(8, 27, elevation) };
}

// Shared by existing materials. Quality changes update uniforms without recompiling shaders.
export const windowGlow = { value: 0 };
export const streetGlow = { value: 0 };
const scratch = new Color();
const direction = new Vector3();

/** Called on the company clock (every three seconds) and when scenery quality changes. */
export function applySolarLight(sun: DirectionalLight, fill: HemisphereLight, sky: Color,
  lat: number, hour: number | null, level: number, date = new Date()) {
  if (hour === null) {
    setPalette(0, 0, false);
    windowGlow.value = streetGlow.value = 0;
    sun.color.set('#ffe3bd');
    sun.intensity = 2.7;
    fill.color.set('#dceaff');
    fill.groundColor.set('#c8b29a');
    fill.intensity = 1.4;
    sky.set('#d8d2c2');
    return undefined;
  }
  const { north, east, elevation, day, high } = solar(lat, hour, date);
  const dusk = 1 - ease(-5, 3, elevation);
  setPalette(high, day, level < 2);
  windowGlow.value = level < 2 ? 1.8 * dusk : 0;
  streetGlow.value = level === 0 ? 1.48 * dusk : 0;
  sun.color.set('#ffad65').lerp(scratch.set('#fff0d6'), high).lerp(scratch.set('#9ebaff'), 1 - day);
  sun.intensity = .36 + day * (1.9 + .44 * high);
  // Keep the road readable after the street lighting drops out.
  fill.intensity = .66 + .74 * day + (level > 0 ? .87 : .59) * dusk;
  fill.color.set('#99b1e0').lerp(scratch.set('#dceaff'), day);
  fill.groundColor.set('#99899f').lerp(scratch.set('#c8b29a'), day);
  sky.set('#192845').lerp(scratch.set('#ffc390'), day).lerp(scratch.set('#badcef'), high);
  if (level >= 2) return undefined;
  // Bound shadow lengths at the horizon and avoid a vertical light at the zenith.
  return direction.set(east, Math.max(.43, Math.sin(elevation * rad)), -north || .00001).setLength(525);
}
