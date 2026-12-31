// The field itself: painted once for a battle and then only added to (the fallen, scorch, arrows left standing).
// One perspective is shared by everything: at(l, y, dx) turns a lane and a depth of the simulation into a place here.
//
// A baked picture can replace the painted ground: put img/field-<terrain>.webp in place and name the terrain in
// FIELD_ART. It is a list, not a guess, because asking for a file that is not there is an error in the console.
import { sheet, noise, dice, mix, css, clamp, lerp, smooth, rgb } from './paint.js';

export const FIELD_ART = [];
const pictures = {};
export const picture = terrain => pictures[terrain] || null;      // the picture itself, once it has come
export function fetchPicture(terrain, then) {
  if (FIELD_ART.indexOf(terrain) < 0 || pictures[terrain]) return;
  const im = new Image();
  im.onload = () => { pictures[terrain] = im; then(); };
  im.src = new URL('../../../img/field-' + terrain + '.webp', import.meta.url).href;
}
// It was painted from straight above, so it goes down in strips, each as deep as the eye would see it. The painted
// earth stays over it thinly, for the light of the hour.
function layPicture(g, V, im) {
  const N = 60, iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height;
  for (let i = 0; i < N; i++) { const a = V.y(112 - i * 126 / N), b = V.y(112 - (i + 1) * 126 / N); g.drawImage(im, 0, ih * i / N, iw, ih / N, 0, a, V.W, b - a + 1); }
}
const GROUND = { plains: '#3d3b2c', hills: '#3a382d', forest: '#262e24', mountain: '#3c3e42', coast: '#423e33', marsh: '#2a322d' };

// ---------- the eye ----------
// The field is seen from a rise behind your own line: the far side is smaller, closer together and lost in haze.
const FAR = 0.3;                                   // how much the scale has lost at the enemy's baseline
export function lens(W, H) {
  const sky = Math.round(clamp(H * 0.17, 24, 84)), top = sky + clamp(H * 0.045, 6, 20), foot = H - clamp(H * 0.045, 7, 18), lane = W / 3;
  const size = clamp(Math.min((foot - top) / 290, W / 325), 0.6, 1.25);
  const k = y => 1 - FAR * clamp(y, -8, 112) / 100;
  const sy = y => { const t = y / 100; return foot - (foot - top) * (t - FAR * t * t / 2) / (1 - FAR / 2); };
  const kx = y => 1.02 - 0.17 * y / 100;
  return { W, H, sky, top, foot, lane, size, k, y: sy, x: (l, y, dx) => W / 2 + ((l - 1) * lane + (dx || 0)) * kx(y), at(l, y, dx) { return [this.x(l, y, dx), sy(y)]; } };
}

// ---------- the sky ----------
// The hour follows the weather and the kind of fight. [zenith, horizon, the light on it, how strong]
const HOUR = {
  dusk: ['#0b0f18', '#3a2320', '#e2742f', 0.62], storm: ['#0a0e14', '#26303a', '#8fa6bd', 0.26], pale: ['#1c232b', '#4a5259', '#b9c4cc', 0.3],
  cold: ['#0c121c', '#2f3b4c', '#a9c0dc', 0.42], blaze: ['#1a1013', '#5a3018', '#f0913a', 0.7], night: ['#05070c', '#141b28', '#6f8fb8', 0.3],
};
export const hourOf = (weather, kind) => (kind === 'stand' ? 'night' : { rain: 'storm', fog: 'pale', snow: 'cold', heat: 'blaze' }[weather] || 'dusk');

function paintSky(g, V, o, n, r) {
  const { W, sky } = V, H = HOUR[o.hour], far = sky + 10, sun = W * (o.hour === 'cold' || o.hour === 'night' ? 0.24 : 0.7);
  const f = g.createLinearGradient(0, 0, 0, far);
  f.addColorStop(0, H[0]); f.addColorStop(0.55, css(mix(H[0], H[1], 0.45))); f.addColorStop(1, H[1]);
  g.fillStyle = f; g.fillRect(0, 0, W, far);
  const glow = g.createRadialGradient(sun, far - 4, 0, sun, far - 4, W * 0.62);
  glow.addColorStop(0, css(H[2], H[3])); glow.addColorStop(0.3, css(H[2], H[3] * 0.38)); glow.addColorStop(1, css(H[2], 0));
  g.fillStyle = glow; g.fillRect(0, 0, W, far);
  // clouds: long dark bars, lit along their lower edge by what is left of the light
  const C = sheet(W / 4, far / 2, 1);
  for (let y = 0; y < far; y += 2) for (let x = 0; x < W; x += 4) {
    const v = n.fbm(x / 62 + 5, y / 9 + 40, 4), a = smooth((v - 0.46) * 3.4);
    if (a <= 0.02) continue;
    const under = smooth((v - 0.5) * 5) * (1 - Math.min(1, Math.abs(x - sun) / (W * 0.62))) * (y / far);
    C.g.fillStyle = css(mix(mix(H[0], [0, 0, 0], 0.3), H[2], under * 0.5), a * 0.72); C.g.fillRect(x / 4, y / 2, 1, 1);
  }
  g.imageSmoothingQuality = 'high'; g.drawImage(C.c, 0, 0, W, far);
  // the land behind them
  const ridge = (base, amp, step, c, seed, jag) => {
    g.fillStyle = c; g.beginPath(); g.moveTo(0, far + 6);
    for (let x = 0; x <= W; x += step) g.lineTo(x, base - amp * (n.fbm(x / (jag ? 46 : 90) + seed, seed, jag ? 4 : 2) - 0.32) * 2 * (jag ? 1.5 : 1));
    g.lineTo(W, far + 6); g.closePath(); g.fill();
  };
  const back = mix(H[1], H[0], 0.55), rocky = o.terrain === 'mountain';
  ridge(sky - 3, rocky ? sky * 0.62 : sky * 0.22, 2, css(mix(back, H[2], 0.05)), 3.1, rocky);
  if (rocky) ridge(sky + 1, sky * 0.36, 2, css(mix(back, [0, 0, 0], 0.35)), 8.4, true);
  if (o.terrain === 'coast') { g.fillStyle = css(mix(H[1], [10, 16, 24], 0.5)); g.fillRect(0, sky - 5, W, 12); for (let i = 0; i < 46; i++) { const x = sun + (r() - 0.5) * W * 0.8; g.fillStyle = css(H[2], 0.3 * (1 - Math.abs(x - sun) / W)); g.fillRect(x, sky - 5 + r() * 9, 5 + r() * 14, 0.8); } }
  const wood = o.terrain === 'forest' ? 1 : 0.35;
  for (let i = 0; i < 74 * wood + 14; i++) {
    const x = r() * W, h = (o.terrain === 'forest' ? 11 + r() * sky * 0.42 : 3 + r() * 5), y = sky + 5 + r() * 3;
    g.fillStyle = css(mix(H[0], H[1], 0.16 + r() * 0.12)); g.beginPath(); g.moveTo(x, y - h); g.lineTo(x + h * 0.24, y); g.lineTo(x - h * 0.24, y); g.fill();
  }
  // their camp: a few far fires, which is all anybody needs to know about how many there are
  if (o.grey) return;
  for (let i = 0; i < 9; i++) {
    const x = W * (0.08 + 0.84 * r()), y = sky + 1 + r() * 4, q = g.createRadialGradient(x, y, 0, x, y, 7);
    q.addColorStop(0, 'rgba(255,170,90,0.75)'); q.addColorStop(0.2, 'rgba(244,120,50,0.32)'); q.addColorStop(1, 'rgba(226,96,31,0)');
    g.fillStyle = q; g.fillRect(x - 7, y - 7, 14, 14);
  }
}

// ---------- the ground ----------
// Painted at half size, pixel by pixel, then the grass and stones are drawn over it at full size.
function paintEarth(V, o, n) {
  const w = Math.ceil(V.W / 2), h = Math.ceil((V.H - V.sky) / 2), c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d'), im = g.createImageData(w, h), D = im.data, base = rgb(GROUND[o.terrain]), H = HOUR[o.hour];
  const moon = [172, 194, 226], warm = rgb('#ff9a4a'), T = o.terrain, snow = o.weather === 'snow', wet = o.weather === 'rain' || T === 'marsh';
  const depthOf = [];                              // the field's own depth for each row of pixels: the lens, read backwards
  for (let j = 0, y = 112; j < h; j++) { const s = V.sky + j * 2; while (y > -14 && V.y(y) < s) y -= 0.25; depthOf.push(y); }
  for (let j = 0; j < h; j++) {
    const d = depthOf[j], k = V.k(d), fz = d * 3.4;
    for (let i = 0; i < w; i++) {
      const X = (i * 2 - V.W / 2) / k, u = X / 30 + 40, v = fz / 30 + 40;
      const big = n.fbm(u * 0.42, v * 0.42, 3), fine = n.fbm(u * 2.4, v * 3.4, 3), relief = n.fbm(u * 0.9 + 0.09, v * 0.9 + 0.09, 3) - n.fbm(u * 0.9 - 0.05, v * 0.9 - 0.05, 3);
      let lum = 0.60 + big * 0.42 + (fine - 0.5) * 0.5 + (n(i * 0.9, j * 1.3) - 0.5) * 0.14 + relief * (T === 'mountain' ? 3.4 : T === 'hills' ? 2.8 : 1.7), col = base;
      if (T === 'hills') lum *= 0.84 + 0.3 * smooth(0.5 + Math.sin((X * 0.5 + fz * 1.25) / 62) * 0.75);
      const bare = smooth((n.fbm(u * 0.8 + 70, v * 0.55 + 20, 3) - 0.5) * 5 + (1 - Math.abs(d - 50) / 40) * 0.45);     // trodden earth, most of it where the lines will meet
      if (T !== 'mountain') col = mix(col, T === 'coast' ? [84, 74, 58] : [70, 56, 42], bare * 0.55);
      if (T === 'coast') lum += Math.sin(v * 9 + big * 9) * 0.05;
      let pool = 0;
      if (T === 'marsh') pool = smooth((n.fbm(u * 0.72 + 11, v * 1.05 + 3, 3) - 0.6) * 22);
      else if (o.weather === 'rain') pool = smooth((n.fbm(u * 0.9 + 11, v * 1.5 + 3, 3) - 0.66) * 14) * 0.8;
      if (T === 'coast') pool = Math.max(pool, smooth((X - V.W * 0.44 + big * 34) / 12));
      if (snow) { const s = smooth((n.fbm(u * 0.62 + 31, v * 0.95 + 8, 4) - 0.42) * 6 + relief * 5) * (1 - bare * 0.75); col = mix(col, [104, 120, 144], s * 0.74); lum = lerp(lum, 0.72 + relief * 2 + (fine - 0.5) * 0.18, s); }
      // two lights: the sky's from the far left, the fires' from your own camp at the near right
      const px = i / w, py = j / h, fire = Math.pow(clamp(1 - Math.hypot((px - 0.74) * 0.9, (py - 1.12) * 1.25), 0, 1), 1.7), cold = clamp(1 - Math.hypot(px - 0.12, py * 0.8) * 1.05, 0, 1);
      const q = 4 * (j * w + i), a = 0.66 * lum;
      let R = col[0] * a, G = col[1] * a, B = col[2] * a;
      if (pool > 0) { const gl = (0.05 + 0.42 * smooth(1 - py * 1.9)) * (0.35 + fine * 1.1) * (T === 'coast' ? 0.5 : 1) + (Math.sin(v * 22 + big * 12) > 0.86 ? 0.12 : 0), p = mix([11, 15, 20], H[2], gl * (H[3] + 0.1)); R = lerp(R, p[0], pool * 0.86); G = lerp(G, p[1], pool * 0.86); B = lerp(B, p[2], pool * 0.86); }
      const lift = (0.55 + relief * 3) * lum;
      R += moon[0] * cold * 0.10 * lift + warm[0] * fire * 0.34 * lift; G += moon[1] * cold * 0.10 * lift + warm[1] * fire * 0.30 * lift; B += moon[2] * cold * 0.12 * lift + warm[2] * fire * 0.22 * lift;
      const hz = Math.pow(1 - py, 5) * 0.55, hc = H[4] || (H[4] = mix(H[1], H[2], 0.16));                                  // the far edge melts into the sky
      D[q] = lerp(R, hc[0], hz); D[q + 1] = lerp(G, hc[1], hz); D[q + 2] = lerp(B, hc[2], hz); D[q + 3] = 255;
    }
  }
  g.putImageData(im, 0, 0);
  return c;
}
function dress(g, V, o, n, r) {                    // grass, stones, reeds, trees: drawn far to near
  const T = o.terrain, base = rgb(GROUND[T]), snow = o.weather === 'snow', count = Math.round({ plains: 520, hills: 460, forest: 380, mountain: 260, coast: 130, marsh: 420 }[T] * V.W * V.H / 170000);
  const spots = Array.from({ length: count }, () => [r() * 118 - 10, r()]).sort((a, b) => b[0] - a[0]);
  g.lineCap = 'round';
  for (const [y, u] of spots) {
    const s = V.k(y) * V.size, X = (u - 0.5) * V.W * 1.25, x = V.W / 2 + X * V.k(y), sy = V.y(y);
    if (n.fbm(X / 60 + 70, y / 12 + 20, 2) > 0.6 || x < -6 || x > V.W + 6) continue;
    const warm = clamp((x / V.W - 0.2) * (1 - y / 100), 0, 1);
    if (T === 'mountain' || (T !== 'marsh' && r() < 0.05) || (T === 'coast' && r() < 0.4)) {
      const q = (1 + r() * r() * (T === 'mountain' ? 6 : 3)) * s;
      g.fillStyle = 'rgba(4,5,8,0.5)'; g.beginPath(); g.ellipse(x + q * 0.7, sy + q * 0.25, q * 1.4, q * 0.5, 0, 0, 7); g.fill();
      g.fillStyle = css(mix(base, [0, 0, 0], 0.35)); g.beginPath(); g.moveTo(x - q, sy + q * 0.3); g.lineTo(x - q * 0.7, sy - q * 0.6); g.lineTo(x + q * 0.2, sy - q * 0.9); g.lineTo(x + q, sy - q * 0.1); g.lineTo(x + q * 0.9, sy + q * 0.4); g.fill();
      g.fillStyle = css(mix(base, snow ? [170, 186, 208] : [150, 168, 196], snow ? 0.6 : 0.32), 0.9); g.beginPath(); g.moveTo(x - q * 0.7, sy - q * 0.6); g.lineTo(x + q * 0.2, sy - q * 0.9); g.lineTo(x + q * 0.1, sy - q * 0.4); g.lineTo(x - q * 0.6, sy - q * 0.1); g.fill();
      continue;
    }
    const tall = (T === 'marsh' ? 7 : 3.6) * (0.6 + r()) * s, blades = T === 'marsh' ? 4 : 3;
    for (let b = 0; b < blades; b++) {
      const lean = (r() - 0.35) * tall * 0.8, bx = x + (b - 1) * 1.3 * s;
      g.strokeStyle = css(mix(mix(base, snow ? [150, 160, 176] : [120, 116, 84], 0.25 + r() * 0.35), [255, 150, 70], warm * 0.35), 0.62); g.lineWidth = 0.7 * s;
      g.beginPath(); g.moveTo(bx, sy); g.quadraticCurveTo(bx + lean * 0.3, sy - tall * 0.7, bx + lean, sy - tall); g.stroke();
    }
  }
  if (T === 'forest') for (let i = 0; i < 15; i++) {   // trunks at the two edges only, so no company is ever hidden
    const y = 104 - i * 7.2, left = i % 2 === 0, k = V.k(y) * V.size, x = left ? V.W * (0.01 + 0.035 * r()) - 5 : V.W * (0.99 - 0.035 * r()) + 5, sy = V.y(y), h = (54 + r() * 30) * k, w = (4 + r() * 3) * k;
    const f = g.createLinearGradient(x - w, 0, x + w, 0); f.addColorStop(0, '#26303a'); f.addColorStop(0.35, '#0d1210'); f.addColorStop(1, left ? '#4a2c18' : '#1a1410');
    g.fillStyle = f; g.beginPath(); g.moveTo(x - w * 1.5, sy + 2); g.quadraticCurveTo(x - w * 0.7, sy - h * 0.2, x - w * 0.6, sy - h); g.lineTo(x + w * 0.6, sy - h); g.quadraticCurveTo(x + w * 0.7, sy - h * 0.2, x + w * 1.6, sy + 2); g.fill();
    for (let b = 0; b < 6; b++) { g.fillStyle = css([12 + r() * 10, 18 + r() * 10, 15], 0.93); g.beginPath(); g.ellipse(x + (left ? 1 : -1) * (r() * 16 - 5) * k, sy - h * (0.8 + r() * 0.35), (13 + r() * 9) * k, (7 + r() * 5) * k, 0, 0, 7); g.fill(); }
  }
}

// o: { terrain, weather, kind, seed, grey }
export function paintField(V, dpr, o) {
  const S = sheet(V.W, V.H, dpr), g = S.g, n = noise(o.seed || 7), r = dice((o.seed || 7) * 31 + 5), opt = Object.assign({ hour: hourOf(o.weather, o.kind) }, o);
  paintSky(g, V, opt, n, r);
  g.imageSmoothingQuality = 'high';
  const edge = V.sky - 1;
  const art = picture(o.terrain);
  if (art) { g.save(); g.beginPath(); g.rect(0, edge, V.W, V.H); g.clip(); layPicture(g, V, art); g.restore(); g.globalAlpha = 0.5; }
  g.drawImage(paintEarth(V, opt, n), 0, edge, V.W, V.H - edge);
  g.globalAlpha = 1;
  dress(g, V, opt, n, r);
  // the corners go into the dark, as they do in any room with one fire in it
  let f = g.createRadialGradient(V.W * 0.52, V.H * 0.58, V.H * 0.2, V.W * 0.5, V.H * 0.55, V.H * 0.82);
  f.addColorStop(0, 'rgba(3,4,7,0)'); f.addColorStop(0.62, 'rgba(3,4,7,0.16)'); f.addColorStop(1, 'rgba(3,4,7,0.72)');
  g.fillStyle = f; g.fillRect(0, 0, V.W, V.H);
  return S;
}

// What lies over everything: haze on the far side, the weather's own cast, the dark edge the HUD grows out of.
export function paintAir(V, o) {
  const S = sheet(V.W, V.H, 0.5), g = S.g, H = HOUR[hourOf(o.weather, o.kind)], hz = css(mix(H[1], H[2], 0.12), 1).replace(',1)', ',');
  const fog = o.weather === 'fog', cast = { rain: 'rgba(40,60,90,0.16)', fog: 'rgba(150,168,190,0.08)', snow: 'rgba(110,132,166,0.10)', heat: 'rgba(120,70,20,0.10)' }[o.weather];
  if (cast) { g.fillStyle = cast; g.fillRect(0, V.sky * 0.6, V.W, V.H); }
  if (o.grey) { g.fillStyle = 'rgba(110,112,114,0.13)'; g.fillRect(0, 0, V.W, V.H); }
  let f = g.createLinearGradient(0, V.sky * 0.7, 0, V.y(fog ? 38 : 62));
  f.addColorStop(0, hz + '0)'); f.addColorStop(0.2, hz + (fog ? '0.62)' : '0.24)')); f.addColorStop(1, hz + '0)');
  g.fillStyle = f; g.fillRect(0, V.sky * 0.7, V.W, V.H);
  f = g.createLinearGradient(0, V.H - 26, 0, V.H);
  f.addColorStop(0, 'rgba(10,13,18,0)'); f.addColorStop(1, 'rgba(10,13,18,0.85)');
  g.fillStyle = f; g.fillRect(0, V.H - 26, V.W, 26);
  return S;
}

// ---------- walls ----------
// Where a wall stands and how high its walk is. side: whose it is. You see the face of theirs and the back of yours.
export function wallShape(V, side, level) {
  const y = side === 0 ? 28 : 72, k = V.k(y) * V.size, h = [0, 17, 23, 30][level] * k, base = V.y(y) + (side === 0 ? h * 0.62 : 5 * k);
  return { y, k, h, base, walk: base - h, lift: V.y(y) - (base - h) };
}
// One section of wall for a lane, whole, cracked or down. Returns a sheet as wide as the lane.
export function paintWall(V, side, level, lane, state, dpr, seed) {
  const q = wallShape(V, side, level), w = V.x(lane + 0.5, q.y) - V.x(lane - 0.5, q.y), up = 16 * q.k, pad = 8 * q.k, S = sheet(w + 2, q.h + up + pad, dpr), g = S.g, r = dice(seed + lane * 13 + state * 101);
  const timber = level === 1, gate = lane === 1, stone = timber ? [84, 66, 46] : [84, 90, 100], top = up;
  S.y = q.walk - up; S.x = V.x(lane - 0.5, q.y) - 1;
  if (state === 2) {                                 // rubble, or a line of burnt stumps
    for (let i = 0; i < 46; i++) {
      const x = r() * w, edge = Math.abs(x / w - 0.5) * 2, z = r(), s = (1.5 + r() * 4.6) * q.k * (0.6 + edge * 0.7), y = top + q.h - z * q.h * (0.12 + edge * edge * 0.62) + 2;
      g.fillStyle = css(mix(stone, [0, 0, 0], 0.35 + r() * 0.35)); g.beginPath(); g.moveTo(x - s, y); g.lineTo(x - s * 0.6, y - s * 0.8); g.lineTo(x + s * 0.5, y - s); g.lineTo(x + s, y - s * 0.1); g.fill();
      g.fillStyle = css(mix(stone, [190, 205, 230], 0.25), 0.7); g.fillRect(x - s * 0.5, y - s * 0.9, s * 0.8, 0.8);
    }
    return S;
  }
  const f = g.createLinearGradient(0, top, 0, top + q.h);
  f.addColorStop(0, css(mix(stone, [170, 190, 220], 0.16))); f.addColorStop(0.35, css(mix(stone, [0, 0, 0], 0.24))); f.addColorStop(1, css(mix(stone, [0, 0, 0], 0.62)));
  if (timber) {
    for (let x = 0; x < w; x += 4.2 * q.k) {
      const t = top - (3 + r() * 2.5) * q.k, b = 4.2 * q.k;
      g.fillStyle = '#0a0a0c'; g.fillRect(x, t + 2, b, q.h + top - t);
      const p = g.createLinearGradient(x, 0, x + b, 0); p.addColorStop(0, '#7d6a52'); p.addColorStop(0.4, '#4c3a28'); p.addColorStop(1, '#5e3a20');
      g.fillStyle = p; g.beginPath(); g.moveTo(x + 0.4, top + q.h); g.lineTo(x + 0.4, t + 2 * q.k); g.lineTo(x + b / 2, t - 1.4 * q.k); g.lineTo(x + b - 0.4, t + 2 * q.k); g.lineTo(x + b - 0.4, top + q.h); g.fill();
    }
    g.fillStyle = 'rgba(8,8,10,0.55)'; g.fillRect(0, top + q.h * 0.3, w, 1.6); g.fillRect(0, top + q.h * 0.72, w, 1.6);
  } else {
    g.fillStyle = f; g.fillRect(0, top, w, q.h);
    for (let row = 0, y = top + 2; y < top + q.h; y += 4.6 * q.k, row++) for (let x = -(row % 2) * 4 * q.k; x < w; x += 8.6 * q.k) {
      g.fillStyle = css(r() < 0.5 ? [190, 205, 230] : [0, 0, 0], 0.03 + r() * 0.1); g.fillRect(x + 0.5, y + 0.5, 8 * q.k, 3.9 * q.k);
      g.fillStyle = 'rgba(5,6,9,0.4)'; g.fillRect(x, y, 0.7, 4.6 * q.k); g.fillRect(x, y, 8.6 * q.k, 0.6);
    }
    const mw = 5.4 * q.k, mh = 5.5 * q.k;             // merlons
    for (let x = 1; x < w; x += mw * 1.75) {
      g.fillStyle = css(mix(stone, [0, 0, 0], 0.18)); g.fillRect(x, top - mh, mw, mh + 1); g.fillStyle = 'rgba(200,215,235,0.5)'; g.fillRect(x, top - mh, mw, 1); g.fillRect(x, top - mh, 0.8, mh);
      g.fillStyle = 'rgba(255,150,72,0.28)'; g.fillRect(x + mw - 1, top - mh, 1, mh);
    }
    g.fillStyle = 'rgba(200,215,235,0.32)'; g.fillRect(0, top, w, 0.9);
  }
  if (gate) {
    const gw = 21 * q.k, gh = q.h * 0.86, x = w / 2 - gw / 2, y = top + q.h - gh;
    if (!timber) for (const t of [x - 8 * q.k, x + gw]) { g.fillStyle = f; g.fillRect(t, top - 9 * q.k, 8 * q.k, q.h + 9 * q.k); g.fillStyle = 'rgba(200,215,235,0.4)'; g.fillRect(t, top - 9 * q.k, 8 * q.k, 1); g.fillRect(t, top - 9 * q.k, 0.9, q.h); g.fillStyle = 'rgba(5,6,9,0.6)'; g.fillRect(t + 7 * q.k, top - 9 * q.k, 1, q.h + 9 * q.k); }
    g.fillStyle = '#07080a'; g.fillRect(x, y, gw, gh);
    for (let i = 0; i < 5; i++) { g.fillStyle = ['#4a3422', '#3c2a1c'][i % 2]; g.fillRect(x + 1 + i * (gw - 2) / 5, y + 1.5, (gw - 2) / 5 - 0.7, gh); }
    g.fillStyle = 'rgba(150,160,172,0.55)'; g.fillRect(x + 1, y + gh * 0.25, gw - 2, 1.4); g.fillRect(x + 1, y + gh * 0.68, gw - 2, 1.4);
  }
  if (state === 1) {                                 // shaken: cracks and gaps
    g.strokeStyle = 'rgba(3,4,6,0.95)'; g.lineWidth = 1.3;
    for (let i = 0; i < 6; i++) { let x = w * (0.1 + 0.8 * r()), y = top - 2; g.beginPath(); g.moveTo(x, y); while (y < top + q.h * (0.5 + r() * 0.5)) { x += (r() - 0.5) * 8; y += 3 + r() * 4; g.lineTo(x, y); } g.stroke(); }
    for (let i = 0; i < 5; i++) { g.fillStyle = 'rgba(4,5,8,0.9)'; g.beginPath(); g.arc(w * r(), top + r() * q.h * 0.4, (1.5 + r() * 2.6) * q.k, 0, 7); g.fill(); }
  }
  return S;
}
