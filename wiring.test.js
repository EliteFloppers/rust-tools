import { test } from "node:test";
import assert from "node:assert/strict";
import { initial, devices } from "./parts.js";
import {
  calc,
  automatic,
  workshop,
  wire,
  socketError,
  makePart,
  shares,
  removePart,
  resizeGroup,
} from "./wiring.js";
import { layout } from "./layout.js";
const setup = (entries) => ({
  ...initial,
  qty: devices.map((_, i) => entries[i] || 0),
});
test("one large battery feeds three furnaces via one splitter", () => {
  const c = calc(workshop);
  assert.equal(c.counts.split, 1);
  assert.equal(c.byId.battery.outs.length, 1);
  assert.equal(c.byId.battery.outs[0].to, "split-1");
  assert.deepEqual(c.byId["split-1"].available, [34, 33, 33]);
  assert.deepEqual(
    c.nodes.filter((n) => n.load).map((n) => [n.usage, n.outs.length]),
    [
      [3, 0],
      [3, 0],
      [3, 0],
    ],
  );
  assert.equal(c.use, 9);
  assert.equal(c.net, 55);
  assert.equal(c.links.length, 5);
});
test("no splitter for one consumer, first live output gets rounding remainder", () => {
  assert.equal(calc(setup({ 5: 1 })).counts.split, undefined);
  assert.deepEqual(shares(17, [1, 2, 3]), [6, 6, 5]);
  const plan = automatic(workshop);
  plan.wires = plan.wires.filter((w) => w.to !== "5-1");
  const c = calc({ ...workshop, manual: plan, b: 2 });
  assert.equal(c.use, 6);
  assert.deepEqual(c.byId["split-1"].available, [0, 8, 7]);
  assert.equal(c.offline[0].id, "5-1");
});
test("port occupancy and role validation", () => {
  const p = automatic(workshop);
  assert.match(socketError(p, wire("battery", "5-1")), /Выход занят/);
  assert.match(socketError(p, wire("5-1", "5-2")), /разъёма нет/);
  assert.match(socketError(p, wire("battery", "5-1", 1)), /разъёма нет/);
  p.wires = p.wires.filter((w) => w.to !== "5-3");
  assert.match(socketError(p, wire("split-1", "5-1", 2)), /Вход занят/);
  assert.equal(socketError(p, wire("split-1", "5-3", 2)), "");
  const q = automatic(setup({ 4: 3 }));
  q.wires = q.wires.filter((w) => w.from !== "battery");
  assert.match(socketError(q, wire("4-3", "4-1")), /петлю/);
});
test("branch output has priority, unused available watts do not drain the battery", () => {
  const s = setup({ 3: 1, 5: 3 });
  const p = automatic(s);
  assert.equal(p.parts.find((n) => n.kind === "branch").setting, 10);
  let c = calc({ ...s, manual: p });
  assert.equal(c.use, 19);
  assert.deepEqual(c.byId["branch-1"].available, [10, 90]);
  p.parts.find((n) => n.kind === "branch").setting = 94;
  c = calc({ ...s, manual: p });
  assert.equal(c.use, 10);
  assert.equal(c.offline.length, 3);
  p.wires = p.wires.filter((w) => w.to !== "3-1");
  c = calc({ ...s, manual: p });
  assert.equal(c.use, 0);
  assert.deepEqual(c.byId["branch-1"].available, [94, 6]);
});
test("passthrough chains forward power minus usage, two combiner inputs", () => {
  const c = calc(setup({ 0: 1, 1: 2, 4: 4 }));
  assert.equal(c.counts.combiner, 2);
  assert.equal(c.feed, 120);
  assert.deepEqual(
    c.nodes.filter((n) => n.load).map((n) => n.incoming),
    [100, 98, 96, 94],
  );
  assert.equal(c.counts.split, undefined);
  assert.equal(c.use, 8);
});
test("turning off the master switch removes all consumption", () => {
  const c = calc({ ...workshop, mainSwitch: false });
  assert.equal(c.use, 0);
  assert.equal(c.net, 64);
  assert.equal(c.offline.length, 3);
});
test("no power and empty battery do not power loads", () => {
  const c = calc({ ...workshop, wind: 0, pct: 0 });
  assert.equal(c.use, 0);
  assert.equal(c.offline.length, 3);
  assert.equal(c.full, Infinity);
  assert.equal(c.feed, 0);
  assert.equal(calc({ ...workshop, wind: 9, pct: 0 }).cycling, true);
});
test("disconnected sources do not charge, disconnected consumers do not drain", () => {
  let p = automatic(workshop);
  p.wires = p.wires.filter((w) => w.to !== "battery");
  p = removePart(p, "split-1");
  p = resizeGroup(p, 5, 5);
  const c = calc({ ...workshop, manual: p });
  assert.equal(c.feed, 0);
  assert.equal(c.use, 0);
  assert.equal(c.offline.length, 5);
  assert.equal(c.gen, 80);
  assert.equal(c.demand, 15);
});
test("generated power trees never reuse ports, lose components or overload a feasible circuit", () => {
  let seed = 45637;
  const rand = (n) => (seed = (seed * 16807) % 2147483647) % n;
  for (let i = 0; i < 450; i++) {
    const s = {
      ...initial,
      b: rand(3),
      qty: devices.map((_, id) => rand(id < 3 ? 7 : i % 2 === 0 ? 4 : 2)),
    };
    const c = calc(s);
    const p = { parts: c.plan.parts, wires: [] };
    for (const w of c.plan.wires) {
      assert.equal(socketError(p, w), "");
      p.wires.push(w);
    }
    if (!c.over) assert.equal(c.use, c.demand);
    assert.ok(c.use <= c.limit);
    assert.equal(c.gen, c.feed);
    assert.equal(c.nodes.length, c.links.length + 1);
    for (const v of [true, false]) {
      const positions = Object.values(layout(c, v).coords);
      assert.equal(positions.length, c.nodes.length);
      assert.equal(
        new Set(positions.map((a) => a.join())).size,
        c.nodes.length,
      );
    }
  }
});

test("rejects excessive depth on the source side", () => {
  const p = { parts: [makePart(0, "root")], wires: [] };
  let last = "root";
  for (let i = 1; i <= 16; i++) {
    const name = "combiner-" + i;
    p.parts.push(makePart("combiner", name));
    const link = wire(last, name);
    if (i === 16) assert.match(socketError(p, link), /Max Depth/);
    else {
      assert.equal(socketError(p, link), "");
      p.wires.push(link);
    }
    last = name;
  }
});
test("four furnaces can share two distribution components", () => {
  const c = calc(setup({ 5: 4 }));
  assert.equal(c.counts.split, 1);
  assert.equal(c.counts.branch, 1);
  assert.equal(c.byId["branch-1"].setting, 9);
  assert.equal(c.use, 12);
});

test("charging examples from the Rustrician handbook", () => {
  const medium = calc({ ...setup({ 0: 1 }), b: 1, stored: 0 });
  assert.equal(medium.accepted, 64);
  assert.equal(Math.ceil(medium.full), 141);
  const large = calc({
    ...setup({ 0: 1, 3: 9, 5: 3 }),
    stored: 500,
    wind: 130,
  });
  assert.equal(large.use, 99);
  assert.equal(large.net, 5);
  assert.equal(large.full, 4700);
});
test("fully charged battery does not keep growing, deficit drains storage", () => {
  const charged = calc({ ...workshop, pct: 100 });
  assert.equal(charged.surplus, 55);
  assert.equal(charged.net, 0);
  assert.equal(charged.full, 0);
  const deficit = calc({ ...workshop, pct: 100, wind: 5 });
  assert.equal(deficit.net, -5);
  assert.equal(deficit.empty, 4800);
});
