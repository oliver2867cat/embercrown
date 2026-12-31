// The battle's small shared questions: who stands where, what the ground and the sky do, how hard a unit hits.
// The whole battle is the plain object B (JSON-safe). Side 0 is always the player's, at the bottom of the screen.
// Every number that touches B comes from + - * /, min, max, floor and abs, so a battle runs the same on every phone.
import { rand } from '../rng.js';
import { TYPES, K, G, TERRAIN, WEATHER, WALL, XP } from '../data/combat.js';

export const rr = (B, a, b) => a + (b - a) * rand(B);
export const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);

// ---------- small helpers ----------
export const T = (u) => TYPES[u.type];
export const depth = (u) => (u.side === 0 ? u.y : G.LEN - u.y);
export const setDepth = (u, d) => { u.y = u.side === 0 ? d : G.LEN - d; };
export const fwd = (u) => (u.side === 0 ? 1 : -1);
export const isCav = (u) => T(u).cls === 'cav';
export const isHol = (u) => T(u).cls === 'hol';
export const isRanged = (u) => T(u).mis > 0;
export const hasTrait = (B, s, tr) => B.sides[s].cmd.st === 'ok' && B.sides[s].cmd.traits.indexOf(tr) >= 0;

// The two busiest questions in the simulation, so they are written for speed.
function inRow(B, s, l, row) {
  const us = B.units;
  for (let i = 0; i < us.length; i++) { const u = us[i]; if (u.lane === l && u.row === row && u.side === s && u.st === 'ok') return u; }
  return null;
}
export const front = (B, s, l) => inRow(B, s, l, 0);
export const support = (B, s, l) => inRow(B, s, l, 1);
export function flankers(B, s, l) { const r = []; for (const u of B.units) if (u.side === s && u.lane === l && u.row === 3 && u.st === 'ok') r.push(u); return r; }
export function reserves(B, s) { const r = []; for (const u of B.units) if (u.side === s && u.row === 2 && u.st === 'ok' && u.rest <= B.tick) r.push(u); r.sort((a, b) => a.q - b.q); return r; }
export function column(B, s, l) { for (const u of B.units) if (u.side === s && u.lane === l && u.st === 'ok' && (u.row === 4 || (u.row === 0 && u.dbl > B.tick && !inMelee(B, u) && depth(u) < G.FRONT))) return u; return null; }
export function laneHas(B, s, l) { for (const u of B.units) if (u.side === s && u.lane === l && u.st === 'ok' && u.row !== 2) return true; return false; }
export const morCap = (u) => u.morMax * (K.CAP_FLOOR + (1 - K.CAP_FLOOR) * u.men / u.men0);
export const strength = (u) => (isHol(u) ? Math.max(0.2, u.men / u.men0) : K.STR_FLOOR + (1 - K.STR_FLOOR) * u.men / u.men0);
export const inMelee = (B, u) => B.tick - u.meleeT <= 1;
export const braced = (B, u) => (u.post === 'hold' && B.tick - u.pt >= K.BRACE_SET) || onWall(B, u);
export const defPost = (u) => (T(u).cls === 'eng' ? 'hold' : 'adv');

export function resolve(B, s) {
  let v = 0;
  for (const u of B.units) if (u.side === s && u.st === 'ok') v += T(u).val * u.men / u.men0;
  for (const sp of B.sides[s].wait) v += TYPES[sp.type].val * sp.men / TYPES[sp.type].men;
  return B.sides[s].val0 > 0 ? v / B.sides[s].val0 : 0;
}

// ---------- environment ----------
const terr = (B) => TERRAIN[B.set.terrain];
export const wthr = (B) => WEATHER[B.set.weather];
export const isDef = (B, u) => u.side !== B.set.attacker;
export function wallOf(B, u) { const w = B.set.wall; return w && w.side === u.side ? w : null; }
export function onWall(B, u) {            // a defender standing on a wall section that still stands
  const w = wallOf(B, u);
  return !!w && u.lane >= 0 && w.hp[u.lane] > 0 && (u.row === 0 || u.row === 1) && u.post !== 'fall' && depth(u) <= G.FRONT + 0.6;
}
export function atWall(B, u) {                   // an attacker facing a standing section in its lane
  const w = B.set.wall;
  return !!w && w.side !== u.side && u.lane >= 0 && w.hp[u.lane] > 0;
}
export function speedOf(B, u, tired = true) {
  const t = T(u), te = terr(B), we = wthr(B);
  let v = t.spd * (te.spd || 1) * (isCav(u) ? te.cavSpd || 1 : 1);
  if (we.spd && !isHol(u)) v *= we.spd;
  if (tired) v *= 1 - K.F_SPD * u.fat / 100;
  if (u.surge > B.tick) v *= 2;
  return v;
}
export function chgEnv(B, u) {
  const te = terr(B), we = wthr(B);
  let m = (we.chg || 1) * (isCav(u) ? te.cavChg || 1 : 1);
  if (!isDef(B, u) && te.aChg) m *= te.aChg;
  if (hasTrait(B, u.side, 'bold')) m *= 1.2;
  return m;
}
export function fatEnv(B, u) {
  const te = terr(B), we = wthr(B), t = T(u);
  let m = (te.fat || 1) * (we.fat || 1) * t.sta * (1 - XP.fat * u.xp);
  if (!isDef(B, u) && te.aFat) m *= te.aFat;
  if (t.heavy && we.heavyFat) m *= we.heavyFat;
  if (hasTrait(B, u.side, 'quartermaster')) m *= 0.8;
  return m;
}
export function misEnv(B, u) {
  const te = terr(B), we = wthr(B);
  let m = (we.mis || 1) * (1 + XP.mis * u.xp);
  if (te.mis && !T(u).woodcraft) m *= te.mis;
  if (isDef(B, u) && te.dMis) m *= te.dMis;
  if (onWall(B, u)) m *= WALL.MIS;
  if (hasTrait(B, u.side, 'bowmaster')) m *= 1.1;
  return m;
}
export function rangeOf(B, u) {
  const te = terr(B), we = wthr(B);
  let r = T(u).range * (we.range || 1);
  if (isDef(B, u) && te.dRange) r += te.dRange;
  if (onWall(B, u)) r += WALL.RANGE;
  return r;
}

// ---------- attack and defence ----------
export function atkEff(B, a, d, asFlanker) {
  const t = T(a);
  let x = t.atk * (1 + XP.atk * a.xp) * a.day * strength(a) * (1 - K.F_ATK * a.fat / 100) * B.sides[a.side].atk;
  if (a.post === 'hold') x *= wallOf(B, a) && depth(a) <= G.FRONT + 0.6 ? 1 : K.HOLD_ATK; else if (a.post === 'press') x *= K.PRESS_ATK;
  if (t.mor && a.mor < K.WAVER) x *= K.WAVER_ATK;
  if (a.dis > B.tick) x *= K.DISORDER_ATK;
  if (t.sunder && d && T(d).def >= 13) x *= 1.3;
  if (t.anticav && d && isCav(d)) x *= t.anticav;
  if (t.sunder && terr(B).axe) x *= terr(B).axe;
  if (isHol(a) && a.surge > B.tick) x *= K.SURGE_ATK;
  const col = B.sides[a.side].wait.length;                       // the weight of a column pressing up behind
  if (col) x *= 1 + Math.min(K.COLUMN_MAX, K.COLUMN_ATK * col);
  if (d && !asFlanker && onWall(B, d)) x *= isCav(a) ? 0 : WALL.ESCALADE[B.set.wall.level];   // asFlanker: 0 frontal, 1 flank of an engaged unit, 2 flank of a free one
  return x;
}
export function defEff(B, d, a, asFlanker) {
  const t = T(d), te = terr(B);
  let x = t.def * (1 + XP.def * d.xp) * (1 - K.F_DEF * d.fat / 100) * B.sides[d.side].def;
  if (d.st === 'rout') x *= K.ROUT_DEF;
  else if (d.post === 'hold') x *= K.HOLD_DEF * (isDef(B, d) && te.dHoldDef ? te.dHoldDef : 1);
  else if (d.post === 'press') x *= K.PRESS_DEF;
  else if (d.post === 'fall') x *= K.FALL_DEF;
  if (t.heavy && te.heavyDef) x *= te.heavyDef;
  if (a && T(a).embersteel && !(snuffed(B, a))) x *= 0.8;
  const w = wallOf(B, d);
  if (w && !asFlanker && d.lane >= 0 && depth(d) <= G.FRONT + 0.6) x *= w.hp[d.lane] > 0 ? WALL.DEF[w.level] : WALL.RUBBLE_DEF;
  if (asFlanker === 1) x *= K.FLANK_DEF;
  return x;
}
export function armEff(B, d) {
  const t = T(d);
  let x = t.arm;
  if (d.post === 'hold' && t.shield) x *= K.SHIELD;
  if (d.post === 'charge') x /= K.CHARGING_TARGET;
  if (onWall(B, d)) x *= WALL.ARM[B.set.wall.level];
  if (B.lanes[d.lane] && B.lanes[d.lane].ward[d.side] > B.tick) x /= K.WARD_MIS;
  return x;
}
export function snuffed(B, u) {                  // an enemy Hushed unit stands in this lane
  for (const v of B.units) if (v.side !== u.side && v.lane === u.lane && v.st === 'ok' && T(v).pall) return true;
  return false;
}
