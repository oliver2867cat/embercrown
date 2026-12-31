// What an order would mean before it is given: can this army go there, whom would it meet, and what follows if it wins.
// The checks of the actions and the previews of the screens both ask here, so they can never disagree.
import { seasonOf } from '../core.js';
import { PROVINCES, isProvince, adjacent, neighbours } from '../data/provinces.js';
import { INTO } from '../data/north.js';
import { EIGHT } from '../data/war.js';
import { status, friendly, done } from '../ledger.js';
import { armyById, armiesAt, fighters, fullMen, hostile, open, foesAt, besieged } from './armies.js';
import { placeOf, foeName } from './intel.js';

export const TIRED = 'This army has done its marching for this season. It will be ready again in the next.';
export const yours = (S, id) => { const a = armyById(S, id); return a && a.owner === 'player' ? a : null; };
const locked = (S, a) => S.prov[a.at].owner === 'player' && besieged(S, a.at);

// provinces an army can walk to: one step, or two along the King's Roads inside your own land
export function reach(S, a) {
  const near = neighbours(a.at).slice();
  if (done(S, 'roads') && S.prov[a.at].owner === 'player') for (const m of neighbours(a.at)) if (S.prov[m].owner === 'player' && !foesAt(S, 'player', m).length)
    for (const p of neighbours(m)) if (p !== a.at && near.indexOf(p) < 0 && S.prov[p].owner === 'player') near.push(p);
  return near;
}
// Into the mist, to take back a province that it took while you reigned: { n: companies that hold it, ember, gone: seasons it has been lost,
// off }, or null where there is nothing to be fetched back (it was lost before your time, or it is too late in the story).
export function intoInfo(S, to) {
  const G = S.grey, f = G && G.falls.filter(x => x.p === to).pop(), L = G && ((G.lost && G.lost[to]) || (f && { t: f.t, pop: PROVINCES[to].pop, n: INTO.companies, b: {}, from: f.from }));
  if (!L || !S.prov[to] || S.prov[to].owner !== 'grey' || (S.flags.act || 1) >= 3 || G.hostAt !== null) return null;
  const gone = Math.max(0, S.t - L.t), ember = Math.min(INTO.most, INTO.ember + INTO.more * gone);
  return { n: Math.max(INTO.companies, Math.ceil(L.n || 0)), ember, gone, was: L, off: seasonOf(S.t) !== INTO.season ? 'The mist lies too thick on the road into ' + placeOf(to) + '. In summer it is thinner, and an army could go in.'
    : S.res.ember < ember ? 'An army needs ' + ember + ' Ember to keep a way open through the mist. You have ' + S.res.ember + '.' : null };
}
const shut = (S, to) => { const I = intoInfo(S, to); return I ? I.off : 'The road into ' + placeOf(to) + ' is gone. Nobody can march there.'; };
export function moveOff(S, id, to) {
  const a = yours(S, id);
  if (!a) return 'That army is not yours to order.';
  if (!isProvince(to)) return 'There is no such place on the map.';
  if (a.moved) return TIRED;
  if (a.at === to) return 'They are there already.';
  if (S.prov[to].owner === 'grey') return shut(S, to) || planAttack(S, id, to, 'assault').off || null;
  if (reach(S, a).indexOf(to) < 0) return placeOf(to) + ' is too far to reach in one season.';
  if (locked(S, a)) return placeOf(a.at) + ' is surrounded. Attack the army outside the walls first.';
  if (foesAt(S, 'player', to).length) return 'An enemy stands in ' + placeOf(to) + '. Attack it, or stay where you are.';
  if (!open(S, 'player', to)) return placeOf(to) + ' belongs to ' + foeName(S, S.prov[to].owner) + '. Attack it, or ask them for a pact first.';
  return null;
}

// the ruler's other armies in the same place that could still march with this one
export const joiners = (S, a, to) => (a.at === to ? [] : armiesAt(S, a.at).filter(x => x !== a && x.owner === 'player' && !x.moved && fighters(S, x).length));
// { off } or { siege: true, declares } or { f, takes, declares, gates }: f is the fight; takes: winning it wins the province;
// declares: the house this would begin a war with; gates: what the winner finds standing (walls still to be taken)
export function planAttack(S, id, to, mode, both) {
  const a = yours(S, id), no = off => ({ off });
  if (!a) return no('That army is not yours to order.');
  if (!isProvince(to)) return no('There is no such place on the map.');
  if (a.moved) return no(TIRED);
  const pr = S.prov[to], O = pr.owner, here = a.at === to;
  if (O === 'grey' && shut(S, to)) return no(shut(S, to));
  if (O === 'grey' && mode === 'siege') return no('There is nobody in there to starve out.');
  if (!here && !adjacent(a.at, to)) return no(placeOf(to) + ' is too far to attack from here. Move closer first.');
  if (!fighters(S, a).length) return no('Nobody in this army has finished training yet.');
  if (!here && locked(S, a)) return no(placeOf(a.at) + ' is surrounded. Attack the army outside the walls first.');
  // your own armies already there join in, and those that stand beside this one if they are told to
  const join = both ? joiners(S, a, to) : [];
  const mates = [a].concat(join, armiesAt(S, to).filter(x => x !== a && (x.owner === 'player' || (friendly(S, x.owner) && x.owner !== O)) && fighters(S, x).length)).map(x => x.id);
  let foes = foesAt(S, 'player', to);
  const plan = o => Object.assign({ at: to, me: 'att', armies: mates, foes: foes.map(x => x.id), gar: null, wall: 0, from: a.at, by: a.id, join: join.map(x => x.id) }, o);
  if (O === 'grey') {
    const I = intoInfo(S, to), extra = [];
    for (let i = 0; i < I.n; i++) { const type = EIGHT.grey[i % 8]; extra.push({ id: null, type, men: fullMen(type), xp: 0 }); }
    return { f: plan({ kind: 'attack', foe: 'grey', foes: [], extra, into: I.ember }), takes: true, declares: null, gates: 0 };
  }
  if (O === 'player' || (friendly(S, O) && foes.length)) {
    if (!foes.length) return no('There is nobody to fight in ' + placeOf(to) + '.');
    return { f: plan({ kind: 'relief', foe: foes[0].owner }), takes: false, declares: null, gates: 0 };
  }
  const declares = status(S, O) && status(S, O) !== 'war' ? O : null;
  foes = armiesAt(S, to).filter(x => x.owner === O || foes.indexOf(x) >= 0);
  if (foes.length) {
    // An army in the way is met in the open. Where there are no walls, the militia stand with it and the province goes with the field.
    return { f: plan({ kind: 'attack', foe: O, gar: pr.fort ? null : 'foe' }), takes: !pr.fort, declares, gates: pr.fort };
  }
  if (!pr.fort) return mode === 'siege' ? no(placeOf(to) + ' has no walls to lay siege to. Attack it.') : { f: plan({ kind: 'attack', foe: O, gar: 'foe' }), takes: true, declares, gates: 0 };
  if (mode === 'siege') return here && a.siege ? no('The siege of ' + placeOf(to) + ' has begun already.') : { siege: true, declares, gates: pr.fort, foe: O, join: join.map(x => x.id) };
  if (mode !== 'assault') return no('Decide first: storm the walls, or lay siege.');
  return { f: plan({ kind: 'attack', foe: O, gar: 'foe', wall: pr.fort }), takes: true, declares, gates: 0 };
}

// Someone has come for the player: the fight that answers entry i of S.pendingBattles. Null if there is nothing left to answer.
export function planDefence(S, i) {
  const x = Number.isInteger(i) ? (S.pendingBattles || [])[i] : null, foe = x && armyById(S, x.attacker);
  if (!foe || !isProvince(x.at) || foe.at !== x.at || (!foe.vanish && !hostile(S, foe.owner, 'player'))) return null;       // a force from nowhere needs no declared war
  const pr = S.prov[x.at], own = pr.owner === 'player', helps = armiesAt(S, x.at).filter(a => (a.owner === 'player' || (friendly(S, a.owner) && a.owner !== foe.owner)) && fighters(S, a).length);
  if (!own && !helps.length) return null;
  return { kind: 'defend', at: x.at, me: 'def', armies: helps.map(a => a.id), foes: [foe.id], foe: foe.owner, gar: own ? 'me' : null, wall: own ? pr.fort : 0, how: x.kind || 'assault', pend: x.id, name: foe.vanish ? foe.name : null };
}
