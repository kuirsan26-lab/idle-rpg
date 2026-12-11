# Арт второго круга

Лица продолжают образы предшественников первого круга. У героев сохранились карие глаза, тёмные волосы и бордовый шарф. Взросление передают более выраженные скулы и челюсть, крепче сложенная фигура и уверенная поза. Снаряжение остаётся практичным и подчёркивает специализацию.

| Класс | Сценическая иллюстрация | Референс внешности и стиля |
| --- | --- | --- |
| Убийца (`assassin`) | [Крыша перед рассветом](../public/sprites/heroes/hero_assassin_rooftop.jpg) | [Плут](../public/sprites/heroes/hero_rogue_passage.jpg) |
| Вор (`thief`) | [Сундук в купеческом подвале](../public/sprites/heroes/hero_thief_counting_house.jpg) | [Плут](../public/sprites/heroes/hero_rogue_passage.jpg) |
| Снайпер (`sniper`) | [Крепостная стена над перевалом](../public/sprites/heroes/hero_sniper_parapet.jpg) | [Лучник](../public/sprites/heroes/hero_archer_watchpost.jpg) |
| Друид (`druid`) | [Каменный круг у дуба](../public/sprites/heroes/hero_druid_stone_circle.jpg) | [Маг](../public/sprites/heroes/hero_mage_study.jpg) |
| Алхимик (`alchemist`) | [Мастерская с перегонным кубом](../public/sprites/heroes/hero_alchemist_workshop.jpg) | [Маг](../public/sprites/heroes/hero_mage_study.jpg) |

## Генерация и экспорт

Для каждого класса сделан отдельный запрос во встроенный ImageGen с референсом из таблицы. Результаты экспортированы из исходных PNG 1122×1402 в JPEG с качеством 92 без изменения кадрирования.

Запрос состоит из описания сцены и следующего общего блока.

```text
Create a finished, distinct vertical 4:5 equipment-screen illustration for this same original pixel-art dark fantasy RPG. Use the supplied first-circle scene as the direct identity and rendering reference, then transform the character, pose and entire setting into the second-circle specialization below. Preserve his brown eyes, tousled dark-brown hairline and muted burgundy scarf in a class-appropriate form. Show a modest increase in age and experience through a firmer jaw and cheekbones and a more purposeful gaze. Crisp clustered hand-placed pixels, limited colors within each material, dark foreground and legible silhouette, mature restrained lighting. Subject in three-quarter view with face near center, eyes near 25% of image height, strong readable details within central mobile crop, upper-left deliberately low contrast for a name overlay. One young adult man, coherent anatomy, no printed text, UI, border, watermark, blood, or other figures.
```

### Убийца

```text
Tier-two Assassin. Low, ready crouch beside a chimney on a steep slate roof just before dawn, medieval rooftops falling into a cool mauve mist. A fitted charcoal leather coat, burgundy scarf tucked close to the neck, narrow lowered hood exposing face, a plain fantasy dagger held low along the forearm. Show him observing the street below. Glancing cool light on cheek, faint amber from a dormer window well off his face. Roof tiles and wet slate rim help define the posture.
```

### Вор

```text
Tier-two Thief. Kneeling beside a partly open iron-bound merchant chest under a stair in a medieval stone counting-house cellar. A compact warm leather satchel and patched burgundy neckerchief with a distinct practical work vest; hood folded down. Fingers lift a single small coin to catch the light; a simple unadorned belt dagger stays sheathed. A tiny shaded candle on a stone ledge to the right, candlelit metal edges, cool dark shelves receding behind. Focus on his sideways attentive face and the open chest, with restrained glints.
```

### Снайпер

```text
Tier-two Sniper, medieval bow specialist. Watchful at a crenellated stone parapet over a foggy mountain pass at cold first light; kneeling with a long yew bow held upright at rest, pale-fletched quiver tucked close, weathered slate-blue shoulder mantle over fitted brown leather, burgundy scarf, bareheaded. Long plain bow and weathered single bracer give a readable silhouette. No firearm, optics or modern weapon. Muted silver dawn at the right and distant ridgelines beyond the wall.
```

### Друид

```text
Tier-two Druid at a weathered ring of standing stones around a venerable oak in a shaded forest during dawn. Moss-green practical cloth robe layered over the familiar dark tunic, burgundy scarf tied short, barehead. One hand rests on an ash staff with a modest fork and a tiny leaf sprig tied to it; the other brushes a mossy stone. Leaf-canopy shafts and damp ferns, dim pollen in the center-right shafts. Keep the magic understated and the face readable against the trunk.
```

### Алхимик

```text
Tier-two Alchemist beside a worktable in a cramped medieval workshop. Rolled sleeves, short indigo coat, sturdy dark leather apron, burgundy neck scarf; barehead with face unobstructed. Calmly holds a little stoppered amber vial at chest level, examining it sideways. Small copper alembic, three mismatched glass flasks and low amber burner on the tabletop to the right, faint cool vapor and chiaroscuro stonework. Keep equipment practical and modest.
```

## Аватары и боевые листы

| Класс | Аватар | Боевой лист | Раскадровка |
| --- | --- | --- | --- |
| Убийца | [PNG](../public/sprites/heroes/hero_assassin_portrait.png) | [PNG](../public/sprites/heroes/hero_assassin_arena.png) | [JSON](../public/sprites/heroes/hero_assassin_arena.json) |
| Вор | [PNG](../public/sprites/heroes/hero_thief_portrait.png) | [PNG](../public/sprites/heroes/hero_thief_arena.png) | [JSON](../public/sprites/heroes/hero_thief_arena.json) |
| Снайпер | [PNG](../public/sprites/heroes/hero_sniper_portrait.png) | [PNG](../public/sprites/heroes/hero_sniper_arena.png) | [JSON](../public/sprites/heroes/hero_sniper_arena.json) |
| Друид | [PNG](../public/sprites/heroes/hero_druid_portrait.png) | [PNG](../public/sprites/heroes/hero_druid_arena.png) | [JSON](../public/sprites/heroes/hero_druid_arena.json) |
| Алхимик | [PNG](../public/sprites/heroes/hero_alchemist_portrait.png) | [PNG](../public/sprites/heroes/hero_alchemist_arena.png) | [JSON](../public/sprites/heroes/hero_alchemist_arena.json) |

Во встроенный ImageGen передаются два референса в таком порядке: выбранная сценическая иллюстрация и PNG предшественника (`hero_rogue_*`, `hero_archer_*` или `hero_mage_*`). Для аватара второй файл с суффиксом `_portrait`, для листа — `_arena`. В обоих случаях запрошен прозрачный фон.

| Class | Appearance | Attack |
| --- | --- | --- |
| assassin | charcoal hood framing the brow, burgundy scarf, fitted dark segmented leather, a single plain dagger held low in front | quick, compact dagger slash |
| thief | no hood, tousled dark hair, burgundy neckerchief, rolled sleeves, brown practical work vest and compact satchel, single plain short dagger | short, nimble dagger swipe |
| sniper | tousled dark hair, slate-blue shoulder mantle over brown leather, burgundy scarf, long yew bow and pale-fletched quiver | raise longbow, draw one arrow toward right, release, lower bow |
| druid | tousled dark hair, moss green robe, short burgundy scarf, simple forked ash staff with a little green leaf sprig | wind up, extend staff to right, modest green leaf-shaped spell near staff tip, recover |
| alchemist | dark tousled hair, burgundy neck scarf, rolled sleeves, indigo coat, leather apron and a small amber stoppered flask | raise flask, toss it gently to right with a compact gesture, follow through, recover |

### Промпт аватара

```text
Transform the input scene into a single square 1:1 original dark fantasy pixel-art game HUD bust on genuinely transparent alpha. Image 1 is the approved {Class} illustration; preserve exactly its more experienced brown-eyed facial identity and {Appearance}. Image 2 is the parent HUD, use it for crop and pixel density. The same hero after one step of experience: defined cheekbones, slightly wider neck and shoulders, recognizable tousled dark hair, same face as first reference. Three-quarter profile looking right. Keep head and shoulders centered, eyes at about 43 percent of square height. Leave margin above hair and along both sides for cropping inside a circle. Only the bust, keep weapons and hands out of the crop. Clearly outlined deliberately clustered pixel art in the project style. Real alpha, no frame, graphic, lettering, floor, painted backdrop or checkerboard.
```

### Промпт боевого листа

```text
Create a production game pixel-art combat sprite sheet of the {Class} from input image 1, same adult face, proportions, and {Appearance}. Image 2 is the existing combat sheet and is the strict grid, drawing scale, pose style, transparent spacing and orientation guide. Square canvas with exactly four equal columns and four equal rows, 16 independent sprites, no grid marks. One identical hero in every cell, side view facing right, slightly stronger shoulders, adult proportions and poised stance, not bulky. Leave ample transparent padding around the sprite including weapons, no overlaps or cutoffs. Consistent standing sprite height around 69 percent of cell height. Foot or implied ground contact at about 87.5 percent of cell height. Row 1: four subtle breathing frames. Row 2: four distinct attack frames: {Attack}. Row 3: ready, visible recoil from a hit, braced crouch, recovery. Row 4: stagger, one knee, falling, lying on the ground with gear close to his body. Keep his outfit, scale, and size consistent. Crisp pixel clusters, restrained colors, readable game silhouette. True alpha, no lettering, floor, border, checkerboard, or long motion trails.
```

### Экспорт и подключение

Применён порог альфа-канала 128. Для каждой ячейки листа сохранены основной силуэт и достаточно крупные отделённые элементы, например листовой эффект Друида. Разделители сетки подбирались по минимуму видимых пикселей около четвертей исходника. Кадры уменьшены ближайшим соседом с единым масштабом в каждом листе. Опора по вертикали выровнена по пикселю 111 в ячейке 128×128, обычная стойка занимает около 90 пикселей по высоте. Каждый лист 512×512 содержит ряды `idle`, `attack`, `hit` и `death` по четыре кадра. Для аватара используется холст 256×256. Ориентир при переносе портрета — положение видимого глаза около пикселя 109 по вертикали.

Исходники всех аватаров и листов имеют размер 1254×1254. В таблице приведены внутренние разделители сетки и параметры уменьшения.

| Класс | Разделители X | Разделители Y | Масштаб листа | Высота глаза на исходнике аватара |
| --- | --- | --- | --- | --- |
| Убийца | 313, 627, 939 | 313, 627, 940 | 0,3982 | 510 |
| Вор | 313, 627, 940 | 313, 627, 940 | 0,4167 | 450 |
| Снайпер | 313, 627, 940 | 313, 627, 940 | 0,4000 | 444 |
| Друид | 313, 633, 940 | 313, 627, 940 | 0,4018 | 520 |
| Алхимик | 313, 627, 940 | 313, 627, 940 | 0,3913 | 478 |

[heroArt.js](../src/data/heroArt.js) подключает полный комплект к каждому классу. Слои света, тумана, пара и частиц заданы по координатам JPG и описаны в [памятке об эффектах](hero-portrait-effects.md#эффекты-на-остальных-сценах-второго-круга).

При замене комплекта проверь круглую обрезку аватаров в HUD и Атласе, кадрирование иллюстраций на широком экране и телефоне, переходы между четырьмя анимациями арены и остановку эффектов при уменьшенном движении. Проверь один класс с унаследованным образом.
