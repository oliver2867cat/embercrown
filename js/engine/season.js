// The turning of the season: the endSeason action, the day the date changes (step 800), and the dawn report (step 950).
import { action, step, emit, runSeason, gate, GATE_MSG, tell, chron, raise, clamp, cue, seasonOf } from './core.js';
import { RANKS } from './data/ranks.js';
import { DEBT, ECON } from './data/buildings.js';
import { ESTATES } from './data/ids.js';
import { difficulty } from './data/difficulty.js';
import { HOUSE } from './data/houses.js';
import { SAY as NORTH_SAY } from './data/north.js';
import { heldIds, rankOf, titleShift, reckon, afterWorks, creditLimit, up, status, ledger, lastEvening } from './ledger.js';
import { bankCallDue, bankCallAmount } from './economy.js';

const N = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
// everything that stands between the player and the end of the season, worst first: [{ text, go }], go being a data-u command
export function blockers(S) {
  const g = gate(S), out = [], n = (S.court || []).length;
  if (g === 'over') return [{ text: GATE_MSG.over, go: 'close' }];
  if (S.battle) out.push({ text: 'The battle is not settled.', go: 'close' });
  if (S.aftermath) out.push({ text: 'Decide what follows the battle.', go: 'close' });
  if (S.outcome) out.push({ text: 'Read what came of your decision.', go: 'close' });
  if (S.pendingBattles && S.pendingBattles.length) out.push({ text: 'Your lands are under attack.', go: 'close' });
  if (n) out.push({ text: (N[n] || n) + (n === 1 ? ' matter waits' : ' matters wait') + ' in court.', go: 'tab:court' });
  return out;
}

action('endSeason', {
  gates: ['rule'],
  check(S) { const b = blockers(S); return b.length ? b[0].text : null; },
  run(S, a, ev) {
    // The last evening is not an ordinary season. Whoever hears 'beforeSeason' may set taken, and then no step runs.
    const x = { taken: false };
    emit('beforeSeason', S, x, ev);
    if (x.taken) return;
    S.dawn = { gold: S.res.gold, grain: S.res.grain, mat: S.res.mat, ember: S.res.ember };
    runSeason(S, ev);
    cue(ev, 'season', { t: S.t });
  },
});
action('report.ok', {
  gates: ['any'],
  check: S => (S.report ? null : 'There is no report to put away.'),
  run(S) { S.report = null; },
});

// ---------------------------------------------------------------------------------------- step 800: the date
step(800, 'advance', (S, ev) => {
  S.t += 1;
  S.traded = { grain: 0, mat: 0 };
  S.ashNow = 0;
  for (const id of heldIds(S)) if (S.prov[id].how !== 'core') S.prov[id].held += 1;
  const over = defeat(S, ev);
  if (over) { endReign(S, over, ev); return; }
  const r = rankOf(S).rank;
  if (r > S.rank) {
    const top = Math.max(S.topRank || 0, S.rank || 0);                 // a reign begun before topRank was kept knows only its rank
    for (let n = top + 1; n <= r; n++) chron(S, 'You became ' + RANKS[n].title + '.', 'event');
    if (r > top) { S.topRank = r; raise(S, 'new_crown', { n: r }, true, ev); } else tell(ev, 'You hold enough land again to be ' + RANKS[r].title + '.', 'good', 'crown', null, titleShift(S, S.rank, r).join(' '));
  } else if (r < S.rank) tell(ev, 'You no longer hold enough land to be ' + RANKS[S.rank].title + '. You are ' + RANKS[r].title + ' again.', 'bad', 'crown', null, titleShift(S, S.rank, r).join(' '));
  S.rank = r;
  if (bankCallDue(S)) raise(S, 'bank_call', { n: bankCallAmount(S) }, true, ev);
  emit('seasonStart', S, { t: S.t }, ev);
});

// The realm's own ways to end: famine, bankruptcy, the loss of the hall. Returns an ending id or null.
function defeat(S, ev) {
  const D = difficulty(S), hall = S.prov.cinderfell.owner;
  if (hall !== 'player' && !S.flags.walls_fell) return hall === 'grey' ? 'ash' : 'conquered';
  if (S.famine >= D.famineAt) {
    if (!D.forgive || S.flags.famine_forgiven) return 'famine';
    S.flags.famine_forgiven = true; S.famine = 0;
    for (const id of heldIds(S)) S.prov[id].pop = Math.max(0.5, Math.round(S.prov[id].pop * 90) / 100);
    S.estates.commons = clamp(S.estates.commons - 5, 0, 100);
    tell(ev, 'That was nearly the end. One person in ten has died of hunger. You won\'t get a second chance.', 'bad', 'grain');
    chron(S, 'The hungry year. One person in ten died.', 'event');
  }
  if (S.debt.broken) {
    S.debt.broken = false;
    if (!D.forgive || S.flags.bank_forgiven) return 'bankrupt';
    S.flags.bank_forgiven = true; S.debt.missed = 0;
    S.debt.owed = Math.min(S.debt.owed, Math.max(DEBT.creditBase, Math.floor(creditLimit(S))));
    S.estates.lords = clamp(S.estates.lords - 10, 0, 100); S.honor = clamp(S.honor - 10, 0, 100);
    tell(ev, 'The bank came to take your crown, and your lords paid for you. They won\'t do it a second time.', 'bad', 'gold');
    chron(S, 'The lords bought your crown back from the bank. They still talk about it.', 'event');
  }
  return null;
}
export function endReign(S, ending, ev) {
  emit('end', S, { ending }, ev);
  if (!S.over) S.over = { ending, win: false };           // nobody was listening (tests), so say the least there is to say
}

// ---------------------------------------------------------------------------------------- never dead without warning
// What could end the reign at the close of this season, or hurt it badly, as things stand now. fatal: the reign itself is
// at stake. Used by the dawn report, and by anyone who gives advice.
// [{ id, k, p /* where, or null */, t /* when it comes */, text, bad, fatal, icon, h? }], worst first, never two about the same place and the same enemy.
// Where a house comes for a place of yours, threat.js adds how many they are and what would turn them back: { n, need, brief, more }.
// What the powers mean to do is added by houseDangers() in houses.js, through the hook 'dangers'.
export { lastEvening };
export function dangers(S) {
  if (S.over || lastEvening(S)) return [];
  const out = [], D = difficulty(S), add = (id, fatal, text, icon, p) => out.push({ id, k: id, p: p || null, t: S.t + 1, text, bad: fatal, fatal, icon }), last = !D.forgive;
  const V = afterWorks(S), autumn = seasonOf(S.t) === 2, fair = reckon(V, 1), R = autumn ? reckon(V, 0.85) : fair;       // plan for the worst harvest there is
  if (R.hole) {
    const owed = S.debt.owed + up(R.hole * (1 + DEBT.arrearsPenalty)), limit = Math.max(DEBT.creditBase, creditLimit(S) - 16);   // 16: what the shame of it takes off your credit
    const fatal = S.debt.missed + 1 >= DEBT.arrearsLimit || owed > DEBT.bankruptAt * limit;
    if (fatal) add('gold', true, 'The treasury is ' + R.hole + ' gold short for this season, and the bank will not carry you again. Find the gold before the season ends, or it takes the crown.', 'gold');
    else add('gold', false, 'The treasury will come up ' + R.hole + ' gold short this season. Sell something, or send a company home.', 'gold');
  }
  for (const h of R.unpaid) add('dues', false, 'When this season ends, there will not be enough gold left to pay ' + HOUSE[h].name + ' what you promised. They will take it badly.', 'gold');
  if (fair.bought && !R.short) add('bread', false, 'The stores are ' + fair.bought + ' grain short for this season. Your clerks will buy it dear, for ' + fair.bill + ' gold.' + (S.stats.dearBread ? '' : ' More fields, or the Exchange in good time, would cost less.'), 'grain');
  if (R.short) {
    const n = Math.round(R.short * R.need), gain = R.short >= ECON.famine[1] ? 2 : R.short >= ECON.famine[0] ? 1 : 0;
    if (S.famine + gain >= D.famineAt) add('grain', true, 'People are starving. Find ' + n + ' more grain before the season ends, or ' + (last || S.flags.famine_forgiven ? 'the reign ends with it.' : 'one in ten will die.'), 'grain');
    else if (fair.short) add('grain', false, 'The stores are ' + Math.round(fair.short * fair.need) + ' grain short for this season. Buy bread, or eat less.', 'grain');
    else add('grain', false, 'If the harvest is thin, there will not be enough bread this autumn.', 'grain');
  }
  const RISE = { commons: 'The Commons are about to rise. Bread, lighter taxes or the dole might still stop it.', lords: 'The Lords are about to move against you. A feast, or lighter taxes, might still stop it.',
    keepers: 'The Keepers are about to break with you. An endowment, or a miracle, might still stop it.' };
  for (const k of ESTATES) if (S.strain[k] > 0 && S.estates[k] < D.breakAt) add(k, true, RISE[k], k);
  if (bankCallDue(Object.assign({}, S, { t: S.t + 1 }))) {
    const owed = S.debt.owed + fair.loan + (fair.hole ? up(fair.hole * (1 + DEBT.arrearsPenalty)) : 0), n = bankCallAmount({ debt: { owed } }), have = Math.max(0, Math.round(ledger(S).gold.have));      // with what this season will add to it, after the ranks are filled: the sum in the account
    add('bank', false, 'Next season the bank will ask for half of what you owe it, about ' + n + ' gold. ' + (have >= n ? 'If nothing changes, there will be ' + have + ' gold in your treasury by then.' : 'If nothing changes, there will be only ' + have + ' gold in your treasury. You could refuse' + (status(S, 'merrow') === 'war' ? '.' : ', or bargain.')), 'gold');
    out[out.length - 1].n = n;
  }
  if ((S.armies || []).some(a => a.owner !== 'player' && a.siege && a.at === 'cinderfell')) add('siege', true, 'Cinderfell, your capital, is under siege. Drive them off, or you lose the hall, and the crown with it.', 'fort', 'cinderfell');
  for (const id of heldIds(S)) if (S.prov[id].rage > 0) { add('revolt', false, 'One more season like this and there will be open revolt. Send a company, or lighten the law.', 'unrest', id); break; }
  emit('dangers', S, { out });
  return out.sort((a, b) => b.fatal - a.fatal || b.bad - a.bad);
}

// ---------------------------------------------------------------------------------------- step 950: the dawn report
const WEIGHT = { first: 0.5, bad: 1, warn: 2, oath: 3, good: 4, neutral: 5 };
export const REPORT_LINES = 8;
const GENERAL = [NORTH_SAY.never, ' ' + NORTH_SAY.remedy.none, ' ' + NORTH_SAY.remedy.ward, ' Nobody has signed anything.'];
step(950, 'report', (S, ev) => {
  const lines = dangers(S).filter(d => !d.fresh).map(d => ({ text: d.text, more: d.brief, tone: d.bad ? 'bad' : 'warn', icon: d.icon, w: d.fatal ? 0 : d.bad ? WEIGHT.bad : WEIGHT.warn })), seen = {};
  for (const e of ev) if (e.t === 'report' && !(e.p && S.prov[e.p].owner !== 'player')) lines.push({ text: e.text, more: e.more, tone: e.tone, icon: e.icon, w: e.first ? WEIGHT.first : WEIGHT[e.tone] || 5 });
  const best = lines.map((l, i) => ({ l, i })).filter(x => !seen[x.l.text] && (seen[x.l.text] = true)).sort((a, b) => a.l.w - b.l.w || a.i - b.i)
    .slice(0, REPORT_LINES).map(x => Object.assign({ text: x.l.text, tone: x.l.tone, icon: x.l.icon }, x.l.more ? { more: x.l.more } : {}));
  // what is true of all of them is said with the first
  const general = {};
  for (const l of best) for (const s of GENERAL) if (l.text.indexOf(s) > 0) { if (general[s]) l.text = l.text.replace(s, '').trim(); general[s] = true; }
  // The books say what the season itself did. Whatever came after them (the wounded, a raid) goes on one last line, so
  // that the lines always add up to the difference the player sees.
  const books = S.books || {}, had = S.dawn || S.res, ledger = {};
  for (const k of ['gold', 'grain', 'mat', 'ember']) {
    const ls = books[k] ? books[k].lines.slice() : [], rest = S.res[k] - had[k] - ls.reduce((n, l) => n + l.n, 0);
    if (rest) ls.push({ k: 'rest', label: 'Everything else', n: rest });
    ledger[k] = { had: had[k], have: S.res[k], net: S.res[k] - had[k], lines: ls };
  }
  S.report = { t: S.t, lines: best, ledger };
  delete S.books; delete S.dawn;
});
