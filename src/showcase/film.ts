import { MeshStandardMaterial } from 'three';
import { Game } from '../game/game';
import { Car } from '../game/cars';
import { routes } from '../benchmark/metrics';
import { colours, kinds, readBerlin, type Take } from '../geometry/clip';
import { measure } from './measure';
import { filmDemo } from './motion';
import { createLook } from './look';

const el = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const view = el<HTMLCanvasElement>('view'),
  still = el<HTMLCanvasElement>('still'),
  seek = el<HTMLInputElement>('seek'),
  file = el<HTMLInputElement>('file');
const divider = el('divider'),
  status = el('status');
const lock = (v: boolean) =>
  document.querySelectorAll<HTMLButtonElement | HTMLInputElement>('button,input').forEach((e) => (e.disabled = v));
lock(true);
view.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
  status.textContent = 'Graphics interrupted. Waiting for recovery…';
  lock(true);
});
view.addEventListener('webglcontextrestored', () => location.reload());
async function start() {
  const params = new URLSearchParams(location.search);
  params.set('try', 'nosnow');
  history.replaceState(null, '', '?' + params);
  const lite = matchMedia('(pointer:coarse)').matches && Math.min(screen.width, screen.height) < 900;
  const game = new Game(view, lite);
  game.adaptive = false;
  function resolution() {
    const ratio = Math.min(devicePixelRatio, 1.6, Math.sqrt((lite ? 1100000 : 2200000) / (innerWidth * innerHeight)));
    game.renderer.setPixelRatio(ratio);
  }
  resolution();
  await game.start(routes[0].centre);
  for (const parked of game.cars) game.scene.remove(parked.mesh);
  game.me.mesh.visible = false;
  const cars = kinds.map((kind, i) => new Car(kind, colours[i]));
  cars.forEach((c) => game.scene.add(c.mesh));
  game.seat(cars[0]);
  const look = createLook(game, cars, lite);
  let measuring = false;
  let take: Take = filmDemo,
    t = 0,
    shot = take(0).shot,
    mode = 'cinema',
    playing = true,
    dirty = true,
    prev = 0;
  game.director = () => shot;
  function draw() {
    const frame = take(t);
    shot = frame.shot;
    cars.forEach((car, i) => {
      const j = i * 7;
      car.x = frame.rows[j + 1];
      car.y = frame.rows[j + 2];
      car.th = frame.rows[j + 3];
      car.place(game.world);
      car.lights.forEach(
        (light, k) =>
          ((light.material as MeshStandardMaterial).emissiveIntensity = Math.floor(t * 6) % 2 === k ? 3 : 0.1),
      );
    });
    if (mode !== 'original') look.frame(shot.h, t, shot.tilt);
    look.set(mode === 'cinema');
    game.watch(0);
    // A frozen left image keeps the comparison to one WebGL context, even on tablets.
    if (mode === 'split') {
      if (still.width !== view.width || still.height !== view.height) {
        still.width = view.width;
        still.height = view.height;
      }
      still.getContext('2d')!.drawImage(view, 0, 0);
      look.set(true);
      game.watch(0);
    }
    seek.value = String(t);
    el('num').textContent = '0' + Math.min(6, Math.floor(t / 5) + 1);
    el('clock').textContent = '00:' + String(Math.floor(t)).padStart(2, '0');
    dirty = false;
  }
  function play(on: boolean) {
    playing = on;
    prev = 0;
    el('play').textContent = on ? 'Ⅱ' : '▶';
    el('play').ariaLabel = on ? 'Pause' : 'Play';
  }
  function select(id: string) {
    mode = id;
    dirty = true;
    prev = 0;
    if (id === 'split') play(false);
    else {
      still.width = still.height = 1;
    }
    divider.hidden = still.hidden = id !== 'split';
    for (const b of document.querySelectorAll<HTMLButtonElement>('nav button'))
      b.setAttribute('aria-pressed', String(b.id === mode));
  }
  function move(f: number) {
    const x = Math.min(96, Math.max(4, f * 100));
    divider.style.left = x + '%';
    still.style.clipPath = 'inset(0 ' + (100 - x) + '% 0 0)';
  }
  move(0.5);
  divider.onpointerdown = (e) => {
    divider.setPointerCapture(e.pointerId);
    move(e.clientX / innerWidth);
  };
  divider.onpointermove = (e) => {
    if (divider.hasPointerCapture(e.pointerId)) move(e.clientX / innerWidth);
  };
  for (const id of ['cinema', 'original', 'split']) el(id).onclick = () => select(id);
  function toggle() {
    if (mode === 'split') select('cinema');
    play(!playing);
  }
  el('play').onclick = toggle;
  el('next').onclick = () => {
    t = (Math.floor(t / 5) * 5 + 5) % 30;
    dirty = true;
    prev = 0;
  };
  seek.oninput = () => {
    play(false);
    t = +seek.value;
    dirty = true;
  };
  el('open').onclick = () => file.click();
  file.onchange = async () => {
    const f = file.files?.[0];
    file.value = '';
    if (!f) return;
    try {
      if (f.size > 8388608) throw Error();
      take = readBerlin(await f.text());
      t = 0;
      el('source').textContent = 'BERLIN  /  PRIVATE REPLAY';
      select('cinema');
      play(true);
      status.textContent = '';
    } catch {
      status.textContent = 'Choose the original Berlin.3dareplay. Tap to dismiss.';
    }
  };
  status.onclick = () => {
    if (!measuring) status.textContent = '';
  };
  function clean(on: boolean) {
    for (const e of document.querySelectorAll<HTMLElement>('header,footer,.shade')) e.hidden = on;
    el('back').hidden = !on;
  }
  el('clean').onclick = () => clean(true);
  el('back').onclick = () => clean(false);
  document.onkeydown = (e) => {
    if (measuring) return;
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLButtonElement) return;
    if (e.key === ' ') {
      e.preventDefault();
      toggle();
    }
    if (e.key === 'Escape') clean(false);
    if (e.key === 'ArrowRight') el('next').click();
  };
  const report = el<HTMLDialogElement>('report');
  el('close').onclick = () => report.close();
  el('test').onclick = async () => {
    const saved = { mode, t };
    play(false);
    lock(true);
    measuring = true;
    try {
      const result = await measure(
        view,
        el('source').textContent!,
        params.has('quick') ? 12 : 120,
        (target, seconds) => {
          if (mode !== target) select(target);
          t = seconds;
          draw();
          return game.drawn();
        },
        (msg) => (status.textContent = msg),
      );
      status.textContent = '';
      el('summary').textContent =
        result.source +
        ' · ' +
        result.width +
        ' × ' +
        result.height +
        ' · ' +
        result.passes[0].frames +
        ' frames per pass';
      el('rows').innerHTML = result.passes
        .map(
          (p) =>
            '<tr><td>' +
            (p.mode === 'cinema' ? 'Cinematic' : 'Original') +
            '</td><td>' +
            p.fps.toFixed(1) +
            '</td><td>' +
            p.p95.toFixed(1) +
            '</td><td>' +
            Math.round(p.triangles).toLocaleString('en-US') +
            '</td><td>' +
            Math.round(p.calls) +
            '</td></tr>',
        )
        .join('');
      el('export').onclick = () => {
        const link = document.createElement('a');
        link.href = URL.createObjectURL(new Blob([JSON.stringify(result)], { type: 'application/json' }));
        link.download = 'berlin-cinematic.json';
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 30000);
      };
      report.showModal();
    } catch (e) {
      status.textContent = String(e);
    } finally {
      t = saved.t;
      select(saved.mode);
      measuring = false;
      lock(false);
    }
  };
  const observer = new ResizeObserver(() => {
    resolution();
    dirty = true;
  });
  observer.observe(el('stage'));
  let last = 0;
  function tick(now: number) {
    if (!measuring && !document.hidden && !game.renderer.getContext().isContextLost() && (playing || dirty)) {
      if (playing && prev && now - prev < 1200) t = (t + (now - prev) / 1000) % 30;
      draw();
      if (playing && prev && now - prev > 65 && now - last > 1800 && game.renderer.getPixelRatio() > 0.8) {
        game.renderer.setPixelRatio(Math.max(0.8, game.renderer.getPixelRatio() * 0.86));
        last = now;
      }
    }
    prev = now;
    requestAnimationFrame(tick);
  }
  draw();
  lock(false);
  status.textContent = '';
  requestAnimationFrame(tick);
  window.addEventListener('pagehide', (e) => {
    if (!e.persisted) {
      observer.disconnect();
      look.dispose();
      game.world.dispose();
      game.renderer.dispose();
    }
  });
}
start().catch((e) => {
  console.error(e);
  status.textContent = 'Could not load Berlin. Check your connection and WebGL, then reload.';
});
