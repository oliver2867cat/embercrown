// A neighbour wants what is yours. The one who is strongest or greediest picks a province that is rich and badly guarded, brings an
// army to the border, and comes for it a season later; or, if that is more than it dares, sends riders to rob it. The player sees it
// a season ahead (dangers(), the report, the map), and what he does about it counts: a wall, spears, a gift, a pact, a tribute.
// Whoever holds much land is feared, and then two may come together. Never in the last act.
//
// S.houses[h].flags.eye = { p, at, kind: 'war' | 'raid', a /* the army that comes, null for a raid */, t /* since when it can be seen, null while
//   the army is still on its way */, d, fort /* what guarded the place then */, since, with? /* the house that stands with them */ }
// S.doings.threat: the last season in which a house was a danger to you      eyed: which house it was      raid: { h, p } riders on the way
import { on, say, tell, clamp, seasonOf } from './core.js';
import { chance } from './rng.js';
import { PROVINCES, SEAT } from './data/provinces.js';
import { POWER, HOUSE_NUM as N, EYE, SAY } from './data/powers.js';
import { difficulty } from './data/difficulty.js';
import { friendly, garrisonMV, heldIds, lvl, status } from './ledger.js';
import { armiesOf, armyMV, foesAt, muster, mv, newArmy } from './war/armies.js';
import { strike } from './war/others.js';
import { DECISIONS } from './events.js';
import { addRel, atFront, living, seen, setStatus, sore, words } from './houses.js';
import { canReach, defenceAt, guardOf, stagesFor, walk } from './ai-war.js';

const lastAct = S => (S.flags.act || 1) >= 3;
const gapOf = S => EYE.gap[(S.opts && S.opts.difficulty)] || EYE.gap.standard;
// walls that are going up count for those who look at them from outside
const wallsAt = (S, p) => S.prov[p].fort + (S.prov[p].build && S.prov[p].build.fort ? 1 : 0);
const seenFrom = (S, p) => { const w = wallsAt(S, p), pr = S.prov[p]; return defenceAt(S, p) + (w > pr.fort ? garrisonMV(S, p, Object.assign({}, pr, { fort: w })) - garrisonMV(S, p) : 0); };
export const largeRealm = S => heldIds(S).length >= EYE.fear;

// A word given, a tribute paid, a wedding: nobody marches past those. Neither does somebody who has come to like you.
export function bought(S, h) {
  const x = S.houses[h], w = x.flags.word;
  if (friendly(S, h) || x.status === 'truce' || x.wed) return 'pact';
  if (x.dues > S.t || (x.tributeUntil || 0) > S.t) return 'else';
  if (w !== undefined && S.t - w < N.word) return 'pact';
  if (h === 'varkald' && S.flags.baron_paid && S.seenEv && S.t - (S.seenEv.toll_closed || 0) < EYE.paid) return 'else';
  return x.rel >= EYE.rel ? 'gift' : null;
}
// What you have done for them since they were seen sends them home: a gift, or a kindness at court (effect 'rel' in diplomacy.js).
export function thanked(S, h, e) {
  const x = S.houses[h], k = x.flags.kind;
  return x.giftT !== null && x.giftT >= e.t && x.rel > EYE.gift ? 'gift' : k !== undefined && k >= e.t ? 'kind' : null;
}
// For a year after such a kindness nobody of theirs begins anything; nor for a while after they have let a war drop (weary(), ai.js).
export const fond = (S, h) => { const k = S.houses[h].flags.kind; return k !== undefined && S.t - k < EYE.kind.for; };
export const rests = (S, h) => { const f = S.houses[h].flags.faded; return f !== undefined && S.t - f < N.rest; };
// The story has the first word with the Baron.
const storyFirst = (S, h) => h === 'varkald' && !!DECISIONS.toll_closed && S.t < 8 && S.seenEv && S.seenEv.toll_closed === undefined;

// what they could bring to p: { a, at, need, my } for an army, or { at, need, my } for riders; null if it would be folly
export function chanceAt(S, h, p, kind, id) {
  const st = stagesFor(S, h, p), d = seenFrom(S, p);
  if (!st.length || !(PROVINCES[p] && S.prov[p].owner === 'player')) return null;
  if (kind === 'raid' && lvl(S.prov[p], 'watchtower') > 2) return null;
  if (kind === 'raid') { const u = riders(S, h), my = mv(u); return u.length && my >= EYE.need.raid * d ? { at: st[0], my, d } : null; }
  const guard = guardOf(S, h), l = armiesOf(S, h).filter(a => (id ? a.id === id : a !== guard) && !a.vanish && !a.aid && !a.siege && canReach(S, h, a.at, st)).sort((x, y) => armyMV(S, y) - armyMV(S, x)), a = l[0];
  if (!a) return null;
  const my = armyMV(S, a), need = (wallsAt(S, p) ? EYE.need.wall : EYE.need.field) * d;
  return my >= need ? { a: a.id, at: st.indexOf(a.at) >= 0 ? a.at : st.slice().sort((x, y) => garrisonMV(S, x) - garrisonMV(S, y))[0], my, d } : null;
}
// the companies that ride out to rob: the quickest and lightest they have
export function riders(S, h) {
  const all = armiesOf(S, h).filter(a => !a.vanish && !a.aid && !a.siege).reduce((l, a) => l.concat(a.units), []).filter(u => u.type !== 'siege' && u.type !== 'knights');
  return all.slice(0, clamp(Math.round(EYE.raid.share * all.length), EYE.raid.least, EYE.raid.most));
}
export const worthOf = (S, p) => S.prov[p].pop + 3 * Object.keys(S.prov[p].b).reduce((n, b) => n + S.prov[p].b[b], 0);

// Everything somebody could want of yours today, best first: [{ h, p, kind, a, at, d, n }]
export function wishes(S, more) {
  const out = [], young = S.t + 2 < EYE.safe && !(S.opts && S.opts.difficulty === 'iron');
  for (const h of living(S)) {
    const P = POWER[h], x = S.houses[h];
    if (P.from === null || S.t + 1 < P.from || x.status !== 'peace' || x.flags.eye || x.flags.demand || bought(S, h) || fond(S, h) || rests(S, h) || storyFirst(S, h) || (x.wars.length && !atFront(S, h) && x.exhaustion >= 20) || (more && !more(h))) continue;
    for (const p of heldIds(S)) {
      if (p === SEAT && (young || heldIds(S).length > 1 && h !== 'varkald' && !largeRealm(S))) continue;       // the crown itself is a prize only when it stands for half the land
      // They rob a small realm before they think of keeping any of it.
      const first = heldIds(S).length <= EYE.small && x.flags.raided === undefined && S.t < EYE.patient && !sore(S, h) && h !== 'varkald' && p !== SEAT;
      for (const kind of P.raids ? ['raid'] : first ? ['raid', 'war'] : ['war', 'raid']) {
        const c = chanceAt(S, h, p, kind);
        if (!c) continue;
        const temper = (P.aggr + P.greed) / 120 * (1 - x.rel / 100) * (sore(S, h) ? 1.5 : 1) * (S.doings.eyed === h ? 0.55 : 1) * (PROVINCES[p].owner === h || S.prov[p].was === h ? 1.6 : 1);
        out.push({ h, p, kind, a: c.a || null, at: c.at, d: c.d, n: temper * worthOf(S, p) / (20 + c.d) * (kind === 'raid' ? 0.5 : 1) * Math.min(1.6, c.my / Math.max(1, c.d)) });
        break;
      }
    }
  }
  return out.sort((u, v) => v.n - u.n);
}
const cast = (S, w, more) => { S.houses[w.h].flags.eye = Object.assign({ p: w.p, at: w.at, kind: w.kind, a: w.a, t: null, d: w.d, fort: wallsAt(S, w.p), since: S.t }, more || {}); };

// Is a house a danger to you today? Then nobody else begins anything.
function troubled(S) {
  for (const h of living(S)) { const x = S.houses[h], F = x.flags; if (F.eye || (F.demand && F.demand.ans !== 'pay') || (x.status === 'war' && F.asks === undefined && F.aim)) return true; }
  return (S.armies || []).some(a => a.owner !== 'player' && a.owner !== 'grey' && !a.aid && a.siege && S.prov[a.siege.p].owner === 'player') || (S.pendingBattles || []).some(b => S.prov[b.at].owner === 'player');
}

// ---------------------------------------------------------------------------------------- once a season
// Those who have been looking make up their minds. Before the marches of the season (ai.js), so that whoever comes, comes now.
export function decide(S, ev) {
  for (const h of living(S)) {
    const F = S.houses[h].flags, e = F.eye;
    if (!e) continue;
    if (S.houses[h].status === 'war') { delete F.eye; if (!F.aim && e.a && e.t !== null) F.aim = { p: e.p, t: e.t, at: e.at }; continue; }
    if (lastAct(S) || S.prov[e.p].owner !== 'player') { delete F.eye; continue; }
    if (e.t === null || e.t >= S.t || seasonOf(S.t) === 3) { if (e.t === null || !bought(S, h)) continue; }      // the armies do not move in the snow
    const c = chanceAt(S, h, e.p, e.kind, e.a), deal = bought(S, h);
    const off = deal || thanked(S, h, e) || (c ? null : wallsAt(S, e.p) > e.fort ? 'wall' : seenFrom(S, e.p) > e.d ? 'men' : 'else');
    delete F.eye;
    if (off) { S.doings.threat = S.t - 1; tell(ev, words(S, h, e.kind === 'raid' ? SAY.offRaid[off] || SAY.offRaid.else : SAY.off[off], { p: e.p }), 'good', 'peace'); seen(S); continue; }
    if (e.kind === 'raid') { ride(S, h, e, ev); continue; }
    setStatus(S, h, 'war', { by: h, cause: 'eye', why: PROVINCES[e.p].owner === h || S.prov[e.p].was === h ? SAY.why.back : SAY.why.eye, more: { p: e.p } }, ev);
    if (largeRealm(S)) { delete F.small; delete F.party; } else { F.small = true; F.party = e.a; }       // a war for one province, not for your crown: only those who were sent for it
    F.aim = { p: e.p, t: Math.min(e.t, S.t - 1), at: e.at };
  }
}
function ride(S, h, e, ev) {
  const units = riders(S, h).map(u => ({ type: u.type, men: u.men, xp: u.xp }));
  S.houses[h].flags.raided = e.p; addRel(S, h, EYE.raid.rel); seen(S);
  if (strike(S, { owner: h, at: e.p, units, from: e.at, name: words(S, h, 'riders from {h}'), cmd: 'c0', kind: 'raid' }, ev)) S.doings.raid = { h, p: e.p };
}
// what a raid carries off, or does not
on('battleEnd', (S, b, ev) => {
  const r = S.doings && S.doings.raid;
  if (!r || b.foe !== r.h || b.at !== r.p) return;
  delete S.doings.raid;
  if (b.result === 'won') { S.houses[r.h].power = Math.max(1, S.houses[r.h].power - 1); muster(S, r.h); say(ev || [], words(S, r.h, SAY.robbedNot, { p: r.p }), 'good'); return; }
  const gold = Math.min(S.res.gold, EYE.raid.gold + heldIds(S).length * 5), grain = Math.min(S.res.grain, EYE.raid.grain);
  S.res.gold -= gold; S.res.grain -= grain;
  say(ev || [], words(S, r.h, SAY.robbedYou, { p: r.p, n: gold || 'no', grain: grain || 'no' }), 'bad');
});

// Last: somebody who has his eye on something comes a step nearer, and if the realm has been left in peace for long enough, somebody begins.
export function look(S, ev) {
  const D = S.doings;
  if (D.threat === undefined) D.threat = 0;
  for (const h of living(S)) {
    const e = S.houses[h].flags.eye;
    if (!e || e.t !== null) continue;
    if (fond(S, h)) { delete S.houses[h].flags.eye; continue; }      // nobody has seen them yet, and nobody will
    const a = e.a && armiesOf(S, h).filter(x => x.id === e.a)[0];
    if (e.kind === 'war' && !a) { delete S.houses[h].flags.eye; continue; }
    if (a && a.at !== e.at) { walk(S, h, a, [e.at], ev); if (a.at !== e.at && S.t - e.since < 4) continue; if (a.at !== e.at) { delete S.houses[h].flags.eye; continue; } }
    show(S, h, e);
  }
  if (troubled(S)) { D.threat = S.t + 1; return; }
  if (lastAct(S) || seasonOf(S.t) === 2) return;           // nobody begins anything at the edge of winter
  const [soon, late] = gapOf(S), quiet = S.t + 1 - D.threat - (largeRealm(S) ? -1 : 0);
  if (quiet < soon || (quiet < late && !chance(S, EYE.chance))) return;
  const w = wishes(S)[0];
  if (!w) return;
  cast(S, w); D.eyed = w.h; D.threat = S.t + 1;
  const e = S.houses[w.h].flags.eye, a = w.a && armiesOf(S, w.h).filter(x => x.id === w.a)[0];
  if (a) party(S, w.h, e, a);
  if (a && a.at !== e.at) walk(S, w.h, a, [e.at], ev);
  if (!a || a.at === e.at) show(S, w.h, e);
  if (w.kind !== 'war' || !largeRealm(S) || !chance(S, EYE.together)) return;
  const o = wishes(S, h => h !== w.h && S.houses[w.h].wars.indexOf(h) < 0).filter(q => q.kind === 'war')[0];
  if (!o) return;
  cast(S, o, { with: w.h }); e.with = o.h;
  const b = armiesOf(S, o.h).filter(x => x.id === o.a)[0], f = S.houses[o.h].flags.eye;
  if (b.at !== f.at) walk(S, o.h, b, [f.at], ev);
  if (b.at === f.at) show(S, o.h, f);
  tell(ev, words(S, w.h, SAY.together, { x: o.h }), 'bad', 'attack');
}
// Nobody empties his own hall for one province. They send what they think it takes, and those who have a score to settle send more.
function party(S, h, e, a) {
  if (largeRealm(S)) return;
  const yours = Math.max(0, ...armiesOf(S, 'player').map(b => armyMV(S, b))), want = Math.max(EYE.party.least, EYE.party[sore(S, h) || heldIds(S).length > EYE.small ? 'more' : 'bring'] * (e.d + yours / 2));
  const go = [], stay = []; let n = 0;
  for (const u of a.units) if (n < want) { go.push(u); n = mv(go); } else stay.push(u);
  if (!stay.length) return;
  a.units = go;
  const b = newArmy(S, { owner: h, at: a.at, units: stay.map(u => u.type) });
  if (b) b.units = stay;
}
// A war over a tribute that was refused, or an old score: no eye was cast first, but they still send only those they think it takes.
export function sendParty(S, h, p) {
  const guard = guardOf(S, h), a = armiesOf(S, h).filter(b => b !== guard && !b.vanish && !b.aid && !b.siege).sort((x, y) => armyMV(S, y) - armyMV(S, x))[0], F = S.houses[h].flags;
  if (!a || !p || largeRealm(S) || h === 'varkald') return;
  party(S, h, { d: seenFrom(S, p) }, a); F.small = true; F.party = a.id;
}
const show = (S, h, e) => { e.t = S.t; S.doings.threat = S.t + 1; seen(S); };
export const onRoad = (S, h) => { const e = S.houses[h].flags.eye; return e && e.a ? e.a : null; };
