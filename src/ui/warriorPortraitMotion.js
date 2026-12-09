// Области исходной иллюстрации 900×1125.
const CAPE = { x: 122, y: 686, width: 152, height: 192, file: 'warrior_portrait_cape.png' };
const FIRE = { x: 750, y: 369, width: 148, height: 173, file: 'warrior_portrait_fire.png' };
const ARMOR = { x: 297, y: 400, width: 308, height: 226 };
const SWORD = { x: 357, y: 671, width: 85, height: 306 };
const FRAME_INTERVAL = 1000 / 16;
const LOOP_FRAMES = 120;
const POSE_COUNT = 8;

// Время в секундах и номер кадра. Два порыва используют один лист.
const CAPE_CUES = [[0, 0], [1, 1], [1.13, 2], [1.26, 3], [1.39, 4], [1.59, 5],
  [1.76, 6], [1.94, 7], [2.12, 0], [4.1, 1], [4.23, 2], [4.41, 5],
  [4.57, 6], [4.73, 7], [4.9, 0]];
// Один индекс задаёт и кадр пламени, и рисунок его отражений.
const FIRE_FRAMES = [0, 0, 1, 2, 3, 4, 4, 5, 6, 7, 0, 1, 2, 3, 4, 5, 5, 6, 7, 7];
const REFLECTIONS = [
  { strength: .18, armorShift: -4, bladeCenter: 848, bladeLength: 80 },
  { strength: .34, armorShift: -2, bladeCenter: 831, bladeLength: 92 },
  { strength: .58, armorShift: 0, bladeCenter: 813, bladeLength: 105 },
  { strength: .86, armorShift: 2, bladeCenter: 798, bladeLength: 115 },
  { strength: 1.15, armorShift: 4, bladeCenter: 784, bladeLength: 125 },
  { strength: .78, armorShift: 3, bladeCenter: 803, bladeLength: 105 },
  { strength: .39, armorShift: 2, bladeCenter: 825, bladeLength: 90 },
  { strength: .26, armorShift: -1, bladeCenter: 839, bladeLength: 84 },
];

function influence(x, y, centerX, centerY, radiusX, radiusY) {
  const distance = Math.min(1, Math.hypot((x - centerX) / radiusX, (y - centerY) / radiusY));
  return Math.cos(distance * Math.PI) * .5 + .5;
}

async function loadAtlas({ file, width, height }) {
  const atlas = new Image();
  atlas.src = `/sprites/heroes/${file}`;
  try {
    await atlas.decode();
    return atlas.naturalWidth === width * POSE_COUNT && atlas.naturalHeight === height ? atlas : null;
  } catch {
    return null;
  }
}

function paintAtlasFrame(context, image, atlas, { x, y, width, height }, frame) {
  context.drawImage(image, x, y, width, height, x, y, width, height);
  context.drawImage(atlas, frame * width, 0, width, height, x, y, width, height);
}

function armorMask(x, y, { armorShift }) {
  const litX = x - armorShift;
  return Math.max(
    influence(x, y, 463, 429, 17, 26) * .75,
    influence(litX, y, 455, 553, 43, 36),
    influence(litX, y, 545, 541, 17, 20) * 1.2,
    influence(x, y, 326, 520, 20, 17) * .48,
  );
}

function swordMask(x, y, { bladeCenter, bladeLength }) {
  const edge = 410 + (y - 704) * .058;
  return Math.max(
    influence(x, y, 402, 686, 38, 6) * .7,
    influence(x - edge, y, 0, bladeCenter, 7, bladeLength) * 1.25,
  );
}

function prepareMetalFrames(context, { x, y, width, height }, mask) {
  const source = context.getImageData(x, y, width, height).data;
  return REFLECTIONS.map(pose => {
    const frame = context.createImageData(width, height);
    frame.data.set(source);
    for (let row = 0; row < height; row++) {
      for (let col = 0; col < width; col++) {
        const i = (row * width + col) * 4;
        const metal = Math.max(0, (source[i + 1] + source[i + 2] - 64) / 180);
        const light = mask(x + col, y + row, pose) * metal * (1 - source[i] / 310) * pose.strength;
        frame.data[i] += light * 67;
        frame.data[i + 1] += light * 43;
        frame.data[i + 2] += light * 23;
      }
    }
    return frame;
  });
}

export function attachWarriorPortraitMotion(scene, image) {
  const canvas = document.createElement('canvas');
  canvas.className = 'hero-portrait-motion';
  canvas.setAttribute('aria-hidden', 'true');
  const context = canvas.getContext('2d', { alpha: false, willReadFrequently: true });
  if (!context) return;
  scene.append(canvas);

  let capeAtlas;
  let fireAtlas;
  let previousCape = -1;
  let previousFire = -1;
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
    if (!armor) {
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      context.drawImage(image, 0, 0);
      armor = prepareMetalFrames(context, ARMOR, armorMask);
      sword = prepareMetalFrames(context, SWORD, swordMask);
      canvas.dataset.ready = '';
    }
    startTime ??= now;
    const frame = Math.floor((now - startTime) / FRAME_INTERVAL) % LOOP_FRAMES;
    if (frame !== previousFrame) {
      const time = frame * FRAME_INTERVAL / 1000;
      const cape = CAPE_CUES.findLast(([at]) => at <= time)[1];
      if (capeAtlas && cape !== previousCape) {
        paintAtlasFrame(context, image, capeAtlas, CAPE, cape);
        previousCape = cape;
      }
      const fire = fireAtlas ? FIRE_FRAMES[frame % FIRE_FRAMES.length] : 0;
      if (fire !== previousFire) {
        if (fireAtlas) paintAtlasFrame(context, image, fireAtlas, FIRE, fire);
        context.putImageData(armor[fire], ARMOR.x, ARMOR.y);
        context.putImageData(sword[fire], SWORD.x, SWORD.y);
        previousFire = fire;
      }
      previousFrame = frame;
    }
    request = requestAnimationFrame(paint);
  }

  Promise.all([image.decode(), loadAtlas(CAPE), loadAtlas(FIRE)]).then(([, cape, fire]) => {
    if (disposed || image.naturalWidth !== 900 || image.naturalHeight !== 1125) return;
    capeAtlas = cape;
    fireAtlas = fire;
    observer.observe(canvas);
  }).catch(() => canvas.remove());

  return () => {
    disposed = true;
    observer.disconnect();
    cancelAnimationFrame(request);
  };
}
