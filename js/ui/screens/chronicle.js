// The chronicle: every line of the reign, newest first, set to be read like a book.
import { S, sheet } from '../app.js';
import { E } from '../../engine-entry.js';
import { say, icon, btn, foot, empty } from '../dom.js';
import { rulerName } from './title.js';

const MARK = { court: 'court', oath: 'oaths', war: 'battle', work: 'work', gold: 'gold', omen: 'fog', event: 'realm' };
// An answer is kept as  title: “what was said”  and reads better as two lines than as one.
function line(c) {
  if (c.kind === 'act') return '<li class="past-act">' + say(c.text.replace(/\.$/, '')) + '</li>';
  const m = c.kind === 'court' && /^(.*?): (\u201C[\s\S]*\u201D)$/.exec(c.text);
  return '<li class="past ' + (MARK[c.kind] ? c.kind : 'event') + '">' + icon(MARK[c.kind] || MARK.event, { size: 18 }) + (m ? '<p>' + say(m[1]) + '<i>' + say(m[2]) + '</i></p>' : '<p>' + say(c.text) + '</p>') + '</li>';
}
function year(y, list, open) {
  const seasons = [];
  for (const c of list) { const last = seasons[seasons.length - 1]; if (last && last.t === c.t) last.lines.push(c); else seasons.push({ t: c.t, lines: [c] }); }
  return '<section class="year fold' + (open ? ' open' : '') + '"><button type="button" class="year-head" data-u="fold" aria-expanded="' + open + '"><span>Year ' + y + '</span>' + icon('chevron-down', { size: 18 }) + '</button><div class="fold-in">' +
    seasons.map(s => '<h3>' + E.seasonName(s.t) + '</h3><ul>' + s.lines.map(line).join('') + '</ul>').join('') + '</div></section>';
}
sheet({
  id: 'chronicle', size: 'full', over: true, title: 'The chronicle', sub: () => 'The reign of ' + rulerName(S.opts),
  render() {
    const all = (S.chronicle || []).slice().reverse(), years = [];
    if (!all.length) return empty({ icon: 'chronicle', title: 'The first page is blank', text: 'What you do will be written here.' });
    for (const c of all) { const y = E.yearOf(c.t), last = years[years.length - 1]; if (last && last.y === y) last.list.push(c); else years.push({ y, list: [c] }); }
    return '<div class="chronicle">' + years.map((x, i) => year(x.y, x.list, i < 2)).join('') + '</div>';
  },
  foot: () => foot({ right: btn({ label: 'Close', wide: true, u: 'back' }) }),
});
