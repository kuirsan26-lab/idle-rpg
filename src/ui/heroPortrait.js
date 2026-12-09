import { attachWarriorPortraitMotion } from './warriorPortraitMotion.js';

// Координаты и размеры заданы в процентах исходной иллюстрации.
const PORTRAIT_SCENES = {
  novice: {
    ratio: 900 / 1125,
    layers: [
      ['mist', 36, 73, 71, 13],
      ['glow', 73, 64.5, 37, 26],
      ['reflection', 72, 71, 36, 8],
      ['flame', 73.1, 64.8, 11, 12],
      ['embers', 73, 62.5],
    ],
  },
  warrior_class: {
    ratio: 900 / 1125,
    motion: attachWarriorPortraitMotion,
    layers: [
      ['wind', 35, 29, 68, 23],
      ['smoke', 90.5, 40, 13, 17],
      ['glow', 91, 48, 30, 26],
      ['reflection', 85, 86.7, 42, 8],
      ['flame', 91, 49.3, 10.5, 11],
      ['embers', 91.4, 45.4],
    ],
  },
  rogue_class: {
    ratio: 1122 / 1402,
    storm: true,
    layers: [
      ['lantern', 88.4, 20, 15, 20],
      ['window', 81.8, 35, 3.8, 7.3],
      ['window', 81.8, 50.9, 3.5, 6],
      ['window', 73.5, 47.8, 1.7, 3.5],
      ['reflection', 78.9, 63.5, 7.3, 19],
      ['ripple', 79, 67, 6, 1.7],
      ['ripple', 82.4, 74, 5, 1.4],
      ['ripple', 86, 93.8, 12, 2.8],
    ],
  },
};

export function createHeroPortrait(image, artId) {
  const config = PORTRAIT_SCENES[artId];
  if (!config) return { element: image };

  const view = document.createElement('div');
  view.className = 'hero-portrait-view';
  const scene = document.createElement('div');
  scene.className = 'hero-portrait-scene';
  scene.style.setProperty('--hero-portrait-ratio', config.ratio);
  scene.append(image);
  const dispose = config.motion?.(scene, image);

  const effects = document.createElement('div');
  effects.className = 'hero-portrait-fx';
  effects.setAttribute('aria-hidden', 'true');
  config.layers.forEach(([kind, x, y, width, height], index) => {
    const layer = document.createElement('span');
    layer.className = `hero-portrait-effect hero-portrait-${kind}`;
    layer.style.setProperty('--hero-fx-x', x + '%');
    layer.style.setProperty('--hero-fx-y', y + '%');
    if (width) layer.style.setProperty('--hero-fx-width', width + '%');
    if (height) layer.style.setProperty('--hero-fx-height', height + '%');
    layer.style.setProperty('--hero-fx-delay', -(index * .53) + 's');
    effects.append(layer);
  });
  scene.append(effects);
  view.append(scene);

  if (config.storm) {
    const weather = document.createElement('div');
    weather.className = 'hero-weather';
    weather.setAttribute('aria-hidden', 'true');
    const rain = document.createElement('div');
    rain.className = 'hero-weather-rain';
    weather.append(rain);
    view.append(weather);
  }
  return { element: view, dispose };
}
