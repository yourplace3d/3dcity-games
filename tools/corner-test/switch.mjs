// CORNER_DIST=<built game> node tools/corner-test/switch.mjs
// The corner trial's switch (`?try=corner`, kept in the browser until `?try=nocorner`):
// the game's page shows the way to the corner page only with it, and on the live game's address the corner
// page itself is shut without it. The live address is stood in for: the test browser is told that
// mindmacher.com is this machine.
import { createRequire } from 'node:module';
import { serve } from './harness.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const { srv, base } = await serve();
const browser = await chromium.launch({ args: ['--host-resolver-rules=MAP mindmacher.com 127.0.0.1', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const game = base.replace(/corner\/$/, ''), live = base.replace('127.0.0.1', 'mindmacher.com');
const fresh = async () => { const ctx = await browser.newContext({ viewport: { width: 874, height: 402 }, hasTouch: true, isMobile: true }); const p = await ctx.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(String(e))); return p; };

// the game's page
{
  const p = await fresh();
  const ways = async () => { await p.waitForSelector('#places button', { timeout: 60000 }); return p.evaluate(() => [...document.querySelectorAll('#btn-corner, #btn-corner-menu')].map(b => b.textContent)); };
  await p.goto(game);
  console.log('the game, switch off: the way to the corner', JSON.stringify(await ways()));
  await p.goto(game + '?try=corner');
  console.log('opened once with ?try=corner:', JSON.stringify(await ways()));
  await p.goto(game);
  console.log('opened again without it:', JSON.stringify(await ways()));
  await p.evaluate(() => document.getElementById('btn-corner').click());
  await p.waitForFunction(() => window.__c3d, null, { timeout: 30000 });
  console.log('its button leads to', p.url().replace(base, '…/corner/'));
  await p.goto(game + '?try=nocorner');
  console.log('after ?try=nocorner:', JSON.stringify(await ways()), '; errors', p.errs);
  await p.context().close();
}
// the corner page on the live address
{
  const p = await fresh();
  const seen = async () => { await p.waitForFunction(() => window.__c3d || document.getElementById('shut'), null, { timeout: 30000 }); return p.evaluate(() => window.__c3d ? 'open' : 'shut: "' + document.body.innerText.trim() + '"'); };
  await p.goto(live + '#phone-floor-tab-100-30-15-0-4');
  console.log('the corner page on mindmacher.com, switch off:', await seen());
  await p.goto(live + '?try=corner#phone-floor-tab-100-30-15-0-4');
  console.log('opened once with ?try=corner:', await seen());
  await p.goto(live + '?v=10#phone-floor-tab-100-30-15-0-4');
  console.log('opened again without it:', await seen());
  await p.goto(live + '?try=nocorner');
  console.log('after ?try=nocorner:', await seen(), '; errors', p.errs);
  await p.context().close();
  const q = await fresh();
  await q.goto(base + '#phone-floor-tab-100-30-15-0-4');
  await q.waitForFunction(() => window.__c3d || document.getElementById('shut'), null, { timeout: 30000 });
  console.log('the corner page anywhere else (a preview), switch off:', await q.evaluate(() => window.__c3d ? 'open' : 'shut'));
}
await browser.close(); srv.close();
