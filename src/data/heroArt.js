const BRANCH_ART = {
  novice: {
    id: 'novice', sheet: 'hero_novice_arena', frameSize: 128,
    footOrigin: 0.875, displaySize: 150, portrait: 'hero_novice_camp.jpg',
    hudPortrait: 'hero_novice_portrait.png',
  },
  warrior: { id: 'warrior', sheet: 'hero_warrior', frameSize: 96 },
  rogue: { id: 'rogue', sheet: 'hero_rogue', frameSize: 96 },
  archer: { id: 'archer', sheet: 'hero_archer', frameSize: 96 },
  mage: { id: 'mage', sheet: 'hero_mage', frameSize: 96 },
};

const CLASS_ART = new Map([
  ['warrior', {
    id: 'warrior_class', sheet: 'hero_warrior_arena', frameSize: 128,
    footOrigin: 0.875, displaySize: 150, portrait: 'hero_warrior_portrait.jpg',
    hudPortrait: 'hero_warrior_portrait.jpg',
  }],
  ['rogue', {
    id: 'rogue_class', sheet: 'hero_rogue_arena', frameSize: 128,
    footOrigin: 0.875, displaySize: 150, portrait: 'hero_rogue_passage.jpg',
    hudPortrait: 'hero_rogue_portrait.jpg',
  }],
]);

export const HERO_ART = [...Object.values(BRANCH_ART), ...CLASS_ART.values()];

export function getHeroArt(classId, branch) {
  return CLASS_ART.get(classId) ?? BRANCH_ART[branch] ?? BRANCH_ART.novice;
}
