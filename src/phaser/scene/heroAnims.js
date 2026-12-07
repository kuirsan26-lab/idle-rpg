/**
 * Данные раскадровки анимаций героев + регистрация Phaser-анимаций.
 * Изолирует конфиг анимаций от логики сцены.
 *
 * Спрайтшиты и раскадровки лежат в public/sprites/heroes/.
 * Формат JSON — { frameSize, states: { <state>: {start,count,frameRate} } }.
 */
import Phaser from 'phaser';

export const HERO_STATES   = ['idle', 'attack', 'hit', 'death'];

export const heroAnimKey = (artId, state) => `hero_${artId}_${state}`;

/**
 * Создаёт Phaser-анимации всех состояний героя и ставит NEAREST-фильтр
 * на текстуру `hero_anim_<artId>` (чёткие пиксели при апскейле).
 * @param {Phaser.Scene} scene
 * @param {string} artId — ключ ассета героя
 * @param {object} sheetJson — описание кадров спрайт-листа
 */
export function registerHeroAnims(scene, artId, sheetJson) {
  const texKey = `hero_anim_${artId}`;
  if (scene.textures.exists(texKey)) {
    scene.textures.get(texKey).setFilter(Phaser.Textures.FilterMode.NEAREST);
  }

  for (const state of HERO_STATES) {
    const s = sheetJson?.states?.[state];
    if (!s) continue;
    const key = heroAnimKey(artId, state);
    if (scene.anims.exists(key)) continue;
    scene.anims.create({
      key,
      frames: scene.anims.generateFrameNumbers(texKey, {
        start: s.start,
        end: s.start + s.count - 1,
      }),
      frameRate: s.frameRate ?? 8,
      repeat: state === 'idle' ? -1 : 0,
    });
  }
}
