// Charges, arrows, walls and the melee.
import { G, K, XP, WALL, DT } from '../data/combat.js';
import {
  T, rr, clamp, front, support, flankers, laneHas, strength, inMelee, braced, isCav, isHol, isRanged, hasTrait, depth,
  wallOf, inYard, gateOpen, chgEnv, misEnv, rangeOf, atkEff, defEff, armEff, blow, note,
} from './core.js';
import { applyLoss, shock, wellRead } from './morale.js';
import { breach, crack } from './lines.js';

// ---------- charge impact ----------
// w8: 1 for an ordered charge, AUTO_CHARGE for horse that simply rode in, FLANK_CHARGE for horse sent round from the reserve.
// str and counter are taken before either side strikes when two charges meet, so neither gains from striking first.
export function impact(B, a, d, ev, w8 = 1, flank = 0, str = strength(a), counter = d.post === 'charge') {
  const ta = T(a), td = T(d), t = B.tick, L = B.lanes[a.lane];
  let imp = flank ? 1 : clamp(a.run / (K.RUNUP * (hasTrait(B, a.side, 'horselord') && isCav(a) ? 0.5 : 1)), 0.25, 1);
  if (a.sup > t || a.dis > t) imp *= K.SUPPRESSED_CHARGE;
  let raw = K.CHARGE * w8 * ta.chg * str * imp * chgEnv(B, a) * rr(B, 0.8, 1.2) * (1 + XP.atk * a.xp) * a.day;
  const w = wallOf(B, d);
  const open = !!w && gateOpen(B, d.lane) ? K.GATE_CHARGE : 1;                    // through a gate that has only just gone
  if (inYard(B, d)) raw *= K.YARD_CHARGE; else if (w && depth(d) <= G.FRONT + 0.6) raw *= w.hp[d.lane] > 0 ? 0 : open > 1 ? open : 0.3;
  const rear = !flank && (d.post === 'fall' || d.st === 'rout');
  const br = !flank && braced(B, d);
  let brace = rear || counter || flank ? 0 : br || isHol(d) ? td.brc : td.brc * K.NATURAL_BRACE;
  if (rear) raw *= K.REAR;
  const ward = L.ward[d.side] > t ? K.WARD_CHARGE : 1;
  const kills = raw * (1 - brace) * ward / (td.def * (1 + XP.def * d.xp) / 10);
  const n = applyLoss(B, d, kills, 'charge', a);
  shock(B, d, K.SHOCK * w8 * ta.chg * imp * open * (1 - brace) * ward * (rear ? 1.5 : 1), true, 'charge');
  let refl = 0;
  if (br && td.brc >= 0.6 && isCav(a) && !rear) {
    refl = applyLoss(B, a, raw * brace * K.REFLECT / (ta.def / 10), 'charge', d);
    shock(B, a, K.REFLECT_SHOCK * brace, true, 'rebuff');
    a.dis = t + K.DISORDER_T; a.post = 'adv';
  } else if (w8 >= 1 && !flank) { a.post = 'press'; a.pt = t + K.MOMENTUM_T; }
  a.run = 0;
  if (refl > 0) { blow(B, a.side, a.lane, 'rebuff'); note(B, 'rebuff', a.side, a.lane, a.type, '', d.type); }
  else if (n >= d.men0 * 0.08 || flank) { blow(B, d.side, d.lane, flank ? 'flank' : 'charge', a.type); if (!flank) note(B, 'charge', d.side, d.lane, d.type, '', a.type); }
  if (a.tele > t && !flank && (refl > 0 || a.sup > t || ward < 1)) wellRead(B, d.side, refl > 0 ? 'spears' : ward < 1 ? 'ward' : 'volley', a.lane, ev, refl > 0 ? d : null, a.t0);
  if (d.tele > t && rear) wellRead(B, a.side, 'rear', a.lane, ev);
  ev.push({ k: 'impact', u: a.id, target: d.id, l: a.lane, kills: Math.round(n), braced: br, rear, reflected: Math.round(refl), ordered: w8 >= 1, flank: !!flank });
}

// ---------- ranged ----------
function pickTarget(B, u) {
  const s = u.side, e = 1 - s, l = u.lane, range = rangeOf(B, u), eng = T(u).cls === 'eng';
  const w = B.set.wall;
  if (w && w.side !== s && eng && w.hp[l] > 0) return { wall: true, mul: 1 };
  const ef = front(B, e, l), es = support(B, e, l);
  if (eng && es && Math.abs(es.y - u.y) <= range) return { u: es, mul: 1 };          // engines reach over the line
  if (ef) return Math.abs(ef.y - u.y) <= range ? { u: ef, mul: inMelee(B, ef) ? K.INTO_MELEE : 1 } : null;
  // nothing in our own lane: enfilade a neighbour (nearest first, lower lane index wins ties)
  let best = null, bd = 1e9;
  for (let a = 0; a < 3; a++) {
    if (Math.abs(a - l) !== 1) continue;
    const nf = front(B, e, a);
    if (!nf) continue;
    const dist = Math.abs(nf.y - u.y) + 10;
    if (dist <= range && dist < bd) { bd = dist; best = { u: nf, mul: K.ENFILADE * (inMelee(B, nf) ? K.INTO_MELEE : 1) }; }
  }
  return best;
}
export function volley(B, u, tg, mult, massed, ev) {
  const t = T(u);
  const base = K.RANGED * t.mis * strength(u) * misEnv(B, u) * u.day * rr(B, 0.8, 1.2) * mult * tg.mul;
  u.reload = B.tick + t.reload - (hasTrait(B, u.side, 'bowmaster') ? 3 : 0);
  u.fireT = B.tick;
  if (tg.wall) {
    const w = B.set.wall;
    const dmg = WALL.ENGINE * strength(u) * (hasTrait(B, u.side, 'castellan') ? 1.25 : 1) * rr(B, 0.8, 1.2);
    hitWall(B, u.lane, dmg, ev);
    ev.push({ k: 'shot', from: u.id, l: u.lane, wall: true, hp: Math.round(w.hp[u.lane]) });
    return 0;
  }
  const d = tg.u;
  const arm = t.cls === 'eng' ? Math.min(armEff(B, d), 1.2) : armEff(B, d);
  const n = applyLoss(B, d, base / arm, 'arrow', u);
  if (t.cls === 'eng') shock(B, d, K.ENGINE_SHOCK, true, 'engine');
  ev.push({ k: t.cls === 'eng' ? 'shot' : 'volley', from: u.id, to: d.id, l: u.lane, kills: Math.round(n), massed });
  return n;
}
export function hitWall(B, l, dmg, ev) {
  const w = B.set.wall;
  if (!w || w.hp[l] <= 0) return;
  const was = w.hp[l], half = w.max[l] * K.GATE_CRACKS;
  w.hp[l] -= dmg;
  if (l === 1 && was > half && w.hp[l] <= half && w.hp[l] > 0) crack(B, ev);
  if (w.hp[l] <= 0) {
    w.hp[l] = 0;
    breach(B, l, ev);
  }
}

// ---------- melee and shooting, once a tick ----------
function hit(B, a, d, mul, asFlanker = 0) {
  if (a.post === 'fall' || a.post === 'wheel' || a.st !== 'ok') return;
  const kills = K.MELEE * atkEff(B, a, d, asFlanker) / defEff(B, d, a, asFlanker) * mul * DT * a.luck;
  const n = applyLoss(B, d, kills, 'melee', a);
  a.dealtT += n / d.men0 * 100;
  a.meleeT = B.tick; d.meleeT = B.tick;
  if (isHol(a) && !isHol(d)) d.coldT = B.tick;
}

export function fightLane(B, l, ev) {
  const t = B.tick;
  const f0 = front(B, 0, l), f1 = front(B, 1, l);
  const contact = !!(f0 && f1 && f1.y - f0.y <= G.CONTACT);
  if (contact) {
    const fresh = f0.meleeT < t - 1 || f1.meleeT < t - 1;
    if (fresh) {
      ev.push({ k: 'melee', a: f0.id, b: f1.id, l });
      const c0 = f0.post === 'charge', c1 = f1.post === 'charge';
      const rodeIn = (a, d) => isCav(a) && a.post === 'adv' && a.run >= K.RUNUP && !(braced(B, d) && T(d).brc >= 0.6) && B.lanes[l].fire <= t;
      const r0 = !c0 && rodeIn(f0, f1), r1 = !c1 && rodeIn(f1, f0), s0 = strength(f0), s1 = strength(f1);
      if (c0) impact(B, f0, f1, ev, 1, 0, s0, c1); else if (r0) impact(B, f0, f1, ev, K.AUTO_CHARGE, 0, s0, c1);
      if (c1) impact(B, f1, f0, ev, 1, 0, s1, c0); else if (r1) impact(B, f1, f0, ev, K.AUTO_CHARGE, 0, s1, c0);
    } else { if (f0.post !== 'charge') f0.run = 0; if (f1.post !== 'charge') f1.run = 0; }
  }
  for (let s = 0; s < 2; s++) {
    const f = s ? f1 : f0, ef = s ? f0 : f1;
    if (!f) continue;
    const efl = flankers(B, 1 - s, l);                  // enemy flankers on this unit
    if (contact) {
      const main = efl.length ? 1 - K.FLANK_SPLIT : 1;
      hit(B, f, ef, main, 0);
      for (const x of efl) hit(B, f, x, K.FLANK_SPLIT / efl.length, 2);
    } else for (const x of efl) hit(B, f, x, 1 / efl.length, 2);
    // our flankers strike the enemy front (in the flank only while it is also fighting to its front)
    if (ef) for (const x of flankers(B, s, l)) { hit(B, x, ef, 1, contact ? 1 : 2); if (contact) ef.flankT = t; }
  }
  // men at the foot of a standing wall work at it
  const w = B.set.wall;
  if (w && w.hp[l] > 0) {
    const a = w.side === 0 ? f1 : f0;
    if (a && !isCav(a) && depth(a) >= G.LEN - G.FRONT - 0.6 && a.post !== 'fall') {
      hitWall(B, l, (l === 1 ? WALL.RAM : WALL.PICKS) * (isHol(a) ? WALL.GREY : 1) * strength(a) * DT, ev);
      if (!laneHas(B, w.side, l)) { w.scale[l] += DT; if (w.scale[l] >= WALL.UNOPPOSED && w.hp[l] > 0) hitWall(B, l, 1e9, ev); }   // nobody on the wall: over the ladders
    }
  }
}

export function shoot(B, ev) {
  const t = B.tick;
  for (const u of B.units) {
    if (u.st !== 'ok' || !isRanged(u) || u.lane < 0 || (u.row !== 0 && u.row !== 1)) continue;
    if (t < u.reload || inMelee(B, u) || u.post === 'fall' || u.post === 'ready') continue;
    const tg = pickTarget(B, u);
    if (tg) volley(B, u, tg, 1, false, ev);
  }
}
