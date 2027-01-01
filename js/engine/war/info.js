// What the screens show of armies, orders and battles. Selectors: pure, plain values, every refusal a sentence.
import { fmt } from '../events.js';
import { placeLine } from '../data/places.js';
import { seasonOf } from '../core.js';
import { UNIT } from '../data/units.js';
import { UNITS } from '../data/ids.js';
import { NOTE, TRAITS } from '../data/battle-lines.js';
import { ECON, TAKEN } from '../data/buildings.js';
import { PROVINCES, SEAT } from '../data/provinces.js';
import { isMany } from '../data/houses.js';
import { CHOICES, EMPTY, KNOWN, KNOWN_EMPTY, KNOWN_YOURS, YOURS, GRADES, WAR_NUM } from '../data/war.js';
import { remark } from '../forecasts.js';
import { finished } from '../battle.js';
import { STEPS, armyLimits, caps, clerks, done, friendly, goldIncome, grainNeed, heldIds, ledger, lvl, manpowerRegen, mine, unrestTarget, upkeep } from '../ledger.js';
import { TERRAIN } from '../data/buildings.js';
import { INTO, LATE } from '../data/north.js';
import { deadNear, mist } from '../north/gloom.js';
import { armiesOf, armyById, besiegers, fighters, foesAt, fullMen, companyName, garrisonUnits, hostile, leaderOfArmy, mv, placesOf, siegeLeft, siegeLength, thinned } from './armies.js';
import { cap1, chance, estimate, foeName, groundInfo, known, oddsOf, placeOf, reckoned, skyAt, skyInfo, troops, wallLine, whyPoor } from './intel.js';
import { intoInfo, joiners, moveOff, planAttack, planDefence, reach, yours, TIRED } from './plans.js';
import { HIRED, late, price, raiseOff, recruitOff, training } from './recruit.js';
import { choicesAt, mistNote, mistPeople } from './conquest.js';
import { lossesOf } from './fight.js';

const seasons = n => (n === 1 ? 'one season' : n + ' seasons');
const chip = (text, tone, icon) => ({ text, tone: tone || 'neutral', icon: icon || null });

// ---------------------------------------------------------------------------------------- an army
// what the books would lose by it: more than six companies make every one of them dearer (ledger.js upkeep)
const cost_ = S => { const U = upkeep(S); return U.units + U.supply; };
// one army's part of it: its pay, and its share of the supply by its size and by whose land it stands on
const share = (S, a) => {
  const U = upkeep(S), l = armiesOf(S, 'player'), n = l.reduce((k, x) => k + x.units.length, 0), pay = x => x.units.reduce((k, u) => k + UNIT[u.type].up, 0);
  const far = x => pay(x) * (ECON.supply[1] * Math.max(0, n - ECON.supply[0]) + (mine(S, x.at) ? 0 : ECON.away)), of = (f, all) => { const t = l.reduce((k, x) => k + f(x), 0); return t ? all * f(a) / t : 0; };
  return Math.round(of(pay, U.units) + of(far, U.supply));
};
const withUnit = (S, id, type) => Object.assign({}, S, { armies: S.armies.map(a => (a.id === id ? Object.assign({}, a, { units: a.units.concat({ id: '-', type, men: fullMen(type), ready: S.t }) }) : a)) });
const unitInfo = (S, u) => ({
  id: u.id, type: u.type, name: companyName(u.type), men: u.men, full: fullMen(u.type), xp: u.xp || 0, grade: GRADES[u.xp || 0] || GRADES[0],
  wait: u.ready > S.t ? u.ready - S.t : 0, leaves: u.until !== undefined ? Math.max(1, u.until - S.t) : null, extra: u.extra || null, line: NOTE[u.type] || '', up: UNIT[u.type] ? UNIT[u.type].up : 0,
});
// "6 of 6 companies, and 2 more who need no place"; "7 companies. Your title feeds 6, and nobody can join until one leaves."
function countLine(a, size) {
  const n = placesOf(a), x = a.units.length - n, more = x ? ', and ' + x + ' more who need no place' : '';
  return n > size ? n + ' companies' + more + '. Your title allows ' + size + ', so nobody can join until ' + (n - size === 1 ? 'two leave.' : 'some leave.') : n + ' of ' + size + ' companies' + more;
}
const captain = (S, a) => { const c = leaderOfArmy(S, a); return { name: c.name, instead: c.instead || null, left: c.left || 0, skill: c.skill, traits: c.traits.map(t => ({ id: t, text: TRAITS[t] || '' })) }; };
function stateLine(S, a) {
  if (a.siege) { const n = siegeLeft(S, a); return 'Besieging ' + placeOf(a.siege.p) + '. About ' + seasons(n) + ' more.'; }
  const held = besiegers(S, a.at).filter(x => hostile(S, x.owner, a.owner))[0];
  if (held && S.prov[a.at].owner === a.owner) return 'Shut in at ' + placeOf(a.at) + ' by ' + foeName(S, held.owner) + '.';
  if (a.owner !== 'player') return hostile(S, a.owner, 'player') ? 'An enemy, in ' + placeOf(a.at) + '.' : 'In ' + placeOf(a.at) + '.';
  return a.moved ? 'Has marched this season.' : fighters(S, a).length ? 'Ready to march.' : 'Still in training.';
}
// May an army that lies before a town storm it today? null, or why not. The button on the map asks this before it opens a page.
const stormOff = (S, a) => (a.moved ? 'It has marched this season. You can storm in the next.' : planAttack(S, a.id, a.siege.p, 'assault', false).off || null);
export function armyInfo(S, id) {
  const a = armyById(S, id);
  if (!a) return null;
  const own = a.owner === 'player', out = {
    id: a.id, name: cap1(a.name), owner: a.owner, ownerName: own ? '' : cap1(foeName(S, a.owner)), at: a.at, atName: placeOf(a.at), moved: !!a.moved, line: stateLine(S, a),
    siege: a.siege ? { p: a.siege.p, turns: a.siege.turns, need: siegeLength(S, a.siege.p, a.owner), left: siegeLeft(S, a), off: own ? stormOff(S, a) : null } : null, off: null, foe: hostile(S, a.owner, 'player'),
  };
  if (!own) { const e = estimate(S, id); return Object.assign(out, { force: Object.assign(e, { line: reckoned(e.est.length + e.unknown, e.by) }), off: 'That army is not yours to order.' }); }
  const L = armyLimits(S), sum = f => a.units.reduce((n, u) => n + (UNIT[u.type][f] || 0), 0);
  return Object.assign(out, {
    off: a.moved ? TIRED : null, n: a.units.length, men: a.units.reduce((n, u) => n + u.men, 0), full: a.units.reduce((n, u) => n + fullMen(u.type), 0), value: Math.round(mv(fighters(S, a))),
    units: a.units.map(u => unitInfo(S, u)), leader: captain(S, a), size: L.size, places: placesOf(a), extra: a.units.length - placesOf(a), over: placesOf(a) > L.size, count: countLine(a, L.size), upkeep: { gold: share(S, a), grain: sum('eat'), ember: sum('burn') },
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
    manpower: { have: S.manpower, cap: caps(S).manpower, back: Math.round(manpowerRegen(S) * 100) / 100 }, upkeep: { gold: cost_(S), grain: sum('eat'), ember: sum('burn') }, raise: raiseInfo(S), can: raiseInfo(S).some(r => !r.off),
  };
}
// what comes in each season now, and what would come in with one more of them: the figure the top of the screen shows
export function recruitNet(S, id, type) {
  const at = x => ledger(x).gold.net;
  return yours(S, id) && UNIT[type === HIRED ? 'sellswords' : type] ? { now: at(S), then: at(withUnit(S, id, type === HIRED ? 'sellswords' : type)) } : null;
}
export function recruitInfo(S, id) {
  const a = yours(S, id);
  if (!a) return null;
  const rows = UNITS.map(type => {
    const U = UNIT[type], wait = training(S, type);
    return {
      unit: type, name: U.name, one: U.one, line: NOTE[type] || '', men: U.men, value: U.mv, cost: price(S, type, a.at), upkeep: { gold: cost_(withUnit(S, id, type)) - cost_(S), grain: U.eat, ember: U.burn }, wait,
      when: wait ? 'Ready in ' + seasons(wait) + '.' : 'Ready at once.', off: recruitOff(S, id, type),
    };
  });
  if (late(S)) {
    const U = UNIT.sellswords;
    rows.unshift({ unit: HIRED, type: 'sellswords', extra: true, name: 'A hired company', one: 'a hired company', line: 'They need no place in your army, and stay ' + LATE.hire.stay + ' seasons.', men: U.men, value: U.mv, cost: price(S, HIRED), upkeep: { gold: cost_(withUnit(S, id, 'sellswords')) - cost_(S), grain: U.eat, ember: 0 }, wait: 0, when: 'Ready at once.', off: recruitOff(S, id, HIRED) });
  }
  return { army: id, at: a.at, atName: placeOf(a.at), n: a.units.length, places: placesOf(a), size: armyLimits(S).size, manpower: S.manpower, rows: rows.filter(r => !r.off).concat(rows.filter(r => r.off)) };
}

// ---------------------------------------------------------------------------------------- where it can go
export function moveOptions(S, id) {
  const a = yours(S, id), out = [];
  if (!a) return out;
  if (a.siege) out.push({ p: a.at, name: placeOf(a.at), kind: 'siege', label: 'The siege of ' + placeOf(a.at), off: null });
  else if (foesAt(S, 'player', a.at).length || (hostile(S, 'player', S.prov[a.at].owner) && S.prov[a.at].owner !== 'grey')) out.push({ p: a.at, name: placeOf(a.at), kind: 'attack', label: 'Attack at ' + placeOf(a.at), off: planAttack(S, id, a.at, 'assault').off || null });
  for (const p of reach(S, a)) {
    const into = S.prov[p].owner === 'grey' && intoInfo(S, p);
    if (into) { const off = planAttack(S, id, p, 'assault').off || null; out.push({ p, name: placeOf(p), kind: 'mist', label: 'March into the mist', line: intoLine(S, p, into), off }); continue; }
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

const intoLine = (S, p, I) => 'It costs ' + I.ember + ' Ember to keep a way open. About ' + I.n + ' companies wait in there. Win, and ' + placeOf(p) + ' is yours again, cold and almost empty.';
// What a siege of that place would be, truly: how long, and what every season of it eats.
function siegeInfo(S, a, to, n) {
  const men = a.units.reduce((m, u) => m + u.men, 0), k = TERRAIN[PROVINCES[to].terrain].winter * (done(S, 'standinghost') ? 0.5 : 1), one = seasonOf(S.t) === 3 ? WAR_NUM.winterLoss : WAR_NUM.siegeLoss;
  let bread = 0; for (const u of a.units) bread += UNIT[u.type].eat;
  let winters = 0; for (let i = 0; i < n; i++) if (seasonOf(S.t + i) === 3) winters++;
  const gone = Math.max(1, Math.round(men * k * one)), hungry = 1 - thinned(S, to), G = lvl(S.prov[to], 'granary');
  return { seasons: n, men: gone, grain: bread, line: 'About ' + seasons(n) + (G ? ', for they have a granary' : '') + '. Each costs you ' + (gone === 1 ? 'a man or two' : 'some ' + gone + ' men') + ' and ' + bread + ' grain' + (winters && one !== WAR_NUM.winterLoss ? ', and winter twice as many men' : '') + '. '
    + (hungry > 0 ? 'Inside, ' + Math.round(100 * hungry) + ' in 100 can no longer stand on the wall.' : 'Every season fewer of them can stand on the wall.') };
}
// The province as it would be under each answer, for sums: now, and in a year.
function heldAs(S, p, how, later) {
  const x = Object.assign({}, S.prov[p], { owner: 'player', how, held: later ? 5 : 0, withhold: false, build: null, unrest: TAKEN[how].unrest });
  if (S.prov[p].owner === 'grey') Object.assign(x, { pop: mistPeople(S, p, how), unrest: 10, how: PROVINCES[p].owner === 'player' ? 'core' : how });
  else if (how === 'sack') x.pop = Math.max(0.5, x.pop * 0.75);
  const V = Object.assign({}, S, { prov: Object.assign({}, S.prov, { [p]: x }) });
  // whoever loses his last land is gone, and his war and his embargo with him
  const o = S.prov[p].owner;
  if (S.houses && S.houses[o] && !Object.keys(S.prov).some(q => q !== p && S.prov[q].owner === o)) V.houses = Object.assign({}, S.houses, { [o]: Object.assign({}, S.houses[o], { alive: false }) });
  if (later) x.unrest = Math.min(x.unrest, unrestTarget(V, p));
  return V;
}
const net = S => { const g = goldIncome(S).total; return g + clerks(S, g).steward - upkeep(S).total; };
export const bringsIn = (S, p, how) => { const now = net(S); return { now: net(heldAs(S, p, how, false)) - now, later: net(heldAs(S, p, how, true)) - now }; };
// what holding this place will mean: the one thing that matters most
function afterLine(S, p) {
  const x = S.prov[p], name = placeOf(p), o = x.owner, rel = S.houses && S.houses[o] ? S.houses[o].rel : 0;
  if (o === 'grey') return 'It will lie at the edge of the mist again. Give it walls, or it goes the same way.';
  if (deadNear(S, p)) return (mist(S, p) >= 2 ? 'The mist is on the road there already.' : 'The mist is next door.') + ' It will come for ' + name + (S.grey && S.grey.regained ? '.' : ', and what it takes has never come back.');
  if (heldIds(S).length >= 4) { const n = bringsIn(S, p, 'occupy'); if (n.later < 12) return 'It would hardly pay. With so much land, governing ' + name + ' costs you nearly all that it brings.'; }
  if (rel <= -40) return 'Its people hate you. Keep a company there for the first year, or they will rise.';
  return STEPS[p] >= 4 && !done(S, 'roads') ? 'It is far from your hall. Governing it is dear, and help comes late.' : null;
}
// both: as if every army standing beside this one went too. join lists them, whether they are counted or not.
export function battlePreview(S, id, to, both) {
  const a = yours(S, id);
  if (!a || !S.prov[to]) return null;
  const o = S.prov[to].owner, fort = S.prov[to].fort, storm = planAttack(S, id, to, 'assault', both), ring = planAttack(S, id, to, 'siege', both), name = placeOf(to), pl = storm.off ? ring : storm;
  const out = { army: id, at: to, name, owner: o, ownerName: o === 'player' ? '' : cap1(foeName(S, o)), off: storm.off && ring.off ? storm.off : null, warn: [], modes: [], declares: pl.declares || null, siege: null, behind: null, after: o === 'player' || friendly(S, o) ? null : afterLine(S, to), join: joiners(S, a, to).map(x => ({ id: x.id, name: cap1(x.name) })), both: !!both };
  if (out.off) return out;
  if (pl.declares) out.warn.push(chip('This begins a war with ' + foeName(S, pl.declares), 'warn', 'attack'));
  if (seasonOf(S.t) === 3 && o !== 'player' && !friendly(S, o)) out.warn.push(chip('Winter abroad costs men', 'warn', 'army'));
  if (!storm.off) {
    Object.assign(out, field(S, storm.f));
    out.why = storm.f.into ? null : whyPoor(S, storm.f, !ring.off && fort > 0 && !storm.gates, out.odds && out.odds.sure !== false ? out.odds.percent : undefined);
    const walls = storm.f.wall > 0;
    if (storm.f.into) out.warn.push(chip('-' + storm.f.into + ' Ember', 'warn', 'ember'));
    if (storm.gates) { const g = garrisonUnits(S, to), men = g.reduce((n, u) => n + u.men, 0); out.behind = { n: g.length, men, line: g.length + (g.length === 1 ? ' company' : ' companies') + ', about ' + Math.round(men / 10) * 10 + ' men, will not come out to this fight. They will still be on the walls after it.' }; }
    out.modes.push({ k: 'assault', act: { type: a.siege && a.at === to ? 'siege' : 'attack', army: id, to, mode: 'assault', k: 'assault', both: !!both }, label: storm.f.into ? 'March into the mist' : walls ? 'Storm the walls' : 'Attack ' + name, odds: out.odds, off: null, lead: LEAD, auto: LEAVE,
      line: storm.f.into ? intoLine(S, to, intoInfo(S, to)) : storm.gates ? 'Win the field, and the siege of ' + name + ' begins. The town is not yours yet.' : storm.takes ? 'Win, and ' + name + ' is yours today.' : 'Win, and the enemy is driven out of ' + name + '.' });
  }
  if (fort && o !== 'player' && o !== 'grey' && !friendly(S, o)) {
    // the engines this army would bring count before they are there
    const engines = !done(S, 'siegeworks') && a.at !== to && fighters(S, a).some(u => u.type === 'siege') && !armiesOf(S, 'player').some(x => x.at === to && fighters(S, x).some(u => u.type === 'siege'));
    out.siege = siegeInfo(S, a, to, a.siege && a.at === to ? siegeLeft(S, a) : Math.max(1, siegeLength(S, to, 'player') - (engines ? 1 : 0)));
    if (!storm.gates) out.modes.push({ k: 'siege', act: { type: 'attack', army: id, to, mode: 'siege', both: !!both }, label: 'Lay siege', odds: null, off: ring.off || null,
      line: 'About ' + seasons(out.siege.seasons) + '. Your army stays outside the walls and eats from your stores.' });
  }
  return out;
}
export function defenceInfo(S, i) {
  const f = planDefence(S, i), all = (S.pendingBattles || []).length;
  if (!f) return null;
  const by = cap1(f.name || foeName(S, f.foe)), land = mine(S, f.at), name = placeOf(f.at);
  const stake = f.how === 'raid' ? 'If you lose, they will rob ' + name + ' and go.' : !land ? 'If you lose, your army is driven out of ' + name + '.' : f.at === SEAT ? 'If you lose, Cinderfell falls, and the crown with it.' : f.foe === 'rebels' ? 'If you lose, the rebels take ' + name + '.' : f.foe === 'grey' ? 'If you lose, ' + name + ' is gone.' + (S.grey && S.grey.regained ? '' : ' What the mist takes has never come back.') : 'If you lose, ' + name + ' falls to ' + foeName(S, f.foe) + '.';
  return Object.assign({ i, id: S.pendingBattles[i].id, of: all, at: f.at, name, kind: f.how, title: by + (f.how === 'raid' || isMany(f.foe) ? ' have' : ' has') + (f.how === 'raid' ? ' come to rob ' : ' come for ') + name, stake, fatal: land && f.at === SEAT && f.how !== 'raid', leader: known(S, f).leader }, field(S, f), {
    modes: [{ k: 'lead', act: { type: 'defend', i }, label: 'Lead them yourself', line: LEAD, off: null }, { k: 'auto', act: { type: 'defend', i, auto: true }, label: 'Leave it to the captains', line: LEAVE, off: null }],
  });
}

// ---------------------------------------------------------------------------------------- after it
function summary(S) {
  const B = S.battle, f = S.fight || {}, r = finished(B), us = f.me || B.sides[0].is, them = us === 'att' ? 'def' : 'att', won = r.winner === us, where = f.place || placeOf(f.at || SEAT), chips = [];
  // somebody else was at the same gate: his attack is off the table now, and nobody would know why
  const beside = !won && f.kind === 'defend' && f.gar === 'me' && f.how !== 'raid' && f.at !== SEAT ? (S.pendingBattles || []).filter(b => b.id !== f.pend && b.at === f.at).map(b => armyById(S, b.attacker)).filter(Boolean)[0] : null;
  const who = foeName(S, f.foe || 'rebels'), up = r.units[us].filter(u => u.tierUp && u.src !== null);
  for (const u of up.slice(0, 3)) chips.push(chip(companyName(u.type) + ' are now ' + (GRADES[u.xp] || GRADES[1]), 'good', 'army'));
  if (r.ember[us]) chips.push(chip(r.ember[us] + ' Ember spent', 'neutral', 'ember'));
  const text = f.kind === 'stand' ? (won ? ((B.set.lines || [])[1] > 0 ? 'They have broken the gate, and stopped in the yard. None of them is leaving.' : (B.set.lines || []).some(x => x > 0) ? 'They have got over the wall, and stopped in the streets. None of them is leaving.' : 'Nobody has got over the wall. Nobody out there is leaving, either.') : 'The gate is down, and they are coming in. They are not hurrying.') : won ? (f.takes ? placeOf(f.at) + ' is yours to deal with.' : f.gates ? 'The field is yours. The walls are not, yet.' : 'The field at ' + where + ' is yours.')
    : f.kind === 'defend' && f.gar === 'me' && f.how !== 'raid' ? placeOf(f.at) + ' cannot be held against ' + who + '.' + (beside ? ' ' + cap1(foeName(S, beside.owner)) + ' came for it as well, found another flag over the gate, and turned round.' : '') : f.story ? 'The day belongs to ' + who + '.' : 'Your army must fall back.';
  return {
    kind: 'battle', won, title: r.title, sub: where, text, line: r.line, why: r.why || null, turns: r.turns || [], scene: won ? 'field' : 'burning', chips: chips.concat((B.about && B.about.spoils) || []), losses: lossesOf(r),
    units: r.units[us].map(u => ({ type: u.type, name: companyName(u.type), men: u.start, left: u.disband ? 0 : u.men, lost: !!u.disband, militia: u.src === null })), foe: { name: cap1(who), men: Math.round(r.losses[them].start), fell: Math.round(r.losses[them].start - r.losses[them].end) }, options: [],
  };
}
// What a town will do to the income: good only if it brings something from the first day. If it costs at first and brings later, or the other
// way round, the sign is neither good nor bad, and says for itself how that comes about.
export function moneyChip(N) {
  const s = n => (n > 0 ? '+' : '') + n, c = chip(s(N.now) + ' gold a season now, ' + s(N.later) + ' in a year', N.now >= 0 && N.later >= 0 ? (N.now + N.later > 0 ? 'good' : 'neutral') : N.now <= 0 && N.later <= 0 ? 'bad' : 'neutral', 'gold');
  if (N.now < 0) c.why = 'To govern it costs ' + -N.now + ' gold a season more than it brings, ' + (N.later > 0 ? 'until it has settled down. In about a year it should bring you ' + N.later + ' a season.' : N.later === 0 ? 'until it has settled down. In about a year it should pay for itself.' : 'and in a year it will still cost you ' + -N.later + '.');
  return c;
}
export function aftermathInfo(S) {
  if (S.battle && S.battle.res) return summary(S);
  const A = S.aftermath;
  if (!A || !S.prov[A.p]) return null;
  const p = A.p, pr = S.prov[p], from = foeName(S, A.from), only = choicesAt(p);
  const gold = Math.round(12 * pr.pop + 40 * (lvl(pr, 'market') + lvl(pr, 'port')) + 60 * pr.fort + (PROVINCES[p].features.indexOf('bank') >= 0 ? 400 : 0) + (PROVINCES[p].features.indexOf('freecity') >= 0 ? 300 : 0));
  const sign = (n, word, icon) => (n ? [chip(word + ' ' + (n > 0 ? '+' : '-') + Math.abs(n), n > 0 && word !== 'Dread' ? 'good' : word === 'Dread' ? 'neutral' : 'bad', icon)] : []);
  const dead = A.from === 'grey', own = PROVINCES[p].owner === 'player', L = dead ? mistNote(S, p) : null;
  const options = only.map(k => {
    const T = TAKEN[k], N = bringsIn(S, p, k), sure = c => Object.assign(c, { sure: true }), money = [sure(moneyChip(N))], says = (dead ? KNOWN_EMPTY : own ? KNOWN_YOURS : KNOWN)[k], expects = remark(S, { p }, says[0], says[1]);       // sure: the chancellor can count it beforehand
    if (dead) return { k, label: EMPTY[k].label, hint: EMPTY[k].hint, off: null, warn: [], expects, chips: [chip('About ' + Math.max(1, Math.round(10 * mistPeople(S, p, k))) + '00 people come back', 'neutral', 'people')].concat(k === 'sack' ? [sure(chip('+' + INTO.strip + ' gold', 'good', 'gold')), sure(chip('+' + INTO.strip + ' materials', 'good', 'mat'))] : !L.left && Object.keys(L.b || {}).length ? [chip('One building still stands', 'good', 'build')] : [], money) };
    return {
      k, label: (own ? YOURS : CHOICES)[k].label, hint: (own ? YOURS : CHOICES)[k].hint, off: null, expects, warn: k === 'sack' ? [chip('Every other house ' + TAKEN.sack.others, 'warn', 'eye')] : k === 'spare' && A.from !== 'rebels' ? [sure(chip('Without a company there, ' + (own ? 'somebody' : 'its lord') + ' may open the gates to ' + from, 'warn', 'lords'))] : k === 'occupy' ? [sure(chip('Unrest +' + TAKEN.occupy.alone + ' while no company stands there', 'warn', 'unrest'))] : [],
      chips: money.concat(k === 'sack' ? [sure(chip('+' + gold + ' gold', 'good', 'gold')), sure(chip('+' + Math.round(2 * pr.pop) + ' materials', 'good', 'mat')), chip('One in four dead or fled', 'bad', 'people')] : []).concat(sign(T.honor, 'Honour', 'honour'), sign(T.dread, 'Dread', 'dread'),
        [chip('Unrest ' + T.unrest, T.unrest > 30 ? 'bad' : 'neutral', 'unrest')], A.from === 'rebels' ? [] : [chip(cap1(from) + ' ' + T.rel, 'bad', A.from)]),
    };
  });
  return {
    kind: 'conquest', p, title: placeOf(p) + ' is yours', sub: 'Taken from ' + from, scene: only.length === 1 ? 'ruin' : 'burning', options,
    text: fmt(S, { p }, (A.from === 'grey' && only.length > 1 && placeLine(S, 'cleared', { p, from: A.from })) || placeLine(S, 'taken', { p, from: A.from })) || 'The gates stand open. The town is waiting to learn what kind of ruler you are.',
  };
}
