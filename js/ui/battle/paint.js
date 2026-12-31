// Small helpers shared by everything that paints the battlefield: colours, noise, and canvases baked once.

const clampByte = v => (v < 0 ? 0 : v > 255 ? 255 : v);
export const rgb = hex => { const n = parseInt(hex.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const asRgb = c => (typeof c === 'string' ? rgb(c) : c);
export const mix = (a, b, t) => { const x = asRgb(a), y = asRgb(b); return [0, 1, 2].map(i => x[i] + (y[i] - x[i]) * t); };
export const shade = (c, k) => asRgb(c).map(v => clampByte(v * k));
export const css = (c, a) => { const x = asRgb(c); return 'rgba(' + Math.round(clampByte(x[0])) + ',' + Math.round(clampByte(x[1])) + ',' + Math.round(clampByte(x[2])) + ',' + (a === undefined ? 1 : a) + ')'; };

export const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = t => { const x = clamp(t, 0, 1); return x * x * (3 - 2 * x); };

// A generator of the picture's own. The simulation has its dice; nothing the picture rolls may ever touch them.
export function dice(seed) {
  let a = (seed | 0) || 1;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Value noise with a small table, quick enough to paint a whole field while a card turns
export function noise(seed) {
  const r = dice(seed), T = new Float32Array(65536);
  for (let i = 0; i < T.length; i++) T[i] = r();
  const at = (x, y) => T[((x & 255) << 8) | (y & 255)];
  const n = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = at(xi, yi), b = at(xi + 1, yi), c = at(xi, yi + 1), d = at(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  n.fbm = (x, y, oct) => { let s = 0, a = 0.5, w = 0; for (let i = 0; i < oct; i++) { s += a * n(x, y); w += a; a *= 0.5; x = x * 2.03 + 17.1; y = y * 2.03 + 9.7; } return s / w; };
  return n;
}

export function sheet(w, h, scale) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.ceil(w * scale)); c.height = Math.max(1, Math.ceil(h * scale));
  const g = c.getContext('2d');
  g.scale(scale, scale);
  return { c, g, w, h, k: scale };
}

// A round soft light or puff. stops: [[place, colour css], ...]
const dots = new Map();
export function dot(key, r, stops) {
  let d = dots.get(key);
  if (!d) {
    d = document.createElement('canvas');
    d.width = d.height = r * 2;
    const g = d.getContext('2d'), f = g.createRadialGradient(r, r, 0, r, r, r);
    for (const [p, c] of stops) f.addColorStop(p, c);
    g.fillStyle = f; g.fillRect(0, 0, r * 2, r * 2);
    dots.set(key, d);
  }
  return d;
}

// What each house wears on the field (art.md 8.2: line colours lifted until they read on every ground)
export const WEAR = {
  player: '#f7a44c', varkald: '#b23a2c', merrow: '#5fb9b6', dravane: '#dc4e7d', hollin: '#96b362', sarn: '#f1e2ae',
  lanternford: '#b7adec', stonekin: '#7a97b6', fens: '#c794b7', grey: '#b5b0a6', none: '#a89a80',
};
export const wearOf = owner => WEAR[owner] || WEAR.none;
// The light along the edge of every man, by whose he is: in the thick of a melee it is all that tells yours from theirs. Yours is
// gold, and nobody else's is; whoever wears something close to gold is lit cold.
const EDGE = {
  player: [255, 190, 96], varkald: [255, 88, 66], merrow: [96, 224, 220], dravane: [255, 98, 152], hollin: [160, 226, 104], sarn: [226, 234, 255],
  lanternford: [192, 176, 255], stonekin: [138, 188, 246], fens: [230, 158, 214], grey: [170, 204, 244], none: [214, 222, 236],
};
export const edgeOf = owner => EDGE[owner] || EDGE.none;
