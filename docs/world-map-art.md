# Иллюстрация карты мира

Текущий фон — [world-map.jpg](../public/backgrounds/world-map.jpg), 1536 × 1024 px. Карта отображает его через [worldMap.css](../src/ui/worldMap.css). Текущий фон служит референсом для следующей версии.

## Как подготовить новую версию

1. Сверь состав игровых зон с [zones.js](../src/data/zones.js), а возможные биомы и размещение маркеров — с [worldMap.js](../src/data/worldMap.js). Если меняется один участок, передай текущий фон как изображение для редактирования и укажи, какие соседние ориентиры нужно сохранить. Для новой композиции используй промпт ниже как основу.
2. Генерируй цельный пейзаж в пиксельном стиле, в тёмной фэнтезийной палитре, с видом сверху под углом и пропорциями 3:2. Дай каждому биому свой силуэт и цветовой акцент. Оставь место под подписи около ориентиров. Маркеры, подписи, компас и пунктирные маршруты рисует интерфейс поверх фона.
3. Подключи выбранный результат из `public/backgrounds/`. Для текущей версии PNG из ImageGen преобразовали в JPEG с качеством 92. При новом экспорте сверяй видимость пиксельных деталей и размер файла с текущим фоном. Если имя файла меняется, обнови ссылку в CSS.
4. Сверь позиции маркеров с новой иллюстрацией. Поле `point: [x, y]` содержит проценты от левого и верхнего краёв изображения и задаёт точку крепления маркера. Порядок маршрута для игровых зон берётся из `ZONES`, а для возможных биомов связь задаёт поле `from`. Чтобы добавить предварительный биом, добавь запись в `previews` и визуальные данные в `locations`. Когда тот же ID появится в `ZONES`, карта начнёт показывать его как игровую зону.
5. Открой карту на компьютере и телефоне. Проверь привязку меток и маршрутов к пейзажу, читаемость подписей, горизонтальную прокрутку на узком экране и поиск по текущим и будущим биомам. После обновления запиши здесь итоговый промпт, его входные изображения, путь к выбранному фону и параметры экспорта.

## Масштаб и эффекты биомов

- Контейнер иллюстрации и холст маршрутов используют пропорции исходного фона 3:2. При замене фона на изображение с другими пропорциями обнови `aspect-ratio` в CSS и размеры `canvas.wm-routes`, затем пересверь координаты меток и эффектов.
- У биома в `worldMap.js` поле `area: [x, y, ширина, высота]` задаёт центр и размер области наведения. `light` задаёт цвет подсветки, а `effects: [[тип, x, y], …]` — места эффектов. Координаты и размеры выражены в процентах от ширины и высоты иллюстрации. Ставь точки на детали фона, например `torch` прямо на факел. Готовые типы и анимации доступны в [worldMapEffects.css](../src/ui/worldMapEffects.css).
- Проверяй наведение на рисунок, метку и строку биома. На клавиатуре эффект включается при фокусе, на телефоне первое касание метки показывает эффект, повторное переводит к карточке. Фильтры скрывают соответствующие области и эффекты. При включённом в системе уменьшении движения остаётся статическая подсветка.

## Исходный промпт

Использован встроенный ImageGen. На вход подан концепт интерфейса из запроса пользователя как референс композиции и стиля. Запрошен непрозрачный фон. Координаты в промпте описывают ориентиры для генерации, а точные координаты меток зафиксированы в `worldMap.js`.

```text
Stylized concept game asset. Create only the illustrated terrain artwork for the interactive pixel-art world map in the supplied UI concept, an original dark fantasy idle RPG. The supplied screenshot is a composition and style reference only, use the illustrated region at left. Full bleed landscape map at approximately 3:2, elevated three-quarter bird's eye view, continuous craggy landmass with ink-dark ocean, richly detailed crisp pixel-art clusters, subtle dithering, carved rocky relief, copper and slate shadows, highly distinct landmark silhouettes with restrained glowing accent colors. Nearest coordinates (image percentages from left/top) for landmarks: secret green moonlit pine forest at (23,24); blue snowy mountains at (47,14); huge floating golden citadel in lilac clouds at (81,19); skull-shaped stone gate to catacombs at (43,47); hot red volcano with lava streams at (66,43); emerald poisoned swamp at (15,58); radiant purple crystal canyon at (89,54); violet abyss portal amid dark ruins at (49,73); giant stone titan statues in dusty badlands at (81,80). Leave space beneath each landmark for labels added by the game. Keep edges detailed and dark, visual separation between regions. No typography, letters, labels, compass, UI, icons, frames, pins, roads or dotted lines. A vivid pixel illustrated map, avoid soft painting or empty abstract terrain.
```
