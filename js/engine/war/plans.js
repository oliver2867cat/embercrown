// What an order would mean before it is given: can this army go there, whom would it meet, and what follows if it wins.
// The checks of the actions and the previews of the screens both ask here, so they can never disagree.
import { isProvince, adjacent, neighbours } from '../data/provinces.js';
import { status, friendly, done } from '../ledger.js';
import { armyById, armiesAt, fighters, hostile, open, foesAt, besieged } from './armies.js';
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
export function moveOff(S, id, to) {
  const a = yours(S, id);
  if (!a) return 'That army is not yours to order.';
  if (!isProvince(to)) return 'There is no such place on the map.';
  if (a.moved) return TIRED;
  if (a.at === to) return 'They are there already.';
  if (S.prov[to].owner === 'grey') return 'The road into ' + placeOf(to) + ' is gone. Nobody can march there.';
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
  if (O === 'grey') return no('The road into ' + placeOf(to) + ' is gone. Nobody can march there.');
  if (!here && !adjacent(a.at, to)) return no(placeOf(to) + ' is too far to attack from here. Move closer first.');
  if (!fighters(S, a).length) return no('Nobody in this army has finished training yet.');
  if (!here && locked(S, a)) return no(placeOf(a.at) + ' is surrounded. Attack the army outside the walls first.');
  // your own armies already there join in, and those that stand beside this one if they are told to
  const join = both ? joiners(S, a, to) : [];
  const mates = [a].concat(join, armiesAt(S, to).filter(x => x !== a && (x.owner === 'player' || (friendly(S, x.owner) && x.owner !== O)) && fighters(S, x).length)).map(x => x.id);
  let foes = foesAt(S, 'player', to);
  const plan = o => Object.assign({ at: to, me: 'att', armies: mates, foes: foes.map(x => x.id), gar: null, wall: 0, from: a.at, by: a.id, join: join.map(x => x.id) }, o);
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
