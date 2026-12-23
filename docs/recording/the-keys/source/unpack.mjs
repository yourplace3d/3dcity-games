import {BufferGeometry,Float32BufferAttribute} from 'three';
export function unpack(buf){
 const data=new DataView(buf), n=data.getUint16(0,true), pts=data.getUint16(2,true);
 const start=4+5*n, faces=start+6*pts, count=(buf.byteLength-faces)/8;
 if(!Number.isInteger(count)||count<=0||count>4000)throw Error('Invalid mesh');
 const g=new BufferGeometry(),pos=new Float32Array(count*9),colors=new Float32Array(count*9),surf=new Float32Array(count*6);
 for(let t=0;t<count;t++){
   const off=faces+t*8,c=data.getUint16(off,true);
   if(c>=n)throw Error('Bad colour');
   for(let j=0;j<3;j++){
    const p=data.getUint16(off+2+2*j,true),v=3*t+j;
    if(p>=pts)throw Error('Bad vertex');
    for(let i=0;i<3;i++){pos[3*v+i]=data.getInt16(start+p*6+2*i,true)/1000;colors[3*v+i]=data.getUint8(4+c*5+i)/255}
    for(let i=0;i<2;i++)surf[2*v+i]=data.getUint8(7+c*5+i)/255;
   }
 }
 g.setAttribute('position',new Float32BufferAttribute(pos,3));
 g.setAttribute('color',new Float32BufferAttribute(colors,3));
 g.setAttribute('aSurf',new Float32BufferAttribute(surf,2));
 g.computeVertexNormals();g.computeBoundingSphere();return g
}
