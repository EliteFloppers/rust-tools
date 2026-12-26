# Rustlab

[Открыть сайт](https://elitefloppers.github.io/rust-tools/)

Планировщик электрики, калькулятор рецептов и скрещивания растений в Rust.

Для локального запуска нужны Node.js 22.12+ и npm. Выполните `npm ci`, затем `npm run dev`. Команда `npm test` проверяет модель. Для публикации выполните `npm run pages` и добавьте обновлённый каталог docs в коммит основной ветки.

Схема моделирует энергобаланс одного аккумулятора при заданной постоянной генерации. Группы потребителей подразумевают разводку через ветвители. План сохраняется в localStorage.

Источники — [Rustrician](https://rustrician.io/handbook/), [Rust Wiki](https://rust.wiki/teas), [Facepunch](https://wiki.facepunch.com/rust/Farming) и [калькулятор генетики](https://rust.mygames.wiki/calculators/genetics). Изображения предметов © Facepunch Studios, получены из [RustClash Wiki](https://wiki.rustclash.com/). Неофициальный фанатский проект.
