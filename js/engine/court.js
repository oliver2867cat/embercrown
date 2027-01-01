// The court: who comes before the ruler each season, what may be answered, and what every answer sets in motion.
// events.js is the register of decisions and fills in their words; this file runs them.
//
//   S.court   the matters waiting now: [{ id, ctx, urgent, was? }]      S.queue   follow-ups on their way: [{ id, at, ctx }]
//   S.outcome what came of the last answer, until it has been read      S.seenEv  the season each decision last came
//   S.chose   the last answer given to each
// A season holds two story beats (three if little else is going on) and one clue. If that leaves room, somebody from another
// house or somebody with a petition makes it three, and now and then an omen is the fourth: a player remembers three.
// Whatever follows from an earlier answer, and whatever the realm itself brings about, always gets in; and on the great days
// of the story (`alone: true`) nobody else is let in at all.
import { action, init, step, effect, custom, on, emit, applyEffects, describeEffects, live, effectKey, GATE_MSG, chron, cue, seasonName, yearOf, pictureOf } from './core.js';
import { chance, weighted } from './rng.js';
import { cleanName } from './state.js';
import { DECISIONS, fmt } from './events.js';
import { amount } from './effects.js';
import { dangers } from './season.js';
import { difficulty } from './data/difficulty.js';
import { PROVINCES } from './data/provinces.js';
import { HOUSE, leaderOf } from './data/houses.js';
import { SEATS } from './data/ids.js';
import { SEAT_TITLE, holder, deputy } from './data/people.js';
import { urgings, counselled } from './council.js';
import { expected, verdicts, proven } from './forecasts.js';
import { watchOaths, OATHS } from './oaths.js';
import { blest } from './ledger.js';
import { borrow, lendFor } from './economy.js';
import { hostIn, shutIn, threatened } from './data/storylib.js';
import { percentWord } from './data/odds.js';

export const ROOM = { beats: 2, quiet: 3, clue: 1, house: 1, few: 3, all: 4, omenEvery: 3, crisisEvery: 4 };
const LIKELY = { house: 0.5, omen: 0.4, crisis: 0.16 };
const STORES = ['gold', 'grain', 'mat', 'ember'];
const cap1 = s => s.charAt(0).toUpperCase() + s.slice(1);
// Content is written by many hands and an old save can be odd: a question that stumbles counts as "no".
const ask = (f, S, ctx, instead) => { try { return f(S, ctx); } catch (e) { return instead; } };
const words = (S, ctx, x) => { try { return fmt(S, ctx, x); } catch (e) { return ''; } };
// the signs of a card's effects, with the names in their reasons filled in as in any other text of the card
const signsOf = (S, list, ctx, told) => describeEffects(S, list, ctx, told).map(c => (/\{\w+\}/.test(c.why || '') ? Object.assign({}, c, { why: words(S, ctx, c.why) }) : c));
const actOf = S => S.flags.act || 1;
const inAct = (S, d) => !d.act || d.act.indexOf(actOf(S)) >= 0;

init(400, 'court', S => {
  S.queue = []; S.court = []; S.outcome = null; S.seenEv = {}; S.chose = {};
  S.flags.act = 1;
});
init(900, 'first court', S => holdCourt(S, []));

// ---------------------------------------------------------------------------------------- arriving
const same = (a, b) => ['p', 'h', 'seat', 'n', 'who'].every(k => (a || {})[k] === (b || {})[k]);
// Puts a decision before the ruler and returns the matter, or null when it cannot come: nobody wrote it, it is here
// already, its `when` says no, or its `setup` finds nobody to bring it. at: where in the line it stands.
function arrive(S, id, ctx, o) {
  const d = DECISIONS[id], opt = o || {}, c = Object.assign({}, ctx);
  if (!d || S.over || S.court.some(x => x.id === id && same(x.ctx, c))) return null;
  if (!d.trigger && d.when && !ask(d.when, S, c, false)) return null;
  if (d.small && hostIn(S) <= 1) return null;                         // what became of a small matter can't matter now
  if (d.setup) {
    const more = ask(d.setup, S, c, null);
    if (!more) return null;
    Object.assign(c, more);
  }
  const m = { id, ctx: c, urgent: !!(d.urgent || opt.urgent) };
  if (S.seenEv[id] !== undefined) m.was = S.seenEv[id];
  S.seenEv[id] = S.t;
  if (opt.at === undefined) S.court.push(m); else S.court.splice(opt.at, 0, m);
  return m;
}
const rested = (S, d) => S.seenEv[d.id] === undefined || (d.once === false && S.t - S.seenEv[d.id] >= (d.cooldown === undefined ? 8 : d.cooldown));
// Any part of the realm may bring a matter to court with raise(). Once a reign, unless the card says `once: false` or is a chain.
on('raise', (S, x) => {
  const d = DECISIONS[x.id];
  if (d && S.court && (d.kind === 'chain' || S.seenEv[d.id] === undefined || (d.once === false && (!d.cooldown || rested(S, d))))) arrive(S, x.id, x.ctx, { urgent: x.urgent });
});

// ---------------------------------------------------------------------------------------- the season's court
const pool = (S, kind) => Object.keys(DECISIONS).map(id => DECISIONS[id]).filter(d => d.kind === kind && !d.trigger && d.fired !== 'engine' && inAct(S, d) && rested(S, d) && !noRoad(S, d.id) && (!d.when || ask(d.when, S, {}, false)));
function draw(S, kind, n) {
  const from = pool(S, kind);
  while (n > 0 && from.length) {
    const d = weighted(S, from, x => (x.weight === undefined ? 1 : x.weight));
    from.splice(from.indexOf(d), 1);
    const m = arrive(S, d.id, {}), h = m && guest(S, m);
    if (!m) continue;
    // nobody comes with ordinary business from a town that waits for the mist or has an enemy round it,
    // and one envoy of a house at a time: two on the same day look like a queue
    if ((kind !== 'crisis' && m.ctx.p && threatened(S, m.ctx.p)) || (h && S.court.some(x => x !== m && guest(S, x) === h))) { S.court.splice(S.court.indexOf(m), 1); if (m.was === undefined) delete S.seenEv[d.id]; else S.seenEv[d.id] = m.was; continue; }
    n -= 1;
  }
}
// the house whose matter this is, or null
function guest(S, m) { const d = DECISIONS[m.id], who = d ? speakerOf(S, d, m.ctx).id : 'none'; return HOUSE[who] ? who : HOUSE[m.ctx.h] ? m.ctx.h : null; }
const lastOf = (S, kind) => Object.keys(S.seenEv).reduce((t, id) => (DECISIONS[id] && DECISIONS[id].kind === kind && DECISIONS[id].fired !== 'engine' ? Math.max(t, S.seenEv[id]) : t), -99);

// Some scenes need an open road: whoever comes brings riders or a train of carts, or the ruler rides out. They wait until no enemy lies round the capital.
// Others take place in one town (at: 'harrowdale'). They wait while the mist is on its way there, or an enemy lies round it.
const noRoad = (S, id) => { const d = DECISIONS[id] || {}; return (!!d.outside && shutIn(S)) || (!!d.at && threatened(S, d.at)); };

function beats(S) {
  const order = d => (d.order === undefined ? 50 : d.order);
  const due = Object.keys(DECISIONS).map(id => DECISIONS[id]).filter(d => d.trigger && d.fired !== 'engine' && S.seenEv[d.id] === undefined && inAct(S, d) && !noRoad(S, d.id) && ask(d.trigger, S, {}, false))
    .sort((a, b) => !!b.first - !!a.first || order(a) - order(b));
  let told = 0, clues = 0, asides = 0;
  for (const d of due) {
    if (d.aside) { if (!asides && S.court.length < ROOM.few && hostIn(S) > 1) asides += arrive(S, d.id, {}) ? 1 : 0; continue; }   // comes beside the season's beats, on a day that is not full, and not on the last ones
    if (d.patient && S.t < d.patient && told + clues > 0) continue;
    if (d.kind === 'clue') { if (d.urgent || clues < ROOM.clue) clues += arrive(S, d.id, {}) ? 1 : 0; continue; }
    if (!d.urgent && told >= (S.t === 0 || S.court.length < ROOM.few ? ROOM.quiet : ROOM.beats)) continue;
    told += arrive(S, d.id, {}) ? 1 : 0;
  }
}
export function holdCourt(S, ev) {
  if (S.over) return;
  for (const c of S.court) S.seenEv[c.id] = S.t;                     // raised while the season was still turning
  const now = q => q.at <= S.t && !noRoad(S, q.id), due = S.queue.filter(now);
  S.queue = S.queue.filter(q => !now(q));
  for (const q of due) arrive(S, q.id, q.ctx);
  beats(S);
  if (S.t > 0 && !S.flags.last_season && !shutIn(S) && !S.court.some(c => (DECISIONS[c.id] || {}).alone)) {      // nobody gets in through an enemy's ring
    const n = () => S.court.length;
    if (n() < ROOM.all && S.t - lastOf(S, 'crisis') >= ROOM.crisisEvery && chance(S, LIKELY.crisis)) draw(S, 'crisis', 1);
    if (n() < ROOM.few && chance(S, LIKELY.house)) draw(S, 'house', ROOM.house);
    draw(S, 'petition', n() ? (n() < ROOM.few ? 1 : 0) : 2);
    if (n() < ROOM.all && S.t - lastOf(S, 'omen') >= ROOM.omenEvery && chance(S, LIKELY.omen)) draw(S, 'omen', 1);
  }
  const rank = c => ((DECISIONS[c.id] || {}).first ? 0 : c.urgent ? 1 : 2);
  S.court = S.court.map((c, i) => [rank(c), i, c]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(x => x[2]);
}
step(900, 'court', holdCourt);

// After an answer some of those still waiting have nothing left to ask. They go home, and may come back another day.
// A decision with leaves(S, ctx, ev) has something to settle first.
function sendHome(S, ev) {
  S.court = S.court.filter(c => {
    const d = DECISIONS[c.id], still = d ? (d.fired === 'engine' ? [d.when] : [d.trigger, d.when]).filter(Boolean) : [];
    if (!d) return false;
    if (!still.length) return true;
    const now = S.seenEv[c.id];
    if (c.was === undefined) delete S.seenEv[c.id]; else S.seenEv[c.id] = c.was;
    const ok = still.every(f => ask(f, S, c.ctx, false));
    if (ok) S.seenEv[c.id] = now; else if (d.leaves) d.leaves(S, c.ctx || {}, ev || []);
    return ok;
  });
}

// A town that was lost this morning, or given up, or a house that has just lost the last of its land: whoever came about it goes home too.
const ended = (S, h) => !!(S.houses && S.houses[h] && S.houses[h].alive === false);
on('conquest', (S, c, ev) => { if (S.court && (c.from === 'player' || c.to === 'player' || ended(S, c.from))) sendHome(S, ev); });
on('abandoned', S => { if (S.court) sendHome(S); });
// The field is clear, or they have made peace: nobody has to settle any more what to do about it.
on('fieldClear', S => { if (S.court) sendHome(S); });
on('peace', S => { if (S.court) sendHome(S); });

// ---------------------------------------------------------------------------------------- effects the court owns
// what a follow-up remembers of the answer that caused it
const carry = (S, ctx) => {
  const c = Object.assign({}, ctx);
  if (c.card) { c.from = c.card; c.k = c.choice; c.since = S.t; }
  delete c.card; delete c.choice; delete c.oath;
  return c;
};
// in 0: it is at the door already, and stands first in line
function follow(S, id, wait, ctx) {
  const c = carry(S, ctx);
  if (wait > 0) { S.queue.push({ id, at: S.t + wait, ctx: c }); return; }
  let at = 0;
  while (at < S.court.length && S.court[at].ctx.from === c.from && S.court[at].ctx.since === S.t && c.from) at += 1;
  arrive(S, id, c, { at, urgent: true });
}
const known = id => (DECISIONS[id] ? null : 'unknown decision: ' + id);
const seasonsAhead = n => (typeof n === 'number' && n >= 0 && n === Math.floor(n) ? null : 'in must be a whole number of seasons');
effect('later', {
  valid: e => known(e.later) || seasonsAhead(e.in),
  describe: () => null,
  apply(S, e, ctx) { if (e.chance === undefined || chance(S, e.chance)) follow(S, e.later, e.in, ctx); },
});
effect('chronicle', { valid: e => (typeof e.chronicle === 'string' && e.chronicle ? null : 'chronicle must be text'), describe: () => null, apply(S, e, ctx) { chron(S, words(S, ctx, e.chronicle), e.kind || 'event'); } });
custom('begin_act', { valid: e => ([1, 2, 3].indexOf(e.n) >= 0 ? null : 'there are three acts'), describe: () => null, apply(S, e, ctx, ev) { S.flags.act = e.n; cue(ev, 'act', { n: e.n }); emit('act', S, { n: e.n }, ev); } });
export const oddsWord = p => percentWord(p * 100);
export const oddsChip = p => ({ text: oddsWord(p) + (p >= 0.95 ? '' : ' \u00B7 ' + Math.round(p * 100) + '%'), tone: 'neutral', icon: 'dice' });
// say: what the chance is about, where the sign stands among others ("The vote: unlikely")
const aboutIt = (what, c) => Object.assign(c, { text: what + ': ' + c.text.charAt(0).toLowerCase() + c.text.slice(1) });
custom('roll', {
  valid: e => (typeof e.odds === 'number' && e.odds > 0 && e.odds < 1 ? known(e.win) || known(e.lose) : 'odds must lie between 0 and 1'),
  describe: (S, e) => Object.assign(e.say ? aboutIt(e.say, oddsChip(e.odds)) : oddsChip(e.odds), e.why ? { why: e.why + (e.in ? ' You will know ' + (e.in === 1 ? 'next season' : e.in % 4 ? 'in ' + e.in + ' seasons' : e.in === 4 ? 'in a year' : 'in ' + e.in / 4 + ' years') + '.' : '') } : {}),
  apply(S, e, ctx) { follow(S, chance(S, e.odds) ? e.win : e.lose, e.in || 0, ctx); },
});

// ---------------------------------------------------------------------------------------- what an answer costs
function costs(S, o, ctx) {
  const need = {};
  for (const e of live(S, o.effects, ctx)) {
    if (e.done) continue;                                                              // what is gone already is no price
    const k = effectKey(e);
    if (STORES.indexOf(k) >= 0 || k === 'manpower') { const n = amount(S, e, k); if (n < 0) need[k] = (need[k] || 0) - n; }
  }
  return need;
}
// Nobody sends a ruler away over the last few coins: from 85 in every 100 of the price they take what there is.
const NEARLY = 0.85, list = l => (l.length > 1 ? l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1] : l[0]);
function tooDear(S, o, ctx) {
  const c = costs(S, o, ctx), miss = STORES.filter(k => (c[k] || 0) > S.res[k] && (k === 'ember' || S.res[k] < c[k] * NEARLY));
  if (miss.length) return 'It takes ' + list(miss.map(k => c[k] + ' ' + NAME[k])) + '. You have ' + list(miss.map(k => String(S.res[k]))) + '.';
  return (c.manpower || 0) > (S.manpower || 0) ? 'You have not the men for it.' : null;
}
// An answer that is shut for want of gold alone can still be given with the bank's: { n, rate } as in lendFor(), or null.
function lent(S, o, ctx) {
  if (o.req && ask(o.req, S, ctx, null)) return null;
  if (live(S, o.effects, ctx).some(e => e.done && e.gold < 0)) return null;             // what is gone already would be taken out of the loan
  const c = costs(S, o, ctx), T = Object.assign({}, S, { res: Object.assign({}, S.res, { gold: 1e9 }) });
  // the rate is the one that will stand when you have said it: some answers cost Honour
  const l = c.gold && !tooDear(T, o, ctx) ? lendFor(S, c.gold, settled(S, o.effects, ctx, {}).reduce((n, e) => n + (typeof e.honor === 'number' ? e.honor : 0), 0)) : null;
  return l && !live(S, o.effects, ctx).some(e => e.debt < 0 && -e.debt >= S.debt.owed + l.n) ? l : null;          // nobody lends you the money to be rid of them
}
const withLoan = (S, n) => Object.assign({}, S, { res: Object.assign({}, S.res, { gold: S.res.gold + n }), debt: Object.assign({}, S.debt, { owed: S.debt.owed + n }) });
// { [option id]: why not }. There is always a way out: if nothing can be answered, what cannot be paid is forgiven, and then the rest.
function shut(S, d, ctx) {
  const why = {}, dear = {};
  for (const o of d.options) {
    const no = o.req ? ask(o.req, S, ctx, null) : null;
    if (no) why[o.id] = words(S, ctx, no);
    else { const c = tooDear(S, o, ctx); if (c) { why[o.id] = c; dear[o.id] = true; } }
  }
  if (d.options.every(o => why[o.id])) for (const id of Object.keys(why)) if (dear[id] || !Object.keys(dear).length) delete why[id];
  return why;
}
// The effects as they will really be: conditions judged, and nothing taken that is not there.
function settled(S, list, ctx, left) {
  return live(S, list, ctx).map(e => {
    const out = Object.assign({}, e), k = effectKey(e);
    delete out.if;
    if (STORES.indexOf(k) >= 0 || k === 'manpower') {
      const n = amount(S, e, k), have = left[k] === undefined ? (k === 'manpower' ? Math.floor(S.manpower || 0) : S.res[k]) : left[k];
      if (n < 0) { out[k] = -Math.min(have, -n); if (have < -n) out.all = true; delete out.scale; left[k] = have + out[k]; } else left[k] = have + n;
      if (!out[k]) return null;
    }
    return out;
  }).filter(Boolean);
}
// What had happened before the ruler was asked anything (an effect with  done: true) comes first when an answer is counted. When every
// answer of the card carries it, it belongs to none of them: the card shows it once, above them.
const first = l => (l || []).filter(e => e.done).concat((l || []).filter(e => !e.done));
const twin = e => JSON.stringify(e) + String(e.if || '');
const already = d => { const [a, ...rest] = d.options; return rest.length ? (a.effects || []).filter(e => e.done && rest.every(o => (o.effects || []).some(x => twin(x) === twin(e)))) : []; };
// An answer that moves nothing at all: neither what it shows, nor what it keeps to itself, nor the councillors who had hoped for another one.
// Only what is remembered may be in it. ('story'; js/ui/dom.js says so to the player)
const TOLD = ['flag', 'unflag', 'inc', 'clue', 'chronicle'];
const onlyStory = (S, o, ctx, done) => live(S, o.effects, ctx).filter(e => !done.some(x => twin(x) === twin(e))).concat(live(S, o.hidden, ctx)).every(e => TOLD.indexOf(effectKey(e)) >= 0) && !onItsWay(S, o, ctx);
// The hourglass: something is on its way back to court because of this. What is only added up in silence does not wear it.
// (an answer may say so itself, `more: false`, where the mark would give something away)
const onItsWay = (S, o, ctx) => (typeof o.more === 'boolean' ? o.more : live(S, o.hidden, ctx).concat(live(S, o.effects, ctx)).some(e => effectKey(e) === 'later' || (effectKey(e) === 'do' && e.do === 'roll')));

// ---------------------------------------------------------------------------------------- the lines it would cross
const SIMPLE = STORES.concat(['manpower', 'commons', 'lords', 'keepers', 'honor', 'dread', 'unrest', 'pop', 'fort', 'raze', 'grant', 'debt', 'rel', 'power',
  'war', 'peace', 'pact', 'ally', 'vassal', 'oath', 'keepOath', 'breakOath', 'unit', 'loseMen', 'sellswords', 'loyalty']);
const ESTATE = {
  commons: { the: 'The Commons', low: 'Under 25 there is trouble in the streets.' }, lords: { the: 'The Lords', low: 'Under 25 they begin to plot.' },
  keepers: { the: 'The Keepers', low: 'Under 25 the altars go cold.' },
};
const NAME = { gold: 'gold', grain: 'grain', mat: 'materials', ember: 'Ember' };
// Tries a list of effects on a copy of the realm and says which lines it would cross: [{ text, tone }], worst first, three at most.
// Only what is certain and shown; never what is hidden, and never what the dice will decide.
const COUNTED = ['gold', 'dues', 'bread', 'grain', 'bank', 'siege'];            // dangers that can be reckoned up, and need nobody's opinion
export function foresee(S, list, ctx) {
  const sure = live(S, list, ctx).filter(e => SIMPLE.indexOf(effectKey(e)) >= 0 && e.p !== 'random' && e.p !== 'border');
  if (!sure.length) return [];
  const out = [], add = (w, text, tone, sure) => out.push({ w, text, tone: tone || 'warn', sure: !!sure });       // sure: so plain that it is said even to somebody who is not told what answers bring
  let T;
  try { T = JSON.parse(JSON.stringify(S)); T.dawn = null; T.outcome = {}; applyEffects(T, sure, ctx, []); } catch (e) { return []; }
  for (const h of Object.keys(S.houses || {})) {
    const a = S.houses[h].status, b = T.houses[h].status, kin = ['pact', 'ally', 'vassal'];
    if (a !== b && b === 'war') add(0, 'This means war with ' + HOUSE[h].name + '.', 'warn', true);
    else if (a !== b && kin.indexOf(a) >= 0 && kin.indexOf(b) < 0) add(1, 'This ends your bond with ' + HOUSE[h].name + '.', 'warn', true);
  }
  (S.oaths || []).forEach((o, i) => {
    const now = T.oaths[i] && T.oaths[i].status;
    if (o.status !== 'open' || now === 'open' || !OATHS[o.id]) return;
    const broken = now === 'broken', price = describeEffects(S, OATHS[o.id][now] || [], {}).map(c => c.text).join(', ');
    add(broken ? 1 : 8, (broken ? 'This breaks an oath: ' : 'This keeps an oath: ') + OATHS[o.id].title + '.' + (price ? (broken ? ' It costs ' : ' It brings ') + price + '.' : ''), broken ? 'warn' : 'good', true);
  });
  const old = {};
  for (const x of dangers(S)) old[x.id] = x.fatal;
  for (const x of dangers(T)) if (old[x.id] === undefined || (x.fatal && !old[x.id])) add(x.fatal ? 0 : 3, x.text, 'warn', COUNTED.indexOf(x.id) >= 0);
  const breakAt = difficulty(S).breakAt;
  for (const k of Object.keys(ESTATE)) {
    const a = S.estates[k], b = T.estates[k], E = ESTATE[k];
    if (b < breakAt && a >= breakAt) add(1, E.the + ' would fall to ' + b + '. They may break with you.');
    else if (b < 25 && a >= 25) add(2, E.the + ' would fall to ' + b + '. ' + E.low);
    else if (b >= 75 && a < 75 && !blest(S, k)) add(9, E.the + ' would reach ' + b + '. Their blessing begins.', 'good');
  }
  for (const k of STORES) if (S.res[k] > 0 && T.res[k] <= 0) add(4, 'This leaves you no ' + NAME[k] + '.', 'warn', true);
  const hot = Object.keys(S.prov).filter(p => S.prov[p].owner === 'player'), over = n => hot.filter(p => S.prov[p].unrest < n && T.prov[p].unrest >= n);
  const revolt = over(75), sour = over(50).filter(p => revolt.indexOf(p) < 0), place = l => (l.length > 1 ? cap1(['', '', 'two', 'three', 'four', 'five', 'six'][l.length] || 'many') + ' provinces' : PROVINCES[l[0]].name);
  if (revolt.length) add(3, place(revolt) + ' would be close to revolt.');
  if (sour.length) add(5, place(sour) + ' would be troubled.');
  return out.sort((a, b) => a.w - b.w).slice(0, 3).map(x => ({ text: x.text, tone: x.tone, sure: x.sure }));
}

// a war changes who may still be standing in the hall: nobody asks an enemy for a loan
on('war', S => { if (S.court && S.court.length) sendHome(S); });
// ---------------------------------------------------------------------------------------- answering
// what is said twice is said once: three new notes are three notes, not three times a note
const LINE = 'A new note about your father\'s death', OF = ['', '', 'Two', 'Three', 'Four', 'Five'];
function counted(chips) {
  const n = chips.filter(c => c.text === LINE).length;
  const SUM = /^(.+) ([+-])(\d+)$/, sum = {}, part = c => { const m = c.oath ? null : SUM.exec(c.text); return m ? { k: m[1], n: Number(m[2] + m[3]) } : null; };
  for (const c of chips) { const p = part(c); if (p) sum[p.k] = (sum[p.k] || 0) + p.n; }
  return chips.filter((c, i) => { const p = part(c); const again = c.oath && c.icon !== 'oath' && !SUM.test(c.text) && chips.findIndex(x => x.text === c.text) < i;
    return !(p && !sum[p.k]) && !again && (c.oath || (!chips.some(x => x.oath && x.text === c.text && c.icon === 'oath') && chips.findIndex(x => !x.oath && (p ? (part(x) || {}).k === p.k : x.text === c.text)) === i)); }).map(c => { const p = part(c); return p && sum[p.k] !== p.n ? Object.assign({}, c, { text: p.k + ' ' + (sum[p.k] < 0 ? '-' : '+') + Math.abs(sum[p.k]), tone: c.tone === 'neutral' || !sum[p.k] ? 'neutral' : sum[p.k] > 0 ? 'good' : 'bad' }) : c; }).map(c => (c.text === LINE && n > 1 ? Object.assign({}, c, { text: (OF[n] || String(n)) + ' new notes about your father\'s death' }) : c));
}
const option = (d, k) => (d ? d.options.filter(o => o.id === k)[0] : null);
action('answer', {
  gates: ['rule', 'urgent'],
  check(S, a) {
    const c = typeof a.i === 'number' ? S.court[a.i] : null, d = c && DECISIONS[c.id], o = option(d, a.k);
    if (!d) return 'That matter is no longer before you.';
    if (!o) return 'That is not one of the answers.';
    if (!c.urgent && S.court.some(x => x.urgent)) return GATE_MSG.urgent;
    const off = shut(S, d, c.ctx)[o.id] || null;
    return off && !(a.borrow === true && lent(S, o, c.ctx)) ? off : null;
  },
  run(S, a, ev) {
    const c = S.court[a.i], d = DECISIONS[c.id], o = option(d, a.k), ctx = Object.assign({}, c.ctx), who = speakerOf(S, d, ctx), labels = {};
    for (const x of d.options) labels[x.id] = words(S, ctx, x.label);
    const title = words(S, ctx, d.title), loan = a.borrow === true && shut(S, d, ctx)[o.id] ? lent(S, o, ctx) : null;
    if (loan) borrow(S, loan.n, ev);
    S.court.splice(a.i, 1);
    S.chose[c.id] = o.id;
    const council = verdicts(S, d, ctx, o.id, title, labels[o.id] || '');                                    // what they had expected, before anybody's loyalty moves
    counselled(S, d, ctx, o.id, labels);
    // the words are found while the realm is still as it was when the ruler spoke
    const text = words(S, ctx, o.outcome), said = o.said ? words(S, ctx, o.said) : '\u201C' + labels[o.id] + '\u201D';
    const left = {}, shown = settled(S, first(o.effects), ctx, left), unseen = settled(S, o.hidden, ctx, left), more = onItsWay(S, o, ctx);
    const told = {}, chips = signsOf(S, shown, ctx, told).concat(unseen.reduce((l, e) => l.concat(signsOf(S, [e], ctx, told).map(x => Object.assign({ unseen: true }, x))), []));
    if (loan) chips.push(owing(S, loan.n));
    Object.assign(ctx, { card: c.id, choice: o.id, took: labels[o.id], title });
    S.outcome = { id: c.id, k: o.id, title, scene: sceneOf(S, d, ctx), speaker: who.id, said, text, chips, more, council };
    const from = ev.length;
    applyEffects(S, shown.concat(unseen), ctx, ev);
    watchOaths(S, ev);
    for (const x of ev.slice(from)) if (x.t === 'cue' && x.chips) chips.push.apply(chips, x.chips);
    S.outcome.chips = counted(chips);
    sendHome(S);
    chron(S, title + ': \u201C' + labels[o.id] + '\u201D', 'court');
    S.stats.answers = (S.stats.answers || 0) + 1;
    emit('answer', S, { id: c.id, k: o.id }, ev);
  },
});
// Hook 'outcomeRead' { id, k }: the ruler has read what came of an answer. Whatever had to wait for that (a battle, the end of the reign) begins now.
action('outcome.ok', {
  gates: ['outcome'],
  run(S, a, ev) { const o = S.outcome; S.outcome = null; emit('outcomeRead', S, { id: o.id, k: o.k }, ev); },
});
action('rename', { gates: ['any'], check: (S, a) => (cleanName(a.name, '') ? null : 'A ruler needs a name.'), run(S, a) { S.opts.name = cleanName(a.name, S.opts.name); } });

// ---------------------------------------------------------------------------------------- for the screens
const sceneOf = (S, d, ctx) => pictureOf(S, (typeof d.scene === 'function' ? ask(d.scene, S, ctx, 'hall') : d.scene) || 'hall');
function speakerOf(S, d, ctx) {
  const id = (typeof d.speaker === 'function' ? ask(() => d.speaker(S, ctx), S, ctx, 'none') : d.speaker) || 'none', p = SEATS.indexOf(id) >= 0 ? holder(S, id) : null;
  const own = d.speakerName ? words(S, ctx, d.speakerName) : '';
  const name = own || (p ? p.name + ', ' + SEAT_TITLE[id] : SEATS.indexOf(id) >= 0 ? cap1(deputy(S, id)) :
    HOUSE[id] ? cap1(leaderOf(S, id)) : { liora: 'Liora, your sister', ashwalker: 'The hermit', herald: 'A herald' }[id] || '');
  return { id, name };
}
// Why this has come: the earlier answer behind it. Nothing for what follows in the same season (the ruler was there), and
// nothing where the writer would rather not say (cause: false). A writer may also give the line: cause: 'text' or (S, ctx) => text.
function causeOf(S, d, ctx) {
  if (d.cause === false || !ctx.from || ctx.since === undefined || ctx.since >= S.t) return null;
  if (d.cause) return words(S, ctx, d.cause) || null;
  return ctx.took ? { title: ctx.title || '', took: ctx.took, when: seasonName(ctx.since) + ', Year ' + yearOf(ctx.since) } : null;
}
const owing = (S, n) => describeEffects(S, [{ debt: n }], {})[0];
export function matterInfo(S, i) {
  const c = S.court[i], d = c && DECISIONS[c.id];
  if (!d) return null;
  const ctx = c.ctx, who = speakerOf(S, d, ctx), off = shut(S, d, ctx), urged = urgings(S, d, ctx), expects = expected(S, d, ctx);
  const done = already(d), left = {}, gone = settled(S, done, ctx, left), grave = done.length ? foresee(S, gone, ctx) : [], own = o => first(o.effects).filter(e => !done.some(x => twin(x) === twin(e)));
  const list = {
    i, id: c.id, kind: d.kind, title: words(S, ctx, d.title), scene: sceneOf(S, d, ctx), speaker: who.id, speakerName: who.name,
    text: words(S, ctx, d.text), urgent: !!c.urgent, cause: causeOf(S, d, ctx),
    done: gone.length ? { chips: counted(signsOf(S, gone, ctx)), warn: grave } : null, came: proven(S, d), story: false,
    options: d.options.map(o => {
      const lend = off[o.id] ? lent(S, o, ctx) : null, B = lend ? withLoan(S, lend.n) : S, shown = settled(B, own(o), ctx, Object.assign({}, left));
      return { id: o.id, label: words(S, ctx, o.label), hint: o.hint ? words(S, ctx, o.hint) : '', chips: counted(signsOf(S, off[o.id] && !lend ? own(o) : shown, ctx).concat(lend ? owing(S, lend.n) : [])),
        warn: off[o.id] && !lend ? [] : foresee(B, gone.concat(shown), ctx).filter(w => !grave.some(g => g.text === w.text)), off: off[o.id] || null, lend, more: onItsWay(S, o, ctx), urged: urged[o.id] || [], expects: expects[o.id] || [], story: false };
    }),
  };
  // Said only where it can be said of every answer that shows nothing: beside one that stays silent it would give that one away.
  const bare = list.options.filter(o => !o.chips.length && !o.more && !o.warn.length), quiet = !Object.keys(urged).length && list.options.length > 1 && bare.length > 0 && bare.every(o => onlyStory(S, option(d, o.id), ctx, done));
  if (quiet && bare.length === list.options.length && !list.done) list.story = true; else if (quiet) for (const o of bare) o.story = !o.off;
  return list;
}
export const courtInfo = S => S.court.map((c, i) => matterInfo(S, i)).filter(Boolean);
// the same without the costly parts: titles for the docket
export const docket = S => S.court.map((c, i) => {
  const d = DECISIONS[c.id], who = d && speakerOf(S, d, c.ctx);
  return d ? { i, id: c.id, kind: d.kind, title: words(S, c.ctx, d.title), scene: sceneOf(S, d, c.ctx), speaker: who.id, speakerName: who.name, urgent: !!c.urgent } : null;
}).filter(Boolean);

on('migrate', S => {
  S.court = S.court.filter(c => c && DECISIONS[c.id]).map(c => Object.assign({ ctx: {}, urgent: false }, c));
  S.queue = S.queue.filter(q => q && DECISIONS[q.id]).map(q => Object.assign({ ctx: {} }, q));
});
