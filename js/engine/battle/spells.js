// Fire, wards, courage and the drake.
import { rand } from '../rng.js';
import { K, G, SPELLS, WALL, PERSONA } from '../data/combat.js';
import { SAY, TURN } from '../data/battle-lines.js';
import { T, front, support, inMelee, isCav, isHol, isRanged, hasTrait, morCap, wthr, blow, note } from './core.js';
import { applyLoss, shock, hazard, wellRead } from './morale.js';
import { hitWall } from './fight.js';
import { laneOk } from './orders.js';
import { struck } from './moves.js';

const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const someoneThere = (B, e, lane) => !!(front(B, e, lane) || support(B, e, lane));

export function emberCost(B, s, kind, lane) {
  let cost = SPELLS[kind].ember - (hasTrait(B, s, 'flamebearer') ? 1 : 0);
  if (kind !== 'courage') for (const v of B.units) if (v.side !== s && v.lane === lane && v.st === 'ok' && T(v).pall) { cost += 1; break; }
  return Math.max(1, cost);
}
// The sentence spell() would answer with, or null. Changes nothing.
export function spellRefusal(B, s, kind, lane) {
  if (B.res) return SAY.over;
  if (!has(SPELLS, kind) || !laneOk(lane)) return SAY.noSpell;
  if (B.sides[s].ember < emberCost(B, s, kind, lane)) return SAY.noEmber;
  if (B.sides[s].spellCd > B.tick) return SAY.brand;
  return kind === 'firestorm' && !someoneThere(B, 1 - s, lane) ? SAY.nothingToBurn : null;
}
export function spell(B, s, kind, lane, ev = [], opt = {}) {
  const no = spellRefusal(B, s, kind, lane);
  if (no) return { err: no };
  const S = B.sides[s], t = B.tick, e = 1 - s, cost = emberCost(B, s, kind, lane);
  if (kind === 'firestorm') {                      // it falls where they stood when it was called, a moment later
    const ef = front(B, e, lane), es = support(B, e, lane);
    B.pend.push({ at: t + (opt.cast === undefined ? K.FIRE_CAST : opt.cast), k: 'fire', s, l: lane, y0: ef ? ef.y : -99, y1: es ? es.y : -99 });
  } else if (kind === 'ward') B.lanes[lane].ward[s] = t + K.WARD_T;
  else {
    for (const u of B.units) {
      if (u.side !== s || !T(u).mor || u.st !== 'ok' || u.row === 2) continue;
      u.mor = Math.min(morCap(u), u.mor + K.COURAGE); u.unb = t + K.COURAGE_T;
    }
  }
  S.ember -= cost; S.emberSpent += cost;
  S.spellCd = t + K.SPELL_CD - (hasTrait(B, s, 'flamebearer') ? 50 : 0);
  ev.push({ k: 'spell', s, spell: kind, l: lane, ember: cost });
  struck(B, s, kind, lane, ev);
  if (PERSONA[B.sides[e].persona].grey) {          // the Grey answers fire
    B.script.push({ at: t + K.GREY_ANSWER_T, kind: 'reinforce', side: e, units: [{ type: 'drifters', men: K.GREY_ANSWER * cost }], lane, text: TURN.more });
  }
  return { ok: true };
}

export function drakeRefusal(B, s, lane) {
  const D = B.sides[s].drake;
  if (B.res) return SAY.over;
  if (!laneOk(lane)) return SAY.noOrder;
  if (!D || D.passes <= 0) return SAY.noDrake;
  if (D.cd > B.tick) return SAY.drakeWheeling;
  return someoneThere(B, 1 - s, lane) ? null : SAY.nothingToBurn;
}
export function drake(B, s, lane, ev = []) {
  const no = drakeRefusal(B, s, lane);
  if (no) return { err: no };
  const S = B.sides[s], t = B.tick, ef = front(B, 1 - s, lane), es = support(B, 1 - s, lane);
  S.drake.passes--; S.drake.cd = t + K.DRAKE_CD;
  B.pend.push({ at: t + K.DRAKE_CAST, k: 'drake', s, l: lane, y0: ef ? ef.y : -99, y1: es ? es.y : -99 });
  ev.push({ k: 'drake', s, phase: 'shadow', l: lane, at: t + K.DRAKE_CAST });
  return { ok: true };
}

export function burn(B, p, ev) {
  const e = 1 - p.s, l = p.l, t = B.tick, L = B.lanes[l], isDrake = p.k === 'drake', what = isDrake ? 'drake' : 'fire';
  let eff = (wthr(B).fire || 1) * (isDrake ? 1.15 : 1);
  if (L.ward[e] > t) eff *= K.WARD_FIRE;
  if (isDrake) {
    const D = B.sides[p.s].drake;
    let stung = L.looseT[e] >= t - 20 ? 1 : 0;
    for (const v of B.units) if (v.side === e && v.lane === l && v.st === 'ok' && isRanged(v) && T(v).cls === 'rng' && !inMelee(B, v) && rand(B) < 0.15) stung++;
    if (stung) { eff *= K.DRAKE_STING; D.wounds += stung; ev.push({ k: 'drake', s: p.s, phase: 'wounded', l, wounds: D.wounds }); if (D.wounds >= 3) { D.passes = 0; ev.push({ k: 'drake', s: p.s, phase: 'gone', l }); } }
  }
  const fF = isDrake ? K.DRAKE_FRONT : K.FIRE_FRONT, fS = isDrake ? K.DRAKE_SUPPORT : K.FIRE_SUPPORT;
  const sF = isDrake ? K.DRAKE_SHOCK : K.FIRE_SHOCK, sS = isDrake ? K.DRAKE_SHOCK_SUP : K.FIRE_SHOCK_SUP;
  const ef = front(B, e, l), es = support(B, e, l);
  let total = 0, dodged = L.ward[e] > t;
  const scorch = (u, frac, sh, aim, mult, why = what) => {
    if (!u) return;
    let m = eff * mult * (isHol(u) ? K.FIRE_HOLLOW : 1);
    if (aim > -90 && Math.abs(u.y - aim) > G.RING) { m *= K.FIRE_MISS; if (u === ef) dodged = true; }
    if (u.post === 'fall') { m *= 0.5; if (u === ef) dodged = true; }
    const n = applyLoss(B, u, Math.max(K.FIRE_MIN, frac * u.men) * m, why);
    shock(B, u, (sh + (isCav(u) ? K.FIRE_HORSE : 0)) * m, true, why);
    total += n;
    ev.push({ k: 'loss', u: u.id, n: Math.round(n), cause: what });
  };
  scorch(ef, fF, sF, p.y0, 1);
  scorch(es, fS, sS, p.y1, 1);
  const of = front(B, p.s, l);
  if (of && ef && Math.abs(of.y - ef.y) <= G.CONTACT) scorch(of, fF, sF, -99, K.FIRE_SPILL, 'spill');        // whoever throws it at men who are fighting burns his own front too
  L.fire = t + K.FIRE_BURN;
  if (total > 0) { blow(B, e, l, what); if (total >= 3) note(B, 'burnt', e, l, ef ? ef.type : es.type, what, Math.round(total)); }       // who: how many it cost
  const w = B.set.wall;
  if (w && w.side === e && w.hp[l] > 0) { if (w.level === 1) hitWall(B, l, WALL.FIRE_PALISADE, ev); else if (l === 1) hitWall(B, l, WALL.FIRE_GATE, ev); }
  if (B.sides[e].cmd.lane === l && !dodged) hazard(B, e, K.HAZ_FIRE, ev);
  if (dodged || (isDrake && eff < 1 && L.looseT[e] >= t - 20)) wellRead(B, e, 'fire', l, ev);
  ev.push({ k: isDrake ? 'drake' : 'spellHit', s: p.s, phase: 'burn', spell: 'firestorm', l, kills: Math.round(total) });
}
