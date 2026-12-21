import { routeTime, trialFlags, trafficMeasurements, type Trial, descentMs, distance, driveMs, measurements, memoryNote, modes, report, routes, type Mode, type Pass, type Result, type Signal } from './metrics';

const el = (id: string) => document.getElementById(id)!;
const button = (id: string) => el(id) as HTMLButtonElement;
const params = new URLSearchParams(location.search);
const trial: Trial = params.get('test') === 'fleet' ? 'fleet' : params.get('test') === 'coach' ? 'coach' : 'city';
const fixed = trial !== 'city' && params.get('scale') === 'fixed';
const key = trial === 'city' ? '3da-drive-test-v1' : '3da-vehicle-v1-'+trial+(fixed ? '-fixed' : '');
const version = [import.meta.env.VITE_PREVIEW || 'local', import.meta.url.split('/').pop()?.split('.')[0]].join(' · ');
const viewport = () => innerWidth+'×'+innerHeight+' CSS px · DPR '+devicePixelRatio;

function app() {
  if (trial !== 'city') {
    const scale = el('scale') as HTMLAnchorElement;
    scale.hidden = false;
    scale.href = '?test='+trial+(fixed ? '' : '&scale=fixed');
    scale.textContent = fixed ? 'Full scale · switch to adaptive' : 'Adaptive · switch to full scale';
    el('testTitle').textContent = trial === 'fleet' ? 'Compare the fleet.' : 'Compare the buses.';
    el('intro').textContent = 'Same streets and camera. Two buses and 15 other vehicles stay in place for both drives. Watch the close pass at eight seconds.';
    el('method').textContent = 'Both runs use the current city renderer at the selected resolution setting. Original keeps the existing vehicles. Optimized changes '+(trial === 'fleet' ? 'the fleet.' : 'only the buses.')+' Repeat to reverse the order. Bus time sums all visible buses by detail level.';
  }
  let index = 0;
  let latest: Result | undefined;
  try {
    const saved: Result = JSON.parse(localStorage.getItem(key) || 'null');
    if (saved && routes[saved.route] && saved.passes?.length === 2) {
      report(saved,''); // Reject incomplete or incompatible records.
      latest = saved;
      index = saved.route;
    }
  } catch { /* Storage is optional, including private browsing. */ }
  const main = document.querySelector('main')!;
  const progress = document.querySelector('progress')!;
  const cities = [...document.querySelectorAll<HTMLButtonElement>('#cities button')];
  const prompt = el('notice').textContent!;
  const order = (): Mode[] => latest?.route === index && latest.passes[0].mode === modes[0] ? [modes[1],modes[0]] : [...modes];

  function setup(message = '') {
    el('setup').hidden = false;
    el('results').hidden = true;
    el('notice').textContent = message || prompt;
    el('notice').classList.toggle('error',!!message);
    el('previous').hidden = !latest;
    el('order').textContent = order().join(' → ');
    cities.forEach((c,i) => c.setAttribute('aria-pressed',String(index === i)));
  }
  setup();
  cities.forEach((c,i) => c.onclick = () => { index = i; setup(); });
  button('back').onclick = () => { setup(); scrollTo(0,0); };
  button('previous').onclick = () => latest && results(latest);

  // Only accept events from the active child on this origin. Removing a frame
  // also cancels a load or a pass without leaving a second WebGL game running.
  async function run() {
    const route = index;
    const queue = order();
    const passes: Pass[] = [];
    let preparationMs = 0;
    let size = '';
    let interrupt: (reason: string) => void = () => {};
    const hidden = () => { if (document.hidden) interrupt('The tab was hidden. Keep it open for both drives and retry.'); };
    const resize = () => { if (size && viewport() !== size) interrupt('Screen size changed. Keep one orientation and retry.'); };
    button('stop').onclick = () => interrupt('Test stopped. Tap Run both drives to restart.');
    window.addEventListener('resize',resize);
    document.addEventListener('visibilitychange',hidden);
    el('city').textContent = routes[route].place;
    el('trial').hidden = false;
    main.hidden = true;
    progress.value = 0;
    scrollTo(0,0);

    const job = (mode: Mode | 'prepare') => new Promise<void>((resolve,reject) => {
      const frame = document.createElement('iframe');
      frame.title = '3DA graphics replay';
      const prep = mode === 'prepare';
      const label = prep ? 'Preparing map' : 'Loading city';
      el('stage').textContent = prep ? 'Drive test' : (passes.length+1)+' / 2 · '+mode;
      el('phase').textContent = label;
      el('readout').textContent = prep ? 'Getting ready' : '0 / '+distance+' m';
      el('loading').hidden = false;
      el('loading').textContent = label+'…';
      const finish = (error?: string) => {
        window.removeEventListener('message',onMessage);
        clearTimeout(timeout);
        frame.remove();
        if (error) reject(new Error(error));
        else resolve();
      };
      interrupt = finish;
      const onMessage = (event: MessageEvent<Signal>) => {
        if (event.source !== frame.contentWindow || event.origin !== location.origin) return;
        const data = event.data;
        if (data?.type === 'error') finish(data.message);
        if (data?.type === 'progress') {
          const {phase,elapsed,fps} = data;
          el('loading').hidden = phase !== 'Loading city';
          el('phase').textContent = phase + (fps ? ' · '+fps.toFixed(1)+' FPS' : '');
          progress.value = (passes.length+elapsed/(driveMs+descentMs))/2;
          el('readout').textContent = Math.floor(routeTime(Math.max(0,elapsed-descentMs),trial)*distance/driveMs)+' / '+distance+' m';
        }
        if (data?.type === 'prepared' && prep) {
          preparationMs = data.ms;
          size = viewport();
          finish();
        }
        if (data?.type === 'done' && data.pass.mode === mode) {
          if (size !== viewport()) return finish('The screen changed size. Retry without rotating.');
          if (passes.length && passes[0].buildings !== data.pass.buildings) return finish('Map data changed between drives. Please retry.');
          passes.push(data.pass);
          finish();
        }
      };
      const timeout = setTimeout(() => finish('The test took too long. Check your connection and retry.'),120_000);
      window.addEventListener('message',onMessage);
      frame.src = './benchmark.html?test='+trial+'&route='+route+'&pass='+mode+'&scale='+(fixed ? 'fixed' : 'adaptive')+'&try='+trialFlags(trial,mode);
      el('view').append(frame);
    });

    try {
      await job('prepare');
      for (const mode of queue) await job(mode);
      latest = { trial, fixed, version, route, preparationMs, viewport: size, when: new Date().toISOString(), passes: [passes[0],passes[1]] };
      try { localStorage.setItem(key,JSON.stringify(latest)); } catch { /* still shareable */ }
      results(latest);
    } catch (error) {
      setup(error instanceof Error ? error.message : 'Please retry the test.');
    } finally {
      window.removeEventListener('resize',resize);
      document.removeEventListener('visibilitychange',hidden);
      button('stop').onclick = null;
      el('trial').hidden = true;
      main.hidden = false;
      scrollTo(0,0);
    }
  }
  button('start').onclick = run;

  const device = el('device') as HTMLInputElement;
  const text = el('text') as HTMLTextAreaElement;
  const save = el('save') as HTMLAnchorElement;
  const manual = el('manual') as HTMLDetailsElement;
  const feedback = (msg: string) => el('feedback').textContent = msg;
  const update = () => {
    if (!latest) return;
    text.value = report(latest,device.value);
    if (save.href) URL.revokeObjectURL(save.href);
    save.href = URL.createObjectURL(new Blob([text.value],{type:'text/plain;charset=utf-8'}));
  };
  device.oninput = update;
  const rows = el('extraRows');
  const more = button('more');
  function expand(show: boolean) {
    rows.hidden = !show;
    more.setAttribute('aria-expanded',String(show));
    more.textContent = show ? 'Fewer measurements ↑' : 'More measurements ↓';
  }
  more.onclick = () => expand(rows.hidden);
  function results(result: Result) {
    el('setup').hidden = true;
    el('results').hidden = false;
    el('where').textContent = routes[result.route].place;
    el('when').textContent = result.passes.map(p=>p.mode).join(' → ')+' · '+new Date(result.when).toLocaleString();
    el('limits').textContent = 'First view includes city loading after map preparation. Memory is measured at the finish. '+memoryNote;
    feedback('Paste the report into ChatGPT or attach the saved file.');
    for (const target of [el('mainRows'),rows]) target.replaceChildren();
    const rowsForTrial = trial === 'city' ? measurements : measurements.concat(trafficMeasurements);
    rowsForTrial.forEach(([name,value],i) => {
      const tr = document.createElement('tr');
      const th = document.createElement('th');
      th.scope = 'row';
      th.textContent = name;
      tr.append(th);
      for (const mode of modes) tr.insertCell().textContent = value(result.passes.find(p => p.mode === mode)!);
      (i < 4 ? el('mainRows') : rows).append(tr);
    });
    expand(false);
    manual.open = false;
    update();
    scrollTo(0,0);
  }
  function selectText() {
    manual.open = true;
    text.focus();
    text.select();
    feedback('Select the report below, then choose Copy.');
  }
  button('copy').onclick = async () => {
    try {
      await navigator.clipboard.writeText(text.value);
      feedback('Copied. Paste the report into ChatGPT.');
    } catch { selectText(); }
  };
  button('share').hidden = !navigator.share;
  button('share').onclick = async () => {
    try { await navigator.share({ title:'3DA drive test', text:text.value }); }
    catch (e) {
      if (!(e instanceof DOMException && e.name === 'AbortError')) feedback('Sharing is unavailable. Use Copy results or Save .txt.');
    }
  };
}

const query = new URLSearchParams(location.search);
const mode = query.get('pass');
if (window.frameElement && (mode === 'prepare' || mode === modes[0] || mode === modes[1])) {
  document.body.className = 'replay';
  import('./replay').then(({replay}) => replay(routes[Number(query.get('route'))],mode,trial)).catch(error => {
    console.error(error);
    parent.postMessage({ type:'error', message:'Could not start the test. Check map access and WebGL, then retry.' },location.origin);
  });
} else app();
