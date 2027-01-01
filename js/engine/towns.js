// Towns won and lost: what the map brings to court. The cards are in events/places.js, their lines in data/places.js.
//
//   town_lost     a province of yours has gone. One a season is told at court, and three in a reign; Harrowdale and Lastlight always are.
//   town_home     one that was lost is yours again (not if you burned it to get it)
//   town_spared, town_held, town_sacked   the bill for a conquest, about three seasons after it. Each face once a reign.
//   town_given    a province that you gave up before the mist came (events/sieges.js)
//
// S.towns = { given: [{ p, t, people }], lost: { province: who has it now }, bills: [{ p, h, from, how, t }], faces: { 'spare quay': 1 }, told: t, next: t,
//             gone: { province: how often it was lost }, won: { province: how often it was taken },
//             last: { province: { by, was, did, how, from, same } }, sworn: oaths about lost towns so far }
//   placeLine() and town_lost ask, and say 'again' only of what was the same
//   last: who took it from you the last time and the time before ('grey' | 'foe'), what you answered to that ('go' | 'shut' | 'swear'),
//   how you took it the last time ('spare' | 'occupy' | 'sack') and from whom, and whether both were as they had been the time before
import { custom, init, on, raise, step } from './core.js';
import { sortOf } from './data/places.js';
import { shutIn } from './data/storylib.js';

const BILL = { spare: 'town_spared', occupy: 'town_held', sack: 'town_sacked' };
const CORE = ['harrowdale', 'lastlight'], RUIN = ['solmere', 'eskhold', 'palefen'];
const TELL = 3;                                      // so many lost towns are mourned at court; after that the news of the season tells it
const WAIT = 3, REST = 2;                            // seasons until the bill comes, and between one bill and the next
const isHouse = (S, h) => !!(S.houses && S.houses[h]);
const book = S => S.towns || (S.towns = { lost: {}, bills: [], faces: {}, told: -9, next: 0 });

init(405, 'towns', S => { book(S); });
const lastOf = (S, p) => { const T = book(S), L = T.last || (T.last = {}); return L[p] || (L[p] = {}); };
// what the ruler answered when the town was lost: nothing that anyone sees
custom('answered', { valid: e => (['go', 'shut', 'swear'].indexOf(e.k) < 0 ? 'answered: k must be go, shut or swear' : null), describe: () => null, apply(S, e, ctx) { if (ctx && ctx.p) lastOf(S, ctx.p).did = e.k; if (e.k === 'swear') { const T = book(S); T.sworn = (T.sworn || 0) + 1; } } });

// Some falls are told elsewhere: on the last night, in the watch book of Lastlight, and where you had burned the valley yourself.
const toldElsewhere = (S, c) => !!(S.grey && S.grey.stage) || (c.to === 'grey' && ((c.p === 'lastlight' && S.flags.stand === 'lastlight') || (c.p === 'harrowdale' && S.flags.stand === 'burned')));

on('conquest', (S, c, ev) => {
  if (S.over || c.p === 'cinderfell') return;
  const T = book(S), h = x => (isHouse(S, x) ? x : null), count = k => { const o = T[k] || (T[k] = {}); o[c.p] = (o[c.p] || 0) + 1; };
  const L = lastOf(S, c.p);
  if (c.from === 'player') { count('gone'); if (L.by) L.was = L.by; L.by = c.to === 'grey' ? 'grey' : 'foe'; } else if (c.to === 'player') { const from = c.from === 'grey' ? 'grey' : 'foe'; count('won'); L.same = L.how === c.how && L.from === from; L.how = c.how; L.from = from; }
  if (c.from === 'player') {
    T.lost[c.p] = c.to;
    T.bills = T.bills.filter(b => b.p !== c.p);
    if (toldElsewhere(S, c) || shutIn(S) || (CORE.indexOf(c.p) < 0 && (T.told === S.t || (T.cards || 0) >= TELL))) return;
    T.told = S.t; T.cards = (T.cards || 0) + 1;
    raise(S, 'town_lost', { p: c.p, h: h(c.to), from: c.to, how: c.how }, true, ev);
  } else if (c.to !== 'player') {
    if (T.lost[c.p]) T.lost[c.p] = c.to;
  } else if (T.lost[c.p]) {
    delete T.lost[c.p];
    S.queue = (S.queue || []).filter(q => q.id !== 'never_came' || !q.ctx || q.ctx.p !== c.p);              // you did come: a vow to do so is not held against you if it is lost once more
    T.homes = (T.homes || 0) + 1;                                                                            // which homecoming this is: no two in a row are told in the same words
    if (c.how !== 'sack') raise(S, 'town_home', { p: c.p, h: h(c.from), from: c.from, how: c.how, nth: T.homes }, false, ev);
  } else if (c.from !== 'grey' && BILL[c.how] && CORE.indexOf(c.p) < 0 && RUIN.indexOf(c.p) < 0) {
    T.bills.push({ p: c.p, h: h(c.from), from: c.from, how: c.how, t: S.t + WAIT });
  }
});

// Given up: its people are here, and nobody lost it for you. It isn't mourned as a lost town, nor feasted when it is won back.
on('abandoned', (S, c, ev) => {
  const T = book(S);
  T.given = (T.given || []).concat([{ p: c.p, t: S.t, people: c.people || 0 }]);
  T.bills = T.bills.filter(b => b.p !== c.p);
  delete T.lost[c.p];
  if (!S.over) raise(S, 'town_given', { p: c.p, people: c.people, to: c.to }, true, ev);
});

// Just before the court is held, so that the day's other business makes room for it. Not on the two days that are full already.
// The Baron has lost twice in the open field, and his own hall still stands: he sends the herald he sends when Tollgate falls.
step(894, 'terms', (S, ev) => {
  const x = S.houses && S.houses.varkald;
  if (x && !S.over && x.status === 'war' && x.beaten >= 2 && x.flags.asks !== undefined && S.prov.irontor.owner === 'varkald') raise(S, 'tollgate_terms', { h: 'varkald', p: 'tollgate' }, true, ev);
});
step(895, 'bills', (S, ev) => {
  const T = book(S);
  if (S.over || S.t < T.next || S.t === 10 || S.t === 11 || S.flags.last_season || (S.grey && S.grey.hostAt && S.t >= S.grey.hostAt - 2)) return;
  const face = b => b.how + ' ' + sortOf(b.p), b = T.bills.filter(x => x.t <= S.t && !T.faces[face(x)] && S.prov[x.p] && S.prov[x.p].owner === 'player')[0];
  T.bills = T.bills.filter(x => x !== b && !T.faces[face(x)] && S.t - x.t < 12);
  if (!b) return;
  T.faces[face(b)] = 1; T.next = S.t + REST;
  raise(S, BILL[b.how], { p: b.p, h: b.h, from: b.from }, false, ev);
});
