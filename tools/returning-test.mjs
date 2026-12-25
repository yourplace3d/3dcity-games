// CHROME=/usr/bin/chromium node tools/returning-test.mjs
// Run from the checkout to test. Set TRIAL=1 for #151, SHOTS=directory for phone screenshots.
// JSON values are decoded localStorage entries. Seed once, before the first script, even across reloads.
import assert from 'node:assert/strict';
import { mkdir, readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { createServer } from 'vite';
import { fakeMap } from './stand-in-map.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const { CHROME, SHOTS, TRIAL } = process.env;
const server = await createServer({ server: { host: '127.0.0.1', port: 0, hmr: false, watch: null }, logLevel: 'error' });
let browser;
try {
  await server.listen();
  if (SHOTS) await mkdir(SHOTS, { recursive: true });
  browser = await chromium.launch({ executablePath: CHROME, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const url = new URL(TRIAL === '1' ? '?try=haulage' : '', server.resolvedUrls.local[0]);
  for (const name of ['poor', 'rich', 'mid-story', 'story-done', 'seen-only']) {
    const data = JSON.parse(await readFile(new URL('../tests/fixtures/returning/' + name + '.json', import.meta.url)));
    const localStorage = Object.entries(data).map(([name, v]) => ({ name, value: typeof v === 'string' ? v : JSON.stringify(v) }));
    const page = await browser.newPage({
      viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale: 'en-US', serviceWorkers: 'block',
      storageState: { cookies: [], origins: [{ origin: url.origin, localStorage }] },
    });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await fakeMap(page);
    await page.route('**/*.supabase.co/**', r => r.fulfill({ status: 503, body: '' }));
    await page.goto(url.href);
    await page.locator('#places [data-first]').waitFor({ state: 'attached' });
    await page.locator('#start').waitFor();
    // Check the actual legacy readers. A start screen alone can hide a discarded save.
    const state = await page.evaluate(async () => {
      const get = k => localStorage.getItem(k);
      const { readPlayerSave } = await import('/src/playerSave.ts');
      const { readHomes } = await import('/src/game/homes.ts');
      const { readGarage } = await import('/src/game/garage.ts');
      const { readStaff } = await import('/src/game/staff.ts');
      const { readStory } = await import('/src/game/story.ts');
      const { homeKey } = await import('/src/game/events.ts');
      const { readSaved } = await import('/src/game/bank.ts');
      const { readTrophies } = await import('/src/trophies.ts');
      const homes = readHomes(get('3da-homes')).homes;
      const cars = readGarage(get('3da-garage')).cars;
      const hires = readStaff(get('3da-staff')).hires;
      const story = readStory(get('3da-story'));
      return {
        player: get('drive-it-3d') === null ? null : readPlayerSave(get('drive-it-3d')),
        homes: homes.length, cars: cars.length, staff: hires.filter(h =>
          homes.some(x => homeKey(x) === h.home) && cars.some(c => c.id === h.car)).length,
        chapter: story.open, completed: Object.keys(story.done).length,
        savings: readSaved(get('3da-bank')), trophies: readTrophies(get('3da-trophies')).got,
      };
    });
    const rich = name === 'rich' || name === 'story-done';
    const chapter = name === 'story-done' ? 12 : name === 'mid-story' ? 7 : 0;
    assert.deepEqual(state, {
      player: data['drive-it-3d'] ?? null, homes: rich || chapter ? 2 : 0, cars: rich ? 3 : 0,
      staff: rich ? 1 : 0, chapter, completed: chapter ? chapter - 1 : 0,
      savings: rich ? 25000 : 0, trophies: data['3da-trophies']?.got ?? {},
    }, name);
    const visible = selector => page.locator(selector).isVisible();
    assert.equal(await visible('#modes'), name !== 'seen-only', name);
    assert.equal(await visible('#btn-homes'), state.homes > 0, name);
    const buttons = await page.locator('button:visible').allInnerTexts();
    console.log(name, buttons.map(s => s.split('\n')[0]).join(' | '));
    if (SHOTS) await page.screenshot({ path: SHOTS + '/' + name + '.png' });
    assert.deepEqual(errors, [], name);
    await page.close();
  }
} finally {
  await browser?.close();
  await server.close();
}
