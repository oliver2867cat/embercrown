// How to rule, the season sheet, and the lesson bubble. Help says nothing that the story has not said yet: a topic about
// something locked is not in the list until it opens.
import { S, U, settings, sheet, command, dialogDef, dispatch, afterRender, set, render, matter } from '../app.js';
import { E, ask } from '../../engine-entry.js';
import { btn, foot, row, rows, section, para, seal, say, esc, icon, chip, meter, moreChip } from '../dom.js';
import { newsList } from './cards.js';
import { threatRows } from './seasonend.js';
import { beatsHtml } from '../battle/beats.js';
import { rulerName } from './title.js';

const open = k => !(ask('locked', {}, S || {})[k]);
const show = html => '<div class="sample">' + html + '</div>';
const TOPICS = [
  ['season', 'The season', 'A year is four seasons. Each one begins with the news at dawn, and then the day is yours: hear the matters at court, build, march, send word, in any order you like.\nNothing hurries you. When every matter has been answered, end the season, and the realm lives through what you decided.', () => ''],
  ['choices', 'Hard choices', () => 'Tap an answer to open it. Nothing is final until you set your seal on it.\n' + (!settings.exact ? 'An open answer says what you pay for it. What comes of it, you find out afterwards, and the story tells you why.\nYour advisers tell you what they expect. A good one is right more often than a bad one, but nobody is always right. When one of them was wrong, you are told what they had missed. Now and then nobody could have known, and it only comes out later.\nThe menu can show you every result beforehand, if you like that better.' : 'An open answer says what it costs, what it brings, and what that means. Green is good for you, red is not. Now and then something happens that nobody could have foreseen. An hourglass means that more will follow, some day.\nThe menu can hide the results, so that you find them out.') + '\nA round seal beside an answer means that this adviser would choose it. They can have reasons of their own.\nA word with dots under it can be tapped. It tells you who or what that is.', () => show((settings.exact ? chip({ text: 'Commons +6', tone: 'good', icon: 'commons' }) : '') + chip({ text: '-40 gold', tone: 'bad', icon: 'gold' }) + (settings.exact ? moreChip() : '') + '<span class="opt-seals">' + seal('marshal', { size: 28 }) + '</span>')],
  ['stores', 'Your stores', 'Gold pays for nearly everything. Grain feeds your people, and what they do not eat has to last until the next harvest. Materials are timber, stone and iron, for building. Ember comes from the Hearth, slowly.\nThe small number under each is what the season to come should bring. The news at dawn tells you what the last one did. Tap one to see where it comes from and where it goes.', () => ''],
  ['estates', 'The three estates', 'You need the Commons, the Lords and the Keepers on your side, and they seldom want the same thing. From 75 an estate is glad of you and it shows. Under 25 there is trouble, and near the bottom they rise.\nHonour is whether your word is believed. Dread is whether it is feared. Dread keeps order for a while.', () => show('<div class="sample-meter">' + meter({ value: 58, tone: 'commons', marks: [25, 75], label: 'An estate' }) + '</div>')],
  ['oaths', 'Oaths', 'An oath is remembered by everybody who heard it. The Court keeps the list: what you swore, to whom, how it stands, and when it falls due.\nKeeping one brings more than it cost. Breaking one costs you Honour, and the people you swore it to. Your coronation vow is judged on your last day.', () => ''],
  ['council', 'The council', 'Four people sit at your table. Each sees to a part of the realm for as long as they serve you well enough, and each will tell you what they would do. They like to be heard.\nBefore you decide, they also tell you what they expect to come of it. Tap one of them to see how good a judge they are, how often they have been right, and when they were wrong. Gold buys better judgement: clerks, scouts, people who listen. Somebody new learns with time. An empty chair is spoken for by somebody who is often wrong, and whoever is angry with you says nothing.\nThey do not agree, they are not always right, and they are not all fond of each other.', () => ''],
  ['whispers', 'The Whisper Ledger', 'The ledger keeps what is said about one night, line by line, under the name of whoever it concerns. It does not say what is true. That is for you.\nOnce a season you may have somebody looked into. When you are sure, you may accuse them, and then you had better be right.', () => '', () => !!ask('ledgerInfo', null, S)],
  ['map', 'The map', 'Each town and its land is a province. The burning lines are your borders. Tap a province to see who holds it, how its people feel, and what may be built there.\nUnrest above 50 is trouble and above 75 is close to revolt. Food, light taxes, a garrison and time all bring it down.', () => ''],
  ['host', 'Armies and battles', 'An army is made of companies. Fill its ranks where you have barracks, then send it across the map one province at a time.\nA battle has three lanes. Foot soldiers stand in front and archers behind. Spears that hold their ground stop a charge, horsemen ride down archers, and a line that is struck from the side does not stand for long. A wall counts for whoever stands on it, until it breaks. As long as it counts, a small wall stands beside the number.\nThe dots beside a company show what it has learned by fighting: trained, veteran, elite. With every dot it hits harder, tires later and stands longer.\nEmber can be burned in a battle, and what is burned is gone from your store. Firestorm burns their men where they stand, two seconds later, and some of yours if they are fighting there. Ward shelters one part of your line from fire, arrows and charges for ten seconds. Courage keeps your whole line from running for six seconds.\nIf the battles go too fast for you, the menu can stop the clock at every warning.', () => show(beatsHtml()), () => open('host')],
  ['threat', 'When somebody comes for your land', 'They are seen a season before. The map shows an arrow, and the news says how many are coming, who stands there, and what would turn them back: more companies, higher walls, a gift, or peace.\nIf they come all the same, and the town has no walls, your army there fights them. You can take command yourself, or leave it to your captains.\nWalls hold them off for a season or more: that is a siege. If your army is shut in, tap the town, then Break out, and it fights them before the gate. An army of yours from outside can beat them, too. Cinderfell is the one place that you must not lose.', () => ''],
  ['envoys', 'Envoys', 'The other houses remember how you have treated them. An envoy can carry a gift, a truce, a pact or a demand, and the odds are written down before you send anybody.\nA friend at your border is worth more than a wall.', () => '', () => open('envoys')],
  ['hearth', 'The Hearth', 'The fire under your hall gives a little Ember every season. The Hearthwarden can ask things of it: a better harvest, a quiet realm, a sight of far places. Each asks for Ember, and Ember is slow to come.', () => '', () => open('hearth')],
  ['saving', 'Saving', 'Your reign is saved on this phone after everything you do, so you can put it down in the middle of a sentence. No connection is needed.\nThe menu can also give you a save code: your whole reign as a piece of text. Keep it somewhere safe, or paste it into another phone to carry on there.', () => ''],
];
sheet({
  id: 'help', size: 'full', over: true, title: 'How to rule',
  render(_, u, [topic]) {
    return '<div class="help">' + TOPICS.filter(t => !t[4] || (S && t[4]())).map(t => '<div class="fold' + (t[0] === topic ? ' open' : '') + '"><button type="button" class="row" data-u="fold" aria-expanded="' + (t[0] === topic) + '"><span class="row-text"><span class="row-title">' + esc(t[1]) + '</span></span>' + icon('chevron-down', { size: 18, cls: 'row-go' }) + '</button><div class="fold-in">' + para(typeof t[2] === 'function' ? t[2]() : t[2]) + t[3]() + '</div></div>').join('') + '</div>' +
      (S ? btn({ label: 'Read the opening again', wide: true, cls: 'lessons-on', u: 'opening:read' }) : '') +
      (S && ((S.tut && S.tut.off) || !settings.lessons) ? btn({ label: 'Turn the lessons on', wide: true, cls: 'lessons-on', u: 'lessons:on' }) : '');
  },
  mount(el, s, u, [topic]) { const t = topic && el.querySelector('.fold.open'); if (t && !el._went) { el._went = true; t.scrollIntoView({ block: 'nearest' }); } },
  foot: () => foot({ right: btn({ label: U.sheets.length > 1 ? 'Back' : 'Close', wide: true, u: 'back' }) }),
});

// ---------------------------------------------------------------------------------------------
// The season, from the date in the top bar: where the year stands, the news of this morning, and the crown itself.
const WEATHER = { 0: 'Sowing. The stores are at their lowest, and the roads are open.', 1: 'Long days. Armies march, and the fields look after themselves.', 2: 'The harvest comes in. What is in the barns now has to last.', 3: 'Snow. Bread costs more, and everybody is indoors with everybody else.' };
const WHEN = ['spring', 'summer', 'autumn', 'winter'];
sheet({
  id: 'season', size: 'full', help: 'season', title: () => E.seasonName(S.t), sub: () => 'Year ' + E.yearOf(S.t) + ' of the reign of ' + rulerName(S.opts),
  render() {
    const now = E.seasonOf(S.t), R = U.lastReport && U.lastReport.t === S.t ? U.lastReport : null, K = ask('rankInfo', null, S), need = K && (K.needs || [])[0], soon = ask('finishing', [], S);
    const bad = threatRows();
    return '<div class="yearwheel" role="img" aria-label="' + E.seasonName(S.t) + '">' + WHEN.map((w, i) => '<span class="' + (i === now ? 'on' : i < now ? 'gone' : '') + '">' + icon(w, { size: 24 }) + '<i>' + E.seasonName(i) + '</i></span>').join('') + '</div><p class="lead centre">' + WEATHER[now] + '</p>' +
      (bad.length ? section('What threatens you', '<div class="before threats">' + rows(bad) + '</div>') : '') +
      section('The news at dawn', R && R.lines.length ? newsList(R.lines) : '<p class="quiet-line">Nothing worth waking you for.</p>') +
      (soon.length ? section('Finished by the end of the season', para(soon.map(f => f.text).join('\n'))) : '') +
      (K ? section('Your crown', rows([row({ lead: seal('crown', { size: 44, charge: S.opts.sigil }), title: K.title.charAt(0).toUpperCase() + K.title.slice(1), sub: K.holds[0] + '.', u: 'sheet:rank', go: true }),
        K.next ? row({ title: 'Next: ' + K.next, sub: need ? need.note : '', value: need ? need.have + ' of ' + need.want : undefined }) : '']) + (need ? '<p class="small aside-note">Counted in provinces held.</p>' : '')) : '') +
      rows([row({ title: 'Read the chronicle', u: 'sheet:chronicle', go: true })]);
  },
});

// ---------------------------------------------------------------------------------------------
// A lesson is one line beside the thing it speaks of. It covers nothing it speaks of, blocks nothing, and never lies over a
// card (a battle is the exception: that is where its lessons are). Places are marked with data-lesson; what has a command of
// its own is found by that.
const HOME = { top: '#top', season: '.season-btn', 'battle:line': '#battle .bs-block.mine', 'battle:go': '#battle .bs > .foot', 'battle:lanes': '#battle .bt-lanes', 'battle:orders': '#battle .bt-orders.base', 'battle:warning': '#battle .bt-ticker.warn', 'battle:powers': '#battle .bt-orders.powers', 'battle:dragon': '#battle [data-o="drake"]' };
let teaching = null, box = null, ring = null, waited = 0;
function find(at) {
  const safe = at.replace(/["\\]/g, ''), el = document.querySelector('[data-lesson="' + safe + '"]') || document.querySelector(HOME[at] || '#stage [data-u="' + safe + '"]');
  if (!el || el.closest('[inert]') && !el.closest('#top')) return null;
  const r = el.getBoundingClientRect();
  return r.width && r.height && getComputedStyle(el).visibility !== 'hidden' ? el : null;
}
// The part of the page in which a thing can be seen: its own scrolling pane, or the whole stage.
function windowOf(el) {
  const s = document.getElementById('stage').getBoundingClientRect(), pane = el.closest('.scroll, .sheet-body, .answers, .bs-scroll'), q = pane ? pane.getBoundingClientRect() : s;
  return { pane, top: Math.max(s.top, q.top), bottom: Math.min(s.bottom, q.bottom) };
}
function inView(el) { const r = el.getBoundingClientRect(), w = windowOf(el); return r.top >= w.top - 4 && r.bottom <= w.bottom + 4; }
// The first time a lesson is given the page goes to what it speaks of. If the ruler scrolls on, the lesson waits there.
const brought = new Set();
function bring(l) {
  const el = find(l.at), w = el && windowOf(el);
  if (!el || brought.has(l.id)) return;
  brought.add(l.id);
  const top = el.getBoundingClientRect().top - w.top;
  if (w.pane && (!inView(el) || top > 0.42 * (w.bottom - w.top))) w.pane.scrollTop += el.getBoundingClientRect().top - w.top - (l.at === 'battle:line' && box ? box.offsetHeight + 28 : 76);        // that lesson lies at the top of the page, and its line stands below it
}
function put() { document.getElementById('stage').classList.remove('taught'); if (!box) return; box.remove(); ring.remove(); box = ring = teaching = null; }
function lay() {
  if (!teaching) return;
  const el = find(teaching.at);
  if (!el) { put(); return; }
  const out = !inView(el);
  box.hidden = ring.hidden = out;
  if (out) return;
  const stage = document.getElementById('stage').getBoundingClientRect(), e = el.getBoundingClientRect(), pad = el.closest('#nav, #top') ? 0 : 4, r = { left: Math.max(stage.left + 2, e.left - pad), top: e.top - pad, right: Math.min(stage.right - 2, e.right + pad), bottom: e.bottom + pad }, nav = el.closest('#nav') ? document.getElementById('nav').getBoundingClientRect() : null;
  const up = teaching.at === 'battle:line';                 // this one speaks of the line and the odds: it lies over the picture, where neither is
  const above = !up && r.top - stage.top > stage.height * 0.45, edge = above ? (nav ? nav.top : r.top) : r.bottom, x = Math.max(28, Math.min(stage.width - 28, (r.left + r.right) / 2 - stage.left));
  Object.assign(ring.style, { left: r.left - stage.left + 'px', top: r.top - stage.top + 'px', width: r.right - r.left + 'px', height: r.bottom - r.top + 'px' });
  box.classList.toggle('above', above); box.classList.toggle('apart', up);
  box.style.top = up ? '10px' : above ? 'auto' : Math.max(8, Math.min(edge - stage.top + 12, stage.height - box.offsetHeight - 8)) + 'px';
  box.style.bottom = above ? stage.bottom - edge + 12 + 'px' : 'auto';
  box.style.setProperty('--x', x - 12 + 'px');
}
// What a lesson points to may still be rising into its place, and may grow or shrink while the lesson stands (a warning with an advice of
// one line, then of two): so it is looked at for as long as the lesson is there, and the frame goes with it.
let followed = null;
function follow() {
  if (followed) return;
  let last = '', n = 0;
  followed = () => {
    if (!teaching || !box) { followed = null; return; }
    if (n++ < 40 || n % 4 === 0) { const el = find(teaching.at), r = el && el.getBoundingClientRect(), now = r ? [r.left, r.top, r.width, r.height, box.offsetHeight].map(v => Math.round(v * 2)).join() : ''; if (now !== last) { last = now; lay(); } }
    requestAnimationFrame(followed);
  };
  requestAnimationFrame(followed);
}
// A lesson may lie over a card if it belongs to that very matter: then the answers wait until it has been read.
const onCard = v => (v.card === 'decision' ? (S.court[matter()] || {}).id || null : null);
function teach(v) {
  const over = S && onCard(v);
  const panel = document.querySelector('#screen .mp');
  const free = S && !S.over && settings.lessons && !U.sheets.length && !(U.tab === 'realm' && U.realm && U.realm.law) && (v.card ? v.card === 'battle' || !!over : !(panel && panel.offsetHeight)) && !document.querySelector('.curtain') && document.getElementById('dialog').hidden;
  const next = !free ? null : ask('lessons', [], S).filter(l => { const el = (!over || l.card === over) && find(l.at); return el && (inView(el) || !brought.has(l.id)); })[0];
  if (!next) { put(); if (S && document.querySelector('.curtain') && !waited) waited = setTimeout(() => { waited = 0; render(); }, 1700); return; }
  if (!teaching || teaching.id !== next.id) {
    put();
    teaching = next;
    const stage = document.getElementById('stage');
    ring = Object.assign(document.createElement('i'), { className: 'lesson-ring' });
    box = Object.assign(document.createElement('aside'), { className: 'lesson' });
    box.setAttribute('role', 'note');
    box.innerHTML = '<div class="lesson-said">' + seal(next.seat, { size: 36 }) + '<p>' + say(next.text) + '</p></div><div class="lesson-acts">' + btn({ kind: 'quiet', label: 'Skip the lessons', u: 'confirm:skiplessons' }) + btn({ label: 'Got it', u: 'lesson:ok' }) + '</div>';
    stage.appendChild(ring); stage.appendChild(box);
    bring(next);
    follow();
  }
  document.getElementById('stage').classList.toggle('taught', !!over);
  lay();
}
afterRender(teach);
const learnt = () => { const t = teaching; if (!t) return; put(); dispatch({ type: 'tut', k: 'ok', id: t.id }); };
command('lesson', learnt);
// Doing the thing is the best answer to the lesson about it
document.addEventListener('click', e => { const id = teaching && teaching.id, el = id && find(teaching.at); if (el && el.contains(e.target) && !(teaching.at === 'top' && e.target.closest('.top-menu, .season-btn'))) setTimeout(() => { if (teaching && teaching.id === id) learnt(); else if (S && ask('lessons', [], S).some(l => l.id === id)) dispatch({ type: 'tut', k: 'ok', id }); }, 0); }, true);
document.addEventListener('scroll', lay, true);
globalThis.addEventListener('resize', lay);
globalThis.addEventListener('spots', lay);                            // the table has moved under a lesson
command('lessons', ([k]) => { set('lessons', k === 'on'); if (S) dispatch({ type: 'tut', k: k === 'on' ? 'on' : 'skip' }); else render(); });
dialogDef('skiplessons', () => ({ title: 'Skip the lessons?', text: 'The council will leave you to it. Everything they would have shown you is open at once. The menu can bring them back.', acts: [{ label: 'Skip the lessons', u: 'lessons:off' }, { label: 'Keep them' }] }));
