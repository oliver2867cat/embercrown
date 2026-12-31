// The quiet pages on either side of the fight: drawing up the line, and counting who came back.
import { esc, say, icon, unitGlyph, btn, foot, segments, chips, cinema, plural, num } from '../dom.js';
import { formLine } from '../../engine/battle.js';
import { beatsHtml } from './beats.js';
import { battleInfo, FORM, TYPES, WHERE, plain, about, learned, lineup, seen, mySide, called } from './link.js';

const LANES = ['Left', 'Centre', 'Right'], WALLS = ['', 'a palisade', 'stone walls', 'high walls'], GRADE = ['green', 'trained', 'veteran', 'elite'];
export const oddsWord = p => { const v = Math.round(p); return v >= 95 ? 'Certain' : v >= 80 ? 'Very likely' : v >= 62 ? 'Likely' : v >= 40 ? 'Even odds' : v >= 20 ? 'Unlikely' : v >= 6 ? 'Long odds' : 'Hopeless'; };
// o: a number from 0 to 1, as the campaign counted it, or { percent, word, sure } from battleOdds: it moves while they are still counting
export function oddsLine(o) {
  if (o && o.early) return '<div class="bs-odds counting"><p><b>How will it go?</b><span>The Marshal is counting</span></p><span class="bs-scale"><i style="width:0"></i></span></div>';
  const q = typeof o === 'number' ? { percent: o * 100, sure: true } : o, v = Math.round(q.percent), w = q.word || oddsWord(v), num = isFinite(v);
  const say = q.word && !/^(Certain|Very likely|Likely|Even odds|Unlikely|Long odds|Hopeless)$/.test(q.word) ? q.word : w === 'Certain' ? 'Certain victory' : /likely$/i.test(w) ? w + ' victory' : w;
  return '<div class="bs-odds' + (q.sure ? '' : ' counting') + '"><p><b>' + esc(say + (num ? ' \u00b7 ' + v + '%' : '')) + '</b><span>' + (q.sure ? 'If your captains fight it' : 'The Marshal is counting') + '</span></p>' + (isFinite(v) ? '<span class="bs-scale" role="img" aria-label="' + esc(say) + '"><i style="width:' + v + '%"></i></span>' : '') + '</div>';
}
const upper = t => t.charAt(0).toUpperCase() + t.slice(1);
// a story may be fought in a hall or a yard, and those have a name of their own and no field
export const fieldName = w => (!w.place ? 'The field' : /^the /.test(w.place) ? upper(w.place) : 'The field at ' + w.place);
const headline = (w, info) => (!w.place || /^the /.test(w.place) ? fieldName(w) : info.kind === 'stand' ? w.place : info.walls.level ? 'The walls of ' + w.place : fieldName(w));
function whatKind(info) {
  const w = info.walls.level, wall = WALLS[w];
  if (info.kind === 'stand') return 'The last stand' + (w ? ', behind ' + wall : '');
  if (info.me === 'def') return w ? 'You hold ' + wall : 'You hold the ground';
  return w ? 'You storm ' + wall : 'You attack';
}

const inside = u => '<span class="bs-n">' + unitGlyph(u.type, { size: 18 }) + '<b>' + u.men + '</b>' + (Math.floor(u.xp || 0) ? '<small>' + GRADE[Math.floor(u.xp)] + '</small>' : '') + '</span><small class="bs-kind">' + esc(u.title || plain(u.type)) + '</small>';
const tile = (u, pos, lift, label) => '<button type="button" class="bs-tile' + (u ? '' : ' none') + (lift === pos ? ' lift' : lift ? ' may' : '') + '" data-u="bt:slot:' + pos + '" aria-label="' + esc(label + ': ' + (u ? u.name + ', ' + u.men + ' men' : 'empty')) + '">' + (u ? inside(u) : '<small>' + (lift ? 'Here' : 'Empty') + '</small>') + '</button>';
const foeTile = u => '<span class="bs-foe' + (u && u.type ? '' : ' dark') + '">' + (!u ? '' : u.type ? inside(u) : '<small>not seen</small>') + '</span>';

// What the word beside a company means, where it is read for the first time (data/combat.js, XP: six in a hundred more for each step, and eight less tired)
const GRADES = '<p class="bs-note bs-grades">Trained, veteran, elite: with each step soldiers hit harder, tire later and stand longer.</p>';
// The part of the setup page that changes. lift: the place picked up ('f0', 's1', 'r2') or null. odds: the last word of battleOdds
export function setupBody(B, info, lift, odds) {
  const w = about(B), D = lineup(B), E = seen(B), at = n => (n === null || n === undefined ? null : D.units[n]), held = lift ? at(({ f: D.front, s: D.support, r: D.reserve })[lift[0]][Number(lift[1])]) : null, know = learned(B), plainly = !know.fought && B.set.kind !== 'stand';
  const row = (r, list, k) => '<div class="bs-row">' + [0, 1, 2].map(l => tile(at(list[l]), k + l, lift, LANES[l] + ', ' + r)).join('') + '</div>';
  const seenRow = r => [0, 1, 2].map(l => E.units.find(u => u.lane === l && u.row === r)), foes = r => { const q = seenRow(r); return q.some(Boolean) ? '<div class="bs-row">' + q.map(foeTile).join('') + '</div>' : ''; };
  const back = E.reserve.length, column = Math.max(0, E.count - E.units.length - back), known = E.reserve.filter(Boolean), kinds = known.reduce((m, t) => { m[t] = (m[t] || 0) + 1; return m; }, {});
  const unseen = back + column ? (known.length === back && back ? 'Behind them: ' + Object.keys(kinds).map(t => (kinds[t] > 1 ? kinds[t] + ' of ' : '') + TYPES[t].name.toLowerCase()).join(', ') + (column ? ', and ' + column + ' more on the road' : '') + '.' : (back + column) + ' more ' + (back + column === 1 ? 'waits' : 'wait') + ' behind.') : '';
  const o = odds || w.odds, lore = [info.ground.id === 'coast' || WHERE[w.site] ? '' : info.ground.line, info.sky.id === 'clear' ? '' : info.sky.line, info.walls.level ? info.walls.line : '', info.walls.level && info.me === 'att' ? 'The wall counts for them. Their numbers drop when it breaks.' : ''].filter(Boolean);
  const graded = D.units.some(u => Math.floor(u.xp || 0) > 0);
  return '<header class="bs-head"><h1>' + esc(headline(w, info)) + '</h1><p>' + esc(whatKind(info)) + ' \u00b7 ' + esc(WHERE[w.site] || info.ground.name.toLowerCase() + ' \u00b7 ' + info.sky.name.toLowerCase()) + '</p></header>' + (o === null || o === undefined ? '<div class="bs-odds"></div>' : oddsLine(o)) +
    '<section class="bs-block"><h2><b>' + esc(w.name) + '</b><span>' + esc(E.count + ' ' + plural(E.count, 'company', 'companies')) + (w.leader ? '<i class="bs-led">, led by ' + esc(w.leader) + '</i>' : '') + '</span></h2><div class="bs-foes">' + foes(1) + foes(0) + '</div>' + (unseen || E.habit ? '<p class="bs-note">' + esc(unseen) + (E.habit ? '<i class="bs-habit"> ' + esc(E.habit) + '</i>' : '') + '</p>' : '') + '</section>' +
    '<section class="bs-block mine"><h2>Your line<span>' + (held ? 'Now tap where the ' + esc(held.name.toLowerCase()) + ' should stand' : 'Tap a company, then a place') + '</span></h2>' + row('front', D.front, 'f') + row('behind', D.support, 's') +
    (plainly && !D.column && !D.reserve.some(n => n !== null && n !== undefined) ? '' : '<div class="bs-reserve"><span>Reserve' + (D.column ? '<small>' + D.column + ' on the road</small>' : '') + '</span>' + [0, 1, 2, 3].map(i => { const u = at(D.reserve[i]); return '<button type="button" class="bs-tile small' + (u ? '' : ' none') + (lift === 'r' + i ? ' lift' : lift ? ' may' : '') + '" data-u="bt:slot:r' + i + '" aria-label="' + esc('Reserve: ' + (u ? u.name + ', ' + u.men + ' men' : 'empty')) + '">' + (u ? unitGlyph(u.type, { size: 20 }) + '<small>' + u.men + '</small>' : '') + '</button>'; }).join('') + '</div>') + '</section>' +
    (plainly ? '' : '<section class="bs-block bs-forms"><div>' + segments({ label: 'Plan of battle', u: 'bt:form', on: D.form, items: Object.keys(FORM).map(id => ({ id, label: FORM[id].name })) }) + '</div><p class="bs-note">' + esc(D.form && FORM[D.form] ? formLine(D.form, D.units.map(u => u.type)) : 'Your own order of battle.') + '</p></section>') +
    (know.fought < 3 && B.set.kind !== 'stand' ? '<section class="bs-block"><h2>What beats what</h2>' + beatsHtml() + (graded ? GRADES : '') + '</section>' : graded && know.fought < 8 ? GRADES : '') +
    (B.set.kind === 'stand' ? '<p class="bs-lore">Hold until first light, and the night is won. You don\u2019t have to beat them all.</p>' : '') +
    (know.powers && know.fought < 6 ? '<p class="bs-lore">You carry ' + B.sides[0].ember + ' Ember. Fire, a ward and courage can be called while it lasts. What you burn here will not warm a hearth.</p>' : '') +
    (lore.length && !plainly ? '<div class="bs-lore">' + lore.map(t => '<p>' + esc(t) + '</p>').join('') + '</div>' : '');
}
// One line that comes before everything: a rider in, and the field not yet in sight
export const newsHtml = B => cinema({ cls: 'bt-news', scene: 'wall', title: 'A rider comes in', text: B.about.news, foot: foot({ right: btn({ kind: 'primary', label: 'To the walls', u: 'bt:news' }) }) });
export function setupHtml(B, info, lift) {
  return '<section class="bs" aria-label="Before the battle"><div class="bs-scroll"><div class="bs-field ' + (B.set.weather === 'snow' ? 'snow' : '') + '"><canvas aria-hidden="true"></canvas>' + (info.mortal ? '' : btn({ kind: 'quiet', label: 'Withdraw', u: 'bt:withdraw', cls: 'bs-back' })) + '</div>' +
    '<div class="bs-in">' + setupBody(B, info, lift) + '</div></div>' + foot({ left: btn({ label: 'Captains command', u: 'bt:auto' }), right: btn({ kind: 'primary', label: 'Take command', u: 'bt:begin' }) }) + '</section>';
}
// The order of battle after moving what stands at a to b (or changing the two about)
export function moved(D, a, b) {
  const x = { front: D.front.slice(), support: D.support.slice(), reserve: [0, 1, 2, 3].map(i => (D.reserve[i] === undefined ? null : D.reserve[i])) }, box = p => x[{ f: 'front', s: 'support', r: 'reserve' }[p[0]]], i = p => Number(p[1]);
  const t = box(a)[i(a)]; box(a)[i(a)] = box(b)[i(b)]; box(b)[i(b)] = t;
  x.reserve = x.reserve.filter(n => n !== null);
  return x;
}

// ---------------------------------------------------------------------------------------------
// The picture says what happened: nobody's town burns because a field was lost, or a wall held.
function sceneOf(B, w, won, att) {
  const k = B.set.kind, walls = !!B.set.wall, snow = B.set.weather === 'snow';
  if (k === 'stand') return won ? 'wall' : 'ashes';
  if (!walls) return won ? (snow ? 'snow' : 'field') : 'ashes';
  if (att) return won ? 'dawn' : 'field';
  return won ? 'wall' : w.foe === 'grey' ? 'waste' : 'burning';
}
// What a battle has taught whoever came through it, in one line and with what it is worth
const RANK = ['', 'trained', 'veterans', 'the best there are'], and = l => (l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1]);
function learntLine(kinds) {
  const by = [1, 2, 3].map(g => ({ g, who: kinds.filter(k => k.rose === g).map(k => called(k.type)) })).filter(x => x.who.length);
  return by.length ? '<p class="ba-note learnt">Your ' + by.map((x, i) => (i ? (i === by.length - 1 ? ', and your ' : ', your ') : '') + esc(and(x.who)) + ' are ' + RANK[x.g] + (i ? '' : ' now')).join('') + '. Soldiers like that hit harder, tire later and stand longer.</p>' : '';
}
const clock = t => { const m = Math.floor(t / 60), s = Math.floor(t % 60); return (m ? m + ' min ' : '') + s + ' s'; };
// due: a line on what the gaps will cost (gapsLine in js/engine/war/after.js), or ''
export function afterHtml(B, R, due) {
  const me = mySide(B), foe = me === 'att' ? 'def' : 'att', w = about(B), won = R.winner === me, info = B.set, ours = R.units[me] || [], L = R.losses[foe], M = R.losses[me], C = R.commander;
  // the same kinds together, the worst hit first
  const kinds = {}; for (const u of ours) { const k = kinds[u.type] || (kinds[u.type] = { type: u.type, n: 0, start: 0, men: 0, gone: 0, rose: 0 }); k.n++; k.start += u.start; k.men += u.disband ? 0 : u.men; if (u.disband) k.gone++; if (u.tierUp && !u.disband) k.rose = Math.min(3, Math.floor(u.xp)); }
  const all = Object.keys(kinds).map(k => kinds[k]).sort((a, b) => (b.start - b.men) - (a.start - a.men)), lost = (a, b) => (a > b ? '\u2212' + (a - b) : 'none');
  const line = (u, i) => '<div class="ba-row' + (u.men ? '' : ' lost') + '" style="--i:' + i + '">' + unitGlyph(u.type, { size: 20 }) + '<b>' + esc(plain(u.type)) + (u.n > 1 ? '<small> \u00d7 ' + u.n + '</small>' : '') + '</b><span class="ba-was">' + u.start + '</span><span class="ba-now" data-from="' + u.start + '" data-to="' + u.men + '">' + u.men + '</span><span class="ba-loss' + (u.men < u.start ? '' : ' whole') + '">' + lost(u.start, u.men) + '</span></div>';
  const each = (u, i) => '<div class="ba-row' + (u.disband ? ' lost' : '') + '" style="--i:' + i + '">' + unitGlyph(u.type, { size: 20 }) + '<b>' + esc(plain(u.type)) + '</b><span class="ba-was">' + u.start + '</span><span>' + (u.disband ? 0 : u.men) + '</span><span class="ba-loss' + (u.disband || u.men < u.start ? '' : ' whole') + '">' + (u.disband ? 'gone' : lost(u.start, u.men)) + '</span></div>';
  const head = '<div class="ba-row ba-head"><i></i><b></b><span>before</span><span>now</span><span>lost</span></div>', broken = all.reduce((n, k) => n + k.gone, 0);
  const list = [];
  const fate = { wounded: 'was wounded', captured: 'was taken', slain: 'was slain' };
  if (fate[C[me]]) list.push({ text: 'Your commander ' + fate[C[me]], tone: 'bad', icon: 'warning' });
  if (R.ember[me]) list.push({ text: R.ember[me] + ' Ember spent', tone: 'neutral', icon: 'ember' });
  const gone = L.start - L.end, about10 = n => (n >= 20 ? Math.round(n / 10) * 10 : n);
  const place = w.place, grey = w.foe === 'grey', meaning = info.kind === 'stand' ? (won ? ((battleInfo(B).lines || []).some(x => x > 0) ? 'They have stopped in the streets, a few doors from the hall. Nobody out there is leaving.' : 'Nobody has got over the wall. Nobody out there is leaving, either.') : 'The gate is down, and they are coming in. They are not hurrying.') : won ? (B.sides[0].is === 'att' ? fieldName(w) + ' is yours.' : w.siege ? 'The siege of ' + place + ' holds.' : upper(place || 'The ground') + ' still stands.') : R.retreat ? 'Your army has left the field.' : me === 'att' ? (info.wall && place ? upper(place) + ' is still theirs.' : fieldName(w) + ' is lost.') : upper(place || 'The ground') + ' has fallen to ' + w.name.replace(/^The /, 'the ') + '.';
  const turns = (R.turns || []).slice(0, 3);
  const body = '<div class="ba">' + (turns.length ? '<ol class="ba-turns">' + turns.map(t => '<li><span>' + clock(t.t || 0) + '</span><p>' + (t.lane === null || t.lane === undefined || /left|centre|right/i.test(t.text) ? '' : '<b>' + LANES[t.lane] + '.</b> ') + esc(t.text) + '</p></li>').join('') + '</ol>' : '') +
    '<section class="ba-table"><h2>Your army<span>' + (M.start - M.end > 0 ? num(M.start - M.end) + ' of ' + num(M.start) + ' dead or hurt' : 'nobody lost') + '</span></h2>' + head + all.map(line).join('') + (broken ? '<p class="ba-note">' + (broken === 1 ? 'One company is gone for good.' : broken + ' companies are gone for good.') + '</p>' : '') + learntLine(all) + (due ? '<p class="ba-note due">' + say(due) + '</p>' : '') +
    (ours.length > all.length ? '<details><summary>Show all ' + ours.length + ' companies</summary>' + ours.map(each).join('') + '</details>' : '') + '</section>' +
    '<section class="ba-foe"><h2>' + esc(w.name) + '</h2><p>' + (gone <= 0 ? 'They lost nobody that mattered.' : 'About ' + about10(gone) + ' of ' + about10(L.start) + (grey ? ' were stopped.' : ' fell or fled.')) +
    (fate[C[foe]] && w.foe !== 'grey' ? ' ' + esc(upper(w.leader || 'Their captain')) + ' ' + fate[C[foe]] + (C[foe] === 'captured' ? ' alive' : '') + '.' : '') + '</p></section>' + chips(list.concat(w.spoils)) + '</div>';
  return cinema({ cls: 'bt-after ' + (won ? 'won' : 'lost'), scene: sceneOf(B, w, won, me === 'att'), title: R.title || (won ? 'Victory' : 'Defeat'), text: R.why ? R.why : meaning, body: (R.why ? '<p class="ba-means">' + esc(meaning) + '</p>' : '') + body, foot: foot({ right: btn({ kind: 'primary', label: 'Continue', a: { type: 'battle.done' } }) }) });
}
