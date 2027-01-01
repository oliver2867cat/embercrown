// The moments between the seasons: the title of an act, a new rank, the dawn report. And the two cards the ruler sees
// most, the matter and what came of it, driven by the court itself.
import { S, U, card, command, dispatch, matter, run, saveU, render, lookOf, settings } from '../app.js';
import { E, ask } from '../../engine-entry.js';
import { audio } from '../audio.js';
import { stageCard, cinema, decisionCard, outcomeCard, btn, foot, art, seal, speaker, mark, num, signed, say, esc, icon } from '../dom.js';
import { rulerName } from './title.js';
import { marker } from '../words.js';

const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const waits = () => (S.court || []).length;
const first = () => { const l = S.court || []; return l.find(c => c.urgent) || l[0] || null; };

// ---------------------------------------------------------------------------------------------
// The title of an act. It holds until it is waved on, but not in its first second: the tap that ended the last page
// must not end this one too.
const OLD = ['osric', 'brannoch', 'ilse', 'thessaly'];             // the four who sat there on the first day
const ACT = {
  1: ['Act one', 'The Small Crown', 'You have your father\'s crown, three small towns, and one magic fire.', 'snow'],
  2: ['Act two', 'The Rising Flame', () => { const who = Object.keys(S.council || {}).map(k => S.council[k].who); return who.some(w => !w) ? 'It is spring again. One chair at your council table is empty.' : who.some(w => OLD.indexOf(w) < 0) ? 'It is spring again. There is somebody new at your council table.' : 'It is spring again. The same four people sit at your council table.'; }, 'council'],
  3: ['Act three', 'The Reckoning', 'Everything that you borrowed has to be paid back now.', 'waste'],
};
const actNow = () => (S.flags && S.flags.act) || 1;
let risen = 0;
card({
  id: 'act', kind: 'cinema', key: () => String(actNow()),
  render() {
    const a = (ACT[actNow()] || ACT[1]).map(x => (typeof x === 'function' ? x() : x));
    return '<button type="button" class="act-card" data-u="act.on" aria-label="' + esc(a[0] + ', ' + a[1] + '. ' + a[2]) + ' Go on.">' + art(a[3], { cls: 'act-art' }) +
      '<span class="act-in"><span class="act-n">' + a[0] + '</span><span class="act-name">' + a[1] + '</span><i class="ember-rule"></i><span class="act-line">' + say(a[2]) + '</span></span><span class="act-go">Go on ' + icon('chevron-right', { size: 16 }) + '</span></button>';
  },
  mount() { risen = performance.now(); audio.cue('act'); audio.bed(actNow() === 3 ? 'north' : 'wind'); },
  unmount() { audio.bed('hall'); },
});
command('act.on', () => { if (performance.now() - risen < 1200) return; U.seenAct = actNow(); audio.cue('open'); saveU(true); render(); });

// ---------------------------------------------------------------------------------------------
card({
  id: 'rankup', kind: 'cinema', key: () => String(S.rank),
  render() {
    const R = ask('rankInfo', { title: '', holds: [], needs: [] }, S, U.seenRank), need = (R.needs || [])[0];
    return cinema({
      scene: 'feast', cls: 'rankup', title: cap(R.title), kicker: 'The heralds cry it from the gate',
      body: '<p class="rank-cry">' + say(rulerName(S.opts) + ', ' + R.title + '.') + '</p>' + ((R.news || []).length ? '<ul class="rank-news">' + R.news.map(text => '<li>' + say(text) + '</li>').join('') + '</ul>' : '') +
        (R.next ? '<p class="rank-next">Next: ' + say(R.next) + '.' + (need ? '\n Hold ' + num(need.want) + ' provinces. ' + need.sum : '') + '</p>' : ''),
      foot: foot({ right: btn({ kind: 'primary', label: 'Continue', wide: true, u: 'rank.on' }) }),
    }).replace('<div class="cinema-in">', '<div class="cinema-in"><span class="rank-seal">' + seal('crown', { size: 96, charge: S.opts.sigil }) + '</span>');
  },
  mount() { audio.cue('crown'); },
});
command('rank.on', () => { U.seenRank = S.rank || 0; audio.cue('open'); saveU(true); render(); });

// ---------------------------------------------------------------------------------------------
// The dawn report. What happened comes first and the books come after it, nearest the thumb: a line that says the
// bread is running out must never be the one that needs scrolling to.
const STORE = [['gold', 'Gold'], ['grain', 'Grain'], ['mat', 'Materials'], ['ember', 'Ember']];
const VOICES = ['chancellor', 'marshal', 'whisperer', 'warden', 'liora'], SHOWN = 5;
export const newsLine = (l, mark_) => (VOICES.indexOf(l.icon) >= 0
  ? '<li class="news said">' + speaker(l.icon, { size: 28 }) + '<q>' + (mark_ || String)(say(l.text)) + '</q></li>'
  : '<li class="news ' + esc(l.tone || 'neutral') + '">' + (l.icon ? mark(l.icon, 18) : '<i class="speckle"></i>') + '<span>' + (mark_ || String)(say(l.text)) + (l.more ? '<small>' + say(l.more) + '</small>' : '') + '</span></li>');
// names that are new to the player can be tapped here as on a card, each of them once (mark_: words.js marker)
export const newsList = (lines, mark_) => { const m = mark_ || marker(S && S.opts && S.opts.name); return '<ul class="newslist">' + lines.map(l => newsLine(l, m)).join('') + '</ul>'; };
const tone = n => (n > 0 ? 'good' : n < 0 ? 'bad' : '');
// One stockpile: what was there, what is there now, and behind a tap the lines that made the difference
export function bookRows(ledger) {
  return STORE.filter(s => ledger[s[0]]).map(([k, name]) => {
    const L = ledger[k];
    return '<div class="book fold"><button type="button" class="book-row" data-u="fold" aria-expanded="false">' + mark(k, 18) + '<span class="book-name">' + name + '</span><span class="book-was">' + num(L.had) + '</span>' + icon('chevron-right', { size: 16, cls: 'book-to' }) +
      '<b class="book-now">' + num(L.have) + '</b><span class="book-net ' + tone(L.net) + '">' + signed(L.net) + '</span></button><div class="fold-in book-in">' +
      ((L.lines || []).length ? L.lines.map(x => '<p class="book-line"><span>' + say(x.label) + '</span><span class="' + tone(x.n) + '">' + signed(x.n) + '</span></p>').join('') : '<p class="book-line"><span>Nothing came in and nothing went out.</span></p>') + '</div></div>';
  }).join('');
}
// Morning is not the same picture all year: a grey dawn, light in the woods, the harvest (or the spears, in a war), snow. In the last years, the wall.
const MORNING = ['dawn', 'shrine', 'farm', 'snow'], LATE = ['dawn', 'waste', 'wall', 'snow'];
const morning = t => (S.grey && S.grey.hostAt && S.grey.hostAt - t <= 12 ? LATE : E.seasonOf(t) === 2 && Object.keys(S.houses || {}).some(h => S.houses[h].status === 'war') ? ['', '', 'field'] : MORNING)[E.seasonOf(t)];
// a season with a battle or a siege of yours in it is not a quiet one
const fought = t => (S.armies || []).some(a => a.owner === 'player' && a.siege) || (S.chronicle || []).some(c => c.t >= t - 1 && c.kind === 'war' && /^You (beat|lost to) /.test(c.text));
card({
  id: 'report', kind: 'flow', key: () => String(S.report.t),
  render() {
    const R = S.report, words = marker(S.opts.name), lines = R.lines || [], most = lines.length === SHOWN + 1 ? lines.length : SHOWN, more = lines.slice(most), n = waits(), urgent = (S.court || []).some(c => c.urgent), attack = S.pendingBattles && S.pendingBattles.length;
    const go = attack ? btn({ kind: 'primary', label: 'See the attack', u: 'report.on' }) : n ? btn({ kind: 'primary', label: 'Open court \u00B7 ' + n, u: 'report.on:court' }) : btn({ kind: 'primary', label: 'Begin the season', u: 'report.on' });
    return stageCard({
      cls: 'report', title: E.seasonName(R.t), who: 'Year ' + E.yearOf(R.t) + ' \u00B7 the news at dawn', scene: morning(R.t), look: lookOf('r' + R.t, morning(R.t)), text: '',
      after: (lines.length ? newsList(lines.slice(0, most), words) : '<p class="news-none">' + (fought(R.t) ? 'Apart from the fighting, nobody has come running.' : 'A quiet season. Nobody has come running.') + '</p>') +
        (more.length ? '<div class="fold more-news"><button type="button" class="btn quiet" data-u="report.more"><span class="btn-in">Show ' + more.length + ' more</span></button><div class="fold-in">' + newsList(more, words) + '</div></div>' : '') +
        '<h2 class="section-title books-title">What last season brought</h2><p class="books-note">The small figures at the top are for the season to come.</p>' + bookRows(R.ledger || {}),
      foot: foot({ left: n && !urgent && !attack ? btn({ kind: 'quiet', label: 'To the map', u: 'report.on:map' }) : '', right: go }),
    });
  },
  mount() { audio.cue('dawn'); },
});
command('report.more', (args, el) => { el.closest('.fold').classList.add('open'); el.remove(); audio.cue('tap'); });
command('report.on', ([to]) => {
  U.lastReport = S.report;                         // the season sheet can show it again until the next one
  if (to === 'court') { U.tab = 'map'; const m = first(); U.card = m ? m.id : null; U.pick = null; audio.cue('open'); } else if (to === 'map') { U.tab = 'map'; U.card = null; }
  dispatch({ type: 'report.ok' });
});

// ---------------------------------------------------------------------------------------------
// The matter before the ruler, and what came of the answer.
// What to do with a card at all is said on the card itself until a first answer has been sealed: in a bubble it would lie on the words.
// And where the council first says what it expects, that it does.
const firstWords = d => (settings.lessons === false ? '' : !Object.keys(settings.signs || {}).length ? 'Tap a dotted word to see what it means. ' + (settings.exact ? 'Tap an answer to see what it would do.' : 'Tap an answer to choose it.') + ' Nothing is final until you press the button below.'
  : !settings.heard && d.options.some(o => (o.expects || []).length) ? 'Tap an answer to hear what your council expects to come of it.' : '');
card({
  id: 'decision', kind: 'flow', key: () => { const m = S.court[matter()] || {}; return m.id + ':' + JSON.stringify(m.ctx || 0); },
  render() {
    const i = matter(), d = ask('courtInfo', [], S).filter(x => x.i === i)[0], left = waits() - 1;
    if (!d) return stageCard({ title: 'A matter waits', scene: 'hall', text: 'The page is blank. The clerks are looking for the right one.', foot: foot({ right: btn({ label: 'Back to the realm', u: 'later', wide: true }) }) });
    return decisionCard(d, { pick: U.pick && U.pick.id === d.id ? U.pick.k : null, count: left > 0 ? left + ' more after this' : '', charge: S.opts.sigil, look: lookOf('d' + d.id + S.t, d.scene), name: S.opts.name, tip: firstWords(d) });
  },
});
card({
  id: 'outcome', kind: 'flow', key: () => S.outcome.id + ':' + S.t,
  render() {
    const n = waits(), end = S.flags && S.flags.ends, o = S.outcome, fight = S.storyFights && S.storyFights.length;
    // On the last evening one thing leads to the next, and nobody goes back to the realm. Otherwise the button says what follows, and the
    // card after it says how many are left: one number, in one place.
    const night = S.grey && S.grey.day && !S.grey.day.result;
    return outcomeCard(o, { charge: S.opts.sigil, name: S.opts.name, look: lookOf('o' + o.id + S.t, o.scene), next: end || night ? { label: 'Go on', a: null, u: 'onward' } : fight ? { label: 'To battle', a: null, u: 'onward' } : n ? { label: 'Next matter', a: null, u: 'onward' } : { a: null, u: 'onward' } });
  },
});
// On from an outcome: the next matter comes by itself, so that a morning at court is read through like a chapter.
command('onward', () => {
  const m = first();
  U.card = m ? m.id : null; U.pick = null;
  audio.cue('open');
  dispatch({ type: 'outcome.ok' });
});
