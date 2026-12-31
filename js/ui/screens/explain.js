// What a word means, in a small bubble beside it (word:<id>), and everything on a card explained at once behind its (i)
// (sheet:explain). The words are in js/ui/words.js, the signs in js/ui/signs.js.
import { sheet, command, afterRender, set, matter, settings, S, U } from '../app.js';
import { ask } from '../../engine-entry.js';
import { audio } from '../audio.js';
import { btn, foot, row, rows, section, say, chip } from '../dom.js';
import { meaning, wordsIn, learnt } from '../words.js';
import { kindOf, means, shown } from '../signs.js';

let open = null;
export function shut() { if (!open) return; open.box.remove(); open.el.classList.remove('open'); open = null; }
command('word', ([id], el) => {
  const again = open && open.el === el, m = meaning(S, id);
  shut();
  if (again || !m || !el) return;
  const stage = document.getElementById('stage'), s = stage.getBoundingClientRect(), r = el.getClientRects()[0] || el.getBoundingClientRect(), above = r.top - s.top > s.height * 0.42, box = document.createElement('aside');
  box.className = 'meaning' + (above ? ' above' : '');
  box.setAttribute('role', 'status');
  box.innerHTML = '<b>' + say(m.title) + '</b><p>' + say(m.text) + '</p>';
  box.style[above ? 'bottom' : 'top'] = (above ? s.bottom - r.top : r.bottom - s.top) + 11 + 'px';
  box.style.setProperty('--x', Math.max(28, Math.min(s.width - 28, (r.left + r.right) / 2 - s.left)) - 12 + 'px');
  stage.appendChild(box);
  el.classList.add('open');
  open = { el, box };
  audio.cue('tap');
  set('words', learnt(id));
});
// the next touch anywhere puts it away, and does what it would have done
document.addEventListener('pointerdown', e => { if (open && !(e.target.closest && e.target.closest('.word'))) shut(); }, true);
document.addEventListener('scroll', shut, true);
document.addEventListener('keydown', e => { if (open && e.key === 'Escape') shut(); });
globalThis.addEventListener('resize', shut);
afterRender(() => { if (open && !open.el.isConnected) shut(); });

// the card on the table: what becomes of a town that has just been won, or a matter at court
const card = () => { if (S.aftermath && !S.battle) return ask('aftermathInfo', null, S); const i = matter(); return i >= 0 ? ask('courtInfo', [], S)[i] : null; };
sheet({
  id: 'explain', size: 'full', over: true, title: 'What this means',
  render() {
    const d = card(), words = d ? wordsIn([d.speakerName, d.text].concat(d.options.map(o => o.label + '. ' + o.hint)).join('. ')).map(id => meaning(S, id)) : [], had = {}, signs = [];
    for (const o of d ? (d.done ? [d.done] : []).concat(d.options) : []) for (const c of shown(o.chips)) { const k = kindOf(c), key = k + (/[\-\u2212]\s?\d/.test(c.text) ? '-' : '+'); if (k && means(c) && !had[key]) { had[key] = true; signs.push(c); } }
    return (words.length ? section('On this card', '<div class="meanings">' + words.map(w => '<div><b>' + say(w.title) + '</b><p>' + say(w.text) + '</p></div>').join('') + '</div>') : '') +
      (signs.length ? section('Its signs', '<div class="meanings">' + signs.map(c => '<div>' + chip(c) + '<p>' + say((['income', 'company'].indexOf(kindOf(c)) >= 0 && c.why) || means(c)) + '</p></div>').join('') + '</div>') : '') +
      (settings.blind ? '<p class="small">You have chosen not to see beforehand what an answer brings. The menu can change that.</p>' : '') +
      section('More', rows([row({ title: 'How answers work', u: 'sheet:help:choices', go: true }), row({ title: 'Read the opening again', sub: 'Who you are, and what this is about.', u: 'opening:read', go: true })]));
  },
  foot: () => foot({ right: btn({ label: U.sheets.length > 1 ? 'Back' : 'Close', wide: true, u: 'back' }) }),
});
