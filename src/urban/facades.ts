import type { MeshStandardMaterial } from 'three';

// Reuse the game's window locations, room masks and ground-relative floors.
// At small screen sizes let derivative filtering remove fine details first.
export function facade(base: MeshStandardMaterial) {
  const mat = base.clone();
  mat.customProgramCacheKey = () => base.customProgramCacheKey() + '-berlin-relief';
  mat.onBeforeCompile = (sh, r) => {
    base.onBeforeCompile.call(base, sh, r);
    if (!sh.fragmentShader.includes('vWinWorld')) return;
    sh.fragmentShader = sh.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
 float grainAt(vec2 p){
 vec3 a=fract(vec3(p.xyx)*.1031);
 a+=dot(a,a.yzx+33.33);
 return fract((a.x+a.y)*a.z);
 }`,
      )
      .replace(
        'vec3 winGlow = vec3(0.0);',
        `vec3 winGlow = vec3(0.0);
 float roofFace=step(.45,abs(vWinNrm.y));
 if(roofFace>.5){
 vec2 tile=vRoofXZ*vec2(3.2,2.4);
 float nearTile=1.-smoothstep(.26,1.3,length(fwidth(tile)));
 float edge=smoothstep(.33,.5,abs(fract(tile.y)-.5));
 float warm=step(diffuseColor.b*1.35,diffuseColor.r);
 vec3 glaze=mix(vec3(.16,.23,.25),vec3(.49,.125,.043),warm);
 diffuseColor.rgb=mix(diffuseColor.rgb,glaze,.52);
 diffuseColor.rgb*=mix(1.,.98+.23*grainAt(floor(tile))-.28*edge,nearTile);
 }else{
 float alongWall=dot(vWinRel,vec2(-vWinNrm.z,vWinNrm.x));
 float floorY=vHag/max(2.85,vWinA.y);
 float fade=1.-smoothstep(.035,.12,fwidth(floorY));
 vec2 block=vec2(alongWall*.92,vHag*1.88);
 block.x+=.5*mod(floor(block.y),2.);
 float mortar=smoothstep(.46,.5,max(abs(fract(block.x)-.5),abs(fract(block.y)-.5)));
 float grain=grainAt(floor(block));
 diffuseColor.rgb*=mix(1.,.94+.12*grain-.24*mortar,1.-smoothstep(.08,.47,length(fwidth(block))));
 float cornice=fract(floorY+.03);
 diffuseColor.rgb*=1.-.32*fade*(1.-smoothstep(.0,.065,cornice));
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,.81,.65),.47*fade*smoothstep(.86,.95,cornice));
 diffuseColor.rgb*=mix(.52,1.,smoothstep(0.,2.8,vHag));
 }`,
      )
      .replace(
        'float pane = win * (1.0 - doorBay) * far;',
        `float pane = win * (1.0 - doorBay) * far;
 float floorLight=grainAt(vec2(floor(u),floor(v))+vWinB.w);
 float inset=min(min(fu-vWinA.z,vWinA.w-fu),min(fv-vWinB.x,vWinB.y-fv));
 float frame=(1.-smoothstep(.022,.025+eu,abs(inset)))*far*(1.-band)*(1.-doorBay);
 float shade=smoothstep(.0,.12,min(fu-vWinA.z,vWinB.y-fv));
 glass=mix(vec3(.022,.06,.089),vec3(.18,.37,.45),fv)*(.48+.62*shade);
 glass*=.65+.65*floorLight;
 if(floorLight>.86)winGlow+=vec3(.52,.245,.07)*pane*shade;
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.83,.74,.58),frame);
 float sill=(1.-smoothstep(.018,.04+ev,abs(fv-vWinB.x+.03)))*inU*far;
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.92,.84,.72),sill);
 `,
      )
      .replace('pane * 0.82', 'pane * 0.96');
  };
  return mat;
}
