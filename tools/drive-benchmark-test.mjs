// Run on a preview build with Playwright available. This takes two real 24 s
// drives. Software WebGL timings say nothing about a particular phone or iPad.
import assert from 'node:assert/strict';
import { readFile, mkdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
const { chromium, webkit } = createRequire(import.meta.url)('playwright');
import { preview } from 'vite';

const wk = !!process.env.WEBKIT;
const shots = process.env.SHOTS;
if (shots) await mkdir(shots,{recursive:true});
const server = process.env.TEST_URL ? null : await preview({
  build: {outDir: process.env.BUILD_DIR || 'dist/pr119'},
  preview: { host:'127.0.0.1',port:0 }, logLevel:'error',
});
const trial = process.env.VEHICLES;
const url = process.env.TEST_URL || server.resolvedUrls.local[0]+'benchmark.html'+(trial ? '?test='+trial : '');
let browser;
try {
  browser = await (wk ? webkit : chromium).launch({
    ...(!wk ? {executablePath:process.env.CHROME_PATH, args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']} : {executablePath:webkit.executablePath()}),
    ...(process.env.HTTPS_PROXY ? { proxy:{server:process.env.HTTPS_PROXY,bypass:'127.0.0.1,localhost'} } : {}),
  });
  const page = await browser.newPage({ viewport:wk ? {width:820,height:1180}:{width:1180,height:820},hasTouch:true });
  const errors = [], starts = [];
  page.on('pageerror',e=>{errors.push(e.message); console.log('error',e.message)});
  page.on('console',m=>{ if (m.type()==='error') console.log(m.text().slice(0,200)); });
  page.on('framenavigated', f=>{ if (f.parentFrame()) {starts.push(f.url()); console.log(f.url());} });
  await page.route('**/*.supabase.co/**', r=>{errors.push('online request');return r.abort()});
  await page.addInitScript(()=>{
    Object.defineProperty(navigator,'share',{value:async data=>{window.shared=data.text;}});
    Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{
      if(window.deny) throw new Error('Clipboard disabled');
      window.copied=text;
    }}});
  });
  const snap = async name=>{if(shots) await page.screenshot({path:shots+'/'+name+'.png'})};
  await page.goto(url);
  if(wk || process.env.TOKYO) await page.tap('.tokyo');
  await snap('ready');
  await page.tap('#start');
  await page.waitForFunction(()=>document.querySelector('#phase').textContent.startsWith('Driving') || document.querySelector('#trial').hidden, null, {timeout:140000});
  if(await page.isVisible('#trial')) await snap('drive');
  await page.waitForSelector('#trial',{state:'hidden',timeout:195000});
  assert.ok(await page.isVisible('#results'),await page.textContent('#notice'));
  await snap('results');
  await page.tap('#more');
  await snap('expanded');
  await page.fill('#device','Test tablet');
  await page.tap('#share');
  await page.tap('#copy');
  const text=await page.inputValue('#text');
  console.log(text);
  assert.equal(await page.evaluate(()=>window.shared),text);
  assert.equal(await page.evaluate(()=>window.copied),text);
  assert.ok(text.includes(wk || process.env.TOKYO?'Setagaya':'Zehlendorf') && text.includes('Test tablet'));
  assert.doesNotMatch(text,/NaN|Infinity|undefined/);
  const passes = await page.evaluate(()=>JSON.parse(localStorage.getItem(new URLSearchParams(location.search).has('test') ? '3da-vehicle-v2-'+new URLSearchParams(location.search).get('test') : '3da-drive-test-v1')).passes);
  for (const p of passes) {
    assert.ok(p.firstMs>=p.loadMs && p.loadMs>0 && p.drive.ms>=24000 && p.descent.ms>=4500);
    assert.ok(p.initial>0 && p.final>0 && p.triangles>0 && p.drive.fps>0);
    assert.ok([1024,2048].includes(p.shadow) && p.minScale>0 && p.meanScale<=1.001);
  }
  if (trial) {
    for (const p of passes) {
      assert.equal(p.fleet.vehicles,17);
      assert.ok(p.fleet.zoomWorst > 0 && p.fleet.zoomWorst <= p.drive.worst);
      assert.ok(p.fleet.peakBytes >= p.final && p.fleet.peakCalls >= p.calls);
    }
    assert.ok(passes[0].fleet.seconds[3] > 0);
    assert.ok(passes[1].fleet.seconds.slice(0,3).some(s => s > 0));
    assert.equal(passes[1].fleet.seconds[3],0);
    assert.ok(starts[1].includes('standard') && starts[2].includes('try='+trial));
  } else assert.equal(passes[0].jobs,0);
  assert.ok(passes[1].jobs>0);
  assert.equal(starts.length,3);
  if (!trial) assert.ok(starts[1].includes('classic')&&!starts[2].includes('classic'));
  const [file]=await Promise.all([page.waitForEvent('download'),page.tap('#save')]);
  assert.equal(await readFile(await file.path(),'utf8'),text);
  await page.reload();
  await page.tap('#previous');
  assert.equal(await page.inputValue('#text'), text.replace('Device: Test tablet\n',''));
  await page.evaluate(()=>{window.deny=true});
  await page.tap('#copy');
  assert.ok(await page.isVisible('#text'));
  await page.tap('#back');
  assert.equal(await page.textContent('#order'),'Optimized → Original');
  await page.tap('#start');
  await page.tap('#stop');
  assert.equal(await page.locator('iframe').count(),0);
  assert.match(await page.textContent('#notice'),/stopped/);
  await page.tap('#start');
  await page.waitForFunction(()=>document.querySelector('#stage').textContent.includes('Optimized'));
  await page.setViewportSize({width:375,height:812});
  await page.waitForSelector('#trial',{state:'hidden'});
  assert.match(await page.textContent('#notice'),/size/);
  await snap('phone');
  await page.tap('#previous');
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await snap('phone-results');
  assert.deepEqual(errors,[]);
  console.log('OK');
} finally { await browser?.close(); await server?.close(); }
