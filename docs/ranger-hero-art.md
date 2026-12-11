# Арт Рейнджера второго круга

Рейнджер (`ranger`) продолжает ветку Лучника. Героя связывают с предшественником карие глаза, тёмные растрёпанные волосы, рыжевато-бордовый шарф и колчан со светлым оперением. Скулы и челюсть стали чётче, взгляд внимательнее. Потёртый зелёный плащ с узким меховым воротом отличает его от Лучника.

| Ассет | Назначение |
| --- | --- |
| [hero_ranger_creek.jpg](../public/sprites/heroes/hero_ranger_creek.jpg) | Сумеречная иллюстрация у ручья, JPEG 1122×1402 с качеством 92 |
| [hero_ranger_portrait.png](../public/sprites/heroes/hero_ranger_portrait.png) | Прозрачный портрет 256×256 для верхней панели и Атласа |
| [hero_ranger_arena.png](../public/sprites/heroes/hero_ranger_arena.png) | Прозрачный боевой лист 512×512, 16 кадров по 128×128 |
| [hero_ranger_arena.json](../public/sprites/heroes/hero_ranger_arena.json) | Стойка, выстрел, реакция на попадание и гибель |

[heroArt.js](../src/data/heroArt.js) подключает комплект к классу `ranger`. Страж Леса наследует этот образ, у [Следопыта](tracker-hero-art.md) есть собственный комплект. [Туман и светлячки](hero-portrait-effects.md#туман-и-светлячки-у-ручья-рейнджера) привязаны к исходному изображению. Вертикальный фокус в [hero.css](../src/ui/hero.css) установлен на 15%.

## Экспорт

Боевой лист подготовлен из PNG 1254×1254. Границы рядов проходят по `0, 315, 636, 945, 1254`. Для первых трёх рядов границы клеток по горизонтали — `0, 305, 625, 935, 1254`, для ряда гибели — `0, 305, 625, 916, 1254`. При пороге альфа-канала 128 в каждой клетке оставлен крупнейший связный силуэт. Масштаб 0,38 с выборкой ближайшего пикселя. Исходные опоры по столбцам `x = 160, 470, 780, 1091` и по рядам `y = 278, 592, 904, 1200` перенесены в точку `(64, 111)` каждой ячейки. Линия земли в Phaser находится на `y = 112`.

Портрет уменьшен ближайшим соседом до 244×244 и помещён со смещением `(6, 9)` в холст 256×256. Для прозрачности применён порог альфа-канала 128.

## Промпты встроенного ImageGen

### Иллюстрация

Референсы по порядку — [сцена Лучника](../public/sprites/heroes/hero_archer_watchpost.jpg) и [портрет Лучника](../public/sprites/heroes/hero_archer_portrait.png).

```text
Create original vertical 4:5 dark-fantasy pixel-art scene for a small RPG character equipment screen. Ref 1 is the Archer illustration for texture and body scale. Ref 2 specifies Archer facial identity. The same young adult hero as the Archer reference with brown eyes, tousled dark brown hair and the recognizable hairline. A modest step to a more weathered face: slightly firmer cheekbones and jaw, subtle warm tan and a watchful narrow-eyed expression, clean-shaven and bareheaded. Tier-two RANGER, a practical woodland scout in a weathered moss-green cloak with hood folded down and a narrow rough tawny fur collar, a short muted russet scarf tucked beneath it, dark brown leather bracers, fitted jerkin and quiet boots. Simple yew recurve bow and quiver of pale-fletched arrows. Give the moss cloak and tawny fur a readable distinct silhouette without ornate gear, icons, illusory lights or armor. Show this Ranger on a mossy bank at a bend of a shallow forest stream at blue hour in ancient woods, facing right in three-quarter view, ready but relaxed, holding the strung bow low. Place his head near horizontal center, eyes near 21 percent of frame height, and keep the upper left a quiet dark section to overlay a name. The stream and pale mist should be visible behind him on the right, including the middle third of the picture so they survive a mobile crop. Leave open dark pockets over the stream and fern bank on both sides for live fireflies to be added later. One narrow cool shaft of light filtering between trees, subdued amber highlights from the last dusk. Layered ferns, moss and weathered rocks, crisp deliberately clustered pixels, deep forest greens and cool blue-greys. One person, no lettering, no frame, no UI, no lantern or flame.
```

### Портрет

Референсы по порядку — исходная иллюстрация Рейнджера и портрет Лучника. Запрошен прозрачный фон.

```text
Use case: stylized-concept. A single square dark fantasy pixel-art game HUD bust on genuinely transparent background. Ref 1 is the final Ranger illustration, copy his facial identity with marked cheek contour, recognizably brown eyes, tousled hair, tawny fur collar, moss-green cloak and tucked russet scarf. Ref 2 is the existing Archer HUD and fixes the circular crop composition and head scale, keep the same hair position and eye-line. The same young adult hero as the Archer reference with brown eyes, tousled dark brown hair and the recognizable hairline. A modest step to a more weathered face: slightly firmer cheekbones and jaw, subtle warm tan and a watchful narrow-eyed expression, clean-shaven and bareheaded. Tier-two RANGER, a practical woodland scout in a weathered moss-green cloak with hood folded down and a narrow rough tawny fur collar, a short muted russet scarf tucked beneath it, dark brown leather bracers, fitted jerkin and quiet boots. Simple yew recurve bow and quiver of pale-fletched arrows. Give the moss cloak and tawny fur a readable distinct silhouette without ornate gear, icons, illusory lights or armor. Profile in three quarters facing right, head and shoulders only, eyes about 43 percent of the square height and hair fully within canvas. A few pale arrow fletchings behind the left shoulder if they fit in the frame. Leave transparent margin around hair and shoulders. Sharp pixel clusters, subdued earth tones, warm edge light, no backdrop, bow across the face, lettering or border.
```

### Боевой лист

Референсы по порядку — исходная иллюстрация Рейнджера и [боевой лист Лучника](../public/sprites/heroes/hero_archer_arena.png). Запрошен прозрачный фон.

```text
Use case: stylized-concept. Production game pixel-art combat sprite sheet, square, exactly 4 columns by 4 rows on genuinely transparent canvas. Ref 1 is the final Ranger scene for exact more mature face, rough tawny fur collar, dark green cloak, russet scarf, recurve bow and pale-fletched quiver. Ref 2 is the Archer sheet, strict guide for sprite proportions, body scale, facing right, pose grid and alpha. The same young adult hero as the Archer reference with brown eyes, tousled dark brown hair and the recognizable hairline. A modest step to a more weathered face: slightly firmer cheekbones and jaw, subtle warm tan and a watchful narrow-eyed expression, clean-shaven and bareheaded. Tier-two RANGER, a practical woodland scout in a weathered moss-green cloak with hood folded down and a narrow rough tawny fur collar, a short muted russet scarf tucked beneath it, dark brown leather bracers, fitted jerkin and quiet boots. Simple yew recurve bow and quiver of pale-fletched arrows. Give the moss cloak and tawny fur a readable distinct silhouette without ornate gear, icons, illusory lights or armor. All sixteen frames feature the same recurve bow and quiver. Keep his body size and foot anchor fixed. Leave ample transparent margins in all cells for complete bow ends and cloak, especially during attack and falling. Row 1: four subtle breathing frames with bow low. Row 2: four distinct bowshot poses, lift and nock, draw the string back with a single horizontal arrow aimed to the right, release with loose hand back and empty bow still held forward, recover with bow held low. Row 3: ready, visible recoil from a hit, braced crouch, recovery. Row 4: staggering, knees, falling, lying on the ground with bow close to body. Feet or ground contact at roughly 87.5 percent of each equal grid cell's height. Sharp individual pixels, green and tawny silhouette, same light across frames. No captions, grid lines, motion trails, floor, or background.
```
