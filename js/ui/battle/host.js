// The companies on the field. The simulation knows a company as one number for its place and one for its men; here it is
// a crowd. Every man walks to his own place in the ranks at his own pace, so a line bends when it turns, bunches when it
// charges, steps up over its fallen and comes apart when it breaks, without any of that being written down anywhere.
import { bakeMen, POSE, isHorse } from './men.js';
import { wearOf, clamp, lerp, dice } from './paint.js';
import { wallShape } from './ground.js';

// How each kind stands. f: files apart, d: ranks apart (in drawn pixels), r: ranks, each: men to a figure, j: unevenness
const DRILL = {
  spears: { r: 3, f: 7.3, d: 7.2, each: 4 }, menatarms: { r: 3, f: 6.8, d: 7, each: 4 }, archers: { r: 2, f: 8.6, d: 9, each: 4, stagger: 1, j: 1 },
  riders: { wedge: [2, 3, 4, 5], f: 15, d: 9.5, each: 5 }, knights: { wedge: [1, 2, 3, 4], f: 16, d: 10, each: 5 }, siege: { crew: true, each: 4 },
  emberguard: { r: 2, f: 7.6, d: 8, each: 4 }, axemen: { r: 3, f: 8.4, d: 8, each: 4, j: 2 }, rangers: { r: 2, f: 9.6, d: 10, each: 4, stagger: 1, j: 3.4 },
  sellswords: { r: 3, f: 7.4, d: 7.4, each: 4, j: 0.8 }, drifters: { r: 4, f: 9.4, d: 7.4, each: 4.6, j: 5.5 }, ashbound: { r: 3, f: 6.6, d: 7, each: 4 }, hushed: { r: 1, f: 12, d: 10, each: 6, j: 1.5 },
};
const BOWS = { archers: 1, rangers: 1 };
export const MAX_FIGURES = 36;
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
    for (let i = 0; i < engines; i++) out.push([engines === 1 ? 0 : i ? 21 : -21, 4]);
    for (let i = engines; i < n; i++) { const e = i % engines, q = Math.floor(i / engines); out.push([(engines === 1 ? 0 : e ? 21 : -21) + [-12, 12, -9, 9][q % 4], 7 + (q % 3) * 3]); }
  } else if (D.wedge && shape !== 'column') {
    let left = n, row = 0;
    while (left > 0) { const w = Math.min(left, D.wedge[Math.min(row, D.wedge.length - 1)]); for (let i = 0; i < w; i++) put((i - (w - 1) / 2) * D.f, row * D.d); left -= w; row++; }
  } else {
    const wide = D.wedge ? D.f * 0.85 : D.f, files = shape === 'column' ? (D.wedge ? 2 : 4) : Math.ceil(n / (shape === 'walk' ? 2 : D.r));
    for (let i = 0; i < n; i++) {
      const row = Math.floor(i / files), inRow = Math.min(files, n - row * files);
      put(((i % files) - (inRow - 1) / 2) * wide * (shape === 'walk' ? 0.8 : 1) + (D.stagger && row % 2 ? wide / 2 : 0), row * (shape === 'walk' ? 2.6 : D.d));
    }
  }
  slotsOf.set(key, out);
  return out;
}

export class Host {
  // o: { V, k (pixels baked to a drawn one), owners: [id, id], seed, onFall(x, y, sprite row) }
  constructor(o) { Object.assign(this, o); this.list = []; this.by = new Map(); this.sheets = new Map(); this.falls = []; this.r = dice(o.seed + 11); this.t = 0; }
  sheet(type, side) {
    const key = type + side;
    let s = this.sheets.get(key);
    if (!s) this.sheets.set(key, s = bakeMen(type, wearOf(this.owners[side]), side === 0, this.k));
    return s;
  }
  // One state of the simulation. snap: put everybody straight where he belongs (the first frame, or a battle resumed).
  sync(info, snap) {
    const seen = new Set();
    for (const u of info.units) {
      seen.add(u.id);
      let c = this.by.get(u.id);
      if (!c) { c = { id: u.id, side: u.side, type: u.type, men: [], y0: u.y, lx: this.laneX(u), born: this.t, drop: 0, lag: 0, heart: 1, pose: '', gone: 0, shotT: -9, jolt: 0 }; this.by.set(u.id, c); this.list.push(c); c.fresh = true; }
      c.y0 = snap || c.fresh ? u.y : c.y1; c.y1 = u.y;
      Object.assign(c, { u, row: u.row, lane: u.lane, state: u.state, heart: u.heart === null ? 1 : u.heart, want: figures(u.type, u.men), side: u.side });
      if (snap) c.lx = this.laneX(u);
      if (u.state === 'rout' && !c.broke) c.broke = this.t;
      if (u.state !== 'rout') c.broke = 0;
      while (c.men.length < c.want && (c.fresh || snap || u.men > c.men.length * 5)) c.men.push(this.recruit(c));
      if (snap || c.fresh) { this.place(c, 0, true); c.fresh = false; }
    }
    for (const c of this.list) if (!seen.has(c.id) && !c.gone) { c.gone = this.t || 0.001; if (c.state !== 'rout') c.want = 0; }
  }
  recruit(c) {
    const r = this.r, i = c.men.length;
    return { kind: 0, c, x: 0, y: 0, z: 0, ix: 0, iy: 0, sl: i, ph: r(), pace: 0.8 + r() * 0.45, v: Math.floor(r() * 3), wild: [(r() - 0.5) * 2, r()], still: 0, col: 0, row: 0, engine: c.type === 'siege' && i < 2 };
  }
  laneX(u) { return u.row === 2 ? (u.order % 4) * 0.72 - 0.08 : u.lane + (u.row === 3 ? (u.lane === 2 ? 0.42 : -0.42) : u.row === 4 ? 0.24 : 0); }
  front(side, lane) { return this.list.find(c => c.side === side && c.lane === lane && c.row === 0 && !c.gone && c.state !== 'rout') || null; }

  update(dt, alpha, info) {
    this.t += dt;
    const V = this.V;
    for (const c of this.list) {
      if (!c.gone || c.state === 'rout') this.place(c, dt, false, alpha, info);
      if (c.men.length > c.want && this.t > c.lag) this.thin(c, c.gone ? 6 : 1 + Math.floor((c.men.length - c.want) / 4));
      if (c.gone && this.t - c.gone > 2.4) c.men.length = 0;
    }
    this.list = this.list.filter(c => { if (c.gone && !c.men.length) { this.by.delete(c.id); return false; } return true; });
    for (const f of this.falls) f.t += dt;
    const done = this.falls.filter(f => f.t >= 0.42);
    if (done.length) { for (const f of done) this.onFall(f, V); this.falls = this.falls.filter(f => f.t < 0.42); }
  }

  // Walks every man of a company toward his place and chooses how he holds himself.
  place(c, dt, snap, alpha, info) {
    const V = this.V, u = c.u, t = this.t, y = snap ? c.y1 : lerp(c.y0, c.y1, alpha === undefined ? 1 : alpha), back = c.side === 0 ? 1 : -1;
    const run = c.state === 'charge' || c.state === 'pursue', hold = c.state === 'hold', rout = c.state === 'rout', horse = isHorse(c.type), wav = c.state === 'waver';
    c.lx = snap ? this.laneX(u) : c.lx + (this.laneX(u) - c.lx) * Math.min(1, dt * 2.6);
    const wall = info && info.lanes[u.lane] && info.lanes[u.lane].wall, on = !rout && u.row === 0 && u.wall && wall && wall.stands && wall.side === c.side;
    const shape = on ? 'walk' : u.row === 4 || u.row === 3 ? 'column' : 'line', S = slots(c.type, Math.max(1, c.men.length), shape);
    const k = V.k(y) * V.size, sy = V.y(y), cx = V.x(c.lx, y), n = c.men.length, tight = (run ? 0.84 : hold ? 0.9 : 1) * (u.row === 2 ? 0.74 : 1) * (n > 26 ? 0.95 : 1);
    let lead = (c.side === 0 ? 8.5 : 6.5) * k, W = null;
    if (on) W = wallShape(V, c.side, info.walls.level);
    if (u.row === 2) lead -= S[n - 1 < 0 ? 0 : n - 1][1] * k * 0.9;       // the reserve stands on its baseline, not behind it
    // a line in the melee heaves: both sides of a lane sway together, and a push leans on the other
    const heave = u.fighting && !on ? Math.sin(t * 1.7 + u.lane * 2.1) * 2.2 * k + (c.state === 'press' ? -back * 2.5 * k : 0) : 0;
    let mx = 0, my = 0;
    c.x = cx; c.y = sy; c.k = k; c.z = W ? W.y : 0;
    const rate = snap ? 1 : run ? 7 : rout ? 2.6 : u.fighting ? 5.5 : 4.2;
    for (let i = 0; i < n; i++) {
      const m = c.men[i], s = S[m.sl % S.length], rank = s[1];
      let tx = cx + s[0] * k * tight, ty = sy + back * (lead + rank * k * (run ? 0.86 : 1)) + heave, lift = 0;
      if (on) { ty = c.side === 0 ? W.walk + (2 + rank) * k : W.walk + (1.5 - rank) * k; }
      if (wav) { tx += m.wild[0] * 5 * k + Math.sin(t * 5 + m.ph * 9) * k; ty += back * m.wild[1] * 7 * k; }
      if (rout) { const since = Math.min(1, (t - (c.broke || t)) / 1.6); tx += m.wild[0] * 30 * k * since; ty += back * (m.wild[1] - 0.35) * 34 * k * since; }
      if (c.gone) ty = m.y + back * 40 * k;
      const ox = m.x, oy = m.y;
      if (snap) { m.x = tx; m.y = ty; m.ix = m.iy = 0; } else {
        const q = 1 - Math.exp(-rate * m.pace * dt), cap = (run ? 190 : rout ? 90 : 74) * k * dt;
        m.x += clamp((tx - m.x) * q, -cap, cap); m.y += clamp((ty - m.y) * q, -cap, cap);
        m.x += m.ix * dt; m.y += m.iy * dt; const damp = Math.exp(-6 * dt); m.ix *= damp; m.iy *= damp;
      }
      const going = dt > 0 ? Math.hypot(m.x - ox, m.y - oy) / dt : 0;
      m.still = going > 7 * k ? 0 : m.still + dt;
      // how he stands
      let pose = POSE.stand, turned = rout, jab = 0;
      const beat = (t * (run || rout ? 5.4 : 3.4) * m.pace + m.ph * 2) % 2;
      const walking = m.still < 0.12 && !snap;
      if (m.engine) pose = t - c.shotT < 0.7 ? POSE.strike : POSE.stand;
      else if (rout) pose = beat < 1 ? POSE.stepA : POSE.stepB;
      else if (u.fighting && rank < (horse ? 12 : 9)) {
        const p = (t * 1.35 * m.pace + m.ph) % 1;
        pose = p < 0.22 ? POSE.raise : p < 0.42 ? POSE.strike : p < 0.7 ? POSE.brace : POSE.stand;
        jab = p >= 0.22 && p < 0.42 ? -back * 3.2 * k : 0;
      } else if (walking) pose = beat < 1 ? POSE.stepA : POSE.stepB;
      else if (BOWS[c.type] && t - c.shotT < 0.9 && t - c.shotT > m.ph * 0.25) pose = t - c.shotT < 0.45 + m.ph * 0.2 ? POSE.raise : POSE.stand;
      else if (hold || on || (u.fighting && c.type === 'spears')) pose = BOWS[c.type] ? POSE.stand : POSE.brace;
      if (this.cheer === c.side && !rout && !m.engine && (t * 0.9 + m.ph * 3) % 1.6 < 0.75) pose = POSE.raise;
      if (wav && m.v === 1 && m.ph > 0.4) turned = true;
      if (this.calm && !walking && !u.fighting) jab = 0;
      if (walking && !this.calm) lift = Math.abs(Math.sin(beat * Math.PI)) * (horse ? 1.6 : 0.8) * k;
      m.k = k; m.lift = lift; m.jab = jab;
      m.col = pose; m.row = ((c.side === 0) === turned ? 3 : 0) + m.v;
      m.im = this.sheet(m.engine ? 'engine' : c.type, c.side);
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
      if (last !== m) last.sl = m.sl; // the rearmost man steps up into the gap
      c.men.splice(at, 1);
      this.falls.push({ kind: 1, x: m.x, y: m.y, z: m.z, k: m.k, im: m.im, v: m.row, t: 0, engine: m.engine });
    }
    c.shot = false;
  }
  // A blow that throws men about: a charge going home, a stone, fire. dir: which way the push goes on the screen.
  jolt(c, power, dir, only) {
    for (const m of c.men) { const p = power * (0.4 + this.r()) * (only && m.sl > only ? 0.4 : 1); m.iy += dir * p; m.ix += (this.r() - 0.5) * p * 0.9; }
  }
  collect(items) {
    for (const c of this.list) for (const m of c.men) items.push(m);
    for (const f of this.falls) items.push(f);
  }
  draw(g, m) {
    const S = m.im, k = m.k, p = m.kind === 1 ? POSE.topple : m.col, y = m.kind === 1 ? m.y : m.y - m.lift + m.jab;
    if (m.kind === 1) g.globalAlpha = 1 - Math.max(0, m.t - 0.3) * 4;
    g.drawImage(S.c, p * S.w * S.k, m.kind === 1 ? m.v * S.h * S.k : m.row * S.h * S.k, S.w * S.k, S.h * S.k, m.x - S.ox * k, y - S.oy * k, S.w * k, S.h * k);
    if (m.kind === 1) g.globalAlpha = 1;
  }
}
