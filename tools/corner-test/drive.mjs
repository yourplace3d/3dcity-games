// node tools/corner-test/drive.mjs
// A drive of half a minute with turns at crossings, a round started: how closely the second phone keeps to the
// first. Both pages run on one machine, so their clocks are the same and the pictures can be compared by time.
// The test browser draws about 10 pictures a second; the distance between the phones grows with the time
// between pictures, so on phones (60 a second) it is several times smaller than what this prints.
import { pairUp } from './harness.mjs';
const { A, B, close } = await pairUp({ small: true });
await A.evaluate(() => document.getElementById('p-play').click());
await B.waitForFunction(() => window.__game.state() && window.__game.state().mirror && window.__game.state().pings >= 6, null, { timeout: 20000 });
// record, on both pages, the moment and the view of every picture
const rec = () => { window.__rec = []; const f = () => { const s = window.__game.state(); if (s && s.at) window.__rec.push([s.at - (s.mirror ? s.off : 0), s.view.x, s.view.z, s.car.x, s.car.z]); requestAnimationFrame(f); }; requestAnimationFrame(f); };
await A.evaluate(rec); await B.evaluate(rec);
// an autopilot on the pad: keep going away from you; every few seconds turn right for a while at a crossing
await A.evaluate(() => {
  window.__auto = setInterval(() => {
    const s = window.__game.state(), c = s.car, t = performance.now()/1000;
    const phase = Math.floor(t/6) % 4, dirs = [[0, 1], [1, 0], [0, -1], [-1, 0]], d = dirs[phase];
    // steer along the wanted direction, held to the middle of the street we are in
    const off = v => v - .32*Math.round(v/.32);
    let x = d[0], y = d[1];
    if (d[0]) y = Math.max(-1, Math.min(1, off(c.z)*20)); else x = Math.max(-1, Math.min(1, -off(c.x)*20));
    window.__game.stick(x, y, phase % 2 === 1);
  }, 30);
});
await A.evaluate(() => document.getElementById('gp-start').click());
await A.waitForTimeout(26000);
await A.evaluate(() => { clearInterval(window.__auto); window.__game.stick(0, 0, false); });
const ra = await A.evaluate(() => window.__rec), rb = await B.evaluate(() => window.__rec);
const sa = await A.evaluate(() => window.__game.state()), sb = await B.evaluate(() => window.__game.state());
const P = 1.92, wrap = v => v - P*Math.round(v/P);
// A's view at B's moments
let worst = 0, sum = 0, n = 0, j = 0, moved = 0, wrapsSeen = 0;
for (let i = 1; i < ra.length; i++) { const dx = wrap(ra[i][1] - ra[i-1][1]), dz = wrap(ra[i][2] - ra[i-1][2]); moved += Math.hypot(dx, dz); if (Math.abs(ra[i][1] - ra[i-1][1]) > 1 || Math.abs(ra[i][2] - ra[i-1][2]) > 1) wrapsSeen++; }
const errs = [];
for (const b of rb) {
  while (j + 1 < ra.length && ra[j + 1][0] <= b[0]) j++;
  if (j + 1 >= ra.length || ra[j][0] > b[0]) continue;
  const a0 = ra[j], a1 = ra[j + 1], k = (b[0] - a0[0])/(a1[0] - a0[0] || 1);
  const ax = a0[1] + wrap(a1[1] - a0[1])*k, az = a0[2] + wrap(a1[2] - a0[2])*k;
  const e = Math.hypot(wrap(b[1] - ax), wrap(b[2] - az));
  errs.push(e); worst = Math.max(worst, e); sum += e; n++;
}
errs.sort((x, y) => x - y);
const L = 277;  // mm per town
console.log('frames A', ra.length, 'B', rb.length, 'fps A', (ra.length/((ra.at(-1)[0] - ra[0][0])/1000)).toFixed(1), 'fps B', (rb.length/((rb.at(-1)[0] - rb[0][0])/1000)).toFixed(1));
console.log('the view moved', moved.toFixed(2), 'towns =', (moved*L/10).toFixed(0), 'cm; times round the end:', wrapsSeen);
console.log('second phone against the first, mm on the glass: mean', (sum/n*L).toFixed(2), 'median', (errs[errs.length >> 1]*L).toFixed(2), '95%', (errs[Math.floor(errs.length*.95)]*L).toFixed(2), 'worst', (worst*L).toFixed(2), 'of', n);
console.log('clock offset B', sb.off.toFixed(2), 'ms (same machine: the truth is 0)');
console.log('A', sa.state, sa.score, sa.left.toFixed(1), 'B hud', JSON.stringify(sb.hud));
console.log('cost of placing the town, ms: A', (await A.evaluate(() => window.__game.cost())).toFixed(3), 'B', (await B.evaluate(() => window.__game.cost())).toFixed(3));
console.log('errors', A.errs, B.errs);
await close();
