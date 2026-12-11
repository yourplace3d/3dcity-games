// What the roof squares cost a player: the production build served locally, each spot loaded in a fresh browser
// (nothing kept), with and without the roof squares, on a fast and on a slow connection.
//   node cost.mjs <repo> <out.jsonl> <reps-fast> <reps-slow> Name=lat,lon ...
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import fs from 'node:fs';
const [REPO, OUT, REPS_FAST, REPS_SLOW, ...spots] = process.argv.slice(2);
const req = createRequire(`${REPO}/package.json`);
const { preview } = await import(pathToFileURL(req.resolve('vite')).href);
const { chromium } = req('playwright');
const server = await preview({ root: REPO, preview: { host: '127.0.0.1', port: 0 }, logLevel: 'error' });
const base = server.resolvedUrls.local[0];
const browser = await chromium.launch({
  ...(process.env.HTTPS_PROXY ? { proxy: { server: process.env.HTTPS_PROXY, bypass: '127.0.0.1,localhost' } } : {}),
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
// "slow": a weak mobile signal, as DevTools' Slow 4G before its latency factor
const NETS = { fast: null, slow: { offline: false, latency: 150, downloadThroughput: (1.6e6 / 8) * 0.9, uploadThroughput: (750e3 / 8) * 0.9 } };

function kindOf(url) {
  const u = new URL(url);
  if (u.pathname.endsWith('/roofs/index.json')) return 'roofIndex';
  if (u.pathname.includes('/roofs/')) return 'roofFile';
  if (u.hostname === '127.0.0.1') return 'app';
  if (u.hostname === 'tiles.openfreemap.org') return 'map';
  if (u.hostname.includes('elevation-tiles')|| u.pathname.includes('elevation-tiles')) return 'terrain';
  return `other:${u.hostname}`;
}

async function run(name, at, variant, net, rep) {
  const ctx = await browser.newContext({ viewport: { width: 480, height: 320 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  page.setDefaultTimeout(240000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.route('**/*.supabase.co/**', (r) => r.fulfill({ status: 503, json: { message: 'Offline' } }));
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: false });
  if (NETS[net]) await cdp.send('Network.emulateNetworkConditions', NETS[net]);
  const reqs = new Map();
  let t0 = null;
  cdp.on('Network.requestWillBeSent', (e) => {
    if (t0 === null && e.type === 'Document') t0 = e.timestamp;
    if (!reqs.has(e.requestId)) reqs.set(e.requestId, { url: e.request.url, start: e.timestamp, end: null, bytes: 0, status: 0, failed: false });
  });
  cdp.on('Network.responseReceived', (e) => { const r = reqs.get(e.requestId); if (r) r.status = e.response.status; });
  cdp.on('Network.loadingFinished', (e) => { const r = reqs.get(e.requestId); if (r) { r.end = e.timestamp; r.bytes = e.encodedDataLength; } });
  cdp.on('Network.loadingFailed', (e) => { const r = reqs.get(e.requestId); if (r) { r.end = e.timestamp; r.failed = true; } });
  // the moment the first square is playable, as seen in the page
  // the moment the screen turns to play (`begin`, right after the first square is built), as the page sets it
  await page.addInitScript(() => {
    const watch = () => {
      new MutationObserver(() => {
        if (window.__tPlay === undefined && document.body.dataset.screen === 'play' && window.game?.world) window.__tPlay = performance.now();
      }).observe(document.body, { attributes: true, attributeFilter: ['data-screen'] });
    };
    if (document.body) watch();
    else document.addEventListener('DOMContentLoaded', watch);
  });
  const url = `${base}?${variant === 'without' ? 'try=noroofsquares' : ''}#${at}`;
  await page.goto(url);
  await page.waitForFunction(() => window.__tPlay !== undefined, null, { timeout: 240000, polling: 100 });
  const tPlay = await page.evaluate(() => window.__tPlay);
  // settle: what the square still fetches after it shows, the neighbours it starts on
  await page.waitForTimeout(5000);
  await cdp.send('HeapProfiler.enable');
  await cdp.send('HeapProfiler.collectGarbage');
  const heap = await cdp.send('Runtime.getHeapUsage');
  const metrics = Object.fromEntries((await cdp.send('Performance.enable').then(() => cdp.send('Performance.getMetrics'))).metrics.map((m) => [m.name, m.value]));
  const fps = await page.evaluate(() => new Promise((res) => {
    let n = 0; const s = performance.now();
    const f = () => { n++; if (performance.now() - s < 6000) requestAnimationFrame(f); else res((n * 1000) / (performance.now() - s)); };
    requestAnimationFrame(f);
  }));
  const counts = await page.evaluate(() => window.game?.world?.model?.roofCounts ?? null);
  const by = {};
  for (const r of reqs.values()) {
    const k = kindOf(r.url);
    const b = (by[k] ??= { n: 0, bytes: 0, firstStart: null, lastEnd: null, failed: 0, urls: [] });
    b.n++;
    b.bytes += r.bytes;
    if (r.failed) b.failed++;
    const s = t0 !== null ? (r.start - t0) * 1000 : null;
    const e = t0 !== null && r.end !== null ? (r.end - t0) * 1000 : null;
    if (s !== null && (b.firstStart === null || s < b.firstStart)) b.firstStart = Math.round(s);
    if (e !== null && e <= tPlay + 50 && (b.lastEnd === null || e > b.lastEnd)) b.lastEnd = Math.round(e);
    if (k.startsWith('roof')) b.urls.push({ url: r.url.replace(base, ''), bytes: r.bytes, start: Math.round(s), end: e === null ? null : Math.round(e), status: r.status });
  }
  // bytes fetched before the square was playable, all kinds
  let beforePlay = 0;
  for (const r of reqs.values()) if (t0 !== null && r.end !== null && (r.end - t0) * 1000 <= tPlay + 50) beforePlay += r.bytes;
  const rec = { name, at, variant, net, rep, tPlay: Math.round(tPlay), beforePlay, by, heapUsed: heap.usedSize, heapTotal: heap.totalSize, jsHeap: metrics.JSHeapUsedSize, fps: Math.round(fps * 10) / 10, counts, errors: errors.slice(0, 2) };
  fs.appendFileSync(OUT, JSON.stringify(rec) + '\n');
  console.log(`${name} ${variant} ${net} #${rep}: play ${(tPlay / 1000).toFixed(1)} s, roofs ${(((by.roofFile?.bytes ?? 0) + (by.roofIndex?.bytes ?? 0)) / 1024).toFixed(0)} KB, map ${((by.map?.bytes ?? 0) / 1024).toFixed(0)} KB, all before play ${(beforePlay / 1024).toFixed(0)} KB, heap ${(heap.usedSize / 1048576).toFixed(1)} MB, fps ${rec.fps}${errors.length ? ' errors ' + errors.slice(0, 1) : ''}`);
  await ctx.close();
}

try {
  const list = spots.map((p) => p.split('='));
  // warm the map server's own cache for each spot first (not counted)
  if (!process.env.NOWARM) for (const [name, at] of list) await run(name, at, 'with', 'fast', 'warm');
  for (const net of ['fast', 'slow']) {
    const reps = Number(net === 'fast' ? REPS_FAST : REPS_SLOW);
    for (let rep = 1; rep <= reps; rep++)
      for (const [name, at] of list)
        // alternate which goes first, so neither always meets the map server's cache warmer
        for (const variant of rep % 2 ? ['with', 'without'] : ['without', 'with']) await run(name, at, variant, net, rep);
  }
} finally {
  await browser.close();
  await server.close?.();
  server.httpServer?.close?.();
}
