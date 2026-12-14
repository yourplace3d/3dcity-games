// CORNER_DIST=<built game> node tools/corner-test/drivereal.mjs <folder> [seconds]
// The whole game on the lying phone (corner page version 10, "the whole game on this phone"): two paired phone
// pages, the lying one shows the game's own page in a frame turned a quarter, which draws through the corner; the
// standing one is told. For the even split, which is what two phones get since version 11, see drivesplit.mjs.
// Touches are made where things are seen on the upright page, as a finger on the lying phone makes them.
// Prints what the game's page sees, how far the two views are apart while the game drives itself, the stick,
// the button, the handbrake, the menu with its corner block, the little map, what was saved and the way out.
// Pictures: a-*.png the lying phone as its page lies on the glass, b-*.png the standing one, both-*.png as seen
// from the seat. The built game needs a map in <folder>/map/ and <folder>/corner/map/ (see drive3da.mjs).
import { pairUp } from './harness.mjs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
const out = process.argv[2] || 'shots-real', secs = +(process.argv[3] || 15);
fs.mkdirSync(out, { recursive: true });
const W = 402;
// the first tour is done and open jobs are played, as on the owner's phones
const { A, B, close } = await pairUp({ init: () => { try { localStorage.setItem('3da-coached', '1'); localStorage.setItem('3da-mode', 'jobs'); } catch (e) {} } });
const shot = async name => {
  await A.screenshot({ path: `${out}/a-${name}.png` }); await B.screenshot({ path: `${out}/b-${name}.png` });
  execFileSync('python3', [fileURLToPath(new URL('compose.py', import.meta.url)), `${out}/a-${name}.png`, `${out}/b-${name}.png`, `${out}/both-${name}.png`]);
};
const state = p => p.evaluate(() => window.__3da.state());
// a test browser's glass has no rounded corners and no bars: an iPhone's, opened from the Home Screen, stand in
// (the status bar at the page's top, the home bar at its bottom)
await A.evaluate(() => { document.getElementById('safe').style.padding = '59px 0px 34px 0px'; });
await A.evaluate(() => document.getElementById('p-play5').click());
await A.waitForFunction(() => window.__3da.frame(), null, { timeout: 10000 });
const F = A.frames().find(f => f !== A.mainFrame()) || (await A.waitForEvent('frameattached'));
await F.waitForSelector('#places button', { timeout: 60000 });
console.log('the game\'s page in the frame:', await F.evaluate(() => { const s = getComputedStyle(document.documentElement), v = k => s.getPropertyValue('--safe-' + k).trim();
  return `${innerWidth} × ${innerHeight}, body "${document.body.className}", the glass's edges top ${v('top')} right ${v('right')} bottom ${v('bottom')} left ${v('left')}, the way out on the start screen ${getComputedStyle(document.getElementById('corner-leave')).display !== 'none' ? 'shown' : 'hidden'}`; }));
await A.waitForTimeout(700);
console.log('the standing phone meanwhile says:', JSON.stringify(await B.evaluate(() => document.getElementById('gh-text').textContent)));
await shot('start');
await F.evaluate(() => document.querySelector('#places button').click());
await F.waitForFunction(() => document.body.dataset.screen === 'play' && document.getElementById('cash').textContent, null, { timeout: 180000 });
try { await B.waitForFunction(() => { const s = window.__3da.state(); return s && s.drawn; }, null, { timeout: 180000, polling: 300 }); } catch (e) { console.log('the standing phone did not draw', await state(B), B.errs); }
await B.waitForFunction(() => window.__3da.state().pings >= 6, null, { timeout: 30000 });
await A.waitForTimeout(2500);
console.log('playing:', await F.evaluate(() => { const g = window.game; return `through the corner ${!!(g.corner && g.corner.camera)}, on foot ${!g.car}, the way out on the start screen now ${getComputedStyle(document.getElementById('corner-leave')).display}, the handbrake ${document.getElementById('btn-hand').classList.contains('off') ? 'hidden' : 'shown'}, little map ${(r => Math.round(r.width) + ' × ' + Math.round(r.height))(document.getElementById('minimap').getBoundingClientRect())}`; }));
await shot('on-foot');

// touches, where they are seen: a point of the frame (x right, y down, as you see it) on the upright page
const cdp = await A.context().newCDPSession(A);
const P = (fx, fy) => ({ x: W - fy, y: fx });
const touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([fx, fy], i) => ({ ...P(fx, fy), id: i + 1 })) });
const at = id => F.evaluate(i => { const r = document.getElementById(i).getBoundingClientRect(); return [r.left + r.width/2, r.top + r.height/2]; }, id);
const tap = async id => { const [x, y] = await at(id), t = P(x, y); await A.touchscreen.tap(t.x, t.y); };
const knob = () => F.evaluate(() => document.getElementById('knob').style.transform);
const said = await F.evaluate(() => !document.getElementById('btn-action').classList.contains('off') && document.getElementById('action-label').textContent);
if (said) { await tap('btn-action'); await A.waitForTimeout(1500); }
console.log('the button said', JSON.stringify(said), '; after a tap where it is seen:', await F.evaluate(() => (window.game.car ? 'in a car' : 'on foot') + ', brake ' + (document.getElementById('btn-brake').classList.contains('off') ? 'hidden' : 'shown') + ', handbrake ' + (document.getElementById('btn-hand').classList.contains('off') ? 'hidden' : 'shown')));

// the game drives itself; how far the standing phone's view is from the lying one's
await F.evaluate(() => { window.game.auto = true; });
const whereB = () => B.evaluate(() => { const g = window.__3da.eng().game; return { t: window.__3da.state().at, cam: [g.cam.x, g.cam.y] }; });
let n = 0, sum = 0, worst = 0;
const t0 = Date.now();
for (let k = 0; Date.now() - t0 < secs*1000; k++) {
  await A.waitForTimeout(400);
  const [a, b] = await Promise.all([state(A), whereB()]);
  if (!a.moment) continue;
  // the lying phone's last told moment, carried on to the standing phone's picture by how the view was moving
  const [t, x, y, vx, vy] = a.moment, dt = (b.t - t)/1000, d = Math.hypot(x + vx*dt - b.cam[0], y + vy*dt - b.cam[1]); n++; sum += d; worst = Math.max(worst, d);
  if (k % 12 === 6) await shot('drive-' + (k/12 | 0));
}
console.log(`views apart: ${(sum/n).toFixed(2)} m of town on average, ${worst.toFixed(2)} m at the worst (${n} looks)`);
console.log('lying phone', await state(A)); console.log('standing phone', await state(B));
await F.evaluate(() => { window.game.auto = false; });

// the stick, by a finger that slides; then the handbrake held with a second finger
const slide = async (x0, y0, x1, y1, more = []) => { for (let i = 1; i <= 8; i++) { await touch('touchMove', [[x0 + (x1 - x0)*i/8, y0 + (y1 - y0)*i/8], ...more]); await A.waitForTimeout(25); } await A.waitForTimeout(250); };
await touch('touchStart', [[250, 250]]); await slide(250, 250, 250, 195);
console.log('a finger pushed away from you moves the stick', await knob(), '(away is 0, -55 or so)');
await slide(250, 195, 305, 250);
console.log('and then to your right', await knob(), '(right is 55, 0 or so)');
const hb = await at('btn-hand');
await touch('touchStart', [[305, 250], hb]); await A.waitForTimeout(900);
const held = await F.evaluate(() => ({ held: document.getElementById('btn-hand').classList.contains('held'), car: !!(window.game.car && window.game.car.controls.handbrake) }));
await shot('handbrake');
await touch('touchEnd', []); await A.waitForTimeout(500);
console.log(`the handbrake, held with a second finger: its button ${held.held ? 'down' : 'not down'}, the car says ${held.car}; let go: ${await F.evaluate(() => !!(window.game.car && window.game.car.controls.handbrake))}`);

// the menu: the game waits, the other phone says so; farther; and back
await tap('btn-menu'); await A.waitForTimeout(900);
console.log('the menu on a tap where ☰ is seen:', await F.evaluate(() => !document.getElementById('pause').hidden), '; its corner block:', JSON.stringify(await F.evaluate(() => document.getElementById('corner-menu').innerText.replace(/\s+/g, ' '))), '; the standing phone says', JSON.stringify(await B.evaluate(() => document.getElementById('gh-text').textContent)));
await shot('menu');
await tap('corner-farther'); await A.waitForTimeout(300);
const far = await F.evaluate(() => document.querySelector('#corner-menu b').textContent);
await tap('btn-continue'); await A.waitForTimeout(1500);
console.log('farther:', JSON.stringify(far), '; then', (await state(A)).area, 'm on the lying phone,', (await state(B)).area, 'm on the standing one');
await shot('farther');

// what the game kept: under its own names (its saved game), none in the simple way's own place
await tap('btn-menu'); await A.waitForTimeout(600);
console.log('kept in the store by the game\'s page:', await F.evaluate(() => { const k = Object.keys(localStorage); return { game: k.filter(x => /^(3da-|drive-it-3d$)/.test(x)).length, simple: k.filter(x => x.startsWith('corner3d-3da/')).length, saved: localStorage.getItem('drive-it-3d') }; }));
// the way out, from the menu
await tap('corner-leave-menu');
await A.waitForFunction(() => !window.__3da.state() && !document.getElementById('f3'), null, { timeout: 10000 });
await B.waitForFunction(() => !window.__3da.state(), null, { timeout: 10000 });
console.log('after Leave the corner: the frame is gone, 3DA off on both, the lying phone\'s menu is', await A.evaluate(() => getComputedStyle(document.getElementById('mon')).display === 'none' ? 'hidden' : 'back'));
// and in again: the game comes back where it was left
await A.evaluate(() => document.getElementById('p-play5').click());
await A.waitForFunction(() => window.__3da.frame(), null, { timeout: 10000 });
const F2 = A.frames().find(f => f !== A.mainFrame()) || (await A.waitForEvent('frameattached'));
await F2.waitForSelector('#places button', { timeout: 60000 });
console.log('in again: the start screen', await F2.evaluate(() => document.body.dataset.screen), '; errors', A.errs.filter(e => !/ERR_TUNNEL|Failed to load resource/.test(e)), B.errs);
await shot('again');
await close();
