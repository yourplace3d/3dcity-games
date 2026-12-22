import {
  Color,
  DirectionalLight,
  HemisphereLight,
  Mesh,
  NeutralToneMapping,
  PCFShadowMap,
  PerspectiveCamera,
  Scene,
  WebGLRenderer,
  Vector3,
  Group,
} from 'three';
import { World } from '../game/world';
import { anchorSun } from '../game/shadowGrid';
import { cityBatch } from './batches';
import { facade } from './facades';
import { findModels, levelFor } from './landmarks';
import { geometryBytes } from '../benchmark/metrics';

export const stops = [
  { title: 'Reichstag', lat: 52.5186, lon: 13.3761, h: 235, lift: 12, angle: -0.38, tilt: 1.04, span: 155 },
  { title: 'Brandenburg Gate', lat: 52.516274, lon: 13.3777, h: 74, lift: 11, angle: 3.59, tilt: 1.24, span: 81 },
  { title: 'Pariser Platz', lat: 52.51643, lon: 13.37968, h: 146, lift: 13, angle: 3.36, tilt: 1.0, span: 157 },
  { title: 'Mitte rooftops', lat: 52.51565, lon: 13.38433, h: 213, lift: 12, angle: 2.2, tilt: 0.67, span: 185 },
  { title: 'Government Quarter', lat: 52.5174, lon: 13.37745, h: 562, lift: 0, angle: 2.18, tilt: 0.56, span: 440 },
  { title: 'TV Tower', lat: 52.52082, lon: 13.409415, h: 238, lift: 51, angle: 0.42, tilt: 1.16, span: 90 },
  { title: 'Alexanderplatz', lat: 52.5214, lon: 13.41235, h: 320, lift: 18, angle: 3.64, tilt: 0.84, span: 250 },
];
export type Stop = (typeof stops)[number];
export function square(place: Stop) {
  return place.lon > 13.4 ? 'east' : 'west';
}
export const centers = { west: { lat: 52.5173, lon: 13.379 }, east: { lat: 52.5208, lon: 13.4094 } };
export const looks = ['Original', 'Batch only', 'Enhanced'];
export function stage(view: HTMLCanvasElement) {
  const renderer = new WebGLRenderer({ canvas: view, antialias: true });
  renderer.toneMapping = NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  const scene = new Scene();
  scene.background = new Color('#d8d2c2');
  const camera = new PerspectiveCamera(42, 1, 2, 4000);
  const sun = new DirectionalLight('#ffe3bd', 2.7);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.radius = 2.6;
  sun.shadow.normalBias = 0.25;
  scene.add(sun, sun.target, new HemisphereLight('#dceaff', '#c8b29a', 1.4));
  function resize() {
    const w = Math.max(1, view.clientWidth),
      h = Math.max(1, view.clientHeight),
      r = Math.min(devicePixelRatio, 1.5, 1450 / w, 1080 / h);
    renderer.setSize(Math.round(w * r), Math.round(h * r), false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  return { renderer, scene, camera, sun, resize };
}

export async function district(stageState: ReturnType<typeof stage>, area: keyof typeof centers) {
  const { scene } = stageState;
  const w = await World.load(centers[area], 2048);
  if (!w.model.buildingLayer) {
    w.dispose();
    throw Error('No building data in this square.');
  }
  const rig = cameraRig(stageState, w);
  scene.add(w.model.group);
  const city = buildings(w, stageState, rig);
  return {
    ...city,
    area,
    info: () => ({ ...city.info(), area }),
    pose: rig.pose,
    update: rig.update,
    dispose() {
      scene.remove(w.model.group);
      city.dispose();
      w.dispose();
    },
  };
}
export function buildings(
  w: World,
  stageState: Pick<ReturnType<typeof stage>, 'scene' | 'camera' | 'sun' | 'renderer'>,
  rig: { distance: number; focal: number; target: Stop },
) {
  const { scene, camera, sun, renderer } = stageState;
  const layer = w.model.buildingLayer;
  if (!layer) {
    throw Error('No building data in this square.');
  }
  const { build } = layer;
  const base = layer.mesh;
  const normal = base.material,
    styled = facade(normal);
  const cells = w.model.group.getObjectByName('building cells');
  const groups = (cells?.children ?? []).filter(
    (o): o is Mesh => o instanceof Mesh && o.geometry.attributes.position === base.geometry.attributes.position,
  );
  const batch = cityBatch(layer.build, normal, groups);
  const models = findModels(w, layer.build);
  const extras = new Group();
  for (const m of models) extras.add(...m.levels);
  scene.add(extras, batch.mesh);
  const empty = new Set<number>();
  let skip = empty,
    mask = 0;
  const point = new Vector3();
  const hidden: Mesh[] = [];

  function reset() {
    for (const m of models) m.level = -1;
  }
  function render(mode: number, useFacades = true) {
    const detail = mode === 2,
      packed = mode !== 0;
    const near = !!w.detail?.batched;
    const material = detail && useFacades ? styled : normal;
    let bits = 0;
    for (const [i, m] of models.entries()) {
      const depth = -point.copy(m.anchor).applyMatrix4(camera.matrixWorldInverse).z;
      const px = depth > 0 ? (m.span * rig.focal) / depth : 0;
      m.level = levelFor(px, m.level);
      const visible = detail && m.level < 2 && (m.kind !== 'gate' || rig.distance < 310);
      if (visible) bits |= 1 << i;
      m.levels.forEach((v, j) => (v.visible = visible && j === m.level));
    }
    if (mask !== bits) {
      mask = bits;
      skip = new Set(models.flatMap((m, i) => (bits & (1 << i) ? m.parts : [])));
    }
    batch.mesh.visible = false;
    hidden.length = 0;
    if (packed) {
      batch.mesh.material = material;
      batch.prepare(camera, sun.shadow.getFrustum(), near, skip);
      if (base.visible) {
        base.visible = false;
        hidden.push(base);
      }
      if (near)
        for (const m of groups)
          if (m.visible) {
            m.visible = false;
            hidden.push(m);
          }
    }
    if (detail && useFacades && near)
      for (const child of cells!.children)
        if (child instanceof Mesh && child.material === normal) child.material = styled;
    try {
      extras.visible = true;
      renderer.render(scene, camera);
    } finally {
      batch.mesh.visible = false;
      extras.visible = false;
      for (const m of hidden) m.visible = true;
      if (detail && useFacades && near)
        for (const child of cells!.children)
          if (child instanceof Mesh && child.material === styled) child.material = normal;
    }
    const { triangles, calls } = renderer.info.render;
    return { triangles, calls };
  }
  function info() {
    return {
      place: rig.target.title,
      buildings: build.count,
      baseTriangles: build.triangles,
      models: models.map((m) => m.kind),
      roofGroups: w.detail?.details ?? 0,
      sceneGeometryBytes: geometryBytes(w.model.group),
      batchBytes: batch.bytes,
      landmarkBytes: geometryBytes(extras),
      distance: rig.distance,
    };
  }
  function dispose() {
    scene.remove(extras, batch.mesh);
    for (const m of models)
      for (const mesh of m.levels) {
        mesh.geometry.dispose();
        mesh.material.dispose();
      }
    batch.dispose();
    styled.dispose();
  }
  return { reset, render, info, dispose };
}
export function cameraRig(state: ReturnType<typeof stage>, w: World) {
  const { camera, sun, renderer } = state;
  const view = renderer.domElement;
  let target = stops[0],
    x = 0,
    y = 0,
    ground = 0,
    distance = 1,
    tilt = 1,
    focal = 1;
  function pose(place: Stop, zoom: number, angle: number) {
    target = place;
    [x, y] = w.proj.toLocal(place.lon, place.lat);
    ground = w.groundY(x, y);
    focal = view.height / (2 * Math.tan((Math.PI * 42) / 360));
    distance = Math.max(place.h, place.span / (0.74 * camera.aspect)) / zoom;
    tilt = place.tilt;
    const yaw = place.angle + angle,
      at = ground + place.lift;
    camera.up.set(Math.cos(yaw), 0, -Math.sin(yaw));
    camera.position.set(
      x - Math.cos(yaw) * Math.sin(tilt) * distance,
      at + Math.cos(tilt) * distance,
      -y + Math.sin(yaw) * Math.sin(tilt) * distance,
    );
    camera.lookAt(x, at, -y);
    camera.updateMatrixWorld();
    const half = distance * Math.tan((Math.PI * 42) / 360);
    const reach = Math.max(120, 1.15 * Math.hypot(half, half * camera.aspect) * (1 + 2 * Math.sin(tilt)));
    anchorSun(sun, x, ground, -y, reach);
    const sc = sun.shadow.camera,
      offset = 500 * Math.hypot(0.55, 0.78, 0.55);
    Object.assign(sc, {
      left: -reach,
      right: reach,
      top: reach,
      bottom: -reach,
      near: Math.max(10, offset - reach - 160),
      far: offset + reach + 120,
    });
    sc.updateProjectionMatrix();
    sun.shadow.bias = -0.46 / (sc.far - sc.near);
    sun.updateMatrixWorld();
    sun.target.updateMatrixWorld();
    sun.shadow.updateMatrices(sun);
  }
  function update() {
    w.updateGraphics(x, y, distance, camera.position.y, focal, tilt, 1);
    return w.detail?.pending;
  }
  return {
    pose,
    update,
    get target() {
      return target;
    },
    get distance() {
      return distance;
    },
    get focal() {
      return focal;
    },
  };
}
