# Арт Разрушителя третьего круга

Разрушитель (`destroyer`) продолжает ветку [Берсерка](berserker-hero-art.md). У него те же карие глаза, тёмные растрёпанные волосы, отметина у брови, обмотки на предплечьях и бордовый шарф. Третий круг читается по более широкой шее и плечам и уверенной стойке. Лицо стало взрослее за счёт тяжёлой челюсти, подчёркнутых скул, короткой бороды и спокойного взгляда. Поверх стёганки он носит удлинённый пластинчатый доспех, небольшую защиту бёдер и два массивных многослойных наплечника. Тяжёлый топор лежит на плече в иллюстрации и боевой стойке. Масштаб сцены задают высокие разбитые ворота над горным перевалом.

| Ассет | Назначение |
| --- | --- |
| [hero_destroyer_shattered_gate.jpg](../public/sprites/heroes/hero_destroyer_shattered_gate.jpg) | Иллюстрация для окна «Герой» и Атласа образов |
| [hero_destroyer_portrait.png](../public/sprites/heroes/hero_destroyer_portrait.png) | Прозрачный аватар HUD и Атласа |
| [hero_destroyer_arena.png](../public/sprites/heroes/hero_destroyer_arena.png) | 16 прозрачных кадров арены |
| [hero_destroyer_arena.json](../public/sprites/heroes/hero_destroyer_arena.json) | Стойка, атака, реакция на попадание и гибель |

[heroArt.js](../src/data/heroArt.js) подключает комплект к классу `destroyer`. Опустошитель и Громовержец наследуют его по цепочке классов. [Эффекты сцены](hero-portrait-effects.md#угли-и-осевшая-пыль-у-ворот-разрушителя) привязаны к тлеющей балке, обломкам и кромке топора. Вертикальный фокус кадра в [hero.css](../src/ui/hero.css) установлен на 15%, в узком окне «Герой» — на 7%. В узкой раскладке сцена чуть выше, чтобы лицо и топор помещались под названием класса.

## Экспорт

- Иллюстрация 1122×1402 экспортирована в JPEG с качеством 92 без кадрирования.
- Аватар из исходника 1254×1254 уменьшен ближайшим соседом до видимого силуэта 232×224 и размещён на холсте 256×256 с началом в `(12, 38)`. Нижний край доспеха обрезается холстом. Видимый глаз из исходника на высоте около 526 смещён к линии 109. Применён порог альфа-канала 128.
- Боевой лист нарезан из PNG 1254×1254 по обеим осям по границам `0, 313, 627, 940, 1254`. Использован порог альфа-канала 128 и масштаб 0,3930 ближайшим соседом. Горизонтальная опора каждого столбца взята по ногам в стойке, а точка контакта перенесена к пикселю 111 в кадре 128×128. В последнем кадре атаки герой возвращает топор на плечо. Лист 512×512 содержит четыре ряда по четыре кадра.

## Промпты встроенного ImageGen

### Иллюстрация

Для правки использована исходная сцена Разрушителя из коммита `94ae928`. Та же версия содержит первые аватар и боевой лист.

```text
Precisely edit the supplied finished dark-fantasy game pixel-art illustration. Keep the exact same adult Destroyer identity including crisp facial features, brown eyes, brow mark, dark tousled hair, short stubble, the same height and proportions, the same battered burgundy scarf and linen wraps. Keep the shattered gate, embers, mountains, sky, lighting, crops, and feet standing on the beam to match existing animated effect coordinates. Keep the dark upper left clear for title overlay and face in its current place. Three targeted changes: (1) add a little more practical dark steel armor, two overlapping lower-lamellar bands guarding the ribs and a restrained pair of small riveted steel plates at hips over the existing charcoal gambeson; (2) make BOTH shoulder guards visibly more massive, broad and substantial but still plausible, slightly asymmetric layered battle-worn steel with two overlapping lames, no spikes or gilding, do not hide the neck and scarf; (3) reposition his existing same single-bladed heavy iron axe in a relaxed over-the-shoulder carry, balanced across the rear shoulder, one hand gripping the visible haft near shoulder height, the other hand hanging naturally or resting at his belt. Put the axe head fully within the upper right quadrant, clear of the face and upper-left title space, hanging beyond the shoulder with a continuous visible haft. Remove the old axe from his waist and its blade from the rock. Single hero and exactly one axe. The stance reads calm veteran between fights, suitable for tier three, grounded and weathered. Preserve the crisp clustered pixel-art style and vertical 4:5 image. No text, frame, extra weapons, glow, blood or logo.
```

### Аватар

Референсы по порядку — предыдущий аватар Разрушителя и новая сцена. Запрошен прозрачный фон.

```text
Precisely update the existing square adult Destroyer pixel-art HUD portrait in reference 1. Preserve the same face identity, brown eyes, brow mark, dark tousled hair, short stubble, expression, line of sight toward the right, head scale, burgundy scarf and eye position. Reference 2 is the chosen revised Destroyer scene; bring over the larger, rounded, overlapping dark steel shoulder guards on both shoulders and the few additional rows of practical dark lamellar chest plates from it. Let one guard be more visible in three-quarter angle. Maintain practical tier-three gear, warm edge light, clean clustered pixels, clear side margins and real alpha around the bust. Keep enough breathing room around guards to fit the 256px circular HUD. Crop at upper chest. No axe in the head-and-shoulders portrait crop, no hands, cape, visor, text, frame or backdrop.
```

### Боевой лист

Референсы по порядку — предыдущий боевой лист Разрушителя и новая сцена. Запрошен прозрачный фон.

```text
Precisely update the existing 4 by 4 combat spritesheet in reference 1 for the same adult tier-three Destroyer. Keep the 16 separate frames, armor silhouette, mature facial identity, right-facing side view, pixel density, body height about 69% of a cell, and foot or ground alignment at about 87.5% of each cell height. Reference 2 is the revised Destroyer scene: copy the new slightly bulkier overlapping dark steel pauldrons on both sides, longer lamellar chest and short steel hip plates over his gambeson, linen arm wraps and muted burgundy scarf. The same big single-bladed iron axe with wood haft in all 16 frames. Row 1: four subtle breathing poses holding the axe across his shoulder, axe head behind him, one hand holds the visible shaft near that shoulder, relaxed stance. This shoulder-carry must be recognizable in every idle cell. Row 2: wind up directly from the shoulder carry, two-handed strong downward chop in front, low follow-through, recover back into shoulder carry. Row 3: ready shoulder carry, stagger backward, braced crouch with axe lowered safely, return to shoulder carry. Row 4: injury stagger, to a knee, fall forward, lying low with his one axe ground-level alongside his body. Keep weapons inside each cell throughout. Consistent adult body and light, square exact grid with generous transparent gaps. No text, lines, background, checkerboard, extra weapon, swing trails or magic.
```

### Правка возраста лица

Референсы взяты из комплекта в коммите `d225ab3`. Первым передаётся редактируемый ассет, вторым — аватар для иллюстрации и боевого листа или иллюстрация для аватара. Для двух PNG запрошен прозрачный фон. В каждом запросе подставляется общий блок `{Face}`.

```text
Age this exact same male character by a clear but measured step, so he reads as a seasoned man in his early thirties. Preserve his brown eyes and their shape, facial identity, straight nose, existing small healed eyebrow notch, dark tousled hairline, and right-facing gaze. Make his lower face a little broader and more angular, cheekbones more defined, brow slightly heavier and expression calm. Replace the short patchy stubble with a tidy, short 3–5 mm dark beard defined along the jaw, chin and upper lip. Add a subtle crease between his brows and faint lower eyelid shading. No gray hair, deep wrinkles, new scars or long beard. Preserve original pixel-art mark making.
```

Иллюстрация

```text
Make a precise identity-preserving edit of the FIRST image, the vertical finished Tier III Destroyer illustration. The second image is the current close portrait for facial identity only. {Face} Change the face only, including the requested beard detail. Keep the same head angle and size. Retain the current hand positions, one heavy axe balanced on his shoulder, both broad layered pauldrons, all armor, scarf, body proportions and original colors. Keep the inputs' composition and the exact positions of shattered gates, embers, lit blade, dusk sky, stone and terrain. Keep the quiet upper-left area and current 4:5 crop. Edits should be seamlessly local. No lettering or overlay. Return the revised full original scene.
```

Аватар

```text
Precisely edit this first square transparent pixel-art HUD portrait of the Destroyer. The second reference shows his matching current scene for identity and costume. {Face} Edit the face only, maintaining original right-facing three-quarter bust silhouette, pixel scale, exact framing, eye-line, hair volume, burgundy scarf and both massive layered shoulder guards. Preserve genuine transparent alpha around the entire bust. No background, frame or watermark.
```

Боевой лист

```text
Precision pixel-art update of the first image, a functioning 4 by 4 sprite sheet for the Destroyer character. The second image is the existing face reference. {Face} At sprite resolution show this by a visibly angular brow and dark defined beard cluster in every frame where the jaw is visible. Edit face pixels only. Retain original sixteen poses in exactly the same order, same proportions, same scale, ground baseline, weapon, scarf and heavy armor and transparent gaps. Four poses per row: idle axe on shoulder, attack, hit, defeat. Do not copy the enlarged portrait scale into the sheet. No background, labels or extra sprites. Return the entire square 4x4 sheet on genuine transparent alpha.
```
