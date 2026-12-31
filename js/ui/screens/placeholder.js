// What stands in for screens that are not built yet. Each entry is replaced the moment a real screen, sheet or card
// registers the same id (import it after this file in main.js); nothing here needs removing.
import { screen, sheet, card, matter, S, U } from '../app.js';
import { empty, btn, foot, cinema, decisionCard, outcomeCard, section, rows, row, para, statRow } from '../dom.js';
import { E, ask } from '../../engine-entry.js';

const TAB = {
  map: ['council', 'The table is dark', 'Your borders are cut in the stone. The coals have yet to be laid in them.'],
  court: ['hall', 'The hall is empty', 'Nobody has come before the throne this season.'],
  realm: ['village', 'The realm sleeps', 'Smoke from every chimney, and no word yet from the steward.'],
  host: ['field', 'No banners raised', 'The Marshal has not called the muster.'],
  envoys: ['harbour', 'No riders at the gate', 'The other houses keep their own counsel for now.'],
};
screen({ id: 'placeholder', title: '', render(s, u) { const t = TAB[u.tab] || TAB.map; return empty({ scene: t[0], title: t[1], text: t[2] }); } });

const next = () => {
  const left = (S.court || []).length;
  return left ? { label: 'Next matter \u00B7 ' + left + ' left' } : {};
};
card({
  id: 'decision', kind: 'flow', key: () => String((S.court[matter()] || {}).id),
  render() {
    const i = matter(), d = ask('courtInfo', [], S)[i], n = S.court.length;
    if (!d) return waiting('A matter waits at court', 'It cannot be read yet.');
    return decisionCard(d, { pick: U.pick && U.pick.id === d.id ? U.pick.k : null, count: n > 1 ? (i + 1) + ' of ' + n : '', charge: S.opts.sigil });
  },
});
card({ id: 'outcome', kind: 'flow', key: () => S.outcome.id + S.t, render: () => outcomeCard(S.outcome, { charge: S.opts.sigil, next: next() }) });

const waiting = (title, text) => cinema({ scene: 'hall', title, text, foot: foot({ right: btn({ label: 'Leave to the title', wide: true, u: 'title' }) }) });
card({ id: 'waiting', kind: 'cinema', render: () => waiting('The page is not yet written', 'What happens here is still being set down. Your reign is saved, and will go on from this moment.') });

const NAME = { gold: 'Gold', grain: 'Grain', mat: 'Materials', ember: 'Ember' };
sheet({
  id: 'seasonend', size: 'half', title: () => ((S.court || []).length ? 'The season cannot end yet' : 'End the ' + E.seasonName(S.t).toLowerCase() + '?'), sub: () => 'Year ' + E.yearOf(S.t),
  render() {
    const stop = ask('blockers', [], S), risks = ask('advice', [], S).filter(a => a.level === 'risk' || a.level === 'idle').slice(0, 4);
    if (stop.length) return rows(stop.map(b => row({ title: b.text, u: 'go:' + b.go, go: true })));
    return section('Before you do', risks.length ? rows(risks.map(a => row({ title: a.text, u: 'go:' + a.go, go: true }))) : para('All is in hand.')) +
      (S.res ? section('In the stores', Object.keys(NAME).map(k => statRow({ icon: k, label: NAME[k], value: S.res[k] || 0 })).join('')) : '');
  },
  foot: () => foot({ left: btn({ label: 'Not yet', u: 'close' }), right: (S.court || []).length ? btn({ kind: 'primary', label: 'Open court', u: 'go:court' })
    : btn({ kind: 'primary', label: 'End the season', a: { type: 'endSeason' }, why: E.ACTIONS.endSeason ? null : 'The year cannot turn yet.' }) }),
});
