import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH,
  ...(process.env.HTTPS_PROXY ? { proxy: { server: process.env.HTTPS_PROXY, bypass: '127.0.0.1,localhost' } } : {}),
});
try {
  const page = await browser.newPage({ viewport: { width: 768, height: 1024 }, hasTouch: true, ignoreHTTPSErrors: !!process.env.LOCAL_PROXY });
  await page.goto(process.env.URL || 'http://127.0.0.1:4197/watch.html');
  assert.equal(await page.locator('video').count(), 2);
  for (const [id, seconds] of [['park', 23], ['architecture', 20]]) {
    const video = page.locator('#' + id + ' video');
    await video.evaluate(v => v.play());
    await page.waitForFunction(id => document.querySelector('#' + id + ' video').currentTime > 0.3, id);
    const duration = await video.evaluate(v => { v.currentTime = v.duration - 1; return v.duration; });
    assert.equal(duration, seconds);
    await page.waitForFunction(id => document.querySelector('#' + id + ' video').ended, id);
    console.log(id, seconds, 'seconds, playback and seek passed');
  }
} finally {
  await browser.close();
}
