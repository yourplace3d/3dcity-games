import type { InstancedMesh, Object3D } from 'three';

export const modes = ['Original', 'Optimized'] as const;
export type Mode = typeof modes[number];
export const driveMs = 24_000;
export const distance = 360;
export const descentMs = 4500;
export type Point = readonly [number, number];

// Street centrelines from the game's OpenStreetMap road graph, rounded to metres
// east and north of each square centre. Neither routing nor GPS runs during a pass.
export const routes = [
  {
    parkingSide: -1, place: 'Berlin · Zehlendorf', centre: { lat: 52.4366691, lon: 13.261642 },
    points: [[-247,-134],[-232,-140],[-218,-145],[-183,-157],[-162,-163],[-113,-177],[-90,-183],
      [-53,-193],[-17,-203],[-7,-205],[6,-207],[24,-208],[43,-206],[57,-202],[71,-198],[97,-187],[109,-182]],
  },
  {
    parkingSide: 1, place: 'Tokyo · Setagaya', centre: { lat: 35.6472332, lon: 139.6514574 },
    points: [[-67,-206],[-73,-203],[-106,-183],[-137,-162],[-167,-140],[-178,-130],[-192,-99],
      [-198,-96],[-198,-80],[-183,-43],[-181,-14],[-169,19],[-167,36],[-163,63],[-158,87],[-153,109],[-137,179]],
  },
] as const;
export type Route = typeof routes[number];

export function drivePath(points: readonly Point[]) {
  const lengths = [0];
  for (let i = 1; i < points.length; i++) {
    lengths.push(lengths[i-1] + Math.hypot(points[i][0]-points[i-1][0], points[i][1]-points[i-1][1]));
  }
  if (lengths.at(-1)! < distance) throw new Error('Route is too short.');
  function at(m: number) {
    const d = Math.max(0, Math.min(distance, m));
    let i = 1;
    while (lengths[i] < d) i++;
    const [x,y] = points[i-1], [u,v] = points[i];
    const t = (d-lengths[i-1]) / (lengths[i]-lengths[i-1]);
    return { x: x+(u-x)*t, y: y+(v-y)*t };
  }
  return (ms: number) => {
    const d = distance * Math.max(0, Math.min(1, ms / driveMs));
    const a = at(d-3), b = at(d+3);
    return { ...at(d), th: Math.atan2(b.y-a.y, b.x-a.x) };
  };
}

// CPU storage retained by geometry attached to the scene, including hidden LODs.
// Groups can share the same index, attribute views and instance arrays.
export function geometryBytes(root: Object3D): number {
  const seen = new Set<ArrayBufferLike>();
  let bytes = 0;
  function count(a: { array: ArrayBufferView } | null) {
    const buffer = a?.array.buffer;
    if (buffer && !seen.has(buffer)) {
      seen.add(buffer);
      bytes += buffer.byteLength;
    }
  }
  root.traverse(node => {
    const mesh = node as InstancedMesh;
    const g = mesh.geometry;
    if (!g) return;
    count(g.index);
    for (const a of Object.values(g.attributes)) count(a);
    for (const list of Object.values(g.morphAttributes)) list?.forEach(count);
    if (mesh.isInstancedMesh) {
      count(mesh.instanceMatrix);
      count(mesh.instanceColor);
    }
  });
  return bytes;
}

export function frameStats(samples: number[]) {
  if (!samples.length || samples.some(n => !Number.isFinite(n) || n <= 0)) throw new Error('No valid frame times.');
  const ms = samples.reduce((sum,n) => sum+n, 0);
  const sorted = [...samples].sort((a,b) => a-b);
  return {
    frames: samples.length, ms, fps: 1000*samples.length/ms,
    p95: sorted[Math.ceil(sorted.length*0.95)-1], worst: sorted.at(-1)!,
    stalls: samples.filter(dt => dt > 50).length,
  };
}

export type Trial = 'city' | 'coach' | 'fleet';
// The vehicle drives pause next to the first bus at 120 m for two seconds.
// Both camera motion and the distance readout use this same time mapping.
export function routeTime(ms: number, trial: Trial) {
  if (trial === 'city' || ms <= 8000) return ms;
  return 8000 + Math.max(0,ms-10000) * (driveMs-8000)/(driveMs-10000);
}

export function trialFlags(trial: Trial, mode: Mode | 'prepare') {
  if (trial === 'city') return (mode === modes[0] ? 'classic,' : '')+'standard,nosnow';
  return (mode === modes[1] ? trial : 'standard')+',nosnow';
}

export interface Pass {
  fleet?: { vehicles: number; seconds: number[]; peakBytes: number; peakCalls: number; peakTriangles: number };
  mode: Mode;
  loadMs: number;
  firstMs: number;
  drive: ReturnType<typeof frameStats>;
  descent: ReturnType<typeof frameStats>;
  initial: number;
  final: number;
  textures: number;
  shadow: number;
  geometries: number;
  minScale: number;
  meanScale: number;
  width: number;
  height: number;
  buildings: number;
  jobs: number;
  triangles: number;
  calls: number;
}
export interface Result {
  trial?: Trial;
  fixed?: boolean;
  version: string;
  when: string;
  route: number;
  viewport: string;
  preparationMs: number;
  passes: [Pass, Pass];
}
export type Signal =
  | { type: 'progress'; phase: 'Loading city' | 'Descending' | 'Driving'; elapsed: number; fps?: number }
  | { type: 'prepared'; ms: number }
  | { type: 'done'; pass: Pass }
  | { type: 'error'; message: string };

export const memoryNote = 'Geometry memory counts shared buffers once. It excludes textures, GPU copies and other app memory. Safari does not expose total tab memory.';
const mb = (b: number) => (b / 1048576).toFixed(2) + ' MiB';
export const measurements: [string, (p: Pass) => string][] = [
  ['First view', p => (p.firstMs/1000).toFixed(2)+' s'],
  ['Drive FPS', p => p.drive.fps.toFixed(1)],
  ['Geometry memory', p => mb(p.final)],
  ['Mean resolution', p => Math.round(p.meanScale*100)+'%'],
  ['City load', p => Math.round(p.loadMs)+' ms'],
  ['Descent FPS', p => p.descent.fps.toFixed(1)],
  ['Frame time · p95', p => p.drive.p95.toFixed(1)+' ms'],
  ['Slowest frame', p => p.drive.worst.toFixed(1)+' ms'],
  ['Frames over 50 ms', p => (100*p.drive.stalls/p.drive.frames).toFixed(1)+'%'],
  ['Lowest resolution', p => Math.round(p.minScale*100)+'%'],
  ['Final pixels', p => p.width+'×'+p.height],
  ['Geometry at start', p => mb(p.initial)],
  ['Textures at finish', p => String(p.textures)],
  ['Shadow map side', p => p.shadow+' px'],
];

export const trafficMeasurements: typeof measurements = [
  ['Peak sampled geometry', p => mb(p.fleet!.peakBytes)],
  ['Peak calls', p => String(p.fleet!.peakCalls)],
  ['Peak triangles', p => String(p.fleet!.peakTriangles)],
  ...['Close','Middle','Far','Original'].map((level,i): typeof measurements[number] =>
    [level + ' bus time', p => p.fleet!.seconds[i].toFixed(2)+' s']),
];

export function report(r: Result, device: string) {
  const [a,b] = modes.map(mode => r.passes.find(p => p.mode === mode)!);
  return [
    '3DA · Drive test · '+r.version+' · '+r.when,
    routes[r.route].place+' · '+distance+' m · '+driveMs/1000+' s each · '+r.viewport,
    ...(device.trim() ? ['Device: '+device.trim()] : []),
    a.fleet ? 'Vehicle replay · '+r.trial+' · '+a.fleet.vehicles+' fixed vehicles + driver · seed 130 · '+(r.fixed ? 'fixed full scale' : 'adaptive WebGL')+' · clear weather' :
    'Graphics replay v1 · adaptive WebGL · no traffic, HUD or snow',
    'Shared map preparation: '+Math.round(r.preparationMs)+' ms',
    'Run order: '+r.passes.map(p => p.mode).join(' → '),
    '', 'Original / Optimized',
    ...measurements.map(([title,value]) => title+': '+value(a)+' / '+value(b)),
    ...(a.fleet ? [...trafficMeasurements.map(([title,value]) => title+': '+value(a)+' / '+value(b)),
      'Bus time sums visible bus-seconds during the drive. Geometry peaks sampled every second and at start and finish.'] : []),
    ...r.passes.flatMap(p => [
      '',p.mode+' · '+p.buildings+' buildings · '+p.jobs+' roof worker jobs',
      p.drive.frames+' drive frames in '+Math.round(p.drive.ms)+' ms · '+p.descent.frames+' descent frames in '+Math.round(p.descent.ms)+' ms',
      'Finish: '+p.triangles+' triangles, '+p.calls+' calls, '+p.geometries+' geometries',
    ]),
    '', 'First view includes city load through the frame after the first render. Map data was requested before both runs.',
    'Resolution is relative to full render scale. Frame times cover the drive only. Geometry memory is measured at the finish.', memoryNote,
  ].join('\n');
}
