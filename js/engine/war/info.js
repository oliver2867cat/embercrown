// What the screens show of armies, orders and battles. Selectors: pure, plain values, every refusal a sentence.
import { fmt } from '../events.js';
import { placeLine } from '../data/places.js';
import { seasonOf } from '../core.js';
import { UNIT } from '../data/units.js';
import { UNITS } from '../data/ids.js';
import { NOTE, TRAITS } from '../data/battle-lines.js';
import { TAKEN } from '../data/buildings.js';
import { PROVINCES, SEAT } from '../data/provinces.js';
import { CHOICES, GRADES } from '../data/war.js';
import { finished } from '../battle.js';
import { armyLimits, caps, done, friendly, heldIds, lvl, manpowerRegen, mine, upkeep } from '../ledger.js';
import { armiesOf, armyById, besiegers, fighters, foesAt, fullMen, companyName, garrisonUnits, hostile, leaderOfArmy, mv, siegeLeft, siegeLength } from './armies.js';
import { cap1, chance, estimate, foeName, groundInfo, known, oddsOf, placeOf, skyAt, skyInfo, troops, wallLine } from './intel.js';
import { joiners, moveOff, planAttack, planDefence, reach, yours, TIRED } from './plans.js';
import { price, raiseOff, recruitOff, training } from './recruit.js';
import { choicesAt } from './conquest.js';
import { lossesOf } from './fight.js';

const seasons = n => (n === 1 ? 'one season' : n + ' seasons');
const chip = (text, tone, icon) => ({ text, tone: tone || 'neutral', icon: icon || null });

// ---------------------------------------------------------------------------------------- an army
const unitInfo = (S, u) => ({
  id: u.id, type: u.type, name: companyName(u.type), men: u.men, full: fullMen(u.type), xp: u.xp || 0, grade: GRADES[u.xp || 0] || GRADES[0],
  wait: u.ready > S.t ? u.ready - S.t : 0, leaves: u.until !== undefined ? Math.max(1, u.until - S.t) : null, line: NOTE[u.type] || '', up: UNIT[u.type] ? UNIT[u.type].up : 0,
});
const captain = (S, a) => { const c = leaderOfArmy(S, a); return { name: c.name, skill: c.skill, traits: c.traits.map(t => ({ id: t, text: TRAITS[t] || '' })) }; };
function stateLine(S, a) {
  if (a.siege) { const n = siegeLeft(S, a); return 'Besieging ' + placeOf(a.siege.p) + '. About ' + seasons(n) + ' more.'; }
  const held = besiegers(S, a.at).filter(x => hostile(S, x.owner, a.owner))[0];
  if (held && S.prov[a.at].owner === a.owner) return 'Shut in at ' + placeOf(a.at) + ' by ' + foeName(S, held.owner) + '.';
  if (a.owner !== 'player') return hostile(S, a.owner, 'player') ? 'An enemy, in ' + placeOf(a.at) + '.' : 'In ' + placeOf(a.at) + '.';
  return a.moved ? 'Has marched this season.' : fighters(S, a).length ? 'Ready to march.' : 'Still in training.';
}
export function armyInfo(S, id) {
  const a = armyById(S, id);
  if (!a) return null;
  const own = a.owner === 'player', out = {
    id: a.id, name: cap1(a.name), owner: a.owner, ownerName: own ? '' : cap1(foeName(S, a.owner)), at: a.at, atName: placeOf(a.at), moved: !!a.moved, line: stateLine(S, a),
    siege: a.siege ? { p: a.siege.p, turns: a.siege.turns, need: siegeLength(S, a.siege.p, a.owner), left: siegeLeft(S, a) } : null, off: null, foe: hostile(S, a.owner, 'player'),
  };
  if (!own) return Object.assign(out, { force: estimate(S, id), off: 'That army is not yours to order.' });
  const L = armyLimits(S), sum = f => a.units.reduce((n, u) => n + (UNIT[u.type][f] || 0), 0);
  return Object.assign(out, {
    off: a.moved ? TIRED : null, n: a.units.length, men: a.units.reduce((n, u) => n + u.men, 0), full: a.units.reduce((n, u) => n + fullMen(u.type), 0), value: Math.round(mv(fighters(S, a))),
    units: a.units.map(u => unitInfo(S, u)), leader: captain(S, a), size: L.size, over: a.units.length > L.size, upkeep: { gold: sum('up'), grain: sum('eat'), ember: sum('burn') },
  });
}
export function raiseInfo(S) {
  const cost = price(S, 'spears');
  return heldIds(S).map(p => ({ p, name: placeOf(p), cost, off: raiseOff(S, p) })).sort((a, b) => !!a.off - !!b.off);
}
export function hostInfo(S) {
  const list = armiesOf(S, 'player'), L = armyLimits(S), sum = f => list.reduce((n, a) => n + a.units.reduce((m, u) => m + (UNIT[u.type][f] || 0), 0), 0);
  return {
    armies: list.map(a => armyInfo(S, a.id)), limits: { armies: L.armies, size: L.size }, companies: list.reduce((n, a) => n + a.units.length, 0), value: Math.round(list.reduce((n, a) => n + mv(fighters(S, a)), 0)),
    manpower: { have: S.manpower, cap: caps(S).manpower, back: Math.round(manpowerRegen(S) * 100) / 100 }, upkeep: { gold: upkeep(S).units, grain: sum('eat'), ember: sum('burn') }, raise: raiseInfo(S), can: raiseInfo(S).some(r => !r.off),
  };
}
export function recruitInfo(S, id) {
  const a = yours(S, id);
  if (!a) return null;
  const rows = UNITS.map(type => {
    const U = UNIT[type], wait = training(S, type);
    return {
      unit: type, name: U.name, one: U.one, line: NOTE[type] || '', men: U.men, value: U.mv, cost: price(S, type, a.at), upkeep: { gold: U.up, grain: U.eat, ember: U.burn }, wait,
      when: wait ? 'Ready in ' + seasons(wait) + '.' : 'Ready at once.', off: recruitOff(S, id, type),
    };
  });
  return { army: id, at: a.at, atName: placeOf(a.at), n: a.units.length, size: armyLimits(S).size, manpower: S.manpower, rows: rows.filter(r => !r.off).concat(rows.filter(r => r.off)) };
}

// ---------------------------------------------------------------------------------------- where it can go
export function moveOptions(S, id) {
  const a = yours(S, id), out = [];
  if (!a) return out;
  if (a.siege) out.push({ p: a.at, name: placeOf(a.at), kind: 'siege', label: 'The siege of ' + placeOf(a.at), off: null });
  else if (foesAt(S, 'player', a.at).length || (hostile(S, 'player', S.prov[a.at].owner) && S.prov[a.at].owner !== 'grey')) out.push({ p: a.at, name: placeOf(a.at), kind: 'attack', label: 'Attack at ' + placeOf(a.at), off: planAttack(S, id, a.at, 'assault').off || null });
  for (const p of reach(S, a)) {
    const o = S.prov[p].owner, peace = o === 'player' || friendly(S, o), fight = o !== 'grey' && (!peace || foesAt(S, 'player', p).length > 0);
    out.push({ p, name: placeOf(p), kind: fight ? 'attack' : 'march', label: (fight ? 'Attack ' : 'March to ') + placeOf(p), off: fight ? planAttack(S, id, p, 'assault').off || null : moveOff(S, id, p) });
  }
  return out;
}

// ---------------------------------------------------------------------------------------- before a battle
const ourSide = (S, f) => {
  const l = troops(S, f.armies).concat(f.help || []), folk = f.gar === 'me' ? garrisonUnits(S, f.at) : [], as = f.armies.map(id => armyById(S, id)).filter(Boolean), lead = as.filter(a => a.owner === 'player')[0];
  const all = l.concat(folk);
  return { units: all.map(u => ({ type: u.type, name: companyName(u.type), men: u.men })), n: all.length, militia: folk.length, men: all.reduce((n, u) => n + u.men, 0), armies: as.map(a => cap1(a.name)), leader: lead ? captain(S, lead) : { name: 'the captain of the guard', skill: 2, traits: [] } };
};
const field = (S, f) => ({ ground: groundInfo(f.terrain || PROVINCES[f.at].terrain), weather: skyInfo(f.weather || skyAt(S, f.at)), walls: { level: f.wall, line: wallLine(f.wall) }, odds: chance(oddsOf(S, f)), mine: ourSide(S, f), foe: Object.assign({ owner: f.foe, name: cap1(f.name || foeName(S, f.foe)) }, known(S, f)) });
const LEAD = 'You command the battle yourself. Your Ember can turn it.', LEAVE = 'Your captains fight it at the odds shown, and spend no Ember.';

// both: as if every army standing beside this one went too. join lists them, whether they are counted or not.
export function battlePreview(S, id, to, both) {
  const a = yours(S, id);
  if (!a || !S.prov[to]) return null;
  const o = S.prov[to].owner, fort = S.prov[to].fort, storm = planAttack(S, id, to, 'assault', both), ring = planAttack(S, id, to, 'siege', both), name = placeOf(to), pl = storm.off ? ring : storm;
  const out = { army: id, at: to, name, owner: o, ownerName: o === 'player' ? '' : cap1(foeName(S, o)), off: storm.off && ring.off ? storm.off : null, warn: [], modes: [], declares: pl.declares || null, siege: null, join: joiners(S, a, to).map(x => ({ id: x.id, name: cap1(x.name) })), both: !!both };
  if (out.off) return out;
  if (pl.declares) out.warn.push(chip('This begins a war with ' + foeName(S, pl.declares), 'warn', 'attack'));
  if (seasonOf(S.t) === 3 && o !== 'player' && !friendly(S, o)) out.warn.push(chip('Winter abroad costs men', 'warn', 'army'));
  if (!storm.off) {
    Object.assign(out, field(S, storm.f));
    const walls = storm.f.wall > 0;
    out.modes.push({ k: 'assault', act: { type: a.siege && a.at === to ? 'siege' : 'attack', army: id, to, mode: 'assault', k: 'assault', both: !!both }, label: walls ? 'Storm the walls' : 'Attack ' + name, odds: out.odds, off: null, lead: LEAD, auto: LEAVE,
      line: storm.gates ? 'Win the field, and the siege of ' + name + ' begins.' : storm.takes ? 'Win, and ' + name + ' is yours today.' : 'Win, and the enemy is driven out of ' + name + '.' });
  }
  if (fort && o !== 'player' && !friendly(S, o) && !storm.gates) {
    // the engines this army would bring count before they are there
    const engines = !done(S, 'siegeworks') && a.at !== to && fighters(S, a).some(u => u.type === 'siege') && !armiesOf(S, 'player').some(x => x.at === to && fighters(S, x).some(u => u.type === 'siege'));
    out.siege = { seasons: a.siege && a.at === to ? siegeLeft(S, a) : Math.max(1, siegeLength(S, to, 'player') - (engines ? 1 : 0)) };
    out.modes.push({ k: 'siege', act: { type: 'attack', army: id, to, mode: 'siege', both: !!both }, label: 'Lay siege', odds: null, off: ring.off || null,
      line: 'About ' + seasons(out.siege.seasons) + '. Your army stays outside the walls and eats from your stores.' });
  }
  return out;
}
export function defenceInfo(S, i) {
  const f = planDefence(S, i), all = (S.pendingBattles || []).length;
  if (!f) return null;
  const by = cap1(f.name || foeName(S, f.foe)), land = mine(S, f.at), name = placeOf(f.at);
  const stake = f.how === 'raid' ? 'If you lose, they will rob ' + name + ' and go.' : !land ? 'If you lose, your army is driven out of ' + name + '.' : f.at === SEAT ? 'If you lose, Cinderfell falls, and the crown with it.' : f.foe === 'rebels' ? 'If you lose, the rebels take ' + name + '.' : 'If you lose, ' + name + ' falls to ' + foeName(S, f.foe) + '.';
  return Object.assign({ i, id: S.pendingBattles[i].id, of: all, at: f.at, name, kind: f.how, title: by + (f.how === 'raid' ? ' has come to rob ' : ' has come for ') + name, stake, fatal: land && f.at === SEAT && f.how !== 'raid', leader: known(S, f).leader }, field(S, f), {
    modes: [{ k: 'lead', act: { type: 'defend', i }, label: 'Lead them yourself', line: LEAD, off: null }, { k: 'auto', act: { type: 'defend', i, auto: true }, label: 'Leave it to the captains', line: LEAVE, off: null }],
  });
}

// ---------------------------------------------------------------------------------------- after it
function summary(S) {
  const B = S.battle, f = S.fight || {}, r = finished(B), us = f.me || B.sides[0].is, them = us === 'att' ? 'def' : 'att', won = r.winner === us, where = f.place || placeOf(f.at || SEAT), chips = [];
  const who = foeName(S, f.foe || 'rebels'), up = r.units[us].filter(u => u.tierUp && u.src !== null);
  for (const u of up.slice(0, 3)) chips.push(chip(companyName(u.type) + ' are now ' + (GRADES[u.xp] || GRADES[1]), 'good', 'army'));
  if (r.ember[us]) chips.push(chip(r.ember[us] + ' Ember spent', 'neutral', 'ember'));
  const text = f.kind === 'stand' ? (won ? 'Nobody has got over the wall. Nobody out there is leaving, either.' : 'The gate is down, and they are coming in. They are not hurrying.') : won ? (f.takes ? placeOf(f.at) + ' is yours to deal with.' : f.gates ? 'The field is yours. The walls are not, yet.' : 'The field at ' + where + ' is yours.')
    : f.kind === 'defend' && f.gar === 'me' && f.how !== 'raid' ? placeOf(f.at) + ' cannot be held against ' + who + '.' : f.story ? 'The day belongs to ' + who + '.' : 'Your army must fall back.';
  return {
    kind: 'battle', won, title: r.title, sub: where, text, line: r.line, scene: won ? 'field' : 'burning', chips: chips.concat((B.about && B.about.spoils) || []), losses: lossesOf(r),
    units: r.units[us].map(u => ({ type: u.type, name: companyName(u.type), men: u.start, left: u.disband ? 0 : u.men, lost: !!u.disband, militia: u.src === null })), foe: { name: cap1(who), men: Math.round(r.losses[them].start), fell: Math.round(r.losses[them].start - r.losses[them].end) }, options: [],
  };
}
export function aftermathInfo(S) {
  if (S.battle && S.battle.res) return summary(S);
  const A = S.aftermath;
  if (!A || !S.prov[A.p]) return null;
  const p = A.p, pr = S.prov[p], from = foeName(S, A.from), only = choicesAt(p);
  const gold = Math.round(12 * pr.pop + 40 * (lvl(pr, 'market') + lvl(pr, 'port')) + 60 * pr.fort + (PROVINCES[p].features.indexOf('bank') >= 0 ? 400 : 0) + (PROVINCES[p].features.indexOf('freecity') >= 0 ? 300 : 0));
  const sign = (n, word, icon) => (n ? [chip(word + ' ' + (n > 0 ? '+' : '-') + Math.abs(n), n > 0 && word !== 'Dread' ? 'good' : word === 'Dread' ? 'neutral' : 'bad', icon)] : []);
  const options = only.map(k => {
    const T = TAKEN[k];
    return {
      k, label: CHOICES[k].label, hint: CHOICES[k].hint, off: null, warn: k === 'sack' ? [chip('Every house will hear of it', 'warn', 'eye')] : [],
      chips: (k === 'sack' ? [chip('+' + gold + ' gold', 'good', 'gold'), chip('+' + Math.round(2 * pr.pop) + ' materials', 'good', 'mat'), chip('One in four dead or fled', 'bad', 'people')] : []).concat(sign(T.honor, 'Honour', 'honour'), sign(T.dread, 'Dread', 'dread'),
        [chip('Unrest ' + T.unrest, T.unrest > 30 ? 'bad' : 'neutral', 'unrest')], A.from === 'rebels' ? [] : [chip(cap1(from) + ' ' + T.rel, 'bad', A.from)]),
    };
  });
  return {
    kind: 'conquest', p, title: placeOf(p) + ' is yours', sub: 'Taken from ' + from, scene: only.length === 1 ? 'ruin' : 'burning', options,
    text: fmt(S, { p }, placeLine(S, A.from === 'grey' && only.length > 1 ? 'cleared' : 'taken', { p, from: A.from })) || 'The gates stand open. The town is waiting to learn what kind of ruler you are.',
  };
}
