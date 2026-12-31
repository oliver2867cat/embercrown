// The end of a reign, read like the last pages of a book: the ending, one page for each of the people and places it
// touched, and the leaf at the back where the reign is counted and named. U.slide holds the place, so the book opens
// where it was laid down.
import { S, U, card, command, run, saveU, render } from '../app.js';
import { store } from '../store.js';
import { audio } from '../audio.js';
import * as fx from '../fx.js';
import { art, btn, foot, row, rows, seal, say, esc, para, num, signed } from '../dom.js';
import { STYLE } from './title.js';

const slides = () => S.over.slides || [], last = () => slides().length + 1;
const place = () => Math.max(0, Math.min(last(), U.slide || 0));
const years = o => (o.span ? o.span.charAt(0).toUpperCase() + o.span.slice(1) : '');
const page = o => '<article class="epi ' + o.cls + '" aria-label="' + esc(o.title) + '">' + art(o.scene, { cls: 'epi-art' }) + '<div class="epi-scroll"><div class="epi-in">' + o.body + '</div></div>' + o.foot + '</article>';

function endingPage() {
  const o = S.over;
  return page({ cls: 'epi-first', scene: o.scene || 'ashes', title: o.title, body: '<h1>' + say(o.title) + '</h1><i class="ember-rule"></i><div class="prose">' + para(o.text) + '</div>',
    foot: foot({ right: btn({ kind: 'primary', label: slides().length ? 'What became of them' : 'The reckoning', wide: true, u: 'epi:' + 1 }) }) });
}
function slidePage(n) {
  const s = slides()[n - 1];
  return page({ cls: 'epi-slide', scene: s.scene, title: s.title, body: '<p class="epi-count">' + n + ' of ' + slides().length + '</p><h1>' + say(s.title) + '</h1><div class="prose">' + para(s.text) + '</div>',
    foot: foot({ left: btn({ kind: 'quiet', label: 'Back', u: 'epi:' + (n - 1) }), right: btn({ kind: 'primary', label: n === slides().length ? 'The reckoning' : 'Next', u: 'epi:' + (n + 1) }) }) });
}

// The reckoning. The lines come one at a time, then what the crown's weight and the ending itself were worth, and the sum
// is always exactly the sum of what is on the page.
function counted(o) {
  const lines = (o.lines || []).map(l => ({ label: l.hidden ? 'What you were never told' : l.label, n: l.n, note: l.note })), sum = lines.reduce((n, l) => n + l.n, 0);
  const weighed = Math.round(sum * (o.factor || 1)), rest = (o.score || 0) - weighed;
  if (weighed !== sum) lines.push({ label: weighed > sum ? 'A harder crown' : 'A gentler crown', n: weighed - sum, extra: true });
  if (rest) lines.push({ label: rest > 0 ? o.title : 'A reign cut short', n: rest, extra: true });
  return lines;
}
const remembered = o => { const t = String(o.remembered || ''); return t ? t.charAt(0).toUpperCase() + t.slice(1) + '.' : ''; };
function lastPage() {
  const o = S.over, lines = counted(o), done = U.seen.counted === S.seed;
  return page({ cls: 'epi-last' + (done ? ' done' : ''), scene: o.scene || 'ashes', title: 'The reckoning', body:
    '<div class="named"><span class="named-seal">' + seal('crown', { size: 96, charge: S.opts.sigil }) + '</span><h1>' + say(STYLE[S.opts.style] + ' ' + S.opts.name) + '</h1>' + (o.epithet ? '<p class="epithet">' + say(o.epithet) + '</p>' : '') +
    '<p class="reigned">' + say([years(o), o.title].filter(Boolean).join(' \u00B7 ')) + '</p></div>' +
    '<ul class="counts">' + (o.counts || []).map(c => '<li><span>' + say(c.label) + '</span><b>' + num(c.n) + '</b></li>').join('') + '</ul>' +
    ((o.oaths || []).length ? '<h2 class="section-title">What you swore</h2><ul class="swore">' + o.oaths.map(x => '<li class="' + esc(x.status) + '"><span>' + say(x.title) + (x.to ? '<small>' + say(x.to) + '</small>' : '') + '</span><b>' + (x.status === 'kept' ? 'Kept' : 'Broken') + '</b></li>').join('') + '</ul>' : '') +
    '<h2 class="section-title">What it came to</h2><ul class="tally sum">' + lines.map((l, i) => '<li class="' + (l.extra ? 'extra' : '') + '" style="--i:' + i + '"><span>' + say(l.label) + (l.note ? '<small>' + say(l.note) + '</small>' : '') + '</span><i></i><b>' + (l.extra ? signed(l.n) : num(l.n)) + '</b></li>').join('') + '</ul>' +
    '<div class="total"><span>Legacy</span><b class="figure" data-n="' + (done ? o.score : 0) + '">' + num(done ? o.score : 0) + '</b></div>' +
    '<p class="remembered">' + say(remembered(o)) + '</p>' +
    rows([row({ title: 'Read the chronicle', u: 'sheet:chronicle', go: true }), row({ title: 'Keep this reign as a save code', u: 'sheet:savecode', go: true }), store.hall().length > 1 ? row({ title: 'Past reigns', value: store.hall().length, u: 'sheet:reigns', go: true }) : '']),
    foot: foot({ left: btn({ label: 'Title', u: 'title' }), right: btn({ kind: 'primary', label: 'Begin a new reign', u: 'again' }) }) });
}
// A finished reign goes into the hall once on this phone, however often its last page is read.
function remember() {
  const o = S.over;
  if (store.hall().some(h => h.reign === S.seed && h.t === o.t)) return;
  store.addHall({ name: STYLE[S.opts.style] + ' ' + S.opts.name, epithet: o.epithet || '', ending: o.title, years: years(o), score: o.score, reign: S.seed, t: o.t });
}

let timers = [];
const hush = () => { timers.forEach(clearTimeout); timers = []; };
function finish(el) {
  hush();
  if (!el || U.seen.counted === S.seed) return;
  U.seen.counted = S.seed;
  saveU(true);
  el.classList.add('done');
  fx.count(el.querySelector('.total .figure'), S.over.score, num);
  const pane = el.querySelector('.epi-scroll'), end = el.querySelector('.remembered');       // the sum and the name must be seen
  const down = end.getBoundingClientRect().bottom + 16 - pane.getBoundingClientRect().bottom;
  if (down > 0) pane.scrollBy({ top: down, behavior: fx.calm() ? 'auto' : 'smooth' });
}
card({
  id: 'ending', kind: 'cinema', key: () => String(place()),
  render() { const n = place(); return n === 0 ? endingPage() : n === last() ? lastPage() : slidePage(n); },
  mount(el) {
    const n = place();
    audio.bed(n === last() ? 'hall' : 'wind');
    if (n !== last()) return;
    remember();
    if (U.seen.counted === S.seed) return;
    if (fx.calm()) { finish(el); return; }
    const all = el.querySelectorAll('.sum li').length;
    for (let i = 0; i < all; i++) timers.push(setTimeout(() => audio.cue('tap'), 700 + i * 320));
    timers.push(setTimeout(() => { finish(el); audio.cue('crown'); }, 900 + all * 320));
    el.querySelector('.epi-scroll').addEventListener('click', () => finish(el), { once: true });      // whoever cannot wait need not
  },
  unmount: hush,
});
command('epi', ([n]) => { U.slide = Number(n); audio.cue('open'); saveU(true); render(); });
// The same house may well be tried again, so its name and arms are kept.
command('again', () => {
  const was = S.opts;
  run('newreign');
  if (U.draft && U.draft.open) { U.draft.house = was.house; U.draft.sigil = was.sigil; U.draft.style = was.style; U.draft.difficulty = was.difficulty; saveU(true); render(); }
});
