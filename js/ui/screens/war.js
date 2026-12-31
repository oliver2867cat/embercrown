// The cards of war: what an attack would mean before it is ordered, the notice that somebody has come for you, and what is
// known of the last winter once anybody speaks of it. Also the marks that show how strong a company is, used by the Host tab.
//
//   sheet:attack:<army>:<prov>     what waits there, how to take it, how it would go and what losing costs
//   sheet:north                    the countdown and how ready the realm is (nothing at all before the rules speak of it)
//   card 'defend'                  the first entry of S.pendingBattles
import { ask } from '../../engine-entry.js';
import { sheet, card, command, dispatch, dialog, render, run, saveU, S, U } from '../app.js';
import { audio } from '../audio.js';
import { calm } from '../fx.js';
import { say as esc, hero, segments, section, btn, foot, chips, meter, icon, mark, sigil, unitGlyph, toggle, radio, stageCard, para, plural, countWord } from '../dom.js';
import { low1, cap1 } from './account.js';

if (!document.querySelector('link[href*="host.css"]')) {
  const link = document.createElement('link');
  link.rel = 'stylesheet'; link.href = new URL('../../../css/host.css', import.meta.url).href;
  document.head.appendChild(link);
}

export const companies = n => n + ' ' + plural(n, 'company', 'companies');
export const signedFig = n => (n > 0 ? '+' : n < 0 ? '\u2212' : '') + Math.abs(Math.round(n * 10) / 10);
export const mySigil = size => sigil('player', { size, charge: S.opts.sigil });
export const ownerSigil = (o, size) => (o === 'player' ? mySigil(size) : sigil(o === 'rebels' ? 'unknown' : o, { size }));

// ---------------------------------------------------------------------------------------------
// Men as rows of small marks: one for every ten, the fallen left as empty places. Horse and engines have marks of their own,
// so that a glance down an army tells its weight and its kind before a word is read.
const MARK = {
  foot: { w: 8, per: 10, d: 'M2 2.6a2 2 0 1 0 4 0a2 2 0 1 0-4 0ZM1 12.5V8.2C1 6.3 2.3 5.4 4 5.4S7 6.3 7 8.2V12.5Z' },
  horse: { w: 15, per: 10, d: 'M4.4 1.8a1.7 1.7 0 1 0 3.4 0a1.7 1.7 0 1 0-3.4 0ZM4.2 6.2V4.9Q6.1 3.4 8 4.9V6.2H9.2L11.4 3L14 4.8L12 6.6V12.5H10.4V9.6H3.4V12.5H1.8V8Q1.8 6.2 3.4 6.2Z' },
  engine: { w: 23, per: 8, d: 'M1.5 12.5L8 5.6L3.4 1.9L4.3 .7L10.6 5.7H20.5L21 9.6H19.3L19 7.2H15.8L19.6 12.5H17.7L13.8 7.2H9L3.8 12.5Z' },
};
const markOf = type => MARK[type === 'riders' || type === 'knights' ? 'horse' : type === 'siege' ? 'engine' : 'foot'];
export function ranks(u) {
  const M = markOf(u.type), full = Math.max(1, Math.round((u.full || u.men) / M.per)), on = Math.min(full, Math.ceil(u.men / M.per)), at = i => '<path d="' + M.d + '" transform="translate(' + i * M.w + ')"/>';
  let here = '', gone = '';
  for (let i = 0; i < full; i++) if (i < on) here += at(i); else gone += at(i);
  return '<svg class="ranks" viewBox="0 0 ' + full * M.w + ' 13" style="--n:' + full * M.w + '" aria-hidden="true"><g class="r-gone">' + gone + '</g><g class="r-here">' + here + '</g></svg>';
}
const rankRow = u => '<li>' + unitGlyph(u.type, { size: 18 }) + ranks(u) + '</li>';
const unknownRow = '<li class="r-dark"><b>?</b><svg class="ranks" viewBox="0 0 80 13" style="--n:80" aria-hidden="true">' + Array.from({ length: 10 }, (_, i) => '<path d="' + MARK.foot.d + '" transform="translate(' + i * 8 + ')"/>').join('') + '</svg></li>';
const MOST = 6;
function column(units, unknown, owner) {
  const dark = unknown || 0, l = units.map(rankRow).concat(Array.from({ length: dark }, () => unknownRow)), cut = l.length > MOST ? MOST - 1 : l.length;
  return '<ul class="force"' + (owner === 'player' ? '' : ' style="--c:var(--house-' + (owner === 'rebels' ? 'fens' : owner) + ')"') + '>' + l.slice(0, cut).join('') + (l.length > cut ? '<li class="r-more">and ' + (l.length - cut) + ' more</li>' : '') + '</ul>';
}
const nFoe = f => f.est.length + (f.unknown || 0);
// both sides, one against the other. foe: null while the scouts are still counting
function duel(mine, foe, names) {
  return '<div class="duel"><div class="side">' + mySigil(48) + '<b>' + esc(names.mine) + '</b><span>' + esc(mine.n ? companies(mine.n) : 'Nobody') + '</span></div><span class="versus">' + icon('attack', { size: 28 }) + '</span>' +
    '<div class="side">' + ownerSigil(names.owner, 48) + '<b>' + esc(names.foe) + '</b><span>' + (foe ? ((foe.exact && !foe.unknown) || foe.watch === nFoe(foe) ? '' : 'about ') + companies(nFoe(foe)) : '\u2026') + '</span></div></div>' +
    '<div class="forces">' + column(mine.units, 0, 'player') + (foe ? column(foe.est, foe.unknown, names.owner) : '<ul class="force"><li class="r-more">The scouts are counting them.</li></ul>') + '</div>';
}
const reckoning = f => '<p class="known">' + icon('spy', { size: 18 }) + '<span>' + esc((f.leader ? 'Led by ' + f.leader + '. ' : '') + (f.exact ? 'Every company of theirs is known.' : cap1(f.by) + ' makes it ' + (f.watch === null || f.watch === undefined ? 'about ' : '') + companies(nFoe(f)) + '.') +
  (f.watch !== null && f.watch !== undefined && !f.exact ? ' The men in your watchtower count ' + f.watch + '.' : '') + (f.habit ? ' How they fight: ' + low1(f.habit) : '')) + '</span></p>';

// The rules fight a battle many times over to say how it would go, a small portion at every call (odds.sure is false until they are
// done). A tap must never wait for it: the page rises without the odds, then shows them, then only that one line is laid again
// from a timer while the captains go on counting. Within one drawing the answer is asked for once.
const weighed = new Set();
let weighing = null;
function odds(key, work) {
  if (weighed.has(key)) return true;
  if (weighing !== key) {
    weighing = key;
    setTimeout(() => {
      weighing = null;
      if (!S) return;
      try { work(); } catch (e) { console.error(e); }
      if (weighed.size > 200) weighed.clear();
      weighed.add(key); render();
    }, calm() ? 60 : 440);                         // once the sheet has risen, so that it rises smoothly
  }
  return false;
}
let answer = { key: null, at: 0, x: null }, counting = 0;
function reckon(key, work) {
  if (answer.key === key && performance.now() - answer.at < 60) return answer.x;
  const x = work();
  answer = { key, at: performance.now(), x };
  if (x && x.odds && x.odds.sure === false && !counting) count(work, performance.now());
  return x;
}
function count(work, said) {
  counting = setTimeout(() => {
    counting = 0;
    if (!S || !document.querySelector('.odds.weighing')) return;
    let x = null;
    try { x = work(); } catch (e) { console.error(e); }
    if (!x || !x.odds) return;
    if (x.odds.sure !== false) { answer.key = null; render(); document.querySelectorAll('.odds.weighing').forEach(el => { el.outerHTML = oddsBar(x.odds); }); return; }
    const now = performance.now(), due = now - said > 260;
    if (due && !x.odds.early) document.querySelectorAll('.odds.weighing').forEach(el => { el.outerHTML = oddsBar(x.odds); });
    count(work, due ? now : said);
  }, 24);
}
// The captains line everybody up before a battle begins (formOf in js/engine/war/intel.js), by the same trial battles as the odds. Whoever
// gives the word before they know how they will stand waits for them, and is told so. Done inside the tap, the page would stand still.
let waits = null;
function whenLined(key, work, go) {
  const open_ = JSON.stringify(U.sheets), of = S, step = () => {
    if (waits !== key) return;
    if (S !== of || JSON.stringify(U.sheets) !== open_) { waits = null; return; }          // whoever gave it has gone back
    let x = null;
    try { x = work(); } catch (e) { console.error(e); }
    if (x && x.odds && x.odds.lined === false) { setTimeout(step, 0); return; }
    waits = null; answer.key = null; go();
  };
  waits = key;
  const x = work();
  if (x && x.odds && x.odds.lined === false) { render(); setTimeout(step, 30); return; }
  waits = null; answer.key = null; go();
}
const patience = () => foot({ right: btn({ kind: 'primary', label: 'One moment', why: 'The captains are lining everybody up.' }) });
const men = p => (S.armies || []).filter(a => a.at === p).map(a => a.id + '.' + a.units.reduce((n, u) => n + u.men + (u.xp || 0) + (u.ready > S.t ? 0.5 : 0), 0)).join();
const field = (...at) => [S.seed, S.t, at.map(p => p + men(p) + JSON.stringify([S.prov[p].fort, S.prov[p].b, S.prov[p].owner])).join('|')].join('/');
export function oddsBar(o) {
  if (!o || o.early) return '<div class="odds wait' + (o ? ' weighing' : '') + '"><p><b>The captains are weighing it</b></p><span class="odds-bar"><i></i></span></div>';
  const v = o.percent, w = v >= 95 ? 'Certain victory' : o.word === 'Even odds' || o.word === 'Long odds' ? o.word + ' \u00B7 ' + v + '%' : o.word === 'Hopeless' ? 'Hopeless' : o.word + ' victory \u00B7 ' + v + '%';
  return '<div class="odds ' + (v >= 62 ? 'fair' : v >= 20 ? 'risky' : 'poor') + (o.sure === false ? ' weighing' : '') + '"><p><b>' + w + '</b><span>' + (o.sure === false ? 'they are still counting' : 'if the captains fight it') + '</span></p><span class="odds-bar" role="img" aria-label="' + w + '"><i style="width:' + Math.max(2, v) + '%"></i></span></div>';
}
const lay = d => '<ul class="lie">' + [[d.ground.id, d.ground.line], [d.weather.id, d.weather.id === 'clear' ? '' : d.weather.line], ['walls', d.walls.level ? d.walls.line : '']].filter(x => x[1])
  .map(x => '<li>' + icon(x[0] || 'info', { size: 18 }) + '<span>' + esc(x[1]) + '</span></li>').join('') + '</ul>';

// ---------------------------------------------------------------------------------------------
// The attack
const GROUND = { plains: 'field', hills: 'dawn', mountain: 'snow', coast: 'harbour', forest: 'shrine', marsh: 'waste' };
const army = id => ask('armyInfo', null, S, id);
const place = p => (ask('provinceInfo', null, S, p) || { name: 'that place', ownerName: '' });
const memory = () => (U.war = U.war || { k: 'assault', both: false });
// your other armies that could go there too, from somewhere else
const others = (a, to) => (S.armies || []).filter(x => x.owner === 'player' && x.id !== a.id && x.at !== a.at && !x.moved).filter(x => ask('moveOptions', [], S, x.id).some(m => m.p === to && m.kind !== 'march' && m.kind !== 'mist' && !m.off)).map(x => army(x.id));
function plan(id, to) {
  const a = army(id);
  if (!a || a.owner !== 'player' || !S.prov[to]) return null;
  const both = !!memory().both && (S.armies || []).some(x => x.owner === 'player' && x.id !== id && x.at === a.at && !x.moved), ready = odds('a' + id + both + '/' + field(a.at, to), () => ask('battlePreview', null, S, id, to, both));
  return { a, both, P: ready ? reckon('a' + id + to + both + S.t, () => ask('battlePreview', null, S, id, to, both)) : null };
}
const modeOf = P => { const l = P.modes.filter(m => !m.off); return l.filter(m => m.k === memory().k)[0] || l[0] || P.modes[0]; };
// going out through your own gate at those who have shut you in
const sally = (a, to) => !!a && a.at === to && !a.siege && S.prov[to].owner === 'player';
// what an attack will lead to, one plain line for each thing that is not in the odds
const fact = (mark_, title, text) => '<div class="war-fact">' + icon(mark_, { size: 22 }) + '<p><b>' + esc(title) + '</b><span>' + esc(text) + '</span></p></div>';
const cost = (a, to) => (sally(a, to) ? 'What is left of your army goes back behind the walls, and the siege goes on.' : a.at === to ? 'What is left of your army must find its own way home, and the siege is over.' : S.prov[a.at].owner === 'player' ? 'What is left of your army falls back to ' + a.atName + '. No land is lost.' : 'You hold no ground behind it. What is left falls back to the nearest friendly place, if there is one.') +
  ' A company with fewer than one man in four still standing is gone for good.';

sheet({
  id: 'attack', size: 'full', help: 'host', title: (s, [id, to]) => (sally(army(id), to) ? 'Break out of ' : army(id) && army(id).siege && army(id).at === to ? 'The siege of ' : S.prov[to] && S.prov[to].owner === 'grey' ? 'Into the mist at ' : 'Attack ') + place(to).name,
  sub: (s, [id, to]) => { const I = place(to); return I.terrainName ? (S.prov[to].owner === 'player' ? '' : cap1(I.ownerName) + ' \u00B7 ') + (S.prov[to].owner === 'player' ? I.terrainName : low1(I.terrainName)) + (I.fort ? ' \u00B7 walls ' + I.fort : ' \u00B7 no walls') : ''; },
  render(s, u, [id, to]) {
    const { a, both, P } = plan(id, to) || {}, I = place(to);
    if (!a) return para('That army is gone.');
    if (P && P.off) return '<div class="war-sheet">' + hero({ scene: GROUND[I.terrain] || 'field', cls: 'duel-hero shut', html: ownerSigil(I.owner, 64) + '<p>' + esc(P.off) + '</p>' }) + (S.prov[to].owner === 'player' ? '' : section('What waits there', '<p class="war-lose">' + esc((I.garrison && I.garrison.text) || 'Nobody has counted them.') + '</p>')) + '</div>';
    const mine = P && P.mine ? P.mine : { units: a.units.filter(x => !x.wait), n: a.n, men: a.men }, head = duel(mine, P && P.foe ? P.foe : null, { mine: both || (mine.armies || []).length > 1 ? 'Your armies' : a.name, foe: P && P.foe ? P.foe.name : cap1(I.ownerName), owner: P && P.foe ? P.foe.owner : I.owner });
    const m = P && modeOf(P), list = P ? P.modes.filter(x => !(a.siege && x.off)) : [], C = P && P.declares ? ask('warCost', null, S, P.declares) : null, rest = others(a, to);
    let out = hero({ scene: GROUND[I.terrain] || 'field', cls: 'duel-hero', html: head });
    if (P && list.length > 1) out += segments({ label: 'How', on: m.k, u: 'war:mode', items: list.map(x => ({ id: x.k, label: x.label, lock: x.off })) });
    if (!P || m.k === 'assault') out += oddsBar(P ? P.odds : null) + (P ? '<p class="war-line">' + esc(m.line) + '</p>' : '') + (P && P.odds && P.odds.sure !== false && P.odds.percent < 62 && P.why ? '<p class="war-line why">' + esc(P.why) + '</p>' : '');
    else out += '<div class="siege-line">' + icon('siege', { size: 28 }) + '<p><b>' + (P.siege.seasons === 1 ? 'One season' : countWord(P.siege.seasons) + ' seasons') + ', or about that</b><span>' + esc(P.siege.line || 'Your army stays outside the walls and eats from your stores. It loses a few men every season, and more in winter.') + '</span></p></div>';
    if (P && m.k === 'assault' && P.siege && P.siege.line && !list.some(x => x.k === 'siege')) out += fact('siege', 'Then the siege', P.siege.line);
    if (P && P.behind) out += fact('walls', 'Behind the walls', P.behind.line);
    if (P && P.after) out += fact('info', 'If you hold it', P.after);
    if (P && P.foe) out += reckoning(P.foe);
    if (C) out += '<div class="war-begins">' + icon('warning', { size: 20 }) + '<div><b>' + esc(P.warn.length ? P.warn[0].text + '.' : 'This begins a war.') + '</b>' + '<p>' + esc(C.why) + '</p>' + chips((C.honour ? [{ text: 'Honour ' + signedFig(C.honour), tone: 'bad', icon: 'honour' }] : []).concat([{ text: 'Every other house \u22125', tone: 'bad', icon: 'envoy' }])) + '</div></div>';
    else if (P && P.warn.length) out += '<div class="war-chips">' + chips(P.warn) + '</div>';
    if (P && P.join.length) out += '<div class="rows joins">' + toggle({ label: P.join.length === 1 ? 'Take ' + low1(P.join[0].name) + ' too' : 'Take your other armies too', sub: both ? 'They are counted above.' : 'It stands in the same place, and has not marched.', on: both, u: 'war:both' }) + '</div>';
    if (rest.length) out += section('Or send another', rest.map(x => radio({ title: x.name, sub: companies(x.n) + ', from ' + x.atName, on: false, u: 'sheet:attack:' + x.id + ':' + to })).join(''), { cls: 'instead' });
    if (P && m.k === 'assault') out += section('If you lose', '<p class="war-lose">' + esc(cost(a, to)) + '</p>') + (P.ground ? section('The ground', lay(P)) : '');
    return '<div class="war-sheet">' + out + '</div>';
  },
  foot(s, u, [id, to]) {
    const q = plan(id, to), P = q && q.P, m = P && !P.off && modeOf(P), go = 'war:go:' + id + ':' + to + ':';
    if (!m || m.off) return foot({ left: btn({ label: 'Back', u: 'back' }), right: btn({ kind: 'primary', label: P ? 'Not this season' : 'One moment', why: P ? P.off || (m && m.off) || 'It cannot be done today.' : 'The captains are still weighing it.' }) });
    if (m.k === 'siege') return foot({ left: btn({ label: 'Back', u: 'back' }), right: btn({ kind: 'primary', label: 'Lay siege with ' + companies(q.a.n), u: go + 'siege' }) });
    if (waits === go) return patience();
    return foot({ left: btn({ label: 'Send the captains', u: go + 'auto', cls: 'captains' }), right: btn({ kind: 'primary', label: 'Lead the attack', u: go + 'lead' }) });
  },
});
const WAR = {
  mode: ([k]) => { memory().k = k; audio.cue('tap'); saveU(); render(); },
  both: () => { memory().both = !memory().both; audio.cue('tap'); saveU(); render(); },
  go([id, to, how]) {
    const q = plan(id, to), P = q && q.P;
    if (!P || P.off) return;
    const m = modeOf(P), act = Object.assign({}, m.act, how === 'auto' ? { auto: true } : null), order = () => (m.k === 'siege' ? send() : whenLined('war:go:' + id + ':' + to + ':', () => ask('battlePreview', null, S, id, to, q.both), send)), send = () => {
      const was = U.sheets;
      U.sheets = [];
      const r = dispatch(act);
      if (!r || !r.ok) { U.sheets = was; render(); return; }
      memory().both = false;
      if (m.k === 'siege') run('select:army:' + id);
    };
    if (!P.declares) { order(); return; }
    const C = ask('warCost', { honour: 0, why: '' }, S, P.declares), who = ask('houseInfo', { name: 'them' }, S, P.declares).name;
    dialog({ title: 'Declare war on ' + who + '?', text: (C.why ? C.why + ' ' : '') + 'There is no taking it back.', chips: (C.honour ? [{ text: 'Honour ' + signedFig(C.honour), tone: 'bad', icon: 'honour' }] : []).concat([{ text: 'Every other house \u22125', tone: 'bad', icon: 'envoy' }]),
      acts: [{ label: 'Declare war and attack', kind: 'danger', run: order }, { label: 'Hold back' }] });
  },
  // leaving it to others is one tap when they will probably hold, and a question when they may not
  defend([how]) {
    const D = defence();
    if (!D) { dispatch({ type: 'defend', i: 0, auto: true }); return; }
    const m = D.modes.filter(x => x.k === how)[0], go = () => whenLined(defKey(S.pendingBattles[0]), defence, () => dispatch(m.act));
    if (how === 'lead' || (D.odds.percent >= 55 && !D.odds.early && !D.fatal)) { go(); return; }
    dialog({ title: 'Let them fight it without you?', text: 'You will see only how it ended. ' + D.stake, acts: [{ label: 'Let them command', kind: 'danger', run: go }, { label: 'I will command' }] });
  },
};
command('war', ([verb, ...args]) => { if (S && WAR[verb]) WAR[verb](args); });

// ---------------------------------------------------------------------------------------------
// Somebody has come for you. It stands at once, and the sums follow.
const defKey = x => 'd' + x.id + '/' + field(x.at);
const defence = () => ask('defenceInfo', null, S, 0);
const sceneOf = (D, x) => (D.fatal ? 'burning' : D.weather.id === 'snow' ? 'snow' : D.foe.owner === 'grey' ? 'wall' : D.walls.level ? 'burning' : x.kind === 'raid' ? 'village' : 'field');
function standing(D) {
  const l = D.mine.armies, name = l.length > 1 ? l.slice(0, -1).join(', ') + ' and ' + low1(l[l.length - 1]) : l[0];
  return !l.length ? 'No army of yours stands at ' + D.name + '. The townsfolk' + (D.walls.level ? ' and the walls' : '') + ' must hold.' : name + (l.length > 1 ? ' stand' : ' stands') + ' in the way' + (D.mine.militia ? ', and the townsfolk beside ' + (l.length > 1 ? 'them.' : 'it.') : '.');
}
card({
  id: 'defend', kind: 'flow', node: 'card', key: s => String((s.pendingBattles[0] || {}).id),
  render(s) {
    const x = s.pendingBattles[0], n = s.pendingBattles.length, foe = army(x.attacker), I = place(x.at), D = odds(defKey(x), defence) ? reckon(defKey(x), defence) : null;
    if (!D) {
      const gone = weighed.has(defKey(x));
      return stageCard({ cls: 'defend', scene: 'field', mark: ownerSigil(foe ? foe.owner : 'none', 44), title: gone ? 'They have gone' : I.name + ' is attacked', who: foe ? foe.ownerName : '', text: gone ? 'Whoever was coming to ' + I.name + ' has turned back.' : 'Riders at the gate, and one of them cannot speak yet.',
        after: gone ? '' : oddsBar(null), foot: foot({ right: gone ? btn({ kind: 'primary', label: 'Go on', a: { type: 'defend', i: 0, auto: true } }) : btn({ kind: 'primary', label: 'Take command', why: 'One moment. They are still counting.' }) }) });
    }
    return stageCard({
      cls: 'defend' + (D.fatal ? ' fatal' : ''), scene: sceneOf(D, x), mark: ownerSigil(D.foe.owner, 44), title: D.title, who: n > 1 ? 'The first of ' + n + ' attacks' : D.ground.name + ' \u00B7 ' + low1(D.weather.name), text: standing(D),
      after: '<div class="defence">' + oddsBar(D.odds) + '<p class="stake' + (D.fatal ? ' bad' : '') + '">' + icon('warning', { size: 18 }) + '<span>' + esc(D.stake) + '</span></p>' + duel(D.mine, D.foe, { mine: 'Yours', foe: D.foe.name, owner: D.foe.owner }) + reckoning(D.foe) + '</div>',
      foot: waits === defKey(x) ? patience() : foot({ left: btn({ label: 'Captains command', u: 'war:defend:auto', cls: 'captains' }), right: btn({ kind: 'primary', label: 'Take command', u: 'war:defend:lead' }) }),
    });
  },
  mount() { audio.cue('warn'); audio.bed('wind'); },
});

// ---------------------------------------------------------------------------------------------
// The last winter. Nothing here has a word of its own to say before the rules do.
const seasonsLeft = N => '<span class="wicks" role="img" aria-label="' + esc(N.left + ' ' + plural(N.left, 'season') + ' left') + '">' + Array.from({ length: Math.min(12, Math.max(6, N.left)) }, (_, i) => '<i class="' + (i < N.left ? 'lit' : '') + '"></i>').join('') + '</span>';
const ownFront = () => ask('frontInfo', [], S).filter(f => S.prov[f.p].owner === 'player' && f.front);
export function northPanel() {
  const N = ask('northInfo', null, S), R = ask('readiness', null, S);
  if (!N) return '';
  return '<button type="button" class="north-panel" data-u="sheet:north">' + '<span class="north-when">' + (N.left ? '<b>' + esc(N.when) + '</b>' : '<b>This season</b>') + (N.companies ? '<span>' + esc(companies(N.companies)) + '</span>' : '') + '</span>' + seasonsLeft(N) + '<span class="north-text">' + esc(N.text) + '</span>' +
    (R ? '<span class="north-ready"><span>Ready <b>' + R.total + '</b> of 100</span>' + meter({ value: R.total, tone: 'frost', label: 'Ready' }) + '<em>' + esc(R.label) + '</em></span>' : '') + icon('chevron-right', { size: 18, cls: 'row-go' }) + '</button>';
}
const TO = { walls: 'sheet:build:cinderfell:walls', grain: 'sheet:account:grain', host: 'tab:host', folk: 'seg:realm:overview', allies: 'tab:envoys' };
const LEAD = { walls: 'walls', grain: 'grain', host: 'host', folk: 'realm', allies: 'envoy' };
sheet({
  id: 'north', size: 'full', help: 'host', title: 'What is coming', sub: () => { const N = ask('northInfo', null, S); return N ? N.when : ''; },
  render() {
    const N = ask('northInfo', null, S), R = ask('readiness', null, S), F = ownFront(), warded = (S.grey && S.grey.frozen) || 0;
    if (!N) return para('Nobody has spoken of it yet.');
    return '<div class="north-sheet">' + hero({ scene: 'wall', cls: 'north-hero', html: seasonsLeft(N) + '<p>' + esc(N.text) + '</p>' + (N.companies ? '<p class="north-count">' + esc('They have been counted: about ' + companies(N.companies) + '.') + '</p>' : '') }) +
      (R ? section('Ready for it?', '<p class="ready-why">Five things decide the last night: walls, bread, soldiers, your own people, and friends. Each can bring so much and no more. The bars show what they have brought, and what is still to be had.</p><div class="ready-head"><b>' + R.total + '</b><span>of 100</span><em>' + esc(R.label) + '</em></div>' + meter({ value: R.total, tone: 'frost', label: 'Ready' }) + '<div class="ready-lines">' + R.lines.map(l => '<button type="button" class="ready-line" data-u="go:' + TO[l.k] + '">' + mark(LEAD[l.k], 20) + '<span class="ready-text"><span class="ready-top"><b>' + esc(l.text) + '</b><span>' + l.have + ' of ' + l.max + '</span></span>' + meter({ value: l.have, max: l.max, tone: l.have >= l.max ? 'good' : 'frost', label: l.text }) +
        '<small>' + esc(l.why.replace(/(^|\s)-(\d)/g, '$1\u2212$2')) + '</small>' + (l.more ? '<small class="ready-more">' + esc(l.more) + '</small>' : '') + '</span></button>').join('') + '</div>') : '') +
      (F.length ? section('Along your border', (warded ? '<p class="ready-why">Your ward still holds. No mist gathers on your land for ' + (warded === 1 ? 'one more season' : warded + ' more seasons') + '.</p>' : '') + '<div class="rows">' + F.map(f => '<button type="button" class="row" data-u="select:prov:' + f.p + '"><span class="row-lead">' + icon('fog', { size: 24 }) + '</span><span class="row-text"><span class="row-title">' + esc(place(f.p).name) + '</span><span class="row-sub' + (f.soon ? ' bad' : '') + '">' + esc(f.text) + '</span>' +
        (f.known && f.known.have ? meter({ value: f.known.percent, tone: f.soon ? 'bad' : 'frost', label: 'The weight upon it' }) + '<span class="row-sub">' + esc(f.known.have + ' of the ' + f.known.need + ' it can bear' + (f.known.gain ? ', and ' + f.known.gain + ' more each season. ' + (f.soon ? 'About ' + companies(f.known.size) + ' would come, and an army that stands there can beat them.' : f.known.left > 12 ? 'It will hold for years.' : 'It will hold for about ' + (f.known.left === 1 ? 'one season.' : f.known.left + ' seasons.')) : '.')) + '</span>' : '') + (f.known && f.known.helps.length && (f.known.have || f.soon) ? '<span class="row-sub helps">' + esc('What helps: ' + f.known.helps.join(', ') + '.') + '</span>' : '') + '</span>' + icon('chevron-right', { size: 18, cls: 'row-go' }) + '</button>').join('') + '</div>' + (warded ? '' : btn({ kind: 'quiet', wide: true, label: 'Ask the fire to ward the border', u: 'go:seg:realm:hearth' }))) : '') + '</div>';
  },
});
