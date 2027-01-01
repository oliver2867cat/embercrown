// The end of a reign: which ending, what is counted, what is remembered, and the slides that tell it.
// The words are in data/epilogue.js. SPOILERS there; the sums below say nothing of them.
import { effect, on, emit, clamp, chron, cue } from './core.js';
import { fmt } from './events.js';
import { ENDINGS, SLIDES, EPITHETS } from './data/epilogue.js';
import { RANKS } from './data/ranks.js';
import { difficulty } from './data/difficulty.js';
import { heldIds, goldIncome, revealed } from './ledger.js';
import { settleAll, oathInfo } from './oaths.js';
import { hashSeed } from './rng.js';

// The pages after the closing card, in the order they are told: [group, how many it may have]. In the groups marked
// `mix` pages of the same weight are drawn by the reign's seed, so that two reigns alike are not told alike.
export const GROUPS = [['realm', 1], ['map', 2, 'mix'], ['estates', 1], ['price', 2], ['vow', 1], ['houses', 2, 'mix'], ['council', 3, 'mix'], ['people', 3, 'mix'], ['north', 1], ['liora', 1], ['mother', 1], ['ruler', 1]];
export const MOST_PAGES = 16;
// When there are too many, the groups that tell several give one up first; these are never cut.
const KEEP = ['realm', 'liora', 'mother', 'ruler'];
const BONUS = { candles: 600, quenched: 500, kindling: 400, tyrant: 300 };
export const REMEMBERED = [[3500, 'remembered in every house'], [2800, 'the last wall of the North'], [2000, 'a good {ruler}'], [1200, 'a {ruler} in hard times'], [-1e9, 'a name that nobody remembers']];

const known = id => Object.prototype.hasOwnProperty.call(ENDINGS, id);
effect('end', {
  valid: e => (known(e.end) ? null : 'unknown ending: ' + e.end),
  describe: () => null,
  // inside an answer the ruler reads what came of it first
  apply(S, e, ctx, ev) { if (S.outcome) S.flags.ends = e.end; else emit('end', S, { ending: e.end }, ev); },
});
on('outcomeRead', (S, x, ev) => {
  const id = S.flags.ends;
  if (!id) return;
  delete S.flags.ends;
  emit('end', S, { ending: id }, ev);
});

// Every line of the legacy, before the factor and the ending: [{ id, label, n, note }]; note says in a few words what was counted. The cold road keeps its mouth shut until the ruler knows.
export function legacyLines(S) {
  const held = heldIds(S), sum = f => held.reduce((n, id) => n + f(S.prov[id]), 0), n = held.length || 1, share = S.stats.spared === undefined ? 1 : S.stats.spared;
  const friends = Object.keys(S.houses || {}).filter(h => S.houses[h].alive !== false && ['ally', 'vassal'].indexOf(S.houses[h].status) >= 0).length;
  const greyed = Object.keys(S.prov).filter(id => S.prov[id].owner === 'grey').length, all = Object.keys(S.prov).length;
  const count = (k, one, many) => k + ' ' + (k === 1 ? one : many), owed = Math.round(S.debt.owed || 0), burned = Math.round(S.ashOwn || 0), out = (S.grey && S.grey.quenched) || 0;
  const list = [
    ['realm', 'The realm', 40 * held.length + 4 * sum(p => p.pop) * share, count(held.length, 'province', 'provinces') + ' of your own, and the people in ' + (held.length === 1 ? 'it' : 'them') + '.'],
    ['wealth', 'Wealth', clamp(2 * goldIncome(S).total + S.res.gold / 10 - S.debt.owed / 5, 0, 500), 'What came in every season, and what you had saved' + (owed ? ', less a part of what you owed.' : '.')],
    ['people', 'The people', S.estates.commons + S.estates.lords + S.estates.keepers + Math.max(0, 50 - sum(p => p.unrest) / n), 'The Commons, the lords and the Keepers, and how quiet your towns were.'],
    ['name', 'Your name', 3 * S.honor, 'Your honour, which stood at ' + Math.round(S.honor) + '.'],
    ['works', 'Great works', 25 * S.works.done.length, S.works.done.length ? count(S.works.done.length, 'work', 'works') + ' finished.' : 'None was finished.'],
    ['friends', 'Friends', 40 * friends, friends ? count(friends, 'house', 'houses') + ' sworn or allied to you.' : 'No house was sworn or allied to you.'],
    ['cold', 'The price of the fire', Math.max(0, 300 - 2 * S.ashOwn) + 60 * out, (burned ? 'The warmth that you used was taken from people.' : 'You hardly used the magic fire.') + (out ? ' ' + count(out, 'Hearth', 'Hearths') + ' that you put out.' : '')],
    ['land', 'The land that is left', 20 * (all - greyed), count(all - greyed, 'province', 'provinces') + ', yours or not, that the mist didn\'t take.'],
  ];
  const dark = id => id === 'cold' && !revealed(S);
  return list.map(x => ({ id: x[0], label: dark(x[0]) ? 'One more thing' : x[1], n: Math.round(x[2]), note: dark(x[0]) ? 'This was counted too. You never found out what it was.' : x[3], hidden: dark(x[0]) }));
}
export function legacy(S, ending) {
  const lines = legacyLines(S), D = difficulty(S), base = lines.reduce((n, l) => n + l.n, 0) * (D.score || 1);
  return { lines, factor: D.score || 1, bonus: BONUS[ending] || 0, score: Math.round(BONUS[ending] ? base + BONUS[ending] : base / 2) };
}
const test = (f, S, c) => { try { return !f || !!f(S, c); } catch (e) { return false; } };
const words = (S, x, c) => { try { return fmt(S, c || {}, x); } catch (e) { return ''; } };

// Which pages a reign is told. Each group takes its weightiest pages, never two about the same person or house (`of`);
// when the book grows too long, the lightest pages go first and the last page of all never does.
export function pagesOf(S, ending) {
  const c = { ending }, lot = s => hashSeed((S.seed || 0) * 7919 + ':' + s.id);        // the seed first: with the id first it was always the same few
  let told = [];
  GROUPS.forEach(([group, most, mix], at) => {
    const seen = {};
    const fit = SLIDES.map((s, n) => ({ s, n: mix ? lot(s) : n, pri: s.pri || 1, at })).filter(x => x.s.group === group && test(x.s.when, S, c))
      .filter(x => { if (!x.s.of) return true; if (seen[x.s.of]) return false; seen[x.s.of] = true; return true; });
    told = told.concat(fit.sort((a, b) => a.pri - b.pri || a.n - b.n).slice(0, most));
  });
  while (told.length > MOST_PAGES) {
    const many = g => told.filter(x => x.s.group === g).length, can = told.filter(x => KEEP.indexOf(x.s.group) < 0), pool = can.some(x => many(x.s.group) > 1) ? can.filter(x => many(x.s.group) > 1) : can;
    const worst = Math.max(...pool.map(x => x.pri)), most = Math.max(...pool.filter(x => x.pri === worst).map(x => many(x.s.group)));
    told.splice(told.indexOf(pool.filter(x => x.pri === worst && many(x.s.group) === most).pop()), 1);
  }
  return told.map(({ s }) => ({ id: s.id, group: s.group, title: words(S, s.title, c), text: words(S, s.text, c), scene: s.scene || 'hall' })).filter(s => s.text);
}

on('end', (S, x, ev) => {
  if (S.over) return;
  const E = known(x.ending) ? ENDINGS[x.ending] : { title: 'The end of the reign', win: false, scene: 'ashes', text: '' };
  settleAll(S, ev);
  const L = legacy(S, x.ending), st = S.stats, seasons = S.t + 1, years = Math.max(1, Math.round(seasons / 4));
  const c = { ending: x.ending }, slides = pagesOf(S, x.ending), by = EPITHETS.filter(e => test(e.when, S, c))[0];
  S.over = {
    ending: x.ending, win: !!E.win, title: E.title, text: words(S, E.text, c), scene: E.scene || 'ashes', t: S.t, years, span: years === 1 ? 'one year' : years + ' years',
    score: L.score, lines: L.lines, factor: L.factor, bonus: L.bonus, remembered: words(S, REMEMBERED.filter(r => L.score >= r[0])[0][1]),
    epithet: by ? words(S, by.text) : '', oaths: oathInfo(S).filter(o => o.status !== 'open').map(o => ({ title: o.title, to: o.toName || '', status: o.status })).reverse(), slides, rank: RANKS[Math.max(0, S.rank || 0)].title,
    counts: [['Provinces held', heldIds(S).length], ['Oaths kept', st.oathsKept || 0], ['Oaths broken', st.oathsBroken || 0], ['Battles won', st.battlesWon || 0], ['Ember drawn', st.emberSpent || 0], ['Matters judged', st.answers || 0]]
      .map(c => ({ label: c[0], n: c[1] })),
  };
  // nothing else is waiting any more
  S.court = []; S.queue = []; S.pendingBattles = []; S.outcome = null; S.report = null; S.aftermath = null;
  chron(S, E.title + '.', 'act');
  cue(ev, E.win ? 'victory' : 'defeat');
});
