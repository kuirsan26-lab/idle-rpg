# Арт Разрушителя третьего круга

Разрушитель (`destroyer`) продолжает ветку [Берсерка](berserker-hero-art.md). У него те же карие глаза, тёмные растрёпанные волосы, отметина у брови, обмотки на предплечьях и бордовый шарф. Третий круг читается по более широкой шее и плечам, короткой щетине и уверенной стойке. На стёганке появились тёмные пластины, а топор получил более тяжёлый клинок и усиленное древко. Масштаб сцены задают высокие разбитые ворота над горным перевалом.

| Ассет | Назначение |
| --- | --- |
| [hero_destroyer_shattered_gate.jpg](../public/sprites/heroes/hero_destroyer_shattered_gate.jpg) | Иллюстрация для окна «Герой» и Атласа образов |
| [hero_destroyer_portrait.png](../public/sprites/heroes/hero_destroyer_portrait.png) | Прозрачный аватар HUD и Атласа |
| [hero_destroyer_arena.png](../public/sprites/heroes/hero_destroyer_arena.png) | 16 прозрачных кадров арены |
| [hero_destroyer_arena.json](../public/sprites/heroes/hero_destroyer_arena.json) | Стойка, атака, реакция на попадание и гибель |

[heroArt.js](../src/data/heroArt.js) подключает комплект к классу `destroyer`. Опустошитель и Громовержец наследуют его по цепочке классов. [Эффекты сцены](hero-portrait-effects.md#угли-и-осевшая-пыль-у-ворот-разрушителя) привязаны к тлеющей балке, обломкам и кромке топора. Вертикальный фокус кадра в [hero.css](../src/ui/hero.css) установлен на 15%, в узком окне «Герой» — на 7%. В узкой раскладке сцена чуть выше, чтобы лицо и топор помещались под названием класса.

## Экспорт

- Иллюстрация 1122×1402 экспортирована в JPEG с качеством 92 без кадрирования.
- Аватар из исходника 1254×1254 уменьшен ближайшим соседом до видимого силуэта 230×236 и размещён на холсте 256×256 с началом в `(13, 27)`. Нижний край плеч обрезается холстом. Видимый глаз из исходника на высоте около 480 смещён к линии 109. Применён порог альфа-канала 128.
- Боевой лист нарезан из PNG 1254×1254 по обеим осям по границам `0, 313, 627, 940, 1254`. Использован порог альфа-канала 128 и масштаб 0,4036 ближайшим соседом. Горизонтальная опора каждого столбца взята по ногам в стойке. Точка контакта перенесена к пикселю 111 в кадре 128×128. Лист 512×512 содержит четыре ряда по четыре кадра.

## Промпты встроенного ImageGen

### Иллюстрация

Референсы по порядку — [сцена Берсерка](../public/sprites/heroes/hero_berserker_breach.jpg) и [аватар Берсерка](../public/sprites/heroes/hero_berserker_portrait.png).

```text
Use case: illustration-story. Transform these reference images into a new vertical 4:5 dark-fantasy RPG equipment-screen illustration for Tier III Destroyer, an experienced next step from the Tier II Berserker. Ref 1 is the Berserker scene for the exact identity, body progression and painterly pixel technique. Ref 2 is the Berserker bust for exact brown eyes, unruly dark brown hairline, and small healed nick crossing his right brow. Keep those, build a slightly heavier jaw, denser short even stubble and a calmer brow. Adult athlete with subtly thicker neck, broader shoulders, strong forearms and stable square stance, proportionate head and body. Evolve the same patched charcoal gambeson, one battered asymmetrical steel shoulder plate, linen wraps and dark red scarf by adding a few plain dark lamellar plates only over the upper torso. His only weapon: one hefty practical two-handed iron axe with a broad single wedge blade and a reinforced dark wooden haft, unmistakably weightier than his old axe but realistically sized. Scene: at the foot of a colossal shattered gate in a cold mountain pass just after a siege, standing on the splintered crossbeam among huge broken stone blocks, axe head resting on a low stone on the right, both hands resting along the diagonal handle. The hero looks to the right in three-quarter view, assured and focused. A narrow orange slit of dusk cuts through the far gate, with a heap of faint smouldering embers low on the right and a few bright drifting ash flecks against dark stone. Dust low between the broken blocks. Epic scale comes from the towering gate, uphill perspective and contrast, armor remains practical Tier III. Keep face and axe head legible in central crop, eyes around 23 percent from the top, character shoulder and face clearly visible, dark low-detail upper-left for game name. Crisp deliberately clustered hand-placed pixels, limited colors within each material, desaturated slate and amber, one full-figure adult man. No cape, crown, helmet, shield, sword, glowing runes, supernatural aura, blood, lettering, frame or watermark.
```

### Аватар

Референсы по порядку — выбранная иллюстрация Разрушителя и [аватар Берсерка](../public/sprites/heroes/hero_berserker_portrait.png). Запрошен прозрачный фон.

```text
Create one original square dark fantasy pixel-art game HUD bust on real transparent alpha. Ref 1 is the chosen Tier III Destroyer scene; preserve the exact face, broader neck and shoulders, dark brown eyes, tousled dark brown hair, restrained short stubble and the same small healed mark at his right eyebrow. Ref 2 is the Tier II Berserker HUD, guide for the circular crop, scale, right-facing three-quarter angle and crisp pixel clusters. He is the same man after one further modest step of maturation: a slightly firmer jaw and calm confident brow. Show the deep burgundy scarf, asymmetrical battered steel shoulder on the visible side, and a hint of dark lamellar plates. Remain in the same grounded equipment progression. Center hair and silhouette, frame a head and upper shoulders, eyes around 43 percent of square height, leave clear alpha margins around head and shoulders. No axe in frame, hands, props, floor, painted backdrop, vignette, text, frame or watermark.
```

### Боевой лист

Референсы по порядку — выбранная иллюстрация Разрушителя и [боевой лист Берсерка](../public/sprites/heroes/hero_berserker_arena.png). Запрошен прозрачный фон.

```text
Create a production game pixel-art combat sprite sheet of Tier III Destroyer, an experienced Berserker with a heavy axe. Image 1 is the chosen Destroyer scene for exact adult face, slightly broader shoulders, strong forearms, charcoal gambeson, plain dark lamellar plates, one battered steel shoulder plate, linen wraps, burgundy scarf, and broad single-bladed wedge axe. Image 2 is the Berserker combat sheet, strict guide for character scale, grid spacing, orientation and pixel density. Render a square transparent alpha sheet, exactly four equal columns and four equal rows, 16 independent sprites with deep clear space between cells. One identical hero in every cell, side view facing right, head and body proportional, stance a little wider than Berserker. Same single-bladed two-handed iron axe with reinforced dark wooden haft in all poses. Standing height around 69 percent of cell height. Align feet or ground contact at roughly 87.5 percent of each cell height. Leave clear padding above axe, to the right of each swing and around the collapsed body. Row 1: four subtle breathing frames with axe held diagonally low in both hands. Row 2: four distinct frames: axe raised in a powerful windup, short downward strike to the right, follow-through low, recover. Row 3: ready, visible recoil, braced crouch, recovery. Row 4: stagger, one knee, falling, lying on the ground with the axe close to him. Crisp clustered pixel art, restrained palette, same armor and lighting in every frame. No captions, magic particles, motion trails, floor, grid, border, checkerboard, or background.
```
