// CORNER_DIST=<built game> node tools/corner-test/turned.mjs <folder>
// A trial for the plan "the real game in the corner" (docs/handoff-corner-phones.md): the game's own page, turned
// a quarter in a frame inside a page that stays upright, as a phone lying sideways with the rotation lock shows
// it. Says whether the game plays in there and whether touches land where they are seen, and keeps pictures
// (`…-seen.png`: turned to the way it is seen from the seat). The picture is the game's own, from above: the
// corner's view is not in it. The built game needs a map (see drive3da.mjs).
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { serve } from './harness.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const out = process.argv[2] || 'shots-turned';
fs.mkdirSync(out, { recursive: true });
const HOST = `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<style>html,body{margin:0;height:100%;background:#000;overflow:hidden}
iframe{position:fixed;left:50%;top:50%;border:0;width:100vh;height:100vw;transform:translate(-50%,-50%) rotate(90deg)}</style>
<iframe src="../index.html"></iframe>`;
const W = 402, H = 874;
const { srv, base } = await serve();
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
// the first tour is done and open jobs are played, as on the owner's phones
await ctx.addInitScript(() => { try { localStorage.setItem('3da-coached', '1'); localStorage.setItem('3da-mode', 'jobs'); } catch (e) {} });
const page = await ctx.newPage();
const errs = []; page.on('pageerror', e => errs.push(String(e)));
await page.route('**/corner/turned.html', r => r.fulfill({ contentType: 'text/html', body: HOST }));
await page.goto(base + 'turned.html');
const f = page.frames().find(x => x !== page.mainFrame()) || (await page.waitForEvent('frameattached'));
const shot = async name => {
  await page.screenshot({ path: `${out}/${name}.png` });
  execFileSync('python3', ['-c', 'import sys\nfrom PIL import Image\nImage.open(sys.argv[1]).rotate(90, expand=True).save(sys.argv[2])', `${out}/${name}.png`, `${out}/${name}-seen.png`]);
};
await f.waitForSelector('#places button', { timeout: 60000 });
console.log('the game sees a screen of', await f.evaluate(() => `${innerWidth} × ${innerHeight}, touch: ${document.body.classList.contains('touch')}`));
await shot('start');
await f.evaluate(() => document.querySelector('#places button').click());
await f.waitForFunction(() => document.body.dataset.screen === 'play' && document.getElementById('cash').textContent, null, { timeout: 180000 });
await page.waitForTimeout(5000);
const cdp = await ctx.newCDPSession(page);
const P = (fx, fy) => ({ x: W - fy, y: fx });           // a point of the frame as it is seen, on the upright page
const touch = (type, fx, fy) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ ...P(fx, fy), id: 1 }] });
const knob = () => f.evaluate(() => document.getElementById('knob').style.transform);
const tap = async id => { const b = await f.evaluate(i => { const r = document.getElementById(i).getBoundingClientRect(); return [r.left + r.width/2, r.top + r.height/2]; }, id); const t = P(b[0], b[1]); await page.touchscreen.tap(t.x, t.y); };
// you begin beside a car: the button says so, and a tap where it is seen gets you in
const said = await f.evaluate(() => !document.getElementById('btn-action').classList.contains('off') && document.getElementById('action-label').textContent);
if (said) { await tap('btn-action'); await page.waitForTimeout(1500); }
console.log('the button said', JSON.stringify(said), '; after a tap on it: brake pedal', await f.evaluate(() => (document.getElementById('btn-brake').classList.contains('off') ? 'hidden' : 'shown') + ', button "' + document.getElementById('action-label').textContent + '"'));
// a finger slides, it does not jump: in steps, as a real one is reported
const slide = async (x0, y0, x1, y1) => { for (let i = 1; i <= 10; i++) { await touch('touchMove', x0 + (x1 - x0)*i/10, y0 + (y1 - y0)*i/10); await page.waitForTimeout(25); } await page.waitForTimeout(250); };
await touch('touchStart', 250, 250); await slide(250, 250, 250, 200);
console.log('a finger pushed away from you moves the stick', await knob(), '(up is 0, -50)');
await slide(250, 200, 300, 250);
console.log('and then to your right', await knob(), '(right is 50, 0)');
await slide(300, 250, 250, 200); await page.waitForTimeout(1500);
await shot('car');
await touch('touchEnd');
await tap('btn-menu'); await page.waitForTimeout(800);
console.log('the menu opens on a tap where its button is seen:', await f.evaluate(() => !document.getElementById('pause').hidden));
await shot('menu');
console.log('errors', errs);
await browser.close(); srv.close();
