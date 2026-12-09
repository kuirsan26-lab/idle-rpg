# Арт Мага первого круга

У Мага угольно-синяя дорожная мантия, бордовый шарф и деревянный посох с голубым кристаллом. Иллюстрация помещает героя в каменный кабинет у окна. Образ исходного Новичка читается по лицу, волосам и шарфу.

| Ассет | Назначение |
| --- | --- |
| [hero_mage_arena.png](../public/sprites/heroes/hero_mage_arena.png) | Прозрачный боевой лист 512×512, 16 кадров по 128×128 |
| [hero_mage_arena.json](../public/sprites/heroes/hero_mage_arena.json) | Четыре кадра на стойку, атаку, попадание и гибель |
| [hero_mage_study.jpg](../public/sprites/heroes/hero_mage_study.jpg) | Иллюстрация для экрана «Герой», 1122×1402, JPEG с качеством 92 |
| [hero_mage_portrait.png](../public/sprites/heroes/hero_mage_portrait.png) | Прозрачный портрет 256×256 для верхней панели и Атласа |

Боевые кадры перенесены в сетку Phaser общим масштабом 0,385 и выборкой ближайшего пикселя по порогу непрозрачности 128. Нижний непрозрачный пиксель расположен на `y = 111`, линия земли проходит на `y = 112`. Привязка в [heroArt.js](../src/data/heroArt.js) позволяет специализациям наследовать этот образ. Мерцание свечи и кристалла настроено в [эффектах иллюстраций](hero-portrait-effects.md).

## Промпты встроенного ImageGen

### Иллюстрация

Референсы по порядку — [сцена Плута](../public/sprites/heroes/hero_rogue_passage.jpg) и [портрет Новичка](../public/sprites/heroes/hero_novice_portrait.png).

```text
Create a vertical 4:5 dark fantasy pixel-art game illustration for the hero equipment screen. References in order: rogue passage for the crisp detailed hand-pixeled scene rendering, exact world/mood and character proportions; novice bust for face identity (same young adventurer, tousled dark brown hair). Transform him into a grounded FIRST-TIER Mage: charcoal-indigo travel robe, midnight blue hood folded behind the head, modest steel-blue fabric trims, brown leather straps and bracers, one simple ashwood staff tipped with a small angular pale cyan crystal. Clean shaven, no hat or crown. Mid to full-length three-quarter figure centered, face clearly seen near 50% x / 35% y, staff on right. At night in a modest old stone study with a tall narrow window, a small worktable, one amber candle and a closed spellbook. Restrained blue crystal glow, warm candle rim light. Dark quiet upper left for UI, no lettering, no frame or interface. Original detailed pixel-art, crisp clusters and dithered shadows. Coherent silhouette and no giant magical explosions.
```

### Боевой лист

Референсы по порядку — сгенерированная сцена Мага и [боевой лист Плута](../public/sprites/heroes/hero_rogue_arena.png). Запрошен прозрачный фон.

```text
Generate a game-ready transparent PNG spritesheet, strict 4 columns by 4 rows on a square canvas, a NEW character using first reference identity/costume and second reference sheet formatting/pixel scale. Same dark brown messy hair, short burgundy scarf, blue charcoal cloth robe with brown bracers, wooden staff with cyan crystal. Hand-pixeled, silhouettes clear at 128 pixels, face RIGHT. One entire discrete figure in each of 16 equal cells, margins all around, absolutely no overlap, no grid lines or labels, no cast shadows. Four rows from top: (1) four subtle idle poses, baldric/hem shifts, standing right with staff; (2) gather magic, staff points forward with compact cyan bolt, recoil/follow-through, return stance; (3) standing, recoil backwards from impact, hunch, recover; (4) stagger, fall down on one knee, slump, fully lying down with dropped staff. Establish identical ground line at 87.5 percent of the height of each row. Consistent body size and shoes. Cell centered and small enough for all equipment. Authentic crunchy detailed dark fantasy pixel art matching the second reference. Fully transparent negative space; zero text, no mockup.
```

### Портрет

Референсы по порядку — сгенерированная сцена Мага и [портрет Новичка](../public/sprites/heroes/hero_novice_portrait.png). Запрошен прозрачный фон.

```text
Generate a square tight face and upper shoulders game HUD portrait on genuinely transparent background. First image is Mage character identity/costume; second image is desired bust crop, screen reading, scale and detailed pixel art. Same young clean-shaven face and tousled dark brown hair, a short muted burgundy scarf, charcoal-indigo cloth hood folded behind head, brown leather strap, simple blue highlight. Pose in three-quarter facing right. Face large and readable in tiny HUD icon, dark clusters with warm rim light and restrained cool blue light. Include hair and shoulders with margin, remove environment, no staff in crop, no writing or frame. Sharp, hand-placed pixel clusters and transparent background.
```
