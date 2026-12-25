// Feed known frame intervals into the real WebGL game, including shadow target
// reallocation. This checks behaviour, it cannot measure device performance.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { preview } from 'vite';
const server = await preview({
  build: { outDir: process.env.BUILD_DIR || 'dist/graphics-test' },
  preview: { host: '127.0.0.1', port: 0 }, logLevel: 'error',
});
let browser;
try {
  browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || undefined,
    ...(process.env.HTTPS_PROXY ? { proxy: { server: process.env.HTTPS_PROXY, bypass: '127.0.0.1,localhost' } } : {}),
    args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => {
    if (/Shader Error|VALIDATE_STATUS|GL_INVALID|CONTEXT_LOST/i.test(m.text())) errors.push(m.text());
  });
  await page.route('**/*.supabase.co/**', r => r.fulfill({ status: 503, body: '' }));
  page.setDefaultTimeout(90000);
  await page.goto(server.resolvedUrls.local[0] + '?fps&try=classic,nosnow#52.435624,13.259009');
  await page.waitForFunction(() => window.game?.world && document.body.dataset.screen === 'play');
  await page.evaluate(() => {
    const g = window.game;
    g.render = false;
    for (let i=0; i<120; i++) g.watch(0.05);
    g.render = true;
    g.watch(0);
  });
  await page.waitForFunction(() => window.game.world.detail.workerJobs > 0 && !window.game.world.detail.pending);
  const result = await page.evaluate(() => {
    const g = window.game, w = g.world;
    const state = () => {
      g.watch(0);
      const gl = g.renderer.getContext();
      const strength = kind => g.renderer.info.programs
        .filter(p => p.cacheKey.includes('surface-' + kind))
        .map(p => gl.getUniform(p.program, gl.getUniformLocation(p.program, 'uSurfaceAmount')));
      return { ground: strength('ground'), roof: strength('roof'), level: g.scenery.level, shadow: g.sun.shadow.map.width, roofs: w.detail.details,
        boxes: w.detail.equipmentCount, ratio: g.drawn().ratio, triangles: g.drawn().triangles };
    };
    const start = state();
    // Webdriver timing is normally excluded. Run the same adaptive controller
    // as a real browser with controlled slow and fast samples.
    g.adaptive = true;
    for (let i=0; i<600; i++) g.tune(1/30);
    const slow = state();
    for (let i=0; i<2300; i++) g.tune(1/60);
    const restored = state();
    g.adaptive = false;
    return {start, slow, restored};
  });
  console.log(result);
  assert.deepEqual([result.start.level, result.slow.level, result.restored.level], [0,2,0]);
  assert.deepEqual([result.start.shadow, result.slow.shadow, result.restored.shadow], [2048,1024,2048]);
  assert.ok(result.slow.roofs <= 4 && result.slow.boxes === 0);
  assert.ok(result.start.boxes > 0 && result.restored.boxes > 0);
  for (const stage of Object.values(result)) assert.ok(stage.triangles > 0);
  for (const kind of ['ground', 'roof']) {
    assert.ok(result.start[kind].some(x => x > 0));
    assert.ok(result.slow[kind].includes(0));
    assert.ok(result.restored[kind].some(x => x > 0));
  }
  assert.deepEqual(errors, []);
} finally {
  await browser?.close();
  await server.close();
}
