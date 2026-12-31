// The bands around the field. The markup is made once when the fight opens; after that only what has changed is touched,
// ten times a second, so a thumb on its way to a button never has the button replaced beneath it.
import { esc, icon, sigil, unitGlyph, btn } from '../dom.js';

const LANES = [0, 1, 2], RING = 2 * Math.PI * 14;
// The four orders of the first battle are the bottom row and stay there; what is learned later is laid above them, so no button ever moves
export const BASE = ['charge', 'hold', 'loose', 'reserve'], MORE = ['fall', 'rally'], ORDERS = BASE.concat(MORE), POWERS = ['firestorm', 'ward', 'courage'];
const LATER = { fall: 1, rally: 1 }, SHORT = { firestorm: 'Firestorm', ward: 'Ward', courage: 'Courage', drake: 'Dragon' };
// The orders that answer each warning, lit while it stands, when the rules do not name them (docs/spec/battle.md)
const ANSWERS = { charge: ['hold', 'loose'], recharge: ['hold', 'loose'], press: ['hold'], volley: ['hold', 'fall'], fall: ['charge'], reserve: ['loose'], strike: ['loose', 'fall'],
  rally: ['charge'], allout: ['hold'], firestorm: ['fall', 'ward'], drake: ['fall', 'ward'], surge: ['hold'], pall: ['fall', 'courage'] };
export const answersTo = w => (!w ? [] : Array.isArray(w.answers) ? w.answers.map(a => (typeof a === 'string' ? a : a && a.o)) : ANSWERS[w.kind] || []);

// The small wall beside a number: whoever has it stands on one, and it counts for him there until it is broken
const WALL = '<i class="bt-wall" hidden><svg width="15" height="13" viewBox="0 0 15 13" aria-hidden="true"><path fill="currentColor" d="M0 1h3v2h3V1h3v2h3V1h3v12H0zM1 6.2v1h13v-1zM1 9.8v1h13v-1zM4.5 7.2v2.6h1V7.2zM9.5 7.2v2.6h1V7.2z" fill-rule="evenodd"/></svg></i>';

// o: { charge, know: { all, powers, drake } }: which orders are on the table (link.js, learned)
export function hudHtml(info, who, o) {
  const house = who.foe === 'none' ? 'grey' : who.foe, know = o.know || { all: true, powers: true };
  const force = s => '<button type="button" class="bt-force ' + (s ? 'foe' : 'mine') + '" data-u="bt:bar:' + s + '" style="--c:var(--house-' + (s ? house : 'player') + ')"><span class="bt-bar"><i></i></span><span class="bt-name"><span>' + esc(s ? who.name.replace(/^House /, '') : 'Your army') + '</span><em></em></span></button>';
  const lane = l => '<button type="button" class="bt-lane" data-l="' + l + '" data-u="bt:lane:' + l + '"><span class="bt-l1"><b>' + esc(info.lanes[l].name) + '</b><span class="bt-men"></span></span>' +
    '<span class="bt-l2"><span class="bt-glyph"></span><b class="bt-ours"></b>' + WALL + '<i class="bt-gap"></i>' + WALL + '<b class="bt-theirs"></b><span class="bt-glyph foe"></span></span><span class="bt-tug"><i></i></span>' +
    '<span class="bt-l3"><span class="bt-word">Courage</span><span class="bt-m"><i></i></span></span><span class="bt-l4"><span class="bt-state"></span><i class="bt-here">' + icon('host', { size: 16, title: 'Your commander stands here' }) + '</i></span></button>';
  const order = k => '<button type="button" class="bt-order' + (ORDERS.indexOf(k) < 0 ? ' power' : '') + '" data-o="' + k + '" data-u="bt:order:' + k + '"><i class="bt-cool"></i><span class="bt-word1">' + icon(k, { size: 18 }) + '<span></span></span><span class="bt-cost"></span></button>';
  const drake = !!info.sides[0].drake;
  return '<section class="bt' + (!know.fought && info.kind !== 'stand' ? ' early' : '') + (know.all ? '' : ' first') + (know.powers ? '' : ' plain') + (drake ? ' drake' : '') + (info.kind === 'stand' ? ' stand' : '') + '" style="--foe:var(--house-' + house + ')" aria-label="The battle"><header class="bt-top">' + sigil('player', { size: 28, charge: o.charge }) + force(0) +
    btn({ kind: 'quiet', label: info.mortal ? 'Captains' : 'Retreat', u: 'bt:leave', cls: 'bt-leave' }) + force(1) + sigil(who.foe === 'none' ? 'unknown' : who.foe, { size: 28 }) + '</header>' +
    '<div class="bt-field"><canvas aria-hidden="true"></canvas><div class="bt-tide" hidden><p></p><div class="bt-friends"></div></div><div class="bt-end" aria-live="assertive"></div></div>' +
    '<div class="bt-hud"><div class="bt-tick"><div class="bt-low"><div class="bt-veil"><p></p>' + btn({ label: 'Leave it to the captains', u: 'bt:captains', cls: 'bt-hand' }) + '</div><button type="button" class="bt-ticker" data-u="bt:look"><svg class="bt-ring" width="34" height="34" viewBox="0 0 34 34" aria-hidden="true"><circle cx="17" cy="17" r="14"/><circle class="run" cx="17" cy="17" r="14" stroke-dasharray="' + RING.toFixed(1) + '"/><text x="17" y="22"></text></svg><span class="bt-says" role="status"><b></b><span></span></span></button></div></div>' +
    '<div class="bt-lanes">' + LANES.map(lane).join('') + '</div>' +
    '<div class="bt-cmd"><div class="bt-points"><span class="bt-cp"></span><span class="pips">' + '<i></i>'.repeat(info.sides[0].cpMax) + '</span></div><span class="bt-ember">' + icon('ember', { size: 18 }) + '<b></b></span>' +
    '<button type="button" class="bt-tool bt-all" data-u="bt:all">All orders</button><button type="button" class="bt-tool" data-u="bt:speed" data-k="speed"></button><button type="button" class="bt-tool" data-u="bt:pause" data-k="pause"></button></div>' +
    '<div class="bt-orders powers">' + POWERS.concat(drake ? ['drake'] : []).map(order).join('') + '</div><div class="bt-orders more">' + MORE.map(order).join('') + '</div><div class="bt-orders base">' + BASE.map(order).join('') + '</div></div></section>';
}

// In the very first battle the advice names what to tap: the part of the field, then the button, by the word that will stand on it there
const NEAR = ['left', 'centre', 'right'];
function wayTo(P, w, ord, ui, answers) {
  const at = w.best === null || w.best === undefined ? w.lane : w.best;
  if (!P.bt.classList.contains('early') || w.met || !answers.length || at === null || at === ui.lane) return '';
  const b = ord.lanes[at][answers[0]];
  return b ? 'Tap the ' + NEAR[at] + ', then ' + b.label + '.' : '';
}

const text = (el, v) => { if (el._t !== v) { el._t = v; el.textContent = v; } };
const html = (el, v) => { if (el._h !== v) { el._h = v; el.innerHTML = v; } };
const cls = (el, name, on) => { const k = '_c' + name; if (el[k] !== !!on) { el[k] = !!on; el.classList.toggle(name, !!on); } };
const style = (el, name, v) => { const k = '_s' + name; if (el[k] !== v) { el[k] = v; el.style.setProperty(name, v); } };
const attr = (el, name, v) => { const k = '_a' + name; if (el[k] !== v) { el[k] = v; el.setAttribute(name, v); } };
const x = v => 'scaleX(' + Math.max(0, Math.min(1, v)).toFixed(3) + ')';

export function grip(root) {                        // the parts that change, found once
  const q = s => root.querySelector(s), all = s => Array.from(root.querySelectorAll(s));
  return { root, bt: root.matches('.bt') ? root : q('.bt'), bars: all('.bt-force').map(el => ({ el, i: el.querySelector('.bt-bar i'), box: el.querySelector('.bt-bar'), word: el.querySelector('em') })),
    lanes: all('.bt-lane').map(el => ({ el, here: el.querySelector('.bt-here'), glyph: el.querySelector('.bt-glyph'), foe: el.querySelector('.bt-glyph.foe'), men: el.querySelector('.bt-men'), ours: el.querySelector('.bt-ours'), theirs: el.querySelector('.bt-theirs'), tug: el.querySelector('.bt-tug i'), h: el.querySelector('.bt-m i'), state: el.querySelector('.bt-state'), word: el.querySelector('.bt-word'), walls: Array.from(el.querySelectorAll('.bt-wall')) })),
    ticker: q('.bt-ticker'), ring: q('.bt-ring .run'), left: q('.bt-ring text'), says: q('.bt-says b'), hint: q('.bt-says span'), cp: q('.bt-cp'), pips: all('.bt-points .pips i'), ember: q('.bt-ember b'), emberBox: q('.bt-ember'), all: q('.bt-all'),
    speed: q('[data-k="speed"]'), pause: q('[data-k="pause"]'), orders: all('.bt-order').map(el => ({ el, k: el.dataset.o, word: el.querySelector('.bt-word1 span'), cost: el.querySelector('.bt-cost'), cool: el.querySelector('.bt-cool') })), veilText: q('.bt-veil p'), end: q('.bt-end'), canvas: q('canvas'), tide: q('.bt-tide'), tideText: q('.bt-tide p'), friends: q('.bt-friends') };
}

// How much fight an army has left: its bar is empty when it breaks, not when the last man is down.
export const fightLeft = side => Math.max(0, Math.min(1, (side.share - side.breaks) / Math.max(0.05, 1 - side.breaks)));

// ui: { lane, speed, paused, note (why it is paused), help (light the answers), ticker: text, said: { text, no, asked } of an order just given or refused, or of a bar that was tapped }
export function paint(P, info, ord, ui) {
  for (const s of [0, 1]) { const v = fightLeft(info.sides[s]), b = P.bars[s], w = info.sides[s].mood || ''; style(b.i, 'transform', x(v)); cls(b.box, 'low', v < 0.2); text(b.word, w); cls(b.el, 'worn', !!w); cls(b.word, 'bad', s === 0 && v <= 0.36); attr(b.el, 'aria-label', (s ? info.sides[1].name : 'Your army') + ': ' + Math.round(v * 100) + ' in a hundred of its fight left'); }
  const w = info.warning, answers = answersTo(w), no = !!(ui.said && ui.said.no), over = no || !!(ui.said && ui.said.asked), saidText = ui.said ? ui.said.text : '';
  for (const l of LANES) {
    const L = info.lanes[l], c = P.lanes[l], f = L.front[0], e = L.front[1], b = L.support[0], state = L.state[0], [m, t] = L.weight, sum = m + t;
    cls(c.el, 'on', ui.lane === l); attr(c.el, 'aria-pressed', String(ui.lane === l));
    cls(c.el, 'alert', !!w && (w.lane === l || w.lane === null));
    const why = state === 'wavering' ? (L.fear || [])[0] || '' : '', walled = L.walled || [false, false];        // why they waver stands where their orders stood, and the word itself beside the bar
    cls(c.el, 'waver', state === 'wavering' || state === 'routed'); text(c.word, why ? 'Wavering' : 'Courage');
    for (const s of [0, 1]) if (c.walls[s].hidden === walled[s]) c.walls[s].hidden = !walled[s]; cls(c.el, 'open', !m);
    cls(c.el, 'here', info.sides[0].commander.lane === l);
    text(c.men, f ? String(f.men) : ''); cls(c.men, 'any', !!f); html(c.glyph, f ? unitGlyph(f.type, { size: 18 }) : ''); html(c.foe, e ? unitGlyph(e.type, { size: 18 }) : '');
    text(c.ours, String(m)); text(c.theirs, String(t)); style(c.tug, 'transform', x(sum ? m / sum : 0.5));
    cls(c.ours, 'top', m > t * 1.15); cls(c.theirs, 'top', t > m * 1.15);
    style(c.h, 'transform', x(!f ? 0 : f.heart === null ? 1 : f.heart)); cls(c.h, 'low', !!f && f.heart !== null && f.heart < 0.3);
    const line = info.lines ? info.lines[l] : 0, lost = line === 2 && !m;
    text(c.state, lost ? 'lost' : !f && !m ? (t ? 'no one there' : 'all clear') : line === 1 && (state === 'holding' || state === 'steady') ? 'in town' : why || state); cls(c.el, 'gone', lost); cls(c.state, 'hot', state === 'holding' || state === 'charging' || state === 'pressing');
    attr(c.el, 'aria-label', L.name + ': ' + (f ? f.name + ', ' + f.men + ' men, ' + state + (why ? ', ' + why : '') : 'empty') + (b ? '. ' + b.name + ' behind' : '') + '. Strength ' + m + (walled[0] ? ', with your wall counted,' : '') + ' against ' + t + (walled[1] ? ', with their wall counted' : ''));
  }
  cls(P.ticker, 'warn', !!w); cls(P.ticker, 'whole', !!w && w.lane === null);
  if (w) { style(P.ring, 'stroke-dashoffset', (RING * (1 - w.share)).toFixed(1)); text(P.left, String(Math.max(1, Math.ceil(w.left)))); text(P.says, w.text); text(P.hint, (over && saidText) || wayTo(P, w, ord, ui, answers) || w.hint); if (w.lane !== null) style(P.ticker, '--at', String(w.lane)); } else { text(P.says, saidText || ui.ticker || info.say || ''); text(P.hint, ''); }
  cls(P.hint, 'said', !!w && over); cls(P.ticker, 'no', no);          // the advice stays as long as its warning: only a refusal, or what was asked for, stands there for a moment, and an order given shows in its lane and on its button
  const cp = Math.floor(ord.cp + 1e-6);
  text(P.cp, 'Command ' + cp + ' of ' + ord.cpMax);
  P.pips.forEach((p, i) => { cls(p, 'on', i < cp); cls(p, 'next', i === cp); if (i === cp) style(p, '--p', (ord.cp - cp).toFixed(1)); });
  text(P.ember, String(ord.ember)); cls(P.emberBox, 'none', !ord.ember);
  attr(P.emberBox, 'aria-label', ord.ember + ' ember to burn');
  text(P.speed, ui.speed + '\u00d7'); attr(P.speed, 'aria-label', 'Speed ' + ui.speed + ' times');
  html(P.pause, ui.paused ? '<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path fill="currentColor" d="M5 3l12 7-12 7z"/></svg>' : '<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path fill="currentColor" d="M4 3h4v14H4zM12 3h4v14h-4z"/></svg>'); attr(P.pause, 'aria-label', ui.paused ? 'Resume' : 'Pause');
  cls(P.pause, 'go', ui.paused);
  cls(P.bt, 'paused', ui.paused); if (ui.paused) text(P.veilText, ui.note || 'Paused. Give orders, then go on.');
  tide(P, info);
  const four = !!info.sides[0].drake, lit = ui.help && w && (w.lane === null || w.lane === ui.lane) ? answers : [], L = ord.lanes[ui.lane], first = P.bt.classList.contains('first'), plain = P.bt.classList.contains('plain');
  let hidden = false;
  for (const c of P.orders) {
    const b = L[c.k], power = ORDERS.indexOf(c.k) < 0, want = b.ready && !b.on && lit.indexOf(c.k) >= 0;
    if (want && ((first && LATER[c.k]) || (plain && power && c.k !== 'drake'))) hidden = true;
    text(c.word, power ? (four && c.k === 'firestorm' ? 'Fire' : SHORT[c.k]) : b.label);
    cls(c.el, 'off', !b.ready); cls(c.el, 'cooling', b.why === 'wait'); cls(c.el, 'on', !!b.on); cls(c.el, 'answer', want);
    style(c.cool, 'transform', b.why === 'wait' && b.of ? x(b.wait / b.of) : 'scaleX(0)');
    if (c.k === 'drake') html(c.cost, b.left + (b.left === 1 ? ' pass' : ' passes'));
    else if (power) html(c.cost, ord.ember > 0 ? icon('ember', { size: 13 }) + b.cost : 'No ember');
    else html(c.cost, b.none ? '<em>' + b.none + '</em>' : b.cost ? '<i></i>'.repeat(b.cost - b.short > 0 ? Math.floor(b.cost - b.short + 1e-6) : 0) + '<i class="no"></i>'.repeat(Math.ceil(Math.min(b.cost, b.short) - 1e-6)) + (c.k === 'reserve' ? '<em>' + (b.soon || b.left + ' left') + '</em>' : '') : 'free');
    attr(c.el, 'aria-label', b.full + (b.cost ? ', ' + b.cost + (power ? ' ember' : ' Command') : '') + (b.ready ? '' : '. ' + (b.off || '')));
  }
  cls(P.all, 'answer', hidden && !lit.some(k => { const c = P.orders.find(q => q.k === k); return c && c.el._canswer && c.el.offsetParent; }));
}

// Over the field, against the sky: how the night goes on, and who is still on the road to you
function tide(P, info) {
  const v = info.wave, on = !!v || (info.friends || []).length > 0;
  if (P.tide.hidden === on) P.tide.hidden = !on;
  if (!on) return;
  text(P.tideText, !v ? '' : v.next ? 'The next in ' + Math.ceil(v.next) + ' s.' : v.text || 'Wave ' + v.n + ' of ' + v.of + '.');
  html(P.friends, (info.friends || []).map(f => '<span class="' + (f.here ? 'here' : '') + '">' + sigil(f.house, { size: 20 }) + '<span>' + esc(f.here ? 'here' : f.in ? Math.ceil(f.in / 5) * 5 + ' s' : 'on the road') + '</span></span>').join(''));
}
