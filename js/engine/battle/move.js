// Who walks where: the advance, supports, reserves marching up, wheeling to a flank, routs and pursuit.
import { K, G, DT } from '../data/combat.js';
import {
  T, clamp, fwd, setDepth, depth, front, support, reserves, laneHas, inMelee, isCav, isRanged, hasTrait,
  onWall, keeps, backIn, lineAt, lostLane, atWall, speedOf, rangeOf, defPost, atkEff, defEff, blow, note, unspent,
} from './core.js';
import { applyLoss, shock, wellRead } from './morale.js';
import { impact } from './fight.js';
import { commit } from './orders.js';
import { hushed } from './lines.js';

function flankTarget(B, u) {
  const s = u.side, e = 1 - s, l = u.lane;
  let best = -1, score = 1e9;
  for (let a = 0; a < 3; a++) {
    if (a === l || !laneHas(B, e, a)) continue;
    const of = front(B, s, a);
    const sc = Math.abs(a - l) * 1000 + (of && T(of).mor ? of.mor / of.morMax * 100 : 50) + a * 0.01;
    if (sc < score) { score = sc; best = a; }
  }
  return best;
}

export function normalize(B, ev) {
  const t = B.tick;
  for (let s = 0; s < 2; s++) {
    // promotion: a lane without a front unit takes its support, then a marching unit, then a flanker
    for (let l = 0; l < 3; l++) {
      if (front(B, s, l)) continue;
      let c = support(B, s, l);
      if (!c) for (const u of B.units) if (u.side === s && u.lane === l && u.st === 'ok' && (u.row === 4 || u.row === 3) && u.post !== 'wheel') { c = u; break; }
      if (c) { c.row = 0; const at = lineAt(B, s, l); c.post = at && depth(c) <= at + 0.6 && depth(c) >= at - 1 ? 'hold' : defPost(c); c.pt = t; c.run = 0; c.tgt = -1; }
    }
    // nobody has to be told to fill a hole: a lane without a front takes the next reserve, unasked and free, after a pause.
    // The ruler's own order does it at once (orders.js).
    // (a lane also counts as open when its screen has gone and only bows or engines are left to face the enemy)
    if (!hushed(B, s)) for (const l of [1, 0, 2]) {
      if (lostLane(B, s, l)) continue;
      const L = B.lanes[l], f = front(B, s, l);
      let coming = false;
      for (const u of B.units) if (u.side === s && u.lane === l && u.st === 'ok' && u.row === 4) coming = true;
      const open = !coming && (!f || ((T(f).cls === 'rng' || T(f).cls === 'eng') && laneHas(B, 1 - s, l))) && !(f && f.dbl > t);
      // a front that has been wavering for a while is relieved the same way, on either side
      if (!open && !(f && f.wav && !coming)) { L.plug[s] = 0; continue; }
      const rs = reserves(B, s);
      if (!rs.length) continue;
      if (!L.plug[s]) L.plug[s] = t + K.PLUG_T + (open ? 0 : K.RELIEVE_T);
      else if (t >= L.plug[s]) { commit(B, rs[0], l); L.plug[s] = 0; ev.push({ k: 'step', s, l, u: rs[0].id }); if (!unspent(B, s)) note(B, 'last', s, l, rs[0].type); }
    }
  }
  // free units: no enemy left in the lane -> come level with the nearest fight, wheel, and take it in the flank
  for (const u of B.units) {
    if (u.st !== 'ok' || (u.row !== 0 && u.row !== 3) || isRanged(u)) continue;
    const s = u.side, e = 1 - s;
    if (u.post === 'wheel') {
      if (t < u.pt) continue;
      const tl = u.tgt; u.tgt = -1;
      if (tl < 0 || !laneHas(B, e, tl)) { u.post = 'adv'; continue; }
      let ef = front(B, e, tl);
      if (!ef) { for (const v of B.units) if (v.side === e && v.lane === tl && v.st === 'ok' && v.row !== 2) { ef = v; break; } }
      const of = front(B, s, tl);
      u.lane = tl; u.post = 'adv'; u.run = 0;
      if (of) { u.row = 3; u.y = ef.y; shock(B, ef, K.FLANK_SHOCK, true, 'flank'); ef.flankT = t; blow(B, e, tl, 'flank', u.type); ev.push({ k: 'flank', u: u.id, target: ef.id, l: tl }); }
      else { u.row = 0; const past = s === 0 ? u.y >= ef.y : u.y <= ef.y; if (past) { u.y = ef.y; shock(B, ef, K.FLANK_SHOCK, true, 'flank'); blow(B, e, tl, 'flank', u.type); ev.push({ k: 'flank', u: u.id, target: ef.id, l: tl, rear: true }); } }
      continue;
    }
    if (u.post === 'charge' && !front(B, e, u.lane)) { u.post = 'adv'; u.run = 0; }
    if (u.post === 'pursue' || u.post === 'fall' || u.post === 'charge') continue;
    if (laneHas(B, e, u.lane)) continue;
    if (keeps(B, s) && depth(u) <= lineAt(B, s, u.lane) + 0.6) continue;        // wall defenders keep their section
    if (atWall(B, u)) continue;                                      // attackers must get over or through first
    const tl = flankTarget(B, u);
    if (tl < 0) continue;
    if (u.post === 'hold') { u.post = 'adv'; u.pt = t; }
    const ef = front(B, e, tl);
    const level = !ef || (s === 0 ? u.y >= ef.y - 1 : u.y <= ef.y + 1) || depth(u) >= G.LEN - G.FRONT;
    if (level) { u.post = 'wheel'; u.pt = t + K.WHEEL_T * Math.abs(tl - u.lane); u.tgt = tl; ev.push({ k: 'wheel', u: u.id, from: u.lane, to: tl }); }
  }
}

function fwdStep(B, u, ef) {
  const t = B.tick;
  if (u.hes > t) return 0;
  const p = u.post;
  if (p === 'hold' || p === 'ready' || p === 'wheel' || p === 'pursue') return 0;
  if (p === 'fall') { const st = speedOf(B, u, false) * K.FALL_SPD * DT; u.fell += st; return -st; }
  const at = lineAt(B, u.side, u.lane);           // whoever defends a wall, a yard or a street stays on that line, and walks back to it
  if (at && p !== 'charge' && depth(u) >= at - 0.01) return depth(u) > at + 1 && p === 'adv' && !(ef && Math.abs(ef.y - u.y) < 16) ? -Math.min(depth(u) - at, speedOf(B, u) * DT) : 0;
  if (p === 'charge') { const st = speedOf(B, u) * (isCav(u) ? K.CHARGE_SPD_CAV : K.CHARGE_SPD_INF) * DT; u.run += st; return st; }
  if (isRanged(u) && T(u).cls === 'rng' && ef && Math.abs(ef.y - u.y) <= rangeOf(B, u) * 0.8) return 0;   // bows stop at good range
  const v = speedOf(B, u), st = (u.dbl > t ? v * K.COMMIT_SPD : Math.min(v, G.WALK)) * DT;
  if (isCav(u)) u.run += st;               // horse that ride in without stopping strike as a (lighter) charge
  return st;
}
function mv(B, u, a) {
  if (a === 0) return;
  u.y += fwd(u) * a; u.mvT = B.tick;
  const w = B.set.wall;                    // attackers stop at a standing wall
  if (w && w.side !== u.side && u.lane >= 0 && w.hp[u.lane] > 0 && depth(u) > G.LEN - G.FRONT) setDepth(u, G.LEN - G.FRONT);
  if (depth(u) > G.LEN - 2) setDepth(u, G.LEN - 2);
  if (depth(u) < 2 && u.st === 'ok') setDepth(u, 2);
}

export function moveLane(B, l, ev) {
  const t = B.tick;
  const f0 = front(B, 0, l), f1 = front(B, 1, l);
  // rangers slip away from foot that gets close
  for (const [f, ef] of [[f0, f1], [f1, f0]]) {
    if (f && ef && f.ev > 0 && T(f).evade && !isCav(ef) && f.post !== 'fall' && !inMelee(B, f) && Math.abs(ef.y - f.y) < 10 && depth(f) > 10) {
      f.ev--; f.post = 'fall'; f.fell = 0; ev.push({ k: 'order', s: f.side, o: 'evade', l, cost: 0 });
    }
  }
  const a0 = f0 ? fwdStep(B, f0, f1) : 0, a1 = f1 ? fwdStep(B, f1, f0) : 0;
  if (f0 && f1) {
    const n0 = f0.y + a0, n1 = f1.y - a1;
    if (n0 > n1) {
      if (a0 >= 0 && a1 >= 0) { const gap = Math.max(0, f1.y - f0.y), cl = a0 + a1, fr = cl > 0 ? gap / cl : 0; mv(B, f0, a0 * fr); mv(B, f1, a1 * fr); }
      else if (a0 < 0) { mv(B, f0, a0); const room = f1.y - f0.y; mv(B, f1, Math.max(0, Math.min(a1, room))); }
      else { mv(B, f1, a1); const room = f1.y - f0.y; mv(B, f0, Math.max(0, Math.min(a0, room))); }
    } else { mv(B, f0, a0); mv(B, f1, a1); }
  } else { if (f0) mv(B, f0, a0); if (f1) mv(B, f1, a1); }
  for (const f of [f0, f1]) {
    if (!f) continue;
    const low = keeps(B, f.side) && backIn(B, l) ? K.YARD_DEPTH : 0;      // a second line to turn round at
    if (f.post === 'fall' && (low ? depth(f) <= low : f.fell >= G.FALL_DIST || depth(f) <= 8)) {
      if (f.again && front(B, 1 - f.side, l)) { f.again = 0; f.post = 'charge'; f.pt = t + K.CHARGE_MAX_T; f.run = 0; f.fell = 0; }
      else { f.again = 0; f.post = 'hold'; f.pt = t; f.fell = 0; if (B.set.wall && B.set.wall.side !== f.side && !B.sides[f.side].ai) f.self = 2; }     // nobody comes down from a wall to meet them: they go up again by themselves
    }
    if (f.post === 'charge' && t >= f.pt) { f.post = 'adv'; f.run = 0; }
    if (f.post === 'press' && t >= f.pt) f.post = 'adv';
  }
  // supports keep station behind their front; marching reserves come up the lane
  for (let s = 0; s < 2; s++) {
    const f = s ? f1 : f0;
    if (!f) continue;
    for (const u of B.units) {
      if (u.side !== s || u.lane !== l || u.st !== 'ok' || (u.row !== 1 && u.row !== 4)) continue;
      if (u.hes > t) continue;
      if (u.row === 1) {
        if (onWall(B, u) && onWall(B, f)) continue;
        let ty = f.y - fwd(u) * G.OFFSET;
        if (T(u).cls === 'eng') continue;                       // engines stay where they were sited
        const d = ty - u.y, m = speedOf(B, u) * 1.3 * DT;
        if (Math.abs(d) > 0.01) { u.y += clamp(d, -m, m); if (Math.abs(d) > 0.3) u.mvT = t; if (depth(u) < 2) setDepth(u, 2); }
      } else {
        const ty = f.y - fwd(u) * (u.dest === 1 ? G.OFFSET : 2);
        const d = (ty - u.y) * fwd(u), m = speedOf(B, u) * K.COMMIT_SPD * DT;
        if (d <= m) {                                           // arrived
          const ef = s ? f0 : f1;
          if (u.dest === 3 && ef && inMelee(B, f) && Math.abs(ef.y - f.y) <= G.CONTACT) {      // the hammer falls on the flank
            u.row = 3; u.y = ef.y; u.dbl = 0; ef.flankT = t; u.leave = t + K.STRIKE_T;
            ev.push({ k: 'flank', u: u.id, target: ef.id, l, charge: true });
            impact(B, u, ef, ev, K.FLANK_CHARGE, 1);
          } else if (u.dest === 3) { if (u.tele > t) wellRead(B, 1 - s, 'slipped', l, ev); u.dest = support(B, s, l) ? 0 : 1; }
          else if (u.dest === 1 && !support(B, s, l)) { u.row = 1; u.y = ty; }
          else if (u.dest === 1) { u.dest = 0; }
          else {                                                // relief: the tired front unit goes back to the reserve
            const hold = f.post === 'hold';
            if ((T(f).cls === 'rng' || T(f).cls === 'eng') && !support(B, s, l)) { f.row = 1; f.post = defPost(f); f.tgt = -1; }   // bows step back behind the newcomer
            else { f.row = 2; f.lane = -1; f.q = 90 + (t % 9); f.post = 'hold'; f.tgt = -1; f.rest = t + K.REST_T; setDepth(f, G.RESERVE); }
            u.row = 0; u.y = f.side === 0 ? ty + 2 : ty - 2; u.post = hold ? 'hold' : 'adv'; u.pt = t; u.dbl = 0;
            ev.push({ k: 'relief', u: u.id, old: f.id, l });
          }
        } else { u.y += fwd(u) * m; u.mvT = t; }
      }
    }
  }
}

export function moveOthers(B, ev) {
  const t = B.tick;
  for (const u of B.units) {
    if (u.st === 'rout') {
      u.y -= fwd(u) * speedOf(B, u, false) * K.ROUT_SPD * DT;
      if (depth(u) <= 0) { u.st = 'gone'; ev.push({ k: 'gone', u: u.id }); }
    } else if (u.st === 'ok' && u.post === 'pursue') {
      const r = B.units[u.tgt];
      if (!r || r.st !== 'rout' || t > u.pt) { u.post = 'adv'; u.tgt = -1; continue; }
      const d = r.y - u.y, m = speedOf(B, u) * 1.3 * DT;
      u.y += clamp(d, -m, m); u.mvT = t;
      if (depth(u) > G.LEN - 4) setDepth(u, G.LEN - 4);
      if (Math.abs(r.y - u.y) <= 3) {
        const n = applyLoss(B, r, K.MELEE * atkEff(B, u, r) / defEff(B, r, u) * K.PURSUE * DT * (hasTrait(B, u.side, 'butcher') ? 1.5 : 1), 'pursuit', u);
        u.meleeT = t;
        if (r.men <= r.men0 * K.SHATTER) { r.st = 'dead'; ev.push({ k: 'destroyed', u: r.id, l: r.lane }); }
        if (n > 0 && t % 10 === 0) ev.push({ k: 'loss', u: r.id, n: Math.round(n * 10), cause: 'pursuit' });
      }
    } else if (u.st === 'ok' && u.row === 3) {
      const ef = front(B, 1 - u.side, u.lane);
      if (ef) u.y = ef.y;
      if (u.leave && t >= u.leave) {       // horse sent round the flank strike, fight a few moments, and ride back to the reserve
        u.leave = 0;
        if (ef) { u.row = 2; u.lane = -1; u.q = 90 + (t % 9); u.post = 'hold'; u.tgt = -1; u.rest = t + K.REST_HORSE; u.run = 0; setDepth(u, G.RESERVE); ev.push({ k: 'withdraw', u: u.id }); }
      }
    }
  }
}
