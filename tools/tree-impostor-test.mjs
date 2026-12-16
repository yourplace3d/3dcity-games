// Fixed 800 × 600 forest. Compare actual rendered pixels for all fallback cases.
import { createServer } from 'vite';
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const server = await createServer({ server: { host: '127.0.0.1', port: 0, hmr: false }, logLevel: 'error' });
await server.listen();
let browser;
try {
  browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined,
    args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage({ viewport: { width: 800, height: 600 } });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  async function shot(h, flags) {
    await page.goto(server.resolvedUrls.local[0] + 'tools/trees-bench.html?quick' + flags + '#h' + h);
    const metrics = await (await page.waitForFunction(() => window.result)).jsonValue();
    const png = await page.screenshot();
    console.log(h, flags || 'optimized', metrics.triangles, metrics.calls, metrics.patches);
    return { ...metrics, png };
  }
  for (const [h, flags] of [[90, ''], [1100, '&tilt'], [1100, ''], [1100, '&snow']]) {
    const original = await shot(h, flags + '&original');
    const changed = await shot(h, flags);
    assert.equal(original.patches, 0);
    if (h === 90 || flags.includes('tilt')) {
      assert.equal(changed.patches, 0);
      assert.equal(original.triangles, changed.triangles);
      assert.ok(original.png.equals(changed.png), 'restored forest pixels');
    } else {
      assert.ok(changed.patches > 0);
      assert.equal(changed.triangles, changed.trees * 4 + 2);
      assert.ok(changed.triangles < original.triangles / 10 && changed.calls < original.calls);
    }
  }
  assert.deepEqual(errors, []);
} finally {
  await browser?.close();
  await server.close();
}
