// Steps of the preview check (tools/preview-check.mjs) for the change being looked at: they run once the
// city has reached play, at each screen size, and take pictures of what the change shows. Replace them
// with your own change's steps; delete the file for none.
//   export default async (page, { size, place, out, note }) => { … }
//
// Now: trams keep to the track of their side on double track. In Dresden at Postplatz (traffic keeps right)
// and in Melbourne on Swanston Street (it keeps left), where players and the map have double track: trams are
// put on the tracks near you as the game does it, run for a few seconds, and the picture taken. Each note
// counts the trams on double track by the side they run on. The game is stepped by hand (`game.update`), so
// it doesn't depend on how fast the test browser draws.

const SPOTS = [
  { name: 'Dresden', lat: 51.0507, lon: 13.7337 },
  { name: 'Melbourne', lat: -37.8136, lon: 144.9655 },
];

export default async function steps(page, { size, out, note }) {
  let spot = SPOTS[0];
  // the place search answers with the spot to look at
  await page.route('**/photon.komoot.io/**', (route) => route.fulfill({ json: { features: [{ geometry: { coordinates: [spot.lon, spot.lat] }, properties: { name: spot.name, osm_key: 'place', osm_value: 'city' } }] } }));
  const here = new URL(page.url());
  for (spot of SPOTS) {
    await page.goto(`${here.origin}${here.pathname}?check=1&n=${Date.now()}#${spot.name} trams`);
    await page.waitForFunction(() => (window.game?.world && document.body.dataset.screen === 'play') || document.querySelector('#status')?.classList.contains('error'), null, { timeout: 120000 });
    if ((await page.evaluate(() => document.body.dataset.screen)) !== 'play') {
      note(`${spot.name} did not load: ${await page.evaluate(() => document.querySelector('#status')?.textContent ?? '')}`);
      continue;
    }
    const got = await page.evaluate(() => {
      for (const id of ['coach-skip']) document.getElementById(id)?.click();
      const g = window.game;
      const net = g.world.roads;
      // trams close by, each as the game puts one on the tracks
      const trams = [];
      for (let k = 0; k < 300 && trams.length < 6; k++) {
        const c = g.spawnTraffic('tram', 12, 70);
        if (c) trams.push(c);
      }
      // the picture is drawn once at the end: a real city in software graphics is slow to draw
      g.render = false;
      for (let i = 0; i < 150; i++) g.update(0.02, { moveX: 0, moveY: 0, stick: false, throttle: 0, steer: 0, brake: false, handbrake: false });
      g.render = true;
      g.watch(0);
      const count = { right: 0, wrong: 0, single: 0 };
      for (const c of trams) {
        if (c.gone) continue;
        const n = net.nearest(c.x, c.y, 4, 'tram');
        const way = n ? net.railWay(n.line, n.s) : 0;
        if (!way) count.single++;
        else {
          const [hx, hy] = net.heading({ line: n.line, s: n.s, dir: way });
          count[hx * Math.cos(c.th) + hy * Math.sin(c.th) > 0 ? 'right' : 'wrong']++;
        }
      }
      return { ...count, left: g.world.leftHand };
    });
    note(`${spot.name} (traffic keeps ${got.left ? 'left' : 'right'}): ${got.right} trams on the track of their side, ${got.wrong} on the other, ${got.single} on single track or at points`);
    await page.screenshot({ path: `${out}/${size}-trams-${spot.name}.png`, timeout: 90000 });
  }
}
