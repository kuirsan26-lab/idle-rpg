# Экран метапрогрессии

[MetaProgression.js](../src/ui/MetaProgression.js) объединяет три раздела в одном диалоге. Вход «Метапрогрессия» открывает раздел забега, а Души и ПО видны в HUD как валюты. На широком экране диалог следует масштабу и границам основного экрана 1280×720. На телефоне вкладки переключают разделы. Архив открывает список изученных классов в Атласе.

- Условия и награды достижений берутся из `ACHIEVEMENTS`. Число выполненных достижений и остаток ПО показаны отдельно.
- За ПО можно открыть автопродажу в инвентаре, автопокупку в панели прокачки и автокаст рядом с навыком. Цены хранятся в `PRESTIGE_UPGRADES`. Покупки используют существующие ключи `prestigeShop` в сохранении, а настройки переключателей хранятся в `automation`.
- Цены, ранги и бонусы Зеркала берутся из `SHADOW_PERKS`. `getInventoryCapacity()` учитывает Печать бездны при выпадении и снятии предметов, а также в карточке героя.
- `canEndRun()` проверяет победу над боссом Тёмного Леса. `getRunRewards()` даёт разбивку Душ для предпросмотра и начисления. После подтверждения бой приостанавливается. До начала новой волны перки можно купить на вкладке Зеркала, а итоги остаются доступны на вкладке забега.
- Суммарное золото в подвале диалога берётся из `state.totalGold`. Панель «Добыча» показывает заполненность инвентаря по тому же лимиту, что и карточка героя.

Проверяй широкий экран и телефон. Открой «Метапрогрессию», проверь счётчики валют, прогресс и скрытое достижение, покупку за Души и архив. До босса Тёмного Леса завершение недоступно. После босса сравни предпросмотр с итогами, проверь отмену, покупку перка с экрана итогов и возобновление боя.

## Иллюстрация портала

[meta-portal.jpg](../public/backgrounds/meta-portal.jpg) создана встроенным ImageGen для центральной панели. Экспорт JPEG 1440×480 с качеством 89. Оба фона на экране используют один файл. При замене проверь, что арка и свечи целиком читаются в кадре 3:1.

Фиолетовый свет арки и тёплые отсветы свечей задаются в `PORTAL_LIGHTS` в [ambientGlow.js](../src/phaser/scene/ambientGlow.js). Координаты отсчитываются от верхнего левого угла исходного арта. Слой останавливается при закрытии окна или уходе со вкладки на телефоне. Без WebGL и при уменьшенном движении видна статичная иллюстрация.

```text
One wide horizontal environment illustration for the central banner of a Russian dark-fantasy idle RPG. Nothing to read, no typography or graphic UI. Dark hand-placed detailed pixel-art, crisp clusters, medieval stone chamber, one ornate Gothic gold-and-black standing portal precisely centered. Swirling luminous deep violet and magenta inside the portal; its threshold and floor visible. Flanking old stone columns, a few warm amber candles, wine-red hanging fabrics, deep charcoal and aubergine at the edges. Cinematic restrained light, close intimate ominous crypt, very dark top corners, richly legible shape at small size. Compose as a 3:1 crop, keep the full portal and candles within the middle 68 percent of the image height and avoid large empty black borders. Symmetrical architectural framing with painterly wear. No characters, text, letters, labels, frame, interface or watermark.
```

## Иконки валют

[Кристалл Душ](../public/icons/currency-souls.png) и [медальон ПО](../public/icons/currency-prestige.png) созданы одним листом во встроенном ImageGen. Экспортируй каждую иконку отдельно в PNG 64×64 с прозрачным фоном, центрируй силуэт с сопоставимыми полями. В HUD иконки отображаются в размере 24 px на десктопе и 19 px на телефоне. Проверь читаемость обеих форм на тёмном фоне.

```text
Create one wide 2:1 sprite atlas on a truly transparent background, exactly two isolated original medieval dark fantasy pixel-art game HUD currency icons in two equal square cells, centered and identical visual weight. LEFT: one glowing amethyst violet soul gem, heart-shaped silhouette with a small bright white lilac highlight, tiny magenta core, sharp crystalline facets and dark purple outline. RIGHT: one round antique gold prestige medallion with four-point star engraved in the center, two readable gold ridges, warm amber shadows and bright pale golden highlights. Pixel-art clusters, handcrafted and deliberate, sturdy contrast readable displayed at 18–24 px on a nearly black burgundy game interface. Both objects about 64% of each cell width, equal margins and plenty of genuinely transparent padding. No letters, no text, no labels, no border panels, no connecting elements, no ground or drop shadows. Minimal particles and absolutely no floating specks away from the silhouettes.
```
