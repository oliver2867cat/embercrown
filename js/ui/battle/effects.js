// Everything on the field that is not a man: arrows, dust, sparks, fire, the drake, and the marks on the ground that
// show what the enemy is about to do. Lights are pre-drawn dots laid on with 'lighter'; nothing is blurred at run time.
import { dot, sheet, dice, clamp, lerp, smooth } from './paint.js';
import { bakeDrake } from './men.js';

const MAX = { puffs: 60, sparks: 90, arrows: 150 };
const TAU = Math.PI * 2;

let flameSheet = null;
const FLAMES = 8;
function flames(k) {                                // eight frames of one tongue of fire
  if (flameSheet) return flameSheet;
  const S = sheet(30 * FLAMES, 46, k), g = S.g, r = dice(5);
  g.globalCompositeOperation = 'lighter';
  for (let f = 0; f < FLAMES; f++) for (let i = 0; i < 16; i++) {
    const p = ((i / 16) + f / FLAMES) % 1, x = f * 30 + 15 + Math.sin(i * 2.4 + p * 5) * 4.4 * p + (r() - 0.5) * 4, y = 40 - p * 32, q = (1 - p) * 8.5 + 1.2;
    const h = g.createRadialGradient(x, y, 0, x, y, q);
    h.addColorStop(0, 'rgba(255,' + Math.round(205 - p * 120) + ',' + Math.round(110 - p * 85) + ',' + (0.30 * (1 - p * 0.72)).toFixed(2) + ')'); h.addColorStop(1, 'rgba(190,40,8,0)');
    g.fillStyle = h; g.fillRect(f * 30, 0, 30, 46);
  }
  S.w = 30; return flameSheet = S;
}
const glow = () => dot('glow', 32, [[0, 'rgba(255,196,120,0.95)'], [0.2, 'rgba(255,140,60,0.5)'], [0.55, 'rgba(226,96,31,0.16)'], [1, 'rgba(226,96,31,0)']]);
const pool = () => dot('pool', 64, [[0, 'rgba(255,150,70,0.42)'], [0.35, 'rgba(236,110,40,0.2)'], [1, 'rgba(226,96,31,0)']]);
const cool = () => dot('cool', 64, [[0, 'rgba(150,180,220,0.34)'], [0.4, 'rgba(120,150,200,0.12)'], [1, 'rgba(120,150,200,0)']]);

export class Effects {
  constructor(o) {                                  // o: { V, dpr, seed, dusty (0..1), dust: [r, g, b], calm }
    Object.assign(this, o); this.t = 0; this.r = dice(o.seed + 5);
    this.puffs = []; this.sparks = []; this.arrows = []; this.fires = []; this.rings = []; this.flight = []; this.flash = [];
    this.puffArt = dot('puff' + o.dust.join(), 32, [[0, 'rgba(' + o.dust.join() + ',0.5)'], [0.5, 'rgba(' + o.dust.join() + ',0.2)'], [1, 'rgba(' + o.dust.join() + ',0)']]);
    flames(o.dpr);
  }
  puff(x, y, size, n, spread, life) {
    if (this.dusty <= 0) return;
    for (let i = 0; i < n && this.puffs.length < MAX.puffs; i++) this.puffs.push({ x: x + (this.r() - 0.5) * spread, y: y + (this.r() - 0.5) * spread * 0.3, s: size * (0.6 + this.r() * 0.8), t: 0, d: (life || 0.8) * (0.7 + this.r() * 0.6), vx: (this.r() - 0.5) * 16, vy: -5 - this.r() * 7 });
  }
  spark(x, y, n, power, up) {
    for (let i = 0; i < n && this.sparks.length < MAX.sparks; i++) { const a = this.r() * TAU, p = power * (0.3 + this.r()); this.sparks.push({ x, y, vx: Math.cos(a) * p, vy: Math.sin(a) * p * 0.5 - (up || 0) * (0.4 + this.r()), t: 0, d: 0.35 + this.r() * 0.55 }); }
  }
  ring(x, y, r0, r1, d, c, w) { this.rings.push({ x, y, r0, r1, d, c, w: w || 2, t: 0 }); }
  // from and to: { x, y, w } where the bows stand and where the arrows fall. fire: a great volley burns as it comes.
  volley(from, to, n, fire, wait) {
    for (let i = 0; i < n && this.arrows.length < MAX.arrows; i++) {
      const x0 = from.x + (this.r() - 0.5) * from.w, x1 = to.x + (this.r() - 0.5) * to.w, y1 = to.y + (this.r() - 0.5) * 18 * to.k, far = Math.hypot(x1 - x0, y1 - from.y);
      this.arrows.push({ x0, y0: from.y - 11 * from.k, x1, y1, t: -(wait || 0) - this.r() * (fire ? 0.28 : 0.4), d: 0.5 + far / 700, h: 26 + far * 0.3, fire, p: { x: 0, y: 0 } });
    }
  }
  stone(from, to, hit) { this.arrows.push({ x0: from.x, y0: from.y - 14 * from.k, x1: to.x, y1: to.y, t: 0, d: 0.85, h: 95, stone: true, hit, p: { x: 0, y: 0 } }); }
  burn(x, y, k, seconds, n, wide) {
    for (let i = 0; i < n; i++) { const a = this.r() * TAU, q = Math.sqrt(this.r()); this.fires.push({ kind: 2, x: x + Math.cos(a) * q * wide, y: y + Math.sin(a) * q * wide * 0.4, k: k * (0.75 + this.r() * 0.9), t: -this.r() * 0.25, d: seconds * (0.55 + this.r() * 0.45), f: this.r() * FLAMES, z: 0 }); }
    this.flash.push({ x, y, r: wide * 2.2, t: 0, d: 0.6 });
  }
  // the drake crosses a lane. lands: seconds until its fire reaches (x, y)
  fly(lane, side, y, lands) { if (!this.art) this.art = bakeDrake(this.dpr); this.flight.push({ lane, side, y, t: -lands, lit: 0 }); }

  update(dt, ground) {
    this.t += dt;
    const step = list => { let j = 0; for (const p of list) { p.t += dt; if (p.t < p.d) list[j++] = p; } list.length = j; };
    for (const p of this.puffs) { p.x += p.vx * dt; p.y += p.vy * dt; }
    for (const p of this.sparks) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 46 * dt; p.vx *= 0.985; }
    for (const a of this.arrows) if (a.t + dt >= a.d) {
      if (a.stone) { this.puff(a.x1, a.y1, 16, 7, 22, 0.9); this.spark(a.x1, a.y1, 5, 60, 40); if (a.hit) a.hit(); } else if (this.r() < 0.5) ground.arrow(a.x1, a.y1, this.r());
      if (a.fire && this.r() < 0.5) this.spark(a.x1, a.y1, 1, 30, 20);
    }
    for (const f of this.fires) if (this.r() < dt * 1.1) this.spark(f.x, f.y - 14 * f.k, 1, 14, 46);
    step(this.puffs); step(this.sparks); step(this.arrows); step(this.fires); step(this.rings); step(this.flash);
    for (const f of this.flight) {
      f.t += dt;
      const V = this.V, go = f.side === 0 ? 1 : -1, at = f.y + go * f.t * 62;                     // its place over the field, in paces
      if (f.t > -0.34 && f.t < 0.42 && f.t - f.lit > 0.07) { f.lit = f.t; const yy = clamp(at + go * 6, 2, 98), k = V.k(yy) * V.size; this.burn(V.x(f.lane, yy), V.y(yy), k * 1.15, 1.5, 4, 26 * k); ground.scorch(V.x(f.lane, yy), V.y(yy), 24 * k); }
    }
    this.flight = this.flight.filter(f => f.t < 1.9);
  }

  // ---------- light and marks on the ground, under everybody's feet ----------
  light(g, x, y, r, a, cold) { g.globalAlpha = a; g.drawImage(cold ? cool() : pool(), x - r, y - r * 0.52, r * 2, r * 1.04); }
  under(g) {
    for (const f of this.flight) {                 // the shadow comes first, as it should
      const V = this.V, at = f.y + (f.side === 0 ? 1 : -1) * f.t * 62, k = V.k(at) * V.size, x = V.x(f.lane, at) + 26 * k, y = V.y(at) + 30 * k;
      this.wings(g, x, y, k * 0.86, f, 'rgba(2,3,5,0.5)');
    }
    g.globalCompositeOperation = 'lighter';
    for (const f of this.fires) if (f.t > 0) this.light(g, f.x, f.y, 34 * f.k, 0.4 * Math.min(1, (f.d - f.t) * 1.5));
    g.globalCompositeOperation = 'source-over';
    for (const q of this.rings) {
      const p = q.t / q.d, r = lerp(q.r0, q.r1, smooth(p));
      g.globalAlpha = 1 - p; g.strokeStyle = q.c; g.lineWidth = q.w; g.beginPath(); g.ellipse(q.x, q.y, r, r * 0.42, 0, 0, TAU); g.stroke();
    }
    g.globalAlpha = 1;
  }
  collect(items) { for (const f of this.fires) if (f.t > 0) { f.z = f.y; items.push(f); } }
  flame(g, f) {
    const S = flameSheet, n = Math.floor(f.f + this.t * 11) % FLAMES, a = Math.min(1, f.t * 6, (f.d - f.t) * 2), k = f.k * (0.7 + a * 0.45);
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = a;
    g.drawImage(S.c, n * 30 * S.k, 0, 30 * S.k, 46 * S.k, f.x - 15 * k, f.y - 41 * k, 30 * k, 46 * k);
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
  wings(g, x, y, k, f, shadow) {
    const A = this.art, beat = 0.72 + 0.3 * Math.sin(this.t * 9), up = f.side === 0;
    g.save(); g.translate(x, y); g.scale(k, up ? k : -k);
    if (shadow) { g.fillStyle = shadow; g.beginPath(); g.ellipse(0, 6, 9, 58, 0, 0, TAU); g.fill(); g.beginPath(); for (const s of [-1, 1]) { g.moveTo(0, -20); g.quadraticCurveTo(s * 45 * beat, -52, s * 96 * beat, -40); g.quadraticCurveTo(s * 60 * beat, -5, 0, 14); } g.fill(); } else {
      for (const s of [-1, 1]) { g.save(); g.scale(s * beat, 1); g.drawImage(A.wing.c, 4, -62, 96, 92); g.restore(); }
      g.drawImage(A.body.c, -22, -66, 44, 130);
    }
    g.restore();
  }

  over(g) {
    for (const p of this.puffs) { const q = p.t / p.d, s = p.s * (0.7 + q); g.globalAlpha = (1 - q) * this.dusty; g.drawImage(this.puffArt, p.x - s, p.y - s * 0.7, s * 2, s * 1.4); }
    g.globalAlpha = 1;
    // arrows: one path for the shafts, one for their shadows, one for the burning
    const live = this.arrows.filter(a => a.t > 0);
    if (live.length) {
      const at = (a, q, o) => { o.x = lerp(a.x0, a.x1, q); o.y = lerp(a.y0, a.y1, q) - a.h * 4 * q * (1 - q); return o; }, o1 = {}, o2 = {};
      g.lineWidth = 1; g.strokeStyle = 'rgba(3,4,7,0.35)'; g.beginPath();
      for (const a of live) { const q = a.t / a.d, x = lerp(a.x0, a.x1, q), y = lerp(a.y0 + 10, a.y1, q); g.moveTo(x, y); g.lineTo(x + 2, y + 2); } g.stroke();
      for (const fire of [false, true]) {
        g.strokeStyle = fire ? 'rgba(255,176,92,0.95)' : 'rgba(214,206,190,0.85)'; g.lineWidth = fire ? 1.4 : 1; g.beginPath(); let any = false;
        for (const a of live) if (!a.stone && !!a.fire === fire) { const q = a.t / a.d; at(a, q, o1); at(a, Math.max(0, q - 0.05), o2); g.moveTo(o2.x, o2.y); g.lineTo(o1.x, o1.y); a.p.x = o1.x; a.p.y = o1.y; any = true; }
        if (any) g.stroke();
      }
      g.globalCompositeOperation = 'lighter';
      const G = glow(); live.forEach((a, i) => { if (a.fire && i % 2) g.drawImage(G, a.p.x - 7, a.p.y - 7, 14, 14); });
      g.globalCompositeOperation = 'source-over';
      for (const a of live) if (a.stone) { at(a, a.t / a.d, o1); g.fillStyle = '#23262c'; g.beginPath(); g.arc(o1.x, o1.y, 3.4, 0, TAU); g.fill(); g.fillStyle = 'rgba(190,205,230,0.7)'; g.beginPath(); g.arc(o1.x - 1, o1.y - 1, 1.3, 0, TAU); g.fill(); }
    }
    g.globalCompositeOperation = 'lighter';
    if (this.sparks.length) { g.fillStyle = 'rgba(255,176,98,0.9)'; g.beginPath(); for (const p of this.sparks) { const s = 1.7 * (1 - p.t / p.d) + 0.4; g.rect(p.x - s / 2, p.y - s / 2, s, s); } g.fill(); }
    const G = glow();
    for (const f of this.flash) { const q = f.t / f.d; g.globalAlpha = (1 - q) * 0.75; g.drawImage(G, f.x - f.r, f.y - f.r * 0.7, f.r * 2, f.r * 1.4); }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    for (const f of this.flight) {
      const V = this.V, at = f.y + (f.side === 0 ? 1 : -1) * f.t * 62, k = V.k(at) * V.size, x = V.x(f.lane, at), y = V.y(at) - 34 * k;
      if (f.t > -0.4 && f.t < 0.5) { g.globalCompositeOperation = 'lighter'; const r = 60 * k; g.globalAlpha = 0.8; g.drawImage(G, x - r, y + (f.side === 0 ? -80 : 20) * k - r * 0.4, r * 2, r * 1.6); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
      this.wings(g, x, y, k * 1.05, f, null);
    }
  }
}

// ---------------------------------------------------------------------------------------------
// Marks on the ground: a declared move, drawn where it will go, before it goes there.
const INK = { bad: '238,84,58', warn: '232,184,96', frost: '150,186,222', ash: '190,186,178', ember: '255,150,70' };
export function chevrons(g, V, path, o) {                  // path(q) -> [x, y, k, dx, dy]; o: { n, ink, a, t, w }
  g.lineJoin = 'miter';
  for (let i = 0; i < o.n; i++) {
    const q = ((i + (o.t * (o.v || 0.9)) % 1) / o.n), [x, y, k, dx, dy] = path(q), a = o.a * Math.sin(Math.min(1, q * 1.15) * Math.PI) ** 0.6, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, w = (o.w || 17) * k, l = w * 0.62;
    if (!(a > 0.02)) continue;
    const nx = -uy, ny = ux * 0.5;                  // across the way it goes, flattened as the ground is
    g.fillStyle = 'rgba(' + INK[o.ink] + ',' + a.toFixed(3) + ')';
    g.beginPath(); g.moveTo(x + ux * l, y + uy * l); g.lineTo(x + nx * w, y + ny * w * 1.0 - uy * l * 0.4); g.lineTo(x + nx * w, y + ny * w - uy * l * 1.2); g.lineTo(x, y + uy * l * 0.1); g.lineTo(x - nx * w, y - ny * w - uy * l * 1.2); g.lineTo(x - nx * w, y - ny * w - uy * l * 0.4); g.closePath(); g.fill();
  }
}
const lanePath = (V, l, y0, y1, dx) => q => { const y = lerp(y0, y1, q), k = V.k(y) * V.size; return [V.x(l, y, dx), V.y(y), k, 0, y1 < y0 ? 1 : -1]; };
function target(g, V, l, y, ink, share, t, wide) {
  const k = V.k(y) * V.size, x = V.x(l, y), sy = V.y(y) + 8 * k, r = (wide || 46) * k;
  const c = INK[ink], G = dot('aim' + ink, 48, [[0, 'rgba(' + c + ',0.5)'], [0.55, 'rgba(' + c + ',0.24)'], [1, 'rgba(' + c + ',0)']]), R = r * 1.18;
  g.globalAlpha = 0.62 + 0.24 * Math.sin(t * 6); g.drawImage(G, x - R, sy - R * 0.45, R * 2, R * 0.9); g.globalAlpha = 1;        // where it will land, lit on the ground
  const r2 = r * (0.96 + share * 0.8); g.lineWidth = 2; g.strokeStyle = 'rgba(' + c + ',' + (0.62 - share * 0.45).toFixed(2) + ')'; g.beginPath(); g.ellipse(x, sy, r2, r2 * 0.42, 0, 0, TAU); g.stroke();       // and it closes as the time runs out
}
function shieldLine(g, V, l, y, ink, a, side) {
  const k = V.k(y) * V.size, x = V.x(l, y), sy = V.y(y) + (side === 0 ? -7 : 14) * k, w = 46 * k;
  g.lineCap = 'round'; for (const [wide, q] of [[9, 0.16], [5, 0.24], [1.8, 0.5]]) { g.strokeStyle = 'rgba(' + INK[ink] + ',' + (a * q).toFixed(3) + ')'; g.lineWidth = wide * k; g.beginPath(); g.moveTo(x - w, sy + (side === 0 ? 7 : -7) * k); g.quadraticCurveTo(x, sy + (side === 0 ? -5 : 5) * k, x + w, sy + (side === 0 ? 7 : -7) * k); g.stroke(); }
}
// w: battleInfo().warning. mine, theirs: y of each side's front in every lane (or null)
export function drawWarning(g, V, fx, w, mine, theirs, t) {
  const lanes = w.lane === null ? [0, 1, 2] : [w.lane], near = 1 - w.share, a = 0.42 + near * 0.45;
  for (const l of lanes) {
    const ty = theirs[l] === null ? 78 : theirs[l], my = mine[l] === null ? 22 : mine[l], gap = Math.max(6, ty - my);
    switch (w.kind) {
      case 'charge': case 'allout': case 'recharge': case 'surge': case 'press': {
        const short = w.kind === 'press' || gap < 14, from = short ? my + 13 : ty - 2, to = short ? my - 4 : my + 3;
        chevrons(g, V, lanePath(V, l, from, to), { n: short ? 3 : clamp(Math.round(gap / 7), 3, 7), ink: w.kind === 'surge' ? 'ash' : 'bad', a, t: t * (1 + near), w: w.kind === 'press' ? 24 : 18 });
        if (!short) target(g, V, l, my, w.kind === 'surge' ? 'ash' : 'bad', w.share, t, 42);
        break;
      }
      case 'volley': target(g, V, l, my, 'warn', w.share, t); break;
      case 'strike': { const s = l === 2 ? 1 : -1; chevrons(g, V, q => { const y = lerp(ty + 15, my - 5, q), k = V.k(y) * V.size, bow = Math.sin(q * Math.PI * 0.86) * V.lane * 0.46 * s; return [V.x(l, y, bow), V.y(y), k, -s * Math.cos(q * Math.PI) * -0.5, 1]; }, { n: 6, ink: 'bad', a, t: t * 1.3, w: 11 }); break; }
      case 'reserve': chevrons(g, V, lanePath(V, l, 98, ty + 4), { n: 3, ink: 'warn', a: a * 0.75, t, w: 14 }); break;
      case 'fall': chevrons(g, V, lanePath(V, l, ty - 3, ty + 16), { n: 3, ink: 'frost', a: a * 0.8, t, w: 15 }); break;
      case 'hold': shieldLine(g, V, l, ty, 'frost', 0.4 + near * 0.5, 1); break;
      case 'rally': case 'courage': case 'ward': target(g, V, l, ty, w.kind === 'rally' ? 'warn' : 'ember', w.share, t, 40); break;
      case 'pall': target(g, V, l, my, 'frost', w.share, t, 54); g.globalAlpha = 0.5 * near; { const k = V.k(my) * V.size; g.fillStyle = '#05070a'; g.beginPath(); g.ellipse(V.x(l, my), V.y(my) + 6, 56 * k, 24 * k, 0, 0, TAU); g.fill(); } g.globalAlpha = 1; break;
      default: break;                               // fire and the drake are drawn from casts, whoever called them
    }
  }
}
// fire on its way, yours or theirs: the ground glows where it will fall. The drake's shadow turns over its lane.
export function drawCast(g, V, fx, c, t) {
  const k = V.k(c.y) * V.size, x = V.x(c.lane, c.y), y = V.y(c.y) + 6 * k, near = 1 - clamp(c.left / (c.kind === 'drake' ? 6 : 5), 0, 1);
  if (c.kind === 'drake') {
    const a = t * 1.5, r = 46 * k, sx = x + Math.cos(a) * r, sy = y + Math.sin(a) * r * 0.42, s = k * (0.42 + near * 0.3);
    g.save(); g.translate(sx, sy); g.rotate(Math.atan2(Math.cos(a) * 0.42, -Math.sin(a))); g.fillStyle = 'rgba(2,3,5,' + (0.4 + near * 0.3).toFixed(2) + ')';
    g.beginPath(); g.ellipse(0, 0, 40 * s, 6 * s, 0, 0, TAU); g.moveTo(10 * s, 0); g.quadraticCurveTo(-2 * s, -58 * s, -26 * s, -62 * s); g.quadraticCurveTo(-22 * s, -20 * s, -14 * s, 0); g.quadraticCurveTo(-22 * s, 20 * s, -26 * s, 62 * s); g.quadraticCurveTo(-2 * s, 58 * s, 10 * s, 0); g.fill(); g.restore();
    target(g, V, c.lane, c.y, c.side ? 'bad' : 'ember', 1 - near, t, 50); return;
  }
  g.globalCompositeOperation = 'lighter'; fx.light(g, x, y, (50 + near * 26) * k, (0.35 + near * 0.65) * (0.85 + 0.15 * Math.sin(t * 17))); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  target(g, V, c.lane, c.y, c.side ? 'bad' : 'ember', 1 - near, t, 48);
  if (!fx.calm && fx.r() < 0.35 + near * 0.4) fx.spark(x + (fx.r() - 0.5) * 80 * k, y, 1, 10, 34 + near * 40);
}
export function drawWard(g, V, l, y, side, left, t) {
  const k = V.k(y) * V.size, x = V.x(l, y), sy = V.y(y) + (side === 0 ? -9 : 12) * k, w = V.lane * 0.46 * V.k(y), a = Math.min(1, left) * (0.42 + 0.1 * Math.sin(t * 2.4));
  g.globalCompositeOperation = 'lighter';
  const f = g.createLinearGradient(0, sy - 34 * k, 0, sy); f.addColorStop(0, 'rgba(255,150,70,0)'); f.addColorStop(1, 'rgba(255,140,60,' + (a * 0.34).toFixed(3) + ')');
  g.fillStyle = f; g.beginPath(); g.moveTo(x - w, sy + 6 * k); g.quadraticCurveTo(x, sy - 8 * k, x + w, sy + 6 * k); g.lineTo(x + w * 0.96, sy - 24 * k); g.quadraticCurveTo(x, sy - 42 * k, x - w * 0.96, sy - 24 * k); g.fill();
  g.strokeStyle = 'rgba(255,190,110,' + a.toFixed(3) + ')'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x - w, sy + 6 * k); g.quadraticCurveTo(x, sy - 8 * k, x + w, sy + 6 * k); g.stroke();
  g.globalCompositeOperation = 'source-over';
}
// Your own order, answered on the ground for half a second
export function drawOrder(g, V, o, mine, theirs, t) {
  const p = o.t / o.d, a = 0.85 * (1 - p), y = mine[o.lane] === null ? 20 : mine[o.lane], ty = theirs[o.lane] === null ? 90 : theirs[o.lane];
  if (o.o === 'charge') chevrons(g, V, lanePath(V, o.lane, y, Math.min(y + 34, Math.max(y + 12, ty))), { n: 4, ink: 'ember', a, t: t * 2.4, w: 17 });
  else if (o.o === 'fall') chevrons(g, V, lanePath(V, o.lane, y + 2, Math.max(3, y - 16)), { n: 3, ink: 'ember', a, t: t * 1.6, w: 15 });
  else if (o.o === 'reserve') chevrons(g, V, lanePath(V, o.lane, 2, Math.max(12, y - 8)), { n: 3, ink: 'ember', a, t: t * 1.8, w: 13 });
  else if (o.o === 'hold') shieldLine(g, V, o.lane, y, 'ember', a, 0);
}
