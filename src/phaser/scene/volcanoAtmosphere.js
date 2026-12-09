// Координаты относятся к исходному фону, включая наклон лавовых каскадов.
export const VOLCANO_ATMOSPHERE = `
const float EMBER_SCALE = 0.67;

float lavaFlow(vec2 uv, vec2 start, vec2 end, float halfWidth, float phase) {
  vec2 path = end - start;
  vec2 relative = uv - start;
  float along = dot(relative, path) / dot(path, path);
  float across = (relative.x * path.y - relative.y * path.x) / length(path);
  float edge = 1.0 - smoothstep(halfWidth * 0.30, halfWidth, abs(across));
  float ends = smoothstep(0.0, 0.14, along) * (1.0 - smoothstep(0.84, 1.0, along));
  float pulse = 0.5 + 0.5 * sin(along * 21.0 - uTime * 6.6 + phase + across * 56.0);
  float threads = 0.78 + 0.22 * sin(across * 460.0 + along * 4.0);
  return edge * ends * threads * (0.04 + 0.76 * pulse * pulse);
}

float risingEmbers(vec2 uv, vec2 source, float spread, float height, float phase) {
  if (abs(uv.x - source.x) > spread + 0.13 || uv.y < source.y - height - 0.03 || uv.y > source.y + 0.05) return 0.0;
  float embers = 0.0;
  for (int i = 0; i < 6; i++) {
    float index = float(i);
    float life = fract(uTime * (0.26 + index * 0.024) + index * 0.381 + phase);
    float side = sin(index * 28.7 + phase * 14.0) * spread;
    float drift = life * 0.105 + sin(life * 6.0 + index * 2.2) * 0.015;
    vec2 position = source + vec2(side + drift, -life * height);
    vec2 delta = (uv - position) / EMBER_SCALE;
    float size = 0.85 + 0.27 * sin(index * 13.4 + phase);
    vec2 core = delta / (size * vec2(0.0065, 0.009));
    vec2 halo = delta / (size * vec2(0.021, 0.026));
    float tail = (1.0 - smoothstep(0.0, size * 0.0065, abs(delta.x + 0.36 * delta.y)))
               * step(0.0, delta.y) * (1.0 - smoothstep(0.004, 0.046, delta.y));
    float fade = smoothstep(0.01, 0.11, life) * (1.0 - smoothstep(0.63, 1.0, life));
    embers += fade * (0.93 * (1.0 - smoothstep(0.05, 0.75, dot(core, core)))
                    + 0.21 * (1.0 - smoothstep(0.0, 1.0, dot(halo, halo))) + 0.52 * tail);
  }
  return embers;
}

vec4 ambientDetails(vec2 uv) {
  float flow = lavaFlow(uv, vec2(0.918, 0.248), vec2(0.868, 0.401), 0.034, 0.4)
             + lavaFlow(uv, vec2(0.835, 0.412), vec2(0.811, 0.516), 0.030, 1.2)
             + lavaFlow(uv, vec2(0.607, 0.452), vec2(0.594, 0.513), 0.016, 2.6)
             + lavaFlow(uv, vec2(0.060, 0.451), vec2(0.130, 0.513), 0.023, 1.7);
  float sparks = risingEmbers(uv, vec2(0.16, 0.532), 0.087, 0.32, 0.13)
               + risingEmbers(uv, vec2(0.31, 0.527), 0.065, 0.33, 0.43)
               + risingEmbers(uv, vec2(0.54, 0.539), 0.112, 0.31, 0.59)
               + risingEmbers(uv, vec2(0.79, 0.527), 0.095, 0.36, 0.81);
  return vec4(flow * vec3(1.0, 0.74, 0.33) + sparks * vec3(1.0, 0.64, 0.22), max(flow, sparks));
}
`;
