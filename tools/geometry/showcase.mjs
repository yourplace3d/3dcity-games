import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { mkdir, readFile } from 'node:fs/promises';
const out = process.env.OUT || '../showcase-results';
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
  await p.goto(process.env.URL || 'http://localhost:5173/showcase.html?quick');
  const shot = async (n) => {
    await p.waitForTimeout(500);
    await p.screenshot({ path: out + '/' + n + '.jpg', quality: 90 });
  };
  const seek = async (t) =>
    p.locator('#seek').evaluate((e, t) => {
      e.value = t;
      e.dispatchEvent(new Event('input'));
    }, t);
  await p.locator('#play').tap({ timeout: 60000 });
  for (const t of [0, 6, 12, 16, 22, 28]) {
    await seek(t);
    await shot('film' + t);
  }
  await p.locator('#split').tap();
  await shot('wipe');
  await p.mouse.move(500, 325);
  await p.mouse.down();
  await p.mouse.move(300, 325);
  await p.mouse.up();
  assert.equal(await p.locator('#divider').evaluate((e) => e.style.left), '30%');
  if (process.env.REPLAY) {
    await p.locator('#file').setInputFiles(process.env.REPLAY);
    await p.getByText('BERLIN / PRIVATE REPLAY').waitFor();
    await p.locator('#play').tap();
  }
  await seek(11);
  await shot('chase');
  await p.locator('#test').tap();
  await p.locator('#export').waitFor({ timeout: 360000 });
  const download = p.waitForEvent('download');
  await p.locator('#export').tap();
  await (await download).saveAs(out + '/report.json');
  const report = JSON.parse(await readFile(out + '/report.json'));
  assert.deepEqual(
    report.passes.map((p) => p.mode),
    ['original', 'cinema', 'cinema', 'original'],
  );
  assert(report.passes.every((p) => p.fps > 0 && p.triangles > 0));
  console.log(await p.locator('#report').innerText());
  await p.locator('#close').tap();
  await p.setViewportSize({ width: 768, height: 1024 });
  await p.locator('#split').tap();
  await shot('tablet');
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
