// The realm's purse, barns and builders: the start of the realm, building, laws, the bank, the Exchange, and what a season
// does to it all (steps 100 and 200). The sums are in ledger.js; what a screen says about a province is in provinces-info.js.
import { LATE } from './data/north.js';
import { action, init, step, custom, on, EFFECTS, applyEffect, clamp, say, cue, tell, chron, seasonName, seasonOf, yearOf } from './core.js';
import { rand } from './rng.js';
import { PROVINCES } from './data/provinces.js';
import { ECON, BUILDING, WALLS, DEBT, TAKEN, BECOMES_CORE } from './data/buildings.js';
import { LAW, LAW_STANDS } from './data/laws.js';
import { WORK } from './data/works.js';
import { difficulty, START } from './data/difficulty.js';
import {
  cold, r2, up, down, heldIds, mine, lvl, lawOf, done, reckon, ledger, popCap, unrestTarget, unrestStep, has, bankRate, creditLimit,
  bankStands, exchangeTerms, status,
} from './ledger.js';
import { canBuild, canFortify, buildPrice, wallPrice, nameOf, withLevel, seasonsText, lacking, crewInfo } from './provinces-info.js';
import { spendEmber, finishWork } from './works.js';
import { shutIn } from './data/storylib.js';

export { ledger, caps, grainForecast, sizeFactor } from './ledger.js';
export { provinceInfo, canBuild, canFortify } from './provinces-info.js';

// ---------------------------------------------------------------------------------------- the first day
init(100, 'realm', S => {
  const D = difficulty(S);
  S.res = { gold: D.gold, grain: D.grain, mat: START.mat, ember: START.ember };
  S.manpower = START.manpower;
  S.debt = { owed: D.debt, rate: D.rate, missed: 0 };
  S.laws = Object.assign({}, START.laws);
  S.lawT = { tax: null, rations: null, levy: null };
  S.lock = { laws: 0, ember: 0 };                     // until which season the laws are fixed, and the Keepers send no Ember
  S.traded = { grain: 0, mat: 0 };
  S.famine = 0; S.hungry = 0; S.harvest = 1;
  S.prov = {};
  for (const id of Object.keys(PROVINCES)) {
    const P = PROVINCES[id], own = P.owner === 'player';
    S.prov[id] = { owner: P.owner, pop: P.pop, unrest: START.unrest, fort: P.fort, b: Object.assign({}, P.b), build: null, hearth: P.hearth, grey: P.owner === 'grey', held: 0,
      how: own ? 'core' : null, bound: id === 'cinderfell', bless: false, wardstone: false, gloom: 0, rage: 0, withhold: false };
  }
});

// ---------------------------------------------------------------------------------------- building
const siteOf = (S, a) => (a && typeof a.p === 'string' && Object.prototype.hasOwnProperty.call(PROVINCES, a.p) ? a.p : null);
action('build', {
  check: (S, a) => canBuild(S, siteOf(S, a), a.b),
  run(S, a, ev) {
    const c = buildPrice(S, a.p, a.b);
    S.res.gold -= c.gold; S.res.mat -= c.mat;
    S.prov[a.p].build = { b: a.b, left: c.seasons, gold: c.gold, mat: c.mat };          // the price paid, so that a change of mind gives it all back
    say(ev, withLevel(a.b, c.level) + ' ordered in ' + nameOf(a.p) + '.', 'good'); cue(ev, 'build');
  },
});
action('fortify', {
  check: (S, a) => canFortify(S, siteOf(S, a)),
  run(S, a, ev) {
    const c = wallPrice(S, a.p);
    S.res.gold -= c.gold; S.res.mat -= c.mat;
    S.prov[a.p].build = { fort: true, left: c.seasons, gold: c.gold, mat: c.mat };
    say(ev, 'The walls of ' + nameOf(a.p) + ' are going up.', 'good'); cue(ev, 'build');
  },
});
action('cancelBuild', {
  check(S, a) {
    const id = siteOf(S, a);
    if (!id || !mine(S, id)) return 'You have no builders there.';
    return S.prov[id].build ? null : 'Nothing is being built in ' + nameOf(id) + '.';
  },
  run(S, a, ev) {
    const w = S.prov[a.p].build;
    S.res.gold += w.gold || 0; S.res.mat += w.mat || 0; S.prov[a.p].build = null;
    say(ev, 'The builders go home. You have your money back.', 'neutral'); cue(ev, 'coin');
  },
});
// what will be finished when this season ends
export function finishing(S) {
  const out = heldIds(S).filter(id => S.prov[id].build && S.prov[id].build.left <= 1).map(id => {
    const w = crewInfo(S, id);
    return { p: id, text: w.what + ' in ' + nameOf(id) + '.' };
  });
  const c = S.works && S.works.cur;
  if (c && c.left <= 1) out.push({ p: null, work: c.id, text: WORK[c.id].name + '.' });
  return out;
}

// ---------------------------------------------------------------------------------------- laws
function lawOff(S, k, v) {
  if (!Object.prototype.hasOwnProperty.call(LAW, k)) return 'There is no such law.';
  if (!Number.isInteger(v) || !LAW[k].rows[v]) return 'The law cannot say that.';
  if (S.laws[k] === v) return 'That is the law already.';
  if (S.lock && S.lock.laws > S.t && k !== 'levy') return 'You gave your word on this. It holds for ' + seasonsText(S.lock.laws - S.t) + ' more.';
  const wait = S.lawT[k] === null ? 0 : S.lawT[k] + LAW_STANDS - S.t;
  return wait > 0 ? 'A new law must stand for two seasons. This one may change again in ' + seasonsText(wait) + '.' : null;
}
action('law', {
  check: (S, a) => lawOff(S, a.k, a.v),
  run(S, a, ev) {
    S.laws[a.k] = a.v; S.lawT[a.k] = S.t;
    const r = LAW[a.k].rows[a.v];
    say(ev, { tax: r.name + ' taxes are the law.', rations: r.name + ' rations are the law.', levy: r.id === 'volunteers' ? 'Only volunteers will serve.' : r.id === 'levy' ? 'The levy is called.' : 'The mass levy is called.' }[a.k], 'neutral');
    cue(ev, 'seal');
  },
});
// for the Laws screen: every setting with what it does, and what it would do to this season's books
export function lawInfo(S) {
  const now = ledger(S), sign = n => (n > 0 ? '+' : '') + n;
  return Object.keys(LAW).map(k => ({
    k, title: LAW[k].title, text: LAW[k].text, now: S.laws[k],
    options: LAW[k].rows.map((r, v) => {
      const chips = [], chip = (n, text, good, icon) => { if (n) chips.push({ text, tone: good ? 'good' : 'bad', icon }); };
      const R = v === S.laws[k] ? now : ledger(Object.assign({}, S, { laws: Object.assign({}, S.laws, { [k]: v }) }));
      const gold = R.gold.net - now.gold.net, grain = R.grain.net - now.grain.net;
      chip(gold, sign(gold) + ' gold this season', gold > 0, 'gold'); chip(grain, sign(grain) + ' grain this season', grain > 0, 'grain');
      if (k === 'levy' && v !== S.laws.levy) chip(1, v < S.laws.levy ? (S.laws.levy - v > 1 ? 'Far fewer men' : 'Fewer men') : r.id === 'levy' ? 'More men' : 'Many more men', v > S.laws.levy, 'manpower');
      chip(r.commons, 'Commons ' + sign(r.commons || 0) + ' in time', r.commons > 0, 'commons'); chip(r.lords, 'Lords ' + sign(r.lords || 0) + ' in time', r.lords > 0, 'lords');
      chip(r.unrest, 'Unrest ' + sign(r.unrest) + ' everywhere in time', r.unrest < 0, 'unrest');
      if (r.leave) chip(1, r.leave > 0.02 ? 'One in ten leaves every year' : 'People leave', false, 'people');
      else if (r.growth && r.growth !== 1) chip(1, r.growth > 1 ? 'People grow faster' : 'People grow slower', r.growth > 1, 'people');
      if (r.dread) chip(1, 'Dread +1 a season, up to ' + r.dreadMax, false, 'dread');
      if (r.output < 1) chip(1, 'Fields, yards and taxes give 8% less', false, 'gold');
      return { v, id: r.id, name: r.name, text: r.text, chips, on: S.laws[k] === v, off: S.laws[k] === v ? null : lawOff(S, k, v), preview: { gold, grain } };
    }),
  }));
}

// ---------------------------------------------------------------------------------------- the bank
const merrow = S => (S.houses && S.houses.merrow) || null;
function likeMerrow(S, n) { const m = merrow(S); if (m && typeof m.rel === 'number') m.rel = clamp(m.rel + n, -100, 100); }
const noLoans = S => (!bankStands(S) ? 'There is no bank any more.' : status(S, 'merrow') === 'war' ? 'The bank does not lend to its enemies. Make peace with House Merrow first.' : null);
function loanOff(S, k, n) {
  if (k !== 'take' && k !== 'repay') return 'The bank does not understand.';
  if (!Number.isInteger(n) || n <= 0) return 'Say how much.';
  if (k === 'take') {
    const room = creditLimit(S) - S.debt.owed;
    if (noLoans(S)) return noLoans(S);
    if (n % DEBT.step) return 'The bank lends in fifties.';
    return n > room ? (room >= DEBT.step ? 'They will lend you ' + Math.floor(room / DEBT.step) * DEBT.step + ' gold at most.' : 'They will lend you nothing more until you pay some back.') : null;
  }
  if (S.debt.owed <= 0) return 'You owe nothing.';
  if (n > S.debt.owed) return 'You only owe ' + S.debt.owed + ' gold.';
  if (n % DEBT.step && n !== S.debt.owed) return 'Repay in fifties, or all of it.';
  return lacking(S, { gold: n });
}
action('loan', {
  check: (S, a) => loanOff(S, a.k, a.n),
  run(S, a, ev) {
    if (a.k === 'take') { borrow(S, a.n, ev); return; }
    S.res.gold -= a.n; S.debt.owed -= a.n;
    say(ev, S.debt.owed ? 'You pay back ' + a.n + ' gold.' : 'The debt is paid. All of it.', 'good');
    cue(ev, 'coin');
    if (!S.debt.owed) chron(S, 'The debt to the Merrow Bank was paid in full.', 'event');
  },
});
export function borrow(S, n, ev) { S.res.gold += n; S.debt.owed += n; say(ev, 'The bank counts out ' + n + ' gold.', 'neutral'); cue(ev, 'coin'); }
// What the bank would count out, in fifties, so that this much gold can be paid now, and what it would ask a season for all that is owed
// then, in per cent: { n, rate }. null where nothing is missing, or where it would not lend that much.
export function lendFor(S, gold, honour) {
  const n = Math.ceil((gold - S.res.gold) / DEBT.step) * DEBT.step;
  if (n <= 0 || loanOff(S, 'take', n)) return null;
  return { n, rate: Math.round(bankRate(Object.assign({}, S, { honor: clamp(S.honor + (honour || 0), 0, 100), debt: Object.assign({}, S.debt, { owed: S.debt.owed + n }) })) * 1000) / 10 };
}
// three times in a reign (seasons 12, 19 and 26) the bank asks for half of what is owed, in fifties
export const bankCallDue = S => S.debt.owed > 0 && bankStands(S) && S.t >= DEBT.callFirst && S.t < DEBT.callFirst + DEBT.callMost * DEBT.callEvery && (S.t - DEBT.callFirst) % DEBT.callEvery === 0;
export const bankCallAmount = S => Math.min(S.debt.owed, Math.ceil(S.debt.owed * DEBT.callShare / DEBT.step) * DEBT.step);
export function loanInfo(S) {
  const limit = Math.floor(creditLimit(S)), rate = bankRate(S), owed = S.debt.owed;
  let next = DEBT.callFirst;
  while (next <= S.t) next += DEBT.callEvery;
  const calls = next < DEBT.callFirst + DEBT.callMost * DEBT.callEvery && bankStands(S);
  const room = Math.max(0, Math.floor((limit - owed) / DEBT.step) * DEBT.step), oath = (S.oaths || []).filter(o => o.id === 'debt_merrow' && o.status === 'open')[0];
  return {
    bank: 'the Merrow Bank', limit, rate: Math.round(rate * 1000) / 10, debt: owed, interest: up(owed * rate), step: DEBT.step, missed: S.debt.missed,
    borrow: { max: noLoans(S) ? 0 : room, off: noLoans(S) || (room ? null : loanOff(S, 'take', DEBT.step)) },
    repay: { max: owed <= S.res.gold ? owed : Math.floor(S.res.gold / DEBT.step) * DEBT.step, off: owed ? (S.res.gold >= Math.min(owed, DEBT.step) ? null : loanOff(S, 'repay', Math.min(owed, DEBT.step))) : 'You owe nothing.' },
    due: owed && calls ? { t: next, text: 'In the ' + seasonName(next).toLowerCase() + ' of Year ' + yearOf(next) + ' the bank will ask for half of what you owe.' } : null,
    why: [owed > DEBT.heavy ? 'You owe more than ' + DEBT.heavy + ' gold, so they ask ' + DEBT.heavyRate * 100 + '% more.' : null, S.debt.missed ? 'You have missed a payment, so they ask ' + DEBT.arrearsRate * 100 + '% more.' : null].filter(Boolean),
    oath: oath ? { due: oath.due == null ? null : oath.due, text: 'You swore to pay this in full.' } : null,
    warn: S.debt.missed ? 'The treasury has come up short ' + (S.debt.missed === 1 ? 'once' : S.debt.missed + ' times') + '. At ' + DEBT.arrearsLimit + ' the bank takes the crown.' : null,
  };
}
// { do: 'bank', k: 'pay' | 'refuse' }: the answers to the bank's call (the card bank_call; ctx.n is the sum)
custom('bank', {
  valid: e => (e.k === 'pay' || e.k === 'refuse' ? null : 'bank: k must be pay or refuse'),
  describe: (S, e) => (e.k === 'pay' ? [{ text: '-' + bankCallAmount(S) + ' gold, and as much off the debt', tone: 'neutral', icon: 'gold' }, { text: 'House Merrow +' + DEBT.callPaidRel, tone: 'good', icon: 'merrow' }] : [{ text: 'The bank asks 2% more each season, for good', tone: 'bad', icon: 'gold' }, { text: 'Honour ' + DEBT.callMissHonour, tone: 'bad', icon: 'honor' }, { text: 'Lords ' + DEBT.callMissLords, tone: 'bad', icon: 'lords' }, { text: 'House Merrow ' + DEBT.callMissRel, tone: 'bad', icon: 'merrow' }]),
  apply(S, e, ctx, ev) {
    const n = bankCallAmount(S);
    if (e.k === 'pay' && S.res.gold >= n) { S.res.gold -= n; S.debt.owed -= n; likeMerrow(S, DEBT.callPaidRel); return; }
    S.debt.rate = Math.round((S.debt.rate + DEBT.callMissRate) * 1000) / 1000;
    likeMerrow(S, DEBT.callMissRel); S.honor = clamp(S.honor + DEBT.callMissHonour, 0, 100); if (S.estates) S.estates.lords = clamp(S.estates.lords + DEBT.callMissLords, 0, 100);
    if (e.k === 'pay') say(ev, 'The money was not there. The bank has raised its price.', 'bad');
  },
});
// { do: 'seed' }: the seed corn is gone. What was to be sown in the next spring is not there, and that autumn brings half (yieldOf in ledger.js).
custom('seed', {
  describe: S => ({ text: (seasonOf(S.t) ? 'Next' : 'This') + ' year\'s harvest is halved', tone: 'bad', icon: 'grain' }),
  apply(S) { S.flags.seedless = S.t + (4 - S.t % 4) % 4 + 2; },
});
// { do: 'hold', k: 'laws' | 'ember', for }: the price of peace with an estate. laws: Light taxes and Generous rations, fixed.
// ember: the Keepers send none.
// Wool that was sold before it had grown: what it would have brought in goes to the bank until then.
custom('wool', {
  valid: e => (Number.isInteger(e.n) && e.n > 0 && Number.isInteger(e.for) && e.for > 0 ? null : 'wool: needs n (gold a season) and for (seasons)'),
  describe: (S, e) => ({ text: '-' + e.n + ' gold a season for ' + e.for + ' seasons', tone: 'bad', icon: 'gold' }),
  apply(S, e) { S.wool = { until: S.t + e.for, n: e.n }; },
});
custom('hold', {
  valid: e => ((e.k === 'laws' || e.k === 'ember') && Number.isInteger(e.for) && e.for > 0 ? null : 'hold: needs k (laws or ember) and for (seasons)'),
  describe: (S, e) => ({ text: e.k === 'laws' ? 'Light taxes, Generous rations: ' + e.for + ' seasons' : 'No Ember comes in for ' + e.for + ' seasons', tone: 'bad', icon: e.k === 'laws' ? 'commons' : 'ember' }),
  apply(S, e) {
    S.lock = S.lock || { laws: 0, ember: 0 };
    S.lock[e.k] = Math.max(S.lock[e.k], S.t + e.for);
    if (e.k === 'laws') { S.laws.tax = 0; S.laws.rations = 0; }
  },
});

// ---------------------------------------------------------------------------------------- the Exchange
const GOODS = { grain: 'grain', mat: 'materials' };
// In the last years more can be had than the Exchange moves: it comes by cart from far away, and costs twice as much.
const byCart = (S, x) => (S.t >= LATE.from ? x.volume * LATE.carts : 0);
export function tradePrice(S, good, n) {
  const X = exchangeTerms(S), x = X[good];
  if (n <= 0) return down(-n * x.sell);
  const usual = Math.min(n, Math.max(0, X.volume - S.traded[good]));
  return up(usual * x.buy + (n - usual) * x.buy * LATE.dear);
}
function tradeOff(S, good, n) {
  if (!Object.prototype.hasOwnProperty.call(GOODS, good)) return 'The Exchange does not deal in that.';
  if (!Number.isInteger(n) || !n) return 'Say how much.';
  const x = exchangeTerms(S), left = x.volume - S.traded[good] + (n > 0 ? byCart(S, x) : 0);
  if (!x.open) return 'You need a Market or a Port before the Exchange will deal with you.';
  if (left <= 0) return 'The Exchange has no more ' + GOODS[good] + ' to move this season.';
  if (Math.abs(n) > left) return 'The Exchange will move only ' + left + ' more ' + GOODS[good] + ' this season.';
  return n > 0 ? lacking(S, { gold: tradePrice(S, good, n) }) : -n > S.res[good] ? 'You have only ' + S.res[good] + ' ' + GOODS[good] + ' to sell.' : null;
}
action('trade', {
  check: (S, a) => tradeOff(S, a.good, a.n),
  run(S, a, ev) {
    const g = tradePrice(S, a.good, a.n);
    S.res.gold += a.n > 0 ? -g : g; S.res[a.good] += a.n; S.traded[a.good] += Math.abs(a.n);
    say(ev, (a.n > 0 ? 'You buy ' : 'You sell ') + Math.abs(a.n) + ' ' + GOODS[a.good] + ' for ' + g + ' gold.', 'neutral'); cue(ev, 'coin');
  },
});
export function exchangeInfo(S) {
  const x = exchangeTerms(S), price = v => Math.round(v * 100) / 100, why = [];
  if (x.friend) why.push('Ships and friends get you better prices.');
  if (done(S, 'guilds')) why.push('The guilds sell to you for a tenth less.');
  if (seasonOf(S.t) === 3) why.push('Bread is dear in winter.');
  if (S.t >= LATE.from) why.push('Past ' + x.volume + ' of either, the rest comes by cart from the far south, at twice the price.');
  return {
    open: x.open, off: x.open ? null : 'You need a Market or a Port before the Exchange will deal with you.', volume: x.volume, why,
    goods: Object.keys(GOODS).map(k => {
      const left = Math.max(0, x.volume - S.traded[k]), all = Math.max(0, x.volume + byCart(S, x) - S.traded[k]);
      let most = x.open ? Math.min(all, Math.floor(S.res.gold / x[k].buy + 1e-9)) : 0;
      while (most > left && tradePrice(S, k, most) > S.res.gold) most = Math.max(left, most - Math.max(1, Math.floor((tradePrice(S, k, most) - S.res.gold) / x[k].buy / LATE.dear)));
      return { k, name: k === 'grain' ? 'Grain' : 'Materials', buy: price(x[k].buy), sell: price(x[k].sell), left: all, usual: left, dear: price(x[k].buy * LATE.dear), have: S.res[k],
        maxBuy: Math.max(0, most), maxSell: x.open ? Math.min(left, S.res[k]) : 0 };
    }),
  };
}

// ---------------------------------------------------------------------------------------- step 100: harvest and builders
step(100, 'construct', (S, ev) => {
  if (seasonOf(S.t) === 2) {
    S.harvest = r2(ECON.harvest[0] + rand(S) * (ECON.harvest[1] - ECON.harvest[0]));
    // Where the fire has been over the fields the year is never a thin one; and where the barley came up short and was left so, never a heavy one.
    const short = S.seenEv && S.seenEv.thin_harvest === S.t ? S.chose.thin_harvest : null;
    if (short === 'bless' || heldIds(S).some(id => S.prov[id].bless)) S.harvest = Math.max(1, S.harvest); else if (short) S.harvest = Math.min(1, S.harvest);
    if (S.flags.seedless === S.t) tell(ev, 'Half the fields lay bare this year. There had been nothing to sow.', 'bad', 'grain');
    else if (S.harvest * cold(S.t) >= 1.07 && !(S.hungry > 0) && !shutIn(S)) tell(ev, 'The harvest came in heavy.', 'good', 'grain');
    else if (S.harvest <= 0.93) tell(ev, 'The harvest was thin.', 'bad', 'grain');
  } else S.harvest = 1;
  for (const id of heldIds(S)) {
    const p = S.prov[id], w = p.build;
    if (!w || --w.left > 0) continue;
    p.build = null;
    if (w.fort) { p.fort = Math.min(WALLS.length, p.fort + 1); tell(ev, 'The walls of ' + nameOf(id) + ' are finished.', 'good', 'fort', id); }
    else { p.b[w.b] = lvl(p, w.b) + 1; tell(ev, withLevel(w.b, p.b[w.b]) + ' finished in ' + nameOf(id) + '.', 'good', BUILDING[w.b].icon, id); }
  }
  const c = S.works && S.works.cur;
  if (c && --c.left <= 0) finishWork(S, c.id, ev);
});

// ---------------------------------------------------------------------------------------- step 200: the season's books
step(200, 'economy', (S, ev) => {
  const D = difficulty(S), s = seasonOf(S.t);
  if (!bankStands(S) && S.debt.owed) voidDebt(S, ev, 'House Merrow is gone, and your debt with it.');
  const R = reckon(S, S.harvest);
  // Ember first: what the guard and the stones draw goes through spendEmber(), like all Ember that leaves the store
  S.res.ember += R.ember.lines.filter(l => l.n > 0 || l.k === 'cold').reduce((n, l) => n + l.n, 0);
  if (R.guard) spendEmber(S, R.guard, ev, 'emberguard');
  if (R.draw - R.guard) spendEmber(S, R.draw - R.guard, ev, 'wardstone');
  for (const k of ['gold', 'grain', 'mat', 'ember']) S.res[k] = R[k].have;
  S.books = { gold: R.gold, grain: R.grain, mat: R.mat, ember: R.ember };                  // step 950 puts these in the dawn report

  if (R.bought) S.stats.dearBread = (S.stats.dearBread || 0) + 1;                          // they know what it costs by now: see dangers() in season.js
  S.hungry = r2(R.short); if (R.short > 0 && !S.hungry) S.hungry = 0.01;
  if (R.short > 0) hunger(S, R.short, D, ev);
  else S.famine = Math.max(0, S.famine - 1);

  if (R.loan) { S.debt.owed += R.loan; tell(ev, 'There was no gold left for bread. The bank paid for it, and added ' + R.loan + ' gold to your debt.', 'bad', 'grain'); }
  if (R.hole > 0) {
    S.debt.owed += up(R.hole * (1 + DEBT.arrearsPenalty)); S.debt.missed += 1;
    S.honor = clamp(S.honor - 3, 0, 100); likeMerrow(S, -5);
    tell(ev, 'The treasury came up ' + R.hole + ' gold short. The bank paid, and wrote it down.', 'bad', 'gold');
    if (S.debt.missed >= DEBT.arrearsLimit || S.debt.owed > DEBT.bankruptAt * Math.max(DEBT.creditBase, creditLimit(S))) S.debt.broken = true;     // judged at step 800
  } else { S.debt.missed = Math.max(0, S.debt.missed - 1); }

  const tax = lawOf(S, 'tax'), rat = lawOf(S, 'rations');
  for (const id of heldIds(S)) {
    const p = S.prov[id];
    if (!R.short) {
      let g = p.pop * ECON.growth * tax.growth * rat.growth * ECON.seasonGrowth[s] * (1 - p.pop / popCap(S, id)) * (1 - p.unrest / 100);
      if (done(S, 'healers')) g *= 1.3;
      if (done(S, 'census')) g *= 1.1;
      p.pop = r2(Math.max(ECON.popMin, p.pop + g));
    }
    if (tax.leave) p.pop = r2(Math.max(ECON.popMin, p.pop * (1 - tax.leave)));
    const was = p.unrest;
    p.unrest = clamp(p.unrest + unrestStep(p.unrest, unrestTarget(S, id)), 0, 100);
    for (const line of [75, 50]) if (was < line && p.unrest >= line) { tell(ev, line === 75 ? nameOf(id) + ' is close to revolt.' : nameOf(id) + ' is troubled. Unrest rose to ' + p.unrest + '.', line === 75 ? 'bad' : 'warn', 'unrest'); break; }
    if (p.how === 'occupy' && p.held >= (done(S, 'census') ? BECOMES_CORE.withSurvey : BECOMES_CORE.seasons) && p.unrest < BECOMES_CORE.unrestUnder) {
      p.how = 'core';
      tell(ev, nameOf(id) + ' is crown land now, in more than name.', 'good', 'crown');
    }
    if (s === 3) p.bless = false;
  }
});
function hunger(S, short, D, ev) {
  const k = D.hunger * (done(S, 'healers') ? 0.5 : 1);
  for (const id of heldIds(S)) {
    const p = S.prov[id];
    p.pop = r2(Math.max(ECON.popMin, p.pop * (1 - (ECON.hunger.lose + ECON.hunger.more * short) * k)));
    p.unrest = clamp(p.unrest + Math.round(4 + 16 * short), 0, 100);
  }
  if (S.estates) S.estates.commons = clamp(S.estates.commons - Math.round(3 + 12 * short), 0, 100);
  if (EFFECTS.loseMen) applyEffect(S, { loseMen: r2(0.05 + 0.25 * short) }, {}, []);       // the companies are military.js's to thin
  S.famine += short >= ECON.famine[1] ? 2 : short >= ECON.famine[0] ? 1 : 0;
  S.stats.hunger = (S.stats.hunger || 0) + 1;
  tell(ev, short >= 0.6 ? 'The stores are empty. Most of the realm went hungry.' : short >= 0.3 ? 'The stores ran out. Many went hungry.' : 'The stores ran out before the season did.', 'bad', 'grain');
}
function voidDebt(S, ev, text) {
  S.debt.owed = 0; S.debt.missed = 0; S.debt.broken = false;
  tell(ev, text, 'good', 'gold'); chron(S, text, 'event');
}

// ---------------------------------------------------------------------------------------- taking land (systems.md 10.6)
// The realm's half of a conquest: who owns it now, how it feels, what is carried off. military.js calls this from the
// aftermath and then emits 'conquest'. Returns { gold, mat, lost } for the report. A ruin is always occupied.
export function takeProvince(S, id, how, ev) {
  const p = S.prov[id], T = TAKEN[has(id, 'ruin') ? 'occupy' : how] || TAKEN.occupy, loot = { gold: 0, mat: 0, lost: null };
  how = Object.keys(TAKEN).filter(k => TAKEN[k] === T)[0];
  if (how === 'sack') {
    loot.gold = Math.round(12 * p.pop + 40 * (lvl(p, 'market') + lvl(p, 'port')) + 60 * p.fort + (has(id, 'bank') ? 400 : 0) + (has(id, 'freecity') ? 300 : 0));
    loot.mat = Math.round(2 * p.pop);
    S.res.gold += loot.gold; S.res.mat += loot.mat;
    p.pop = r2(Math.max(ECON.popMin, p.pop * 0.75));
    const bs = Object.keys(p.b);
    if (bs.length) { const b = bs[Math.floor(rand(S) * bs.length)]; loot.lost = b; p.b[b] -= 1; if (!p.b[b]) delete p.b[b]; }
  }
  Object.assign(p, { owner: 'player', how, held: 0, build: null, unrest: T.unrest, grey: false, bound: false, withhold: false, rage: 0, bless: false });
  if (S.honor !== undefined) { S.honor = clamp(S.honor + T.honor, 0, 100); S.dread = clamp(S.dread + T.dread, 0, 100); }
  return loot;
}
on('conquest', (S, c, ev) => {
  const books = c.p === 'heronsquay' && c.to === 'player';
  if (books && S.wool) { if (S.wool.until > S.t) tell(ev || [], 'The wool that you sold to the bank is yours again.', 'good', 'gold'); S.wool = null; }
  if (!S.debt || !S.debt.owed) return;
  if (books) voidDebt(S, ev || [], 'The ledgers of the Merrow Bank are yours. So is the page with your name on it.');
  else if (c.from === 'merrow' && !bankStands(S)) voidDebt(S, ev || [], 'House Merrow is gone, and your debt with it.');      // now, so that no account shows interest on it
});
on('validate', (S, problems) => { if (!S.res || !S.prov || !S.laws || !S.debt) problems.push('The save has lost its realm.'); });
export { bankRate, creditLimit, exchangeTerms } from './ledger.js';
