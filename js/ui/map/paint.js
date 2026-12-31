// Painting the table into its two kept pictures. "still" is everything that does not move: the stone, the burning channel,
// the pieces, the names. "glow" is the channel's light at half size, which map.js lays over it a little brighter or
// dimmer from moment to moment. Both cover a patch of the world, the region, somewhat larger than the screen.
import { LINES, OUTLINE, PLATE } from '../mapdata.js';
import { PLACES, RINGS, WALL_RINGS, ROUND, ANCHOR, along, edges, wallHolder, band, placeAt } from './geo.js';
import { realmName } from './read.js';
import { token } from '../fx.js';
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
    if (extra) for (const f of pl.m.falls) {           // it leans over the border it is about to cross
      const lines = pl.E.cold.filter(l => l.a === f.p || l.b === f.p);
      g.lineWidth = f.soon <= 1 ? 74 : f.soon === 2 ? 50 : 30; g.stroke(linesPath(lines));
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
  if (art.relief) g.drawImage(art.relief, PLATE[0], PLATE[1], PLATE[2], PLATE[3]);
  if (art.grain && r.s > 0.6) {                        // the tooth of the stone, for the close view
    screen(g, k); g.globalCompositeOperation = 'overlay'; g.globalAlpha = Math.min(0.42, (r.s - 0.6) * 1.05);
    const t = 128, ox = -((X(0) % t) + t) % t, oy = -((Y(0) % t) + t) % t;
    for (let x = -ox - t; x < W; x += t) for (let y = -oy - t; y < H; y += t) g.drawImage(art.grain, x, y, t, t);
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; world(g, r, k);
  }
  // what is not yours lies a little further from the light
  const others = PLACES.filter(id => m.P[id].owner !== 'player' && m.P[id].owner !== 'grey');
  g.fillStyle = high ? 'rgba(5,7,10,0.10)' : 'rgba(5,7,11,0.26)'; g.fill(manyPath(others));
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
    if (view.moves) for (const x of view.moves) { g.fillStyle = x.kind === 'march' ? 'rgba(255,200,130,0.07)' : 'rgba(238,110,90,0.10)'; g.fill(placePath(x.p)); }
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
const SIZE = { far: { medal: 20, seat: 24, mine: 28, glyph: 0, hearth: 13, flag: 23, name: 0 }, mid: { medal: 20, seat: 28, mine: 34, glyph: 16, hearth: 17, flag: 27, name: 11 }, near: { medal: 24, seat: 36, mine: 42, glyph: 19, hearth: 21, flag: 32, name: 12.5 } };
function pieces(g, r, pl, view, b, X, Y) {
  const { m } = pl, d = r.dpr, Z = SIZE[b], live = { flames: [], sieges: [], battles: [], angry: [], armies: [] }, taken = [], names = [];
  const clear = (x, y, w, h) => taken.every(t => Math.abs(t[0] - x) * 2 >= t[2] + w || Math.abs(t[1] - y) * 2 >= t[3] + h), hold = (x, y, w, h) => taken.push([x, y, w, h]);
  const seen = (x, y) => x > -90 && y > -90 && x < r.w + 90 && y < r.h + 90;
  for (const id of PLACES) {
    const p = m.P[id], A = ANCHOR[id].at, x = X(A[0]), y = Y(A[1]), mine = p.owner === 'player', hidden = p.owner === 'grey', army = m.at[id];
    if (!seen(x, y)) continue;
    let below = -5;                                    // with no medallion the row itself sits on the middle
    if (hidden) {
      if (p.ruin && b !== 'far') { K.stick(g, K.cast('ruin', Z.glyph + 2, '#8f8b83', d), x, y, 0.62); hold(x, y, 20, 20); below = 14; }
    } else if (p.owner !== 'rebels') {
      const size = mine ? (id === 'cinderfell' ? Z.mine : p.sieged ? Z.medal : 0) : p.seat ? Z.seat : Z.medal;
      if (size) { K.stick(g, K.medal(p.owner, size, d, mine ? m.sigil : null), x, y); hold(x, y, size, size); below = size / 2 + 3; }
    }
    const round = p.sieged ? Math.max(19, (mine ? Z.medal : p.seat ? Z.seat : Z.medal) * 0.5 + 9) : 0;
    if (round) below = round + 7;
    // the row beneath: hearth, walls, harbour, builders, trouble
    const row = [], big = b !== 'far';
    if (!hidden) {
      if (p.hearth === 'live') row.push(['flame', Z.hearth]); else if (p.hearth && big) row.push(['ember', Z.glyph]);
      if (p.fort && big) row.push(['walls', Z.glyph]);
      if (p.harbour && b === 'near') row.push(['port', Z.glyph]);
      if (p.ruin && big) row.push(['ruin', Z.glyph]);
      if (p.build && big) row.push(['works', Z.glyph]);
      if (p.unrest >= 75 || (p.unrest >= 50 && big)) row.push(['unrest', 18]);
    }
    if (row.length) {
      const wide = row.reduce((n, q) => n + q[1] + 5, -5), ry = y + below + Z.hearth / 2 + (below < 0 ? 0 : 1);
      let at = x - wide / 2;
      for (const [what, size] of row) {
        const cx = at + size / 2; at += size + 5;
        if (what === 'flame') { live.flames.push({ wx: A[0], wy: A[1], dx: cx - x, dy: ry - y, size: size * (p.high ? 1.35 : 1), f: (A[0] * 3 + A[1]) % 6.28, mine }); K.stick(g, K.flame(size, 'live', d), cx, ry); }
        else if (what === 'ember') K.stick(g, K.flame(size, p.hearth, d), cx, ry);
        else if (what === 'walls') K.stick(g, K.walls(p.fort, size, d), cx, ry + 1.5);
        else if (what === 'works') K.stick(g, K.works(size, d), cx, ry);
        else if (what === 'unrest') { K.stick(g, K.unrestMark(p.unrest >= 75, d), cx, ry); if (p.unrest >= 75) live.angry.push({ wx: A[0], wy: A[1], dx: cx - x, dy: ry - y }); }
        else K.stick(g, K.cast(what, size, what === 'ruin' ? '#a19b90' : '#c3bcae', d), cx, ry);
      }
      hold(x, ry, wide + 4, Z.hearth + 6); below = ry - y + Z.hearth / 2 + 2;
    }
    if (army) {
      // armies stand clear of the middle, above it, the player's own nearest
      const step = Z.flag * 1.02, n = Math.min(3, army.length), up = (round ? round + 6 : hidden ? 10 : mine && id !== 'cinderfell' ? 11 : (mine ? Z.mine : p.seat ? Z.seat : Z.medal) / 2) + Z.flag * 0.81 + 13, start = x - (n - 1) * step / 2;
      army.slice(0, 3).forEach((a, i) => {
        const side = round && !mine, sd = i % 2 ? 1 : -1, cx = side ? x + sd * (round + Z.flag * 0.72 + (i >> 1) * step) : start + i * step, cy = side ? y - 8 : y - up;     // a ring of stakes leaves room only beside it
        live.armies.push({ a, plate: Math.max(22, 13 + (a.owner === 'player' && !a.moved && !a.siege ? 9 : 0) + a.text.length * 7.1), wx: A[0], wy: A[1], dx: cx - x, dy: cy - y, size: Z.flag, r: 22 });
        hold(cx, cy + 6, Z.flag + 6, Z.flag * 1.6 + 14);
        if (a.id !== view.hide) drawArmy(g, a, cx, cy, Z.flag, d, m.sigil);
      });
      if (army.length > 3) K.stick(g, K.plate('+' + (army.length - 3), {}, d), start + n * step - 6, y - up + 8);
    }
    if (p.sieged) { live.sieges.push({ wx: A[0], wy: A[1], dx: 0, dy: 0, by: p.sieged.by, done: p.sieged.done, r: round }); hold(x, y, 46, 46); }
    if (m.battles.indexOf(id) >= 0) { live.battles.push({ wx: A[0], wy: A[1], dx: 0, dy: 0 }); hold(x, y, 30, 30); }
    names.push({ id, p, x, y, below, mine, hidden });
  }
  // names come last and find room for themselves
  if (b === 'far') {
    for (const o of Object.keys(pl.of)) {
      if (o === 'grey' || o === 'rebels') continue;
      const ids = pl.of[o], room = Math.sqrt(ids.length) * 170 * r.s, text = realmName(view.S, o);
      let L = K.letters(text, 13, 3, d); if (L.wide > room * 1.15) L = K.letters(text, 12, 1.6, d); if (L.wide > room * 1.3) L = K.letters(text, 11, 0.9, d);
      const c = ids.reduce((q, id) => { const w = ANCHOR[id].mid[2]; return [q[0] + ANCHOR[id].mid[0] * w, q[1] + ANCHOR[id].mid[1] * w, q[2] + w]; }, [0, 0, 0]), cx = X(c[0] / c[2]), cy = Y(c[1] / c[2]);
      place(g, L, cx, cy, o === 'player' ? 'mine' : 'other', [[0, 0], [0, 22], [0, -22], [0, 32], [0, -32], [0, 44], [0, -44], [14, 26], [-14, 26], [0, 54]]
        .filter(t => { const on = placeAt(c[0] / c[2] + t[0] / r.s, c[1] / c[2] + t[1] / r.s, 60); return on && m.owner(on) === o; }), false);     // a house is never lettered on somebody else's land
    }
  }
  for (const n of names.sort((p, q) => (q.id === view.sel ? 1 : 0) - (p.id === view.sel ? 1 : 0))) {
    const picked = n.id === view.sel || (view.moves && view.moves.some(q => q.p === n.id)) || n.id === view.armyAt;
    if (!picked && (b === 'far' || n.hidden)) continue;
    const size = picked ? 12.5 : Z.name, mid = ANCHOR[n.id].mid;
    let L = K.letters(n.p.name, size, size * 0.14, d);
    if (L.wide > 2 * mid[2] * r.s * 1.35) L = K.letters(n.p.name, size - 1, size * 0.05, d);
    if (!picked && b === 'mid' && L.wide > 2 * mid[2] * r.s * 1.6) continue;
    place(g, L, n.x, n.y + n.below + size * 0.62 + 1, n.hidden ? 'grey' : picked ? 'picked' : n.mine ? 'mine' : 'other', [[0, 0], [0, 5], [0, 11], [6, 5], [-6, 5], [0, 17]], picked);
  }
  function place(c, L, x, y, tone, tries, must) {
    const t = tries.find(([dx, dy]) => clear(x + dx, y + dy, L.wide + 4, L.size + 1)) || (must ? tries[0] : null);
    if (!t) return;
    hold(x + t[0], y + t[1], L.wide + 4, L.size + 2);
    K.carve(c, L, x + t[0], y + t[1], tone, d);
  }
  return live;
}
export function drawArmy(g, a, x, y, size, dpr, sigil) {
  const mine = a.owner === 'player';
  K.stick(g, K.banner(a.owner, size, dpr, mine ? sigil : a.charge), x, y, a.moved && mine ? 0.72 : undefined);
  K.stick(g, K.plate(a.text, { mine, foe: a.foe, pip: mine && !a.moved && !a.siege }, dpr), x, y + size * 0.81 + 3);
}
