// The slow half of the north: what gathers on the provinces at its edge, and what keeps it back (systems.md 8.1). Pure.
// Checked against docs/spec/sim/model.mjs in tests/north-rules.test.mjs.
import { PROVINCES, SEAT, SEAT_OF, neighbours } from '../data/provinces.js';
import { NORTH, SAY } from '../data/north.js';
import { difficulty } from '../data/difficulty.js';
import { MIRACLE_NUM, WARDSTONE } from '../data/miracles.js';
import { companiesAt, done, has, heldIds, lvl, lastEvening, reckon } from '../ledger.js';
import { UNITS } from '../data/ids.js';
import { miracleOff, realmBurn } from '../works.js';
import { buildPrice, canBuild, wardstoneOff } from '../provinces-info.js';
import { armiesOf, garrisonUnits, newArmy, newUnit } from '../war/armies.js';
import { moveOff } from '../war/plans.js';
import { HIRED, pay, price, raiseOff, recruitOff } from '../war/recruit.js';

export const dead = (S, p) => S.prov[p].owner === 'grey';
export const deadNear = (S, p) => neighbours(p).filter(a => dead(S, a)).length;
// every living province that touches the dead land, and how many sides it is touched on
export const front = S => Object.keys(S.prov).filter(p => !dead(S, p)).map(p => ({ p, n: deadNear(S, p) })).filter(x => x.n);

// what stands between a province and the mist: [{ text, n }]
export function resistWhy(S, p) {
  const x = S.prov[p], own = x.owner === 'player', out = [], N = NORTH, add = (text, n) => { if (n) out.push({ text, n }); };
  add('The living land itself', N.base); add('Walls', N.fort * x.fort);
  add('Watchtower', lvl(x, 'watchtower') * (N.tower + (own && done(S, 'ashwatch') ? N.towerWatch : 0)));
  add('The people who live there', N.people * x.pop);
  if (PROVINCES[p].terrain === 'mountain') add('The mountains', N.mountain);
  if (own ? p === SEAT : SEAT_OF[x.owner] === p) add('A hall that is lived in', N.seat);
  if (has(p, 'beacon')) add('The beacon', N.beacon);
  if (x.wardstone) add('The Wardstone', N.wardstone);
  if (x.stood && x.stood.t === S.t) add('Everybody on the wall, with a lantern', x.stood.n);           // the card lantern_wall, this season only
  if (own) add('Your companies there', Math.min(N.companyMost, N.company * companiesAt(S, p)));
  return out;
}
export const resistance = (S, p) => Math.round(resistWhy(S, p).reduce((n, x) => n + x.n, 0));
export const ratio = (S, p) => (S.prov[p].gloom || 0) / resistance(S, p);

// What gathers there in one season, if the realm burns this much. n: its dead neighbours.
export function gathers(S, p, n, burn) {
  const G = S.grey, own = S.prov[p].owner === 'player';
  if (S.t < NORTH.start || (own && G.frozen > 0)) return 0;
  return difficulty(S).greyK * burn * (1 + NORTH.neighbour * (n - 1)) * (S.t >= NORTH.late ? NORTH.lateRate : 1) * (own && G.rebound > 0 ? MIRACLE_NUM.wardReboundRate : 1);
}
// 0 to 4: how the map draws it. Only the edge of the living land has any.
export const mist = (S, p) => (dead(S, p) || !deadNear(S, p) ? 0 : NORTH.steps.filter(s => ratio(S, p) >= s).length);
// Will it be too much for the place when this season ends, as things stand?
export function due(S, p) {
  const n = dead(S, p) ? 0 : deadNear(S, p);
  return n > 0 && (S.prov[p].gloom || 0) + gathers(S, p, n, realmBurn(S).total) >= resistance(S, p);
}
// Would it hold when this season ends if it could bear n more?
export const stands = (S, p, n) => !!(S.prov && S.prov[p]) && (S.prov[p].gloom || 0) + gathers(S, p, deadNear(S, p), realmBurn(S).total) < resistance(S, p) + (n || 0);
// What would still keep it out of p this season, in words that are true of p and not of towns in general. They go with every warning: how many
// companies it takes, that they are the army's and not the town's, and whether they can be there; and what else would do it.
const NUM = ['none', 'one', 'two', 'three', 'four', 'five'], put = (text, o) => text.replace(/\{(\w)\}/g, (m, k) => o[k]), cap = s => s.charAt(0).toUpperCase() + s.slice(1);
// How much is missing at p when this season ends (under 0: it holds). What the guard and the stones burn is gone before the mist moves, and `more` as well;
// what is being built there and will be ready in time counts already.
function missing(S, p, more) {
  const x = S.prov[p], b = x.build && x.build.left <= 1 ? x.build : null, soon = !b ? 0 : b.fort ? NORTH.fort : b.b === 'watchtower' ? NORTH.tower + (done(S, 'ashwatch') ? NORTH.towerWatch : 0) : 0;
  return (x.gloom || 0) + gathers(S, p, deadNear(S, p), realmBurn(S).total + reckon(S, S.harvest).draw + (more || 0)) - resistance(S, p) - soon;
}
// what you are building there will be ready in time, and keeps it out
export const builtInTime = (S, p) => missing(S, p) < 0;
// How many companies more could stand at p when this season ends, up to `need`: those that can march there, and those that can be raised today:
// (next) in the towns next door, before they march, and on the spot, where whoever has marched in takes them too. Everything is paid for, on a copy.
function reach(S, p, need, next) {
  const T = JSON.parse(JSON.stringify(S)), mine = () => armiesOf(T, 'player'), goes = a => a.at !== p && !moveOff(T, a.id, p), n0 = companiesAt(T, p);
  const n = () => companiesAt(T, p) - n0 + mine().filter(goes).reduce((m, a) => m + a.units.length, 0);
  const take = (list, towns) => {
    for (let was = -1; n() < need && n() > was;) {
      was = n();
      const l = mine().filter(list).flatMap(a => UNITS.concat(HIRED).filter(t => !recruitOff(T, a.id, t)).map(t => ({ a, t, c: price(T, t, a.at) }))).sort((u, v) => u.c.gold - v.c.gold)[0], q = l ? null : towns.filter(x => !raiseOff(T, x))[0];
      if (l) { pay(T, l.c, e => { T.res.ember -= e; }); l.a.units.push(newUnit(T, l.t === HIRED ? { type: 'sellswords', extra: HIRED } : l.t)); } else if (q) { pay(T, price(T, 'spears', q), () => {}); newArmy(T, { owner: 'player', at: q, units: ['spears'] }); }
    }
  };
  if (next) take(goes, neighbours(p));
  for (const a of mine().filter(goes)) a.at = p;
  take(a => a.at === p, [p]);
  return n();
}
export function remedy(S, p) {
  if (S.prov[p].owner !== 'player') return SAY.remedy.none;           // a friend's town: nothing of yours counts there but a battle
  const N = NORTH, R = SAY.remedy, x = S.prov[p], here = companiesAt(S, p), gap = missing(S, p), n = Math.floor(gap / N.company) + 1;
  const tower = N.tower + (done(S, 'ashwatch') ? N.towerWatch : 0);
  if (gap < 0) return R.built;
  const ward = !miracleOff(S, 'ward', {}) && (x.gloom || 0) - MIRACLE_NUM.wardPush < resistance(S, p);                       // nothing gathers in the season of a ward
  const other = tower > gap && !canBuild(S, p, 'watchtower') && buildPrice(S, p, 'watchtower').seasons <= 1 ? R.tower : !wardstoneOff(S, p) && missing(S, p, WARDSTONE.ember + (S.t % WARDSTONE.every === 0 ? 1 : 0)) < N.wardstone ? R.stone : ward ? R.ward : '';
  if (n * N.company > N.companyMost - here * N.company) return other === R.ward ? R.only : other || R.none;
  const own = armiesOf(S, 'player'), walk = own.filter(a => a.at !== p && !moveOff(S, a.id, p)).reduce((m, a) => m + a.units.length, 0);
  const who = NUM[n] + (here ? ' more' : '') + (n > 1 ? ' companies' : ' company') + ' of your army', g = !here && garrisonUnits(S, p).length ? R.guard : '';
  if (walk >= n) return put(R.men, { n: cap(who), g });
  const raise = reach(S, p, n) >= n ? R.raise : reach(S, p, n, true) >= n ? R.next : '';
  return put(R.take, { n: who, g: g.slice(0, -1) }) + (walk ? put(R.some, { k: NUM[walk] }) : R.none_) + raise + '.' + (other ? ' ' + other : raise ? '' : R.fight);
}
// Has the ruler been told that it comes here when this season ends, and is it still so? Nothing comes to a province of yours, or to a
// friend's where your army is a guest, that was not announced a season before (north/falls.js keeps S.grey.due).
export const told = (S, p) => !!(S.grey && S.grey.due && S.grey.due[p] !== undefined);
export const coming = (S, p) => !lastEvening(S) && told(S, p) && due(S, p);
// how many companies would come
export const assaultSize = (S, p) => Math.min(p === SEAT && difficulty(S).hallMost ? difficulty(S).hallMost : 99, NORTH.assault + Math.floor((S.ash || 0) / NORTH.perAsh) + (S.grey.assaults[p] || 0) + Math.floor(difficulty(S).swell * (NORTH.swell.per * Math.max(0, S.t + 1 - NORTH.swell.from) + (p === SEAT && S.t >= NORTH.iron ? NORTH.hall : 0))));
export const pressure = S => Math.round(100 * heldIds(S).filter(p => deadNear(S, p)).reduce((m, p) => Math.max(m, ratio(S, p)), 0));
