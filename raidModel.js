import data from "./raid-data.json" with { type: "json" };

// RustClash durability tables for one fully repaired target on vanilla PC.
// Quantities are independent methods. Explosive rifle ammo uses the AK row.
const labels = [
  "Стена из веток",
  "Деревянная стена",
  "Каменная стена",
  "Металлическая стена",
  "Бронированная стена (МВК)",
  "Деревянная дверь",
  "Железная дверь",
  "Бронированная дверь (МВК)",
  "Двойная деревянная дверь",
  "Двойная железная дверь",
  "Двойная дверь МВК",
  "Гаражная дверь",
  "Люк с лестницей",
  "Треугольный люк",
  "Бронированный люк",
  "Треугольный люк МВК",
  "Высокая каменная стена",
  "Высокая деревянная стена",
  "Высокие каменные ворота",
  "Высокие деревянные ворота",
  "Тюремная дверь",
  "Сетчатая калитка",
];
export const categories = ["Стены", "Двери", "Люки", "Внешние стены", "Ворота"];
export const targets = data.targets.map((row, i) => ({
  ...row,
  name: labels[i],
  group: i < 5 ? 0 : i < 12 ? 1 : i < 16 ? 2 : i < 18 ? 3 : 4,
  url:
    "https://wiki.rustclash.com/" + (i < 5 ? "building/" : "item/") + row.slug,
}));
export const walls = targets.filter((t) => !t.group);
const names = [
  "Ракета",
  "C4",
  "Сачель",
  "Разрывные",
  "Бобовка",
  "F1",
  "Скоростная",
  "Молотов",
];
export const methods = data.ammo.map((id, i) => ({
  id,
  name: names[i],
  sulfur: [1400, 2200, 480, 25, 120, 60, 200, 0][i],
}));
const toolNames = [
  "Кирка",
  "Самодельный ледоруб",
  "Отбойник · с верстаком",
  "Отбойник · без заправки",
  "Деревянное копьё",
  "Каменное копьё",
  "Каменная кирка",
  "Самодельный молоток",
  "Топор",
  "Самодельный топор",
  "Каменный топор",
  "Камень",
  "Самодельный меч",
  "Длинный меч",
  "Булава",
  "Боевой нож",
  "Костяной нож",
  "Мачете",
  "Самодельный тесак",
  "Вилы",
  "Весло",
  "Бензопила",
  "Костяная дубина",
  "Серп",
  "Нож для свежевания",
  "Мясницкий нож",
  "Ножницы",
  "Лопата",
  "Факел",
  "Фонарик",
  "Леденец",
  "Бумеранг",
  "Осиновый кол",
  "Праздничный торт",
];
export const melee = data.melee.map((tool, i) => ({
  ...tool,
  name: toolNames[i],
}));
export function cost(target, i, count, soft) {
  const unit = ((soft && target.soft) || target.ex)[i];
  if (!unit) return null;
  const total = unit * count;
  // The in-game recipe yields a pair of rounds per craft.
  const crafted = i === 3 ? Math.ceil(total / 2) * 2 : total;
  return { total, sulfur: crafted * methods[i].sulfur };
}
export function doorCost(target, count, soft) {
  const [tools, hits, seconds] = (soft && target.inner) || target.hammer;
  return {
    tools: tools * count,
    hits: hits * count,
    seconds: seconds * count,
    metal: 50 * tools * count,
    pipes: tools * count,
  };
}
export function duration(s) {
  const h = Math.floor(s / 3600),
    m = Math.floor(s / 60) % 60;
  return [h ? h + " ч" : "", m ? m + " мин" : "", s % 60 ? (s % 60) + " с" : ""]
    .filter(Boolean)
    .join(" ");
}
