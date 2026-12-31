// The last word before a season is over: what is still open, what the books expect, and what will be finished.
import { S, sheet, pressing } from '../app.js';
import { E, ask } from '../../engine-entry.js';
import { btn, foot, row, rows, section, para, mark, signed } from '../dom.js';

const STORE = [['gold', 'Gold'], ['grain', 'Grain'], ['mat', 'Materials'], ['ember', 'Ember']];
const ICON = { risk: 'warning', idle: 'hourglass' };
// What threatens the realm now, worst first, in full words, and where each can be seen to
const GO = { gold: 'sheet:account:gold', dues: 'sheet:account:gold', grain: 'sheet:account:grain', bread: 'sheet:account:grain', commons: 'seg:realm:overview', lords: 'seg:realm:overview', keepers: 'seg:realm:overview' };
export function threatRows(most) {
  const list = ask('dangers', [], S).slice(0, most || 4);
  return list.map(d => { const go = d.p ? 'select:prov:' + d.p : GO[d.id]; return row({ lead: mark(d.icon || 'warning', 18), title: d.text, tone: d.bad ? 'bad' : '', u: go ? 'go:' + go : null, go: !!go }); });
}
const stops = () => ask('blockers', [], S);
const item = (name, text, go) => row({ lead: mark(name, 18), title: text, u: 'go:' + go, go: true });

sheet({
  id: 'seasonend', size: 'half', title: () => (stops().length ? 'The season cannot end yet' : 'End the ' + E.seasonName(S.t).toLowerCase() + '?'), sub: () => 'Year ' + E.yearOf(S.t),
  render() {
    const stop = stops(), bad = ask('dangers', [], S).slice(0, 4), told = a => bad.some(d => d.id === a.id || (d.p && a.go === 'select:prov:' + d.p)), open = pressing().filter(a => !told(a)).slice(0, 4), L = ask('ledger', null, S), soon = ask('finishing', [], S);
    if (stop.length) return rows(stop.map(b => item('warning', b.text, b.go)));
    return (bad.length ? section('What threatens you', '<div class="before threats">' + rows(threatRows(4)) + '</div>') : '') + (bad.length && !open.length ? '' : section('Before you do', open.length ? '<div class="before">' + rows(open.map(a => item(ICON[a.level], a.text, a.go))) + '</div>' : '<p class="quiet-line">All is in hand.</p>')) +
      (L ? section('What the season should bring', '<div class="bring">' + STORE.map(([k, name]) => '<span class="' + (L[k].net > 0 ? 'good' : L[k].net < 0 ? 'bad' : '') + '">' + mark(k, 18) + '<b>' + signed(L[k].net) + '</b><i>' + name + '</i></span>').join('') + '</div>') : '') +
      (soon.length ? section('Finished by then', para(soon.map(f => f.text).join('\n'))) : '');
  },
  foot() {
    const stop = stops();
    return foot({ left: btn({ label: 'Not yet', u: 'close' }), right: !stop.length ? btn({ kind: 'primary', label: 'End the season', a: { type: 'endSeason' } })
      : (S.court || []).length ? btn({ kind: 'primary', label: 'Open court', u: 'go:court' }) : btn({ kind: 'primary', label: 'See to it', u: 'go:' + stop[0].go }) });
  },
});
