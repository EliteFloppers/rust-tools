import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import {
  targets,
  melee,
  methods,
  cost,
  doorCost,
  duration,
} from "./raidModel.js";

const find = (slug) => targets.find((r) => r.slug === slug);
test("raid rows have local icons and cover all material grades", () => {
  assert.equal(targets.length, 22);
  assert.equal(melee.length, 34);
  for (const row of [...targets, ...melee, ...methods]) {
    assert.ok(row.name);
    assert.ok(existsSync("public/raid/" + (row.image || row.id) + ".png"));
  }
  for (const r of targets) assert.equal(r.ex.length, methods.length);
  for (const r of melee) {
    assert.equal(r.stats.length, 5);
    assert(r.stats.every(([n, s]) => n >= 1 && s > 0));
  }
});
test("explosives on stone, AK ammunition by side, whole crafting batches", () => {
  const wall = find("stone-wall");
  assert.deepEqual(wall.ex.slice(0, 4), [4, 2, 10, 182]);
  assert.equal(cost(wall, 3, 1, true).total, 167);
  assert.equal(cost(wall, 0, 3, false).sulfur, 16800);
  assert.equal(cost(wall, 7, 1, false), null);
  const door = find("sheet-metal-door");
  assert.deepEqual(cost(door, 3, 1, false), { total: 63, sulfur: 1600 });
  assert.deepEqual(cost(door, 3, 2, false), { total: 126, sulfur: 3150 });
});
test("stone soft side accounts for workbench refill", () => {
  for (const [en, n] of [
    ["Pickaxe", 7],
    ["Wooden Spear", 23],
    ["Jackhammer", 9],
    ["Jackhammer Workbench Refill", 1],
  ])
    assert.equal(melee.find((t) => t.en === en).stats[2][0], n);
});
test("hammer results for single and double doors, garage and armored hatch", () => {
  assert.deepEqual(
    targets
      .filter((t) => t.group === 1)
      .map((t) => doorCost(t, 1, false).tools),
    [18, 23, 90, 18, 23, 90, 54],
  );
  assert.deepEqual(doorCost(find("garage-door"), 2, true), {
    tools: 108,
    hits: 6000,
    seconds: 6106,
    metal: 5400,
    pipes: 108,
  });
  assert.equal(duration(6106), "1 ч 41 мин 46 с");
  assert.equal(doorCost(find("armored-ladder-hatch"), 1, true).tools, 9);
  assert.equal(doorCost(find("armored-ladder-hatch"), 1, false).tools, 90);
});
