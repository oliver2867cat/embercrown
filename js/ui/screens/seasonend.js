// The last word before a season is over: what is still open, what the books expect, and what will be finished.
import { S, sheet } from '../app.js';
import { E, ask } from '../../engine-entry.js';
import { btn, foot, row, rows, section, para, mark, signed } from '../dom.js';

const STORE = [['gold', 'Gold'], ['grain', 'Grain'], ['mat', 'Materials'], ['ember', 'Ember']];
const ICON = { risk: 'warning', idle: 'hourglass' };
const stops = () => ask('blockers', [], S);
const item = (name, text, go) => row({ lead: mark(name, 18), title: text, u: 'go:' + go, go: true });

sheet({
  id: 'seasonend', size: 'half', title: () => (stops().length ? 'The season cannot end yet' : 'End the ' + E.seasonName(S.t).toLowerCase() + '?'), sub: () => 'Year ' + E.yearOf(S.t),
  render() {
    const stop = stops(), open = ask('advice', [], S).filter(a => a.level === 'risk' || a.level === 'idle').slice(0, 4), L = ask('ledger', null, S), soon = ask('finishing', [], S);
    if (stop.length) return rows(stop.map(b => item('warning', b.text, b.go)));
    return section('Before you do', open.length ? '<div class="before">' + rows(open.map(a => item(ICON[a.level], a.text, a.go))) + '</div>' : '<p class="quiet-line">All is in hand.</p>') +
      (L ? section('What the season should bring', '<div class="bring">' + STORE.map(([k, name]) => '<span class="' + (L[k].net > 0 ? 'good' : L[k].net < 0 ? 'bad' : '') + '">' + mark(k, 18) + '<b>' + signed(L[k].net) + '</b><i>' + name + '</i></span>').join('') + '</div>') : '') +
      (soon.length ? section('Finished by then', para(soon.map(f => f.text).join('\n'))) : '');
  },
  foot() {
    const stop = stops();
    return foot({ left: btn({ label: 'Not yet', u: 'close' }), right: !stop.length ? btn({ kind: 'primary', label: 'End the season', a: { type: 'endSeason' } })
      : (S.court || []).length ? btn({ kind: 'primary', label: 'Open court', u: 'go:court' }) : btn({ kind: 'primary', label: 'See to it', u: 'go:' + stop[0].go }) });
  },
});
