// The Court tab: the matters that wait, the four chairs, the Whisper Ledger, and what the ruler has sworn.
import { S, U, screen, sheet, saveU } from '../app.js';
import { ask } from '../../engine-entry.js';
import { art, segments, section, rows, row, btn, foot, chips, meter, pips, seal, sigil, estate, speaker, say, esc, para, icon } from '../dom.js';
import { newsLine } from './cards.js';

// index.html may link this stylesheet itself one day; until then it is brought in here, as battle.js does with its own.
if (!document.querySelector('link[href*="court.css"]')) {
  const link = document.createElement('link');
  link.rel = 'stylesheet'; link.href = new URL('../../../css/court.css', import.meta.url).href;
  document.head.appendChild(link);
}

const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const SEG = {
  docket: { label: 'Matters', title: 'Court', scene: 'hall' }, council: { label: 'Council', title: 'The council', scene: 'council' },
  whispers: { label: 'Whispers', title: 'The Whisper Ledger', scene: 'window' }, oaths: { label: 'Oaths', title: 'What you have sworn', scene: 'shrine' },
};
const ledger = () => ask('ledgerInfo', null, S);
const oaths = () => ask('oathInfo', [], S);
const risky = () => oaths().filter(o => o.status === 'open' && (o.standing.tone === 'warn' || o.standing.tone === 'due')).map(o => o.id);
const unread = () => (S.clues || []).length > (U.seen.clues || 0) && !!ledger();
const newRisk = () => risky().some(id => (U.seen.risk || []).indexOf(id) < 0);
const segNow = () => { const s = U.seg.court; return SEG[s] && (s !== 'whispers' || ledger()) ? s : 'docket'; };

// Lines that have not been read yet keep their mark for as long as the page is open, although opening it counts as reading.
let fresh = [], shown = null;
function opened(seg) {
  if (seg === 'whispers' && shown !== 'whispers') fresh = (S.clues || []).slice(U.seen.clues || 0).map(c => c.id);
  shown = seg;
}

// ---------------------------------------------------------------------------------------------
const matterRow = m => '<button type="button" class="matter' + (m.urgent ? ' urgent' : '') + '" data-u="card:' + esc(m.id) + ((S.court[m.i].ctx || {}).p ? ':' + esc(S.court[m.i].ctx.p) : '') + '">' + art(m.scene, { still: true, cls: 'matter-art' }) + '<span class="matter-seal">' + speaker(m.speaker, { size: 44, charge: S.opts.sigil }) + '</span>' +
  '<span class="matter-text"><span class="matter-title">' + say(m.title) + '</span><span class="matter-who">' + [m.speakerName, m.urgent ? 'cannot wait' : 'can wait'].filter(Boolean).map(say).join(' \u00B7 ') + '</span></span>' + icon('chevron-right', { size: 18, cls: 'row-go' }) + '</button>';

function docketPage() {
  const list = ask('docket', [], S), due = oaths().filter(o => o.status === 'open' && o.left !== null && o.left <= 4).slice(0, 3);
  const told = (S.chronicle || []).filter(c => c.t === S.t && c.kind !== 'act').slice(-3).reverse();
  return section(list.length ? 'Waiting on you' : '', list.length ? '<div class="matters">' + list.map(matterRow).join('') + '</div>' : '<p class="quiet-line">Nobody is waiting for you. Only the dogs are left in the hall.</p>') +
    (due.length ? section('Coming due', rows(due.map(o => row({ lead: oathMark(o, 28), title: o.title, sub: 'Oath \u00B7 ' + o.standing.word.toLowerCase(), u: 'sheet:oath:' + o.id, go: true })))) : '') +
    (told.length ? section('This season so far', '<ul class="newslist">' + told.map(c => newsLine({ text: c.text })).join('') + '</ul>') : '') +
    section('', rows([row({ title: 'Read the chronicle', u: 'sheet:chronicle', go: true })]));
}

// ---------------------------------------------------------------------------------------------
// Four chairs in one fixed order with one fixed shape. Nothing here may differ by who sits in them except what the rules say
// about them, and the rules say the same of everybody.
export const bearing = b => '<span class="bearing">' + pips({ n: b.pips, max: 5, label: 'Bearing' }) + '<span>Seems ' + esc(b.word) + '</span></span>';
// How good a judge they are, and what their guesses have come to so far
const times = n => (n === 1 ? 'once' : n === 2 ? 'twice' : n + ' times');
export const tally = c => (c.score.right + c.score.wrong ? (c.score.right ? 'Right ' + times(c.score.right) : 'Never right') + (c.score.wrong ? ', wrong ' + times(c.score.wrong) : ', never wrong') + ' so far' : 'Nothing to judge by yet');
export const judging = c => '<span class="bearing judging">' + pips({ n: c.judge.level, max: c.judge.most, label: 'Judgement' }) + '<span>' + esc(cap(c.judge.word)) + '</span></span>';
function chair(c) {
  return '<button type="button" class="chair' + (c.vacant ? ' vacant' : '') + '" data-u="sheet:councillor:' + c.seat + '"><span class="chair-seal">' + seal(c.vacant ? 'plain' : c.seat, { size: 56 }) + '</span><span class="chair-text"><span class="chair-name">' + say(c.name) + '</span>' +
    '<span class="chair-office">' + esc(c.office) + ' \u00B7 ' + esc(c.governs.toLowerCase()) + '</span>' + (c.vacant ? '<span class="chair-word">' + say(c.word) + '</span>' : bearing(c.bearing)) + judging(c) + '</span>' + icon('chevron-right', { size: 18, cls: 'row-go' }) + '</button>';
}
function councilPage() {
  const F = ask('familyInfo', null, S);
  return '<p class="court-lead">How they seem to you, and how often they guess right. Neither proves anything.</p><div class="chairs">' + ask('councilInfo', [], S).map(chair).join('') + '</div>' +
    (F ? section('Family', '<button type="button" class="chair" data-u="sheet:sister"><span class="chair-seal">' + seal('liora', { size: 56 }) + '</span><span class="chair-text"><span class="chair-name">' + say(F.name) + '</span><span class="chair-office">' + say(F.title) + '</span><span class="chair-word">' + say(F.word) + '</span></span>' + icon('chevron-right', { size: 18, cls: 'row-go' }) + '</button>') : '');
}

// ---------------------------------------------------------------------------------------------
// The ledger only records. Lines stand in the order they were written, under the names they were written under, and no line
// is marked by what it might mean.
function whispersPage() {
  const L = ledger(), asked = L.pending && ask('councilInfo', [], S).filter(c => c.seat === L.pending)[0], info = ask('councilInfo', [], S), any = info.filter(c => c.inquiry)[0], can = info.filter(c => c.inquiry && c.inquiry.can)[0], why = info.filter(c => c.inquiry && !c.vacant && c.inquiry.reason).sort((a, b) => a.inquiry.done - b.inquiry.done).map(c => c.inquiry.reason)[0];
  const line = x => '<li class="entry' + (x.depth ? ' under' : '') + '"><p class="entry-when">' + esc(x.when) + (fresh.indexOf(x.id) >= 0 ? '<i class="dot" role="img" aria-label="Not read before"></i>' : '') + '</p>' + (x.against ? '<p class="entry-beside">Beside: ' + say(quoted(x.against)) + '</p>' : '') + '<p class="entry-text">' + say(x.text) + '</p></li>';
  return '<p class="court-lead">Everything that you have heard about the night your father died, and who said it. Not all of it has to be true.</p>' +
    (L.open && any ? '<div class="panel ask">' + (asked ? '<p>Somebody is looking into ' + say(asked.name) + '. You will hear more next season.</p>' : '<p>Once a season you can have one of your advisers looked into.</p>' + btn({ label: 'Look into somebody \u00B7 ' + any.inquiry.cost + ' gold', icon: 'spy', wide: true, u: 'sheet:inquiry', why: can ? null : why })) + '</div>' : '') +
    L.groups.map(g => '<section class="leaf"><header>' + (g.of ? seal(g.of, { size: 28 }) : icon('chronicle', { size: 22 })) + '<h2>' + say(g.title) + '</h2>' + (g.office ? '<span>' + esc(g.office) + '</span>' : '') + '</header>' +
      (g.lines.length ? '<ul>' + g.lines.map(line).join('') + '</ul>' : '<p class="leaf-none">Nothing stands under this name.</p>') + '</section>').join('');
}
const quoted = t => (/["\u201C]/.test(t) ? t : '\u201C' + t + '\u201D');

// ---------------------------------------------------------------------------------------------
const ESTATES = ['commons', 'lords', 'keepers'];
function oathMark(o, size) {
  const broken = o.status === 'broken';
  if (o.vow || broken) return seal('crown', { size, charge: S.opts.sigil, broken });
  return ESTATES.indexOf(o.to) >= 0 ? estate(o.to, { size }) : sigil(o.to, { size });
}
const standing = o => '<span class="standing ' + esc(o.standing.tone) + '">' + esc(o.standing.word) + '</span>';
const oathCard = o => '<button type="button" class="oath-card" data-u="sheet:oath:' + esc(o.id) + '"><span class="oath-top">' + oathMark(o, 44) + '<span class="oath-names"><span class="oath-title">' + say(o.title) + '</span><span class="oath-to">' + (o.vow ? 'Your coronation vow' : 'Sworn to ' + say(o.toName)) + '</span></span>' + icon('chevron-right', { size: 18, cls: 'row-go' }) + '</span>' +
  '<q class="oath-words">' + say(o.text) + '</q>' + meter({ value: 100 * o.progress, tone: o.standing.tone === 'good' ? 'good' : o.standing.tone === 'neutral' ? 'frost' : 'warn', label: o.title }) + '<span class="oath-foot"><span>' + say(o.note) + '</span>' + standing(o) + '</span></button>';
function oathsPage() {
  const all = oaths(), open = all.filter(o => o.status === 'open'), kept = all.filter(o => o.status === 'kept'), broken = all.filter(o => o.status === 'broken');
  const old = list => rows(list.map(o => row({ lead: oathMark(o, 36), title: o.title, sub: cap(o.status) + ' in ' + o.ended.charAt(0).toLowerCase() + o.ended.slice(1), u: 'sheet:oath:' + o.id, go: true })));
  return section('Sworn and standing', open.length ? '<div class="oaths">' + open.map(oathCard).join('') + '</div>' : '<p class="quiet-line">Nobody holds your word at present.</p>') +
    (kept.length ? section('Kept', old(kept)) : '') + section('Broken', broken.length ? old(broken) : '<p class="quiet-line">No oath of yours lies broken.</p>');
}

// ---------------------------------------------------------------------------------------------
const PAGE = { docket: docketPage, council: councilPage, whispers: whispersPage, oaths: oathsPage };
screen({
  id: 'court', title: 'Court',
  badge: () => { const n = (S.court || []).length; return n ? { count: n } : unread() || newRisk() ? { dot: true } : null; },
  render() {
    const on = segNow(), L = ledger();
    opened(on);
    return '<div class="hall"><div class="hall-art">' + art(SEG[on].scene, { cls: 'hall-pic' }) + '</div><header class="hall-head"><h1>' + SEG[on].title + '</h1>' +
      segments({ label: 'Court', on, u: 'seg:court', items: Object.keys(SEG).filter(k => k !== 'whispers' || L).map(k => ({ id: k, label: SEG[k].label, dot: k !== on && (k === 'whispers' ? unread() : k === 'oaths' ? newRisk() : false) })) }) +
      '</header><div class="scroll hall-body">' + PAGE[on]() + '</div></div>';
  },
  mount() {
    const on = segNow(), n = (S.clues || []).length, r = risky();
    if (on === 'whispers' && U.seen.clues !== n) { U.seen.clues = n; saveU(); }
    if (on === 'oaths' && r.join() !== (U.seen.risk || []).join()) { U.seen.risk = r; saveU(); }
  },
  unmount() { shown = null; },
});

const one = id => oaths().filter(o => o.id === id)[0];
sheet({
  id: 'oath', size: 'full', title: (_, [id]) => (one(id) || { title: 'An oath' }).title, sub: (_, [id]) => { const o = one(id); return o ? (o.vow ? 'Your coronation vow' : 'Sworn to ' + o.toName) + ' \u00B7 ' + o.made : ''; },
  render(_, u, [id]) {
    const o = one(id);
    if (!o) return para('Nothing is written here.');
    return '<div class="oath-page"><span class="oath-seal">' + oathMark(o, 96) + '</span><blockquote>' + say('\u201C' + o.text + '\u201D') + '</blockquote></div>' +
      (o.status === 'open' ? section('How it stands', '<p class="oath-note">' + say(o.note) + '</p>' + meter({ value: 100 * o.progress, tone: o.standing.tone === 'good' ? 'good' : o.standing.tone === 'neutral' ? 'frost' : 'warn', label: o.title }) + '<p class="oath-line">' + standing(o) + '</p>')
        : section('How it ended', '<p class="oath-note">' + (o.status === 'kept' ? 'You kept it, in ' : 'You broke it, in ') + say(o.ended.charAt(0).toLowerCase() + o.ended.slice(1)) + '.</p>')) +
      (o.status !== 'broken' ? section(o.status === 'open' ? 'If you keep it' : 'What it brought', chips(o.kept)) : '') + (o.status !== 'kept' ? section(o.status === 'open' ? 'If you break it' : 'What it cost', chips(o.broken)) : '');
  },
  foot(_, u, [id]) {
    const o = one(id), go = o && o.status === 'open' && o.go;
    return foot({ left: go ? btn({ label: go.indexOf('sheet:house') === 0 ? 'See ' + o.toName : go.indexOf('sheet:account') === 0 ? 'See the accounts' : 'See the realm', u: 'go:' + go }) : '', right: btn({ label: 'Close', u: 'back' }) });
  },
});
