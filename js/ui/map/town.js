// Every town on the table, drawn from what is really there: a few roofs or many, by its people; the walls it has; and one
// thing to be seen for every kind of building, so that what was ordered in autumn stands there in winter. What is being
// built stands in scaffolding until it is done. Lit from the upper left, like the stone it stands on.
//
//   town(id, spec, k, dpr)   a sprite { pw, ph, smoke: [[dx, dy]], w, top, foot }: w its width, top and foot how far it reaches
//                            above and below its middle, smoke where the chimneys are; all in points from the middle.
//   spec: { pop, fort, b: { farm: 2, ... }, build: 'mine' | 'walls' | null, season, seat, live, rich }
//   k: 0.55 from far away, 1 in the middle, 1.35 near
const make = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };
const dice = seed => { let n = (seed % 2147483646) + 1; for (let i = 0; i < 3; i++) n = (n * 48271) % 2147483647; return () => (n = (n * 48271) % 2147483647) / 2147483647; };
const ROOF = {                                          // [the slope in the light, the slope in shadow]
  slate: ['#8b8f98', '#3f434c'], tile: ['#b0704a', '#53281a'], thatch: ['#bd9b62', '#5b4425'], snow: ['#eef4fb', '#8fa3bb'], raw: ['#d8b07a', '#7c5a34'],
};
const WALL = ['#a4957e', '#5d5346'], STONE = ['#c4bfb4', '#5c5a57'], DARK = 'rgba(6,7,10,0.92)';
export const roofs = pop => Math.max(3, Math.min(30, Math.round(1.4 + pop * 1.08)));

const box = (g, x, y, w, h, light, dark) => { const l = g.createLinearGradient(x, 0, x + w, 0); l.addColorStop(0, light); l.addColorStop(1, dark); g.fillStyle = DARK; g.fillRect(x - 0.5, y - 0.5, w + 1, h + 1); g.fillStyle = l; g.fillRect(x, y, w, h); };
const poly = (g, color, ...p) => { g.beginPath(); for (let i = 0; i < p.length; i += 2) if (i) g.lineTo(p[i], p[i + 1]); else g.moveTo(p[0], p[1]); g.closePath(); g.fillStyle = color; g.fill(); };
const cast = (g, x, y, w, h) => { g.fillStyle = 'rgba(0,0,0,0.34)'; g.beginPath(); g.ellipse(x + w * 0.62, y, w * 0.75, h, 0.12, 0, 7); g.fill(); };
// (x, y): the middle of its foot
function house(g, x, y, w, kind, lit, turned) {
  const h = w * 0.42, r = w * 0.5, [a, b] = ROOF[kind], L = x - w / 2, R = x + w / 2, T = y - h;
  cast(g, x, y - 0.4, w, w * 0.22);
  if (turned) {                                         // the gable toward you
    poly(g, DARK, L - 1, y + 0.5, L - 1, T, x, T - r - 1.1, R + 1, T, R + 1, y + 0.5);
    poly(g, WALL[0], L + 0.4, y, L + 0.4, T, x, T - r * 0.8, x, y); poly(g, WALL[1], x, y, x, T - r * 0.8, R - 0.4, T, R - 0.4, y);
    poly(g, a, L - 0.6, T + 0.6, x, T - r, x, T - r + w * 0.24, L + w * 0.14, T + 0.6 + w * 0.06); poly(g, b, R + 0.6, T + 0.6, x, T - r, x, T - r + w * 0.24, R - w * 0.14, T + 0.6 + w * 0.06);
  } else {                                              // its long side toward you
    poly(g, DARK, L - 1, y + 0.5, L - 1, T, L + w * 0.12, T - r * 0.8 - 1, R - w * 0.06, T - r * 0.8 - 1, R + 1, T, R + 1, y + 0.5);
    g.fillStyle = WALL[1]; g.fillRect(L + 0.4, T, w - 0.8, h);
    const q = g.createLinearGradient(L, T - r, R, T); q.addColorStop(0, a); q.addColorStop(1, b);
    g.beginPath(); g.moveTo(L - 0.6, T + 0.5); g.lineTo(L + w * 0.14, T - r * 0.8); g.lineTo(R - w * 0.08, T - r * 0.8); g.lineTo(R + 0.6, T + 0.5); g.closePath(); g.fillStyle = q; g.fill();
    g.fillStyle = 'rgba(255,246,226,0.42)'; g.fillRect(L + w * 0.14, T - r * 0.8, w * 0.76, 0.6);
  }
  if (lit) { g.fillStyle = '#ffc06a'; g.fillRect(x - w * 0.22, y - h * 0.72, Math.max(1, w * 0.17), Math.max(1, h * 0.5)); if (w > 6) g.fillRect(x + w * 0.14, y - h * 0.72, w * 0.15, h * 0.5); }
}
function tower(g, x, y, w, h, top, snow, lit) {
  cast(g, x, y - 0.4, w * 1.3, w * 0.4);
  box(g, x - w / 2, y - h, w, h, STONE[0], STONE[1]);
  if (top === 'spire') { const [a, b] = ROOF[snow ? 'snow' : 'slate']; poly(g, DARK, x - w * 0.75, y - h + 0.6, x, y - h - w * 2.1 - 0.8, x + w * 0.75, y - h + 0.6); poly(g, a, x - w * 0.62, y - h, x, y - h - w * 1.95, x, y - h); poly(g, b, x, y - h, x, y - h - w * 1.95, x + w * 0.62, y - h); } else {
    box(g, x - w * 0.66, y - h - 1.6, w * 1.32, 2.2, snow ? '#f2f7fd' : STONE[0], STONE[1]);
    g.fillStyle = DARK; for (const d of [-0.24, 0.2]) g.fillRect(x + w * d - 0.35, y - h - 1.9, 0.9, 1.4);
  }
  if (lit) { g.fillStyle = '#ffb45c'; g.fillRect(x - 0.6, y - h * 0.62, 1.2, 1.9); }
}
function scaffold(g, x, y, w, h) {
  g.strokeStyle = DARK; g.lineWidth = 2; g.lineCap = 'butt';
  const lines = () => { g.beginPath(); for (let i = 0; i < 4; i++) { const X = x - w / 2 + i * w / 3; g.moveTo(X, y); g.lineTo(X, y - h - (i % 2) * 2); } for (let j = 1; j <= 3; j++) { g.moveTo(x - w / 2 - 1, y - j * h / 3); g.lineTo(x + w / 2 + 1, y - j * h / 3); } g.moveTo(x - w / 2, y); g.lineTo(x - w / 6, y - h / 3); g.moveTo(x + w / 6, y - h / 3); g.lineTo(x + w / 2, y - 2 * h / 3); g.stroke(); };
  poly(g, 'rgba(120,96,66,0.55)', x - w / 2 + 1, y, x - w / 2 + 1, y - h * 0.62, x + w / 2 - 1, y - h * 0.62, x + w / 2 - 1, y);
  lines(); g.strokeStyle = '#e0b878'; g.lineWidth = 0.85; lines();
  // the hoist
  const jib = () => { g.beginPath(); g.moveTo(x + w * 0.2, y - h); g.lineTo(x + w * 0.2, y - h - 6); g.lineTo(x + w * 0.2 + 7, y - h - 8); g.stroke(); };
  g.strokeStyle = DARK; g.lineWidth = 2.6; jib(); g.strokeStyle = '#e0b878'; g.lineWidth = 1.2; jib();
  g.strokeStyle = '#cfc6b4'; g.lineWidth = 0.6; g.beginPath(); g.moveTo(x + w * 0.2 + 6.6, y - h - 7.8); g.lineTo(x + w * 0.2 + 6.6, y - h - 2.4); g.stroke(); g.fillStyle = '#cfc6b4'; g.fillRect(x + w * 0.2 + 5.3, y - h - 2.6, 2.6, 2.2);
}
// The ploughed land of a town: strips side by side round one flank of it, wider with every farmstead. It is laid into the
// stone before the town is set down (map/paint.js, with 'overlay'), so that every slope still shows through, and it is
// drawn small and let grow, so that no edge of it is sharp. { pw, ph }, or null where nobody farms.
const TILTH = {
  spring: ['#9fd06a', '#5f7f45', '#b7a072', '#86b657'], summer: ['#f0c65a', '#c89a3c', '#e2d07c', '#a9a24e'],
  autumn: ['#7d5a3e', '#c58d52', '#5f4330', '#a8784a'], winter: ['#8492a6', '#aebccd', '#74839a', '#97a6ba'],
};
export function fields(id, farms, pop, season, k, dpr) {
  if (!farms) return null;
  const key = [farms, roofs(pop), season, k, dpr].join(), slot = 'f:' + id + ':' + k, old = kept.get(slot);
  if (old && old.key === key) return old;
  const R = 6.5 + Math.sqrt(roofs(pop)) * 2.9, rows = farms > 1 ? 3 : 2, deep = 8, out = R * 1.02 + rows * deep, half = out + 14, q = Math.min(1, dpr * 0.5) * k, c = make(half * 2 * q, half * 1.4 * q), g = c.getContext('2d'), r = dice(id.split('').reduce((n, ch) => (n * 33 + ch.charCodeAt(0)) % 99991, 5));
  g.scale(q, q); g.translate(half, half * 0.7); g.lineCap = 'butt';
  const sweep = Math.PI * 2 * [0, 0.42, 0.62, 0.86][Math.min(3, farms)], from = r() * 6.28, P = (a, d) => [Math.cos(a) * d, Math.sin(a) * d * 0.64], T = TILTH[season] || TILTH.spring;
  for (let row = 0; row < rows; row++) {
    const a0 = from + (row ? (r() - 0.3) * 0.5 : 0), d0 = R * 1.02 + row * deep, n = Math.max(2, Math.round(sweep * (1 - row * 0.16) * (d0 + deep / 2) / 13));
    let a = a0;
    for (let i = 0; i < n; i++) {
      const w = (0.72 + r() * 0.56) * 13 / (d0 + deep / 2), b = a + w * 0.94, e0 = d0 + r() * 1.4, e1 = d0 + deep - 0.8 + r() * 1.2, tint = T[Math.floor(r() * 4)];
      if (r() < 0.12) { a += w; continue; }
      g.beginPath(); g.moveTo(...P(a, e0)); g.lineTo(...P((a + b) / 2, e0)); g.lineTo(...P(b, e0 + 0.6)); g.lineTo(...P(b, e1)); g.lineTo(...P((a + b) / 2, e1 + 0.4)); g.lineTo(...P(a, e1 - 0.4)); g.closePath();
      g.globalAlpha = 0.86 - row * 0.20; g.fillStyle = tint; g.fill();
      g.globalAlpha = 0.34; g.strokeStyle = '#1b1712'; g.lineWidth = 0.7; g.beginPath();
      for (let f = 1; f < 5; f++) { if (i % 2) { g.moveTo(...P(a + (b - a) * f / 5, e0 + 0.6)); g.lineTo(...P(a + (b - a) * f / 5, e1 - 0.4)); } else { const d = e0 + (e1 - e0) * f / 5; g.moveTo(...P(a, d)); g.lineTo(...P(b, d)); } }
      g.stroke(); a += w;
    }
  }
  Object.assign(c, { key, pw: half * 2 * k, ph: half * 1.4 * k });
  kept.set(slot, c);
  return c;
}

// One drawing for each kind of building, in the place that is kept for it. lv: its level. at: [x, y] of its foot
const THING = {
  shrine(g, x, y, lv, s) { house(g, x + 5, y, 8, s.roof[0], s.lit); tower(g, x, y, 4.4, 8 + lv * 1.6, 'spire', s.snow, true); },
  market(g, x, y, lv, s) { poly(g, 'rgba(150,132,104,0.55)', x - 8, y + 2, x - 6, y - 5, x + 7, y - 5, x + 9, y + 2); for (let i = 0; i < 1 + lv; i++) { const X = x - 5.5 + i * 4.4, Y = y + (i % 2) * 1.6 - 1; g.fillStyle = DARK; g.fillRect(X - 2.5, Y - 4.4, 5, 5); g.fillStyle = '#4a3a2c'; g.fillRect(X - 1.8, Y - 2, 3.6, 2); poly(g, s.snow ? '#e9f0f8' : i % 2 ? '#c9853f' : '#a83f33', X - 2.2, Y - 1.8, X - 1.5, Y - 4.1, X + 1.5, Y - 4.1, X + 2.2, Y - 1.8); } },
  granary(g, x, y, lv, s) { for (let i = 0; i < Math.min(3, lv); i++) { const X = x + i * 4.6, Y = y + (i % 2) * 1.4, [a, b] = ROOF[s.snow ? 'snow' : 'thatch']; cast(g, X, Y, 5, 1.6); box(g, X - 2.1, Y - 5.4, 4.2, 5.4, '#c7b48e', '#5f5138'); poly(g, DARK, X - 3.2, Y - 4.8, X, Y - 9.6, X + 3.2, Y - 4.8); poly(g, a, X - 2.6, Y - 5.2, X, Y - 8.9, X, Y - 5.2); poly(g, b, X, Y - 5.2, X, Y - 8.9, X + 2.6, Y - 5.2); } },
  barracks(g, x, y, lv, s) { house(g, x, y, 11 + lv * 1.4, s.snow ? 'snow' : 'slate', s.lit); g.strokeStyle = DARK; g.lineWidth = 1.8; g.beginPath(); g.moveTo(x + 4, y - 7); g.lineTo(x + 4, y - 15); g.stroke(); g.strokeStyle = '#b9ab92'; g.lineWidth = 0.7; g.stroke(); poly(g, s.cloth, x + 4.3, y - 14.8, x + 9.4, y - 13.2, x + 4.3, y - 11.6); },
  watchtower(g, x, y, lv, s) { tower(g, x, y, 4, 12 + lv * 1.8, 'flat', s.snow, false); const Y = y - 15.2 - lv * 1.8, q = g.createRadialGradient(x, Y, 0, x, Y, 6); q.addColorStop(0, 'rgba(255,190,110,0.95)'); q.addColorStop(0.3, 'rgba(244,138,58,0.5)'); q.addColorStop(1, 'rgba(226,96,31,0)'); g.fillStyle = q; g.fillRect(x - 6, Y - 6, 12, 12); },
  mine(g, x, y, lv, s) { poly(g, DARK, x - 9, y + 1, x - 5, y - 6.4, x + 2, y - 8, x + 9, y + 1); poly(g, s.snow ? '#d5e0ec' : '#7d776f', x - 8, y, x - 4.6, y - 5.4, x + 1.6, y - 7, x + 0.4, y); poly(g, s.snow ? '#7f91a6' : '#45413d', x + 0.4, y, x + 1.6, y - 7, x + 8, y); g.fillStyle = '#07080a'; g.beginPath(); g.arc(x - 1.6, y - 0.4, 2.9, Math.PI, 0); g.fill(); g.strokeStyle = '#b98f58'; g.lineWidth = 1; g.beginPath(); g.moveTo(x - 4.6, y); g.lineTo(x - 4.6, y - 3.4); g.lineTo(x + 1.4, y - 3.4); g.lineTo(x + 1.4, y); g.stroke(); for (let i = 0; i < lv; i++) { g.fillStyle = '#c0742f'; g.beginPath(); g.arc(x + 4.4 + i * 2.6, y + 0.4, 1.4, 0, 7); g.fill(); } },
  workyard(g, x, y, lv, s) { for (let j = 0; j < 1 + lv; j++) for (let i = 0; i < 3 - (j % 2); i++) { g.fillStyle = DARK; g.fillRect(x - 6.2 + i * 1.8 + j * 0.9, y - 1.9 - j * 1.8, 7, 2.3); g.fillStyle = s.snow && j === lv ? '#e9f0f8' : i ? '#a37a4c' : '#c69a63'; g.fillRect(x - 5.8 + i * 1.8 + j * 0.9, y - 1.5 - j * 1.8, 6.2, 1.4); } if (lv > 1) { g.strokeStyle = DARK; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x + 6, y); g.lineTo(x + 6, y - 10); g.lineTo(x, y - 12); g.stroke(); g.strokeStyle = '#c69a63'; g.lineWidth = 1; g.stroke(); } },
  port(g, x, y, lv, s) { g.fillStyle = 'rgba(14,26,38,0.85)'; g.beginPath(); g.ellipse(x, y, 13, 5.4, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(157,187,212,0.35)'; g.lineWidth = 0.6; g.stroke(); g.fillStyle = '#8d6e48'; g.fillRect(x - 7, y - 4.6, 2, 6); for (let i = 0; i < lv; i++) { const X = x - 1 + i * 5.4, Y = y + 1 - (i % 2) * 2.4; poly(g, DARK, X - 3.6, Y - 1.8, X + 3.6, Y - 1.8, X + 2.2, Y + 1.2, X - 2.4, Y + 1.2); poly(g, '#8a5f3a', X - 3, Y - 1.4, X + 3, Y - 1.4, X + 1.8, Y + 0.7, X - 2, Y + 0.7); g.strokeStyle = '#cbbfa8'; g.lineWidth = 0.7; g.beginPath(); g.moveTo(X, Y - 1.4); g.lineTo(X, Y - 9.4); g.stroke(); poly(g, '#d9ccb2', X + 0.4, Y - 8.8, X + 3.4, Y - 5, X + 0.4, Y - 2.6); } },
};
// where each stands, as [angle in turns, how far out: 1 is the edge of the roofs]
const PLACE = { shrine: [0.60, 0.34], market: [0.24, 0.42], granary: [0.02, 0.86], barracks: [0.86, 0.86], watchtower: [0.60, 1.12], mine: [0.44, 1.28], workyard: [0.09, 1.16], port: [0.25, 1.40] };

const kept = new Map();
export const forgetTowns = () => kept.clear();
export function town(id, spec, k, dpr) {
  const key = JSON.stringify([spec, k, dpr]), slot = id + ':' + k, old = kept.get(slot);
  if (old && old.key === key) return old;
  const n = roofs(spec.pop), R = 6.5 + Math.sqrt(n) * 2.9, W = 2 * R + 52, H = R * 1.3 + 56, c = make(W * k * dpr, H * k * dpr), g = c.getContext('2d'), r = dice(id.split('').reduce((q, ch) => (q * 31 + ch.charCodeAt(0)) % 99991, 7));
  const cx = W / 2, cy = H / 2 + 6, flat = 0.62, snow = spec.season === 'winter', b = spec.b || {}, dusk = snow || spec.season === 'autumn';
  const S = { snow, lit: dusk, cloth: spec.cloth || '#b8892f', roof: snow ? ['snow', 'snow', 'snow'] : spec.rich ? ['tile', 'slate', 'tile'] : ['thatch', 'slate', 'thatch'] }, smoke = [], out = [];
  g.scale(k * dpr, k * dpr);
  // trodden ground, so the roofs stand clear of the hills
  const q = g.createRadialGradient(0, 0, 0, 0, 0, R * 1.35); q.addColorStop(0, snow ? 'rgba(66,76,92,0.62)' : 'rgba(30,24,17,0.66)'); q.addColorStop(0.62, snow ? 'rgba(66,76,92,0.42)' : 'rgba(30,24,17,0.46)'); q.addColorStop(1, 'rgba(20,16,12,0)');
  g.save(); g.translate(cx, cy); g.scale(1, 0.72); g.fillStyle = q; g.fillRect(-R * 1.4, -R * 1.4, R * 2.8, R * 2.8); g.restore();
  const far = spec.fort ? 1.16 : 1, farms = b.farm || 0;
  const spot = (turn, far) => [cx + Math.cos(turn * 2 * Math.PI) * R * far, cy + Math.sin(turn * 2 * Math.PI) * R * far * flat];
  // a farmstead stands out among its fields: a long barn and a rick
  for (let i = 0; i < Math.min(3, farms); i++) { const p = spot([0.36, 0.93, 0.15][i], 1.30 * far); out.push({ y: p[1], draw: () => { house(g, p[0], p[1], 8.4, snow ? 'snow' : 'thatch', snow, false); g.fillStyle = DARK; g.beginPath(); g.arc(p[0] + 7, p[1] - 0.8, 2.7, 0, 7); g.fill(); g.fillStyle = snow ? '#e9f0f8' : '#d8ae5e'; g.beginPath(); g.arc(p[0] + 7, p[1] - 1.1, 2, 0, 7); g.fill(); } }); }
  const things = Object.keys(PLACE).filter(x => b[x] > 0 || spec.build === x).map(x => ({ x, p: spot(PLACE[x][0], x === 'watchtower' && spec.fort ? 1.02 : PLACE[x][1] * (PLACE[x][1] > 1 ? far : 1)) }));
  if (spec.build === 'farm') { const p = spot([0.36, 0.93, 0.15, 0.8][Math.min(3, farms)], 1.34 * far); out.push({ y: p[1] + 40, draw: () => scaffold(g, p[0], p[1] + 3, 10, 7) }); }
  // walls: a stake fence, then stone, then stone with more towers. The far half stands behind the roofs, the near half before
  const wr = R * 1.06 + 3, wallAt = a => [cx + Math.cos(a) * wr, cy + Math.sin(a) * wr * 0.66], high = [0, 2.7, 4.6, 6.2][spec.fort] || 0;
  const wall = (a0, a1) => {
    if (!high) return;
    const N = 22, stone = spec.fort > 1, pts = [];
    for (let i = 0; i <= N; i++) pts.push(wallAt(a0 + (a1 - a0) * i / N));
    const strip = (lift, wide, color) => { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1] - lift) : g.moveTo(p[0], p[1] - lift))); g.lineWidth = wide; g.strokeStyle = color; g.stroke(); };
    g.lineJoin = 'round'; g.lineCap = 'butt';
    strip(high / 2, high + 1.6, DARK); strip(high / 2, high, stone ? '#8a8781' : '#66503a'); strip(high * 0.32, high * 0.55, stone ? '#5f5d5a' : '#403224'); strip(high, 1.1, snow ? '#f4f8fd' : stone ? '#d5d0c5' : '#98794f');
    if (stone) { g.setLineDash([1.6, 1.7]); strip(high + 0.9, 1.2, snow ? '#f4f8fd' : '#b9b4aa'); g.setLineDash([]); } else { g.setLineDash([0.7, 1.2]); strip(high / 2, high, 'rgba(16,11,7,0.45)'); g.setLineDash([]); }
  };
  const posts = spec.fort === 1 ? [] : spec.fort === 2 ? [0.02, 0.24, 0.5, 0.74] : spec.fort === 3 ? [0.0, 0.12, 0.24, 0.37, 0.5, 0.62, 0.75, 0.88] : [];
  const post = (from, to) => { for (const t of posts) if (t >= from && t < to) { const p = wallAt(t * 2 * Math.PI); tower(g, p[0], p[1] + 0.8, 4.2, high + 3.4, 'flat', snow, false); } };
  wall(Math.PI, 2 * Math.PI); post(0.5, 1);
  // the roofs, wound outward from the middle, leaving the places of the great buildings free
  const free = (x, y) => things.every(t => Math.abs(t.p[0] - x) > 5.6 || Math.abs(t.p[1] - y) > 4);
  for (let i = 0, put = 0; put < n && i < n * 2; i++) {
    const a = i * 2.39996 + r() * 0.5, d = Math.sqrt((i + 0.6) / (n * 1.5)) * R * 0.96, x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d * flat;
    if (d > R || !free(x, y) || (spec.seat && Math.hypot(x - cx, y - cy + 3) < 8)) continue;
    const w = 5.2 + r() * 2.1, kind = S.roof[Math.floor(r() * 3)], lit = r() < (snow ? 0.75 : dusk ? 0.5 : 0.22), turned = r() < 0.5;
    out.push({ y, draw: () => house(g, x, y, w, kind, lit, turned) });
    if (put % 4 === 1 && smoke.length < 4) smoke.push([(x - cx + 1.5) * k, (y - w - 1 - cy + 6) * k]);
    put++;
  }
  if (spec.seat || spec.fort > 1) out.push({ y: cy - 1, draw: () => { const w = spec.fort > 2 ? 9 : 7.4, h = spec.fort > 2 ? 15 : 12; tower(g, cx - w * 0.72, cy - 1, w * 0.5, h * 0.8, 'flat', snow, false); tower(g, cx + w * 0.72, cy - 1, w * 0.5, h * 0.92, 'flat', snow, false); tower(g, cx, cy, w, h, 'flat', snow, true); } });
  for (const t of things) out.push({ y: t.p[1] + (t.x === 'market' ? -3 : 0), draw: () => (spec.build === t.x ? scaffold(g, t.p[0], t.p[1], 11, 10) : THING[t.x](g, t.p[0], t.p[1], Math.min(3, b[t.x]), S)) });
  out.sort((p, z) => p.y - z.y).forEach(o => o.draw());
  wall(0, Math.PI); post(0, 0.5);
  if (high) { const p = wallAt(Math.PI / 2); g.fillStyle = DARK; g.beginPath(); g.arc(p[0], p[1] - 1.4, 2.5, Math.PI, 0); g.lineTo(p[0] + 2.5, p[1] + 1); g.lineTo(p[0] - 2.5, p[1] + 1); g.fill(); if (dusk) { g.fillStyle = 'rgba(255,170,90,0.75)'; g.fillRect(p[0] - 0.9, p[1] - 2.4, 1.8, 3); } }
  if (spec.build === 'walls') { const p = wallAt(2.35), z = wallAt(0.72); scaffold(g, p[0], p[1] + 1, 13, 9); scaffold(g, z[0], z[1] + 1, 11, 9); }
  // what stands above the middle and below it, for whoever sets names and banners round it
  Object.assign(c, { key, pw: W * k, ph: H * k, smoke, dy: 0, w: (2 * (high ? wr : R) + 3) * k, top: Math.max(R * flat + 6, high ? wr * 0.66 + high + (posts.length ? 5 : 1) : 0, spec.seat || spec.fort > 1 ? (spec.fort > 2 ? 19 : 16) : 0, b.watchtower ? R * flat * 0.62 + 20 : 0) * k, foot: (R * 0.70 + 8 + (b.port ? 5 : 0)) * k });
  kept.set(slot, c);
  return c;
}
