// Области исходной иллюстрации 900×1125.
const CAPE = { x: 110, y: 650, width: 168, height: 236 };
const ARMOR = { x: 297, y: 400, width: 308, height: 226 };
const SWORD = { x: 357, y: 671, width: 85, height: 306 };
const FRAME_INTERVAL = 1000 / 16;
const LOOP_FRAMES = 120;

// Время в секундах и сила движения или отсвета.
const CAPE_CUES = [[0, 0], [.65, 0], [1.65, 1], [2.28, -.16], [3.4, 0], [4.25, .6], [5.1, -.13], [6.25, 0], [7.5, 0]];
const FIRE_CUES = [[0, .28], [.95, .25], [1.18, .8], [1.41, .38], [2.22, .45], [2.53, 1],
  [2.82, .35], [3.85, .3], [4.25, .64], [4.53, .42], [5.37, .82], [5.65, .25], [6.8, .36], [7.5, .28]];

function sampleCues(cues, time) {
  const end = cues.findIndex(([at]) => at > time);
  const [startTime, startValue] = cues[end - 1];
  const [endTime, endValue] = cues[end];
  const t = (time - startTime) / (endTime - startTime);
  return startValue + (endValue - startValue) * t * t * (3 - 2 * t);
}

function influence(x, y, centerX, centerY, radiusX, radiusY) {
  const distance = Math.min(1, Math.hypot((x - centerX) / radiusX, (y - centerY) / radiusY));
  return Math.cos(distance * Math.PI) * .5 + .5;
}

function readPatch(context, { x, y, width, height }) {
  const source = context.getImageData(x, y, width, height);
  const frame = context.createImageData(width, height);
  frame.data.set(source.data);
  return { x, y, width, height, source: source.data, frame };
}

function prepareCape(context) {
  const patch = readPatch(context, CAPE);
  const { x, y, width, height } = patch;
  const weights = new Float32Array(width * height);
  for (let row = 1; row < height - 1; row++) {
    for (let col = 1; col < width - 1; col++) {
      const px = x + col;
      const py = y + row;
      const hem = influence(px, py, 219, 806, 69, 108);
      const side = Math.min(1, (width - 1 - col) / 26);
      weights[row * width + col] = hem * side;
    }
  }
  return { ...patch, weights };
}

function paintCape(context, { x, y, width, height, source, frame, weights }, gust) {
  for (let row = 1; row < height - 1; row++) {
    for (let col = 1; col < width - 1; col++) {
      const index = row * width + col;
      const lift = weights[index] * gust;
      if (!weights[index]) continue;

      const sampleX = Math.max(0, Math.min(width - 1.001, col + lift * 9));
      const sampleY = Math.max(0, Math.min(height - 1.001, row + lift * 5));
      const left = Math.floor(sampleX);
      const top = Math.floor(sampleY);
      const fx = sampleX - left;
      const fy = sampleY - top;
      const upper = (top * width + left) * 4;
      const lower = upper + width * 4;
      for (let channel = 0; channel < 3; channel++) {
        const a = source[upper + channel] * (1 - fx) + source[upper + channel + 4] * fx;
        const b = source[lower + channel] * (1 - fx) + source[lower + channel + 4] * fx;
        frame.data[index * 4 + channel] = a * (1 - fy) + b * fy;
      }
    }
  }
  context.putImageData(frame, x, y);
}

function armorMask(x, y) {
  return Math.max(
    influence(x, y, 464, 429, 17, 26) * .75,
    influence(x, y, 455, 556, 49, 41),
    influence(x, y, 546, 541, 21, 21) * 1.2,
    influence(x, y, 326, 520, 20, 17) * .65,
  );
}

function swordMask(x, y) {
  const edge = 410 + (y - 704) * .058;
  return Math.max(
    influence(x, y, 402, 686, 38, 6) * .7,
    influence(x - edge, y, 0, 804, 7, 112) * 1.25,
  );
}

function prepareMetal(context, bounds, mask) {
  const patch = readPatch(context, bounds);
  const { x, y, width, height, source } = patch;
  const weights = new Float32Array(width * height);
  for (let row = 0; row < height; row++) {
    for (let col = 0; col < width; col++) {
      const i = row * width + col;
      const r = source[i * 4];
      const g = source[i * 4 + 1];
      const b = source[i * 4 + 2];
      const metal = Math.max(0, (g + b - 64) / 180);
      weights[i] = mask(x + col, y + row) * metal * (1 - r / 310);
    }
  }
  return { ...patch, weights };
}

function paintMetal(context, { x, y, source, frame, weights }, brightness) {
  for (let i = 0; i < weights.length; i++) {
    if (!weights[i]) continue;
    const light = weights[i] * brightness;
    frame.data[i * 4] = source[i * 4] + light * 67;
    frame.data[i * 4 + 1] = source[i * 4 + 1] + light * 43;
    frame.data[i * 4 + 2] = source[i * 4 + 2] + light * 23;
  }
  context.putImageData(frame, x, y);
}

export function attachWarriorPortraitMotion(scene, image) {
  const canvas = document.createElement('canvas');
  canvas.className = 'hero-portrait-motion';
  canvas.setAttribute('aria-hidden', 'true');
  const context = canvas.getContext('2d', { alpha: false, willReadFrequently: true });
  if (!context) return;
  scene.append(canvas);

  let cape;
  let armor;
  let sword;
  let startTime;
  let request;
  let previousFrame = -1;
  let disposed = false;
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) {
      cancelAnimationFrame(request);
      request = undefined;
      startTime = undefined;
      previousFrame = -1;
      return;
    }
    if (request === undefined) request = requestAnimationFrame(paint);
  });

  function paint(now) {
    if (!cape) {
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      context.drawImage(image, 0, 0);
      cape = prepareCape(context);
      armor = prepareMetal(context, ARMOR, armorMask);
      sword = prepareMetal(context, SWORD, swordMask);
      canvas.dataset.ready = '';
    }
    startTime ??= now;
    const frame = Math.floor((now - startTime) / FRAME_INTERVAL) % LOOP_FRAMES;
    if (frame !== previousFrame) {
      const time = frame * FRAME_INTERVAL / 1000;
      const light = sampleCues(FIRE_CUES, time);
      paintCape(context, cape, sampleCues(CAPE_CUES, time));
      paintMetal(context, armor, light);
      paintMetal(context, sword, light);
      previousFrame = frame;
    }
    request = requestAnimationFrame(paint);
  }

  // Границы областей рассчитаны на исходный размер этого портрета.
  image.decode().then(() => {
    if (!disposed && image.naturalWidth === 900 && image.naturalHeight === 1125) observer.observe(canvas);
  }).catch(() => canvas.remove());

  return () => {
    disposed = true;
    observer.disconnect();
    cancelAnimationFrame(request);
  };
}
