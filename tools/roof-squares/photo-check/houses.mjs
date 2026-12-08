// The houses of each place with their roofs with and without the roof squares, through the game's modules on a
// vite dev server (houses-page.js).
//   node houses.mjs <repo> <out.json> Name=lat,lon ...
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
const [REPO, OUT, ...args] = process.argv.slice(2);
const req = createRequire(`${REPO}/package.json`);
const { createServer } = await import(pathToFileURL(req.resolve('vite')).href);
const { chromium } = req('playwright');
const places = Object.fromEntries(args.map((s) => { const [n, at] = s.split('='); return [n, at.split(',').map(Number)]; }));
const server = await createServer({ root: REPO, server: { host: '127.0.0.1', port: 0 }, logLevel: 'error' });
await server.listen();
const base = server.resolvedUrls.local[0].replace(/\/$/, '');
const browser = await chromium.launch({ ...(process.env.HTTPS_PROXY ? { proxy: { server: process.env.HTTPS_PROXY, bypass: '127.0.0.1,localhost' } } : {}) });
try {
  const page = await browser.newPage();
  page.setDefaultTimeout(600000);
  await page.goto(`${base}/package.json`);
  const body = readFileSync(new URL('./houses-page.js', import.meta.url), 'utf8').replaceAll("import('/src", `import('${base}/src`).replace('__PLACES__', JSON.stringify(places));
  const json = await page.evaluate(`(async () => { ${body} })()`);
  writeFileSync(OUT, json);
  const got = JSON.parse(json);
  for (const [n, p] of Object.entries(got)) console.log(n, 'buildings', p.buildings, 'houses', p.houses.length, 'roofs', p.roofs, 'after', JSON.stringify(p.countsAfter));
} finally {
  await browser.close();
  await server.close();
}
