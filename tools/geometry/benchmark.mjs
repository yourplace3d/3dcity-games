import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { mkdir, readFile } from 'node:fs/promises';
const out = process.env.OUT || '../geometry-results';
await mkdir(out, { recursive: true });
const b = await chromium.launch({
  executablePath: process.env.CHROME_PATH,
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  ...(process.env.HTTPS_PROXY ? { proxy: { server: process.env.HTTPS_PROXY, bypass: '127.0.0.1,localhost' } } : {}),
});
try {
  const p = await b.newPage({
    viewport: { width: 1024, height: 768 },
    hasTouch: true,
    ignoreHTTPSErrors: !!process.env.LOCAL_PROXY,
  });
  p.on('pageerror', console.error);
  p.on('console', (m) => {
    if (m.type() === 'error') console.log(m.text().slice(0, 200));
  });
  await p.route('**/*.supabase.co/**', (r) => r.abort());
  await p.goto(process.env.URL || 'http://127.0.0.1:5173/geometry-lab.html?quick=1');
  const click = (id) => p.locator('#' + id).tap({ timeout: 90000 });
  await click('play');
  await p.screenshot({ path: out + '/demo.png' });
  if (process.env.REPLAY) {
    await p.locator('#file').setInputFiles(process.env.REPLAY);
    await p.getByText('BERLIN REPLAY', { exact: true }).waitFor();
    await click('play');
  }
  for (const t of [0, 11]) {
    await p.locator('#time').evaluate((e, t) => {
      e.value = t;
      e.dispatchEvent(new Event('input'));
    }, t);
    await click('compare');
    for (const [i, name] of ['original', 'combined'].entries()) {
      const data = await p.locator('#pair img').nth(i).getAttribute('src');
      const { writeFile } = await import('node:fs/promises');
      await writeFile(out + '/' + name + t + '.png', Buffer.from(data.split(',')[1], 'base64'));
    }
    await click('close');
  }
  await click('run');
  await p.waitForFunction(
    () => document.querySelector('#results table') || document.querySelector('#status').textContent.includes('Error'),
    null,
    { timeout: 900000 },
  );
  console.log(await p.locator('#results').innerText());
  const download = p.waitForEvent('download');
  await click('save');
  await (await download).saveAs(out + '/report.json');
  const report = JSON.parse(await readFile(out + '/report.json'));
  assert.equal(report.passes.length, 8);
  assert.equal(report.passes[0].meanBodyTriangles, report.passes[1].meanBodyTriangles);
  assert(report.passes[3].meanSaved > 0);
  await p.setViewportSize({ width: 768, height: 1024 });
  await click('wire');
  await click('plus');
  assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await p.screenshot({ path: out + '/portrait.png' });
} finally {
  await b.close();
}
