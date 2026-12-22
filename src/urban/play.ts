import { Mesh, Vector3, type BufferGeometry } from 'three';
import type { Game } from '../game/game';
import type { World } from '../game/world';
import type { Car } from '../game/cars';
import { snowing } from '../game/snow';
import { lang } from '../i18n';
import { fleet, level } from '../geometry/lod';
import { wardrobe } from './walkers';
import { grove } from './foliage';
import { buildings, stops } from './city';

const modes = ['original', 'adaptive', 'cinematic'];
const labels = {
  en: ['Original', 'Adaptive', 'Cinematic', 'Graphics'],
  de: ['Original', 'Adaptiv', 'Kino', 'Grafik'],
  pt: ['Original', 'Adaptativo', 'Cinema', 'Gráficos'],
};
export function quality(mode: number, pressure: number, warm: boolean, low: boolean) {
  if (mode === 0) return 0;
  if (low || pressure === 2) return 1;
  if (mode === 2) return 3;
  return pressure || !warm ? 1 : 2;
}
function traffic(game: Game) {
  const cache = new Map<string, ReturnType<typeof fleet>>(),
    previous = new WeakMap<Car, number>();
  const changed = new Map<Mesh, BufferGeometry>(),
    point = new Vector3();
  function prepare(focal: number) {
    let built = false;
    for (const car of game.cars) {
      if (
        (car.kind !== 'sport' && car.kind !== 'police') ||
        car.look ||
        car === game.car ||
        car === game.job?.care ||
        car.driver === 'cop' ||
        !car.mesh.visible
      )
        continue;
      const body = car.mesh.children[0];
      if (!(body instanceof Mesh) || !body.geometry.attributes.aSurf) continue;
      const depth = -point.copy(car.mesh.position).applyMatrix4(game.camera.matrixWorldInverse).z;
      if (depth < 24) continue;
      const key = car.kind === 'police' ? 'police' : car.colour;
      let model = cache.get(key);
      if (!model) {
        if (built || cache.size >= 12) continue;
        model = fleet(car.kind, car.kind === 'sport' ? car.colour : undefined);
        cache.set(key, model);
        built = true;
      }
      if (body.geometry !== model.plain[0]) continue;
      const l = level((car.spec.len * focal) / depth, previous.get(car));
      previous.set(car, l);
      changed.set(body, body.geometry);
      body.geometry = model.packed[l];
    }
  }
  return {
    prepare,
    restore() {
      for (const [mesh, g] of changed) mesh.geometry = g;
      changed.clear();
    },
    dispose() {
      for (const m of cache.values()) m.dispose();
      cache.clear();
    },
  };
}

export function install(game: Game) {
  const { scene, renderer, camera } = game;
  const params = new URLSearchParams(location.search);
  const panel = document.createElement('div'),
    select = document.createElement('select'),
    meter = document.createElement('div');
  panel.id = 'graphics-trial';
  panel.style.cssText =
    'position:fixed;top:calc(20px + env(safe-area-inset-top));left:50%;transform:translateX(-50%);pointer-events:auto;text-align:center;z-index:5;color:white;background:#091622dd;border-radius:16px;padding:2px 6px 6px;font:11px system-ui';
  select.style.cssText =
    'font:bold 14px system-ui;background:transparent;color:#ffcf77;border:0;height:44px;padding:0 6px;max-width:36vw;color-scheme:dark';
  select.setAttribute('aria-label', labels[lang][3]);
  modes.forEach((v, i) => select.add(new Option(labels[lang][i], v)));
  select.value = modes.includes(params.get('graphics')!) ? params.get('graphics')! : 'adaptive';
  panel.append(select, meter);
  const compact = matchMedia('(max-width: 680px), (max-height: 480px)');
  function position() {
    if (compact.matches) {
      panel.style.position = 'static';
      panel.style.transform = 'none';
      document.getElementById('pane-game')!.prepend(panel);
    } else {
      panel.style.position = 'fixed';
      panel.style.transform = 'translateX(-50%)';
      document.getElementById('hud')!.append(panel);
    }
  }
  compact.addEventListener('change', position);
  position();
  select.onchange = () => select.blur();
  const disabled = new Set(params.get('omit')?.split(','));
  const rig = { distance: 0, focal: 0, target: stops[0] };
  const cars = traffic(game);
  let world: World | undefined,
    city: ReturnType<typeof buildings> | undefined,
    forest: ReturnType<typeof grove> | undefined,
    people: ReturnType<typeof wardrobe> | undefined;
  let start = performance.now(),
    frames = 0,
    fast = 0,
    low = false;
  let skipForest = false;
  function release() {
    skipForest = false;
    city?.dispose();
    city = undefined;
    if (forest) {
      scene.remove(forest.group);
      forest.dispose();
      forest = undefined;
    }
    cars.dispose();
  }
  function clear() {
    release();
    if (people) {
      scene.remove(people.group);
      people.dispose();
      people = undefined;
    }
  }
  window.addEventListener('pagehide', (e) => {
    if (!e.persisted) clear();
  });
  game.canvas.addEventListener('webglcontextrestored', () => {
    clear();
    select.value = 'original';
  });
  game.previewDraw = (sun, crowd, pressure, height, focal) => {
    const w = game.world;
    if (world !== w) {
      release();
      world = w;
      fast = 0;
      low = false;
      start = performance.now();
      frames = 0;
    }
    const now = performance.now();
    frames++;
    if (now - start >= 1000) {
      const fps = (1000 * frames) / (now - start);
      fast = fps > 50 ? Math.min(4, fast + 1) : fps < 42 ? 0 : fast;
      low = fps < 24 || (low && fast < 4);
      meter.textContent = Math.round(fps) + ' FPS · ' + Math.round(renderer.info.render.triangles / 1000) + 'k △';
      start = now;
      frames = 0;
    }
    const tier = quality(select.selectedIndex, pressure, fast >= 4, low && select.selectedIndex === 1);
    if (panel.dataset.tier !== String(tier)) panel.dataset.tier = String(tier);
    if (!tier) {
      if (city || forest || people) clear();
      return false;
    }
    const trees = w.trees;
    const visible = trees?.visible;
    const shown = crowd.group.visible;
    try {
      camera.updateMatrixWorld();
      sun.updateMatrixWorld();
      sun.target.updateMatrixWorld();
      sun.shadow.updateMatrices(sun);
      rig.distance = height;
      rig.focal = focal;
      if (!disabled.has('people') && shown) {
        if (!people) {
          people = wardrobe(crowd);
          scene.add(people.group);
        }
        people.update(camera, focal, tier > 1 ? 2 : 1);
      }
      if (
        !disabled.has('trees') &&
        trees &&
        visible &&
        !trees.distantPatches &&
        !snowing(w.centre.lat) &&
        trees.children.length &&
        !skipForest
      ) {
        if (!forest) {
          // Bound extra instance buffers on dense map squares.
          const count = trees.children.reduce((sum, o) => sum + ('count' in o ? Number(o.count) : 0), 0);
          if (count > 18000) skipForest = true;
          else {
            forest = grove(trees);
            scene.add(forest.group);
          }
        }
        if (forest) {
          forest.group.visible = true;
          trees.visible = false;
          forest.update(camera, focal, tier > 1);
        }
      }
      if (!disabled.has('cars')) cars.prepare(focal);
      if (!disabled.has('buildings') && w.model.buildingLayer && w.model.group.visible) {
        city ??= buildings(w, { scene, renderer, camera, sun }, rig);
        city.render(tier > 1 ? 2 : 1, tier === 3);
      } else renderer.render(scene, camera);
      return true;
    } catch (error) {
      console.warn('Restoring original graphics', error);
      cars.restore();
      select.value = 'original';
      clear();
      return false;
    } finally {
      cars.restore();
      if (trees) trees.visible = !!visible;
      if (forest) forest.group.visible = false;
      if (people) people.group.visible = false;
      crowd.group.visible = shown;
    }
  };
}
