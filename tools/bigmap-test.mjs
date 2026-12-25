// The big map on real tiles, as on an iPad held flat: the mouse wheel in and out, a mouse drag, the edge of what is
// shown, two fingers apart and together and a finger drag through the browser's touch input, the streets around the
// loaded square when zoomed out, and taps that close it. Prints "all good" or what failed,
// and writes pictures. From the repository: node tools/bigmap-test.mjs <out folder> 51.0504,13.7373
import { createRequire } from 'node:module';
import { createServer } from 'vite';
const { chromium } = createRequire(import.meta.url)('playwright');
const [OUT, AT] = process.argv.slice(2);
const server = await createServer({ server: { host: '127.0.0.1', port: 0 }, logLevel: 'error' });
await server.listen();
const base = server.resolvedUrls.local[0];
const browser = await chromium.launch({ ...(process.env.HTTPS_PROXY ? { proxy: { server: process.env.HTTPS_PROXY, bypass: '127.0.0.1,localhost' } } : {}), args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const fail = [];
try {
  // an iPad held flat
  const page = await browser.newPage({ viewport: { width: 1180, height: 820 }, deviceScaleFactor: 1, hasTouch: true });
  page.setDefaultTimeout(180000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.route('**/*.supabase.co/**', (r) => r.fulfill({ status: 503, json: {} }));
  await page.goto(`${base}?check=1&try=classic#${AT}`);
  await page.waitForFunction(() => window.game?.world && document.body.dataset.screen === 'play', null, { timeout: 180000 });
  await page.waitForTimeout(2500);
  const open = () => page.evaluate(() => !document.getElementById('bigmap').hidden);
  await page.locator('#minimap').click();
  await page.waitForTimeout(500);
  if (!(await open())) fail.push('the map did not open');
  const box = await page.locator('#bigmap-canvas').boundingBox();
  const cx = box.x + box.width / 2, cy = box.y + box.height / 2;
  await page.screenshot({ path: `${OUT}/1-whole.png` });
  const pixels = () => page.evaluate(() => document.getElementById('bigmap-canvas').toDataURL().length);
  const p1 = await pixels();
  // the wheel: closer around a point to the upper left
  await page.mouse.move(cx - box.width * 0.2, cy - box.height * 0.2);
  for (let i = 0; i < 6; i++) { await page.mouse.wheel(0, -120); await page.waitForTimeout(60); }
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${OUT}/2-wheel.png` });
  const p2 = await pixels();
  if (p2 === p1) fail.push('the wheel changed nothing');
  // a drag with the mouse: moves, and does not close
  await page.mouse.move(cx, cy);
  await page.mouse.down();
  for (let i = 1; i <= 10; i++) await page.mouse.move(cx + i * 20, cy + i * 12);
  await page.mouse.up();
  await page.waitForTimeout(300);
  if (!(await open())) fail.push('a drag closed the map');
  await page.screenshot({ path: `${OUT}/3-dragged.png` });
  // dragged far: stops at the edge of what is shown (the open ground beyond is not)
  await page.mouse.move(cx, cy);
  await page.mouse.down();
  for (let i = 1; i <= 20; i++) await page.mouse.move(cx + i * 60, cy + i * 60);
  await page.mouse.up();
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${OUT}/4-edge.png` });
  const corner = await page.evaluate(() => { const c = document.getElementById('bigmap-canvas'); const d = c.getContext('2d').getImageData(2, 2, 1, 1).data; return [...d].slice(0, 3); });
  // the loaded square's ground is #2a2f37; outside it is #20242a
  if (corner.join() === '32,36,42') fail.push('dragged past what is shown: ' + corner);
  // close again by a tap, then open: whole square again
  await page.mouse.click(cx, cy);
  await page.waitForTimeout(300);
  if (await open()) fail.push('a tap did not close the map');
  await page.locator('#minimap').click();
  await page.waitForTimeout(500);
  const p5 = await pixels();
  // two fingers apart: a real pinch, through the browser's touch input
  const cdp = await page.context().newCDPSession(page);
  const touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], id) => ({ x, y, id })) });
  await touch('touchStart', [[cx - 40, cy], [cx + 40, cy]]);
  for (let i = 1; i <= 10; i++) { await touch('touchMove', [[cx - 40 - i * 15, cy], [cx + 40 + i * 15, cy]]); await page.waitForTimeout(16); }
  await touch('touchEnd', []);
  await page.waitForTimeout(400);
  if (!(await open())) fail.push('a pinch closed the map');
  await page.screenshot({ path: `${OUT}/5-pinched.png` });
  if ((await pixels()) === p5) fail.push('the pinch changed nothing');
  // one finger drags it, a tap with a finger closes it
  await touch('touchStart', [[cx, cy]]);
  for (let i = 1; i <= 8; i++) { await touch('touchMove', [[cx - i * 15, cy - i * 10]]); await page.waitForTimeout(16); }
  await touch('touchEnd', []);
  await page.waitForTimeout(300);
  if (!(await open())) fail.push('a finger drag closed the map');
  await page.screenshot({ path: `${OUT}/6-finger-dragged.png` });
  await page.touchscreen.tap(cx, cy);
  await page.waitForTimeout(400);
  if (await open()) fail.push('a finger tap did not close the map');
  // the other way: further than the whole square, with the streets around it
  await page.locator('#minimap').click();
  await page.waitForTimeout(500);
  await page.mouse.move(cx, cy);
  for (let i = 0; i < 12; i++) { await page.mouse.wheel(0, 150); await page.waitForTimeout(60); }
  // the streets around come over the network
  await page.waitForTimeout(4000);
  await page.mouse.wheel(0, 10);
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${OUT}/7-zoomed-out.png` });
  const far = await page.evaluate(() => {
    const c = document.getElementById('bigmap-canvas');
    const g = c.getContext('2d');
    // a ring of points just inside the canvas's edge: the ground around the square, or its streets
    const seen = new Set();
    for (let k = 0; k < 40; k++) {
      const d = g.getImageData(Math.round((c.width - 8) * (k / 39)) + 4, 6, 1, 1).data;
      seen.add([...d].slice(0, 3).join());
    }
    return [...seen];
  });
  if (far.length === 1 && far[0] === '32,36,42') fail.push('zoomed out, nothing around the square: ' + far);
  if (!far.some((c) => c !== '37,42,49' && c !== '32,36,42')) fail.push('zoomed out, no streets around the square');
  // two fingers together: further still is no further (as far out as in), and the map stays open
  const before7 = await pixels();
  await touch('touchStart', [[cx - 200, cy], [cx + 200, cy]]);
  for (let i = 1; i <= 10; i++) { await touch('touchMove', [[cx - 200 + i * 15, cy], [cx + 200 - i * 15, cy]]); await page.waitForTimeout(16); }
  await touch('touchEnd', []);
  await page.waitForTimeout(400);
  if (!(await open())) fail.push('two fingers together closed the map');
  if ((await pixels()) !== before7) fail.push('went further out than as far as in');
  console.log('page errors', errors.slice(0, 3));
} finally {
  await browser.close();
  await server.close();
}
console.log(fail.length ? 'FAIL\n' + fail.join('\n') : 'all good');
