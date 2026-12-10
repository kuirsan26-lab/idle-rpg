# Арт Паладина второго круга

Паладин (`paladin`) продолжает ветку Воина. У героя остались карие глаза и тёмные растрёпанные волосы, челюсть стала чётче, взгляд спокойнее. Защитную специализацию показывают стальной нагрудник и деревянный щит с небольшой четырёхлучевой звездой. Синий плащ помогает отличить Паладина от Воина и Берсерка на арене.

| Ассет | Назначение |
| --- | --- |
| [hero_paladin_chapel.jpg](../public/sprites/heroes/hero_paladin_chapel.jpg) | Иллюстрация караула в часовне, JPEG 1122×1402 с качеством 92 |
| [hero_paladin_portrait.png](../public/sprites/heroes/hero_paladin_portrait.png) | Прозрачный портрет 256×256 для верхней панели и Атласа |
| [hero_paladin_arena.png](../public/sprites/heroes/hero_paladin_arena.png) | Прозрачный боевой лист 512×512, 16 кадров по 128×128 |
| [hero_paladin_arena.json](../public/sprites/heroes/hero_paladin_arena.json) | Стойка, атака, реакция на попадание и гибель |

[heroArt.js](../src/data/heroArt.js) подключает комплект к классу `paladin`. Крестоносец и Инквизитор наследуют этот образ. [Слои часовни](hero-portrait-effects.md#свечи-в-часовне-паладина) привязаны к исходному изображению. Вертикальный фокус выставлен на 19% в [hero.css](../src/ui/hero.css), чтобы при обрезке лицо и свечи оставались видны.

## Экспорт

Боевой лист подготовлен из PNG 1254×1254. Границы рядов проходят по `0, 318, 635, 955, 1254`. Границы клеток по горизонтали в четырёх рядах — `0, 314, 620, 960, 1254`, `0, 314, 620, 982, 1254`, `0, 314, 620, 960, 1254` и `0, 314, 595, 914, 1254`. В каждой клетке оставлен крупнейший связный силуэт при пороге альфа-канала 128. Масштаб 0,38 с выборкой ближайшего пикселя. Исходные опоры по столбцам `x = 179, 470, 786, 1092` и по рядам `y = 283, 592, 906, 1217` перенесены в точку `(64, 111)` каждой ячейки. Линия земли в Phaser находится на `y = 112`.

Портрет уменьшен ближайшим соседом до 244×244 и помещён со смещением `(6, 12)` в холст 256×256. Для прозрачности применён порог альфа-канала 128.

## Промпты встроенного ImageGen

### Иллюстрация

Референсы по порядку — [сцена Воина](../public/sprites/heroes/hero_warrior_brazier.jpg) и [портрет Воина](../public/sprites/heroes/hero_warrior_bust.png).

```text
Create an original vertical 4:5 dark fantasy pixel-art game illustration for the equipment screen. Ref 1 sets the game's crisp richly textured pixel-art, reference scale and character ancestry. Ref 2 specifies Warrior facial identity. The same young adult hero as the Warrior reference, deep brown eyes and dark brown tousled hair, slightly more defined jaw and composed protective gaze, clean-shaven and bareheaded. Tier-two PALADIN, a humble guardian, worn charcoal gambeson under practical brushed-steel breastplate and a single plain steel pauldron, a short muted dusty blue scarf-cloak over one shoulder, weathered brown boots and gloves, straight modest steel sword and a medium dark-oak heater shield with dull steel rim and one small ivory four-point star. Restrained equipment, no gilded ornaments, halo, magic aura, wings or elaborate heraldry. He stands in three-quarter view facing right inside a modest old roadside stone chapel, with low-held sword and upright shield, waiting on watch. Put his head near horizontal center and the eye line near 23 percent of the canvas height. Show enough breathing space above the hair and keep the figure and shield within the middle, clear of the upper-left game title. On the right, a small dedicated cluster of visibly lit ivory candles on a stone ledge near 72 percent across and 49 percent down, at least 15 percent in from the right edge, so their light survives mobile crop. A narrow upper-right arched opening admits cool morning light, with sparse dust suspended nearby, worn blue-grey masonry and amber reflections. Keep polished detailed pixel clusters, slightly desaturated slate, cream and amber with dark shadows. One person, no text, no frame, no UI.
```

### Портрет

Референсы по порядку — исходная иллюстрация Паладина и портрет Воина. Запрошен прозрачный фон.

```text
Use case: stylized-concept. A single square dark fantasy pixel-art game HUD bust on genuinely transparent background. Ref 1 is the new Paladin chapel illustration, copy his facial identity, muted dusty blue scarf-cloak, steel shoulder armour and lighting. Ref 2 is the Warrior HUD and sets the circular crop composition and head scale, keep the same hair position and eye-line. The same young adult hero as the Warrior reference, deep brown eyes and dark brown tousled hair, slightly more defined jaw and composed protective gaze, clean-shaven and bareheaded. Tier-two PALADIN, a humble guardian, worn charcoal gambeson under practical brushed-steel breastplate and a single plain steel pauldron, a short muted dusty blue scarf-cloak over one shoulder, weathered brown boots and gloves, straight modest steel sword and a medium dark-oak heater shield with dull steel rim and one small ivory four-point star. Restrained equipment, no gilded ornaments, halo, magic aura, wings or elaborate heraldry. Profile in three quarters facing right, head and shoulders only, eyes about 43 percent of the square height and hair fully within canvas. Defined mature jaw and mildly furrowed composed brow from ref 1. Leave transparent margin around hair and shoulders. Sharp pixel clusters, subdued blue costume, warm edge light, no backdrop, weapon, lettering or border.
```

### Боевой лист

Референсы по порядку — исходная иллюстрация Паладина и [боевой лист Воина](../public/sprites/heroes/hero_warrior_arena.png). Запрошен прозрачный фон.

```text
Use case: stylized-concept. Production pixel-art combat sprite sheet, square, exactly 4 columns by 4 rows on a genuinely transparent canvas. Ref 1 is the final chapel illustration for exact Paladin identity, clean-shaven mature face, faded blue cloak, steel breastplate, dark oak shield with four-point ivory star and simple sword. Ref 2 is the Warrior sheet, strict guide for sprite proportions, body scale, facing right, pose grid and alpha. The same young adult hero as the Warrior reference, deep brown eyes and dark brown tousled hair, slightly more defined jaw and composed protective gaze, clean-shaven and bareheaded. Tier-two PALADIN, a humble guardian, worn charcoal gambeson under practical brushed-steel breastplate and a single plain steel pauldron, a short muted dusty blue scarf-cloak over one shoulder, weathered brown boots and gloves, straight modest steel sword and a medium dark-oak heater shield with dull steel rim and one small ivory four-point star. Restrained equipment, no gilded ornaments, halo, magic aura, wings or elaborate heraldry. All sixteen frames feature the same sword in his right hand and shield in his left, keep his body size and foot anchor fixed. Leave ample transparent margins in all cells for complete sword tips and shield, especially during attack and falling. Row 1: four subtle guard breathing frames, sword angled down and shield in front. Row 2: four distinct sword attack poses, raise sword behind the right shoulder, slash forward with shield kept near body, followthrough forward, return to guard. Row 3: ready, visible recoil from a hit, braced crouch behind shield, recovery. Row 4: staggering, knees, falling, lying on the ground with shield and sword close to body. Feet or ground contact at roughly 87.5 percent of each equal grid cell's height. Sharp individual pixels, muted steel and dusty blue silhouette, same light across frames. No captions, grid lines, motion trails, floor, or background.
```
