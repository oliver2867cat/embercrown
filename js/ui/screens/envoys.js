// The Envoys tab: the eight powers, each with a face, a wish and an opinion of you; one house at a time in a sheet; and what
// an offer is worth to them, line by line, before anybody rides. Every number and every answer is the rules' own (houseInfo).
import { ask } from '../../engine-entry.js';
import { screen, sheet, command, dispatch, dialog, render, saveU, S, U } from '../app.js';
import { audio } from '../audio.js';
import { say as esc, hero, section, btn, foot, chips, notice, icon, sigil, unitGlyph, para, plural, countWord } from '../dom.js';
import { open, cap1, low1 } from './account.js';
import { companies, signedFig, mySigil } from './war.js';

const SCENE = { varkald: 'feast', merrow: 'harbour', dravane: 'drake', hollin: 'village', sarn: 'shrine', lanternford: 'council', stonekin: 'snow', fens: 'waste' };
const toneOf = n => (n <= -40 ? 'bad' : n >= 40 ? 'good' : '');
const bond = s => ({ war: 'bad', truce: 'frost', pact: 'good', ally: 'good', vassal: 'good' }[s] || '');
// what they think of you, on a line with nothing in the middle
const regard = (rel, tends) => '<span class="regard" aria-hidden="true"><i class="' + (rel < 0 ? 'neg' : 'pos') + '" style="' + (rel < 0 ? 'right' : 'left') + ':50%;width:' + Math.min(50, Math.abs(rel) / 2) + '%"></i><b></b>' + (tends === undefined ? '' : '<u style="left:' + (50 + tends / 2) + '%"></u>') + '</span>';

// ---------------------------------------------------------------------------------------------
// The tab
const TITLE = { war: 'At war with you', soon: 'Running out', great: 'The great houses', minor: 'The lesser powers', gone: 'Gone' };
function presence(h) {
  return '<button type="button" class="house ' + h.status + (h.alive ? '' : ' gone') + '" style="--c:var(--house-' + h.id + ');--d:var(--house-' + h.id + '-deep)" data-u="sheet:house:' + h.id + '">' + sigil(h.id, { size: 56 }) +
    '<span class="house-text"><span class="house-top"><span class="house-name">' + esc(h.name) + '</span>' + (h.alive ? '<span class="house-rel ' + toneOf(h.rel) + '"><b>' + signedFig(h.rel) + '</b></span>' : '') + '</span>' +
    '<span class="house-line"><span class="' + bond(h.status) + '">' + esc(h.standing) + '</span>' + (h.alive ? '<em>' + esc(h.word) + '</em>' : '') + '</span>' + (h.alive ? regard(h.rel) + '<span class="house-want">' + esc(h.asks ? 'They would take a truce, if you offered it.' : h.wants) + '</span>' : '') + '</span></button>';
}
function summary(l) {
  const war = l.filter(h => h.group === 'war'), soon = l.filter(h => h.group === 'soon' && h.alive), kin = l.filter(h => h.status === 'ally' || h.status === 'vassal'), out = [];
  if (war.length) out.push('At war with ' + (war.length < 3 ? war.map(h => h.name.replace(/^The /, 'the ')).join(' and ') : low1(countWord(war.length)) + ' of them') + '.');
  if (soon.length) out.push(soon.length === 1 ? 'What binds ' + low1(soon[0].name).replace(/^house/, 'House') + ' to you ends soon.' : countWord(soon.length) + ' of your agreements end soon.');
  if (kin.length) out.push((kin.length < 3 ? kin.map(h => h.name).join(' and ').replace(/ The /, ' the ') : countWord(kin.length) + ' powers') + (kin.length === 1 ? ' stands' : ' stand') + ' with you.');
  return out.length ? out.join(' ') : 'Nobody is at war with you today.';
}
// everybody by strength, you among them: whom not to anger, at a glance
function order() {
  const l = ask('powerRank', [], S), top = l.length ? l[0].strength : 1;
  return l.length < 2 ? '' : section('Who is strongest', '<ol class="powers">' + l.map(p => '<li class="' + (p.you ? 'you' : '') + '" style="--c:var(--house-' + p.id + ')">' + (p.you ? mySigil(28) : sigil(p.id, { size: 28 })) + '<span class="power-text"><span>' + esc(p.you ? 'You' : p.name) + '</span><small>' + p.lands + ' ' + plural(p.lands, 'province') + '</small></span><span class="power-bar"><i style="width:' + Math.max(3, Math.round(100 * p.strength / top)) + '%"></i></span></li>').join('') + '</ol>');
}
screen({
  id: 'envoys', title: 'Envoys', icon: 'envoys',
  badge: () => (ask('housesInfo', [], S).some(h => h.alive && !h.sent && (h.asks || ((ask('houseInfo', null, S, h.id) || {}).demand))) ? { dot: true } : null),
  render() {
    const l = ask('housesInfo', [], S), groups = Object.keys(TITLE).map(g => [g, l.filter(h => h.group === g)]).filter(x => x[1].length);
    return '<div class="scroll envoys">' + hero({ scene: 'harbour', cls: 'envoys-hero', html: '<h1>Envoys</h1><p class="hero-sub">' + esc(summary(l)) + '</p>' }) +
      groups.map(([g, x]) => section(TITLE[g], '<div class="houses">' + x.map(presence).join('') + '</div>', { cls: 'g-' + g })).join('') + order() + '</div>';
  },
});

// ---------------------------------------------------------------------------------------------
// What could be sent. Three sizes of gift are one offer with three settings, and so are two hands to give.
const HAND = { ruler: 'Your own hand', liora: 'Liora\u2019s hand' };
function offers(I) {
  const out = [];
  for (const e of I.envoys) {
    const key = e.kind === 'call' && e.args.foe ? 'call-' + e.args.foe : e.kind, last = out[out.length - 1];
    if (last && last.key === key) last.list.push(e); else out.push({ key, list: [e] });
  }
  const o = open('house');
  return out.map(x => { const i = Math.min(x.list.length - 1, (o.size || {})[x.key] || 0); return Object.assign(x, { i, e: x.list[i], name: x.key === 'gift' ? 'Send a gift' : x.key === 'marriage' ? 'Offer a marriage' : x.list[i].label }); });
}
const verdict = e => (e.off ? '' : e.kind === 'gift' ? 'Always taken' : e.kind === 'war' ? '' : e.yes ? 'They would say yes' : e.score >= e.need - 8 ? 'Not quite' : 'They would say no');
function scale(e) {                                // what it adds up to, against what they want
  const lo = Math.min(-10, e.score), hi = Math.max(e.need + 20, e.score, 60), at = v => 100 * (v - lo) / (hi - lo), from = Math.min(at(0), at(e.score));
  return '<div class="scale ' + (e.yes ? 'yes' : 'no') + '"><span class="scale-bar" aria-hidden="true"><i style="left:' + from.toFixed(1) + '%;width:' + Math.max(1, Math.abs(at(e.score) - at(0))).toFixed(1) + '%"></i><b style="left:' + at(e.need).toFixed(1) + '%"></b></span>' +
    '<p><span>It comes to <b>' + signedFig(e.score).replace('+', '') + '</b></span><span>They want <b>' + e.need + '</b></span></p></div>';
}
function offer(x, on) {
  const e = x.e, v = verdict(e), cls = 'offer ' + x.key.split('-')[0] + (on ? ' on' : '') + (e.off ? ' off' : '');
  return '<div class="' + cls + '"><button type="button" class="offer-head" aria-expanded="' + on + '" data-u="offer:pick:' + x.key + '"><span class="offer-name">' + esc(x.name) + '</span>' + (e.off ? icon('lock', { size: 18 }) : v ? '<span class="offer-word ' + (e.yes ? 'good' : v === 'Not quite' ? 'warn' : 'dim') + '">' + v + '</span>' : '') + icon(on ? 'chevron-up' : 'chevron-down', { size: 18, cls: 'row-go' }) + '</button>' +
    (on ? '<div class="offer-in"><p class="offer-hint">' + esc(e.hint) + (e.kind === 'gift' && !e.off ? ' It is your one errand to them this season. Anything more has to wait for the next.' : '') + '</p>' + (x.list.length > 1 ? '<div class="segments" role="radiogroup" aria-label="' + esc(x.name) + '">' + x.list.map((y, i) => '<button type="button" role="radio" aria-checked="' + (i === x.i) + '" class="seg' + (i === x.i ? ' on' : '') + '" data-u="offer:size:' + x.key + ':' + i + '"><span>' + esc(x.key === 'gift' ? y.args.n + ' gold' : HAND[y.args.who]) + '</span></button>').join('') + '</div>' : '') +
      (e.off ? '<p class="warn">' + esc(e.off) + '</p>' : '') + (e.lines.length ? '<div class="accs plain">' + e.lines.map(l => '<div class="acc"><span class="acc-name">' + esc(l.text) + '</span><span class="acc-n ' + (l.n > 0 ? 'good' : 'bad') + '">' + signedFig(l.n) + '</span></div>').join('') + '</div>' : '') + (e.need !== null ? scale(e) : '') + (e.moves ? '<p class="offer-help">' + esc(e.moves) + '</p>' : '') + (e.help ? '<p class="offer-help">' + esc(e.help) + '</p>' : '') +
      (e.chips.length ? '<p class="offer-if">' + (e.need === null ? 'It means:' : 'If they agree:') + '</p>' + chips(e.chips) + (e.pay ? '<p class="offer-help">' + esc(e.pay) + '</p>' : '') : '') + (e.refused.length ? '<p class="offer-if">If they refuse:</p>' + chips(e.refused) : '') + '</div>' : '') + '</div>';
}
function chosen(I) {
  const l = offers(I), want = open('house').pick;
  return { l, x: want === '-' ? null : l.filter(x => x.key === want)[0] || null };
}

// ---------------------------------------------------------------------------------------------
// One house
// what they think now, and where it goes by itself: an arrow alone was read as what had just happened
const drift = I => (!I.trend || I.tends === undefined ? 'Left alone, it stays as it is.' : 'Left alone, it ' + (I.trend > 0 ? 'mends' : 'falls') + ' by 1 every season, as far as ' + (signedFig(I.tends) || 0) + '.');
function between(I) {                              // gold that changes hands, marriages, and whom else they are fighting
  const l = [];
  if (I.demand) l.push(['warning', 'They demand ' + I.demand.n + ' gold a season from you.', 'bad']);
  if (I.dues) l.push(['gold', 'You pay them ' + I.dues.n + ' gold a season, for ' + (I.dues.left === 1 ? 'one more season.' : I.dues.left + ' more seasons.'), 'bad']);
  if (I.tribute) l.push(['gold', 'They pay you ' + I.tribute.n + ' gold a season' + (I.tribute.left ? ', for ' + (I.tribute.left === 1 ? 'one more season.' : I.tribute.left + ' more seasons.') : '.'), 'good']);
  if (I.trade) l.push(['market', 'Trade with them brings you ' + I.trade + ' gold a season.', 'good']);
  if (I.wars.length) l.push(['attack', 'They are also at war with ' + I.wars.map(w => w.name.replace(/^The /, 'the ')).join(' and ') + '.', '']);
  return l.length ? '<ul class="between">' + l.map(x => '<li class="' + x[2] + '">' + icon(x[0], { size: 18 }) + '<span>' + esc(x[1]) + '</span></li>').join('') + '</ul>' : '';
}
function hostOf(I) {
  const h = I.host;
  if (!h) return '';
  const row_ = h.est.slice(0, 9).map(u => unitGlyph(u.type, { size: 22 })).join('') + (h.est.length > 9 ? '<b>+' + (h.est.length - 9) + '</b>' : '') + Array.from({ length: Math.min(4, h.unknown) }, () => '<b>?</b>').join('') + (h.unknown > 4 ? '<b>\u2026</b>' : '');
  return '<div class="panel strength">' + (h.n ? '<div class="glyphs">' + row_ + '</div>' : '') + '<p>' + esc(h.line) + '</p>' + (h.watch !== null && h.watch !== undefined && !h.exact ? '<p>The men in your watchtowers count ' + h.watch + '.</p>' : '') +
    h.armies.map(a => '<button type="button" class="where-army" data-u="select:army:' + a.id + '"><span>' + esc(cap1(a.name)) + '</span><em>' + esc(a.atName) + '</em>' + icon('chevron-right', { size: 18, cls: 'row-go' }) + '</button>').join('') + '</div>';
}
sheet({
  id: 'house', size: 'full', help: 'envoys', title: (s, [h]) => (ask('houseInfo', { name: 'A house' }, S, h) || { name: 'A house' }).name, sub: (s, [h]) => { const I = ask('houseInfo', null, S, h); return I ? I.standing : ''; },
  render(s, u, [h]) {
    const I = ask('houseInfo', null, S, h);
    if (!I) return para('Nobody of that name is known here.');
    const { l, x } = chosen(I);
    return '<div class="house-sheet" style="--c:var(--house-' + h + ');--d:var(--house-' + h + '-deep)">' + hero({ scene: SCENE[h] || 'hall', cls: 'house-hero', html: sigil(h, { size: 96 }) + '<p class="house-ruler">' + esc(I.ruler) + '</p><p class="house-temper">' + esc(I.temper) + '</p>' }) +
      '<p class="house-word">' + esc(I.line) + '</p>' + (I.alive ? '<div class="want"><span class="kicker">What they want</span><p>' + esc(I.wants) + '</p></div>' + (I.asks ? notice({ icon: 'envoy', text: 'They would take a truce, if you offered it.' }) : '') + between(I) +
      section('Send an envoy', (I.sent ? '<p class="host-note">' + icon('hourglass', { size: 18 }) + '<span>Your envoy has been to them this season. Another can go in the next.</span></p>' : '') + '<div class="offers">' + l.map(y => offer(y, y === x)).join('') + '</div>') +
      section('What they think of you', '<div class="panel think"><p class="think-top"><b class="' + toneOf(I.rel) + '">' + signedFig(I.rel) + '</b><span>' + esc(cap1(I.word) + ' now. ' + drift(I)) + '</span></p>' + regard(I.rel, I.tends) + '<div class="accs plain">' + I.why.slice(0, 5).map(w => '<div class="acc"><span class="acc-name">' + esc(w.text) + '</span><span class="acc-n">' + signedFig(w.n) + '</span></div>').join('') + '</div></div>') +
      section('What they have', '<div class="lands">' + I.provinces.map(p => '<button type="button" class="land" data-u="select:prov:' + p.p + '">' + icon(p.seat ? 'court' : 'realm', { size: 18 }) + '<span>' + esc(p.name) + '</span></button>').join('') + '</div>' + hostOf(I)) : '<p class="house-over">They hold no land any more, and there is nobody left to send word to.</p>') + '</div>';
  },
  foot(s, u, [h]) {
    const I = ask('houseInfo', null, S, h), x = I && I.alive ? chosen(I).x : null;
    if (!x) return foot({ right: btn({ label: 'Close', wide: true, u: 'back' }) });
    const e = x.e, war = e.kind === 'war';
    return foot({ left: btn({ label: 'Close', u: 'back' }), right: btn({ kind: war ? 'danger' : 'primary', label: x.key === 'gift' ? 'Send ' + e.args.n + ' gold' : x.key === 'call' || !x.key.indexOf('call') ? 'Call them to war' : e.label, u: 'offer:send:' + h, why: e.off }) });
  },
  mount(el) {                                      // an offer opened low on the page must not open out of sight
    const on = el.querySelector('.offer.on'), body = el.querySelector('.sheet-body'), o = open('house');
    if (!on || !body || o.seen === o.pick) return;
    o.seen = o.pick;
    const a = on.getBoundingClientRect(), b = body.getBoundingClientRect();
    if (a.bottom > b.bottom) body.scrollTop += Math.min(a.top - b.top - 12, a.bottom - b.bottom + 12);
  },
});
const DO = {
  pick: ([k]) => { const o = open('house'); o.pick = o.pick === k ? '-' : k; o.seen = null; audio.cue('tap'); saveU(); render(); },
  size: ([k, i]) => { const o = open('house'); o.size = Object.assign({}, o.size, { [k]: Number(i) }); audio.cue('tap'); saveU(); render(); },
  send([h]) {
    const I = ask('houseInfo', null, S, h), x = I && chosen(I).x;
    if (!x || x.e.off) return;
    const go = () => { const was = U.sheets; U.sheets = []; const r = dispatch(x.e.act); if (!r || !r.ok) { U.sheets = was; render(); } };
    if (x.e.kind === 'war') { dialog({ title: 'Declare war on ' + I.name + '?', text: x.e.hint + ' There is no taking it back.', chips: x.e.chips, acts: [{ label: 'Declare war', kind: 'danger', run: go }, { label: 'Hold back' }] }); return; }
    // a hand is not taken back either
    if (x.e.kind === 'marriage' && x.e.yes) { dialog({ title: x.e.label + '?', text: 'They would say yes, and it can only be given once.', chips: x.e.chips, acts: [{ label: x.e.label, run: go }, { label: 'Not yet' }] }); return; }
    go();
  },
};
command('offer', ([verb, ...args]) => { if (S && DO[verb]) DO[verb](args); });
