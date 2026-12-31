// Painting the table into its two kept pictures. "still" is everything that does not move: the stone, the burning channel,
// the pieces, the names. "glow" is the channel's light at half size, which map.js lays over it a little brighter or
// dimmer from moment to moment. Both cover a patch of the world, the region, somewhat larger than the screen.
import { LINES, OUTLINE, PLATE } from '../mapdata.js';
import { PLACES, RINGS, WALL_RINGS, ROUND, ANCHOR, along, edges, wallHolder, band, placeAt, crossing } from './geo.js';
import { realmName } from './read.js';
import { token } from '../fx.js';
import { seasonPlate } from './season.js';
import { town, fields } from './town.js';
import * as K from './pieces.js';

// ---------------------------------------------------------------------------------------------
// Paths in world units. Lines are drawn through the middles of their pieces, so they stay round when the player looks close.
function trail(p, pts, back) {
  const n = pts.length / 2, at = i => { const k = back ? n - 1 - i : i; return [pts[2 * k], pts[2 * k + 1]]; };
  for (let i = 1; i < n - 1; i++) { const a = at(i), b = at(i + 1), last = i === n - 2; p.quadraticCurveTo(a[0], a[1], last ? b[0] : (a[0] + b[0]) / 2, last ? b[1] : (a[1] + b[1]) / 2); }
  if (n === 2) { const b = at(1); p.lineTo(b[0], b[1]); }
}
export function linesPath(list) {
  const p = new Path2D();
  for (const l of list) { p.moveTo(l.pts[0], l.pts[1]); trail(p, l.pts, false); }
  return p;
}
const places = {};
export function placePath(id) {
  if (!places[id]) {
    const p = places[id] = new Path2D();
    for (const loop of OUTLINE[id]) {
      loop.forEach((c, i) => { const pts = LINES[Math.abs(c) - 1][2], n = pts.length; if (!i) { if (c > 0) p.moveTo(pts[0], pts[1]); else p.moveTo(pts[n - 2], pts[n - 1]); } trail(p, pts, c < 0); });
      p.closePath();
    }
  }
  return places[id];
}
export function manyPath(ids) { const p = new Path2D(); for (const id of ids) p.addPath(placePath(id)); return p; }
// A province's outline drawn d units inside itself
export function insetPath(id, d) {
  const p = new Path2D();
  for (const r of RINGS[id]) {
    const n = r.length / 2, q = [];
    let area = 0;
    for (let i = 0; i < n; i++) { const j = (i + 1) % n; area += r[2 * i] * r[2 * j + 1] - r[2 * j] * r[2 * i + 1]; }
    const side = area > 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const a = (i + n - 2) % n, b = (i + 2) % n, dx = r[2 * b] - r[2 * a], dy = r[2 * b + 1] - r[2 * a + 1], L = Math.hypot(dx, dy) || 1;
      q.push([r[2 * i] - side * dy / L * d, r[2 * i + 1] + side * dx / L * d]);
    }
    q.forEach((a, i) => { const b = q[(i + 1) % n], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (!i) { const z = q[n - 1]; p.moveTo((z[0] + a[0]) / 2, (z[1] + a[1]) / 2); } p.quadraticCurveTo(a[0], a[1], m[0], m[1]); });
    p.closePath();
  }
  return p;
}

// ---------------------------------------------------------------------------------------------
// What a new state of the realm means for the lines. Worked out once per change, not per picture.
export function plan(m) {
  const E = edges(m.owner), of = {};
  for (const id of PLACES) (of[m.P[id].owner] = of[m.P[id].owner] || []).push(id);
  const grey = of.grey || [], own = new Path2D(), burn = E.fire.concat(E.cold);
  if (m.mine.length) own.addPath(manyPath(m.mine));
  for (const w of Object.keys(ROUND)) if (wallHolder(w, m.owner) === 'player') for (const r of WALL_RINGS[w]) { for (let i = 0; i < r.length; i += 2) if (i) own.lineTo(r[i], r[i + 1]); else own.moveTo(r[0], r[1]); own.closePath(); }
  // breathing points: a coal every so often along the edge, each with its own time
  const coals = [];
  E.fire.forEach(l => along(l.pts, 46).forEach(([x, y], i) => coals.push({ x, y, f: (l.i * 7.13 + i * 2.71) % 6.28, w: 0.7 + ((l.i * 31 + i * 17) % 10) / 16, cold: false })));
  E.cold.forEach(l => along(l.pts, 38).forEach(([x, y], i) => coals.push({ x, y, f: (l.i * 5.13 + i * 3.71) % 6.28, w: 0.8, cold: true })));
  return { m, E, of, grey, own, fire: linesPath(E.fire), cold: linesPath(E.cold), burn: linesPath(burn), metal: linesPath(E.metal), coals,
    greyPath: grey.length ? manyPath(grey) : null };
}

// ---------------------------------------------------------------------------------------------
// The Grey: a small picture of the whole table, four units to a pixel, because fog has no edges worth more.
const FS = 0.25, FX = PLATE[0], FY = PLATE[1], FW = Math.ceil(PLATE[2] * FS), FH = Math.ceil(PLATE[3] * FS);
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function soften(src, by) {                             // a blur without filters: shrink, then let the phone smooth it back
  const s = canvas(Math.ceil(FW / by), Math.ceil(FH / by)), out = canvas(FW, FH), a = s.getContext('2d'), b = out.getContext('2d');
  a.imageSmoothingQuality = 'high'; a.drawImage(src, 0, 0, s.width, s.height);
  b.imageSmoothingQuality = 'high';
  b.drawImage(s, 0, 0, FW, FH); b.globalAlpha = 0.4; b.drawImage(s, -by / 2, -by / 2, FW, FH); b.drawImage(s, by / 2, by / 2, FW, FH);
  return out;
}
export function fogMasks(pl) {
  if (!pl.greyPath) return null;
  const draw = (grow, extra) => {
    const c = canvas(FW, FH), g = c.getContext('2d');
    g.setTransform(FS, 0, 0, FS, -FX * FS, -FY * FS);
    g.fillStyle = g.strokeStyle = '#fff'; g.lineJoin = g.lineCap = 'round';
    g.fill(pl.greyPath);
    if (grow) { g.lineWidth = grow * 2; g.stroke(pl.greyPath); }
    if (extra) {                                       // it leans over the border it is about to cross, further with every step
      const wide = {};
      for (const id of PLACES) if (pl.m.P[id].mist) wide[id] = [0, 26, 46, 78, 116][pl.m.P[id].mist];
      for (const f of pl.m.falls) wide[f.p] = Math.max(wide[f.p] || 0, f.soon <= 1 ? 116 : f.soon === 2 ? 78 : 46);
      const dead = id => !!pl.m.P[id] && pl.m.P[id].owner === 'grey', rim = pl.E.cold.concat(pl.E.metal);
      for (const id of Object.keys(wide)) { g.lineWidth = wide[id]; g.stroke(linesPath(rim.filter(l => (l.a === id && dead(l.b)) || (l.b === id && dead(l.a))))); }
    }
    return c;
  };
  return { body: soften(draw(3, true), 5), edge: soften(draw(20, true), 9), pic: canvas(FW, FH) };
}
// One picture of the drifting part. t in seconds; the drift leans toward the player's seat.
export function drift(f, tile, t, lean) {
  const g = f.pic.getContext('2d');
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  g.clearRect(0, 0, FW, FH);
  if (!tile) return f.pic;
  const lay = (k, v, a) => {
    const w = 256 * k, x = ((lean[0] * v * t) % w + w) % w, y = ((lean[1] * v * t) % w + w) % w;
    g.globalAlpha = a;
    for (let i = x - w; i < FW; i += w) for (let j = y - w; j < FH; j += w) g.drawImage(tile, i, j, w + 0.5, w + 0.5);
  };
  lay(0.62, 1.5, 0.85); lay(0.36, 2.6, 0.55);
  g.globalAlpha = 1; g.globalCompositeOperation = 'destination-in'; g.drawImage(f.edge, 0, 0);
  return f.pic;
}
export const FOG = [FX, FY, FW / FS, FH / FS];

// ---------------------------------------------------------------------------------------------
// r: the region { x, y, w, h (points), s, dpr }. Points inside it: (world - corner) * s.
const world = (g, r, k) => g.setTransform(k * r.s, 0, 0, k * r.s, -r.x * r.s * k, -r.y * r.s * k);
const screen = (g, k) => g.setTransform(k, 0, 0, k, 0, 0);

export function paintGlow(g, r, pl) {
  const k = r.dpr / 2, px = w => w / r.s, big = Math.max(0.8, Math.min(1.5, 0.55 + r.s * 0.72));
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, g.canvas.width, g.canvas.height);
  if (!pl.m.mine.length) return;
  world(g, r, k); g.lineJoin = g.lineCap = 'round'; g.globalCompositeOperation = 'lighter';
  const wide = [[74, 0.022], [56, 0.026], [42, 0.034], [30, 0.045], [21, 0.062], [14, 0.09], [9, 0.14], [5.5, 0.20]];
  for (const [w, a] of wide) { g.strokeStyle = 'rgba(226,92,28,' + a + ')'; g.lineWidth = px(w * big); g.stroke(pl.fire); }
  g.strokeStyle = 'rgba(255,170,90,0.30)'; g.lineWidth = px(3 * big); g.stroke(pl.fire);
  for (const [w, a] of [[20, 0.035], [11, 0.07], [5, 0.14]]) { g.strokeStyle = 'rgba(200,84,34,' + a + ')'; g.lineWidth = px(w * big); g.stroke(pl.cold); }   // the fire is struggling there
}

const COALS = [[7, 4, 13, 3, 5, 6, 17, 5, 9, 3, 4, 7], [4, 9, 6, 5, 12, 8, 3, 6, 9, 11], [3, 14, 7, 9, 2, 17, 5, 12, 4, 21]];
function channel(g, r, pl, high) {
  const px = w => w / r.s, big = Math.max(0.85, Math.min(1.5, 0.62 + r.s * 0.62)), run = (path, w, color, dash, off) => {
    g.lineWidth = px(w * big); g.strokeStyle = color; g.setLineDash(dash ? dash.map(d => px(d * big)) : []); g.lineDashOffset = px((off || 0) * big); g.stroke(path);
  };
  g.lineJoin = g.lineCap = 'round';
  // everyone else: the cut in the stone, with a cold glint on the wall that faces the lamp
  run(pl.metal, 4.6, high ? 'rgba(5,7,10,1)' : 'rgba(5,7,10,0.78)');
  g.save(); g.translate(px(0.7), px(0.7)); run(pl.metal, 1.1, high ? 'rgba(190,205,228,0.75)' : 'rgba(176,190,212,0.40)'); g.restore();
  // yours: soot, a bed, and coals of every heat lying in it
  run(pl.burn, 15, 'rgba(12,5,2,0.30)'); run(pl.burn, 9.5, 'rgba(9,4,2,0.55)'); run(pl.burn, 6.6, 'rgba(6,3,2,0.96)');
  g.lineCap = 'butt';
  run(pl.fire, 4.6, '#6d1f0b'); run(pl.fire, 4.2, '#a83612', COALS[0], 3); run(pl.fire, 3.4, '#e2601f', COALS[1], 0);
  run(pl.fire, 2.5, '#f48a3a', COALS[0], 8); run(pl.fire, 1.7, '#fdb162', COALS[1], 14); run(pl.fire, 1.2, '#ffe0b0', COALS[2], 5);
  run(pl.fire, 4.4, 'rgba(60,14,4,0.50)', [0.8, 11, 0.6, 23, 1.0, 9, 0.6, 17, 0.9, 31], 2);      // the gaps between them
  run(pl.fire, 0.7, 'rgba(255,214,153,0.5)');
  run(pl.cold, 4, '#3c1409'); run(pl.cold, 3, '#7a240c', COALS[1], 2); run(pl.cold, 2, '#c4501c', COALS[2], 4); run(pl.cold, 1, 'rgba(253,177,98,0.7)', [5, 26, 3, 17], 0);
  g.setLineDash([]);
}

// Land close to revolt: a dull red heat gathered along its edges, the stone still showing through the middle
function angry(g, id) {
  const [x, y, w] = ANCHOR[id].mid, q = g.createRadialGradient(x, y, w * 0.25, x, y, w * 1.75);
  q.addColorStop(0, 'rgb(236,208,198)'); q.addColorStop(0.55, 'rgb(214,140,124)'); q.addColorStop(1, 'rgb(186,70,56)');
  g.globalCompositeOperation = 'multiply'; g.fillStyle = q; g.fill(placePath(id)); g.globalCompositeOperation = 'source-over';
}

export function paintStill(g, r, pl, art, view, glow) {
  const { m } = pl, k = r.dpr, b = band(r.s), high = view.high, W = r.w, H = r.h, X = x => (x - r.x) * r.s, Y = y => (y - r.y) * r.s;
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  g.fillStyle = token('--void'); g.fillRect(0, 0, g.canvas.width, g.canvas.height);
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  world(g, r, k);
  if (art.relief) g.drawImage(seasonPlate(art.relief, m.season), PLATE[0], PLATE[1], PLATE[2], PLATE[3]);
  if (art.grain && r.s > 0.6) {                        // the tooth of the stone, for the close view
    screen(g, k); g.globalCompositeOperation = 'overlay'; g.globalAlpha = Math.min(0.42, (r.s - 0.6) * 1.05);
    const t = 128, ox = -((X(0) % t) + t) % t, oy = -((Y(0) % t) + t) % t;
    for (let x = -ox - t; x < W; x += t) for (let y = -oy - t; y < H; y += t) g.drawImage(art.grain, x, y, t, t);
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; world(g, r, k);
  }
  // what is not yours lies a little further from the light
  const others = PLACES.filter(id => m.P[id].owner !== 'player' && m.P[id].owner !== 'grey');
  g.fillStyle = high ? 'rgba(5,7,10,0.10)' : 'rgba(5,7,11,0.30)'; g.fill(manyPath(others));
  if (m.mine.length) { g.globalCompositeOperation = 'overlay'; g.fillStyle = 'rgba(255,190,120,0.13)'; g.fill(pl.own); g.globalCompositeOperation = 'source-over'; }
  for (const id of m.mine) if (m.P[id].unrest >= 75) { angry(g, id); }
  // the fire lights the stone it runs through: the relief shows brighter there, not a wash of orange
  screen(g, k); g.globalCompositeOperation = 'color-dodge'; g.globalAlpha = high ? 0.5 : 0.95; g.drawImage(glow, 0, 0, W, H);
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; world(g, r, k);
  channel(g, r, pl, high);
  if (art.fog && view.fog) {
    g.globalAlpha = 0.97; g.drawImage(lead(view.fog, art.fogTile), FOG[0], FOG[1], FOG[2], FOG[3]); g.globalAlpha = 1;
  }
  threats(g, r, pl);
  // the choice in hand: what can be reached, or the one province looked at
  const lit = view.moves ? view.moves.map(x => x.p).concat(view.armyAt) : view.sel ? [view.sel] : null;
  if (lit) {
    const p = new Path2D(); p.rect(r.x - 9, r.y - 9, W / r.s + 18, H / r.s + 18); p.addPath(manyPath(lit));
    g.fillStyle = view.moves ? 'rgba(4,6,9,0.56)' : 'rgba(4,6,9,0.42)'; g.fill(p, 'evenodd');
    if (view.moves) for (const x of view.moves) { g.fillStyle = x.kind === 'march' ? 'rgba(255,200,130,0.07)' : x.kind === 'mist' ? 'rgba(170,200,230,0.08)' : 'rgba(238,110,90,0.10)'; g.fill(placePath(x.p)); }
  }
  if (view.sel && !view.moves) {
    const p = insetPath(view.sel, Math.max(5, 5.4 / r.s));
    g.lineJoin = 'round'; g.lineWidth = 4 / r.s; g.strokeStyle = 'rgba(5,7,10,0.55)'; g.stroke(p); g.lineWidth = 1.5 / r.s; g.strokeStyle = 'rgba(236,229,216,0.92)'; g.stroke(p);
  }
  screen(g, k);
  return pieces(g, r, pl, view, b, X, Y);
}
let leadOf = null, leadPic = null;
function lead(f, tile) {                               // the still body of the fog: lead, with the faintest folds in it
  if (leadOf === f && leadPic.tiled === !!tile) return leadPic;
  leadOf = f; leadPic = canvas(FW, FH); leadPic.tiled = !!tile;
  const g = leadPic.getContext('2d'), l = g.createLinearGradient(0, 0, FW, FH);
  l.addColorStop(0, '#46484c'); l.addColorStop(0.5, '#34363a'); l.addColorStop(1, '#27292d');
  g.fillStyle = l; g.fillRect(0, 0, FW, FH);
  if (tile) { g.globalAlpha = 0.42; for (let x = 0; x < FW; x += 256) for (let y = 0; y < FH; y += 256) g.drawImage(tile, x, y, 256, 256); g.globalAlpha = 1; }
  g.globalCompositeOperation = 'destination-in'; g.drawImage(f.body, 0, 0);
  return leadPic;
}
// Small red teeth along a border that an enemy army stands behind, pointing in
function threats(g, r, pl) {
  if (r.s < 0.36) return;
  const px = 1 / r.s, burn = pl.E.fire;                // where the fog stands, the fog is warning enough
  g.lineJoin = 'miter'; g.lineCap = 'butt';
  for (const id of pl.m.mine) for (const from of pl.m.P[id].threats) {
    for (const l of burn.filter(e => (e.a === id && e.b === from) || (e.b === id && e.a === from))) for (const [x, y, nx, ny] of along(l.pts, 30 * px)) {
      const ix = nx * l.inner, iy = ny * l.inner, tx = -iy, ty = ix, at = (d, side) => [x + ix * d * px + tx * side * px, y + iy * d * px + ty * side * px];
      for (const [w, c] of [[4.4, 'rgba(5,7,10,0.8)'], [2, '#ee6b5f']]) { g.beginPath(); g.moveTo(...at(7.5, -5)); g.lineTo(...at(13, 0)); g.lineTo(...at(7.5, 5)); g.lineWidth = w * px; g.strokeStyle = c; g.stroke(); }
    }
  }
}

// ---------------------------------------------------------------------------------------------
// Pieces and names. Returns what the frame loop animates and where fingers find armies, in world units plus points.
const SIZE = { far: { town: 0.72, medal: 18, glyph: 0, hearth: 12, flag: 23, name: 0 }, mid: { town: 1.08, medal: 18, glyph: 16, hearth: 14, flag: 27, name: 13 }, near: { town: 1.45, medal: 21, glyph: 19, hearth: 18, flag: 32, name: 14 } };
const CLOTH = { player: '#fdb162', varkald: '#c96a3a', merrow: '#3fa7a0', dravane: '#d61c5f', hollin: '#6fa84a', sarn: '#e6cf8e', lanternford: '#8f86d6', stonekin: '#7fa6cc', fens: '#a86a9e' };
function pieces(g, r, pl, view, b, X, Y) {
  const { m } = pl, d = r.dpr, Z = SIZE[b], live = { flames: [], sieges: [], battles: [], angry: [], armies: [], smoke: [], names: [], boxes: [] }, taken = [], spots = [], big = b !== 'far';
  const clear = (x, y, w, h) => taken.every(t => Math.abs(t[0] - x) * 2 >= t[2] + w || Math.abs(t[1] - y) * 2 >= t[3] + h), hold = (x, y, w, h, gap) => taken.push([x, y, w, h, gap || 0]);
  const seen = (x, y) => x > -90 && y > -90 && x < r.w + 90 && y < r.h + 90, chosen = id => id === view.sel || (view.moves && view.moves.some(q => q.p === id)) || id === view.armyAt;
  // the ploughed land first, worked into the stone; then the towns, which stand where they stand
  g.globalCompositeOperation = 'overlay';
  for (const id of PLACES) {
    const p = m.P[id], x = X(ANCHOR[id].at[0]), y = Y(ANCHOR[id].at[1]), f = p.owner !== 'grey' && seen(x, y) ? fields(id, p.b.farm || 0, p.pop, m.season, Z.town, d) : null;
    if (!f) continue;
    g.drawImage(f, x - f.pw / 2, y - f.ph / 2, f.pw, f.ph);
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 0.24; g.drawImage(f, x - f.pw / 2, y - f.ph / 2, f.pw, f.ph); g.globalAlpha = 1; g.globalCompositeOperation = 'overlay';
  }
  g.globalCompositeOperation = 'source-over';
  for (const id of PLACES) {
    const p = m.P[id], A = ANCHOR[id].at, x = X(A[0]), y = Y(A[1]), mine = p.owner === 'player', hidden = p.owner === 'grey', q = { id, p, x, y, mine, hidden, w: 18, top: 9, foot: 9, wx: A[0], wy: A[1] };
    if (!seen(x, y)) continue;
    spots.push(q);
    if (hidden) {
      if (p.ruin && big) { K.stick(g, K.cast('ruin', Z.glyph + 2, '#8f8b83', d), x, y, 0.62); hold(x, y, 20, 20); }
      continue;
    }
    const T = town(id, { pop: p.pop, fort: p.fort, b: p.b, build: p.works, season: m.season, seat: p.seat, rich: p.pop > 13, cloth: CLOTH[p.owner] }, Z.town, d);
    Object.assign(q, { w: T.w, top: T.top, foot: T.foot });
    g.drawImage(T, x - T.pw / 2, y - T.ph / 2 - 6 * Z.town, T.pw, T.ph);
    hold(x, y + (T.foot - T.top) / 2, T.w * 0.92, T.top + T.foot);
    if (mine || p.seat) T.smoke.forEach(([dx, dy], i) => live.smoke.push({ wx: A[0], wy: A[1], dx, dy, f: (A[0] + i * 37) % 7 / 7, k: Z.town, cold: m.season === 'winter' || m.season === 'autumn' }));
    // the great hearth burns above the roofs
    if (p.hearth && (big || p.hearth === 'live')) {
      const size = Z.hearth * (p.high ? 1.25 : 1), hy = y - T.top - size * 0.42;
      if (p.hearth === 'live') live.flames.push({ wx: A[0], wy: A[1], dx: 0, dy: hy - y, size, f: (A[0] * 3 + A[1]) % 6.28, mine });
      K.stick(g, K.flame(size, p.hearth, d), x, hy); hold(x, hy, size, size); q.top += size * 0.86;
    }
    if (p.ruin && big) { K.stick(g, K.cast('ruin', Z.glyph - 2, '#a19b90', d), x - T.w / 2 - 5, y + 4); }
    const bad = p.sieged ? 0 : Math.max(p.mark, p.unrest >= 75 ? 2 : p.unrest >= 50 && big ? 1 : 0);
    if (bad) { const mx = x + T.w / 2 + 4, my = y - T.top * 0.5; K.stick(g, K.unrestMark(bad > 1, d), mx, my); hold(mx, my, 20, 20); if (bad > 1) live.angry.push({ wx: A[0], wy: A[1], dx: mx - x, dy: my - y }); }
    if (p.sieged) { q.round = Math.max(20, T.w / 2 + 5); live.sieges.push({ wx: A[0], wy: A[1], dx: 0, dy: 0, by: p.sieged.by, done: p.sieged.done, r: q.round }); hold(x, y, q.round * 2 + 8, q.round * 1.6 + 8); q.top = Math.max(q.top, q.round * 0.78 + 3); q.foot = Math.max(q.foot, q.round * 0.78 + 3); q.w = Math.max(q.w, 2 * q.round + 6); }
    if (m.battles.indexOf(id) >= 0) { live.battles.push({ wx: A[0], wy: A[1], dx: 0, dy: 0 }); hold(x, y, 30, 30); }
  }
  // then the names. Every place round a town is weighed: beneath it is best, never on a town or another name, and clear of
  // the borders and of the lit edge that runs just inside them. They are kept apart from the picture: map.js lays them on
  // last, and lets a name go when it would be cut by the edge of the screen or a button.
  const lines = [];
  for (const [list, heavy] of [[pl.E.fire, 3], [pl.E.cold, 1.5], [pl.E.metal, 2], [pl.E.seam, 1.3], [pl.E.shore, 0.8]]) for (const l of list) for (let i = 2; i < l.pts.length; i += 2) {
    const a = X(l.pts[i - 2]), c = Y(l.pts[i - 1]), e = X(l.pts[i]), f = Y(l.pts[i + 1]);
    if (Math.max(a, e) > -60 && Math.min(a, e) < r.w + 60 && Math.max(c, f) > -60 && Math.min(c, f) < r.h + 60) lines.push([a, c, e, f, heavy]);
  }
  const cost = (x, y, w, h, near, most) => {             // most: beyond this it no longer matters by how much
    let n = 0;
    for (const t of taken) {
      const wide = (t[2] + w) / 2 - Math.abs(t[0] - x), high = (t[3] + h) / 2 - Math.abs(t[1] - y);
      if (high > 0) n += wide > 0 ? wide * high * 1.6 : wide > -t[4] ? (wide + t[4]) * 5 : 0;      // two names on one line should not read as one
    }
    for (let i = 0; i < near.length && n < most; i++) { const l = near[i]; n += crossing(l[0], l[1], l[2], l[3], x, y, w + 14, h + 13) * l[4]; }
    return n;
  };
  const put = (L, x, y, wx, wy, tone, arms, id, pace) => {      // x, y: where the middle of name and arms together comes to lie
    const lead = arms ? Z.medal + 4 : 0, W = L.wide + lead, h = Math.max(L.size + 2, arms ? Z.medal - 2 : 0);
    hold(x, y, W + 4, h, 14); live.boxes.push(['name', id, x, y, W, L.size * 0.8]);
    live.names.push({ s: K.carved(L, tone, d), arms: arms ? K.medal(arms, Z.medal, d) : null, lead: lead / 2, at: -W / 2 + Z.medal / 2 - 1, w: W, h, wx, wy, dx: x - X(wx), dy: y - Y(wy), pace });
  };
  const isArms = o => o !== 'player' && o !== 'grey' && o !== 'rebels';
  for (const n of spots.sort((p, q) => (q.mine ? 1 : 0) - (p.mine ? 1 : 0))) {
    const picked = chosen(n.id), size = big ? Z.name : 13, mid = ANCHOR[n.id].mid, arms = isArms(n.p.owner) ? n.p.owner : null;
    if (!picked && (!big || n.hidden)) continue;
    let L = K.letters(n.p.name, size, size * 0.1, d);
    if (L.wide + (arms ? Z.medal : 0) > 2 * mid[2] * r.s * 1.15) L = K.letters(n.p.name, 13, 0.3, d);
    const W = L.wide + (arms ? Z.medal + 4 : 0) + 4, h = L.size + 1, low = n.foot + size * 0.5 + 2, up = -n.top - size * 0.5 - 4, side = n.w / 2 + W / 2 + 3, near = lines.filter(l => Math.abs(l[0] - n.x) < W / 2 + 60 + n.w && Math.abs(l[1] - n.y) < 90);
    let t = null, least = 1e9;
    const weigh = (dx, dy, base) => { if (base >= least) return; const c = base + cost(n.x + dx, n.y + dy, W, h, near, least - base) + (placeAt(n.wx + dx / r.s, n.wy + dy / r.s) === n.id ? 0 : 60); if (c < least) { least = c; t = [dx, dy]; } };
    for (const dx of [0, 8, -8, 16, -16, 26, -26, 36, -36]) { const far = Math.abs(dx); weigh(dx, low, far * 0.6); weigh(dx, low + 6, 5 + far * 0.6); weigh(dx, low + 13, 14 + far * 0.6); weigh(dx, up, 12 + far * 0.6); weigh(dx, up - 7, 20 + far * 0.6); }
    for (const dy of [0, 8, -8]) { weigh(side, dy, 22); weigh(-side, dy, 22); }
    if (least < 150 || n.id === view.sel || n.id === view.to) put(L, n.x + t[0], n.y + t[1], n.wx, n.wy, n.hidden ? 'grey' : picked ? 'picked' : n.mine ? 'mine' : 'other', arms, n.id);
    else if (arms && clear(n.x, n.y + low, Z.medal, Z.medal)) { K.stick(g, K.medal(arms, Z.medal, d), n.x, n.y + low); hold(n.x, n.y + low, Z.medal, Z.medal); }
  }
  // armies last: above their town if there is room, else beside it, never on a name
  const step = Z.flag * 1.02, fh = Z.flag * 1.62 + 13;
  for (const q of spots) {
    const army = m.at[q.id];
    if (!army) continue;
    const own = army[0].owner === 'player', n = Math.min(3, army.length), wide = (n - 1) * step + Z.flag + 8, up = -q.top - Z.flag * 0.81 - 15, out = q.w / 2 + wide / 2 + 1, low = q.foot + 20 + Z.flag * 0.7;
    // every place round the town is weighed: what it would cover, whether it leaves its own land, how far it strays from the top
    let t = [0, up], least = 1e9;
    for (let i = 0; i < 26; i++) {
      const turn = i < 13 ? i : i - 13, a = (turn % 2 ? -1 : 1) * Math.ceil(turn / 2) * Math.PI / 6.5, far = i < 13 ? 1 : 1.3, dx = Math.sin(a) * out * far, dy = (Math.cos(a) > 0 ? up * Math.cos(a) : -low * Math.cos(a)) * far - (i % 13 ? 4 : 0), x = q.x + dx, y = q.y + dy + 6;
      let cost = turn * 14 + (i < 13 ? 0 : 70) + (placeAt(q.wx + dx / r.s, q.wy + dy / r.s) === q.id ? 0 : 90);
      for (const k of taken) {                       // k[4]: it is a name. A letter that a banner covers makes a word nobody can read, so any other side of the town is better
        const air = k[4] ? 4 : 0, w = (k[2] + wide) / 2 + air - Math.abs(k[0] - x), h = (k[3] + fh) / 2 + air - Math.abs(k[1] - y);        // air: the frame of a chosen banner stands out a little
        if (w > 0 && h > 0) cost += w * h * (k[4] ? 5 : 1) + (k[4] ? 60 : 0);
      }
      if (cost < least) { least = cost; t = [dx, dy]; }
    }
    const shown = army.slice(0, 3);
    shown.forEach((a, i) => {
      const cx = q.x + t[0] - (n - 1) * step / 2 + i * step, cy = q.y + t[1];
      live.armies.push({ a, plate: K.plateWide(a.text, own && a.owner === 'player' && !a.moved && !a.siege), wx: q.wx, wy: q.wy, dx: cx - q.x, dy: cy - q.y, size: Z.flag, r: 22 });
      if (a.id !== view.hide) drawArmy(g, a, cx, cy, Z.flag, d, m.sigil);
    });
    hold(q.x + t[0], q.y + t[1] + 6, wide, fh); live.boxes.push(['army', q.id, q.x + t[0], q.y + t[1] + 6, wide - 8, fh - 10]);
    if (army.length > 3) K.stick(g, K.plate('+' + (army.length - 3), {}, d), q.x + t[0] + (n - 1) * step / 2 + step - 6, q.y + t[1] + 8);
  }
  // from far away the realms are named, not the towns
  if (!big) {
    for (const o of Object.keys(pl.of)) {
      if (o === 'grey' || o === 'rebels') continue;
      const ids = pl.of[o], room = Math.sqrt(ids.length) * 170 * r.s, text = realmName(view.S, o);
      let L = K.letters(text, 14, 3, d); if (L.wide > room * 1.15) L = K.letters(text, 13, 1.6, d); if (L.wide > room * 1.3) L = K.letters(text, 13, 0.4, d);
      const outer = lines.filter(l => l[4] !== 1.3), c = ids.reduce((q, id) => { const w = ANCHOR[id].mid[2]; return [q[0] + ANCHOR[id].mid[0] * w, q[1] + ANCHOR[id].mid[1] * w, q[2] + w]; }, [0, 0, 0]), mx = c[0] / c[2], my = c[1] / c[2], arms = isArms(o) ? o : null, W = L.wide + (arms ? Z.medal + 4 : 0) + 4;
      let t = null, least = 1e9;
      for (let n = 0; n < 90; n++) {                      // outward from its middle until there is room, and never on somebody else's land
        const a = n * 2.4, q = 5.6 * Math.sqrt(n) * 1.5, dx = Math.cos(a) * q, dy = Math.sin(a) * q, x = X(mx) + dx, y = Y(my) + dy;
        if (q >= least || !clear(x, y, W, L.size + 1)) continue;
        const on = placeAt(mx + dx / r.s, my + dy / r.s, 60); if (!on || m.owner(on) !== o) continue;
        const v = q + cost(x, y, W, L.size, outer, 1e9) * 0.5; if (v < least) { least = v; t = [x, y]; }
      }
      if (t) put(L, t[0], t[1], mx, my, o === 'player' ? 'mine' : 'other', arms, o);
    }
  }
  return live;
}
export function drawArmy(g, a, x, y, size, dpr, sigil) {
  const mine = a.owner === 'player';
  K.stick(g, K.banner(a.owner, size, dpr, mine ? sigil : a.charge), x, y, a.moved && mine ? 0.72 : undefined);
  K.stick(g, K.plate(a.text, { mine, foe: a.foe, pip: mine && !a.moved && !a.siege }, dpr), x, y + size * 0.81 + 3);
}
