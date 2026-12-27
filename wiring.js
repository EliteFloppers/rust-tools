import { devices, batteries, initial } from "./parts.js";

export const freshCharge = [200, 100, 37];
export function chargePct(b, charge) {
  return +((100 * charge) / batteries[b][3]).toFixed(3);
}
export const blank = {
  ...initial,
  qty: devices.map(() => 0),
  pct: chargePct(0, 200),
  stored: 200,
};
export const workshop = {
  ...initial,
  qty: devices.map((_, i) => (i === 0 ? 1 : i === 5 ? 3 : 0)),
};
export const fittings = {
  combiner: ["Сумматор", "electrical.combiner", "Root Combiner"],
  split: ["Делитель", "electric.splitter", "Splitter"],
  branch: ["Ответвитель", "electrical.branch", "Electrical Branch"],
  switch: ["Выключатель", "electric.switch", "Switch"],
};
const signal = ["Has Target", "Low Ammo", "No Ammo"];
const otherPorts = {
  battery: ["OUT · Fully Charged (1 Вт при 100%)"],
  2: ["IN · Force Start", "IN · Force Stop"],
  3: signal.map((t) => "OUT · " + t),
  6: ["IN · Invert Mode", ...signal.map((t) => "OUT · " + t)],
  switch: ["IN · Switch On", "IN · Switch Off"],
};
// Only power sockets are routable. Signal and control pins have separate roles.
export function spec(kind, b = 0) {
  const source = typeof kind === "number" && kind < 3;
  const load = typeof kind === "number" && kind >= 3;
  const [name, img, english] =
    kind === "battery"
      ? [batteries[b][0], "electric.battery.rechargable." + batteries[b][1]]
      : devices[kind] || fittings[kind];
  const inputs = source
    ? []
    : kind === "combiner"
      ? ["Root Power 1", "Root Power 2"]
      : ["Power In"];
  const outputs = {
    battery: ["Power Output"],
    combiner: ["Combined Power Out"],
    branch: ["Branch Out", "Power Out"],
    split: ["Power Out 1", "Power Out 2", "Power Out 3"],
    switch: ["Power Out"],
    0: ["Power Out"],
    1: ["Electric Output"],
    2: ["Power Out"],
    3: [],
    5: [],
    8: [],
    9: ["Power Out"],
  }[kind] || ["Passthrough"];
  return {
    name,
    img,
    english: typeof english === "string" ? english : null,
    source,
    load,
    inputs,
    outputs,
    other: otherPorts[kind] || [],
    watts: load ? devices[kind][2] : 0,
  };
}
export const wire = (from, to, out = 0, inlet = 0) => ({
  from,
  to,
  out,
  inlet,
});
export function socketError(plan, link) {
  const { from, to, out, inlet } = link;
  const a = plan.parts.find((n) => n.id === from),
    b = plan.parts.find((n) => n.id === to);
  if (!a || !b || !spec(a.kind).outputs[out] || !spec(b.kind).inputs[inlet])
    return "Такого силового разъёма нет.";
  if (from === to) return "Нельзя соединять устройство с собой.";
  if (plan.wires.some((w) => w.from === from && w.out === out))
    return "Выход занят. Используй свободный выход или поставь делитель.";
  if (plan.wires.some((w) => w.to === to && w.inlet === inlet))
    return "Вход занят. Сначала отсоедини провод.";
  const supply = spec(a.kind).source || a.kind === "combiner";
  if (supply !== (b.kind === "battery" || b.kind === "combiner"))
    return "В этой схеме источники идут через сумматоры в АКБ, а потребители подключаются после АКБ.";
  const seen = new Set([to]);
  for (const id of seen) {
    if (id === from) return "Провод замкнул бы цепь в петлю.";
    for (const w of plan.wires) if (w.from === id) seen.add(w.to);
  }
  if (supply) {
    // Every path into a root combiner includes its power source.
    const next = new Map([...plan.wires, link].map((w) => [w.from, w.to]));
    const types = new Map(plan.parts.map((n) => [n.id, n.kind]));
    for (const n of plan.parts) {
      if (!spec(n.kind).source) continue;
      let depth = 1,
        id = n.id;
      while (types.get(next.get(id)) === "combiner") {
        if (++depth > 16)
          return "Max Depth: на пути от источника до сумматора больше 16 компонентов.";
        id = next.get(id);
      }
    }
  }
  return "";
}

export function makePart(kind, id) {
  return {
    id,
    kind,
    ...(kind === "branch"
      ? { setting: 2 }
      : kind === "switch"
        ? { on: true }
        : {}),
  };
}
export function addPart(plan, kind) {
  let i = 1;
  const known = new Set(plan.parts.map((n) => n.id));
  while (known.has(kind + "-" + i)) i++;
  return { ...plan, parts: [...plan.parts, makePart(kind, kind + "-" + i)] };
}
export function removePart(plan, id) {
  if (id === "battery") return plan;
  return {
    parts: plan.parts.filter((n) => n.id !== id),
    wires: plan.wires.filter((w) => w.from !== id && w.to !== id),
  };
}
export function resizeGroup(plan, kind, count) {
  const old = plan.parts.filter((n) => n.kind === kind);
  for (const n of old.slice(count)) plan = removePart(plan, n.id);
  for (let i = old.length; i < count; i++) plan = addPart(plan, kind);
  return plan;
}

// Use balanced trees on either side of the single battery. Demand flows up
// from the leaves, while available watts flow down from the output socket.
export function automatic(s) {
  const parts = [],
    wires = [],
    counts = {};
  const create = (kind, props = {}) => {
    counts[kind] = (counts[kind] || 0) + 1;
    const id = kind === "battery" ? kind : kind + "-" + counts[kind];
    parts.push({ ...makePart(kind, id), ...props });
    return id;
  };
  const sources = [];
  const groups = [];
  s.qty.forEach((count, kind) => {
    const { source, outputs, watts } = spec(kind);
    const consumers = [];
    for (let i = 0; i < count; i++) {
      const id = create(kind);
      if (source) sources.push(id);
      else if (outputs.length && i % 4 !== 0) {
        const chain = consumers.at(-1);
        wires.push(wire(chain.last, id));
        chain.last = id;
        chain.need += watts;
      } else consumers.push({ id, need: watts, last: id });
    }
    if (consumers.length) groups.push(distribute(consumers));
  });
  function combine(ids) {
    if (ids.length === 1) return ids[0];
    const m = Math.ceil(ids.length / 2);
    const a = combine(ids.slice(0, m)),
      b = combine(ids.slice(m));
    const root = create("combiner");
    wires.push(wire(a, root), wire(b, root, 0, 1));
    return root;
  }
  function distribute(items) {
    if (items.length === 1) return items[0];
    const need = items.reduce((sum, n) => sum + n.need, 0);
    const equal = items.every((n) => n.need === items[0].need);
    if (equal && (items.length % 3 === 0 || items.length === 2)) {
      const n = items.length % 3 === 0 ? 3 : 2;
      const size = items.length / n;
      const id = create("split");
      for (let i = 0; i < n; i++)
        wires.push(
          wire(id, distribute(items.slice(i * size, (i + 1) * size)).id, i),
        );
      return { id, need };
    }
    // Prefer complete triples: four furnaces need a branch and one
    // splitter instead of three cascaded splitters.
    const mid = equal
      ? 3 * Math.round(items.length / 6)
      : Math.ceil(items.length / 2);
    const left = distribute(items.slice(0, mid)),
      right = distribute(items.slice(mid));
    const id = create("branch", { setting: Math.min(100, left.need) });
    wires.push(wire(id, left.id), wire(id, right.id, 1));
    return { id, need };
  }
  let tail = create("battery");
  if (sources.length) wires.push(wire(combine(sources), tail));
  if (s.mainSwitch != null) {
    const ctrl = create("switch", { on: s.mainSwitch });
    wires.push(wire(tail, ctrl));
    tail = ctrl;
  }
  if (groups.length) wires.push(wire(tail, distribute(groups).id));
  return { parts, wires };
}
export function shares(watts, ports) {
  const count = ports.length;
  return ports.map(
    (_, index) => Math.floor(watts / count) + (index < watts % count ? 1 : 0),
  );
}

export function calc(s) {
  const plan = s.manual || automatic(s);
  const rates = devices.map((d, i) =>
    i === 0 ? s.wind : i === 1 ? s.sun : d[2],
  );
  const [, , limit, cap] = batteries[s.b],
    stored = Math.min(cap, Math.max(0, s.stored ?? (cap * s.pct) / 100));
  const counts = {};
  for (const n of plan.parts) counts[n.kind] = (counts[n.kind] || 0) + 1;
  const serial = {};
  const nodes = plan.parts.map((n) => {
    const meta = spec(n.kind, s.b);
    serial[n.kind] = (serial[n.kind] || 0) + 1;
    const number = counts[n.kind] > 1 ? " №" + serial[n.kind] : "";
    return {
      ...n,
      ...meta,
      title: meta.name + number,
      number,
      ins: meta.inputs.map(() => null),
      outs: meta.outputs.map(() => null),
      incoming: 0,
      available: [],
      usage: 0,
    };
  });
  const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));
  const links = plan.wires.map((w, index) => {
    const edge = { ...w, index, watts: 0 };
    byId[w.from].outs[w.out] = edge;
    byId[w.to].ins[w.inlet] = edge;
    return edge;
  });
  // Topological evaluation also works for unconnected groups in the editor.
  const pending = new Map(
    nodes.map((n) => [n.id, n.ins.filter(Boolean).length]),
  );
  const order = nodes.filter((n) => pending.get(n.id) === 0);
  let gen = 0,
    demand = 0,
    use = 0;
  for (const n of order) {
    const v = (n.incoming = n.ins.reduce((sum, e) => sum + (e?.watts || 0), 0));
    if (n.source) {
      n.available = [rates[n.kind]];
      gen += rates[n.kind];
    } else if (n.kind === "battery") {
      n.available = [stored > 0 || v > 0 ? limit : 0];
    } else if (n.kind === "combiner") n.available = [v];
    else if (n.kind === "switch") n.available = [n.on ? v : 0];
    else if (n.kind === "branch")
      n.available = [Math.min(n.setting, v), Math.max(0, v - n.setting)];
    else if (n.kind === "split") {
      const split = shares(v, n.outs.filter(Boolean));
      n.available = n.outs.map((e) => (e ? split.shift() : 0));
    } else if (n.load) {
      demand += n.watts;
      n.powered = v >= n.watts;
      n.usage = n.powered ? n.watts : 0;
      use += n.usage;
      n.available = n.outputs.map(() => Math.max(0, v - n.watts));
    }
    n.outs.forEach((e, i) => {
      if (!e) return;
      e.watts = n.available[i];
      pending.set(e.to, pending.get(e.to) - 1);
      if (!pending.get(e.to)) order.push(byId[e.to]);
    });
  }
  if (order.length !== nodes.length) throw Error("Петля в схеме");
  const battery = byId.battery;
  const feed = battery.incoming,
    input = Math.min(feed, limit * 4);
  const accepted = +(input * 0.8).toFixed(2);
  const balance = +(accepted - use).toFixed(2);
  const surplus = stored === cap ? Math.max(0, balance) : 0;
  const net = balance - surplus;
  const offline = nodes.filter((n) => n.load && !n.powered);
  const cycling = stored === 0 && net < 0;
  const need = Math.ceil(demand / 32),
    extra = Math.ceil(Math.max(0, demand / 0.8 - feed) / 40);
  return {
    plan,
    nodes,
    byId,
    links,
    order,
    counts,
    rates,
    gen,
    feed,
    demand,
    use,
    net,
    stored,
    surplus,
    accepted,
    input,
    limit,
    cap,
    over: demand > limit,
    need,
    extra,
    offline,
    cycling,
    full: stored === cap ? 0 : net > 0 ? (cap - stored) / net : Infinity,
    empty: net < 0 ? stored / -net : Infinity,
    backup: use ? stored / use : Infinity,
  };
}
