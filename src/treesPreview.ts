import { Color, DirectionalLight, HemisphereLight, NeutralToneMapping, PCFShadowMap, PerspectiveCamera, Scene, WebGLRenderer } from 'three';
import { graphicsFlags, lab, modes } from './benchmark/comparison';
import { serviceIcon } from './game/services';
import { World, areaCentre } from './game/world';
import { snowing, SNOW_LYING } from './game/snow';
import { SNOW_COVER } from './scene/snowCover';

const berlinRoofs = [
  { title: 'Berlin · Mitte rooftops', lat: 52.5185713, lon: 13.4094147, tilt: 0.82, distance: 210, hint: 'Follow the light rim round the inner walls. Switch between Detail and Roofs to compare the roof finish and vents.' },
  { title: 'Berlin · Five courtyards', lat: 52.5187377, lon: 13.413958, distance: 215, hint: 'Look down into the five courtyard openings. The roof edges follow the walls and the vents stay clear.' },
  { title: 'Berlin · Driving height', lat: 52.518326, lon: 13.40882, distance: 100.5, hint: 'Compare the roof surface and vents at normal driving height. Zoom out to check the switch to the plain overview.' },
];
interface Place { title: string; lat: number; lon: number; hint: string; tilt?: number; yaw?: number; lift?: number; marker?: boolean; distance?: number }
const places: Place[] = [
  { title: 'Berlin · Tiergarten', lat: 52.5145, lon: 13.3501, hint: 'Compare the tree crowns from above. Zoom in to see the original trees and the effect of skipping distant buildings.' },
  { title: 'Paris · Arc de Triomphe', lat: 48.8738, lon: 2.295, tilt: 1.05, yaw: 2.65, lift: 12, hint: 'Look at the arch, the sculpted stonework and the small blocks that used to have doors and windows.' },
  { title: 'Berlin · Brandenburg Gate', lat: 52.5163, lon: 13.3777, tilt: 1.05, yaw: 3.37, lift: 9, hint: 'Compare the columns, the side wings and the four horses above the central passage.' },
  { title: 'Berlin · Zehlendorf', lat: 52.435624, lon: 13.259009, tilt: 0.64, marker: true, hint: 'Check that the sample garage sign stays above the roof. Look for skylights and chimneys nearby.' },
  { title: 'Tokyo · Setagaya', lat: 35.644762, lon: 139.652874, tilt: 0.6, hint: 'Look for single and paired ventilation units on flat roofs, then compare the draw calls.' },
  { title: 'Giza · Great Pyramid', lat: 29.9792, lon: 31.1342, tilt: 1.02, yaw: 0.68, lift: 12, distance: 440, hint: 'Follow the four faces from the original footprint to the peak. The game compresses tall structures.' },
  { title: 'Washington · Monument', lat: 38.8895, lon: -77.0353, tilt: 1.06, yaw: 2.15, lift: 31, distance: 125, hint: 'Compare the taper and cap. The small entrance beside the shaft keeps its own roof.' },
  { title: 'Buenos Aires · Obelisk', lat: -34.6037, lon: -58.3816, tilt: 1.06, yaw: 2.16, lift: 15, hint: 'See how the five mapped sections meet at a single point above the avenue.' },
  ...(lab === 3 ? berlinRoofs : []),
];
const el = (id: string) => document.getElementById(id)!;
const select = el('place') as HTMLSelectElement;
for (const place of places) select.add(new Option(place.title));
const canvas = document.querySelector('canvas')!;
const renderer = new WebGLRenderer({ canvas, antialias: true });
renderer.toneMapping = NeutralToneMapping;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = PCFShadowMap;
const scene = new Scene();
scene.background = new Color('#d8d2c2');
const sun = new DirectionalLight('#ffe3bd', 2.7);
sun.castShadow = true;
sun.shadow.mapSize.set(2048,2048);
sun.shadow.normalBias = 0.25;
sun.shadow.radius = 2.6;
scene.add(sun, sun.target, new HemisphereLight('#dceaff', '#c8b29a', 1.4));
const camera = new PerspectiveCamera(42,1,2,4000);
const trials = new URLSearchParams(location.search).get('try')?.split(',') ?? [];
el('original').textContent = modes[0];
el('optimized').textContent = modes[1];
if (lab) (el('test') as HTMLAnchorElement).href = './benchmark.html?lab='+lab;
const garage = serviceIcon('garage');
let world: World | undefined;
let close = false, original = false, busy = false;
if (lab) {
  select.selectedIndex = lab === 3 ? places.length-berlinRoofs.length : 3;
  close = true;
}
let place = places[select.selectedIndex];

let revision = 0;
async function draw() {
  if (!world || busy) return;
  const current = ++revision;
  document.body.dataset.ready = "loading";
  const w = world;
  if (lab === 3 && w.detail) {
    w.detail.showFlatRoofs = !original;
    links(original);
  }
  const [x,y] = w.proj.toLocal(place.lon,place.lat);
  const width = Math.max(canvas.clientWidth,1), height = Math.max(canvas.clientHeight,1);
  const scale = Math.min(1.5, devicePixelRatio, 1080/height, 1440/width);
  renderer.setSize(Math.round(width*scale), Math.round(height*scale), false);
  camera.aspect = width/height;
  camera.updateProjectionMatrix();
  const tilt = close ? place.tilt ?? 0 : 0;
  const yaw = close ? place.yaw ?? Math.PI/2 : Math.PI/2;
  // The roof trial returns to its plain overview above 240 m. A narrow
  // screen should crop the sides of the close view instead of switching it off.
  const distance = (place.distance ?? 90) * Math.max(1,1/camera.aspect);
  const h = close ? (lab === 3 && select.selectedIndex>=places.length-berlinRoofs.length ? Math.min(232,distance) : distance) : 1100;
  const ground = w.groundY(x,y), at = ground + (close ? place.lift ?? 0 : 0);
  camera.position.set(x - Math.cos(yaw)*Math.sin(tilt)*h, at + Math.cos(tilt)*h, -y + Math.sin(yaw)*Math.sin(tilt)*h);
  camera.up.set(Math.cos(yaw),0,-Math.sin(yaw));
  camera.lookAt(x,at,-y);
  const half = h * Math.tan(Math.PI*42/360);
  const reach = Math.max(120,1.15*Math.hypot(half,half*camera.aspect)*(1+2*Math.sin(tilt)));
  sun.target.position.set(x,ground,-y);
  sun.position.set(x-275,ground+350,-y-275);
  const sc = sun.shadow.camera, sunAt = 500 * Math.hypot(0.55,0.78,0.55);
  Object.assign(sc, { left: -reach, right: reach, top: reach, bottom: -reach, near: Math.max(10,sunAt-reach-160), far: sunAt+reach+120 });
  sc.updateProjectionMatrix();
  sun.shadow.bias = -0.46/(sc.far-sc.near);
  SNOW_COVER.value = snowing(place.lat) ? SNOW_LYING : 0;
  const focal = canvas.height * h / (2 * half);
  // Give the same progressive builder a frame per job. Draw once after it
  // settles, cancelling a stale view if the owner turns the tablet or changes cities.
  do {
    w.updateGraphics(x,y,h,camera.position.y,focal,tilt,1,false,!lab && original);
    if (!w.detail?.pending) break;
    await new Promise(requestAnimationFrame);
    if (current !== revision) return;
  } while (true);
  w.detail?.prepare(camera,sun);
  renderer.render(scene,camera);
  const info = renderer.info.render;
  el('triangles').textContent = info.triangles.toLocaleString('en-US');
  el('calls').textContent = String(info.calls);
  el('caption').textContent = modes[original ? 0 : 1] + '  ·  ' + (close ? 'Close view' : 'Overview');
  el('zoom').textContent = close ? 'Zoom out' : 'Zoom in';
  el('original').setAttribute('aria-pressed', String(original));
  el('optimized').setAttribute('aria-pressed', String(!original));
  document.body.dataset.workerJobs = String(w.detail?.workerJobs ?? 0);
  document.body.dataset.equipment = String(w.detail?.equipmentCount ?? 0);
  document.body.dataset.roofs = String(w.detail?.flatCount ?? 0);
  document.body.dataset.courts = String(w.detail?.courtyardCount ?? 0);
  document.body.dataset.vents = String(w.detail?.ventCount ?? 0);
  document.body.dataset.ready = 'yes';
}

function links(baseline: boolean) {
  const flags = graphicsFlags(modes[baseline ? 0 : 1], trials.includes('snow'));
  const query = new URLSearchParams(location.search);
  const extra = trials.filter(t => !['classic','rooftrial','citytrial','batchtrial','snow','nosnow'].includes(t));
  query.set('try', [...extra,flags].join(','));
  history.replaceState(null, '', '?'+query);
  (el('play') as HTMLAnchorElement).href = './?fps&try='+flags+'#'+place.lat+','+place.lon;
}

async function load() {
  revision++;
  busy = true;
  document.body.dataset.ready = 'loading';
  const notice = el('notice');
  notice.hidden = false;
  notice.textContent = 'Building the city…';
  el('hint').textContent = lab === 1 ? 'Check the roofs, windows and shadows while comparing draw calls.' :
    lab === 2 ? 'Look at the wall trim, tree colours and street surfaces. Zoom out to check the distance view.' : place.hint;
  // The roof comparison reuses the loaded model. Timed drives remain independent.
  links(lab !== 3 && original);
  const controls = document.querySelectorAll<HTMLButtonElement | HTMLSelectElement>('button,select');
  controls.forEach(c => c.disabled = true);
  if (world) { scene.remove(world.model.group); world.dispose(); world = undefined; }
  try {
    world = await World.load(areaCentre(place),2048,!lab && original);
    if (place.marker && world.lots.length) {
      // The same real lot and icon in both views. Register before jobs arrive.
      const [x,y] = world.proj.toLocal(place.lon,place.lat);
      const distance = (p: { x: number; y: number }) => Math.hypot(p.x-x,p.y-y);
      const lot = world.lots.reduce((a,b) => distance(a) < distance(b) ? a : b);
      world.mark(garage,lot.x,lot.y,false);
    }
    scene.add(world.model.group);
    notice.hidden = true;
  } catch (error) {
    console.error(error);
    notice.textContent = 'Could not load the map. Tap either version to try again.';
    document.body.dataset.ready = 'error';
  } finally {
    busy = false;
    controls.forEach(c => c.disabled = false);
    draw();
  }
}

select.onchange = () => {
  place = places[select.selectedIndex];
  close = select.selectedIndex !== 0;
  void load();
};
el('zoom').onclick = () => { close = !close; draw(); };
for (const mode of ['original','optimized']) {
  el(mode).onclick = () => {
    if (world && original === (mode === 'original')) return;
    original = mode === 'original';
    if (world && lab === 3) void draw();
    else void load();
  };
}
new ResizeObserver(draw).observe(el('map'));
void load();
