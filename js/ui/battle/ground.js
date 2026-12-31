// The field itself: painted once for a battle and then only added to (the fallen, scorch, arrows left standing).
// One perspective is shared by everything: at(l, y, dx) turns a lane and a depth of the simulation into a place here.
//
// A baked picture can replace the painted ground: put img/field-<terrain>.webp in place and name the terrain in
// FIELD_ART. It is a list, not a guess, because asking for a file that is not there is an error in the console.
import { sheet, noise, dice, mix, shade, css, clamp, lerp, smooth, rgb } from './paint.js';
import { paintHall } from './hall.js';

export const FIELD_ART = ['plains', 'hills', 'forest', 'mountain', 'coast', 'marsh'];
const pictures = {};
export const picture = terrain => pictures[terrain] || null;      // the picture itself, once it has come
export function fetchPicture(terrain, then) {       // then: at once if it is here, else when it has come, or when it is clear that it will not
  if (FIELD_ART.indexOf(terrain) < 0 || pictures[terrain]) { then(); return; }
  const im = new Image(); let told = false; const tell = () => { if (!told) { told = true; then(); } };
  im.onload = () => { pictures[terrain] = im; tell(); }; im.onerror = tell; setTimeout(tell, 1500);
  im.src = new URL('../../../img/field-' + terrain + '.webp', import.meta.url).href;
}
// It was painted from straight above, so it goes down in strips, each as deep as the eye would see it. The picture is relief
// on an even grey: laid over the painted earth it makes every stone and furrow of it, and leaves colour and hour alone.
function layPicture(g, V, dpr, im, how) {
  const N = 60, iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, at = i => Math.round(V.y(112 - i * 126 / N) * dpr) / dpr;
  g.globalCompositeOperation = 'overlay'; g.globalAlpha = how;
  for (let i = 0; i < N; i++) { const a = at(i), b = at(i + 1); if (b > a) g.drawImage(im, 0, ih * i / N, iw, ih / N, 0, a, V.W, b - a); }
}
const GROUND = { plains: '#3d3b2c', hills: '#3a382d', forest: '#262e24', mountain: '#3c3e42', coast: '#423e33', marsh: '#2a322d' };

// ---------- the eye ----------
// The field is seen from a rise behind your own line: the far side is smaller, closer together and lost in haze. The
// middle, where the lines meet, is given more of the height than the ends, where men only wait.
//   k(y): how far away; size: one drawn pixel of an effect; man: one unit of a man (he is 27 tall)
// how: 'near' the last stand is seen from lower down, so that the streets have room and what comes, comes from far away;
// 'home' a wall of yours, with the first houses of the town behind it; 'far' a wall of theirs, where the fight is on the far side, is brought closer and the open ground before it is short.
// roof: so much of the top belongs to the page (a button lies there). The sky fills it, and the armies stand below, banners and all.
export function lens(W, H, how, roof) {
  const near = how === 'near', off = how === 'far', home = how === 'home', FAR = near ? 0.72 : off ? -0.34 : home ? 0.56 : 0.36, NEAR = near ? 0.42 : off ? 0.24 : home ? 0.34 : 0.3, SWELL = near || off || home ? 0 : 0.3;
  const sky = Math.round(Math.max(clamp(H * 0.115, 20, 56), roof || 0)), top = sky + (roof ? 34 * clamp((H - roof) / 250, 0.62, 1.2) : clamp(H * 0.05, 10, 24)), foot = H - clamp(H * 0.03, 5, 14), lane = W / 3;
  const size = clamp(Math.min((foot - top) / 290, W / 325), 0.6, 1.25), man = clamp(Math.min((foot - top) / (near ? 300 : 272), W / 286), 0.62, 1.6);
  const k = y => 1 - NEAR * clamp(y, -8, 112) / 100;
  const up = y => { const t = y / 100, p = (t - FAR * t * t / 2) / (1 - FAR / 2); return p - SWELL * Math.sin(2 * Math.PI * clamp(p, 0, 1)) / (2 * Math.PI); };
  const sy = y => foot - (foot - top) * up(y);
  const kx = y => 1.02 - 0.17 * y / 100;
  const table = []; for (let y = -14; y <= 114; y++) table.push(sy(y));
  const depth = s => { let a = 0, b = table.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (table[m] > s) a = m; else b = m; } return a - 14 + clamp((table[a] - s) / Math.max(1e-6, table[a] - table[b]), 0, 1); };       // sy, read backwards
  return { W, H, sky, top, foot, lane, size, man, k, y: sy, depth, x: (l, y, dx) => W / 2 + ((l - 1) * lane + (dx || 0)) * kx(y), at(l, y, dx) { return [this.x(l, y, dx), sy(y)]; } };
}

// ---------- the sky ----------
// The hour follows the weather and the kind of fight. [zenith, horizon, the light on it, how strong]
const HOUR = {
  dusk: ['#0b0f18', '#3a2320', '#e2742f', 0.62], storm: ['#0a0e14', '#26303a', '#8fa6bd', 0.26], pale: ['#1c232b', '#4a5259', '#b9c4cc', 0.3],
  cold: ['#0c121c', '#2f3b4c', '#a9c0dc', 0.42], blaze: ['#1a1013', '#5a3018', '#f0913a', 0.7], night: ['#05070c', '#141b28', '#6f8fb8', 0.3],
  hall: ['#0a0808', '#2c1c14', '#d98a48', 0.5],     // indoors, by candlelight
};
export const hourOf = (weather, kind, place) => (place === 'hall' ? 'hall' : kind === 'stand' ? 'night' : { rain: 'storm', fog: 'pale', snow: 'cold', heat: 'blaze' }[weather] || 'dusk');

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

// Age, laid over anything built: blotches and grain, so that stone and timber are of one stuff with the painted men.
let grain = null;
function age(S, how, from, to) {             // from, to: the rows that have anything on them, when that is not all of it
  if (!grain) {
    grain = document.createElement('canvas'); grain.width = grain.height = 160; const q = grain.getContext('2d'), im = q.createImageData(160, 160), n = noise(23), wrap = (f, x, y) => { const a = x / 160, b = y / 160; return lerp(lerp(f(x, y), f(x - 160, y), a), lerp(f(x, y - 160), f(x - 160, y - 160), a), b); };
    for (let y = 0; y < 160; y++) for (let x = 0; x < 160; x++) { const v = clamp(128 + (wrap((a, b) => n.fbm(a / 26 + 9, b / 17 + 9, 3), x, y) - 0.5) * 330 + (n(x * 0.9 + 300, y * 0.9 + 300) - 0.5) * 95, 0, 255), i = 4 * (y * 160 + x); im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; }
    q.putImageData(im, 0, 0);
  }
  const t = document.createElement('canvas'), q = t.getContext('2d'); const y0 = Math.max(0, Math.floor((from || 0) * S.k)), y1 = Math.min(S.c.height, to ? Math.ceil(to * S.k) : S.c.height); t.width = S.c.width; t.height = Math.max(1, y1 - y0);
  const sx = Math.round((S.x || 0) * S.k) % 160; q.save(); q.translate(-sx, 0); q.fillStyle = q.createPattern(grain, 'repeat'); q.fillRect(sx, 0, t.width, t.height); q.restore(); q.globalCompositeOperation = 'destination-in'; q.drawImage(S.c, 0, -y0);
  S.g.save(); S.g.setTransform(1, 0, 0, 1, 0, 0); S.g.globalCompositeOperation = 'overlay'; S.g.globalAlpha = how; S.g.drawImage(t, 0, y0); S.g.restore(); t.width = t.height = 1;
  return S;
}

// ---------- the ground ----------
// Painted at half size, pixel by pixel, then the grass and stones are drawn over it at full size. Each kind of ground is
// one or two large, quiet shapes the eye can name (furrows and a road, terraces, slabs, ripples and a tide line, pools),
// laid in the perspective of the field. The light comes from one side, the same that lights the men.
export const sideOf = hour => (hour === 'dusk' || hour === 'blaze' ? 1 : -1);
const roadAt = d => 0.10 * Math.sin(d / 27 + 0.9) + 0.02 * Math.sin(d / 7);              // the middle of the road, in widths of the field
function* paintEarth(V, o, n) {
  const w = Math.ceil(V.W / 2), h = Math.ceil((V.H - V.sky) / 2), c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d'), im = g.createImageData(w, h), D = im.data, base = o.hour === 'dusk' ? mix(GROUND[o.terrain], [58, 62, 74], 0.4) : rgb(GROUND[o.terrain]), H = HOUR[o.hour];
  const T = o.terrain, snow = o.weather === 'snow', wet = o.weather === 'rain' || T === 'marsh', L = sideOf(o.hour), key = mix(H[2], [255, 255, 255], 0.25), soil = mix(o.hour === 'dusk' ? [92, 80, 70] : [104, 82, 58], base, 0.25), sand = [128, 112, 84], white = [150, 168, 196], hc = mix(H[1], H[2], 0.2), bright = { night: 0.56, storm: 1.12, pale: 1.2, cold: 0.92 }[o.hour] || 0.96, sun = o.hour === 'dusk' ? 0.42 : o.hour === 'blaze' ? 0.6 : 1, TAU = Math.PI * 2;
  const wave = (x, sharp) => { const s = Math.sin(x); return sharp ? Math.sign(s) * Math.pow(Math.abs(s), 0.6) : s; };
  for (let j = 0; j < h; j++) {
    if (j % 24 === 23) yield 0;                         // a page has other things to do as well
    const d = V.depth(V.sky + j * 2), k = V.k(d), fz = d * 3.4, py = j / h, road = roadAt(d) * V.W, hz = Math.pow(clamp(1 - py * 1.25, 0, 1), 3) * 0.6;
    for (let i = 0; i < w; i++) {
      const X = (i * 2 - V.W / 2) / k, u = X / 30 + 40, v = fz / 30 + 40, big = n.fbm(u * 0.36, v * 0.36, 2), fine = n(u * 5.2, v * 7.4);
      let lum = 0.86 + (big - 0.5) * 0.34 + (fine - 0.5) * 0.12, R = base[0], G = base[1], B = base[2], bare = 0, pool = 0;
      const mixTo = (q, a) => { R += (q[0] - R) * a; G += (q[1] - G) * a; B += (q[2] - B) * a; };
      if (T === 'plains') {
        const off = Math.abs(X - road + (big - 0.5) * 16), field = X < road ? 0 : fz > 190 + (big - 0.5) * 30 ? 2 : 1;     // three fields, ploughed three ways
        const row = field === 0 ? wave((X + fz * 0.16) / 17 * TAU) : field === 1 ? wave((X * 0.1 + fz) / 15 * TAU) : wave((X - fz * 0.3) / 21 * TAU);
        lum += row * 0.105 * (1 - hz); if (field === 0) mixTo(soil, 0.5); else if (field === 1) mixTo([112, 104, 62], 0.3);
        bare = smooth((26 - off) / 7); if (bare > 0) { lum = lerp(lum, 1.12 - 0.26 * smooth(1 - Math.abs(Math.abs(X - road) - 10) / 4) + (fine - 0.5) * 0.1, bare); mixTo(soil, bare * 0.85); }
      } else if (T === 'hills') {
        const s = (X * 0.22 + fz + (big - 0.5) * 60) / 64, f = s - Math.floor(s);                                       // terraces: a lit lip and a shaded foot
        lum += f < 0.16 ? 0.26 * (1 - f / 0.16) : -0.16 * smooth((f - 0.6) / 0.4); if (f > 0.9) mixTo([60, 58, 54], 0.5); mixTo([92, 92, 58], 0.22);
      } else if (T === 'forest') {
        const path = Math.abs(X - road * 1.2 + (big - 0.5) * 30), ray = smooth((Math.sin((X * L * 0.8 + fz * 0.9) / 58 + 0.7) - 0.35) * 1.6);
        bare = smooth((30 - path) / 12); mixTo([96, 74, 48], bare * 0.6 + smooth((fine - 0.72) * 6) * 0.35); lum += ray * 0.34 + bare * 0.12;
      } else if (T === 'mountain') {
        const crack = Math.abs(n.fbm(u * 0.62 + 9, v * 0.8 + 5, 2) - 0.5), slab = Math.floor(n(u * 0.62 + 31, v * 0.8 + 11) * 4) / 4; lum += (slab - 0.4) * 0.26 - smooth((0.022 - crack) / 0.014) * 0.4 + smooth((crack - 0.026) / 0.01) * smooth((0.05 - crack) / 0.012) * 0.16; mixTo([104, 108, 116], 0.35);
      } else if (T === 'coast') {
        mixTo(sand, 0.62); lum += wave((fz + X * 0.12 + big * 40) / 13 * TAU) * 0.06; const tide = X - V.W * 0.40 + Math.sin(fz / 46) * 14 + big * 22; pool = smooth(tide / 9); lum -= smooth((tide + 34) / 30) * 0.2 * (1 - pool); if (tide > -6 && tide < 4) { lum = lerp(lum, 1.12, 0.7); mixTo([168, 172, 172], 0.26); }
      } else if (T === 'marsh') {
        pool = smooth((n.fbm(u * 0.5 + 11, v * 0.95 + 3, 2) - 0.56) * 18); mixTo([70, 78, 54], 0.4); lum += (1 - pool) * smooth((n.fbm(u * 0.5 + 11, v * 0.95 + 3, 2) - 0.5) * 16) * 0.14;
      }
      if (o.weather === 'rain' && pool < 0.1) pool = Math.max(pool, smooth((n.fbm(u * 0.9 + 11, v * 1.9 + 3, 2) - 0.7) * 16) * 0.5);
      const worn = T === 'mountain' || T === 'coast' ? 0 : smooth(1 - Math.abs(d - 50) / 26) * smooth((n.fbm(u * 0.8 + 70, v * 0.6 + 20, 2) - 0.42) * 4) * 0.4;                       // trodden earth where the lines will meet
      if (worn > 0) mixTo(soil, worn);
      if (snow) { const drift = n.fbm(u * 0.5 + 31 + v * 0.2, v * 1.1 + 8, 2), s = smooth((drift - 0.3) * 5) * (1 - Math.max(bare * 0.55, worn * 0.9)); mixTo(white, s * 0.86); lum = lerp(lum, 0.94 + wave((X * 0.18 + fz + drift * 90) / 40 * TAU) * 0.07 + (lum - 0.86) * 0.35, s); }
      const px = i / w, lit = clamp(1 - Math.hypot((px - (L > 0 ? 0.86 : 0.14)) * 0.8, (py - 0.2) * 0.62), 0, 1), fire = Math.pow(clamp(1 - Math.hypot((px - 0.6) * 0.8, (py - 1.1) * 1.4), 0, 1), 1.8);
      const a = lum * bright, q = 4 * (j * w + i), l1 = lit * (0.10 + H[3] * 0.30) * lum * sun, l2 = fire * 0.12 * lum;
      R *= a; G *= a; B *= a;
      if (pool > 0) { const gl = 0.16 + 0.34 * smooth(1 - py * 1.5) + (Math.sin(v * 16 + big * 9) > 0.82 ? 0.16 : 0), p0 = 14 + key[0] * gl * 0.55, p1 = 19 + key[1] * gl * 0.55, p2 = 26 + key[2] * gl * 0.6; R += (p0 - R) * pool * 0.9; G += (p1 - G) * pool * 0.9; B += (p2 - B) * pool * 0.9; }
      R += key[0] * l1 + 255 * l2; G += key[1] * l1 + 152 * l2; B += key[2] * l1 + 82 * l2;
      D[q] = lerp(R, hc[0], hz); D[q + 1] = lerp(G, hc[1], hz); D[q + 2] = lerp(B, hc[2], hz); D[q + 3] = 255;
    }
  }
  g.putImageData(im, 0, 0);
  return c;
}
function dress(g, V, o, n, r) {                    // grass, stones, reeds, trees: drawn far to near, and never many
  const T = o.terrain, base = rgb(GROUND[T]), snow = o.weather === 'snow', L = sideOf(o.hour), H = HOUR[o.hour], key = mix(H[2], [255, 255, 255], 0.35), count = Math.round({ plains: 190, hills: 170, forest: 170, mountain: 90, coast: 40, marsh: 210 }[T] * (picture(T) && T !== 'marsh' ? (snow ? 0.2 : 0.42) : 1) * V.W * V.H / 170000);
  const spots = Array.from({ length: count }, () => [r() * 118 - 10, r()]).sort((a, b) => b[0] - a[0]);
  g.lineCap = 'round'; g.lineJoin = 'round';
  for (const [y, u] of spots) {
    const s = V.k(y) * V.man, X = (u - 0.5) * V.W * 1.25, x = V.W / 2 + X * V.k(y), sy = V.y(y), far = clamp((y - 60) / 60, 0, 0.6);
    if (x < -6 || x > V.W + 6) continue;
    if (T === 'plains' && Math.abs(X - roadAt(y) * V.W) < 32) continue;
    if (T === 'coast' && X > V.W * 0.34) continue;
    if (T === 'mountain' || (T !== 'marsh' && r() < 0.16) || (T === 'coast' && r() < 0.6)) {
      const q = (2 + r() * r() * (T === 'mountain' ? 9 : 5)) * s, stone = mix(mix(base, [112, 114, 118], 0.34), H[1], far);
      g.fillStyle = 'rgba(4,5,8,0.42)'; g.beginPath(); g.ellipse(x - L * q * 0.7, sy + q * 0.3, q * 1.5, q * 0.5, 0, 0, 7); g.fill();
      g.fillStyle = css(shade(stone, 0.62)); g.beginPath(); g.moveTo(x - q, sy + q * 0.35); g.lineTo(x - q * 0.75, sy - q * 0.55); g.lineTo(x + q * 0.1, sy - q * 0.95); g.lineTo(x + q * 0.9, sy - q * 0.3); g.lineTo(x + q, sy + q * 0.4); g.fill();
      g.fillStyle = css(snow ? [168, 184, 206] : mix(stone, key, 0.22)); g.beginPath(); g.moveTo(x + L * q * 0.1, sy - q * 0.95); g.lineTo(x + L * q * 0.9, sy - q * 0.35); g.lineTo(x + L * q * 0.98, sy + q * 0.3); g.lineTo(x + L * q * 0.3, sy - q * 0.05); g.fill();
      continue;
    }
    const reed = T === 'marsh', tall = (reed ? 15 : 5.2) * (0.6 + r() * 0.8) * s, blades = reed ? 4 : 4, tone = mix(mix(base, snow ? [168, 176, 190] : reed ? [148, 140, 92] : [112, 106, 72], 0.45 + r() * 0.3), H[1], far);
    for (let b = 0; b < blades; b++) {
      const lean = (r() - 0.4) * tall * (reed ? 0.4 : 1), bx = x + (b - 1.5) * (reed ? 2.6 : 1.8) * s;
      g.strokeStyle = css(b % 2 ? mix(tone, key, 0.2) : shade(tone, 0.7), 0.75); g.lineWidth = (reed ? 1.1 : 0.95) * s;
      g.beginPath(); g.moveTo(bx, sy); g.quadraticCurveTo(bx + lean * 0.3, sy - tall * 0.7, bx + lean, sy - tall); g.stroke();
      if (reed && b === 1) { g.strokeStyle = css([92, 66, 44]); g.lineWidth = 2 * s; g.beginPath(); g.moveTo(bx + lean, sy - tall); g.lineTo(bx + lean * 1.1, sy - tall - 3.4 * s); g.stroke(); }
    }
  }
  if (T === 'forest') for (let i = 0; i < 17; i++) {   // firs at the two edges only, so no company is ever hidden
    const y = 106 - i * 6.6, left = i % 2 === 0, k = V.k(y) * V.man, sy = V.y(y) + r() * 6, h = (84 + r() * 46) * k, w = (19 + r() * 6) * k, x = left ? -w * (0.25 + r() * 0.35) : V.W + w * (0.25 + r() * 0.35), lit = left === (L > 0), deep = [13, 20, 18], leaf = mix([26, 38, 30], H[1], far0(y)), glow = mix(leaf, key, lit ? 0.3 : 0.1);
    g.fillStyle = 'rgba(3,5,8,0.4)'; g.beginPath(); g.ellipse(x, sy, w * 1.1, w * 0.3, 0, 0, 7); g.fill(); g.fillStyle = '#17130f'; g.fillRect(x - 2.4 * k, sy - h * 0.2, 4.8 * k, h * 0.2);
    for (let b = 0; b < 8; b++) {                    // boughs, one ragged skirt over another
      const q = b / 8, by = sy - h * (0.1 + q * 0.8), bw = w * (1 - q * 0.86), bh = h * 0.21, n = 9, skirt = dx => { g.beginPath(); g.moveTo(x + dx, by - bh); for (let j = 0; j <= n; j++) { const p = j / n * 2 - 1; g.lineTo(x + dx + p * bw * (0.9 + r() * 0.2), by - Math.abs(p) * bh * 0.1 + (j % 2 ? -bh * 0.18 : bh * 0.12 * r())); } g.closePath(); g.fill(); };
      g.fillStyle = css(shade(mix(deep, leaf, q), 0.9)); skirt(0);
      g.save(); g.beginPath(); g.rect(L > 0 ? x : x - bw * 1.3, by - bh, bw * 1.3, bh * 1.3); g.clip(); g.fillStyle = css(glow, 0.55); skirt(L * bw * 0.06); g.restore();
      if (snow) { g.strokeStyle = 'rgba(176,192,216,' + (lit ? 0.6 : 0.34) + ')'; g.lineWidth = 2.4 * k; g.lineCap = 'round'; g.beginPath(); for (const e of [-1, 1]) { g.moveTo(x + e * bw * 0.18, by - bh * 0.7); g.lineTo(x + e * bw * (0.5 + r() * 0.24), by - bh * 0.26); } g.stroke(); }
    }
  }
}
const far0 = y => clamp((y - 50) / 90, 0, 0.6);
// A town behind its wall. Yours lies at your feet: a street in every lane, and houses between the streets. Theirs is a row of
// roofs beyond the men on the wall. o: { far, snow, night, lit: [bool x 3] which lanes still have light }
// Painted a few houses at a time: a street is lost in the middle of a fight, and no frame may wait for it.
export function* paintTown(V, dpr, seed, o) {
  const S = sheet(V.W, V.H, dpr), g = S.g, r = dice(seed + 77), lit = o.lit || [true, true, true];
  const wall = o.night ? [30, 32, 41] : [66, 56, 48], beam = o.night ? [26, 26, 34] : [38, 30, 26], roofs = o.snow ? [[62, 74, 96], [112, 126, 150]] : o.night ? [[30, 34, 46], [44, 50, 66]] : [[50, 40, 36], [82, 62, 48]];
  const house = (x, y, w, h, on) => {
    const k = V.k(y) * V.man * (o.far ? 0.8 : 1), W = w * k, h1 = h * k, sy = V.y(y), roof = 15 * k, half = W / 2, tone = 0.86 + r() * 0.28;
    for (const q of [1.3, 1.15, 1]) { g.fillStyle = 'rgba(2,3,6,' + (o.night ? 0.24 : 0.12) + ')'; g.beginPath(); g.ellipse(x + 4 * k, sy + 1, half * q, 5 * k * q, 0, 0, 7); g.fill(); }
    g.fillStyle = css(shade(wall, tone)); g.fillRect(x - half, sy - h1, W, h1); g.fillStyle = 'rgba(4,6,12,0.45)'; g.fillRect(x + half * 0.2, sy - h1, half * 0.8, h1);
    g.fillStyle = css(beam); for (const q of [-0.5, 0, 0.5]) g.fillRect(x + q * W - 0.8 * k, sy - h1, 1.6 * k, h1); g.fillRect(x - half, sy - h1 * 0.52, W, 1.5 * k);
    g.fillStyle = css(shade(roofs[0], tone)); g.beginPath(); g.moveTo(x - half - 4 * k, sy - h1 + 2 * k); g.lineTo(x - half * 0.3, sy - h1 - roof); g.lineTo(x + half * 0.3, sy - h1 - roof); g.lineTo(x + half + 4 * k, sy - h1 + 2 * k); g.lineTo(x + half + 4 * k, sy - h1 + 5 * k); g.lineTo(x - half - 4 * k, sy - h1 + 5 * k); g.fill();
    g.fillStyle = css(shade(roofs[1], tone)); g.beginPath(); g.moveTo(x - half - 4 * k, sy - h1 + 2 * k); g.lineTo(x - half * 0.3, sy - h1 - roof); g.lineTo(x + half * 0.3, sy - h1 - roof); g.lineTo(x + half * 0.3, sy - h1 - roof + 2.4 * k); g.lineTo(x - half - 4 * k, sy - h1 + 5 * k); g.fill();
    if (r() < 0.6) { g.fillStyle = css(shade(wall, 0.7)); g.fillRect(x + half * 0.2, sy - h1 - roof - 5 * k, 4 * k, 7 * k); }
    const wx = x - half * 0.45, wy = sy - h1 * 0.84, ww = 5 * k, wh = 6 * k;
    if (on) { const f = g.createRadialGradient(wx + ww / 2, wy + wh / 2, 0, wx + ww / 2, wy + wh / 2, 26 * k); f.addColorStop(0, 'rgba(255,170,84,0.5)'); f.addColorStop(1, 'rgba(255,140,60,0)'); g.fillStyle = f; g.fillRect(wx - 26 * k, wy - 26 * k, 57 * k, 58 * k); }
    g.fillStyle = on ? '#ffc071' : '#0a0c12'; g.fillRect(wx, wy, ww, wh); g.fillStyle = css(beam); g.fillRect(wx + ww / 2 - 0.4 * k, wy, 0.8 * k, wh);
    g.fillStyle = '#0c0d13'; g.fillRect(x + half * 0.25, sy - h1 * 0.42, 6 * k, h1 * 0.42);
  };
  if (o.far) {
    const kx = V.W * (0.3 + 0.4 * r()), k = V.k(103) * V.man, y = V.y(103), w = 24 * k, h = Math.min(50 * k, V.y(103) - 8);                    // the keep, over all the roofs
    g.fillStyle = css(shade(wall, 0.72)); g.fillRect(kx - w / 2, y - h, w, h); g.fillStyle = 'rgba(4,6,12,0.4)'; g.fillRect(kx + w * 0.1, y - h, w * 0.4, h); g.fillStyle = css(shade(wall, 0.72)); for (let i = 0; i < 4; i++) g.fillRect(kx - w / 2 - 1 + i * w * 0.29, y - h - 4 * k, w * 0.17, 5 * k);
    g.fillStyle = '#ffc071'; g.fillRect(kx - 2 * k, y - h * 0.78, 2.4 * k, 5 * k);
    for (const [y0, n] of [[104, 9], [99, 7]]) for (let i = 0; i < n; i++) { house(V.W * ((i + 0.5) / n + (r() - 0.5) * 0.05), y0 + r() * 1.5, 26 + r() * 14, 16 + r() * 8, r() < 0.35); if (i % 4 === 3) yield 0; }
    yield 0; return age(S, 0.6, 0, V.y(98) + 4);
  }
  const W0 = o.level ? wallShape(V, 0, o.level) : null, near1 = W0 ? Math.min(19, V.depth(W0.base + 34 * W0.k)) : 21;                     // the first roofs come up to the foot of the wall and no higher
  for (const y of [near1, near1 - 9]) for (const l of [-0.5, 0.5, 1.5, 2.5]) { if (!o.night && y === near1 && l > 0 && l < 2) continue; const edge = l < 0 || l > 2, x = V.x(l, y) + (r() - 0.5) * 4, near = l < 0 ? [0] : l > 2 ? [2] : [l - 0.5, l + 0.5]; house(x, y + r() * 1.5, edge ? 44 : 26 + r() * 4, 22 + r() * 7, r() < (y === near1 ? 0.5 : 0.75) && near.some(q => lit[q])); yield 0; }
  for (const l of [0, 1, 2]) if (!lit[l]) { g.fillStyle = 'rgba(5,9,18,0.2)'; for (const h of [0.58, 0.52, 0.46]) { g.beginPath(); g.moveTo(V.x(l - h, -4), V.H); g.lineTo(V.x(l - h, 24), V.y(24)); g.lineTo(V.x(l + h, 24), V.y(24)); g.lineTo(V.x(l + h, -4), V.H); g.fill(); }
    const x = V.x(l, 14), w = V.lane * 0.62, f = g.createRadialGradient(x, V.y(13), 0, x, V.y(13), w); f.addColorStop(0, 'rgba(120,140,176,0.26)'); f.addColorStop(1, 'rgba(120,140,176,0)'); g.fillStyle = f; g.fillRect(x - w, V.y(30), w * 2, V.H); }
  yield 0; return age(S, 0.6, V.y(near1 + 1.5) - 60 * V.k(near1) * V.man);
}
// The second line, in a street or in the yard behind a gate: carts, doors and benches pulled across it. The men stand behind.
export function paintBarricade(V, lane, dpr, side, snow) {
  const y = side ? 82 : 18, k = V.k(y) * V.man, w = V.lane * 0.86, h = 30 * k, S = sheet(w, h + 8, dpr), g = S.g, r = dice(lane * 17 + 5), wood = [104, 82, 58];
  S.x = V.x(lane, y) - w / 2; S.y = V.y(y) - h; S.z = V.y(y); g.lineCap = 'round';
  g.fillStyle = 'rgba(2,3,6,0.6)'; g.beginPath(); g.ellipse(w / 2, h, w * 0.46, 5 * k, 0, 0, 7); g.fill();
  for (let i = 0; i < 17; i++) { const x = w * (0.1 + 0.8 * r()), yy = h - r() * 9 * k, l = (10 + r() * 13) * k, a = -0.9 + (r() - 0.5) * 2.4; for (const [d, c] of [[3.3 * k, 'rgba(7,8,11,0.6)'], [2.5 * k, css(shade(wood, 0.4 + r() * 0.5))]]) { g.strokeStyle = c; g.lineWidth = d; g.beginPath(); g.moveTo(x, yy); g.lineTo(x + Math.cos(a) * l, yy + Math.sin(a) * l * 0.8); g.stroke(); } }
  for (const x of [w * 0.24, w * 0.7]) { g.strokeStyle = 'rgba(7,8,11,0.6)'; g.lineWidth = 3 * k; g.beginPath(); g.arc(x, h - 8 * k, 7.4 * k, 0, 7); g.stroke(); g.strokeStyle = css(shade(wood, 0.75)); g.lineWidth = 1.9 * k; g.stroke(); g.lineWidth = 1 * k; for (let q = 0; q < 3; q++) { const a = q * 1.05 + 0.3; g.beginPath(); g.moveTo(x - Math.cos(a) * 7 * k, h - 8 * k - Math.sin(a) * 7 * k); g.lineTo(x + Math.cos(a) * 7 * k, h - 8 * k + Math.sin(a) * 7 * k); g.stroke(); } }
  if (snow) { g.strokeStyle = 'rgba(200,216,238,0.75)'; g.lineWidth = 1.6 * k; for (let i = 0; i < 6; i++) { const x = w * (0.14 + 0.13 * i); g.beginPath(); g.moveTo(x, h - (9 + r() * 7) * k); g.lineTo(x + 8 * k, h - (9 + r() * 7) * k); g.stroke(); } }
  return age(S, 0.7);
}

// The river behind them, and the bridge that all of this is about: far away under the hills, where the road ends.
function river(g, V, o) {
  const s = V.k(100) * V.man, top = V.sky + 2, foot = V.y(99), H = HOUR[o.hour], end = V.W / 2 + roadAt(100) * V.W * V.k(100), wave = (x, q) => Math.sin(x / 47 + q) * 1.5 + Math.sin(x / 17 + q * 3) * 0.7;
  g.save();
  g.beginPath(); g.moveTo(-4, top);
  for (let x = -4; x <= V.W + 6; x += 6) g.lineTo(x, top + 1 + wave(x, 0.4) * 0.5);
  for (let x = V.W + 6; x >= -4; x -= 6) g.lineTo(x, foot + wave(x, 2.1));
  g.closePath();
  const w = g.createLinearGradient(0, top, 0, foot); w.addColorStop(0, css(mix(H[1], [70, 78, 92], 0.35))); w.addColorStop(0.5, css(mix(H[1], [20, 27, 38], 0.62))); w.addColorStop(1, 'rgb(12,15,21)');
  g.fillStyle = w; g.fill(); g.clip();
  g.lineWidth = 0.7;                                 // what light there is lies on it in strokes
  for (let i = 0; i < 46; i++) { const x = ((i * 97.3) % 1000) / 1000 * V.W, y = top + 2 + ((i * 61.7) % 100) / 100 * (foot - top - 3), l = 5 + (i * 37) % 17; g.strokeStyle = css(mix(H[1], [255, 246, 226], 0.45), 0.1 + ((i * 13) % 10) / 45); g.beginPath(); g.moveTo(x, y); g.lineTo(x + l, y); g.stroke(); }
  g.restore();
  // three arches, seen from the side, and the toll house at the near end of it
  const L = 62 * s, x0 = end - L * 0.82, x1 = x0 + L, deck = top - 1.5 * s, base = foot + 1, stone = mix([104, 98, 90], H[1], 0.3), r = Math.min(L * 0.115, (base - deck) * 0.62);
  g.save();
  g.fillStyle = 'rgba(3,4,7,0.5)'; g.fillRect(x0 - 2, base - 1.4, L + 4, 2.2);
  const p = g.createLinearGradient(0, deck - 3 * s, 0, base); p.addColorStop(0, css(shade(stone, 1.12))); p.addColorStop(1, css(shade(stone, 0.5)));
  g.fillStyle = p; g.beginPath(); g.moveTo(x0, base); g.lineTo(x0, deck + 1.6 * s); g.quadraticCurveTo(x0 + L / 2, deck - 3.4 * s, x1, deck + 1.6 * s); g.lineTo(x1, base); g.closePath();
  for (const q of [0.2, 0.5, 0.8]) { const cx = x0 + L * q, R = r * (q === 0.5 ? 1.18 : 1); g.moveTo(cx + R, base); g.arc(cx, base, R, 0, Math.PI, true); g.closePath(); }
  g.fill('evenodd');
  g.strokeStyle = css(mix(stone, [255, 240, 214], 0.4), 0.7); g.lineWidth = Math.max(0.7, 0.8 * s); g.beginPath(); g.moveTo(x0, deck + 1.6 * s); g.quadraticCurveTo(x0 + L / 2, deck - 3.4 * s, x1, deck + 1.6 * s); g.stroke();
  const tw = 9 * s, th = 15 * s, tx = x0 - tw * 0.55, ty = deck + 2 * s;
  g.fillStyle = css(shade(stone, 0.72)); g.fillRect(tx, ty - th, tw, base - ty + th);
  g.fillStyle = 'rgba(4,5,8,0.35)'; g.fillRect(tx + tw * 0.62, ty - th, tw * 0.38, base - ty + th);
  g.fillStyle = css(shade(mix(stone, [70, 44, 34], 0.6), 0.6)); g.beginPath(); g.moveTo(tx - 1.6 * s, ty - th); g.lineTo(tx + tw / 2, ty - th - 6.5 * s); g.lineTo(tx + tw + 1.6 * s, ty - th); g.closePath(); g.fill();
  g.fillStyle = 'rgba(255,196,104,0.95)'; g.fillRect(tx + tw * 0.32, ty - th * 0.62, Math.max(1.2, 1.7 * s), Math.max(1.6, 2.4 * s));
  g.restore();
}
function* paintOpen(S, V, dpr, o, n, r) {
  const g = S.g; paintSky(g, V, o, n, r);
  yield 0;
  g.imageSmoothingQuality = 'high';
  const edge = V.sky - 1, art = picture(o.terrain), earth = yield* paintEarth(V, o, n);
  g.drawImage(earth, 0, edge, V.W, V.H - edge);
  if (art) { yield 0; g.save(); g.beginPath(); g.rect(0, edge, V.W, V.H); g.clip(); layPicture(g, V, dpr, art, o.weather === 'snow' ? (o.terrain === 'forest' ? 0.26 : 0.5) : 1); g.restore(); }
  yield 0;
  dress(g, V, o, n, r);
  if (o.place === 'bridge') river(g, V, o);
}
// o: { terrain, weather, kind, place, seed, grey }. A generator: it stops between strips so that a page can draw meanwhile.
export function* paintField(V, dpr, o) {
  const S = sheet(V.W, V.H, dpr), g = S.g, n = noise(o.seed || 7), r = dice((o.seed || 7) * 31 + 5), opt = Object.assign({ hour: hourOf(o.weather, o.kind, o.place) }, o);
  yield 0;
  if (o.place === 'hall') yield* paintHall(S, V, opt, n); else yield* paintOpen(S, V, dpr, opt, n, r);
  yield 0;
  // the corners go into the dark, as they do in any room with one fire in it
  const f = g.createRadialGradient(V.W * 0.52, V.H * 0.52, V.H * 0.3, V.W * 0.5, V.H * 0.55, V.H * 0.86);
  f.addColorStop(0, 'rgba(3,4,7,0)'); f.addColorStop(0.6, 'rgba(3,4,7,0.12)'); f.addColorStop(1, 'rgba(3,4,7,0.6)');
  g.fillStyle = f; g.fillRect(0, 0, V.W, V.H);
  return S;
}

// The weather lies on the ground, not on the men: they stand out against it, dark on pale. under: drawn beneath everybody.
// over: the little that lies in front of them, and the dark edge the bands below grow out of.
export function paintAir(V, o) {
  const H = HOUR[hourOf(o.weather, o.kind, o.place)], fog = o.weather === 'fog', hz = mix(H[1], H[2], fog ? 0.45 : 0.2);
  const U = sheet(V.W, V.H, 0.25), u = U.g, cast = { rain: 'rgba(60,84,116,0.10)', fog: 'rgba(176,192,210,0.13)', snow: 'rgba(140,164,198,0.05)', heat: 'rgba(140,80,24,0.06)' }[o.weather];
  if (cast) { u.fillStyle = cast; u.fillRect(0, V.sky * 0.6, V.W, V.H); }
  const stand = o.kind === 'stand';
  if (o.grey && !stand) { u.fillStyle = 'rgba(132,142,156,0.12)'; u.fillRect(0, 0, V.W, V.H); }
  let f = u.createLinearGradient(0, V.sky * 0.5, 0, V.y(fog || o.grey ? 34 : 66));
  f.addColorStop(0, css(hz, 0)); f.addColorStop(0.16, css(hz, fog ? 0.88 : stand ? 0.34 : o.grey ? 0.5 : 0.28)); f.addColorStop(fog ? 0.5 : 0.4, css(hz, fog ? 0.6 : stand ? 0.2 : o.grey ? 0.3 : 0.12)); f.addColorStop(1, css(hz, 0));
  u.fillStyle = f; u.fillRect(0, 0, V.W, V.H);
  {                                                  // where the ground ends nobody could say: the air has no edge
    const thick = o.place === 'hall' ? 0.14 : stand ? 0.62 : o.grey ? 0.7 : { fog: 0.85, snow: 0.6, rain: 0.6 }[o.weather] || 0.42;
    f = u.createLinearGradient(0, V.sky - 26, 0, V.sky + 40); f.addColorStop(0, css(hz, 0)); f.addColorStop(0.42, css(hz, thick)); f.addColorStop(1, css(hz, 0)); u.fillStyle = f; u.fillRect(0, V.sky - 26, V.W, 66);
  }
  const O = sheet(V.W, V.H, 0.25), g = O.g;
  f = g.createLinearGradient(0, V.sky * 0.6, 0, V.y(72)); f.addColorStop(0, css(hz, 0)); f.addColorStop(0.4, css(hz, fog ? 0.24 : 0.07)); f.addColorStop(1, css(hz, 0)); g.fillStyle = f; g.fillRect(0, 0, V.W, V.H);
  f = g.createLinearGradient(0, V.H - 18, 0, V.H); f.addColorStop(0, 'rgba(10,13,18,0)'); f.addColorStop(1, 'rgba(10,13,18,0.7)'); g.fillStyle = f; g.fillRect(0, V.H - 18, V.W, 18);
  if (stand) {                                       // the last night: what light there is lies by the wall, and the far side has none
    f = g.createLinearGradient(0, 0, 0, V.H); f.addColorStop(0, 'rgba(4,6,11,0.5)'); f.addColorStop(0.42, 'rgba(4,6,11,0.16)'); f.addColorStop(0.62, 'rgba(4,6,11,0)'); f.addColorStop(1, 'rgba(4,6,11,0.34)'); g.fillStyle = f; g.fillRect(0, 0, V.W, V.H);
  }
  return { under: U, over: O };
}

// ---------- walls ----------
// Where a wall stands and how high its walk is. side: whose it is. You see the face of theirs and the back of yours.
export function wallShape(V, side, level) {
  const y = side === 0 ? 28 : 72, k = V.k(y) * V.man, h = [0, 24, 32, 42][level] * k, base = V.y(y) + (side === 0 ? h * 0.72 : 6 * k);
  return { y, k, h, base, walk: base - h, lift: V.y(y) - (base - h) };
}
// One section of wall for a lane, whole, shaken or down; in the centre lane the gate between its two towers. Returns a sheet as
// wide as the lane. Down means a way in: the wall is still there on either side of it.
export function paintWall(V, side, level, lane, state, dpr, seed, snow) {
  const gate = lane === 1, q = wallShape(V, side, level), k = q.k, from = lane === 0 ? -2 : Math.round(V.x(lane - 0.5, q.y)), w = (lane === 2 ? V.W + 2 : Math.round(V.x(lane + 0.5, q.y))) - from, up = (gate ? 30 : 16) * k, pad = 10 * k, S = sheet(w + 2, q.h + up + pad, dpr), g = S.g, r = dice(seed + lane * 13);
  const timber = level === 1, stone = timber ? [84, 66, 46] : [92, 96, 104], top = up, foot = top + q.h, warm = side === 1;               // the light of your own fires is on their wall; yours you see from behind
  S.y = q.walk - up; S.x = from;
  const mass = (x0, y0, x1, y1) => {                // stonework, or stakes, with the light on it
    if (timber) {
      for (let x = x0; x < x1 - 1; x += 4.2 * k) {
        const t = y0 - (3 + r() * 2.5) * k, b = Math.min(4.2 * k, x1 - x), p = g.createLinearGradient(x, 0, x + b, 0); g.fillStyle = '#0a0a0c'; g.fillRect(x, t + 2, b, y1 - t - 2);
        p.addColorStop(0, '#7d6a52'); p.addColorStop(0.4, '#4c3a28'); p.addColorStop(1, '#5e3a20'); g.fillStyle = p; g.beginPath(); g.moveTo(x + 0.4, y1); g.lineTo(x + 0.4, t + 2 * k); g.lineTo(x + b / 2, t - 1.4 * k); g.lineTo(x + b - 0.4, t + 2 * k); g.lineTo(x + b - 0.4, y1); g.fill();
      }
      g.fillStyle = 'rgba(8,8,10,0.55)'; g.fillRect(x0, lerp(y0, y1, 0.3), x1 - x0, 1.6); g.fillRect(x0, lerp(y0, y1, 0.72), x1 - x0, 1.6);
      return;
    }
    const f = g.createLinearGradient(0, y0, 0, y1); f.addColorStop(0, css(mix(stone, [170, 190, 220], 0.16))); f.addColorStop(0.35, css(mix(stone, [0, 0, 0], 0.2))); f.addColorStop(1, css(mix(stone, warm ? [40, 20, 8] : [0, 0, 0], 0.55)));
    g.fillStyle = f; g.fillRect(x0, y0, x1 - x0, y1 - y0);
    for (let row = 0, y = y0 + 2; y < y1; y += 4.6 * k, row++) for (let x = x0 - (row % 2) * 4 * k; x < x1; x += 8.6 * k) {
      const a = Math.max(x, x0), b = Math.min(x + 8.6 * k, x1); if (b - a < 1) continue;
      g.fillStyle = css(r() < 0.5 ? [190, 205, 230] : [0, 0, 0], 0.03 + r() * 0.1); g.fillRect(a + 0.5, y + 0.5, b - a - 0.6, 3.9 * k); g.fillStyle = 'rgba(5,6,9,0.4)'; g.fillRect(a, y, 0.7, 4.6 * k); g.fillRect(a, y, b - a, 0.6);
    }
    const mw = 5.4 * k, mh = 5.5 * k;
    for (let x = x0; x < x1 - 2; x += mw * 1.75) {
      const b = Math.min(mw, x1 - x); g.fillStyle = css(mix(stone, [0, 0, 0], 0.18)); g.fillRect(x, y0 - mh, b, mh + 1); g.fillStyle = snow ? 'rgba(214,226,244,0.85)' : 'rgba(200,215,235,0.5)'; g.fillRect(x, y0 - mh, b, snow ? 1.8 : 1); g.fillRect(x, y0 - mh, 0.8, mh);
      g.fillStyle = 'rgba(255,150,72,0.28)'; g.fillRect(x + b - 1, y0 - mh, 1, mh);
    }
    g.fillStyle = 'rgba(200,215,235,0.32)'; g.fillRect(x0, y0, x1 - x0, 0.9);
  };
  mass(0, top, w + 1, foot);
  const gw = 30 * k, gh = Math.min(q.h * 0.9, 30 * k), tw = 11 * k, x0 = w / 2 - gw / 2, gy = foot - gh;
  if (gate) {
    for (const t of [x0 - tw, x0 + gw]) { g.fillStyle = 'rgba(3,4,7,0.5)'; g.fillRect(t + tw, top - 6 * k, 2.4 * k, q.h + 6 * k); mass(t, top - 13 * k, t + tw, foot + 2 * k); g.fillStyle = 'rgba(4,5,8,0.9)'; g.fillRect(t + tw / 2 - 0.8 * k, top - 4 * k, 1.6 * k, 6 * k); }
    const arch = () => { g.beginPath(); g.moveTo(x0, foot + 1); g.lineTo(x0, gy + 7 * k); g.quadraticCurveTo(x0 + gw / 2, gy - 6 * k, x0 + gw, gy + 7 * k); g.lineTo(x0 + gw, foot + 1); g.closePath(); };
    arch(); g.fillStyle = '#050608'; g.fill(); g.strokeStyle = css(mix(stone, [200, 205, 215], 0.2)); g.lineWidth = 2 * k; g.stroke();
    if (state < 2) {
      g.save(); arch(); g.clip();
      const n = 8, p = gw / n;
      for (let i = 0; i < n; i++) { g.fillStyle = css(shade(warm ? [112, 76, 46] : [70, 54, 42], 0.8 + r() * 0.4)); g.fillRect(x0 + i * p + 0.4, gy - 8 * k, p - 0.8, gh + 9 * k); }
      g.fillStyle = 'rgba(3,4,6,0.9)'; g.fillRect(w / 2 - 0.7, gy - 8 * k, 1.4, gh + 9 * k);
      for (const y of [0.24, 0.72]) { g.fillStyle = '#23262c'; g.fillRect(x0, gy + gh * y, gw, 2.6 * k); g.fillStyle = 'rgba(200,210,224,0.55)'; g.fillRect(x0, gy + gh * y, gw, 0.7); for (let i = 0; i < 8; i++) g.fillRect(x0 + (i + 0.4) * p, gy + gh * y + 1 * k, 1.1, 1.1); }
      if (!warm) { g.fillStyle = css(shade([104, 82, 58], 1.15)); g.fillRect(x0 - 2, gy + gh * 0.48, gw + 4, 3.6 * k); g.fillStyle = 'rgba(3,4,6,0.6)'; g.fillRect(x0 - 2, gy + gh * 0.48 + 3.6 * k, gw + 4, 1); }           // the bar, seen from inside
      if (state === 1) {                             // staved in: daylight, or firelight, through the planks
        for (const [px, py, s] of [[0.42, 0.52, 7], [0.63, 0.3, 4.4], [0.24, 0.7, 3.6]]) { const cx = x0 + gw * px, cy = gy + gh * py; g.beginPath(); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28, q1 = s * k * (0.45 + r() * 0.75); g.lineTo(cx + Math.cos(a) * q1 * 0.7, cy + Math.sin(a) * q1); } g.closePath(); g.fillStyle = warm ? '#ff9a3c' : '#0a1220'; g.fill(); g.strokeStyle = '#d2a878'; g.lineWidth = 0.9; g.stroke(); }
        g.strokeStyle = 'rgba(3,4,6,0.95)'; g.lineWidth = 1.5 * k; for (let i = 0; i < 3; i++) { let x = x0 + gw * (0.25 + 0.25 * i), y = gy; g.beginPath(); g.moveTo(x, y); while (y < foot) { x += (r() - 0.5) * 5 * k; y += (3 + r() * 4) * k; g.lineTo(x, y); } g.stroke(); }
      }
      g.restore();
    }
  }
  if (state === 1) {                                 // shaken: cracks and gaps
    g.strokeStyle = 'rgba(3,4,6,0.9)'; g.lineWidth = 1.3;
    for (let i = 0; i < 6; i++) { let x = w * (0.06 + 0.88 * r()), y = top - 2; if (gate && Math.abs(x - w / 2) < gw * 0.6) continue; g.beginPath(); g.moveTo(x, y); while (y < top + q.h * (0.5 + r() * 0.5)) { x += (r() - 0.5) * 8; y += 3 + r() * 4; g.lineTo(x, y); } g.stroke(); }
    g.save(); g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; for (let i = 0; i < 5; i++) { const x = w * r(); if (gate && Math.abs(x - w / 2) < gw) continue; g.beginPath(); g.moveTo(x - 6 * k, top - 9 * k); g.lineTo(x - 4 * k, top + r() * 2 * k); g.lineTo(x, top + (2 + r() * 5) * k); g.lineTo(x + 5 * k, top + r() * 2 * k); g.lineTo(x + 7 * k, top - 9 * k); g.fill(); } g.restore();
  }
  if (state === 2) {
    // a ragged way through, wide enough for a company; the stump of a tower is left on either hand of the gate
    const a = gate ? 0.2 : 0.17, b = 1 - a, n = 9, edge = [];
    for (let i = 0; i <= n; i++) edge.push([w * (a + 0.11 * (i / n) + (r() - 0.5) * 0.05), lerp(-2, foot - 2 * k, i / n)]);
    for (let i = n; i >= 0; i--) edge.push([w * (b - 0.11 * (i / n) + (r() - 0.5) * 0.05), lerp(gate ? top - 4 * k : -2, foot - 2 * k, i / n)]);
    g.save(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); for (const [x, y] of edge) g.lineTo(x, y); g.lineTo(w * b, -4); g.lineTo(w * a, -4); g.closePath(); g.fill(); g.restore();
    g.strokeStyle = 'rgba(210,214,222,0.35)'; g.lineWidth = 1.1; for (const half of [edge.slice(0, n + 1), edge.slice(n + 1)]) { g.beginPath(); for (const [x, y] of half) if (y > top - 8 * k) g.lineTo(x, y); g.stroke(); }
    const spill = g.createLinearGradient(0, foot - 6 * k, 0, foot + pad); spill.addColorStop(0, 'rgba(6,6,8,0.55)'); spill.addColorStop(1, 'rgba(6,6,8,0)'); g.fillStyle = spill; g.fillRect(w * (a + 0.08), foot - 6 * k, w * (b - a - 0.16), pad + 6 * k);
    for (let i = 0; i < (gate ? 34 : 54); i++) {     // what fell lies at the two sides, and low in the middle
      const side1 = r() < 0.5 ? -1 : 1, e = Math.pow(r(), gate ? 0.45 : 0.8), x = w * (0.5 + side1 * e * 0.36), s = (1.4 + r() * 4.4) * k * (0.5 + e * 0.7), y = foot + 4 * k - r() * r() * q.h * e * 0.5;
      g.fillStyle = css(mix(stone, [0, 0, 0], 0.3 + r() * 0.35)); g.beginPath(); g.moveTo(x - s, y); g.lineTo(x - s * 0.6, y - s * 0.8); g.lineTo(x + s * 0.5, y - s); g.lineTo(x + s, y - s * 0.1); g.fill(); g.fillStyle = css(mix(stone, [190, 205, 230], snow ? 0.7 : 0.25), 0.7); g.fillRect(x - s * 0.5, y - s * 0.9, s * 0.8, 0.8);
    }
    if (gate) for (const [x, y, rot, l] of [[0.33, foot - 8 * k, 1.15, 26], [0.6, foot + 4 * k, 0.12, 24]]) {       // one leaf hangs, the other lies where it fell
      g.save(); g.translate(w * x, y); g.rotate(rot); for (let i = 0; i < 4; i++) { const n1 = l * (0.7 + r() * 0.4) * k; g.fillStyle = css(shade([112, 78, 48], 0.65 + r() * 0.5)); g.fillRect(-n1 / 2, (i - 2) * 3 * k, n1, 2.7 * k); } g.fillStyle = '#1d2026'; g.fillRect(-l * 0.28 * k, -6.4 * k, 2.2 * k, 12.6 * k); g.fillRect(l * 0.18 * k, -6.4 * k, 2.2 * k, 12.6 * k); g.restore();
    }
  }
  if (gate) S.torch = [[S.x + x0 - tw / 2, q.walk - 14 * k], [S.x + x0 + gw + tw / 2, q.walk - 14 * k]].slice(0, state === 2 ? 0 : 2);
  // it is dark at the foot, and the light comes from one side as it does on the men
  g.save(); g.globalCompositeOperation = 'source-atop'; let q1 = g.createLinearGradient(0, top + q.h * 0.4, 0, foot + 3 * k); q1.addColorStop(0, 'rgba(5,5,8,0)'); q1.addColorStop(1, 'rgba(5,5,8,0.5)'); g.fillStyle = q1; g.fillRect(0, 0, S.w, foot + 3 * k); g.restore();
  return age(S, timber ? 0.7 : 0.85);
}
