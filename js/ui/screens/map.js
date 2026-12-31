// The Map tab: the Ember Table, its three controls, and the panel at the foot of it that does everything the table only
// shows. A tap on the canvas selects and never acts; every act is a button here.
//
//   select:prov:<id>    look at a province         select:army:<id>[:<prov>]   give an army its orders (and a place already chosen)
//   select:none         put the panel away         dest:<prov>                 where the selected army is to go: a march is
//                       offered in the panel, an attack opens its page at once
//   step:1 | step:-1    the next province round    zoom:in | zoom:out | zoom:home
// U.map remembers { x, y, s, sel, army, to }. Any screen may send select:... ; the Map tab opens by itself.
import { screen, command, dispatch, toast, render, saveU, run, has, dialogDef, S, U } from '../app.js';
import { ask } from '../../engine-entry.js';
import { audio } from '../audio.js';
import { esc, num, btn, iconBtn, chips, icon, sigil, tap, plural } from '../dom.js';
import { table } from '../map.js';
import { tour, armyOf, movesOf, sizeOf, siegeOf, placeName, houseName, enemyOf, PROVINCES } from '../map/read.js';
import { ANCHOR, frameOf, stopFrom, nearby } from '../map/geo.js';

if (!document.querySelector('link[href$="css/map.css"]')) {
  const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = new URL('../../../css/map.css', import.meta.url).href; document.head.appendChild(l);
}

const cap = s => String(s).charAt(0).toUpperCase() + String(s).slice(1);
const count = n => n + ' ' + plural(n, 'company', 'companies');
const TERRAIN = { plains: 'plains', hills: 'hills', forest: 'forest', mountain: 'mountains', coast: 'coast', marsh: 'marsh' };
const STAND = { war: ['At war', 'bad'], truce: ['Truce', 'neutral'], peace: ['At peace', 'neutral'], pact: ['Pact', 'good'], ally: ['Ally', 'good'], vassal: ['Vassal', 'good'] };
const mine = () => Object.keys(S.prov || {}).filter(id => S.prov[id].owner === 'player' && ANCHOR[id]);
let root = null, first = true, height = 0;

// ---------------------------------------------------------------------------------------------
// What is chosen, checked against the reign as it now stands: an army may have been lost since, a province taken.
function chosen() {
  const M = U.map || {}, a = M.army ? armyOf(S, M.army) : null;
  if (a) { const mv = a.owner === 'player' && !a.moved ? movesOf(S, a.id).sort((x, y) => order(x) - order(y)) : []; return { army: a, moves: mv, to: mv.some(m => m.p === M.to && !m.off) ? M.to : null }; }
  return M.sel && ANCHOR[M.sel] ? { sel: M.sel } : {};
}
// whoever is at war with you stands first, then your own roads, then those with whom it would begin a war, and last whatever is closed this season
const atWar = p => { const h = S.houses && S.houses[S.prov[p].owner]; return !h || h.status === 'war'; };
const order = m => (m.off ? 4 : m.kind === 'march' ? 1 : m.kind === 'mist' ? 2 : atWar(m.p) ? 0 : 3);
function remember(o) { U.map = Object.assign(U.map || {}, table.cam, o); saveU(); }

// ---------------------------------------------------------------------------------------------
// The panel
const relation = o => { const h = S.houses && S.houses[o]; return h && STAND[h.status] ? { text: STAND[h.status][0], tone: STAND[h.status][1], icon: 'envoy' } : null; };
const strength = a => { const z = sizeOf(S, a); return a.owner === 'player' ? count(z.n) : (z.line || (z.n ? 'About ' + count(z.n) : 'Nobody has counted it')).replace(/'/g, '\u2019'); };
const armyRow = a => '<button type="button" class="mp-army"' + tap({ u: 'select:army:' + a.id }) + '>' + sigil(a.owner === 'rebels' ? 'unknown' : a.owner, { size: 28, charge: a.owner === 'player' ? S.opts.sigil : undefined }) +
  '<span class="mp-army-text"><b>' + esc(cap(a.name || 'army of ' + houseName(S, a.owner)).replace(/'/g, '\u2019')) + '</b><span>' + esc(strength(a).split(',')[0]) + (a.owner === 'player' ? (a.siege ? ' \u00B7 at a siege' : a.moved ? ' \u00B7 has marched' : ' \u00B7 ready') : '') + '</span></span>' + icon('chevron-right', { size: 18, cls: 'row-go' }) + '</button>';

const list2 = x => (Array.isArray(x) ? x : []);
// Your nearest army that could go there this season, for the Attack button on somebody else's land
function reacher(p) {
  const theirs = S.prov[p.id].owner !== 'player';
  for (const a of S.armies || []) if (a.owner === 'player' && !a.moved && (!a.siege || !theirs) && (a.at === p.id || nearby(a.at).indexOf(p.id) >= 0)) { const m = movesOf(S, a.id).find(x => x.p === p.id && !x.off && x.kind !== 'march'); if (m) return { a, m }; }
  return null;
}
function provincePanel(id) {
  const D = PROVINCES[id], p = S.prov[id], I = ask('provinceInfo', null, S, id) || {}, yours = p.owner === 'player', dead = p.owner === 'grey', list = [], acts = [];
  const besieger = (S.armies || []).find(a => a.siege && a.siege.p === id), here = (S.armies || []).filter(a => a.at === id), units = I.garrison && I.garrison.units, held = units ? Object.keys(units).reduce((n, k) => n + (Number(units[k]) || 0), 0) : null;
  const holder = yours ? 'Yours' : cap(houseName(S, p.owner)), seat = (D.features || []).indexOf('seat') >= 0;
  if (dead) list.push({ text: 'No word comes back', icon: 'fog' });
  else {
    if (yours) list.push({ text: 'Unrest ' + Math.round(p.unrest || 0) + (I.unrestWord ? ', ' + I.unrestWord.toLowerCase() : ''), icon: 'unrest', tone: p.unrest >= 50 ? 'bad' : 'neutral' });
    list.push({ text: num((I.people || Math.round(p.pop)) * 1000, true) + ' people', icon: 'manpower' }, { text: p.fort ? 'Walls ' + p.fort : 'No walls', icon: 'walls' });
    if (held) list.push({ text: held === 1 ? 'One company on guard' : held + ' companies on guard', icon: 'spears' });
    if (!yours) { const r = relation(p.owner); if (r) list.push(r); }
    const f = yours ? ask('frontInfo', null, S, id) : null;
    if (yours && I.mist) list.push({ text: cap(I.mist.word || 'the mist is near'), icon: 'fog', tone: I.mist.step >= 3 ? 'bad' : 'warn' });
    else if (f && f.front) list.push({ text: f.word || 'The Grey is near', icon: 'warning', tone: f.soon ? 'bad' : 'warn' });
  }
  const ring = besieger && yours ? list2(ask('dangers', [], S)).find(d => d && d.p === id && d.k === 'siege' && d.brief) : null;
  const line = besieger ? '<p class="mp-line' + (ring ? ' threat' : '') + (besieger.owner === 'player' ? '' : ' bad') + '">' + icon('siege', { size: 18 }) + '<span>' + esc(besieger.owner === 'player' ? 'Your army lies before its walls.' : cap(houseName(S, besieger.owner)) + ' ' + (/s$|kin$/.test(houseName(S, besieger.owner)) ? 'have laid' : 'has laid') + ' siege to it.') + (ring ? '<small>' + esc(ring.brief) + '</small>' : '') + '</span></p>'
    : I.mist && I.mist.step >= 2 && I.mist.text ? '<p class="mp-line' + (I.mist.step >= 3 ? ' bad' : '') + '">' + icon('fog', { size: 18 }) + '<span>' + esc(I.mist.brief || I.mist.text) + '</span></p>'
    : I.crew ? '<p class="mp-line">' + icon('build', { size: 18 }) + '<span>' + esc(I.crew.text) + '</span></p>' : '';
  const trouble = dead || besieger ? [] : list2(ask('dangers', [], S)).filter(d => d && d.p === id && !(I.mist && /mist|fall|grey/.test(d.k || ''))).slice(0, 2);
  // the way out of a place that cannot be held
  const leave = yours && I.leave ? '<button type="button" class="mp-army"' + tap(I.leave.off ? { why: I.leave.off } : { u: 'confirm:giveup:' + id }) + '>' + icon(I.leave.off ? 'lock' : 'manpower', { size: 22 }) + '<span class="mp-army-text"><b>' + esc(I.leave.label) + '</b><span>' + esc(I.leave.off || 'Its people come south with you.') + '</span></span>' + icon('chevron-right', { size: 18, cls: 'row-go' }) + '</button>' : '';
  if (yours) {
    const out = besieger && has('sheet', 'attack') ? here.find(a => a.owner === 'player' && !a.moved && !a.siege) : null;
    if (out) acts.push(btn({ kind: 'primary', label: 'Break out', icon: 'attack', u: 'sheet:attack:' + out.id + ':' + id }), btn({ label: 'Details', u: 'sheet:province:' + id }));
    else {                                          // the red one is what can be done here today
      const room = !!I.slots && I.slots.used < I.slots.total && !I.crew;
      acts.push(btn({ kind: room ? undefined : 'primary', label: 'Details', u: 'sheet:province:' + id }), btn({ kind: room ? 'primary' : undefined, label: 'Build', icon: 'build', u: has('sheet', 'build') ? 'sheet:build:' + id : 'sheet:province:' + id }));
    }
  } else {
    const r = reacher({ id });
    if (r && r.m.kind === 'mist') acts.push(btn({ kind: 'primary', label: 'March into the mist', icon: 'fog', u: 'select:army:' + r.a.id + ':' + id }));
    else if (r) acts.push(btn({ kind: enemyOf(S, p.owner) ? 'primary' : undefined, label: 'Attack', icon: 'attack', u: has('sheet', 'attack') ? 'sheet:attack:' + r.a.id + ':' + id : 'select:army:' + r.a.id + ':' + id }));
    if (!dead && p.owner !== 'rebels') acts.push(btn({ label: cap(houseName(S, p.owner)), u: 'sheet:house:' + p.owner }));
    if (!r) acts.push(btn({ label: dead ? 'What is known' : 'Province', u: 'sheet:province:' + id }));
  }
  return '<div class="mp-head">' + iconBtn({ icon: 'chevron-left', label: 'Previous province', u: 'step:-1' }) + '<div class="mp-names"><h2>' + esc(D.name) + '</h2><p>' + (dead ? 'The Grey \u00B7 dead land' : esc(holder) + ' \u00B7 ' + TERRAIN[D.terrain] + (seat ? (yours && id === 'cinderfell' ? ' \u00B7 your seat' : !yours && root && root.clientWidth < 380 ? '' : ' \u00B7 a seat') : '')) + '</p></div>' +
    iconBtn({ icon: 'chevron-right', label: 'Next province', u: 'step:1' }) + iconBtn({ icon: 'close', label: 'Put it away', u: 'select:none' }) + '</div>' + chips(list, { rows: 2 }) + (I && I.scar && !dead ? '<p class="mp-line scar">' + icon(I.scar.k === 'burned' ? 'firestorm' : 'warning', { size: 18 }) + '<span>' + esc(I.scar.text) + '</span></p>' : '') + line + trouble.map(d => '<p class="mp-line threat' + (d.bad || d.fatal ? ' bad' : '') + '">' + icon('warning', { size: 18 }) + '<span>' + esc(d.text) + (d.brief ? '<small>' + esc(d.brief) + '</small>' : '') + '</span></p>').join('') + here.slice(0, 3).map(armyRow).join('') + leave + '<div class="mp-acts n' + acts.length + '">' + acts.join('') + '</div>';
}

// an army shut in by a siege has one way out, and it is through its own gate
const lift = (a, m) => (m.kind !== 'march' && m.p === a.at && S.prov[m.p].owner === 'player' ? 'Break out of ' + placeName(m.p) : null);
// What a march will mean, in one line
function roadTo(a, m) {
  if (m.line) return m.line;
  const left = (S.armies || []).some(x => x.owner === 'player' && x.id !== a.id && x.at === a.at), f = ask('frontInfo', null, S, m.p), need = (S.armies || []).some(x => x.owner !== 'player' && enemyOf(S, x.owner) && nearby(x.at).indexOf(m.p) >= 0);
  return 'It arrives this season and stands there.' + (left ? '' : ' ' + placeName(a.at) + ' keeps only its own garrison.') + (need ? ' An enemy army is one march from ' + placeName(m.p) + '.' : f && f.front && f.mist > 1 ? ' The mist is close there.' : '');
}
const KIND = { march: p => 'March to ' + p, mist: p => 'March into the mist at ' + p, attack: p => 'Attack ' + p, siege: p => 'Lay siege to ' + p };
function armyPanel(a, moves, to) {
  const yours = a.owner === 'player', called = cap(a.name || 'army of ' + houseName(S, a.owner)).replace(/'/g, '\u2019'), z = siegeOf(S, a), at = placeName(a.at), I = ask('armyInfo', {}, S, a.id);
  const head = '<div class="mp-head">' + sigil(a.owner === 'rebels' ? 'unknown' : a.owner, { size: 40, charge: yours ? S.opts.sigil : undefined }) + '<div class="mp-names left' + (called.length > 21 ? ' long' : '') + '"><h2>' + esc(called) + '</h2><p>' +
    esc(yours ? count(a.units.length) + ' at ' + at : cap(houseName(S, a.owner)) + ' \u00B7 at ' + at) + '</p></div>' + iconBtn({ icon: 'close', label: 'Put it away', u: 'select:prov:' + a.at }) + '</div>';
  if (!yours) {
    const known = S.houses && S.houses[a.owner], r = enemyOf(S, a.owner) && has('sheet', 'attack') ? reacher({ id: a.at }) : null;
    return head + '<p class="mp-line">' + icon('spy', { size: 18 }) + '<span>' + esc(strength(a)) + '.</span></p>' + '<div class="mp-acts n' + (r ? 2 : 1) + '">' + (r ? btn({ kind: 'primary', label: lift(r.a, r.m) ? 'Break out' : 'Attack', icon: 'attack', u: 'sheet:attack:' + r.a.id + ':' + a.at }) : '') + btn({ label: known ? cap(houseName(S, a.owner)) : placeName(a.at), u: known ? 'sheet:house:' + a.owner : 'select:prov:' + a.at }) + '</div>';
  }
  if (z) {
    // it can leave by the table too: a place picked there is offered in the place of lifting the siege
    const away = moves.find(m => m.p === to && m.p !== a.at), storm = has('sheet', 'attack') ? { u: 'sheet:attack:' + a.id + ':' + z.p } : { a: { type: 'siege', army: a.id, k: 'assault' } };
    if (away) return head + '<p class="mp-line bad">' + icon('siege', { size: 18 }) + '<span>' + esc('Marching away ends the siege of ' + placeName(z.p) + '.') + '</span></p><div class="mp-acts n1">' + btn({ kind: 'primary', wide: true, label: KIND[away.kind](placeName(to)), u: away.kind === 'march' ? 'marchto:' + a.id + ':' + to : 'sheet:attack:' + a.id + ':' + to }) + '</div>';
    return head + '<p class="mp-line">' + icon('siege', { size: 18 }) + '<span>' + esc('It lies before ' + placeName(z.p) + '. ' + (z.turns ? cap(z.turns === 1 ? 'one season' : z.turns + ' seasons') + ' so far.' : 'The siege has just begun.') + ' If you only wait, the gates open in about ' + (z.left === 1 ? 'one season' : z.left + ' seasons') + '.') + '</span></p>' +
      (z.off ? '<p class="mp-line">' + icon('hourglass', { size: 18 }) + '<span>' + esc(z.off) + '</span></p>' : '') + '<div class="mp-acts n2">' + btn(Object.assign({ kind: 'primary', label: 'Storm the walls' }, z.off ? { why: z.off } : storm)) + btn({ label: 'Lift the siege', a: { type: 'siege', army: a.id, k: 'lift' } }) + '</div>';
  }
  const open = has('sheet', 'army') ? btn({ label: 'See its companies', u: 'sheet:army:' + a.id }) : '';
  if (a.moved || !moves.length) return head + '<p class="mp-line">' + icon(a.moved ? 'hourglass' : 'info', { size: 18 }) + '<span>' + esc(a.moved ? 'This army has marched this season.' : I.off || 'There is nowhere it can march from here this season.') + '</span></p>' + (open ? '<div class="mp-acts n1">' + open + '</div>' : '');
  const can = moves.filter(m => !m.off), pick = moves.find(m => m.p === to) || (can.length === 1 && lift(a, can[0]) ? can[0] : null), rows = moves.map(m => {
    const o = S.prov[m.p].owner, on = m === pick;
    return '<button type="button" class="mp-dest ' + m.kind + (on ? ' on' : '') + '"' + (on ? ' aria-current="true"' : '') + tap(m.off ? { why: m.off } : { u: 'dest:' + m.p }) + '><span>' + esc(placeName(m.p)) + '</span><em>' + esc(lift(a, m) ? 'break out' : m.kind === 'mist' && !m.off ? 'the mist' : o === 'player' ? 'yours' : o === 'grey' ? 'the Grey' : cap(houseName(S, o).replace(/^House /, ''))) + '</em>' + icon(m.off ? 'lock' : m.kind === 'march' ? 'march' : m.kind === 'mist' ? 'fog' : 'attack', { size: 18, cls: 'row-go' }) + '</button>';
  }).join('');
  const fight = pick && pick.kind !== 'march';
  const act = !pick ? '<p class="mp-line">' + icon('march', { size: 18 }) + '<span>Tap a lit place on the map, or one of these.</span></p>'
    : (fight && pick.kind !== 'mist' ? '' : '<p class="mp-line">' + icon(pick.kind === 'mist' ? 'fog' : 'march', { size: 18 }) + '<span>' + esc(roadTo(a, pick)) + '</span></p>') + '<div class="mp-acts n1">' + btn({ kind: 'primary', wide: true, label: pick.label || (lift(a, pick) ? lift(a, pick) : (KIND[pick.kind] || KIND.march)(placeName(pick.p))), u: (fight ? 'sheet:attack:' : 'marchto:') + a.id + ':' + pick.p }) + '</div>';
  return head + '<div class="mp-dests" role="group" aria-label="Where it goes">' + rows + '</div>' + act;
}

// ---------------------------------------------------------------------------------------------
// How long is left, and how ready you are, on the table itself from the day it is known
function coming() {
  const N = ask('northInfo', null, S), R = N && ask('readiness', null, S);
  if (!N) return '';
  const left = N.left || 0;
  return '<button type="button" data-u="sheet:north" aria-label="' + esc((left ? left + ' ' + plural(left, 'season') + ' left' : 'This season') + (R ? ', ready ' + R.total + ' of 100' : '') + '. What is coming') + '"><b>' + (left > 1 ? left + ' seasons left' : left === 1 ? 'One season left' : 'They come now') + '</b>' +
    (R ? '<span>Ready ' + R.total + ' of 100</span><i><i style="width:' + Math.max(2, Math.min(100, R.total)) + '%"></i></i>' : '') + '</button>';
}
function pads() {
  const c = document.getElementById('map'), top = document.getElementById('top'), nav = document.getElementById('nav'), panel = root && root.querySelector('.mp');
  const b = c.getBoundingClientRect(), n = nav.getBoundingClientRect();
  height = panel && !panel.hidden ? panel.offsetHeight + 8 : 0;
  const over = root ? Array.from(root.querySelectorAll('.mc, .mn')).filter(e => !e.hidden).map(e => { const q = e.getBoundingClientRect(); return [q.left - b.left, q.top - b.top, q.width, q.height]; }) : [];
  return { top: top.offsetHeight, bottom: Math.max(0, b.bottom - n.top), panel: Math.max(0, b.bottom - n.top) + height, over };
}
function refresh() {
  if (!root) return;
  const c = chosen(), box = root.querySelector('.mp'), html = c.army ? armyPanel(c.army, c.moves, c.to) : c.sel ? provincePanel(c.sel) : '';
  if (box._html !== html) {
    const at = box.querySelector('.mp-dests'), y = at ? at.scrollTop : 0, was = !!box._html;
    box._html = html; box.innerHTML = html; box.hidden = !html;
    box.classList.toggle('picked', !!c.to);
    const d = box.querySelector('.mp-dests'), on = d && d.querySelector('.on');
    if (d) d.scrollTop = on && (on.offsetTop < y || on.offsetTop + 44 > y + d.clientHeight) ? on.offsetTop + 22 - d.clientHeight / 2 : y;   // the place picked on the table is in view
    box.classList.toggle('rise', !!html && !was);
  }
  pads();
  const clear = root.clientHeight - height;
  root.querySelector('.mc').hidden = height > 0 && clear < 330;         // no room to spare over a panel on a small phone; a pinch still works
  const north = root.querySelector('.mn'), said = coming();
  if (north._html !== said) { north._html = said; north.innerHTML = said; north.hidden = !said; }
  root.style.setProperty('--panel', height + 'px');
  refreshControls();
  const pad = pads();                                                    // again, now that the controls stand as they will
  table.show(S, { sel: c.sel || null, army: c.army ? String(c.army.id) : null, armyAt: c.army ? c.army.at : null, moves: c.army && c.moves.length ? c.moves.filter(m => !m.off) : null, to: c.to || null, pad });
}
// A lesson can point at a town (data-lesson="map:<id>"): an empty box lies over it and goes where the table goes. A finger goes through it.
function spots(moved) {
  for (const el of root ? root.querySelectorAll('.spot') : []) {
    const id = el.dataset.lesson.slice(4), b = document.getElementById('map').getBoundingClientRect(), q = root.getBoundingClientRect(), p = table.toScreen(ANCHOR[id].at[0], ANCHOR[id].at[1]), x = p[0] + b.left - q.left, y = p[1] + b.top - q.top, r = 34;
    el.hidden = x < r || y < r || x > q.width - r || y > q.height - r;
    el.style.transform = 'translate(' + (x - r) + 'px,' + (y - r) + 'px)';
  }
  if (moved) globalThis.dispatchEvent(new Event('spots'));
}
function home(now) {
  const [w, h] = table.size, pad = pads();
  const deep = (h || document.getElementById('map').clientHeight) - pad.top - pad.bottom, c = frameOf(mine().length ? mine() : ['cinderfell'], w || root.clientWidth, deep - 52);
  c.y -= 26 / c.s;                                                       // the controls stand along the top
  table.look(c, now);
}

function tapped(what) {
  const c = chosen();
  // with an army in hand, the enemy standing in a lit place is the place, not another army to look at
  if (what && what.army && c.army && c.army.owner === 'player') { const x = armyOf(S, what.army); if (x && x.owner !== 'player' && c.moves.some(m => m.p === x.at && !m.off)) what = { place: x.at }; }
  if (what && what.army) { if (c.army && String(c.army.id) === what.army) run('select:none'); else run('select:army:' + what.army); return; }
  if (c.army && c.army.owner === 'player' && what && what.place) {
    if (c.moves.some(m => m.p === what.place)) { run('dest:' + what.place); return; }
    if (what.place === c.army.at) { run('select:prov:' + what.place); return; }
    if (c.moves.length) { audio.cue('deny'); toast((c.army.name || 'This army') + ' cannot reach ' + placeName(what.place) + ' this season.', 'warn'); return; }
  }
  if (!what) { run('select:none'); return; }
  // a second tap opens the province, but a hasty double tap is only one tap
  if (c.sel === what.place) { if (performance.now() - tapAt > 350) run('sheet:province:' + what.place); return; }
  tapAt = performance.now();
  run('select:prov:' + what.place);
}
let tapAt = 0;

screen({
  id: 'map', title: 'Map', icon: 'map',
  badge: s => ((s.pendingBattles || []).length ? { dot: true } : null),
  render: () => '<div class="mapscreen"><i class="spot" data-lesson="map:harrowdale" hidden></i><i class="spot" data-lesson="map:cinderfell" hidden></i><div class="mn" hidden></div><div class="mc">' + iconBtn({ icon: 'court', label: 'Your seat', u: 'zoom:home' }) + iconBtn({ icon: 'plus', label: 'Closer', u: 'zoom:in' }) + iconBtn({ icon: 'minus', label: 'Further', u: 'zoom:out' }) + '</div><section class="mp" aria-live="polite" hidden></section></div>',
  mount(el) {
    root = el;
    document.getElementById('screen').classList.add('through');
    const c = document.getElementById('map');
    c.hidden = false;
    table.open(c, { onTap: tapped, onMove: () => { remember({}); refreshControls(); spots(true); }, covered: () => U.sheets.length > 0 });
    table.wake(true);
    refresh();
    const M = U.map;
    if (M && typeof M.x === 'number') table.look(M, true); else home(true);
    refresh();
    spots();
  },
  update() { refresh(); spots(); },
  unmount() { root = null; table.wake(false); document.getElementById('screen').classList.remove('through'); },
});
function refreshControls() {
  if (!root) return;
  for (const [k, dir, why] of [['in', 1, 'This is as close as it goes.'], ['out', -1, 'The whole table is in view.']]) {
    const b = root.querySelector('[data-u="zoom:' + k + '"]'), dead = !stopFrom(table.cam.s, dir, table.size[0] || root.clientWidth, table.clear);
    b.classList.toggle('spent', dead); b.setAttribute('aria-disabled', dead); b.dataset.why = why;
  }
}

// ---------------------------------------------------------------------------------------------
const show = id => { if (root && ANCHOR[id]) table.clearOf(ANCHOR[id].at[0], ANCHOR[id].at[1]); };
function settleOn(o, at) {
  audio.cue('tap');
  const away = U.tab !== 'map' || U.sheets.length > 0;
  if (away) { U.tab = 'map'; U.sheets = []; }
  remember(Object.assign({ sel: null, army: null, to: null }, o));
  render();
  if (at) show(at);
}
command('select', ([what, id, to]) => {
  if (what === 'army') { const a = armyOf(S, id); if (a) { settleOn({ army: String(a.id), to: to || null }); const near = a.owner === 'player' ? (chosen().moves || []).filter(m => !m.off && ANCHOR[m.p]).map(m => m.p) : []; if (root) { if (near.length) table.gather(near.concat(a.at).map(p => ANCHOR[p].at)); else show(a.at); } } return; }
  if (what === 'prov' && ANCHOR[id]) { settleOn({ sel: id }, id); return; }
  if (ANCHOR[what]) { settleOn({ sel: what }, what); return; }
  if (chosen().sel || chosen().army) audio.cue('close');
  remember({ sel: null, army: null, to: null }); render();
});
command('dest', ([p]) => {
  const c = chosen(), m = c.moves && c.moves.find(x => x.p === p);
  if (!m) return;
  if (m.off) { audio.cue('deny'); toast(m.off, 'warn'); return; }
  remember({ to: p });
  if (m.kind !== 'march' && has('sheet', 'attack')) { render(); show(p); run('sheet:attack:' + c.army.id + ':' + p); return; }
  audio.cue('tap'); render(); show(p);
});
command('marchto', ([id, to]) => {
  const a = armyOf(S, id);
  if (!a) return;
  const from = a.at, r = dispatch({ type: 'move', army: a.id, to });
  if (r && r.ok) { audio.cue('march'); remember({ to: null }); refresh(); const b = armyOf(S, id); if (b && b.at !== from) table.slide(id, from, b.at, () => show(b.at)); }
});
// Giving a place up is asked once, with what it means
dialogDef('giveup', id => {
  const L = (ask('provinceInfo', null, S, id) || {}).leave;
  return L && !L.off ? { title: L.label, text: L.line, acts: [{ label: L.label, kind: 'danger', a: L.act }, { label: 'Hold it' }] } : null;
});
command('step', ([d]) => {
  const list = tour(S), c = chosen(), i = list.indexOf(c.sel), next = list[(i < 0 ? 0 : i + Number(d) + list.length) % list.length];
  settleOn({ sel: next });
  const A = ANCHOR[next].at, cam = table.cam, pad = pads(), lift = (pad.panel - pad.bottom) / 2 / cam.s;
  table.look({ x: A[0], y: A[1] + lift, s: cam.s });
});
command('zoom', ([k]) => {
  if (!root) return;
  audio.cue('tap');
  if (k === 'home') { home(false); return; }
  const s = stopFrom(table.cam.s, k === 'in' ? 1 : -1, table.size[0], table.clear), c = chosen(), id = c.sel || (c.army && c.army.at), cam = table.cam;
  if (!s) return;
  // going closer with something chosen goes toward it
  const t = k === 'in' && id ? { x: ANCHOR[id].at[0], y: ANCHOR[id].at[1] + height / 2 / s, s } : { x: cam.x, y: cam.y, s };
  table.look(t, false, 240);
});

