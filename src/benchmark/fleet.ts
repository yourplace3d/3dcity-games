import { Mesh, type Scene } from 'three';
import { Car, PAINT } from '../game/cars';
import { carMixAt, taxiOf, trafficLook } from '../game/carRegions';
import { ScreenDetail } from '../game/screenDetail';
import type { World } from '../game/world';
import { drivePath, driveMs, distance, type Route } from './metrics';

/** No global random draws. Reserve two stationary buses, one local taxi and one
 * delivery van; fill the remaining slots from the normal regional table. */
export function fixture(route: Route) {
  const mix = carMixAt(route.centre.lat, route.centre.lon);
  let seed = 130;
  const random = () => (seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296;
  return Array.from({length: 17}, (_, i) => {
    const metres = 20 + i * 20;
    if (i === 5 || i === 12) return { metres, car: new Car('bus','#e8b923') };
    const kind = i % 4 === 0 ? 'van' : 'sedan';
    const pick = i === 6 ? taxiOf(mix.taxi) : i === 4 ? { look: '' as const, colour: '#2f6fb5' }
      : trafficLook(kind, mix, random, true);
    return { metres, car: new Car(kind, pick.colour ?? PAINT[Math.floor(random()*PAINT.length)], undefined, pick.look) };
  });
}

// Smooth zoom in to a stationary bus, hold the close pass, then return to the overhead drive.
export function fleetCamera(seconds: number) {
  // Ease magnification rather than height. Constant forward travel even at the closest point.
  const phase = Math.max(0, Math.min(1, (seconds - 4) / 8));
  const zoom = phase === 1 ? 0 : Math.sin(Math.PI * phase) ** 2;
  return { h: 100.5 / (1 + 7 * zoom), tilt: 0.38 * zoom };
}

export function addFleet(scene: Scene, route: Route, world: World) {
  const path = drivePath(route.points);
  const vehicles = fixture(route);
  const levels = [0,0,0,0];
  const seconds = [0,0,0,0];
  for (const {metres,car} of vehicles) {
    const {x,y,th} = path(metres/distance*driveMs);
    const offset = 3 * route.parkingSide;
    Object.assign(car,{x:x-Math.sin(th)*offset,y:y+Math.cos(th)*offset,th});
    car.place(world);
    scene.add(car.mesh);
    if (car.kind !== 'bus') continue;
    const body = car.mesh.children[0];
    // onBeforeRender only counts submitted color meshes, excluding culled buses.
    body.traverse(child => {
      if (child instanceof Mesh) child.onBeforeRender = () => {
        levels[body instanceof ScreenDetail ? body.getCurrentLevel() : 3]++;
      };
    });
  }
  return {
    reset() { levels.fill(0); },
    sample(ms: number) {
      levels.forEach((count,i) => { seconds[i] += ms*count/1000; });
    },
    seconds,
    count: vehicles.length,
  };
}
