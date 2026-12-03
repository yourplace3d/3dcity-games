// The ground's kinds of land and its lie (docs/terrain.md), for the preview check (../preview-check.mjs):
// three spots in Rio de Janeiro, before (`?try=plainland`, the ground as it was) and after, each at street
// level and from high up as at the end of a run. On a tablet only. Never fails the check.
const SPOTS = [
  ['urca', -22.9445, -43.1655], // the streets of Urca under Sugarloaf and Urca hill: bare rock, cliffs, sea
  ['copacabana', -22.9711, -43.1863], // the beach, dense town, the hills behind
  ['corcovado', -22.9519, -43.2105], // Tijuca forest on steep slopes
];

export default async function terrain({ browser, base, out, sizes }) {
  const size = sizes.find((s) => s.name === 'ipad') ?? sizes[0];
  const seed = { '3da-lang': 'en', '3da-mode': 'jobs', '3da-coached': '1' };
  const runs = [];
  for (const [name, lat, lon] of SPOTS) {
    for (const mode of ['before', 'after']) {
      const ctx = await browser.newContext({ viewport: size.viewport, hasTouch: size.hasTouch, isMobile: size.isMobile, locale: 'en-US' });
      await ctx.addInitScript((kv) => {
        for (const [k, v] of Object.entries(kv)) if (localStorage.getItem(k) === null) localStorage.setItem(k, v);
      }, seed);
      const page = await ctx.newPage();
      const run = { spot: name, mode, errors: [] };
      page.on('pageerror', (e) => run.errors.push(e.message));
      await page.route('**/*.supabase.co/**', (r) => r.fulfill({ status: 503, json: { message: 'Offline for this check' } }));
      // the spot itself, not wherever a search for its name would land
      await page.route('https://photon.komoot.io/api/**', (r) => r.fulfill({ json: { features: [{ geometry: { coordinates: [lon, lat] }, properties: { name: `Rio ${name}` } }] } }));
      try {
        await page.goto(`${base}?check=1${mode === 'before' ? '&try=plainland' : ''}#${encodeURIComponent(`Rio ${name} spot`)}`);
        await page.waitForFunction(() => (window.game?.world && document.body.dataset.screen === 'play') || document.querySelector('#status')?.classList.contains('error'), null, { timeout: 120000 });
        run.screen = await page.evaluate(() => document.body.dataset.screen);
        // down at the street after the arrival from high up
        await page.waitForTimeout(10000);
        await page.screenshot({ path: `${out}/terrain-${name}-street-${mode}.png`, timeout: 90000 });
        // then up and away, as at the end of a run
        await page.evaluate(() => {
          window.game.rising = true;
        });
        await page.waitForTimeout(10000);
        await page.screenshot({ path: `${out}/terrain-${name}-high-${mode}.png`, timeout: 90000 });
        run.relief = await page.evaluate(() => window.game.world.model.reliefStats ?? null);
      } catch (e) {
        run.failed = String(e?.message ?? e).slice(0, 300);
      }
      runs.push(run);
      await ctx.close();
    }
  }
  return runs;
}
