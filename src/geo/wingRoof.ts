import type { Polygon, Pt } from './polygon';

export type Wings = { footprint: Polygon; pitch: number };

function distance(x: number, y: number, a: Pt, b: Pt) {
  const u = b[0]-a[0], v = b[1]-a[1];
  const t = Math.max(0, Math.min(1, ((x-a[0])*u+(y-a[1])*v)/(u*u+v*v || 1)));
  const dx = x-a[0]-t*u, dy = y-a[1]-t*v;
  return Math.sqrt(dx*dx+dy*dy);
}

export function wingRise(w: Wings, max: number, x: number, y: number) {
  let z = max;
  for (const ring of [w.footprint.outer,...w.footprint.holes]) {
    ring.forEach((a,i)=>{ z = Math.min(z,w.pitch*distance(x,y,a,ring[(i+1)%ring.length])); });
  }
  return z;
}

type Plane = [number,number,number];
type Bary = [number,number,number];
const at = (p: Plane, v: Bary) => p[0]*v[0]+p[1]*v[1]+p[2]*v[2];
function clip(poly: Bary[], p: Plane, q: Plane) {
  const out: Bary[] = [];
  let a = poly[poly.length-1], da = at(p,a)-at(q,a);
  for (const b of poly) {
    const db = at(p,b)-at(q,b);
    if ((da>0)!==(db>0)) {
      const t = da/(da-db);
      out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]);
    }
    if (db<=0) out.push(b);
    a=b; da=db;
  }
  return out;
}

export function wingMesh(w: Wings, max: number, xy: number[], base: number[]) {
  const rise = new Array<number>(xy.length/2).fill(max);
  const fields: number[][] = [rise.slice()];
  const points = new Map<string,number>();
  const key = (x:number,y:number) => Math.round(x*1e6)+','+Math.round(y*1e6);
  for (let i=0;i<rise.length;i++) points.set(key(xy[2*i],xy[2*i+1]),i);
  for (const ring of [w.footprint.outer,...w.footprint.holes]) {
    ring.forEach((a,i)=>{
      const b=ring[(i+1)%ring.length];
      const field=rise.map((_,j)=>w.pitch*distance(xy[2*j],xy[2*j+1],a,b));
      fields.push(field);
      for(let j=0;j<rise.length;j++)rise[j]=Math.min(rise[j],field[j]);
    });
  }
  const tris:number[]=[];
  for(let k=0;k<base.length;k+=3){
    const a=base[k], b=base[k+1], c=base[k+2];
    const planes:Plane[]=[];
    for (const field of fields) {
      const p:Plane=[field[a],field[b],field[c]];
      if(planes.some(q=>q[0]<=p[0]&&q[1]<=p[1]&&q[2]<=p[2]))continue;
      for(let i=planes.length-1;i>=0;i--){
        const q=planes[i];
        if(p[0]<=q[0]&&p[1]<=q[1]&&p[2]<=q[2])planes.splice(i,1);
      }
      planes.push(p);
    }
    for (const p of planes) {
      let face:Bary[]=[[1,0,0],[0,1,0],[0,0,1]];
      for (const q of planes) {
        if(p!==q)face=clip(face,p,q);
        if(face.length<3)break;
      }
      if(face.length<3)continue;
      const ids=face.map(v=>{
        const x=xy[2*a]*v[0]+xy[2*b]*v[1]+xy[2*c]*v[2];
        const y=xy[2*a+1]*v[0]+xy[2*b+1]*v[1]+xy[2*c+1]*v[2];
        const name=key(x,y), known=points.get(name);
        if(known!==undefined)return known;
        points.set(name,rise.length);
        xy.push(x,y);
        return rise.push(at(p,v))-1;
      });
      for(let i=2;i<ids.length;i++){
        const u=ids[0],v=ids[i-1],z=ids[i];
        if(u!==v&&v!==z&&z!==u)tris.push(u,v,z);
      }
    }
  }
  return {tris,rise};
}
