# Арт Следопыта Бури четвёртого круга

Следопыт Бури (`storm_tracker`) — престижный класс четвёртого круга в ветке Лучника. В `classes.js` его предшественник по `parent` — Следопыт, а `requires` включает Следопыта и Берсерка. Войти можно из любого из этих двух классов, когда второй уже изучен и выполнены требования по уровню и золоту. Короткое описание — «Ярость берсерка встретила инстинкт охотника. Налетает ураганом — уйти невозможно».

От [Следопыта](tracker-hero-art.md) образ наследует узнаваемое лицо, лёгкую разрезную накидку, бордовый шарф, колчан и лук. От [Берсерка](berserker-hero-art.md) — устойчивую стойку, потёртый стальной наплечник и усиленные наручи. Капюшон с металлической окантовкой оставляет лицо открытым. Кожаный доспех усилен пластинами на груди, а у лука появились металлические накладки. Взросление читается по более жёсткой челюсти, короткой щетине и собранному взгляду. Магия сосредоточена у наконечника. Бурю передают грозовой перевал, ветер в накидке, дождь и туман.

| Ассет | Назначение |
| --- | --- |
| [hero_storm_tracker_pass.jpg](../public/sprites/heroes/hero_storm_tracker_pass.jpg) | Иллюстрация для окна «Герой» и Атласа образов |
| [hero_storm_tracker_portrait.png](../public/sprites/heroes/hero_storm_tracker_portrait.png) | Прозрачный аватар HUD и Атласа |
| [hero_storm_tracker_arena.png](../public/sprites/heroes/hero_storm_tracker_arena.png) | 16 прозрачных кадров арены |
| [hero_storm_tracker_arena.json](../public/sprites/heroes/hero_storm_tracker_arena.json) | Стойка, выстрел, реакция на попадание и гибель |

Комплект подключён через [heroArt.js](../src/data/heroArt.js). Воплощение Ветра и Охотник Шторма наследуют образ. [Шейдер грозы](hero-portrait-effects.md#гроза-и-заряд-стрелы-следопыта-бури) привязан к просвету в облаках, долине и наконечнику стрелы. Вертикальный фокус иллюстрации в [hero.css](../src/ui/hero.css) установлен на 24%.

## Экспорт

- Иллюстрация 1122×1402 экспортирована в JPEG с качеством 92 без кадрирования.
- Аватар из исходника 1254×1254 уменьшен ближайшим соседом до силуэта 232×234 и размещён на холсте 256×256 с началом в `(12, 35)`. Нижний край доспеха обрезается холстом. Видимый глаз из исходника на высоте около 480 смещён к линии 109. Применён порог альфа-канала 128.
- Боевой лист нарезан из PNG 1254×1254 по обеим осям по границам `0, 313, 627, 940, 1254`. Использован порог альфа-канала 128 и масштаб 0,3913 ближайшим соседом. Горизонтальная опора каждого столбца взята по ногам в стойке, а точка контакта перенесена к пикселю 111 в кадре 128×128. Лист 512×512 содержит четыре ряда по четыре кадра.

## Промпты встроенного ImageGen

### Иллюстрация

Референсы по порядку — [сцена Следопыта](../public/sprites/heroes/hero_tracker_ravine.jpg), [аватар Следопыта](../public/sprites/heroes/hero_tracker_portrait.png) и [сцена Берсерка](../public/sprites/heroes/hero_berserker_breach.jpg).

```text
Create an original high-detail hand-clustered dark-fantasy pixel-art portrait scene for the equipment screen of the same original game, vertical 4:5. Tier FOUR prestige class STORM TRACKER fuses Tier III Tracker (reference 1 scene and reference 2 HUD identity) with Tier II Berserker (reference 3 solely for weather-beaten steel, braced strength and aggression). Same brown-eyed adult man as the Tracker. Mature him another clear small step: firmer jaw, tidy short dark beard outlining chin and upper lip, focused fierce brow, visible dark tousled hair fringe. Unmasked. Outfit: short storm-grey moss-green split mantle whipping LEFT in the gale, weathered tawny lining, familiar muted burgundy scarf, fitted dark leather with a few short rows of blackened steel plates across upper ribs, one visibly stronger layered steel pauldron on the near shoulder adapted from Berserker, opposite arm stays light and mobile, reinforced forearm guards. Headwear: close-fitting storm-grey open-faced cloth hood with a narrow plain reinforced dark metal brow edge, short outline, side-profile face and hair still plainly visible. No helmet visor. His only weapon is a reinforced dark wooden recurved bow with restrained iron limb caps, pale fletched quiver. Stand in a grounded wide dynamic archer's stance almost stepping into the storm, three-quarter view facing right, bow raised forward at chest height with exactly one nocked arrow, left hand wraps bow grip with exactly four fingers and a thumb, right hand nearer chest with exactly five anatomical digits naturally gripping the string. One localized faint blue-white flicker only near the arrowhead, luminous but small, placed x 78% and y 46% of source; his bow and face remain clearly readable. Scene: on a rocky ledge above a storm-wracked fir-lined mountain pass just after nightfall. Deep slate and moss, wet rocks, far thunderhead in upper right with a slender distant lightning fork, sweeping pale layers of fog below the ledge, a few wind-borne pale leaves or rain in the open right side. Keep face near x 53%, eyes near y 27%, arrow tip inside central mobile crop, quiet dark upper-left for game class name. Full figure, bold practical silhouette, readable cool storm rim light, limited color clusters, same detailed pixel-art rendering as references. One hero only, no axe, shield, spikes, crown, glowing eyes, huge magical halo, text or UI.
```

### Аватар

Референсы по порядку — выбранная иллюстрация Следопыта Бури и [аватар Следопыта](../public/sprites/heroes/hero_tracker_portrait.png). Запрошен прозрачный фон.

```text
Create one original square dark fantasy pixel-art game HUD bust on real transparent alpha. Ref 1 is the chosen Tier FOUR prestige Storm Tracker combat illustration and is the exact reference for his facial identity plus equipment. Ref 2 is the Tier III Tracker HUD, a guide for scale, eye level, pixel clusters and circular crop. Same lean experienced brown-eyed hunter one sober step older than the Tracker, with a firm jaw, short dark stubble or trimmed short beard matching the scene, dark tousled visible fringe and a fierce calm brow. Render his close-fitting storm-grey open-faced hood with a plain narrow dark metal brow edge, prominent asymmetric layered steel shoulder guard on the near side and lightweight moss-green weathered fabric on far side. Familiar muted burgundy scarf and blackened steel ribs under it. Head and shoulders only, head turned three-quarter right, eyes about 43 percent of square image height, negative space around hood and pauldrons for a 256px circular portrait. Quiver tips at back if clear of face. Same crisp handmade pixel art and subdued cold rim light with a hint of warmth on skin. No bow or hands, no sparks, text, frame or backdrop.
```

### Боевой лист

Референсы по порядку — выбранная иллюстрация Следопыта Бури и [боевой лист Следопыта](../public/sprites/heroes/hero_tracker_arena.png). Запрошен прозрачный фон.

```text
Create a production game pixel-art combat sprite sheet of Tier FOUR prestige Storm Tracker. Ref 1 is the chosen Storm Tracker scene, exactly match his older adult face, visible dark fringe, storm-grey open-faced fitted hood with narrow steel edge, single sturdy layered near pauldron, reinforced brown-black leather with dark steel bands on ribs, pale fletching, muted burgundy scarf, short split moss mantle and dark yew bow with iron limb caps. Ref 2 is the Tracker combat sheet for strict grid, body scale, facing-right orientation, character and foot alignment. Four equal columns and four equal rows on true transparent alpha, exactly 16 sprites, ample transparent gaps. Identical clothing, scale and archer bow in every pose, no axe/shield. Charactertype is a forceful light hunter; stronger shoulders, grounded fast archer stance, body standing height about 68 percent of cell, ground contact at 87.5 percent. Row 1: four subtle breathing stances, bow held low. Row 2: lift and nock, draw one horizontal arrow to the right, release with empty bow pointing right and free hand retracted, recover to low bow. Add only a tiny blue-white flicker beside the arrow tip in the draw/release stages, wholly inside cells. Row 3: ready, visible recoil, compact braced crouch, recover. Row 4: stagger, one knee, fall forward, lying with bow alongside on ground. Complete bow tips and limbs in every cell, keep facing right. Crisp intentionally clustered pixels, restrained colors, same lighting. No labels, grid, magic halo, background, checkerboard, border, motion trails, floor or decorations.
```
