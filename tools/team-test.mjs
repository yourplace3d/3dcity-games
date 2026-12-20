// Accelerate simulation frames for the employee. Move only the player's car to the stops.
// Run with CHROME=/usr/bin/chromium node tools/team-test.mjs. REAL_MAP=1 uses Nuremberg tiles.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { createServer } from 'vite';
import { fakeMap } from './stand-in-map.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
process.env.VITE_PREVIEW = 'pr-local';
const server = await createServer({ server: { host: '127.0.0.1', port: 0, hmr: false, watch: null }, logLevel: 'error' });
await server.listen();
const browser = await chromium.launch({
  executablePath: process.env.CHROME,
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
const page = await browser.newPage({
  viewport: { width: 613, height: 551 }, hasTouch: true, locale: process.env.LOCALE || 'en-US',
});
const errors = [];
page.on('pageerror', e => { errors.push(e.message); console.error(e.message); });
page.setDefaultTimeout(150000);
const real = !!process.env.REAL_MAP;
if (!real) await fakeMap(page);
await page.route('**/*', r => /supabase|analytics/.test(r.request().url()) || !['GET','HEAD','OPTIONS'].includes(r.request().method())
  ? r.fulfill({ status: 503 }) : r.fallback());
const shot = async name => {
  if (!process.env.SHOTS) return;
  await page.evaluate(() => { game.render = true; game.watch(1/60); game.render = false; });
  await page.screenshot({path: process.env.SHOTS + '/' + name + '.png'});
};
try {
  const url = process.env.PREVIEW_URL || server.resolvedUrls.local[0] + '?try=team,nochristmas,radio,rooftrial,nosnow#49.45379,11.07449';
  const visit = async () => {
    await page.goto(url);
    console.log('build',await page.evaluate(()=>document.querySelector('script[type=module][src]')?.src));
    await page.waitForFunction(() => window.game?.world && document.body.dataset.screen === 'play' ||
      document.querySelector('#btn-anyway')?.offsetParent);
    if (await page.locator('#btn-anyway').isVisible()) await page.tap('#btn-anyway');
    await page.waitForFunction(() => window.game?.world && document.body.dataset.screen === 'play');
    await page.evaluate(() => { game.render = false; });
    await page.waitForFunction(() => game.landed);
    assert.ok(await page.evaluate(() => localStorage.teamTrial));
    console.log('visit', await page.evaluate(() => [game.cash, garage.drivers().hired, company.book.trips]));
  };
  await visit();
  const wait = s => page.waitForSelector(s, { timeout: 18000 });
  const scene = () => page.evaluate(() => {
    const t = company.team.drive.active, crewCar = crew.onRoad()[0];
    return {phase:t?.trip.phase, clock:game.clock, name:crewCar?.name, task:t?.trip.task,
      x:crewCar?.x, y:crewCar?.y, target:game.teamTarget, cash:game.cash, pos:game.pos(),
      menu:document.querySelector('#team-hud').innerText, ledger:company.contacts.history.people[0] };
  });
  const frames = async until => {
    const result = await page.evaluate(until => {
      // A regular animation frame can finish the job immediately after the player stops.
      const t = company.team.drive.active ?? window.lastDispatch;
      if (!t) throw new Error('no dispatch');
      const first = game.clock;
      const keys = {moveX:0,moveY:0, steer:0, throttle:0, brake:false, handbrake:false};
      let maxJump = 0;
      let pos = [t.partner.x,t.partner.y];
      for (let i=0;i<7250;i++) {
        if (game.held || !company.team.drive.active || t.trip.phase === until) break;
        // A player can steer back into the ring when traffic nudges a parked car.
        // Leave the car alone after the wedding guests have stepped out.
        if (game.car && !t.trip.guestsDelivered && game.teamTarget &&
            Math.hypot(game.car.x-game.teamTarget.x,game.car.y-game.teamTarget.y)>7) {
          Object.assign(game.car,{...game.teamTarget,vx:0,vy:0});
        }
        game.update(.05,keys);
        maxJump = Math.max(maxJump,Math.hypot(pos[0]-t.partner.x,pos[1]-t.partner.y));
        pos = [t.partner.x,t.partner.y];
      }
      return [t.trip.phase, game.clock - first, maxJump];
    },until);
    console.log('employee',result);
    assert.equal(result[0],until);
    assert.ok(result[2] <= .56,'crew car stayed on a continuous path');
  };
  await wait('#team-call');
  const first = await scene();
  console.log(first.name,first.menu);
  assert.ok(first.menu.includes(first.name));
  await page.touchscreen.tap(309,210);
  await page.tap('#team-call');
  await wait('.team-lift');
  await shot('phone');
  await page.tap('.team-lift');
  await frames('board');
  await wait('#team-board');
  await shot('curb');
  await page.tap('#team-board');
  await wait('#btn-radio');
  assert.equal(await page.evaluate(()=>game.passengerIn?.driver),'staff');
  assert.equal(await page.locator('#btn-radio').innerText(),'FM');
  assert.equal(await page.locator('#radio-bar .mix').count(),0,'original stream tuner');
  assert.equal(await page.locator('#radio-bar .next').count(),1);
  await shot('ride');
  await frames('done');
  const post = await scene();
  assert.equal(post.ledger.lifts,1);
  assert.equal(post.cash,first.cash);
  assert.equal(await page.evaluate(()=>game.passengerIn),null);
  await page.evaluate(()=>{
    const [x,y]=game.pos();
    game.seat(game.place('sedan',x,y,0));
  });
  await page.waitForFunction(()=>document.querySelector('#team-call')&&!document.body.classList.contains('team-lift'));
  const advance = async () => {
    await page.evaluate(()=>{
      window.lastDispatch = company.team.drive.active;
      const {x,y}=game.teamTarget;
      Object.assign(game.car,{x,y,vx:0,vy:0});
    });
  };
  for (const [task,bonus] of [['relay',120],['wedding',180]]) {
    await page.tap('#team-call');
    await wait('.team-'+task);
    if (task==='relay') await shot('jobs');
    await page.tap('.team-'+task);
    assert.equal((await scene()).task,task);
    const [position,drop,leavesArea] = await page.evaluate(()=>{
      const point = company.team.drive.active.drop.point;
      return [game.pos(),point,!!game.world.needsRecentre(...point)];
    });
    console.log(task, position, drop);
    if (real) assert.equal(leavesArea,false,'keep the Nuremberg crew nearby after this job');
    const cash = (await scene()).cash;
    await advance();
    await frames('finish');
    await advance();
    await frames('done');
    assert.equal((await scene()).cash,cash+bonus);
  }
  await page.tap('#team-call');
  await page.tap('.team-relay');
  await page.tap('.team-end');
  assert.equal((await scene()).phase,undefined);
  await page.goto('about:blank');
  await visit();
  const {ledger} = await scene();
  assert.deepEqual([ledger.lifts,ledger.relays,ledger.weddings],[1,1,1]);
  await page.tap('#btn-menu');
  await page.tap('.biz-open');
  await wait('#business .crew-face');
  await page.locator('#business .team-locate').first().tap();
  await wait('.team-tag.marked');
  assert.deepEqual(errors,[]);
  console.log('Lift, FM control, relay, wedding, cancel, reload and locate passed');
} catch (e) {
  console.error(await page.evaluate(()=>[document.body.innerText.slice(0,800), window.game?.pos(),
    window.game?.teamTarget,window.crew?.onRoad(),window.company?.team.drive.active?.trip]));
  await shot('error');
  throw e;
} finally {
  await browser.close();
  await server.close();
}
