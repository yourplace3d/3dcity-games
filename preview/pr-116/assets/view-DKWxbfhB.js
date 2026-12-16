import{L as e,Mn as t,Nn as n,_ as r,et as i,ft as a,gt as o,jn as s}from"./i18n-CEVOgmiO.js";function c(e,t,n=new i){return n.makeRotationY(t-Math.PI/2).multiply(l.makeRotationX(e))}var l=new i,u=new i,d=new o,f=new t,p=new t,m=new t,h=new t,g=new t,_=new t;function v(e,t,n,r,i,a,o){h.subVectors(n,t).normalize(),g.subVectors(r,t).normalize(),_.crossVectors(h,g).normalize(),f.subVectors(t,i),p.subVectors(n,i),m.subVectors(r,i);let s=-f.dot(_);if(!(s>1e-6))return!1;let c=o?s*.999:s*.03,l=c/s;return e.projectionMatrix.makePerspective(h.dot(f)*l,h.dot(p)*l,g.dot(m)*l,g.dot(f)*l,c,Math.max(a,c*2)),e.projectionMatrixInverse.copy(e.projectionMatrix).invert(),e.position.copy(i),e.quaternion.copy(d.setFromRotationMatrix(u.makeBasis(h,g,_))),e.updateMatrixWorld(!0),!0}var y=.05,b=2,x=.3,S=.1,C=2.2,w=3,T=7,E=[0,1e7,0,0],D=`
vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
{
	vec4 pw = modelMatrix * mvPosition;
#if defined( PRESS_HOUSE )
	float pressBack = dot( uForward, ( modelMatrix * vec4( aFoot.x, 0.0, aFoot.y, 1.0 ) ).xz ) - uPress.x;
	pw.y -= uRise.w * max( 0.0, aHag - uRise.z ) * ( 1.0 - smoothstep( -uRise.x, uRise.y, pressBack ) );
#elif defined( USE_INSTANCING )
	vec4 pressAt = modelMatrix * ( instanceMatrix * vec4( 0.0, 0.0, 0.0, 1.0 ) );
	float pressUp = mix( 1.0, max( 0.04, smoothstep( -uRise.x, uRise.y, dot( uForward, pressAt.xz ) - uPress.x ) ), uRise.w );
	pw.y = pressAt.y + ( pw.y - pressAt.y ) * pressUp;
#else
	float pressDz = uPress.x - dot( uForward, pw.xz );
	pw.y = min( pw.y, uPress.y + ( pressDz > 0.0 ? pressDz * uPress.z : -pressDz * uPress.w ) );
#endif
	mvPosition = viewMatrix * pw;
}
gl_Position = projectionMatrix * mvPosition;
`,O=class{game;frame=null;source=null;chase=!1;desk;rotation=new i;uForward={value:new s(0,-1)};viewR=110;reach=130;rate=1;camera=null;cams=[new a,new a];fog=new e(`#d8d2c2`,1e8,1e9);uPress={value:new n(...E)};uRise={value:new n(w,T,x,0)};pressNow=null;told=!1;pressed=new WeakSet;scanned=0;constructor(e){this.game=e,e.corner=this,e.scene.fog=this.fog}snapshot(e){let t=this.game.snapshot(e,this.reach+70);return t.press=this.pressNow,t.desk=this.desk,this.rate<1&&(t.turn&&(t.turn[1]*=this.rate),t.cam[2]*=this.rate,t.cam[3]*=this.rate,t.pv=[t.pv[0]*this.rate,t.pv[1]*this.rate]),t}size=new s;pa=new t;pb=new t;pc=new t;pe=new t;at=new t;black=new r(`#000`);was=new r;render(e,t,n,r,i){let a=this.source?this.source():this.frame;if(!a||!a.glass.length)return;let o=a.scale;this.chase=a.tilt!==void 0,this.desk=a.tilt===void 0?void 0:{tilt:a.tilt,scale:o,open:a.open,eye:a.eye,anchor:a.anchor};let s=this.chase?this.game.viewHeading:Math.PI/2;this.uForward.value.set(Math.cos(s),-Math.sin(s)),c(a.tilt??0,s,this.rotation),this.at.set(n,i,-r);let l=(e,t)=>t.set(e[0]-a.anchor[0],e[1]-a.anchor[1],e[2]-a.anchor[2]).multiplyScalar(o).applyMatrix4(this.rotation).add(this.at);l(a.eye,this.pe),this.press(a),this.patch(performance.now()),e.getSize(this.size);let u=a.glass.length,d=this.size.x/u;e.setScissorTest(u>1),a.glass.forEach((n,r)=>{e.setViewport(r*d,0,d,this.size.y),e.setScissor(r*d,0,d,this.size.y),l(n.pa,this.pa),l(n.pb,this.pb),l(n.pc,this.pc);let i=this.chase?Math.max(this.pa.distanceTo(this.pb),this.pa.distanceTo(this.pc)):this.pa.distanceTo(this.pb),o=this.pe.distanceTo(this.at)+(this.chase?260:i*5),s=this.cams[r];if(!v(s,this.pa,this.pb,this.pc,this.pe,o,!a.open))e.getClearColor(this.was),e.setClearColor(this.black),e.clear(),e.setClearColor(this.was);else{if(r===0&&(this.camera=s),Math.abs(_.y)>.7)this.fog.near=1e8,this.fog.far=1e9;else{let e=-f.copy(this.at).sub(this.pe).dot(_);this.fog.near=e+(this.chase?65:i*.9),this.fog.far=e+(this.chase?190:i*2.6)}e.render(t,s)}}),e.setScissorTest(!1),e.setViewport(0,0,this.size.x,this.size.y)}press(e){if((!this.told||this.chase)&&(this.pressNow=null,e.open&&this.game.world)){let[e,t]=this.game.pos(),n=this.uForward.value;this.pressNow=[e*n.x-t*n.y+b,this.game.world.groundY(e,t)+x,S,C]}this.uPress.value.set(...this.pressNow??E),this.uRise.value.w=+!!this.pressNow}patch(e){let t=this.game.world?.model.group;!t||e-this.scanned<700||(this.scanned=e,t.traverse(e=>{let t=e.material;if(t)for(let n of[].concat(t)){if(this.pressed.has(n)||(this.pressed.add(n),!(`isMeshStandardMaterial`in n||`isMeshLambertMaterial`in n||`isMeshBasicMaterial`in n||`isMeshPhongMaterial`in n)))continue;let t=e.geometry,r=!!t.getAttribute(`aFoot`)&&!!t.getAttribute(`aHag`),i=n.onBeforeCompile,a=n.customProgramCacheKey;n.onBeforeCompile=(e,t)=>{i.call(n,e,t);let a=e.vertexShader;if(!a.includes(`#include <project_vertex>`))return;e.uniforms.uForward=this.uForward,e.uniforms.uPress=this.uPress,e.uniforms.uRise=this.uRise;let o=`uniform vec2 uForward;
uniform vec4 uPress;
uniform vec4 uRise;
`;r&&(o+=`#define PRESS_HOUSE
`,a.includes(`attribute vec2 aFoot;`)||(o+=`attribute vec2 aFoot;
`),a.includes(`attribute float aHag;`)||(o+=`attribute float aHag;
`)),e.vertexShader=o+a.replace(`#include <project_vertex>`,D)},n.customProgramCacheKey=()=>a.call(n)+(r?`|press-house`:`|press`),n.needsUpdate=!0}}))}};export{y as n,v as r,O as t};