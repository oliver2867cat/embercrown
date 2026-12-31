// The enemy's announced moves that are more than a plain order: when he thinks of them, what they do when they land, and what
// happens to him when the right order meets them first. The orders that meet a move are STRIKES in data/combat.js; the words
// are TELL, LANDED, READ and ANSWER in data/battle-lines.js. Both sides may use them. s is always the side that makes the move.
import { K, G, INTENT, STRIKES, PERSONA, SPELLS, DIFF } from '../data/combat.js';
import { ANSWER } from '../data/battle-lines.js';
import {
  T, front, support, reserves, inMelee, isCav, isRanged, isHol, braced, depth, morCap, blow, note,
} from './core.js';
import { applyLoss, shock, hazard, wellRead } from './morale.js';
import { hitWall, volley } from './fight.js';
import { giveGround, shut } from './lines.js';
import { order, blocked, refusal, engaged } from './orders.js';
import { emberCost, spellRefusal } from './spells.js';

const heart = (u) => (u && T(u).mor ? u.mor / u.morMax : 1);
const bows = (u) => !!u && T(u).cls === 'rng';
const foot = (u) => !!u && !isRanged(u) && !isCav(u) && T(u).cls !== 'eng';
const room = (u) => depth(u) >= 24;
const comingUp = (B, s, l) => B.units.some((v) => v.side === s && v.lane === l && v.st === 'ok' && (v.row === 4 || (v.row === 0 && v.dbl > B.tick)));
const mayCharge = (u) => !!u && !isRanged(u) && T(u).cls !== 'eng' && !isHol(u);
const standing = (B, l) => !!B.set.wall && B.set.wall.hp[l] > 0;

// ---------- what he might do ----------
export function ideas(B, s, out) {
  const S = B.sides[s], P = PERSONA[S.persona], e = 1 - s, t = B.tick, rs = reserves(B, s), rsE = reserves(B, e);
  const add = (kind, l, u, more) => { if (u > 0 && S.cp >= INTENT[kind].cost) out.push(Object.assign({ kind, l, u }, more || {})); };
  // the gate has only just gone: the one side comes in, the other closes the gap or runs back to the yard. Once
  const W = B.set.wall;
  if (W && !B.set.lines && W.open > t && !(W.told && W.told[s])) {
    const f = front(B, s, 1);
    if (f && W.side === e && atFoot(f)) add('breach', 1, 3);
    else if (f && W.side === s && !W.yard) add(heart(f) < 0.6 || !rs.length ? 'yard' : 'gap', 1, 3);
  }
  const horse = rs.find((v) => isCav(v)), fresh = rs.find((v) => foot(v) || isHol(v));
  for (let l = 0; l < 3; l++) {
    const f = front(B, s, l), ef = front(B, e, l), sp = support(B, s, l), es = support(B, e, l);
    if (!f || !ef || f.post === 'fall' || f.post === 'wheel' || f.post === 'pursue' || f.post === 'ready') continue;
    const eng = engaged(B, f, ef), gap = Math.abs(ef.y - f.y), walled = standing(B, l), h = heart(ef), sore = heart(f);
    if (walled) {
      const w = B.set.wall;
      if (w.side === e && (eng || atFoot(f)) && !isCav(f)) {                 // he storms your wall
        if (l === 1) add('ram', l, 1.15);
        else if (w.climb[l] <= t) add('ladders', l, 1.1);
        if (sp && !isRanged(sp) && rsE.length && eng) add('crowd', l, 0.8);
        if (T(ef).mor) add('drums', l, (0.55 + (1 - h) * 0.5) * P.drums);
      } else if (w.side === s && atFoot(ef)) {                             // you storm his
        add('pitch', l, 0.95);
        if (l === 1 && mayCharge(f) && sore > 0.5) add('sally', l, 0.85);
        if (T(ef).mor) add('drums', l, (0.55 + (1 - h) * 0.5) * P.drums);
      }
      continue;
    }
    if (P.grey) {
      add('still', l, 0.9 + (eng ? 0.1 : -0.2));
      if (T(ef).mor) add('drums', l, 0.75 + (1 - h) * 0.4);
      if (eng && sp && rsE.length) add('crowd', l, 0.95);
      continue;
    }
    if (eng) {
      const answerable = mayCharge(ef);
      if (answerable && f.fat >= 35 && T(f).sta && f.post !== 'press') add('tired', l, 0.55 + f.fat / 100);
      if (answerable && fresh && !isCav(f) && !comingUp(B, s, l) && (f.fat > 30 || sore < 0.7)) add('relief', l, 0.85 + (1 - sore) * 0.6, { unit: fresh.id });
      if (answerable && S.cmd.st === 'ok' && f.brave <= t) add('captain', l, (0.75 + (1 - sore) * 0.4) * P.captain);
      if (foot(sp) && rsE.length && !comingUp(B, e, l)) add('crowd', l, 0.95);
      if (foot(f) && (sp || rs.length) && room(ef) && !isCav(ef)) add('close', l, 0.9 * P.press);
      if (T(ef).mor && h < 0.95) add('drums', l, (0.65 + (1 - h) * 0.5) * P.drums);
    }
    if (!eng && bows(sp) && gap >= 9 && gap <= 40 && !isRanged(f) && t > sp.reload - 40) add('skirmish', l, 0.95 * P.volley);
    if ((eng || gap < 20) && P.feint && mayCharge(ef) && sore > 0.45 && depth(f) > 26 && !isCav(ef) && t - (S.feinted || -999) > 250) add('feint', l, 0.85 * P.feint);
    if (sp && !isCav(ef) && mayCharge(ef)) {                               // take the men behind this lane over to another
      let to = -1, best = 0;
      for (let b = 0; b < 3; b++) { const g = front(B, s, b), eg = front(B, e, b); if (b !== l && engaged(B, g, eg) && !standing(B, b) && 1.4 - heart(eg) > best) { best = 1.4 - heart(eg); to = b; } }
      if (to >= 0 && foot(sp)) add('mass', l, 0.95 * P.mass, { from: to });
    }
    if (horse && bows(es) && (rsE.length || !eng)) add('hunt', l, 1.05 * P.charge, { unit: horse.id });
  }
  return out;
}
const atFoot = (u) => depth(u) >= G.LEN - G.FRONT - 1;

// ---------- while it is being prepared ----------
const OPENS = { yard: 1, gap: 1, relief: 1, tired: 1, still: 1, mass: 1 };
export function start(B, s, I) {
  const f = front(B, s, I.l);
  if (I.kind === 'breach' || I.kind === 'yard' || I.kind === 'gap') { const w = B.set.wall; if (!w.told) w.told = [0, 0]; w.told[s] = 1; }
  if (OPENS[I.kind] && f) { f.open = I.at; if (f.post === 'hold' || f.post === 'press') { f.post = 'adv'; f.pt = B.tick; } }
  if (I.kind === 'captain') { const C = B.sides[s].cmd; C.lane = I.l; C.exposed = I.at; }
}

// ---------- nobody met it in time ----------
export function landMove(B, s, I, ev) {
  const t = B.tick, l = I.l, e = 1 - s, f = front(B, s, l), ef = front(B, e, l), w = B.set.wall, none = { ok: false }, done = { ok: true };
  if (!f) return none;
  const hurt = (u, share, sh, what, src) => {
    if (!u) return;
    const n = applyLoss(B, u, u.men * share, what === 'pitch' ? 'pitch' : 'melee', src);
    shock(B, u, sh, true, what); blow(B, u.side, l, what, src ? src.type : '');
    ev.push({ k: 'loss', u: u.id, n: Math.round(n), cause: what });
  };
  switch (I.kind) {
    case 'relief': return order(B, s, 'reserve', l, ev, { free: true, unit: I.unit });
    case 'tired': f.fat = Math.max(0, f.fat - K.REST_FAT); f.mor = Math.min(morCap(f), f.mor + K.REST_MOR); return done;
    case 'still': for (const u of B.units) if (u.side === s && u.lane === l && u.st === 'ok' && isHol(u)) u.surge = t + K.SURGE_T; return done;
    case 'skirmish': {
      const sp = support(B, s, l);
      if (!ef || !bows(sp)) return none;
      volley(B, sp, { u: ef, mul: 1 }, K.SKIRMISH, true, ev);
      if (!(ef.post === 'hold' && T(ef).shield)) shock(B, ef, K.SKIRMISH_SHOCK, true, 'arrow');
      blow(B, e, l, 'arrow'); return done;
    }
    case 'captain': f.mor = Math.min(morCap(f), f.mor + K.CAPTAIN_MOR); f.brave = t + K.BRAVE_T; return done;
    case 'mass': {
      const sp = support(B, s, l), b = I.from, g = front(B, s, b), eg = front(B, e, b);
      if (!sp || !g || !eg) return none;
      sp.lane = b; sp.row = 4; sp.dest = support(B, s, b) ? 0 : 1; sp.dbl = t + 120; sp.hes = 0; sp.run = 0;
      order(B, s, 'charge', b, ev, { free: true });
      if (!braced(B, eg)) shock(B, eg, K.MASS_SHOCK, true, 'push');
      blow(B, e, b, 'crowd'); return done;
    }
    case 'feint': {
      const r = order(B, s, 'fall', l, ev, { free: true });
      if (r.ok) { B.lanes[l].trap[s] = t + K.TRAP_T; B.sides[s].feinted = t; }
      return r;
    }
    case 'drums': {
      const half = B.lanes[l].calm[e] > t || (ef && ef.unb > t) ? 0.4 : 1;
      shock(B, ef || f, ef ? K.DRUMS_SHOCK * half : 0, true, 'fear');
      const es = support(B, e, l); if (es) shock(B, es, K.DRUMS_SUPPORT * half, true, 'fear');
      blow(B, e, l, 'drums'); return ef ? done : none;
    }
    case 'close': if (!ef || !inMelee(B, f) || ef.fallT >= I.t0) return none; hurt(ef, K.CLOSE_LOSS, K.CLOSE_SHOCK, 'close', f); return done;
    case 'crowd': if (!ef || !inMelee(B, f)) return none; shock(B, ef, K.CROWD_SHOCK, true, 'crowd'); f.brave = t + K.BRAVE_T; blow(B, e, l, 'crowd'); return done;
    case 'hunt': {
      const es = support(B, e, l), r = B.units.find((u) => u.id === I.unit);
      if (!bows(es) || !r || r.st !== 'ok' || r.row !== 2) return none;
      hurt(es, K.HUNT_LOSS, K.HUNT_SHOCK, 'hunt', r); if (ef) shock(B, ef, K.HUNT_SHOCK / 4, true, 'hunt');
      es.reload = Math.max(es.reload, t + 60); r.rest = t + K.REST_HORSE; r.fat = Math.min(100, r.fat + 20); return done;
    }
    case 'pitch': if (!ef || !atFoot(ef) || !standing(B, l)) return none; hurt(ef, K.PITCH_LOSS, K.PITCH_SHOCK, 'pitch', f); return done;
    case 'sally': if (!ef || !atFoot(ef) || !standing(B, l)) return none; hurt(ef, K.SALLY_LOSS, K.SALLY_SHOCK, 'sally', f); return done;
    case 'ladders': if (!w || !standing(B, l) || !atFoot(f)) return none; w.climb[l] = t + K.CLIMB_T; if (ef) shock(B, ef, K.CLIMB_SHOCK, true, 'ladders'); return done;
    case 'breach': {
      const run = { free: true };
      if (!w || !ef) return order(B, s, 'charge', l, ev, run);
      if (w.yard) { order(B, s, 'charge', l, ev, run); if (ef.fallT >= I.t0) { shut(B); wellRead(B, e, 'breach', l, ev); } return none; }                  // the blow falls on an empty gate
      if (ef.post === 'hold') { shock(B, f, K.PRESS_REBUFF, true, 'rebuff'); f.dis = t + K.DISORDER_T; blow(B, s, l, 'rebuff'); note(B, 'rebuff', s, l, f.type, '', ef.type); shut(B); wellRead(B, e, 'gapHeld', l, ev, ef, I.t0); return none; }
      hurt(ef, K.BREACH_LOSS, K.BREACH_FEAR, 'gate', f); note(B, 'through', e, l, ef.type, '', f.type);
      f.post = 'press'; f.pt = t + K.PRESS_T;
      if (ef.st === 'ok' && ef.mor > 0) giveGround(B, l, ev);           // nobody told them anything: they are driven back into the yard
      return done;
    }
    case 'yard': if (!w || w.yard) return none; giveGround(B, l, ev); shut(B); return done;
    case 'gap': shut(B); f.post = 'hold'; f.pt = t; f.mor = Math.min(morCap(f), f.mor + K.CAPTAIN_MOR); f.brave = t + K.BRAVE_T; return done;
    case 'ram': if (!w || !standing(B, l) || !atFoot(f)) return none; hitWall(B, l, K.RAM_HIT * w.max[l], ev); return done;
    default: return none;
  }
}

// ---------- somebody met it ----------
// Side e has just given this order in this lane. A trap springs, or the move that was being prepared there is called off.
export function struck(B, e, kind, lane, ev) {
  const s = 1 - e, t = B.tick, L = B.lanes[lane], A = B.sides[s].ai, I = A ? A.intent : null, f = front(B, s, lane), ef = front(B, e, lane);
  if (kind === 'charge' && (L.trap[s] > t || (I && I.kind === 'feint' && I.l === lane))) {
    L.trap[s] = 0;
    if (ef) { applyLoss(B, ef, ef.men * K.TRAP_LOSS, 'melee', f); shock(B, ef, K.TRAP_SHOCK, true, 'trap'); ef.dis = t + K.DISORDER_T; blow(B, e, lane, 'trap'); note(B, 'trap', e, lane, ef.type); ev.push({ k: 'trap', s: e, l: lane }); }
    if (I && I.kind === 'feint') { A.intent = null; ev.push({ k: 'intent', s, id: I.id, intent: 'feint', l: lane, ok: false }); }
    return;
  }
  if (!I || (I.l !== lane && kind !== 'courage') || (STRIKES[I.kind] || []).indexOf(kind) < 0) return;
  const sp = support(B, s, I.l), lose = (u, share, sh) => { if (!u) return; const n = applyLoss(B, u, u.men * share, 'melee', ef); shock(B, u, sh, true, 'open'); ev.push({ k: 'loss', u: u.id, n: Math.round(n), cause: 'caught' }); };
  switch (I.kind) {
    case 'relief': case 'tired': case 'still': case 'mass': if (f) { lose(f, K.OPEN_LOSS, K.OPEN_SHOCK); f.open = t + K.OPEN_T; blow(B, s, lane, 'open'); } break;
    case 'yard': case 'gap': if (f) { lose(f, K.GATE_LOSS, K.OPEN_SHOCK); f.open = t + K.OPEN_T; blow(B, s, lane, 'gate'); } break;
    case 'skirmish': lose(sp, K.CAUGHT, K.CAUGHT_SHOCK); if (sp) sp.reload = t + 60; break;
    case 'captain': hazard(B, s, K.CAPTAIN_HIT, ev); if (f) shock(B, f, 6, true, 'struck'); break;
    case 'close': if (f) f.dis = t + 30; break;
    case 'crowd': if (f) { shock(B, f, 6, true, 'rebuff'); f.dis = t + K.DISORDER_T; } break;
    case 'hunt': { const r = B.units.find((u) => u.id === I.unit); if (r) { applyLoss(B, r, r.men * K.HUNT_PAID * (kind === 'loose' ? 0.6 : 1), 'melee', ef); r.rest = t + K.REST_HORSE; } break; }
    case 'ladders': lose(f, 0.08, 8); break;
    case 'ram': lose(f, kind === 'firestorm' ? 0 : 0.08, 6); break;
    case 'sally': if (f) shock(B, f, 10, true, 'open'); hitWall(B, 1, K.SALLY_GATE * B.set.wall.max[1], ev); break;
    default: break;
  }
  if (f && f.post === 'ready') f.post = 'adv';
  B.sides[s].cp = Math.min(B.sides[s].cpMax, B.sides[s].cp + INTENT[I.kind].cost * K.MET_BACK);      // called off in time, it did not cost him all
  A.intent = null; A.next = Math.max(A.next, t + DIFF[B.set.diff].breath + (B.wave ? K.STAND_BREATH : 0));
  ev.push({ k: 'intent', s, id: I.id, intent: I.kind, l: I.l, ok: false, met: true });
  wellRead(B, e, I.kind === 'rally' ? 'pressed' : I.kind, I.l, ev, null, 0, I.from);
}
// A trap nobody walked into: a line that held its ground has shown them that it was no use.
export function trapsOver(B, s, ev) {
  for (let l = 0; l < 3; l++) {
    const L = B.lanes[l];
    if (!L.trap[s] || L.trap[s] > B.tick) continue;
    L.trap[s] = 0;
    const f = front(B, s, l), ef = front(B, 1 - s, l);
    if (ef && ef.post === 'hold') { if (f) shock(B, f, K.FEINT_COOL, true, 'open'); wellRead(B, 1 - s, 'feint', l, ev, ef, B.sides[s].feinted - K.TRAP_T); }
  }
}

// ---------- what would meet it, as things stand ----------
const PLAIN = { breach: ['hold', 'fall'], recharge: ['hold', 'loose'], press: ['hold'], surge: ['hold'], feint: ['hold'], fall: ['charge', 'loose'], reserve: ['loose', 'charge'], strike: ['loose', 'fall'], firestorm: ['fall', 'ward'], drake: ['fall', 'loose', 'ward'], pall: ['fall', 'courage', 'rally'] };
function wanted(I, f) {
  if (I.kind === 'charge') return !f ? [] : isCav(f) || T(f).chg >= 8 ? ['charge', 'loose', 'hold'] : T(f).brc >= 0.4 ? ['hold', 'loose'] : ['loose', 'hold'];
  if (I.kind === 'volley') return !f ? [] : T(f).shield && !isCav(f) ? ['hold', 'ward'] : isCav(f) ? ['charge', 'ward', 'fall'] : ['fall', 'ward', 'hold'];
  return STRIKES[I.kind] || PLAIN[I.kind] || [];
}
// For side e, against the move I its enemy has announced: { list: orders best first, met: already doing it, hint: the advice }.
export function answers(B, e, I) {
  let l = I.l;
  if (I.kind === 'allout') {                       // everywhere at once: the lane with the least heart that can still be told to hold
    let low = 9; l = -1;
    for (let a = 0; a < 3; a++) { const f = front(B, e, a); if (f && (f.post !== 'hold' || f.self) && !blocked(B, e, 'hold', a) && heart(f) < low) { low = heart(f); l = a; } }
    return l < 0 ? { list: [], met: true, hint: ANSWER.met } : { list: ['hold'], met: false, hint: ANSWER.allout.hold, lane: l };
  }
  const f = front(B, e, l), list = [], first = !!(B.sides[1 - e].ai && B.sides[1 - e].ai.only);      // the very first battle: four orders, and no answer that has no button
  let met = false;
  for (const k of wanted(I, f)) {
    if (first && ['charge', 'hold', 'loose', 'reserve'].indexOf(k) < 0) continue;
    if (SPELLS[k]) { if (B.sides[e].ember >= emberCost(B, e, k, l) && !hard(spellRefusal(B, e, k, l))) list.push(k); continue; }
    if (k === 'hold' && f && f.post === 'hold' && !f.self) { met = true; break; }
    if (k === 'fall' && f && !room(f)) continue;
    if (!blocked(B, e, k, l)) list.push(k);
  }
  if (met) return { list: list.slice(0, 0), met, hint: ANSWER.met };
  const A = ANSWER[I.kind] || {};
  return { list, met, hint: list.length ? A[list[0]] || ANSWER.none : ANSWER.none };
}
const hard = (no) => !!no && /nothing|nobody|no enemy/i.test(no);
// Can side e do something about it this very moment, and not only when the Command has come back?
export function canMeet(B, e, I) {
  if (INTENT[I.kind].quiet) return true;
  const a = answers(B, e, I), l = a.lane === undefined ? I.l : a.lane;
  return a.met || a.list.some((k) => (SPELLS[k] ? B.sides[e].spellCd <= B.tick : !refusal(B, e, k, l)));
}
// The order that meets it first in the common case. The commander does not ask the same question twice running (ai.js).
export const FIRST = { breach: 'hold', yard: 'charge', gap: 'charge', charge: 'hold', recharge: 'hold', press: 'hold', volley: 'hold', surge: 'hold', feint: 'hold', allout: 'hold', reserve: 'loose', strike: 'loose', fall: 'charge', rally: 'charge', relief: 'charge', tired: 'charge', still: 'charge', skirmish: 'charge', captain: 'charge', mass: 'charge', sally: 'charge', drums: 'rally', close: 'fall', pitch: 'fall', pall: 'fall', firestorm: 'fall', drake: 'fall', crowd: 'reserve', hunt: 'reserve', ladders: 'loose', ram: 'loose' };
