# Эффекты иллюстраций на экране героя

Экран героя получает выбранный арт через `state.getHeroArt()`. [heroPortrait.js](../src/ui/heroPortrait.js) выбирает сцену по `art.id`, поэтому класс наследует свет и погоду вместе с иллюстрацией. Например, Наёмник с артом `rogue_class` получает тот же дождь, окна и лужи, что и Плут.

1. Открой JPG из `public/sprites/heroes/` в полном размере. Найди на нём светильники, светящиеся окна, лужи и участки, где эффект погоды хорошо читается.
2. Укажи соотношение ширины к высоте файла и слои в `PORTRAIT_SCENES`. Координаты и размеры задаются в процентах исходного JPG. Для пламени задавай точку у его основания. Для окна, света и круга на воде задавай центр эффекта.
3. Настрой скорость и яркость в [heroPortrait.css](../src/ui/heroPortrait.css). Изображение и локальные эффекты занимают одну область с обрезкой по принципу `cover` и масштабируются вместе. Дождь и молнии покрывают видимую часть портрета. Подбирай эффекты по сюжету иллюстрации и оставляй лицо героя читаемым.
4. Открой экран героя на десктопе и телефоне. Проверь попадание огня и света в исходные элементы, один класс с унаследованным портретом, закрытие экрана и работу с включённым системным уменьшением движения. При закрытом экране и уменьшенном движении слои скрываются и анимации останавливаются.

## Движение внутри иллюстрации Воина

[warriorPortraitMotion.js](../src/ui/warriorPortraitMotion.js) выводит [кадры плаща](../public/sprites/heroes/warrior_portrait_cape.png) и [кадры пламени](../public/sprites/heroes/warrior_portrait_fire.png) поверх исходной иллюстрации. Каждый лист содержит восемь кадров. Для каждой из восьми поз огня модуль заранее готовит на Canvas 2D соответствующий рисунок отражений на стали. Вместе с интенсивностью меняются положение блика на кирасе и длина отсвета на клинке.

| Фаза | Пламя | Отражение |
| --- | --- | --- |
| 0 | Низкое пламя над углями | Короткий тусклый блик |
| 1–3 | Пламя растёт, один из языков отклоняется влево | Блик растёт вдоль лезвия |
| 4 | Пламя поднимается выше всего | Самый широкий и яркий отсвет |
| 5–7 | Языки пламени закручиваются и опускаются | Блик на стали сужается |

Порывы плаща заданы в `CAPE_CUES`. Последовательность пламени в `FIRE_FRAMES` длится 1,25 секунды и повторяется шесть раз за общую петлю сцены. Индексы в `REFLECTIONS` совпадают с индексами кадров огня. Canvas делит обрезку с JPG и рисуется только пока виден. Для статичного режима используется исходная иллюстрация.

### Подготовка листа плаща

1. Передай [исходник Воина](../public/sprites/heroes/hero_warrior_portrait.jpg) встроенному ImageGen как референс для одного листа 2×2. Порядок поз по строкам — покой, подъём, пик, опускание.
2. Передай полученный лист как референс для второго листа 2×2 с промежуточными позами. Чередуй исходные и промежуточные кадры.
3. Совмести кадры по закреплённой складке, колену и верхнему краю кладки. У рабочего PNG один ряд из восьми ячеек 152×192. Начало каждой ячейки соответствует точке `(122, 686)` на исходнике 900×1125. Промежуточный кадр использует альфа-маску ключевого, чтобы область замены не расширялась на кладку.
4. Проверь восемь силуэтов на одной опоре и стык петли. В карточке на десктопе и телефоне сравни неподвижные детали возле плаща между двумя позами.

```text
Create one production sprite atlas for a local animated patch in the attached dark-fantasy game illustration. The attached illustration is the exact visual reference and edit target. Output landscape 2 by 2 equal panels, each panel depicting the very same crop of the reference from x=95 to x=295 and y=635 to y=900 relative to the 900x1125 original. This is the lower LEFT wine-red cape hanging over the stone parapet by the armored knight's left knee. Include the stone blocks and edge of the knee as alignment landmarks and a complete background behind the lifted cloth. Same exact crop and camera in every panel. TOP LEFT faithful original hanging cloth with its tattered pointed bottom around x=252,y=870 of the original and the cape folded across the parapet. TOP RIGHT wind slightly lifts only the lower free hem up and left, make the fold visibly different. BOTTOM LEFT second frame, wind lifted the free pointed hem a bit more up and toward screen left, and the folds curve into a shallow arc. BOTTOM RIGHT hem settling, a smaller bend than top right. Preserve the fabric's worn dark burgundy on all four panels and match the original pixel painted texture. Keep the shoulder end at top right pinned. Lock the knee, stone wall, lighting and camera in exactly the same location and appearance across all 4 panels. No text, numbering, margins, white gutters, background gradients or framing graphics. No new objects. These four patches will be aligned with the actual game illustration, so only change the lower purple-red cloth and the small section of stone revealed behind its shifting silhouette. Each panel fills its own quadrant, evenly sized with no overlap.
```

#### Промпт промежуточных кадров

```text
Edit this reference contact sheet to add four separately painted in-between animation drawings of the same burgundy cape. The four reference quadrants in order are A hanging, B lifting, C at maximum lift, D returning. Output exactly the SAME 2x2 grid, outer dimensions/aspect, crop, framing and original texture as the reference. Paint the four in-between poses as follows: upper left is midway from A to B (hem just starting to peel outward); upper right is halfway from B to C (more extended); lower left halfway from C to D (the end begins folding downward); lower right halfway from D to A (the free end almost hanging, visibly distinct from first quadrant because the two torn tips fall at slightly different heights). The shoulder, knee, ivy, background stones, mortar seam and stone coping are completely locked, exact copies of the reference. Replace only the dangling hem and folds of cloth below the coping, at the same scale, while leaving its top attachment in place. Same pixel-detailed game rendering. Match the panel alignment precisely: no shifts and no sizes change. No labels or padding.
```

### Подготовка листа огня и отражений

1. Передай исходник Воина встроенному ImageGen как референс для одного листа 2×2. Порядок поз по строкам — низкое пламя, подъём, пик и спад.
2. Передай полученный лист как референс для четырёх промежуточных поз. Чередуй ключевые и промежуточные кадры и выровняй их по верхнему краю железной чаши. У рабочего PNG один ряд из восьми ячеек 148×173, начало ячейки соответствует точке `(750, 369)` на исходнике 900×1125. Альфа-маска заканчивается над корзиной жаровни.
3. Привяжи рисунок отражения к каждому из восьми индексов огня. Проверь яркую и тихую фазы на доспехе и мече и сравни кладку, корзину и ножки жаровни между кадрами.

```text
Create a four-frame animation sprite reference for the fire in the brazier from the attached dark-fantasy game illustration (exact scene reference). Output a 2 by 2 sheet with four identical tightly cropped views of the brazier and its stone alcove. Each panel represents the same source rectangle x=705..899, y=344..665, from the supplied 900×1125 portrait, so orient each panel tall, no margins and no gutters. The brazier is centered about x=820 in the source, with the upper basket iron rim at y=541; the flame grows above it. Use the same angle and source geometry, iron silhouette, basket grid, stone wall, amber palette, and pixel-painted art in all four panels. Only animate the flames above the topmost iron rim, with dark negative space of the alcove visible around the flame; freeze all landscape, masonry, brazier iron and artifacts outside the flames. TOP LEFT a low orange flame gathering at the bottom; TOP RIGHT rises with a fork moving slightly left; BOTTOM LEFT the brightest and tallest flame with two pointed curled tongues higher up and one ember; BOTTOM RIGHT falls back toward the bowl, with one shorter tongue curling the other way. Shape changes should read clearly in a loop and be localized to the original flame area. Leave a dark alcove behind the original tips. Keep the rim sharply visible. No text, graphics, annotations, gutters or camera changes. This is a production reference for four small composited frames.
```

#### Промпт промежуточных кадров

```text
Edit this reference contact sheet to add four separately painted in-between animation drawings of the same fire in the medieval brazier. Reference panels are A low, B a rising angled tongue, C high and brightest, D falling. Output exactly the SAME 2x2 grid, outer dimensions/aspect and crop as the reference. Paint the intermediate phases in order: top left between A to B, flame starts climbing; top right between B and C, flame grows a second upward tongue; bottom left between C and D, high tip tapers and curls toward the right while growing shorter; bottom right between D and A, small embers and a collapsing warm orange tongue. Keep the iron basket, iron border, shield and surrounding stone recess identical to the reference, with absolute pixel registration in each panel. Alter only flame tongues in the open space above the rim. Preserve the pixel art rendering and flame colors. No labels or margins. The drawings should look like in-betweens, not a second composition.
```
