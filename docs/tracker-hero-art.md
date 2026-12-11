# Арт Следопыта третьего круга

Следопыт (`tracker`) продолжает ветку [Рейнджера](ranger-hero-art.md). Короткое описание в `classes.js` — «Неуловимый охотник, всегда находящий добычу». Поэтому герой опускается на одно колено и читает след копыта в сырой земле, пока второй след ведёт дальше через овраг. Масштаб сцены задают поваленный ствол и дальние склоны в дымке.

Карие глаза, тёмные растрёпанные волосы, бордовый шарф и колчан со светлым оперением связывают Следопыта с Рейнджером. Чётче стали скулы и челюсть, появилась лёгкая щетина, а поза передаёт собранность и готовность двигаться. На короткой разрезной накидке — узкая меховая кромка и охристые детали в форме листьев. Под накидкой — усиленный кожаный доспех. Оружие — тисовый лук.

| Ассет | Назначение |
| --- | --- |
| [hero_tracker_ravine.jpg](../public/sprites/heroes/hero_tracker_ravine.jpg) | Иллюстрация для окна «Герой» и Атласа образов |
| [hero_tracker_portrait.png](../public/sprites/heroes/hero_tracker_portrait.png) | Прозрачный аватар HUD и Атласа |
| [hero_tracker_arena.png](../public/sprites/heroes/hero_tracker_arena.png) | 16 прозрачных кадров арены |
| [hero_tracker_arena.json](../public/sprites/heroes/hero_tracker_arena.json) | Стойка, выстрел, реакция на попадание и гибель |

[heroArt.js](../src/data/heroArt.js) подключает комплект к классу `tracker`. Лесной Дух и Охотник на Монстров наследуют этот образ. [Туман и листья](hero-portrait-effects.md#туман-и-падающие-листья-в-овраге-следопыта) привязаны к просветам между елями. В [hero.css](../src/ui/hero.css) вертикальный фокус установлен на 62%, в узком окне «Герой» — на 70%. Высота иллюстрации в узкой раскладке увеличена, чтобы лицо и след копыта поместились в кадр.

## Экспорт

- Иллюстрация 1122×1402 экспортирована в JPEG с качеством 92 без кадрирования.
- Аватар из исходника 1254×1254 уменьшен ближайшим соседом до силуэта 200×238 и размещён на холсте 256×256 с началом в `(28, 27)`. Нижний край накидки обрезается холстом. Видимый глаз из исходника на высоте около 480 смещён к линии 109. Применён порог альфа-канала 128.
- Боевой лист нарезан из PNG 1254×1254 по обеим осям по границам `0, 313, 627, 940, 1254`. Использован порог альфа-канала 128 и масштаб 0,4091 ближайшим соседом. Горизонтальная опора каждого столбца взята по ногам в стойке, а точка контакта перенесена к пикселю 111 в кадре 128×128. Лист 512×512 содержит четыре ряда по четыре кадра.

## Промпты встроенного ImageGen

### Иллюстрация

Референсы по порядку — [сцена Рейнджера](../public/sprites/heroes/hero_ranger_creek.jpg) и [аватар Рейнджера](../public/sprites/heroes/hero_ranger_portrait.png).

```text
Use case: illustration-story. Transform these Tier II Ranger reference images into the same adult man as the Tier III TRACKER, described as an elusive hunter who always finds his quarry. Ref 1 sets the exact Ranger identity and hand-clustered dark-fantasy pixel art, ref 2 fixes brown eyes, tousled dark brown hair and burgundy neck scarf. Clearly one age step older than Ranger: more defined cheekbones, jaw and brows, a little short beard shadow around the jaw, experienced focused gaze, same eyes and hairline. Lean conditioned legs and forearms, quiet controlled low half-kneel, practical mobile silhouette. Advance his equipment by one step: a short split moss-green camouflage mantle with a few ochre leaf-shaped fabric tabs and a narrow tawny fur edge, fitted reinforced brown leather jerkin, vambraces, same muted rust-burgundy scarf, bare head, pale-fletched quiver. A single unornamented yew recurve bow held in one hand at rest, pointing to the right, with a coherent string and complete limbs. The other hand brushes a fresh animal hoofprint in dark damp clay beside exposed roots, natural deliberate gesture. Scene: below an enormous wind-thrown tree in a steep wooded ravine at dawn, a trail of two small hoofprints leads from his hand into mist and dark layered conifers. No quarry shown. Cool slate-green shadows, warm faint sunlight over far ridge off to the right, low banks of fog and a few small backlit drifting leaves toward the right away from the face. One hero in centered medium-wide three-quarter right-facing profile, face and bow readable in central crop, aim eyes around 32 percent from the top, low-detail dark upper left for in-game name. Vertical 4:5 image, deliberate crisp pixel clusters and fully illustrated backdrop. No magic, jewelry, heavy armor, extra weapon, logo, words, UI or border.
```

### Аватар

Референсы по порядку — выбранная иллюстрация Следопыта и [аватар Рейнджера](../public/sprites/heroes/hero_ranger_portrait.png). Запрошен прозрачный фон.

```text
Create one original square dark fantasy pixel-art game HUD bust on real transparent alpha. Ref 1 is the chosen Tier III Tracker scene; preserve the exact face, slightly older lean hunter, brown eyes, tousled dark brown hair, fine short beard shadow, defined cheekbones, alert focused expression. Ref 2 is the Tier II Ranger HUD, guide for the circular crop, scale, right-facing three-quarter angle, pale arrow fletching and crisp pixel clusters. He is the same man after one further modest step of maturation and now wears the chosen short moss cloth camouflage mantle with ochre leaf-shaped fabric tabs, narrow tawny fur edge, rust-burgundy scarf and fitted reinforced brown leather jerkin. Do not lose the specific more mature angular face of ref 1. Center his hair and silhouette, frame a head and upper shoulders, eyes around 43 percent of square height, leave clear alpha margins around head and shoulders. No bow in frame, hands, props, floor, painted backdrop, vignette, text, frame or watermark.
```

### Боевой лист

Референсы по порядку — выбранная иллюстрация Следопыта и [боевой лист Рейнджера](../public/sprites/heroes/hero_ranger_arena.png). Запрошен прозрачный фон.

```text
Create a production game pixel-art combat sprite sheet of Tier III Tracker, an experienced and elusive ranger with a yew recurve bow. Image 1 is the chosen Tracker scene for exact adult face, subtle beard shadow, lean body, short split moss camouflage mantle with a few ochre leaf cloth tabs and tawny fur edge, slim fitted brown leather armor, fitted forearm bracers, rust-burgundy scarf, bare head, and pale-fletched quiver. Image 2 is the Ranger combat sheet, strict guide for character scale, grid spacing, orientation and pixel density. Render a square transparent alpha sheet, exactly four equal columns and four equal rows, 16 independent sprites with deep clear space between cells. One identical hero in every cell, side view facing right, head and body proportional, light flexed-knee stance. Same plain single recurve bow and quiver in all poses. Standing sprite height around 69 percent of cell height. Align feet or ground contact at roughly 87.5 percent of each cell height. Leave clear padding above bow, to the right of each arrow and around the collapsed body. Row 1: four subtle breathing frames with bow held low. Row 2: four distinct frames: raise and nock, full draw with exactly one horizontal arrow to the right, release with empty bow pointing right and free hand back, recover. Row 3: ready, visible recoil, braced crouch, recovery. Row 4: stagger, one knee, falling, lying on the ground with the bow close to him. Crisp clustered pixel art, restrained palette, same armor and lighting in every frame. No captions, supernatural particles, motion trails, floor, grid, border, checkerboard, or background.
```

### Правка кисти у следа

Референс — иллюстрация Следопыта из коммита `62bef50`. Во встроенном ImageGen скорректирована кисть у следа копыта. На увеличенном фрагменте различимы большой палец и четыре остальных. Результат экспортирован в JPEG 1122×1402 с качеством 92 без кадрирования.

```text
Precisely correct one anatomical detail in this exact finished 4:5 dark fantasy pixel-art game illustration. Edit ONLY the Tracker's foreground left hand, the gloved hand resting on muddy earth near the hoofprint (near x 42 percent, y 83 percent). The left hand must clearly have exactly FIVE anatomical digits TOTAL: one separate opposed thumb branching visibly from the side of the palm, plus exactly four fingers with visibly separate tips. Show the back of the hand facing the viewer and the hand resting naturally palm-down as he examines the animal track. Arrange four fingers together as index, middle (longest), ring, and little (shortest) with small visible ground-colored negative spaces between them and the distinct thumb angled sideways rather than lined up like a fifth long finger. Match the wrist direction, hand size, original fingerless leather glove, warm lit skin and deliberate clustered pixels of the illustration. Retain the intact visible hoofprint next to the fingertips. Preserve the face, hair, clothes, body, bow and bow-holding hand, forest, dusk-dawn lighting, particle shapes, crop, and color. The only visible difference from the original should be the corrected foreground hand. No other figures, text, frame or watermark. Return the entire corrected vertical scene.
```
