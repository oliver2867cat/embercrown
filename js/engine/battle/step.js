// One tick of the clock: Command, reinforcements, movement, fighting, then what it all did to men's bodies and hearts.
import { rand } from '../rng.js';
import { K, G, DT, WALL } from '../data/combat.js';
import {
  T, rr, clamp, setDepth, depth, front, support, reserves, isOpen, isHol, isRanged, morCap, resolve, onWall, fatEnv, snuffed, note,
} from './core.js';
import { breakBatch, drain, blameLoss, forgive } from './morale.js';
import { addUnit } from './setup.js';
import { normalize, moveLane, moveOthers } from './move.js';
import { fightLane, shoot } from './fight.js';
import { burn } from './spells.js';
import { checkEnd } from './end.js';
import { commit } from './orders.js';
import { keepLanes, waves, hushed } from './lines.js';

// ---------- one tick ----------
// The column: companies beyond the first ten come up one at a time into any gap in the reserve.
function arrivals(B, ev) {
  for (let s = 0; s < 2; s++) {
    const S = B.sides[s];
    if (!S.wait.length || B.tick < S.waitT) continue;
    let held = 0;
    for (const u of B.units) if (u.side === s && u.st === 'ok' && u.row === 2) held++;
    if (held >= G.RESERVE_MAX) continue;
    const u = addUnit(B, s, S.wait.shift(), true);
    u.q = 40; S.waitT = B.tick + G.ARRIVE_T;
    ev.push({ k: 'arrive', s, u: u.id, left: S.wait.length, text: '', house: null });
  }
}

export function step(B, ev = []) {
  if (B.res || B.phase !== 'fight') return ev;
  const t = ++B.tick;
  for (const S of B.sides) S.cp = Math.min(S.cpMax, S.cp + S.regen * (S.cmd.st === 'ok' ? 1 : K.STRUCK_REGEN));
  // scripted events and things in flight
  for (let i = 0; i < B.script.length; i++) if (B.script[i].at === t) runScript(B, B.script[i], ev);
  for (let i = B.pend.length - 1; i >= 0; i--) if (B.pend[i].at <= t) { const p = B.pend[i]; B.pend.splice(i, 1); if (p.k === 'fire' || p.k === 'drake') burn(B, p, ev); }
  if (t <= K.FORM) { if (t === K.FORM) ev.push({ k: 'horn', call: 'advance' }); return ev; }
  arrivals(B, ev);
  normalize(B, ev);
  for (let l = 0; l < 3; l++) moveLane(B, l, ev);
  moveOthers(B, ev);
  for (let l = 0; l < 3; l++) fightLane(B, l, ev);
  shoot(B, ev);
  keepLanes(B, ev); waves(B, ev);
  upkeep(B, ev);
  checkEnd(B, ev);
  return ev;
}

function runScript(B, sc, ev) {
  if (sc.kind === 'reinforce') {
    const ids = [];
    const q0 = reserves(B, sc.side).length;
    sc.units.forEach((sp, n) => { const u = addUnit(B, sc.side, sp); u.q = q0 + n; ids.push(u.id); });
    ev.push({ k: 'reinforce', s: sc.side, units: ids, text: sc.text || '' });
  } else if (sc.kind === 'help') {        // people who come up while it is being fought
    let q = reserves(B, sc.side).length;
    sc.here = 1;
    for (const sp of sc.units) addUnit(B, sc.side, sp).q = q++;
    for (const u of B.units) if (u.side === sc.side && u.st === 'ok' && u.row !== 2 && T(u).mor) u.mor = Math.min(morCap(u), u.mor + K.HELP_LIFT);
    ev.push({ k: 'arrive', s: sc.side, text: sc.text || '', house: sc.house || null, left: 0 });
    note(B, 'help', sc.side, -1);
  } else if (sc.kind === 'wave') {        // the next of them: straight into the lanes that are open, the rest behind
    const W = B.wave, s = sc.side, us = sc.units.map((sp) => addUnit(B, s, sp));
    W.n++; W.hush = 0; W.val = us.reduce((n, u) => n + T(u).val * u.men / u.men0, 0);
    us.forEach((u, i) => { u.q = 10 + i; });
    for (const u of B.units) if (u.side === s && u.st === 'ok' && u.row === 0 && u.post === 'hold') u.post = 'adv';
    for (const l of [1, 0, 2]) if (us.length && !front(B, s, l)) { const u = us.shift(); commit(B, u, l); setDepth(u, K.WAVE_DEPTH); }
    ev.push({ k: 'wave', n: W.n, of: W.of, text: sc.text || '' });
  } else if (sc.kind === 'defect') {      // units of one type change sides (a scripted betrayal)
    for (const u of B.units) {
      if (u.side !== sc.side || u.type !== sc.type || u.st !== 'ok') continue;
      const v = T(u).val * u.men / u.men0;
      B.sides[u.side].val0 -= v; u.side = 1 - u.side; B.sides[u.side].val0 += v;
      u.id = u.id + 'x'; u.lane = -1; u.row = 2; u.q = 50; u.post = 'hold'; setDepth(u, G.RESERVE); u.tgt = -1;
      ev.push({ k: 'defect', u: u.id, s: u.side, text: sc.text || '' });
    }
  }
}

function upkeep(B, ev) {
  const t = B.tick;
  const res = [resolve(B, 0), resolve(B, 1)];
  // backs to the wall: an enemy front at your baseline takes the heart out of everyone until it is driven off
  const deep = [false, false];
  for (let s = 0; s < 2; s++) {
    let at = -1;
    for (let l = 0; l < 3; l++) { const ef = front(B, 1 - s, l); if (ef && depth(ef) >= G.LEN - K.BASE) at = l; }
    deep[s] = at >= 0;
    if (at >= 0 && !B.sides[s].deep) ev.push({ k: 'mark', what: 'base', s, l: at });
    B.sides[s].deep = at >= 0 ? 1 : 0;
  }
  for (const u of B.units) {
    if (u.st !== 'ok') { u.lossT = u.lossM = u.dealtT = 0; u.lossB = 0; continue; }
    const ty = T(u), s = u.side, fighting = u.meleeT === t;
    // fatigue
    if (ty.sta) {
      let f;
      if (u.row === 2) f = -K.F_RESERVE;
      else if (fighting) f = K.F_MELEE * (u.post === 'press' ? K.F_PRESS : u.post === 'hold' ? K.HOLD_FAT : 1) * fatEnv(B, u);
      else if (u.mvT === t) f = (u.post === 'charge' || u.post === 'pursue' ? K.F_CHARGE : K.F_MARCH) * fatEnv(B, u);
      else if (t - u.fireT < ty.reload + 5) f = K.F_SHOOT * fatEnv(B, u);
      else f = -K.F_REST;
      u.fat = clamp(u.fat + f * DT, 0, 100);
    }
    // morale
    if (ty.mor && u.row !== 2) {
      if (u.lossM > 0) {
        let m = K.M_CAS * (u.lossM / u.men0) * 100;
        if (u.post === 'hold') m *= K.HOLD_MOR;
        if (u.row === 0 && fighting) { const sp = support(B, s, u.lane); if (sp && !isRanged(sp)) m *= K.RANKS_BEHIND; }
        if (B.sides[s].cmd.st === 'ok' && B.sides[s].cmd.lane === u.lane && !ty.paid) m *= K.BANNER;
        if (onWall(B, u)) m *= WALL.MOR;
        u.mor -= m; blameLoss(u, m);
      }
      if (u.dealtT > 0 && !isOpen(B, u)) u.mor += K.M_WIN * u.dealtT;
      if (u.flankT === t) drain(u, 'flank', K.FLANK_DRAIN);
      if (u.fat >= K.SPENT_AT) drain(u, 'tired', K.SPENT_DRAIN);
      if (ty.paid && res[s] < K.PAID_AT) drain(u, 'paid', K.PAID_DRAIN);
      if (u.coldT === t && !ty.embersteel) drain(u, 'fear', K.GREY_COLD);
      if (snuffed(B, u)) drain(u, 'fear', K.PALL_DRAIN);
      if (deep[s]) drain(u, 'back', K.BASE_DRAIN);
      else if (t - u.meleeT > K.REGEN_AFTER_MELEE && t - u.shotT > K.REGEN_AFTER_SHOT) u.mor += K.REGEN * DT;
      const cap = morCap(u);
      if (u.mor > cap) u.mor = cap;
      if (u.unb > t && u.mor < 1) u.mor = 1;
      if (u.blame && t % 10 === 0) forgive(u);
      const wav = u.mor < K.WAVER + (u.wav ? 5 : 0) ? 1 : 0;      // for the screen: a unit is steady again only 5 points later
      if (wav !== u.wav) { u.wav = wav; ev.push({ k: wav ? 'waver' : 'steady', u: u.id, l: u.lane }); }
    } else if (ty.mor && u.row === 2) { const lim = morCap(u) * K.RESERVE_CAP; if (u.mor < lim) u.mor = Math.min(lim, u.mor + K.REGEN_RESERVE * DT); }
    u.lossT = 0; u.lossM = 0; u.dealtT = 0; u.lossB = 0;
    if ((t + u.i * 13) % K.TIDE_T === 0) u.luck = rr(B, K.TIDE_LO, K.TIDE_HI);
    // a wavering unit under pressure may break at any moment
    if (ty.mor && u.row !== 2 && (t + u.i * 7) % 10 === 0 && u.mor > 0 && u.mor < K.SHAKY && u.unb <= t && (fighting || t - u.shotT < 30)
      && rand(B) < K.WAVER_BREAK * (1 - u.mor / K.SHAKY)) u.mor = 0;
  }
  // breaks, in a loop because one rout can start the next
  // (everyone who is due to break this pass is picked first, so neither side gains from the order of the list)
  // one company at a time: men who have just seen others run need a moment before they run themselves
  const held = B.sides.map((S) => t < S.brokeT + K.BREAK_GAP);
  for (let pass = 0; pass < 24; pass++) {
    const due = [], picked = [held[0], held[1]];
    for (const u of B.units) {
      if (u.st !== 'ok') continue;
      if (u.men <= u.men0 * (isHol(u) ? K.CRUMBLE : K.SHATTER)) due.push([u, 'dead']);
      else if (T(u).mor && u.mor <= 0 && u.row !== 2) { if (picked[u.side]) u.mor = 1; else { due.push([u, 'rout']); held[u.side] = picked[u.side] = true; } }
    }
    if (!due.length) break;
    breakBatch(B, due, ev);
  }
}
