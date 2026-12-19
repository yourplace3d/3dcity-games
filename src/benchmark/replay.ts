import { Game } from '../game/game';
import { DirectionalLight } from 'three';
import { Car } from '../game/cars';
import { AREA_SIZE_M } from '../game/world';
import { fetchTiles, DATA_ZOOM, tilesForSquare } from '../geo/tiles';
import { loadHeightGrid } from '../geo/terrain';
import { loadRoofSquares } from '../geo/roofSquares';
import { loadMapRoofs } from '../geo/roofShapesFile';
import { makeProjector } from '../geo/projection';
import { descentMs, driveMs, drivePath, frameStats, geometryBytes, type Mode, type Route, type Signal } from './metrics';

// Each pass lives in a fresh, visible frame. URL trials and module-level asset
// caches, the pace controller, GPU resources and workers stay in that frame.
const send = (signal: Signal) => parent.postMessage(signal, location.origin);
const frame = () => new Promise<number>(resolve => requestAnimationFrame(() => resolve(performance.now())));

export async function replay(route: Route, mode: Mode | 'prepare') {
  if (mode === 'prepare') {
    // Ask the normal map cache for both modes' inputs before timing either.
    const start = performance.now(), c = route.centre;
    await Promise.all([
      fetchTiles(tilesForSquare(c, AREA_SIZE_M, DATA_ZOOM)), loadHeightGrid(c, AREA_SIZE_M, 193),
      loadRoofSquares(c, AREA_SIZE_M), loadMapRoofs(c, AREA_SIZE_M),
    ]);
    send({ type: 'prepared', ms: performance.now()-start });
    return;
  }
  const canvas = document.createElement('canvas');
  document.body.replaceChildren(canvas);
  let disposed = false;
  canvas.addEventListener('webglcontextlost', () => {
    if (!disposed) send({ type: 'error', message: 'Graphics memory was reset. Close other tabs and retry.' });
  });
  const small = matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 900;
  const path = drivePath(route.points);
  const pos = path(0);
  const origin = makeProjector(route.centre).toLngLat(pos.x,pos.y);
  send({ type: 'progress', phase: 'Loading city', elapsed: 0 });
  const start = performance.now();
  const game = new Game(canvas, small);
  game.adaptive = true;
  try {
    await game.start(origin);
    const loadMs = performance.now()-start;
    // Keep the car and camera identical even if the two devices draw a different
    // number of frames. No random traffic, parked cars, jobs or player progress.
    for (const parked of game.cars) game.scene.remove(parked.mesh);
    game.me.mesh.visible = false;
    const car = new Car('sedan', '#ffba19');
    game.scene.add(car.mesh);
    game.seat(car);
    const portrait = Math.max(1, innerHeight/innerWidth) ** 0.8;
    const shot = { x: pos.x, y: pos.y, h: 1100*portrait, yaw: Math.PI/2, tilt: 0 };
    game.director = () => shot;
    function draw(ms: number, dt: number) {
      const { x, y, th } = path(ms-descentMs);
      Object.assign(car,{x,y,th});
      car.place(game.world);
      // A fixed descent, then the normal overhead view at 15 metres per second.
      const t = Math.min(1, ms / descentMs);
      shot.h = 1100 * portrait * Math.pow(100.5/1100, t*t*(3-2*t));
      shot.x = x;
      shot.y = y;
      game.tune(dt/1000);
      game.watch(dt/1000);
    }
    await frame();
    draw(0,0);
    const firstMs = (await frame())-start;
    const initial = geometryBytes(game.scene);
    let roofMs = 0, peakRoofs = 0, peakCourts = 0, peakVents = 0;
    let scaleTime = 0, minScale = 1, totalCalls = 0, totalTriangles = 0;
    async function sample(phase: 'Descending' | 'Driving', duration: number, offset: number) {
      const intervals: number[] = [];
      let previous = await frame();
      const begin = previous;
      let tick = begin;
      send({ type: 'progress', phase, elapsed: offset });
      draw(offset,0);
      while (true) {
        const now = await frame(), dt = now-previous, elapsed = now-begin;
        if (dt <= 0) continue;
        previous = now;
        intervals.push(dt);
        if (phase === 'Driving') {
          const { ratio, fullRatio, calls, triangles } = game.drawn();
          const detail = game.world.detail;
          if (detail?.flatCount) {
            roofMs += dt;
            peakRoofs = Math.max(peakRoofs,detail.flatCount);
            peakCourts = Math.max(peakCourts,detail.courtyardCount);
            peakVents = Math.max(peakVents,detail.ventCount);
          }
          totalCalls += calls;
          totalTriangles += triangles;
          minScale = Math.min(minScale, ratio/fullRatio);
          scaleTime += dt * ratio/fullRatio;
        }
        if (elapsed >= duration) break;
        if (now-tick >= 400) {
          tick = now;
          send({ type: 'progress', phase, elapsed: offset+elapsed, fps: 1000*intervals.length/elapsed });
        }
        draw(offset+elapsed, dt);
      }
      return frameStats(intervals);
    }
    const descent = await sample('Descending',descentMs,0);
    const drive = await sample('Driving',driveMs,descentMs);
    draw(descentMs+driveMs,0);
    await frame();
    const { width,height,triangles,calls } = game.drawn();
    if (!triangles || game.renderer.getContext().isContextLost()) throw new Error('Empty frame');
    const { geometries, textures } = game.renderer.info.memory;
    const sun = game.scene.children.find(node => node instanceof DirectionalLight);
    const shadow = sun?.shadow.map?.width ?? 0;
    send({ type: 'done', pass: {
      mode, loadMs, firstMs, drive, descent, initial, final: geometryBytes(game.scene),
      textures, geometries, shadow, width, height, minScale, meanScale: scaleTime/drive.ms, triangles, calls,
      roofTime: roofMs/drive.ms, peakRoofs, peakCourts, peakVents,
      meanCalls: totalCalls/drive.frames, meanTriangles: totalTriangles/drive.frames,
      buildings: game.world.buildingCount, jobs: game.world.detail?.workerJobs ?? 0,
    }});
  } finally {
    disposed = true;
    game.world?.dispose();
    game.renderer.dispose();
    game.renderer.forceContextLoss();
  }
}
