// The Hearth: what the fire will do, what it asks for it, where it is worked, and the Hearths that burn for the ruler.
// The rules decide what may be known: `price`, `tally` and `quench` are drawn when they are given and at no other time.
import { ask } from '../../engine-entry.js';
import { sheet, command, dialogDef, dispatch, render, saveU, closeSheets, S, U } from '../app.js';
import { audio } from '../audio.js';
import { burst, calm } from '../fx.js';
import { say as esc, curly, num, signed, hero, medal, section, btn, foot, chips, effectRows, icon, seal, sigil, radio, para, plural, countWord } from '../dom.js';

const FACE = { calm: 'clear' };                    // where the rules' mark is an estate and not a drawing
const info = () => ask('miraclesInfo', null, S);
const key = t => t.p || t.house;
// Where a miracle would be worked: what the ruler chose, or the place that needs it most (the rules put it first)
function target(m) {
  if (!m.targets) return null;
  const want = (U.realm.at || {})[m.id], ok = m.targets.filter(t => !t.off);
  return ok.filter(t => key(t) === want)[0] || ok[0] || null;
}
const ember = n => '<span class="embers" aria-hidden="true">' + icon('ember', { size: 16 }).repeat(Math.min(6, n)) + '</span><span>' + n + ' Ember</span>';
// Every Ember the Hearths can hold, as coals in the bowl. Past thirty the eye stops counting and the figure is enough.
const bowl = I => (I.cap > 30 || !I.cap ? '' : '<div class="bowl" aria-hidden="true">' + Array.from({ length: I.cap }, (_, i) => '<i class="' + (i < I.ember ? 'on' : '') + '"></i>').join('') + '</div>');

// resting: the one reason that holds for all of them stands beside the keeper's name, and is not said again under each
function miracle(m, on, resting) {
  const t = target(m), cs = t && t.chips ? t.chips.concat(m.chips.filter(c => c.tone === 'bad')) : m.chips;
  const head = '<button type="button" class="mir-head" aria-expanded="' + on + '" data-u="mir:' + m.id + '">' + medal(FACE[m.id] || m.icon, m.off ? 'locked' : 'open', 44) + '<span class="mir-names"><span class="mir-name">' + esc(m.name) + '</span><span class="mir-cost">' + ember(m.cost) + '</span></span>' +
    icon(on ? 'chevron-up' : 'chevron-down', { size: 18, cls: 'row-go' }) + '</button>';
  if (!on) return '<div class="mir' + (m.off ? ' off' : '') + '">' + head + (m.off && m.off !== resting ? '<p class="mir-off">' + esc(m.off) + '</p>' : '<div class="mir-chips">' + chips(m.chips, { rows: 2, of: 'effect' }) + '</div>') + '</div>';
  return '<div class="mir on' + (m.off ? ' off' : '') + '">' + head + '<p class="mir-text">' + esc(m.text) + '</p>' +
    (t ? '<button type="button" class="where" data-u="sheet:where:' + m.id + '"><span>' + (t.house ? 'Which house?' : 'Where?') + '</span><b>' + esc(t.name) + '</b>' + icon('chevron-right', { size: 18 }) + '</button>' : '') +
    '<div class="mir-effects">' + effectRows(cs) + '</div>' + (m.off ? '<p class="mir-off">' + esc(m.off) + '</p>' : btn({ kind: 'primary', wide: true, label: 'Work the miracle \u00B7 ' + m.cost + ' Ember', u: 'work-miracle:' + m.id })) + '</div>';
}
function hearth(h) {
  return '<div class="hearth ' + (h.state === 'live' ? (h.bound ? 'bound' : 'free') : 'out') + '"><span class="hearth-fire">' + icon('ember', { size: 24 }) + '</span><div class="hearth-text"><b>' + esc(h.name) + '</b><span>' + esc(h.text) + '</span>' +
    (h.bind ? chips(h.bind.chips) : '') + '</div>' + (h.bind || h.quench ? '<div class="hearth-acts">' : '') + (h.bind ? btn({ label: 'Bind it', u: 'bind:' + h.p, why: h.bind.off }) : '') + (h.quench ? btn({ label: 'Put it out', kind: 'danger', cls: 'secondary', u: 'confirm:quench:' + h.p, why: h.quench.off }) : '') + (h.bind || h.quench ? '</div>' : '') + '</div>';
}
function tally(I) {
  if (!I.tally) return '';
  const people = I.tally.reduce((n, e) => n + e.people, 0), shown = I.tally.slice(0, 40);
  return '<section class="section reckoning"><h2>What the fire has taken</h2>' + (shown.length ? '<p class="reckoning-sum"><b>' + num(people) + '</b> ' + plural(people, 'person', 'people') + ', by your hand.</p><div class="accs">' + shown.map(e =>
    '<div class="bill"><span class="bill-text"><b>' + esc(e.text) + '</b><span>' + esc(e.when) + ' \u00B7 ' + e.n + ' Ember</span></span><span class="bill-n">' + num(e.people) + '</span></div>').join('') + '</div>' : para('Nothing, by your hand.')) + '</section>';
}
export function hearthScreen() {
  const I = info();
  if (!I) return '';
  // the bar at the top says what is left when the Emberguard have had theirs, and this must be the same figure
  const L = ask('ledger', null, S), gain = L && L.ember ? Math.round(L.ember.net) : I.gain;
  const w = ask('councilInfo', [], S).filter(c => c.seat === 'warden')[0], keeper = w && !w.vacant ? w.name : null;
  const head = '<h1>The Hearth of Cinderfell</h1>' + bowl(I) + '<button type="button" class="hearth-have" data-u="sheet:account:ember"><b>' + num(I.ember) + '</b> Ember, <span class="' + (gain > 0 ? 'good' : gain < 0 ? 'bad' : '') + '">' + signed(gain) + ' this season</span></button>' +
    (I.price ? '<p class="ash"><b>Ash ' + num(I.price.own) + '</b><span>' + esc(I.price.text) + '</span></p>' : '');
  return hero({ scene: 'hearth', cls: 'hearth-hero', live: true, html: head }) +
    '<div class="keeper">' + seal('warden', { size: 44, broken: !keeper }) + '<p>' + (keeper ? '<b>' + esc(keeper) + '</b> keeps the fire. ' : 'Nobody keeps the fire now. ') + (I.limit ? '<em>' + esc(I.limit) + '</em>' : keeper ? 'Ask, and it is done.' : '') + '</p></div>' +
    section('What the fire will do', '<div class="mirs">' + I.list.map(m => miracle(m, U.realm.mir === m.id, I.limit)).join('') + '</div>') +
    section(I.bound === 1 ? 'One Hearth burns for you' : countWord(I.bound) + ' Hearths burn for you', I.hearths.length ? '<div class="hearths">' + I.hearths.map(hearth).join('') + '</div>' : para('You hold no province with a Hearth.')) + tally(I);
}
command('mir', ([id]) => {
  U.realm.mir = U.realm.mir === id ? null : id; audio.cue('tap'); saveU(); render();
  // what has been opened is brought up whole: its button must not lie under the strip above the tabs
  const on = document.querySelector('.mir.on'), pane = on && on.closest('.scroll'), nav = document.getElementById('nav');
  if (!pane) return;
  const r = on.getBoundingClientRect(), q = pane.getBoundingClientRect(), end = Math.min(q.bottom, nav && nav.offsetHeight ? nav.getBoundingClientRect().top : q.bottom) - 12;
  if (r.bottom > end) pane.scrollTop += Math.min(r.bottom - end, r.top - q.top - 12);
});
command('work-miracle', ([id], el) => {
  const m = (info() || { list: [] }).list.filter(x => x.id === id)[0];
  if (!m) return;
  const t = target(m), a = { type: 'miracle', id };
  if (t) a[t.house ? 'house' : 'p'] = key(t);
  const card = el && el.closest('.mir'), pic = document.querySelector('.hearth-hero');
  // The fire answers before the page does: a breath of light, and then what came of it.
  const r = dispatch(a, { first: () => {
    if (calm() || !card) return null;
    card.classList.add('worked');
    if (pic) pic.classList.add('flare');
    burst(card, card.clientWidth / 2, card.clientHeight - 40, 16);
    return new Promise(done => setTimeout(done, 620));
  } });
  if (r && r.ok) { U.realm.mir = null; saveU(); }
});
command('bind', ([p]) => dispatch({ type: 'hearth', p, k: 'bind' }));
dialogDef('quench', p => {
  const h = (info() || { hearths: [] }).hearths.filter(x => x.p === p)[0];
  return h && h.quench ? { title: curly('Put out ' + h.name.replace(/^The/, 'the') + '?'), text: 'A Hearth that is put out stays out. Nobody has ever lit one again.', chips: h.quench.chips,
    acts: [{ label: 'Hold to put it out', kind: 'danger', hold: 1100, a: { type: 'hearth', p, k: 'quench' } }, { label: 'Leave it burning' }] } : null;
});

sheet({
  id: 'where', size: 'half', title: (s, a) => (a[0] === 'farsight' ? 'Which house?' : 'Where?'), sub: (s, a) => { const m = (info() || { list: [] }).list.filter(x => x.id === a[0])[0]; return m ? m.name : ''; },
  render(s, u, a) {
    const m = (info() || { list: [] }).list.filter(x => x.id === a[0])[0], now = m && target(m);
    if (!m || !m.targets) return '';
    return '<div class="places" role="radiogroup">' + m.targets.map(t => {
      const c = t.chips && t.chips[0], sub = t.off || [t.note, m.id === 'bless' && c ? c.text : ''].filter(Boolean).join(' \u00B7 ');
      return t.off ? '<div class="choice off"><i class="ring"></i><span class="row-text"><span class="choice-title">' + esc(t.name) + '</span><span class="row-sub">' + esc(sub) + '</span></span></div>'
        : radio({ title: t.name, sub, on: now && key(now) === key(t), u: 'aim:' + m.id + ':' + key(t) }).replace('<i class="ring"></i>', '<i class="ring"></i>' + (t.house ? sigil(t.house, { size: 28 }) : ''));
    }).join('') + '</div>';
  },
  foot: () => foot({ right: btn({ label: 'Back', wide: true, u: 'back' }) }),
});
command('aim', ([id, where]) => { U.realm.at = Object.assign({}, U.realm.at, { [id]: where }); closeSheets(false); });
