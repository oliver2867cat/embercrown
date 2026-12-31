// The companies on the field. The simulation knows a company as one number for its place and one for its men; here it is
// a crowd. Every man walks to his own place in the ranks at his own pace, so a line bends when it turns, bunches when it
// charges, steps up over its fallen and comes apart when it breaks, without any of that being written down anywhere.
import { bakeMen, POSE, HOUR_LIGHT, isHorse } from './men.js';
import { wearOf, edgeOf, clamp, lerp, dice } from './paint.js';
import { wallShape } from './ground.js';

// How each kind stands. f: files apart, d: ranks apart (in units of a man, who is 27 tall), r: ranks, each: men to a figure, j: unevenness
const DRILL = {
  spears: { r: 2, f: 13.6, d: 15, each: 10.0 }, menatarms: { r: 2, f: 14, d: 15, each: 9.0 }, archers: { r: 2, f: 16.5, d: 15, each: 9.3, stagger: 1, j: 1.8 },
  riders: { wedge: [3, 3], f: 30, d: 24, each: 13.5 }, knights: { wedge: [3, 3], f: 31, d: 24, each: 9.7 }, siege: { crew: true, each: 4.8 },
  emberguard: { r: 2, f: 15, d: 16, each: 7.0 }, axemen: { r: 2, f: 18, d: 16, each: 8.6, j: 3 }, rangers: { r: 2, f: 18.5, d: 18, each: 8.1, stagger: 1, j: 5 },
  sellswords: { r: 2, f: 15, d: 15, each: 9.0, j: 1.8 }, drifters: { r: 3, f: 18, d: 14, each: 11.1, j: 9 }, ashbound: { r: 2, f: 14.4, d: 15, each: 9.0 }, hushed: { r: 1, f: 16, d: 14, each: 9.3, j: 2.4 },
};
const BOWS = { archers: 1, rangers: 1 };
// Nobody rides along a wall, or up one: horsemen who have fought at one stay on foot from then on, and look like these
const AFOOT = { riders: 'spears', knights: 'menatarms' };
export const MAX_FIGURES = 18;
export const figures = (type, men) => (men <= 0 ? 0 : clamp(Math.ceil(men / (DRILL[type] || DRILL.spears).each), Math.min(3, Math.ceil(men)), MAX_FIGURES));

const slotsOf = new Map();
// Places in the ranks for n figures: [across, back from the front] in drawn pixels. shape: 'line' | 'column' | 'walk' (on a wall)
function slots(type, n, shape) {
  const key = type + n + shape, had = slotsOf.get(key);
  if (had) return had;
  const D = DRILL[type] || DRILL.spears, out = [], r = dice(type.length * 97 + 3), jit = (D.j || 0.35);
  const put = (x, d) => out.push([x + (r() - 0.5) * 2 * jit, d + (r() - 0.5) * jit * (shape === 'walk' ? 0.2 : 1.2)]);
  if (D.crew) {
    const engines = n > 3 ? 2 : 1;
    for (let i = 0; i < engines; i++) out.push([engines === 1 ? 0 : i ? 27 : -27, 6]);
    for (let i = engines; i < n; i++) { const e = i % engines, q = Math.floor(i / engines); out.push([(engines === 1 ? 0 : e ? 27 : -27) + [-15, 15, -6, 8][q % 4], 14 + (q % 3) * 6]); }
  } else if (D.wedge && shape !== 'column') {
    let left = n, row = 0;
    while (left > 0) { const w = Math.min(left, D.wedge[Math.min(row, D.wedge.length - 1)]); for (let i = 0; i < w; i++) put((i - (w - 1) / 2) * D.f, row * D.d); left -= w; row++; }
  } else {
    const wide = D.wedge ? D.f * 0.85 : D.f, files = shape === 'column' ? (D.wedge ? 2 : 4) : Math.ceil(n / (shape === 'walk' ? 2 : D.r));
    for (let i = 0; i < n; i++) {
      const row = Math.floor(i / files), inRow = Math.min(files, n - row * files);
      put(((i % files) - (inRow - 1) / 2) * wide * (shape === 'walk' ? 0.8 : 1) + (D.stagger && row % 2 ? wide / 2 : 0), row * (shape === 'walk' ? 5 : D.d));
    }
  }
  slotsOf.set(key, out);
  return out;
}

// What of each cell is really painted, in its own units: most of a cell is empty air, and air costs as much to draw as a man.
// Looked up once on a small copy of the sheet, with a margin, so any sheet will do, whoever painted it.
const Q = 8;
function boxes(S) {
  const cols = Math.round(S.c.width / (S.w * S.k)), rows = Math.round(S.c.height / (S.h * S.k)), cw = Math.ceil(S.w * S.k / Q), ch = Math.ceil(S.h * S.k / Q), t = document.createElement('canvas');
  t.width = cols * cw; t.height = rows * ch;
  const g = t.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(S.c, 0, 0, t.width, t.height);
  const D = g.getImageData(0, 0, t.width, t.height).data, out = [], ux = S.w / cw, uy = S.h / ch;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    let x0 = cw, x1 = -1, y0 = ch, y1 = -1;
    for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) if (D[4 * ((r * ch + y) * t.width + c * cw + x) + 3] > 2) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    x0 = Math.max(0, x0 - 1); y0 = Math.max(0, y0 - 1); x1 = Math.min(cw, x1 + 2); y1 = Math.min(ch, y1 + 2);
    out.push(x1 <= x0 || y1 <= y0 ? null : [x0 * ux, y0 * uy, (x1 - x0) * ux, (y1 - y0) * uy]);
  }
  t.width = t.height = 1; S.cols = cols; S.box = out;
  return S;
}
// Draws one figure of a sheet with his feet at x, y. k: pixels to a unit
export function stamp(g, S, col, row, x, y, k) {
  const b = S.box[row * S.cols + col]; if (!b) return;
  g.drawImage(S.c, (col * S.w + b[0]) * S.k, (row * S.h + b[1]) * S.k, b[2] * S.k, b[3] * S.k, x + (b[0] - S.ox) * k, y + (b[1] - S.oy) * k, b[2] * k, b[3] * k);
}

// The sheets outlive one field: the page before the fight bakes them, and the fight finds them ready.
const ART = new Map();
export const freeArt = () => { for (const a of ART.values()) if (a.S) a.S.c.width = a.S.c.height = 1; ART.clear(); };

// Yours stand by your own fires: under a cold sky their light is warm, and nobody has to look twice whose man it is.
const FIRES = { night: 0.95, storm: 0.45, pale: 0.4, cold: 0.45 };
function lampOf(hour, side) {
  const L = HOUR_LIGHT[hour], q = side === 0 ? FIRES[hour] : 0; if (!q || !L.lamp) return L;
  const sum = a => a[0] * 0.3 + a[1] * 0.6 + a[2] * 0.1, warm = [2.9, 1.72, 0.9], f = sum(L.lamp.key) / sum(warm) * 1.12;
  return Object.assign({}, L, { key: [255, 186, 116], lamp: { key: L.lamp.key.map((v, i) => lerp(v, warm[i] * f, q)), edge: L.lamp.edge.map((v, i) => lerp(v, [0.42, 0.56, 0.84][i], q)), air: L.lamp.air.map((v, i) => v * [1.12, 1.0, 0.94][i]) } });
}
export class Host {
  // o: { V, k (pixels baked to a unit of a man), owners: [id, id], seed, light: name of the hour, plain, calm, onFall(figure), onSheet(type, side) }
  constructor(o) { Object.assign(this, o); this.list = []; this.by = new Map(); this.falls = []; this.r = dice(o.seed + 11); this.t = 0; this.lean = [0, 0, 0]; this.wanted = []; this.tidy(); }
  key(type, side) { return [type, this.owners[side], side, this.k.toFixed(3), this.light, this.plain].join(); }
  tidy() { for (const [key, a] of ART) { const [type, , side] = key.split(','); if (key !== this.key(type, Number(side))) { if (a.S) a.S.c.width = a.S.c.height = 1; ART.delete(key); } } }     // another field, another light: the old sheets make room
  // The sheet, or null while it is still being painted: work() paints the ones that were asked for.
  sheet(type, side) {
    const key = this.key(type, side), had = ART.get(key);
    if (had) return had.S;
    ART.set(key, { S: null }); this.wanted.push({ key, type, side });
    return null;
  }
  drop() { for (const w of this.wanted) ART.delete(w.key); for (const [k, a] of ART) if (!a.S) ART.delete(k); this.wanted = []; }
  // The company that is wanted soonest: the front, then those behind it, then the reserve, then those who are not here yet.
  next() {
    const rank = w => this.list.reduce((n, c) => (c.side === w.side && ((c.look || c.type) === w.type || (w.type === 'engine' && c.type === 'siege')) ? Math.min(n, c.row) : n), 3);
    let best = 0;
    this.wanted.forEach((w, i) => { if (rank(w) < rank(this.wanted[best])) best = i; });
    return this.wanted.splice(best, 1)[0];
  }
  // Is somebody in the two front ranks still without a picture?
  waiting() { return this.list.some(c => c.row < 2 && !c.gone && !(ART.get(this.key(c.look || c.type, c.side)) || {}).S); }
  *work() {
    while (this.wanted.length) {
      const w = this.next(), S = yield* bakeMen(w.type, wearOf(this.owners[w.side]), w.side === 0, this.k, Object.assign({}, lampOf(this.light, w.side), { rand: edgeOf(this.owners[w.side]) }), this.plain);
      ART.set(w.key, { S: S.box ? S : boxes(S) }); this.onSheet(w.type, w.side);
      yield 0;
    }
  }
  // One state of the simulation. snap: put everybody straight where he belongs (the first frame, or a battle resumed).
  sync(info, snap) {
    const seen = new Set();
    for (const u of info.units) {
      seen.add(u.id);
      let c = this.by.get(u.id);
      if (!c) { c = { id: u.id, side: u.side, type: u.type, men: [], y0: u.y, lx: this.laneX(u), born: this.t, drop: 0, lag: 0, heart: 1, pose: '', gone: 0, shotT: -9, jolt: 0, ranks: 0, closed: 0 }; this.by.set(u.id, c); this.list.push(c); c.fresh = true; }
      c.y0 = snap || c.fresh ? u.y : c.y1; c.y1 = u.y;
      Object.assign(c, { u, row: u.row, lane: u.lane, state: u.state, heart: u.heart === null ? 1 : u.heart, want: figures(u.type, u.men), side: u.side, whole: Math.max(0.1, Math.min(1, u.men / Math.max(1, u.start))) });
      if (snap) c.lx = this.laneX(u);
      if (u.state === 'rout' && !c.broke) c.broke = this.t;
      if (u.state !== 'rout') c.broke = 0;
      while (c.men.length < c.want && (c.fresh || snap || u.men > c.men.length * 12)) { c.men.push(this.recruit(c)); c.ranks = Math.max(c.ranks, c.men.length); }
      if (snap || c.fresh) { c.ranks = Math.max(1, c.men.length); this.place(c, 0, true, undefined, info); this.sheet(c.look, u.side); if (u.type === 'siege') this.sheet('engine', u.side); c.fresh = false; }
    }
    for (const c of this.list) if (!seen.has(c.id) && !c.gone) { c.gone = this.t || 0.001; if (c.state !== 'rout') c.want = 0; }
  }
  recruit(c) {
    const r = this.r, i = c.men.length;
    return { kind: 0, c, x: 0, y: 0, z: 0, ix: 0, iy: 0, sl: i, ph: r(), pace: 0.8 + r() * 0.45, v: Math.floor(r() * 3), wild: [(r() - 0.5) * 2, r()], still: 0, col: 0, row: 0, engine: c.type === 'siege' && i < 2 };
  }
  laneX(u) { return u.row === 2 ? (u.order % 4) * 0.7 - 0.05 : u.lane + (u.row === 3 ? (u.lane === 2 ? 0.42 : -0.42) : u.row === 4 ? 0.24 : 0); }
  front(side, lane) { return this.list.find(c => c.side === side && c.lane === lane && c.row === 0 && !c.gone && c.state !== 'rout') || null; }

  update(dt, alpha, info) {
    this.t += dt;
    const V = this.V;
    if (info) for (let l = 0; l < 3; l++) { const L = info.lanes[l], to = !L.melee || (L.wall && L.wall.stands) ? 0 : L.edge === 'ours' ? 1 : L.edge === 'theirs' ? -1 : 0; this.lean[l] += (to - this.lean[l]) * Math.min(1, dt * 0.9); }
    for (const c of this.list) {
      if (c.men.length < c.ranks && this.t - c.closed > (c.u && c.u.fighting ? 4.5 : 1.6)) { c.closed = this.t; this.close(c); }
      if (!c.gone || c.state === 'rout') this.place(c, dt, false, alpha, info);
      if (c.men.length > c.want && this.t > c.lag) this.thin(c, c.gone ? 6 : 1 + Math.floor((c.men.length - c.want) / 4));
      if (c.gone && this.t - c.gone > 2.4) c.men.length = 0;
    }
    this.list = this.list.filter(c => { if (c.gone && !c.men.length) { this.by.delete(c.id); return false; } return true; });
    for (const f of this.falls) f.t += dt;
    const done = this.falls.filter(f => f.t >= 0.42);
    if (done.length) { for (const f of done) this.onFall(f, V); this.falls = this.falls.filter(f => f.t < 0.42); }
  }

  // The gaps a company has taken are closed now and then, from the back: until then they are there to be seen.
  close(c) { const m = c.men.slice().sort((a, b) => a.sl - b.sl); m.forEach((x, i) => { x.sl = i; }); c.ranks = Math.max(1, c.men.length); }

  // Walks every man of a company toward his place and chooses how he holds himself.
  place(c, dt, snap, alpha, info) {
    const V = this.V, u = c.u, t = this.t, y = snap ? c.y1 : lerp(c.y0, c.y1, alpha === undefined ? 1 : alpha), back = c.side === 0 ? 1 : -1;
    const run = c.state === 'charge' || c.state === 'pursue', hold = c.state === 'hold', rout = c.state === 'rout', wav = c.state === 'waver', slow = c.type === 'drifters' || c.type === 'ashbound' || c.type === 'hushed';
    c.lx = snap ? this.laneX(u) : c.lx + (this.laneX(u) - c.lx) * Math.min(1, dt * 2.6);
    const wall = info && info.lanes[u.lane] && info.lanes[u.lane].wall, stands = !!wall && wall.stands, on = !rout && u.row === 0 && u.wall && stands && wall.side === c.side;
    c.look = AFOOT[c.type] && ((stands && u.row === 0 && !rout) || c.look === AFOOT[c.type]) ? AFOOT[c.type] : c.type;
    const horse = isHorse(c.look), shape = on ? 'walk' : u.row === 4 || u.row === 3 ? 'column' : 'line', S = slots(c.look, Math.max(1, c.ranks, c.men.length), shape);
    const far = V.k(y), wait = u.row === 2 ? 0.78 : u.row === 1 ? 0.94 : 1, k = far * V.man * wait, n = c.men.length, ragged = u.row < 2 && !on ? 1 + 0.22 * (1 - (c.whole || 1)) : 1, tight = (run ? 0.88 : hold ? 0.92 : 1) * ragged * (n > 14 ? 0.96 : 1), lean = u.row < 2 && u.lane >= 0 ? this.lean[u.lane] * 9 * k : 0;
    const sy = V.y(y), cx = V.x(c.lx, y);
    let lead = (c.side === 0 ? 12 : 9) * k, W = null;
    if (on) W = wallShape(V, c.side, info.walls.level);
    if (u.row === 2) lead = (c.side === 0 ? 4 : -2) * k - S[n - 1 < 0 ? 0 : Math.min(n - 1, S.length - 1)][1] * k * (c.side === 0 ? 0.9 : 0.4);       // the reserve stands on its baseline, not behind it
    if (stands && !on && wall.side !== c.side && u.row === 0 && c.side === 1) lead += 9 * k;                   // at the foot of your wall, not in it
    // a line in the melee heaves: both sides of a lane sway together, and a push leans on the other
    const heave = u.fighting && !on ? Math.sin(t * 1.7 + u.lane * 2.1) * 3 * k + (c.state === 'press' ? -back * 5 * k : 0) : 0;
    let mx = 0, my = 0;
    c.x = cx; c.y = sy - lean; c.k = far * V.size; c.m = k; c.z = W ? W.y : 0;
    const rate = snap ? 1 : run ? 7 : rout ? 2.6 : u.fighting ? 5.5 : 4.2;
    for (let i = 0; i < n; i++) {
      const m = c.men[i], s = S[m.sl % S.length], rank = s[1];
      let tx = cx + s[0] * k * tight, ty = sy + back * (lead + rank * k * (run ? 0.9 : 1)) + heave - lean, lift = 0;
      if (on) { ty = c.side === 0 ? W.walk + (3 + rank) * k : W.walk + (2 - rank) * k; }
      if (wav) { tx += m.wild[0] * 9 * k + Math.sin(t * 5 + m.ph * 9) * 1.4 * k; ty += back * m.wild[1] * 14 * k; }
      if (rout) { const since = Math.min(1, (t - (c.broke || t)) / 1.6); tx += m.wild[0] * 46 * k * since; ty += back * (m.wild[1] - 0.35) * 60 * k * since; }
      if (c.gone) ty = m.y + back * 60 * k;
      const ox = m.x, oy = m.y;
      if (snap) { m.x = tx; m.y = ty; m.ix = m.iy = 0; } else {
        const q = 1 - Math.exp(-rate * m.pace * dt), cap = (run ? 250 : rout ? 130 : slow ? 60 : 105) * k * dt;
        m.x += clamp((tx - m.x) * q, -cap, cap); m.y += clamp((ty - m.y) * q, -cap, cap);
        m.x += m.ix * dt; m.y += m.iy * dt; const damp = Math.exp(-6 * dt); m.ix *= damp; m.iy *= damp;
      }
      const going = dt > 0 ? Math.hypot(m.x - ox, m.y - oy) / dt : 0;
      m.still = going > 9 * k ? 0 : m.still + dt;
      // how he stands
      let pose = POSE.stand, turned = rout, jab = 0;
      const beat = (t * (run || rout ? 4.6 : slow ? 1.7 : 3) * m.pace + m.ph * 2) % 2;
      const walking = m.still < 0.12 && !snap;
      if (m.engine) pose = t - c.shotT < 0.7 ? POSE.strike : POSE.stand;
      else if (rout) pose = beat < 1 ? POSE.fleeA : POSE.fleeB;
      else if (wav && m.ph > 0.3) { pose = walking ? (beat < 1 ? POSE.fleeA : POSE.fleeB) : POSE.shaken; turned = m.ph > 0.62; }      // spears are down, and some have their backs to it
      else if (u.fighting && rank < (horse ? 24 : 17)) {
        const p = (t * (slow ? 0.62 : 1.25) * m.pace + m.ph) % 1;
        pose = p < 0.24 ? POSE.raise : p < 0.44 ? POSE.strike : p < 0.72 ? POSE.brace : POSE.stand;
        jab = p >= 0.24 && p < 0.44 ? -back * 5 * k : 0;
      } else if (walking) pose = beat < 1 ? POSE.stepA : POSE.stepB;
      else if (BOWS[c.type] && t - c.shotT < 0.9 && t - c.shotT > m.ph * 0.25) pose = t - c.shotT < 0.45 + m.ph * 0.2 ? POSE.raise : POSE.stand;
      else if (hold || on || (u.fighting && c.type === 'spears')) pose = BOWS[c.type] ? POSE.stand : POSE.brace;
      if (this.cheer === c.side && !rout && !slow && !m.engine && (t * 0.9 + m.ph * 3) % 1.6 < 0.75) pose = POSE.raise;
      if (this.calm && !walking && !u.fighting) jab = 0;
      if (walking && !this.calm) lift = Math.abs(Math.sin(beat * Math.PI)) * (horse ? 2.6 : slow ? 0.6 : 1.3) * k;
      m.k = k; m.lift = lift; m.jab = jab; m.out = rout && c.side === 1 && m.y < V.y(101);      // over the edge of the field, and gone
      m.col = pose; m.row = ((c.side === 0) === turned ? 3 : 0) + m.v;
      m.im = this.sheet(m.engine ? 'engine' : c.look, c.side);
      mx += m.x; my += m.y;
      m.z = on ? (c.side === 0 ? W.base + 1 + rank * 0.1 : W.base - 2 - rank * 0.1) : m.y;    // on a wall the order of drawing is the wall's
    }
    if (n) { c.mx = mx / n; c.my = my / n; }                     // where the crowd really is: the flag goes with it
  }
  thin(c, n) {
    for (let i = 0; i < n && c.men.length > c.want; i++) {
      const fight = c.u && c.u.fighting && !c.shot;
      let at = Math.floor(this.r() * c.men.length);
      if (fight) for (let q = 0; q < 3; q++) { const o = Math.floor(this.r() * c.men.length); if (c.men[o].sl < c.men[at].sl) at = o; }
      if (c.type === 'siege' && c.men[at].engine && c.men.length > 2) at = c.men.length - 1;
      const m = c.men[at], last = c.men.reduce((a, b) => (b.sl > a.sl ? b : a), m);
      if (last !== m && this.r() < 0.45) last.sl = m.sl; // sometimes the rearmost man steps up at once; else the gap stays open a while
      c.men.splice(at, 1);
      this.falls.push({ kind: 1, x: m.x, y: m.y, z: m.z, k: m.k, im: m.im, v: m.row, t: 0, engine: m.engine, type: c.type, side: c.side });
    }
    c.shot = false;
  }
  // A blow that throws men about: a charge going home, a stone, fire. dir: which way the push goes on the screen.
  jolt(c, power, dir, only) {
    for (const m of c.men) { const p = power * (0.4 + this.r()) * (only && m.sl > only ? 0.4 : 1); m.iy += dir * p; m.ix += (this.r() - 0.5) * p * 0.9; }
  }
  collect(items) {
    for (const c of this.list) for (const m of c.men) if (!m.out) items.push(m);
    for (const f of this.falls) items.push(f);
  }
  draw(g, m) {
    const S = m.im;
    if (!S) return;
    const k = m.k, p = m.kind === 1 ? POSE.topple : m.col, y = m.kind === 1 ? m.y : m.y - m.lift + m.jab;
    if (m.kind === 1) g.globalAlpha = 1 - Math.max(0, m.t - 0.3) * 4;
    stamp(g, S, p, m.kind === 1 ? m.v : m.row, m.x, y, k);
    if (m.kind === 1) g.globalAlpha = 1;
  }
}
