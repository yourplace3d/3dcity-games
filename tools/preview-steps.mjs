// Steps of the preview check (tools/preview-check.mjs) for the change being looked at: they run once the
// city has reached play, at each screen size, and take pictures of what the change shows. Replace them
// with your own change's steps; delete the file for none.
//   export default async (page, { size, place, out, note }) => { … }
//
// Now: a birthday invitation (game/invite.ts, inviteUi.ts). The card that makes one (`?invite=birthday`) is filled
// in with an address in Hamburg, its link opened: the invitation's card, then in a car with Happy
// Birthday on the radio, the pizza picked up and brought to the door, and the card at the end.

const ADDRESS = 'Jungfernstieg 1, Hamburg';

export default async function steps(page, { size, out, note }) {
  const shot = (what) => page.screenshot({ path: `${out}/${size}-invite-${what}.png`, timeout: 90000 });
  const base = new URL(page.url());
  base.hash = '';
  base.search = '';
  await page.goto('about:blank');
  await page.goto(`${base}?invite=birthday`);
  await page.waitForSelector('#maker:not([hidden])');
  await page.fill('#maker-name', 'Mia');
  await page.fill('#maker-from', 'Sam');
  await page.fill('#maker-address', ADDRESS);
  await page.click('#btn-maker-make');
  await page.waitForFunction(() => !document.getElementById('maker-done').hidden || document.getElementById('maker-status').classList.contains('error'), null, { timeout: 30000 });
  const link = await page.inputValue('#maker-link');
  note(`maker: ${await page.textContent('#maker-status')} · ${link}`);
  await shot('1-maker');
  if (!link) return;
  await page.goto('about:blank');
  await page.goto(link);
  await page.waitForFunction(() => (window.game?.world && document.body.dataset.screen === 'play') || !document.getElementById('thin')?.hidden, null, { timeout: 120000 });
  await page.evaluate(() => { if (!document.getElementById('thin')?.hidden) document.getElementById('btn-anyway')?.click(); });
  await page.waitForFunction(() => !document.getElementById('mission').hidden, null, { timeout: 30000 });
  await page.waitForTimeout(5000);
  note(`card: ${await page.textContent('#mission-title')} · ${await page.textContent('#mission-text')}`);
  await shot('2-card');
  await page.click('#btn-mission-yes');
  await page.evaluate(() => {
    const g = window.game;
    const c = g.cars.filter((c) => (c.driver === 'none' || c.driver === 'ai') && ['sedan', 'sport', 'van'].includes(c.kind))
      .sort((a, b) => Math.hypot(a.x - g.me.x, a.y - g.me.y) - Math.hypot(b.x - g.me.x, b.y - g.me.y))[0];
    g.seat(c);
  });
  await page.waitForTimeout(2500);
  note(`in the car: song ${await page.evaluate(() => window.party.songOn())}, bar "${await page.textContent('#song-bar')}"`);
  await shot('3-radio');
  const to = (which) => page.evaluate((which) => {
    const g = window.game;
    const p = g.party[which];
    const [x, y] = g.world.proj.toLocal(p.lon, p.lat);
    Object.assign(g.car, { x, y, vx: 0, vy: 0 });
    return Math.round(Math.hypot(x, y));
  }, which);
  note(`pickup ${await to('pick')} m from the address`);
  await page.waitForTimeout(3000);
  await shot('4-pizza');
  note(`door ${await to('door')} m from the address`);
  await page.waitForTimeout(3000);
  note(`end: ${await page.textContent('#party-title')} · ${await page.textContent('#party-text')}`);
  await shot('5-end');
  await party(page, base, shot, note);
}

/** The other way round: a party invitation, the guest starting further off and bringing drinks. */
async function party(page, base, shot, note) {
  await page.goto('about:blank');
  await page.goto(`${base}?invite=party`);
  await page.waitForSelector('#maker:not([hidden])');
  await page.fill('#maker-from', 'Sam');
  await page.fill('#maker-plan', 'Grillen im Garten, ab 18 Uhr');
  await page.fill('#maker-bring', 'Kartoffelsalat');
  await page.fill('#maker-address', ADDRESS);
  await page.click('#btn-maker-make');
  await page.waitForFunction(() => !document.getElementById('maker-done').hidden || document.getElementById('maker-status').classList.contains('error'), null, { timeout: 30000 });
  const link = await page.inputValue('#maker-link');
  note(`party maker: ${link}`);
  await shot('6-party-maker');
  if (!link) return;
  await page.goto('about:blank');
  await page.goto(link);
  await page.waitForFunction(() => (window.game?.world && document.body.dataset.screen === 'play') || !document.getElementById('thin')?.hidden, null, { timeout: 120000 });
  await page.evaluate(() => { if (!document.getElementById('thin')?.hidden) document.getElementById('btn-anyway')?.click(); });
  await page.waitForFunction(() => !document.getElementById('mission').hidden, null, { timeout: 30000 });
  await page.waitForTimeout(5000);
  note(`party card: ${await page.textContent('#mission-title')} · ${await page.textContent('#mission-text')}`);
  await shot('7-party-card');
  await page.click('#btn-mission-yes');
  await page.waitForTimeout(2500);
  note(`party start: ${JSON.stringify(await page.evaluate(() => {
    const g = window.game;
    const d = (p) => { const [x, y] = g.world.proj.toLocal(p.lon, p.lat); return Math.round(Math.hypot(x - g.me.x, y - g.me.y)); };
    return { toPickup: d(g.party.pick), toParty: d(g.party.door) };
  }))}`);
  await shot('8-party-start');
}
