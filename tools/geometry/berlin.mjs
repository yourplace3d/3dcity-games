import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { mkdir, readFile } from 'node:fs/promises';
const park = process.env.URL?.includes('/park.html');
const middle = park ? 'LOD only' : 'Batch only';
const out = process.env.OUT || (park ? '../park-results' : '../berlin-results');
await mkdir(out, { recursive: true });
const b = await chromium.launch({
  executablePath: process.env.CHROME_PATH,
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  ...(process.env.HTTPS_PROXY ? { proxy: { server: process.env.HTTPS_PROXY, bypass: '127.0.0.1,localhost' } } : {}),
});
try {
  const p = await b.newPage({
    viewport: { width: 1000, height: 650 },
    hasTouch: true,
    ignoreHTTPSErrors: !!process.env.LOCAL_PROXY,
  });
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('console', (m) => {
    if (m.text().includes('Shader Error')) errors.push(m.text());
  });
  await p.route('**/*.supabase.co/**', (r) => r.abort());
  await p.goto(process.env.URL || 'http://localhost:5173/berlin.html?quick');
  const ready = () => p.waitForFunction(() => document.body.dataset.ready === 'yes', null, { timeout: 100000 });
  const shot = async (n) => {
    await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r()))));
    await p.screenshot({ path: out + '/' + n + '.png' });
    console.log(n, await p.locator('#stats').innerText());
  };
  await ready();
  await shot('split');
  await p.mouse.move(350, 325);
  await p.mouse.down();
  await p.mouse.move(240, 325);
  await p.mouse.up();
  assert.equal(await p.locator('#divider').evaluate((e) => e.style.left), '24%');
  for (const mode of ['original', 'batch', 'cinema']) {
    await p.locator('#' + mode).tap();
    await shot(mode);
  }
  if (park) {
    await p.selectOption('#place', '1');
    await ready();
    await p.locator('#play').tap();
    await p.waitForFunction(() => Number(document.querySelector('#seek').value) > 0);
    await p.locator('#play').tap();
  }
  await p.locator('#test').tap();
  await p.locator('#export').waitFor({ timeout: 360000 });
  console.log(await p.locator('#report').innerText());
  const d = p.waitForEvent('download');
  await p.locator('#export').tap();
  await (await d).saveAs(out + '/report.json');
  const report = JSON.parse(await readFile(out + '/report.json'));
  assert.deepEqual(
    report.passes.map((p) => p.mode),
    ['Original', middle, 'Enhanced', 'Enhanced', middle, 'Original'],
  );
  assert(report.passes.every((p) => p.fps > 0 && p.triangles > 0));
  await p.locator('#close').tap();
  await p.locator('#split').tap();
  for (const i of [1, 2, 3, 4, 5, 6, 0]) {
    await p.selectOption('#place', String(i));
    await ready();
    await shot('stop' + i);
  }
  await p.setViewportSize({ width: 768, height: 1024 });
  await p.waitForFunction(() => document.querySelector('#view').height === 1024);
  await ready();
  await p.locator('#plus').tap();
  await ready();
  await shot('tablet');
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
