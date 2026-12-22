import { Color, DirectionalLight, FogExp2, HemisphereLight, Mesh, MeshStandardMaterial, Vector4 } from 'three';
import type { Game } from '../game/game';
import type { Car } from '../game/cars';
import { walkers } from './motion';
import { trim } from './trim';
import { avenue } from './avenue';

const grain = `
float speck(vec2 p){
 vec3 p3=fract(vec3(p.xyx)*.1031);
 p3+=dot(p3,p3.yzx+33.33);
 return fract((p3.x+p3.y)*p3.z);
}
float noiseAt(vec2 p){
 vec2 a=floor(p),u=fract(p);u=u*u*(3.-2.*u);
 return mix(mix(speck(a),speck(a+vec2(1,0)),u.x),mix(speck(a+vec2(0,1)),speck(a+1.),u.x),u.y);
}
`;
const asphalt = `
 vec2 p=streetXZ;
 float grit=noiseAt(p*18.);
 float coarse=noiseAt(p*.62);
 diffuseColor.rgb=vec3(.061,.083,.107)*(.82+.23*coarse+.27*grit);
 float sheen=smoothstep(.33,.86,noiseAt(p*vec2(.32,.54))+.14*grit);
 roughnessFactor=mix(.94,.78,sheen);
 diffuseColor.rgb+=vec3(.011,.013,.018)*sheen;
 for(int i=0;i<4;i++){
 vec4 car=actors[i];
 vec2 v=p-car.xy;
 vec2 local=vec2(dot(v,car.zw),dot(v,vec2(-car.w,car.z)));
 vec2 delta=max(abs(local)-vec2(1.7,.58),vec2(0.));
 diffuseColor.rgb*=1.-.77*exp(-dot(delta,delta)*3.);
 }
`;
const paving = `
 vec2 p=streetXZ*1.35;
 vec2 edge=abs(fract(p)-.5);
 float joint=smoothstep(.45,.5,max(edge.x,edge.y))*(1.-smoothstep(.06,.3,length(fwidth(p))));
 diffuseColor.rgb=vec3(.43,.384,.308)*(.86+.19*speck(floor(p))-.35*joint+.12*noiseAt(p*9.));
`;
const walls = `
 if(abs(vWinNrm.y)>.45){
 vec2 tile=vRoofXZ*vec2(3.2,2.7);
 float seams=smoothstep(.41,.5,abs(fract(tile.y)-.5));
 float fade=1.-smoothstep(.35,1.4,length(fwidth(tile)));
 vec3 clay=mix(vec3(.39,.085,.033),vec3(.72,.235,.085),noiseAt(vRoofXZ*.45));
 diffuseColor.rgb=mix(diffuseColor.rgb,clay,.63)*mix(1.,.96+.16*speck(floor(tile))-.25*seams,fade);
 }else{
 float u=dot(vWinRel,vec2(-vWinNrm.z,vWinNrm.x));
 float v=vHag;
 vec2 brick=vec2(u*2.7,v*5.);
 brick.x+=step(.5,fract(brick.y*.5))*.5;
 float fade=1.-smoothstep(.25,1.2,length(fwidth(brick)));
 float line=smoothstep(.40,.5,max(abs(fract(brick.x)-.5),abs(fract(brick.y)-.5)));
 float course=fract(v/max(2.9,vWinA.y));
 float cornice=(1.-smoothstep(.012,.036,abs(course-.96)))*(1.-smoothstep(.06,.24,fwidth(v/3.)));
 diffuseColor.rgb*=mix(1.,.89+.19*speck(floor(brick))+.16*line,fade);
 diffuseColor.rgb*=.72+.28*smoothstep(0.,2.8,v);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.68,.56,.42),.72*cornice);
 }
`;
const lacquer = `
 vec3 ray=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
 float rim=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),3.);
 float glass=smoothstep(.86,.99,vSurf.y);
 vec3 sky=mix(vec3(.82,.61,.35),vec3(.015,.065,.132),smoothstep(.02,.7,ray.y));
 float treeline=.31+.55*noiseAt(ray.xz*15.)+.12*noiseAt(ray.xz*47.);
 vec3 reflected=mix(vec3(.023,.055,.05),sky,smoothstep(treeline-.06,treeline+.05,ray.y));
 outgoingLight=mix(outgoingLight,reflected,.06*vSurf.y+glass*.73);
 outgoingLight*=1.-.52*glass*smoothstep(.35,.8,ray.x+.52*ray.z);
 outgoingLight+=rim*vec3(.52,.67,.85)*vSurf.y;
`;
export function createLook(game: Game, cars: Car[], lite: boolean) {
  const { scene, world } = game;
  const fill = scene.children.find((o) => o instanceof HemisphereLight)!;
  const sun = scene.children.find((o) => o instanceof DirectionalLight)!;
  const original = {
    bg: scene.background,
    fog: scene.fog,
    sky: fill.color.clone(),
    ground: fill.groundColor.clone(),
    sun: sun.color.clone(),
    power: sun.intensity,
    ambient: fill.intensity,
  };
  const street = avenue(world, lite);
  const people = walkers(world, lite),
    details = trim(cars);
  scene.add(street.group, people.group);
  // Fade decorative foreground objects near the camera on low chase shots.
  const sight = { value: 0 };
  const extras = new Set<MeshStandardMaterial>();
  for (const group of [people.group, street.group])
    group.traverse((o) => {
      if (!(o instanceof Mesh) || extras.has(o.material)) return;
      extras.add(o.material);
      o.material.customProgramCacheKey = () => 'berlin-extras';
      o.material.onBeforeCompile = (sh: Parameters<MeshStandardMaterial['onBeforeCompile']>[0]) => {
        sh.uniforms.sight = sight;
        sh.fragmentShader =
          'uniform float sight;\n' +
          sh.fragmentShader.replace(
            '#include <opaque_fragment>',
            `
 float fade=max(smoothstep(.58,.8,vViewPosition.z/max(0.01,sight)),smoothstep(.21,.36,abs(vViewPosition.x)/max(.1,vViewPosition.z)));
 if(fade<1. && fade<fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837)))))discard;
 #include <opaque_fragment>`,
          );
      };
    });
  const actors = cars.map(() => new Vector4());
  const variants = new Map<MeshStandardMaterial, MeshStandardMaterial>();
  function variant(m: MeshStandardMaterial, kind: string) {
    const alt = m.clone();
    const road = kind === 'asphalt' || kind === 'paving';
    alt.customProgramCacheKey = () => m.customProgramCacheKey() + '-berlin-' + kind;
    alt.onBeforeCompile = (sh, renderer) => {
      m.onBeforeCompile.call(m, sh, renderer);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + grain);
      if (road) {
        sh.vertexShader =
          'varying vec2 streetXZ;\n' +
          sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nstreetXZ=position.xz;');
        sh.uniforms.actors = { value: actors };
        sh.fragmentShader =
          'varying vec2 streetXZ; uniform vec4 actors[4];\n' +
          sh.fragmentShader.replace(
            '#include <roughnessmap_fragment>',
            '#include <roughnessmap_fragment>\n' + (kind === 'asphalt' ? asphalt : paving),
          );
      } else if (kind === 'walls')
        sh.fragmentShader = sh.fragmentShader.replace(
          '#include <roughnessmap_fragment>',
          '#include <roughnessmap_fragment>\n' + walls,
        );
      else
        sh.fragmentShader = sh.fragmentShader.replace(
          '#include <opaque_fragment>',
          lacquer + '\n#include <opaque_fragment>',
        );
    };
    variants.set(m, alt);
  }
  const building = world.model.buildingLayer?.mesh.material;
  if (building?.customProgramCacheKey().includes('windows')) variant(building, 'walls');
  world.model.group.traverse((o) => {
    if (
      o instanceof Mesh &&
      o.material instanceof MeshStandardMaterial &&
      o.material.customProgramCacheKey().startsWith('over-ground-')
    ) {
      if (o.renderOrder === 5) variant(o.material, 'asphalt');
      if (o.renderOrder === 4 && o.material.color.getHexString() === 'bdb7a8') variant(o.material, 'paving');
    }
  });
  const paint = (cars[0].mesh.children[0] as Mesh).material;
  if (paint instanceof MeshStandardMaterial && paint.customProgramCacheKey() === 'car-body-1') variant(paint, 'car');
  const reverse = new Map([...variants].map(([m, v]) => [v, m]));
  const fog = new FogExp2('#f6d8b1', 0.0041);
  const sky = new Color('#f6d8b1');
  let active: boolean | undefined;
  return {
    set(on: boolean) {
      if (active === on) return;
      active = on;
      street.group.visible = people.group.visible = on;
      details.set(on);
      const table = on ? variants : reverse;
      scene.traverse((o) => {
        if (o instanceof Mesh && table.has(o.material)) o.material = table.get(o.material)!;
      });
      scene.fog = on ? fog : original.fog;
      scene.background = on ? sky : original.bg;
      fill.color.set(on ? '#a3caff' : original.sky);
      fill.groundColor.set(on ? '#efa875' : original.ground);
      fill.intensity = on ? 1.29 : original.ambient;
      sun.color.set(on ? '#ffda96' : original.sun);
      sun.intensity = on ? 3.7 : original.power;
    },
    frame(h: number, t: number, tilt: number) {
      sight.value = h < 30 && tilt > 0.85 ? h : 0;
      people.frame(t);
      details.frame(t);
      fog.density = Math.min(0.0041, 0.23 / h);
      cars.forEach((c, i) => actors[i].set(c.x, -c.y, Math.cos(c.th), -Math.sin(c.th)));
    },
    dispose() {
      street.dispose();
      people.dispose();
      details.dispose();
      variants.forEach((m) => m.dispose());
    },
  };
}
