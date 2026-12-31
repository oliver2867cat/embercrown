// Who stands where: armies, their companies, what they are worth, who leads them, and where they go when they are beaten.
// Nothing here fights. Works without houses, a council or the north, so that it can be tested by itself.
import { uid, clamp, on } from '../core.js';
import { UNIT } from '../data/units.js';
import { TYPES, COMMANDERS, WAR } from '../data/combat.js';
import { PROVINCES, SEAT, SEAT_OF, neighbours, isProvince } from '../data/provinces.js';
import { HOUSE, leaderOf } from '../data/houses.js';
import { HOUSES } from '../data/ids.js';
import { holder } from '../data/people.js';
import { EIGHT, RIVAL_ARMY, WAR_NUM, ARMY_NAMES, CAPTAINS } from '../data/war.js';
import { garrisonOf, garrisonMV, done, lvl, has, status, friendly, heldIds } from '../ledger.js';
import { working } from '../council.js';

// ---------------------------------------------------------------------------------------- companies
export const fullMen = type => (UNIT[type] || TYPES[type]).men;
export const companyName = type => (UNIT[type] || TYPES[type]).name;
export const worth = type => (UNIT[type] ? UNIT[type].mv : TYPES[type].muster);
export const mv = units => (units || []).reduce((n, u) => n + worth(u.type) * u.men / fullMen(u.type), 0);
// A company in training eats and is paid, and does not fight.
export const ready = (S, u) => !(u.ready > S.t);
export const fighters = (S, a) => a.units.filter(u => ready(S, u));
export function newUnit(S, x) {
  const type = typeof x === 'string' ? x : x.type, u = { id: uid(S, 'u'), type, men: clamp(Math.round((x && x.men) || fullMen(type)), 1, fullMen(type)), xp: (x && x.xp) || 0 };
  if (x && x.ready > S.t) u.ready = x.ready;
  if (x && x.until !== undefined) u.until = x.until;
  if (x && x.extra) u.extra = x.extra;                       // 'hired' or 'called': takes no place in an army
  return u;
}

// companies that take up a place in an army. Hired captains and the young of the towns, in the last years, do not.
export const placesOf = a => a.units.filter(u => !u.extra).length;
export const extrasOf = (S, k) => armiesOf(S, 'player').reduce((n, a) => n + a.units.filter(u => u.extra === k).length, 0);

// ---------------------------------------------------------------------------------------- armies
const all = S => S.armies || [];
export const armiesOf = (S, owner) => all(S).filter(a => a.owner === owner);
export const armyById = (S, id) => all(S).filter(a => a.id === id)[0] || null;
export const armiesAt = (S, p) => all(S).filter(a => a.at === p);
export const fieldMV = S => armiesOf(S, 'player').reduce((n, a) => n + mv(fighters(S, a)), 0);
export const count = (S, owner) => armiesOf(S, owner).reduce((n, a) => n + (a.vanish ? 0 : a.units.length), 0);

// Behind walls that have been shut in for some seasons, fewer can still stand on them.
export const thinned = (S, p) => { const t = armiesAt(S, p).reduce((n, a) => (a.siege && a.siege.p === p ? Math.max(n, a.siege.turns) : n), 0); return 1 - Math.min(WAR_NUM.hungerMost, WAR_NUM.hunger * Math.max(0, t)); };
// The militia of a province as companies. They have no id: nobody writes their losses down, and they are whole again next time.
// Steep ground, a pass and a watchtower do not make a man stronger. They give more people the time and the place to stand, so
// on the field they are more spears; the walls themselves the battlefield knows (battle.md).
export function garrisonUnits(S, p) {
  const pr = S.prov[p], out = [];
  if (!pr || pr.owner === 'grey') return out;
  const g = garrisonOf(S, p, pr), hungry = thinned(S, p), one = type => out.push({ id: null, type, men: Math.round(UNIT[type].men * hungry), xp: 0 });
  for (const type of ['spears', 'menatarms', 'archers']) for (let i = 0; i < g[type]; i++) one(type);
  for (let i = Math.round((garrisonMV(S, p, pr) / (1 + 0.4 * pr.fort) - mv(out) / hungry) / UNIT.spears.mv); i > 0; i--) one('spears');
  return out;
}

function nameFor(S, owner) {
  const mine = armiesOf(S, owner), taken = mine.map(a => a.name);
  if (owner === 'player') return ARMY_NAMES.filter(n => taken.indexOf(n) < 0)[0] || ARMY_NAMES[0];
  const H = HOUSE[owner];
  if (!H) return owner === 'rebels' ? 'a crowd with spears' : 'the Hollowed';
  return taken.indexOf(H.host) < 0 ? H.host : H.captains.filter((c, i) => !kept(S, owner, i)).map(c => c + '\'s company').filter(n => taken.indexOf(n) < 0)[0] || H.host;
}
function cmdFor(S, owner) {
  const taken = armiesOf(S, owner).map(a => a.cmd), first = owner === 'player' ? 'marshal' : 'leader';
  if (taken.indexOf(first) < 0) return first;
  const H = HOUSE[owner], held = i => !!H && kept(S, owner, i % H.captains.length) && H.captains.some((c, k) => !kept(S, owner, k));       // nobody leads from over your gate
  for (let i = 0; ; i++) if (taken.indexOf('c' + i) < 0 && !held(i)) return 'c' + i;
}
// units: a list of company types or of { type, men, xp }. Returns the army, or null when there is nobody to put in it.
export function newArmy(S, o) {
  if (!o || !isProvince(o.at) || !o.units || !o.units.length) return null;
  const a = { id: uid(S, 'a'), owner: o.owner, name: o.name || nameFor(S, o.owner), at: o.at, cmd: o.cmd || cmdFor(S, o.owner), units: o.units.map(u => newUnit(S, u)), moved: false, siege: null };
  S.armies = all(S).concat(a);
  return a;
}
export function dropArmy(S, a) { S.armies = all(S).filter(x => x !== a); }
export function removeArmies(S, owner) { S.armies = all(S).filter(a => a.owner !== owner); }
export function sweepEmpty(S) { S.armies = all(S).filter(a => a.units.length); }

// Where a power gathers: its seat while it holds it, else its most peopled province.
export function homeOf(S, owner) {
  const seat = SEAT_OF[owner], yours = Object.keys(S.prov || {}).filter(p => S.prov[p].owner === owner);
  if (seat && yours.indexOf(seat) >= 0) return seat;
  return yours.sort((a, b) => S.prov[b].pop - S.prov[a].pop)[0] || null;
}
const dealt = (h, n) => { const o = {}; for (let i = 0; i < n; i++) { const t = EIGHT[h][i % 8]; o[t] = (o[t] || 0) + 1; } return o; };
// Makes the armies of a house add up to its host: new companies come in at home, or join an army that has room; the last go first.
export function muster(S, h) {
  const x = S.houses && S.houses[h];
  if (!x || !EIGHT[h]) return;
  const n = x.alive === false ? 0 : Math.max(0, Math.round(x.power || 0)), home = homeOf(S, h), own = () => armiesOf(S, h).filter(a => !a.vanish);
  while (count(S, h) > n) { const l = own(), a = l[l.length - 1]; a.units.pop(); if (!a.units.length) dropArmy(S, a); }
  while (count(S, h) < n && home) {
    const have = {}, l = own(), want = dealt(h, count(S, h) + 1);
    for (const a of l) for (const u of a.units) have[u.type] = (have[u.type] || 0) + 1;
    const type = EIGHT[h].filter(t => (have[t] || 0) < (want[t] || 0))[0] || EIGHT[h][0], room = l.filter(a => a.units.length < RIVAL_ARMY && !a.siege), here = room.filter(a => a.at === home)[0];
    const into = here || (l.length >= Math.ceil(n / RIVAL_ARMY) ? room[0] : null);
    if (into) into.units.push(newUnit(S, type)); else newArmy(S, { owner: h, at: home, units: [type] });
  }
}
// Where a house that is not fighting anybody keeps its armies: on the border it shares with you, the weakest place first, and at
// home once you are friends. One army to a place; the rest stay in the hall. The Baron who has been to your gate and gone home
// again keeps his host in his hall ever after: his first war is what opens the pass to a ruler who is ready for it.
export function postsOf(S, h) {
  const home = homeOf(S, h), mineA = armiesOf(S, h).filter(a => !a.vanish && !a.aid), out = {};
  const edge = friendly(S, h) || S.houses[h].flags && S.houses[h].flags.came !== undefined ? [] : Object.keys(S.prov).filter(p => S.prov[p].owner === h && neighbours(p).some(q => S.prov[q].owner === 'player')).sort((a, b) => garrisonMV(S, a) - garrisonMV(S, b));
  mineA.forEach((a, i) => { out[a.id] = edge[i] || home; });
  return out;
}
// After losses the host is what is left of it; the house grows it back by its own rules.
export function syncPower(S, owner) {
  const h = S.houses && S.houses[owner];
  if (h && h.alive !== false && typeof h.power === 'number') h.power = Math.min(h.power, count(S, owner));
}

// ---------------------------------------------------------------------------------------- friend and foe
export function hostile(S, a, b) {
  if (a === b) return false;
  if (a === 'grey' || b === 'grey' || a === 'rebels' || b === 'rebels') return true;
  if (a === 'player' || b === 'player') return status(S, a === 'player' ? b : a) === 'war';
  const w = (x, y) => !!(S.houses && S.houses[x] && (S.houses[x].wars || []).indexOf(y) >= 0);
  return w(a, b) || w(b, a);
}
// may an army of this owner stand here without a fight?
export function open(S, owner, p) {
  const o = S.prov[p] && S.prov[p].owner;
  return !!o && (o === owner || (owner === 'player' && friendly(S, o)) || (o === 'player' && friendly(S, owner)));
}
export const foesAt = (S, owner, p) => armiesAt(S, p).filter(a => hostile(S, owner, a.owner));
export const besiegers = (S, p) => armiesAt(S, p).filter(a => a.siege && a.siege.p === p);
export const besieged = (S, p) => besiegers(S, p).length > 0;

// Beaten: back to the nearest land of its own side that touches the field. With none, the army is gone. Returns the place, or null.
export function fallBack(S, a, field) {
  a.siege = null;
  const near = neighbours(field).filter(p => open(S, a.owner, p) && !foesAt(S, a.owner, p).length), was = a.from;
  const best = near.indexOf(was) >= 0 ? was : near.sort((x, y) => (S.prov[y].owner === a.owner) - (S.prov[x].owner === a.owner) || garrisonMV(S, y) - garrisonMV(S, x))[0];
  delete a.from;
  if (!best) { dropArmy(S, a); return null; }
  a.at = best;
  return best;
}
// Sent home because the war is over: nobody is lost on the way.
export function goHome(S, a) {
  a.siege = null; delete a.from;
  if (open(S, a.owner, a.at)) return;
  const p = neighbours(a.at).filter(x => open(S, a.owner, x))[0] || homeOf(S, a.owner);
  if (p) a.at = p; else dropArmy(S, a);
}

// ---------------------------------------------------------------------------------------- sieges and losses
export function siegeLength(S, p, owner) {
  const pr = S.prov[p];
  if (owner === 'rebels') return WAR_NUM.revoltSeasons;
  const engines = (owner === 'player' && done(S, 'siegeworks')) || armiesOf(S, owner).some(a => a.at === p && fighters(S, a).some(u => u.type === 'siege'));
  return Math.max(1, pr.fort + lvl(pr, 'granary') + (has(p, 'seat') ? 1 : 0) - (engines ? 1 : 0));
}
export const siegeLeft = (S, a) => Math.max(1, siegeLength(S, a.siege.p, a.owner) - a.siege.turns);
export function laySiege(S, a, p) {
  const others = besiegers(S, p).filter(x => x !== a && x.owner === a.owner);
  a.at = p; a.siege = { p, turns: others.reduce((n, x) => Math.max(n, x.siege.turns), 0), since: S.t };
}
// Takes a share of every company. keep: the losses of a hard season, not of a battle, and those never quite finish off the
// last company there is: an army does not vanish because of a rounding.
export function hurt(units, frac, keep) {
  for (const u of units) u.men = Math.round(u.men * (1 - clamp(frac, 0, 1)));
  const left = units.filter(alive);
  if (left.length || !keep || !units.length) return left;
  const best = units.slice().sort((a, b) => b.men / fullMen(b.type) - a.men / fullMen(a.type))[0];
  best.men = Math.ceil(fullMen(best.type) * WAR_NUM.disband);
  return [best];
}
export const alive = u => u.men > 0 && u.men >= fullMen(u.type) * WAR_NUM.disband - 1e-9;

// ---------------------------------------------------------------------------------------- who leads
const commander = id => (Object.prototype.hasOwnProperty.call(COMMANDERS, id) ? COMMANDERS[id] : COMMANDERS.guard);
const GUARD = () => ({ id: 'guard', name: 'the captain of the guard', skill: COMMANDERS.guard.skill, traits: [], cmd: 'guard' });
// Flag kept_<house>_<i>: the captain who sits over your gate (the card taken_alive), and leads nobody until that house has peace.
const kept = (S, h, i) => !!(S.flags && S.flags['kept_' + h + '_' + i]);
on('peace', (S, x) => { for (const k of Object.keys(S.flags || {})) if (k.indexOf('kept_' + x.house + '_') === 0) delete S.flags[k]; });
// { id, name, skill, traits, cmd }: cmd is what the battle engine is told
export function leaderOfArmy(S, a) {
  if (a.owner === 'player') return playerCaptain(S, a.cmd, a);
  const W = WAR[a.owner] || WAR.rebels, H = HOUSE[a.owner], first = a.cmd === 'leader', c = first ? W.leader : W.captain;
  const i = !H || first ? 0 : (Number(String(a.cmd).slice(1)) || 0) % H.captains.length;
  // Whoever has a name is in the story, on their side as on yours: no roll of the dice kills them (kept). The head of a house is taken instead (prize).
  return { id: a.cmd, name: !H ? '' : first ? leaderOf(S, a.owner) : kept(S, a.owner, i) ? '' : H.captains[i], skill: c.skill, traits: c.traits, cmd: H ? Object.assign({ skill: c.skill, traits: c.traits, kept: true }, first ? { prize: true } : {}) : first ? 'leader' : 'captain' };
}
// S.hurt[id]: the season from which somebody can lead again. S.captains[slot] = { n: how many have led this army before, t: since when }.
export const laidUp = (S, id) => !!(S.hurt && S.hurt[id] > S.t);
function playerCaptain(S, cmd, a) {
  // The marshal, your sister and you are in the story: they can be hurt or taken, and never killed by the dice (kept).
  const of = (id, name) => { const c = commander(id); return laidUp(S, id) ? Object.assign(GUARD(), { instead: name === 'you' ? 'You' : name, left: S.hurt[id] - S.t }) : { id, name, skill: c.skill, traits: c.traits, cmd: { skill: c.skill, traits: c.traits, kept: true } }; };
  if (cmd === 'marshal') {
    // a marshal who has let the enemy in does not lead your men out to meet them
    const p = holder(S, 'marshal'), turned = p && p.id === 'brannoch' && !!S.traitor && S.traitor.seat === 'marshal' && S.traitor.struck;
    return p && !turned && working(S, 'marshal') ? of(p.id, p.name) : of('ruler', 'you');
  }
  // Liora leads the first army that has no marshal
  if (S.liora && S.liora.role === 'commander' && !laidUp(S, 'liora') && a && armiesOf(S, 'player').filter(x => x.cmd !== 'marshal')[0] === a) return of('liora', 'Liora');
  const g = GUARD(), c = (S.captains && S.captains[cmd]) || { n: 0, t: -99 }, raw = S.t - c.t < WAR_NUM.raw;
  Object.assign(g, { id: cmd, name: CAPTAINS[((Number(String(cmd).slice(1)) || 0) % 3 + 3 * c.n) % CAPTAINS.length] });
  if (laidUp(S, cmd)) return Object.assign(GUARD(), { instead: g.name, left: S.hurt[cmd] - S.t });
  return raw ? Object.assign(g, { skill: WAR_NUM.rawSkill, cmd: { skill: WAR_NUM.rawSkill, traits: [] } }) : g;
}
// who commands when several armies, or none, stand on one side
export function bestLeader(S, armies, owner) {
  const l = armies.map(a => leaderOfArmy(S, a)).sort((a, b) => b.skill - a.skill)[0];
  if (l) return l;
  if (owner === 'player') return GUARD();
  const W = WAR[owner] || WAR.rebels;
  return { id: 'garrison', name: '', skill: W.captain.skill, traits: W.captain.traits, cmd: 'captain' };
}
// Does the dragon come? Only for the army its Queen leads, and only while she holds the nest.
export const drakeWith = (S, owner, armies) => owner === 'dravane' && !!S.prov.drakespire && S.prov.drakespire.owner === 'dravane' && armies.some(a => a.owner === 'dravane' && a.cmd === 'leader');
export const armyMV = (S, a) => mv(fighters(S, a)) + (drakeWith(S, a.owner, [a]) ? WAR_NUM.drake : 0);

export const isHouse = o => HOUSES.indexOf(o) >= 0;
export const firstHeld = S => (S.prov && S.prov[SEAT].owner === 'player' ? SEAT : heldIds(S)[0] || null);
export const terrainOf = p => PROVINCES[p].terrain;
