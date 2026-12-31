// The enemy commander. One intent at a time: chosen by utility (situation x temper x noise), paid for at once,
// announced to the player, and landing after its wind-up through the same order() the player uses.
import { rand } from '../rng.js';
import { K, G, INTENT, PERSONA, DIFF, WEATHER, SPELLS } from '../data/combat.js';
import { tellLine, WHO } from '../data/battle-lines.js';
import { ideas, start, landMove, trapsOver, canMeet, FIRST } from './moves.js';
import { titleOf } from './tell.js';
import {
  T, front, support, reserves, laneHas, column, inMelee, braced, isCav, isRanged, isHol, resolve, rangeOf, onWall, lostLane, depth, hasTrait, blow,
} from './core.js';
import { shock, wellRead } from './morale.js';
import { order, cdReady } from './orders.js';
import { hushed } from './lines.js';
import { spell, drake } from './spells.js';

function announce(B, s, c, ev) {
  const S = B.sides[s], A = S.ai, t = B.tick, D = DIFF[B.set.diff];
  const I = INTENT[c.kind];
  let wind = Math.round(I.wind * D.windup) + (WEATHER[B.set.weather].telegraph || 0) - (hasTrait(B, s, 'fox') ? 15 : 0) + (hasTrait(B, 1 - s, 'fox') ? 15 : 0);
  if (wind < 15) wind = 15;
  if (c.kind === 'drake') wind = K.DRAKE_CAST;
  S.cp -= I.cost;
  const id = ++A.n;
  A.intent = { id, kind: c.kind, l: c.l, at: t + wind, t0: t, unit: c.unit || null };
  if (c.from !== undefined) A.intent.from = c.from;
  if (FIRST[c.kind]) A.past = [c.kind].concat(A.past).slice(0, 4);
  start(B, s, A.intent);
  if (c.kind === 'pall') { const ef = front(B, 1 - s, c.l), es = support(B, 1 - s, c.l); A.intent.y0 = ef ? ef.y : -99; A.intent.y1 = es ? es.y : -99; }
  if (c.kind === 'charge') { const f = front(B, s, c.l); if (f) { f.post = 'ready'; f.run = 0; } }
  if (c.kind === 'volley') for (const u of B.units) if (u.side === s && u.lane === c.l && u.st === 'ok' && T(u).cls === 'rng') u.reload = Math.max(u.reload, t + wind + 1);
  if (c.kind === 'firestorm' || c.kind === 'ward' || c.kind === 'courage') { const r = spell(B, s, c.kind, c.l, ev, { cast: wind }); if (!r.ok) { A.intent = null; return; } }
  if (c.kind === 'drake') { const r = drake(B, s, c.l, ev); if (!r.ok) { A.intent = null; return; } }
  const who = c.unit ? B.units.find((u) => u.id === c.unit) : front(B, s, c.l);
  const text = A.intent.text = I.quiet ? '' : tellLine(c.kind, S.persona, id, c.l, who ? WHO[who.type] : '', c.from, who ? titleOf(B, who) : null);      // kept, so a saved battle shows its warning again
  if (!I.quiet) ev.push({ k: 'telegraph', s, id, intent: c.kind, l: c.l, at: t + wind, text });
}

function land(B, s, I, ev) {
  const A = B.sides[s].ai, t = B.tick, l = I.l;
  let r = { ok: true };
  switch (I.kind) {
    case 'charge': {
      const f = front(B, s, l), ef = front(B, 1 - s, l);
      if (f && f.post === 'ready') f.post = 'adv';
      // a Warlord will not ride onto set spears: the charge is called off and its Command comes back
      if (B.set.diff >= 2 && f && ef && isCav(f) && braced(B, ef) && T(ef).brc >= 0.6 && !PERSONA[B.sides[s].persona].rash) { r = { ok: false }; break; }
      r = order(B, s, 'charge', l, ev, { free: true }); if (r.ok && f) { f.tele = t + 100; f.t0 = I.t0; } break;
    }
    case 'press': r = order(B, s, 'charge', l, ev, { free: true, tele: true, t0: I.t0 }); break;
    case 'recharge': { const f = front(B, s, l); r = order(B, s, 'charge', l, ev, { free: true, tele: true, t0: I.t0 }); if (r.ok && f) { f.tele = t + 100; f.t0 = I.t0; } break; }
    case 'volley': r = order(B, s, 'loose', l, ev, { free: true, tele: true, t0: I.t0 }); break;
    case 'hold': r = order(B, s, 'hold', l, ev, { free: true }); if (r.ok) A.hold[l] = t + 80; break;
    case 'fall': { r = order(B, s, 'fall', l, ev, { free: true }); if (r.ok) { A.hold[l] = t + 90; const f = front(B, s, l); if (f) f.tele = t + 40; } break; }
    case 'reserve': case 'strike': { r = order(B, s, 'reserve', l, ev, { free: true, unit: I.unit }); if (!r.ok && I.unit) r = order(B, s, 'reserve', l, ev, { free: true }); if (r.ok) for (const u of B.units) if (u.side === s && u.lane === l && u.st === 'ok' && (u.row === 4 || u.dbl > t)) u.tele = t + 120; break; }
    case 'rally': r = order(B, s, 'rally', l, ev, { free: true, tele: true }); break;
    case 'allout':
      for (let a = 0; a < 3; a++) order(B, s, 'charge', a, ev, { free: true, tele: true, t0: I.t0 });
      break;
    case 'surge': {
      const f = front(B, s, l), ef = front(B, 1 - s, l);
      if (f && ef && inMelee(B, f) && braced(B, ef)) { f.dis = t + K.DISORDER_T; wellRead(B, 1 - s, 'shieldwall', l, ev, ef, I.t0); }      // it breaks up on a set line, as a push does
      else {
        for (const u of B.units) if (u.side === s && u.lane === l && u.st === 'ok' && isHol(u)) u.surge = t + K.SURGE_T;
        if (f && ef && inMelee(B, f)) shock(B, ef, K.PRESS_SHOCK, true, 'push');
      }
      break;
    }
    case 'pall': {                         // the cold falls where they stood when the hush began: move and most of it misses
      let out = false;
      for (const u of B.units) {
        if (u.side === s || u.lane !== l || u.st !== 'ok' || (u.row !== 0 && u.row !== 1)) continue;
        const aim = u.row === 0 ? I.y0 : I.y1;
        if (aim > -90 && Math.abs(u.y - aim) > G.RING) { out = true; continue; }
        const calm = u.unb > t || B.lanes[l].calm[1 - s] > t;
        if (calm) out = true;
        shock(B, u, K.PALL_SHOCK * (calm ? 0.5 : 1), false, 'fear'); blow(B, 1 - s, l, 'pall'); u.fat = Math.min(100, u.fat + K.PALL_FAT);
      }
      if (out) wellRead(B, 1 - s, 'pall', l, ev);
      break;
    }
    case 'firestorm': case 'ward': case 'courage': case 'drake': break;      // launched when the telegraph began
    default: r = landMove(B, s, I, ev);
  }
  if (!r.ok && INTENT[I.kind].cost) B.sides[s].cp = Math.min(B.sides[s].cpMax, B.sides[s].cp + INTENT[I.kind].cost);   // an order that could not be given costs nothing
  const over = { k: 'intent', s, id: I.id, intent: I.kind, l, ok: !!r.ok };
  if (I.from !== undefined) over.m = I.from;
  ev.push(over);
}

const LANES3 = [0, 1, 2];
function candidates(B, s) {
  const S = B.sides[s], P = PERSONA[S.persona], e = 1 - s, t = B.tick, out = [];
  const rs = reserves(B, s);
  const myRes = resolve(B, s), enRes = resolve(B, e);
  let engagedLanes = 0;
  for (let l = 0; l < 3; l++) {
    if (lostLane(B, s, l)) continue;
    const f = front(B, s, l), ef = front(B, e, l), sp = support(B, s, l), es = support(B, e, l);
    const engaged = !!(f && ef && inMelee(B, f) && Math.abs(ef.y - f.y) <= G.CONTACT);
    if (engaged) engagedLanes++;
    const busy = f && (f.post === 'wheel' || f.post === 'pursue' || f.post === 'fall' || f.post === 'ready');
    // charge
    if (f && ef && !engaged && !busy && cdReady(B, s, 'charge', l) && S.cp >= INTENT.charge.cost && B.lanes[l].fire <= t && !onWall(B, f) && !onWall(B, ef)) {
      const tf = T(f), te = T(ef), gap = Math.abs(ef.y - f.y);
      const can = tf.cls === 'cav' || (tf.cls === 'inf' && (tf.chg >= 8 || P.infCharge));
      if (can && gap >= 6 && gap <= 42) {
        const br = braced(B, ef);
        let u = (tf.chg / 10) * (1 - (br ? te.brc : te.brc * K.NATURAL_BRACE)) * (te.cls === 'rng' || te.cls === 'eng' ? 1.6 : 1) * (ef.post === 'fall' ? 1.6 : 1);
        if (tf.cls === 'cav' && te.brc >= 0.6 && !P.rash) u *= br ? 0 : 0.55;
        out.push({ kind: 'charge', l, u: u * P.charge * 1.1 });
      }
    }
    // press
    if (engaged && isCav(f) && !isCav(ef) && !onWall(B, ef) && f.post !== 'press' && cdReady(B, s, 'charge', l) && S.cp >= INTENT.recharge.cost && B.lanes[l].fire <= t) {
      const br = braced(B, ef), te = T(ef);
      let u = 0.95 * (1 - (br ? te.brc : te.brc * K.NATURAL_BRACE)) * (te.mor && ef.mor < 30 ? 1.3 : 1);
      if (te.brc >= 0.6 && br && !P.rash) u = 0;
      if (T(f).mor && f.mor < K.WAVER) u *= 0.5;
      out.push({ kind: 'recharge', l, u: u * P.charge });
    } else if (engaged && cdReady(B, s, 'charge', l) && S.cp >= INTENT.press.cost && !isHol(f) && T(f).cls !== 'rng' && T(f).cls !== 'eng' && f.post !== 'press' && !onWall(B, f)) {
      let u = 0.62 + (T(ef).mor && ef.mor < 30 ? 0.8 : 0) + (T(ef).mor && T(f).mor ? Math.max(-0.3, Math.min(0.4, (f.mor - ef.mor) / 100)) : 0) + (f.luck - 1) * 0.6;
      if (braced(B, ef)) u *= P.rash || B.set.diff === 0 ? 0.7 : 0.15;
      if (T(f).mor && f.mor < K.WAVER) u *= 0.3;
      if (f.fat > 70) u *= 0.6;
      out.push({ kind: 'press', l, u: u * P.press });
    }
    // an enemy reserve is coming up this lane in column: shoot it, or (horse bound for our flank) step back from it
    const colE = column(B, e, l);
    if (colE && cdReady(B, s, 'loose', l) && S.cp >= INTENT.volley.cost) {
      let n = 0;
      for (const u of B.units) if (u.side === s && u.lane === l && u.st === 'ok' && T(u).cls === 'rng' && (u.row === 0 || u.row === 1) && !inMelee(B, u) && Math.abs(colE.y - u.y) <= rangeOf(B, u) + 10) n++;
      if (depth(colE) > 24) n = 0;                              // too close: it would be in the line before the arrows fell
      if (n) out.push({ kind: 'volley', l, u: (1.1 + (isCav(colE) ? 0.3 : 0)) * P.volley });
    }
    if (colE && isCav(colE) && colE.dest === 3 && engaged && !busy && cdReady(B, s, 'fall', l) && S.cp >= INTENT.fall.cost && !onWall(B, f) && !isHol(f)) out.push({ kind: 'fall', l, u: 1.3 * Math.max(P.fall, 0.25) });
    // volley (never wasted into a melee: at a line that is still coming on, standing, or falling back)
    if (ef && !colE && cdReady(B, s, 'loose', l) && S.cp >= INTENT.volley.cost && !inMelee(B, ef)) {
      let n = 0;
      for (const u of B.units) if (u.side === s && u.lane === l && u.st === 'ok' && T(u).cls === 'rng' && (u.row === 0 || u.row === 1) && !inMelee(B, u) && Math.abs(ef.y - u.y) <= rangeOf(B, u) - (ef.post === 'fall' ? 12 : 0)) n++;
      if (n) {
        let u = 0.6 + (T(ef).mor && ef.mor < 40 ? 0.5 : 0) + (isCav(ef) ? 0.45 : 0) + (1 / T(ef).arm - 0.6) * 0.5 + (n - 1) * 0.3;
        if (B.lanes[l].ward[e] > t) u *= 0.3;
        if (ef.post === 'hold' && T(ef).shield) u *= 0.5;
        out.push({ kind: 'volley', l, u: u * P.volley });
      }
    }
    // hold
    if (f && !busy && f.post !== 'hold' && S.cp >= INTENT.hold.cost) {
      let u = 0;
      if (ef && isCav(ef) && !inMelee(B, ef) && T(f).brc >= 0.4 && !engaged) u = (ef.post === 'charge' || ef.post === 'ready' ? 1.8 : 1.05) * T(f).brc / 0.8;
      else if (engaged && ef.post === 'press' && ef.pt - t > 25) u = 0.85;
      else if (engaged && T(f).mor && f.mor < K.WAVER) { for (const v of B.units) if (v.side === s && v.lane === l && v.row === 4 && v.st === 'ok') u = 1.0; }
      if (u > 0) out.push({ kind: 'hold', l, u: u * P.hold });
    }
    // reserve: foot to mend the line, horse to come round the flank of a pinned enemy
    if (rs.length && cdReady(B, s, 'reserve', 0) && S.cp >= INTENT.reserve.cost) {
      const foot = rs.find((v) => !isCav(v) && !isRanged(v)) || rs.find((v) => !isCav(v)) || rs[0];
      const horse = rs.find((v) => isCav(v));
      let coming = false;
      for (const v of B.units) if (v.side === s && v.lane === l && v.st === 'ok' && (v.row === 4 || (v.row === 0 && v.dbl > t))) coming = true;
      let need = 0;
      if (!coming) {
        if (!laneHas(B, s, l) && laneHas(B, e, l)) need = 2.4;
        else if (f && T(f).mor && f.mor < K.WAVER + 5 && !(sp && !isRanged(sp))) need = 1.7;
        else if (f && isRanged(f) && ef && !isRanged(ef)) need = 1.5;
        else if (f && engaged && f.fat > 55 && T(f).mor && f.mor < 50) need = 1.0;
        else if (f && engaged && !onWall(B, f) && S.cp >= S.cpMax - 1 && t > 250) need = 0.75 + (T(f).mor ? (1 - f.mor / f.morMax) * 0.4 : 0);
        // the hammer falls on a tired anvil: the more shaken the pinned enemy, the better the moment
        if (horse && engaged && !(T(f).mor && f.mor < 15)) out.push({ kind: 'strike', l, u: (0.5 + (T(ef).mor ? (1 - ef.mor / ef.morMax) * 1.2 : 0.4) + T(ef).val / 600) * P.charge, unit: horse.id });
      }
      if (need) out.push({ kind: 'reserve', l, u: need * P.reserve, unit: (need >= 2 ? rs[0] : foot).id });
    }
    // fall back
    if (f && engaged && !busy && cdReady(B, s, 'fall', l) && S.cp >= INTENT.fall.cost && !onWall(B, f) && !isHol(f)) {
      let u = 0;
      if (T(f).mor && f.mor < 22 && !rs.length && !isCav(ef) && ef.post !== 'press') u = 0.9;
      if (P.feint && sp && isRanged(sp) && !isCav(ef) && f.mor > 45 && f.fat < 50) u = Math.max(u, 0.7);
      if (u) out.push({ kind: 'fall', l, u: u * P.fall });
    }
    // rally
    if (cdReady(B, s, 'rally', 0) && S.cp >= INTENT.rally.cost) {
      let u = 0;
      for (const v of B.units) {
        if (v.side !== s || v.lane !== l || !T(v).mor) continue;
        if (v.st === 'rout' && depth(v) > 6) u += 0.9 + T(v).val / 200;
        else if (v.st === 'ok' && v.row !== 2 && v.mor < K.WAVER) u += 0.7;
      }
      if (u) out.push({ kind: 'rally', l, u: u * P.rally });
    }
    // spells
    if (S.spellCd <= t && S.ember > 0) {
      if (S.ember >= SPELLS.firestorm.ember && ef) {
        const still = ef.post === 'hold' || inMelee(B, ef) ? 1 : 0.35;
        const mass = (ef.men + (es ? es.men : 0)) / 160;
        out.push({ kind: 'firestorm', l, u: 0.75 * mass * still * P.spell * (engaged ? 0.7 : 1) });
      }
      if (S.ember >= SPELLS.ward.ember && f && !engaged && B.lanes[l].ward[s] <= t) {
        let bows = 0;
        for (const v of B.units) if (v.side === e && v.lane === l && v.st === 'ok' && T(v).cls === 'rng') bows++;
        if (bows && T(f).arm < 1.5) out.push({ kind: 'ward', l, u: 0.5 * bows * P.spell });
      }
    }
    if (S.drake && S.drake.passes > 0 && S.drake.cd <= t && ef && t > 60) {
      const mass = (ef.men + (es ? es.men : 0)) / 150;
      out.push({ kind: 'drake', l, u: 1.1 * mass * (ef.post === 'hold' || inMelee(B, ef) ? 1 : 0.35) });
    }
  }
  if (S.spellCd <= t && S.ember >= SPELLS.courage.ember) {
    let shaky = 0;
    for (const v of B.units) if (v.side === s && T(v).mor && ((v.st === 'ok' && v.row !== 2 && v.mor < K.WAVER) || (v.st === 'rout' && depth(v) > 6))) shaky++;
    if (shaky >= 2) out.push({ kind: 'courage', l: 1, u: 0.7 * shaky * P.spell });
  }
  // (nobody who still stands on his own wall gives it up for a rush at the enemy)
  if (t > 300 && !LANES3.some((l) => onWall(B, front(B, s, l) || {})) && S.cp >= INTENT.allout.cost && engagedLanes >= 2 && (myRes > enRes + 0.12 || myRes < 0.55)) out.push({ kind: 'allout', l: 1, u: 1.0 * P.allout });
  return ideas(B, s, out);
}

function greyThink(B, s, ev) {
  const S = B.sides[s], e = 1 - s, t = B.tick;
  if (hushed(B, s)) return null;           // between two waves they stand still
  // the Hollowed need no orders to come on: the next body of them walks in, at no cost, wherever the tide is thinnest:
  // an empty lane first, then a lane with nothing behind its front, then to take the place of a front worn below half
  const rs = reserves(B, s);
  if (rs.length && cdReady(B, s, 'reserve', 0)) {
    let best = -1, need = 0;
    for (const l of [1, 0, 2]) {
      const f = front(B, s, l), sp = support(B, s, l);
      let coming = false;
      for (const u of B.units) if (u.side === s && u.lane === l && u.st === 'ok' && (u.row === 4 || (u.row === 0 && u.dbl > t))) coming = true;
      if (coming) continue;
      let n = 0;
      if (!f) n = laneHas(B, e, l) ? 3 : 0.5;
      else if (!sp) n = 2;
      else if (f.men < f.men0 * 0.5) n = 1;
      if (n > need) { need = n; best = l; }
    }
    if (best >= 0) { order(B, s, 'reserve', best, ev, { free: true }); S.cd.reserve = t + 30; return; }
  }
  const out = [];
  for (let l = 0; l < 3; l++) {
    const f = front(B, s, l), ef = front(B, e, l);
    if (!f || !ef) continue;
    if (S.cp >= INTENT.surge.cost && (f.type !== 'hushed')) out.push({ kind: 'surge', l, u: 0.8 + (T(ef).mor ? (1 - ef.mor / ef.morMax) * 0.5 : 0) + (inMelee(B, f) ? 0 : 0.3) });
    let hush = false;
    for (const u of B.units) if (u.side === s && u.lane === l && u.st === 'ok' && T(u).pall) hush = true;
    if (hush && S.cp >= INTENT.pall.cost) out.push({ kind: 'pall', l, u: 1.0 + (inMelee(B, ef) ? 0.3 : 0) });
  }
  return ideas(B, s, out);
}

const AGAIN = [0.4, 0.6, 0.75, 0.9];       // how much less he likes a move he has made 1, 2, 3, 4 warnings ago
// What a led company does by itself, free and slower than an order: pushed hard for a while, it closes its ranks (a hold of its
// own, `self`), and opens them again when the push is over. Stepping into a gap is the other thing (normalize in move.js).
function closeRanks(B, s) {
  for (let l = 0; l < 3; l++) {
    const f = front(B, s, l), ef = front(B, 1 - s, l);
    if (!f || onWall(B, f)) continue;
    const pushed = ef && ef.post === 'press' && inMelee(B, f);
    if (f.self === 2 && f.post === 'hold' && B.tick - f.pt < K.UP_AGAIN) continue;       // stepped back from an enemy wall: up again in a moment (move.js)
    if (f.self && (f.post !== 'hold' || !pushed)) { if (f.post === 'hold') f.post = 'adv'; f.self = 0; }
    else if (pushed && f.post === 'adv' && f.open <= B.tick && ef.pt - B.tick <= K.PRESS_T - K.CLOSE_RANKS) { f.post = 'hold'; f.pt = B.tick; f.self = 1; }
  }
}
export function aiStep(B, s, ev) {
  const S = B.sides[s], A = S.ai;
  if (B.res) return;
  if (!A) { closeRanks(B, s); return; }    // a side that is led has nobody who spends its Command for it
  const t = B.tick, D = DIFF[B.set.diff], P = PERSONA[S.persona];
  if (A.intent && t >= A.intent.at) { const I = A.intent; A.intent = null; land(B, s, I, ev); A.next = Math.max(A.next, t + D.breath + (B.wave && P.grey ? K.STAND_BREATH : 0)); }
  for (let l = 0; l < 3; l++) {
    if (A.hold[l] && t >= A.hold[l]) {
      const f = front(B, s, l), ef = front(B, 1 - s, l);
      if (f && f.post === 'hold' && !onWall(B, f) && !(ef && isCav(ef) && !inMelee(B, ef) && T(f).brc >= 0.4)) { order(B, s, 'hold', l, ev); A.hold[l] = 0; }
      else if (!f || f.post !== 'hold') A.hold[l] = 0;
      else A.hold[l] = t + 20;
    }
  }
  if (t < A.next) return;
  trapsOver(B, s, ev);
  A.next = t + D.react;
  if (A.intent) return;
  let c = P.grey ? greyThink(B, s, ev) : candidates(B, s);
  if (c && A.only) c = c.filter((x) => A.only.indexOf(x.kind) >= 0 && canMeet(B, 1 - s, x));       // the first battle: he waits until he can be answered
  if (!c || !c.length) return;
  // no commander asks the same question twice running, or the player would only ever need one answer
  for (const x of c) {
    x.u *= 1 + D.noise * (rand(B) * 2 - 1);
    if (FIRST[x.kind]) { const i = A.past.indexOf(x.kind); if (i >= 0) x.u *= AGAIN[i]; if (A.past.length && FIRST[A.past[0]] === FIRST[x.kind]) x.u *= 0.7; }
  }
  c.sort((a, b) => b.u - a.u || a.l - b.l);
  let pick = c[0];
  if (c.length > 1 && rand(B) < D.blunder) pick = c[1];
  const bar = S.cp >= S.cpMax - 1 ? 0.5 : 0.8;
  if (pick.u < bar) return;
  announce(B, s, pick, ev);
}
