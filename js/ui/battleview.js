// The battlefield on one canvas. It is given the battle (B), what battleInfo says of it and the events of each tick, and
// draws. It never changes B and rolls its own dice, so it can be thrown away and built again from a saved battle at any
// moment. The rules of what may move and why are in docs/spec/art.md 8; the parts are in js/ui/battle/.
//
//   const v = createView(canvas, { owners: ['player', 'varkald'], charge: 'crown', calm: false })
//   v.start(B, info)               everything straight to where it stands
//   v.step(B, info, events)        after each tick
//   v.frame(dt, alpha, { lane })   every animation frame: dt in seconds of battle time, alpha 0..1 between two ticks
//   v.order(o, lane)               answers an order on the ground at once, also while paused
//   v.name(ids, seconds)           writes the names of these companies over their heads for a while
//   v.cheer(side)                  it is over, and that side has the field
//   v.busy()                       true while something still has to be painted or is moving by itself
//   v.fit()  v.destroy()  v.marks  (figures and particles drawn in the last frame)
import { placeNames } from './battle/names.js';
import { lens, fetchPicture, paintField, paintAir, paintWall, paintTown, paintBarricade, wallShape, hourOf } from './battle/ground.js';
import { Host, stamp } from './battle/host.js';
import { Effects, chevrons, drawWarning, drawCast, drawWard, drawOrder } from './battle/effects.js';
import { bakeFlag, WAVES, POSE } from './battle/men.js';
import { wearOf, dice, dot, clamp, lerp, rgb, css } from './battle/paint.js';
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
  let V, dpr, ground, air, host, fx, B = null, info = null, t = 0, walls = [], decals = [], flags = [], orders = [], wash = 0, commanders = [null, null], shown = false, items = [], dropped = [], bed = null, lastCast = [null, null, null], trodden = [0, 0, 0], darkT = 0, jobs = [], shake = 0, names = [], town = null, townKey = '', carts = [null, null, null], seam = [50, 50, 50], breath = 0, gateWas = 1, gateHit = 0, guests = [], hurt = [0, 0, 0];
  const foe = wearOf(o.owners[1]), chill = grey ? '#9fc0e8' : foe;

  // ---------- painted a little at a time ----------
  function work(ms) {
    const end = performance.now() + ms;
    while (jobs.length) { if (jobs[0].next().done) jobs.shift(); if (performance.now() > end) return; }
    if (host && host.wanted.length) jobs.push(host.work());
  }

  // ---------- what the field remembers ----------
  // Kept in the field's own measures, so that it can be painted again when the phone changes the size of the page.
  const back = (x, y) => { const d = V.depth(y); return [(x - V.W / 2) / ((1.02 - 0.17 * d / 100) * V.lane), d]; };
  const paint = d => {
    if (!ground) return;                             // when the ground is ready, everything that is remembered goes onto it
    const q = ground.g, y = V.y(d.y), k = V.k(d.y) * V.man, x = V.W / 2 + d.x * V.lane * (1.02 - 0.17 * d.y / 100);
    if (d.k === 'man') { const S = host.sheet(d.type, d.side); if (S) stamp(q, S, POSE.fallen, d.v, x, y, k); } else if (d.k === 'arrow') {
      const X = x + (((d.v * 7.3) % 1) - 0.5) * 24 * k, Y = y + (((d.v * 3.7) % 1) - 0.5) * 12 * k; q.strokeStyle = 'rgba(4,5,8,0.4)'; q.lineWidth = 1.5 * k; q.beginPath(); q.moveTo(X, Y); q.lineTo(X + (d.v - 0.5) * 7 * k, Y - 6 * k); q.stroke(); q.strokeStyle = 'rgba(176,164,138,0.42)'; q.lineWidth = 0.8 * k; q.stroke();
    } else if (d.k === 'spear') {
      const a = (d.v - 0.5) * 1.6 + (d.v > 0.5 ? 0 : Math.PI), l = 15 * k; q.lineCap = 'round'; for (const [w, c] of [[1.9, 'rgba(4,5,8,0.5)'], [0.9, '#6b573f']]) { q.strokeStyle = c; q.lineWidth = w * k; q.beginPath(); q.moveTo(x - Math.cos(a) * l, y - Math.sin(a) * l * 0.4); q.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l * 0.4); q.stroke(); }
    } else if (d.k === 'scorch' || d.k === 'mud') {
      const r = d.r * V.k(d.y) * V.size, f = q.createRadialGradient(0, 0, 0, 0, 0, r), a = d.k === 'mud' ? 0.06 : 0.5;
      f.addColorStop(0, 'rgba(5,5,7,' + a + ')'); f.addColorStop(0.6, 'rgba(6,5,6,' + a * 0.7 + ')'); f.addColorStop(1, 'rgba(8,6,6,0)');
      q.save(); q.translate(x, y); q.scale(1, 0.42); q.fillStyle = f; q.beginPath(); q.arc(0, 0, r, 0, TAU); q.fill(); q.restore();
    } else if (d.k === 'flag') {
      const S = flagOf(d.type, d.side); q.save(); q.translate(x, y); q.rotate(d.v ? 1.42 : -1.42); q.globalAlpha = 0.85;
      q.fillStyle = '#5a4a38'; q.fillRect(-0.9, -40 * k, 1.8, 40 * k); q.drawImage(S.c, 0, 0, S.w * S.k, S.h * S.k, 0, -42 * k, S.w * k, S.h * k); q.restore();
    }
  };
  const remember = d => { decals.push(d); if (decals.length > 520) decals.splice(0, 60); paint(d); };
  const mark = (k, x, y, extra) => { const [dx, dy] = back(x, y); remember(Object.assign({ k, x: dx, y: dy }, extra)); };
  const brush = { arrow: (x, y, v) => mark('arrow', x, y, { v }), scorch: (x, y, r) => mark('scorch', x, y, { r: r / (V.k(back(x, y)[1]) * V.size) }) };
  // A battle taken up again: the fallen are counted in B, so they can be laid out again near where their company fought.
  function layFallen() {
    const r = dice(B.set.terrain.length * 7 + Math.round(B.sides[0].val0));
    for (const u of B.units) {
      const lost = Math.min(18, Math.round((u.start - (u.st === 'ok' || u.st === 'rout' ? u.men : 0)) / 7.5));
      for (let i = 0; i < lost; i++) { const l = u.lane < 0 ? Math.floor(r() * 3) : u.lane; decals.push({ k: 'man', x: l - 1 + (r() - 0.5) * 0.74, y: clamp((B.set.wall ? (B.set.wall.side ? 68 : 32) : 50) + (r() - 0.5) * 22 + (u.side ? 3 : -3), 4, 96), type: u.type, side: u.side, v: Math.floor(r() * 6) }); }
    }
  }

  // ---------- flags ----------
  const flagArt = new Map();
  function flagOf(type, side, house) {              // type: a company's, or 'lead' for the commander's own banner. house: a friend's
    const key = type + side + (house || '');
    if (!flagArt.has(key)) {
      const c = wearOf(house || o.owners[side]), lead = type === 'lead', ink = 'rgba(14,10,10,0.9)';
      flagArt.set(key, bakeFlag(c, lead ? 32 : 21, lead ? 23 : 16.5, dpr * 1.1, (q, x, y, s) => {
        if (lead) { drawCharge(q, house || o.owners[side], x, y, s * 1.12, { color: ink, charge: side === 0 && !house ? o.charge : undefined }); return; }
        q.save(); q.translate(x, y); q.scale(s / 23, s / 23); q.translate(-12, -12); q.strokeStyle = ink; q.lineWidth = 2.6; q.lineCap = 'round'; q.lineJoin = 'round'; q.stroke(glyph(type)); q.restore();
      }, lead));
    }
    return flagArt.get(key);
  }
  function drawFlag(f) {
    const S = flagOf(f.type, f.side, f.house), k = f.k, tall = (f.lead ? 62 : 49) * k, slip = (1 - f.up) * tall * 0.42, wild = f.tremble && !o.calm ? Math.sin(t * 34) * 1.6 * k : 0;
    g.strokeStyle = 'rgba(6,7,10,0.5)'; g.lineWidth = 2.6 * k; g.lineCap = 'round'; g.beginPath(); g.moveTo(f.x, f.y); g.lineTo(f.x + wild, f.y - tall); g.stroke();
    g.strokeStyle = '#80705a'; g.lineWidth = 1.5 * k; g.stroke();
    const n = o.calm ? 1 : Math.floor(t * (f.fast ? 13 : 8) + f.ph * WAVES) % WAVES;
    g.drawImage(S.c, n * S.w * S.k, 0, S.w * S.k, S.h * S.k, f.x + wild - S.pad * k, f.y - tall - S.pad * k + slip, S.w * k, S.h * k);
    g.fillStyle = f.lead ? '#d2b67c' : '#a3957c'; g.beginPath(); g.arc(f.x + wild, f.y - tall - 1.6 * k, (f.lead ? 1.9 : 1.2) * k, 0, TAU); g.fill();
  }
  function flagsUp(dt) {
    flags = [];
    for (const c of host.list) {
      if (c.gone || !c.men.length) continue;
      if (c.state === 'rout') { if (!c.lost) { c.lost = true; mark('flag', c.mx, c.my + 4, { type: c.type, side: c.side, v: c.x > V.W / 2 ? 1 : 0 }); for (let i = 0; i < 5; i++) mark('spear', c.mx + (fx.r() - 0.5) * 80 * c.m, c.my + (fx.r() - 0.5) * 30 * c.m, { v: fx.r() }); } continue; }
      if (c.lost) c.lost = false;                   // they turned round, and somebody picked it up
      if (c.state === 'waver' && !c.shook) { c.shook = true; for (let i = 0; i < 4; i++) mark('spear', c.mx + (fx.r() - 0.5) * 80 * c.m, c.my + (fx.r() - 0.5) * 30 * c.m, { v: fx.r() }); } else if (c.state !== 'waver') c.shook = false;
      let r = -1e9, y = 0; for (const m of c.men) if (m.x > r) r = m.x; for (const m of c.men) y += m.y;               // it flies at their right hand, clear of everybody's head
      const onWall = c.z > 0, X = Math.min(V.W - 10, r + 7 * c.m), Y = y / c.men.length + 3 * c.m;
      c.fx = c.fx === undefined ? X : lerp(c.fx, X, 0.12); c.fy = c.fy === undefined ? Y : lerp(c.fy, Y, 0.2);
      flags.push({ kind: 3, type: c.type, side: c.side, x: c.fx, y: c.fy, z: onWall ? c.men[0].z + 0.05 : c.fy, k: c.m * (c.row === 2 ? 0.94 : 0.86), up: clamp(c.heart * 1.7, 0, 1), tremble: c.state === 'waver', fast: c.state === 'charge', ph: (c.id.charCodeAt(c.id.length - 1) % 6) / 6 });
    }
    for (const s of [0, 1]) {
      const C = info.sides[s].commander, was = commanders[s];
      if (C.state !== 'ok' || (s === 1 && grey)) { if (was) { mark('flag', was.x, was.y, { type: 'lead', side: s, v: s }); fx.ring(was.x, was.y, 4, 90 * was.k, 0.9, 'rgba(240,217,160,0.8)', 3); commanders[s] = null; } continue; }
      const f = host.front(s, C.lane), y = f ? lerp(f.y0, f.y1, 1) : s ? 84 : 16, dir = s === 0 ? 1 : -1, k = V.k(y) * V.man, near = C.exposed ? 0 : 1;
      const x = V.x(C.lane, y, (C.lane === 2 ? -1 : 1) * V.lane * (s === 0 && town ? 0.34 : 0.47)), wy = V.y(y) + dir * (18 + 26 * near) * k;
      const c = was || { x, y: wy, ph: s * 0.4 };
      c.moving = Math.abs(x - c.x) + Math.abs(wy - c.y) > 6; c.x = lerp(c.x, x, was ? 0.07 : 1); c.y = lerp(c.y, wy, was ? 0.07 : 1); c.k = k; commanders[s] = c;
      flags.push({ kind: 3, lead: true, type: 'lead', side: s, x: c.x - 8 * k, y: c.y - 1, z: c.y - 0.5, k: k * 0.86, up: 1, ph: c.ph });
      const S = host.sheet(o.owners[s] === 'stonekin' || o.place === 'hall' ? 'menatarms' : 'knights', s);       // nobody rides into a dining hall
      if (S) flags.push({ kind: 4, S, x: c.x, y: c.y, z: c.y, k: k * 0.92, row: s === 0 ? 0 : 3, col: c.moving ? (t * 5 % 2 < 1 ? 1 : 2) : C.exposed ? POSE.raise : 0 });
    }
    // friends who have come: their own banners, planted behind your line
    const here = (info.friends || []).filter(f => f.here);
    here.forEach((f, i) => {
      const x = V.W * (0.12 + 0.76 * (here.length === 1 ? 0.88 : i / (here.length - 1))), y = V.y(3), k = V.k(0) * V.man * 0.72, G = guests[i] && guests[i].house === f.house ? guests[i] : (guests[i] = { house: f.house, y: t < 0.5 ? y : V.H + 60 });
      G.y += (y - G.y) * Math.min(1, dt * 1.4); flags.push({ kind: 3, lead: true, type: 'lead', side: 0, house: f.house, x, y: G.y, z: G.y, k, up: 1, ph: i * 0.31 });
    });
  }

  // ---------- setting up, and setting up again ----------
  function fit() {
    const box = canvas.getBoundingClientRect(), W = Math.max(200, Math.round(box.width)), H = Math.max(110, Math.round(box.height)), d = Math.min(2, globalThis.devicePixelRatio || 1);
    if (V && V.W === W && V.H === H && dpr === d && V.roof === (o.roof || 0)) return;
    V = lens(W, H, B && B.set.kind === 'stand' ? 'near' : B && B.set.wall && B.set.wall.side === 1 ? 'far' : B && B.set.wall ? 'home' : null, o.roof); V.roof = o.roof || 0; dpr = d;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    if (B && host) stage();
  }
  function stage() {                                 // everything painted for this battle at this size, a little in every frame
    const set = B.set, seed = seedOf(B), hour = hourOf(set.weather, set.kind, o.place), look = { terrain: set.terrain, weather: set.weather, kind: set.kind, place: o.place, seed, grey };
    flagArt.clear(); if (host) host.drop();
    const lay = function* () { const G = yield* paintField(V, dpr, look); if (set.wall && set.wall.side === 1) { yield 0; const T = yield* paintTown(V, dpr, seed, { far: true, snow: set.weather === 'snow', night: hour === 'night' }); G.g.drawImage(T.c, 0, 0, V.W, V.H); } ground = G; G.g.drawImage(air.under.c, 0, 0, V.W, V.H); if (town) G.g.drawImage(town.c, 0, 0, V.W, V.H); lanesDown(); for (const d of decals) paint(d); };
    const mine = V; jobs = []; ground = null; air = paintAir(V, look); veil(); town = null; townKey = '';
    host = new Host({ V, k: dpr * clamp(V.W / 357, 0.7, 1.12), owners: o.owners, seed, calm: o.calm, light: hour, plain: set.kind === 'stand', onFall: f => { if (!f.engine) mark('man', f.x, Math.min(f.y, V.H - 4), { type: f.type, side: f.side, v: f.v }); }, onSheet: (type, side) => { for (const d of decals) if (d.k === 'man' && d.type === type && d.side === side) paint(d); } });
    const wet = set.weather === 'rain' || set.weather === 'snow' || set.terrain === 'marsh', e = { plains: [150, 126, 94], hills: [142, 126, 98], forest: [104, 98, 78], mountain: [146, 148, 152], coast: [170, 150, 118], marsh: [100, 106, 96] }[set.terrain];
    fx = new Effects({ V, dpr, seed, dusty: set.weather === 'snow' ? 0.8 : wet ? 0.25 : set.weather === 'heat' ? 1 : 0.7, dust: set.weather === 'snow' ? [196, 210, 230] : e, calm: o.calm });
    gateWas = info.gate ? info.gate.share : 1; gateHit = 0; walls = LANES.map(() => null); commanders = [null, null]; dropped = []; carts = [null, null, null];
    const r = dice(seed + 3); bed = Array.from({ length: 70 }, () => [r() * V.W, r() * V.H, 0.6 + r() * 0.8, r()]);
    host.sync(info, true); wallsUp(); seams(1);
    fetchPicture(set.terrain, () => { if (host && V === mine) jobs.unshift(lay()); });
  }
  // What hangs between you and the field never changes, so the page lays it over the canvas and no frame has to draw it.
  function veil() {
    let el = canvas.nextElementSibling; if (!el || el.className !== 'bt-air') { el = document.createElement('i'); el.className = 'bt-air'; canvas.after(el); }
    el.style.backgroundImage = 'url(' + air.over.c.toDataURL() + ')';
  }
  // The lanes themselves: two lines of trodden earth between them, seen only by an eye that looks for them.
  function lanesDown() {
    if (o.place === 'hall') return;                  // there the tables stand between them
    const q = ground.g, r = dice(91), pale = B.set.weather === 'snow' ? '16,22,34' : '8,7,6'; q.lineCap = 'round';
    for (const e of [0.5, 1.5]) for (let y = -6; y < 104; y += 3) { const a = V.at(e, y + r(), (r() - 0.5) * 3), b = V.at(e, y + 1.6 + r() * 1.4, (r() - 0.5) * 3); q.strokeStyle = 'rgba(' + pale + ',' + (0.08 + r() * 0.09).toFixed(2) + ')'; q.lineWidth = (2 + r() * 2.4) * V.k(y); q.beginPath(); q.moveTo(a[0], a[1]); q.lineTo(b[0], b[1]); q.stroke(); }
  }
  const seedOf = b => (Math.round(b.sides[0].val0 + b.sides[1].val0 * 3) * 7919 + Math.round((b.units[0] ? b.units[0].day : 1) * 1e6)) % 99991;         // one field for one battle, today and after a reload
  function* streets(how) {
    const T = yield* paintTown(V, dpr, seedOf(B), how); yield 0; town = T;
    if (ground) { ground.g.drawImage(T.c, 0, 0, V.W, V.H); for (const d of decals) if (d.y < 26) paint(d); }
  }
  function wallsUp() {
    const G = info.gate;
    if (G && G.share < gateWas - 0.045) {            // somebody has struck the gate: it is seen to shake, and the dust comes out of it
      gateWas = G.share; gateHit = 1; const w = walls[1]; if (w && fx && shown) { const x = w.S.x + w.S.w / 2; fx.puff(x, w.z - 6, 13, 4, 30, 0.9); fx.spark(x, w.z - 12, 6, 50, 24); }
    }
    for (const l of LANES) {
      const w = info.lanes[l].wall;
      if (!w) continue;
      const state = !w.stands ? 2 : l === 1 && info.gate ? (info.gate.state === 'cracked' ? 1 : 0) : w.share < 0.5 ? 1 : 0;
      if (!walls[l] || walls[l].state !== state) { const S = paintWall(V, w.side, info.walls.level, l, state, dpr, 40 + B.set.terrain.length, B.set.weather === 'snow'); walls[l] = { kind: 5, S, state, side: w.side, z: wallShape(V, w.side, info.walls.level).base }; }
    }
    // the second line: the yard behind a gate that has gone, or on the last night every street
    const stand = B.set.kind === 'stand', side = B.set.wall ? B.set.wall.side : 0, open = !!info.gate && info.gate.state === 'broken';
    if (!stand && !B.set.wall) return;
    const at = stand ? info.lines || [0, 0, 0] : [0, open ? 1 : 0, 0], key = at.join('');
    if (key !== townKey) {                           // a street goes dark when it is lost, and is barred when they fall back into it
      townKey = key; if (side === 0) jobs.push(streets({ snow: B.set.weather === 'snow' || stand, night: stand, level: info.walls.level, lit: at.map(x => x < 2) }));
      carts = LANES.map(l => { if (at[l] !== 1) return null; const S = paintBarricade(V, l, dpr, side, B.set.weather === 'snow'); return { kind: 5, S, side, z: S.z }; });
    }
  }

  // ---------- the simulation's news ----------
  const middle = (c, w) => ({ x: c.x, y: c.y, w: (w || 74) * c.k, k: c.k });
  const quake = p => { if (!o.calm) shake = Math.max(shake, p); };
  const call = (c, secs) => { if (c && c.side === 1) name([c.id], Math.min(2, secs || 2)); };
  const blaze = (x, y, r, d) => fx.flash.push({ x, y, r, t: 0, d: d || 0.4 });
  function name(ids, secs) { if (host.cheer !== undefined) return; names = names.filter(n => ids.indexOf(n.id) < 0).concat(ids.map(id => ({ id, till: t + secs, from: t }))); }
  function events(ev) {
    for (const e of ev) {
      const a = host.by.get(e.from !== undefined ? e.from : e.u), b = host.by.get(e.to !== undefined ? e.to : e.target);
      switch (e.k) {
        case 'telegraph': if (e.s === 1) call(host.front(1, e.l), 2.6); break;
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
          call(a); quake(horse ? 1 : 0.45); hurt[b.lane] = b.side ? 0 : 1; fx.puff(x, y + 4, horse ? 32 : 22, horse ? 16 : 8, 100 * k, 1.1); fx.spark(x, y - 10 * k, horse ? 30 : 12, 120 * k, 40);
          fx.flash.push({ x, y: y - 4, r: (horse ? 100 : 60) * k, t: 0, d: 0.34 }); fx.ring(x, y + 4, 14 * k, 92 * k, 0.55, 'rgba(236,222,196,0.65)', 2.4);
          if (e.reflected) { host.jolt(a, power * 1.1, -dir); host.jolt(b, power * 0.25, dir, 8); } else host.jolt(b, power * (e.braced ? 0.4 : 1), dir, 14);
        } break;
        case 'melee': { const c = host.by.get(e.a); if (c) { fx.spark(c.x, c.y - 6, 8, 70, 18); fx.puff(c.x, c.y + 3, 14, 5, 70 * c.k, 0.8); } break; }
        case 'order':
          if (e.o === 'rally') { const y = laneY(e.s, e.l), k = V.k(y) * V.size; fx.ring(V.x(e.l, y), V.y(y) + 8, 8, 72 * k, 0.8, e.s ? 'rgba(200,170,140,0.7)' : 'rgba(255,176,98,0.85)', 2.4); }
          break;
        case 'read': { const y = laneY(0, e.l < 0 ? 1 : e.l), k = V.k(y) * V.size; fx.ring(V.x(e.l < 0 ? 1 : e.l, y), V.y(y) + 6, 10, 60 * k, 0.7, 'rgba(240,217,160,0.9)', 2); break; }
        case 'rout': if (a) { if (a.u && a.u.title) call(a, 1.6); quake(0.4); fx.puff(a.x, a.y, 20, 9, 90 * a.k, 1.1); fx.ring(a.x, a.y, 10, 76 * a.k, 0.7, a.side ? 'rgba(255,190,110,0.8)' : 'rgba(238,110,90,0.8)', 2.4); if (!a.side) hurt[a.lane] = 1; } break;
        case 'destroyed': if (a) fx.puff(a.x, a.y, 16, 6, 60 * a.k, 1); break;
        case 'spell': if (e.spell === 'courage') { wash = 1; for (const c of host.list) if (c.side === e.s) fx.spark(c.x, c.y, 3, 20, 50); washSide = e.s; } break;
        case 'spellHit': { const y = lastCast[e.l] === null ? laneY(1 - e.s, e.l) : lastCast[e.l], k = V.k(y) * V.size, x = V.x(e.l, y), yy = V.y(y) + 6; fx.burn(x, yy, k * 1.35, 1.7, 13, 48 * k); fx.burn(x, yy, k * 0.7, 6, 11, 52 * k); fx.spark(x, yy, 34, 90 * k, 90); fx.ring(x, yy, 12, 86 * k, 0.6, 'rgba(255,176,98,0.9)', 3); brush.scorch(x, yy, 54 * k); jolts(1 - e.s, e.l, 90); quake(0.7); break; }
        case 'drake': if (e.phase === 'burn') { jolts(1 - e.s, e.l, 100); quake(0.9); } break;
        case 'wall': fallen(e.l, 1); break;
        case 'gate': if (e.what === 'breaks') fallen(1, 1); else crumble(1, 0.55); break;
        case 'lane': if (e.what === 'lost' || e.what === 'back') { if (e.s === 0) hurt[e.l] = 1; fallen(e.l, 0.5); } break;
        case 'step': if (e.s === 0) orders.push({ o: 'reserve', lane: e.l, t: 0, d: 0.9 }); break;
        case 'wave': breath = 1; break;
        case 'arrive': { const y = laneY(e.s, 1), Y = e.s ? V.top : V.foot; if (e.house) { fx.ring(V.W / 2, Y, 20, V.W * 0.7, 1.4, css(wearOf(e.house), 0.8), 3); blaze(V.W / 2, Y, V.W * 0.6, 0.9); } else if (y) fx.ring(V.W / 2, Y, 10, V.W * 0.3, 0.9, 'rgba(236,222,196,0.4)', 1.6); break; }
        case 'cmd': quake(0.8); fx.flash.push({ x: V.x(e.l, laneY(e.s, e.l)), y: V.y(laneY(e.s, e.l)), r: 50, t: 0, d: 0.5 }); break;
        default: break;
      }
    }
  }
  let washSide = 0;
  const crumble = (l, p) => { const w = walls[l]; if (!w) return; const x = w.S.x + w.S.w / 2; fx.dusty = Math.max(fx.dusty, 0.7); quake(p); fx.puff(x, w.z - 8, 22 + 14 * p, 8 + Math.round(12 * p), w.S.w * 0.8, 1.7); fx.spark(x, w.z - 14, Math.round(26 * p), 110, 50); };
  const fallen = (l, p) => { crumble(l, p); const w = walls[l]; if (w) { blaze(w.S.x + w.S.w / 2, w.z - 14, V.lane * 0.9, 0.5); jolts(w.side, l, 60 * p); } };
  const jolts = (side, l, p) => { for (const c of host.list) if (c.side === side && c.lane === l && c.row < 2) { host.jolt(c, p, side ? -1 : 1); c.shot = true; } };
  const laneY = (s, l) => { const c = info.lanes[l].front[s] || info.lanes[l].support[s]; return c ? c.y : s ? 84 : 16; };
  function casts() {                                 // fire falls and the drake arrives on the tick they were promised for
    for (const c of info.casts) {
      if (c.kind === 'firestorm') lastCast[c.lane] = c.y;
      else if (c.left <= 0.9 && !fx.flight.some(f => f.lane === c.lane && f.side === c.side)) fx.fly(c.lane, c.side, c.y, c.left);
    }
  }

  // ---------- who is winning, on the ground itself ----------
  // Where the two lines of a lane meet, or would. The seam bends with the fight; its light says whose the lane is.
  function seams(q) {
    for (const l of LANES) {
      const f = info.lanes[l].front, w = info.lanes[l].wall, a = f[0] ? f[0].y : info.lanes[l].support[0] ? info.lanes[l].support[0].y : null, b = f[1] ? f[1].y : null;
      const at = w && w.stands ? (w.side ? 70 : 30) : a !== null && b !== null ? (a + b) / 2 : a !== null ? a + 6 : b !== null ? b - 6 : seam[l];
      seam[l] += (at - seam[l]) * q; hurt[l] = Math.max(0, hurt[l] - q * 0.3);
    }
  }
  const lane = (l, y) => [V.x(l, y), V.y(y) - host.lean[l] * 9 * V.k(y) * V.man];
  function floor(sel) {
    const w = info.warning, bed = (l, ink, near, far) => {                                       // light lying in one lane, with no edge to it
      const f = g.createLinearGradient(0, V.H, 0, V.y(100)); f.addColorStop(0, 'rgba(' + ink + ',' + near.toFixed(3) + ')'); f.addColorStop(0.55, 'rgba(' + ink + ',' + ((near + far) * 0.5).toFixed(3) + ')'); f.addColorStop(1, 'rgba(' + ink + ',' + far.toFixed(3) + ')'); g.fillStyle = f;
      for (const h of [0.5, 0.45, 0.4, 0.34]) { g.beginPath(); g.moveTo(V.x(l - h, -4), V.H); g.lineTo(V.x(l - h, 100), V.y(100)); g.lineTo(V.x(l + h, 100), V.y(100)); g.lineTo(V.x(l + h, -4), V.H); g.fill(); }
    };
    if (sel !== undefined && sel !== null) bed(sel, '254,176,98', 0.042, 0.004);                 // the lane your orders go to
    if (w) { const p = o.calm ? 0.7 : 0.55 + 0.45 * Math.sin(t * 7), n = (0.3 + 0.3 * (1 - w.share)) * (0.6 + 0.6 * p), R = dot('danger', 64, [[0, 'rgba(238,60,40,0.62)'], [0.5, 'rgba(230,50,36,0.3)'], [1, 'rgba(220,40,30,0)']]);
      for (const l of w.lane === null ? LANES : [w.lane]) { const y = V.y(Math.max(18, laneY(0, l))), rx = V.lane * 0.74, ry = V.H * 0.24; g.globalAlpha = n; g.drawImage(R, V.x(l, 40) - rx, y - ry * 1.15, rx * 2, ry * 2); } g.globalAlpha = 1; }
    g.globalCompositeOperation = 'lighter';
    const W = dot('mine', 64, [[0, 'rgba(255,160,76,0.55)'], [0.45, 'rgba(240,120,46,0.2)'], [1, 'rgba(226,96,31,0)']]), T = dot('foe' + chill, 64, [[0, css(chill, 0.5)], [0.45, css(chill, 0.18)], [1, css(chill, 0)]]);
    for (const l of LANES) {
      const L = info.lanes[l]; if (!L.front[0] && !L.front[1]) continue;
      const [x, y] = lane(l, seam[l]), r = V.lane * 0.56, e = L.melee ? L.edge : 'even', a = !L.front[1] ? 0.85 : e === 'ours' ? 0.85 : e === 'theirs' ? 0.14 : 0.36, b = !L.front[0] ? 0.85 : e === 'theirs' ? 0.85 : e === 'ours' ? 0.14 : 0.36;
      g.globalAlpha = a; g.drawImage(W, x - r, y - r * 0.24, r * 2, r * 1.15); g.globalAlpha = b; g.drawImage(T, x - r, y - r * 0.91, r * 2, r * 1.15);
      if (hurt[l] > 0.02) { g.globalAlpha = hurt[l] * 0.7; const R = dot('red', 64, [[0, 'rgba(255,70,50,0.6)'], [0.5, 'rgba(220,40,30,0.2)'], [1, 'rgba(200,30,20,0)']]); g.drawImage(R, x - r * 1.2, y - r * 0.6, r * 2.4, r * 1.5); }
    }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    for (const l of LANES) {                         // the seam itself, and which way it is being pushed
      const L = info.lanes[l]; if (!L.melee || (L.wall && L.wall.stands)) continue;
      const e = L.edge, [x, y] = lane(l, seam[l]), w = V.lane * 0.47, bow = e === 'ours' ? -8 : e === 'theirs' ? 8 : 0;
      const ink = e === 'ours' ? '255,176,92' : e === 'theirs' ? (grey ? '196,216,244' : '238,96,72') : ''; g.lineCap = 'round';
      if (ink) for (const [wide, a, q] of [[13, 0.10, 0.86], [7, 0.16, 0.94], [2.6, 0.30, 1]]) { g.strokeStyle = 'rgba(' + ink + ',' + a + ')'; g.lineWidth = wide * V.man; g.beginPath(); g.moveTo(x - w * q, y); g.quadraticCurveTo(x, y + bow * 2, x + w * q, y); g.stroke(); }
      if (e === 'ours' || e === 'theirs') for (const s of [-1, 1]) chevrons(g, V, q => [x + s * V.lane * 0.43, y + (e === 'ours' ? 26 - 40 * q : -26 + 40 * q), V.man, 0, e === 'ours' ? -1 : 1], { n: 2, ink: e === 'ours' ? 'ember' : grey ? 'frost' : 'bad', a: 0.6, t: o.calm ? 0 : t * 0.7, w: 9 });
    }
  }
  // Names over heads, for as long as somebody asked. They keep out of each other's way by keeping to their lanes.
  function drawNames() {
    names = names.filter(n => n.till > t);
    if (!names.length) return;
    g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round'; g.font = '600 13px Literata, serif';
    const max = Math.min(V.lane * 1.1, V.W - 10), S = dot('ink', 32, [[0, 'rgba(6,7,11,0.8)'], [0.55, 'rgba(6,7,11,0.5)'], [1, 'rgba(6,7,11,0)']]), all = [];
    for (const n of names) {
      const c = host.by.get(n.id), u = c && c.u; if (!u || !c.men.length) continue;
      const a = Math.min(1, (t - n.from) * 5, (n.till - t) * 3), top = Math.min(...c.men.map(m => m.y)) - (c.type === 'riders' || c.type === 'knights' ? 46 : 34) * c.m, str = u.title || u.name; if (!(a > 0)) continue;
      all.push({ n, a, str, w: Math.min(max, g.measureText(str).width), x: c.mx, y: top, row: c.row, from: n.from });
    }
    for (const { a, str, w, X, Y } of placeNames(all, V.W, V.H, B.set.kind === 'stand' ? 46 : 16)) {
      g.globalAlpha = a; g.drawImage(S, X - w * 0.68, Y - 17, w * 1.36, 25);
      g.strokeStyle = 'rgba(5,6,10,0.8)'; g.lineWidth = 3; g.strokeText(str, X, Y, max); g.fillStyle = '#ffeed2'; g.fillText(str, X, Y, max);
    }
    g.globalAlpha = 1; g.textAlign = 'start';
  }

  // ---------- a frame ----------
  function weather(dt, low) {                        // low: the banks that lie on the ground, under everybody; else what falls through the air
    const w = B.set.weather, move = o.calm ? 0 : 1;
    if (low) {
      if (w !== 'fog' && !grey) return;
      const F = dot('fog', 64, [[0, 'rgba(178,194,212,0.34)'], [0.5, 'rgba(170,186,204,0.14)'], [1, 'rgba(160,176,196,0)']]);
      for (let i = 0; i < 6; i++) { const x = ((i * 0.31 + t * 0.008 * (i % 2 ? 1 : -1) * move) % 1.4 + 1.4) % 1.4 - 0.2, y = V.y([92, 78, 62, 48, 98, 30][i]), W = V.W * (0.6 + 0.1 * i); g.globalAlpha = i > 2 && i !== 4 ? 0.6 : 1; g.drawImage(F, x * V.W - W / 2, y - 30, W, 60); }
      g.globalAlpha = 1; return;
    }
    if (w === 'rain') {
      g.strokeStyle = 'rgba(200,215,235,0.26)'; g.lineWidth = 1; g.beginPath();
      for (const p of bed) { p[1] += 760 * dt * p[2] * move; p[0] -= 200 * dt * p[2] * move; if (p[1] > V.H) { p[1] = -10; p[0] = fx.r() * V.W * 1.3; } g.moveTo(p[0], p[1]); g.lineTo(p[0] + 3.4 * p[2], p[1] - 13 * p[2]); } g.stroke();
    } else if (w === 'snow' || grey) {
      g.fillStyle = w === 'snow' ? 'rgba(232,240,250,0.7)' : 'rgba(181,186,196,0.5)'; g.beginPath();
      for (const p of bed) { p[1] += (w === 'snow' ? 30 : 14) * dt * p[2] * move; p[0] += Math.sin(t * 0.8 + p[3] * 9) * 9 * dt * move - 7 * dt * move; if (p[1] > V.H) { p[1] = -4; p[0] = fx.r() * V.W * 1.1; } if (p[0] < -4) p[0] = V.W; const s = p[2] * 1.05; g.moveTo(p[0] + s, p[1]); g.arc(p[0], p[1], s, 0, TAU); } g.fill();
    }
    if (w === 'fog' && !o.calm) { const F = dot('fogover', 64, [[0, 'rgba(186,200,216,0.16)'], [1, 'rgba(160,176,196,0)']]); for (let i = 0; i < 2; i++) { const x = ((i * 0.6 - t * 0.012) % 1.6 + 1.6) % 1.6 - 0.3; g.drawImage(F, x * V.W - V.W * 0.5, V.y(80 - i * 34) - 40, V.W, 80); } }
  }
  function lights() {                                // a torch by every flag: islands of warm ground in the dark
    g.globalCompositeOperation = 'lighter';
    for (const f of flags) if (f.kind === 3) {
      const cold = f.side === 1 && grey, fl = o.calm ? 0.9 : 0.86 + 0.09 * Math.sin(t * 9 + f.ph * 40) + 0.05 * Math.sin(t * 23 + f.ph * 90);
      if (cold) fx.light(g, f.x - 46 * f.k, f.y - 14 * f.k, 104 * f.k, 0.95, true);              // the Grey carry no fire: pale mist lies behind them, and they stand dark against it
      else fx.light(g, f.x - (f.lead ? 0 : 20 * f.k), f.y, (f.lead ? 86 : 78) * f.k, (f.side === 0 ? 0.8 : 0.42) * fl * (0.35 + 0.65 * f.up), false);
    }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
  function ladders() {
    if (!info.walls.level) return;
    for (const l of LANES) {
      const w = info.lanes[l].wall, a = w.stands && info.lanes[l].front[1 - w.side];
      if (!a || !a.fighting || !walls[l]) continue;
      const W = wallShape(V, w.side, info.walls.level), S = host.sheet(a.type === 'knights' || a.type === 'riders' ? 'menatarms' : a.type, a.side);
      if (!S) continue;
      for (let i = 0; i < 3; i++) {
        if (l === 1 && i === 1) continue;            // the gate is there
        const x = walls[l].S.x + walls[l].S.w * (0.18 + 0.32 * i), foot = w.side ? W.base + 6 : W.walk - 2, top = w.side ? W.walk - 7 * W.k : W.walk - 9 * W.k, lean = 7 * W.k;
        if (w.side) { for (const [wd, c] of [[2.9, 'rgba(5,6,9,0.6)'], [1.7, '#86694a']]) { g.strokeStyle = c; g.lineWidth = wd * W.k; g.beginPath(); for (const d of [-4, 4]) { g.moveTo(x + d * W.k - lean, foot); g.lineTo(x + d * W.k, top); } for (let q = 0.1; q < 1; q += 0.16) { const yy = lerp(foot, top, q), xx = x - lean * (1 - q); g.moveTo(xx - 4 * W.k, yy); g.lineTo(xx + 4 * W.k, yy); } g.stroke(); } }
        const p = o.calm ? 0.5 : (t * 0.26 + i * 0.37) % 1, k = W.k * 0.92; if (p > 0.86 || !w.side) continue;
        stamp(g, S, p * 14 % 2 < 1 ? 1 : 2, a.side ? 3 : i % 3, x - lean * (1 - p), lerp(foot, top + 4, p), k);
      }
    }
  }
  // The gate: what is left of it, over the arch, from the first blow to the last; and the ram that is swung at theirs
  function gateMark() {
    const G = info.gate, w = walls[1]; if (!G || G.state === 'broken' || G.share > 0.995 || !w) return;
    const k = clamp(V.k(wallShape(V, w.side, 1).y) * V.man, 0.8, 1.3), W = 46 * k, x = w.S.x + w.S.w / 2 - W / 2, y = wallShape(V, w.side, info.walls.level).walk - 25 * k, h = 5 * k;
    g.fillStyle = 'rgba(5,6,9,0.78)'; g.fillRect(x - 2, y - 2, W + 4, h + 4); g.fillStyle = w.side ? '#c9a06a' : G.state === 'cracked' ? '#ee7060' : '#f0a04c'; g.fillRect(x, y, W * G.share, h); g.fillStyle = 'rgba(255,255,255,0.22)'; g.fillRect(x, y, W * G.share, 1);
    if (gateHit > 0) { g.globalAlpha = gateHit * 0.8; g.fillStyle = '#fff0d8'; g.fillRect(x, y, W * G.share, h); g.globalAlpha = 1; }
  }
  function drawRam(m) {
    const k = m.k, p = o.calm ? 0.5 : (t * 0.55) % 1, swing = (p < 0.72 ? Math.sin(p / 0.72 * Math.PI) * 9 : -Math.sin((p - 0.72) / 0.28 * Math.PI) * 2) * k, x = m.x, y0 = m.y + 3 * k + swing, y1 = y0 + 34 * k;
    g.fillStyle = 'rgba(3,4,6,0.45)'; g.beginPath(); g.ellipse(x + 3 * k, (y0 + y1) / 2 + 6 * k, 7 * k, 20 * k, 0, 0, TAU); g.fill();
    const f = g.createLinearGradient(x - 4 * k, 0, x + 4 * k, 0); f.addColorStop(0, '#2c2018'); f.addColorStop(0.6, '#6a4c33'); f.addColorStop(1, '#8a6645'); g.fillStyle = f; g.beginPath(); g.moveTo(x - 3 * k, y0); g.lineTo(x + 3 * k, y0); g.lineTo(x + 4.2 * k, y1); g.lineTo(x - 4.2 * k, y1); g.fill();
    g.fillStyle = '#3a3f48'; g.fillRect(x - 3.6 * k, y0 - 2 * k, 7.2 * k, 6 * k); g.fillStyle = 'rgba(210,220,235,0.5)'; g.fillRect(x + 1.4 * k, y0 - 2 * k, 1.4 * k, 6 * k);
    g.strokeStyle = '#4b3727'; g.lineWidth = 1.8 * k; g.beginPath(); for (const q of [0.35, 0.75]) { const y = y0 + 34 * k * q; g.moveTo(x - 12 * k, y); g.lineTo(x + 12 * k, y); } g.stroke();
  }
  function torches(m) {                              // two fires on the towers of the gate
    g.globalCompositeOperation = 'lighter';
    m.S.torch.forEach(([x, y], i) => { const f = o.calm ? 0.8 : 0.72 + 0.18 * Math.sin(t * 11 + i * 3) + 0.1 * Math.sin(t * 27 + i); fx.light(g, x, y, 30 * V.man, f, false); g.globalAlpha = f; g.drawImage(dot('torch', 32, [[0, 'rgba(255,236,190,1)'], [0.3, 'rgba(255,168,76,0.8)'], [1, 'rgba(226,96,31,0)']]), x - 6 * V.man, y - 8 * V.man, 12 * V.man, 14 * V.man); });
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
  function frame(dt, alpha, see) {
    if (!B) return;
    const s = see || {}, live = s.still ? 0 : dt;
    if (!shown) {                                    // before the front ranks have their pictures the canvas is not on show yet: paint those and nothing else
      if (ground && !host.waiting()) shown = true; else { work(document.hidden ? 0 : 26); return; }
    }
    work(document.hidden ? 0 : 7);
    t += s.freeze ? 0 : dt;
    host.calm = fx.calm = o.calm;
    host.update(live, alpha, info); fx.update(live, brush);
    // dust behind anybody running, and the ground a long melee wears away
    if (live > 0) {
      for (const c of host.list) if (!c.gone && c.men.length && (c.state === 'charge' || c.state === 'pursue' || (c.state === 'rout' && fx.r() < 0.3)) && fx.r() < dt * 26) { const m = c.men[Math.floor(fx.r() * c.men.length)]; fx.puff(m.x, m.y + 2, 14 * c.k, 1, 8, 0.9); }
      darkT += live;
      if (darkT > 0.8) { darkT = 0; for (const l of LANES) if (info.lanes[l].melee && trodden[l]++ < 26) { const c = host.front(0, l); if (c) mark('mud', c.x + (fx.r() - 0.5) * 60, c.y + (fx.r() - 0.5) * 10, { r: 46 }); if (c && fx.r() < 0.8) fx.spark(c.x + (fx.r() - 0.5) * 80 * c.k, c.y - 10 * c.k, 4, 60, 20); } }
    }
    seams(Math.min(1, dt * 2)); flagsUp(dt);
    const mine = LANES.map(l => (info.lanes[l].front[0] ? info.lanes[l].front[0].y : null)), theirs = LANES.map(l => (info.lanes[l].front[1] ? info.lanes[l].front[1].y : null));
    shake = shake > 0.02 ? shake * Math.exp(-7 * dt) : 0;
    const sx = shake ? Math.sin(t * 71) * 5 * shake : 0, sy = shake ? Math.cos(t * 59) * 4 * shake : 0, z = shake ? 1 + 0.024 * Math.min(1, shake * 3) : 1;
    g.setTransform(dpr * z, 0, 0, dpr * z, (sx - V.W * (z - 1) / 2) * dpr, (sy - V.H * (z - 1) / 2) * dpr);
    if (ground) g.drawImage(ground.c, 0, 0, V.W, V.H); else { g.fillStyle = '#0a0d12'; g.fillRect(-9, -9, V.W + 18, V.H + 18); }
    weather(dt, true);
    if (!s.quiet) floor(s.lane);
    lights();
    for (const l of LANES) if (info.lanes[l].burning > 0 && live > 0 && fx.r() < 0.12 && fx.fires.length < 40) { const y = lastCast[l] === null ? 50 : lastCast[l], k = V.k(y) * V.size; fx.fires.push({ kind: 2, x: V.x(l, y) + (fx.r() - 0.5) * 90 * k, y: V.y(y) + (fx.r() - 0.3) * 26 * k, k: k * (0.6 + fx.r() * 0.6), t: 0, d: 0.9 + fx.r(), f: fx.r() * 8, z: 0 }); }
    if (!s.quiet && info.warning) drawWarning(g, V, fx, info.warning, mine, theirs, t);
    for (const c of info.casts) drawCast(g, V, fx, c, t);
    orders = orders.filter(q => (q.t += dt) < q.d); for (const q of orders) drawOrder(g, V, q, mine, theirs, t);
    fx.under(g);
    items.length = 0;
    host.collect(items); fx.collect(items); for (const f of flags) items.push(f); for (const w of walls) if (w) items.push(w); for (const w of carts) if (w) items.push(w);
    if (walls[1] && walls[1].side === 1 && walls[1].state < 2) { const a = info.lanes[1].front[0], W = wallShape(V, 1, info.walls.level); if (a && a.fighting && a.type !== 'archers' && a.type !== 'rangers') items.push({ kind: 6, x: walls[1].S.x + walls[1].S.w / 2, y: W.base, z: W.base + 0.5, k: W.k }); }
    items.sort((a, b) => a.z - b.z);
    let past = false;
    for (const m of items) {
      if (m.kind < 2) host.draw(g, m); else if (m.kind === 2) fx.flame(g, m); else if (m.kind === 3) drawFlag(m); else if (m.kind === 4) stamp(g, m.S, m.col, m.row, m.x, m.y, m.k); else if (m.kind === 6) drawRam(m);
      else { g.drawImage(m.S.c, m.S.x + (gateHit > 0 && m === walls[1] && !o.calm ? Math.sin(t * 60) * 1.6 * gateHit : 0), m.S.y, m.S.c.width / dpr, m.S.c.height / dpr); if (m.S.torch && m.S.torch.length) torches(m); if (!past) past = m; }
    }
    if (past) ladders();
    if (!s.quiet) gateMark(); gateHit = Math.max(0, gateHit - dt * 2.6);
    for (const l of LANES) for (const side of [0, 1]) if (info.lanes[l].ward[side] > 0) drawWard(g, V, l, laneY(side, l), side, info.lanes[l].ward[side], t);
    fx.over(g);
    if (wash > 0) { wash -= dt * 0.9; const y = V.y(washSide ? 72 : 26), f = g.createLinearGradient(0, y - 60, 0, y + 70), a = Math.max(0, Math.sin(wash * Math.PI)) * 0.5; f.addColorStop(0, 'rgba(255,150,70,0)'); f.addColorStop(0.5, 'rgba(255,160,80,' + a.toFixed(3) + ')'); f.addColorStop(1, 'rgba(255,150,70,0)'); g.globalCompositeOperation = 'lighter'; g.fillStyle = f; g.fillRect(0, y - 60, V.W, 130); g.globalCompositeOperation = 'source-over'; }
    if (breath > 0) { breath -= dt * 0.28; const p = 1 - breath, y = lerp(V.sky, V.y(34), clamp(p, 0, 1)), a = Math.max(0, Math.sin(clamp(p, 0, 1) * Math.PI)) * 0.42, f = g.createLinearGradient(0, y - V.H * 0.3, 0, y + 40); f.addColorStop(0, 'rgba(196,214,238,0)'); f.addColorStop(0.75, 'rgba(196,214,238,' + a.toFixed(3) + ')'); f.addColorStop(1, 'rgba(196,214,238,0)'); g.fillStyle = f; g.fillRect(0, y - V.H * 0.3, V.W, V.H * 0.3 + 40); }
    weather(dt);
    drawNames();
    view.marks = items.length + fx.puffs.length + fx.arrows.length;
  }

  const view = {
    marks: 0, fit, frame,
    start(b, i) { B = b; info = i; shown = false; decals = []; t = 0; layFallen(); fit(); stage(); casts(); },
    step(b, i, ev) { B = b; info = i; host.sync(i, false); events(ev); casts(); wallsUp(); },
    see(b, i) { B = b; info = i; wallsUp(); },       // an order while paused changes what is known, not where anyone is
    order(id, lane) { orders.push({ o: id, lane, t: 0, d: 0.9 }); },
    warm(list) { if (host) for (const [type, side] of list) host.sheet(type, side); },             // painted before they are needed
    name, ready: () => shown, busy: () => jobs.length > 0 || (host && host.wanted.length > 0) || orders.length > 0 || names.length > 0 || shake > 0 || fx.rings.length > 0,
    lane(l, secs) { if (info) name([info.lanes[l].front[1], info.lanes[l].support[1]].filter(Boolean).map(u => u.id), secs || 2); },
    set(p) { Object.assign(o, p); },
    cheer(side) { host.cheer = side; names = []; },
    destroy() { if (host) host.drop(); B = null; jobs = []; ground = air = town = host = fx = null; walls = []; decals = []; canvas.width = canvas.height = 1; },
  };
  return view;
}
