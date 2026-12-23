import { CanvasTexture, DirectionalLight, HemisphereLight, Mesh, MeshBasicMaterial, NeutralToneMapping,
  PerspectiveCamera, PlaneGeometry, Scene, WebGLRenderer } from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { applyPage, T } from './i18n';
import { carBody, carMaterial } from './game/carBody';
import { carMixAt, taxiOf } from './game/carRegions';
import { LOOK_SPECS, SPECS, type CarLook } from './game/cars';

applyPage();
document.title = '3DA · '+T.showroom;
const canvas = document.querySelector('canvas')!;
const renderer = new WebGLRenderer({canvas,antialias:true,alpha:true});
renderer.setPixelRatio(Math.min(2,devicePixelRatio));
renderer.toneMapping = NeutralToneMapping;
const scene = new Scene();
const camera = new PerspectiveCamera(28,1,0.05,200);
const controls = new OrbitControls(camera,canvas);
controls.enablePan = false;
controls.maxPolarAngle = Math.PI/2 - 0.02;
controls.minPolarAngle = 0.01;
controls.zoomSpeed = 0.85;
scene.add(new HemisphereLight(0xfffcf6,0xcacdd4,1.72));
for (const [x,y,z,power] of [[4,7,-4,1.88],[-4,3,5,2.1],[-5,1,-1,0.4]]) {
  const light = new DirectionalLight(0xfffaf2,power);
  light.position.set(x,y,z);
  scene.add(light);
}

// Soft contact under the chassis and wheel pairs. No shadow pass or animation loop.
const stamp = document.createElement('canvas');
stamp.width=stamp.height=128;
const ctx = stamp.getContext('2d')!;
const gradient = ctx.createRadialGradient(64,64,0,64,64,64);
gradient.addColorStop(0,'#000b');
gradient.addColorStop(0.55,'#0005');
gradient.addColorStop(1,'#0000');
ctx.fillStyle=gradient;
ctx.fillRect(0,0,128,128);
const shadow = new MeshBasicMaterial({map:new CanvasTexture(stamp),transparent:true,depthWrite:false,color:0x303a49});
const shadows = Array.from({length:5},()=>{
  const plane = new Mesh(new PlaneGeometry(),shadow);
  plane.rotation.x = -Math.PI/2;
  scene.add(plane);
  return plane;
});

const cities = [
  ['Berlin',52.52,13.405],['Tokyo',35.68,139.69],['London',51.51,-0.13],
  ['New York',40.71,-74.01],['São Paulo',-23.55,-46.63],
] as const;
const city = document.querySelector('select')!;
const play = document.querySelector<HTMLAnchorElement>('#play')!;
const buttons = Array.from(document.querySelectorAll<HTMLButtonElement>('nav button'));
const paints = document.getElementById('paints')!;
const query = new URLSearchParams(location.search);
for (const [name] of cities) city.add(new Option(name,name));
city.value = cities.find(([name])=>name===query.get('city'))?.[0] ?? 'Berlin';
const colours = ['#e8b923','#c8362e','#2f6fb5','#3f8f5a','#2d2f33'];
const choices: Record<string,number> = {bus:0,sedan:2,taxi:0};
let selected = buttons.find(btn=>btn.value===query.get('model'))?.value ?? 'bus';
let vehicle: Mesh;
let length = 11;
let pending = false;
function draw() {
  if (pending) return;
  pending = true;
  requestAnimationFrame(()=>{pending=false;renderer.render(scene,camera);});
}
controls.addEventListener('change',draw);
function reset() {
  const aspect = camera.aspect;
  const distance = length * Math.max(length>7 ? 1.12 : 1.5, 2.95/aspect);
  controls.minDistance=length*0.59;
  controls.maxDistance=distance*2.15;
  controls.target.set(0,length>7 ? 1.29 : 0.72,0);
  camera.position.set(0.57,0.3,-0.81).normalize().multiplyScalar(distance).add(controls.target);
  controls.update();
  draw();
}
function resize() {
  const {clientWidth:w,clientHeight:h} = canvas;
  renderer.setSize(w,h,false);
  camera.aspect=w/Math.max(1,h);
  camera.updateProjectionMatrix();
  reset();
}
function selectModel(reframe=true) {
  const [name,lat,lon] = cities[city.selectedIndex];
  const bus = selected==='bus';
  const taxi = selected==='taxi';
  const local = taxiOf(carMixAt(lat,lon).taxi);
  const look: CarLook = taxi ? local.look : bus && choices.bus ? 'painted' : '';
  const spec = bus ? SPECS.bus : {...SPECS.sedan,...(look==='cab' ? LOOK_SPECS.cab : {})};
  const paint = taxi && local.colour ? local.colour : colours[choices[selected]];
  const built = carBody(bus?'bus':'sedan',look,paint,spec,'near');
  if (vehicle) {
    scene.remove(vehicle);
    if (vehicle.geometry !== built.geometry) vehicle.geometry.dispose();
  }
  vehicle = new Mesh(built.geometry,carMaterial());
  scene.add(vehicle);
  length = spec.len;
  const [rear,front] = bus ? [3,2.5] : [0.88,0.84];
  shadows[0].scale.set(length*1.35,spec.wid*2.14,1);
  for(let i=0;i<4;i++) {
    shadows[i+1].position.set(i<2 ? -length/2+rear : length/2-front,0,(i%2?1:-1)*(spec.wid/2-0.18));
    shadows[i+1].scale.set(bus?1.95:1.17,bus?1.12:0.72,1);
  }
  play.href='./?try=fleet#'+name.replaceAll(' ','_');
  history.replaceState(null,'','?model='+selected+'&city='+encodeURIComponent(name));
  for (const btn of buttons) btn.setAttribute('aria-pressed',String(btn.value===selected));
  paints.replaceChildren();
  if (!taxi || !local.colour) colours.forEach((c,i)=>{
    const swatch=document.createElement('button');
    swatch.setAttribute('aria-label',T.paintChoice+' '+(i+1));
    swatch.setAttribute('aria-pressed',String(choices[selected]===i));
    const sample=document.createElement('i');
    sample.style.backgroundColor=c;
    swatch.append(sample);
    swatch.onclick=()=>{choices[selected]=i;selectModel(false);};
    paints.append(swatch);
  });
  if(reframe) reset();
  else draw();
}
buttons.forEach(btn=>btn.onclick=()=>{selected=btn.value;selectModel();});
city.onchange=()=>selectModel(false);
document.getElementById('reset')!.onclick=reset;
function zoom(factor:number) {
  camera.position.sub(controls.target).multiplyScalar(factor).add(controls.target);
  controls.update();
}
document.getElementById('in')!.onclick=()=>zoom(0.8);
document.getElementById('out')!.onclick=()=>zoom(1.25);
canvas.onkeydown=e=>{
  if(e.key==='+' || e.key==='=') zoom(0.8);
  else if(e.key==='-') zoom(1.25);
  else if(e.key==='ArrowRight' || e.key==='ArrowLeft') {
    controls.rotateLeft(e.key==='ArrowRight'?0.15:-0.15);
    controls.update();
  } else return;
  e.preventDefault();
};
selectModel();
new ResizeObserver(resize).observe(canvas);
resize();
