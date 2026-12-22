import { World } from '../game/world';
import { cameraRig, centers, stage, type Stop } from './city';
import { grove } from './foliage';
import { walkers } from './walkers';

export const stops: Stop[] = [
  { title: 'Tiergarten', lat: 52.51656, lon: 13.37346, h: 32, lift: 3.5, angle: 2.17, tilt: 0.94, span: 28 },
  { title: 'Pariser Platz', lat: 52.51636, lon: 13.37832, h: 14, lift: 1.55, angle: 3.58, tilt: 1.31, span: 11 },
  { title: 'Woodland edge', lat: 52.51643, lon: 13.37519, h: 26, lift: 2.4, angle: 2, tilt: 1.12, span: 23 },
  { title: 'Gate promenade', lat: 52.51636, lon: 13.37832, h: 48, lift: 4.7, angle: 3.48, tilt: 1.07, span: 40 },
  { title: 'Park canopy', lat: 52.51674, lon: 13.37353, h: 62, lift: 3, angle: 2.9, tilt: 0.52, span: 54 },
  { title: 'Mitte overhead', lat: 52.5164, lon: 13.3782, h: 143, lift: 0, angle: 1.57, tilt: 0, span: 140 },
  { title: 'Berlin aerial', lat: 52.51674, lon: 13.375, h: 865, lift: 0, angle: 1.57, tilt: 0, span: 640 },
];
export const looks = ['Original', 'LOD only', 'Enhanced'];
export async function district(state: ReturnType<typeof stage>, area: keyof typeof centers) {
  const w = await World.load(centers[area], 2048);
  const { scene, camera, renderer } = state;
  const rig = cameraRig(state, w);
  const forest = w.trees && grove(w.trees);
  const people = walkers((x, y) => w.groundY(x, y), new URLSearchParams(location.search).get('mesh') === 'studio');
  scene.add(w.model.group, people.group, people.original);
  if (forest) scene.add(forest.group);
  let now = 0,
    showPeople = false;
  function pose(place: Stop, zoom: number, angle: number, t = 0) {
    now = t;
    showPeople = place === stops[1] || place === stops[3] || place === stops[5] || place === stops[6];
    rig.pose(place, zoom, angle);
  }
  function render(mode: number) {
    if (forest && w.trees) {
      const custom = mode !== 0 && w.trees.distantPatches === 0;
      w.trees.visible = !custom;
      forest.group.visible = custom;
      if (custom) forest.update(camera, rig.focal, mode === 2);
    }
    if (showPeople) people.update(now, camera, rig.focal, mode);
    else people.group.visible = people.original.visible = false;
    renderer.render(scene, camera);
    const { triangles, calls } = renderer.info.render;
    return { triangles, calls };
  }
  return {
    area,
    pose,
    update: rig.update,
    render,
    reset() {
      forest?.reset();
      people.reset();
    },
    info() {
      return {
        trees: forest?.total ?? 0,
        people: showPeople ? people.count : 0,
        overheadPatches: w.trees?.distantPatches ?? 0,
        distance: rig.distance,
        place: rig.target.title,
      };
    },
    dispose() {
      scene.remove(w.model.group, people.group, people.original);
      if (forest) {
        scene.remove(forest.group);
        forest.dispose();
      }
      people.dispose();
      w.dispose();
    },
  };
}
