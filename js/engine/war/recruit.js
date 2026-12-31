// Raising companies: what one costs here and now, and the sentence that says why it cannot be had.
import { clamp } from '../core.js';
import { UNIT } from '../data/units.js';
import { UNITS } from '../data/ids.js';
import { ECON, FEATURE } from '../data/buildings.js';
import { WORK } from '../data/works.js';
import { WAR_NUM } from '../data/war.js';
import { LATE } from '../data/north.js';
import { anyBest, armyLimits, done, friendly, has, lvl, mine, status } from '../ledger.js';
import { lacking } from '../provinces-info.js';
import { armiesOf, besieged, extrasOf, placesOf } from './armies.js';
import { yours } from './plans.js';
import { placeOf } from './intel.js';

export const isUnit = t => typeof t === 'string' && UNITS.indexOf(t) >= 0;
// In the last years captains come by themselves, at a price that climbs, and ask for no place in anybody's army.
export const HIRED = 'hired';
export const late = S => S.t >= LATE.from;
export function price(S, type, p) {
  if (type === HIRED) return { gold: LATE.hire.gold + LATE.hire.more * extrasOf(S, HIRED), mat: 0, ember: 0, manpower: 0 };
  const U = UNIT[type];
  let gold = U.gold - (type === 'archers' && done(S, 'longbows') ? 10 : 0);
  if (U.horse && p && has(p, 'horses')) gold *= FEATURE.horses.cavalryCost;
  if (done(S, 'coldforges')) gold *= 0.85;
  return { gold: Math.round(gold), mat: Math.round(U.mat * (anyBest(S, 'mine') ? ECON.best.arms : 1)), ember: U.ember, manpower: U.man };
}
export const training = (S, type) => Math.max(0, UNIT[type].train - (done(S, 'drillyards') ? 1 : 0));
export const have = (S, type) => armiesOf(S, 'player').reduce((n, a) => n + a.units.filter(u => u.type === type).length, 0);

// the land's half: is this a place where men can be raised at all?
export function groundOff(S, p) {
  if (!mine(S, p)) return 'Companies are raised in your own land. March this army home first.';
  if (besieged(S, p)) return 'Nobody gets through to ' + placeOf(p) + ' while it is under siege.';
  if (S.prov[p].unrest >= 60) return 'Nobody in ' + placeOf(p) + ' will take your coin while unrest is at 60 or more.';
  return null;
}
export function unitOff(S, type, p) {
  const U = UNIT[type], ground = groundOff(S, p);
  if (ground) return ground;
  if (U.ally) {
    if (type === 'sellswords') {
      if (!U.ally.some(h => { const s = status(S, h); return s && s !== 'war' && s !== 'truce'; })) return 'No captain for hire will come while you are at odds with both Merrow and Lanternford.';
      if (have(S, type) >= WAR_NUM.swords) return 'Six hired companies are the most that will serve one crown.';
    } else {
      const h = U.ally[0], most = status(S, h) === 'pact' ? WAR_NUM.kin.pact : WAR_NUM.kin.more;
      if (!friendly(S, h)) return 'They serve only a friend. Make a pact with ' + (h === 'stonekin' ? 'the Stonekin' : 'House Hollin') + ' first.';
      if (have(S, type) >= most) return most === 2 ? 'Two companies are all they will send under a pact. An ally gets four.' : 'Four companies are all they will send.';
    }
  } else {
    if (lvl(S.prov[p], 'barracks') < U.barracks) return U.barracks > 1 ? placeOf(p) + ' needs a Barracks at level ' + U.barracks + ' for this.' : 'Build a Barracks in ' + placeOf(p) + ' first.';
    if (U.work && !done(S, U.work)) return 'This needs the Great Work ' + WORK[U.work].name + '.';
    if (type === 'knights' && S.estates && S.estates.lords < 25) return 'The Lords will not send you their sons while they stand under 25.';
  }
  const c = price(S, type, p);
  if (c.manpower > S.manpower + 1e-9) return 'You need ' + Math.ceil(c.manpower - S.manpower) + ' more manpower. It comes back a little every season.';
  return lacking(S, c);
}
export function recruitOff(S, id, type) {
  const a = yours(S, id);
  if (!a) return 'That army is not yours to order.';
  if (type === HIRED) return !late(S) ? 'There is no such company to raise.' : groundOff(S, a.at) || (extrasOf(S, HIRED) >= LATE.hire.most ? 'There is nobody left to hire. The others have gone south.' : lacking(S, price(S, HIRED)));
  if (!isUnit(type)) return 'There is no such company to raise.';
  const L = armyLimits(S), n = placesOf(a);
  const ground = groundOff(S, a.at);
  if (ground) return ground;
  if (n >= L.size) return 'This army is full: ' + L.size + ' companies are the most it can have. A greater title brings more.';
  return unitOff(S, type, a.at);
}
export function raiseOff(S, p) {
  const L = armyLimits(S);
  if (!S.prov[p]) return 'There is no such place on the map.';
  const ground = groundOff(S, p);
  if (!mine(S, p)) return 'An army is raised in your own land.';
  if (ground) return ground;
  if (armiesOf(S, 'player').length >= L.armies) return L.armies === 1 ? 'One army is all a crown as small as yours can lead. Hold four provinces for a second.' : 'You lead ' + L.armies + ' armies already, as many as your title allows.';
  return unitOff(S, 'spears', p);
}
export function pay(S, c, spend) {
  S.res.gold -= c.gold; S.res.mat -= c.mat;
  S.manpower = clamp(Math.round((S.manpower - c.manpower) * 100) / 100, 0, 1e9);
  if (c.ember) spend(c.ember);
}
