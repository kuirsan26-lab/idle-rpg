const VERTEX_SHADER = `
attribute vec2 aPosition;
varying vec2 vPortrait;

void main() {
  vPortrait = vec2(aPosition.x + 1.0, 1.0 - aPosition.y) * 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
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

function createRenderer(gl, fragmentSource, image) {
  const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, fragmentSource);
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
  const texture = image ? gl.createTexture() : null;
  const dispose = () => {
    gl.deleteTexture(texture);
    gl.deleteBuffer(buffer);
    gl.deleteProgram(program);
  };
  if (!buffer || (image && !texture)) {
    dispose();
    return null;
  }

  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, 'aPosition');
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  if (image) {
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.uniform1i(gl.getUniformLocation(program, 'uPortrait'), 0);
  }
  gl.uniform1f(gl.getUniformLocation(program, 'uOpacity'), 1);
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

export function attachShaderLayer(scene, fragmentSource, { className, width, height, image }) {
  const canvas = document.createElement('canvas');
  canvas.className = className;
  canvas.setAttribute('aria-hidden', 'true');
  canvas.width = width;
  canvas.height = height;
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
    if (disposed || !visible || request !== undefined) return;
    gl ??= canvas.getContext('webgl', { alpha: true, antialias: false, depth: false });
    if (!gl || gl.isContextLost()) return;
    renderer ??= createRenderer(gl, fragmentSource, image);
    if (renderer) request = requestAnimationFrame(paint);
  }

  function stop() {
    cancelAnimationFrame(request);
    request = undefined;
    startTime = undefined;
    delete canvas.dataset.rendering;
  }

  function paint(now) {
    const firstFrame = startTime === undefined;
    startTime ??= now;
    renderer.draw((now - startTime) / 1000);
    if (firstFrame) canvas.dataset.rendering = '';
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

  if (image) {
    image.decode().then(() => {
      if (!disposed) observer.observe(canvas);
    }).catch(() => canvas.remove());
  } else observer.observe(canvas);

  return () => {
    disposed = true;
    observer.disconnect();
    stop();
    renderer?.dispose();
  };
}
