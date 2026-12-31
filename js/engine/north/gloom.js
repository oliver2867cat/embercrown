// The slow half of the north: what gathers on the provinces at its edge, and what keeps it back (systems.md 8.1). Pure.
// Checked against docs/spec/sim/model.mjs in tests/north-rules.test.mjs.
import { PROVINCES, SEAT, SEAT_OF, neighbours } from '../data/provinces.js';
import { NORTH, SAY } from '../data/north.js';
import { difficulty } from '../data/difficulty.js';
import { MIRACLE_NUM } from '../data/miracles.js';
import { companiesAt, done, has, heldIds, lvl, lastEvening } from '../ledger.js';
import { miracleOff, realmBurn } from '../works.js';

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
// What would still keep it out of p this season, in one sentence that is true of p and not of towns in general. It goes with every warning.
export function remedy(S, p) {
  if (S.prov[p].owner !== 'player') return SAY.remedy.none;           // a friend's town: nothing of yours counts there but a battle
  const N = NORTH, R = SAY.remedy, x = S.prov[p], b = x.build && x.build.left <= 1 ? x.build : null, here = companiesAt(S, p);
  const gap = (x.gloom || 0) + gathers(S, p, deadNear(S, p), realmBurn(S).total) - resistance(S, p), n = Math.max(1, Math.floor(gap / N.company) + 1);
  if (b && (b.fort ? N.fort : b.b === 'watchtower' ? N.tower + (done(S, 'ashwatch') ? N.towerWatch : 0) : 0) > gap) return R.built;
  if (n * N.company <= N.companyMost - here * N.company) return (here ? R.more : R.men)[n] + R.would;
  if (done(S, 'wardstones') && !x.wardstone && N.wardstone > gap) return R.stone;
  return !miracleOff(S, 'ward', {}) && (x.gloom || 0) - MIRACLE_NUM.wardPush < resistance(S, p) ? R.ward : R.none;           // nothing gathers in the season of a ward
}
// Has the ruler been told that it comes here when this season ends, and is it still so? Nothing comes to a province of yours, or to a
// friend's where your army is a guest, that was not announced a season before (north/falls.js keeps S.grey.due).
export const told = (S, p) => !!(S.grey && S.grey.due && S.grey.due[p] !== undefined);
export const coming = (S, p) => !lastEvening(S) && told(S, p) && due(S, p);
// how many companies would come
export const assaultSize = (S, p) => Math.min(p === SEAT && difficulty(S).hallMost ? difficulty(S).hallMost : 99, NORTH.assault + Math.floor((S.ash || 0) / NORTH.perAsh) + (S.grey.assaults[p] || 0) + Math.floor(difficulty(S).swell * (NORTH.swell.per * Math.max(0, S.t + 1 - NORTH.swell.from) + (p === SEAT && S.t >= NORTH.iron ? NORTH.hall : 0))));
export const pressure = S => Math.round(100 * heldIds(S).filter(p => deadNear(S, p)).reduce((m, p) => Math.max(m, ratio(S, p)), 0));
