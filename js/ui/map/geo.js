// The table's geometry, without any drawing: outlines, what lies under a finger, who borders whom, which stretch of
// border burns. Built once from the generated js/ui/mapdata.js. Works in Node, so the tests read the same shapes.
import { WORLD, PLATE, LINES, OUTLINE, BARRIER, ANCHOR } from '../mapdata.js';

export { WORLD, ANCHOR };
export const PLACES = Object.keys(OUTLINE);
export const SHARED_MIN = 40;                     // world units of common border that make two provinces neighbours

const pointsOf = c => LINES[Math.abs(c) - 1][2];
function ring(loop) {
  const out = [];
  for (const c of loop) {
    const p = pointsOf(c), n = p.length / 2;
    for (let i = 0; i < n - 1; i++) { const k = c > 0 ? i : n - 1 - i; out.push(p[2 * k], p[2 * k + 1]); }
  }
  return out;
}
export const RINGS = {}, BOX = {};
for (const id of PLACES) {
  RINGS[id] = OUTLINE[id].map(ring);
  const b = [1e9, 1e9, -1e9, -1e9];
  for (const r of RINGS[id]) for (let i = 0; i < r.length; i += 2) { b[0] = Math.min(b[0], r[i]); b[1] = Math.min(b[1], r[i + 1]); b[2] = Math.max(b[2], r[i]); b[3] = Math.max(b[3], r[i + 1]); }
  BOX[id] = b;
}
export const WALL_RINGS = {};
for (const id of Object.keys(BARRIER)) WALL_RINGS[id] = BARRIER[id].outline.map(ring);

export const inside = (r, x, y) => {
  let on = false;
  for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) {
    if ((r[i + 1] > y) !== (r[j + 1] > y) && x < (r[j] - r[i]) * (y - r[i + 1]) / (r[j + 1] - r[i + 1]) + r[i]) on = !on;
  }
  return on;
};
// The province at a world point. slack: how far (world units) a finger may miss, for points in a lake, on a crag or just
// off the shore: the nearest outline within reach is meant.
export function placeAt(x, y, slack) {
  for (const id of PLACES) {
    const b = BOX[id];
    if (x >= b[0] && x <= b[2] && y >= b[1] && y <= b[3] && RINGS[id].some(r => inside(r, x, y))) return id;
  }
  let best = null, d = (slack || 0) * (slack || 0);
  if (d) for (const id of PLACES) {
    const b = BOX[id], s = slack;
    if (x < b[0] - s || x > b[2] + s || y < b[1] - s || y > b[3] + s) continue;
    for (const r of RINGS[id]) for (let i = 0; i < r.length; i += 2) {
      const k = (r[i] - x) * (r[i] - x) + (r[i + 1] - y) * (r[i + 1] - y);
      if (k < d) { d = k; best = id; }
    }
  }
  return best;
}

const len = p => { let L = 0; for (let i = 2; i < p.length; i += 2) L += Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]); return L; };
// Every pair of provinces that touch: { 'a|b': [numbers of their common lines, from 0] }, names in alphabetical order
export const BORDERS = {};
LINES.forEach(([a, b], i) => { if (OUTLINE[a] && OUTLINE[b]) { const k = a < b ? a + '|' + b : b + '|' + a; (BORDERS[k] = BORDERS[k] || []).push(i); } });
export const borderLength = k => BORDERS[k].reduce((n, i) => n + len(LINES[i][2]), 0);
export const nearby = id => Object.keys(BORDERS).filter(k => k.split('|').indexOf(id) >= 0 && borderLength(k) >= SHARED_MIN).map(k => k.split('|').find(x => x !== id));

// Which provinces lie round each crag, ridge and lake. One that is walled in on all sides by a single realm is part of it.
export const ROUND = {};
for (const id of Object.keys(BARRIER)) ROUND[id] = Array.from(new Set(LINES.filter(l => l[0] === id || l[1] === id).map(l => (l[0] === id ? l[1] : l[0])).filter(x => OUTLINE[x])));

// How much of its edge each neighbour of a lake or a ridge holds; and the small ones, which a border simply crosses.
const SHARE = {}, SMALL = {};
for (const id of Object.keys(BARRIER)) {
  SHARE[id] = {};
  for (const [a, b, p] of LINES) if (a === id || b === id) { const o = a === id ? b : a; SHARE[id][o] = (SHARE[id][o] || 0) + len(p); }
  const xs = [], ys = [];
  for (const r of WALL_RINGS[id]) r.forEach((v, i) => (i % 2 ? ys : xs).push(v));
  const w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys);
  if (Math.max(w, h) < 60) SMALL[id] = [(Math.max(...xs) + Math.min(...xs)) / 2, (Math.max(...ys) + Math.min(...ys)) / 2];
}
// Whose a lake or a ridge is taken to be: whoever holds more than half of its edge
export function wallHolder(id, owner) {
  const n = {};
  let all = 0;
  for (const k of Object.keys(SHARE[id])) { const o = OUTLINE[k] ? owner(k) : 'sea'; n[o] = (n[o] || 0) + SHARE[id][k]; all += SHARE[id][k]; }
  return Object.keys(n).find(o => n[o] > all * 0.5) || 'none';
}

// owner: a function from province id to its holder. Returns the lines where a realm ends, sorted by what they mean:
//   fire    the player's edge    cold    the part of it that meets the Grey    metal   between two other realms
//   seam    between two provinces of one realm      A line is { i, pts, inner: +1 | -1 } (inner: on which hand the player's land lies)
export function edges(owner) {
  const holder = id => { if (OUTLINE[id]) return owner(id); return ROUND[id] ? wallHolder(id, owner) : 'sea'; };
  const out = { fire: [], cold: [], metal: [], seam: [], shore: [] };
  LINES.forEach(([a, b, pts], i) => {
    if (SMALL[a] || SMALL[b]) return;                 // a crag or a tarn on a corner: the border goes straight through, below
    const x = holder(a), y = holder(b), line = { i, pts, a, b, inner: x === 'player' ? 1 : -1 };
    if (x === y) { if (OUTLINE[a] && OUTLINE[b]) out.seam.push(line); return; }
    if (x === 'player' || y === 'player') { ((x === 'grey' || y === 'grey') ? out.cold : out.fire).push(line); return; }
    if (x === 'sea' || y === 'sea') out.shore.push(line); else out.metal.push(line);
  });
  for (const id of Object.keys(SMALL)) {
    const rim = {};
    for (const r of WALL_RINGS[id]) for (let i = 0; i < r.length; i += 2) rim[r[i] + ',' + r[i + 1]] = 1;
    for (const kind of ['fire', 'cold', 'metal']) {
      for (const l of out[kind].slice()) for (const end of [0, l.pts.length - 2]) {
        if (rim[l.pts[end] + ',' + l.pts[end + 1]]) out[kind].push({ i: 200 + l.i, pts: [l.pts[end], l.pts[end + 1], SMALL[id][0], SMALL[id][1]], a: id, b: id, inner: 0 });
      }
    }
  }
  return out;
}

// Points every step units along a line: [x, y, nx, ny], the normal pointing to the left hand.
export function along(p, step, from) {
  const out = [];
  let need = from === undefined ? step / 2 : from;
  for (let i = 2; i < p.length; i += 2) {
    const dx = p[i] - p[i - 2], dy = p[i + 1] - p[i - 1], L = Math.hypot(dx, dy) || 1e-6;
    while (need <= L) { out.push([p[i - 2] + dx * need / L, p[i - 1] + dy * need / L, dy / L, -dx / L]); need += step; }
    need -= L;
  }
  return out;
}

// ---------------------------------------------------------------------------------------------
// The camera: { x, y, s }, the world point in the middle of the clear part of the screen and screen points per unit.
export const MAX_S = 1.2, STOPS = [0, 0.62, 1.0];
// clear: how high the clear part of the screen is; under: how much of its foot a panel covers just now. With them the camera
// keeps to the stone: no zoom and no push shows the dark beyond its rim, except behind a panel. Without them only its middle is held.
export const minS = (w, clear) => Math.max(w / WORLD[0], clear ? Math.min(0.62, clear / PLATE[3]) : 0);
export const clampS = (s, w, clear) => Math.max(minS(w, clear), Math.min(MAX_S, s));
const between = (a, b, v) => (a > b ? (a + b) / 2 : Math.max(a, Math.min(b, v)));
export function clampCam(c, w, clear, under) {
  const s = clampS(c.s, w, clear);
  if (!clear) return { x: Math.max(0, Math.min(WORLD[0], c.x)), y: Math.max(0, Math.min(WORLD[1], c.y)), s };
  const [px, py, pw, ph] = PLATE, hw = w / 2 / s, hh = clear / 2 / s;
  return { x: between(px + hw, px + pw - hw, c.x), y: between(py + hh, py + ph - hh + (under || 0) / s, c.y), s };
}
// A view of these provinces with room round them. w and h: the clear part of the screen.
export function frameOf(ids, w, h, room) {
  const b = [1e9, 1e9, -1e9, -1e9], r = room === undefined ? 60 : room;
  for (const id of ids) { const q = BOX[id]; b[0] = Math.min(b[0], q[0]); b[1] = Math.min(b[1], q[1]); b[2] = Math.max(b[2], q[2]); b[3] = Math.max(b[3], q[3]); }
  const s = Math.max(0.5, Math.min(0.85, Math.min(w / (b[2] - b[0] + 2 * r), h / (b[3] - b[1] + 2 * r))));
  return clampCam({ x: (b[0] + b[2]) / 2, y: (b[1] + b[3]) / 2, s }, w, h);
}
// The next stop in or out of the ones art.md names; the far one depends on the phone.
export function stopFrom(s, dir, w, clear) {
  const list = [minS(w, clear), STOPS[1], STOPS[2]];
  return dir > 0 ? list.find(x => x > s + 0.02) || null : list.slice().reverse().find(x => x < s - 0.02) || null;
}
export const band = s => (s < 0.5 ? 'far' : s <= 0.85 ? 'mid' : 'near');

// How long a piece of the line a-b lies within the box round (x, y)
export function crossing(ax, ay, bx, by, x, y, w, h) {
  const l = x - w / 2, r = x + w / 2, t = y - h / 2, b = y + h / 2;
  if ((ax < l && bx < l) || (ax > r && bx > r) || (ay < t && by < t) || (ay > b && by > b)) return 0;
  const dx = bx - ax, dy = by - ay;
  let t0 = 0, t1 = 1, a, c;
  if (dx) { a = (l - ax) / dx; c = (r - ax) / dx; t0 = Math.max(t0, Math.min(a, c)); t1 = Math.min(t1, Math.max(a, c)); }
  if (dy) { a = (t - ay) / dy; c = (b - ay) / dy; t0 = Math.max(t0, Math.min(a, c)); t1 = Math.min(t1, Math.max(a, c)); }
  return t1 > t0 ? (t1 - t0) * Math.sqrt(dx * dx + dy * dy) : 0;
}
