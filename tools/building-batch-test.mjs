// Fixed, settled samples complement the timed worker replay. The camera, car,
// route and map stay the same. Never infer device FPS from software rendering.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { createServer } from 'vite';

process.env.VITE_PREVIEW = 'pr-test';
const server = await createServer({
  server: { host: '127.0.0.1', port: 0, hmr: false }, logLevel: 'error',
  plugins: [{ name: 'blank-page', configureServer(s) {
    s.middlewares.use('/probe.html', (_, res) => {
      res.setHeader('content-type', 'text/html');
      res.end('<!doctype html><body style="margin:0"></body>');
    });
  } }],
});
await server.listen();
let browser;
try {
  browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined,
    ...(process.env.HTTPS_PROXY ? { proxy: { server: process.env.HTTPS_PROXY, bypass: '127.0.0.1,localhost' } } : {}) });
  const page = await browser.newPage({ viewport: {width:1130,height:698} });
  await page.route('**/*.supabase.co/**', r => r.abort());
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => {
    if (/Shader Error|VALIDATE_STATUS|GL_INVALID|CONTEXT_LOST/i.test(m.text())) errors.push(m.text());
  });
  async function sample(site,compact) {
    await page.goto(server.resolvedUrls.local[0]+'probe.html?try=nosnow,noworker'+(compact?',batchtrial':''));
    return page.evaluate(async site => {
      const { Game } = await import('/src/game/game.ts');
      const { Car } = await import('/src/game/cars.ts');
      const { makeProjector } = await import('/src/geo/projection.ts');
      const { routes,drivePath,geometryBytes,driveMs } = await import('/src/benchmark/metrics.ts');
      const route = routes[site], path = drivePath(route.points);
      const canvas = document.createElement('canvas');
      Object.assign(canvas.style,{width:'100vw',height:'100vh'});
      document.body.replaceChildren(canvas);
      const game = new Game(canvas,true);
      const start = path(0);
      await game.start(makeProjector(route.centre).toLngLat(start.x,start.y));
      const world = game.world, detail = world.detail;
      for (const parked of game.cars) game.scene.remove(parked.mesh);
      game.me.mesh.visible = false;
      const car = new Car('sedan','#ffba19');
      game.scene.add(car.mesh);
      game.seat(car);
      let shot;
      game.director = () => shot;
      const rows = [], pictures = [];
      for (let ms=0;ms<=driveMs;ms+=4000) {
        const {x,y,th} = path(ms);
        Object.assign(car,{x,y,th});
        car.place(world);
        shot = { x,y,h:100.5,yaw:Math.PI/2,tilt:0 };
        const timeout = performance.now()+10000;
        do {
          world.updateGraphics(x,y,shot.h,shot.h,900,0,1,false);
          if (!detail.pending) break;
          if (performance.now()>timeout) throw new Error('Roofs failed to settle');
          await new Promise(resolve=>setTimeout(resolve,0));
        } while (true);
        game.watch(0);
        const {calls,triangles} = game.drawn();
        rows.push({ms,calls,triangles,bytes:geometryBytes(game.scene),jobs:detail.details});
        if (ms===8000 || ms===driveMs) pictures.push(canvas.toDataURL());
      }
      world.dispose();
      game.renderer.dispose();
      game.renderer.forceContextLoss();
      return { rows,pictures,place:route.place };
    },site);
  }
  for (const i of [0,1]) {
    const current = await sample(i,false), compact = await sample(i,true);
    for (const result of [current,compact]) {
      const mean = result.rows.reduce((sum,r)=>sum+r.calls,0)/result.rows.length;
      console.log(result.place, result===current?'Current':'Compact', mean.toFixed(1), result.rows.at(-1));
    }
    assert.deepEqual(current.rows.map(r=>r.jobs),compact.rows.map(r=>r.jobs));
    assert.ok(compact.rows.every((r,i)=>r.calls<current.rows[i].calls && r.bytes<current.rows[i].bytes));
    for (let k=0;k<current.pictures.length;k++) {
      const difference = await page.evaluate(async urls => {
        const [a,b] = await Promise.all(urls.map(async url => {
          const image = new Image();
          image.src = url;
          await image.decode();
          const canvas = document.createElement('canvas');
          canvas.width = image.width;
          canvas.height = image.height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(image,0,0);
          return ctx.getImageData(0,0,canvas.width,canvas.height).data;
        }));
        let changed = 0;
        for (let j=0;j<a.length;j+=4) {
          if (Math.max(Math.abs(a[j]-b[j]),Math.abs(a[j+1]-b[j+1]),Math.abs(a[j+2]-b[j+2]))>10) changed++;
        }
        return changed/(a.length/4);
      },[current.pictures[k],compact.pictures[k]]);
      console.log('Fraction changing by >10 in any RGB channel',difference);
      assert.ok(difference<0.0005,'unexpected visual change');
    }
  }
  assert.deepEqual(errors,[]);
} finally { await browser?.close(); await server.close(); }
