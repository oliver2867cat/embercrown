// How a battle ends, and what is left of everyone afterwards.
import { TYPES, K, TPS, PERSONA } from '../data/combat.js';
import { SAY } from '../data/battle-lines.js';
import { T, clamp, front, inMelee, isCav, isHol, isRanged, hasTrait, resolve, atkEff, defEff, note } from './core.js';
import { applyLoss } from './morale.js';
import { lanesLost } from './lines.js';

export function retreat(B, s, ev = []) {
  if (B.res) return { err: SAY.over };
  if (B.set.mortal && s === 0) return { err: SAY.mortal };
  for (const u of B.units) {
    if (u.side !== s || u.st !== 'ok' || u.row !== 0) continue;
    const ef = front(B, 1 - s, u.lane);
    if (ef && inMelee(B, u) && !(T(u).spd > T(ef).spd * 1.2)) applyLoss(B, u, K.MELEE * atkEff(B, ef, u) / (defEff(B, u, ef) * K.FALL_DEF) * K.FALL_PARTING, 'melee', ef);
  }
  finish(B, 1 - s, 'retreat', ev);
  return { ok: true };
}

export function finish(B, winner, reason, ev) {
  B.res = { winner, reason, tick: B.tick, resolve: [resolve(B, 0), resolve(B, 1)] };
  B.phase = 'end';
  ev.push({ k: 'end', winner, reason });
}
export function checkEnd(B, ev) {
  if (B.res) return;
  const t = B.tick;
  const r = [resolve(B, 0), resolve(B, 1)];
  if (lanesLost(B) >= K.LANES_LOST) return finish(B, B.set.attacker, 'lanes', ev);        // the last stand: two of three are gone
  const lost = [false, false];
  for (let s = 0; s < 2; s++) {
    const P = PERSONA[B.sides[s].persona];
    let alive = false;
    for (const u of B.units) if (u.side === s && u.st === 'ok') { alive = true; break; }
    let pendingHelp = B.sides[s].wait.length > 0;
    for (const sc of B.script) if ((sc.kind === 'reinforce' || sc.kind === 'help' || sc.kind === 'wave') && sc.side === s && sc.at > t) pendingHelp = true;
    // under its breaking point for a while and not only for a moment: a rally, a fresh company or kindled courage can still turn it
    const S = B.sides[s], run = !alive && B.units.some((u) => u.side === s && u.st === 'rout');
    if (!alive && !run) { lost[s] = !pendingHelp; continue; }
    if (r[s] < B.set.breakAt[s] && !(P.grey && pendingHelp)) {
      if (!S.going) { ev.push({ k: 'mark', what: 'going', s }); note(B, 'going', s, -1); }
      if (++S.going >= K.GOING) lost[s] = true;
    } else if (S.going) { S.going = 0; ev.push({ k: 'mark', what: 'saved', s }); }
  }
  if (lost[0] || lost[1]) {
    const loser = lost[0] && lost[1] ? (r[0] === r[1] ? B.set.attacker : r[0] < r[1] ? 0 : 1) : lost[0] ? 0 : 1;
    let alive = false;
    for (const u of B.units) if (u.side === loser && u.st === 'ok') { alive = true; break; }
    return finish(B, 1 - loser, !alive ? 'destroyed' : PERSONA[B.sides[loser].persona].grey ? 'ebb' : 'rout', ev);
  }
  for (let s = 0; s < 2; s++) {
    const S = B.sides[s], P = PERSONA[S.persona];
    const walled = B.set.wall && B.set.wall.side === s;          // a garrison has nowhere to go
    if (S.ai && P.quit && !walled && t > 400 && r[s] < P.quit && r[1 - s] > r[s] + 0.15 && !(B.set.mortal)) { retreat(B, s, ev); return; }
  }
  for (let s = 0; s < 2; s++) {          // turning points for the ticker, each once
    const S = B.sides[s];
    if (S.mark < 1 && r[s] < 0.5) { S.mark = 1; ev.push({ k: 'mark', what: 'half', s }); }
    if (S.mark < 2 && r[s] < B.set.breakAt[s] + 0.08) { S.mark = 2; ev.push({ k: 'mark', what: 'edge', s }); }
  }
  if (t === B.set.tMax - 300) ev.push({ k: 'mark', what: B.set.kind === 'stand' ? 'dawn' : 'dusk', s: B.set.attacker });
  if (t >= B.set.tMax) finish(B, 1 - B.set.attacker, B.set.kind === 'stand' ? 'dawn' : 'dusk', ev);
}

// ---------- after the battle ----------
// Returns what each unit has when the dust settles: men standing, men who come back, and the commander's fate.
const NOFIGHT = { dusk: 1, dawn: 1 };        // endings with no pursuit
export function aftermath(B) {
  const res = B.res, out = { winner: res.winner, reason: res.reason, seconds: res.tick / TPS, sides: [] };
  for (let s = 0; s < 2; s++) {
    const won = res.winner === s, e = 1 - s;
    let freshCav = 0;
    for (const u of B.units) if (u.side === e && u.st === 'ok' && isCav(u) && u.fat < 60 && u.row !== 2) freshCav++;
    for (const u of B.units) if (u.side === e && u.st === 'ok' && isCav(u) && u.row === 2) freshCav++;
    let rearguard = B.sides[s].wait.length > 0;
    for (const u of B.units) if (u.side === s && u.st === 'ok' && u.mor >= K.WAVER && u.fat < 60 && !isRanged(u)) rearguard = true;
    let pursuit = 0;
    if (!won && !NOFIGHT[res.reason]) {
      pursuit = clamp(0.05 + 0.08 * freshCav, 0.05, 0.35);
      if (res.reason === 'retreat') pursuit *= 0.5;
      if (rearguard) pursuit *= 0.5;
      if (hasTrait(B, e, 'butcher')) pursuit *= 1.5;
      if (PERSONA[B.sides[e].persona].grey) pursuit = 0.03;      // the Hollowed do not chase
    }
    const back = won ? 0.5 : res.reason === 'retreat' || NOFIGHT[res.reason] ? 0.3 : 0.2;
    const units = [];
    let start = 0, end = 0;
    for (const u of B.units) {
      if (u.side !== s) continue;
      let standing = u.men;
      if (!won && (u.st === 'rout' || u.st === 'gone')) standing *= 0.85;        // deserters
      if (!won) standing *= 1 - pursuit;
      const fallen = u.start - u.men;
      const men = isHol(u) ? Math.round(u.men) : Math.round(Math.min(u.start, standing + fallen * back));
      const disband = men < u.men0 * K.DISBAND;
      const fought = u.kills > 0 || u.men < u.start - 0.5;
      const xp = isHol(u) || !fought ? u.xp0 : Math.min(3, Math.round((u.xp0 + (won ? K.XP_WON : K.XP_LOST)) * 100) / 100);
      units.push({ id: u.id, src: u.src, type: u.type, start: u.start, men: disband ? 0 : men, disband, st: u.st, kills: Math.round(u.kills), xp, tierUp: Math.floor(xp) > u.xp });
      start += u.start; end += disband ? 0 : men;
    }
    for (const w of B.sides[s].wait) {       // the part of the column that never came up
      const men = Math.round(w.men * (won ? 1 : 1 - pursuit)), disband = men < TYPES[w.type].men * K.DISBAND;
      units.push({ id: null, src: w.id, type: w.type, start: w.men, men: disband ? 0 : men, disband, st: 'wait', kills: 0, xp: w.xp, tierUp: false });
      start += w.men; end += disband ? 0 : men;
    }
    const C = B.sides[s].cmd;
    let fate = C.st;
    if ((fate === 'captured' && won) || (fate === 'slain' && C.kept)) fate = C.prize && !won ? 'captured' : 'wounded';
    out.sides.push({ start, end, lossPct: start ? Math.round((1 - end / start) * 1000) / 10 : 0, units, cmd: fate, emberSpent: B.sides[s].emberSpent, orders: B.sides[s].orders });
  }
  return out;
}
