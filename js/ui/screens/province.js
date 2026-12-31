// One province: what it is, what stands on it, what could, how it is held and how it feels. Someone else's opens read-only.
import { E, ask } from '../../engine-entry.js';
import { sheet, command, dialogDef, dispatch, toast, render, saveU, has, S, U } from '../app.js';
import { audio } from '../audio.js';
import { say as esc, curly, hero, medal, price, section, btn, foot, chips, chip, effectRows, icon, sigil, meter, para } from '../dom.js';
import { open, actAndBack, said, cap1, low1, whole } from './account.js';

const PICTURE = { plains: 'village', hills: 'dawn', mountain: 'snow', coast: 'harbour', forest: 'shrine', marsh: 'snow' };
const picture = I => (I.owner === 'grey' ? 'waste' : I.features.some(f => f.k === 'ruin') ? 'ruin' : I.features.some(f => f.k === 'seat') && I.yours ? 'title' : PICTURE[I.terrain] || 'dawn');
const true_ = s => String(s).replace(/(^|\s)-(?=\d)/g, '$1\u2212');

function banner(I) {
  const fact = (label, value, cls) => '<div class="fact ' + (cls || '') + '"><b>' + value + '</b><span>' + esc(label) + '</span></div>', facts = [fact('people', whole(I.people * 1000))];
  if (I.yours) facts.push(fact(I.unrestWord, 'Unrest ' + I.unrest, I.unrest >= 50 ? 'bad' : ''));
  facts.push(fact('walls', I.fort + ' of ' + I.fortMax));
  return hero({ scene: picture(I), cls: 'prov-hero', html: (I.yours ? '' : '<p class="prov-owner">' + (I.owner === 'neutral' ? '' : sigil(I.owner, { size: 28 })) + '<span>' + esc(cap1(I.ownerName)) + '</span></p>') + '<div class="facts">' + facts.join('') + '</div>' });
}
function plots(I) {
  const built = I.buildings.filter(b => b.level), free = I.slots.total - I.slots.used;
  const tiles = built.map(b => { const inner = medal(b.icon, 'done', 36) + '<span class="plot-text"><b>' + esc(b.label) + '</b>' + (b.worth ? '<span>' + esc(true_(b.worth)) + '</span>' : '') + '</span>';
    return I.yours && b.next ? '<button type="button" class="plot" data-u="sheet:build:' + I.id + ':' + b.b + '">' + inner + '</button>' : '<div class="plot">' + inner + '</div>'; });
  if (I.yours && free > 0) tiles.push('<button type="button" class="plot empty-plot" data-u="sheet:build:' + I.id + '">' + icon('plus', { size: 24 }) + '<span class="plot-text"><b>Build here</b><span>' + (free === 1 ? 'One plot free' : free + ' plots free') + '</span></span></button>');
  return tiles.length ? '<div class="plots">' + tiles.join('') + '</div>' : para('Nothing stands here.');
}
const crew = I => (I.crew ? '<div class="crew">' + medal(I.crew.fort ? 'walls' : I.crew.b, 'cur', 44) + '<div class="crew-text"><span class="kicker">Builders at work</span><b>' + esc(I.crew.what) + '</b><span>Ready by ' + esc(low1(I.crew.ready)) + (I.crew.left > 1 ? ', in ' + I.crew.left + ' seasons' : '') + '</span></div>' +
  btn({ label: 'Call it off', u: 'unbuild:' + I.id }) + '</div>' : '');
function unrest(I) {
  const on = !!open('province').why, d = I.unrestTrend;
  return section('How they feel', '<div class="panel folds"><button type="button" class="fold-row" aria-expanded="' + on + '" data-u="why-unrest"><span class="fold-name">Unrest ' + I.unrest + ' \u00B7 ' + esc(I.unrestWord) + '</span><span class="fold-hint">' + (d > 0 ? 'rising' : d < 0 ? 'easing' : 'steady') + '</span>' + icon(on ? 'chevron-up' : 'chevron-down', { size: 18, cls: 'row-go' }) + '</button>' +
    meter({ value: I.unrest, tone: I.unrest >= 75 ? 'bad' : I.unrest >= 50 ? 'warn' : 'frost', marks: [25, 50, 75], label: 'Unrest' }) +
    (on ? '<div class="accs plain">' + I.unrestWhy.map(w => '<div class="acc"><span class="acc-name">' + esc(w.text) + '</span><span class="acc-n">' + (w.n > 0 ? '+' : '\u2212') + Math.abs(w.n) + '</span></div>').join('') + '<div class="acc sum"><span class="acc-name">Where it settles</span><span class="acc-n">' + I.unrestTarget + '</span></div></div><p class="small">Less unrest is better. A shrine, a watchtower or walls would lower it here, and so would lighter laws.</p>' : '') +
    (I.outputLost ? '<p class="small">Because of it, ' + I.outputLost + '% of the work here goes undone.</p>' : '') + '</div>');
}
function mine(I) {
  const w = I.walls, y = I.yields.filter(x => x.n);
  return crew(I) + (I.mist && I.mist.step >= 2 ? gloom(I) : '') + section('Buildings \u00B7 ' + I.slots.used + ' of ' + I.slots.total + ' plots', plots(I)) +
    section('Walls', '<div class="panel wall-row"><div><b>' + (w.level ? 'Level ' + w.level + ' of ' + w.max : 'No walls yet') + '</b>' + (w.next ? price(w.next, S.res) : '<span class="small">They can go no higher.</span>') + '</div>' + (w.next ? btn({ label: 'Raise walls', u: 'sheet:build:' + I.id + ':walls' }) : '') + '</div>' + (I.garrison ? '<p class="small small-gap">' + esc(I.garrison.text) + '</p>' : '')) +
    (I.call ? section('Its young men', '<div class="panel"><p class="small">' + esc(I.call.off || I.call.line) + '</p>' + btn({ label: I.call.label, wide: true, u: 'confirm:callup:' + I.id, why: I.call.off }) + '</div>') : '') +
    unrest(I) + section('What it gives', '<div class="panel">' + (y.length ? '<div class="yields">' + y.map(x => chip({ text: whole(x.n) + ' ' + x.label.toLowerCase() + ' ' + x.note.replace(', if the harvest is fair', ''), icon: x.k === 'year' ? 'grain' : x.k })).join('') + '</div>' : para('Nothing to speak of, yet.')) + '<p class="small">' + esc(I.status) + '</p>' + (I.blessed ? '<p class="small good">Its fields are blessed until the end of winter.</p>' : '') + (I.growth ? '<p class="small">' + esc(I.growth) + '</p>' : '') + '</div>') + (I.mist && I.mist.step >= 2 ? '' : gloom(I)) + stone(I);
}
const stone = I => (I.wardstone ? section('Wardstone', '<div class="panel">' + para(I.wardstone.has ? 'It stands. ' + I.wardstone.text : I.wardstone.text) + (I.wardstone.has ? '' : price(I.wardstone, S.res) + btn({ label: 'Raise a Wardstone', wide: true, a: { type: 'wardstone', p: I.id }, why: I.wardstone.off })) + '</div>') : '');
const nature = I => { const list = I.features.map(f => [f.name, f.text]).concat(I.hearth ? [['Hearth', I.hearth.text]] : []); return list.length ? section('The place', '<div class="panel place">' + list.map(x => '<p><b>' + esc(x[0]) + '</b> ' + esc(x[1]) + '</p>').join('') + '</div>') : ''; };

sheet({
  id: 'province', size: 'half', title: (s, a) => (ask('provinceInfo', { name: 'A province' }, S, a[0]) || {}).name, sub: (s, a) => { const I = ask('provinceInfo', null, S, a[0]); return I ? I.terrainName + (I.yours ? ' \u00B7 ' + (I.how === 'core' ? 'your own land' : I.how === 'sack' || I.how === 'occupy' ? 'occupied' : 'held for you by its lord') : '') : ''; },
  render(s, u, a) {
    const I = ask('provinceInfo', null, S, a[0]);
    if (!I) return para('No map shows it.');
    return '<div class="prov-sheet">' + banner(I) + (I.scar ? '<p class="scar">' + icon(I.scar.k === 'burned' ? 'firestorm' : 'warning', { size: 18 }) + '<span>' + esc(I.scar.text) + '</span></p>' : '') + (I.yours ? mine(I) : (I.garrison ? section('Who guards it', '<div class="panel">' + para(I.garrison.text) + '</div>') : '') + section('What stands there', plots(I))) + nature(I) + '</div>';
  },
  foot(s, u, a) {
    const I = ask('provinceInfo', null, S, a[0]), other = I && !I.yours && I.owner !== 'grey' && S.houses && S.houses[I.owner] && has('sheet', 'house');
    if (I && I.yours && !I.crew && I.slots.total > I.slots.used) return foot({ left: btn({ label: 'Close', u: 'back' }), right: btn({ kind: 'primary', label: 'Build here', u: 'sheet:build:' + I.id }) });
    return foot({ left: other ? btn({ label: 'Close', u: 'back' }) : '', right: other ? btn({ label: 'Open ' + I.ownerName, u: 'sheet:house:' + I.owner }) : btn({ label: 'Close', wide: true, u: 'back' }) });
  },
});
command('why-unrest', () => { const o = open('province'); o.why = !o.why; audio.cue('tap'); saveU(); render(); });

// ---------------------------------------------------------------------------------------------
dialogDef('callup', id => {
  const L = (ask('provinceInfo', null, S, id) || {}).call;
  return L ? { title: L.label + '?', text: L.off || L.line, acts: (L.off ? [] : [{ label: 'Call them up', kind: 'danger', a: L.act }]).concat([{ label: L.off ? 'Close' : 'Leave them at home' }]) } : null;
});
// The mist over this place, and the way out of it: given up in time, its people can still come south
function gloom(I) {
  if (!(I.mist && I.mist.step) && !I.leave) return '';
  return section('The cold', '<div class="panel">' + (I.mist && I.mist.step ? '<p class="mist-line' + (I.mist.step >= 3 ? ' bad' : '') + '">' + icon('fog', { size: 20 }) + '<span><b>' + esc(I.mist.word) + '.</b> ' + esc(I.mist.text) + '</span></p>' : '') +
    (I.leave ? '<p class="small small-gap">' + esc(I.leave.off || I.leave.line) + '</p>' + btn({ label: I.leave.label, wide: true, u: 'confirm:giveup:' + I.id, why: I.leave.off }) : '') + '</div>');
}

// Building: every kind there is, what each would bring here, and one button for the chosen one
const ROMAN = ['', 'I', 'II', 'III'];
function choices(I) {
  // while the builders are busy that is the reason for everything; what the land itself refuses is still said as it is
  const idle = I.crew ? ask('provinceInfo', I, Object.assign({}, S, { prov: Object.assign({}, S.prov, { [I.id]: Object.assign({}, S.prov[I.id], { build: null }) }) }), I.id) : I;
  const why = b => (b.never || !b.next ? (idle.buildings.filter(x => x.b === b.b)[0] || b).off : b.off);
  const list = I.buildings.map(b => ({ b: b.b, icon: b.icon, name: b.next && b.next.level > 1 ? b.name + ' ' + ROMAN[b.next.level] : b.level ? b.label : b.name, text: b.text, next: b.next, pays: b.pays, off: why(b), never: b.never || !b.next }));
  if (I.walls.next) list.push({ b: 'walls', icon: 'walls', name: I.walls.next.level > 1 ? 'Walls ' + ROMAN[I.walls.next.level] : 'Walls', text: 'Stone between them and everyone else.', next: I.walls.next, pays: I.walls.pays, off: I.walls.off });
  // what the builders could begin today, then what is short of something, then what the land refuses
  return list.map((c, i) => [c.never ? 2 : c.off && !short(c) ? 1 : 0, i, c]).sort((x, y) => x[0] - y[0] || x[1] - y[1]).map(x => x[2]);
}
// what it is short of, but only where that is the reason: a place that may not be built in for four seasons is not short of gold
const short = c => (c.next && /^You need /.test(c.off || '') ? (S.res.gold < c.next.gold ? 'gold' : S.res.mat < c.next.mat ? 'materials' : null) : null);
function chosen(I, a) {
  const list = choices(I), want = open('build').pick || a[1];
  return { list, c: list.filter(x => x.b === want && !x.never)[0] || list.filter(x => !x.off)[0] || list.filter(x => !x.never)[0] };
}
sheet({
  id: 'build', size: 'full', title: (s, a) => curly('Build in ' + ask('provinceInfo', { name: 'the province' }, S, a[0]).name), sub: (s, a) => { const I = ask('provinceInfo', null, S, a[0]); return I ? I.slots.used + ' of ' + I.slots.total + ' plots taken' : ''; },
  render(s, u, a) {
    const I = ask('provinceInfo', null, S, a[0]);
    if (!I || !I.yours) return para('You cannot build here.');
    const { list, c } = chosen(I, a);
    return (I.crew ? '<p class="warn">' + esc(I.crew.text) + '. One thing at a time.</p>' : '') + '<div class="builds" role="radiogroup" aria-label="What to build">' + list.map(x => {
      const on = x === c;
      if (x.never) return '<div class="build never">' + medal(x.icon, 'locked') + '<div class="build-text"><b>' + esc(x.name) + '</b><span class="build-why">' + esc(x.off || '') + '</span></div></div>';
      return '<button type="button" role="radio" aria-checked="' + on + '" class="build' + (on ? ' on' : '') + '" data-u="choose:' + x.b + '">' + medal(x.icon, on ? 'open' : 'plain') + '<span class="build-text"><b>' + esc(x.name) + '</b>' + (on ? '<span class="build-about">' + esc(x.text) + '</span><span class="build-effects">' + effectRows(x.next.chips) + '</span>' : chips(x.next.chips.slice(0, 2), { rows: 1 })) + price(x.next, S.res) + (x.pays ? '<span class="build-pays">' + esc(x.pays) + '</span>' : '') + '</span></button>';
    }).join('') + '</div>';
  },
  // Opened on something far down the list (the walls are last), the sheet starts there.
  mount(el) {
    const o = open('build'), on = el.querySelector('.build.on'), body = el.querySelector('.sheet-body');
    if (o.seen || !on || !body) return;
    o.seen = true;
    if (on.offsetTop + on.offsetHeight > body.scrollTop + body.clientHeight) on.scrollIntoView({ block: 'center' });
  },
  foot(s, u, a) {
    const I = ask('provinceInfo', null, S, a[0]), c = I && I.yours && chosen(I, a).c;
    if (!c) return foot({ right: btn({ label: 'Back', wide: true, u: 'back' }) });
    const lack = !I.crew && short(c), left = 'You would have ' + whole(S.res.gold - c.next.gold) + ' gold and ' + whole(S.res.mat - c.next.mat) + ' materials left.';
    return '<footer class="foot tall"><p class="foot-line' + (c.off ? ' warn' : '') + '">' + esc(c.off || (c.next.note ? c.next.note : left)) + '</p>' + btn({ label: 'Back', u: 'back' }) +
      btn({ kind: 'primary', label: !c.off ? (c.b === 'walls' ? 'Raise ' + low1(c.name) : 'Build ' + low1(c.name)) : lack ? 'Not enough ' + lack : I.crew ? 'Builders are busy' : 'Not yet', u: 'raise:' + I.id + ':' + c.b, why: c.off }) + '</footer>';
  },
});
command('choose', ([b]) => { open('build').pick = b; audio.cue('tap'); saveU(); render(); });
command('raise', ([p, b]) => {
  const r = actAndBack(b === 'walls' ? { type: 'fortify', p } : { type: 'build', p, b });
  if (r && r.ok) toast(said(r) || 'The builders have begun.', 'good', 'unbuild:' + p);
});
command('unbuild', ([p]) => { if (S.prov[p] && S.prov[p].build) dispatch({ type: 'cancelBuild', p }); });
