// The Ember Table on its canvas: the camera, the fingers, and the few things that move. What it shows comes from
// map/read.js, where things lie from map/geo.js, how they look from map/paint.js. It decides nothing: a tap is handed to
// the screen (js/ui/screens/map.js) as a command.
//
//   table.open(canvas, { onTap, onMove })   once. onTap({ army } | { place } | null); onMove(cam) when a gesture has ended
//   table.show(S, view)                     view: { sel, army, moves: [{ p, kind }] | null, to, pad: { top, bottom, panel } }
//   table.look(cam, still), table.cam       the camera { x, y, s }; look() glides there unless still is set
//   table.wake(on)                          off while another screen or a card covers the table
//   table.slide(id, from, to, done)         an army walks from one province to the next
import * as fx from './fx.js';
import { ANCHOR, placeAt, clampCam, clampS, minS, MAX_S } from './map/geo.js';
import { forgetTowns } from './map/town.js';
import { readMap, realmName } from './map/read.js';
import * as P from './map/paint.js';
import * as K from './map/pieces.js';
import { seasonPlate } from './map/season.js';

const url = name => new URL('../../img/' + name + '.webp', import.meta.url).href;
const MARGIN = 90;                                      // points kept painted beyond each edge of the screen
const art = { relief: null, fog: null, fogTile: null, grain: null };
const still = document.createElement('canvas'), glow = document.createElement('canvas');
let el = null, ctx = null, hooks = {}, W = 0, H = 0, dpr = 1, awake = false, off = null;
let cam = { x: 500, y: 520, s: 0.6 }, view = { pad: { top: 0, bottom: 0, panel: 0 } }, plan = null, stamp = '', seen = '', region = null, live = null, fog = null, lean = [0.4, 0.9];
let stale = true, dirty = true, since = 0, fogAge = 1e9, glide = null, walk = null, gut = { at: 4000, i: -1, t: 0 }, clock = 0, settleAt = 0;
let targets = null;

const load = name => new Promise(done => { const i = new Image(); i.decoding = 'async'; i.onload = () => done(i); i.onerror = () => done(null); i.src = url(name); });
function fetchArt() {
  const put = (k, i) => { art[k] = i; stale = dirty = true; };
  load('map-relief').then(i => put('relief', i)); load('map-grain').then(i => put('grain', i)); load('map-fog').then(i => { art.fogTile = i; put('fog', i); });
  if (document.fonts && document.fonts.load) Promise.all([document.fonts.load('12px Marcellus'), document.fonts.load('600 12px Literata')]).then(() => { K.forget(); stale = dirty = true; }, () => {});
}

// The middle of the clear part of the screen, in points. The camera's world point lies there.
const eye = () => [W / 2, view.pad.top + (H - view.pad.top - view.pad.bottom) / 2];
// how much of the screen is clear, and how much more of its foot a panel covers; the camera keeps to the stone within them
const clearH = () => Math.max(0, H - view.pad.top - view.pad.bottom), under = () => Math.max(0, view.pad.panel - view.pad.bottom);
const keep = c => clampCam(c, W || 390, clearH(), under());
const toScreen = (x, y) => { const e = eye(); return [(x - cam.x) * cam.s + e[0], (y - cam.y) * cam.s + e[1]]; };
const toWorld = (px, py) => { const e = eye(); return [(px - e[0]) / cam.s + cam.x, (py - e[1]) / cam.s + cam.y]; };

function size() {
  const w = el.clientWidth, h = el.clientHeight, d = Math.min(2, globalThis.devicePixelRatio || 1);
  if (!w || !h) return false;
  if (w !== W || h !== H || d !== dpr) { W = w; H = h; dpr = d; el.width = Math.round(w * d); el.height = Math.round(h * d); stale = dirty = true; cam = keep(cam); }
  return true;
}
function repaint() {
  const a = toWorld(-MARGIN, -MARGIN), w = W + 2 * MARGIN, h = H + 2 * MARGIN;
  region = { x: a[0], y: a[1], w, h, s: cam.s, dpr };
  for (const [c, k] of [[still, dpr], [glow, dpr / 2]]) { const cw = Math.round(w * k), ch = Math.round(h * k); if (c.width !== cw || c.height !== ch) { c.width = cw; c.height = ch; } }
  P.paintGlow(glow.getContext('2d'), region, plan);
  live = P.paintStill(still.getContext('2d', { alpha: false }), region, plan, art, Object.assign({}, view, { fog, hide: walk ? walk.id : null, high: document.documentElement.dataset.contrast === 'high' }), glow);
  targets = view.moves ? view.moves.map(m => ({ m, path: P.insetPath(m.p, Math.max(5, 5.4 / cam.s)) })) : null;
  stale = false; settleAt = 0;
}

// ---------------------------------------------------------------------------------------------
// One frame. Moving light at 24 a second, fog at 12, and nothing at all when nothing changes and motion is off.
function frame(dt) {
  if (!awake || !plan || !size()) return;
  clock += dt; since += dt; fogAge += dt;
  if (glide) stepGlide(dt);
  if (settleAt && clock >= settleAt) stale = dirty = true;
  const quiet = fx.calm();
  if (stale || dirty || glide || walk || (!quiet && since >= 41 && !(hooks.covered && hooks.covered()))) {
    if (stale || !region || uncovered()) repaint();
    draw(quiet);
    since = 0; dirty = false;
  }
}
// The kept picture is used, stretched, while fingers move; it is painted anew when it no longer reaches the edges.
function uncovered() {
  const f = cam.s / region.s;
  if (f > 1.7 || f < 0.62) return true;
  const [x, y] = toScreen(region.x, region.y);
  if (glide && glide.zoom) return false;
  return x > 1 || y > 1 || x + region.w * f < W - 1 || y + region.h * f < H - 1;
}
function draw(quiet) {
  const g = ctx, f = cam.s / region.s, [x, y] = toScreen(region.x, region.y), t = clock / 1000;
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  if (x > 0 || y > 0 || x + region.w * f < W || y + region.h * f < H) { g.fillStyle = '#05070a'; g.fillRect(0, 0, W, H); if (art.relief) stone(g); }
  g.imageSmoothingEnabled = f !== 1 || x % 1 !== 0 || y % 1 !== 0;
  g.drawImage(still, x, y, region.w * f, region.h * f);
  g.imageSmoothingEnabled = true;
  if (fog && art.fogTile) {
    if (fogAge >= 83 && !(quiet && fogAge < 1e8)) { P.drift(fog, art.fogTile, quiet ? 0 : t, lean); fogAge = 0; }
    const a = toScreen(P.FOG[0], P.FOG[1]);
    g.globalAlpha = view.moves || view.sel ? 0.42 : 0.80; g.drawImage(fog.pic, a[0], a[1], P.FOG[2] * cam.s, P.FOG[3] * cam.s); g.globalAlpha = 1;
  }
  // the fire: one slow breath, one quick one, and single coals that keep their own time
  const I = quiet ? 0.92 : 0.86 + 0.10 * Math.sin(t * 1.496) + 0.04 * Math.sin(t * 10.3), dim = view.moves ? 0.45 : view.sel ? 0.6 : 1;
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.34 * I * dim; g.drawImage(glow, x, y, region.w * f, region.h * f);
  const halo = K.halo(dpr), big = 26 + 30 * Math.min(1, cam.s);
  if (!quiet) {
    if (clock > gut.at) { gut.i = Math.floor(clock * 7.7) % Math.max(1, plan.coals.length); gut.t = clock; gut.at = clock + 6000 + (clock * 13.7) % 8000; }
    plan.coals.forEach((c, i) => {
      const [cx, cy] = toScreen(c.x, c.y);
      if (cx < -30 || cy < view.pad.top - 30 || cx > W + 30 || cy > H - view.pad.bottom + 30) return;
      let a = 0.42 + 0.30 * Math.sin(t * (1.1 + c.w) + c.f) + 0.16 * Math.sin(t * 7.1 * c.w + 2 * c.f);
      if (i === gut.i && clock - gut.t < 600) a *= clock - gut.t < 180 ? 0.1 : (clock - gut.t - 180) / 420;
      if (c.cold) a = Math.max(0, a - 0.38) * 1.5;
      if (a <= 0.02) return;
      const q = big * (0.72 + 0.5 * a) * c.w;
      g.globalAlpha = Math.min(1, a) * 0.62 * dim; g.drawImage(halo, cx - q / 2, cy - q / 2, q, q);
    });
  }
  const spot = o => { const [cx, cy] = toScreen(o.wx, o.wy); return [cx + o.dx * f, cy + o.dy * f]; };
  // chimneys
  if (!quiet && live.smoke.length) {
    const smoke = K.puff(dpr);
    g.globalCompositeOperation = 'source-over';
    for (const o of live.smoke) {
      const [cx, cy] = spot(o);
      if (cx < 0 || cy < view.pad.top || cx > W || cy > H - view.pad.bottom) continue;
      for (let i = 0; i < 2; i++) {
        const k = (t * 0.16 + o.f + i * 0.5) % 1, q = (4 + 13 * k) * o.k * f;
        g.globalAlpha = Math.sin(Math.PI * Math.min(1, k * 1.15)) * (o.cold ? 0.62 : 0.34); if (g.globalAlpha > 0.02 && k < 0.87) g.drawImage(smoke, cx + (5 * k + 1.6 * Math.sin(t * 0.9 + o.f * 9)) * o.k - q / 2, cy - 17 * k * o.k * f - q / 2, q, q);
      }
    }
    g.globalCompositeOperation = 'lighter';
  }
  for (const o of live.flames) {
    const [cx, cy] = spot(o), a = quiet ? 0.8 : 0.78 + 0.16 * Math.sin(t * 1.7 + o.f) + 0.08 * Math.sin(t * 9 + o.f), q = o.size * f * (o.mine ? 4.6 : 3.1);
    g.globalAlpha = Math.min(1, a) * (o.mine ? 0.95 : 0.55) * (view.moves || view.sel ? 0.55 : 1); g.drawImage(halo, cx - q / 2, cy - q / 2 - 1, q, q);
  }
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  const pulse = quiet ? 0.7 : 0.5 + 0.5 * Math.sin(t * 3.4);
  names(g, f);
  for (const o of live.angry) { const [cx, cy] = spot(o); ring(g, cx, cy, 11 + 4 * pulse, 1.6, 'rgba(238,129,121,' + (0.75 - 0.6 * pulse) + ')'); }
  for (const o of live.sieges) siege(g, spot(o), o, quiet ? 0 : t);
  for (const o of live.battles) battle(g, spot(o), pulse);
  for (const o of live.armies) if (view.army && o.a.id === String(view.army) && !walk) { const [cx, cy] = spot(o); chosenRing(g, cx, cy, o, f, pulse); }
  if (targets) orders(g, quiet ? 0 : t); else if (!view.sel) for (const [from, to] of plan.m.coming) coming(g, from, to, quiet ? 0 : t);
  if (walk) stepWalk(g);
}
// The names lie over everything, the mist too. One that the edge of the screen, a bar or a button would cut fades away
// before it is cut, so that no half of a word is ever left standing.
function names(g, f) {
  const low = H - Math.max(view.pad.bottom, view.pad.panel), over = view.pad.over || [];
  for (const o of live.names) {
    const p = toScreen(o.wx, o.wy), x = Math.round((p[0] + o.dx * f) * dpr) / dpr, y = Math.round((p[1] + o.dy * f) * dpr) / dpr, w = o.w * f / 2, h = o.h * f / 2;
    let out = Math.max(w - x, x + w - W, view.pad.top + h - y, y + h - low);
    for (const b of over) out = Math.max(out, Math.min(x + w - b[0], b[0] + b[2] - x + w, y + h - b[1], b[1] + b[3] - y + h));
    const a = (4 - out) / 10;
    if (a <= 0) continue;
    g.globalAlpha = Math.min(1, a);
    const put = (s, X) => g.drawImage(s, X - s.pw * f / 2, y - s.ph * f / 2, s.pw * f, s.ph * f);
    put(o.s, x + o.lead * f); if (o.arms) put(o.arms, x + o.at * f);
  }
  g.globalAlpha = 1;
}
// Behind the kept picture, while a pinch shows more than it holds
function stone(g) { const [px, py, pw, ph] = [-50, -50, 1100, 1500], a = toScreen(px, py); g.drawImage(seasonPlate(art.relief, plan.m.season), a[0], a[1], pw * cam.s, ph * cam.s); }
const ring = (g, x, y, r, w, color) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.lineWidth = w; g.strokeStyle = color; g.stroke(); };
// The army in hand: an ember line round its banner and its number, breathing
function chosenRing(g, x, y, o, f, pulse) {
  const w = Math.max(o.plate + 8, o.size * 1.12) * f, top = y - o.size * 0.82 * f, low = y + (o.size * 0.81 + 15) * f;
  for (const [grow, wide, a] of [[2.5, 6, 0.16 + 0.14 * pulse], [1, 2, 0.95 - 0.25 * pulse]]) {
    K.pill(g, x - w / 2 - grow, top - grow, w + 2 * grow, low - top + 2 * grow, 7); g.lineWidth = wide; g.strokeStyle = 'rgba(244,138,58,' + a + ')'; g.stroke();
  }
}
function siege(g, [x, y], o, t) {
  const mine = o.by === 'player', color = mine ? '#f48a3a' : '#ee6b5f';
  g.save(); g.translate(x, y); g.scale(1, 0.78);
  g.lineWidth = 8; g.strokeStyle = 'rgba(5,7,10,0.62)'; g.beginPath(); g.arc(0, 0, o.r, 0, 7); g.stroke();
  // stakes driven in all round, their points outward; the arc is how far the siege has come
  g.save(); g.rotate(t * 2 * Math.PI / 40);
  g.fillStyle = mine ? '#c98a55' : '#c77a70';
  for (let i = 0; i < 16; i++) { g.rotate(Math.PI / 8); g.beginPath(); g.moveTo(o.r - 3.4, -1.7); g.lineTo(o.r + 5, 0); g.lineTo(o.r - 3.4, 1.7); g.closePath(); g.fill(); }
  g.restore();
  g.lineCap = 'round'; g.lineWidth = 2.6; g.strokeStyle = color; g.beginPath(); g.arc(0, 0, o.r - 5, -Math.PI / 2, -Math.PI / 2 + o.done * 2 * Math.PI); g.stroke();
  g.restore();
}
function battle(g, [x, y], pulse) {
  ring(g, x, y, 15 + 7 * pulse, 2, 'rgba(238,107,95,' + (0.8 - 0.75 * pulse) + ')');
  g.beginPath(); g.arc(x, y, 14, 0, 7); g.fillStyle = 'rgba(10,13,18,0.94)'; g.fill(); g.lineWidth = 1.6; g.strokeStyle = '#ee6b5f'; g.stroke();
  K.stick(g, K.cast('battle', 17, '#f3dcd4', dpr), x, y);
}
// Where a selected army can go: a moving dashed edge. The one picked stands solid, with the road to it.
function orders(g, t) {
  const e = eye();
  g.save(); g.translate(e[0], e[1]); g.scale(cam.s, cam.s); g.translate(-cam.x, -cam.y); g.lineJoin = 'round';
  for (const { m, path } of targets) {
    const on = m.p === view.to, [color, broad] = m.kind === 'march' ? ['#ffd699', 'rgba(244,138,58,0.28)'] : m.kind === 'mist' ? ['#c6dcf0', 'rgba(157,187,212,0.30)'] : ['#ff9d86', 'rgba(238,90,70,0.30)'];
    g.setLineDash([]); g.lineWidth = 4 / cam.s; g.strokeStyle = 'rgba(5,7,10,0.6)'; g.stroke(path);
    if (on) { g.lineWidth = 7 / cam.s; g.strokeStyle = broad; g.stroke(path); }
    g.setLineDash(on ? [] : [8 / cam.s, 6 / cam.s]); g.lineDashOffset = -t * 20 / cam.s; g.lineWidth = (on ? 2.2 : 1.5) / cam.s; g.strokeStyle = color; g.stroke(path);
  }
  g.restore();
  const from = view.armyAt && ANCHOR[view.armyAt], to = view.to && ANCHOR[view.to];
  if (!from || !to || view.to === view.armyAt) return;
  const a = toScreen(from.at[0], from.at[1]), b = toScreen(to.at[0], to.at[1]), c = bow(a, b), L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(3, Math.floor(L / 9));
  for (let i = 2; i < n - 1; i++) { const q = curve(a, c, b, (i + (t * 1.6) % 1) / n); g.beginPath(); g.arc(q[0], q[1], 2.9, 0, 7); g.fillStyle = 'rgba(5,7,10,0.8)'; g.fill(); g.beginPath(); g.arc(q[0], q[1], 1.8, 0, 7); g.fillStyle = '#fdb162'; g.fill(); }
  const k = 1 - Math.min(0.4, 20 / L), p = curve(a, c, b, k), q = curve(a, c, b, k - 0.04), r = Math.atan2(p[1] - q[1], p[0] - q[0]);
  g.save(); g.translate(p[0], p[1]); g.rotate(r); g.beginPath(); g.moveTo(7, 0); g.lineTo(-5, 6); g.lineTo(-2, 0); g.lineTo(-5, -6); g.closePath(); g.lineJoin = 'round'; g.lineWidth = 3; g.strokeStyle = 'rgba(5,7,10,0.85)'; g.stroke(); g.fillStyle = '#ffd699'; g.fill(); g.restore();
}
// An enemy expected at one of your places: the road he will take, in red, already moving
function coming(g, from, to, t) {
  const a = toScreen(...ANCHOR[from].at), b = toScreen(...ANCHOR[to].at), L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  if (L < 40) return;
  const c = bow(a, b), n = Math.max(3, Math.round(L * 0.62 / 11)), lo = 0.24, hi = 1 - Math.min(0.34, 30 / L);
  g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const k = lo + (hi - lo) * ((i + (t * 0.9) % 1) / n), q = curve(a, c, b, k), z = curve(a, c, b, k + 0.02), r = Math.atan2(z[1] - q[1], z[0] - q[0]);
    g.globalAlpha = Math.min(1, (k - lo) * 9, (hi - k) * 12);
    if (g.globalAlpha < 0.03) continue;
    g.save(); g.translate(q[0], q[1]); g.rotate(r); g.beginPath(); g.moveTo(-3, -4.6); g.lineTo(2.4, 0); g.lineTo(-3, 4.6);
    g.lineWidth = 5; g.strokeStyle = 'rgba(5,7,10,0.8)'; g.stroke(); g.lineWidth = 2.2; g.strokeStyle = '#ee6b5f'; g.stroke(); g.restore();
  }
  g.restore();
}
const bow = (a, b) => [(a[0] + b[0]) / 2 + (b[1] - a[1]) * 0.12, (a[1] + b[1]) / 2 - (b[0] - a[0]) * 0.12];
const curve = (a, c, b, k) => [0, 1].map(i => (1 - k) * (1 - k) * a[i] + 2 * k * (1 - k) * c[i] + k * k * b[i]);
function stepWalk(g) {
  const k = Math.min(1, (performance.now() - walk.t) / walk.time), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(2 - 2 * k, 2) / 2;
  const a = toScreen(...ANCHOR[walk.from].at), b = toScreen(...ANCHOR[walk.to].at), p = curve(a, bow(a, b), b, e), s = cam.s < 0.5 ? 23 : cam.s <= 0.85 ? 27 : 32;
  P.drawArmy(g, walk.a, p[0], p[1] - s * 1.4 - 3 * Math.abs(Math.sin(k * 12)), s, dpr, plan.m.sigil);
  if (k >= 1) { const done = walk.done; walk = null; stale = dirty = true; if (done) done(); }
}

// ---------------------------------------------------------------------------------------------
// The camera moves
const easeOut = x => 1 - Math.pow(1 - x, 3);
function stepGlide(dt) {
  const G = glide;
  G.t += dt;
  if (G.v) {                                            // a flick: the speed dies away over 400 ms
    const k = Math.max(0, 1 - G.t / 400);
    cam = keep({ x: cam.x - G.v[0] * k * dt / cam.s, y: cam.y - G.v[1] * k * dt / cam.s, s: cam.s });
    if (k <= 0) rest();
    return;
  }
  const k = Math.min(1, G.t / G.time), e = easeOut(k), s = G.a.s * Math.pow(G.b.s / G.a.s, e);
  cam = { s, x: G.a.x + (G.b.x - G.a.x) * e, y: G.a.y + (G.b.y - G.a.y) * e };
  if (k >= 1) { cam = keep(G.b); rest(); }
}
function rest() { glide = null; settleAt = 0; if (!region || region.s !== cam.s || uncovered()) stale = true; dirty = true; if (hooks.onMove) hooks.onMove(cam); }

export const table = {
  get cam() { return cam; },
  get size() { return [W, H]; },
  look(c, now, time) {
    if (el) size();
    const b = keep(c);
    if (now || fx.calm() || !awake) { cam = b; glide = null; stale = dirty = true; if (hooks.onMove) hooks.onMove(cam); return; }
    glide = { a: Object.assign({}, cam), b, t: 0, time: time || 360, zoom: Math.abs(b.s - cam.s) > 0.001 };
  },
  // Moves just far enough that a world point is clear of the bars and the panel
  clearOf(x, y, now) {
    const [px, py] = toScreen(x, y), low = H - Math.max(view.pad.bottom, view.pad.panel) - 46, top = view.pad.top + Math.min(122, (low - view.pad.top) * 0.6), side = Math.min(76, W * 0.2);
    const dx = px < side ? px - side : px > W - side ? px - W + side : 0, dy = py < top ? py - top : py > low ? py - low : 0;
    if (dx || dy) table.look({ x: cam.x + dx / cam.s, y: cam.y + dy / cam.s, s: cam.s }, now, 280);
  },
  // Moves, and draws back if it must, just far enough that all of these world points lie clear: what can be reached is to be seen
  gather(pts) {
    const low = H - Math.max(view.pad.bottom, view.pad.panel) - 40, top = view.pad.top + Math.min(122, (low - view.pad.top) * 0.5), side = Math.min(64, W * 0.17), xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    if (!pts.length || low - top < 40) return;
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), s = Math.min(cam.s, Math.max(minS(W, clearH()), W < 350 ? 0.4 : 0.5, Math.min((W - 2 * side) / (x1 - x0 || 1), (low - top) / (y1 - y0 || 1)))), e = eye();
    const slip = (v0, v1, at, from, to, mid) => { const a = (v0 - at) * s + mid, b = (v1 - at) * s + mid; return b - a > to - from ? (a + b - from - to) / 2 / s : a < from ? (a - from) / s : b > to ? (b - to) / s : 0; };
    const dx = slip(x0, x1, cam.x, side, W - side, e[0]), dy = slip(y0, y1, cam.y, top, low, e[1]);
    if (dx || dy || s !== cam.s) table.look({ x: cam.x + dx, y: cam.y + dy, s }, false, 320);
  },
  open(canvas, h) {
    if (el === canvas) { hooks = h; return; }
    el = canvas; ctx = canvas.getContext('2d', { alpha: false }); hooks = h;
    fetchArt(); fingers();
    if (!off) off = fx.frame(frame);
  },
  show(S, v) {
    const old = view.pad;
    view = Object.assign({ pad: old }, v, { S });
    const m = readMap(S), mark = JSON.stringify([m.season, m.P, m.armies, m.falls, m.battles, m.coming, m.sigil]);
    if (mark !== stamp) {
      stamp = mark;
      const was = plan && plan.grey.join() + plan.m.falls.map(f => f.p + f.soon).join();
      plan = P.plan(m);
      if (was !== plan.grey.join() + m.falls.map(f => f.p + f.soon).join()) { fog = P.fogMasks(plan); fogAge = 1e9; }
      const c = plan.grey.reduce((q, id) => [q[0] + ANCHOR[id].at[0], q[1] + ANCHOR[id].at[1]], [0, 0]), n = plan.grey.length || 1, home = ANCHOR.cinderfell.at, L = Math.hypot(home[0] - c[0] / n, home[1] - c[1] / n) || 1;
      lean = [(home[0] - c[0] / n) / L, (home[1] - c[1] / n) / L];
    }
    // a page is laid again many times while nothing on the stone has changed; painting it all anew each time held a phone up for half a second
    const look = JSON.stringify([mark, view.sel, view.army, view.armyAt, view.to, view.moves && view.moves.map(x => [x.p, x.kind]), document.documentElement.dataset.contrast, m.P && Object.keys(m.P).map(p => realmName(S, m.P[p].owner))]);
    if (look !== seen) { seen = look; stale = true; }
    dirty = true;
    // a panel put away leaves the map where it was, unless that would show the dark beyond the stone
    if (W && awake && !glide && !held && under() < Math.max(0, old.panel - old.bottom)) { const c = keep(cam); if (Math.abs(c.y - cam.y) + Math.abs(c.x - cam.x) > 0.5) table.look(c, false, 240); }
  },
  wake(on) { if (on === awake) return; awake = on; if (on) { dirty = true; if (!off) off = fx.frame(frame); } else if (off) { off(); off = null; held = null; } },
  slide(id, from, to, done) {
    const a = plan && plan.m.armies.find(x => x.id === String(id));
    if (!a || fx.calm() || !ANCHOR[from] || !ANCHOR[to]) { if (done) done(); return; }
    walk = { id: String(id), a, from, to, t: performance.now(), time: 420, done }; stale = dirty = true;
  },
  refresh() { K.forget(); forgetTowns(); stale = dirty = true; },
  at: hit, toScreen, MAX_S,
  minS: () => minS(W, clearH()),
  get clear() { return clearH(); },
  // for the tests: where the names and banners of the last picture lie, [what, id, middle x, middle y, width, height]
  get boxes() { return live ? live.boxes : []; },
  // for the tests: how long the last picture took, and a way to paint one now
  measure() { const a = performance.now(); size(); repaint(); const b = performance.now(); draw(false); return { paint: b - a, frame: performance.now() - b }; },
};
function hit(px, py) {
  let best = null, d = 22;
  if (live) for (const o of live.armies) {
    const f = cam.s / region.s, [cx, cy] = toScreen(o.wx, o.wy), r = Math.hypot(cx + o.dx * f - px, cy + o.dy * f + 4 - py);
    if (r < d) { d = r; best = o.a.id; }
  }
  if (best) return { army: best };
  const [x, y] = toWorld(px, py), place = placeAt(x, y, 20 / cam.s);
  return place ? { place } : null;
}

// ---------------------------------------------------------------------------------------------
// Fingers. A touch that moves less than 8 points and lifts within 400 ms is a tap; anything else moves the camera.
let held = null;
function fingers() {
  const on = new Map(), spot = e => { const b = el.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  const two = () => { const [a, b] = Array.from(on.values()); return { d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2 }; };
  el.addEventListener('pointerdown', e => {
    if (!awake || e.button > 0) return;
    e.preventDefault();
    try { el.setPointerCapture(e.pointerId); } catch (x) { /* already lifted */ }
    glide = null;
    on.set(e.pointerId, spot(e));
    const p = spot(e);
    if (on.size === 1) held = { x: p[0], y: p[1], t: performance.now(), moved: false, v: [0, 0], at: performance.now(), last: p };
    else if (on.size === 2 && held) { held.moved = true; const q = two(); held.pinch = { d: q.d, s: cam.s, w: toWorld(q.x, q.y) }; }
  });
  el.addEventListener('pointermove', e => {
    if (!held || !on.has(e.pointerId)) return;
    const p = spot(e), now = performance.now();
    on.set(e.pointerId, p);
    if (on.size >= 2 && held.pinch) {
      const q = two(), eyeAt = eye();
      let s = held.pinch.s * q.d / held.pinch.d;
      const lo = minS(W, clearH());                               // it gives a tenth beyond either end, then holds
      if (s < lo) s = lo * Math.max(0.9, 1 - (1 - s / lo) * 0.35); else if (s > MAX_S) s = MAX_S * Math.min(1.1, 1 + (s / MAX_S - 1) * 0.35);
      cam = { s, x: held.pinch.w[0] - (q.x - eyeAt[0]) / s, y: held.pinch.w[1] - (q.y - eyeAt[1]) / s };
      dirty = true;
      return;
    }
    if (!held.moved && Math.hypot(p[0] - held.x, p[1] - held.y) < 8) return;
    if (!held.moved) { held.moved = true; held.last = p; held.at = now; return; }
    const dx = p[0] - held.last[0], dy = p[1] - held.last[1], dt = Math.max(1, now - held.at);
    held.v = [held.v[0] * 0.6 + 0.4 * dx / dt, held.v[1] * 0.6 + 0.4 * dy / dt];
    held.last = p; held.at = now;
    const c = keep({ x: cam.x - dx / cam.s, y: cam.y - dy / cam.s, s: cam.s });
    cam = { x: c.x, y: c.y, s: cam.s }; dirty = true;
  });
  const up = e => {
    if (!on.has(e.pointerId)) return;
    on.delete(e.pointerId);
    if (!held) return;
    if (held.pinch && on.size === 1) { const p = Array.from(on.values())[0]; held.pinch = null; held.last = p; held.at = performance.now(); held.v = [0, 0]; held.zoomed = true; return; }
    if (on.size) return;
    const h = held, now = performance.now();
    held = null;
    if (!h.moved) { if (e.type === 'pointerup' && now - h.t < 400 && hooks.onTap) hooks.onTap(hit(h.x, h.y), [h.x, h.y]); return; }
    const c = keep(cam);
    if (Math.abs(c.s - cam.s) > 0.001) { table.look(Object.assign(c, { s: clampS(cam.s, W, clearH()) }), false, 200); return; }
    if (now - h.at < 60 && Math.hypot(h.v[0], h.v[1]) > 0.12 && !fx.calm()) glide = { v: [Math.max(-2.4, Math.min(2.4, h.v[0])), Math.max(-2.4, Math.min(2.4, h.v[1]))], t: 0 };
    else { cam = c; rest(); }
  };
  el.addEventListener('pointerup', up);
  el.addEventListener('pointercancel', up);
  for (const n of ['touchstart', 'touchmove']) el.addEventListener(n, e => { if (e.cancelable) e.preventDefault(); }, { passive: false });
}
