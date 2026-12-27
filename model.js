export { devices, batteries, initial } from "./parts.js";
export { calc } from "./wiring.js";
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
