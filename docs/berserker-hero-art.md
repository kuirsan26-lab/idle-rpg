# Арт Берсерка второго круга

Берсерк (`berserker`) наследует от Воина цвет глаз, растрёпанные тёмные волосы и бордовый шарф. На втором круге героя отличают более резкие скулы, чёткая линия челюсти, лёгкая щетина и зажившая отметина у брови. В следующих кругах развивай лицо небольшими шагами и сохраняй узнаваемые черты персонажа. У Берсерка один стальной наплечник, простые обмотки на предплечьях и двуручный топор.

| Ассет | Назначение |
| --- | --- |
| [hero_berserker_breach.jpg](../public/sprites/heroes/hero_berserker_breach.jpg) | Иллюстрация для экрана «Герой», 1122×1402, JPEG с качеством 92 |
| [hero_berserker_portrait.png](../public/sprites/heroes/hero_berserker_portrait.png) | Прозрачный портрет 256×256 для верхней панели и Атласа |
| [hero_berserker_arena.png](../public/sprites/heroes/hero_berserker_arena.png) | Прозрачный лист 512×512, 16 кадров по 128×128 |
| [hero_berserker_arena.json](../public/sprites/heroes/hero_berserker_arena.json) | Стойка, атака, реакция на попадание и гибель |

[heroArt.js](../src/data/heroArt.js) подключает ассеты к классу `berserker`. Кровожад и Воин Пламени наследуют этот образ, у [Разрушителя](destroyer-hero-art.md) есть собственный комплект. Фон арены определяется зоной, а сцена у пролома используется в окне «Герой». Вертикальный фокус иллюстрации в [hero.css](../src/ui/hero.css) установлен на 23%, чтобы лицо и топор помещались в кадр на десктопе и телефоне.

В окне «Герой» на сцене идёт лёгкий дождь, по лужам расходятся круги, а дальний огонь и его отражение мерцают. Слои и их привязка описаны в [памятке по эффектам иллюстраций](hero-portrait-effects.md#дождь-и-свет-на-иллюстрации-берсерка).

## Экспорт

Портрет уменьшен ближайшим соседом до 244×244 и помещён со смещением `(6, 9)` в холст 256×256. Это выравнивает линию глаз с портретом Воина. Непрозрачными стали пиксели с альфа-каналом от 128.

У исходного боевого листа 1254×1254 границы рядов проходят по `0, 305, 630, 948, 1254`. Границы клеток по горизонтали в четырёх рядах — `0, 320, 630, 950, 1254`, `0, 310, 645, 985, 1254`, `0, 325, 625, 948, 1254` и `0, 310, 600, 914, 1254`. В каждой клетке оставлен крупнейший связный силуэт при пороге альфа-канала 128. Масштаб всех кадров 0,36 с выборкой ближайшего пикселя. Исходные опоры по столбцам `x = 175, 468, 790, 1094` и по рядам `y = 286, 594, 907, 1203` перенесены в точку `(64, 111)` каждой ячейки. Phaser использует линию земли `y = 112`.

## Промпты встроенного ImageGen

### Иллюстрация

Референсы по порядку — [сцена Воина](../public/sprites/heroes/hero_warrior_brazier.jpg) и [портрет Воина](../public/sprites/heroes/hero_warrior_bust.png).
```text
Create original vertical 4:5 dark fantasy pixel-art game illustration for the equipment screen. Ref 1 sets painterly hand-pixeled texture and original face, Ref 2 specifies Warrior identity. Tier-2 Berserker evolves from the referenced young adult Warrior. Keep his distinctive deep brown eyes and unruly dark brown hair, but visibly mature his face by a modest step: slightly sharper cheekbones, more defined jaw, subtle short stubble, a small healed break through his right eyebrow, determined and battle-seasoned expression. Worn charcoal gambeson with one plain steel pauldron, rolled sleeve, linen forearm wrap, short torn burgundy scarf tail, dark trousers and leather boots. One two-handed broad single-bladed plain iron axe with nicked edge and wood shaft. No shield, sword, runes, magic, gore, or elaborate armour. He stands in three-quarter view facing right at a ruined fortress breach after rain, holding axe diagonally across his body. Cloudy blue dawn behind broken stone, muted amber from a distant watch fire low on right, wet stones underfoot. Clear medium-wide character silhouette, axe head and face in central area, full figure with breathing room, visually quiet upper left for in-game name. Crisp deliberate pixel clusters, deep charcoal, cold blues, restrained burgundy. No writing or border.
```

### Портрет

Референсы по порядку — исходная иллюстрация Берсерка и портрет Воина. Запрошен прозрачный фон.

```text
Use case: stylized-concept. A single square transparent dark fantasy pixel-art bust for a circular 256px game HUD. Ref 1 is the new Berserker illustration and prescribes the character's exact maturing face, costume and colors. Ref 2 is the Warrior HUD portrait and prescribes head scale, framing, eye-line, three-quarter angle facing right, and pixel rendering. Tier-2 Berserker evolves from the referenced young adult Warrior. Keep his distinctive deep brown eyes and unruly dark brown hair, but visibly mature his face by a modest step: slightly sharper cheekbones, more defined jaw, subtle short stubble, a small healed break through his right eyebrow, determined and battle-seasoned expression. Worn charcoal gambeson with one plain steel pauldron, rolled sleeve, linen forearm wrap, short torn burgundy scarf tail, dark trousers and leather boots. One two-handed broad single-bladed plain iron axe with nicked edge and wood shaft. No shield, sword, runes, magic, gore, or elaborate armour. Copy the composition of ref 2 with head and shoulders, top hair at 7% and eyes at approximately 43% of square image height, wide lower shoulders and clear side margins. Keep axe out of crop. Make the healed eyebrow break visible as a small subtle line, and keep the stubble fine. Focused, stern, youthful adult. Crisp pixels, weathered warm rim light, transparency around silhouette. No text, border, vignette or backdrop.
```

### Боевой лист

Референсы по порядку — [боевой лист Воина](../public/sprites/heroes/hero_warrior_arena.png) и портрет Воина. Запрошен прозрачный фон.

```text
Use case: stylized-concept. A production pixel-art combat sprite sheet, EXACTLY 4 equally spaced columns by 4 equally spaced rows, genuinely transparent square canvas. Ref 1 is the Warrior sheet, copy its pose scale, proportions, grid, sharp pixel art, and ground alignment. Ref 2 is the Warrior face and hair. Tier-2 Berserker evolves from the referenced young adult Warrior. Keep his distinctive deep brown eyes and unruly dark brown hair, but visibly mature his face by a modest step: slightly sharper cheekbones, more defined jaw, subtle short stubble, a small healed break through his right eyebrow, determined and battle-seasoned expression. Worn charcoal gambeson with one plain steel pauldron, rolled sleeve, linen forearm wrap, short torn burgundy scarf tail, dark trousers and leather boots. One two-handed broad single-bladed plain iron axe with nicked edge and wood shaft. No shield, sword, runes, magic, gore, or elaborate armour. At sprite scale, suggest maturity through the jaw silhouette, dark stubble pixels, and lowered brow. All poses face right in three-quarter side view. Place feet near 87.5 percent of cell height and center the standing body horizontally, leave margins around axe swings. Row 1: four subtle breathing poses holding the axe in both hands. Row 2: four distinct two-handed axe frames, windup, short forward chop, forward followthrough, recover. Row 3: ready, shoulders recoil back, stagger crouch, recover. Row 4: slumping, knees, falling over, collapsed. Same outfit, hair, lighting and proportions through all sixteen cells. No text, grid lines, ground, motion effects, background or decorations.
```
