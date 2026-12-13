// CORNER_DIST=<built game> node tools/corner-test/drive3da.mjs <folder> [seconds] [sharpness 1 or 2]
// 3DA in the corner page, on two paired phone pages: the lying one becomes the gamepad and plays, the standing
// one is told. The game drives itself (`auto`). Prints how far the second phone's view is from the first's,
// and keeps pictures: a-*.png the lying phone, b-*.png the standing one, both-*.png as seen from the seat.
//
// The built game needs a map it can reach. Where the map servers are out of reach, bake one district in:
//   VITE_BAKED_AT="52.5170,13.3889" npx vite build --outDir <folder>
// and put that district's files (`t-14-….png`, `v-14-….txt`) in <folder>/corner/map/.
import { pairUp } from './harness.mjs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
const out = process.argv[2] || 'shots3da', secs = +(process.argv[3] || 20), dsf = +(process.argv[4] || 1);
fs.mkdirSync(out, { recursive: true });
const { A, B, close } = await pairUp({ dsf });
await A.evaluate(() => document.getElementById('p-play3').click());
const ready = p => p.waitForFunction(() => { const s = window.__3da.state(); return s && s.drawn; }, null, { timeout: 180000, polling: 200 });
try { await ready(A); await ready(B); } catch (e) { console.log('not drawn', await A.evaluate(() => window.__3da.state()), await B.evaluate(() => window.__3da.state()), A.errs, B.errs); await close(); process.exit(1); }
await B.waitForFunction(() => window.__3da.state().pings >= 6, null, { timeout: 30000 });
await A.evaluate(() => { window.__3da.eng().game.auto = true; });
const where = p => p.evaluate(() => { const e = window.__3da.eng(), g = e.game; return { t: window.__3da.state().at, cam: [g.cam.x, g.cam.y], v: g.camV.map(v => v*e.rate), car: g.car && [g.car.x, g.car.y], cars: g.cars.length, people: g.people.length }; });
const shot = async name => {
  await A.screenshot({ path: `${out}/a-${name}.png` }); await B.screenshot({ path: `${out}/b-${name}.png` });
  execFileSync('python3', [fileURLToPath(new URL('compose.py', import.meta.url)), `${out}/a-${name}.png`, `${out}/b-${name}.png`, `${out}/both-${name}.png`]);
};
let n = 0, sum = 0, worst = 0;
const t0 = Date.now();
for (let k = 0; Date.now() - t0 < secs*1000; k++) {
  await A.waitForTimeout(400);
  const [a, b] = await Promise.all([where(A), where(B)]);
  // each page says when it drew its last picture (both are on this machine's one clock): the playing one's
  // view is carried on to the other's moment by how it was moving, and then the two are compared
  const dt = (b.t - a.t)/1000, d = Math.hypot(a.cam[0] + a.v[0]*dt - b.cam[0], a.cam[1] + a.v[1]*dt - b.cam[1]); n++; sum += d; worst = Math.max(worst, d);
  if (k % 12 === 5) await shot('drive-' + (k/12 | 0));
}
const area = (await A.evaluate(() => window.__3da.state())).area;
console.log(`views apart: ${(sum/n).toFixed(2)} m of town on average, ${worst.toFixed(2)} m at the worst (${n} looks; at ${area} m across, 1 m of town is ${(142/area).toFixed(1)} mm on the glass)`);
console.log('lying phone', await A.evaluate(() => window.__3da.state()), await where(A));
console.log('standing phone', await B.evaluate(() => window.__3da.state()), await where(B));
await shot('end');
// the handbrake: up to speed with the stick, then the stick across and the handbrake's own button held
await A.evaluate(() => { window.__3da.eng().game.auto = false; });
{
  const car = () => A.evaluate(() => { const c = window.__3da.eng().game.car; return c && { th: c.th, speed: c.speed, hand: c.controls.handbrake }; });
  const dir = await A.evaluate(() => { const c = window.__3da.eng().game.car; return c ? [Math.cos(c.th), Math.sin(c.th)] : [0, 1]; });
  await A.evaluate(d => window.__game.stick(d[0], d[1], false), dir);          // straight on, the way the car points
  try { await A.waitForFunction(() => { const c = window.__3da.eng().game.car; return c && c.speed > 8; }, null, { timeout: 25000, polling: 100 }); } catch (e) {}
  const before = await car();
  await A.evaluate(d => { window.__game.stick(-d[1], d[0]); document.getElementById('gp-hand').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true })); }, dir);
  await A.waitForTimeout(1200);
  const held = await car(), padHeld = await A.evaluate(() => window.__game.pad().hand);
  await shot('handbrake');
  await A.evaluate(() => document.getElementById('gp-hand').dispatchEvent(new PointerEvent('pointerup', { bubbles: true })));
  await A.waitForTimeout(400);
  const after = await car();
  const turn = a => Math.round(Math.abs(Math.atan2(Math.sin(a), Math.cos(a)))*180/Math.PI);
  console.log(`the handbrake: at ${before && before.speed.toFixed(1)} m/s; held, the pad says ${padHeld} and the car ${held && held.hand}, turned ${before && held ? turn(held.th - before.th) : '?'}° in 1.2 s, ${held && held.speed.toFixed(1)} m/s; let go, the car says ${after && after.hand}; the button is ${await A.evaluate(() => { const b = document.getElementById('gp-hand'); return b.hidden ? 'hidden' : b.style.visibility || 'shown'; })}`);
}
// the stick and the buttons: out of the car, a few steps, back in
await A.evaluate(() => { window.__game.stick(0, 0, true); });
await A.waitForFunction(() => { const c = window.__3da.eng().game.car; return !c || c.speed < 3; }, null, { timeout: 60000, polling: 200 });
await A.evaluate(() => { window.__game.stick(0, 0, false); document.getElementById('gp-start').click(); });
await A.waitForTimeout(1500);
console.log('after the button:', await A.evaluate(() => { const g = window.__3da.eng().game; return (g.car ? 'in a car' : 'on foot') + ', button says "' + window.__3da.state().button + '", the brake is ' + (document.getElementById('gp-boost').style.visibility || 'shown') + ', the handbrake ' + (document.getElementById('gp-hand').style.visibility || 'shown'); }));
await shot('on-foot');
await A.evaluate(() => document.getElementById('gp-start').click());
await A.waitForTimeout(800);
console.log('and again:', await A.evaluate(() => (window.__3da.eng().game.car ? 'in a car' : 'on foot') + ', the brake is ' + (document.getElementById('gp-boost').style.visibility || 'shown')));
// closer and farther
await A.evaluate(() => document.getElementById('gp-zo').click()); await A.waitForTimeout(1200);
console.log('farther:', (await A.evaluate(() => window.__3da.state())).area, 'm on the lying phone,', (await B.evaluate(() => window.__3da.state())).area, 'm on the standing one');
await shot('farther');
// Exit: both go back to the page's own town
await A.evaluate(() => document.getElementById('gp-x').click());
await B.waitForFunction(() => !window.__3da.state(), null, { timeout: 10000 });
// then the other phone takes the pad: it was told until now, and must play
await B.evaluate(() => document.getElementById('p-play3').click());
try {
  await B.waitForFunction(() => { const s = window.__3da.state(); return s && !s.mirror && s.state === 'ready' && s.drawn; }, null, { timeout: 180000, polling: 200 });
  await A.waitForFunction(() => { const s = window.__3da.state(); return s && s.mirror && s.drawn && s.snap; }, null, { timeout: 180000, polling: 200 });
  await B.evaluate(() => { window.__3da.eng().game.auto = true; }); await B.waitForTimeout(5000);
  const [a, b] = await Promise.all([where(A), where(B)]);
  console.log('the other way round: standing phone plays', b.car && 'in a car', '; lying phone is told, views', Math.hypot(a.cam[0] - b.cam[0], a.cam[1] - b.cam[1]).toFixed(2), 'm apart');
  await shot('swapped');
} catch (e) { console.log('swap failed', await A.evaluate(() => window.__3da.state()), await B.evaluate(() => window.__3da.state())); }
await B.evaluate(() => document.getElementById('gp-x').click());
await A.waitForFunction(() => !window.__3da.state(), null, { timeout: 10000 });
console.log('after Exit: 3DA off on both;', 'errors', A.errs, B.errs);
// what the game kept in the browser's store: all of it in the corner's own place, none under the game's own names
const kept = p => p.evaluate(() => { const f = document.body.appendChild(document.createElement('iframe')), real = f.contentWindow.localStorage, k = Object.keys(real); f.remove();   // the store itself, not the page's stand-in
  return { own: k.filter(x => x.startsWith('corner3d-3da/')).length, games: k.filter(x => /^(3da-|drive-it-3d$)/.test(x)) }; });
console.log('kept in the store:', await kept(A), await kept(B));
// and the redirect itself: a name of the game's lands in the corner's own place, a name of this page's stays
console.log('a name of the game, written from the page, lands at:', await A.evaluate(() => { localStorage.setItem('3da-probe', '1'); localStorage.setItem('corner3d-probe', '1');
  const f = document.body.appendChild(document.createElement('iframe')), real = f.contentWindow.localStorage, k = Object.keys(real).filter(x => x.includes('probe')); f.remove();
  localStorage.removeItem('3da-probe'); localStorage.removeItem('corner3d-probe'); return k.sort(); }));
await close();
