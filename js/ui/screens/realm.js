// The Realm tab: how the realm stands, its laws, its great works and its fire. One segment is on screen at a time; each
// opens on a picture, and everything under it is one scrolling page.
import { E, ask } from '../../engine-entry.js';
import { screen, command, dialogDef, dispatch, render, run as doVerb, saveU, S, U } from '../app.js';
import { audio } from '../audio.js';
import { say as esc, signed, hero, segments, section, btn, chips, meter, icon, sigil, estate, mark, row, rows, medal, plural } from '../dom.js';
import { cap1, low1, whole, STOCKS } from './account.js';
import { worksScreen } from './works.js';
import { hearthScreen } from './hearth.js';
import { STYLE } from './title.js';

const provinces = () => Object.keys(S.prov || {}).filter(p => S.prov[p].owner === 'player');
const sign1 = n => (n > 0 ? '+' : n < 0 ? '\u2212' : '') + Math.abs(n);

// ---------------------------------------------------------------------------------------------
// Overview
function crown() {
  const R = ask('rankInfo', null, S), n = R && R.needs[0];
  return hero({ scene: 'title', cls: 'crown-hero', html: '<button type="button" class="crown" data-u="sheet:rank">' + sigil('player', { size: 72, charge: S.opts.sigil }) + '<span class="crown-text"><span class="hero-title">' + esc(STYLE[S.opts.style] + ' ' + S.opts.name) + '</span>' +
    (R ? '<span class="hero-sub">' + esc(cap1(R.title)) + '</span>' + (n ? meter({ value: n.have, max: n.want, tone: 'ember-500', label: n.text }) + '<span class="crown-next">' + n.have + ' of ' + n.want + ' provinces</span><span class="crown-next dim">Next: ' + esc(R.next) + '</span>' : '') : '') + '</span>' + icon('chevron-right', { size: 18, cls: 'row-go' }) + '</button>' });
}
// An estate is a presence, not a bar: its medal stands in a ring that fills with its loyalty, over a light that rises with it.
function presence(e, on) {
  const r = 34, c = 2 * Math.PI * r, at = x => 'rotate(' + 3.6 * x + ' 38 38)';
  return '<button type="button" class="estate ' + e.band + (on ? ' on' : '') + '" style="--c:var(--estate-' + e.id + ');--lit:' + (0.12 + e.value / 140).toFixed(2) + '" aria-expanded="' + on + '" aria-label="' + esc(e.name + ', loyalty ' + e.value + ' of 100, ' + e.word) + '" data-u="estate:' + e.id + '">' +
    '<span class="ring-of"><svg width="76" height="76" viewBox="0 0 76 76" aria-hidden="true"><circle class="ring-bed" cx="38" cy="38" r="' + r + '"/><circle class="ring-fill" cx="38" cy="38" r="' + r + '" transform="rotate(-90 38 38)" stroke-dasharray="' + (c * e.value / 100).toFixed(1) + ' ' + c.toFixed(1) + '"/>' +
    [e.breakAt, e.crisis.at, e.boon.at].map(x => '<path class="ring-mark" d="M38 1v6" transform="' + at(x) + '"/>').join('') + '</svg>' + estate(e.id, { size: 48 }) + '</span>' +
    '<span class="estate-name">' + esc(e.name) + '</span><span class="estate-n"><b>' + e.value + '</b><i class="' + (e.trend > 0 ? 'good' : e.trend < 0 ? 'bad' : '') + '">' + signed(e.trend) + '</i></span><span class="estate-word">' + esc(e.word) + '</span></button>';
}
const BEGIN = { dole: 'Give out the dole', feast: 'Hold the feast', endow: 'Endow them' };
function council(e) {
  const f = e.favour, near = e.value < e.crisis.at;
  return '<div class="estate-open" style="--c:var(--estate-' + e.id + ')">' + (e.line ? '<p class="' + (e.band === 'boon' ? 'good' : 'warn') + '">' + esc(e.line) + '</p>' : '') +
    '<div class="accs plain">' + e.why.map((w, i) => '<div class="acc"><span class="acc-name">' + esc(w.text) + '</span><span class="acc-n">' + (i ? sign1(w.n) : w.n) + '</span></div>').join('') + '<div class="acc sum"><span class="acc-name">Where they settle, in time</span><span class="acc-n">' + e.target + '</span></div></div>' +
    '<p class="line-up">' + icon('up', { size: 18 }) + '<span><b>' + (e.boon.on ? 'Yours now: ' : 'At ' + e.boon.at + ': ') + esc(e.boon.name) + '.</b> ' + esc(e.boon.text) + '</span></p>' +
    '<p class="line-down">' + icon('down', { size: 18 }) + '<span><b>' + (near ? 'Upon you now: ' : 'Under ' + e.crisis.at + ': ') + esc(e.crisis.name) + '.</b> ' + esc(e.crisis.text) + '</span></p>' +
    '<div class="favour"><h3>' + esc(f.name) + '</h3><p>' + esc(f.text) + '</p>' + chips(f.chips) + (f.off ? '<p class="warn">' + esc(f.off) + '</p>' : '') + btn({ label: BEGIN[f.id] || f.name, wide: true, a: { type: 'favour', id: f.id }, why: f.off }) + '</div></div>';
}
function estates() {
  const list = ask('estateInfo', [], S), on = list.filter(e => e.id === U.realm.estate)[0];
  if (!list.length) return '';
  const loud = on ? [] : list.filter(e => e.line);
  return '<section class="section estates"><h2 class="section-title">The three groups you need on your side</h2><div class="three" data-lesson="estates">' + list.map(e => presence(e, e === on)).join('') + '</div>' + (on ? council(on) : loud.map(e => '<p class="estate-say ' + (e.band === 'boon' ? 'good' : 'warn') + '">' + mark(e.id) + '<span>' + esc(e.band === 'boon' ? e.name + ': ' + low1(e.line) : e.line) + '</span></p>').join('')) + '</section>';
}
function names() {
  const N = ask('nameInfo', null, S), price = ask('miraclesInfo', {}, S).price;
  if (!N) return '';
  const one = (k, id, label, tone) => { const x = N[k], on = U.realm.name === k; return '<button type="button" class="name-row" aria-expanded="' + on + '" data-u="name:' + k + '"><span class="name-top">' + mark(id, 20) + '<span class="name-label">' + label + (x.called ? ' <em>' + esc(x.called) + '</em>' : '') + '</span><b>' + x.value + '</b></span>' + meter({ value: x.value, tone, label }) +
    (on ? '<span class="name-text">' + x.text.map(esc).join(' ') + '</span>' : '') + '</button>'; };
  return section('Your name', '<div class="panel names">' + one('honor', 'honour', 'Honour', 'stat-honour') + one('dread', 'dread', 'Dread', 'stat-dread') +
    (price ? '<button type="button" class="name-row ashen" data-u="seg:realm:hearth"><span class="name-top"><span class="tint">' + icon('ember', { size: 20 }) + '</span><span class="name-label">Ash</span><b>' + whole(price.own) + '</b></span><span class="name-text">' + esc(price.text) + '</span></button>' : '') + '</div>');
}
function expected() {
  const L = ask('ledger', null, S), debt = ask('loanInfo', null, S);
  if (!L || ask('lastEvening', false, S)) return '';
  const NAME = { gold: 'Gold', grain: 'Grain', mat: 'Materials', ember: 'Ember' };
  return section('Expected this season', '<div class="panel expect"><div class="nets">' + STOCKS.map(k => '<button type="button" class="net" data-u="sheet:account:' + k + '">' + mark(k, 22) + '<b class="' + (L[k].net > 0 ? 'good' : L[k].net < 0 ? 'bad' : '') + '">' + signed(L[k].net) + '</b><span>' + NAME[k] + '</span></button>').join('') + '</div>' +
    (debt && debt.debt ? '<button type="button" class="owe" data-u="sheet:account:gold:debt"><span>You owe the bank <b>' + whole(debt.debt) + '</b> gold</span>' + icon('chevron-right', { size: 18, cls: 'row-go' }) + '</button>' : '') + '</div>');
}
function ready() {                                 // nothing at all until the rules speak of it
  const R = ask('readiness', null, S);
  if (!R || !(R.lines || []).length) return '';
  return section('Ready for the north?', '<div class="panel"><div class="readiness"><b>' + R.total + '</b><span>' + esc(R.label || '') + '</span></div>' + meter({ value: R.total, tone: 'frost', label: 'Ready' }) + R.lines.map(l => '<div class="acc"><span class="acc-name">' + esc(l.text) + (l.why || l.more ? '<small>' + esc([l.why, l.more].filter(Boolean).join(' ')) + '</small>' : '') + '</span><span class="acc-n">' + l.have + ' of ' + l.max + '</span></div>').join('') + '</div>');
}
function land() {
  const list = provinces().map(p => ask('provinceInfo', null, S, p)).filter(Boolean).sort((a, b) => (b.unrest >= 50) - (a.unrest >= 50) || !!a.crew - !!b.crew || b.people - a.people), all = U.realm.land || list.length <= 6;
  const gives = I => { const g = (I.yields[0] || {}).n; return g ? whole(g) + ' gold' : ''; };
  return section('Your land', rows((all ? list : list.slice(0, 5)).map(I => row({ title: I.name, u: 'sheet:province:' + I.id, go: true, tone: I.unrest >= 50 ? 'warn' : '', value: gives(I), lead: medal(I.crew ? (I.crew.fort ? 'walls' : I.crew.b) : I.features.some(f => f.k === 'seat') ? 'court' : I.terrain, I.crew ? 'cur' : 'plain', 40),
    sub: I.crew ? I.crew.text : I.unrest >= 50 ? 'Unrest ' + I.unrest + ', ' + I.unrestWord : whole(I.people * 1000) + ' people \u00B7 ' + (I.slots.total > I.slots.used ? (I.slots.total - I.slots.used) + ' ' + plural(I.slots.total - I.slots.used, 'plot') + ' free' : I.unrestWord) }))) +
    (all ? '' : btn({ kind: 'quiet', wide: true, label: 'Show all ' + list.length + ' provinces', u: 'all-land' })));
}
command('estate', ([id]) => { U.realm.estate = U.realm.estate === id ? null : id; audio.cue('tap'); saveU(); render(); });
command('name', ([k]) => { U.realm.name = U.realm.name === k ? null : k; audio.cue('tap'); saveU(); render(); });
command('all-land', () => { U.realm.land = true; audio.cue('tap'); saveU(); render(); });

// ---------------------------------------------------------------------------------------------
// Laws. The rules say what a setting does; what it would change from today is asked of the same rules with the law changed.
const under = (k, v) => Object.assign({}, S, { laws: Object.assign({}, S.laws, { [k]: v }) });
function change(L, o) {
  const T = under(L.k, o.v), now = ask('estateInfo', [], S), then = ask('estateInfo', [], T), out = o.chips.filter(c => ['commons', 'lords', 'keepers', 'unrest'].indexOf(c.icon) < 0), warn = [];
  then.forEach((e, i) => {
    const d = e.target - now[i].target;
    if (d) out.push({ text: e.name + ' ' + (d > 0 ? '+' : '-') + Math.abs(d) + ' in time', tone: d > 0 ? 'good' : 'bad', icon: e.id });
    if (d < 0 && e.target < e.crisis.at && now[i].target >= e.crisis.at) warn.push({ hard: true, text: 'In time the ' + e.name + ' would sink to ' + e.target + '. Under ' + e.crisis.at + ' there is trouble: ' + low1(e.crisis.text) });
    if (d > 0 && e.target >= e.boon.at && now[i].target < e.boon.at) warn.push({ good: true, text: 'In time the ' + e.name + ' would reach ' + e.target + '. ' + e.boon.name + ': ' + low1(e.boon.text) });
  });
  const ds = provinces().map(p => E.provinceInfo(T, p).unrestTarget - E.provinceInfo(S, p).unrestTarget).sort((a, b) => a - b), d = ds[Math.floor(ds.length / 2)] || 0;
  if (d) out.push({ text: 'Unrest ' + (d > 0 ? '+' : '-') + Math.abs(d) + ' in time', tone: d < 0 ? 'good' : 'bad', icon: 'unrest' });
  const was = L.options[L.now].chips.filter(c => ['people', 'dread'].indexOf(c.icon) >= 0 && !o.chips.some(x => x.icon === c.icon));
  was.forEach(c => out.push({ text: 'No longer: ' + low1(c.text), tone: c.tone === 'bad' ? 'good' : 'bad', icon: c.icon }));
  return { chips: out, warn };
}
const NOUN = { tax: 'taxes', rations: 'rations' }, enact = (L, o) => (L.k === 'levy' ? { volunteers: 'Call volunteers only', levy: 'Call the levy', mass: 'Call the mass levy' }[o.id] : 'Enact ' + low1(o.name) + ' ' + NOUN[L.k]);
const LAW_LABEL = { volunteers: 'Free', mass: 'Mass' };
function law(L) {
  const p = U.realm.law && U.realm.law.k === L.k && U.realm.law.v !== L.now ? L.options[U.realm.law.v] : null, now = L.options[L.now], c = p && change(L, p);
  return '<div class="law' + (p ? ' open' : '') + '"><div class="law-head"><h2>' + esc(L.title) + '</h2><p>' + esc(L.text) + '</p></div><div class="segments" role="radiogroup" aria-label="' + esc(L.title) + '">' +
    L.options.map(o => '<button type="button" role="radio" aria-checked="' + o.on + '" aria-label="' + esc(o.name) + '" class="seg' + ((p ? o === p : o.on) ? ' on' : '') + (p && o.on ? ' was' : '') + '" data-u="law:' + L.k + ':' + o.v + '"><span>' + esc(LAW_LABEL[o.id] || o.name) + '</span></button>').join('') + '</div>' +
    (!p ? '<p class="law-say">\u201C' + esc(now.text) + '\u201D</p>' + (now.chips.length ? chips(now.chips) : '')
      : '<p class="law-say">\u201C' + esc(p.text) + '\u201D</p><p class="law-now">Now ' + esc(low1(now.name)) + '. ' + esc(p.name) + ' would mean:</p>' + (c.chips.length ? chips(c.chips) : '<p class="small">Very little, either way.</p>') + c.warn.map(w => '<p class="law-warn ' + (w.good ? 'good' : 'warn') + '">' + icon(w.good ? 'info' : 'warning', { size: 18 }) + '<span>' + esc(w.text) + '</span></p>').join('') +
        (p.off ? '<p class="warn">' + esc(p.off) + '</p>' : '<p class="small">A new law must stand for two seasons.</p>')) + '</div>';
}
// The way to say yes to a law is always in view: it stands at the foot of the page while an answer is being weighed.
function lawBar(list) {
  const w = U.realm.law, L = w && list.filter(l => l.k === w.k)[0], p = L && w.v !== L.now ? L.options[w.v] : null;
  return p ? '<div class="law-bar">' + btn({ label: 'Leave it', u: 'law:' + L.k + ':' + L.now }) + btn({ kind: 'primary', label: enact(L, p), u: 'enact:' + L.k + ':' + p.v, why: p.off }) + '</div>' : '';
}
const hard = (L, o) => o.v > L.now && (['crushing', 'mass'].indexOf(o.id) >= 0 || change(L, o).warn.some(w => w.hard));
const laws = (list = ask('lawInfo', [], S)) => hero({ scene: 'hall', cls: 'laws-hero', html: '<h1>The laws</h1><p class="hero-sub">What you take, what you give back, and who has to carry a spear for it.</p>' }) + '<div class="laws">' + list.map(law).join('') + '</div>' + lawBar(list);
const lawOf = k => ask('lawInfo', [], S).filter(l => l.k === k)[0];
command('law', ([k, v]) => { const L = lawOf(k); U.realm.law = L && Number(v) !== L.now ? { k, v: Number(v) } : null; audio.cue('tap'); saveU(); render();
  // what it would change must be in view too
  const el = document.querySelector('.law.open'), pane = el && el.closest('.scroll'), bar = pane && pane.querySelector('.law-bar');
  if (!bar) return;
  const r = el.getBoundingClientRect(), q = pane.getBoundingClientRect(), under = r.bottom - bar.getBoundingClientRect().top + 8, head = r.top - q.top - 62;
  if (under > 0) pane.scrollTop += Math.min(under, Math.max(0, head));
});
command('enact', ([k, v]) => {
  const L = lawOf(k), o = L && L.options[v];
  if (!o) return;
  if (hard(L, o)) { doVerb('confirm:law:' + k + '.' + v); return; }
  dispatch({ type: 'law', k, v: Number(v) });
});
dialogDef('law', arg => {
  const [k, v] = arg.split('.'), L = lawOf(k), o = L && L.options[v];
  if (!o) return null;
  const c = change(L, o);
  return { title: enact(L, o) + '?', text: o.text + '\nA new law must stand for two seasons. You can\'t take it back before then.', chips: c.chips, acts: [{ label: enact(L, o), kind: 'danger', a: { type: 'law', k, v: Number(v) } }, { label: 'Leave the law as it is' }] };
});

// ---------------------------------------------------------------------------------------------
// A dot means something new, and it goes once the page has been looked at: works that could be begun, an estate in trouble
function workable() {
  const W = !ask('locked', {}, S).works && ask('worksInfo', null, S);
  return W && !W.cur ? W.paths.map(p => p.works.filter(w => w.can).map(w => w.id).join()).filter(Boolean).join() : '';
}
const troubled = () => ask('estateInfo', [], S).filter(e => e.value < e.crisis.at).map(e => e.id).join();
const fresh = (was, now) => !!now && now.split(',').some(x => String(was || '').split(',').indexOf(x) < 0);
const newWorks = () => fresh(U.seen.works, workable()), newTrouble = () => fresh(U.seen.overview, troubled());
const PARTS = { overview: () => crown() + ready() + estates() + names() + expected() + land(), laws, works: worksScreen, hearth: hearthScreen };
const LABEL = { overview: 'Overview', laws: 'Laws', works: 'Works', hearth: 'Hearth' };
screen({
  id: 'realm', title: 'Realm', icon: 'realm',
  badge() {
    return newWorks() || newTrouble() ? { dot: true } : null;
  },
  render() {
    U.realm = U.realm || {};
    const lock = ask('locked', {}, S), want = U.seg.realm, on = PARTS[want] && !lock[want] ? want : 'overview';
    return '<div class="scroll realm seg-' + on + '"><div class="realm-segs">' + segments({ label: 'Realm', on, u: 'seg:realm', items: Object.keys(PARTS).map(id => ({ id, label: LABEL[id], lock: lock[id] || null, dot: id !== on && (id === 'works' ? newWorks() : id === 'overview' && newTrouble()) })) }) + '</div>' + PARTS[on]() + '</div>';
  },
  mount(el) {
    const on = U.seg.realm === 'works' ? 'works' : ['laws', 'hearth'].indexOf(U.seg.realm) < 0 ? 'overview' : '', now = on === 'works' ? workable() : troubled();
    if (on && (U.seen[on] || '') !== now) { U.seen[on] = now; saveU(); }
    document.getElementById('stage').classList.toggle('has-act', !!el.querySelector('.btn.primary'));
  },
  unmount() { document.getElementById('stage').classList.remove('has-act'); },
});
// A line of advice may lead to a segment of another tab, so choosing a segment also brings its tab forward.
command('seg', ([tab, id]) => { U.tab = tab; U.seg[tab] = id; audio.cue('tap'); saveU(); render(); });
