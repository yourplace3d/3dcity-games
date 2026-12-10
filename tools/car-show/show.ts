// A showroom of every car the game draws, under the game's own light (`game.ts`): for pictures of the cars
// (`tools/car-shots.mjs`). `?view=` tiles (each car from the front, leaning down, one to a tile), top (the cars
// parked in two rows, from straight above like the game's camera; `&h=` its height, 50 by default), long (the bus,
// the tram and the train from above). `?try=boxcars` shows the cars of boxes, as before.
import { Color, DirectionalLight, HemisphereLight, Mesh, MeshStandardMaterial, NeutralToneMapping, PCFShadowMap, PerspectiveCamera, PlaneGeometry, Scene, SRGBColorSpace, Vector3, WebGLRenderer } from 'three';
import { Car, type CarKind, type CarLook } from '../../src/game/cars';
import { GEMS, SPECIALS } from '../../src/game/specials';

const q = new URLSearchParams(location.search);
const view = q.get('view') ?? 'tiles';
const W = Number(q.get('w') ?? 1600);
const H = Number(q.get('h') ?? 1000);
const boxes = (q.get('try') ?? '').includes('boxcars');

interface Entry {
  name: string;
  kind: CarKind;
  colour: string;
  look: CarLook;
  len?: number;
}
const TRAFFIC: Entry[] = [
  { name: 'saloon (traffic)', kind: 'sedan', colour: '#c8362e', look: '' },
  { name: 'sports car (traffic)', kind: 'sport', colour: '#2f6fb5', look: '' },
  { name: 'van (traffic)', kind: 'van', colour: '#e8e6df', look: '' },
  { name: 'police', kind: 'police', colour: '#f2f2ee', look: '' },
];
const SPECIAL: Entry[] = [...SPECIALS, ...GEMS].map((s) => ({ name: `${s.id} (garage)`, kind: s.kind, colour: s.colour, look: s.look, len: s.len }));
const LONG: Entry[] = [
  { name: 'bus', kind: 'bus', colour: '#e8b923', look: '' },
  { name: 'bus in its own paint', kind: 'bus', colour: '#3f8f5a', look: 'painted' },
  { name: 'tram', kind: 'tram', colour: '#e9e6df', look: '' },
  { name: 'train', kind: 'train', colour: '#2f5d8a', look: '' },
];

const canvas = document.getElementById('c') as HTMLCanvasElement;
const renderer = new WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(W, H);
renderer.outputColorSpace = SRGBColorSpace;
renderer.toneMapping = NeutralToneMapping;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = PCFShadowMap;
renderer.setScissorTest(true);
const scene = new Scene();
scene.background = new Color('#d8d2c2');
const sun = new DirectionalLight('#fff4e0', 2.5);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.radius = 2;
sun.shadow.bias = -0.0004;
sun.shadow.normalBias = 0.05;
scene.add(new HemisphereLight('#ffffff', '#c9c0b0', 1.3), sun, sun.target);
const ground = new Mesh(new PlaneGeometry(2000, 2000), new MeshStandardMaterial({ color: '#8d8a84', roughness: 0.95 }));
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);
const labels = document.getElementById('labels')!;
document.getElementById('title')!.textContent = boxes ? 'before: cars of boxes' : 'after: cars with shapes';

function make(e: Entry, x: number, z: number, yaw: number): Car {
  const c = new Car(e.kind, e.colour, e.len ? { len: e.len } : undefined, e.look);
  c.mesh.position.set(x, 0, z);
  c.mesh.rotation.y = yaw;
  scene.add(c.mesh);
  return c;
}

function lightOn(x: number, z: number, reach: number): void {
  sun.target.position.set(x, 0, z);
  // the game's sun, from the north-west at about 45 degrees
  sun.position.set(x - 0.55 * 60, 0.78 * 60, z - 0.55 * 60);
  const s = sun.shadow.camera;
  s.left = s.bottom = -reach;
  s.right = s.top = reach;
  s.near = 1;
  s.far = 200;
  s.updateProjectionMatrix();
}

function label(text: string, x: number, y: number): void {
  const d = document.createElement('div');
  d.textContent = text;
  d.style.left = `${x}px`;
  d.style.top = `${y}px`;
  labels.appendChild(d);
}

function render(cam: PerspectiveCamera, x: number, y: number, w: number, h: number): void {
  // three.js counts the viewport from the bottom of the canvas
  renderer.setViewport(x, H - y - h, w, h);
  renderer.setScissor(x, H - y - h, w, h);
  cam.aspect = w / h;
  cam.updateProjectionMatrix();
  renderer.render(scene, cam);
}

const all = [...TRAFFIC, ...SPECIAL, ...LONG];
if (view === 'tiles') {
  const cols = 4;
  const rows = Math.ceil(all.length / cols);
  const tw = Math.floor(W / cols);
  const th = Math.floor(H / rows);
  all.forEach((e, i) => {
    const x = i * 60;
    const c = make(e, x, 0, -0.6);
    const len = c.spec.len;
    const cam = new PerspectiveCamera(30, tw / th, 0.5, 500);
    // from in front and to the left, leaning down, as far as the car's length asks
    const d = len * 1.02 + 2.6;
    cam.position.set(x + d * 0.62, d * 0.55, d * 0.72);
    cam.lookAt(new Vector3(x, len > 8 ? 1.2 : 0.75, 0));
    lightOn(x, 0, Math.max(8, len * 0.75));
    render(cam, (i % cols) * tw, Math.floor(i / cols) * th, tw, th);
    label(e.name, (i % cols) * tw + 8, Math.floor(i / cols) * th + 8);
  });
} else {
  // from straight above, north up, as the game looks down
  const list = view === 'long' ? LONG : [...TRAFFIC, ...SPECIAL];
  const per = view === 'long' ? 4 : 5;
  const gap = view === 'long' ? 5 : 3.4;
  const rowGap = view === 'long' ? 30 : 7.5;
  list.forEach((e, i) => make(e, (i % per) * gap - ((per - 1) * gap) / 2, Math.floor(i / per) * rowGap - (Math.floor((list.length - 1) / per) * rowGap) / 2, Math.PI / 2));
  const hgt = Number(q.get('height') ?? (view === 'long' ? 60 : 50));
  const cam = new PerspectiveCamera(42, W / H, 1, 1000);
  cam.position.set(0, hgt, 0.001);
  cam.up.set(0, 0, -1);
  cam.lookAt(0, 0, 0);
  lightOn(0, 0, 40);
  render(cam, 0, 0, W, H);
  label(`from straight above, ${hgt} m up${hgt >= 50 ? ' (the game’s view)' : ''}`, 12, 10);
}
(window as unknown as { shown: boolean }).shown = true;
