import { chromium } from 'playwright';
import assert from 'node:assert/strict';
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
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('console', (m) => {
    if (/Restoring original graphics|Shader Error/.test(m.text())) errors.push(m.text());
  });
  await p.route('**/*.supabase.co/**', (r) => r.fulfill({ status: 503, json: {} }));
  p.setDefaultTimeout(90000);
  await p.goto(process.env.URL || 'http://127.0.0.1:5199/?graphics=adaptive&first5&try=nosnow,nochristmas,chase');
  await p.locator('#places [data-first]').tap();
  await p.waitForFunction(() => window.game?.landed && document.body.dataset.screen === 'play');
  const menu = p.locator('#graphics-trial select');
  for (const mode of ['original', 'adaptive', 'cinematic']) {
    await menu.selectOption(mode);
    await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r()))));
    assert.equal(await menu.inputValue(), mode);
    console.log(
      mode,
      await p.evaluate(() => [
        document.querySelector('#graphics-trial').dataset.tier,
        game.renderer.info.render,
        game.people.length,
      ]),
    );
  }
  await p.locator('#btn-action').tap();
  await p.waitForFunction(() => window.game.car);
  await p.locator('#test-chase').tap();
  await p.waitForFunction(() => window.game.heat > 0);
  console.log('Chase started');
  await p.keyboard.down('ArrowUp');
  await p.waitForFunction(() => window.game.car.speed > 0);
  await p.keyboard.up('ArrowUp');
  console.log('Keyboard acceleration');
  await p.evaluate(() => {
    const g = window.game;
    window.previous = g.world.centre;
    const spot = g.world.roads.nearest(550, 0, 85, 'drive');
    if (!spot) throw Error('Missing road');
    [g.car.x, g.car.y] = g.world.roads.point(spot.line, spot.s);
  });
  await p.waitForFunction(() => window.game.world.centre !== window.previous);
  console.log('New square', await p.evaluate(() => game.world.centre));
  assert.equal(await menu.inputValue(), 'cinematic');
  await menu.selectOption('original');
  await p.setViewportSize({ width: 390, height: 844 });
  await p.waitForSelector('#pane-game #graphics-trial', { state: 'attached' });
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
