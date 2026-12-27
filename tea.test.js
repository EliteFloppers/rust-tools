import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { teaRecipe, teas, stepsFor } from "./tea.js";
test("ten four-slot base recipes in mixing order", () => {
  const expected = {
    oretea: "YBYB",
    woodtea: "RBRB",
    scraptea: "YWYW",
    maxhealthtea: "RRRY",
    healingtea: "RRRR",
    harvestingtea: "YGGG",
    radiationresisttea: "RRGG",
    warmingtea: "WWYY",
    coolingtea: "WWBB",
    craftingtea_quality: "GGGW",
  };
  for (const [, id] of teas) {
    const r = teaRecipe(id, 0);
    assert.equal(
      r.steps[0].slots.map(([item]) => item[0].toUpperCase()).join(""),
      expected[r.basic],
    );
  }
});
test("pure ore tea uses 32 yellow, 32 blue berries across three separate stages", () => {
  const r = teaRecipe("oretea.pure", 2);
  assert.deepEqual(r.ingredients, { "Жёлтая ягода": 32, "Синяя ягода": 32 });
  assert.deepEqual(
    stepsFor(r, 1).map((step) => step.runs),
    [16, 4, 1],
  );
  assert.deepEqual(
    stepsFor(r, 3).map((step) => step.runs),
    [48, 12, 3],
  );
  assert.deepEqual(
    stepsFor(r, 3).map((step) => step.portions),
    ["2 × 20 + 8", "1 × 10 + 2", "3"],
  );
});
test("all 48 variants use real icons and four separate ingredients at each step", () => {
  let count = 0;
  for (const [, id, , , effects] of teas) {
    for (let t = 0; t < effects.length; t++) {
      count++;
      const r = teaRecipe(id, t);
      const files = [
        r.id,
        ...r.steps.flatMap((step) => step.slots.map(([i]) => i)),
      ];
      for (const name of files)
        assert.ok(existsSync("public/items/" + name + ".png"), name);
      for (const step of r.steps) assert.equal(step.slots.length, 4);
      const times = stepsFor(r, 1).map((step) => step.duration);
      assert.equal(
        times.reduce((a, b) => a + b),
        [5, 25, 105, 120, 120][t],
      );
      if (t >= 3)
        assert.deepEqual(
          r.steps.at(-1).slots.map((a) => a[0]),
          [id, ...Array(3).fill(t === 3 ? "cream" : "milk")],
        );
    }
  }
  assert.equal(count, 48);
  assert.throws(() => teaRecipe("purecraftingtea_quality", 3));
});
