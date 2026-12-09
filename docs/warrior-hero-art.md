# Арт Воина первого круга

Воин отдыхает у жаровни на крепостной стене. Волосы и открытое лицо связывают его с Новичком. Доспех состоит из стёганки, простой кирасы, наплечника и наручей. Бордовый плащ, прямой меч и деревянный щит сохраняют характер класса.

| Ассет | Назначение |
| --- | --- |
| [hero_warrior_arena.png](../public/sprites/heroes/hero_warrior_arena.png) | Прозрачный боевой лист 512×512, 16 кадров по 128×128 |
| [hero_warrior_arena.json](../public/sprites/heroes/hero_warrior_arena.json) | Четыре кадра на стойку, атаку, попадание и гибель |
| [hero_warrior_brazier.jpg](../public/sprites/heroes/hero_warrior_brazier.jpg) | Иллюстрация для экрана «Герой», 1122×1402, JPEG с качеством 92 |
| [hero_warrior_bust.png](../public/sprites/heroes/hero_warrior_bust.png) | Прозрачный портрет 256×256 для верхней панели и Атласа |

Прежняя [иллюстрация Воина](../public/sprites/heroes/hero_warrior_portrait.jpg) служит референсом сцены. Раскладка новой иллюстрации и точки бликов описаны в [эффектах портретов](hero-portrait-effects.md). Паладин наследует иллюстрацию, портрет и эффекты по пути развития класса.

На боевом листе персонаж смотрит вправо. Кадры собраны с общим масштабом 0,385, выборкой ближайшего пикселя и порогом альфа-канала 128. Опора проходит по `y = 112`. Размер кадра и порядок анимаций сверяются с `hero_warrior_arena.json`.

## Промпты встроенного ImageGen

### Боевой лист

Референсы по порядку — [новая сцена Воина](../public/sprites/heroes/hero_warrior_brazier.jpg), [лист Лучника](../public/sprites/heroes/hero_archer_arena.png) и [прежний боевой лист Воина](https://github.com/kuirsan26-lab/idle-rpg/blob/e271d12/public/sprites/heroes/hero_warrior_arena.png). Запрошен прозрачный фон.

```text
undefined
```

Вторым проходом ImageGen убрал остатки колчана, перенесённые с референса Лучника.

```text
Precisely edit this existing transparent character sprite sheet. In every frame where visible, REMOVE the small pale cluster of three feather-like sticks poking up from behind the character's far shoulder, particularly in the idle row, final attack pose and hit row. It is an accidental archer's quiver. Restore transparent background in the space it occupied, keep the red scarf and the dark hair contours distinct, and remove any dark tube attached to those feather tips. Character carries only his existing wooden shield and sword; his back has only the short red cloak. Preserve exact 4x4 arrangement, poses, all 16 silhouettes, proportions, pixel texture, colors, eyes, bare head, sword and shield, and transparent surroundings. Do not redesign any other details; do not modify any frame that has no quiver. Keep the wide gutters clear and no background or text.
```

### Иллюстрация

Референсы по порядку — прежняя иллюстрация Воина, [портрет Новичка](../public/sprites/heroes/hero_novice_portrait.png) и [сцена Мага](../public/sprites/heroes/hero_mage_study.jpg).

```text
Create a new vertical 4:5 hero equipment screen illustration in original detailed hand-pixeled dark fantasy, no text or UI. Image 1: the previous Warrior by a brazier supplies the stone watchtower, low sunset and warm light mood, sword, wooden shield and simple red scarf. Image 2: the novice bust is the SAME young man's face and tousled brown hair. Image 3: Mage full scene supplies current visual style, sharp pixel clusters, human proportions and strong readable face; create a Warrior, not Mage. First-rank Warrior is a young swordsman posing at rest in three-quarter view facing right, seated on a ledge at a stone fortress entrance. His entire face and brown hair are in plain view, helmet removed and absent from the composition. Slightly less armor than the reference: charcoal quilted gambeson and dark brown leather, one simple muted steel pauldron, plain short worn steel breastplate over the cloth torso, light steel forearm guard, leather boots without large steel shin guards, muted burgundy scarf. No trophies, insignia, ornate engraving, crowns, giant pauldrons. Plain straight steel sword held upright near his knee, a humble wood shield propped to his right. An iron brazier immediately to his right casts warm orange light on his cheek, pauldron and blade; dusk blue stone and pine valley beyond. Hero large enough to hold his own beside the Mage, face around x=46% y=28%, quiet dark upper-left for game overlay, with plenty of space around the brazier. Keep physically plausible grip and position. Detailed crisp pixel-cluster painting, not a smooth render or photoreal. One character only.
```

### Портрет

Референсы по порядку — сгенерированная сцена Воина и [портрет Мага](../public/sprites/heroes/hero_mage_portrait.png). Запрошен прозрачный фон.

```text
undefined
```
