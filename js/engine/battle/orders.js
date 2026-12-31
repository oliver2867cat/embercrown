// Orders: what they cost, when they are refused and why, and what they do. The player, the enemy commander and
// the player's own captains all come through order(), so nobody can do anything the others cannot.
import { TYPES, K, G, ORD } from '../data/combat.js';
import { SAY } from '../data/battle-lines.js';
import {
  laneHas,  T, front, support, reserves, column, inMelee, braced, isCav, isHol, isRanged, hasTrait, onWall, atWall, keeps, backIn, lostLane, gateOpen, setDepth,
  rangeOf, atkEff, defEff, defPost, morCap, blow, note, unspent,
} from './core.js';
import { applyLoss, shock, hazard, wellRead } from './morale.js';
import { volley } from './fight.js';
import { struck } from './moves.js';
import { giveGround } from './lines.js';

const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
export const laneOk = (l) => l === 0 || l === 1 || l === 2;

export function costOf(B, s, kind, lane) {
  let c = ORD[kind].cost;
  if (kind === 'hold' && hasTrait(B, s, 'iron')) c -= 1;
  if (kind === 'fall' && hasTrait(B, s, 'horselord')) { const f = front(B, s, lane); if (f && isCav(f)) c -= 1; }
  return Math.max(1, c);
}
export function readyAt(B, s, kind, lane) {      // the tick from which this order may be given again
  return (ORD[kind].scope === 'lane' ? B.lanes[lane].cd[s][kind] : B.sides[s].cd[kind]) || 0;
}
export const cdReady = (B, s, kind, lane) => B.tick >= readyAt(B, s, kind, lane);
export const engaged = (B, f, ef) => !!(f && ef && inMelee(B, f) && Math.abs(ef.y - f.y) <= G.CONTACT);
const busy = (f) => (f.post === 'wheel' ? SAY.crossing : f.post === 'pursue' ? SAY.chasing : null);
const pushed = (B, f, ef) => !!(ef && ef.post === 'press' && f && inMelee(B, f));
const hearsRally = (B, u, s, lane) => u.side === s && u.lane === lane && T(u).mor && ((u.st === 'ok' && u.row !== 2) || u.st === 'rout');

// Whom this unit's great volley would hit: a reserve marching up in column first, then the enemy front.
function looseTarget(B, u, s, lane) {
  if (u.side !== s || u.lane !== lane || u.st !== 'ok' || !isRanged(u) || T(u).cls === 'eng' || (u.row !== 0 && u.row !== 1) || inMelee(B, u)) return null;
  const e = 1 - s, col = column(B, e, lane), ef = front(B, e, lane);
  if (col && Math.abs(col.y - u.y) <= rangeOf(B, u)) return { u: col, mul: K.COLUMN, col: true };
  if (ef && Math.abs(ef.y - u.y) <= rangeOf(B, u)) return { u: ef, mul: inMelee(B, ef) ? K.LOOSE_INTO_MELEE : 1 };
  return null;
}

// Letting go of a Hold costs nothing. opt.set: the caller wants Hold on, never off.
export function isRelease(B, s, kind, lane, opt = {}) {
  if (kind !== 'hold' || opt.free || opt.set) return false;
  const f = front(B, s, lane);
  return !!f && f.post === 'hold' && !f.self;
}
// Why the field itself forbids this order, whatever the Command and the clock say. Null when it does not.
export function blocked(B, s, kind, lane, opt = {}) {
  const f = front(B, s, lane), ef = front(B, 1 - s, lane);
  if (lostLane(B, s, lane) && !f && kind !== 'rally') return SAY.lostLane;
  switch (kind) {
    case 'charge':
      if (!f) return SAY.noLeader;
      if (T(f).cls === 'rng' || T(f).cls === 'eng' || isHol(f)) return SAY.noCharge;
      if (busy(f) || f.post === 'fall') return busy(f) || SAY.walking;
      if (!ef) return B.set.wall && B.set.wall.side !== s && B.set.wall.hp[lane] > 0 && !laneHas(B, 1 - s, lane) ? SAY.emptyWall : SAY.noFoe;
      if (B.lanes[lane].fire > B.tick) return SAY.burning;
      if (engaged(B, f, ef)) return null;
      if (onWall(B, f)) return SAY.keepWall;
      return atWall(B, f) && isCav(f) ? SAY.horseWall : null;
    case 'hold':
      if (!f) return SAY.noLeader;
      if (isRelease(B, s, kind, lane, opt)) return onWall(B, f) ? SAY.onWall : null;
      return busy(f);
    case 'loose':
      for (const u of B.units) if (looseTarget(B, u, s, lane)) return null;
      return SAY.noBows;
    case 'fall':
      if (!f) return SAY.noLeader;
      if (onWall(B, f)) return B.set.lines ? SAY.streets : lane === 1 ? SAY.gateFirst : SAY.noBehind;          // a wall given up is a battle given up
      if (keeps(B, s) && backIn(B, lane)) return SAY.lastLine;
      return busy(f) || (f.post === 'fall' ? SAY.walking : null);
    case 'reserve': {
      const rs = reserves(B, s);
      if (opt.unit ? rs.some((u) => u.id === opt.unit) : rs.length) return null;
      for (const u of B.units) if (u.side === s && u.st === 'ok' && u.row === 2) return SAY.resting;
      return B.sides[s].wait.length ? SAY.onRoad : SAY.noReserve;
    }
    default:                                       // rally
      for (const u of B.units) if (hearsRally(B, u, s, lane)) return null;
      return SAY.noRally;
  }
}
// The sentence order() would answer with, or null if it would obey. Changes nothing.
export function refusal(B, s, kind, lane, opt = {}) {
  if (B.res) return SAY.over;
  if (!has(ORD, kind) || !laneOk(lane)) return SAY.noOrder;
  if (!isRelease(B, s, kind, lane, opt) && !opt.free) {
    if (B.sides[s].cp < costOf(B, s, kind, lane)) return SAY.noCommand;
    if (!cdReady(B, s, kind, lane)) return SAY.notReady;
  }
  return blocked(B, s, kind, lane, opt);
}

// A unit that turns its back on a melee pays for it, unless it is much quicker or the enemy is not following.
function partingBlow(B, f, ef, ev) {
  if (T(f).spd > T(ef).spd * 1.2 || ef.post === 'hold' || isHol(ef)) return;
  const n = applyLoss(B, f, K.MELEE * atkEff(B, ef, f) / defEff(B, f, ef) * K.FALL_PARTING, 'melee', ef);
  ev.push({ k: 'loss', u: f.id, n: Math.round(n), cause: 'parting' });
}
const hesitates = (ef) => ef.post !== 'press' && ef.post !== 'charge';

function doCharge(B, s, lane, f, ef, ev, opt) {    // returns what the charge turned out to be
  const t = B.tick;
  if (!engaged(B, f, ef)) { f.post = 'charge'; f.pt = t + K.CHARGE_MAX_T; f.run = 0; f.hes = 0; return 'charge'; }
  if (isCav(f) && !isCav(ef) && !onWall(B, ef)) {  // horse do not stand and trade: wheel out and come again
    partingBlow(B, f, ef, ev);
    if (hesitates(ef)) ef.hes = t + K.HESITATE;
    f.post = 'fall'; f.fell = 0; f.run = 0; f.fallT = t; f.again = 1;
    return 'recharge';
  }
  const open = gateOpen(B, lane) && s !== B.set.wall.side;
  if (braced(B, ef)) {                             // broke on a set shield wall
    shock(B, f, K.PRESS_REBUFF, true, 'rebuff'); f.dis = t + K.DISORDER_T; blow(B, s, lane, 'rebuff'); note(B, 'rebuff', s, lane, f.type, '', ef.type);
    if (opt.tele) wellRead(B, 1 - s, 'shieldwall', lane, ev, ef, opt.t0);
    return 'rebuffed';
  }
  f.post = 'press'; f.pt = t + K.PRESS_T; shock(B, ef, K.PRESS_SHOCK * (open ? K.GATE_CHARGE : 1), true, open ? 'gate' : 'push'); blow(B, 1 - s, lane, open ? 'gate' : 'push', f.type);
  if (open) { const n = applyLoss(B, ef, ef.men * K.GATE_LOSS, 'charge', f); note(B, 'through', 1 - s, lane, ef.type, '', f.type); ev.push({ k: 'loss', u: ef.id, n: Math.round(n), cause: 'gate' }); }
  return 'press';
}
function doLoose(B, s, lane, ev, opt) {
  const t = B.tick, e = 1 - s, foe = B.sides[e];
  let fired = 0;
  for (const u of B.units) {
    const tg = looseTarget(B, u, s, lane);
    if (!tg) continue;
    volley(B, u, tg, K.LOOSE_MULT, true, ev);
    if (tg.col) { tg.u.dis = t + K.DISORDER_T; if (tg.u.tele > t && !fired) wellRead(B, s, 'column', lane, ev); }
    const warded = B.lanes[lane].ward[e] > t;
    if (!(tg.u.post === 'hold' && T(tg.u).shield) && !warded) {
      shock(B, tg.u, fired ? K.LOOSE_SHOCK_EXTRA : K.LOOSE_SHOCK, true, 'arrow');
      if (!isHol(tg.u) && !inMelee(B, tg.u)) tg.u.sup = t + K.SUPPRESS_T;
    } else if (opt.tele && !fired) wellRead(B, e, 'shields', lane, ev, warded ? null : tg.u, opt.t0);
    if (foe.cmd.lane === lane && !fired) hazard(B, e, foe.cmd.exposed > t ? K.HAZ_VOLLEY_EXPOSED : K.HAZ_VOLLEY, ev);
    fired++;
  }
  B.lanes[lane].looseT[s] = t;
  const hitF = front(B, e, lane); if (fired && hitF && !inMelee(B, hitF)) blow(B, e, lane, 'arrow');
}
function doRally(B, s, lane, f, ef, ev, opt) {
  const S = B.sides[s], deaf = pushed(B, f, ef);   // men under a push do not listen
  const gain = (K.RALLY + (hasTrait(B, s, 'beloved') ? 10 : 0)) * (deaf ? K.RALLY_PRESSED : 1);
  for (const u of B.units) {
    if (!hearsRally(B, u, s, lane)) continue;
    if (u.st === 'ok') u.mor = Math.min(morCap(u), u.mor + gain); else comeBack(B, u, ev);
  }
  B.lanes[lane].calm[s] = B.tick + K.CALM_T;
  if (deaf && opt.tele) wellRead(B, 1 - s, 'pressed', lane, ev);
  if (S.cmd.st === 'ok') { S.cmd.lane = lane; S.cmd.exposed = B.tick + K.EXPOSED_T; }
}

// opt: free (already paid for when it was announced), tele and t0 (it was announced, and when), unit (which reserve),
// set (never toggle a Hold off).
export function order(B, s, kind, lane, ev = [], opt = {}) {
  const t = B.tick, no = refusal(B, s, kind, lane, opt);
  const f = front(B, s, lane), ef = front(B, 1 - s, lane);
  if (no) {
    if (no === SAY.noBows && opt.tele && ef && t - ef.fallT < 80) wellRead(B, 1 - s, 'outranged', lane, ev);
    return { err: no };
  }
  const S = B.sides[s], cost = opt.free ? 0 : costOf(B, s, kind, lane);
  if (isRelease(B, s, kind, lane, opt)) {
    f.post = defPost(f); f.pt = t;
    ev.push({ k: 'order', s, o: 'release', l: lane });
    return { ok: true, released: true };
  }
  let what = kind, sent;
  if (kind === 'charge') what = doCharge(B, s, lane, f, ef, ev, opt);
  else if (kind === 'hold') { f.self = 0; if (f.post !== 'hold') { f.post = 'hold'; f.pt = t; f.run = 0; } }
  else if (kind === 'loose') doLoose(B, s, lane, ev, opt);
  else if (kind === 'fall') {
    if (engaged(B, f, ef)) {
      f.post = 'fall';                             // first, because backs turned take more from the parting blow
      partingBlow(B, f, ef, ev);
      if (!isCav(ef) && hesitates(ef)) ef.hes = t + K.HESITATE;
    }
    if (B.set.wall && B.set.wall.side === s && lane === 1 && !backIn(B, 1)) giveGround(B, 1, ev);         // through the yard
    f.post = 'fall'; f.fell = 0; f.run = 0; f.fallT = t;
  } else if (kind === 'reserve') {
    const rs = reserves(B, s), r = opt.unit ? rs.find((u) => u.id === opt.unit) : rs[0];
    commit(B, r, lane); sent = r.id; if (!unspent(B, s)) note(B, 'last', s, lane, r.type);
  } else doRally(B, s, lane, f, ef, ev, opt);

  S.cp -= cost; S.orders++;
  const o = ORD[kind];
  if (!opt.free && o.cd) {
    if (o.scope === 'lane') B.lanes[lane].cd[s][kind] = t + o.cd - (kind === 'loose' && hasTrait(B, s, 'bowmaster') ? 30 : 0);
    else S.cd[kind] = t + o.cd;
  }
  const said = { k: 'order', s, o: what, l: lane, cost };
  if (sent) said.u = sent;
  ev.push(said);
  struck(B, s, kind, lane, ev);
  return { ok: true };
}

function comeBack(B, u, ev) {                      // a routing unit turns round and re-forms
  const s = u.side, l = u.lane;
  u.st = 'ok'; u.mor = K.RALLY_BACK * morCap(u); u.post = 'hold'; u.pt = B.tick; u.dis = B.tick + 30; u.tgt = -1;
  if (!front(B, s, l)) u.row = 0; else if (!support(B, s, l)) u.row = 1;
  else { u.row = 2; u.lane = -1; u.q = 99; setDepth(u, G.RESERVE); }
  ev.push({ k: 'rally', u: u.id, l });
}
// Sends a reserve up a lane. dest: 0 to relieve the front, 1 to stand in support, 3 to ride round the enemy's flank.
export function commit(B, r, lane) {
  const s = r.side, t = B.tick;
  r.lane = lane; setDepth(r, G.RESERVE); r.fell = 0; r.run = 0;
  const q = hasTrait(B, s, 'quartermaster') ? 0.7 : 1;
  r.hes = t + (lane !== 1 ? Math.round(K.COMMIT_WING_DELAY * q) : 0); r.dbl = t + 120;
  const f = front(B, s, lane), ef = front(B, 1 - s, lane), shoots = (u) => TYPES[u.type].cls === 'rng' || TYPES[u.type].cls === 'eng';
  r.post = 'adv';
  if (!f) { r.row = 0; r.pt = t; return; }
  r.row = 4;
  if (shoots(f) && !shoots(r)) r.dest = 0;
  else if (isCav(r) && engaged(B, f, ef)) r.dest = 3;
  else r.dest = support(B, s, lane) ? 0 : 1;
}
