// The Host tab: every army you lead, what it is made of and what it costs, and whose banners stand near your borders.
// One tap from here to an army's orders on the table, one to its recruiting. All sums are the rules' own (hostInfo, armyInfo,
// recruitInfo); how strong a company is shows as men in ranks, drawn by war.js.
import { ask } from '../../engine-entry.js';
import { PROVINCES } from '../../engine/data/provinces.js';
import { screen, sheet, command, dispatch, dialogDef, openSheet, toast, render, saveU, S, U } from '../app.js';
import { audio } from '../audio.js';
import { say as esc, curly, hero, section, btn, foot, rows, radio, price, para, icon, mark, seal, unitGlyph, pips, plural } from '../dom.js';
import { open, said, low1, whole } from './account.js';
import { companies, ranks, mySigil, ownerSigil, northPanel } from './war.js';

const H = () => ask('hostInfo', null, S);
const army = id => ask('armyInfo', null, S, id);
const GRADE = { green: 0, trained: 1, veteran: 2, elite: 3 };
const pay = u => [u.gold ? whole(u.gold) + ' gold' : '', u.grain ? whole(u.grain) + ' grain' : '', u.ember ? whole(u.ember) + ' Ember' : ''].filter(Boolean).join(' and ') + ' a season';
// how many companies, and how many it may have. One that has more than its share (a gift, a lost title) is said to have, not shown as "8 of 7".
// Hired companies and called-up young men need no place: they are named beside the count, not in it.
const held = a => (a.places === undefined ? a.n : a.places), extra = a => a.n - held(a), fullUp = a => held(a) >= a.size;
const rooms = a => (held(a) > a.size ? companies(held(a)) + ', and your title allows ' + a.size : held(a) + ' of ' + a.size + ' companies') + (extra(a) ? ', and ' + extra(a) + ' more' : '');
// whether anybody at all could still join: a company for hire can, when every place is taken
const joinable = a => !fullUp(a) || ((ask('recruitInfo', null, S, a.id) || {}).rows || []).some(r => r.extra && !r.off);
const fullWhy = a => (held(a) > a.size ? 'This army has ' + held(a) + ' companies already, and your title allows ' + a.size + '. A greater crown can lead larger ones.' : 'This army is full: your title allows ' + a.size + ' companies. A greater crown can lead larger ones.');
const lost = a => a.full - a.men;
// the army's state in three or four words, and whether anybody should worry
const state = a => (a.siege ? ['Besieging ' + a.atName + ' \u00B7 ' + (a.siege.left === 1 ? 'one more season' : 'about ' + a.siege.left + ' more seasons'), ''] : /^Shut in/.test(a.line) ? [a.line, 'bad'] : ['At ' + a.atName + ' \u00B7 ' + (a.moved ? 'has marched' : /training/.test(a.line) ? 'still in training' : 'ready to march'), a.moved ? 'spent' : 'ready']);

// ---------------------------------------------------------------------------------------------
// The tab
const line = u => '<li class="g' + GRADE[u.grade] + (u.wait ? ' raw' : '') + '">' + unitGlyph(u.type, { size: 18 }) + ranks(u) + (u.xp ? pips({ n: u.xp, max: 3, label: u.grade }) : '') + (u.wait ? '<span class="line-note">training</span>' : '') + '</li>';
// those who have shut an army in, and how long its walls can bear it
const ring = a => (S.armies || []).filter(x => x.siege && x.siege.p === a.at && x.owner !== 'player').map(x => army(x.id)).filter(Boolean)[0] || null;
function banner(a) {
  const [text, tone] = state(a), short = lost(a), shut = a.siege ? null : ring(a), left = shut && shut.siege ? shut.siege.left : 0;
  return '<article class="army ' + tone + '"><button type="button" class="army-head" data-u="sheet:army:' + a.id + '">' + mySigil(48) + '<span class="army-names"><span class="army-name">' + esc(a.name) + '</span><span class="army-state">' + (tone === 'ready' ? '<i class="ember-dot"></i>' : '') + esc(text) + '</span></span>' + icon('chevron-right', { size: 18, cls: 'row-go' }) +
    '<ul class="muster">' + a.units.map(line).join('') + '</ul><span class="army-sum"><span><b>' + whole(a.men) + '</b> men in ' + companies(a.n) + '</span>' + (short > 9 ? '<span class="warn">' + whole(short) + ' hurt or missing</span>' : '') + '</span>' + (shut ? '<span class="army-shut">' + icon('siege', { size: 18 }) + '<span>' + esc(left > 1 ? 'The walls can hold about ' + left + ' more seasons.' : 'The walls will not hold another season.') + '</span></span>' : '') + '</button>' +
    '<div class="army-acts">' + (shut && !a.moved ? btn({ label: 'Break out', icon: 'attack', u: 'sheet:attack:' + a.id + ':' + a.at }) : '') + (shut && !a.moved ? '' : btn({ label: 'Give orders', icon: a.siege ? 'siege' : 'march', u: 'select:army:' + a.id })) + btn({ label: joinable(a) ? fullUp(a) ? 'Hire' : 'Recruit' : 'Full', icon: 'plus', u: 'sheet:recruit:' + a.id, why: joinable(a) ? null : fullWhy(a) }) + '</div></article>';
}
// Foreign banners in your land or a day's march from it. Never more than is known of them.
function near() {
  const out = [], own = p => S.prov[p] && S.prov[p].owner === 'player';
  for (const a of S.armies || []) if (a.owner !== 'player' && PROVINCES[a.at] && (own(a.at) || PROVINCES[a.at].adj.some(own))) { const I = army(a.id); if (I && I.force) out.push(I); }
  return out.sort((a, b) => b.foe - a.foe || own(b.at) - own(a.at));
}
const strength = f => { const n = f.est.length + f.unknown; return (f.exact || f.watch === n ? '' : 'about ') + companies(n) + (f.watch !== null && f.watch !== n ? ', though your watchtower counts ' + f.watch : ''); };
const stranger = a => '<button type="button" class="row stranger' + (a.foe ? ' foe' : '') + '" data-u="select:army:' + a.id + '"><span class="row-lead">' + ownerSigil(a.owner, 40) + '</span><span class="row-text"><span class="row-title">' + esc(a.name) + '</span><span class="row-sub">' + esc(a.atName + ' \u00B7 ' + strength(a.force)) + '</span></span>' + (a.foe ? '<span class="row-value bad">enemy</span>' : '') + icon('chevron-right', { size: 18, cls: 'row-go' }) + '</button>';
function head(h) {
  const m = h.manpower, fact = (n, text, sub) => '<div class="fact"><b>' + n + '</b><span>' + text + '</span>' + (sub ? '<small>' + sub + '</small>' : '') + '</div>';
  return hero({ scene: 'field', cls: 'host-hero', html: '<h1>Your army</h1><p class="hero-sub">' + esc(!h.armies.length ? 'You have nobody under arms.' : 'They cost ' + pay(h.upkeep) + '.') + '</p><div class="facts">' +
    fact(whole(h.armies.reduce((n, a) => n + a.men, 0)), 'men') + fact(m.have > Math.floor(m.cap) ? whole(m.have) : whole(m.have) + ' of ' + Math.floor(m.cap), 'manpower', m.have > Math.floor(m.cap) ? 'you can keep ' + Math.floor(m.cap) : m.have >= Math.floor(m.cap) ? 'full' : m.back ? '+' + Math.round(m.back * 10) / 10 + ' a season' : '') + fact(h.armies.length + ' of ' + h.limits.armies, plural(h.limits.armies, 'army', 'armies')) + '</div>' });
}
function raising(h) {
  const why = (h.raise[0] || {}).off;
  if (h.can) return btn({ kind: h.armies.length ? 'secondary' : 'primary', wide: true, icon: 'host', label: 'Raise a new army', u: 'sheet:muster' });
  return why ? '<p class="host-note">' + icon('info', { size: 18 }) + '<span>' + esc(why) + '</span></p>' : '';
}
screen({
  id: 'host', title: 'Army', icon: 'host',
  badge() { return (S.armies || []).some(a => a.owner !== 'player' && S.prov[a.at] && S.prov[a.at].owner === 'player' && (army(a.id) || {}).foe) ? { dot: true } : null; },
  render() {
    const h = H(), l = near();
    if (!h) return '<div class="scroll host"></div>';
    return '<div class="scroll host">' + head(h) + northPanel() + (h.armies.length ? '<div class="armies" data-lesson="armies">' + h.armies.map(banner).join('') + '</div>' : '<p class="host-empty">Raise an army to defend what you hold. Until then there are only the walls, and whoever lives behind them.</p>') +
      '<div class="raising">' + raising(h) + '</div>' + (l.length ? section('Seen near your borders', rows(l.slice(0, 7).map(stranger))) : '') + '</div>';
  },
  mount(el) { document.getElementById('stage').classList.toggle('has-act', !!el.querySelector('.btn.primary')); },
  unmount() { document.getElementById('stage').classList.remove('has-act'); },
});

// ---------------------------------------------------------------------------------------------
// One army
const unitSub = u => (u.wait ? 'In training. Ready in ' + (u.wait === 1 ? 'one season' : u.wait + ' seasons') : u.men + (u.men < u.full ? ' of ' + u.full : '') + ' men \u00B7 ' + u.grade + (u.leaves ? ' \u00B7 hired for ' + (u.leaves === 1 ? 'one more season' : u.leaves + ' more seasons') : ''));
sheet({
  id: 'army', size: 'full', help: 'host', title: (s, [id]) => curly((army(id) || { name: 'That army is gone' }).name), sub: (s, [id]) => { const a = army(id); return a ? state(a)[0] : ''; },
  render(s, u, [id]) {
    const a = army(id), raw = (S.armies || []).filter(x => x.id === id)[0];
    if (!a || a.owner !== 'player') return para('Nobody answers to that name any more.');
    const L = a.leader;
    return '<div class="army-sheet"><div class="leader">' + seal(raw.cmd === 'marshal' ? 'marshal' : 'plain', { size: 56 }) + '<div class="leader-text"><span class="kicker">Led by</span><b>' + esc(L.name) + '</b><span class="leader-skill">' + pips({ n: L.skill, max: 10, label: 'Command' }) + '<span>Command ' + L.skill + '</span></span></div></div>' +
      (L.instead ? '<p class="trait">' + icon('hourglass', { size: 18 }) + '<span>' + esc(L.instead + (L.left === 1 ? ' cannot lead before next season.' : ' cannot lead for ' + L.left + ' more seasons.') + ' Until then this army has to do with ' + L.name + '.') + '</span></p>' : '') +
      L.traits.filter(t => t.text).map(t => '<p class="trait">' + icon('host', { size: 18 }) + '<span>' + esc(t.text) + '</span></p>').join('') +
      section(rooms(a), (a.units.some(x => x.xp) ? '<p class="what-dots">The dots show what a company has learned by fighting: trained, veteran, elite. With every dot it hits harder, tires later and stands longer.</p>' : '') + '<div class="rows">' + a.units.map(x => '<button type="button" class="row company g' + GRADE[x.grade] + (x.wait ? ' raw' : '') + '" data-u="sheet:unit:' + id + ':' + x.id + '"><span class="row-lead"><span class="medal plain" style="--m:40px">' + unitGlyph(x.type, { size: 22 }) + '</span></span><span class="row-text"><span class="row-title">' + esc(x.name) + (x.xp ? pips({ n: x.xp, max: 3, label: x.grade }) : '') + '</span>' + ranks(x) + '<span class="row-sub">' + esc(unitSub(x)) + '</span></span>' + icon('chevron-right', { size: 18, cls: 'row-go' }) + '</button>').join('') + '</div>') +
      '<p class="army-cost">' + mark('gold', 18) + '<span>It costs ' + esc(pay(a.upkeep)) + '.' + (lost(a) > 0 ? ' The hurt come back a few at a time while it rests on friendly ground.' : '') + '</span></p></div>';
  },
  foot(s, u, [id]) {
    const a = army(id);
    if (!a) return foot({ right: btn({ label: 'Close', wide: true, u: 'back' }) });
    return foot({ left: btn({ label: 'Give orders', u: 'select:army:' + id }), right: btn({ kind: 'primary', label: joinable(a) ? fullUp(a) ? 'Hire a company' : 'Recruit' : 'No room for more', u: 'sheet:recruit:' + id, why: joinable(a) ? null : fullWhy(a) }) });
  },
});
// One company
const unitOf = (id, uid) => { const a = army(id); return { a, u: a && a.units.filter(x => x.id === uid)[0] }; };
sheet({
  id: 'unit', size: 'half', title: (s, [id, uid]) => (unitOf(id, uid).u || { name: 'That company is gone' }).name, sub: (s, [id, uid]) => { const { u } = unitOf(id, uid); return u ? unitSub(u) : ''; },
  render(s, u, [id, uid]) {
    const { a, u: x } = unitOf(id, uid);
    if (!x) return para('Nobody answers to that name any more.');
    const mates = (S.armies || []).filter(b => b.owner === 'player' && b.id !== id && b.at === a.at);
    return '<div class="unit-sheet g' + GRADE[x.grade] + '"><div class="unit-ranks">' + ranks(x) + '</div><p class="unit-line">' + esc(x.line) + '</p><div class="facts"><div class="fact"><b>' + x.men + ' of ' + x.full + '</b><span>men</span></div><div class="fact"><b>' + esc(x.grade.charAt(0).toUpperCase() + x.grade.slice(1)) + '</b><span>' + (x.xp >= 3 ? 'none better' : 'learns by fighting') + '</span></div><div class="fact"><b>' + x.up + ' gold</b><span>a season</span></div></div>' +
      (mates.length ? section('Move them to', mates.map(b => radio({ title: army(b.id).name, sub: companies(b.units.length), a: { type: 'transfer', from: id, to: b.id, u: uid } })).join('')) : '') + '</div>';
  },
  foot: (s, u, [id, uid]) => foot({ left: unitOf(id, uid).u ? btn({ kind: 'danger', label: 'Disband', u: 'confirm:disband:' + id + ':' + uid }) : '', right: btn({ label: 'Back', u: 'back' }) }),
});
dialogDef('disband', arg => {
  const [id, uid] = arg.split(':'), { a, u } = unitOf(id, uid);
  if (!u) return null;
  return { title: 'Disband these ' + u.name.toLowerCase() + '?', text: 'They go home, and nothing you paid for them comes back.' + (a.n === 1 ? ' They are the last of ' + low1(a.name) + ', and it goes with them.' : ''),
    acts: [{ label: 'Disband them', kind: 'danger', run: () => { const r = dispatch({ type: 'disband', army: id, u: uid }); if (r && r.ok) { U.sheets = army(id) ? U.sheets.slice(0, 1) : []; saveU(); render(); } } }, { label: 'Keep them' }] };
});

// ---------------------------------------------------------------------------------------------
// Recruiting. One tap raises one company and the sheet stays open: three companies are three taps in the same place.
const cost = c => price(c, S.res).replace(/<\/span>$/, (c.manpower ? '<span class="cost' + (S.manpower < c.manpower ? ' short' : '') + '">' + mark('manpower', 16) + '<span>' + c.manpower + ' manpower</span></span>' : '') + '</span>');
const lacks = r => (!/^You need /.test(r.off) ? 'Not here, not yet' : /manpower/.test(r.off) ? 'Not enough manpower' : S.res.gold < r.cost.gold ? 'Not enough gold' : S.res.mat < r.cost.mat ? 'Not enough materials' : 'Not enough Ember');
// what this place could give if you had the means, and what it cannot give at all; the order must not jump while you recruit
// A full army hides every other reason behind its own. The list is asked for as if there were one place free, so that it reads the same
// before and after the last company joins; the button says that there is no room.
function rowsOf(R) {
  if ((R.places === undefined ? R.n : R.places) < R.size) return R.rows;
  const thin = l => { let n = 0; return l.filter(u => u.extra || ++n < R.size); };
  const T = Object.assign({}, S, { armies: S.armies.map(a => (a.id === R.army ? Object.assign({}, a, { units: thin(a.units) }) : a)) }), Q = ask('recruitInfo', null, T, R.army);
  return Q ? Q.rows : R.rows;
}
function choices(R) {
  const near_ = r => !r.off || /^You need /.test(r.off), list = ['hired', 'spears', 'archers', 'menatarms', 'riders', 'knights', 'siege', 'emberguard', 'axemen', 'rangers', 'sellswords'].map(k => rowsOf(R).filter(r => r.unit === k)[0]).filter(Boolean);
  return { can: list.filter(near_), cannot: list.filter(r => !near_(r)) };
}
const income = (id, unit) => { const n = ask('recruitNet', null, S, id, unit), g = v => (v < 0 ? '\u2212' : '+') + Math.abs(Math.round(v)); return n ? '<span class="recruit-net' + (n.then < 0 ? ' warn' : '') + '">Your gold: ' + g(n.now) + ' a season now, ' + g(n.then) + ' with them.</span>' : ''; };
function picked(R) { const l = choices(R).can, want = open('recruit').pick; return l.filter(r => r.unit === want)[0] || l.filter(r => !r.off && !!r.extra === ((R.places === undefined ? R.n : R.places) >= R.size))[0] || l.filter(r => !r.off)[0] || l[0]; }
sheet({
  id: 'recruit', size: 'full', help: 'host', title: (s, [id]) => 'Recruit in ' + (ask('recruitInfo', { atName: 'the field' }, S, id) || { atName: 'the field' }).atName,
  sub: (s, [id]) => { const a = army(id); return a ? 'For ' + curly(low1(a.name)) + ' \u00B7 ' + rooms(a) : ''; },
  render(s, u, [id]) {
    const R = ask('recruitInfo', null, S, id);
    if (!R) return para('That army is gone.');
    const { can, cannot } = choices(R), on = picked(R), got = open('recruit').got || {}, a = army(id), same = !can.length && cannot.length > 1 && cannot.every(r => r.off === cannot[0].off);
    return '<ul class="muster small">' + a.units.map(line).join('') + Array.from({ length: Math.max(0, a.size - held(a)) }, () => '<li class="room"><i></i></li>').join('') + '</ul>' + (can.length ? '<div class="builds" role="radiogroup" aria-label="Whom to recruit">' + can.map(r => {
      const it = !!on && r.unit === on.unit, n = got[r.unit];
      return '<button type="button" role="radio" aria-checked="' + it + '" class="build recruit' + (it ? ' on' : '') + '" data-u="host:pick:' + r.unit + '"><span class="medal ' + (it ? 'open' : 'plain') + '" style="--m:44px">' + unitGlyph(r.type || r.unit, { size: 24 }) + '</span><span class="build-text"><b>' + esc(r.name) + (n ? '<em class="got">+' + n + '</em>' : '') + '</b><span class="recruit-line">' + esc(r.line) + '</span>' + cost(r.cost) +
        (it ? '<span class="recruit-more">' + ranks({ type: r.type || r.unit, men: r.men }) + '<span>' + r.men + ' men. ' + esc(r.when) + ' Then ' + esc(pay(r.upkeep)) + '.</span>' + income(id, r.unit) + '</span>' : '') + '</span></button>';
    }).join('') + '</div>' : para(same ? cannot[0].off : 'Nobody can be recruited here.')) +
      (cannot.length && !same ? section('Not here, or not yet', '<div class="nots">' + cannot.map(r => '<div class="not">' + unitGlyph(r.type || r.unit, { size: 22 }) + '<span><b>' + esc(r.name) + '</b>' + esc(r.off) + '</span></div>').join('') + '</div>') : '');
  },
  foot(s, u, [id]) {
    const R = ask('recruitInfo', null, S, id), r = R && picked(R), a = army(id);
    if (!r) return foot({ right: btn({ label: 'Done', wide: true, u: 'back' }) });
    const full = fullUp(a) && !r.extra, off = full ? fullWhy(a) : r.off;
    return '<footer class="foot tall"><p class="foot-line' + (off ? ' warn' : '') + '">' + esc(off || 'You would have ' + whole(S.res.gold - r.cost.gold) + ' gold and ' + whole(S.manpower - r.cost.manpower) + ' manpower left.') + '</p>' + btn({ label: 'Done', u: 'back' }) +
      btn({ kind: 'primary', label: !off ? (r.extra ? 'Hire them' : 'Recruit ' + r.name.toLowerCase()) : full ? 'No room for more' : lacks(r), u: 'host:recruit:' + id + ':' + r.unit, why: off }) + '</footer>';
  },
});

// A new army: where
const places = () => { const h = H(), l = h ? h.raise.filter(r => !r.off) : []; return { l, on: l.filter(r => r.p === open('muster').p)[0] || l.filter(r => r.p === 'cinderfell')[0] || l[0] }; };
sheet({
  id: 'muster', size: 'half', title: 'Raise a new army', sub: 'It begins with one company of Levy Spears',
  render() {
    const { l, on } = places();
    return l.length ? '<div class="places" role="radiogroup" aria-label="Where">' + l.map(r => radio({ title: r.name, sub: PROVINCES[r.p].terrain === 'hills' ? 'In the hills' : 'Beside ' + PROVINCES[r.p].adj.slice(0, 2).map(q => PROVINCES[q].name).join(' and '), on: r === on, u: 'host:place:' + r.p })).join('') + '</div>' : para((((H() || {}).raise || [])[0] || {}).off || 'You have nowhere to raise one.');
  },
  foot() {
    const { on } = places();
    return on ? '<footer class="foot tall"><span class="foot-line">' + cost(on.cost) + '</span>' + btn({ label: 'Back', u: 'back' }) + btn({ kind: 'primary', label: 'Raise it in ' + on.name, u: 'host:raise:' + on.p }) + '</footer>' : foot({ right: btn({ label: 'Back', wide: true, u: 'back' }) });
  },
});
const DO = {
  pick: ([k]) => { open('recruit').pick = k; audio.cue('tap'); saveU(); render(); },
  place: ([p]) => { open('muster').p = p; audio.cue('tap'); saveU(); render(); },
  recruit([id, unit]) {
    const o = open('recruit');
    o.got = Object.assign({}, o.got); o.got[unit] = (o.got[unit] || 0) + 1; o.pick = unit;
    const r = dispatch({ type: 'recruit', army: id, unit });
    if (!r || !r.ok) { o.got[unit] -= 1; saveU(); render(); }
  },
  raise([p]) {
    const was = (S.armies || []).map(a => a.id), r = dispatch({ type: 'raise', p });
    if (!r || !r.ok) return;
    const a = S.armies.filter(x => x.owner === 'player' && was.indexOf(x.id) < 0)[0];
    U.sheets = [];
    if (a) { openSheet('recruit', a.id); toast(said(r), 'good'); } else render();
  },
};
command('host', ([verb, ...args]) => { if (S && DO[verb]) DO[verb](args); });
