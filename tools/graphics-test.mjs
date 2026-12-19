// Run after a preview build. Map data must be reachable. Does not enter the game,
// send analytics, or access players' accounts. See docs/graphics.md.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { preview } from 'vite';
import { mkdirSync, writeFileSync } from 'node:fs';

const lab = Number(process.env.LAB || 0);
const shots = process.env.SHOTS;
if (shots) mkdirSync(shots, { recursive: true });
const server = process.env.TEST_URL ? null : await preview({
  build: { outDir: process.env.BUILD_DIR || 'dist/graphics-test' },
  preview: { host: '127.0.0.1', port: 0 },
  logLevel: 'error',
});
let browser;
try {
  browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || undefined,
    ...(process.env.HTTPS_PROXY ? { proxy: { server: process.env.HTTPS_PROXY, bypass: '127.0.0.1,localhost' } } : {}),
    args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  });
  const landscape = { width: 1180, height: 820 };
  const page = await browser.newPage({ hasTouch: true, viewport: landscape });
  const errors = [], results = {};
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => {
    if (/Shader Error|VALIDATE_STATUS|GL_INVALID|CONTEXT_LOST/i.test(m.text())) errors.push(m.text());
  });
  await page.route('**/*.supabase.co/**', r => r.abort());
  page.setDefaultTimeout(90000);
  const url = new URL(process.env.TEST_URL || server.resolvedUrls.local[0]+'trees.html');
  if (lab) url.searchParams.set('lab',String(lab));
  if (process.env.SNOW) url.searchParams.set('try','snow');
  await page.goto(url.href);
  const ready = async () => {
    await page.waitForFunction(() => ['yes', 'error'].includes(document.body.dataset.ready));
    assert.equal(await page.getAttribute('body', 'data-ready'), 'yes', 'map loaded');
  };
  async function capture(tag, mode) {
    await ready();
    assert.equal(await page.getAttribute('#' + mode, 'aria-pressed'), 'true');
    const result = await page.evaluate(() => {
      const count = id => Number(document.getElementById(id).textContent.replaceAll(',', ''));
      const canvas = document.querySelector('canvas');
      return { triangles: count('triangles'), calls: count('calls'), width: canvas.width, height: canvas.height,
        overflows: document.documentElement.scrollWidth > innerWidth, drive: document.getElementById('play').href };
    });
    assert.ok(result.triangles > 0 && result.calls > 0 && result.width > 0 && result.height > 0);
    assert.ok(!result.overflows, 'controls fit on screen');
    const flags = [['classic',''],['','batchtrial'],['batchtrial','citytrial']][lab];
    assert.equal(new URL(result.drive).searchParams.get('try'), [flags[mode === 'original'?0:1],process.env.SNOW?'snow':'nosnow'].filter(Boolean).join(','));
    console.log(tag, result.triangles, result.calls, result.width, result.height);
    if (shots) await page.screenshot({ path: shots + '/' + tag + '.png' });
    results[tag] = result;
    return result;
  }
  await ready();
  const count = await page.locator('#place option').count();
  assert.ok(count >= 8);
  for (let i = 0; i < count; i++) {
    if (i || lab) {
      await page.selectOption('#place', { index: i });
      await ready();
      await page.tap('#optimized');
    }
    const after = await capture('after' + i, 'optimized');
    if (i === 3 || i === 4) {
      assert.ok(Number(await page.getAttribute('body','data-worker-jobs')) > 0, 'worker completed a group');
      assert.ok(Number(await page.getAttribute('body','data-equipment')) > 0, 'rooftop details loaded');
    }
    await page.tap('#original');
    const before = await capture('before' + i, 'original');
    // Giza deliberately uses the full aerial mesh to fit a 230 metre footprint.
    if (lab === 1 && (i === 3 || i === 4)) assert.ok(after.calls < before.calls);
    if (lab === 2) assert.equal(after.triangles,before.triangles);
    if (lab) continue;
    if (i !== 5) assert.ok(after.triangles < before.triangles, 'reduced triangle count in scene ' + i);
    else assert.notEqual(after.triangles, before.triangles);
    if (i === 0) {
      assert.ok(after.calls < before.calls, 'aerial tree draw calls');
      await page.tap('#zoom');
      await capture('close-before', 'original');
      await page.tap('#optimized');
      await capture('close-after', 'optimized');
      await page.setViewportSize({ width: 820, height: 1180 });
      await page.tap('#zoom');
      await capture('portrait', 'optimized');
      await page.setViewportSize({ width: 390, height: 844 });
      await page.waitForFunction(() => document.querySelector('canvas').width === 390);
      await capture('mobile', 'optimized');
      await page.setViewportSize(landscape);
    }
    if (process.env.SNOW) break;
  }
  assert.deepEqual(errors, []);
  if (shots) writeFileSync(shots + '/counts.json', JSON.stringify(results, null, 2));
} finally {
  await browser?.close();
  await server?.close();
}
