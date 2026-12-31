// The great hall, for the nights when the fight is indoors. It is seen from the steps of the throne, down the room to the doors
// they came in by. The long tables still stand where they stood at supper, and the three aisles between them are the three lanes.
import { dice, mix, shade, css, clamp } from './paint.js';

const STONE = [74, 66, 60], OAK = [118, 80, 50], CARPET = [94, 29, 25], GOLD = [158, 114, 56], FLAME = [255, 176, 92], NIGHT = [40, 58, 88];
const ROWS = [0.5, 1.5], BACK = 109, RUG = 0.25;           // where the tables stand, where the far wall is, half the width of the runner in the middle
// a table's length along the hall, and what became of it
const TABLES = [[9, 23, 0], [28, 42, 0], [47, 56, 1], [63, 76, 0], [81, 95, 0]];

function lights(V, r) {                              // every candle there is: [lane, depth, height, how strong]
  const out = [];
  for (const e of ROWS) TABLES.forEach(([a, b, down], i) => { if (!down) for (const q of [0.2, 0.55, 0.85]) if (r() < (i === 0 ? 0.6 : 0.85)) out.push([e + (r() - 0.5) * 0.05, a + (b - a) * q, 13, 0.55 + r() * 0.35, 'table']); });
  for (const d of [18, 38, 58, 78, 98]) for (const e of [-0.46, 2.46]) out.push([e, d, 34, 1.15, 'stand']);
  for (const [e, d] of [[0.4, 44], [0.61, 57.5], [1.42, 58.5], [1.6, 45]]) out.push([e, d, 3, 0.6, 'floor']);       // knocked over, and burning still
  return out;
}

export function* paintHall(S, V, o, n) {
  const g = S.g, r = dice((o.seed || 7) * 17 + 3), W = V.W, H = V.H, wall = V.y(BACK), lamps = lights(V, r), at = (e, d, h) => { const p = V.at(e, d); return [p[0], p[1] - (h || 0) * V.k(d) * V.man]; };
  const quad = (pts, ink) => { g.fillStyle = ink; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.fill(); };
  const glow = (x, y, R, ink, a) => { const f = g.createRadialGradient(x, y, 0, x, y, R); f.addColorStop(0, css(ink, a)); f.addColorStop(0.35, css(ink, a * 0.42)); f.addColorStop(1, css(ink, 0)); g.fillStyle = f; g.fillRect(x - R, y - R, R * 2, R * 2); };

  // ---------- the floor: worn flags, and one long red runner from the doors to the throne ----------
  const top = Math.floor(wall), w = Math.ceil(W * 1.25), h = Math.ceil((H - top) * 1.25), c = document.createElement('canvas'), q = c.getContext('2d'); c.width = w; c.height = h;
  const px = q.createImageData(w, h), D = px.data, L = lamps.map(([e, d, z, s]) => { const p = V.at(e, d), k = V.k(d) * V.man; return [p[0], p[1], (z > 20 ? 92 : 58) * k, s]; });
  const hash = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
  for (let j = 0; j < h; j++) {
    const y = top + j / 1.25, d = V.depth(y), kx = (1.02 - 0.17 * d / 100) * V.lane, row = Math.floor(d / 5.4), odd = row & 1 ? 0.5 : 0, near = L.filter(l => Math.abs(y - l[1]) < l[2] * 0.95);
    for (let i = 0; i < w; i++) {
      const x = i / 1.25, e = (x - W / 2) / kx + 1, m = Math.abs(e - 1), col = Math.floor(e / 0.185 + odd), v = n(x * 0.05 / V.k(d), d * 0.9), fine = n(x * 0.6, y * 0.9);
      let R, G, B, wet = 0.5;
      if (m < RUG + (fine - 0.5) * 0.012) {
        const trim = m > RUG - 0.045 && m < RUG - 0.018, t = (0.72 + 0.3 * v) * (0.86 + 0.24 * fine) * (trim ? 0.82 : 1), ink = trim ? GOLD : CARPET; R = ink[0] * t; G = ink[1] * t; B = ink[2] * t; wet = 0.16;
      } else { const t = (0.62 + 0.34 * hash(row, col)) * (0.8 + 0.34 * v) * (0.93 + 0.14 * fine); R = STONE[0] * t; G = STONE[1] * t; B = STONE[2] * t; }
      let a = 0; for (const l of near) { const dx = (x - l[0]) / l[2], dy = (y - l[1]) / (l[2] * 0.52), z = dx * dx + dy * dy; if (z < 3.4) a += l[3] * Math.exp(-z * 1.7); }
      const k = 0.42 + 0.95 * a; R = R * k * 1.12 + 34 * a * wet; G = G * k * 0.96 + 18 * a * wet; B = B * k * 0.84 + 6 * a * wet;
      const p = (j * w + i) * 4; D[p] = clamp(R, 0, 255); D[p + 1] = clamp(G, 0, 255); D[p + 2] = clamp(B, 0, 255); D[p + 3] = 255;
    }
    if (j % 20 === 19) yield 0;
  }
  q.putImageData(px, 0, 0); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, top, w / 1.25, h / 1.25); yield 0;
  // the joints between the flags, dark, with the light caught on the far lip of each
  for (const [ink, dy, wide] of [['rgba(6,5,5,0.55)', 0, 1.1], ['rgba(255,214,164,0.07)', 0.9, 0.7]]) {
    g.strokeStyle = ink; g.lineWidth = wide; g.beginPath();
    for (let row = -2; row <= 20; row++) {
      const a = row * 5.4, b = a + 5.4; if (b > BACK) break;
      for (const [x0, x1] of [[-0.62, 1 - RUG], [1 + RUG, 2.62]]) { const p = V.at(x0, a), s = V.at(x1, a); g.moveTo(p[0], p[1] + dy); g.lineTo(s[0], s[1] + dy); }
      for (let col = -5; col < 16; col++) { const e = (col - (row & 1 ? 0.5 : 0)) * 0.185; if (e < -0.62 || e > 2.62 || Math.abs(e - 1) < RUG + 0.01) continue; const p = V.at(e, a), s = V.at(e, b); g.moveTo(p[0] + dy * 0.6, p[1]); g.lineTo(s[0] + dy * 0.6, s[1]); }
    }
    g.stroke();
  }
  yield 0;

  // ---------- the far wall, and the doors they came in by ----------
  const kb = V.k(BACK) * V.man, xl = V.x(-0.62, BACK), xr = V.x(2.62, BACK), mid = V.x(1, BACK);
  g.fillStyle = '#15100f'; g.fillRect(0, 0, W, wall + 0.6);
  for (let y = wall, i = 0; y > -8; y -= 5.2 * kb, i++) for (let x = xl - (i & 1 ? 5 : 0) * kb; x < xr; x += 10.5 * kb) { const t = 0.42 + 0.26 * hash(i, Math.round(x)); g.fillStyle = css(shade(STONE, t)); g.fillRect(x, y - 5.2 * kb, 10.2 * kb, 4.8 * kb); }
  const dw = 27 * kb, dh = Math.min(62 * kb, wall - 3), arch = Math.min(18 * kb, dh * 0.4), door = (x0, x1, up) => { g.beginPath(); g.moveTo(x0, wall + 0.6); g.lineTo(x0, wall - up + arch); g.quadraticCurveTo(x0, wall - up, (x0 + x1) / 2, wall - up); g.quadraticCurveTo(x1, wall - up, x1, wall - up + arch); g.lineTo(x1, wall + 0.6); g.closePath(); };
  g.fillStyle = css(shade(STONE, 0.95)); door(mid - dw - 4 * kb, mid + dw + 4 * kb, dh + 3 * kb); g.fill();
  const out = g.createLinearGradient(0, wall - dh, 0, wall); out.addColorStop(0, css(shade(NIGHT, 0.45))); out.addColorStop(0.7, css(NIGHT)); out.addColorStop(1, css(mix(NIGHT, FLAME, 0.4))); g.fillStyle = out; door(mid - dw, mid + dw, dh); g.fill();
  g.save(); door(mid - dw, mid + dw, dh); g.clip(); for (const x of [-0.55, 0.1, 0.62]) glow(mid + x * dw, wall - 13 * kb, 20 * kb, FLAME, 0.75); g.restore();                   // their torches, out in the yard
  for (const s of [-1, 1]) {                          // both wings thrown back against the wall
    const x0 = mid + s * dw, x1 = mid + s * (dw + 17 * kb), u = dh * 0.9; quad([[x0, wall + 0.6], [x0, wall - u], [x1, wall - u * 0.93], [x1, wall + 2.4 * kb]], css(shade(OAK, 0.5)));
    g.strokeStyle = 'rgba(8,6,5,0.7)'; g.lineWidth = Math.max(0.7, 0.8 * kb); g.beginPath(); for (const t of [0.25, 0.5, 0.75]) { const x = x0 + (x1 - x0) * t; g.moveTo(x, wall + 1.4 * kb * t); g.lineTo(x, wall - u * (1 - 0.07 * t)); } g.stroke();
    for (const t of [0.22, 0.72]) quad([[x0, wall - u * t], [x0, wall - u * t - 2.4 * kb], [x1, wall - u * t * 0.94 - 2.4 * kb], [x1, wall - u * t * 0.94]], 'rgba(20,18,18,0.9)');
    // a banner on either side, and the light of the torch under it
    const bx = mid + s * (dw + 36 * kb), bw = 13 * kb, bh = wall - 24 * kb; if (bh > 8) { quad([[bx - bw / 2, 0], [bx + bw / 2, 0], [bx + bw / 2, bh - 4 * kb], [bx, bh], [bx - bw / 2, bh - 4 * kb]], css(shade(CARPET, 0.62))); quad([[bx - bw / 2, 0], [bx - bw / 2 + 3 * kb, 0], [bx - bw / 2 + 3 * kb, bh - 3 * kb], [bx - bw / 2, bh - 4 * kb]], 'rgba(255,196,130,0.12)'); }
  }
  yield 0;

  // ---------- the long walls, and the pillars before them ----------
  const lit = (x, y, R, a) => { g.globalCompositeOperation = 'lighter'; glow(x, y, R, FLAME, a); g.globalCompositeOperation = 'source-over'; };
  for (const s of [-1, 1]) {
    const e = s < 0 ? -0.62 : 2.62, edge = s < 0 ? 0 : W, foot = V.at(e, -14), f = g.createLinearGradient(edge, 0, s < 0 ? xl : xr, 0); f.addColorStop(0, '#0c0909'); f.addColorStop(1, '#241a16');
    quad([[edge - s * 2, 0], [s < 0 ? xl : xr, 0], [s < 0 ? xl : xr, wall], foot, [edge + s * 40, V.H]], f);
    for (const d of [104, 88, 68, 48, 28, 8]) {
      const k = V.k(d) * V.man, p = V.at(s < 0 ? -0.555 : 2.555, d), hw = 8.5 * k, x0 = p[0] - hw, m = g.createLinearGradient(x0, 0, x0 + hw * 2, 0), warm = css(mix(shade(STONE, 0.95), FLAME, 0.22)), dark = css(shade(STONE, 0.26));
      m.addColorStop(s < 0 ? 1 : 0, warm); m.addColorStop(s < 0 ? 0.62 : 0.38, css(shade(STONE, 0.6))); m.addColorStop(s < 0 ? 0 : 1, dark);
      g.fillStyle = 'rgba(3,3,4,0.5)'; g.beginPath(); g.ellipse(p[0] + s * 2 * k, p[1] + 1, hw * 1.5, 4 * k, 0, 0, 7); g.fill();
      g.fillStyle = m; g.fillRect(x0, 0, hw * 2, p[1]); g.fillRect(x0 - 2.4 * k, p[1] - 7 * k, hw * 2 + 4.8 * k, 8 * k); g.fillRect(x0 - 1.2 * k, p[1] - 10 * k, hw * 2 + 2.4 * k, 3 * k);
      g.fillStyle = 'rgba(5,4,4,0.5)'; g.fillRect(x0 - 2.4 * k, p[1] + 0.2 * k, hw * 2 + 4.8 * k, 1 * k); for (const t of [0.34, 0.68]) g.fillRect(x0 + hw * 2 * t, 0, 0.7 * k, p[1] - 10 * k);
    }
  }
  yield 0;

  // ---------- what stood on the floor at supper ----------
  const flame = (x, y, k, s) => { g.fillStyle = '#e9dcc0'; g.fillRect(x - 0.75 * k, y, 1.5 * k, 5.5 * k); g.fillStyle = '#ffe9b8'; g.beginPath(); g.ellipse(x, y - 1.7 * k, 0.95 * k, 2.3 * k, 0, 0, 7); g.fill(); lit(x, y - 1.5 * k, 24 * k * (0.7 + 0.5 * s), 0.62 * s); };
  const board = (e, a, b, hw, z, ink) => {            // a table or a bench: its shadow, its legs, its top and the near edge of it
    const A = at(e - hw, a, z), B = at(e + hw, a, z), C = at(e + hw, b, z), E = at(e - hw, b, z), k = V.k(a) * V.man, F = V.at(e - hw, a), G = V.at(e + hw, a);
    for (const m of [0.9, 1.15, 1.4]) quad([V.at(e - hw * m, a - m * 0.9), V.at(e + hw * m, a - m * 0.9), V.at(e + hw * m, b), V.at(e - hw * m, b)], 'rgba(3,3,4,0.24)');
    for (const x of [F[0] + 2 * k, G[0] - 3.6 * k]) { g.fillStyle = css(shade(ink, 0.3)); g.fillRect(x, A[1], 1.8 * k, F[1] - A[1]); }
    const f = g.createLinearGradient(0, A[1], 0, E[1]); f.addColorStop(0, css(shade(ink, 0.94))); f.addColorStop(1, css(shade(ink, 0.74))); quad([A, B, C, E], f);
    g.strokeStyle = 'rgba(10,7,5,0.42)'; g.lineWidth = Math.max(0.6, 0.5 * k); g.beginPath(); for (const t of z > 9 ? [0.33, 0.66] : []) { g.moveTo(A[0] + (B[0] - A[0]) * t, A[1]); g.lineTo(E[0] + (C[0] - E[0]) * t, E[1]); } g.stroke();
    quad([A, B, [B[0], B[1] + 2.2 * k], [A[0], A[1] + 2.2 * k]], css(shade(ink, 0.5)));
    g.strokeStyle = 'rgba(255,206,146,0.34)'; g.lineWidth = Math.max(0.6, 0.6 * k); g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); g.stroke();
  };
  for (const [a, b, down] of TABLES.slice().reverse()) {
    for (const e of ROWS) {
      if (down) {                                     // this one went over: its top stands on edge, and its legs in the air
        const k = V.k(a) * V.man, z = 21, tilt = e < 1 ? 1 : -1, A = V.at(e - 0.15, a + 1.7 * tilt), B = V.at(e + 0.15, a - 1.7 * tilt);
        quad([[A[0] - 2 * k, A[1] + 2 * k], [B[0] + 3 * k, B[1] + 2.4 * k], [B[0] + 5 * k, B[1] - 3 * k], [A[0], A[1] - 3 * k]], 'rgba(3,3,4,0.55)');
        for (const t of [0.2, 0.78]) { const x = A[0] + (B[0] - A[0]) * t, y = A[1] + (B[1] - A[1]) * t; g.strokeStyle = css(shade(OAK, 0.4)); g.lineWidth = 2 * k; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y - z * 0.6 * k); g.lineTo(x + 3 * k * tilt, y - (z + 8) * k); g.stroke(); }
        const f = g.createLinearGradient(0, Math.min(A[1], B[1]) - z * k, 0, Math.max(A[1], B[1])); f.addColorStop(0, css(shade(OAK, 0.98))); f.addColorStop(1, css(shade(OAK, 0.52))); quad([[A[0], A[1]], [B[0], B[1]], [B[0] + 1.5 * k, B[1] - z * k], [A[0] + 1.5 * k, A[1] - z * k]], f);
        g.strokeStyle = 'rgba(10,7,5,0.5)'; g.lineWidth = 0.7 * k; g.beginPath(); for (const t of [0.33, 0.66]) { g.moveTo(A[0] + t * k, A[1] - z * t * k); g.lineTo(B[0] + t * k, B[1] - z * t * k); } g.stroke();
        for (let i = 0; i < 7; i++) { const x = V.x(e, a) + (r() - 0.5) * 46 * k, y = V.y(a) + (2 + r() * 12) * k; g.fillStyle = css(shade([170, 152, 124], 0.5 + r() * 0.4)); g.beginPath(); g.ellipse(x, y, (1.5 + r() * 1.6) * k, (0.7 + r() * 0.5) * k, r(), 0, 7); g.fill(); }
        continue;
      }
      board(e, a, b, 0.07, 11, OAK);
      for (let i = 0; i < 9; i++) { const q = 0.06 + i * 0.105, p = at(e + (r() - 0.5) * 0.09, a + (b - a) * q, 11), k = V.k(a + (b - a) * q) * V.man, kind = r(); g.fillStyle = kind < 0.45 ? css(shade([176, 160, 132], 0.55 + r() * 0.3)) : kind < 0.75 ? css(shade([150, 104, 62], 0.7 + r() * 0.3)) : css([64, 26, 20]); g.beginPath(); g.ellipse(p[0], p[1], (kind < 0.45 ? 2.1 : 1.5) * k, (kind < 0.45 ? 1 : 1.1) * k, 0, 0, 7); g.fill(); }
    }
    for (const l of lamps) if (l[4] === 'table' && l[1] >= a && l[1] <= b) { const p = at(l[0], l[1], 17), k = V.k(l[1]) * V.man; flame(p[0], p[1], k, l[3]); }
    yield 0;
  }
  for (const l of lamps) if (l[4] === 'floor') {
    const p = V.at(l[0], l[1]), k = V.k(l[1]) * V.man, s = l[0] < 1 ? 1 : -1; g.strokeStyle = '#d8c7a2'; g.lineWidth = 1.5 * k; g.lineCap = 'butt'; g.beginPath(); g.moveTo(p[0] - 6 * k * s, p[1] + 0.6 * k); g.lineTo(p[0], p[1]); g.stroke();
    g.fillStyle = '#ffe9b8'; g.beginPath(); g.ellipse(p[0] + 0.8 * k * s, p[1] - 2 * k, 1 * k, 2.4 * k, 0, 0, 7); g.fill(); lit(p[0], p[1] - 2 * k, 26 * k, 0.6);
  }
  // iron stands along the walls, taller than a man
  for (const l of lamps.filter(x => x[4] === 'stand').sort((a, b) => b[1] - a[1])) {
    const k = V.k(l[1]) * V.man, p = V.at(l[0], l[1]), y = p[1] - l[2] * k; g.strokeStyle = '#141211'; g.lineWidth = 1.7 * k; g.lineCap = 'round'; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(p[0], y + 5 * k); g.moveTo(p[0] - 4 * k, p[1] + 1.4 * k); g.lineTo(p[0], p[1] - 3 * k); g.lineTo(p[0] + 4 * k, p[1] + 1.4 * k); g.moveTo(p[0] - 5 * k, y + 5 * k); g.lineTo(p[0] + 5 * k, y + 5 * k); g.stroke();
    for (const s of [-1, 0, 1]) flame(p[0] + s * 4.6 * k, y - (s ? 0 : 1.5) * k, k * 0.8, 0.5); lit(p[0], y, 44 * k, 0.5);
  }
  // it is a room: the light does not reach its ceiling
  const f = g.createLinearGradient(0, 0, 0, wall * 1.15); f.addColorStop(0, 'rgba(4,3,4,0.72)'); f.addColorStop(1, 'rgba(4,3,4,0)'); g.fillStyle = f; g.fillRect(0, 0, W, wall * 1.15);
}
