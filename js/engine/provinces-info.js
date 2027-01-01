// What can be built where, for how much and to what end, and everything a screen may say about one province.
// Words and whole numbers only: the sums are in ledger.js.
import { seasonOf, yearOf, SEASONS, emit } from './core.js';
import { PROVINCES } from './data/provinces.js';
import { TERRAIN, FEATURE, ECON, YIELD, BUILDING, WALLS, MAX_LEVEL, BUILD_DISCOUNT, TAKEN, BECOMES_CORE } from './data/buildings.js';
import { BUILDINGS } from './data/ids.js';
import { WORK } from './data/works.js';
import { UNIT } from './data/units.js';
import { WARDSTONE, EMBER } from './data/miracles.js';
import { ownerName } from './data/houses.js';
import { anyBest, blest, done, lvl, mine, yieldOf, popCap, unrestTarget, unrestWhy, unrestStep, garrisonOf, matCap, has, order, integ, companiesAt, exchangeTerms } from './ledger.js';

export const seasonsText = n => (n <= 1 ? 'one season' : n + ' seasons');
export const nameOf = id => (PROVINCES[id] ? PROVINCES[id].name : '');
const ROMAN = ['', 'I', 'II', 'III'];
export const withLevel = (b, n) => BUILDING[b].name + (n > 1 ? ' ' + ROMAN[n] : '');
const signed = n => (n > 0 ? '+' : n < 0 ? '-' : '') + Math.abs(n);
export const round1 = x => Math.round(x * 10) / 10;

// what a sum lacks, as something to do about it: "You need 40 more gold and 5 more materials." or null
export function lacking(S, cost) {
  const NAME = { gold: 'gold', grain: 'grain', mat: 'materials', ember: 'Ember' }, miss = [];
  for (const k of ['gold', 'grain', 'mat', 'ember']) if ((cost[k] || 0) > S.res[k]) miss.push((cost[k] - S.res[k]) + ' more ' + NAME[k]);
  if (!miss.length) return null;
  return 'You need ' + (miss.length > 1 ? miss.slice(0, -1).join(', ') + ' and ' + miss[miss.length - 1] : miss[0]) + '.';
}
// a price bigger than the yards can ever hold (systems.md 3.5)
export const overCap = (S, mat) => (mat > matCap(S) ? 'Your yards cannot hold this much. Buy the rest and begin in the same season.' : null);

export function buildPrice(S, id, b) {
  const L = lvl(S.prov[id], b) + 1, c = BUILDING[b].cost[L - 1];
  if (!c) return null;
  const cheap = blest(S, 'commons') ? BUILD_DISCOUNT : 1;
  return { level: L, gold: Math.round(c[0] * cheap), mat: c[1], seasons: c[2] };
}
export function wallPrice(S, id) {
  const c = WALLS[S.prov[id].fort];
  return c ? { level: S.prov[id].fort + 1, gold: c[0], mat: Math.round(c[1] * (done(S, 'siegeworks') ? 0.8 : 1) * (anyBest(S, 'workyard') ? ECON.best.walls : 1)), seasons: c[2] } : null;
}
// why nothing at all can be put up here now, or null
function siteOff(S, id) {
  const p = S.prov && S.prov[id];
  if (!p || !PROVINCES[id]) return 'There is no such province.';
  if (p.owner !== 'player') return nameOf(id) + ' is not yours to build in.';
  if (p.build) return 'The builders are busy in ' + nameOf(id) + '. One thing at a time.';
  return null;
}
// null if this building can be begun here now, else the reason, as a sentence
export function canBuild(S, id, b) {
  const site = siteOff(S, id);
  if (site) return site;
  const B = Object.prototype.hasOwnProperty.call(BUILDING, b) ? BUILDING[b] : null;
  if (!B) return 'Nobody knows how to build that.';
  const p = S.prov[id], L = lvl(p, b) + 1;
  if (L > MAX_LEVEL) return 'The ' + B.name + ' here is as large as it can be.';
  if (B.terrain && B.terrain.indexOf(PROVINCES[id].terrain) < 0) return B.where;
  if (L === 1 && Object.keys(p.b).length >= PROVINCES[id].slots) return 'There is no room left in ' + nameOf(id) + ' for another kind of building.';
  if (L === MAX_LEVEL && B.l3 && !done(S, B.l3)) return 'The third level needs a great work first: ' + WORK[B.l3].name + '.';
  if (p.how === 'spare' && p.held < 4) return (has(id, 'core') ? 'You have only just won it back.' : 'Its own lords still hold the land.') + ' You may build here in ' + seasonsText(4 - p.held) + '.';
  return lacking(S, buildPrice(S, id, b));
}
export function canFortify(S, id) {
  const site = siteOff(S, id);
  if (site) return site;
  if (S.prov[id].fort >= WALLS.length) return 'The walls of ' + nameOf(id) + ' can go no higher.';
  return lacking(S, wallPrice(S, id));
}

// What one level more would change, from the same sums the ledger uses: the difference between the land with and without it
function gain(S, id, b, L) {
  const p = S.prov[id], base = Object.assign({}, p, { b: Object.assign({}, p.b, { [b]: L - 1 }) }), next = Object.assign({}, p, { b: Object.assign({}, p.b, { [b]: L }) });
  const A = yieldOf(S, id, base), B = yieldOf(S, id, next), d = (t, k) => t[L] - t[L - 1], out = [];
  const add = (n, text, icon) => { if (n > 0) out.push({ text: '+' + round1(n) + text, tone: 'good', icon }); };
  const whole = x => Math.round(x);
  if (b === 'farm') { add(whole(B.fieldsYear - A.fieldsYear), L > 1 ? ' more grain a year' : ' grain a year', 'grain'); }
  if (b === 'workyard' || b === 'mine') add(whole(B.yards + B.ore - A.yards - A.ore), ' materials a season', 'mat');
  if (b === 'market' || b === 'port' || b === 'mine') add(whole(B.gold - A.gold), ' gold a season', 'gold');
  if (b === 'port') add(whole(B.fish - A.fish), ' grain every season', 'grain');
  if (b === 'granary') { add(d(YIELD.granaryCap) * (done(S, 'deepgranaries') ? 1.6 : 1), ' room for grain', 'grain'); out.push({ text: 'Holds a siege one season longer', tone: 'good', icon: 'fort' }); }
  if (b === 'barracks') {
    add(d(YIELD.barracksCap), ' room for manpower', 'manpower'); add(d(YIELD.barracksRegen), ' manpower a season', 'manpower');
    out.push({ text: L === 1 ? 'Spears and Archers can be raised here' : L === 2 ? 'Men-at-Arms and Riders can be raised here' : 'Every company can train here', tone: 'good', icon: 'army' });
  }
  if (b === 'shrine') { out.push({ text: 'Unrest -' + d(YIELD.shrineCalm), tone: 'good', icon: 'unrest' }, { text: 'Keepers rise', tone: 'good', icon: 'keepers' }, { text: '+1 room for Ember', tone: 'good', icon: 'ember' }); }
  if (b === 'watchtower') {
    out.push({ text: 'Unrest -' + d(YIELD.watchCalm), tone: 'good', icon: 'unrest' }, { text: 'Garrison +15%', tone: 'good', icon: 'fort' });
    if (L === 2) out.push({ text: 'Shows the true strength of enemies next door', tone: 'good', icon: 'eye' });
  }
  const opens = L === 3 && { farm: ['Companies who stand here eat for nothing', 'grain'], market: ['The Exchange deals in ' + ECON.best.volume + ' more of everything', 'gold'], port: ['The Exchange deals in ' + ECON.best.volume + ' more of everything', 'gold'],
    workyard: ['Walls take a quarter less stone, everywhere', 'mat'], mine: ['New companies need a quarter less iron and stone', 'army'], watchtower: ['Riders cannot rob this place', 'eye'],
    granary: ['Bread bought in a hurry costs a quarter less', 'grain'], barracks: ['Companies raised here know their trade from the first day', 'army'], shrine: ['It feeds the poor: Commons +' + ECON.best.shrine, 'commons'] }[b];
  if (opens) out.push({ text: opens[0], tone: 'good', icon: opens[1] });
  const room = { farm: 3, market: 2, port: 2 }[b];
  if (room) out.push({ text: 'Room for ' + room + ',000 more people', tone: 'good', icon: 'people' });
  if ((b === 'market' || b === 'port') && L === 1 && !exchangeTerms(S).open) out.push({ text: 'Opens the Exchange', tone: 'good', icon: 'exchange' });
  return out;
}
// What a building brings back, in seasons, counted from the day the work begins. Infinity if it makes nothing that can be sold.
export function payback(S, id, b, price) {
  const p = S.prov[id], at = L => yieldOf(S, id, Object.assign({}, p, { b: Object.assign({}, p.b, { [b]: L }) })), A = at(price.level - 1), B = at(price.level), W = ECON.worth;
  const n = B.gold - A.gold + (B.yards + B.ore - A.yards - A.ore) * W.mat + ((B.fieldsYear - A.fieldsYear) / 4 + B.fish - A.fish) * W.grain;
  return n > 0.05 ? price.seasons + Math.max(1, Math.round((price.gold + price.mat * W.mat) / n)) : Infinity;
}
// What still counts on the last night, when there is no time left for a thing to earn anything.
const COUNTS = { farm: 'bread', granary: 'bread', port: 'bread', barracks: 'soldiers', shrine: 'people who stand with you' };
function paysText(S, id, b, price) {
  const n = payback(S, id, b, price), left = S.grey && S.grey.hostAt !== null && S.grey.hostAt !== undefined ? S.grey.hostAt - S.t : Infinity;
  if (price.seasons > left) return 'It would not be finished before the last night.';
  if (n > left) return COUNTS[b] ? 'It will not earn back its price now. But ' + COUNTS[b] + ' will count on the last night.' : n < Infinity ? 'It cannot earn back its price before the last night. Walls, bread and soldiers would help you more.' : null;
  return n < Infinity ? (n > 24 ? 'It would take years to pay for itself here.' : 'Pays for itself in about ' + n + ' seasons.') : null;
}
// what the standing building is worth now, in one line
function worth(S, id, b) {
  const p = S.prov[id], L = lvl(p, b), y = yieldOf(S, id), n = Math.round;
  const without = yieldOf(S, id, Object.assign({}, p, { b: Object.assign({}, p.b, { [b]: 0 }) }));
  switch (b) {
    case 'farm': return signed(n(y.fieldsYear - without.fieldsYear)) + ' grain a year';
    case 'workyard': return signed(n(y.yards)) + ' materials a season';
    case 'mine': return signed(n(y.ore)) + ' materials and ' + signed(n(y.mines)) + ' gold a season';
    case 'market': return signed(n(y.gold - without.gold)) + ' gold a season';
    case 'port': return signed(n(y.ports)) + ' gold and ' + signed(n(y.fish)) + ' grain a season';
    case 'granary': return 'Room for ' + n(YIELD.granaryCap[L] * (done(S, 'deepgranaries') ? 1.6 : 1)) + ' more grain';
    case 'barracks': return '+' + YIELD.barracksRegen[L] + ' manpower a season';
    case 'shrine': return 'Unrest -' + YIELD.shrineCalm[L] + ', and the Keepers are glad of it';
    default: return 'Unrest -' + YIELD.watchCalm[L] + ', garrison +' + 15 * L + '%';
  }
}
// What was done to a place shows for a year: { k: 'burned' | 'sacked', t, text } or null. t is null where the reign does not know the season.
export function scarOf(S, id) {
  const p = S.prov[id], told = (k, t, text) => (t !== null && (S.t - t > 4 || t > S.t) ? null : { k, t, text: text + (t === null ? '' : ' in the ' + SEASONS[seasonOf(t)].toLowerCase() + ' of Year ' + yearOf(t)) + '.' }), seen = (S.seenEv || {}).dragon_comes;
  return ((S.flags || {}).dragon_burned === id && p.owner !== 'grey' && told('burned', typeof seen === 'number' ? seen : null, 'Burned by the dragon')) || (p.owner === 'player' && p.how === 'sack' && told('sacked', S.t - (p.held || 0), 'Sacked by your own soldiers')) || null;
}
export const unrestWord = u => (u < 25 ? 'calm' : u < 50 ? 'restless' : u < 75 ? 'troubled' : 'close to revolt');

export function crewInfo(S, id) {
  const w = S.prov[id].build;
  if (!w) return null;
  const what = w.fort ? 'Walls ' + ROMAN[S.prov[id].fort + 1] : withLevel(w.b, lvl(S.prov[id], w.b) + 1), left = Math.max(1, w.left);
  return { what, b: w.b || null, fort: !!w.fort, left, text: what + ', ready in ' + (left === 1 ? 'one season' : left + ' seasons'), ready: SEASONS[seasonOf(S.t + left)],
    refund: { gold: w.gold || 0, mat: w.mat || 0 } };
}

function statusText(S, id, p) {
  if (p.how === 'core') return has(id, 'core') ? 'Your own land, all of it.' : 'Crown land. It answers to you as the old provinces do.';
  const T = TAKEN[p.how] || TAKEN.core, i = T.integ, soon = p.held < i[1] ? ' For ' + seasonsText(i[1] - p.held) + ' more, then ' + Math.round(i[2] * 100) + '%.' : '';
  let s = (p.how === 'spare' && has(id, 'core') ? 'Won back, and nobody was punished' : T.name) + '. ' + Math.round(integ(p) * 100) + '% of what it makes reaches you.' + soon;
  if (p.withhold) s += (has(id, 'core') ? ' It' : ' Its lord') + ' is sending you no gold until the Lords are happier.';
  if (p.how === 'occupy') {
    const n = (done(S, 'census') ? BECOMES_CORE.withSurvey : BECOMES_CORE.seasons) - p.held;
    s += n > 0 ? ' It can become crown land in ' + seasonsText(n) + ', once unrest is under 30.' : ' It becomes crown land as soon as unrest is under 30.';
  }
  return s;
}

export function wardstoneOff(S, id) {
  if (!mine(S, id)) return 'You can only raise a Wardstone on your own land.';
  if (!done(S, 'wardstones')) return 'You need the great work called Wardstones first.';
  if (S.prov[id].wardstone) return nameOf(id) + ' has its Wardstone already.';
  return lacking(S, { gold: WARDSTONE.gold, mat: WARDSTONE.mat, ember: WARDSTONE.ember });
}

// Everything a screen may say about a province. Someone else's: only what a traveller would see.
export function provinceInfo(S, id) {
  const P = PROVINCES[id], p = S.prov && S.prov[id];
  if (!P || !p) return null;
  const T = TERRAIN[P.terrain], yours = p.owner === 'player';
  const I = {
    id, name: P.name, terrain: P.terrain, terrainName: T.name, owner: p.owner, ownerName: ownerName(S, p.owner), yours,
    people: p.owner === 'grey' ? 0 : Math.max(1, Math.round(p.pop)), fort: p.fort, fortMax: WALLS.length,
    features: P.features.filter(f => FEATURE[f] && (f !== 'core' || yours) && (f !== 'greyed' || p.owner === 'grey') && !(f === 'highhearth' && p.hearth === 'live'))
      .map(f => ({ k: f, name: FEATURE[f].name, text: FEATURE[f].text })),
    hearth: p.hearth ? { state: p.hearth, bound: !!p.bound, ember: p.bound ? EMBER.hearth[id] || 0 : 0,
      text: p.hearth === 'live' ? (yours ? (p.bound ? 'Its Hearth burns for you.' : 'Its Hearth burns for its own people.') : 'A Hearth burns here.') : p.hearth === 'quenched' ? 'Its Hearth was put out on purpose.' : 'Its Hearth is dark.' } : null,
    garrison: p.owner === 'grey' ? null : garrisonText(S, id, p),
    slots: { used: Object.keys(p.b).length, total: P.slots },
  };
  I.buildings = BUILDINGS.filter(b => lvl(p, b) || yours).map(b => {
    const L = lvl(p, b), r = { b, name: BUILDING[b].name, icon: BUILDING[b].icon, text: BUILDING[b].text, level: L, max: MAX_LEVEL, label: L ? withLevel(b, L) : BUILDING[b].name };
    if (!yours) return r;
    const price = L < MAX_LEVEL ? buildPrice(S, id, b) : null, off = canBuild(S, id, b);
    r.worth = L ? worth(S, id, b) : null;
    r.next = price ? { level: price.level, gold: price.gold, mat: price.mat, seasons: price.seasons, chips: gain(S, id, b, price.level), note: overCap(S, price.mat) } : null;
    r.gain = r.next ? r.next.chips.slice(0, 2).map(c => c.text).join(', ') : null; r.pays = price ? paysText(S, id, b, price) : null;
    r.off = off; r.can = !off;
    // the ones that could stand here come first; those the land itself refuses sink to the end
    r.never = !!(BUILDING[b].terrain && BUILDING[b].terrain.indexOf(P.terrain) < 0);
    return r;
  });
  I.build = I.buildings;
  I.mist = I.leave = I.call = null; I.scar = scarOf(S, id);
  emit('provinceInfo', S, { I, p: id });                                                          // the mist, giving it up (north/falls.js), its young men (war/actions.js)
  if (!yours) return I;
  const target = unrestTarget(S, id), y = yieldOf(S, id), cap = popCap(S, id), wp = wallPrice(S, id), n = Math.round, off = canFortify(S, id);
  return Object.assign(I, {
    how: p.how, held: p.how === 'core' ? null : p.held, status: statusText(S, id, p), reaches: Math.round(integ(p) * 100), blessed: !!p.bless,
    peopleCap: Math.round(cap), growth: p.pop > cap ? 'There is no room for more people. Some are leaving.' : p.pop > 0.95 * cap ? 'Nearly full.' : null,
    unrest: Math.round(p.unrest), unrestWord: unrestWord(p.unrest), unrestTarget: Math.round(target), unrestTrend: unrestStep(p.unrest, target),
    unrestWhy: unrestWhy(S, id).map(x => ({ text: x.text, n: round1(x.n) })), outputLost: Math.round((1 - order(p)) * 100),
    yields: [
      { k: 'gold', label: 'Gold', n: n(y.gold), note: 'a season' }, { k: 'grain', label: 'Grain', n: n(y.fields + y.fish), note: 'this season, if the harvest is fair' },
      { k: 'year', label: 'Grain', n: n(y.fieldsYear + 4 * y.fish), note: 'a year' }, { k: 'mat', label: 'Materials', n: n(y.yards + y.ore), note: 'a season' }],
    crew: crewInfo(S, id), companies: companiesAt(S, id),
    walls: { level: p.fort, max: WALLS.length, next: wp && { level: wp.level, gold: wp.gold, mat: wp.mat, seasons: wp.seasons, note: overCap(S, wp.mat),
      chips: [{ text: 'Garrison stronger', tone: 'good', icon: 'fort' }, { text: 'Unrest -3', tone: 'good', icon: 'unrest' }, { text: '-' + ECON.fortUpkeep + ' gold a season', tone: 'bad', icon: 'gold' }] }, off, can: !off },
    // nothing to say about Wardstones until the Work makes them possible
    wardstone: p.wardstone || done(S, 'wardstones') ? { has: !!p.wardstone, gold: WARDSTONE.gold, mat: WARDSTONE.mat, ember: WARDSTONE.ember, off: wardstoneOff(S, id),
      text: 'It keeps the north off, and draws one Ember every other season.' } : null,
  });
}
function garrisonText(S, id, p) {
  const g = garrisonOf(S, id, p), parts = [];
  for (const k of ['spears', 'archers', 'menatarms']) if (g[k]) parts.push(g[k] + ' ' + UNIT[k].name);
  const here = p.owner === 'player' ? companiesAt(S, id) : 0;
  return { units: g, text: 'On the walls: ' + parts.join(', ') + '.' + (p.owner === 'player' ? (here ? ' ' + here + (here === 1 ? ' company stands' : ' companies stand') + ' with them.' : ' No army stands here.') : '') };
}
