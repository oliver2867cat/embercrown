// The people round the table: a councillor, an inquiry, an accusation, and the ruler's sister.
// Every chair is drawn by the same lines in the same order. This file never looks at the state of the realm to decide what to
// show about a person: only at councilInfo(), which treats them all alike.
import { S, U, sheet, command, dispatch, dialogDef, render, saveU } from '../app.js';
import { ask } from '../../engine-entry.js';
import { section, btn, foot, seal, sigil, say, esc, radio, para } from '../dom.js';
import { bearing, judging, tally } from './court.js';

const chairs = () => ask('councilInfo', [], S), at = seat => chairs().filter(c => c.seat === seat)[0] || null;
const THEM = { he: 'him', she: 'her', they: 'them' }, SELF = { he: 'himself', she: 'herself', they: 'themselves' };
const portrait = (mark, word) => '<div class="portrait"><span class="portrait-seal">' + mark + '</span><p>' + say(word) + '</p></div>';

const advised = x => '<li class="advised"><p class="entry-when">' + esc(x.when) + '</p><p class="advised-title">' + say(x.title) + '</p><p>' + (x.heard ? 'Urged ' + say('\u201C' + x.took + '\u201D') + ', and you did.' : 'Urged ' + say('\u201C' + x.urged + '\u201D') + '. You chose ' + say('\u201C' + x.took + '\u201D') + '.') + '</p></li>';
// What they expected, and what came of it: how good a judge they are, what would make them a better one, and every mistake with its reason.
const miss = m => '<li class="advised"><p class="entry-when">' + esc(m.when) + '</p><p class="advised-title">' + say(m.title) + '</p><p>' + say('\u201C' + m.said + '\u201D') + '</p>' + (m.why ? '<p class="miss-why">' + say(m.why) + '</p>' : '') + (m.gain ? '<p class="miss-why">It was good for ' + say(m.gain) + '.</p>' : '') + '</li>';
const guesses = (c, seat) => section({ he: 'His', she: 'Her', they: 'Their' }[c.pron] + ' judgement', '<p class="judging-line">' + judging(c) + '</p><p class="small">' + esc(tally(c)) + '.' + (c.staff && c.staff.have ? ' ' + say(c.staff.have) : '') + '</p>' +
    (c.staff && c.staff.cost ? '<div class="better">' + btn({ label: c.staff.label + ' \u00B7 ' + c.staff.cost + ' gold', icon: 'spy', wide: true, a: { type: 'staff', seat }, why: c.staff.reason }) + '<p class="small aside-note">' + say(c.staff.does) + ' Whoever sits in this chair will be right more often.</p></div>' : '')) +
  (c.misses.length ? section('When ' + c.pron + ' ' + (c.pron === 'they' ? 'were' : 'was') + ' wrong', '<ul class="advice-list">' + c.misses.map(miss).join('') + '</ul>') : '');

sheet({
  id: 'councillor', size: 'full', help: 'council', title: (_, [seat]) => (at(seat) || { name: 'The council' }).name, sub: (_, [seat]) => { const c = at(seat); return c ? c.office + ' \u00B7 ' + c.governs.toLowerCase() : ''; },
  render(_, u, [seat]) {
    const c = at(seat);
    if (!c) return para('There is no such chair.');
    const them = THEM[c.pron] || 'them';
    return portrait(seal(c.vacant ? 'plain' : c.seat, { size: 96 }), c.word) +
      (c.vacant ? (c.was ? section('Who sat here', para(c.was + ' sat here before.')) : '') + (S.chose['new_' + c.seat] ? '' : section('Who comes next', para('Somebody will come to court about it before long. An empty chair is never empty for more than a season or two.'))) : section('How ' + c.pron + ' carries ' + SELF[c.pron], bearing(c.bearing) + '<p class="small aside-note">What you see at the table. It proves nothing.</p>')) +
      guesses(c, c.seat) +
      section('What the chair does for you', '<ul class="newslist">' + c.does.map(d => '<li class="news neutral"><i class="speckle"></i><span>' + say(d) + '</span></li>').join('') + '</ul>') +
      (c.vacant ? '' : section('Counsel ' + c.pron + ' has given', c.counsel.length ? '<ul class="advice-list">' + c.counsel.map(advised).join('') + '</ul>' : '<p class="quiet-line">None yet.</p>')) +
      (c.inquiry && !c.vacant ? section('Doubts', '<p class="doubt">' + (c.inquiry.pending ? 'Somebody is looking into ' + them + '. You will hear more next season.' : 'Somebody can look into ' + them + ' quietly. You will hear more next season.') + '</p>' +
        btn({ label: 'Look into ' + them + ' \u00B7 ' + c.inquiry.cost + ' gold', icon: 'spy', wide: true, u: 'confirm:inquire:' + c.seat, why: c.inquiry.reason }) +
        btn({ kind: 'danger', cls: 'accuse', label: 'Accuse ' + them + ' before the council', wide: true, u: 'confirm:accuse:' + c.seat, why: c.accuse.reason })) : '');
  },
});

// Who should be looked into? The choice lives only while the sheet is open.
let chosen = null;
sheet({
  id: 'inquiry', size: 'full', title: 'Who should be looked into?', sub: 'Once a season',
  render: () => '<div class="choices" role="radiogroup" aria-label="Who">' + chairs().filter(c => !c.vacant).map(c => radio({ title: c.name, sub: c.office + (c.inquiry && c.inquiry.done ? ' \u00B7 nothing more to find' : c.inquiry && c.inquiry.before ? ' \u00B7 looked into before' : ''), on: chosen === c.seat, u: 'inquire:' + c.seat }).replace('<i class="ring"></i>', '<i class="ring"></i>' + seal(c.seat, { size: 44 }))).join('') +
    '</div><p class="small aside-note">They will not be told. You will hear more next season.</p>',
  foot() {
    const c = chosen && at(chosen), ok = c && c.inquiry, any = chairs().filter(x => x.inquiry)[0];
    return foot({ left: btn({ label: 'Not now', u: 'back' }), right: btn({ kind: 'primary', label: 'Open it' + (any ? ' \u00B7 ' + any.inquiry.cost + ' gold' : ''), u: ok ? 'look-into:' + c.seat : null, why: !ok ? 'Choose somebody first.' : c.inquiry.reason }) });
  },
  unmount() { chosen = null; },
});
// Once it is paid for, the business of the sheet is done: it goes, and the ledger underneath says who is being looked into.
command('look-into', ([seat]) => {
  const was = U.sheets;
  U.sheets = []; U.tab = 'court'; U.seg.court = 'whispers'; U.scroll['court:whispers'] = 0;
  const r = dispatch({ type: 'investigate', seat });
  if (!r || !r.ok) U.sheets = was;
  saveU(); render();
});
command('inquire', ([seat]) => { chosen = chosen === seat ? null : seat; render(); });

dialogDef('inquire', seat => {
  const c = at(seat);
  return c && { title: 'Have ' + c.name + ' looked into?', text: (c.inquiry.before ? 'You have done this before. There may be a little more to find. ' : '') + 'It costs ' + c.inquiry.cost + ' gold. You will hear more next season.', acts: [{ label: 'Look into it', kind: 'primary', u: 'look-into:' + seat }, { label: 'Not now' }] };
});
// The accusation arrives as a matter that cannot wait, so its card takes the screen by itself.
dialogDef('accuse', seat => {
  const c = at(seat), them = c && THEM[c.pron];
  return c && { title: 'Accuse ' + c.name + '?', text: 'You will name ' + them + ' before the whole council. You can\'t take it back.', acts: [{ label: 'Accuse ' + them, kind: 'danger', run: () => dispatch({ type: 'accuse', seat }) }, { label: 'Not yet' }] };
});

const WHERE = { court: 'She is at court.', envoy: 'She rides as your envoy.', commander: 'She rides with your army.', wed: 'She is married, and lives a long way from here.', rebel: 'She is on the north road, in the villages that have no fires.' };
sheet({
  id: 'sister', size: 'full', title: 'Liora', sub: 'Your sister',
  render() {
    const F = ask('familyInfo', null, S);
    return F ? portrait(seal('liora', { size: 96 }), F.word) + '<p class="sister-where">' + (F.house && F.role === 'wed' ? sigil(F.house, { size: 28 }) : '') + '<span>' + say(WHERE[F.role] || '') + '</span></p>' + (F.counsel ? guesses(Object.assign({ pron: 'she' }, F.counsel), 'liora') : '') : para('There is nobody to ask after.');
  },
});
