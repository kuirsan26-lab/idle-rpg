# Эффекты иллюстраций на экране героя

Экран героя получает выбранный арт через `state.getHeroArt()`. [heroPortrait.js](../src/ui/heroPortrait.js) выбирает сцену по `art.id`, поэтому класс наследует свет и погоду вместе с иллюстрацией. Например, Наёмник с артом `rogue_class` получает тот же дождь, окна и лужи, что и Плут.

1. Открой JPG из `public/sprites/heroes/` в полном размере. Найди на нём светильники, светящиеся окна, лужи и участки, где эффект погоды хорошо читается.
2. Укажи соотношение ширины к высоте файла и слои в `PORTRAIT_SCENES`. Координаты и размеры задаются в процентах исходного JPG. Для пламени задавай точку у его основания. Для окна, света и круга на воде задавай центр эффекта.
3. Настрой скорость и яркость в [heroPortrait.css](../src/ui/heroPortrait.css). Изображение и локальные эффекты занимают одну область с обрезкой по принципу `cover` и масштабируются вместе. Дождь и молнии покрывают видимую часть портрета. Подбирай эффекты по сюжету иллюстрации и оставляй лицо героя читаемым.
4. Открой экран героя на десктопе и телефоне. Проверь попадание огня и света в исходные элементы, один класс с унаследованным портретом, закрытие экрана и работу с включённым системным уменьшением движения. При закрытом экране и уменьшенном движении слои скрываются и анимации останавливаются.

## Движение внутри иллюстрации Воина

[warriorPortraitMotion.js](../src/ui/warriorPortraitMotion.js) выводит кадры плаща из [отдельного листа](../public/sprites/heroes/warrior_portrait_cape.png) поверх исходной иллюстрации. Плащ переключается между четырьмя позами ткани. На Canvas 2D по-прежнему меняется яркость уже нарисованных бликов на доспехе и клинке. Маски стали заданы в координатах исходника 900×1125. Интенсивность отсвета общая для всей стали, чтобы свет читался как отражение одной жаровни.

| Время | Плащ | Отсвет |
| --- | --- | --- |
| 0–1,65 с | Покой, подъём и самая высокая поза | Короткий всплеск и затухание |
| 1,65–3,4 с | Ткань опускается и успокаивается | Самый яркий отсвет около 2,5 с |
| 3,4–6,25 с | Второй порыв с меньшим подъёмом | Два раздельных мерцания |
| 6,25–7,5 с | Ткань лежит свободно | Свет возвращается к начальной яркости |

Точные ключи находятся в `CAPE_CUES` и `FIRE_CUES`. Canvas делит обрезку с JPG и рисуется только пока виден. Для статичного режима используется исходная иллюстрация.

### Подготовка листа плаща

1. Передай [исходник Воина](../public/sprites/heroes/hero_warrior_portrait.jpg) встроенному ImageGen как референс для одного листа 2×2. Порядок поз по строкам — покой, подъём, пик, опускание.
2. Совмести кадры по закреплённой складке, колену и верхнему краю кладки. У рабочего PNG один ряд из четырёх ячеек 152×192. Начало каждой ячейки соответствует точке `(122, 686)` на исходнике 900×1125. Альфа-маска оставляет плащ и открывшиеся под ним участки кладки. Камни вне изменившейся области берутся из исходника.
3. Проверь четыре силуэта на одной опоре и стык петли. В карточке на десктопе и телефоне сравни неподвижные детали возле плаща между двумя позами.

```text
Create one production sprite atlas for a local animated patch in the attached dark-fantasy game illustration. The attached illustration is the exact visual reference and edit target. Output landscape 2 by 2 equal panels, each panel depicting the very same crop of the reference from x=95 to x=295 and y=635 to y=900 relative to the 900x1125 original. This is the lower LEFT wine-red cape hanging over the stone parapet by the armored knight's left knee. Include the stone blocks and edge of the knee as alignment landmarks and a complete background behind the lifted cloth. Same exact crop and camera in every panel. TOP LEFT faithful original hanging cloth with its tattered pointed bottom around x=252,y=870 of the original and the cape folded across the parapet. TOP RIGHT wind slightly lifts only the lower free hem up and left, make the fold visibly different. BOTTOM LEFT second frame, wind lifted the free pointed hem a bit more up and toward screen left, and the folds curve into a shallow arc. BOTTOM RIGHT hem settling, a smaller bend than top right. Preserve the fabric's worn dark burgundy on all four panels and match the original pixel painted texture. Keep the shoulder end at top right pinned. Lock the knee, stone wall, lighting and camera in exactly the same location and appearance across all 4 panels. No text, numbering, margins, white gutters, background gradients or framing graphics. No new objects. These four patches will be aligned with the actual game illustration, so only change the lower purple-red cloth and the small section of stone revealed behind its shifting silhouette. Each panel fills its own quadrant, evenly sized with no overlap.
```
