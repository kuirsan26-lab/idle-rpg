import { ZONES } from './zones.js';

export const BIOME_TYPES = {
  forest: ['🌿', 'Лес'],
  underground: ['💀', 'Подземелье'],
  fire: ['🔥', 'Огонь'],
  ice: ['❄', 'Лёд'],
  sky: ['☁', 'Небо'],
  abyss: ['🌀', 'Бездна'],
  swamp: ['☣', 'Болото'],
  wasteland: ['✊', 'Пустошь'],
  crystal: ['💎', 'Кристаллы'],
};

// Все координаты заданы в процентах от размеров иллюстрации.
// area: центр и размер области наведения. effects: тип и координаты эффекта.
const locations = {
  forest: {
    type: 'forest', point: [24, 38], area: [23, 24, 28, 29], light: '#b3f864',
    effects: [['moon', 24.4, 18.7], ['fireflies', 22, 27], ['fireflies', 30, 25]],
  },
  catacombs: {
    type: 'underground', point: [43, 58], area: [41, 43, 16, 22], light: '#ffac64',
    effects: [['torch', 37.2, 45.1], ['torch', 45.1, 45.1]],
  },
  volcano: {
    type: 'fire', point: [66, 54], area: [64, 40, 23, 25], light: '#ff6235',
    effects: [['lava', 64.1, 39], ['embers', 64.1, 34], ['embers', 68, 38]],
  },
  skyfort: {
    type: 'sky', point: [82, 29], area: [82, 17, 26, 24], light: '#e1c0ff',
    effects: [['cloud', 76, 20], ['cloud', 89, 24], ['cloud', 82, 27]],
  },
  abyss: {
    type: 'abyss', point: [49, 83], area: [46, 70, 24, 22], light: '#cf6aff',
    effects: [['portal', 46.7, 71.2], ['arcane', 48.5, 68]],
  },
  tundra: {
    type: 'ice', point: [47, 24], area: [49, 13, 30, 18], light: '#9bd8ff',
    effects: [['snow', 47, 13], ['snow', 57, 12]],
  },
  swamp: {
    type: 'swamp', point: [16, 66], area: [16, 53, 26, 23], light: '#a8d84d',
    effects: [['mist', 17, 54], ['mist', 10, 58], ['bubbles', 14.5, 53]],
  },
  titans: {
    type: 'wasteland', point: [83, 87], area: [79, 74, 25, 23], light: '#ffc691',
    effects: [['dust', 76, 78], ['dust', 83, 81]],
  },
  crystals: {
    type: 'crystal', point: [88, 63], area: [88, 45, 21, 25], light: '#f5a1ff',
    effects: [['crystal', 90, 34], ['crystal', 84.9, 41], ['crystal', 93, 43]],
  },
};

// Возможные зоны из концепта. Появление ID в ZONES делает зону игровой.
const previews = [
  { id: 'tundra', name: 'Ледяная тундра', nameEn: 'Ice Tundra', from: 'forest',
    description: 'Заснеженные перевалы и ледяные вершины на севере.' },
  { id: 'swamp', name: 'Заражённые болота', nameEn: 'Infected Swamps', from: 'forest',
    description: 'Затопленные руины среди ядовитых топей.' },
  { id: 'titans', name: 'Пустоши титанов', nameEn: 'Titan Wastes', from: 'abyss',
    description: 'Каменистая пустыня с исполинскими статуями.' },
  { id: 'crystals', name: 'Хрустальный каньон', nameEn: 'Crystal Canyon', from: 'volcano',
    description: 'Глубокое ущелье, освещённое зарослями кристаллов.' },
];

export const WORLD_BIOMES = [
  ...ZONES.map((zone, index) => ({ ...locations[zone.id], ...zone, from: ZONES[index - 1]?.id })),
  ...previews.filter(zone => !ZONES.some(live => live.id === zone.id))
    .map(zone => ({ ...locations[zone.id], ...zone, upcoming: true })),
];
