// CORNER_DIST=<built game> node tools/corner-test/drivesplit.mjs <folder> [seconds]
// The even split (corner page version 11): two paired phone pages. The standing one shows the game's own page in
// a frame turned a quarter, with all that is read and chosen (the little map, the money, the job, the menu). The
// lying one is told and draws, and has the stick and the buttons that drive the car, which go to the game.
// Touches are made where things are seen on the upright pages, as fingers on the phones make them.
// Prints what the game's page sees, what each phone shows, the lying phone's button, stick, brake and handbrake
// as they arrive in the game, how far the two views are apart while the game drives itself, the menu on the
// standing phone, and the ways out from either phone.
// Pictures: a-*.png the lying phone as its page lies on the glass, b-*.png the standing one, both-*.png as seen
// from the seat. The built game needs a map in <folder>/map/ and <folder>/corner/map/ (see drive3da.mjs).
import { pairUp } from './harness.mjs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
const out = process.argv[2] || 'shots-split', secs = +(process.argv[3] || 15);
fs.mkdirSync(out, { recursive: true });
const W = 402;
// the first tour is done and open jobs are played, as on the owner's phones
const { A, B, close } = await pairUp({ init: () => { try { localStorage.setItem('3da-coached', '1'); localStorage.setItem('3da-mode', 'jobs'); } catch (e) {} } });
const shot = async name => {
  await A.screenshot({ path: `${out}/a-${name}.png` }); await B.screenshot({ path: `${out}/b-${name}.png` });
  execFileSync('python3', [fileURLToPath(new URL('compose.py', import.meta.url)), `${out}/a-${name}.png`, `${out}/b-${name}.png`, `${out}/both-${name}.png`]);
};
const state = p => p.evaluate(() => window.__3da.state());
const frameOf = async p => p.frames().find(f => f !== p.mainFrame()) || (await p.waitForEvent('frameattached'));
// what the lying phone shows of its pad: the stick, the button and what it says, the brake, the handbrake, the way out
const padSeen = () => A.evaluate(() => { const v = id => { const e = document.getElementById(id); return !e.hidden && getComputedStyle(e).visibility !== 'hidden' && !document.getElementById('gpad').hidden; };
  return `stick ${v('gp-stick') ? 'shown' : 'hidden'}, button ${v('gp-start') ? JSON.stringify(document.getElementById('gp-start').textContent) : 'hidden'}, brake ${v('gp-boost') ? 'shown' : 'hidden'}, handbrake ${v('gp-hand') ? 'shown' : 'hidden'}, Exit ${v('gp-x') ? 'shown' : 'hidden'}, − + ${v('gp-zoom') ? 'shown' : 'hidden'}, top line ${JSON.stringify(document.getElementById('gh-score').textContent)}, says ${JSON.stringify(document.getElementById('gh-text').textContent)}, the page's menu ${getComputedStyle(document.getElementById('mon')).display === 'none' ? 'hidden' : 'shown'}`; });
// a test browser's glass has no rounded corners and no bars: an iPhone's, opened from the Home Screen, stand in
await B.evaluate(() => { document.getElementById('safe').style.padding = '59px 0px 34px 0px'; });

// asked for on the lying phone: the standing one shows the game
await A.evaluate(() => document.getElementById('p-play4').click());
await B.waitForFunction(() => window.__3da.frame(), null, { timeout: 10000 });
const F = await frameOf(B);
await F.waitForSelector('#places button', { timeout: 60000 });
console.log('asked for on the lying phone; the game\'s page is in a frame on the standing one:', await F.evaluate(() => { const s = getComputedStyle(document.documentElement), v = k => s.getPropertyValue('--safe-' + k).trim();
  return `${innerWidth} × ${innerHeight}, body "${document.body.className}", the glass's edges top ${v('top')} right ${v('right')} bottom ${v('bottom')} left ${v('left')}, its own stick and buttons ${getComputedStyle(document.getElementById('touch')).display === 'none' ? 'put away' : 'shown'}`; }));
await A.waitForTimeout(900);
console.log('roles:', JSON.stringify(await Promise.all([state(A), state(B)].map(async s => { const x = await s; return x && { mirror: x.mirror, real: x.real, split: x.split, far: x.far }; }))), '(the lying phone, the standing phone)');
console.log('the lying phone meanwhile:', await padSeen());
await shot('start');
// a place is chosen on the standing phone, by a tap where it is seen
const P = (fx, fy) => ({ x: W - fy, y: fx });
const at = id => F.evaluate(i => { const r = document.getElementById(i).getBoundingClientRect(); return [r.left + r.width/2, r.top + r.height/2]; }, id);
const tapB = async id => { const [x, y] = await at(id), t = P(x, y); await B.touchscreen.tap(t.x, t.y); };
{ const [x, y] = await F.evaluate(() => { const b = document.querySelector('#places button'); b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect(); return [r.left + r.width/2, r.top + r.height/2]; }), t = P(x, y); await B.waitForTimeout(300); await B.touchscreen.tap(t.x, t.y); }
await F.waitForFunction(() => document.body.dataset.screen === 'play' && document.getElementById('cash').textContent, null, { timeout: 180000 });
try { await A.waitForFunction(() => { const s = window.__3da.state(); return s && s.drawn; }, null, { timeout: 180000, polling: 300 }); } catch (e) { console.log('the lying phone did not draw', await state(A), A.errs); }
await A.waitForFunction(() => window.__3da.state().pings >= 6, null, { timeout: 30000 });
await A.waitForTimeout(2500);
console.log('playing, on the standing phone:', await F.evaluate(() => { const g = window.game, r = id => (b => Math.round(b.left) + ',' + Math.round(b.top) + ' ' + Math.round(b.width) + ' × ' + Math.round(b.height))(document.getElementById(id).getBoundingClientRect());
  return `through the corner ${!!(g.corner && g.corner.camera)}, on foot ${!g.car}, little map at ${r('minimap')}, menu button at ${r('btn-menu')}, money ${JSON.stringify(document.getElementById('cash').textContent)}`; }));
console.log('the lying phone:', await padSeen());
await shot('on-foot');

// the lying phone's pad, by fingers where things are seen
const cdp = await A.context().newCDPSession(A);
const mid = id => A.evaluate(i => { const r = document.getElementById(i).getBoundingClientRect(); return [r.left + r.width/2, r.top + r.height/2]; }, id);
const touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], i) => ({ x, y, id: i + 1 })) });
// what arrives on the standing phone (as the game is offered it), and what the car makes of it
const car = async () => { const pad = await B.evaluate(() => { const p = window.cornerHost.pad(); return p && { x: +p.x.toFixed(2), y: +p.y.toFixed(2), brake: p.brake, hand: p.hand }; });
  return { pad, ...(await F.evaluate(() => { const c = window.game.car; return c ? { throttle: +c.controls.throttle.toFixed(2), steer: +c.controls.steer.toFixed(2), hand: c.controls.handbrake, speed: +c.speed.toFixed(1) } : { car: false }; })) }; };
const said = await A.evaluate(() => document.getElementById('gp-start').textContent);
{ const [x, y] = await mid('gp-start'); await A.touchscreen.tap(x, y); }
await A.waitForTimeout(1500);
console.log('the lying phone\'s button said', JSON.stringify(said), '; after a tap on it the game says:', await F.evaluate(() => window.game.car ? 'in a car' : 'on foot'), '; the lying phone:', await padSeen());

// the game drives itself; how far the lying phone's view is from the standing one's
await F.evaluate(() => { window.game.auto = true; });
const whereA = () => A.evaluate(() => { const g = window.__3da.eng().game; return { t: window.__3da.state().at, cam: [g.cam.x, g.cam.y] }; });
let n = 0, sum = 0, worst = 0;
const t0 = Date.now();
for (let k = 0; Date.now() - t0 < secs*1000; k++) {
  await A.waitForTimeout(400);
  const [b, a] = await Promise.all([state(B), whereA()]);
  if (!b.moment) continue;
  // the standing phone's last told moment, carried on to the lying phone's picture by how the view was moving
  const [t, x, y, vx, vy] = b.moment, dt = (a.t - t)/1000, d = Math.hypot(x + vx*dt - a.cam[0], y + vy*dt - a.cam[1]); n++; sum += d; worst = Math.max(worst, d);
  if (k % 12 === 6) await shot('drive-' + (k/12 | 0));
}
console.log(`views apart: ${(sum/n).toFixed(2)} m of town on average, ${worst.toFixed(2)} m at the worst (${n} looks)`);
await F.evaluate(() => { window.game.auto = false; });
await A.waitForTimeout(600);

// the stick: on the lying phone's upright page, away from you is to the page's right and your right is down the page
const [sx, sy] = await mid('gp-stick');
const slide = async (x0, y0, x1, y1, more = []) => { for (let i = 1; i <= 8; i++) { await touch('touchMove', [[x0 + (x1 - x0)*i/8, y0 + (y1 - y0)*i/8], ...more]); await A.waitForTimeout(25); } await A.waitForTimeout(300); };
await touch('touchStart', [[sx, sy]]); await slide(sx, sy, sx + 60, sy);
console.log('a finger pushed away from you on the lying phone; the car on the standing phone is told', JSON.stringify(await car()), '(away is x 0, y 1)');
await slide(sx + 60, sy, sx, sy + 60);
console.log('and then to your right', JSON.stringify(await car()), '(right is x 1, y 0)');
const hb = await mid('gp-hand'), bk = await mid('gp-boost');
await touch('touchStart', [[sx, sy + 60], hb]); await A.waitForTimeout(700);
const held = await car();
await shot('handbrake');
await touch('touchEnd', []); await A.waitForTimeout(500);
const freed = await car();
await touch('touchStart', [[sx, sy]]); await slide(sx, sy, sx + 60, sy);
await touch('touchStart', [[sx + 60, sy], bk]); await A.waitForTimeout(700);
const braked = await car();
await touch('touchEnd', []); await A.waitForTimeout(500);
const after = await car();
console.log(`the handbrake, held with a second finger: arrives ${held.pad && held.pad.hand}, the car says ${held.hand}; let go: ${freed.hand}. The brake held with the stick away: arrives ${braked.pad && braked.pad.brake}, the car's throttle ${braked.throttle}; all let go:`, JSON.stringify(after));

// the lying phone goes quiet (its page is not drawn any more): the car must not go on steering
await A.evaluate(() => { window.__game.stick(0, 1); });
await A.waitForTimeout(300);
const pushed = await car();
await A.evaluate(() => { window.__send = RTCDataChannel.prototype.send; RTCDataChannel.prototype.send = function () {}; });
await A.waitForTimeout(900);
const quiet = await car();
await A.evaluate(() => { RTCDataChannel.prototype.send = window.__send; window.__game.stick(0, 0); });
await A.waitForTimeout(500);
console.log('the stick held away:', JSON.stringify(pushed), '; the lying phone says nothing for a second:', JSON.stringify(quiet), '(no pad, throttle 0: the car does not go on by itself)');

// the menu, on the standing phone: the game waits, the lying phone says so and puts its stick away
await tapB('btn-menu'); await B.waitForTimeout(900);
console.log('the menu on a tap where ☰ is seen on the standing phone:', await F.evaluate(() => !document.getElementById('pause').hidden), '; its corner block:', JSON.stringify(await F.evaluate(() => document.getElementById('corner-menu').innerText.replace(/\s+/g, ' '))));
console.log('the lying phone:', await padSeen());
await shot('menu');
await tapB('corner-farther'); await B.waitForTimeout(300);
const far = await F.evaluate(() => document.querySelector('#corner-menu b').textContent);
await tapB('btn-continue'); await B.waitForTimeout(1500);
console.log('farther:', JSON.stringify(far), '; then', (await state(A)).area, 'm on the lying phone,', (await state(B)).area, 'm on the standing one');
await shot('farther');
console.log('kept in the store by the game\'s page:', await F.evaluate(() => { const k = Object.keys(localStorage); return { game: k.filter(x => /^(3da-|drive-it-3d$)/.test(x)).length, simple: k.filter(x => x.startsWith('corner3d-3da/')).length, saved: localStorage.getItem('drive-it-3d') }; }));

// a way out from the lying phone: its Exit is there while the game waits
await tapB('btn-menu'); await B.waitForTimeout(900);
{ const [x, y] = await mid('gp-x'); await A.touchscreen.tap(x, y); }
await B.waitForFunction(() => !window.__3da.state() && !document.getElementById('f3'), null, { timeout: 10000 });
await A.waitForFunction(() => !window.__3da.state(), null, { timeout: 10000 });
console.log('after Exit on the lying phone: the frame is gone, 3DA off on both; the lying phone\'s pad is', await A.evaluate(() => document.getElementById('gpad').hidden ? 'gone' : 'still there'), 'and its menu', await A.evaluate(() => getComputedStyle(document.getElementById('mon')).display === 'none' ? 'hidden' : 'back'), '; the standing phone\'s menu', await B.evaluate(() => getComputedStyle(document.getElementById('mon')).display === 'none' ? 'hidden' : 'back'));
// in again, asked for on the standing phone this time; out by "Leave the corner" on its start screen
await B.evaluate(() => document.getElementById('p-play4').click());
await B.waitForFunction(() => window.__3da.frame(), null, { timeout: 10000 });
const F2 = await frameOf(B);
await F2.waitForSelector('#places button', { timeout: 60000 });
await A.waitForFunction(() => { const s = window.__3da.state(); return s && s.far; }, null, { timeout: 10000 });
console.log('in again, asked for on the standing phone: the start screen', await F2.evaluate(() => document.body.dataset.screen), '; the lying phone:', await padSeen());
await shot('again');
{ const [x, y] = await F2.evaluate(() => { const r = document.getElementById('corner-leave').getBoundingClientRect(); return [r.left + r.width/2, r.top + r.height/2]; }), t = P(x, y); await B.touchscreen.tap(t.x, t.y); }
await B.waitForFunction(() => !window.__3da.state() && !document.getElementById('f3'), null, { timeout: 10000 });
await A.waitForFunction(() => !window.__3da.state(), null, { timeout: 10000 });
console.log('after Leave the corner on the standing phone: 3DA off on both; errors', A.errs.filter(e => !/ERR_TUNNEL|Failed to load resource/.test(e)), B.errs.filter(e => !/ERR_TUNNEL|Failed to load resource/.test(e)));
await close();
