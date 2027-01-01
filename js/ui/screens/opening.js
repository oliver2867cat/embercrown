// The opening. Before the first matter of a reign: who you are, where, what has happened, how one rules, and who judges it, in plain
// words, for somebody who has never heard of any of it. And before the council first speaks: who the four of them are.
// Both can be passed over, and both can be read again from the help. No page here says anything the story means to tell later.
import { card, command, render, saveU, set, settings, S, U } from '../app.js';
import { audio } from '../audio.js';
import { art, btn, foot, say, para, mark, meter, chip, icon, speaker, num } from '../dom.js';

const estate = k => Math.round((S && S.estates && S.estates[k]) || 50);
const judge = (k, name, who) => '<div class="judge"><p class="judge-head">' + mark(k, 18) + '<b>' + name + '</b><span>' + estate(k) + '</span></p>' + meter({ value: estate(k), tone: k, marks: [25, 75], label: name }) + '<p class="judge-who">' + say(who) + '</p></div>';
const step = (name, text) => '<li>' + icon(name, { size: 24 }) + '<span>' + say(text) + '</span></li>';
const crowned = () => !!(S && (S.t > 0 || (S.chose && S.chose.crown_weight)));      // read again, or read late
export const PAGES = [
  { id: 'march', scene: 'march', title: 'This is the March',
    text: () => 'It is a small, cold kingdom at the edge of the world, and it is yours. Everything inside the burning line belongs to you: three towns, some thin fields and one old castle. The castle stands in Cinderfell, your capital. The land all around belongs to families who are richer and stronger than you are.' },
  { id: 'father', scene: 'crypt', title: 'Your father ruled it',
    text: () => 'He once had nine towns. He lost six of them. Nineteen days ago he was found dead at the bottom of a stair, with ash on his hands. Everybody says that he fell. He left you his crown' + (!crowned() && S && S.debt && S.debt.owed ? ', and he left you his debts: ' + num(S.debt.owed) + ' gold, owed to the bank.' : ', and his debts to the bank.') },
  { id: 'fire', scene: 'hearth', title: 'A fire under the castle',
    text: () => 'It is magic, and older than the castle. It keeps the great cold of the north away from your door. The people who look after it are called Keepers. The power it gives is called Ember, and a ruler can spend it. Your father would not touch it for twelve years. He never said why.' },
  { id: 'crown', scene: 'hall', title: () => (crowned() ? 'Now the crown is yours' : 'Tonight they crown you'),
    text: () => 'You have never ruled anything. Make the March strong again, and rich. Win back the towns that were lost. Keep your people fed, and your neighbours careful. And find out, if you can, what happened on that stair.' },
  { id: 'rule', scene: 'council', title: 'How you rule',
    body: () => '<ul class="how">' + step('court', 'People bring you their problems. You choose an answer, and live with it.') + step('map', 'Then the map is yours. Build in your towns, raise soldiers, make friends or enemies.') +
      step('attack', 'When there is a battle, command it yourself or send your captains.') + step('hourglass', 'When you have done what you want, end the season. The next one brings news.') + '</ul><p class="how-note">Your reign lasts about nine years, and a year has four seasons. Nothing hurries you. Everything you do is saved at once.</p>' },
  { id: 'judges', scene: 'feast', title: 'Three groups judge you',
    body: () => '<p class="how-note first">Each has a number from 0 to 100: how much they like you. Below 25 they turn on you. At court they are called the estates.</p><div class="judges">' + judge('commons', 'Commons', 'The ordinary people. If they turn on you, there are riots.') + judge('lords', 'Lords', 'The nobles. If they turn on you, they keep back your taxes and plot.') +
      judge('keepers', 'Keepers', 'They tend the fire. If they turn on you, it gives you less.') + '</div><div class="example">' + (!settings.exact ? '<p>Everything you decide moves these numbers. You find out afterwards how much. Before you choose, your council tells you what it expects.</p>'
        : '<p>Under every answer stands what it will do:</p><p class="chips">' + chip({ text: 'Commons +8', tone: 'good', icon: 'commons' }) + chip({ text: 'Lords -4', tone: 'bad', icon: 'lords' }) + '</p><p>This one would please the ordinary people, and annoy the nobles a little.</p>') + '</div>' },
];
// Whoever skips gets the whole of it on one page
const SHORT = { id: 'short', scene: 'march', title: 'In short', text: () => 'You rule a small, poor kingdom called the March. People bring you problems, and you choose an answer. Then you build, raise soldiers and end the season. Your reign lasts about nine years. Your neighbours are stronger than you are, so far. Make the March strong and rich, keep your people on your side, and watch the north.' };
const again = () => typeof U.reread === 'number';
const brief = () => !again() && U.opening === 'short';
const page = () => Math.max(0, Math.min(PAGES.length - 1, again() ? U.reread : Number(U.opening) || 0));
const dots = (i, n) => '<div class="steps" role="img" aria-label="Page ' + (i + 1) + ' of ' + n + '">' + Array.from({ length: n }, (_, k) => '<i class="' + (k === i ? 'on' : k < i ? 'done' : '') + '"></i>').join('') + '</div>';
card({
  id: 'opening', kind: 'cinema', key: () => (brief() ? 'short' : String(page())),
  render() {
    const i = page(), one = brief(), P = one ? SHORT : PAGES[i], last = one || i === PAGES.length - 1;
    return '<section class="opening o-' + P.id + '">' + art(P.scene, { cls: 'opening-art' }) + (one ? '' : dots(i, PAGES.length) + btn({ kind: 'quiet', cls: 'opening-skip', label: again() ? 'Close' : 'Skip', u: 'opening:skip' })) +
      '<div class="opening-scroll"><div class="opening-in"><h1>' + say(typeof P.title === 'function' ? P.title() : P.title) + '</h1>' + (P.text ? '<div class="prose">' + para(P.text()) + '</div>' : '') + (P.body ? P.body() : '') + '</div></div>' +
      foot({ left: i || one ? btn({ label: 'Back', u: 'opening:back' }) : '', right: btn({ kind: 'primary', wide: !i && !one, label: !last ? 'Go on' : again() ? 'Close' : crowned() ? 'Rule' : 'To the crowning', u: 'opening:next' }) }) + '</section>';
  },
  mount() { audio.bed('wind'); },
  unmount() { audio.bed('hall'); },
});
function turn(to) {
  if (to >= PAGES.length) { if (again()) U.reread = null; else { U.opening = 'done'; set('openingSeen', true); } audio.cue(again() ? 'close' : 'open'); } else { if (again()) U.reread = to; else U.opening = to; audio.cue('tap'); }
  saveU(true); render();
}
command('opening', ([k]) => {
  if (k === 'read') { U.sheets = []; U.reread = 0; audio.cue('open'); saveU(true); render(); return; }
  if (k === 'back') { turn(Math.max(0, page() - 1)); return; }
  if (k === 'skip' && !again()) { U.opening = 'short'; audio.cue('tap'); saveU(true); render(); return; }
  turn(k === 'skip' || brief() ? PAGES.length : page() + 1);
});

// ---------------------------------------------------------------------------------------------
export const TABLE = [
  ['chancellor', 'Osric Pell, Chancellor', 'He looks after your money. He taught you to count, with biscuits.'],
  ['marshal', 'Sir Brannoch Hale, Marshal', 'He leads your soldiers. He taught you to ride.'],
  ['whisperer', 'Ilse Wren, Whisperer', 'Your spy. She hears what people say when you are not there.'],
  ['warden', 'Mother Thessaly, Hearthwarden', 'She looks after the fire. She is sixty-one, and looks ninety.'],
];
card({
  id: 'table', kind: 'cinema',
  render: () => '<section class="opening o-table">' + art('council', { cls: 'opening-art' }) + '<div class="opening-scroll"><div class="opening-in"><h1>The four at your table</h1><div class="prose"><p>They helped your father rule. Now they help you.</p></div><ul class="who">' +
    TABLE.map(t => '<li>' + speaker(t[0], { size: 44 }) + '<p><b>' + say(t[1]) + '</b><span>' + say(t[2]) + '</span></p></li>').join('') + '</ul><p class="how-note">' +
    say('Tap an answer, and they tell you what they think will come of it. A good adviser is right more often than a bad one, but nobody is always right. A seal beside an answer means that this adviser would choose it.') + '</p></div></div>' + foot({ right: btn({ kind: 'primary', wide: true, label: 'Hear what they have to say', u: 'table.on' }) }) + '</section>',
});
command('table.on', () => { U.table = true; set('tableSeen', true); audio.cue('open'); saveU(true); render(); });
