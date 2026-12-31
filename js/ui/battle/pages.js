// The quiet pages on either side of the fight: drawing up the line, and counting who came back.
import { esc, icon, unitGlyph, btn, foot, segments, chips, cinema, plural } from '../dom.js';
import { FORM, TYPES, plain, about, lineup, seen, mySide } from './link.js';

const LANES = ['Left', 'Centre', 'Right'], WALLS = ['', 'a palisade', 'stone walls', 'high walls'], GRADE = ['green', 'trained', 'veteran', 'elite'];
export const oddsWord = p => { const v = Math.round(p * 100); return v >= 95 ? 'Certain' : v >= 75 ? 'Very likely' : v >= 55 ? 'Likely' : v >= 45 ? 'Even odds' : v >= 25 ? 'Unlikely' : v >= 6 ? 'Long odds' : 'Hopeless'; };
function oddsLine(p) {
  const v = Math.round(p * 100), w = oddsWord(p), say = w === 'Certain' ? 'Certain victory' : w === 'Even odds' || w === 'Long odds' ? w + ' \u00b7 ' + v + '%' : w === 'Hopeless' ? 'Hopeless' : w + ' victory \u00b7 ' + v + '%';
  return '<div class="bs-odds"><p><b>' + say + '</b><span>By the Marshal\u2019s reckoning</span></p><span class="bs-scale" role="img" aria-label="' + say + '"><i style="width:' + v + '%"></i></span></div>';
}
const upper = t => t.charAt(0).toUpperCase() + t.slice(1);
// a story may be fought in a hall or a yard, and those have a name of their own and no field
export const fieldName = w => (!w.place ? 'The field' : /^the /.test(w.place) ? upper(w.place) : 'The field at ' + w.place);
function whatKind(info) {
  const w = info.walls.level, wall = WALLS[w];
  if (info.kind === 'stand') return 'The last stand' + (w ? ', behind ' + wall : '');
  if (info.me === 'def') return w ? 'You hold ' + wall : 'You hold the ground';
  return w ? 'You storm ' + wall : 'You attack';
}

const tile = (u, pos, lift, label) => '<button type="button" class="bs-tile' + (u ? '' : ' none') + (lift === pos ? ' lift' : lift ? ' may' : '') + '" data-u="bt:slot:' + pos + '" aria-label="' + esc(label + ': ' + (u ? u.name + ', ' + u.men + ' men' : 'empty')) + '">' +
  (u ? unitGlyph(u.type, { size: 22 }) + '<span><b>' + esc(plain(u.type)) + '</b><small>' + u.men + (Math.floor(u.xp) ? ' \u00b7 ' + GRADE[Math.floor(u.xp)] : '') + '</small></span>' : '<small>' + (lift ? 'Here' : 'Empty') + '</small>') + '</button>';
const foeTile = u => '<span class="bs-foe' + (u && u.type ? '' : ' dark') + '">' + (!u ? '' : u.type ? unitGlyph(u.type, { size: 18 }) + '<small>' + u.men + '</small>' : '<small>?</small>') + '</span>';

// The part of the setup page that changes. lift: the place picked up ('f0', 's1', 'r2') or null.
export function setupBody(B, info, lift) {
  const w = about(B), D = lineup(B), E = seen(B), at = n => (n === null || n === undefined ? null : D.units[n]), held = lift ? at(({ f: D.front, s: D.support, r: D.reserve })[lift[0]][Number(lift[1])]) : null;
  const row = (r, list, k) => '<div class="bs-row">' + [0, 1, 2].map(l => tile(at(list[l]), k + l, lift, LANES[l] + ', ' + r)).join('') + '</div>';
  const foes = r => '<div class="bs-row">' + [0, 1, 2].map(l => foeTile(E.units.find(u => u.lane === l && u.row === r))).join('') + '</div>';
  const back = E.reserve.length, column = Math.max(0, E.count - E.units.length - back), known = E.reserve.filter(Boolean);
  const unseen = back + column ? ' ' + (known.length === back && back ? 'Behind them: ' + known.map(t => TYPES[t].name.toLowerCase()).join(', ') + '.' : (back + column) + ' more ' + (back + column === 1 ? 'waits' : 'wait') + ' behind.') : '';
  return '<header class="bs-head"><h1>' + esc(fieldName(w)) + '</h1><p>' + esc(whatKind(info)) + ' \u00b7 ' + esc(info.ground.name.toLowerCase()) + ' \u00b7 ' + esc(info.sky.name.toLowerCase()) + '</p></header>' + (w.odds === null ? '' : oddsLine(w.odds)) +
    '<div class="bs-lore">' + [info.ground.id === 'coast' ? '' : info.ground.line, info.sky.id === 'clear' ? '' : info.sky.line, info.walls.level ? info.walls.line : ''].filter(Boolean).map(t => '<p>' + esc(t) + '</p>').join('') + '</div>' +
    '<section class="bs-block"><h2>' + esc(w.name) + (w.leader ? '<span>led by ' + esc(w.leader) + '</span>' : '') + '</h2><div class="bs-foes">' + foes(1) + foes(0) + '</div><p class="bs-note">' + esc('About ' + E.count + ' ' + plural(E.count, 'company', 'companies') + '.' + unseen + (E.habit ? ' ' + E.habit : '')) + '</p></section>' +
    '<section class="bs-block mine"><h2>Your line<span>' + (held ? 'Now tap where the ' + esc(held.name.toLowerCase()) + ' should stand' : 'Tap a company, then a place') + '</span></h2><div class="bs-lanes"><span>Left</span><span>Centre</span><span>Right</span></div>' + row('front', D.front, 'f') + row('behind', D.support, 's') +
    '<div class="bs-reserve"><span>Reserve' + (D.column ? '<small>' + D.column + ' more on the road</small>' : '') + '</span>' + [0, 1, 2, 3].map(i => { const u = at(D.reserve[i]); return '<button type="button" class="bs-tile small' + (u ? '' : ' none') + (lift === 'r' + i ? ' lift' : lift ? ' may' : '') + '" data-u="bt:slot:r' + i + '" aria-label="' + esc('Reserve: ' + (u ? u.name + ', ' + u.men + ' men' : 'empty')) + '">' + (u ? unitGlyph(u.type, { size: 22 }) + '<small>' + u.men + '</small>' : '') + '</button>'; }).join('') + '</div></section>' +
    '<section class="bs-block bs-forms"><div>' + segments({ label: 'Formation', u: 'bt:form', on: D.form, items: Object.keys(FORM).map(id => ({ id, label: FORM[id].name })) }) + '</div><p class="bs-note">' + esc(D.form && FORM[D.form] ? FORM[D.form].line : 'Your own order of battle.') + '</p></section>';
}
// One line that comes before everything: a rider in, and the field not yet in sight
export const newsHtml = B => cinema({ cls: 'bt-news', scene: 'wall', title: 'A rider comes in', text: B.about.news, foot: foot({ right: btn({ kind: 'primary', label: 'To the walls', u: 'bt:news' }) }) });
export function setupHtml(B, info, lift) {
  return '<section class="bs" aria-label="Before the battle"><div class="bs-field"><canvas aria-hidden="true"></canvas></div>' + (info.mortal ? '' : btn({ kind: 'quiet', label: 'Withdraw', u: 'bt:withdraw', cls: 'bs-back' })) +
    '<div class="bs-scroll"><div class="bs-in">' + setupBody(B, info, lift) + '</div></div>' + foot({ left: btn({ label: 'Let them fight', u: 'bt:auto' }), right: btn({ kind: 'primary', label: 'Take command', u: 'bt:begin' }) }) + '</section>';
}
// The order of battle after moving what stands at a to b (or changing the two about)
export function moved(D, a, b) {
  const x = { front: D.front.slice(), support: D.support.slice(), reserve: [0, 1, 2, 3].map(i => (D.reserve[i] === undefined ? null : D.reserve[i])) }, box = p => x[{ f: 'front', s: 'support', r: 'reserve' }[p[0]]], i = p => Number(p[1]);
  const t = box(a)[i(a)]; box(a)[i(a)] = box(b)[i(b)]; box(b)[i(b)] = t;
  x.reserve = x.reserve.filter(n => n !== null);
  return x;
}

// ---------------------------------------------------------------------------------------------
export function afterHtml(B, R) {
  const me = mySide(B), foe = me === 'att' ? 'def' : 'att', w = about(B), won = R.winner === me, info = B.set, ours = R.units[me] || [], L = R.losses[foe], C = R.commander;
  const scene = info.weather === 'snow' ? 'snow' : !won || info.wall ? 'burning' : 'field';
  const row = (u, i) => '<div class="ba-row' + (u.disband ? ' lost' : '') + '" style="--i:' + i + '">' + unitGlyph(u.type, { size: 22 }) + '<b>' + esc(TYPES[u.type].name) + '</b><span class="ba-was">' + u.start + '</span>' + icon('chevron-right', { size: 14 }) +
    '<span class="ba-now" data-from="' + u.start + '" data-to="' + (u.disband ? 0 : u.men) + '">' + (u.disband ? 0 : u.men) + '</span><span class="ba-loss' + (u.disband || u.men < u.start ? '' : ' whole') + '">' + (u.disband ? 'lost' : u.men < u.start ? '\u2212' + (u.start - u.men) : 'whole') + '</span></div>';
  const list = [], up = ours.filter(u => u.tierUp && !u.disband), kinds = {};
  up.forEach(u => { kinds[TYPES[u.type].name + ' are now ' + GRADE[Math.min(3, Math.floor(u.xp))]] = 1; });
  Object.keys(kinds).slice(0, 3).forEach(text => list.push({ text, tone: 'good', icon: 'host' }));
  const fate = { wounded: 'was wounded', captured: 'was taken', slain: 'was slain' };
  if (fate[C[me]]) list.push({ text: 'Your commander ' + fate[C[me]], tone: 'bad', icon: 'warning' });
  if (R.ember[me]) list.push({ text: R.ember[me] + ' ember spent', tone: 'neutral', icon: 'ember' });
  const gone = L.start - L.end, about10 = n => (n >= 20 ? Math.round(n / 10) * 10 : n);
  const place = w.place, grey = w.foe === 'grey', meaning = info.kind === 'stand' ? (won ? 'Nobody has got over the wall. Nobody out there is leaving, either.' : 'The gate is down, and they are coming in. They are not hurrying.') : won ? (B.sides[0].is === 'att' ? fieldName(w) + ' is yours.' : upper(place || 'The ground') + ' still stands.') : R.retreat ? 'Your army has left the field.' : me === 'att' ? fieldName(w) + ' is lost.' : upper(place || 'The ground') + ' has fallen to ' + w.name.replace(/^The /, 'the ') + '.';
  const body = '<div class="ba"><section><h2>Your army</h2>' + ours.map(row).join('') + '</section><section><h2>' + esc(w.name) + '</h2><p>' + (gone <= 0 ? 'They lost nobody that mattered.' : 'About ' + about10(gone) + ' of ' + about10(L.start) + (grey ? ' were stopped.' : ' fell or fled.')) +
    (fate[C[foe]] && w.foe !== 'grey' ? ' ' + esc(w.leader || 'Their captain') + ' ' + fate[C[foe]] + '.' : '') + '</p></section>' + chips(list.concat(w.spoils)) + '</div>';
  return cinema({ cls: 'bt-after ' + (won ? 'won' : 'lost'), scene, title: R.title || (won ? 'Victory' : 'Defeat'), text: meaning, body, foot: foot({ right: btn({ kind: 'primary', label: 'Continue', a: { type: 'battle.done' } }) }) });
}
