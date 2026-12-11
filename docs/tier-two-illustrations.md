# Сценические иллюстрации второго круга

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

## Подключение

JPEG подготовлены для окна «Герой» и Атласа образов. При подключении проверь обрезку лица на десктопе и телефоне по [навыку по арту героя](../.agents/skills/idle-rpg-hero-art/SKILL.md). Примеры анимации света и погоды собраны в [памятке об эффектах](hero-portrait-effects.md).
