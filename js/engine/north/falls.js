// The quick half: something comes out of the mist, and a province stands or falls (systems.md 8.2, 8.3). Step 600.
//
// S.grey.waiting[p] = { n, guest } stands while an assault on p waits for the ruler's answer; guest: the house whose land it is,
// when the ruler's army is only a guest there.
// S.grey.due[p] = t   the ruler was told at the end of season t - 1 that it will come to p when season t ends. Nothing comes untold.
// S.grey.lost[p] = { t, pop, b, n, from, left? }   what the mist found there, and how many came for it (left: nobody was there any more)
// S.grey.brought      thousands of people brought south out of provinces that were given up
import { step, on, emit, tell, say, chron, raise, clamp, applyEffect, action, cue, EFFECTS } from '../core.js';
import { PROVINCES, SEAT, neighbours } from '../data/provinces.js';
import { NORTH, MIST, SAY } from '../data/north.js';
import { shutIn } from '../data/storylib.js';
import { EIGHT } from '../data/war.js';
import { MIRACLE_NUM } from '../data/miracles.js';
import { cold, friendly, heldIds, mine, popCap, r2, STEPS } from '../ledger.js';
import { burnSeason } from '../works.js';
import { armiesAt, conquer, garrisonUnits, newArmy, strike } from '../military.js';
import { besieged, fallBack, goHome } from '../war/armies.js';
import { prunePending, queueDefence } from '../war/fight.js';
import { inSeason } from '../war/conquest.js';
import { difficulty } from '../data/difficulty.js';
import { assaultSize, coming, dead, due, front, gathers, mist, pressure, remedy, resistance, told } from './gloom.js';

export const words = (text, o) => text.replace(/\{(\w+)\}/g, (m, k) => (o[k] === undefined ? m : o[k]));
const nameOf = p => PROVINCES[p].name;
const news = (S, ev, text, tone, icon) => { if (inSeason(S)) tell(ev, text, tone, icon); else say(ev, text, tone); };

// n companies, dealt from the list of eight. A part of a company comes too, if it is worth the name.
export function companiesFor(n) {
  const out = [], whole = Math.floor(n + 1e-9), rest = n - whole;
  for (let i = 0; i < whole; i++) out.push({ type: EIGHT.grey[i % 8] });
  if (rest >= 0.25) out.push({ type: EIGHT.grey[whole % 8], part: rest });
  return out;
}

step(600, 'grey', (S, ev) => {
  const G = S.grey;
  if (!G) return;
  sweep(S);
  const burn = burnSeason(S);
  if (S.over || S.t < NORTH.start) return;
  // The border as it stands when the step begins: what falls tonight does not open its neighbours until the next season.
  const edge = front(S), was = {}, warned = Object.assign({}, G.due);
  for (const x of edge) {
    was[x.p] = mist(S, x.p);
    S.prov[x.p].gloom = (S.prov[x.p].gloom || 0) + gathers(S, x.p, x.n, burn);
    const full = resistance(S, x.p);
    if (S.prov[x.p].gloom < full) { if (told(S, x.p)) delete G.due[x.p]; continue; }
    // it waits at the border for a season, so that nobody is ever taken by surprise
    if (watched(S, x.p) && !told(S, x.p)) { S.prov[x.p].gloom = full; continue; }
    if (G.due) delete G.due[x.p];
    comes(S, x.p, ev);
  }
  if (G.frozen > 0) { G.frozen -= 1; if (!G.frozen) G.rebound = MIRACLE_NUM.wardReboundSeasons; } else if (G.rebound > 0) G.rebound -= 1;
  G.pressure = pressure(S);
  weather(S, was, warned, ev);
});

// The two provinces that matter most get a line, and only when something about them has changed or is about to.
function weather(S, was, warned, ev) {
  // warnings are for the season to come, and by then the date may have changed the pace of it
  const G = S.grey, before = G.due || {}, list = front(S).filter(x => watched(S, x.p) && !G.waiting[x.p]).map(x => ({ p: x.p, m: mist(S, x.p), soon: nextSeason(S, x.p) }));
  G.due = {};
  for (const x of list) if (x.soon) G.due[x.p] = S.t + 1;                              // said by dangers(), at the top of the report
  G.held = {};
  for (const p of Object.keys(warned)) if (before[p] === undefined && G.due[p] && !G.waiting[p]) G.held[p] = S.t + 1;
  for (const p of Object.keys(warned)) if (before[p] === undefined && !G.due[p] && !G.waiting[p] && mine(S, p)) tell(ev, words(SAY.back, { p: nameOf(p) }), 'good', 'fog');
  const news_ = list.filter(x => !x.soon && mine(S, x.p) && x.m > (was[x.p] || 0) && x.m > 0 && !(S.t - ((G.told || {})[x.p + x.m]) < 6)).sort((a, b) => (b.p === SEAT) - (a.p === SEAT) || b.m - a.m);
  for (const x of news_.slice(0, 2)) { (G.told || (G.told = {}))[x.p + x.m] = S.t; tell(ev, words(MIST[x.m].text, { p: nameOf(x.p) }), x.m >= 3 ? 'warn' : 'neutral', 'fog'); }
  chill(S, ev);
}
// The seasons go wrong, and somebody has to say so.
function chill(S, ev) {
  const C = NORTH.cold, n = S.t + 1 - C.from;
  if (n === 0) tell(ev, SAY.cold[0], 'bad', 'grain'); else if (n === 4) tell(ev, words(SAY.cold[1], { n: Math.round(100 * cold(S.t + 1)) }), 'bad', 'grain');
}
// whose fate the ruler is told of: his own land, and a friend's while his army stands there
const watched = (S, p) => mine(S, p) || (friendly(S, S.prov[p].owner) && guests(S, p).length > 0);
on('dangers', (S, b) => {
  if (!S.grey) return;
  const first = !S.grey.regained && !S.grey.falls.some(f => f.from === 'player');
  for (const p of Object.keys(S.grey.due || {})) if (watched(S, p) && coming(S, p))
    b.out.push({ id: 'mist_' + p, k: 'mist', p, t: S.t + 1, text: words(((S.grey.held || {})[p] === S.t ? [SAY.still, SAY.stillHall] : [SAY.soon, SAY.soonHall])[p === SEAT ? 1 : 0], { p: nameOf(p) }) + ' ' + remedy(S, p) + (first && p !== SEAT ? SAY.never : ''), bad: true, fatal: p === SEAT, icon: 'fog' });
});
function nextSeason(S, p) { S.t += 1; const y = due(S, p); S.t -= 1; return y ? 1 : 0; }

// ---------------------------------------------------------------------------------------- it comes
const guests = (S, p) => armiesAt(S, p).filter(a => a.owner === 'player' && !a.siege && a.units.some(u => !(u.ready > S.t)));
// whoever comes for a province: in the last winters the ranks close, except on Story
function assaultUnits(S, n) {
  const hard = difficulty(S).swell >= 1 && S.t >= NORTH.iron, xp = hard ? NORTH.seasoned.filter(t => S.t >= t).length : 0;
  return companiesFor(n).map(u => ({ type: hard && u.type === 'drifters' ? 'ashbound' : u.type, xp }));
}
function comes(S, p, ev) {
  const G = S.grey, owner = S.prov[p].owner;
  if (G.waiting[p]) return;
  const guest = owner !== 'player' && friendly(S, owner) && guests(S, p).length > 0;
  if (owner !== 'player' && !guest) { fall(S, p, ev); return; }
  const n = assaultSize(S, p), units = assaultUnits(S, n), from = neighbours(p).filter(a => dead(S, a))[0];
  G.assaults[p] = (G.assaults[p] || 0) + 1;
  G.waiting[p] = { n, guest: guest ? owner : null };
  if (!guest) { strike(S, { owner: 'grey', at: p, from, units, name: 'the Grey' }, ev); return; }
  // On somebody else's land the militia are an army like any other for one day, and the ruler's stands beside them.
  const folk = newArmy(S, { owner, at: p, units: garrisonUnits(S, p), name: 'the people of ' + nameOf(p) });
  if (folk) folk.guard = true;
  const a = newArmy(S, { owner: 'grey', at: p, units, name: 'the Grey' });
  a.vanish = true; a.moved = true; a.from = from;
  queueDefence(S, a, p);
  tell(ev, words(SAY.guest, { p: nameOf(p) }), 'bad', 'attack');
}
const dismiss = (S, p) => { S.armies = (S.armies || []).filter(a => !(a.guard && (!p || a.at === p))); };
// an assault nobody can answer any more leaves nothing behind
function sweep(S) {
  const G = S.grey, on_ = p => (S.pendingBattles || []).some(b => b.at === p && (S.armies || []).some(a => a.id === b.attacker && a.owner === 'grey'));
  for (const p of Object.keys(G.waiting)) if (!on_(p)) { delete G.waiting[p]; dismiss(S, p); }
}

on('battleEnd', (S, x, ev) => {
  const w = S.grey && x.foe === 'grey' && S.grey.waiting && S.grey.waiting[x.at];
  if (!w || (x.kind !== 'defence' && x.kind !== 'field')) return;
  delete S.grey.waiting[x.at];
  if (w.guest) dismiss(S, x.at);
  if (x.result === 'won') {
    S.prov[x.at].gloom = resistance(S, x.at) * NORTH.after;
    if (!w.guest) return;
    if (EFFECTS.rel) applyEffect(S, { rel: NORTH.guest, house: w.guest }, {}, ev); else if (S.houses && S.houses[w.guest]) S.houses[w.guest].rel = clamp((S.houses[w.guest].rel || 0) + NORTH.guest, -100, 100);
    say(ev, words(SAY.guestHeld, { p: nameOf(x.at) }), 'good');
  } else if (w.guest) { say(ev, words(SAY.guestLost, { p: nameOf(x.at) }), 'bad'); fall(S, x.at, ev); }
  // the ruler's own province is handed over by the war itself, and the hook below does the rest
});

// ---------------------------------------------------------------------------------------- it falls
export function fall(S, p, ev) { if (!dead(S, p)) conquer(S, p, 'grey', 'grey', ev); }

// Whoever lost it, however: this is what becomes of the place and of its people.
on('conquest', (S, c, ev) => {
  if (c.to !== 'grey' || !S.grey) return;
  const p = c.p, x = S.prov[p], first = !S.grey.falls.length, open_ = neighbours(p).filter(a => !dead(S, a)), each = open_.length ? x.pop * NORTH.flee / open_.length : 0, yours = open_.filter(a => S.prov[a].owner === 'player');
  // there are no walls left to stand before, and what came for the place has no other business in the living lands
  S.armies = (S.armies || []).filter(a => !(a.owner === 'grey' && a.at === p));
  const away = armiesAt(S, p).filter(a => a.owner !== 'grey').map(a => [a, fallBack(S, a, p)]).filter(x => x[0].owner === 'player' && c.from !== 'player');
  for (const a of open_) { S.prov[a].pop = r2(S.prov[a].pop + each); if (S.prov[a].owner === 'player') S.prov[a].unrest = clamp(S.prov[a].unrest + NORTH.crowd, 0, 100); }
  keepNote(S, p, { from: c.from, n: Math.max(1, Math.floor(assaultSize(S, p))) });
  Object.assign(x, { pop: 0, b: {}, build: null, fort: Math.max(0, x.fort - 1), gloom: 0, unrest: 0, wardstone: false, bound: false, bless: false, grey: true });
  if (x.hearth === 'live') x.hearth = 'dark';
  delete S.grey.waiting[p];
  S.grey.falls.push({ p, t: S.t, from: c.from });
  // they were asked to hold it, and there is a book
  if (p === 'lastlight' && c.from === 'player' && S.flags.stand === 'lastlight') raise(S, 'two_hundred', {}, true, ev);
  if (c.from !== 'player') {
    const too = !first && S.grey.falls.some(f => f.p !== p && f.t === S.t && f.from !== 'player');                     // the second in one season: the roads have been spoken of
    news(S, ev, words(first ? SAY.fellFirst : too ? SAY.fellToo : SAY.fell, { p: nameOf(p) }), 'bad', 'fog', first ? SAY.notYours : null);
    chron(S, words(SAY.chronicle, { p: nameOf(p) }), 'omen');
    for (const [a, to] of away) news(S, ev, words(to ? SAY.armyAway : SAY.armyGone, { a: a.name.charAt(0).toUpperCase() + a.name.slice(1), p: nameOf(p), q: to ? nameOf(to) : '' }), to ? 'neutral' : 'bad', 'army');
    if (S.t >= NORTH.swallows && !shutIn(S)) raise(S, 'grey_swallows', { p, h: c.from }, true, ev);
  }
  if (yours.length && each >= 0.05) news(S, ev, words(SAY.crowd, { p: nameOf(p), q: yours.map(nameOf).join(' and ') }), 'warn', 'unrest');
  emit('greyed', S, { p, from: c.from }, ev);
});

const keepNote = (S, p, o) => { (S.grey.lost || (S.grey.lost = {}))[p] = Object.assign({ t: S.t, pop: S.prov[p].pop, b: Object.assign({}, S.prov[p].b) }, o); };

// ---------------------------------------------------------------------------------------- it is given up
// Its people come south before the mist does. Nothing falls: whoever comes for the place finds nobody, and is not one more for it.
const list = a => (a.length < 2 ? a[0] || '' : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);
export function roomFor(S, p) {
  const own = heldIds(S).filter(q => q !== p), near = own.filter(q => neighbours(p).indexOf(q) >= 0);
  const by = (a, b) => (popCap(S, b) - S.prov[b].pop) - (popCap(S, a) - S.prov[a].pop);
  return (near.length ? near : own.sort((a, b) => STEPS[a] - STEPS[b]).slice(0, 2)).sort(by).slice(0, 3);
}
const carts = (S, p) => Math.max(5, Math.round(NORTH.leave.gold * S.prov[p].pop));
function abandonOff(S, p, to) {
  if (typeof p !== 'string' || !S.prov[p] || !mine(S, p)) return 'It is not yours to give up.';
  if (p === SEAT) return 'Cinderfell cannot be given up. There is nowhere behind it.';
  if (mist(S, p) < NORTH.leave.step) return 'The people of ' + nameOf(p) + ' would not leave yet. The mist is not on its road.';
  if (besieged(S, p)) return nameOf(p) + ' is under siege. Its people cannot get out.';
  if (S.res.gold < carts(S, p)) return 'You need ' + (carts(S, p) - S.res.gold) + ' more gold for the carts.';
  if (to !== undefined && (!Array.isArray(to) || !to.length || to.some((q, i) => typeof q !== 'string' || q === p || !S.prov[q] || !mine(S, q) || to.indexOf(q) !== i))) return 'Choose provinces of your own for them.';
  return null;
}
const arrivals = (S, p, to) => { const each = S.prov[p].pop * NORTH.leave.people / to.length; return to.map(q => ({ p: q, n: each, unrest: Math.round(Math.min(NORTH.leave.most, 4 + NORTH.leave.crowd * each / Math.max(1, S.prov[q].pop))) })); };
// for the province sheet: null while there is no question of it
export function leaveInfo(S, p) {
  if (!S.grey || !mine(S, p) || p === SEAT || mist(S, p) < NORTH.leave.step) return null;
  const to = roomFor(S, p), l = arrivals(S, p, to), n = Math.max(1, Math.round(S.prov[p].pop * NORTH.leave.people));
  return {
    label: 'Give up ' + nameOf(p), off: abandonOff(S, p), act: { type: 'abandon', p }, to: l,
    line: 'About ' + n + ',000 people come south to ' + list(to.map(nameOf)) + ', and unrest rises by ' + (l.every(x => x.unrest === l[0].unrest) ? l[0].unrest + (l.length > 1 ? ' in each' : ' there') : list(l.map(x => x.unrest + ' in ' + nameOf(x.p)))) + '. The carts cost ' + carts(S, p) + ' gold. The walls and buildings are lost, and the mist finds nobody. It will not grow by this one.',
  };
}
on('provinceInfo', (S, x) => {
  if (!S.grey || S.prov[x.p].owner === 'grey') return;
  const p = x.p, m = mist(S, p), soon = m > 0 && mine(S, p) && coming(S, p);
  if (m) x.I.mist = { step: m, word: MIST[m].word, text: words(soon ? (p === SEAT ? SAY.soonHall : SAY.soon) : MIST[m].text, { p: nameOf(p) }) + (soon ? ' ' + remedy(S, p) : ''), soon };
  if (soon) x.I.mist.brief = words(p === SEAT ? SAY.soonHall : SAY.soon, { p: nameOf(p) }) + ' ' + /^[^.]*\./.exec(remedy(S, p))[0];           // for the map, where there is little room
  x.I.leave = leaveInfo(S, p);
});
action('abandon', {
  check: (S, a) => abandonOff(S, a.p, a.to),
  run(S, a, ev) {
    const p = a.p, x = S.prov[p], to = a.to || roomFor(S, p), people = Math.max(1, Math.round(x.pop * NORTH.leave.people));
    S.res.gold -= carts(S, p);
    for (const q of arrivals(S, p, to)) { S.prov[q.p].pop = r2(S.prov[q.p].pop + q.n); S.prov[q.p].unrest = clamp(S.prov[q.p].unrest + q.unrest, 0, 100); }
    S.grey.brought = r2((S.grey.brought || 0) + x.pop * NORTH.leave.people);
    keepNote(S, p, { from: 'player', n: assaultSize(S, p), left: true });
    Object.assign(x, { owner: 'grey', how: null, held: 0, pop: 0, b: {}, build: null, fort: 0, gloom: 0, unrest: 0, rage: 0, wardstone: false, bound: false, bless: false, withhold: false, grey: true });
    if (x.hearth === 'live') x.hearth = 'dark';
    if (S.grey.due) delete S.grey.due[p];
    delete S.grey.waiting[p];
    for (const b of armiesAt(S, p)) { if (b.owner === 'player') { b.at = to[0]; b.siege = null; b.moved = true; } else goHome(S, b); }
    S.stats.leftBehind = (S.stats.leftBehind || 0) + 1;
    say(ev, words(SAY.left, { p: nameOf(p), q: list(to.map(nameOf)) }), 'warn'); cue(ev, 'step');
    chron(S, words(SAY.leftChron, { p: nameOf(p) }), 'war');
    prunePending(S);
    emit('abandoned', S, { p, people, to }, ev);
  },
});
