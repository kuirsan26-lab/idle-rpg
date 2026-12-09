// Координаты относятся к исходному фону, включая наклон лавовых каскадов.
export const VOLCANO_ATMOSPHERE = `
float lavaFlow(vec2 uv, vec2 start, vec2 end, float halfWidth, float phase) {
  vec2 path = end - start;
  vec2 relative = uv - start;
  float along = dot(relative, path) / dot(path, path);
  float across = (relative.x * path.y - relative.y * path.x) / length(path);
  float edge = 1.0 - smoothstep(halfWidth * 0.30, halfWidth, abs(across));
  float ends = smoothstep(0.0, 0.14, along) * (1.0 - smoothstep(0.84, 1.0, along));
  float pulse = 0.5 + 0.5 * sin(along * 24.0 - uTime * 8.0 + phase + across * 52.0);
  float threads = 0.70 + 0.30 * sin(across * 460.0 + along * 4.0);
  return edge * ends * threads * (0.05 + 0.46 * pulse * pulse * pulse);
}

float risingEmbers(vec2 uv, vec2 source, float spread, float height, float phase) {
  if (abs(uv.x - source.x) > spread + 0.020 || uv.y < source.y - height - 0.02 || uv.y > source.y + 0.02) return 0.0;
  float embers = 0.0;
  for (int i = 0; i < 5; i++) {
    float index = float(i);
    float life = fract(uTime * (0.20 + index * 0.027) + index * 0.381 + phase);
    float x = sin(index * 28.7 + phase * 14.0) * spread * 0.8;
    x += sin(life * 7.6 + index * 2.2) * 0.015;
    vec2 position = source + vec2(x, -life * height);
    vec2 delta = (uv - position) / vec2(0.0055, 0.007);
    float d = dot(delta, delta);
    float fade = smoothstep(0.01, 0.11, life) * (1.0 - smoothstep(0.48, 1.0, life));
    embers += fade * (0.18 * (1.0 - smoothstep(0.0, 1.0, d)) + 0.74 * (1.0 - smoothstep(0.0, 0.19, d)));
  }
  return embers;
}

vec4 ambientDetails(vec2 uv) {
  float flow = lavaFlow(uv, vec2(0.918, 0.248), vec2(0.868, 0.401), 0.026, 0.4)
             + lavaFlow(uv, vec2(0.835, 0.412), vec2(0.811, 0.516), 0.023, 1.2)
             + lavaFlow(uv, vec2(0.607, 0.452), vec2(0.594, 0.513), 0.011, 2.6)
             + lavaFlow(uv, vec2(0.060, 0.451), vec2(0.130, 0.513), 0.017, 1.7);
  float sparks = risingEmbers(uv, vec2(0.15, 0.532), 0.105, 0.30, 0.13)
               + risingEmbers(uv, vec2(0.57, 0.539), 0.121, 0.28, 0.59)
               + risingEmbers(uv, vec2(0.837, 0.527), 0.095, 0.36, 0.81);
  return vec4(flow * vec3(1.0, 0.71, 0.27) + sparks * vec3(1.0, 0.49, 0.10), max(flow, sparks));
}
`;
