// Two paired phone pages of the corner page, in one test browser (no phones, no camera, no graphics card).
// The page is served under the same path as its preview; the two pages pair by handing each other's code over.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
// Playwright is not one of this project's packages: it is taken from wherever this machine has it (as `require` finds it)
const { chromium } = createRequire(import.meta.url)('playwright');
const ROOT = fileURLToPath(new URL('../../public/corner', import.meta.url));
const PRE = '/3dcity-games/preview/pr-115/corner/';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.wasm': 'application/wasm', '.png': 'image/png', '.task': 'application/octet-stream' };
export function serve() {
  return new Promise(res => {
    const srv = http.createServer((q, r) => {
      const u = new URL(q.url, 'http://x');
      if (!u.pathname.startsWith(PRE)) { r.writeHead(404); return r.end(); }
      let f = path.join(ROOT, decodeURIComponent(u.pathname.slice(PRE.length)) || 'index.html');
      if (f.endsWith('/')) f += 'index.html';
      fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end('no'); } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }); r.end(d); });
    }).listen(0, '127.0.0.1', () => res({ srv, base: `http://127.0.0.1:${srv.address().port}${PRE}` }));
  });
}
export async function pairUp({ dsf = 1, portrait = true, small = false, hashA = 'phone-floor-tab-100-30-15-0-4', hashB = 'phone-back-tab-100-30-15-0-4' } = {}) {
  const { srv, base } = await serve();
  const browser = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const vp = small ? { width: 150, height: 326 } : portrait ? { width: 402, height: 874 } : { width: 874, height: 402 };
  const mk = async hash => {
    const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: dsf, hasTouch: true, isMobile: true, permissions: ['camera'] });
    const page = await ctx.newPage();
    const errs = []; page.on('pageerror', e => errs.push(String(e))); page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    await page.goto(base + '#' + hash);
    await page.waitForFunction(() => window.__pair && window.__game && window.__version, null, { timeout: 30000 });
    page.errs = errs;
    return page;
  };
  const A = await mk(hashA), B = await mk(hashB);
  await A.evaluate(() => document.getElementById('p-pair').click());
  await A.waitForFunction(() => window.__pair.code(), null, { timeout: 30000 });
  await B.evaluate(() => document.getElementById('p-pair').click());
  await B.waitForFunction(() => /Hold this phone/.test(document.getElementById('pair-t').textContent), null, { timeout: 30000 });
  const offer = await A.evaluate(() => window.__pair.code());
  await B.evaluate(c => window.__pair.read(c), offer);
  await B.waitForFunction(o => window.__pair.code() && window.__pair.code() !== o, offer, { timeout: 30000 });
  const answer = await B.evaluate(() => window.__pair.code());
  await A.evaluate(c => window.__pair.read(c), answer);
  await A.waitForFunction(() => window.__pair.open(), null, { timeout: 30000 });
  await B.waitForFunction(() => window.__pair.open(), null, { timeout: 30000 });
  return { A, B, browser, srv, base, close: async () => { await browser.close(); srv.close(); } };
}
