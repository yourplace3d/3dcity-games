// Of the houses that get a red tiled roof (`LocalColours.house`), how many are probably no plain house: in
// industrial, commercial, retail, school, hospital, railway or garage land, raised (a base above 0.5 m), long and thin
// (smallest rectangle over 3:1, a row of garages), or with a shop or service inside. On real tiles, through the game's
// own modules on a vite dev server (the part in the page: roof-misfits-page.js). From the repository:
//   node tools/roof-misfits.mjs AltenmarktAlz=48.0006,12.5378 Blasewitz=51.0505,13.8040 BadToelz=47.7606,11.5574
// 5 December 2026: 6 %, 12 % and 6 % of the red roofs in these three.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { createServer } from 'vite';
const { chromium } = createRequire(import.meta.url)('playwright');
const places = Object.fromEntries(process.argv.slice(2).map((s) => { const [n, at] = s.split('='); return [n, at.split(',').map(Number)]; }));
if (!Object.keys(places).length) {
  console.log('Give places as Name=lat,lon');
  process.exit(1);
}
const server = await createServer({ server: { host: '127.0.0.1', port: 0 }, logLevel: 'error' });
await server.listen();
const base = server.resolvedUrls.local[0].replace(/\/$/, '');
const browser = await chromium.launch({ ...(process.env.HTTPS_PROXY ? { proxy: { server: process.env.HTTPS_PROXY, bypass: '127.0.0.1,localhost' } } : {}) });
try {
  const page = await browser.newPage();
  await page.goto(`${base}/package.json`);
  const body = readFileSync(new URL('./roof-misfits-page.js', import.meta.url), 'utf8').replaceAll("import('/src", `import('${base}/src`).replace('__PLACES__', JSON.stringify(places));
  console.log(await page.evaluate(`(async () => { ${body} })()`));
} finally {
  await browser.close();
  await server.close();
}
