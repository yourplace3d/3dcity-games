import { Color } from 'three';
// Public map roles from EnviroStyle Studio 8a503a8 via high_contrast_roles.
const palettes = [
  {
    "water": "#82CCD5",
    "green": "#C2CEA2",
    "built": "#EFE7D9",
    "accent": "#D17465",
    "background": "#FAF6EE",
    "roads": "#7F7A71"
  },
  {
    "water": "#748FA3",
    "green": "#A4C2B8",
    "built": "#BCCAD4",
    "accent": "#516C8C",
    "background": "#F0F6FA",
    "roads": "#536B7D"
  },
  {
    "water": "#4C9BC1",
    "green": "#80BB8A",
    "built": "#E3E9DE",
    "accent": "#A05DB0",
    "background": "#F2FAF1",
    "roads": "#647B79"
  }
];
const active = { value: 0 };
const roles = ['water', 'green', 'built', 'accent', 'background', 'roads'] as const;
const colors = roles.map(() => ({ value: new Color() }));
export const paletteUniforms = Object.fromEntries([
  ['uEnviro', active], ...roles.map((name, i) => ['es_' + name, colors[i]]),
]);
export const declarations = 'uniform float uEnviro;\n' + roles.map(name => 'uniform vec3 es_' + name + ';').join('\n') + '\n';

export const paletteTint = {
  ground: `
    vec3 surface = diffuseColor.rgb;
    float lawn = smoothstep(.01,.06,surface.g-surface.r)*smoothstep(.03,.13,surface.g-surface.b);
    float lake = smoothstep(.025,.1,surface.b-surface.r);
    vec3 paint = mix(mix(es_background,es_green,lawn),es_water,lake);
    diffuseColor.rgb = mix(surface,paint,.69);
  `,
  roof: `
    vec3 surface = diffuseColor.rgb;
    float warm = smoothstep(.065,.24,surface.r-surface.b);
    float lightness = dot(surface,vec3(.21,.72,.07));
    vec3 paint = mix(es_built,es_accent,warm)*(.47+.65*lightness);
    diffuseColor.rgb = mix(surface,paint,.65);
  `,
  paving: 'diffuseColor.rgb = mix(diffuseColor.rgb,es_built,.64);',
  asphalt: 'diffuseColor.rgb = mix(diffuseColor.rgb,es_roads*.66,.82);',
  water: 'diffuseColor.rgb = mix(diffuseColor.rgb,es_water*(.62+diffuseColor.g*.64),.8);',
  leaf: 'diffuseColor.rgb = mix(diffuseColor.rgb,es_green*(.13+diffuseColor.g*.55),.58);',
};

const [litorale, nebbia, delta] = palettes.map(p => roles.map(k => new Color(p[k])));
export function setPalette(high: number, day: number, enabled: boolean) {
  active.value = enabled ? 1 : 0;
  if (!enabled) return;
  colors.forEach(({ value }, i) => value.copy(litorale[i]).lerp(delta[i], high).lerp(nebbia[i], 1 - day));
}
