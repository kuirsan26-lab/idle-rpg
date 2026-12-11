import { CLASS_MAP } from './classes.js';

const NOVICE_ART = {
  id: 'novice', branch: 'novice', sheet: 'hero_novice_arena', frameSize: 128,
  footOrigin: 0.875, displaySize: 150, portrait: 'hero_novice_camp.jpg',
  hudPortrait: 'hero_novice_portrait.png',
};

const CLASS_ART = new Map([
  ['novice', NOVICE_ART],
  ['warrior', {
    id: 'warrior_class', branch: 'warrior', sheet: 'hero_warrior_arena', frameSize: 128,
    footOrigin: 0.875, displaySize: 150, portrait: 'hero_warrior_brazier.jpg',
    hudPortrait: 'hero_warrior_bust.png',
  }],
  ['berserker', {
    id: 'berserker_class', branch: 'warrior', sheet: 'hero_berserker_arena', frameSize: 128,
    footOrigin: 0.875, displaySize: 150, portrait: 'hero_berserker_breach.jpg',
    hudPortrait: 'hero_berserker_portrait.png',
  }],
  ['destroyer', {
    id: 'destroyer_class', branch: 'warrior', sheet: 'hero_destroyer_arena', frameSize: 128,
    footOrigin: 0.875, displaySize: 150, portrait: 'hero_destroyer_shattered_gate.jpg',
    hudPortrait: 'hero_destroyer_portrait.png',
  }],
  ['paladin', {
    id: 'paladin_class', branch: 'warrior', sheet: 'hero_paladin_arena', frameSize: 128,
    footOrigin: 0.875, displaySize: 150, portrait: 'hero_paladin_chapel.jpg',
    hudPortrait: 'hero_paladin_portrait.png',
  }],
  ['rogue', {
    id: 'rogue_class', branch: 'rogue', sheet: 'hero_rogue_arena', frameSize: 128,
    footOrigin: 0.875, displaySize: 150, portrait: 'hero_rogue_passage.jpg',
    hudPortrait: 'hero_rogue_portrait.png',
  }],
  ['assassin', {
    id: 'assassin_class', branch: 'rogue', sheet: 'hero_assassin_arena', frameSize: 128,
    footOrigin: 0.875, displaySize: 150, portrait: 'hero_assassin_rooftop.jpg',
    hudPortrait: 'hero_assassin_portrait.png',
  }],
  ['thief', {
    id: 'thief_class', branch: 'rogue', sheet: 'hero_thief_arena', frameSize: 128,
    footOrigin: 0.875, displaySize: 150, portrait: 'hero_thief_counting_house.jpg',
    hudPortrait: 'hero_thief_portrait.png',
  }],
  ['mage', {
    id: 'mage_class', branch: 'mage', sheet: 'hero_mage_arena', frameSize: 128,
    footOrigin: 0.875, displaySize: 150, portrait: 'hero_mage_study.jpg',
    hudPortrait: 'hero_mage_portrait.png',
  }],
  ['druid', {
    id: 'druid_class', branch: 'mage', sheet: 'hero_druid_arena', frameSize: 128,
    footOrigin: 0.875, displaySize: 150, portrait: 'hero_druid_stone_circle.jpg',
    hudPortrait: 'hero_druid_portrait.png',
  }],
  ['alchemist', {
    id: 'alchemist_class', branch: 'mage', sheet: 'hero_alchemist_arena', frameSize: 128,
    footOrigin: 0.875, displaySize: 150, portrait: 'hero_alchemist_workshop.jpg',
    hudPortrait: 'hero_alchemist_portrait.png',
  }],
  ['archer', {
    id: 'archer_class', branch: 'archer', sheet: 'hero_archer_arena', frameSize: 128,
    footOrigin: 0.875, displaySize: 150, portrait: 'hero_archer_watchpost.jpg',
    hudPortrait: 'hero_archer_portrait.png',
  }],
  ['ranger', {
    id: 'ranger_class', branch: 'archer', sheet: 'hero_ranger_arena', frameSize: 128,
    footOrigin: 0.875, displaySize: 150, portrait: 'hero_ranger_creek.jpg',
    hudPortrait: 'hero_ranger_portrait.png',
  }],
  ['tracker', {
    id: 'tracker_class', branch: 'archer', sheet: 'hero_tracker_arena', frameSize: 128,
    footOrigin: 0.875, displaySize: 150, portrait: 'hero_tracker_ravine.jpg',
    hudPortrait: 'hero_tracker_portrait.png',
  }],
  ['storm_tracker', {
    id: 'storm_tracker_class', branch: 'archer', sheet: 'hero_storm_tracker_arena', frameSize: 128,
    footOrigin: 0.875, displaySize: 150, portrait: 'hero_storm_tracker_pass.jpg',
    hudPortrait: 'hero_storm_tracker_portrait.png',
  }],
  ['sniper', {
    id: 'sniper_class', branch: 'archer', sheet: 'hero_sniper_arena', frameSize: 128,
    footOrigin: 0.875, displaySize: 150, portrait: 'hero_sniper_parapet.jpg',
    hudPortrait: 'hero_sniper_portrait.png',
  }],
]);

export const HERO_ART = [...CLASS_ART.values()];
const ART_BY_ID = new Map(HERO_ART.map(art => [art.id, art]));
const OWN_ILLUSTRATIONS = [...CLASS_ART]
  .filter(([classId, art]) => CLASS_MAP.has(classId) && art.portrait)
  .map(([classId, art]) => ({ cls: CLASS_MAP.get(classId), art }));

export function getHeroIllustrations({ discoveredClasses, unlockedClasses, currentClass }) {
  const opened = new Set([...discoveredClasses, ...unlockedClasses, currentClass]);
  return OWN_ILLUSTRATIONS.map(({ cls, art }) => opened.has(cls.id)
    ? { branch: cls.branch, cls, art }
    : { branch: cls.branch });
}

export function getHeroArt(classId, { inheritedArtId, isAvailable = () => true } = {}) {
  const own = CLASS_ART.get(classId);
  if (own && isAvailable(own)) return own;

  const inherited = ART_BY_ID.get(inheritedArtId);
  if (inherited && isAvailable(inherited)) return inherited;

  for (let parent = CLASS_MAP.get(classId)?.parent; parent; parent = CLASS_MAP.get(parent)?.parent) {
    const art = CLASS_ART.get(parent);
    if (art && isAvailable(art)) return art;
  }
  return NOVICE_ART;
}
