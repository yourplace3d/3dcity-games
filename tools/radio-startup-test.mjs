// npm run build && CHROME=/usr/bin/chromium node tools/radio-startup-test.mjs
// Test the production bundle locally. Preview builds turn off online saves.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { preview } from 'vite';

const { chromium } = createRequire(import.meta.url)('playwright');
const server = await preview({ preview: { host: '127.0.0.1', port: 0 }, logLevel: 'error' });
let browser;
try {
  browser = await chromium.launch({ executablePath: process.env.CHROME });
  const page = await browser.newPage({ serviceWorkers: 'block' });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(() => {
    localStorage.setItem('3da-save-code', 's'.repeat(40));
    localStorage.setItem('3da-save-name', 'Test');
  });
  const frames = () => page.evaluate(async () => {
    for (let i = 0; i < 5; i++) await new Promise(requestAnimationFrame);
  });
  let requested = false;
  await page.route('**/*.supabase.co/**', async route => {
    if (route.request().url().endsWith('/save_get') && route.request().method() === 'POST') {
      requested = true;
      await frames();
      return route.fulfill({ json: null });
    }
    return route.fulfill({ status: 503 });
  });
  await page.goto(`${server.resolvedUrls.local[0]}?try=classic`);
  await page.waitForSelector('#cloud-link', { state: 'attached' });
  assert.ok(requested, 'Expected a saved-game lookup');
  await page.waitForSelector('#radio-bar .tuner', { state: 'attached' });
  await frames();
  assert.deepEqual(errors, []);
  console.log('No page errors while waiting for the saved game or after the reply.');
} finally {
  await browser?.close();
  await server.close();
}
