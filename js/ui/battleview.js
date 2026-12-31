// The battlefield on one canvas. It is given the battle (B), what battleInfo says of it and the events of each tick, and
// draws. It never changes B and rolls its own dice, so it can be thrown away and built again from a saved battle at any
// moment. The rules of what may move and why are in docs/spec/art.md 8; the parts are in js/ui/battle/.
//
//   const v = createView(canvas, { owners: ['player', 'varkald'], charge: 'crown', calm: false })
//   v.start(B, info)               everything straight to where it stands
//   v.step(B, info, events)        after each tick
//   v.frame(dt, alpha, { lane })   every animation frame: dt in seconds of battle time, alpha 0..1 between two ticks
//   v.order(o, lane)               answers an order on the ground at once, also while paused
//   v.cheer(side)                  it is over, and that side has the field
//   v.fit()  v.destroy()  v.marks  (figures and particles drawn in the last frame)
import { lens, fetchPicture, paintField, paintAir, paintWall, wallShape } from './battle/ground.js';
import { Host } from './battle/host.js';
import { Effects, drawWarning, drawCast, drawWard, drawOrder } from './battle/effects.js';
import { bakeFlag, WAVES, POSE } from './battle/men.js';
import { wearOf, dice, dot, clamp, lerp, rgb } from './battle/paint.js';
import { unitGlyph, drawCharge } from './icons.js';

const LANES = [0, 1, 2], TAU = Math.PI * 2;
const glyphs = new Map();
function glyph(type) {                              // the unit's own icon, as a path for the canvas
  if (!glyphs.has(type)) { const d = /<path[^>]* d="([^"]+)"/.exec(unitGlyph(type)); glyphs.set(type, new Path2D(d ? d[1] : 'M12 4l8 8-8 8-8-8z')); }
  return glyphs.get(type);
}

export function createView(canvas, opt) {
  const g = canvas.getContext('2d', { alpha: false }), o = Object.assign({ owners: ['player', 'none'], charge: 'crown', calm: false }, opt);
  const grey = o.owners[1] === 'grey';
  let V, dpr, ground, air, host, fx, B = null, info = null, t = 0, walls = [], decals = [], flags = [], orders = [], wash = 0, commanders = [null, null], items = [], dropped = [], bed = null, lastCast = [null, null, null], trodden = [0, 0, 0], darkT = 0;

  // ---------- what the field remembers ----------
  // Kept in the field's own measures, so that it can be painted again when the phone changes the size of the page.
  const back = (x, y) => { const F = 0.3, q = (V.foot - y) / (V.foot - V.top) * (1 - F / 2), d = 100 * (1 - Math.sqrt(Math.max(0, 1 - 2 * F * q))) / F; return [(x - V.W / 2) / ((1.02 - 0.17 * d / 100) * V.lane), d]; };
  const paint = d => {
    const q = ground.g, y = V.y(d.y), k = V.k(d.y) * V.size, x = V.W / 2 + d.x * V.lane * (1.02 - 0.17 * d.y / 100);
    if (d.k === 'man') { const S = host.sheet(d.type, d.side); q.drawImage(S.c, POSE.fallen * S.w * S.k, d.v * S.h * S.k, S.w * S.k, S.h * S.k, x - S.ox * k, y - S.oy * k, S.w * k, S.h * k); } else if (d.k === 'arrow') {
      q.strokeStyle = 'rgba(178,170,152,0.5)'; q.lineWidth = 0.8; q.beginPath(); q.moveTo(x, y); q.lineTo(x + (d.v - 0.5) * 3.4 * k, y - 4.4 * k); q.stroke();
    } else if (d.k === 'scorch' || d.k === 'mud') {
      const r = d.r * k, f = q.createRadialGradient(0, 0, 0, 0, 0, r), a = d.k === 'mud' ? 0.075 : 0.5;
      f.addColorStop(0, 'rgba(5,5,7,' + a + ')'); f.addColorStop(0.6, 'rgba(6,5,6,' + a * 0.7 + ')'); f.addColorStop(1, 'rgba(8,6,6,0)');
      q.save(); q.translate(x, y); q.scale(1, 0.42); q.fillStyle = f; q.beginPath(); q.arc(0, 0, r, 0, TAU); q.fill(); q.restore();
    } else if (d.k === 'flag') {
      const S = flagOf(d.type, d.side); q.save(); q.translate(x, y); q.rotate(d.v ? 1.42 : -1.42); q.globalAlpha = 0.8;
      q.fillStyle = '#5a4a38'; q.fillRect(-0.7, -27 * k, 1.4, 27 * k); q.drawImage(S.c, 0, 0, S.w * S.k, S.h * S.k, 0, -28 * k, S.w * k, S.h * k); q.restore();
    }
  };
  const remember = d => { decals.push(d); if (decals.length > 620) decals.splice(0, 60); paint(d); };
  const mark = (k, x, y, extra) => { const [dx, dy] = back(x, y); remember(Object.assign({ k, x: dx, y: dy }, extra)); };
  const brush = { arrow: (x, y, v) => mark('arrow', x, y, { v }), scorch: (x, y, r) => mark('scorch', x, y, { r: r / (V.k(back(x, y)[1]) * V.size) }) };
  // A battle taken up again: the fallen are counted in B, so they can be laid out again near where their company fought.
  function layFallen() {
    const r = dice(B.set.terrain.length * 7 + (info ? info.units.length : 3));
    for (const u of B.units) {
      const lost = Math.min(30, Math.round((u.start - (u.st === 'ok' || u.st === 'rout' ? u.men : 0)) / 4.6));
      for (let i = 0; i < lost; i++) { const l = u.lane < 0 ? Math.floor(r() * 3) : u.lane; remember({ k: 'man', x: l - 1 + (r() - 0.5) * 0.74, y: clamp((B.set.wall ? (B.set.wall.side ? 68 : 32) : 50) + (r() - 0.5) * 22 + (u.side ? 3 : -3), 4, 96), type: u.type, side: u.side, v: Math.floor(r() * 6) }); }
    }
  }

  // ---------- flags ----------
  const flagArt = new Map();
  function flagOf(type, side) {                     // type: a company's, or 'lead' for the commander's own banner
    const key = type + side;
    if (!flagArt.has(key)) {
      const c = wearOf(o.owners[side]), lead = type === 'lead', ink = 'rgba(14,10,10,0.88)';
      flagArt.set(key, bakeFlag(c, lead ? 24 : 16, lead ? 17 : 12.5, dpr * 1.15, (q, x, y, s) => {
        if (lead) { drawCharge(q, o.owners[side], x, y, s * 1.12, { color: ink, charge: side === 0 ? o.charge : undefined }); return; }
        q.save(); q.translate(x, y); q.scale(s / 23, s / 23); q.translate(-12, -12); q.strokeStyle = ink; q.lineWidth = 2.5; q.lineCap = 'round'; q.lineJoin = 'round'; q.stroke(glyph(type)); q.restore();
      }, lead));
    }
    return flagArt.get(key);
  }
  function drawFlag(f) {
    const S = flagOf(f.type, f.side), k = f.k, tall = (f.lead ? 38 : 29) * k, slip = (1 - f.up) * tall * 0.46, shake = f.tremble && !o.calm ? Math.sin(t * 38) * 0.8 : 0;
    g.strokeStyle = 'rgba(6,7,10,0.85)'; g.lineWidth = 2.4 * k; g.beginPath(); g.moveTo(f.x, f.y); g.lineTo(f.x + shake, f.y - tall); g.stroke();
    g.strokeStyle = '#8d8069'; g.lineWidth = 1.2 * k; g.stroke();
    const n = o.calm ? 1 : Math.floor(t * (f.fast ? 13 : 8) + f.ph * WAVES) % WAVES;
    g.drawImage(S.c, n * S.w * S.k, 0, S.w * S.k, S.h * S.k, f.x + shake - S.pad * k, f.y - tall - S.pad * k + slip, S.w * k, S.h * k);
    g.fillStyle = f.lead ? '#f0d9a0' : '#9b8f79'; g.beginPath(); g.arc(f.x + shake, f.y - tall - 1.2 * k, (f.lead ? 2.1 : 1.3) * k, 0, TAU); g.fill();
  }
  function flagsUp() {
    flags = [];
    for (const c of host.list) {
      if (c.gone || !c.men.length) continue;
      if (c.state === 'rout') { if (!c.lost) { c.lost = true; mark('flag', c.mx, c.my + 4, { type: c.type, side: c.side, v: c.x > V.W / 2 ? 1 : 0 }); } continue; }
      if (c.lost) c.lost = false;                   // they turned round, and somebody picked it up
      const mid = c.men[Math.floor(c.men.length * 0.55)] || c.men[0], w = c.heart, onWall = c.z > 0;
      const fy = onWall ? c.men[0].y : c.my + (c.side === 0 ? 1.5 : -1) * c.k;
      c.fx = c.fx === undefined ? c.mx : lerp(c.fx, c.mx, 0.2); c.fy = c.fy === undefined ? fy : lerp(c.fy, fy, 0.25);
      flags.push({ kind: 3, type: c.type, side: c.side, x: c.fx, y: c.fy, z: onWall ? mid.z + 0.05 : c.fy, k: c.k * (c.row === 2 ? 0.86 : 1), up: clamp(w * 1.7, 0, 1), tremble: c.state === 'waver', fast: c.state === 'charge', ph: c.id.length * 0.3 + (c.id.charCodeAt(1) % 6) / 6 });
    }
    for (const s of [0, 1]) {
      const C = info.sides[s].commander, was = commanders[s];
      if (C.state !== 'ok' || (s === 1 && grey)) { if (was) { mark('flag', was.x, was.y, { type: 'lead', side: s, v: s }); fx.ring(was.x, was.y, 4, 60 * was.k, 0.9, 'rgba(240,217,160,0.7)', 2); commanders[s] = null; } continue; }
      const f = host.front(s, C.lane), y = f ? lerp(f.y0, f.y1, 1) : s ? 84 : 16, dir = s === 0 ? 1 : -1, k = V.k(y) * V.size, near = C.exposed ? 0 : 1;
      const x = V.x(C.lane, y, (C.lane === 2 ? -1 : 1) * V.lane * 0.40), wy = V.y(y) + dir * (14 + 14 * near) * k;
      const c = was || { x, y: wy, ph: s * 0.4 };
      c.moving = Math.abs(x - c.x) + Math.abs(wy - c.y) > 6; c.x = lerp(c.x, x, was ? 0.07 : 1); c.y = lerp(c.y, wy, was ? 0.07 : 1); c.k = k; commanders[s] = c;
      flags.push({ kind: 3, lead: true, type: 'lead', side: s, x: c.x - 5 * k, y: c.y - 1, z: c.y - 0.5, k, up: 1, ph: c.ph });
      const S = host.sheet(o.owners[s] === 'stonekin' ? 'menatarms' : 'knights', s);
      flags.push({ kind: 4, S, x: c.x, y: c.y, z: c.y, k: k * 1.08, row: s === 0 ? 0 : 3, col: c.moving ? (t * 6 % 2 < 1 ? 1 : 2) : C.exposed ? POSE.raise : 0 });
    }
  }

  // ---------- setting up, and setting up again ----------
  function fit() {
    const box = canvas.getBoundingClientRect(), W = Math.max(200, Math.round(box.width)), H = Math.max(110, Math.round(box.height)), d = Math.min(2, globalThis.devicePixelRatio || 1);
    if (V && V.W === W && V.H === H && dpr === d) return;
    V = lens(W, H); dpr = d;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    if (B) stage();
  }
  function stage() {                                 // everything baked for this battle at this size
    const set = B.set, seed = seedOf(B), look = { terrain: set.terrain, weather: set.weather, kind: set.kind, seed, grey };
    flagArt.clear();
    fetchPicture(set.terrain, () => { if (host && canvas.isConnected) { ground = paintField(V, dpr, look); for (const d of decals) paint(d); } });
    ground = paintField(V, dpr, look); air = paintAir(V, look);
    host = new Host({ V, k: dpr * Math.min(1.15, V.size), owners: o.owners, seed, calm: o.calm, onFall: f => { if (!f.engine) mark('man', f.x, Math.min(f.y, V.H - 4), { type: typeOf(f), side: sideOf(f), v: f.v }); } });
    const wet = set.weather === 'rain' || set.weather === 'snow' || set.terrain === 'marsh', e = { plains: [132, 110, 82], hills: [126, 112, 88], forest: [92, 88, 70], mountain: [132, 134, 138], coast: [150, 132, 104], marsh: [90, 96, 88] }[set.terrain];
    fx = new Effects({ V, dpr, seed, dusty: wet ? 0 : set.weather === 'heat' ? 1 : 0.7, dust: e, calm: o.calm });
    for (const d of decals) paint(d);
    walls = LANES.map(() => null); commanders = [null, null]; dropped = [];
    const r = dice(seed + 3); bed = Array.from({ length: 70 }, () => [r() * V.W, r() * V.H, 0.6 + r() * 0.8, r()]);
    host.sync(info, true); wallsUp();
  }
  // which sheet a falling man came from
  const typeOf = f => { for (const [k, v] of host.sheets) if (v === f.im) return k.slice(0, -1); return 'spears'; }, sideOf = f => { for (const [k, v] of host.sheets) if (v === f.im) return Number(k.slice(-1)); return 0; };
  const seedOf = b => (b.units.length * 7919 + Math.round((b.units[0] ? b.units[0].day : 1) * 1e6)) % 99991;         // one field for one battle, today and after a reload
  function wallsUp() {
    for (const l of LANES) {
      const w = info.lanes[l].wall;
      if (!w) continue;
      const state = !w.stands ? 2 : w.share < 0.5 ? 1 : 0;
      if (!walls[l] || walls[l].state !== state) { const S = paintWall(V, w.side, info.walls.level, l, state, dpr, 40 + B.set.terrain.length); walls[l] = { kind: 5, S, state, side: w.side, z: wallShape(V, w.side, info.walls.level).base }; }
    }
  }

  // ---------- the simulation's news ----------
  const middle = (c, w) => ({ x: c.x, y: c.y, w: (w || 74) * c.k, k: c.k });
  function events(ev) {
    for (const e of ev) {
      const a = host.by.get(e.from !== undefined ? e.from : e.u), b = host.by.get(e.to !== undefined ? e.to : e.target);
      switch (e.k) {
        case 'volley': if (a && b) {
          a.shotT = host.t; const n = e.massed ? 26 : 7; fx.volley(middle(a), middle(b, 66), n, !!e.massed, 0.12);
          b.lag = Math.max(b.lag, host.t + 0.62); b.shot = true;                                 // they fall when the arrows do
        } break;
        case 'shot': if (a) {
          a.shotT = host.t; const W = e.wall ? walls[e.l] : null, to = W ? { x: V.x(e.l, 72) + (fx.r() - 0.5) * V.lane * 0.5, y: W.z - 12, k: a.k } : b ? middle(b) : null;
          if (to) { fx.stone(middle(a), to, () => { if (b && !e.wall) host.jolt(b, 46, b.side ? -1 : 1, 8); }); if (b) { b.lag = host.t + 0.85; b.shot = true; } }
        } break;
        case 'impact': if (a && b) {
          const horse = a.type === 'riders' || a.type === 'knights', power = horse ? 110 : 60, x = (a.x + b.x) / 2, y = (a.y + b.y) / 2, k = b.k, dir = a.side === 0 ? -1 : 1;
          fx.puff(x, y + 4, horse ? 25 : 17, horse ? 14 : 7, 84 * k, 1); fx.spark(x, y - 6 * k, horse ? 22 : 9, 95 * k, 30);
          fx.flash.push({ x, y: y - 4, r: (horse ? 72 : 44) * k, t: 0, d: 0.32 }); fx.ring(x, y + 4, 12 * k, 74 * k, 0.55, 'rgba(236,222,196,0.5)', 1.6);
          if (e.reflected) { host.jolt(a, power * 1.1, -dir); host.jolt(b, power * 0.25, dir, 8); } else host.jolt(b, power * (e.braced ? 0.4 : 1), dir, 14);
        } break;
        case 'melee': { const c = host.by.get(e.a); if (c) { fx.spark(c.x, c.y - 6, 8, 70, 18); fx.puff(c.x, c.y + 3, 14, 5, 70 * c.k, 0.8); } break; }
        case 'order':
          if (e.o === 'rally') { const y = laneY(e.s, e.l), k = V.k(y) * V.size; fx.ring(V.x(e.l, y), V.y(y) + 8, 8, 72 * k, 0.8, e.s ? 'rgba(200,170,140,0.7)' : 'rgba(255,176,98,0.85)', 2.4); }
          break;
        case 'read': { const y = laneY(0, e.l < 0 ? 1 : e.l), k = V.k(y) * V.size; fx.ring(V.x(e.l < 0 ? 1 : e.l, y), V.y(y) + 6, 10, 60 * k, 0.7, 'rgba(240,217,160,0.9)', 2); break; }
        case 'rout': if (a) { fx.puff(a.x, a.y, 14, 6, 60 * a.k, 0.9); } break;
        case 'destroyed': if (a) fx.puff(a.x, a.y, 16, 6, 60 * a.k, 1); break;
        case 'spell': if (e.spell === 'courage') { wash = 1; for (const c of host.list) if (c.side === e.s) fx.spark(c.x, c.y, 3, 20, 50); washSide = e.s; } break;
        case 'spellHit': { const y = lastCast[e.l] === null ? laneY(1 - e.s, e.l) : lastCast[e.l], k = V.k(y) * V.size, x = V.x(e.l, y), yy = V.y(y) + 6; fx.burn(x, yy, k * 1.35, 1.7, 13, 48 * k); fx.burn(x, yy, k * 0.7, 6, 11, 52 * k); fx.spark(x, yy, 34, 90 * k, 90); fx.ring(x, yy, 12, 86 * k, 0.6, 'rgba(255,176,98,0.9)', 3); brush.scorch(x, yy, 54 * k); jolts(1 - e.s, e.l, 60); break; }
        case 'drake': if (e.phase === 'burn') jolts(1 - e.s, e.l, 70); break;
        case 'wall': { const w = walls[e.l]; if (w) { const x = w.S.x + w.S.w / 2; fx.dusty = Math.max(fx.dusty, 0.6); fx.puff(x, w.z - 8, 26, 16, w.S.w, 1.6); fx.spark(x, w.z - 10, 16, 80, 40); } break; }
        case 'cmd': fx.flash.push({ x: V.x(e.l, laneY(e.s, e.l)), y: V.y(laneY(e.s, e.l)), r: 50, t: 0, d: 0.5 }); break;
        default: break;
      }
    }
  }
  let washSide = 0;
  const jolts = (side, l, p) => { for (const c of host.list) if (c.side === side && c.lane === l && c.row < 2) { host.jolt(c, p, side ? -1 : 1); c.shot = true; } };
  const laneY = (s, l) => { const c = info.lanes[l].front[s] || info.lanes[l].support[s]; return c ? c.y : s ? 84 : 16; };
  function casts() {                                 // fire falls and the drake arrives on the tick they were promised for
    for (const c of info.casts) {
      if (c.kind === 'firestorm') lastCast[c.lane] = c.y;
      else if (c.left <= 0.9 && !fx.flight.some(f => f.lane === c.lane && f.side === c.side)) fx.fly(c.lane, c.side, c.y, c.left);
    }
  }

  // ---------- a frame ----------
  function weather(dt) {
    const w = B.set.weather, move = o.calm ? 0 : 1;
    if (w === 'rain') {
      g.strokeStyle = 'rgba(200,215,235,0.2)'; g.lineWidth = 1; g.beginPath();
      for (const p of bed) { p[1] += 760 * dt * p[2] * move; p[0] -= 200 * dt * p[2] * move; if (p[1] > V.H) { p[1] = -10; p[0] = fx.r() * V.W * 1.3; } g.moveTo(p[0], p[1]); g.lineTo(p[0] + 3.4 * p[2], p[1] - 13 * p[2]); } g.stroke();
    } else if (w === 'snow' || grey) {
      g.fillStyle = w === 'snow' ? 'rgba(226,234,246,0.62)' : 'rgba(181,176,166,0.5)'; g.beginPath();
      for (const p of bed) { p[1] += (w === 'snow' ? 34 : 16) * dt * p[2] * move; p[0] += Math.sin(t * 0.8 + p[3] * 9) * 9 * dt * move - 7 * dt * move; if (p[1] > V.H) { p[1] = -4; p[0] = fx.r() * V.W * 1.1; } if (p[0] < -4) p[0] = V.W; const s = p[2] * 1.7; g.rect(p[0], p[1], s, s); } g.fill();
    }
    if (w === 'fog' || grey) {
      const F = dot('fog', 64, [[0, 'rgba(150,164,180,0.30)'], [0.5, 'rgba(150,164,180,0.12)'], [1, 'rgba(150,164,180,0)']]);
      for (let i = 0; i < 5; i++) { const x = ((i * 0.31 + t * 0.006 * (i % 2 ? 1 : -1) * move) % 1.4 + 1.4) % 1.4 - 0.2, y = V.y([88, 74, 60, 46, 94][i]), W = V.W * (0.5 + 0.1 * i); g.drawImage(F, x * V.W - W / 2, y - 34, W, 68); }
    }
  }
  function lights() {                                // a torch by every flag: islands of warm ground in the dark
    g.globalCompositeOperation = 'lighter';
    for (const f of flags) if (f.kind === 3) {
      const cold = f.side === 1 && grey, fl = o.calm ? 0.9 : 0.86 + 0.09 * Math.sin(t * 9 + f.ph * 40) + 0.05 * Math.sin(t * 23 + f.ph * 90);
      fx.light(g, f.x + 6 * f.k, f.y + 2, (f.lead ? 88 : 70) * f.k, (f.side === 0 ? 1 : 0.62) * fl * (0.35 + 0.65 * f.up), cold);
    }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
  function floor(lane) {
    if (lane === undefined || lane === null) return;
    const q = V, x0 = [q.x(lane - 0.49, 0), q.x(lane - 0.49, 100)], x1 = [q.x(lane + 0.49, 0), q.x(lane + 0.49, 100)], f = g.createLinearGradient(0, q.H, 0, q.y(90));
    f.addColorStop(0, 'rgba(254,159,73,0.15)'); f.addColorStop(1, 'rgba(254,159,73,0)');
    g.fillStyle = f; g.beginPath(); g.moveTo(x0[0], q.H); g.lineTo(x0[1], q.y(100)); g.lineTo(x1[1], q.y(100)); g.lineTo(x1[0], q.H); g.fill();
    const e = g.createLinearGradient(0, q.H, 0, q.y(80)); e.addColorStop(0, 'rgba(244,138,58,0.6)'); e.addColorStop(1, 'rgba(244,138,58,0)');
    g.strokeStyle = e; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x0[0], q.H); g.lineTo(x0[1], q.y(100)); g.moveTo(x1[0], q.H); g.lineTo(x1[1], q.y(100)); g.stroke();
  }
  function ladders() {
    if (!info.walls.level) return;
    for (const l of LANES) {
      const w = info.lanes[l].wall, a = w.stands && info.lanes[l].front[1 - w.side];
      if (!a || !a.fighting || !walls[l]) continue;
      const W = wallShape(V, w.side, info.walls.level), S = host.sheet(a.type === 'knights' || a.type === 'riders' ? 'menatarms' : a.type, a.side);
      for (let i = 0; i < 3; i++) {
        const x = walls[l].S.x + walls[l].S.w * (0.2 + 0.3 * i), foot = w.side ? W.base + 4 : W.walk - 2, top = w.side ? W.walk - 5 * W.k : W.walk - 7 * W.k, lean = 5 * W.k;
        if (w.side) { g.strokeStyle = '#9a7f5c'; g.lineWidth = 1.1; g.beginPath(); for (const d of [-2.4, 2.4]) { g.moveTo(x + d * W.k - lean, foot); g.lineTo(x + d * W.k, top); } for (let q = 0.1; q < 1; q += 0.16) { const yy = lerp(foot, top, q), xx = x - lean * (1 - q); g.moveTo(xx - 2.4 * W.k, yy); g.lineTo(xx + 2.4 * W.k, yy); } g.stroke(); }
        const p = o.calm ? 0.5 : (t * 0.32 + i * 0.37) % 1, k = W.k * 0.95; if (p > 0.86 || !w.side) continue;
        g.drawImage(S.c, (p * 14 % 2 < 1 ? 1 : 2) * S.w * S.k, 0 + (a.side ? 3 : i % 3) * S.h * S.k, S.w * S.k, S.h * S.k, x - lean * (1 - p) - S.ox * k, lerp(foot, top + 4, p) - S.oy * k, S.w * k, S.h * k);
      }
    }
  }
  function frame(dt, alpha, see) {
    if (!B) return;
    const s = see || {}, live = s.still ? 0 : dt;
    t += dt;
    host.calm = fx.calm = o.calm;
    host.update(live, alpha, info); fx.update(live, brush);
    // dust behind anybody running, and the ground a long melee wears away
    if (live > 0) {
      for (const c of host.list) if (!c.gone && c.men.length && (c.state === 'charge' || c.state === 'pursue' || (c.state === 'rout' && fx.r() < 0.3)) && fx.r() < dt * 26) { const m = c.men[Math.floor(fx.r() * c.men.length)]; fx.puff(m.x, m.y + 2, 10 * c.k, 1, 8, 0.9); }
      darkT += live;
      if (darkT > 0.8) { darkT = 0; for (const l of LANES) if (info.lanes[l].melee && trodden[l]++ < 26) { const c = host.front(0, l); if (c) mark('mud', c.x + (fx.r() - 0.5) * 40, c.y + (fx.r() - 0.5) * 10, { r: 46 }); if (c && fx.r() < 0.7) fx.spark(c.x + (fx.r() - 0.5) * 60 * c.k, c.y - 6, 3, 50, 16); } }
    }
    flagsUp();
    const mine = LANES.map(l => (info.lanes[l].front[0] ? info.lanes[l].front[0].y : null)), theirs = LANES.map(l => (info.lanes[l].front[1] ? info.lanes[l].front[1].y : null));
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.drawImage(ground.c, 0, 0, V.W, V.H);
    if (!s.quiet) floor(s.lane);
    lights();
    for (const l of LANES) if (info.lanes[l].burning > 0 && live > 0 && fx.r() < 0.12 && fx.fires.length < 40) { const y = lastCast[l] === null ? 50 : lastCast[l], k = V.k(y) * V.size; fx.fires.push({ kind: 2, x: V.x(l, y) + (fx.r() - 0.5) * 90 * k, y: V.y(y) + (fx.r() - 0.3) * 26 * k, k: k * (0.5 + fx.r() * 0.5), t: 0, d: 0.9 + fx.r(), f: fx.r() * 8, z: 0 }); }
    if (!s.quiet && info.warning) drawWarning(g, V, fx, info.warning, mine, theirs, t);
    for (const c of info.casts) drawCast(g, V, fx, c, t);
    orders = orders.filter(q => (q.t += dt) < q.d); for (const q of orders) drawOrder(g, V, q, mine, theirs, t);
    fx.under(g);
    items.length = 0;
    host.collect(items); fx.collect(items); for (const f of flags) items.push(f); for (const w of walls) if (w) items.push(w);
    items.sort((a, b) => a.z - b.z);
    let past = false;
    for (const m of items) {
      if (m.kind < 2) host.draw(g, m); else if (m.kind === 2) fx.flame(g, m); else if (m.kind === 3) drawFlag(m); else if (m.kind === 4) g.drawImage(m.S.c, m.col * m.S.w * m.S.k, m.row * m.S.h * m.S.k, m.S.w * m.S.k, m.S.h * m.S.k, m.x - m.S.ox * m.k, m.y - m.S.oy * m.k, m.S.w * m.k, m.S.h * m.k);
      else { g.drawImage(m.S.c, m.S.x, m.S.y, m.S.c.width / dpr, m.S.c.height / dpr); if (!past) past = m; }
    }
    if (past) ladders();
    for (const l of LANES) for (const side of [0, 1]) if (info.lanes[l].ward[side] > 0) drawWard(g, V, l, laneY(side, l), side, info.lanes[l].ward[side], t);
    fx.over(g);
    if (wash > 0) { wash -= dt * 0.9; const y = V.y(washSide ? 72 : 26), f = g.createLinearGradient(0, y - 60, 0, y + 70), a = Math.max(0, Math.sin(wash * Math.PI)) * 0.5; f.addColorStop(0, 'rgba(255,150,70,0)'); f.addColorStop(0.5, 'rgba(255,160,80,' + a.toFixed(3) + ')'); f.addColorStop(1, 'rgba(255,150,70,0)'); g.globalCompositeOperation = 'lighter'; g.fillStyle = f; g.fillRect(0, y - 60, V.W, 130); g.globalCompositeOperation = 'source-over'; }
    g.drawImage(air.c, 0, 0, V.W, V.H);
    weather(dt);
    view.marks = items.length + fx.puffs.length + fx.arrows.length;
  }

  const view = {
    marks: 0, fit, frame,
    start(b, i) { B = b; info = i; decals = []; t = 0; fit(); stage(); layFallen(); casts(); },
    step(b, i, ev) { B = b; info = i; host.sync(i, false); events(ev); casts(); wallsUp(); },
    see(b, i) { B = b; info = i; },                  // an order while paused changes what is known, not where anyone is
    order(name, lane) { orders.push({ o: name, lane, t: 0, d: 0.7 }); },
    set(p) { Object.assign(o, p); },
    cheer(side) { host.cheer = side; },
    destroy() { B = null; ground = air = host = fx = null; walls = []; decals = []; canvas.width = canvas.height = 1; },
  };
  return view;
}
