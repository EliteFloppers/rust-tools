export const devices = [
  ["Ветрогенератор", "generator.wind.scrap", 150],
  ["Солнечная панель", "electric.solarpanel.large", 20],
  ["Генератор", "electric.generator.small", 40],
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
export function calc({ qty, wind, sun, b, pct }) {
  const rates = devices.map((d, i) => (i === 0 ? wind : i === 1 ? sun : d[2]));
  const values = qty.map((n, i) => n * rates[i]);
  const sum = (a) => a.reduce((s, n) => s + n, 0);
  const gen = sum(values.slice(0, 3)),
    use = sum(values.slice(3));
  const [, , limit, cap] = batteries[b],
    input = Math.min(gen, limit * 4);
  const net = +(input * 0.8 - use).toFixed(2),
    stored = (cap * pct) / 100;
  return {
    rates,
    values,
    gen,
    use,
    net,
    input,
    limit,
    cap,
    over: use > limit,
    need: Math.ceil(use / 32),
    extra: Math.ceil(Math.max(0, use / 0.8 - gen) / 40),
    full: pct === 100 ? 0 : net > 0 ? (cap - stored) / net : Infinity,
    empty: net < 0 ? stored / -net : Infinity,
    backup: stored / use,
  };
}
export function cross([target, ...neighbors]) {
  return [...target]
    .map((gene, i) => {
      const weight = (g) => ("WX".includes(g) ? 10 : 6);
      const scores = {};
      let best = gene,
        max = weight(gene);
      for (const plant of neighbors) {
        const g = plant[i];
        scores[g] = (scores[g] || 0) + weight(g);
        if (scores[g] > max) {
          best = g;
          max = scores[g];
        }
      }
      return best;
    })
    .join("");
}
