// Everything the game says in the first minute of a developer-console state, as a list with times, at an iPad's
// size in German (the owner, 5 December 2026: "Start it yourself and just count the pop ups").
// node tools/popups.mjs "<the state's title>" <folder for pictures>
import { createRequire } from 'node:module';
import { createServer } from 'vite';
const { chromium } = createRequire(import.meta.url)('playwright');
const TITLE = process.argv[2];
const OUT = process.argv[3];
const server = await createServer({ server: { host: '127.0.0.1', port: 0 }, logLevel: 'error' });
await server.listen();
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
try {
  const page = await browser.newPage({ viewport: { width: 1180, height: 700 }, hasTouch: true, locale: 'de-DE' });
  page.setDefaultTimeout(120000);
  await page.route('**/*.supabase.co/**', (r) => r.fulfill({ status: 503, json: {} }));
  await page.addInitScript(() => {
    window.said = [];
    const t0 = () => (window.t0 ??= performance.now());
    const seen = new WeakSet();
    const IDS = ['toasts', 'mission', 'firsthome', 'party', 'levelup', 'flash', 'arrive', 'coach', 'run', 'job', 'movein', 'hint', 'forsale', 'openjobs', 'result'];
    const vis = (e) => e && !e.hidden && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden' && Number(getComputedStyle(e).opacity) > 0.05;
    let last = {};
    setInterval(() => {
      if (document.body?.dataset.screen !== 'play' || !window.game?.world) return;
      if (!sessionStorage.getItem('pop-go')) return;
      const t = ((performance.now() - t0()) / 1000).toFixed(1);
      for (const id of IDS) {
        const e = document.getElementById(id);
        if (id === 'toasts') {
          for (const c of e?.children ?? []) if (!seen.has(c)) { seen.add(c); window.said.push(`${t}s  LINE     ${c.textContent}`); }
          continue;
        }
        const text = vis(e) ? e.innerText.replace(/\s+/g, ' ').trim() : '';
        const key = id === 'job' || id === 'run' || id === 'movein' ? text.replace(/[\d.,:]+/g, '#') : text;
        if (key !== (last[id] ?? '')) { last[id] = key; if (text) window.said.push(`${t}s  #${id.padEnd(8)} ${text.slice(0, 260)}`); else window.said.push(`${t}s  #${id.padEnd(8)} (gone)`); }
      }
    }, 250);
  });
  const base = server.resolvedUrls.local[0];
  await page.goto(`${base}?dev#Hamburg`);
  await page.waitForSelector('#dev-open', { state: 'attached' });
  await page.evaluate(() => document.getElementById('dev-open').click());
  await page.waitForSelector('.dev-item');
  // the state loads the city, buys the homes, and starts the page again in it
  await page.evaluate((title) => {
    const item = [...document.querySelectorAll('.dev-item')].find((i) => i.querySelector('b')?.textContent === title);
    item.querySelector('button').click();
  }, TITLE);
  // the second start is the one the owner saw: homes are in place by then
  await page.waitForFunction(() => { try { return JSON.parse(atob('e30=')) && !!localStorage.getItem('3da-homes') && !sessionStorage.getItem('dev-console-after') && document.body.dataset.screen === 'play' && !!window.game?.world; } catch { return false; } }, null, { timeout: 300000 });
  await page.evaluate(() => { sessionStorage.setItem('pop-go', '1'); window.t0 = performance.now(); });
  for (let k = 0; k < 14; k++) {
    await page.waitForTimeout(4000);
    await page.screenshot({ path: `${OUT}/${String(k).padStart(2, '0')}.png` });
  }
  console.log((await page.evaluate(() => window.said)).join('\n'));
  console.log('STATE', JSON.stringify(await page.evaluate(() => ({ cash: game.cash, job: !!game.job, find: !!game.find, run: game.run && { over: game.run.over }, story: (() => { const s = JSON.parse(localStorage.getItem('3da-story') ?? '{}'); return { open: s.open, pending: s.pending?.length, inbox: s.inbox?.length }; })() }))));
} finally {
  await browser.close();
  await server.close();
}
