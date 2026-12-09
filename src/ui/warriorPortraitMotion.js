// Области движения на оригинале 900×1125. Точки внутри области задают
// смещение в пикселях при максимальной амплитуде.
const REGIONS = [
  {
    x: 255, y: 367, width: 350, height: 245,
    motion: (x, y) => {
      const helmet = influence(x, y, 440, 439, 94, 95, .53);
      const chest = influence(x, y, 437, 524, 162, 85);
      return [
        helmet * (11 + (445 - y) * .075),
        helmet * (-8 + (x - 440) * .075) - chest * 6,
      ];
    },
  },
  {
    x: 545, y: 198, width: 111, height: 195,
    motion: (x, y) => {
      const cloth = influence(x, y, 600, 350, 51, 83);
      return [cloth * 14, cloth * -5];
    },
  },
  {
    x: 93, y: 638, width: 201, height: 248,
    motion: (x, y) => {
      const cloth = influence(x, y, 222, 813, 69, 121);
      return [cloth * -9, cloth * -5];
    },
  },
];

const FRAME_INTERVAL = 1000 / 16;
const LOOP_FRAMES = 120;

function influence(x, y, centerX, centerY, radiusX, radiusY, core = 0) {
  const distance = Math.hypot((x - centerX) / radiusX, (y - centerY) / radiusY);
  const fade = Math.max(0, Math.min(1, (distance - core) / (1 - core)));
  return Math.cos(fade * Math.PI) * .5 + .5;
}

function prepareRegion(context, { x, y, width, height, motion }) {
  const source = context.getImageData(x, y, width, height);
  const frame = context.createImageData(width, height);
  const offsets = new Float32Array(width * height * 2);
  frame.data.set(source.data);
  for (let row = 1; row < height - 1; row++) {
    for (let col = 1; col < width - 1; col++) {
      const i = (row * width + col) * 2;
      const [dx, dy] = motion(x + col, y + row);
      // Плавно сводим смещение к нулю у внешней границы, чтобы сохранить фон.
      const edge = Math.min(1, col / 12, row / 12, (width - 1 - col) / 12, (height - 1 - row) / 12);
      offsets[i] = dx * edge;
      offsets[i + 1] = dy * edge;
    }
  }
  return { x, y, width, height, source: source.data, frame, offsets };
}

function paintRegion(context, { x, y, width, height, source, frame, offsets }, strength) {
  const pixels = frame.data;
  for (let row = 1; row < height - 1; row++) {
    for (let col = 1; col < width - 1; col++) {
      const i = (row * width + col) * 2;
      const dx = offsets[i];
      const dy = offsets[i + 1];
      if (!dx && !dy) continue;

      const sampleX = Math.max(0, Math.min(width - 1.001, col - strength * dx));
      const sampleY = Math.max(0, Math.min(height - 1.001, row - strength * dy));
      const left = Math.floor(sampleX);
      const top = Math.floor(sampleY);
      const fx = sampleX - left;
      const fy = sampleY - top;
      const upper = (top * width + left) * 4;
      const lower = upper + width * 4;
      for (let channel = 0; channel < 3; channel++) {
        const a = source[upper + channel] * (1 - fx) + source[upper + channel + 4] * fx;
        const b = source[lower + channel] * (1 - fx) + source[lower + channel + 4] * fx;
        pixels[i * 2 + channel] = a * (1 - fy) + b * fy;
      }
    }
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

  let regions;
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
    if (!regions) {
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      context.drawImage(image, 0, 0);
      regions = REGIONS.map(region => prepareRegion(context, region));
      canvas.dataset.ready = '';
    }
    startTime ??= now;
    const frame = Math.floor((now - startTime) / FRAME_INTERVAL) % LOOP_FRAMES;
    if (frame !== previousFrame) {
      const t = frame * 2 * Math.PI / LOOP_FRAMES;
      // Воин поднимает голову, коротко замирает и опускает её. Порывы
      // ветра сдвинуты по фазе, чтобы ткань не двигалась в такт герою.
      const look = Math.pow((1 - Math.cos(t)) / 2, 1.5);
      paintRegion(context, regions[0], look * 1.15 + Math.sin(t * 2) * .16);
      paintRegion(context, regions[1], (Math.sin(t * 2 + .55) - Math.sin(.55)) * .56 + Math.sin(t * 5) * .24);
      paintRegion(context, regions[2], (Math.sin(t * 2 - .7) - Math.sin(-.7)) * .57 + Math.sin(t * 5) * .12);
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
