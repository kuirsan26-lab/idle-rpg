# Экран метапрогрессии

[MetaProgression.js](../src/ui/MetaProgression.js) объединяет три раздела в одном диалоге. Вход «Метапрогрессия» открывает раздел забега, а Души и ПО видны в HUD как валюты. На широком экране диалог следует масштабу и границам основного экрана 1280×720. На телефоне вкладки переключают разделы. Архив открывает список изученных классов в Атласе.

- Условия и награды достижений берутся из `ACHIEVEMENTS`. Число выполненных достижений и остаток ПО показаны отдельно.
- Цены, ранги и бонусы Зеркала берутся из `SHADOW_PERKS`. `getInventoryCapacity()` учитывает Печать бездны при выпадении и снятии предметов, а также в карточке героя.
- `canEndRun()` проверяет победу над боссом Тёмного Леса. `getRunRewards()` даёт разбивку Душ для предпросмотра и начисления. После подтверждения бой приостанавливается. До начала новой волны перки можно купить на вкладке Зеркала, а итоги остаются доступны на вкладке забега.

Проверяй широкий экран и телефон. Открой «Метапрогрессию», проверь счётчики валют, прогресс и скрытое достижение, покупку за Души и архив. До босса Тёмного Леса завершение недоступно. После босса сравни предпросмотр с итогами, проверь отмену, покупку перка с экрана итогов и возобновление боя.

## Иллюстрация портала

[meta-portal.jpg](../public/backgrounds/meta-portal.jpg) создана встроенным ImageGen для центральной панели. Экспорт JPEG 1440×480 с качеством 89. Оба фона на экране используют один файл. При замене проверь, что арка и свечи целиком читаются в кадре 3:1.

Фиолетовый свет арки и тёплые отсветы свечей задаются в `PORTAL_LIGHTS` в [ambientGlow.js](../src/phaser/scene/ambientGlow.js). Координаты отсчитываются от верхнего левого угла исходного арта. Слой останавливается при закрытии окна или уходе со вкладки на телефоне. Без WebGL и при уменьшенном движении видна статичная иллюстрация.

```text
One wide horizontal environment illustration for the central banner of a Russian dark-fantasy idle RPG. Nothing to read, no typography or graphic UI. Dark hand-placed detailed pixel-art, crisp clusters, medieval stone chamber, one ornate Gothic gold-and-black standing portal precisely centered. Swirling luminous deep violet and magenta inside the portal; its threshold and floor visible. Flanking old stone columns, a few warm amber candles, wine-red hanging fabrics, deep charcoal and aubergine at the edges. Cinematic restrained light, close intimate ominous crypt, very dark top corners, richly legible shape at small size. Compose as a 3:1 crop, keep the full portal and candles within the middle 68 percent of the image height and avoid large empty black borders. Symmetrical architectural framing with painterly wear. No characters, text, letters, labels, frame, interface or watermark.
```
