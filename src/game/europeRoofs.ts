export function roofFamily(lat: number, lon: number) {
  if (lat >= 50 && lat <= 59 && lon >= -10.6 && lon < 1.7) return 'atlantic';
  if (lat >= 36.1 && lat < 46 && lon >= -9.6 && lon <= 18) return 'south';
  if (lat >= 46 && lat <= 53.6 && lon >= -5 && lon < 6) return 'west';
  if (lat >= 46 && lat <= 59 && lon >= 6 && lon <= 24) return 'central';
  if (lat > 59 && lat <= 70 && lon >= 5 && lon <= 29) return 'north';
}

export function roofFinish(family: ReturnType<typeof roofFamily>) {
  if (!family) return '';
  const metal = family === 'north' || family === 'west';
  const clay = family === 'south';
  return `
    // regional finish
    if (vSurfaceNormal.y > .52) {
      vec2 n = length(vSurfaceNormal.xz) > .02 ? normalize(vSurfaceNormal.xz) : vRidge.xy;
      if (length(n) > .5) {
        vec2 sheets = vec2(dot(p,vec2(-n.y,n.x)),dot(p,n)) / vec2(${metal ? '1.04,3.8' : clay ? '.62,.71' : '.75,.63'});
        float visibility = 1.-smoothstep(.26,.64,max(fwidth(sheets.x),fwidth(sheets.y)));
        ${metal || clay ? '' : 'sheets.x += .5*mod(floor(sheets.y),2.);'}
        vec2 lines = smoothstep(vec2(.31),vec2(.5),abs(fract(sheets)-.5));
        float seams = ${metal ? '.29*lines.x + .08*lines.y' : clay ? '.21*lines.x + .14*lines.y' : '.09*lines.x + .24*lines.y'};
        tint *= mix(vec3(1.),vec3(${clay ? '1.15,1.02,.92' : metal ? '.96,1.04,1.10' : '1.,1.,1.'}) *
          (1.07 - seams + .20*cellTone(sheets)),visibility);
      }
    }
    // end regional finish
  `;
}
