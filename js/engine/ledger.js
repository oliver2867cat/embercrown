// The arithmetic of the realm: every yield, cost, cap and target as a pure function of the state (systems.md 3, 4.1, 7.1).
// Nothing here changes S. reckon(S) settles a whole season on paper; economy.js carries it out and ledger(S) shows it
// beforehand, so what the player is told and what happens come from the same sums.
// Ported from docs/spec/sim/model.mjs and tested against it.
import { clamp, seasonOf, yearOf } from './core.js';
import { PROVINCES } from './data/provinces.js';
import { TERRAIN, FEATURE, ECON, YIELD, EXCHANGE, DEBT, TAKEN } from './data/buildings.js';
import { LAW } from './data/laws.js';
import { UNIT } from './data/units.js';
import { WAR_NUM } from './data/war.js';
import { RANKS, RANK_LORDS, RANK_MARRIAGE, ARMY_SIZE, ARMY_SIZE_MAX } from './data/ranks.js';
import { WORK } from './data/works.js';
import { EMBER, MIRACLE_NUM, WARDSTONE } from './data/miracles.js';
import { difficulty, VOW } from './data/difficulty.js';
import { NORTH } from './data/north.js';
import { HOUSE } from './data/houses.js';

export const r2 = x => Math.round(x * 100) / 100;
// Round up or down without being fooled by 0.07 x 400 = 28.000000000000004
export const up = x => Math.ceil(x - 1e-9);
export const down = x => Math.floor(x + 1e-9);
const sum = (a, f) => a.reduce((n, x) => n + f(x), 0);

// ---------------------------------------------------------------------------------------- small questions
// borders between a province and Cinderfell
export const STEPS = (() => {
  const d = { cinderfell: 0 }, q = ['cinderfell'];
  while (q.length) { const p = q.shift(); for (const a of PROVINCES[p].adj) if (d[a] === undefined) { d[a] = d[p] + 1; q.push(a); } }
  return d;
})();
export const heldIds = S => Object.keys(S.prov || {}).filter(id => S.prov[id].owner === 'player');
export const mine = (S, id) => !!(S.prov && S.prov[id] && S.prov[id].owner === 'player');
export const done = (S, w) => !!(S.works && S.works.done.indexOf(w) >= 0);
export const has = (id, f) => PROVINCES[id].features.indexOf(f) >= 0;
export const lvl = (p, b) => (p.b && p.b[b]) || 0;
export const revealed = S => !!(S.grey && S.grey.revealed);
// No season is reckoned after the last evening: whoever ends it goes out on the wall (beforeSeason, north/last.js).
export const lastEvening = S => !!S.grey && S.grey.hostAt !== null && S.grey.hostAt !== undefined && S.t >= S.grey.hostAt;
export const lawOf = (S, k) => LAW[k].rows[S.laws[k]];
const estate = (S, k) => (S.estates ? S.estates[k] : 50);
const honour = S => (S.honor === undefined ? 50 : S.honor);

const houses = S => Object.keys(S.houses || {}).filter(h => S.houses[h] && S.houses[h].alive !== false);
export const status = (S, h) => (S.houses && S.houses[h] && S.houses[h].alive !== false && S.houses[h].status) || null;
export const friendly = (S, h) => ['pact', 'ally', 'vassal'].indexOf(status(S, h)) >= 0;
export const atWar = S => houses(S).filter(h => status(S, h) === 'war');
const pays = (S, h) => status(S, h) === 'vassal' || (S.houses[h].tributeUntil || 0) > S.t;
// What a friend's trade is worth lives with the powers (data/powers.js); a copy here keeps the realm standing without them.
export const TRADE = { varkald: 6, merrow: 14, dravane: 12, hollin: 8, sarn: 10, lanternford: 12, stonekin: 5, fens: 0 };

export const companies = S => { const out = []; for (const a of S.armies || []) if (a.owner === 'player') for (const u of a.units || []) if (UNIT[u.type]) out.push({ u, at: a.at }); return out; };
export const companiesAt = (S, id) => companies(S).filter(c => c.at === id).length;

// which estate the coronation vow binds, for as long as it has not been broken
export function vowEstate(S) {
  const v = (S.flags && S.flags.vow) || (S.opts && S.opts.vow);
  if (!v || (S.oaths || []).some(o => o.id === 'vow_' + v && o.status === 'broken')) return null;
  return VOW.estate[v] || null;
}
const office = (S, seat) => (S.council && S.council[seat] && S.council[seat].who) || null;
// is the office doing its work? Somebody sits in it, and has not stopped trying (council.js calls that adrift)
export const seated = (S, seat) => !!office(S, seat) && !(S.council && S.council[seat] && S.council[seat].loyalty < 20);

// the share of its work that a province does: somebody who is throwing stones is not ploughing
export const order = p => Math.max(0, 1 - p.unrest / ECON.disorder);
// the share of a province's output that reaches the crown
export function integ(p) {
  const w = (TAKEN[p.how] || TAKEN.core).integ;
  return p.held < w[1] ? w[0] : w[2];
}
export function popCap(S, id, p) {
  p = p || S.prov[id];
  let cap = TERRAIN[PROVINCES[id].terrain].cap + 3 * lvl(p, 'farm') + 2 * (lvl(p, 'market') + lvl(p, 'port'));
  for (const f of PROVINCES[id].features) cap += (FEATURE[f] && FEATURE[f].popCap) || 0;
  return done(S, 'aqueducts') ? cap * 1.15 : cap;
}

// ---------------------------------------------------------------------------------------- what a province gives
// The last years are cold: the share of what they used to give that the fields still give in season t.
export const cold = t => Math.max(NORTH.cold.most, 1 - NORTH.cold.step * Math.max(0, t + 1 - NORTH.cold.from));
// Where the seed corn was eaten there was nothing to sow: the autumn it was meant for (S.flags.seedless) brings half.
const sown = S => (S.flags && S.flags.seedless === S.t + (6 - S.t % 4) % 4 ? 0.5 : 1);
// Everything one province yields this season, unrounded. p may be a copy with other buildings, to ask "what if".
export function yieldOf(S, id, p, season, harvest) {
  p = p || S.prov[id];
  if (season === undefined) season = seasonOf(S.t);
  const D = difficulty(S), P = PROVINCES[id], T = TERRAIN[P.terrain];
  const out = lawOf(S, 'levy').output, k = order(p) * integ(p), kg = p.withhold ? 0 : k;     // a lord who withholds sends no gold
  const guild = done(S, 'guilds') ? 1.25 : 1, embargo = Math.max(0.6, 1 - 0.1 * atWar(S).length);
  let taxMod = D.tax * out;
  if (done(S, 'mint')) taxMod *= 1.10;
  if (estate(S, 'lords') < 25) taxMod *= 0.85;
  const y = {
    tax: p.pop * ECON.taxPerK * lawOf(S, 'tax').mult * taxMod * kg * (1 + YIELD.marketPct[lvl(p, 'market')]),
    markets: YIELD.marketFlat[lvl(p, 'market')] * (has(id, 'ford') ? FEATURE.ford.market : 1) * guild * embargo * kg,
    ports: YIELD.portGold[lvl(p, 'port')] * (has(id, 'harbour') ? FEATURE.harbour.port : 1) * guild * embargo * kg,
    mines: YIELD.mineGold[lvl(p, 'mine')] * (has(id, 'iron') ? FEATURE.iron.mine : 1) * guild * kg,
    features: 0,
  };
  for (const f of P.features) if (f !== 'holy' || p.hearth === 'live') y.features += ((FEATURE[f] && FEATURE[f].gold) || 0) * kg;
  y.gold = y.tax + y.markets + y.ports + y.mines + y.features;
  let grain = (ECON.subsist * p.pop + YIELD.farm[lvl(p, 'farm')]) * T.fert * (has(id, 'breadbasket') ? FEATURE.breadbasket.grain : 1);
  if (done(S, 'aqueducts')) grain *= 1.2;
  grain *= k * out;
  if (p.bless) grain *= MIRACLE_NUM.blessGrain;
  grain *= cold(S.t);
  y.fieldsYear = 4 * grain;                                                                       // a fair year, all four seasons together
  y.fields = grain * ECON.seasonGrain[season] * (season === 2 ? (harvest === undefined ? 1 : harvest) * sown(S) : 1);
  y.fish = YIELD.portGrain[lvl(p, 'port')] * order(p);
  const m = guild * (done(S, 'coldforges') ? 1.25 : 1) * out * k;
  y.yards = YIELD.workyard[lvl(p, 'workyard')] * (P.terrain === 'forest' ? 1.5 : 1) * (has(id, 'deepwood') ? FEATURE.deepwood.workyard : 1) * m;
  y.ore = YIELD.mineMat[lvl(p, 'mine')] * (P.terrain === 'mountain' ? 1.25 : 1) * (has(id, 'iron') ? FEATURE.iron.mine : 1) * m;
  return y;
}
const total = (S, key, season, harvest) => sum(heldIds(S), id => yieldOf(S, id, null, season, harvest)[key]);

export function goldIncome(S) {
  const o = { tax: 0, markets: 0, ports: 0, mines: 0, features: 0, trade: 0, tribute: 0 };
  for (const id of heldIds(S)) { const y = yieldOf(S, id); for (const k of ['tax', 'markets', 'ports', 'mines', 'features']) o[k] += y[k]; }
  for (const h of houses(S)) {
    if (friendly(S, h)) o.trade += (TRADE[h] || 0) * (done(S, 'roads') ? ECON.roads.trade : 1);
    if (pays(S, h)) o.tribute += tributeOf(S, h);
  }
  let t = 0;
  for (const k of Object.keys(o)) { o[k] = Math.round(o[k]); t += o[k]; }
  o.total = t;
  return o;
}
export function tributeOf(S, h) {
  const ps = Object.keys(S.prov).filter(id => S.prov[id].owner === h);
  return 4 * ps.length + 0.5 * sum(ps, id => S.prov[id].pop);
}
// what the Chancellor's office adds, and the odds and ends nobody ever explains (systems.md 3.2; decisions.md 1.10)
export function clerks(S, income) {
  const steward = seated(S, 'chancellor') ? Math.round(income * ECON.steward) : 0, base = income + steward;
  const tr = S.traitor, skim = tr && tr.seat === 'chancellor' && !tr.exposed && !tr.struck && office(S, 'chancellor') === 'osric';
  const share = skim ? -Math.min(8, 5 + 0.5 * (yearOf(S.t) - 1)) : (7 * S.t + (S.seed || 0)) % 5 - 2;
  return { steward, sundries: Math.round(base * share / 100) + 0 };                 // + 0: never minus nought
}
export function matIncome(S) {
  const yards = total(S, 'yards'), ore = total(S, 'ore'), kin = friendly(S, 'stonekin') ? 4 : 0;
  const all = Math.round(yards + ore + kin), y = Math.round(yards);
  return { yards: y, kin, mines: all - kin - y, total: all };
}
export function grainProduced(S, season, harvest) {
  const s = season === undefined ? seasonOf(S.t) : season, h = harvest === undefined ? (S.harvest || 1) : harvest;
  const fish = total(S, 'fish', s, h), all = Math.round(total(S, 'fields', s, h) + fish);
  return { fish: Math.round(fish), fields: all - Math.round(fish), total: all };
}
export function grainNeed(S) {
  const people = up(sum(heldIds(S), id => S.prov[id].pop) * lawOf(S, 'rations').eat), host = sum(companies(S), c => (S.prov[c.at] && S.prov[c.at].owner === 'player' && lvl(S.prov[c.at], 'farm') > 2 ? 0 : UNIT[c.u.type].eat));
  return { people, host, total: people + host };
}

// ---------------------------------------------------------------------------------------- stores
export function grainCap(S) {
  const ids = heldIds(S);
  const cap = ECON.grainCapBase + ECON.grainCapPerProvince * ids.length + sum(ids, id => YIELD.granaryCap[lvl(S.prov[id], 'granary')]);
  return Math.round(cap * (done(S, 'deepgranaries') ? 1.6 : 1));
}
export const matCap = S => ECON.matCapBase + ECON.matCapPerLevel * sum(heldIds(S), id => lvl(S.prov[id], 'workyard') + lvl(S.prov[id], 'mine'));
export const boundHearths = S => heldIds(S).filter(id => S.prov[id].hearth === 'live' && S.prov[id].bound);
export const shrineLevels = S => sum(heldIds(S), id => lvl(S.prov[id], 'shrine'));
export function emberCap(S) {
  const n = boundHearths(S).length;
  if (!n) return 0;
  return EMBER.capBase + EMBER.capPerHearth * (n - 1) + (done(S, 'sanctum') ? EMBER.capSanctum : 0) + (done(S, 'rekindle') ? EMBER.capRekindled : 0) +
    Math.min(EMBER.capShrineMax, shrineLevels(S));
}
// the Ember that comes in each season, line by line; never less than nothing
export function emberIncome(S) {
  const lines = boundHearths(S).map(id => ({ k: 'hearth', p: id, label: 'The Hearth of ' + PROVINCES[id].name, n: EMBER.hearth[id] || 0 }));
  const shrines = Math.floor(shrineLevels(S) / EMBER.shrinesPerEmber);
  if (shrines) lines.push({ k: 'shrines', label: 'The shrines', n: shrines });
  if (done(S, 'sanctum')) lines.push({ k: 'sanctum', label: 'The Hearth Sanctum', n: 1 });
  if (blest(S, 'keepers')) lines.push({ k: 'favour', label: 'The Flame\'s favour', n: 1 });
  const t = sum(lines, l => l.n);
  if (S.lock && S.lock.ember > S.t) return { lines: [], total: 0 };                 // the Keepers have shut the doors
  if (estate(S, 'keepers') < 25 && t > 0) { lines.push({ k: 'cold', label: 'Cold altars', n: -1 }); return { lines, total: t - 1 }; }
  return { lines, total: t };
}
export function emberUpkeep(S) {
  const guard = sum(companies(S), c => UNIT[c.u.type].burn);
  const stones = S.t % WARDSTONE.every === 0 ? heldIds(S).filter(id => S.prov[id].wardstone).length : 0;
  return { guard, stones, total: guard + stones };
}
export function manpowerCap(S) {
  let cap = 0;
  for (const id of heldIds(S)) {
    const p = S.prov[id];
    if (p.unrest < 60) cap += p.pop * lawOf(S, 'levy').capPerK * (p.how === 'core' ? 1 : 0.5) + YIELD.barracksCap[lvl(p, 'barracks')];
  }
  return cap * (blest(S, 'commons') ? 1.2 : 1) * (done(S, 'census') ? 1.2 : 1);
}
export function manpowerRegen(S) {
  const r = manpowerCap(S) * lawOf(S, 'levy').regen + sum(heldIds(S), id => YIELD.barracksRegen[lvl(S.prov[id], 'barracks')]) + (done(S, 'drillyards') ? 0.5 : 0);
  const c = estate(S, 'commons');
  return blest(S, 'commons') ? r * 1.5 : c < 25 ? r * 0.5 : r;
}
const tenth = x => Math.floor(x * 10 + 1e-9) / 10;
// how much each store can hold (gold has no limit), and the men who may still be raised
export function caps(S) {
  return { gold: null, grain: grainCap(S), mat: matCap(S), ember: emberCap(S), manpower: tenth(manpowerCap(S)), manpowerBack: tenth(manpowerRegen(S)) };
}

// ---------------------------------------------------------------------------------------- upkeep and the bank
export function upkeep(S) {
  const boon = blest(S, 'lords');
  let units = 0, reach = 0, forts = 0, away = 0;
  const l = companies(S), ids = heldIds(S), big = 1 + ECON.supply[1] * Math.max(0, l.length - ECON.supply[0]), wide = 1 + ECON.wide[1] * Math.max(0, ids.length - ECON.wide[0]);
  for (const { u, at } of l) {
    let g = UNIT[u.type].up;
    if (UNIT[u.type].horse && done(S, 'stables')) g *= 0.8;
    if (boon && (u.type === 'knights' || u.type === 'menatarms')) g *= 0.75;
    if (done(S, 'standinghost')) g *= 1.1;
    units += g;
    if (S.prov[at] && S.prov[at].owner !== 'player') away += g * ECON.away;
  }
  for (const id of ids) {
    if (id !== 'cinderfell') reach += up(ECON.reachPerStep * STEPS[id] * wide * (done(S, 'roads') ? ECON.roads.reach : 1));
    forts += ECON.fortUpkeep * S.prov[id].fort;
  }
  const supply = Math.round((units * (big - 1) + away) * (done(S, 'roads') ? ECON.roads.supply : 1));          // what it costs to feed and shoe many, and those who are far from home
  units = Math.round(units);
  const interest = up(S.debt.owed * bankRate(S));
  const wool = S.wool && S.wool.until > S.t && bankStands(S) && !mine(S, 'heronsquay') ? S.wool.n : 0;             // sold to the bank years ahead (events/story_act1.js)
  return { units, supply, reach, forts, interest, wool, total: units + supply + reach + forts + interest + wool };
}
export function bankRate(S) {
  let r = S.debt.rate;
  if (honour(S) < DEBT.honourLow) r += 0.01;
  if (honour(S) >= DEBT.honourHigh) r -= 0.01;
  if (done(S, 'mint')) r += DEBT.mintRate;
  if (S.debt.missed > 0) r += DEBT.arrearsRate;
  if (S.debt.owed > DEBT.heavy) r += DEBT.heavyRate;
  return clamp(Math.round(r * 1000) / 1000, DEBT.minRate, DEBT.maxRate);
}
const merrowRel = S => (S.houses && S.houses.merrow && S.houses.merrow.rel) || 0;
export const creditLimit = S => Math.max(0, DEBT.creditBase + DEBT.perProvince * heldIds(S).length + DEBT.perRel * Math.max(0, merrowRel(S)) + DEBT.perHonour * (honour(S) - 50));
// is there still a bank to owe? (without the powers loaded there always is)
export const bankStands = S => !(S.houses && S.houses.merrow && S.houses.merrow.alive === false) && !(S.flags && S.flags.bank_broke);

export const best = (S, id, b) => lvl(S.prov[id], b) > 2;
export const anyBest = (S, b) => heldIds(S).some(id => best(S, id, b));
export function exchangeTerms(S) {
  const ids = heldIds(S), levels = sum(ids, id => lvl(S.prov[id], 'market') + lvl(S.prov[id], 'port'));
  const friend = ids.some(id => lvl(S.prov[id], 'port')) || friendly(S, 'merrow') || friendly(S, 'lanternford');
  const buy = (friend ? EXCHANGE.friend.buy : 1) * (done(S, 'guilds') ? EXCHANGE.guildsBuy : 1), sell = friend ? EXCHANGE.friend.sell : 1;
  return {
    open: levels > 0, friend, volume: EXCHANGE.volumeBase + EXCHANGE.volumePerLevel * levels + ECON.best.volume * ids.filter(id => best(S, id, 'market') || best(S, id, 'port')).length,
    grain: { buy: EXCHANGE.grain.buy * buy * (seasonOf(S.t) === 3 ? EXCHANGE.winterGrain : 1), sell: EXCHANGE.grain.sell * sell },
    mat: { buy: EXCHANGE.mat.buy * buy, sell: EXCHANGE.mat.sell * sell },
  };
}

// ---------------------------------------------------------------------------------------- the season on paper
const row = (lines, k, label, n, extra) => { if (n) lines.push(Object.assign({ k, label, n: n + 0 }, extra || {})); };
const book = (had, lines) => { const net = sum(lines, l => l.n); return { had, lines, net, have: had + net }; };

// Settle one season exactly as step 200 will, without touching S. Each store: { had, lines, net, have }, and the lines
// add up to the change. harvest is the Autumn roll to use (a fair one, 1, if it is not known yet).
export function reckon(S, harvest) {
  const inc = goldIncome(S), out = upkeep(S), extra = clerks(S, inc.total);
  // materials
  const ml = [], m = matIncome(S);
  row(ml, 'yards', 'Workyards', m.yards); row(ml, 'mines', 'Mines', m.mines); row(ml, 'kin', 'Stone from the Stonekin', m.kin);
  const matOver = Math.max(0, S.res.mat + m.total - matCap(S));
  row(ml, 'over', 'Sold, the yards being full', -matOver);
  // Ember: what the Hearths give, less what the guard and the stones draw, up to what the bowl can hold
  const e = emberIncome(S), eu = emberUpkeep(S), draw = Math.min(S.res.ember + e.total, eu.total), guard = Math.min(draw, eu.guard);
  const el = e.lines.slice(), full = S.res.ember + e.total - draw, eCap = emberCap(S);
  row(el, 'guard', 'The Emberguard', -guard); row(el, 'stones', 'Wardstones', -(draw - guard));
  row(el, 'over', eCap ? 'Lost, the Hearth being full' : 'Lost, with no Hearth to hold it', -Math.max(0, full - eCap));
  // bread
  const gl = [], g = grainProduced(S, undefined, harvest), need = grainNeed(S), s = seasonOf(S.t);
  row(gl, 'fields', s === 2 ? 'The harvest' : 'The fields', g.fields); row(gl, 'fish', 'Fish', g.fish);
  row(gl, 'people', 'Eaten by the people', -need.people); row(gl, 'host', 'Eaten by the army', -need.host);
  const bare = Math.max(0, need.total - S.res.grain - g.total), price = difficulty(S).bread * (anyBest(S, 'granary') ? ECON.best.bread : 1);
  // Before anybody starves the council's clerks buy what is missing, at a bad price, with whatever gold the season leaves.
  const spare = S.res.gold + inc.total + extra.steward + extra.sundries + down(matOver * ECON.overflowMat) - out.total;
  // When the gold is gone too, the bank lends the rest for bread, as far as it trusts you. That is not a missed payment.
  const paid = S.council ? Math.min(bare, Math.max(0, down(spare / price))) : 0, trust = S.council && bankStands(S) && status(S, 'merrow') !== 'war' ? creditLimit(S) - S.debt.owed : 0;
  const lent = Math.min(bare - paid, Math.max(0, down(trust / price))), bought = paid + lent, loan = up(lent * price), bill = up(bought * price);
  row(gl, 'bought', 'Bread bought in a hurry', bought);
  const left = S.res.grain + g.total + bought - need.total, lack = Math.max(0, -left), short = lack / Math.max(1, need.total);
  row(gl, 'lack', 'Not there to eat', lack);
  const grainOver = Math.max(0, left - grainCap(S));
  row(gl, 'over', 'Sold, the granaries being full', -grainOver);
  // gold comes last, because the other stores spill into it
  const l = [], hole0 = loan + S.res.gold + inc.total + extra.steward + extra.sundries + down(matOver * ECON.overflowMat) + down(grainOver * ECON.overflowGrain) - out.total - bill;
  row(l, 'tax', 'Taxes', inc.tax); row(l, 'markets', 'Markets', inc.markets); row(l, 'ports', 'Ports', inc.ports); row(l, 'mines', 'Mines', inc.mines);
  row(l, 'features', 'Tolls and dues', inc.features); row(l, 'trade', 'Trade with friends', inc.trade); row(l, 'tribute', 'Tribute', inc.tribute);
  row(l, 'steward', 'Good bookkeeping', extra.steward);
  row(l, 'overgrain', 'Grain sold, the granaries being full', down(grainOver * ECON.overflowGrain)); row(l, 'overmat', 'Materials sold, the yards being full', down(matOver * ECON.overflowMat));
  row(l, 'units', 'Your army', -out.units); row(l, 'supply', 'Supplying your army', -out.supply); row(l, 'reach', 'Governing far provinces', -out.reach); row(l, 'forts', 'Keeping the walls', -out.forts);
  l.push({ k: 'sundries', label: 'Sundries', n: extra.sundries });
  row(l, 'bread', 'Bread bought in a hurry', -bill);
  row(l, 'loan', 'Lent by the bank for bread', loan);
  row(l, 'interest', 'Interest on the debt', -out.interest); row(l, 'wool', 'The wool, sold to the bank', -out.wool);
  const hole = Math.max(0, -hole0);
  row(l, 'arrears', 'Put on the debt, the treasury being empty', hole);
  // Tribute you promised is paid out of what is left, and never borrowed for: if there is not enough the promise is broken (ai.js).
  let purse = Math.max(0, hole0);
  const unpaid = [];
  for (const h of houses(S)) {
    const n = S.houses[h].dues > S.t ? S.houses[h].duesN || 0 : 0;
    if (n > purse) { unpaid.push(h); continue; }
    row(l, 'dues', 'Tribute to ' + HOUSE[h].name, -n, { h }); purse -= n;
  }
  return {
    gold: book(S.res.gold, l), grain: book(S.res.grain, gl), mat: book(S.res.mat, ml), ember: book(S.res.ember, el),
    income: inc.total + extra.steward + extra.sundries, upkeep: out.total, need: need.total, short, hole, draw, guard, unpaid, bought, bill, loan,
  };
}

// The realm as it will be once this season's building is finished, for sums only: a shallow copy that shares everything
// it does not change.
export function afterWorks(S) {
  const V = Object.assign({}, S, { prov: Object.assign({}, S.prov) });
  for (const id of heldIds(S)) {
    const p = S.prov[id], w = p.build;
    if (!w || w.left > 1) continue;
    V.prov[id] = w.fort ? Object.assign({}, p, { fort: p.fort + 1 }) : Object.assign({}, p, { b: Object.assign({}, p.b, { [w.b]: lvl(p, w.b) + 1 }) });
  }
  const c = S.works && S.works.cur;
  if (c && c.left <= 1) {
    V.works = { done: S.works.done.concat(c.id), cur: null };
    if (c.id === 'rekindle' && mine(S, 'solmere')) V.prov.solmere = Object.assign({}, V.prov.solmere, { hearth: 'live', bound: true });
  }
  return V;
}
// What the player may expect this season: the same books as reckon(), with a fair harvest in Autumn, and five seasons of bread.
// The wounded of your companies who come back when the season ends, and what it costs, one company after another while men and
// money last: [{ u, gap, gold, man }]. war/season.js does it by this list, and the forecast below is this list too.
// Before that the road, the cold and the camp thin them. The war knows by how much: it says so here (war/season.js), so that this
// file need not know about armies. Until it does, nobody is lost.
let worn = (S, a) => a.units;
export const setWorn = f => { worn = f; };
export function refills(S, gold, man, ahead) {
  const rate = (done(S, 'standinghost') ? WAR_NUM.recoverStanding : WAR_NUM.recover) + (done(S, 'healers') ? WAR_NUM.recoverHealers : 0), out = [];
  for (const a of S.armies || []) if (a.owner === 'player' && !a.vanish) for (const u of (ahead ? worn(S, a) : a.units)) {
    const U = UNIT[u.type], gap = Math.min(rate, 1 - u.men / U.men), g = Math.ceil(U.gold * gap * 0.5 - 1e-9), m = U.man * gap;
    if (u.ready > S.t || gap <= 0 || m > man + 1e-9 || g > gold) continue;
    gold -= g; man -= m; out.push({ u, gap, gold: g, man: m });
  }
  return out;
}
export const REFILL = 'Filling the ranks';
export function ledger(S) {
  const V = afterWorks(S), R = reckon(V, 1), c = caps(V), out = {};
  for (const k of ['gold', 'grain', 'mat', 'ember']) out[k] = Object.assign({ cap: c[k] }, R[k]);
  out.grain.forecast = grainForecast(V, 5).seasons;
  out.grain.note = seasonOf(S.t) === 2 ? 'If the harvest is fair. It may come in up to a sixth lighter or heavier.' : null;
  // hunger thins the companies first, and nobody can say by how much: then the line is left out
  const men = R.short ? [] : refills(V, S.res.gold + R.gold.net, Math.min(manpowerCap(V), S.manpower + manpowerRegen(V)), true), back = sum(men, x => x.gold);
  out.gold.refill = back ? { gold: back, man: sum(men, x => x.man), again: men.some(x => x.u.men / UNIT[x.u.type].men + x.gap < 0.995) } : null;      // again: gaps are left for the season after
  if (back) { out.gold.lines = out.gold.lines.concat({ k: 'refill', label: REFILL, n: -back }); out.gold.net -= back; out.gold.have = Math.max(0, out.gold.have - back); }
  out.gold.arrears = R.hole;
  out.gold.unpaid = R.unpaid;                                                                       // houses you will have to disappoint
  out.grain.bought = R.bought ? { n: R.bought, gold: R.bill } : null;
  out.grain.lack = Math.max(0, Math.round(R.short * R.need));
  return out;
}
// The store over the next n seasons if nothing changes and harvests are fair. seasons: [{ t, have, lack }]
export function grainForecast(S, n) {
  const need = grainNeed(S).total, cap = grainCap(S), seasons = [];
  let g = S.res.grain, min = Infinity;
  for (let i = 0; i < (n || 5); i++) {
    g = Math.min(cap, g + grainProduced(Object.assign({}, S, { t: S.t + i }), (S.t + i) % 4, 1).total - need);
    min = Math.min(min, g);
    seasons.push({ t: S.t + i, have: Math.max(0, g), lack: Math.max(0, -g) });
  }
  return { min, need, seasons };
}
// late sums grow with the realm (the `scale` flag on stockpile effects)
export const sizeFactor = S => (S.prov && S.laws ? clamp(1 + (goldIncome(S).total - 80) / 160, 1, 3) : 1);

// ---------------------------------------------------------------------------------------- unrest, estates, rank
// Each target is a list of { text, n } that adds up to it, so that a screen can say why.
export function unrestWhy(S, id, p) {
  p = p || S.prov[id];
  const w = [], add = (text, n) => { if (Math.abs(n) > 1e-9) w.push({ text, n }); };
  const tax = lawOf(S, 'tax'), rat = lawOf(S, 'rations'), levy = lawOf(S, 'levy');
  w.push({ text: 'There is always some', n: ECON.unrestBase });
  add(tax.name + ' taxes', tax.unrest); add(rat.name + ' rations', rat.unrest); add(levy.id === 'mass' ? 'The mass levy' : 'The levy', levy.unrest);
  const n = p.held * (done(S, 'courts') ? 2 : 1), sore = (TAKEN[p.how] || TAKEN.core).sore;
  add(p.how === 'sack' ? 'They remember the sack' : 'They remember being taken', n < 4 ? sore[0] : n < 8 ? sore[1] : n < 12 ? sore[2] : 0);
  add('No company of yours stands here', p.how === 'occupy' && p.held < 4 && !companiesAt(S, id) ? TAKEN.occupy.alone : 0);
  add('The realm went hungry', S.hungry > 0 ? 15 : 0);
  if (p.how !== 'core' && !done(S, 'roads')) add('Far from your hall', 2 * Math.max(0, STEPS[id] - 2));
  add('Too much land for one ruler', ECON.wideUnrest[1] * Math.max(0, heldIds(S).length - ECON.wideUnrest[0]));
  const c = estate(S, 'commons'), k = estate(S, 'keepers');
  add(c >= 50 ? 'The Commons are content' : 'The Commons are unhappy', (50 - c) / 4);
  add('Bread and torches', c < 25 ? 10 : 0);
  add('Your companies stand here', -Math.min(16, 4 * companiesAt(S, id)));
  add('Walls', -3 * p.fort); add('Watchtower', -YIELD.watchCalm[lvl(p, 'watchtower')]);
  if (k >= 25) add('Shrine', -YIELD.shrineCalm[lvl(p, 'shrine')] * (blest(S, 'keepers') ? 1.5 : 1));
  add('Fear of you', -(S.dread || 0) / (p.how === 'core' ? 16 : 8));
  add('King\'s Courts', done(S, 'courts') ? -8 : 0); add('Deep Granaries', done(S, 'deepgranaries') ? -4 : 0);
  return w;
}
export const unrestTarget = (S, id, p) => clamp(sum(unrestWhy(S, id, p), x => x.n), 0, 100);
export function unrestStep(now, target) {
  const gap = target - now;
  return Math.sign(gap) * Math.min(ECON.unrestMaxStep, Math.max(Math.abs(gap) >= 1 ? 1 : 0, Math.abs(Math.round(gap * ECON.unrestDrift))));
}

export const recent = (S, t) => t !== null && t !== undefined && S.t - t < 4;
export const recentMiracles = S => (S.miracleLog || []).filter(t => recent(S, t)).length;
export function rankOf(S) {
  const vassals = Object.keys(S.prov).filter(id => status(S, S.prov[id].owner) === 'vassal').length;
  const n = heldIds(S).length + Math.floor(vassals / 2);
  let r = 0;
  RANKS.forEach((x, i) => { if (n >= x.min) r = i; });
  return { rank: r, n, vassals };
}
// at: a rank to ask about, instead of the one that is held
export function armyLimits(S, at) {
  const r = RANKS[at === undefined ? rankOf(S).rank : at], size = Math.min(ARMY_SIZE_MAX, ARMY_SIZE + r.size + (done(S, 'drillyards') ? 1 : 0) + (done(S, 'standinghost') ? 2 : 0));
  const armies = r.armies + (done(S, 'standinghost') ? 1 : 0);
  return { armies, size, units: armies * size };
}
// Everything that a title brings, in whole sentences: what is other at rank b than it was at rank a. Used here (estateWhy), in armyLimits and in
// diplomacy.js (marriage); nothing else asks for the rank.
const COUNT = ['no', 'one', 'two', 'three', 'four'];
export function titleShift(S, a, b) {
  const A = armyLimits(S, a), B = armyLimits(S, b), n = Math.abs(b - a), up_ = b > a, out = [];
  if (B.armies !== A.armies) out.push(up_ ? 'You may lead ' + COUNT[B.armies] + ' armies now, not ' + COUNT[A.armies] + '.' : 'You may raise no new army while you have ' + COUNT[B.armies] + '. Those you lead stay.');
  if (B.size !== A.size) out.push('Each army may have ' + B.size + ' companies now, not ' + A.size + '.' + (up_ ? '' : ' Nobody is sent home.'));
  if (!out.length) out.push('Your armies stay as they were: ' + COUNT[B.armies] + ', of up to ' + B.size + ' companies.');
  out.push(up_ ? 'The Lords like you better: +' + RANK_LORDS * n + ', for as long as you hold the title.' : 'The Lords like you less: -' + RANK_LORDS * n + '.');
  out.push('An offer of marriage counts ' + RANK_MARRIAGE * n + (up_ ? ' more' : ' less') + ' with every house.');
  return out;
}
export function estateWhy(S) {
  const W = { commons: [], lords: [], keepers: [] };
  const add = (k, text, n) => { if (Math.abs(n) > 1e-9) W[k].push({ text, n }); };
  for (const k of Object.keys(W)) W[k].push({ text: 'Every ruler starts with this', n: 50 });
  const tax = lawOf(S, 'tax'), rat = lawOf(S, 'rations'), levy = lawOf(S, 'levy'), ids = heldIds(S), P = id => S.prov[id];
  const core = ids.filter(id => P(id).how === 'core'), H = honour(S), D = S.dread || 0, vow = vowEstate(S);
  const levyName = levy.id === 'mass' ? 'The mass levy' : levy.id === 'levy' ? 'The levy' : 'Nobody has to be a soldier';
  add('commons', tax.name + ' taxes', tax.commons); add('commons', rat.name + ' rations', rat.commons); add('commons', levyName, levy.commons);
  add('commons', 'Full granaries', S.res.grain >= 2 * grainNeed(S).total ? 3 : 0);
  add('commons', 'The shrine that feeds the poor', anyBest(S, 'shrine') ? ECON.best.shrine : 0);
  add('commons', 'They went hungry', S.hungry > 0 ? -15 : 0);
  add('commons', 'Unrest at home', -sum(core, id => P(id).unrest) / Math.max(1, core.length) / 5);
  add('lords', tax.name + ' taxes', tax.lords); add('lords', levyName, levy.lords);
  add('lords', 'How great your crown is', RANK_LORDS * rankOf(S).rank);
  add('lords', 'A recent victory', recent(S, S.wonT) ? 4 : 0); add('lords', 'A recent defeat', recent(S, S.lostT) ? -6 : 0);
  add('keepers', 'Shrines', Math.min(12, 1.5 * shrineLevels(S)));
  add('keepers', 'Miracles worked this year', Math.min(9, 3 * recentMiracles(S)));
  for (const id of S.works.done) for (const k of Object.keys(W)) if (WORK[id] && WORK[id][k]) add(k, WORK[id].name, WORK[id][k]);
  const word = H >= 50 ? 'They trust your word' : 'They don\'t trust your word'; add('commons', word, (H - 50) / 10); add('lords', word, (H - 50) / 8);
  add('commons', 'They fear you', D > 40 ? -(D - 40) / 6 : 0);
  add('lords', D <= 70 ? 'You are strict' : 'They fear you', D <= 70 ? clamp((D - 20) / 10, 0, 5) : -(D - 70) / 3);
  add('commons', 'At peace with everyone', atWar(S).length ? 0 : 2);
  add('lords', 'Lords who kept their castles', Math.min(8, 2 * ids.filter(id => P(id).how === 'spare').length));
  add('lords', 'Castles that you took for yourself', -Math.min(6, ids.filter(id => P(id).how === 'occupy').length));
  add('lords', 'Knights in your army', Math.min(4, companies(S).filter(c => c.u.type === 'knights').length));
  add('lords', 'Sellswords in your army', -Math.min(4, companies(S).filter(c => c.u.type === 'sellswords').length));
  add('lords', 'The size of the debt', S.debt.owed > 600 ? -4 : 0);
  add('keepers', 'Hearths you put out', -18 * ((S.grey && S.grey.quenched) || 0));
  const ec = emberCap(S);
  add('keepers', 'You have plenty of Ember and don\'t use it', ec > 0 && S.res.ember >= 0.8 * ec && !recentMiracles(S) ? -4 : 0);
  if (vow) add(vow, 'Your coronation vow', VOW.target);
  return W;
}
export function estateTargets(S) {
  const W = estateWhy(S), o = {};
  for (const k of Object.keys(W)) o[k] = clamp(sum(W[k], x => x.n), 0, 100);
  return o;
}
// Goodwill fades faster than anger heals (systems.md 4).
export function estateStep(now, target) {
  const gap = target - now;
  let s = Math.round(gap * (gap < 0 ? 0.2 : 0.15));
  if (s === 0 && Math.abs(gap) >= 2) s = Math.sign(gap);
  return clamp(now + clamp(s, -5, 2), 0, 100) - now;
}
// An estate's blessing begins at 75, and once it is there it lasts until they fall below 65 (S.mood is what the last report said).
export const BLEST = { from: 75, until: 65 };
export const blest = (S, k) => { const v = (S.estates && S.estates[k]) || 0; return v >= BLEST.from || (v >= BLEST.until && !!S.mood && S.mood[k] === 'boon'); };
// What a kindness is worth: in full up to 75, half above it. They love you already.
export function moved(S, k, n) {
  n = Math.round(n);
  const o = S.estates;
  if (!o || typeof o[k] !== 'number' || n <= 0) return n;
  const full = Math.min(n, Math.max(0, 75 - o[k]));
  return full + Math.ceil((n - full) / 2);
}

// ---------------------------------------------------------------------------------------- who is on the walls
// Free militia (systems.md 10.5). military.js may use these: the sums need only the realm's own tables.
export function garrisonOf(S, id, p) {
  p = p || S.prov[id];
  const spears = 1 + Math.floor(p.pop / 10) + (p.owner === 'player' && p.how === 'core' && blest(S, 'commons') ? 1 : 0);
  return { spears, archers: p.fort + (lvl(p, 'watchtower') >= 2 ? 1 : 0), menatarms: p.fort >= 2 ? 1 : 0 };
}
export function garrisonMV(S, id, p) {
  p = p || S.prov[id];
  const g = garrisonOf(S, id, p);
  let mv = (g.spears * UNIT.spears.mv + g.archers * UNIT.archers.mv + g.menatarms * UNIT.menatarms.mv) * (1 + 0.4 * p.fort);
  mv *= TERRAIN[PROVINCES[id].terrain].def * (1 + 0.15 * lvl(p, 'watchtower'));
  if (has(id, 'pass')) mv *= FEATURE.pass.garrison;
  if (has(id, 'deepwood')) mv *= FEATURE.deepwood.garrison;
  return p.owner === 'player' && done(S, 'longbows') && p.fort >= 1 ? mv * 1.2 : mv;
}
export const houseName = h => (HOUSE[h] ? HOUSE[h].name : '');
