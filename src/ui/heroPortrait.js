import { attachWarriorPortraitShader } from './warriorPortraitShader.js';
import { attachTrackerPortraitShader } from './trackerPortraitShader.js';
import { attachStormTrackerPortraitShader } from './stormTrackerPortraitShader.js';

// Координаты и размеры заданы в процентах исходной иллюстрации.
const PORTRAIT_SCENES = {
  archer_class: {
    ratio: 1122 / 1402,
    layers: [
      ['mist', 64, 67, 38, 19],
      ['mist', 19, 79, 43, 13],
      ['lantern', 82.7, 55.8, 24, 21],
    ],
  },
  ranger_class: {
    ratio: 1122 / 1402,
    layers: [
      ['mist', 84, 51, 37, 23],
      ['mist', 92, 63, 32, 14],
      ['firefly', 14, 51],
      ['firefly', 20.6, 43.2],
      ['firefly', 14.8, 59.6],
      ['firefly', 74.6, 51.2],
      ['firefly', 88.5, 58.8],
      ['firefly', 78.6, 63.8],
    ],
  },
  tracker_class: {
    ratio: 1122 / 1402,
    motion: attachTrackerPortraitShader,
    layers: [
      ['mist', 83, 44, 37, 17],
      ['mist', 89, 63, 30, 14],
      ['leaf', 79, 37],
      ['leaf', 88, 32],
      ['leaf', 95, 39],
      ['leaf', 82, 45],
    ],
  },
  storm_tracker_class: {
    ratio: 1122 / 1402,
    motion: attachStormTrackerPortraitShader,
    weather: 'storm',
    layers: [
      ['mist', 89, 55, 37, 17],
      ['mist', 87, 73, 35, 18],
      ['crystal', 92.1, 32, 13, 9],
    ],
  },
  sniper_class: {
    ratio: 1122 / 1402,
    layers: [
      ['mist', 86, 35, 38, 16],
      ['mist', 96, 42, 27, 14],
      ['mote', 72, 31],
      ['mote', 83, 25],
      ['mote', 91, 38],
    ],
  },
  mage_class: {
    ratio: 1122 / 1402,
    layers: [
      ['crystal', 70.7, 20.2, 20, 16],
      ['glow', 92.4, 48, 21, 17],
      ['flame', 92.4, 49.6, 2.4, 3.8],
    ],
  },
  druid_class: {
    ratio: 1122 / 1402,
    layers: [
      ['mist', 91, 37, 22, 32],
      ['firefly', 82, 25],
      ['firefly', 92, 33],
      ['firefly', 87, 43],
      ['firefly', 77, 52],
      ['firefly', 95, 55],
    ],
  },
  alchemist_class: {
    ratio: 1122 / 1402,
    layers: [
      ['steam', 78.9, 39, 13, 16],
      ['glow', 80.4, 51.8, 21, 17],
      ['flame', 80.4, 52.5, 2.8, 2.6],
      ['mote', 76, 35],
      ['mote', 84, 37],
    ],
  },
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
    ratio: 1122 / 1402,
    motion: attachWarriorPortraitShader,
    layers: [],
  },
  berserker_class: {
    ratio: 1122 / 1402,
    weather: 'rain',
    layers: [
      ['glow', 73.6, 48, 7, 6],
      ['glow', 94.1, 67, 21, 21],
      ['reflection', 87.5, 85.6, 22, 6],
      ['ripple', 44.2, 77.1, 4.5, 1],
      ['ripple', 55, 87.8, 7, 1.6],
      ['ripple', 82.4, 90.5, 6, 1.4],
    ],
  },
  destroyer_class: {
    ratio: 1122 / 1402,
    layers: [
      ['mist', 27, 80, 31, 12],
      ['mist', 67, 65, 24, 15],
      ['steam', 94, 54, 17, 18],
      ['glow', 93.3, 58.2, 20, 12],
      ['embers', 91, 56.9],
      ['embers', 84.9, 55.8],
      ['reflection', 79.1, 25.5, 14, 4],
    ],
  },
  paladin_class: {
    ratio: 1122 / 1402,
    layers: [
      ['mist', 76, 25, 29, 22],
      ['glow', 83, 46, 26, 22],
      ['flame', 76.5, 48.3, 1.5, 2.4],
      ['flame', 79.2, 46.5, 1.6, 2.8],
      ['flame', 82.9, 42.8, 2.2, 3.8],
      ['flame', 86.4, 45.8, 1.6, 2.7],
    ],
  },
  rogue_class: {
    ratio: 1122 / 1402,
    weather: 'storm',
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
  assassin_class: {
    ratio: 1122 / 1402,
    layers: [
      ['mist', 87, 26, 40, 16],
      ['window', 96, 38.2, 6, 8],
      ['window', 90.3, 56.9, 3.2, 5],
      ['mote', 85, 29],
      ['mote', 92, 45],
    ],
  },
  thief_class: {
    ratio: 1122 / 1402,
    layers: [
      ['glow', 93, 42.8, 19, 17],
      ['flame', 92.4, 41.5, 2.3, 4],
      ['mote', 87, 35],
      ['mote', 93, 38],
      ['mote', 88, 47],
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

  if (config.weather) {
    const weather = document.createElement('div');
    weather.className = 'hero-weather';
    weather.dataset.weather = config.weather;
    weather.setAttribute('aria-hidden', 'true');
    const rain = document.createElement('div');
    rain.className = 'hero-weather-rain';
    weather.append(rain);
    view.append(weather);
  }
  return { element: view, dispose };
}
