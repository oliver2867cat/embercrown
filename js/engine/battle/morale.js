// Losses, fear, and what happens to everyone else when a unit breaks.
import { rand } from '../rng.js';
import { K, PERSONA } from '../data/combat.js';
import { T, front, laneHas, morCap, hasTrait, isCav, atkEff, defEff, atWall, blow, note } from './core.js';

// ---------- losses, shocks, routs ----------
export function applyLoss(B, u, kills, cause, src) {
  if (kills <= 0 || u.st === 'gone' || u.st === 'dead') return 0;
  if (kills > u.men) kills = u.men;
  u.men -= kills;
  u.lossT += kills;
  u.lossM += kills * (src && T(src).embersteel ? 1.5 : 1);
  if (cause !== 'melee' && cause !== 'charge' && cause !== 'pursuit') u.shotT = B.tick;
  if (src) src.kills += kills;
  B.sides[u.side].lost += kills;
  return kills;
}
export function shock(B, u, amt, panic = true) {
  if (!T(u).mor || u.st !== 'ok' || u.row === 2) return;
  if (u.unb > B.tick) { amt *= 0.5; panic = false; }
  u.mor -= amt;
  if (panic && u.mor > 0 && u.mor < K.SHAKY && rand(B) < K.PANIC) u.mor = 0;
}
export function hazard(B, s, p, ev) {
  const C = B.sides[s].cmd;
  if (C.st !== 'ok' || PERSONA[B.sides[s].persona].grey) return;      // the Hollowed follow no banner
  if (C.traits.indexOf('lucky') >= 0) p *= 0.4;
  if (C.traits.indexOf('bold') >= 0) p *= 1.5;
  if (rand(B) >= p) return;
  const r = rand(B);
  C.st = r < 0.6 ? 'wounded' : r < 0.8 ? 'captured' : 'slain';
  ev.push({ k: 'cmd', s, what: 'struck', fate: C.st, l: C.lane });
  note(B, 'struck', s, C.lane);
  for (let l = 0; l < 3; l++) blow(B, s, l, 'struck');
  const amt = K.STRUCK_SHOCK * (C.traits.indexOf('beloved') >= 0 ? 2 : 1);
  for (const v of B.units) if (v.side === s) shock(B, v, amt);
}
// What broke this company: the last hard blow to its lane, or what the day had done to it.
function causeOf(B, u) {
  const x = B.lanes[u.lane] && B.lanes[u.lane].blow[u.side];
  if (x && B.tick - x[0] <= 90) return [x[1], x[2]];
  if (B.tick - u.flankT <= 30) return ['flank', ''];
  if (u.fat >= 65) return ['tired', ''];
  if (B.tick - B.sides[u.side].brokeT <= 60 && u.men > u.start * 0.6) return ['beside', ''];
  if (B.tick - u.shotT <= 30 && B.tick - u.meleeT > 30) return ['arrow', ''];
  return ['worn', ''];
}
// Everyone due to break in the same pass breaks together: first the statuses, then every morale change,
// then the panic tests, then parting blows. Neither side gains from its place in the unit list.
export function breakBatch(B, due, ev) {
  const t = B.tick, info = [];
  for (const [u, how] of due) {
    if (u.row === 0) { const by = causeOf(B, u); note(B, 'broke', u.side, u.lane, u.type, by[0], by[1]); }
    B.sides[u.side].brokeT = t;
    info.push({ u, how, l: u.lane, wasFront: u.row === 0 });
    u.st = how; u.post = 'rout'; u.row = 9; u.tgt = -1;
    ev.push({ k: how === 'rout' ? 'rout' : 'destroyed', u: u.id, l: u.lane });
  }
  const shaken = [];
  for (const x of info) {
    const s = x.u.side, iron = hasTrait(B, s, 'iron');
    for (const v of B.units) {
      if (v.st !== 'ok' || v.row === 2 || !T(v).mor) continue;
      if (v.side === s) {
        if (iron && v.post === 'hold') continue;
        let amt = v.lane === x.l ? K.ROUT_SAME : Math.abs(v.lane - x.l) === 1 ? K.ROUT_ADJ : K.ROUT_FAR;
        if (v.unb > t) amt *= 0.5; else if (shaken.indexOf(v) < 0) shaken.push(v);
        v.mor -= amt;
      } else v.mor = Math.min(morCap(v), v.mor + (v.lane === x.l ? K.THEY_RUN : K.THEY_RUN_FAR));
    }
  }
  shaken.sort((a, b) => a.i - b.i);
  for (const v of shaken) if (v.mor > 0 && v.mor < K.SHAKY && rand(B) < K.PANIC) v.mor = 0;
  for (const x of info) {
    const u = x.u, s = u.side, e = 1 - s, l = x.l;
    if (x.how === 'rout' && x.wasFront) {
      const ef = front(B, e, l);
      if (ef && Math.abs(ef.y - u.y) <= 1.5 && ef.post !== 'fall' && ef.post !== 'wheel') {
        if (isCav(ef) && !laneHas(B, s, l) && ef.post !== 'hold' && !hasTrait(B, e, 'iron') && !atWall(B, ef)) {
          ef.post = 'pursue'; ef.tgt = u.i; ef.pt = t + K.PURSUE_T;
          ev.push({ k: 'pursue', u: ef.id, target: u.id, l });
        } else {
          const n = applyLoss(B, u, K.MELEE * atkEff(B, ef, u) / defEff(B, u, ef) * K.PARTING, 'pursuit', ef);
          ev.push({ k: 'loss', u: u.id, n: Math.round(n), cause: 'pursuit' });
        }
      }
    }
    if (x.wasFront && B.sides[s].cmd.lane === l) hazard(B, s, K.HAZ_LANE_BREAK, ev);
  }
}

// A telegraphed order that lands into its proper answer gives the side that read it Command back.
// stood: the unit whose Hold was the answer. It counts only if the order was given after the announcement (t0), not before.
export function wellRead(B, s, why, l, ev, stood, t0, m) {
  const S = B.sides[s];
  if (S.ai || !B.sides[1 - s].ai) return;
  if (stood && stood.pt < t0) return;
  S.cp = Math.min(S.cpMax, S.cp + K.READ_BONUS); S.reads = (S.reads || 0) + 1;
  ev.push({ k: 'read', s, why, l, m: m === undefined ? null : m, bonus: K.READ_BONUS });
}
