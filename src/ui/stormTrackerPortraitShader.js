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
  vec2 w = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(cell), hash(cell + vec2(1.0, 0.0)), w.x),
    mix(hash(cell + vec2(0.0, 1.0)), hash(cell + vec2(1.0)), w.x),
    w.y
  );
}

float glowAt(vec2 p, vec2 center, vec2 radius) {
  vec2 q = (p - center) / radius;
  return 1.0 - smoothstep(0.0, 1.0, dot(q, q));
}

float rain(vec2 p, vec2 grid, float travel, float seed) {
  // Match the slant of the painted rain. Two grids separate foreground from distant rain.
  vec2 drift = vec2(dot(p, vec2(0.94, 0.34)), dot(p, vec2(-0.34, 0.94)) - travel);
  vec2 cell = floor(drift / grid);
  float s = hash(cell + seed);
  vec2 center = mix(vec2(0.23), vec2(0.77), vec2(s, hash(cell + seed + 21.0)));
  vec2 q = (fract(drift / grid) - center) * grid;
  q /= vec2(1.15 + 0.6 * s, 9.0 + 14.0 * s);
  return (1.0 - smoothstep(0.08, 1.0, dot(q, q))) * smoothstep(0.1, 0.65, s);
}

float fog(vec2 p, float height, float width, float drift, float seed) {
  float bank = height + 0.052 * sin(p.x * 7.5 + seed);
  float band = 1.0 - smoothstep(0.16, 1.0, abs(p.y - bank) / width);
  vec2 cloud = (p + vec2(drift, 0.0)) * vec2(5.5, 15.0) + seed;
  float density = 0.68 * noise(cloud) + 0.32 * noise(cloud * 2.14 + 8.0);
  return band * smoothstep(0.2, 0.81, density);
}

float filament(vec2 p, vec2 a, vec2 b) {
  vec2 direction = b - a;
  vec2 delta = p - a;
  return length(delta - direction * clamp(dot(delta, direction) / dot(direction, direction), 0.0, 1.0));
}

void main() {
  vec2 p = vPortrait;
  vec2 pixels = p * vec2(1122.0, 1402.0);
  float gust = 0.65 + 0.35 * sin(uTime * 1.07);
  float sweep = uTime * 0.069 + 0.026 * sin(uTime * 1.07);
  float valley = max(smoothstep(0.66, 0.99, p.x),
    (1.0 - smoothstep(0.13, 0.29, p.x)) * smoothstep(0.57, 0.75, p.y) * 0.74);
  float haze = valley * (0.33 * fog(p, 0.55, 0.10, sweep, 0.8)
    + 0.38 * fog(p, 0.76, 0.15, sweep * 1.48, 6.1));

  float exposure = mix(0.16, 0.82, smoothstep(0.58, 0.93, p.x));
  exposure = max(exposure, 0.64 * (1.0 - smoothstep(0.10, 0.31, p.x)));
  float drops = (0.37 * rain(pixels, vec2(95.0, 132.0), uTime * 390.0, 3.0)
    + 0.30 * rain(pixels + 36.0, vec2(64.0, 103.0), uTime * 245.0, 31.0))
    * exposure * mix(0.61, 1.0, gust);

  float strikeTime = mod(uTime + 1.55, 6.2) - 1.92;
  float strike = exp(-abs(strikeTime) * 35.0) + 0.43 * exp(-abs(strikeTime - 0.14) * 40.0);
  float lightning = strike * 0.52 * glowAt(p, vec2(0.932, 0.143), vec2(0.29, 0.245));

  // The electrical charge is pinned to the painted arrowhead.
  vec2 arrow = pixels - vec2(1034.0, 449.0);
  float seed = floor(uTime * 12.0);
  float jitter = hash(vec2(seed, 7.0)) * 14.0 - 7.0;
  vec2 joint = vec2(-21.0, -6.0 + jitter);
  float wire = min(filament(arrow, vec2(3.0, -1.0), joint),
    filament(arrow, joint, vec2(-36.0, -12.0 - jitter)));
  wire = min(wire, filament(arrow, vec2(-2.0, 2.0), vec2(-13.0 + jitter, 14.0)));
  float charge = 0.30 + 0.46 * smoothstep(0.05, 0.83, sin(uTime * 4.7));
  float spark = charge * ((1.0 - smoothstep(1.1, 3.1, wire)) * 0.78
    + 0.24 * glowAt(arrow, vec2(-8.0, 0.0), vec2(57.0, 32.0)));

  vec3 color = vec3(0.56, 0.68, 0.83) * haze;
  color = mix(color, vec3(0.69, 0.81, 0.95), drops);
  color = mix(color, vec3(0.67, 0.80, 1.0), lightning);
  color = mix(color, vec3(0.56, 0.78, 1.0), spark);
  float alpha = 1.0 - (1.0 - haze) * (1.0 - drops) * (1.0 - lightning) * (1.0 - spark);
  gl_FragColor = vec4(color, alpha);
}
`;

export function attachStormTrackerPortraitShader(scene) {
  return attachShaderLayer(scene, FRAGMENT_SHADER, {
    className: 'hero-portrait-shader storm-tracker-portrait-shader', width: 448, height: 560,
  });
}
