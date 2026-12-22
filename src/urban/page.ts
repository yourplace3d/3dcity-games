import * as architecture from './city';
import * as park from './park';
const life = document.body.dataset.scene === 'park';
const { stage, square } = architecture;
const { district, looks, stops } = life ? park : architecture;
import { measure } from '../showcase/measure';
const el = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const view = el<HTMLCanvasElement>('view'),
  still = el<HTMLCanvasElement>('still'),
  seek = el<HTMLInputElement>('seek'),
  place = el<HTMLSelectElement>('place');
const divider = el('divider'),
  notice = el('status'),
  report = el<HTMLDialogElement>('report');
const frame = () => new Promise<void>((r) => requestAnimationFrame(() => r()));
const params = new URLSearchParams(location.search);
params.set('try', 'nosnow');
history.replaceState(null, '', '?' + params);
const names = ['original', 'batch', 'cinema', 'split'];
const fmt = (n: number) => Math.round(n).toLocaleString('en-US');
const lock = (v: boolean) =>
  document
    .querySelectorAll<HTMLButtonElement | HTMLInputElement | HTMLSelectElement>('button,input,select')
    .forEach((e) => (e.disabled = v));
lock(true);
view.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
  notice.textContent = 'Graphics interrupted. Waiting for recovery…';
  lock(true);
});
view.addEventListener('webglcontextrestored', () => location.reload());
async function start() {
  const state = stage(view);
  let city: Awaited<ReturnType<typeof district>> | undefined;
  let time = 0;
  let stop = stops[0],
    mode = 3,
    zoom = 1,
    angle = 0,
    dirty = false,
    playing = false,
    busy = false,
    previous = 0,
    phase = 0;
  stops.forEach((s, i) => place.add(new Option(s.title, String(i))));
  place.selectedIndex = stops[Number(params.get('stop'))] ? Number(params.get('stop')) : 0;
  function orbit(a: number) {
    return a * (stop === stops[1] ? 0.53 : 0.72);
  }
  function play(on: boolean) {
    playing = on;
    previous = 0;
    phase = Math.asin(angle);
    el('play').textContent = on ? 'Ⅱ' : '▶';
  }
  function select(i: number) {
    mode = i;
    if (mode === 3) play(false);
    else {
      still.width = still.height = 1;
    }
    still.hidden = divider.hidden = mode !== 3;
    names.forEach((name, j) => el(name).setAttribute('aria-pressed', String(i === j)));
    dirty = true;
  }
  function move(f: number) {
    const pos = Math.max(3, Math.min(97, f * 100));
    divider.style.left = pos + '%';
    still.style.clipPath = 'inset(0 ' + (100 - pos) + '% 0 0)';
  }
  move(0.35);
  divider.onpointerdown = (e) => {
    divider.setPointerCapture(e.pointerId);
    move(e.clientX / innerWidth);
  };
  divider.onpointermove = (e) => {
    if (divider.hasPointerCapture(e.pointerId)) move(e.clientX / innerWidth);
  };
  function draw() {
    if (!city) return;
    city.pose(stop, zoom, orbit(angle), time);
    const line = (i: number, s: { triangles: number; calls: number }) =>
      looks[i] + ' · ' + fmt(s.triangles) + ' tris · ' + s.calls + ' calls';
    let text = '';
    if (mode === 3) {
      const a = city.render(0);
      if (still.width !== view.width || still.height !== view.height) {
        still.width = view.width;
        still.height = view.height;
      }
      still.getContext('2d')!.drawImage(view, 0, 0);
      const b = city.render(2);
      text = line(0, a) + '\n' + line(2, b);
    } else text = line(mode, city.render(mode));
    el('stats').textContent = text;
    seek.value = String(angle * 100);
    dirty = false;
  }
  async function load(change = false) {
    if (busy) return;
    busy = true;
    lock(true);
    play(false);
    document.body.dataset.ready = 'loading';
    const start = performance.now();
    if (change) {
      stop = stops[place.selectedIndex];
      angle = 0;
      time = 0;
      zoom = 1;
      move(0.35);
      el('title').textContent = stop.title;
      const url = new URL(location.href);
      url.searchParams.set('stop', place.value);
      history.replaceState(null, '', url);
    }
    el('zoom').textContent = zoom.toFixed(2).replace(/\.?0+$/, '') + '×';
    notice.textContent = 'Preparing ' + stop.title + '…';
    try {
      if (city?.area !== square(stop)) {
        city?.dispose();
        city = undefined;
        state.renderer.renderLists.dispose();
        city = await district(state, square(stop));
      }
      state.resize();
      city.pose(stop, zoom, orbit(angle), time);
      city.reset();
      while (city.update()) await frame();
      draw();
      notice.textContent = '';
      document.body.dataset.ready = 'yes';
      document.body.dataset.loadMs = String(Math.round(performance.now() - start));
    } catch (e) {
      console.error(e);
      notice.textContent = 'Could not load this view. Tap to retry.';
      document.body.dataset.ready = 'error';
    } finally {
      busy = false;
      lock(false);
    }
  }
  names.forEach((id, i) => (el(id).onclick = () => select(i)));
  el('next').onclick = () => {
    place.selectedIndex = (place.selectedIndex + 1) % stops.length;
    void load(true);
  };
  place.onchange = () => void load(true);
  notice.onclick = () => {
    if (!busy) void load();
  };
  el('play').onclick = () => {
    if (mode === 3) select(2);
    play(!playing);
  };
  seek.oninput = () => {
    play(false);
    angle = +seek.value / 100;
    time = angle * 5;
    dirty = true;
  };
  for (const [name, step] of [
    ['plus', 0.25],
    ['minus', -0.25],
    ['zoom', 0],
  ] as const)
    el(name).onclick = () => {
      zoom = step ? Math.max(0.5, Math.min(2, zoom + step)) : 1;
      void load();
    };
  el('close').onclick = () => report.close();
  el('test').onclick = async () => {
    if (!city) return;
    const c = city;
    busy = true;
    play(false);
    lock(true);
    still.hidden = divider.hidden = true;
    try {
      const result = await measure(
        view,
        stop.title,
        params.has('quick') ? 12 : 120,
        (name, t) => {
          if (t === 0) c.reset();
          c.pose(stop, zoom, orbit(t / 15 - 1), t);
          return c.render(looks.indexOf(name));
        },
        (s) => (notice.textContent = s),
        looks,
      );
      const data = { ...result, ...c.info(), zoom };
      const avg = (i: number, key: 'triangles' | 'calls' | 'fps') =>
        (result.passes[i][key] + result.passes[5 - i][key]) / 2;
      const delta = (i: number, key: 'triangles' | 'calls' | 'fps') => {
        const v = (avg(i, key) / avg(0, key) - 1) * 100;
        return (v > 0 ? '+' : '') + v.toFixed(1) + '%';
      };
      el('summary').textContent =
        stop.title +
        ' · ' +
        view.width +
        ' × ' +
        view.height +
        ' · ' +
        ('trees' in data
          ? fmt(data.trees) + ' trees · ' + data.people + ' walkers'
          : fmt(data.buildings) + ' building parts') +
        '\nEnhanced vs original   ' +
        delta(2, 'triangles') +
        ' triangles · ' +
        delta(2, 'calls') +
        ' calls · ' +
        delta(2, 'fps') +
        ' FPS';
      el('rows').innerHTML = result.passes
        .map(
          (p) =>
            '<tr><td>' +
            p.mode +
            '</td><td>' +
            p.fps.toFixed(1) +
            '</td><td>' +
            p.p95.toFixed(1) +
            '</td><td>' +
            fmt(p.triangles) +
            '</td><td>' +
            fmt(p.calls) +
            '</td></tr>',
        )
        .join('');
      el('export').onclick = () => {
        const link = document.createElement('a');
        link.href = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: 'application/json' }));
        link.download = 'berlin-' + place.value + (life ? '-park.json' : '-architecture.json');
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 30000);
      };
      notice.textContent = '';
      report.showModal();
    } catch (e) {
      notice.textContent = String(e);
    } finally {
      busy = false;
      lock(false);
      select(mode);
      state.resize();
      c.reset();
      dirty = true;
    }
  };
  window.addEventListener('resize', () => {
    if (!busy) void load();
  });
  document.addEventListener('visibilitychange', () => (previous = 0));
  function tick(now: number) {
    if (!busy && !document.hidden && city && !state.renderer.getContext().isContextLost() && (playing || dirty)) {
      if (playing && previous) {
        time += Math.min(0.12, (now - previous) / 1000);
        phase += (now - previous) * 0.00031;
        angle = Math.sin(phase);
      }
      previous = now;
      draw();
    }
    requestAnimationFrame(tick);
  }
  select(3);
  await load(true);
  requestAnimationFrame(tick);
  window.addEventListener('pagehide', (e) => {
    if (!e.persisted) {
      city?.dispose();
      state.renderer.dispose();
    }
  });
}
start().catch((e) => {
  console.error(e);
  notice.textContent = 'Check your connection and WebGL, then reload.';
});
