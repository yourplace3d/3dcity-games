// Run after npm run build. A fresh, throwaway browser with an ordinary chapter-11
// save must earn its first driver, including when the URL contains preview flags.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { preview } from 'vite';
import { fakeMap } from './stand-in-map.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const server = process.env.PLAY_URL ? null : await preview({ preview: { host: '127.0.0.1', port: 0 } });
const base = process.env.PLAY_URL || server.resolvedUrls.local[0];
const browser = await chromium.launch({
  executablePath: process.env.CHROME,
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
const page = await browser.newPage({
  viewport: {width: 613, height: 551}, hasTouch: true, locale: 'en-US', serviceWorkers: 'block',
});
page.setDefaultTimeout(120000);
const errors = [];
page.on('pageerror', e => errors.push(e.message));
if (server && !process.env.REAL_MAP) await fakeMap(page);
await page.route('**/*', r =>
  /supabase|analytics/i.test(r.request().url()) || !['GET','HEAD','OPTIONS'].includes(r.request().method())
    ? r.fulfill({ status: 503 }) : r.fallback());
await page.route('**/*.supabase.co/**', r => r.fulfill({ status: 503 }));
try {
  await page.addInitScript(() => {
    if (!/^https?:$/.test(location.protocol) || window !== window.top || localStorage.getItem('3da-story')) return;
    const now = Date.now(), today = new Date(now).toISOString().slice(0,10);
    const town = {lat:49.45379, lon:11.07449};
    const set = (key, value) => localStorage.setItem('3da-'+key, JSON.stringify(value));
    localStorage.setItem('3da-mode','jobs');
    localStorage.setItem('drive-it-3d', JSON.stringify({cash:8123,delivered:64}));
    for (const key of ['coached','route','pointsnote','rentnotes']) set(key,1);
    set('reno',{stage:'done'});
    set('banklesson',{v:1,stage:'done',rent:true});
    set('homes',{v:1,paidDay:today, homes:[{id:'my-flat', ...town, kind:'flat', paid:1800,
      street:'', place:'Nuremberg', at:now-864000000}]});
    set('events',{v:1,open:[],last:today,first:'before',settled:1,renovated:{},disputed:{},moved:{},lower:{},glad:[]});
    set('garage',{v:2,next:2,owned:[{...town,at:now,paid:today}],
      cars:[{id:1,kind:'sedan',colour:'#fcc41b',...town,at:now}],done:0,shown:[]});
    set('story',{v:2,open:11,opened:today,first:today,last:today,said:['regulars','find-car'],
      done:Object.fromEntries(Array.from({length:10},(_,i)=>[i+1,{day:today}]))});
  });
  const visit = async flags => {
    await page.goto(base+'?try=classic,'+flags+'nochristmas#49.45379,11.07449');
    console.log('build', await page.locator('script[type=module][src]').first().getAttribute('src'));
    await page.waitForFunction(()=>window.game?.world && document.body.dataset.screen==='play' ||
      document.querySelector('#btn-anyway')?.offsetParent);
    if(await page.locator('#btn-anyway').isVisible()) await page.tap('#btn-anyway');
    await page.waitForFunction(()=>window.game?.world && document.body.dataset.screen==='play');
    await page.evaluate(()=>{ game.render=false; });
    await page.waitForFunction(()=>game.landed);
  };
  await visit('team,radio,');
  assert.deepEqual(await page.evaluate(()=>[game.cash,garage.drivers().hired,
    !!window.company, !!localStorage.teamTrial]),[8123,0,false,false]);
  assert.ok(await page.locator('#team-hud').isHidden());
  assert.equal(await page.locator('#radio-bar .mix').count(),1,'built-in 3DA Radio');
  await page.touchscreen.tap(309,210);
  await page.tap('#btn-action');
  await page.waitForFunction(()=>!!game.car);
  const accept = async kind => {
    await page.waitForSelector('#street[data-call="'+kind+'"]');
    await page.tap('#call-take');
    await page.waitForSelector('#mission[data-contact="'+kind+'"]');
    await page.tap('#btn-mission-yes');
  };
  await accept('tenant');
  const tenant = await page.evaluate(()=>game.order.fare.passenger);
  console.log('passenger',tenant);
  for(const key of ['pick','drop']){
    await page.evaluate(key=>{
      const at=game.order[key], [x,y]=game.world.proj.toLocal(at.lon,at.lat);
      Object.assign(game.car,{x,y,vx:0,vy:0});
    },key);
    await page.waitForFunction(k=>k==='pick'?game.job?.order==='ride':!game.order,key);
  }
  await accept('driver');
  await page.waitForSelector('#team-call',{timeout:20000});
  assert.equal(await page.evaluate(()=>garage.drivers().hires[0]?.name),tenant);
  await page.tap('#team-call');
  await page.waitForSelector('.team-relay');
  await page.waitForSelector('.team-wedding');
  await page.tap('.team-relay');
  await page.waitForFunction(()=>!!game.teamTarget);
  await page.tap('.team-end');
  await page.waitForFunction(()=>!game.teamTarget);
  console.log('hired and started relay');
  await page.goto('about:blank');
  await visit('');
  await page.waitForSelector('#team-call');
  assert.ok((await page.locator('#team-call').innerText()).includes(tenant));
  await page.tap('#team-call');
  await page.waitForSelector('.team-map');
  assert.deepEqual(errors,[]);
  console.log('Driver persisted, lift picker available, preview flags inactive.');
} catch (e) {
  console.error(errors, await page.evaluate(()=>document.body.innerText.slice(0,680)).catch(()=>null));
  throw e;
} finally {
  await browser.close();
  if (server) await server.close();
}
