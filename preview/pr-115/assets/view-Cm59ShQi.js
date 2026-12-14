import{L as e,Mn as t,Nn as n,_ as r,et as i,ft as a,gt as o,jn as s}from"./i18n-CEVOgmiO.js";var c=new i,l=new o,u=new t,d=new t,f=new t,p=new t,m=new t,h=new t;function g(e,t,n,r,i,a,o){p.subVectors(n,t).normalize(),m.subVectors(r,t).normalize(),h.crossVectors(p,m).normalize(),u.subVectors(t,i),d.subVectors(n,i),f.subVectors(r,i);let s=-u.dot(h);if(!(s>1e-6))return!1;let g=o?s*.999:s*.03,_=g/s;return e.projectionMatrix.makePerspective(p.dot(u)*_,p.dot(d)*_,m.dot(f)*_,m.dot(u)*_,g,Math.max(a,g*2)),e.projectionMatrixInverse.copy(e.projectionMatrix).invert(),e.position.copy(i),e.quaternion.copy(l.setFromRotationMatrix(c.makeBasis(p,m,h))),e.updateMatrixWorld(!0),!0}var _=.05,v=2,y=.3,b=.1,x=2.2,S=3,C=7,w=[0,1e7,0,0],T=`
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
	float pressBack = uPress.x - ( modelMatrix * vec4( aFoot.x, 0.0, aFoot.y, 1.0 ) ).z;
	pw.y -= uRise.w * max( 0.0, aHag - uRise.z ) * ( 1.0 - smoothstep( -uRise.x, uRise.y, pressBack ) );
#elif defined( USE_INSTANCING )
	vec4 pressAt = modelMatrix * ( instanceMatrix * vec4( 0.0, 0.0, 0.0, 1.0 ) );
	float pressUp = mix( 1.0, max( 0.04, smoothstep( -uRise.x, uRise.y, uPress.x - pressAt.z ) ), uRise.w );
	pw.y = pressAt.y + ( pw.y - pressAt.y ) * pressUp;
#else
	float pressDz = pw.z - uPress.x;
	pw.y = min( pw.y, uPress.y + ( pressDz > 0.0 ? pressDz * uPress.z : -pressDz * uPress.w ) );
#endif
	mvPosition = viewMatrix * pw;
}
gl_Position = projectionMatrix * mvPosition;
`,E=class{game;frame=null;source=null;viewR=110;reach=130;rate=1;camera=null;cams=[new a,new a];fog=new e(`#d8d2c2`,1e8,1e9);uPress={value:new n(...w)};uRise={value:new n(S,C,y,0)};pressNow=null;told=!1;pressed=new WeakSet;scanned=0;constructor(e){this.game=e,e.corner=this,e.scene.fog=this.fog}snapshot(e){let t=this.game.snapshot(e,this.reach+70);return t.press=this.pressNow,this.rate<1&&(t.cam[2]*=this.rate,t.cam[3]*=this.rate,t.pv=[t.pv[0]*this.rate,t.pv[1]*this.rate]),t}size=new s;pa=new t;pb=new t;pc=new t;pe=new t;at=new t;black=new r(`#000`);was=new r;render(e,t,n,r,i){let a=this.source?this.source():this.frame;if(!a||!a.glass.length)return;let o=a.scale,s=(e,t)=>t.set(n+(e[0]-a.anchor[0])*o,i+(e[1]-a.anchor[1])*o,-r+(e[2]-a.anchor[2])*o);s(a.eye,this.pe),this.at.set(n,i,-r),this.press(a),this.patch(performance.now()),e.getSize(this.size);let c=a.glass.length,l=this.size.x/c;e.setScissorTest(c>1),a.glass.forEach((n,r)=>{e.setViewport(r*l,0,l,this.size.y),e.setScissor(r*l,0,l,this.size.y),s(n.pa,this.pa),s(n.pb,this.pb),s(n.pc,this.pc);let i=this.pa.distanceTo(this.pb),o=this.pe.distanceTo(this.at)+i*5,c=this.cams[r];if(!g(c,this.pa,this.pb,this.pc,this.pe,o,!a.open))e.getClearColor(this.was),e.setClearColor(this.black),e.clear(),e.setClearColor(this.was);else{if(r===0&&(this.camera=c),Math.abs(h.y)>.7)this.fog.near=1e8,this.fog.far=1e9;else{let e=-u.copy(this.at).sub(this.pe).dot(h);this.fog.near=e+i*.9,this.fog.far=e+i*2.6}e.render(t,c)}}),e.setScissorTest(!1),e.setViewport(0,0,this.size.x,this.size.y)}press(e){if(!this.told&&(this.pressNow=null,e.open&&this.game.world)){let[e,t]=this.game.pos();this.pressNow=[-t-v,this.game.world.groundY(e,t)+y,b,x]}this.uPress.value.set(...this.pressNow??w),this.uRise.value.w=+!!this.pressNow}patch(e){let t=this.game.world?.model.group;!t||e-this.scanned<700||(this.scanned=e,t.traverse(e=>{let t=e.material;if(t)for(let n of[].concat(t)){if(this.pressed.has(n)||(this.pressed.add(n),!(`isMeshStandardMaterial`in n||`isMeshLambertMaterial`in n||`isMeshBasicMaterial`in n||`isMeshPhongMaterial`in n)))continue;let t=e.geometry,r=!!t.getAttribute(`aFoot`)&&!!t.getAttribute(`aHag`),i=n.onBeforeCompile,a=n.customProgramCacheKey;n.onBeforeCompile=(e,t)=>{i.call(n,e,t);let a=e.vertexShader;if(!a.includes(`#include <project_vertex>`))return;e.uniforms.uPress=this.uPress,e.uniforms.uRise=this.uRise;let o=`uniform vec4 uPress;
uniform vec4 uRise;
`;r&&(o+=`#define PRESS_HOUSE
`,a.includes(`attribute vec2 aFoot;`)||(o+=`attribute vec2 aFoot;
`),a.includes(`attribute float aHag;`)||(o+=`attribute float aHag;
`)),e.vertexShader=o+a.replace(`#include <project_vertex>`,T)},n.customProgramCacheKey=()=>a.call(n)+(r?`|press-house`:`|press`),n.needsUpdate=!0}}))}};export{_ as n,g as r,E as t};