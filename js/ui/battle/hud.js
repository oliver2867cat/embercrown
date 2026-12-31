// The bands around the field. The markup is made once when the fight opens; after that only what has changed is touched,
// ten times a second, so a thumb on its way to a button never has the button replaced beneath it.
import { esc, icon, sigil, unitGlyph, btn } from '../dom.js';

const LANES = [0, 1, 2], RING = 2 * Math.PI * 14;
export const ORDERS = ['charge', 'hold', 'loose', 'fall', 'rally', 'reserve'], POWERS = ['firestorm', 'ward', 'courage'];
const SHORT = { firestorm: 'Firestorm', ward: 'Ward', courage: 'Courage', drake: 'Dragon' };
// The orders that answer each warning, lit while it stands (docs/spec/battle.md, "Warnings and their answers")
const ANSWERS = { charge: ['hold', 'loose'], recharge: ['hold', 'loose'], press: ['hold'], volley: ['hold', 'fall'], fall: ['charge'], reserve: ['loose'], strike: ['loose', 'fall'],
  rally: ['charge'], allout: ['hold'], firestorm: ['fall', 'ward'], drake: ['fall', 'ward'], surge: ['hold'], pall: ['fall', 'courage'] };

export function hudHtml(info, who, o) {
  const force = s => '<div class="bt-force ' + (s ? 'foe' : 'mine') + '" style="--c:var(--house-' + (s ? (who.foe === 'none' ? 'grey' : who.foe) : 'player') + ')"><span class="bt-bar" role="img"><i></i><b style="' + (s ? 'right' : 'left') + ':' + info.sides[s].breaks * 100 + '%"></b></span><span class="bt-name">' + esc(s ? who.name : 'Your host') + '</span></div>';
  const lane = l => '<button type="button" class="bt-lane" data-l="' + l + '" data-u="bt:lane:' + l + '"><span class="bt-l1"><b>' + esc(info.lanes[l].name) + '</b><i class="bt-here">' + icon('host', { size: 16 }) + '</i><i class="bt-alert">' + icon('warning', { size: 16 }) + '</i></span>' +
    '<span class="bt-l2"><span class="bt-glyph"></span><span class="bt-men"></span><span class="bt-behind"></span></span><span class="bt-m men"><i></i></span><span class="bt-m heart"><i></i></span><span class="bt-state"></span></button>';
  const order = k => '<button type="button" class="bt-order' + (ORDERS.indexOf(k) < 0 ? ' power' : '') + '" data-o="' + k + '" data-u="bt:order:' + k + '"><i class="bt-cool"></i><span class="bt-word1">' + icon(k, { size: 18 }) + '<span></span></span><span class="bt-cost"></span></button>';
  return '<section class="bt" aria-label="The battle"><header class="bt-top">' + sigil('player', { size: 28, charge: o.charge }) + force(0) +
    btn({ kind: 'quiet', label: info.mortal ? 'Captains' : 'Retreat', u: 'bt:leave', cls: 'bt-leave' }) + force(1) + sigil(who.foe === 'none' ? 'unknown' : who.foe, { size: 28 }) + '</header>' +
    '<div class="bt-field"><canvas aria-hidden="true"></canvas><div class="bt-veil"><h2>Paused</h2><p></p>' + btn({ label: 'Leave it to the captains', u: 'bt:captains' }) + '</div><div class="bt-end" aria-live="assertive"></div></div>' +
    '<div class="bt-hud"><div class="bt-tick"><button type="button" class="bt-ticker" data-u="bt:look"><svg class="bt-ring" width="34" height="34" viewBox="0 0 34 34" aria-hidden="true"><circle cx="17" cy="17" r="14"/><circle class="run" cx="17" cy="17" r="14" stroke-dasharray="' + RING.toFixed(1) + '"/><text x="17" y="22"></text></svg><span class="bt-says" role="status"><b></b><span></span></span></button></div>' +
    '<div class="bt-lanes">' + LANES.map(lane).join('') + '</div>' +
    '<div class="bt-cmd"><div class="bt-points"><span class="bt-cp"></span><span class="pips">' + '<i></i>'.repeat(info.sides[0].cpMax) + '</span></div><span class="bt-ember">' + icon('ember', { size: 18 }) + '<b></b></span>' +
    '<button type="button" class="bt-tool" data-u="bt:speed" data-k="speed"></button><button type="button" class="bt-tool" data-u="bt:pause" data-k="pause"></button></div>' +
    '<div class="bt-orders' + (info.sides[0].drake ? ' four' : '') + '">' + ORDERS.map(order).join('') + '</div><div class="bt-orders powers' + (info.sides[0].drake ? ' four' : '') + '">' + POWERS.concat(info.sides[0].drake ? ['drake'] : []).map(order).join('') + '</div></div></section>';
}

const text = (el, v) => { if (el._t !== v) { el._t = v; el.textContent = v; } };
const html = (el, v) => { if (el._h !== v) { el._h = v; el.innerHTML = v; } };
const cls = (el, name, on) => { const k = '_c' + name; if (el[k] !== !!on) { el[k] = !!on; el.classList.toggle(name, !!on); } };
const style = (el, name, v) => { const k = '_s' + name; if (el[k] !== v) { el[k] = v; el.style.setProperty(name, v); } };
const attr = (el, name, v) => { const k = '_a' + name; if (el[k] !== v) { el[k] = v; el.setAttribute(name, v); } };
const x = v => 'scaleX(' + Math.max(0, Math.min(1, v)).toFixed(3) + ')';

export function grip(root) {                        // the parts that change, found once
  const q = s => root.querySelector(s), all = s => Array.from(root.querySelectorAll(s));
  return { root, bars: all('.bt-bar'), lanes: all('.bt-lane').map(el => ({ el, here: el.querySelector('.bt-here'), glyph: el.querySelector('.bt-glyph'), men: el.querySelector('.bt-men'), behind: el.querySelector('.bt-behind'), m: el.querySelector('.men i'), h: el.querySelector('.heart i'), state: el.querySelector('.bt-state') })),
    ticker: q('.bt-ticker'), ring: q('.bt-ring .run'), left: q('.bt-ring text'), says: q('.bt-says b'), hint: q('.bt-says span'), cp: q('.bt-cp'), pips: all('.bt-points .pips i'), ember: q('.bt-ember b'), emberBox: q('.bt-ember'),
    speed: q('[data-k="speed"]'), pause: q('[data-k="pause"]'), orders: all('.bt-order').map(el => ({ el, k: el.dataset.o, word: el.querySelector('.bt-word1 span'), cost: el.querySelector('.bt-cost'), cool: el.querySelector('.bt-cool') })), veil: q('.bt-veil'), veilText: q('.bt-veil p'), end: q('.bt-end'), canvas: q('canvas') };
}

// ui: { lane, speed, paused, note (why it is paused), help (light the answers), ticker: text, said: text of an order just given }
export function paint(P, info, ord, ui) {
  for (const s of LANES.slice(0, 2)) { const v = info.sides[s]; style(P.bars[s].firstChild, 'transform', x(v.share)); cls(P.bars[s], 'low', v.share < v.breaks + 0.12); attr(P.bars[s], 'aria-label', Math.round(v.share * 100) + ' in a hundred still stand; they break at ' + Math.round(v.breaks * 100)); }
  const w = info.warning;
  for (const l of LANES) {
    const L = info.lanes[l], c = P.lanes[l], f = L.front[0], b = L.support[0], state = L.state[0], full = f ? f.men / Math.max(1, f.full) : 0;
    cls(c.el, 'on', ui.lane === l); attr(c.el, 'aria-pressed', String(ui.lane === l));
    cls(c.el, 'alert', !!w && (w.lane === l || w.lane === null));
    cls(c.el, 'here', info.sides[0].commander.lane === l);
    html(c.glyph, f ? unitGlyph(f.type, { size: 20 }) : ''); text(c.men, f ? String(f.men) : 'No one'); html(c.behind, b ? unitGlyph(b.type, { size: 16 }) : '');
    style(c.m, 'transform', x(full)); cls(c.m, 'low', full < 0.25);
    style(c.h, 'transform', x(!f ? 0 : f.heart === null ? 1 : f.heart)); cls(c.h, 'low', !!f && f.heart !== null && f.heart < 0.25);
    text(c.state, state); cls(c.state, 'bad', state === 'wavering' || state === 'routed'); cls(c.state, 'hot', state === 'holding' || state === 'charging' || state === 'pressing');
    attr(c.el, 'aria-label', L.name + ': ' + (f ? f.name + ', ' + f.men + ' men, ' + state : 'empty') + (b ? '. ' + b.name + ' behind' : ''));
  }
  cls(P.ticker, 'warn', !!w);
  if (w) { style(P.ring, 'stroke-dashoffset', (RING * (1 - w.share)).toFixed(1)); text(P.left, String(Math.max(1, Math.ceil(w.left)))); text(P.says, w.text); text(P.hint, ui.said || w.hint); } else { text(P.says, ui.said || ui.ticker || ''); text(P.hint, ''); }
  cls(P.hint, 'said', !!(w && ui.said));
  const cp = Math.floor(ord.cp + 1e-6);
  text(P.cp, 'Command ' + cp + ' of ' + ord.cpMax);
  P.pips.forEach((p, i) => { cls(p, 'on', i < cp); cls(p, 'next', i === cp); if (i === cp) style(p, '--p', (ord.cp - cp).toFixed(1)); });
  text(P.ember, String(ord.ember)); cls(P.emberBox, 'none', !ord.ember);
  attr(P.emberBox, 'aria-label', ord.ember + ' ember to burn');
  text(P.speed, ui.speed + '\u00d7'); attr(P.speed, 'aria-label', 'Speed ' + ui.speed + ' times');
  html(P.pause, ui.paused ? '<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path fill="currentColor" d="M5 3l12 7-12 7z"/></svg>' : '<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path fill="currentColor" d="M4 3h4v14H4zM12 3h4v14h-4z"/></svg>'); attr(P.pause, 'aria-label', ui.paused ? 'Resume' : 'Pause');
  cls(P.pause, 'go', ui.paused);
  cls(P.root, 'paused', ui.paused); if (ui.paused) text(P.veilText, ui.note || 'Give orders, then resume.');
  const four = !!info.sides[0].drake, answers = ui.help && w && (w.lane === null || w.lane === ui.lane) ? ANSWERS[w.kind] || [] : [], L = ord.lanes[ui.lane];
  for (const c of P.orders) {
    const b = L[c.k], power = ORDERS.indexOf(c.k) < 0;
    text(c.word, power ? (four && c.k === 'firestorm' ? 'Fire' : SHORT[c.k]) : b.label);
    cls(c.el, 'off', !b.ready); cls(c.el, 'cooling', b.why === 'wait'); cls(c.el, 'on', !!b.on); cls(c.el, 'answer', b.ready && !b.on && answers.indexOf(c.k) >= 0);
    style(c.cool, 'transform', b.why === 'wait' && b.of ? x(b.wait / b.of) : 'scaleX(0)');
    if (c.k === 'drake') html(c.cost, b.left + (b.left === 1 ? ' pass' : ' passes'));
    else if (power) html(c.cost, ord.ember > 0 ? icon('ember', { size: 13 }) + b.cost : 'No ember');
    else html(c.cost, b.cost ? '<i></i>'.repeat(b.cost - b.short > 0 ? Math.floor(b.cost - b.short + 1e-6) : 0) + '<i class="no"></i>'.repeat(Math.ceil(Math.min(b.cost, b.short) - 1e-6)) + (c.k === 'reserve' ? '<em>' + b.left + ' left</em>' : '') : 'free');
    attr(c.el, 'aria-label', b.full + (b.cost ? ', ' + b.cost + (power ? ' ember' : ' Command') : '') + (b.ready ? '' : '. ' + (b.off || '')));
  }
}
