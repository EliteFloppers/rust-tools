// Power flows left-to-right (top-to-bottom on phones). Place each subtree
// within its own band, preserving the physical order of the sockets.
export function layout(c, vertical = false) {
  const { byId, nodes } = c;
  const positions = {},
    visited = new Set();
  const step = vertical ? 232 : 268,
    gap = vertical ? 196 : 174;
  let min = 0,
    max = 0,
    breadth = 1;
  const supply = (n) => n.source || n.kind === "combiner";
  function tree(n, dir, level) {
    visited.add(n.id);
    const children = (dir < 0 ? n.ins : n.outs)
      .filter(Boolean)
      .map((e) => tree(byId[dir < 0 ? e.from : e.to], dir, level + dir));
    const size = children.reduce((sum, a) => sum + a.size, 0) || 1;
    min = Math.min(min, level);
    max = Math.max(max, level);
    return { n, children, level, size };
  }
  function place({ n, children, level, size }, start) {
    positions[n.id] = [level, start + size / 2];
    for (const child of children) {
      place(child, start);
      start += child.size;
    }
  }
  const input = tree(byId.battery, -1, 0),
    output = tree(byId.battery, 1, 0);
  breadth = Math.max(input.size, output.size);
  for (const root of [input, output]) place(root, (breadth - root.size) / 2);
  const loose = [];
  for (const n of nodes) {
    if (visited.has(n.id)) continue;
    const dir = supply(n) ? -1 : 1;
    if ((dir < 0 ? n.outs : n.ins).some(Boolean)) continue;
    loose.push(tree(n, dir, dir));
  }
  // Pack disconnected islands in rows rather than stacking them on the battery.
  let column = min,
    row = breadth,
    depth = 0;
  for (const root of loose) {
    const low = root.level < 0;
    const span = (t) => 1 + Math.max(0, ...t.children.map(span));
    const len = span(root);
    const right = Math.max(max, min + (vertical ? 2 : 3));
    if (column > min && column + len - 1 > right) {
      row += depth;
      depth = 0;
      column = min;
    }
    const offset = column + (low ? len - 1 : 0) - root.level;
    function shift(t) {
      t.level += offset;
      t.children.forEach(shift);
    }
    shift(root);
    place(root, row);
    depth = Math.max(depth, root.size);
    column += len;
    max = Math.max(max, column - 1);
  }
  breadth = row + depth;
  const along = (max - min) * step + (vertical ? 196 : 232);
  const across = breadth * gap;
  const bottom = vertical ? 66 : 60;
  const width = vertical ? across : along,
    height = (vertical ? along : across) + bottom;
  const coords = {};
  for (const [id, [level, at]] of Object.entries(positions)) {
    const u = (level - min) * step + (vertical ? 98 : 116),
      v = at * gap;
    coords[id] = vertical ? [v, u] : [u, v];
  }
  return {
    width: Math.max(width, vertical ? 420 : 730),
    height: Math.max(height, vertical ? 770 : 465),
    actualWidth: width,
    actualHeight: height,
    coords,
  };
}
