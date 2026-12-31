// How a house that is at war moves its host, and what becomes of the companies an ally lends you. Marches, sieges and battles
// themselves are military.js's: this only decides who goes where. Nobody strikes without having stood at the border for a
// season first, which the report says and the map shows; nobody marches in winter; and nobody storms Cinderfell out of the
// blue: the hall is besieged, so that there is always time to answer.
import { seasonOf, clamp } from './core.js';
import { SEAT, neighbours } from './data/provinces.js';
import { HOUSE } from './data/houses.js';
import { HOUSE_NUM as N, FRONT, SAY } from './data/powers.js';
import { garrisonMV, heldIds, friendly, status } from './ledger.js';
import { markLoss } from './estates.js';
import { DECISIONS } from './events.js';
import { armiesAt, armiesOf, armyMV, foesAt, goHome, homeOf, newArmy, open, postsOf, siegeLength, sweepEmpty } from './war/armies.js';
import { march } from './war/others.js';
import { announce, atFront, beginFeud, endFeud, landsOf, living, seen, setStatus, words } from './houses.js';

const own = (S, h, p) => S.prov[p].owner === h;
const armies = (S, h) => armiesOf(S, h).filter(a => !a.vanish && !a.aid);
export const stagesFor = (S, h, p) => neighbours(p).filter(q => own(S, h, q));

// the next step from a.at towards any of the goals, over the house's own land; null when it is there or cannot get there
function nextStep(S, h, from, goals) {
  if (!goals.length || goals.indexOf(from) >= 0) return null;
  const back = { [from]: from }, q = [from];
  while (q.length) {
    const p = q.shift();
    for (const n of neighbours(p)) {
      if (back[n] || !own(S, h, n)) continue;
      back[n] = p;
      if (goals.indexOf(n) >= 0) { let at = n; while (back[at] !== from) at = back[at]; return at; }
      q.push(n);
    }
  }
  return null;
}
const canReach = (S, h, from, goals) => goals.indexOf(from) >= 0 || !!nextStep(S, h, from, goals);
function walk(S, h, a, goals, ev) { const n = nextStep(S, h, a.at, goals); if (n && !foesAt(S, h, n).length) march(S, a.id, n, ev); }
const homeward = (S, h, a, ev) => { if (a.siege || !open(S, h, a.at)) { goHome(S, a); a.moved = true; } else { const home = homeOf(S, h); if (home) walk(S, h, a, [home], ev); } };

// A house at peace walks its armies back to the border it watches.
export function toPosts(S, h, ev) {
  const post = postsOf(S, h);
  for (const a of armies(S, h)) if (post[a.id] && a.at !== post[a.id] && !a.moved && !a.siege) { if (open(S, h, a.at)) walk(S, h, a, [post[a.id]], ev); else goHome(S, a); }
}
// what stands in the way at p
const defenceAt = (S, p) => garrisonMV(S, p) + armiesAt(S, p).filter(a => a.owner === 'player' || friendly(S, a.owner)).reduce((n, a) => n + armyMV(S, a), 0);
// The story fights the Baron too. While its raid is still to come he waits for it.
const storyFirst = (S, h) => h === 'varkald' && !!DECISIONS.varkald_raid && !!S.seenEv && S.seenEv.varkald_raid === undefined && S.t + 1 >= 6 && S.t + 1 <= 11 && S.prov.harrowdale.owner === 'player';
// His first coming is his whole host before your gate, whatever the odds: that is the kind of man he is.
const comesAnyway = (S, h) => h === 'varkald' && !S.houses.varkald.flags.came && S.prov.tollgate.owner === 'varkald';

function targetOf(S, h, a) {
  const x = S.houses[h], my = armyMV(S, a), any = comesAnyway(S, h), l = [];
  for (const p of heldIds(S)) {
    const st = stagesFor(S, h, p);
    if (!st.length || !canReach(S, h, a.at, st)) continue;
    const d = defenceAt(S, p), wall = S.prov[p].fort > 0;
    if (any ? p !== SEAT : !(my >= N.attack * d || (wall && my >= N.besiege * d))) continue;
    l.push({ p, d: d + (p === SEAT ? 1000 : 0) - (x.flags.aim && x.flags.aim.p === p ? 500 : 0) });
  }
  return l.length ? l.sort((u, v) => u.d - v.d)[0].p : null;
}
// your army stands on their land, or at their gate: they come out if it is not hopeless
function relieve(S, h, a, ev) {
  for (const p of [a.at].concat(neighbours(a.at))) {
    if (!own(S, h, p)) continue;
    const them = foesAt(S, h, p).filter(b => b.owner === 'player');
    if (them.length && armyMV(S, a) * 1.15 >= N.relieve * them.reduce((n, b) => n + armyMV(S, b), 0) && march(S, a.id, p, ev)) return true;
  }
  return false;
}
// The first time the Baron has Cinderfell at his mercy he takes what he came for, which is money, and goes home (decisions.md 3.4).
function plunder(S, ev) {
  const x = S.houses.varkald, n = Math.min(S.res.gold, N.plunder), v = S.prov.harrowdale;
  S.res.gold -= n;
  if (S.books && S.books.gold && n) S.books.gold.lines.push({ k: 'plunder', label: 'Taken by the Boar\'s Host', n: -n });
  if (v.owner === 'player') v.unrest = clamp(v.unrest + N.plunderUnrest, 0, 100);
  x.flags.fed = S.t;
  markLoss(S);
  setStatus(S, 'varkald', 'truce', { until: S.t + 1 + N.truce, text: words(S, 'varkald', SAY.fed, { n: n || 'no' }), tone: 'bad' }, ev);
}

export function conduct(S, h, ev) {
  const x = S.houses[h], F = x.flags, winter = seasonOf(S.t) === 3, all = armies(S, h);
  if (!all.length) return;
  const lead = a => a.cmd === 'leader', weakest = all.slice().sort((a, b) => lead(a) - lead(b) || armyMV(S, a) - armyMV(S, b))[0];
  const guard = atFront(S, h) ? all.filter(lead)[0] || all[0] : all.length > 1 ? weakest : null;
  let free = [];
  for (const a of all) {
    if (S.houses[h].status !== 'war') return;
    if (a.siege && S.prov[a.siege.p].owner === 'player') {
      const p = a.siege.p;
      if (h === 'varkald' && p === SEAT && !F.fed && a.siege.since !== S.t && a.siege.turns + 1 >= siegeLength(S, p, h)) { plunder(S, ev); return; }
      if (F.asks === undefined && armyMV(S, a) >= 0.5 * garrisonMV(S, p)) continue;
      announce(S, ev, words(S, h, SAY.home, { p }), 'good', 'fort'); delete F.aim;
      homeward(S, h, a, ev);
      continue;
    }
    if (!winter && a !== guard && relieve(S, h, a, ev)) continue;
    if (!winter && a === guard && !atFront(S, h) && relieve(S, h, a, ev)) continue;
    if (a !== guard) free.push(a);
  }
  if (guard && !guard.moved && !guard.siege && !atFront(S, h)) homeward(S, h, guard, ev);
  if (F.asks !== undefined) { for (const a of free) homeward(S, h, a, ev); return; }
  let struck = false;
  free = free.sort((a, b) => armyMV(S, b) - armyMV(S, a));
  for (const a of free) {
    const p = targetOf(S, h, a);
    if (!p) { if (a === free[0]) delete F.aim; homeward(S, h, a, ev); continue; }
    const st = stagesFor(S, h, p), known = F.aim && F.aim.p === p;
    if (st.indexOf(a.at) >= 0 && known && F.aim.t < S.t) {
      if (winter || struck || storyFirst(S, h)) continue;
      const first = comesAnyway(S, h), wall = S.prov[p].fort > 0, d = defenceAt(S, p);
      if (h === 'varkald' && p === SEAT && first) { F.came = S.t; announce(S, ev, words(S, h, S.flags.ulric_dead ? SAY.comesHeir : SAY.comes, { p }), 'bad', 'attack', 'war'); }
      struck = !!march(S, a.id, p, ev, wall && (p === SEAT || armyMV(S, a) < N.attack * d) ? 'siege' : undefined);
      if (struck) { delete F.aim; seen(S); }
      continue;
    }
    if (st.indexOf(a.at) < 0) walk(S, h, a, st, ev);
    if (st.indexOf(a.at) >= 0 && (!known || F.aim.at !== a.at) && !struck) {
      F.aim = { p, t: S.t, at: a.at };
      announce(S, ev, words(S, h, SAY.gather, { p, at: a.at }), 'warn', 'attack'); seen(S);
    }
  }
}

// ---------------------------------------------------------------------------------------- the southern front
// The leader's army stands at the march the two of them quarrel over. It fights only by the front's own dice (ai.js).
export function manFront(S, ev) {
  for (const [h, o] of [['dravane', 'sarn'], ['sarn', 'dravane']]) {
    const a = armies(S, h).filter(b => b.cmd === 'leader')[0] || armies(S, h)[0];
    if (!a || a.moved || a.siege || !own(S, h, a.at)) continue;
    const line = landsOf(S, h).filter(p => neighbours(p).some(q => own(S, o, q))), goal = line.filter(p => FRONT.lands.indexOf(p) >= 0);
    walk(S, h, a, goal.length ? goal : line, ev);
  }
}

// ---------------------------------------------------------------------------------------- friends in the field
const camp = S => {
  const l = armiesOf(S, 'player').filter(a => S.prov[a.at].owner === 'player').sort((a, b) => armyMV(S, b) - armyMV(S, a))[0];
  return l ? l.at : S.prov[SEAT].owner === 'player' ? SEAT : heldIds(S)[0] || null;
};
// An ally or a vassal answers your call: three of its companies come and stand with your army, and it harries the enemy at home.
export function sendAid(S, h, foe) {
  const x = S.houses[h], units = [], l = armies(S, h).sort((a, b) => b.units.length - a.units.length);
  x.flags.called = foe;
  beginFeud(S, h, foe);
  while (units.length < N.aid) {
    const a = l.filter(b => b.units.length > 1)[0];
    if (!a) break;
    units.push(a.units.pop());
  }
  const at = camp(S);
  if (!at || !units.length) { if (units.length && l[0]) l[0].units = l[0].units.concat(units); return null; }
  const a = newArmy(S, { owner: h, at, units, name: 'the ' + HOUSE[h].short + ' company', cmd: 'c1' });
  a.aid = foe; a.moved = true;
  sweepEmpty(S);
  return a;
}
export function friends(S, ev) {
  for (const h of living(S)) {
    const x = S.houses[h], foe = x.flags.called, on = foe && friendly(S, h) && status(S, foe) === 'war';
    if (foe && !on) { endFeud(S, h, foe); delete x.flags.called; }
    if (on) { const y = S.houses[foe]; y.exhaustion += N.exhWar; if (S.t % 2) y.power = Math.max(1, y.power - 1); }
    for (const a of armiesOf(S, h).filter(b => b.aid)) {
      if (on) { const at = camp(S); if (at) a.at = at; continue; }
      delete a.aid; a.siege = null;
      const home = homeOf(S, h);
      if (home) a.at = home;
      announce(S, ev, words(S, h, SAY.aidHome), 'neutral', 'army');
    }
  }
}
