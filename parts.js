export const devices = [
  ["Ветрогенератор", "generator.wind.scrap", 150],
  ["Солнечная панель", "electric.solarpanel.large", 20],
  ["Генератор", "electric.fuelgenerator.small", 40],
  ["Автотурель", "autoturret", 10],
  ["Потолочная лампа", "ceilinglight", 2],
  ["Электропечь", "electric.furnace", 3],
  ["ЗРК", "samsite", 25],
  ["Обогреватель", "electric.heater", 3],
  ["Водяной насос", "waterpump", 5],
  ["Сигнализация", "smart.alarm", 1],
  ["Прожектор", "searchlight", 10],
  ["Сирена", "electric.sirenlight", 1],
  ["Мигалка", "electric.flasherlight", 1],
];
export const batteries = [
  ["Большой АКБ", "large", 100, 24000],
  ["Средний АКБ", "medium", 50, 9000],
  ["Малый АКБ", "small", 15, 400],
];
export const initial = {
  qty: [1, 2, 0, 4, 6, 2, 0, 0, 0, 0, 0, 0, 0],
  wind: 80,
  sun: 20,
  b: 0,
  pct: 50,
};
