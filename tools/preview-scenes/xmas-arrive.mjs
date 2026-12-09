// A Christmas wish opened on a phone and a tablet, for the preview check (../preview-check.mjs): what comes over
// the game in the first seconds, and in what order. The owner, 9 December 2026: "The banner for the Christmas
// card is too quick one can barely read the merry Christmas", and "the phone screens are too full ... sequential".
// A new player, in German, opens a wish sent to an address in Hamburg; pictures at 1, 5, 9 and 13 s after play
// begins, and in the notes what was on the screen each second: the banner, the tour's card, lines, a card.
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
      const t0 = Date.now();
      const shots = new Set([1, 5, 9, 13]);
      for (let s = 1; s <= 16; s++) {
        await page.waitForTimeout(Math.max(0, t0 + s * 1000 - Date.now()));
        const on = await page.evaluate(() => {
          const shown = (sel) => {
            const e = document.querySelector(sel);
            return !!e && !e.hidden && !e.closest('[hidden]') && e.getClientRects().length > 0;
          };
          return [
            shown('#arrive') && `banner "${document.querySelector('#arrive-line').textContent}"`,
            shown('#coach') && 'tour card',
            ...[...document.querySelectorAll('#toasts > *')].map((e) => `line "${e.textContent}"`),
            shown('#mission') && `card "${document.querySelector('#mission-title').textContent}"`,
          ].filter(Boolean);
        });
        run.seen.push(`${s}s: ${on.join(' + ') || 'nothing over the game'}`);
        if (shots.has(s)) await page.screenshot({ path: `${out}/${size.name}-xmas-arrive-${s}s.png` });
      }
    } catch (e) {
      run.failed = String(e.message).slice(0, 300);
    }
    runs.push(run);
    await ctx.close();
  }
  return runs;
}
