// A Christmas wish opened on a phone and a tablet, for the preview check (../preview-check.mjs): what comes over
// the game in the first seconds, and in what order. The owner, 9 December 2026: "The banner for the Christmas
// card is too quick one can barely read the merry Christmas", and "the phone screens are too full ... sequential".
// A new player, in German, opens a wish sent to an address in Hamburg; pictures at about 1, 5, 9 and 13 s after play
// begins, and in the notes what was on the screen each second by the page's clock: the banner, the tour's card,
// the panel beside a building, lines, a card.
// Never fails the check.
export default async function xmasArrive({ browser, base, out, sizes }) {
  const runs = [];
  for (const size of sizes) {
    const ctx = await browser.newContext({ viewport: size.viewport, hasTouch: size.hasTouch, isMobile: size.isMobile, locale: 'de-DE' });
    await ctx.addInitScript(() => {
      if (sessionStorage.getItem('seeded')) return;
      sessionStorage.setItem('seeded', '1');
      localStorage.setItem('3da-lang', 'de');
    });
    const page = await ctx.newPage();
    const run = { size: size.name, errors: [], seen: [] };
    page.on('pageerror', (e) => run.errors.push(e.message));
    await page.route('**/*.supabase.co/**', (r) => r.fulfill({ status: 503, json: { message: 'Offline for this check' } }));
    try {
      await page.goto(`${base}?check=1&xmas=Oma&from=Adam&home=1#53.55030,9.99370`);
      await page.waitForFunction(() => window.game?.world && document.body.dataset.screen === 'play', null, { timeout: 120000 });
      // sampled in the page, by its own clock: the test browser is slow, and a sample asked for from outside
      // comes seconds late
      await page.evaluate(() => {
        const t0 = performance.now();
        const shown = (sel) => {
          const e = document.querySelector(sel);
          return !!e && !e.hidden && !e.closest('[hidden]') && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden';
        };
        window.__seen = [];
        const look = () =>
          window.__seen.push(
            `${((performance.now() - t0) / 1000).toFixed(1)}s: ` +
              ([
                shown('#arrive') && 'banner',
                shown('#coach') && 'tour card',
                shown('#forsale') && 'panel beside a building',
                ...[...document.querySelectorAll('#toasts > *')].map((e) => `line "${e.textContent}"`),
                shown('#mission') && `card "${document.querySelector('#mission-title').textContent}"`,
              ]
                .filter(Boolean)
                .join(' + ') || 'nothing over the game'),
          );
        look();
        window.__look = setInterval(look, 1000);
      });
      const t0 = Date.now();
      for (const s of [1, 5, 9, 13]) {
        await page.waitForTimeout(Math.max(0, t0 + s * 1000 - Date.now()));
        await page.screenshot({ path: `${out}/${size.name}-xmas-arrive-${s}s.png` });
      }
      await page.waitForTimeout(Math.max(0, t0 + 18000 - Date.now()));
      run.seen = await page.evaluate(() => (clearInterval(window.__look), window.__seen));
    } catch (e) {
      run.failed = String(e.message).slice(0, 300);
    }
    runs.push(run);
    await ctx.close();
  }
  return runs;
}
