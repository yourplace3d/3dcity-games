// Trial, 6 December 2026: Rostock's centre (the owner's Apple Maps screenshot): every building's middle in
// ESA's satellite picture. Writes rostock.json for draw.py. Run from an empty folder, as sample.mjs.
// Rostock: houses from the map tiles, their roof pixel from ESA's 2021 satellite picture, grouped in 200 m squares.
import fs from 'node:fs'; import { execFileSync } from 'node:child_process'; import { createRequire } from 'node:module';
import { ProxyAgent, setGlobalDispatcher } from 'undici'; if (process.env.HTTPS_PROXY) setGlobalDispatcher(new ProxyAgent(process.env.HTTPS_PROXY));
const { fromUrl } = await import('geotiff');
const req = createRequire(new URL('../../../package.json', import.meta.url));
const { VectorTile, classifyRings } = await import(req.resolve('@mapbox/vector-tile')); const Pbf = (await import(req.resolve('pbf'))).default;
const [W,E,Sth,N] = [12.085, 12.165, 54.071, 54.100]; const lat0=(Sth+N)/2;
const z=14, n2=2**z, mx=111320*Math.cos(lat0*Math.PI/180), my=111320;
const tx=lon=>Math.floor((lon+180)/360*n2), ty=lat=>{const r=lat*Math.PI/180; return Math.floor((1-Math.log(Math.tan(r)+1/Math.cos(r))/Math.PI)/2*n2);};
const img=await (await fromUrl('https://esa-worldcover-s2.s3.eu-central-1.amazonaws.com/rgbnir/2021/N54/ESA_WorldCover_10m_2021_v200_N54E012_S2RGBNIR.tif')).getImage();
const [bx0,by0,bx1,by1]=img.getBoundingBox(); const IW=img.getWidth(), IH=img.getHeight();
const px=lo=>Math.floor((lo-bx0)/(bx1-bx0)*IW), py=la=>Math.floor((by1-la)/(by1-by0)*IH);
const win=[px(W),py(N),px(E)+1,py(Sth)+1]; const ras=await img.readRasters({window:win}); const ww=win[2]-win[0];
const sat=(la,lo)=>{const i=(py(la)-win[1])*ww+(px(lo)-win[0]); return [ras[0][i],ras[1][i],ras[2][i],ras[3][i]];};
const blds=[];
for (let x=tx(W); x<=tx(E); x++) for (let y=ty(N); y<=ty(Sth); y++) {
  const f=`tiles/${z}-${x}-${y}.pbf`;
  if (!fs.existsSync(f)) { fs.mkdirSync('tiles',{recursive:true}); execFileSync('curl',['-s','--compressed','-o',f,`https://tiles.openfreemap.org/planet/20261122_124456_pt/${z}/${x}/${y}.pbf`]); }
  const L=new VectorTile(new Pbf(fs.readFileSync(f))).layers.building; if(!L) continue;
  for (let i=0;i<L.length;i++){ const ft=L.feature(i);
    for (const g of classifyRings(ft.loadGeometry())) {
      const ring=g[0].map(p=>{const lo=(x+p.x/L.extent)/n2*360-180, la=Math.atan(Math.sinh(Math.PI*(1-2*(y+p.y/L.extent)/n2)))*180/Math.PI; return [(lo-W)*mx,(N-la)*my];});
      let a=0,cx=0,cy=0; for(let k=0;k<ring.length-1;k++){const c=ring[k][0]*ring[k+1][1]-ring[k+1][0]*ring[k][1]; a+=c; cx+=(ring[k][0]+ring[k+1][0])*c; cy+=(ring[k][1]+ring[k+1][1])*c;}
      if (Math.abs(a)<1e-6) continue; cx/=3*a; cy/=3*a; const area=Math.abs(a/2);
      const lo=W+cx/mx, la=N-cy/my; if (lo<W||lo>E||la<Sth||la>N) continue; if (tx(lo)!==x||ty(la)!==y) continue;
      blds.push({ring:ring.map(p=>[Math.round(p[0]*10)/10,Math.round(p[1]*10)/10]),cx,cy,area,h:ft.properties.render_height??5,sat:sat(la,lo)});
    }}
}
fs.writeFileSync('rostock.json', JSON.stringify({w:(E-W)*mx,h:(N-Sth)*my,blds}));
console.log(blds.length,'buildings', Math.round((E-W)*mx),'x',Math.round((N-Sth)*my),'m');
