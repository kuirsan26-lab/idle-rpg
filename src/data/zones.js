/**
 * Зоны: 5 линейных зон, каждая из 20 волн + финальный босс (волна 21 зоны)
 * Зоны разблокируются последовательно после победы над боссом предыдущей зоны.
 */

export const ZONES = [
  {
    id: 'forest',
    name: 'Тёмный Лес',
    nameEn: 'Dark Forest',
    icon: '🌑',
    waves: 20,
    mobPool: ['goblin', 'slime', 'skeleton'],
    bossId: 'boss_forest_guardian',
    bgKey: 'arena_forest',
    unlocked: true,
  },
  {
    id: 'catacombs',
    name: 'Катакомбы',
    nameEn: 'Catacombs',
    icon: '💀',
    waves: 20,
    mobPool: ['skeleton', 'orc', 'demon'],
    bossId: 'boss_undead_king',
    bgKey: 'arena_catacombs',
    unlocked: false,
  },
  {
    id: 'volcano',
    name: 'Вулканические Пещеры',
    nameEn: 'Volcanic Caves',
    icon: '🔥',
    waves: 20,
    mobPool: ['troll', 'dragonling', 'demon'],
    bossId: 'boss_fire_titan',
    bgKey: 'arena_volcano',
    unlocked: false,
  },
  {
    id: 'skyfort',
    name: 'Небесная Крепость',
    nameEn: 'Sky Fortress',
    icon: '⚡',
    waves: 20,
    mobPool: ['dragonling', 'dragon', 'lich'],
    bossId: 'boss_dark_archangel',
    bgKey: 'arena_skyfort',
    unlocked: false,
  },
  {
    id: 'abyss',
    name: 'Бездна',
    nameEn: 'The Abyss',
    icon: '🌀',
    waves: 20,
    mobPool: ['lich', 'dragon', 'archdemon'],
    bossId: 'boss_chaos_lord',
    bgKey: 'arena_abyss',
    unlocked: false,
  },
];

export const ZONES_MAP = new Map(ZONES.map(z => [z.id, z]));
export const ZONE_IDS  = ZONES.map(z => z.id);

export function createZonesProgress(saved = {}) {
  return Object.fromEntries(ZONES.map(({ id, unlocked }) => [id, {
    wavesCleared: 0,
    bossDefeated: false,
    unlocked: Boolean(unlocked),
    ...saved?.[id],
  }]));
}
