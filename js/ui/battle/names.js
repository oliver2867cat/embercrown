// Where the names of companies stand over the field. No name lies over another or hangs over the edge: the one in front has its place
// first (and of two in front the one that was called last), the next is moved up or down by a line, and where there is no room it waits.
const TALL = 16, GAP = 6;
export const clash = (p, q) => Math.abs(p.X - q.X) < (p.w + q.w) / 2 + GAP && Math.abs(p.Y - q.Y) < TALL;
// list: { x, y (the foot of the letters), w, row (0 stands in front), from (when it was called), n }. n.out keeps a name that found no room
// from flickering in and out while the men move. Answers those that can be written, each with X and Y.
export function placeNames(list, W, H, roof) {
  const put = [], x = (p) => Math.max(p.w / 2 + 5, Math.min(W - p.w / 2 - 5, p.x)), y = (v) => Math.max(roof, Math.min(H - 6, v));
  for (const p of list.slice().sort((a, b) => (a.row === 0 ? 0 : 1) - (b.row === 0 ? 0 : 1) || b.from - a.from || a.x - b.x)) {
    if (p.n && p.n.out) continue;
    const at = [0, -TALL - 1, TALL + 1].map((d) => Object.assign({}, p, { X: x(p), Y: y(y(p.y) + d) })).find((q) => !put.some((o) => clash(q, o)));
    if (at) put.push(at); else if (p.n) p.n.out = true;
  }
  return put;
}
