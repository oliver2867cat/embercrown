// Every shared piece of the interface, as functions that return HTML strings. Screens build themselves from these and
// from nothing else, so a button is the same button everywhere. Text handed in is escaped here; the only arguments
// taken as ready HTML are the ones named html, body, foot, lead, right and items.
//
// Taps:  { a: { type: 'build', ... } } sends an engine action; { u: 'sheet:province:harrowdale' } an interface command;
//        { why: 'Not enough gold.' } draws the control as unable to act: a tap shakes it and gives the reason.
import { icon, sigil, estate, seal, unitGlyph } from './icons.js';
import { calm, grow } from './fx.js';
import { big, explain, hidden, shown } from './signs.js';
import { marked } from './words.js';
import { ofVictory } from '../engine/data/odds.js';

export { icon, sigil, estate, seal, unitGlyph };

// ---------------------------------------------------------------------------------------------
// Text and numbers
const ENT = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', '\'': '&#39;' };
export const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ENT[c]);
// Straight quotes from the packs become the ones a book has. A label that is itself quoted keeps single ones inside.
export function curly(text) {
  let s = String(text == null ? '' : text);
  const inner = s.length > 2 && s[0] === '\u201C' && s[s.length - 1] === '\u201D' && s.indexOf('"') > 0;
  if (s.indexOf('"') >= 0) s = s.replace(/(^|[\s(\u201C\u2018])"/g, inner ? '$1\u2018' : '$1\u201C').replace(/"/g, inner ? '\u2019' : '\u201D');
  return s.indexOf('\'') < 0 ? s : s.replace(/(^|[\s(\u201C])'(?=\S)/g, '$1\u2018').replace(/'/g, '\u2019');
}
export const say = s => esc(curly(s)).replace(/(^|[\s(])-(?=\d)/g, '$1' + MINUS);       // and a loss carries a true minus sign
const cx = (...list) => list.filter(Boolean).join(' ');
const MINUS = '\u2212';

// 1,840 in full. Short form from 10,000 ("12.5k"), or already from 1,000 when tight is set (narrow bars, large text).
export function num(n, tight) {
  const v = Math.round(Number(n) || 0), a = Math.abs(v), sign = v < 0 ? MINUS : '';
  if (a >= (tight ? 1000 : 10000)) {
    const k = a / 1000;
    return sign + (k >= 100 ? Math.round(k) : String(Math.floor(k * 10) / 10)) + 'k';
  }
  return sign + String(a).replace(/\B(?=(\d{3})+$)/g, ',');
}
export const signed = (n, tight) => ((Math.round(Number(n) || 0) >= 0 ? '+' : '') + num(n, tight));
const WORDS = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
export const countWord = n => WORDS[n] || String(n);
export const plural = (n, one, many) => (n === 1 ? one : many || one + 's');

// The attributes that make a control do something
export function tap(o) {
  if (!o) return '';
  if (o.why) return ' aria-disabled="true" data-why="' + esc(o.why) + '"' + (o.u ? ' data-alt="' + esc(o.u) + '"' : '');
  return (o.a ? ' data-a="' + esc(JSON.stringify(o.a)) + '"' : '') + (o.u ? ' data-u="' + esc(o.u) + '"' : '') +
    (o.hold ? ' data-hold="' + Number(o.hold) + '"' : '');
}

// ---------------------------------------------------------------------------------------------
// Buttons.  kind: primary (one in view at most) | secondary | quiet | danger
//   { label, kind, a, u, why, icon, sub, wide, hold (ms to keep pressed), id, cls }
export function btn(o) {
  return '<button type="button" class="' + cx('btn', o.kind || 'secondary', o.wide && 'wide', o.hold && 'hold', o.cls) + '"' +
    (o.id ? ' id="' + esc(o.id) + '"' : '') + tap(o) + '>' + (o.hold ? '<i class="hold-fill"></i>' : '') +
    '<span class="btn-in">' + (o.icon ? icon(o.icon, { size: 20 }) : '') + '<span class="btn-text">' + say(o.label) + '</span></span>' +
    (o.sub ? '<span class="btn-sub">' + say(o.sub) + '</span>' : '') + '</button>';
}
export const iconBtn = o => '<button type="button" class="' + cx('icon-btn', o.cls) + '" aria-label="' + esc(o.label) + '"' + tap(o) + '>' + icon(o.icon, { size: 24 }) + '</button>';
// The foot of a card or sheet. left and right are buttons as HTML; note is a line instead of the left button.
export const foot = o => '<footer class="foot">' + (o.note ? '<p class="foot-note">' + say(o.note) + '</p>' : '') + (o.left || '') + (o.right || '') + '</footer>';

// ---------------------------------------------------------------------------------------------
// Chips: what a choice does. A chip is the engine's { text, tone, icon }.
const TINT = { gold: '--res-gold', grain: '--res-grain', mat: '--res-mat', ember: '--res-ember', manpower: '--res-manpower',
  honour: '--stat-honour', honor: '--stat-honour', dread: '--stat-dread' };
const PIP = { commons: '--estate-commons', lords: '--estate-lords', keepers: '--estate-keepers' };
for (const h of ['player', 'varkald', 'merrow', 'dravane', 'hollin', 'sarn', 'lanternford', 'stonekin', 'fens', 'grey']) PIP[h] = '--house-' + h;
const ICON_FOR = { exchange: 'market', honor: 'honour', unrest: 'warning', pop: 'manpower', fort: 'walls', oath: 'oaths', loyalty: 'council', debt: 'gold',
  people: 'manpower', army: 'host', eye: 'spy', crown: 'court', heart: 'shrine',
  rel: 'envoy', war: 'envoy', peace: 'envoy', pact: 'envoy', ally: 'envoy', vassal: 'envoy' };
export function mark(name, size) {
  if (!name) return '';
  if (PIP[name]) return '<i class="pip" style="--c:var(' + PIP[name] + ')"></i>';
  return '<span class="tint"' + (TINT[name] ? ' style="color:var(' + TINT[name] + ')"' : '') + '>' + icon(ICON_FOR[name] || name, { size: size || 16 }) + '</span>';
}
const TONES = { good: 1, bad: 1, warn: 1, oath: 1 };
export const chip = c => '<span class="' + cx('chip', TONES[c.tone] && c.tone, c.dash && 'dash') + '"' + (big(c) ? ' data-big' : '') + '>' + mark(c.icon) + '<span>' + say(c.text) + '</span></span>';
export const moreChip = () => '<span class="chip dash later" title="More will come of this">' + icon('hourglass', { size: 16, title: 'More will come of this' }) + '<span>more later</span></span>';
// On a closed answer the oaths take one short chip; which oath it is stands there in full once the answer is opened.
export function brief(list) {
  const is = c => c.icon === 'oath' || c.icon === 'oaths', l = list || [], n = l.filter(is).length;
  if (!n) return l;
  const bad = l.some(c => is(c) && c.tone === 'bad'), good = l.some(c => is(c) && c.tone === 'good');
  return l.filter(c => !is(c)).concat({ text: bad ? 'Breaks an oath' : good ? 'Keeps an oath' : n > 1 ? countWord(n) + ' oaths' : 'An oath', tone: bad ? 'bad' : good ? 'good' : 'oath', icon: 'oath' });
}
// What you pay, what you gain, estates, reputation, places, houses, oaths: the same order down every card.
const ORDER = { gold: 0, grain: 1, mat: 2, ember: 3, manpower: 4, commons: 10, lords: 11, keepers: 12, honour: 14, honor: 14, dread: 15,
  warning: 20, unrest: 20, walls: 21, fort: 21, oaths: 50, oath: 50, dice: 60 };
export function sortChips(list) {
  const key = c => (c.icon in ORDER ? ORDER[c.icon] : 30) + (ORDER[c.icon] < 5 && c.tone === 'good' ? 5 : 0);
  return (list || []).map((c, i) => [key(c), i, c]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(x => x[2]);
}
// rows: how many lines may show before the rest is only counted (settle() does the counting once it is laid out); of: what is counted
export function chips(list, o) {
  const opt = o || {}, items = sortChips(list).map(chip).join('') + (opt.more ? moreChip() : '');
  return items ? '<span class="chips"' + (opt.rows ? ' data-rows="' + opt.rows + '"' : '') + (opt.of ? ' data-of="' + opt.of + '"' : '') + '>' + items + '</span>' : '';
}
// One effect to a line, in full words
export function effectRows(list, more) {
  const times = {}, key = c => c.text + '|' + (c.why || ''), once = (list || []).filter(c => { times[key(c)] = (times[key(c)] || 0) + 1; return times[key(c)] === 1; });
  const rows = sortChips(once.map(c => (times[key(c)] > 1 ? Object.assign({}, c, { text: /^A line /.test(c.text) ? countWord(times[key(c)]) + ' lines ' + c.text.slice(7) : c.text + ', ' + (['', '', 'twice', 'three times'][times[key(c)]] || times[key(c)] + ' times') }) : c)));
  // Several with one reason stand together, and the reason is given once, under the last of them
  const groups = [], kin = c => c.why && groups.filter(g => g[0].why === c.why && !g[0].unseen === !c.unseen)[0];
  for (const c of rows) { const g = kin(c); if (g) g.push(c); else groups.push([c]); }
  const row = (c, i, g) => { const why = i < g.length - 1 ? '' : (c.why && c.unseen && !hidden() ? 'Unforeseen. ' : '') + explain(c); return '<span class="' + cx('effect', TONES[c.tone] && c.tone, why && 'told') + '">' + mark(c.icon, 18) + '<span class="effect-text">' + say(c.text) + (why ? '<span class="effect-why">' + say(why) + '</span>' : '') + '</span>' +
    (c.unseen && !c.why ? '<span class="unseen">unforeseen</span>' : '') + '</span>'; };
  return groups.map(g => g.map(row).join('')).join('') +
    (more ? '<span class="effect more">' + icon('hourglass', { size: 18 }) + '<span class="effect-text">More will come of this.</span></span>' : '');
}

// ---------------------------------------------------------------------------------------------
// Figures
// { value, max = 100, tone: 'commons' | 'good' | 'bad' | ..., marks: [25, 75], label } The number or word goes beside it.
export function meter(o) {
  const max = o.max || 100, pc = Math.max(0, Math.min(100, 100 * o.value / max));
  const colour = PIP[o.tone] || (o.tone ? '--' + o.tone : '--frost');
  return '<span class="meter' + (o.low ? ' low' : '') + '" role="img" aria-label="' + esc((o.label ? o.label + ': ' : '') + Math.round(o.value) + ' of ' + max) + '"><i style="width:' + pc + '%;--c:var(' + esc(colour) + ')"></i>' +
    (o.marks || []).map(m => '<b style="left:' + 100 * m / max + '%"></b>').join('') + '</span>';
}
export const pips = o => '<span class="pips" role="img" aria-label="' + esc((o.label ? o.label + ': ' : '') + o.n + ' of ' + o.max) + '">' +
  Array.from({ length: o.max }, (_, i) => '<i class="' + (i < o.n ? 'on' : '') + '"></i>').join('') + '</span>';
// { icon, label, value, delta, note, a, u }  one stockpile or standing on a line
export function statRow(o) {
  const inner = '<span class="stat-name">' + mark(o.icon, 20) + '<span>' + esc(o.label) + '</span></span><span class="stat-value">' + esc(typeof o.value === 'number' ? num(o.value) : o.value) + '</span>' +
    (o.delta === undefined ? '' : '<span class="' + cx('stat-delta', o.delta > 0 && 'good', o.delta < 0 && 'bad') + '">' + signed(o.delta) + '</span>');
  return o.a || o.u ? '<button type="button" class="stat"' + tap(o) + '>' + inner + '</button>' : '<div class="stat">' + inner + '</div>';
}

// ---------------------------------------------------------------------------------------------
// Rows
// { lead: html, title, sub, right: html or text via value, value, tone, a, u, why, go: chevron, on: chosen, danger }
export function row(o) {
  const inner = (o.lead ? '<span class="row-lead">' + o.lead + '</span>' : '') +
    '<span class="row-text"><span class="row-title">' + say(o.title) + '</span>' + (o.sub ? '<span class="' + cx('row-sub', o.tone) + '">' + say(o.sub) + '</span>' : '') + (o.chips ? chips(o.chips) : '') + '</span>' +
    (o.value !== undefined ? '<span class="row-value">' + say(o.value) + '</span>' : '') + (o.right || '') +
    (o.why ? icon('lock', { size: 18, cls: 'row-go' }) : o.go ? icon('chevron-right', { size: 18, cls: 'row-go' }) : '');
  const cls = cx('row', o.on && 'on', o.danger && 'danger');
  return o.a || o.u || o.why ? '<button type="button" class="' + cls + '"' + tap(o) + '>' + inner + '</button>' : '<div class="' + cls + '">' + inner + '</div>';
}
export const rows = items => '<div class="rows">' + [].concat(items).filter(Boolean).join('') + '</div>';
// A person or a power: their mark, name and a line under it.  { who: speaker id, name, sub, ... as row() }
export const sealRow = o => row(Object.assign({}, o, { title: o.name, lead: speaker(o.who, { size: 44, charge: o.charge, broken: o.broken }) }));

// Who speaks and with what: wax for a person, metal for a house. Nobody has a face.
export function speaker(id, opts) {
  const o = Object.assign({ size: 44 }, opts);
  if (!id || id === 'none') return '';
  if (id === 'herald') return seal('crown', o);
  if (id === 'petitioner') return seal('plain', o);
  if (['chancellor', 'marshal', 'whisperer', 'warden', 'liora', 'ashwalker', 'crown', 'plain'].indexOf(id) >= 0) return seal(id, o);
  return sigil(id, o);
}

export const section = (title, body, o) => '<section class="' + cx('section', o && o.cls) + '">' + (title ? '<h2 class="section-title">' + say(title) + '</h2>' : '') + body + '</section>';
export const panel = (body, o) => '<div class="' + cx('panel', o && o.cls) + '">' + body + '</div>';
export const para = text => String(text == null ? '' : text).split(/\n+/).filter(Boolean).map(p => '<p>' + say(p) + '</p>').join('');
export const notice = o => '<div class="' + cx('notice', o.tone || 'warn') + '">' + icon(o.icon || 'warning', { size: 20 }) + '<div>' + (o.title ? '<b>' + say(o.title) + '</b>' : '') + para(o.text) + '</div></div>';
// { icon | scene, title, text, act: button html }
export const empty = o => '<div class="empty">' + (o.scene ? art(o.scene, { cls: 'empty-art' }) : '') + '<div class="empty-in">' + (o.mark || (o.icon ? '<span class="empty-mark">' + icon(o.icon, { size: 32 }) + '</span>' : '')) +
  '<h2>' + esc(o.title) + '</h2>' + (o.text ? '<p>' + esc(o.text) + '</p>' : '') + (o.act || '') + '</div></div>';

// ---------------------------------------------------------------------------------------------
// Controls
// items: [{ id, label, lock: reason | null, dot, count }], u: command prefix, so a tap sends u + ':' + id
export function segments(o) {
  return '<div class="segments" role="tablist" aria-label="' + esc(o.label) + '">' + o.items.map(it =>
    '<button type="button" role="tab" class="' + cx('seg', it.id === o.on && 'on', it.lock && 'locked') + '" aria-selected="' + (it.id === o.on) + '"' + tap(it.lock ? { why: it.lock } : { u: o.u + ':' + it.id }) + '>' +
    (it.lock ? icon('lock', { size: 16 }) : '') + '<span>' + esc(it.label) + '</span>' + (it.dot ? '<i class="dot"></i>' : '') + '</button>').join('') + '</div>';
}
// { label, sub, on, u, a, why }  The whole row is the target and the state is written as well as shown.
export const toggle = o => '<button type="button" class="' + cx('row', 'toggle', o.on && 'on') + '" role="switch" aria-checked="' + !!o.on + '"' + tap(o) + '><span class="row-text"><span class="row-title">' + esc(o.label) + '</span>' +
  (o.sub ? '<span class="row-sub">' + esc(o.sub) + '</span>' : '') + '</span><span class="toggle-word">' + (o.on ? 'on' : 'off') + '</span><span class="switch"><i></i></span></button>';
// { title, sub, on, u, a }  one of several; a ring at the left
export const radio = o => '<button type="button" class="' + cx('choice', o.on && 'on') + '" role="radio" aria-checked="' + !!o.on + '"' + tap(o) + '><i class="ring"></i><span class="row-text"><span class="choice-title">' + say(o.title) + '</span>' +
  (o.sub ? '<span class="row-sub">' + say(o.sub) + '</span>' : '') + '</span></button>';
// { value, less: tap, more: tap, label }
export const stepper = o => '<div class="stepper" role="group" aria-label="' + esc(o.label) + '">' + iconBtn(Object.assign({ icon: 'minus', label: 'Fewer' }, o.less)) + '<output>' + esc(o.value) + '</output>' + iconBtn(Object.assign({ icon: 'plus', label: 'More' }, o.more)) + '</div>';
// { id, label, value, max, help, warn, side: html }   Text is 18 px: under 16 an iPhone would zoom the page.
export const field = o => '<div class="field"><label for="' + esc(o.id) + '">' + esc(o.label) + '</label><div class="field-line"><input id="' + esc(o.id) + '" type="text" value="' + esc(o.value) + '" maxlength="' + (o.max || 40) +
  '" autocapitalize="words" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="done">' + (o.side || '') + '</div><p class="' + cx('field-help', o.warn && 'warn') + '" id="' + esc(o.id) + '-help">' + esc(o.warn || o.help || '') + '</p></div>';

// ---------------------------------------------------------------------------------------------
// Pictures. Each lies over a dark gradient in the same tones, so a picture that is late or missing is only darker.
export const SCENE_FOCUS = { title: 0.30, hall: 0.46, council: 0.34, hearth: 0.42, village: 0.48, farm: 0.44, burning: 0.40, field: 0.42,
  snow: 0.37, shrine: 0.44, harbour: 0.31, feast: 0.45, crypt: 0.44, waste: 0.44, ruin: 0.44, drake: 0.28, dawn: 0.40,
  ashes: 0.45, kitchen: 0.44, window: 0.40, wall: 0.42, march: 0.5,
  market: 0.44, green: 0.44, bridge: 0.44, cell: 0.42, marsh: 0.44, forest: 0.42, inn: 0.44, camp: 0.44, bedroom: 0.42, mine: 0.44 };
const SCENE_FALLBACK = { farm: 'village', crypt: 'hall', drake: 'field', kitchen: 'village', window: 'hall', wall: 'field', market: 'village', green: 'farm', bridge: 'field', cell: 'crypt', marsh: 'waste', forest: 'field', inn: 'kitchen', camp: 'field', bedroom: 'window', mine: 'crypt' };
const SCENE_MOTES = { title: 'sparks', hearth: 'sparks', burning: 'sparks', feast: 'sparks', council: 'sparks', kitchen: 'sparks', inn: 'sparks', camp: 'sparks', waste: 'ash', ashes: 'ash', ruin: 'ash' };
const SCENE_WARM = { hearth: 1, burning: 1, council: 1, feast: 1, kitchen: 1, hall: 1, inn: 1, bedroom: 1 };
const url = key => new URL('../../img/scene-' + key + '.webp', import.meta.url).href;
const known = Object.create(null);          // scene -> 'ready' | the scene that stands in for it | 'none'

// A screen's own picture behind its head: the words stand on it and the page scrolls it away.  { scene, html, cls, live: motes }
export const hero = o => '<div class="' + cx('hero', o.cls) + '">' + art(o.scene, { still: !o.live }) + '<div class="hero-in">' + o.html + '</div></div>';
// How a battle would go: { percent, word, sure, early }. The number is always there, at the ends too: a word alone was read as a figure of speech.
export function oddsBar(o) {
  if (!o || o.early) return '<div class="odds wait' + (o ? ' weighing' : '') + '"><p><b>The captains are weighing it</b></p><span class="odds-bar"><i></i></span></div>';
  const v = o.percent, w = ofVictory(o.word) + ' \u00B7 ' + v + '%';
  return '<div class="odds ' + (v >= 62 ? 'fair' : v >= 20 ? 'risky' : 'poor') + (o.sure === false ? ' weighing' : '') + '"><p><b>' + w + '</b><span>' + (o.sure === false ? 'they are still counting' : 'if the captains fight it') + '</span></p><span class="odds-bar" role="img" aria-label="' + w + '"><i style="width:' + Math.max(2, v) + '%"></i></span></div>';
}
// A thing (a building, a work, a miracle) struck in metal.  state: done | cur | open | locked | plain
export const medal = (name, state, size) => '<span class="medal ' + (state || 'plain') + '" style="--m:' + (size || 44) + 'px">' + icon(ICON_FOR[name] || name, { size: Math.round((size || 44) * 0.52) }) + '</span>';
// What a thing costs, in words, with whatever is short in the colour of a loss.  cost: { gold, grain, mat, ember, seasons }, have: S.res
export function price(cost, have) {
  const NAME = { gold: 'gold', grain: 'grain', mat: 'materials', ember: 'Ember' }, out = [];
  for (const k of ['gold', 'grain', 'mat', 'ember']) if (cost[k]) out.push('<span class="' + cx('cost', have && have[k] < cost[k] && 'short') + '">' + mark(k, 16) + '<span>' + num(cost[k]) + ' ' + NAME[k] + '</span></span>');
  if (cost.seasons) out.push('<span class="cost">' + mark('hourglass', 16) + '<span>' + cost.seasons + ' ' + plural(cost.seasons, 'season') + '</span></span>');
  return '<span class="price">' + out.join('') + '</span>';
}

// o.look: 1 to 5, the same picture seen another way (from the other side, closer, by another light), so that a scene that
// comes back does not look like the same card; css .look-1 to .look-5.
export const LOOKS = 6;
export function art(scene, o) {
  const opt = o || {}, key = SCENE_FOCUS[scene] ? scene : 'hall';
  let show = key;
  if (known[key] && known[key] !== 'ready') show = known[key];
  const img = show === 'none' ? '' : '<img src="' + url(show) + '" alt="" decoding="async" draggable="false" data-scene="' + show + '" data-for="' + key + '"' + (known[show] === 'ready' ? ' class="ready"' : '') + '>';
  return '<div class="' + cx('art', SCENE_WARM[key] && 'warm', opt.look && 'look-' + opt.look, opt.cls) + '" style="--focus:' + SCENE_FOCUS[key] * 100 + '%" aria-hidden="true"' + (opt.still || !SCENE_MOTES[key] ? '' : ' data-motes="' + SCENE_MOTES[key] + '"') + '>' + img + '</div>';
}
// load and error do not bubble but can be caught on the way down, so one pair of listeners serves every picture
export function watchPictures(doc) {
  doc.addEventListener('load', e => { const i = e.target; if (i && i.dataset && i.dataset.scene) { known[i.dataset.scene] = 'ready'; i.classList.add('ready'); } }, true);
  doc.addEventListener('error', e => {
    const i = e.target;
    if (!i || !i.dataset || !i.dataset.scene) return;
    const next = i.dataset.scene === i.dataset.for ? SCENE_FALLBACK[i.dataset.for] : null;
    known[i.dataset.for] = next || 'none';
    if (next) { i.dataset.scene = next; i.src = url(next); } else i.remove();
  }, true);
}

// ---------------------------------------------------------------------------------------------
// The card stage: a full-height picture with the words over its lower part. The player looks at this for most of the
// game. Words and answers stand on one veil and are anchored above the foot, so whatever room is left belongs to the
// picture. If there is not enough, the reading part scrolls by itself and the answers stay put.
// o.after is ready HTML that scrolls with the words; o.answers stays above the foot.
export function stageCard(o) {
  return '<article class="' + cx('stagecard', o.cls) + '" aria-label="' + esc(o.title) + '"><div class="backdrop">' + art(o.scene, { look: o.look }) + '</div>' +
    (o.count ? '<p class="card-count' + (o.asks ? ' beside' : '') + '">' + esc(o.count) + '</p>' : '') + (o.asks ? iconBtn({ icon: 'info', label: 'What this means', u: 'sheet:' + o.asks, cls: 'card-ask' }) : '') +
    '<div class="block"><div class="read"><header class="card-head">' + (o.mark ? '<span class="card-seal">' + o.mark + '</span>' : '') +
    '<div class="card-names"><h1>' + say(o.title) + '</h1>' + (o.who ? '<p class="card-who">' + say(o.who) + '</p>' : '') + '</div>' + (o.aside || '') + '</header>' +
    (o.ribbon ? '<p class="ribbon">' + icon('chevron-right', { size: 16 }) + '<span>' + say(o.ribbon) + '</span></p>' : '') +
    '<div class="prose">' + marked(para(o.text), o.name) + '</div>' + (o.after || '') + '</div>' + (o.tip ? '<p class="tip">' + icon('info', { size: 16 }) + '<span>' + say(o.tip) + '</span></p>' : '') + (o.answers || '') + '</div>' + o.foot + '</article>';
}

export function causeLine(c) {
  if (!c) return '';
  if (typeof c === 'string') return c;
  return c.line || 'Because you chose \u201C' + c.took + '\u201D' + (c.when ? ' in ' + c.when.charAt(0).toLowerCase() + c.when.slice(1) : '') + '.';
}
const LEND = l => 'The bank would lend you ' + l.n + ', at ' + l.rate + '% a season.';
// An answer that changes no number says so, beside those that do; and when none does, one line says it for all of them.
const STORY = { text: 'Only the story', tone: 'neutral', icon: 'chronicle', why: 'No number moves. But people remember what you say.' }, FREE = 'Nothing here costs anything. It is about what you say.';
// What somebody at the table says of an answer, once it is open: what they expect to come of it, how good a judge they are, and whether
// they would take it. What they say for taking it stands there only where they have nothing to say about what comes of it.
const SAYS_NOTHING = name => name + ' is angry with you, and says nothing.';
export const counselLine = x => '<span class="' + cx('opt-said', x.silent && 'silent') + '">' + speaker(x.seat, { size: 28 }) + '<span>' + (x.silent ? '<i>' + say(SAYS_NOTHING(x.name)) + '</i>' : '<q>' + say(x.text) + '</q><span class="opt-by">' + [x.name, x.judge, x.wants && 'would choose this'].filter(Boolean).map(say).join(' \u00B7 ') + '</span>') + '</span></span>';
function counsel(op) {
  const urged = op.urged || [], list = op.expects || [], for_ = seat => urged.some(u => u.seat === seat);
  return list.map(x => counselLine(Object.assign({}, x, { wants: for_(x.seat) }))).concat(urged.filter(u => !list.some(x => x.seat === u.seat)).map(u => counselLine({ seat: u.seat, name: u.name, text: u.text, wants: true }))).join('');
}
function option(op, pick, many) {
  const on = op.id === pick, urged = op.urged || [], list = op.story && !hidden() ? [STORY] : shown(op.chips), more = op.more && !hidden(), warn = (op.warn || []).filter(w => !hidden() || w.sure);
  return '<button type="button" class="' + cx('option', on && 'on', op.off && !op.lend && 'off', op.lend && 'lend', pick && !on && 'aside') + '" role="radio" aria-checked="' + on + '" data-u="pick:' + esc(op.id) + '">' +
    '<span class="opt-head"><span class="opt-label">' + say(op.label) + '</span><span class="opt-seals">' + urged.map(u => speaker(u.seat, { size: 28, title: u.name })).join('') + '</span></span>' +
    (op.off ? '<span class="opt-reason">' + icon(op.lend ? 'gold' : 'lock', { size: 16 }) + '<span>' + say(op.off) + (op.lend ? ' ' + LEND(op.lend) : '') + '</span></span>' : '') + (op.hint ? '<span class="opt-hint">' + say(op.hint) + '</span>' : '') +
    chips(brief(list), { rows: many ? 1 : 2, more, of: 'effect' }) +
    '<span class="opt-open">' + effectRows(list, more) +
    warn.map(w => '<span class="' + cx('opt-warn', w.tone) + '">' + icon(w.tone === 'good' ? 'info' : 'warning', { size: 18 }) + '<span>' + say(w.text) + '</span></span>').join('') +
    counsel(op) + '</span></button>';
}
function decisionFoot(d, pick) {
  const op = d.options.find(x => x.id === pick);
  const right = !op ? btn({ kind: 'primary', label: 'Choose an answer', why: 'Choose an answer first.', u: 'nudge' })
    : op.lend ? btn({ kind: 'primary', label: 'Borrow ' + op.lend.n + ' and seal', u: 'seal:borrow' })
      : btn({ kind: 'primary', label: d.seal || (d.kind === 'oath' || d.id === 'crown_weight' ? 'Swear it' : 'Seal this choice'), u: 'seal', why: op.off || null });
  return foot({ left: d.urgent ? '' : btn({ kind: 'quiet', label: 'Later', u: 'later' }), note: d.urgent && !op ? 'This cannot wait.' : '', right });
}
// d: an entry of courtInfo(S). o: { pick: option id or null, count: '1 of 2', charge }
export function decisionCard(d, o) {
  const opt = o || {}, many = d.options.length > 3, done = d.done;
  return stageCard({
    cls: cx('decision', 'n' + d.options.length, opt.pick && 'picked'), title: d.title, scene: d.scene, look: opt.look, count: opt.count, asks: opt.asks || 'explain', name: opt.name, tip: opt.tip, who: d.speakerName,
    mark: speaker(d.speaker, { size: 44, charge: opt.charge }), ribbon: causeLine(d.cause), text: d.text, foot: decisionFoot(d, opt.pick),
    // what had happened before the question came: the same whatever is answered, so it stands with the news and not with the answers
    after: verdicts(d.came) + (done ? '<div class="changed already"><h2 class="section-title">This has already happened</h2>' + effectRows(done.chips) + done.warn.map(w => '<span class="' + cx('opt-warn', w.tone) + '">' + icon(w.tone === 'good' ? 'info' : 'warning', { size: 18 }) + '<span>' + say(w.text) + '</span></span>').join('') + '</div>' : ''),
    answers: (d.story && !hidden() ? '<p class="free">' + FREE + '</p>' : '') + '<div class="answers" role="radiogroup" aria-label="Your answer">' + d.options.map(op => option(op, opt.pick, many)).join('') + '</div>',
  });
}
// Choosing changes the card where it stands: the chosen answer opens upward, the others fold. Returns false if it cannot.
export function choose(card, d, pick) {
  const list = card.querySelector('.answers');
  if (!list || list.children.length !== d.options.length) return false;
  const opts = Array.from(list.children), read = card.querySelector('.read');
  grow([read].concat(opts), () => {
    opts.forEach((el, i) => {
      const on = d.options[i].id === pick;
      el.classList.toggle('on', on);
      el.classList.toggle('aside', !!pick && !on);
      el.setAttribute('aria-checked', on);
    });
    card.classList.toggle('picked', !!pick);
    card.querySelector('.foot').outerHTML = decisionFoot(d, pick);
    settle(card);
    const chosen = list.querySelector('.on');
    if (chosen && list.scrollHeight > list.clientHeight + 1) list.scrollTop = chosen.offsetTop - 8;
  });
  return true;
}
// What the council had expected of the answer that was given, and what those who were wrong about it had missed
const verdict = x => '<li class="' + cx('verdict', x.wait ? 'wait' : x.right ? 'right' : 'wrong') + '">' + speaker(x.seat, { size: 36 }) + '<div><p class="verdict-head"><b>' + (x.wait ? 'You will see if ' + say(x.name) + ' is right' : say(x.name) + ' was ' + (x.right ? 'right' : 'wrong')) + '</b>' + (x.when ? '<span>' + esc(x.when) + '</span>' : '') + '</p><p><q>' + say(x.said) + '</q></p>' +
  (x.why ? '<p class="verdict-why">' + say(x.why) + '</p>' : '') + '</div></li>';
const verdicts = list => (list && list.length ? '<ul class="verdicts">' + list.map(verdict).join('') + '</ul>' : '');
// o: S.outcome. opt: { charge, next: { label, a, u } }
export function outcomeCard(o, opt) {
  const list = o.chips || [];
  return stageCard({
    cls: 'outcome', name: opt.name, title: o.title, scene: o.scene, look: opt.look, who: o.said, mark: speaker(o.speaker, { size: 44, charge: opt.charge }),
    aside: '<span class="card-stamp">' + seal('crown', { size: 44, charge: opt.charge }) + '</span>', text: o.text,
    after: verdicts(o.council) + (list.length || o.more ? '<div class="changed">' + (list.length ? '<h2 class="section-title">What changed</h2>' : '') + effectRows(list, o.more) + '</div>' : ''),
    foot: foot({ right: btn(Object.assign({ kind: 'primary', label: 'Back to the realm', a: { type: 'outcome.ok' } }, opt.next)) }),
  });
}
// A cinematic card: act titles, endings, a gate with no card of its own yet.  { scene, kicker, title, text, body, foot }
export const cinema = o => '<article class="' + cx('cinema', o.cls) + '" aria-label="' + esc(o.title) + '">' + art(o.scene, { cls: 'cinema-art' }) + '<div class="cinema-in">' + (o.kicker ? '<p class="kicker">' + esc(o.kicker) + '</p>' : '') +
  '<h1>' + say(o.title) + '</h1><i class="ember-rule"></i>' + (o.text ? '<div class="prose">' + para(o.text) + '</div>' : '') + (o.body || '') + '</div>' + (o.foot || '') + '</article>';

// Things only the laid-out page can know: how much picture is left, which chips do not fit, what scrolls.
// Call it on the card (or any root) after it is in the page and again when the stage changes size.
export function settle(root) {
  for (const list of root.querySelectorAll('.chips[data-rows]')) {
    const old = list.querySelector('.chip-rest');
    if (old) old.remove();
    const items = Array.from(list.children);
    items.forEach(c => { c.hidden = false; });
    if (!list.offsetParent || !items.length) continue;
    const most = Number(list.dataset.rows), of = list.dataset.of, top = items[0].offsetTop, tall = items[0].offsetHeight + 6;
    const over = (c, max) => Math.round((c.offsetTop - top) / tall) >= max;
    if (!items.some(c => over(c, most))) continue;
    const rest = document.createElement('span');
    rest.className = 'chip-rest';
    // The last goes first. The very first stays, and so does what changes the realm itself (a war, a battle, an oath, a chance): sooner than
    // hide that, the list takes one line more.
    const big = c => c.dataset.big !== undefined, last = items.slice(1).reverse(), small = last.filter(c => !big(c)), first = items.slice(1).find(big) || null;
    const cut = (l, max, before) => {                                   // before: where the count stands, the end if nothing is said
      items.forEach(c => { c.hidden = false; });
      rest.hidden = true;
      list.insertBefore(rest, before || null);
      const fits = () => !items.concat(rest).some(c => !c.hidden && over(c, max));
      if (fits()) return true;
      rest.hidden = false;
      return l.some((c, i) => {
        c.hidden = true;
        rest.textContent = of ? (i + 1) + ' more ' + of + (i ? 's' : '') : 'and ' + (i + 1) + ' more';
        return fits();
      });
    };
    if (!cut(small, most) && !cut(small, most + 1) && !(first && cut(small, most + 1, first))) cut(small.concat(last.filter(big)), most + 1);
    if (rest.hidden) rest.remove();
  }
  const cards = root.classList && root.classList.contains('stagecard') ? [root] : root.querySelectorAll('.stagecard');
  for (const card of cards) {
    const block = card.querySelector('.block'), read = card.querySelector('.read'), pic = card.querySelector('.art');
    // Room is found in steps: reading text one size down when it crowds the picture, then the hints fold away when
    // the words would otherwise have to scroll (a chosen answer always shows its own).
    card.classList.remove('close', 'tight', 'crowd', 'crush', 'risen');
    if (block.offsetTop < 170) card.classList.add('close');
    if (read.scrollHeight > read.clientHeight + 1) card.classList.add('tight');
    if (read.scrollHeight > read.clientHeight + 1 && read.clientHeight < 230) card.classList.add('crowd');
    if (card.classList.contains('decision') && read.scrollHeight > read.clientHeight + 1) card.classList.add('crowd', 'crush');
    const head = card.querySelector('.card-head');
    if (head && block.offsetTop + head.offsetTop < 40) card.classList.add('risen');
    const width = card.clientWidth, H = width * 4 / 3, clear = block.offsetTop + 28;
    const focus = parseFloat(pic.style.getPropertyValue('--focus')) / 100;
    pic.style.transform = 'translate3d(0,' + Math.min(0, Math.round(clear / 2 - focus * H)) + 'px,0)';
    const answers = card.querySelector('.answers'), fade = () => {
      if (answers) answers.classList.toggle('more-below', answers.scrollTop + answers.clientHeight < answers.scrollHeight - 6);
      card.classList.toggle('read-up', read.scrollTop > 4);
      card.classList.toggle('read-down', read.scrollTop + read.clientHeight < read.scrollHeight - 4);
    };
    if (!read._fade) { read._fade = fade; read.addEventListener('scroll', fade, { passive: true }); if (answers) answers.addEventListener('scroll', fade, { passive: true }); }
    fade();
  }
}
export const reduced = calm;
