const VERTEX_SHADER = `
attribute vec2 aPosition;
varying vec2 vPortrait;

void main() {
  vPortrait = vec2(aPosition.x + 1.0, 1.0 - aPosition.y) * 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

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
  vec2 p = vPortrait * vec2(900.0, 1125.0);
  vec3 original = texture2D(uPortrait, vPortrait).rgb;
  float luma = dot(original, vec3(0.2126, 0.7152, 0.0722));
  float firelight = 0.68 + 0.16 * sin(uTime * 5.6)
                         + 0.09 * sin(uTime * 9.7 + 0.8)
                         + 0.06 * sin(uTime * 16.3);

  float rim = ellipse(p, vec2(819.0, 554.0), vec2(73.0, 40.0));
  float coals = ellipse(p, vec2(823.0, 567.0), vec2(43.0, 22.0));
  float emberColor = smoothstep(0.13, 0.55, original.r - original.b);
  float brazier = (rim * 0.2 + coals * 0.22) * emberColor;

  float chestX = 455.0 + 5.0 * sin(uTime * 3.7);
  float armor = ellipse(p, vec2(467.0, 432.0), vec2(13.0, 33.0)) * 0.17
              + ellipse(p, vec2(chestX, 556.0), vec2(47.0, 41.0)) * 0.34
              + ellipse(p, vec2(546.0, 541.0), vec2(20.0, 21.0)) * 0.29
              + ellipse(p, vec2(591.0, 828.0), vec2(17.0, 39.0)) * 0.16;
  float bladeEdge = 410.0 + (p.y - 704.0) * 0.058;
  float bladeLight = 807.0 + 33.0 * sin(uTime * 3.1 + 0.6);
  float sword = ellipse(vec2(p.x - bladeEdge, p.y), vec2(0.0, bladeLight), vec2(6.5, 108.0)) * 0.36
              + ellipse(p, vec2(402.0, 686.0), vec2(35.0, 5.5)) * 0.26;
  float warm = (brazier + (armor + sword) * smoothstep(0.14, 0.61, luma)) * firelight * 1.15;

  float space = 1.0 - 0.74 * ellipse(p, vec2(452.0, 538.0), vec2(217.0, 256.0));
  float wind = (0.27 * windLayer(p, 54.0, 0.0)
              + 0.16 * windLayer(p + vec2(54.0, 33.0), 33.0, 17.0)) * space;
  vec3 glow = warm * vec3(1.0, 0.65, 0.32) + wind * vec3(0.78, 0.85, 0.92);
  gl_FragColor = vec4(glow, min(warm + wind, 1.0));
}
`;

function compile(gl, type, source) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
  gl.deleteShader(shader);
  return null;
}

function createRenderer(gl, image) {
  const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
  const program = gl.createProgram();
  if (vertex && fragment && program) {
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
  }
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!program || !gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }

  const buffer = gl.createBuffer();
  const texture = gl.createTexture();
  const dispose = () => {
    gl.deleteTexture(texture);
    gl.deleteBuffer(buffer);
    gl.deleteProgram(program);
  };
  if (!buffer || !texture) {
    dispose();
    return null;
  }

  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, 'aPosition');
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
  gl.uniform1i(gl.getUniformLocation(program, 'uPortrait'), 0);
  const time = gl.getUniformLocation(program, 'uTime');
  gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);

  return {
    draw(seconds) {
      gl.uniform1f(time, seconds);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose,
  };
}

export function attachWarriorPortraitShader(scene, image) {
  const canvas = document.createElement('canvas');
  canvas.className = 'hero-portrait-shader';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.width = 512;
  canvas.height = 640;
  scene.append(canvas);

  let gl;
  let renderer;
  let visible = false;
  let disposed = false;
  let request;
  let startTime;

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) start();
    else stop();
  });

  function start() {
    if (!visible || request !== undefined) return;
    gl ??= canvas.getContext('webgl', { alpha: true, antialias: false, depth: false });
    if (!gl || gl.isContextLost()) return;
    renderer ??= createRenderer(gl, image);
    if (renderer) request = requestAnimationFrame(paint);
  }

  function stop() {
    cancelAnimationFrame(request);
    request = undefined;
    startTime = undefined;
  }

  function paint(now) {
    startTime ??= now;
    renderer.draw((now - startTime) / 1000);
    request = requestAnimationFrame(paint);
  }

  canvas.addEventListener('webglcontextlost', event => {
    if (disposed) return;
    event.preventDefault();
    stop();
    renderer = undefined;
  });
  canvas.addEventListener('webglcontextrestored', () => {
    if (!disposed) start();
  });

  image.decode().then(() => {
    if (!disposed) observer.observe(canvas);
  }).catch(() => canvas.remove());

  return () => {
    disposed = true;
    observer.disconnect();
    stop();
    renderer?.dispose();
  };
}
