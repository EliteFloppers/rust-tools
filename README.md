# Rustlab

[Открыть сайт](https://elitefloppers.github.io/rust-tools/)

Планировщик электрики, калькулятор рецептов и скрещивания растений в Rust.

Для локального запуска нужны Node.js 22.12+ и npm. Выполните `npm ci`, затем `npm run dev`. Команда `npm test` проверяет модели электрики, чаёв и генетики. Команда `npm run test:browser` проверяет интерфейс в установленном Google Chrome. Для публикации выполните `npm run pages` и добавьте обновлённый каталог docs в коммит основной ветки.

Схема моделирует энергобаланс одного аккумулятора при заданной постоянной генерации. В автоматическом режиме планировщик подбирает сумматоры, делители, ответвители и проходные выходы. Вкладка «Монтаж» показывает соединения по порядку. Кнопка «+» добавляет компоненты вручную. Разъёмы можно соединить двумя нажатиями или перетаскиванием. Нажмите на провод для отключения. На старте отображается один новый большой АКБ. Сохранённый в браузере план доступен в меню «Схемы».

Например, [большой АКБ](https://wiki.facepunch.com/rust/item/electric.battery.rechargable.large) соединяется одним проводом с [делителем](https://wiki.facepunch.com/rust/item/electric.splitter). Каждый из трёх выходов идёт на отдельную [электропечь](https://wiki.facepunch.com/rust/item/electric.furnace). Из 100 Вт на линии доступны 34, 33 и 33 Вт, а при работе печей расходуется 9 Вт.

Модель ограничена силовой цепью «источники → сумматоры → один АКБ → распределение → нагрузка». Сигнальные контакты и управляющие входы показаны справочно. Время работы рассчитано при постоянном потреблении. Задержки, пульсация разряженной батареи и погодные условия в реальном времени не симулируются.

Источники — [Rustrician](https://rustrician.io/handbook/), [Rust Wiki](https://rust.wiki/teas), [Facepunch](https://wiki.facepunch.com/rust/Farming) и [калькулятор генетики](https://rust.mygames.wiki/calculators/genetics). Изображения предметов © Facepunch Studios, получены из [RustClash Wiki](https://wiki.rustclash.com/). Неофициальный фанатский проект.

Карточки чаёв показывают четыре слота каждого этапа. Базовые раскладки сверены с [Facepunch](https://wiki.facepunch.com/rust/item/oretea), данные о вариантах после обновления — с [Rust Potato](https://rustpotato.com/wiki/items/food/creamy-pure-ore-tea/) и [Rust Database](https://rust.source.gs/items/pure-ore-tea/).

## Таблицы рейдов

[Взрывчатка](https://elitefloppers.github.io/rust-tools/#raids) · [Мягкая сторона](https://elitefloppers.github.io/rust-tools/#raids/melee) · [Молотки на двери](https://elitefloppers.github.io/rust-tools/#raids/hammer)

В `raid-data.json` собраны значения для одной цели с полной прочностью из таблиц [RustClash Wiki](https://wiki.rustclash.com/building/stone-wall). В интерфейсе каждая цель ведёт на свою страницу источника. Сравнение с [Rust MGame](https://rust.mgame.gg/tools/raid-calculator) и [гайдом по молоткам](https://whenisforcewiperust.com/salvaged-hammer-rust). Для нескольких целей закладывается новый комплект инструментов на каждую. Время указано для одного игрока, без остановок. Для разрывных патронов взяты значения АК, а на крафт патроны округляются до пары.
