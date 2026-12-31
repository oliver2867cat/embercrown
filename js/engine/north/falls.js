// The quick half: something comes out of the mist, and a province stands or falls (systems.md 8.2, 8.3). Step 600.
//
// S.grey.waiting[p] = { n, guest } stands while an assault on p waits for the ruler's answer; guest: the house whose land it is,
// when the ruler's army is only a guest there.
import { step, on, emit, tell, say, chron, raise, clamp, applyEffect, EFFECTS } from '../core.js';
import { PROVINCES, SEAT, neighbours } from '../data/provinces.js';
import { NORTH, MIST, SAY } from '../data/north.js';
import { EIGHT } from '../data/war.js';
import { MIRACLE_NUM } from '../data/miracles.js';
import { friendly, r2 } from '../ledger.js';
import { burnSeason } from '../works.js';
import { armiesAt, conquer, garrisonUnits, newArmy, strike } from '../military.js';
import { fallBack } from '../war/armies.js';
import { queueDefence } from '../war/fight.js';
import { inSeason } from '../war/conquest.js';
import { assaultSize, dead, due, front, gathers, mist, pressure, resistance } from './gloom.js';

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
  const edge = front(S), was = {};
  for (const x of edge) {
    was[x.p] = mist(S, x.p);
    S.prov[x.p].gloom = (S.prov[x.p].gloom || 0) + gathers(S, x.p, x.n, burn);
    if (S.prov[x.p].gloom >= resistance(S, x.p)) comes(S, x.p, ev);
  }
  if (G.frozen > 0) { G.frozen -= 1; if (!G.frozen) G.rebound = MIRACLE_NUM.wardReboundSeasons; } else if (G.rebound > 0) G.rebound -= 1;
  G.pressure = pressure(S);
  weather(S, was, ev);
});

// The two provinces that matter most get a line, and only when something about them has changed or is about to.
function weather(S, was, ev) {
  // warnings are for the season to come, and by then the date may have changed the pace of it
  const list = front(S).filter(x => S.prov[x.p].owner === 'player' && !S.grey.waiting[x.p]).map(x => ({ p: x.p, m: mist(S, x.p), soon: nextSeason(S, x.p) }))
    .filter(x => x.soon || (x.m > (was[x.p] || 0) && x.m > 0 && !(S.t - ((S.grey.told || {})[x.p + x.m]) < 6))).sort((a, b) => b.soon - a.soon || (b.p === SEAT) - (a.p === SEAT) || b.m - a.m);
  for (const x of list.slice(0, 2)) {
    if (x.soon) tell(ev, x.p === SEAT ? SAY.soonHall : words(SAY.soon, { p: nameOf(x.p) }), 'bad', 'fog');
    else { (S.grey.told || (S.grey.told = {}))[x.p + x.m] = S.t; tell(ev, words(MIST[x.m].text, { p: nameOf(x.p) }), x.m >= 3 ? 'warn' : 'neutral', 'fog'); }
  }
}
function nextSeason(S, p) { S.t += 1; const y = due(S, p); S.t -= 1; return y ? 1 : 0; }

// ---------------------------------------------------------------------------------------- it comes
const guests = (S, p) => armiesAt(S, p).filter(a => a.owner === 'player' && !a.siege && a.units.some(u => !(u.ready > S.t)));
function comes(S, p, ev) {
  const G = S.grey, owner = S.prov[p].owner;
  if (G.waiting[p]) return;
  const guest = owner !== 'player' && friendly(S, owner) && guests(S, p).length > 0;
  if (owner !== 'player' && !guest) { fall(S, p, ev); return; }
  const n = assaultSize(S, p), units = companiesFor(n).map(u => u.type), from = neighbours(p).filter(a => dead(S, a))[0];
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
  for (const a of armiesAt(S, p)) if (a.owner !== 'grey') fallBack(S, a, p);
  for (const a of open_) { S.prov[a].pop = r2(S.prov[a].pop + each); if (S.prov[a].owner === 'player') S.prov[a].unrest = clamp(S.prov[a].unrest + NORTH.crowd, 0, 100); }
  Object.assign(x, { pop: 0, b: {}, build: null, fort: Math.max(0, x.fort - 1), gloom: 0, unrest: 0, wardstone: false, bound: false, bless: false, grey: true });
  if (x.hearth === 'live') x.hearth = 'dark';
  delete S.grey.waiting[p];
  S.grey.falls.push({ p, t: S.t, from: c.from });
  // they were asked to hold it, and there is a book
  if (p === 'lastlight' && c.from === 'player' && S.flags.stand === 'lastlight') raise(S, 'two_hundred', {}, true, ev);
  if (c.from !== 'player') {
    news(S, ev, words(first ? SAY.fellFirst : SAY.fell, { p: nameOf(p) }), 'bad', 'fog');
    chron(S, words(SAY.chronicle, { p: nameOf(p) }), 'omen');
    if (S.t >= NORTH.swallows) raise(S, 'grey_swallows', { p, h: c.from }, true, ev);
  }
  if (yours.length && each >= 0.05) news(S, ev, words(SAY.crowd, { p: nameOf(p), q: yours.map(nameOf).join(' and ') }), 'warn', 'unrest');
  emit('greyed', S, { p, from: c.from }, ev);
});
