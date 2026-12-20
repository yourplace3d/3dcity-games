// Run from team-test.mjs. Use chapter 11's replay state with one employee already on shift.
export async function checkLayout(page) {
  const next = () =>
    page.evaluate(
      () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve(true)))),
    );
  const issues = [];
  await page.evaluate(() => {
    const [x, y] = game.pos();
    game.seat(game.place('sedan', x + 130, y, 0));
    // Keep the frame loop and HUD, with a stationary car for repeatable measurements.
    game.update = () => {};
    story.story.open = 11;
    story.story.opened = '2026-12-20';
    story.showWay(true);

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.id = 'probe';
    toast.textContent = 'Passenger relay completed with Anna · +$120';
    document.querySelector('#toasts').replaceChildren(toast);
  });
  for (const [width, height] of [
    [390, 844],
    [613, 551],
    [1180, 820],
    [820, 1180],
  ]) {
    await page.setViewportSize({ width, height });
    await next();
    const result = await page.evaluate(() => {
      const box = (s) => document.querySelector(s).getBoundingClientRect();
      const chip = box('#team-hud'),
        toast = box('#probe'),
        task = box('#job');
      const overlap = (a, b) =>
        Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)) *
        Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left));
      return {
        line: document.querySelector('#job').textContent,
        visibility: getComputedStyle(document.querySelector('#job')).visibility,
        height: chip.height,
        conflicts: [overlap(chip, toast), overlap(chip, task), overlap(task, toast)],
      };
    });
    console.log('chapter and crew', width, result);
    if (!result.line || result.visibility !== 'visible' || !result.height || result.conflicts.some((v) => v > 0))
      issues.push('chapter ' + width);
    await page.evaluate(() => {
      game.guide = null;
    });
    await next();
    const covered = await page.evaluate(() => {
      const a = document.querySelector('#team-hud').getBoundingClientRect();
      const b = document.querySelector('#probe').getBoundingClientRect();
      return a.right > b.left && a.left < b.right && a.bottom > b.top && b.bottom > a.top;
    });
    if (covered) issues.push('toast ' + width);
    await page.evaluate(() => story.showWay(true));
  }
  await page.setViewportSize({ width: 1180, height: 820 });
  await page.evaluate(() => {
    document.querySelector('#probe').remove();
    const cab = crew.vehicle(garage.drivers().hires[0]);
    game.guide = null;
    game.teamTarget = { x: cab.x, y: cab.y };
    game.cam.x = cab.x;
    game.cam.y = cab.y;
    game.watch(1 / 60);
    // Put the driver and ring together in view, as when waiting at the curb.
    Object.assign(game.car, { x: cab.x + 11, y: cab.y });
  });
  await next();
  const collision = await page.evaluate(() => {
    const a = document.querySelector('#arrow svg').getBoundingClientRect();
    const b = document.querySelector('.team-tag').getBoundingClientRect();
    return [a.width, b.width, a.right > b.left && a.left < b.right && a.bottom > b.top && b.bottom > a.top];
  });
  console.log('pointer/tag', collision);
  if (!collision[0] || !collision[1] || collision[2]) issues.push('pointer');
  const edge = await page.evaluate(() => {
    const w = game.world;
    let requested = false;
    const needs = w.needsRecentre.bind(w);
    w.needsRecentre = (x, y) => {
      if (needs(x, y)) requested = true;
      return null;
    };
    // Drive away from a central target at 20 m/s. Check streaming every quarter second.
    game.teamTarget = { x: 0, y: 0 };
    game.loading = false;
    game.retryAt = 0;
    for (let x = 400; x <= w.half - 4; x += 5) {
      Object.assign(game.car, { x, y: 0 });
      game.maybeLoadNext();
      if (requested) return w.half - 4 - x;
    }
    return 0;
  });
  console.log('metres until map clamp when streaming requested', edge);
  if (edge < 90) issues.push('map edge');
  return issues;
}
