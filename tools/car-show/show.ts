// A showroom of every car the game draws, under the game's own light (`game.ts`): for pictures of the cars
// (`tools/car-shots.mjs`). `?view=` tiles (each car from the front, leaning down, one to a tile), top (the cars
// parked in two rows, from straight above like the game's camera; `&h=` its height, 50 by default), long (the bus,
// the tram and the train from above; `&from=low` the tiles from about a person's eyes, `back` and `side` likewise from behind and from the side), mix (four cities, 20 cars each drawn from the city's row of the table in
// `carRegions.ts`, as the game draws its saloons and vans). `?try=boxcars` shows the cars of boxes, as before.
import { Color, DirectionalLight, HemisphereLight, Mesh, MeshStandardMaterial, NeutralToneMapping, PCFShadowMap, PerspectiveCamera, PlaneGeometry, Scene, SRGBColorSpace, Vector3, WebGLRenderer } from 'three';
import { carMixAt, trafficLook } from '../../src/game/carRegions';
import { Car, type CarKind, type CarLook, PAINT } from '../../src/game/cars';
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
const NEW: Entry[] = [
  { name: 'saloon', kind: 'sedan', colour: '#2f6fb5', look: '' },
  { name: 'hatchback', kind: 'sedan', colour: '#c8362e', look: 'hatch' },
  { name: 'estate', kind: 'sedan', colour: '#8a8f96', look: 'estate' },
  { name: 'SUV', kind: 'sedan', colour: '#2d2f33', look: 'suv' },
  { name: 'pickup', kind: 'sedan', colour: '#e8e6df', look: 'pickup' },
  { name: 'kei car (Japan)', kind: 'sedan', colour: '#5fa8b8', look: 'kei' },
  { name: 'scooter with its rider', kind: 'sedan', colour: '#d9703a', look: 'scooter' },
  { name: 'taxi: yellow (New York)', kind: 'sedan', colour: '#f2c318', look: 'taxi' },
  { name: 'taxi: ivory (Germany)', kind: 'sedan', colour: '#efe3b8', look: 'taxi' },
  { name: 'taxi: two-tone (Tokyo)', kind: 'sedan', colour: '#2f4f3a', look: 'taxi2' },
  { name: 'black cab (London)', kind: 'sedan', colour: '#1b1d21', look: 'cab' },
  { name: 'taxi: white (Spain, São Paulo)', kind: 'sedan', colour: '#f2f2ee', look: 'taxi' },
  { name: 'van', kind: 'van', colour: '#e8e6df', look: '' },
  { name: 'box van', kind: 'van', colour: '#3f8f5a', look: 'boxvan' },
  { name: 'ambulance', kind: 'van', colour: '#f2f2ee', look: 'ambulance' },
  { name: 'fire engine', kind: 'van', colour: '#c62a24', look: 'fire' },
];
const LONG: Entry[] = [
  { name: 'bus', kind: 'bus', colour: '#e8b923', look: '' },
  { name: 'bus in its own paint', kind: 'bus', colour: '#3f8f5a', look: 'painted' },
  { name: 'tram', kind: 'tram', colour: '#e9e6df', look: '' },
  { name: 'train', kind: 'train', colour: '#2f5d8a', look: '' },
  { name: 'funicular', kind: 'train', colour: '#f2b705', look: 'funicular' },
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
  cam.userData.viewportPixels = h;
  renderer.render(scene, cam);
}

// the four cities of the handoff, each where the street pictures (`tools/car-street.mjs`) were taken
const CITIES: [string, number, number][] = [
  ['Tokyo', 35.6466, 139.6533],
  ['New York', 40.7308, -73.9973],
  ['London', 51.539, -0.1426],
  ['Berlin', 52.4986, 13.403],
];
const NAMES: Record<string, string> = { '': 'saloon', hatch: 'hatchback', estate: 'estate', suv: 'SUV', pickup: 'pickup', kei: 'kei', scooter: 'scooter', taxi: 'taxi', taxi2: 'taxi', cab: 'cab', boxvan: 'box van', ambulance: 'ambulance', fire: 'fire engine' };

const every = q.get('set') === 'long' ? LONG : q.get('set') === 'new' ? NEW : [...TRAFFIC, ...SPECIAL, ...LONG];
// `&pick=0,3`: only these of the list, bigger
const all = q.get('pick') ? q.get('pick')!.split(',').map((i) => every[Number(i)]) : every;
if (view === 'mix') {
  const tw = Math.floor(W / 2);
  const th = Math.floor(H / 2);
  CITIES.forEach(([name, lat, lon], i) => {
    // the same seed in every city, so only the table makes them differ
    // mulberry32: the plain multiply-by-16807 draw leans hard on its first numbers from a small seed
    let s = 777;
    const rnd = () => {
      s = (s + 0x6d2b79f5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const m = carMixAt(lat, lon);
    const cx = i * 300;
    const count = new Map<string, number>();
    for (let n = 0; n < 20; n++) {
      // the game's traffic draws saloons and vans 45 to 18 (`Game.spawnTraffic`); its buses, police and sports cars are the same everywhere
      const kind = rnd() < 45 / 63 ? 'sedan' : 'van';
      const pick = trafficLook(kind, m, rnd);
      const colour = pick.colour ?? PAINT[Math.floor(rnd() * PAINT.length)];
      const name = kind === 'van' && !pick.look ? 'van' : NAMES[pick.look];
      count.set(name, (count.get(name) ?? 0) + 1);
      make({ name, kind, colour, look: pick.look }, cx - Math.floor(n / 7) * 10, (n % 7) * 3.2 - 9.6, 0);
    }
    const cam = new PerspectiveCamera(34, tw / th, 1, 500);
    cam.position.set(cx + 22, 24, 18);
    cam.lookAt(new Vector3(cx - 7.5, 0, -1));
    lightOn(cx - 10, 0, 25);
    render(cam, (i % 2) * tw, Math.floor(i / 2) * th, tw, th);
    label(`${name}: ${[...count].sort((a, b) => b[1] - a[1]).map(([k, v]) => `${v} ${k}`).join(' · ')}`, (i % 2) * tw + 8, Math.floor(i / 2) * th + 8);
  });
} else if (view === 'tiles') {
  const cols = q.get('set') === 'long' ? 1 : all.length <= 4 ? 2 : 4;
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
    const from = q.get('from');
    if (from === 'coach') {
      cam.position.set(x + d * 0.96, 1.4 + d * 0.36, -d * 0.46);
      cam.lookAt(x, 1.4, 0);
    } else if (from === 'low' || from === 'back' || from === 'side') {
      // as cars are shown: from in front and to the side (or from behind, or the side), from about a person's eyes
      // the car's nose points 0.6 rad round from +x (its yaw); the camera so many degrees on round from there
      const a = 0.6 + ((from === 'low' ? 40 : from === 'side' ? 90 : 140) * Math.PI) / 180;
      cam.position.set(x + d * 0.97 * Math.cos(a), 1.5 + len * 0.05, d * 0.97 * Math.sin(a));
      cam.lookAt(new Vector3(x, len > 8 ? 1.4 : 0.62, 0));
    } else {
      cam.position.set(x + d * 0.62, d * 0.55, d * 0.72);
      cam.lookAt(new Vector3(x, len > 8 ? 1.2 : 0.75, 0));
    }
    lightOn(x, 0, Math.max(8, len * 0.75));
    render(cam, (i % cols) * tw, Math.floor(i / cols) * th, tw, th);
    label(e.name, (i % cols) * tw + 8, Math.floor(i / cols) * th + 8);
  });
} else {
  // from straight above, north up, as the game looks down
  const list = view === 'long' ? LONG : q.get('set') === 'new' ? NEW : [...TRAFFIC, ...SPECIAL];
  const per = view === 'long' ? 5 : q.get('set') === 'new' ? 8 : 5;
  const gap = view === 'long' ? 5 : 3.4;
  const rowGap = view === 'long' ? 30 : q.get('set') === 'new' ? 9.5 : 7.5;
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
