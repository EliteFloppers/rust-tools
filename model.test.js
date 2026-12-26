import { test } from "node:test";
import assert from "node:assert/strict";
import { calc, cross, initial } from "./model.js";
test("base power and charging time", () => {
  const c = calc(initial);
  assert.deepEqual(
    [c.gen, c.use, c.net, c.need, Math.ceil(c.full)],
    [120, 58, 38, 2, 316],
  );
});
test("night without wind", () => {
  const c = calc({ ...initial, sun: 0, wind: 0 });
  assert.equal(c.empty, c.backup);
  assert.equal(c.extra, 2);
});
test("small battery limits", () => {
  const c = calc({ ...initial, b: 2 });
  assert.equal(c.over, true);
  assert.equal(c.input, 60);
});
test("red resists a single green", () =>
  assert.equal(cross(["XXXXXX", "YYYYYY"]), "XXXXXX"));
test("matching green pair replaces red", () =>
  assert.equal(cross(["WWWWWW", "GGGYYY", "GGGYYY"]), "GGGYYY"));
test("equal green keeps target", () =>
  assert.equal(cross(["HHHHHH", "YYYYYY"]), "HHHHHH"));
