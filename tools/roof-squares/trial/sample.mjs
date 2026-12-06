// Trial, 6 December 2026: the roof under each house's middle in ESA's satellite picture (WorldCover 2021
// Sentinel-2 composite, 10 m, CC BY 4.0) for seven places' 1.5 km squares; buildings from the game's tiles.
// Writes <place>.json (the four bands of each house's pixel) for share.mjs. Run from an empty folder:
//   (cd <repo> && npm i --no-save geotiff@2.1.3 undici@6) && node <repo>/tools/roof-squares/trial/sample.mjs
// Squares that cross a whole degree of latitude or longitude read only the part in the first picture file
// (Altenmarkt: its northern half). See docs/roof-squares.md.
import fs from 'node:fs'; import { execFileSync } from 'node:child_process'; import { createRequire } from 'node:module';
import { ProxyAgent, setGlobalDispatcher } from 'undici'; if (process.env.HTTPS_PROXY) setGlobalDispatcher(new ProxyAgent(process.env.HTTPS_PROXY));
const { fromUrl } = await import('geotiff');
const req = createRequire(new URL('../../../package.json', import.meta.url));
const { VectorTile, classifyRings } = await import(req.resolve('@mapbox/vector-tile')); const Pbf = (await import(req.resolve('pbf'))).default;
const places = {Altenmarkt:[48.0006,12.5378],Luebeck:[53.8655,10.6866],Blasewitz:[51.0505,13.8040],Queens:[40.6900,-73.8580],Tokyo:[35.6460,139.6530],SaoPaulo:[-23.5890,-46.6340],MexicoCity:[19.3467,-99.1617]};
const z=14, n2=2**z;
const tile=(lat,lon)=>{const r=lat*Math.PI/180; return [Math.floor((lon+180)/360*n2), Math.floor((1-Math.log(Math.tan(r)+1/Math.cos(r))/Math.PI)/2*n2)];};
const fname=(lat,lon)=>{const a=Math.floor(lat), o=Math.floor(lon); return `${a>=0?'N':'S'}${String(Math.abs(a)).padStart(2,'0')}${o>=0?'E':'W'}${String(Math.abs(o)).padStart(3,'0')}`;};
for (const [name,[lat,lon]] of Object.entries(places)) {
  const dlat=750/111320, dlon=750/(111320*Math.cos(lat*Math.PI/180));
  const [x0,y0]=tile(lat+dlat,lon-dlon), [x1,y1]=tile(lat-dlat,lon+dlon);
  const pts=[];
  for (let x=x0;x<=x1;x++) for (let y=y0;y<=y1;y++) {
    const f=`tiles/${z}-${x}-${y}.pbf`;
    if (!fs.existsSync(f)) { fs.mkdirSync('tiles',{recursive:true}); execFileSync('curl',['-s','--compressed','-o',f,`https://tiles.openfreemap.org/planet/20261122_124456_pt/${z}/${x}/${y}.pbf`]); }
    const vt=new VectorTile(new Pbf(fs.readFileSync(f))); const L=vt.layers.building; if(!L) continue;
    const mpu = 40075016.7*Math.cos(lat*Math.PI/180)/n2/L.extent; // metres per tile unit
    for (let i=0;i<L.length;i++){ const ft=L.feature(i);
      for (const g of classifyRings(ft.loadGeometry())) { const r=g[0]; if(r.length<4) continue;
        let a=0,cx=0,cy=0; for(let k=0;k<r.length-1;k++){const c=r[k].x*r[k+1].y-r[k+1].x*r[k].y; a+=c; cx+=(r[k].x+r[k+1].x)*c; cy+=(r[k].y+r[k+1].y)*c;}
        if (Math.abs(a)<1e-9) continue; cx/=3*a; cy/=3*a; const area=Math.abs(a/2)*mpu*mpu;
        const lo=(x+cx/L.extent)/n2*360-180, la=Math.atan(Math.sinh(Math.PI*(1-2*(y+cy/L.extent)/n2)))*180/Math.PI;
        if (Math.abs(la-lat)>dlat||Math.abs(lo-lon)>dlon) continue;
        pts.push({la,lo,area,h:ft.properties.render_height??5});
      }}
  }
  const url=`https://esa-worldcover-s2.s3.eu-central-1.amazonaws.com/rgbnir/2021/${fname(lat,lon).slice(0,3)}/ESA_WorldCover_10m_2021_v200_${fname(lat,lon)}_S2RGBNIR.tif`;
  const img=await (await fromUrl(url)).getImage(); const [bx0,by0,bx1,by1]=img.getBoundingBox(); const W=img.getWidth(), H=img.getHeight();
  const px=lo=>Math.floor((lo-bx0)/(bx1-bx0)*W), py=la=>Math.floor((by1-la)/(by1-by0)*H);
  const wx0=px(lon-dlon), wy0=py(lat+dlat), wx1=px(lon+dlon)+1, wy1=py(lat-dlat)+1;
  const ras=await img.readRasters({window:[wx0,wy0,wx1,wy1]}); const ww=wx1-wx0;
  // bands: B02 blue, B03 green, B04 red, B08 nir (order as stored: check)
  const out={small:[],large:[]};
  for (const p of pts){ const i=(py(p.la)-wy0)*ww+(px(p.lo)-wx0); const v=[ras[0][i],ras[1][i],ras[2][i],ras[3][i]];
    if (p.area>=80 && p.area<250 && p.h<=15) out.small.push(v); else if (p.area>=600) out.large.push(v); }
  const med=(arr,k)=>{const s=arr.map(v=>v[k]).sort((a,b)=>a-b); return s[Math.floor(s.length/2)];};
  const show=a=>{ if(!a.length) return 'none'; const m=[0,1,2,3].map(k=>med(a,k)); return `${a.length} | medians b0..b3 ${m.join(' ')}`; };
  console.log(name, 'bands', img.getSamplesPerPixel(), '| houses (80-250 m², ≤15 m):', show(out.small), '| large (≥600 m²):', show(out.large));
  fs.writeFileSync(`${name}.json`, JSON.stringify(out));
}
