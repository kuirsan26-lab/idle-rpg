const amber = [1, .52, .22];
const lava = [1, .33, .09];
const moon = [.38, .68, 1];
const violet = [.74, .22, 1];
const ember = [1, .18, .42];

const warm = (x, y, rx, ry, strength = .25) => [x, y, rx, ry, ...amber, strength, .31];
const cool = (x, y, rx, ry, strength = .18) => [x, y, rx, ry, ...moon, strength, .12];
const candle = (x, y, radius) => [
  warm(x, y, radius, radius * 1.65, .42),
  [x, y, radius * .32, radius * .43, 1, .77, .44, .54, .24],
];

// Центры и размеры заданы в долях исходной иллюстрации, сверху вниз.
export const ARENA_LIGHTS = {
  arena_forest: [warm(.12, .53, .135, .12), warm(.97, .55, .108, .098), cool(.697, .32, .114, .096)],
  arena_catacombs: [
    ...candle(.015, .475, .047), ...candle(.081, .510, .074),
    ...candle(.925, .505, .074), ...candle(.989, .476, .047),
    ...candle(.089, .682, .079), ...candle(.891, .676, .079),
    warm(.238, .527, .055, .074, .36), warm(.316, .532, .043, .065, .29),
    warm(.786, .527, .058, .078, .36), cool(.505, .43, .14, .15, .12),
  ],
  arena_volcano: [
    [.901, .326, .142, .175, ...lava, .30, .32], [.824, .466, .177, .13, ...lava, .39, .33],
    [.12, .479, .138, .128, ...lava, .32, .32], [.600, .489, .106, .09, ...lava, .22, .27],
    [.772, .534, .26, .051, ...lava, .22, .21],
  ],
  arena_skyfort: [warm(.041, .433, .104, .12), warm(.969, .442, .095, .105), cool(.678, .31, .175, .104)],
  arena_abyss: [[.54, .452, .175, .115, ...violet, .25, .24],
    [.11, .562, .145, .10, ...ember, .24, .29], [.918, .551, .138, .099, ...ember, .22, .24]],
};

export const PORTAL_LIGHTS = [[.50, .60, .166, .35, ...violet, .31, .23],
  warm(.31, .70, .091, .23, .25), warm(.70, .69, .092, .23, .25)];

const glFloat = value => value.toFixed(3);

export function glowFragment(lights, varyingName, uv, details = '') {
  return `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 ${varyingName};
uniform float uTime;
uniform float uOpacity;

vec4 lightAt(vec2 uv, vec2 center, vec2 radius, vec3 color, float power, float flicker, float phase) {
  vec2 q = (uv - center) / radius;
  float falloff = 1.0 - smoothstep(0.0, 1.0, dot(q, q));
  float change = 0.65 * sin(uTime * 4.7 + phase) + 0.35 * sin(uTime * 8.3 + phase * 1.9);
  float alpha = falloff * falloff * power * (1.0 + change * flicker);
  return vec4(color * alpha, alpha);
}

${details}

void main() {
  vec2 uv = ${uv};
  vec4 glow = vec4(0.0);
  ${lights.map(([x, y, rx, ry, r, g, b, strength, flicker], index) =>
    `glow += lightAt(uv, vec2(${[x, y].map(glFloat)}), vec2(${[rx, ry].map(glFloat)}), vec3(${[r, g, b].map(glFloat)}), ${glFloat(strength)}, ${glFloat(flicker)}, ${glFloat(index * 2.71)});`).join('\n  ')}
  ${details ? 'glow += ambientDetails(uv);' : ''}
  gl_FragColor = glow * uOpacity;
}
`;
}
