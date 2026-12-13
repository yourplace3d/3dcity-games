// node tools/corner-test/shots.mjs <folder> [sharpness 1 or 2]
// Pictures of both phones at three moments of a drive: a-*.png the lying phone, b-*.png the standing one (each
// as the page lies on the glass, a quarter turned), both-*.png the two as seen from the seat.
import { pairUp } from './harness.mjs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
const out = process.argv[2] || 'shots', dsf = +(process.argv[3] || 1);
fs.mkdirSync(out, { recursive: true });
const { A, B, close } = await pairUp({ dsf });
await A.evaluate(() => document.getElementById('p-play').click());
await B.waitForFunction(() => window.__game.state() && window.__game.state().mirror && window.__game.state().pings >= 6, null, { timeout: 30000 });
const drive = (x, y, b) => A.evaluate(([x, y, b]) => { clearInterval(window.__auto); window.__auto = setInterval(() => { const c = window.__game.state().car, off = v => v - .32*Math.round(v/.32); window.__game.stick(x || (y ? Math.max(-1, Math.min(1, -off(c.x)*20)) : 0), y || (x ? Math.max(-1, Math.min(1, off(c.z)*20)) : 0), b); }, 30); }, [x, y, b]);
const until = (f, arg, ms = 60000) => A.waitForFunction(f, arg, { timeout: ms, polling: 50 });
const shot = async name => {
  await drive(0, 0, false); await A.evaluate(() => { clearInterval(window.__auto); window.__game.stick(0, 0, false); });
  await A.waitForTimeout(2500);     // the car stops, the view settles, the second phone has caught up
  await A.screenshot({ path: `${out}/a-${name}.png` }); await B.screenshot({ path: `${out}/b-${name}.png` });
  execFileSync('python3', [fileURLToPath(new URL('compose.py', import.meta.url)), `${out}/a-${name}.png`, `${out}/b-${name}.png`, `${out}/both-${name}.png`]);
  const s = await A.evaluate(() => window.__game.state()); console.log(name, 'car', s.car.x.toFixed(3), s.car.z.toFixed(3), 'view', s.view.x.toFixed(3), s.view.z.toFixed(3));
};
await A.evaluate(() => document.getElementById('gp-start').click());
// away to the middle of the next block, stop: houses left and right
await drive(0, 1, false); await until(() => window.__game.state().car.z < -.14); await shot('street-away');
// on to the crossing, then right along the street to the middle of a block: the near row lies flat
await drive(0, 1, false); await until(() => Math.abs(window.__game.state().car.z + .32) < .012);
await drive(1, 0, false); await until(() => window.__game.state().car.x > .15); await shot('street-across');
// towards you
await drive(1, 0, false); await until(() => Math.abs(window.__game.state().car.x - .32) < .012);
await drive(0, -1, false); await until(() => window.__game.state().car.z > -.2); await shot('towards-you');
console.log('errors', A.errs, B.errs);
await close();
