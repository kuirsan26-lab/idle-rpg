import { attachShaderLayer } from './shaderLayer.js';

const FRAGMENT_SHADER = `
precision highp float;
uniform float uTime;
varying vec2 vPortrait;

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  q += dot(q, q.yzx + 19.19);
  return fract((q.x + q.y) * q.z);
}

float noise(vec2 p) {
  vec2 cell = floor(p);
  vec2 f = fract(p);
  vec2 blend = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(cell), hash(cell + vec2(1.0, 0.0)), blend.x),
    mix(hash(cell + vec2(0.0, 1.0)), hash(cell + vec2(1.0)), blend.x),
    blend.y
  );
}

float fogBand(vec2 p, float height, float width, float travel, float seed) {
  float center = height + 0.045 * sin(p.x * 6.0 + seed)
    + 0.013 * sin(p.x * 14.0 - uTime * 0.32 + seed);
  float band = 1.0 - smoothstep(0.14, 1.0, abs(p.y - center) / width);
  vec2 samplePoint = (p - vec2(travel, 0.0)) * vec2(6.0, 21.0) + seed;
  float density = 0.72 * noise(samplePoint) + 0.28 * noise(samplePoint * 2.08 + 14.0);
  return band * smoothstep(0.19, 0.81, density);
}

float leaves(vec2 p, vec2 spacing, float travel, float fall, float salt) {
  vec2 flow = p - vec2(travel, fall + p.x * 0.17);
  vec2 cell = floor(flow / spacing);
  float seed = hash(cell + salt);
  vec2 center = mix(vec2(0.24), vec2(0.76), vec2(seed, hash(cell + salt + 47.0)));
  vec2 q = (fract(flow / spacing) - center) * spacing;
  q.y += 6.0 * sin(uTime * 2.1 + seed * 24.0);
  float angle = seed * 6.28 + uTime * (1.8 + seed);
  float turn = sin(angle);
  vec2 v = vec2(dot(q, vec2(cos(angle), turn)), dot(q, vec2(-turn, cos(angle))));
  v /= vec2(4.0 + 5.0 * seed, 0.9 + 1.8 * abs(turn));
  float shape = abs(v.x) + 0.7 * v.y * v.y;
  return (1.0 - smoothstep(0.57, 1.1, shape)) * (0.32 + 0.68 * abs(turn));
}

float dust(vec2 p, float travel) {
  vec2 spacing = vec2(73.0, 61.0);
  vec2 flow = p - vec2(travel, travel * 0.16);
  vec2 cell = floor(flow / spacing);
  float seed = hash(cell + 71.0);
  vec2 center = mix(vec2(0.21), vec2(0.79), vec2(seed, hash(cell + 29.0)));
  vec2 q = (fract(flow / spacing) - center) * spacing;
  q.y -= q.x * 0.16;
  q /= vec2(1.4 + 3.2 * seed, 0.8 + 0.62 * seed);
  return (1.0 - smoothstep(0.16, 1.0, dot(q, q))) * smoothstep(0.32, 0.77, seed);
}

void main() {
  vec2 p = vPortrait;
  vec2 pixels = p * vec2(1122.0, 1402.0);
  float wind = uTime * 43.0 + 29.0 * sin(uTime * 0.66) + 9.0 * sin(uTime * 1.6);
  float gust = 0.63 + 0.37 * cos(uTime * 0.66);

  // The hero and the tracks stay clear. Fog follows the open valley on the right.
  float valley = smoothstep(0.56, 0.82, p.x) * (1.0 - smoothstep(0.75, 0.87, p.y));
  float fog = valley * (
    0.28 * fogBand(p, 0.425, 0.09, wind * 0.00055, 1.7)
    + 0.25 * fogBand(p, 0.652, 0.113, wind * 0.00089, 8.2)
  );

  float edge = (1.0 - smoothstep(0.11, 0.31, p.x)) * smoothstep(0.48, 0.64, p.y);
  float air = max(valley, edge * 0.62) * smoothstep(0.25, 0.37, p.y);
  float leaf = air * mix(0.45, 0.85, gust) * (
    0.60 * leaves(pixels, vec2(152.0, 140.0), wind * 1.45, uTime * 33.0, 3.0)
    + 0.46 * leaves(pixels + vec2(66.0, 31.0), vec2(114.0, 102.0), wind * 0.74, uTime * 21.0, 27.0)
  );
  float mote = air * mix(0.18, 0.45, gust) * dust(pixels, wind * 1.72);

  vec3 glow = vec3(0.53, 0.68, 0.80) * fog;
  glow = mix(glow, vec3(0.91, 0.62, 0.29), leaf);
  glow = mix(glow, vec3(0.78, 0.80, 0.73), mote);
  float alpha = 1.0 - (1.0 - fog) * (1.0 - leaf) * (1.0 - mote);
  gl_FragColor = vec4(glow, alpha);
}
`;

export function attachTrackerPortraitShader(scene) {
  return attachShaderLayer(scene, FRAGMENT_SHADER, {
    className: 'hero-portrait-shader tracker-portrait-shader', width: 448, height: 560,
  });
}
