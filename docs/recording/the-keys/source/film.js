import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {unpack} from './unpack.mjs'
let seed=72;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),pi=Math.PI,cl=x=>Math.min(1,Math.max(0,x)),ease=x=>cl(x)**2*(3-2*cl(x))
function canvas(w,h){let c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d')}
const W=1280,H=720,o=canvas(W,H),r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setSize(W,H);r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap
const V=(...a)=>new T.Vector3(...a),cam=new T.PerspectiveCamera(36,W/H,.01,130)
function studio(size){
let s=new T.Scene();s.background=new T.Color(0xffdead);let l=new T.DirectionalLight(0xffdda6,2.7);l.position.set(6,7,-4);l.castShadow=true;Object.assign(l.shadow.camera,{left:-size,right:size,bottom:-size,top:size,far:48});l.shadow.mapSize.set(1536,1536);l.shadow.bias=-.00015;l.shadow.normalBias=.003;s.add(l,new T.HemisphereLight(0xd9ecff,0xd1a28e,1.63));return s}
let desk=studio(4),yard=studio(9)
function mesh(s,g,c,x,y,z){let a=new T.Mesh(g,c.isMaterial?c:new T.MeshStandardMaterial(c.isTexture?{map:c}:{color:c}));a.position.set(x,y,z);a.castShadow=a.receiveShadow=true;s.add(a);return a}
function box(s,x,y,z,a,b,d,c,k=0){return mesh(s,k?new RoundedBoxGeometry(a,b,d,2,k):new T.BoxGeometry(a,b,d),c,x,y,z)}
function tx(w,h,c,f){let a=canvas(w,h);a.fillStyle=c;a.fillRect(0,0,w,h);f(a);let m=new T.CanvasTexture(a.canvas);m.colorSpace=T.SRGBColorSpace;m.anisotropy=8;return m}
function print(a,s,x,y,n,c='#18363e',font='bold'){a.fillStyle=c;a.font=font+' '+n+'px sans-serif';a.fillText(s,x,y)}
let wood=tx(1024,512,'#874931',a=>{for(let i=0;i<3300;i++){a.fillStyle=rnd()>.5?'#40232c2b':'#e69a622c';a.fillRect(rnd()*1224-200,rnd()*512,400*rnd(),rnd()*2)}})
for(let i=-5;i<6;i++)box(desk,0,-.16,i*1.52,18,.3,1.516,wood,.025)
let paper=tx(1024,1296,'#fff0cc',a=>{
print(a,'ESTATE   /   05',85,145,35,'#986141');print(a,'Transfer of ownership',80,240,70)
print(a,'DELIVERY VAN     /     UNIT 05',86,325,38)
for(let i=0;i<19;i++){a.fillStyle=i%6?'#aaa18e':'#334952';a.fillRect(85,370+i*36,i%6===5?420:845,3)}
print(a,'Received',94,1150,30);print(a,'Otto',630,1118,98,'#364c5c','italic');a.strokeStyle='#ac4f32';a.lineWidth=7;a.strokeRect(90,775,300,108);print(a,'RELEASED',110,848,47,'#ac4f32')})
box(desk,-.24,.015,.25,5.6,.06,6.65,0xaf7034).rotation.y=-.17
box(desk,0,.065,.18,5.15,.04,6.51,paper).rotation.y=.11
box(desk,3.2,.15,-.5,.18,.18,3.6,0x163138,.08).rotation.y=-.19
let key=new T.Group();desk.add(key)
let brass=new T.MeshStandardMaterial({color:0xffb84b,metalness:.22,roughness:.27})
mesh(key,new T.TorusGeometry(.38,.048,10,56),brass,-.6,.04,0).rotation.x=pi/2
box(key,1.11,0,0,2.02,.105,.32,brass,.036)
for(let i=0;i<7;i++)box(key,1.04+i*.154,0,.154,.15,.09,[.2,.32,.11,.26,.23,.09,.19][i],brass,.013).rotation.y=-.22
box(key,1.43,.052,-.066,1.22,.012,.048,0x905324)
box(key,.29,0,0,1.29,.21,.97,0x192f3b,.1)
box(key,.29,.111,0,.91,.034,.69,tx(390,286,'#14616a',a=>{print(a,'05',68,212,190,'#ffcc67')}),.014)
let tag=box(key,-1.56,0,.32,1.66,.125,.69,tx(520,215,'#d88321',a=>{print(a,'HAULAGE',65,138,76,'#382923')}),.055);tag.rotation.y=.37
let ground=tx(1024,1024,'#77747a',a=>{for(let i=0;i<96000;i++){a.fillStyle=rnd()>.5?'#29243135':'#ffedcd30';a.fillRect(rnd()*1024,rnd()*1024,3,2)}a.strokeStyle='#514c50';a.lineWidth=4;a.strokeRect(0,0,1024,1024)})
ground.wrapS=ground.wrapT=T.RepeatWrapping;ground.repeat.set(14,14)
box(yard,0,-.12,0,64,.24,64,ground)
for(let z of [-1.6,1.6])box(yard,-2,.004,z,11,.007,.08,0xffcf73)
for(let z of [-6,6])box(yard,0,.005,z,50,.008,.155,0xf5dfad)
let brick=tx(1024,1024,'#af7152',a=>{for(let i=0;i<32;i++)for(let j=-1;j<12;j++){a.fillStyle=['#a45a43','#b86a4a','#b46142','#99523f'][Math.floor(rnd()*4)];a.fillRect(96*j+48*(i%2),32*i,93,29)}});brick.wrapS=T.RepeatWrapping;brick.repeat.x=6
function wall(group){
 box(group,0,3,-7,42,6,.45,brick)
 box(group,0,6,-7,42,.33,.9,0x293d49)
 for(let i=-3;i<=3;i++){
 let x=i*6;box(group,x,2,-6.7,4.75,4,.2,0x253d4a)
 for(let k=0;k<15;k++)box(group,x,.15+k*.245,-6.56,4.45,.224,.1,0x415761)
 for(let j=0;j<6;j++)box(group,x-1.89+.755*j,5,-6.73,.69,1.2,.15,j%3?0x75939c:0x566d7c)
 box(group,x+2.55,2.1,-6.5,.51,4.2,.35,0xdbb479)
 box(group,x+2.55,2.8,-6.31,.45,.58,.04,tx(144,180,'#182937',a=>print(a,'0'+(i+5),14,119,93,'#fff6d8')))
 box(group,x,4.1,-6.45,5.25,.18,1,0x25323e)
 }}
wall(yard);let w2=new T.Group();yard.add(w2);w2.rotation.y=pi/2;w2.position.x=-1;wall(w2)
for(let i=0;i<7;i++){
let x=-5+(i%3)*1.01,y=.48+Math.floor(i/3)*.97
box(yard,x,y,-4,.99,.95,1,0xa46e44,.04)
for(let j of [-.32,.32])box(yard,x+j,y,-4,.055,.97,1.015,0x523d30)}
for(let i=0;i<3;i++){let x=-5.4+i*.81;mesh(yard,new T.CylinderGeometry(.37,.37,.98,24),i?0xb54b23:0x265969,x,.5,2.7);for(let y of [.22,.81])mesh(yard,new T.CylinderGeometry(.382,.382,.05,24),0x293c42,x,y,2.7)}
let geo=unpack(await (await fetch('garage.bin')).arrayBuffer())
let van=mesh(yard,geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.48}),0,0,0)
let lamps=[-.702,.702].map(z=>{let l=new T.SpotLight(0xffcc75,0,8,.5,.9);l.position.set(2.69,.71,z);l.target.position.set(6,0,z);yard.add(l,l.target);return l})
let blob=tx(256,256,'transparent',a=>{let g=a.createRadialGradient(128,128,30,128,128,127);g.addColorStop(0,'#1c1014d9');g.addColorStop(1,'#18121b00');a.fillStyle=g;a.fillRect(0,0,256,256)})
let ao=mesh(yard,new T.PlaneGeometry(7.5,3.54),new T.MeshBasicMaterial({map:blob,transparent:true,depthWrite:false}),0,.01,0);ao.rotation.x=-pi/2;ao.castShadow=false
let end=new Image();end.src='end2.jpg';await end.decode()
function flare(x,y,size,opacity){let g=o.createRadialGradient(x,y,0,x,y,size);for(let [n,c] of [[0,'#fffdef'],[.09,'#fff8cd'],[.23,'#ffb83c99'],[.55,'#ff842f42'],[1,'#ff7b1300']])g.addColorStop(n,c)
o.save();o.globalCompositeOperation='lighter';o.globalAlpha=cl(opacity);o.fillStyle=g;o.fillRect(x-size,y-size,size*2,size*2);o.restore()}
function label(str,alpha,y){o.save();o.globalAlpha=cl(alpha);o.textAlign='center';o.shadowBlur=10;o.shadowColor='black';o.shadowOffsetY=3;print(o,str,640,y,43,'#fff8e4');o.restore()}
window.frame=t=>{
o.globalAlpha=1;let a=ease((t-3.41)*12),b=ease((t-4.9)/1.66)
if(t<6.625){
if(t<2.125){
let h=2.8*Math.max(0,1-(t/.49)**2)+.18*Math.max(0,1-((t-.59)/.1)**2)
key.position.set(-.12+.18*ease(t/.72),.203+h,.38);key.rotation.set(.3*h,-.35+1.23*(1-ease(t/.72)),.32*h)
cam.position.set(1.2-t*.5,6.1-t*.26,3.6-t*.36);cam.lookAt(0,0,-.24);r.render(desk,cam)
}else{
let p=ease((t-1.93)/3.3),radius=4.2+3.16*p,theta=(.19+.59*p)*(1-ease((t-5.22)/1.05))
cam.position.set(Math.sin(theta)*radius*(1-b),.52+1.62*p+23*b,Math.cos(theta)*radius*(1-b));cam.lookAt(1.58*(1-p),.87*(1-b),0)
for(let l of lamps)l.intensity=a*16
r.render(yard,cam);r.shadowMap.autoUpdate=false}
o.drawImage(r.domElement,0,0)
if(t>3.41)for(let l of lamps){let v=l.position.clone().project(cam);flare((v.x+1)*640,(1-v.y)*360,147*(1-b),a*(1-ease(b*5)))}
if(t>2.125)flare(1260,0,760,.38*(1-b))
}
if(t>=6.15){let zoom=1+2.95*(1-ease((t-6.02)/1.29));o.globalAlpha=ease((t-6.15)/.45);o.drawImage(end,640*(1-zoom),360*(1-zoom),1280*zoom,720*zoom);o.globalAlpha=1}
let v=o.createRadialGradient(640,342,236,640,342,798);v.addColorStop(0,'#16152100');v.addColorStop(1,'#150f1cb0');o.fillStyle=v;o.fillRect(0,0,W,H)
let grad=o.createLinearGradient(0,480,0,720);grad.addColorStop(0,'#110e1c00');grad.addColorStop(1,'#0e111ccc');o.fillStyle=grad;o.fillRect(0,480,W,240)
label('Your uncle left you a van.',ease((t-2.2)*4)*(1-ease((t-4.8)*3)),632)
if(t>=6.37){o.save();o.globalAlpha=ease((t-6.37)*3);o.textAlign='center';o.fillStyle='#10212be6';o.beginPath();o.roundRect(418,563,444,104,17);o.fill();print(o,'FIRST DRIVE',640,601,20,'#ffc156');print(o,'Take the van home',640,644,36,'#fff9e9');o.restore()}
o.fillStyle='rgba(12,13,16,'+(1-ease(t*7))+')';o.fillRect(0,0,W,H)
return o.canvas.toDataURL('image/jpeg',.965).split(',')[1]}
