import { attachShaderLayer } from './shaderLayer.js';

const FRAGMENT_SHADER = `
precision highp float;
uniform sampler2D uPortrait;
uniform float uTime;
varying vec2 vPortrait;

float ellipse(vec2 p, vec2 center, vec2 radius) {
  vec2 q = (p - center) / radius;
  return 1.0 - smoothstep(0.0, 1.0, dot(q, q));
}

float hash(vec2 cell) {
  return fract(sin(dot(cell, vec2(127.1, 311.7))) * 43758.5453);
}

float windLayer(vec2 p, float speed, float salt) {
  vec2 drift = vec2(p.x - uTime * speed, p.y + p.x * 0.09 + uTime * 2.0);
  vec2 size = vec2(147.0, 105.0);
  vec2 cell = floor(drift / size) + salt;
  float seed = hash(cell);
  vec2 center = mix(vec2(0.2), vec2(0.8), vec2(seed, hash(cell + 71.0)));
  vec2 q = (fract(drift / size) - center) * size;
  q.y += 3.0 * sin(uTime * 1.7 + seed * 23.0);
  vec2 streak = q / vec2(8.0 + seed * 11.0, 1.1 + seed);
  float pulse = 0.48 + 0.52 * sin(uTime * 1.3 + seed * 24.0);
  return (1.0 - smoothstep(0.0, 1.0, dot(streak, streak))) * max(0.0, pulse);
}

void main() {
  vec2 p = vPortrait * vec2(1122.0, 1402.0);
  vec3 original = texture2D(uPortrait, vPortrait).rgb;
  float luma = dot(original, vec3(0.2126, 0.7152, 0.0722));
  float firelight = 0.68 + 0.16 * sin(uTime * 5.6)
                         + 0.09 * sin(uTime * 9.7 + 0.8)
                         + 0.06 * sin(uTime * 16.3);

  float rim = ellipse(p, vec2(1009.0, 668.0), vec2(105.0, 59.0));
  float coals = ellipse(p, vec2(1015.0, 680.0), vec2(61.0, 34.0));
  float flame = ellipse(p, vec2(1015.0, 606.0), vec2(67.0, 106.0));
  float emberColor = smoothstep(0.13, 0.55, original.r - original.b);
  float brazier = (rim * 0.2 + coals * 0.22 + flame * 0.14) * emberColor;

  float chestX = 486.0 + 5.0 * sin(uTime * 3.7);
  float armor = ellipse(p, vec2(355.0, 601.0), vec2(40.0, 29.0)) * 0.24
              + ellipse(p, vec2(chestX, 678.0), vec2(54.0, 53.0)) * 0.34
              + ellipse(p, vec2(350.0, 747.0), vec2(40.0, 17.0)) * 0.16
              + ellipse(p, vec2(648.0, 803.0), vec2(24.0, 31.0)) * 0.27;
  float bladeEdge = 466.0 + (p.y - 890.0) * 0.105;
  float bladeLight = 1037.0 + 57.0 * sin(uTime * 3.1 + 0.6);
  float sword = ellipse(vec2(p.x - bladeEdge, p.y), vec2(0.0, bladeLight), vec2(9.0, 148.0)) * 0.36
              + ellipse(p, vec2(454.0, 867.0), vec2(51.0, 8.0)) * 0.26;
  float warm = (brazier + (armor + sword) * smoothstep(0.14, 0.61, luma)) * firelight * 1.15;

  float space = 1.0 - 0.78 * ellipse(p, vec2(503.0, 548.0), vec2(240.0, 300.0));
  float wind = (0.27 * windLayer(p, 54.0, 0.0)
              + 0.16 * windLayer(p + vec2(54.0, 33.0), 33.0, 17.0)) * space;
  vec3 glow = warm * vec3(1.0, 0.65, 0.32) + wind * vec3(0.78, 0.85, 0.92);
  gl_FragColor = vec4(glow, min(warm + wind, 1.0));
}
`;

export function attachWarriorPortraitShader(scene, image) {
  return attachShaderLayer(scene, FRAGMENT_SHADER, {
    className: 'hero-portrait-shader', width: 512, height: 640, image,
  });
}
