import { Mesh, MeshStandardMaterial, Texture, type BufferGeometry } from 'three';
import { Game } from '../game/game';
import { routes, frameStats, geometryBytes } from '../benchmark/metrics';
import { Car } from '../game/cars';
import { kinds, colours, demo, readBerlin } from './clip';
import { fleet, level, modes } from './lod';
import { VisualQuality } from '../game/visualQuality';

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const view = $<HTMLCanvasElement>('view'),
  time = $<HTMLInputElement>('time'),
  file = $<HTMLInputElement>('file');
const status = (msg: string) => ($('status').textContent = msg);
const raf = () => new Promise<number>((r) => requestAnimationFrame(() => r(performance.now())));
const fmt = (n: number) => Math.round(n).toLocaleString('en-US');
const mean = (a: number[]) => a.reduce((s, n) => s + n, 0) / a.length;
const triangles = (g: BufferGeometry) => (g.index?.count ?? g.attributes.position.count) / 3;
const bufferBytes = (g: BufferGeometry) =>
  Object.values(g.attributes).reduce((n, a) => n + a.array.byteLength, g.index?.array.byteLength ?? 0);
const notes = [
  'Full game bodies, wheels and trim. The van stays unchanged in all modes.',
  'Shared vertices and reordered indices. Every original triangle stays in place.',
  'Smaller cars lose wheel and trim detail as their screen size drops.',
  'Indexed meshes plus adaptive detail. Police lights stay independent.',
];
let historyMs: number[] = [];
const buttons = modes.map((name, i) => {
  const b = document.createElement('button');
  b.textContent = name;
  b.onclick = () => select(i);
  $('modes').append(b);
  return b;
});
let mode = 0,
  t = 0,
  take = demo,
  zoom = 1,
  playing = true,
  busy = false,
  invalid = false,
  wire = false,
  dirty = true;
let last = [-1, -1, -1],
  quality = new VisualQuality();
function reset() {
  last.fill(-1);
  dirty = true;
}
function select(i: number) {
  mode = i;
  reset();
  historyMs = [];
  buttons.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)));
  $('note').textContent = notes[i];
}
function play(on: boolean) {
  playing = on;
  $('play').textContent = on ? 'Ⅱ' : '▶';
}
function invalidate() {
  if (busy) invalid = true;
  reset();
}
window.addEventListener('resize', invalidate);
document.addEventListener('visibilitychange', invalidate);
view.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
  invalidate();
  play(false);
  status('Graphics interrupted. Waiting for recovery…');
});
view.addEventListener('webglcontextrestored', () => location.reload());
function lock(on: boolean) {
  document.querySelectorAll('button,input').forEach((b) => ((b as HTMLButtonElement).disabled = on));
  $('save').toggleAttribute('disabled', on || !$('results').children.length);
}
lock(true);
async function start() {
  const params = new URLSearchParams(location.search);
  params.set('try', 'nosnow,noroofs');
  history.replaceState(null, '', '?' + params);
  const game = new Game(view, matchMedia('(pointer:coarse)').matches && Math.min(screen.width, screen.height) < 900);
  game.adaptive = false;
  await game.start(routes[0].centre);
  for (const c of game.cars) game.scene.remove(c.mesh);
  game.me.mesh.visible = false;
  const cars = kinds.map((k, i) => new Car(k, colours[i]));
  cars.forEach((c) => game.scene.add(c.mesh));
  game.seat(cars[0]);
  const sport = fleet('sport'),
    police = fleet('police'),
    sets = [sport, police, police];
  const bodies = cars.slice(0, 3).map((c) => c.mesh.children[0] as Mesh<BufferGeometry, MeshStandardMaterial>);
  const full = bodies.reduce((sum, m) => sum + triangles(m.geometry), 0);
  const pool = new Set([sport, police].flatMap((s) => s.plain.concat(s.packed)));
  const poolBytes = [...pool].reduce((n, g) => n + bufferBytes(g), 0);
  let shot = take(0).shot;
  game.director = () => shot;
  const gl = game.renderer.getContext() as WebGL2RenderingContext;
  const ext = gl.getExtension('EXT_disjoint_timer_query_webgl2');
  const pending: { q: WebGLQuery; values: number[] }[] = [];
  function poll() {
    const disjoint = ext && gl.getParameter(ext.GPU_DISJOINT_EXT);
    while (pending.length && (disjoint || gl.getQueryParameter(pending[0].q, gl.QUERY_RESULT_AVAILABLE))) {
      const { q, values } = pending.shift()!;
      if (!disjoint) values.push(gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6);
      gl.deleteQuery(q);
    }
  }
  function draw(gpu?: number[]) {
    const start = performance.now(),
      frame = take(t);
    shot = frame.shot;
    shot.h = Math.max(5, shot.h / zoom);
    const focal = view.height / (2 * Math.tan((game.camera.fov * Math.PI) / 360));
    const ground = game.world.groundY(shot.x, shot.y);
    let tris = 0,
      vertices = 0,
      indices = 0,
      bytes = 0;
    cars.forEach((c, i) => {
      const j = i * 7;
      c.x = frame.rows[j + 1];
      c.y = frame.rows[j + 2];
      c.th = frame.rows[j + 3];
      c.place(game.world);
      c.lights.forEach(
        (m, k) => ((m.material as MeshStandardMaterial).emissiveIntensity = Math.floor(t * 6) % 2 === k ? 3 : 0.1),
      );
      if (i === 3) return;
      const along = (c.x - shot.x) * Math.cos(shot.yaw) + (c.y - shot.y) * Math.sin(shot.yaw);
      const depth = shot.h + along * Math.sin(shot.tilt) - (c.mesh.position.y - ground + 0.6) * Math.cos(shot.tilt);
      const size = ((c.spec.len * focal) / depth) * (i === 0 ? 1.2 : 1.05);
      const l = (last[i] = mode >= 2 ? level(size * (1 - quality.level * 0.1), last[i]) : 0);
      const g = (bodies[i].geometry = (mode % 2 ? sets[i].packed : sets[i].plain)[l]);
      tris += triangles(g);
      vertices += g.attributes.position.count;
      indices += g.index?.count ?? 0;
      if (i !== 2 || l !== last[1]) bytes += bufferBytes(g);
    });
    const before = performance.now();
    const q = gpu && ext && pending.length < 16 ? gl.createQuery() : null;
    if (q) gl.beginQuery(ext.TIME_ELAPSED_EXT, q);
    game.watch(0);
    if (q) {
      gl.endQuery(ext.TIME_ELAPSED_EXT);
      pending.push({ q, values: gpu! });
    }
    return { ...game.drawn(), tris, vertices, indices, bytes, prep: before - start, watch: performance.now() - before };
  }
  const plot = $<HTMLCanvasElement>('plot').getContext('2d')!;
  function display(s: ReturnType<typeof draw>) {
    const frames = historyMs.slice(-30);
    const values = [
      [frames.length ? (1000 / mean(frames)).toFixed(1) : '—', 'FPS'],
      [fmt(full - s.tris), 'Triangles saved'],
      [fmt(s.tris), '3 car bodies'],
      [fmt(s.triangles), 'Scene triangles'],
      [fmt(s.calls), 'Draw calls'],
      [(s.bytes / 1024).toFixed(1) + ' KiB', 'Body buffers'],
    ];
    $('stats').innerHTML = values
      .map(([value, name]) => '<div><b>' + value + '</b><small>' + name + '</small></div>')
      .join('');
    $('levels').innerHTML =
      last.map((v, i) => '<div>' + ['Sport', 'Police 01', 'Police 02'][i] + '<b>LOD ' + v + '</b></div>').join('') +
      '<small>' +
      fmt(s.vertices) +
      ' vertices · ' +
      fmt(s.indices) +
      ' indices</small>';
    $('ms').textContent = frames.length ? mean(frames).toFixed(1) + ' ms' : '—';
    plot.clearRect(0, 0, 560, 100);
    plot.fillStyle = '#414750';
    plot.fillRect(0, 50, 560, 2);
    historyMs.forEach((n, i) => {
      plot.fillStyle = n > 33.34 ? '#ffbf40' : '#6edec1';
      plot.fillRect(i * 5, 100 - n * 1.5, 4, n * 1.5);
    });
    $('shot').textContent = '0' + Math.min(6, 1 + Math.floor(t / 5)) + ' / 06';
    time.value = String(t);
    $('clock').textContent = t.toFixed(1);
  }
  display(draw());
  await raf();
  const firstViewMs = performance.now();
  const sceneBytes = geometryBytes(game.scene);
  const textures = new Set<Texture>();
  game.scene.traverse((n) => {
    const m = (n as Mesh).material;
    for (const mat of Array.isArray(m) ? m : [m])
      if (mat) for (const value of Object.values(mat)) if (value instanceof Texture) textures.add(value);
  });
  let textureBytes = 0;
  textures.forEach((tex) => {
    const im = tex.image as { width: number; height: number };
    if (im?.width && im.height) textureBytes += im.width * im.height * 4 * (tex.generateMipmaps ? 4 / 3 : 1);
  });
  status('');
  select(0);
  lock(false);
  function jump(value: number) {
    t = value;
    reset();
    historyMs = [];
  }
  time.oninput = () => {
    play(false);
    jump(+time.value);
  };
  $('play').onclick = () => {
    historyMs = [];
    play(!playing);
  };
  $('camera').onclick = () => jump((Math.floor(t / 5) * 5 + 5) % 30);
  function magnify(x: number) {
    zoom = Math.max(0.5, Math.min(5, x));
    $('zoom').textContent = zoom.toFixed(1) + '×';
    reset();
  }
  $('minus').onclick = () => magnify(zoom - 0.5);
  $('plus').onclick = () => magnify(zoom + 0.5);
  $('zoom').onclick = () => magnify(1);
  function lines(on: boolean) {
    wire = on;
    bodies[0].material.wireframe = on;
    $('wire').setAttribute('aria-pressed', String(on));
    dirty = true;
  }
  $('wire').onclick = () => lines(!wire);
  $('open').onclick = () => file.click();
  file.onchange = async () => {
    const f = file.files?.[0];
    file.value = '';
    if (!f) return;
    lock(true);
    try {
      if (f.size > 8388608) throw Error('Replay exceeds 8 MiB.');
      take = readBerlin(await f.text());
      jump(0);
      play(true);
      quality = new VisualQuality();
      $('source').textContent = 'BERLIN REPLAY';
      $('guide').textContent = 'Original recording · Four vehicles · Six shots · 30 seconds. Local playback only.';
      $('results').replaceChildren();
      status('');
    } catch {
      status('Select the original Berlin.3dareplay. Tap to dismiss.');
    } finally {
      lock(false);
    }
  };
  $('status').onclick = () => {
    if (!busy) status('');
  };
  $('compare').onclick = () => {
    play(false);
    const target = mode || 3;
    $('pair').replaceChildren();
    for (const i of [0, target]) {
      select(i);
      const s = draw();
      const el = document.createElement('div'),
        img = new Image();
      img.src = view.toDataURL();
      el.textContent = modes[i] + ' · ' + fmt(s.tris) + ' body triangles';
      el.append(img);
      $('pair').append(el);
    }
    $<HTMLDialogElement>('stills').showModal();
  };
  $('close').onclick = () => $<HTMLDialogElement>('stills').close();
  const sampleCount = params.get('quick') === '1' ? 24 : 120;
  async function pass(i: number, round: number) {
    select(i);
    jump(0);
    draw();
    await raf();
    await raf();
    const intervals: number[] = [],
      gpu: number[] = [],
      samples: ReturnType<typeof draw>[] = [];
    let prev = performance.now();
    for (let n = 0; n < sampleCount; n++) {
      if (invalid || gl.isContextLost()) throw Error('View interrupted. Keep the tab visible and retry.');
      t = (n * 30) / sampleCount;
      if (n % (sampleCount / 6) === 0) reset();
      poll();
      samples.push(draw(gpu));
      const now = await raf();
      if (invalid) throw Error('View changed. Retry in one orientation.');
      intervals.push(now - prev);
      prev = now;
    }
    const sorted = [...intervals].sort((a, b) => a - b);
    const avg = (key: keyof (typeof samples)[number]) => mean(samples.map((s) => s[key]));
    return {
      round,
      mode: modes[i],
      ...frameStats(intervals),
      median: sorted[Math.ceil(sampleCount * 0.5) - 1],
      p99: sorted[Math.ceil(sampleCount * 0.99) - 1],
      low1: 1000 / mean(sorted.slice(-Math.ceil(sampleCount * 0.01))),
      meanBodyTriangles: avg('tris'),
      meanSaved: full - avg('tris'),
      sceneTriangles: avg('triangles'),
      calls: avg('calls'),
      bodyBytes: avg('bytes'),
      vertices: avg('vertices'),
      indices: avg('indices'),
      prepMs: avg('prep'),
      watchMs: avg('watch'),
      gpu,
      intervals,
      samples,
    };
  }
  $('run').onclick = async () => {
    busy = true;
    invalid = false;
    lock(true);
    play(false);
    lines(false);
    magnify(1);
    quality = new VisualQuality();
    const passes: Awaited<ReturnType<typeof pass>>[] = [];
    try {
      status('Warming up six cameras…');
      for (const i of [0, 3]) {
        select(i);
        for (t = 0; t < 30; t += 5) {
          reset();
          draw();
          await raf();
        }
      }
      for (const i of [0, 1, 2, 3, 3, 2, 1, 0]) {
        status('Pass ' + (passes.length + 1) + ' / 8 · ' + modes[i]);
        passes.push(await pass(i, passes.length < 4 ? 1 : 2));
      }
      await raf();
      poll();
      if (invalid) throw Error('View changed. Retry in one orientation.');
      const report = {
        indexSources: { sport:sport.packed.map(g=>g.userData.indexSource??'original'),police:police.packed.map(g=>g.userData.indexSource??'original') },
        secondsPerSample: 30 / sampleCount,
        qualityPressure: quality.level,
        source: $('source').textContent,
        width: view.width,
        height: view.height,
        buildings: game.world.buildingCount,
        firstViewMs,
        sceneBytes,
        textureBytes,
        poolBytes,
        sampleCount,
        passes: passes.map((p) => ({ ...p, gpuMs: p.gpu.length ? mean(p.gpu) : null })),
      };
      const baseline = mean([passes[0].fps, passes[7].fps]);
      $('results').innerHTML =
        '<table><tr><th>Warm runs</th><th>FPS 1 / 2</th><th>Δ FPS</th><th>Saved / frame</th><th>Scene tris</th><th>Calls</th><th>P95 ms</th></tr>' +
        modes
          .map((name, i) => {
            const a = passes[i],
              b = passes[7 - i],
              delta = 100 * (mean([a.fps, b.fps]) / baseline - 1);
            return (
              '<tr><td>' +
              name +
              '</td><td>' +
              a.fps.toFixed(2) +
              ' / ' +
              b.fps.toFixed(2) +
              '</td><td>' +
              (delta > 0 ? '+' : '') +
              delta.toFixed(1) +
              '%</td><td>' +
              fmt(a.meanSaved) +
              '</td><td>' +
              fmt(a.sceneTriangles) +
              '</td><td>' +
              fmt(a.calls) +
              '</td><td>' +
              mean([a.p95, b.p95]).toFixed(1) +
              '</td></tr>'
            );
          })
          .join('') +
        '</table><p>Fixed resolution · ' +
        sampleCount +
        ' frames per pass · ' +
        (sceneBytes / 1048576).toFixed(1) +
        ' MiB attached geometry · ' +
        (textureBytes / 1048576).toFixed(1) +
        ' MiB estimated material textures. FPS measures frame delivery at sampled poses.</p>';
      $('save').onclick = () => {
        const link = document.createElement('a');
        link.download = 'berlin-geometry.json';
        link.href = URL.createObjectURL(new Blob([JSON.stringify(report)], { type: 'application/json' }));
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 30000);
      };
      status('');
      $('results').scrollIntoView({ block: 'nearest' });
    } catch (e) {
      status(String(e));
    } finally {
      busy = false;
      lock(false);
      jump(0);
      select(3);
    }
  };
  let prev = performance.now(),
    shown = 0,
    wasPlaying = false;
  function tick() {
    const now = performance.now(),
      dt = now - prev;
    prev = now;
    if (!busy && !document.hidden && (playing || dirty)) {
      if (playing && wasPlaying && dt < 2000) {
        historyMs.push(dt);
        if (historyMs.length > 112) historyMs.shift();
        quality.sample(dt / 1000);
        const next = (t + dt / 1000) % 30;
        if (Math.floor(t / 5) !== Math.floor(next / 5)) reset();
        t = next;
      }
      const s = draw();
      if (dirty || now - shown > 160) {
        display(s);
        shown = now;
      }
      dirty = false;
    }
    wasPlaying = playing && !busy && !document.hidden;
    requestAnimationFrame(tick);
  }
  tick();
  addEventListener('pagehide', (e) => {
    if (!e.persisted) {
      sport.dispose();
      police.dispose();
      game.world.dispose();
      game.renderer.dispose();
    }
  });
}
start().catch((e) => {
  console.error(e);
  status('Could not load Berlin. Check WebGL and your connection, then reload.');
});
