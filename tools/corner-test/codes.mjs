// node tools/corner-test/codes.mjs <picture.png> <version> [preview PR]
// The two codes the owner scans from the iPad, one for the lying and one for the standing phone, as one
// picture. The address carries ?v=<version>, which no phone has loaded before. Give the codes out only once
// that version's deployment has finished (see the handoff), or the old page is pinned to the address.
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const libDir = fileURLToPath(new URL('../../public/corner/lib/', import.meta.url));
const lib = fs.readFileSync(libDir + 'qrcode.js', 'utf8');
const version = process.argv[3];
if (!process.argv[2] || !/^\d+(?:\.\d+)?$/.test(version || '')) { console.error('usage: node tools/corner-test/codes.mjs <picture.png> <version> [preview PR]'); process.exit(1); }
const pr = process.argv[4] || (version === '11' ? '115' : '');
if (!/^[1-9]\d*$/.test(pr) || (version.startsWith('12') && pr === '115')) throw Error('Supply the separate preview PR number for V12');
const SITE = `https://yourplace3d.github.io/3dcity-games/preview/pr-${pr}/corner/?v=${version}`;
const codes = version === '12.2' ? [
  ['iPhone 16 · Gamepad', 'Flat · Camera on the left', SITE + '#phone-floor-case-100-30-15-0-4'],
  ['iPhone 18 · Eye tracking', 'Upright · Camera on the left', SITE + '#phone-back-case-100-30-15-0-4']
] : [['Flat phone · Gamepad', 'Steering and brakes', SITE + '#phone-floor-tab-100-30-15-0-4'], ['Standing phone · Map', 'Road ahead and menu', SITE + '#phone-back-tab-100-30-15-0-4']];
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 920, height: 560 }, deviceScaleFactor: 2 });
await p.setContent(`<body style="margin:0;background:#fff;font-family:Inter,Helvetica,Arial,sans-serif"><div style="display:flex;justify-content:space-around;padding:56px 40px 0">${codes.map((c, i) => `<div style="text-align:center"><div id="q${i}" style="width:328px;height:328px;margin:0 auto"></div><h2 style="margin:26px 0 6px;font-size:24px">${c[0]}</h2><p style="margin:0;color:#444;font-size:16px">${c[1]}</p></div>`).join('')}</div><p style="text-align:center;color:#666;font-size:14px;margin-top:34px">Version ${version}</p></body>`);
await p.addScriptTag({ content: lib });
await p.evaluate(codes => codes.forEach((c, i) => new QRCode(document.getElementById('q' + i), { text: c[2], width: 328, height: 328, correctLevel: QRCode.CorrectLevel.M })), codes);
await p.waitForTimeout(300);
await p.screenshot({ path: process.argv[2] });
// read them back, to be sure they say what they should
const jsqr = fs.readFileSync(libDir + 'jsQR.js', 'utf8');
await p.addScriptTag({ content: jsqr });
const read = await p.evaluate(() => [0, 1].map(i => { const im = document.querySelector('#q' + i + ' canvas'); const cx = im.getContext('2d'); const d = cx.getImageData(0, 0, im.width, im.height); const r = jsQR(d.data, im.width, im.height); return r && r.data; }));
console.log(read.map((r, i) => (r === codes[i][2] ? 'reads back right: ' : 'WRONG: ') + r).join('\n'));
await b.close();
