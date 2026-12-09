# Арт Плута первого круга

Для базового класса `rogue` использован встроенный ImageGen. Образ опирается на прежний спрайт ветки. У героя угольный капюшон с приглушённой сливовой отделкой, лёгкий кожаный доспех и простой стальной кинжал. На иллюстрации для экрана героя Плут пережидает дождь под каменной аркой. Портрет для верхней панели показывает того же героя крупным планом.

## Ассеты и подключение

| Ассет | Подготовка | Использование |
| --- | --- | --- |
| [hero_rogue_arena.png](../public/sprites/heroes/hero_rogue_arena.png) | Прозрачный PNG 512×512, сетка 4×4, кадры 128×128 | Арена |
| [hero_rogue_arena.json](../public/sprites/heroes/hero_rogue_arena.json) | Ряды по порядку `idle`, `attack`, `hit` и `death`, по четыре кадра в каждом | Регистрация анимаций Phaser |
| [hero_rogue_passage.jpg](../public/sprites/heroes/hero_rogue_passage.jpg) | JPEG 1122×1402, качество экспорта 92 | Экран «Герой» |
| [hero_rogue_portrait.jpg](../public/sprites/heroes/hero_rogue_portrait.jpg) | Отдельный квадратный портрет, JPEG 384×384, качество экспорта 94 | Верхняя панель |

В [heroArt.js](../src/data/heroArt.js) запись `rogue` привязана к базовому классу. Специализации без собственного арта, например Убийца, наследуют этот образ при переходе из Плута. Прежний [лист ветки](../public/sprites/heroes/hero_rogue.png) хранится как исходный референс.

На экране базового Плута [hero.css](../src/ui/hero.css) добавляет два слоя дождя с разной скоростью и редкий отсвет молнии. Маска ослабляет капли перед героем под аркой. Слой включается только в открытом экране героя через `data-rogue-weather`, пропускает касания и отключается при системном уменьшении движения. У наследующих арт классов сохраняется статичная иллюстрация.

### Подготовка нового боевого листа

1. Проверь четыре ряда по четыре позы на действительно прозрачном фоне. Убедись, что клинок, плащ и конечности остаются внутри своих ячеек.
2. Раздели исходник на 16 ячеек по сетке. Найди нижний пиксель каждого кадра по порогу альфа-канала 128 и совмести его с линией земли на `y = 112`. Центр исходной ячейки по горизонтали соответствует `x = 64`. Для этого исходника использован общий масштаб 0,39 и выборка ближайшего пикселя с бинарным альфа-каналом. Общий масштаб сохраняет рост героя между позами. Для другого исходника подбери его по самому широкому кадру и высоте стойки.
3. Проверь поля вокруг всех 16 кадров, соответствие опоры `footOrigin: 0.875` и диапазоны JSON. На арене проверь стойку, атаку, попадание, последний кадр гибели и возврат в стойку при возрождении. Открой экран героя и верхнюю панель в браузере на десктопе и телефоне. Проверь одну специализацию ветки.

## Исходные промпты

### Боевой лист

Референсы в порядке передачи — [прежний спрайт Плута](../public/sprites/heroes/hero_rogue.png) для внешности и [боевой лист Воина](../public/sprites/heroes/hero_warrior_arena.png) для сетки, масштаба и набора движений. ImageGen получил запрос на прозрачный фон.

```text
Create a production-ready square pixel-art battle sprite sheet for the base Rogue class (Плут), a first-circle dark fantasy RPG character. Reference 1 (existing Rogue sprite strip) defines the identity: lean adult male, charcoal hood with face mostly in shadow but a narrow visible cheek and eye, muted desaturated plum inner hood and short neck wrap, layered dark travel leathers, old tan belt and small waist pouch, one plain short steel dagger with a wooden grip, flexible dark brown boots. Ref 2 (Warrior sprite sheet) defines framing, grounded proportions, legible pixel clusters, 4x4 grid and the four rows of actions only. The Rogue has no shield or plate armor. Practical early-game outfit, no magic glow, no shoulder spikes, no emblems, no ornate accessories. The same compact silhouette and face remain recognizable in all cells. Face SCREEN RIGHT in every upright pose, profile or three-quarter side view. Exactly sixteen isolated full-body sprites on a clean transparent alpha background, exactly four columns and four rows with even square-cell spacing. No lines, text, backdrop, floor, props, vignette, shadows or labels. Match feet to the same horizontal ground line near the lower margin of each cell and keep every sprite inside its cell including the longest dagger extension and lying pose. Preserve ample gutters. Row 1: four subtle breathing guard stances, dagger low in right hand. Row 2: four distinct frames for dagger attack, wind-up, compact forward slash, end of lunge, recover to guard. Row 3: four frames for receiving a hit, quick recoil, lean back, regain footing, settle. Row 4: four frames of collapse, buckle, one knee, fall sideways, lie flat. Precise hard pixel edges, sharp clusters rather than soft illustration, muted leather, tiny copper hardware and a small steel highlight on the dagger. Group one sprite per cell and center its ground anchor. Hands, feet, dagger and cloth stay comfortably within each individual cell.
```

### Иллюстрация на экране героя

Референсы в порядке передачи — [прежний спрайт Плута](../public/sprites/heroes/hero_rogue.png) для внешности и [Новичок у костра](../public/sprites/heroes/hero_novice_camp.jpg) для стиля, освещения и композиции. Фон непрозрачный.

```text
Create the hero-card illustration for Плут, the first-circle Rogue in a dark-fantasy idle RPG. Reference 1 (existing Rogue sprite strip) provides identity and outfit. Reference 2 (Novice camp illustration) provides the illustration style, density of pixel clusters, lighting contrast, and vertical composition. Show the same lean adult male Rogue with a simple charcoal cloth hood, subtle muted plum lining and short neck wrap, a narrow human cheek and visible wary eye under the hood, worn charcoal travel leathers, light buckles and belt pouch, dark brown boots, one short practical steel dagger with a wooden grip. He pauses under a weathered stone arch at the edge of a medieval lane after rain, crouched lightly on a step as he checks the passage, blade held low, attentive posture. Place his head and torso near the center with the face readable in a tight center crop, and leave the upper-left relatively dark and quiet for game UI. Show at least down to the knees in the full composition, with enough air around the silhouette. One dim warm lantern to the right, cool blue night and old stone elsewhere. Detailed hand-placed dark fantasy pixel art inspired by the camp-reference pixel rendering, crisp coherent clusters, no smooth airbrush. Portrait-oriented around 4:5. A simple first-rank traveler in practical equipment, with no exotic armor, no magic glow, no exaggerated ornament, no text, no UI, no logo.
```

### Портрет в верхней панели

Референсы в порядке передачи — результаты генерации иллюстрации и боевого листа Плута до экспорта. Их версии для игры приведены в таблице выше. Фон непрозрачный.

```text
Create a separate square HUD portrait icon of the same first-circle Rogue (Плут). Reference 1 (the approved dark-alley hero illustration) is the identity, outfit, face, and palette reference; the character must look like the same lean adult man. Reference 2 (battle sprite sheet) is the silhouette and material reference. Use a tight head-and-upper-shoulders composition centered on the face, turned three-quarters toward screen right. Keep the pointed charcoal cloth hood, subtle worn plum trim, short plum neck wrap, tousled dark fringe, visible human eye and cheek, warm small edge light and cool shadows. The entire head and silhouette fit inside the central 74% of the square with safe space in corners for a circular HUD crop. Distinct simple pixel clusters with a clean value separation so the icon reads at 24–42 pixels. Plain very dark cool backdrop, restrained rim light, early-game leather only. No UI, border, letters, magic glow, weapon, jewelry or extra characters.
```
