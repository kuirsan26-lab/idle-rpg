# Арт Лучника первого круга

У Лучника короткий лесной плащ, рыжевато-бордовый шарф, кожаные наручи, простой деревянный лук и колчан со светлым оперением. Лицо и волосы связывают его с Новичком. Для экрана героя создана сцена у лесного дозора на рассвете.

| Ассет | Назначение |
| --- | --- |
| [hero_archer_arena.png](../public/sprites/heroes/hero_archer_arena.png) | Прозрачный боевой лист 512×512, 16 кадров по 128×128 |
| [hero_archer_arena.json](../public/sprites/heroes/hero_archer_arena.json) | Четыре кадра на стойку, выстрел, попадание и гибель |
| [hero_archer_watchpost.jpg](../public/sprites/heroes/hero_archer_watchpost.jpg) | Иллюстрация для экрана «Герой», 1122×1402, JPEG с качеством 92 |
| [hero_archer_portrait.png](../public/sprites/heroes/hero_archer_portrait.png) | Прозрачный портрет 256×256 для верхней панели и Атласа |

Кадры собраны с общим масштабом 0,385, выборкой ближайшего пикселя и порогом альфа-канала 128. Линия земли находится на `y = 112`. [heroArt.js](../src/data/heroArt.js) подключает образ к классу `archer`. Снайпер наследует его при переходе из Лучника. У [Рейнджера](ranger-hero-art.md) есть собственный комплект.

Фонарь и два слоя движущегося тумана привязаны к исходной иллюстрации по правилам [эффектов портретов героя](hero-portrait-effects.md).

## Промпты встроенного ImageGen

### Иллюстрация

Референсы по порядку — [старый боевой лист Лучника](../public/sprites/heroes/hero_archer.png), [портрет Новичка](../public/sprites/heroes/hero_novice_portrait.png) и [сцена Мага](../public/sprites/heroes/hero_mage_study.jpg).

```text
Create an original vertical 4:5 dark fantasy pixel-art game illustration for the hero equipment screen. Ref 1: the earlier archer sprites specify the unadorned bow, light protection and quiver. Ref 2: the novice bust is the SAME young adventurer's face and tousled brown hair. Ref 3: the mage study sets the crisp hand-pixeled rendering and dark fantasy palette, use a completely different outdoor scene. First-tier ARCHER, a single young man in simple dark forest-green short travel cloak with hood folded down, russet scarf, fitted brown leather bracers and jerkin with one dull steel shoulder piece, plain wooden shortbow held low, clear leather quiver and pale-fletched arrows behind his shoulder. Show him from head to boots in three-quarter view facing right, ready but at ease. He stands on the mossy floor by a weathered forest watchpost, a low old lantern at his right lighting soft warm amber onto nearby wood, cool mist, muted dawn shaft through trees. Tiny floating dust in the open lower third, keep lighting believable. Face center-left, top of hair at 17% canvas height, equipment clearly visible; dark unobtrusive upper-left for game UI. Keep lantern centrally enough to survive crop, around 81% across and 57% down. Crisp pixels, dark clustered textures with readable green and leather separation. No magic, ornate armor, modern items, text, frame or interface.
```

### Боевой лист

Референсы по порядку — сгенерированная сцена Лучника и [боевой лист Мага](../public/sprites/heroes/hero_mage_arena.png). Запрошен прозрачный фон.

```text
undefined
```

### Портрет

Референсы по порядку — сгенерированная сцена Лучника и [портрет Мага](../public/sprites/heroes/hero_mage_portrait.png). Запрошен прозрачный фон.

```text
undefined
```
