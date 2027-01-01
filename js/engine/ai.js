// What the powers do of their own accord, once a season (step 500; systems.md 9.2 to 9.4 and 9.6). In this order:
// promises run out; opinions, weariness and hosts move; tribute is paid; wars between others; demands in winter and what
// comes of them in spring; the houses at war with you march; and if nobody has done anything for a while, somebody does.
//
// The calendar (data/powers.js `from`): the Baron alone for the first two years, by way of the story's cards; from the third
// year he may ask again, from the fourth the other great houses may. A demand is always made a season before a war, only one
// at a time, and seldom while you are at war already.
//
// The card house_demand { h, n }: n is the gold a season. Its answer is read here by the option's id: `pay` makes you pay for
// eight seasons, anything else is a refusal. What else it costs (the Lords, say) is for the card. The card reavers { p }
// settles the raid itself; if it cannot come, the raiders simply take what the rulebook says.
import { step, on, raise, seasonOf, tell, clamp, custom } from './core.js';
import { pick, chance, weighted } from './rng.js';
import { PROVINCES, neighbours } from './data/provinces.js';
import { PATRON_OF } from './data/ids.js';
import { standsIn } from './data/houses.js';
import { POWER, HOUSE_NUM as N, EYE, FRONT, SAY, sayAs } from './data/powers.js';
import { DOINGS, TODO } from './data/doings.js';
import { shutIn as besieged } from './data/storylib.js';
import { atWar, friendly, garrisonMV, heldIds, lvl, matCap, mine, status, lastEvening } from './ledger.js';
import { armiesAt, count, fieldMV, foesAt, homeOf, muster } from './war/armies.js';
import { conquer } from './war/conquest.js';
import { addRel, beginFeud, endFeud, houseMV, hostTarget, landsOf, living, restOf, seen, setStatus, touches, words } from './houses.js';
import { conduct, friends, manFront, toPosts } from './ai-war.js';
import { decide, fond, look, rests, sendParty } from './ai-eye.js';

const line = (S, ev, h, text, more, tone, icon) => { tell(ev, words(S, h, text, more), tone || 'neutral', icon || h); };

step(500, 'powers', (S, ev) => {
  if (S.over || !S.houses || !S.armies) return;
  promises(S, ev);
  for (const h of living(S)) seasonOfHouse(S, h);
  tribute(S, ev);
  others(S, ev);
  const s = seasonOf(S.t);
  if (s === 0) spring(S, ev);
  decide(S, ev);
  for (const h of living(S)) if (status(S, h) === 'war') { weary(S, h, ev); if (status(S, h) === 'war') conduct(S, h, ev); }
  for (const h of living(S)) if (status(S, h) !== 'war' && !S.houses[h].wars.length) toPosts(S, h, ev);
  friends(S, ev);
  if (S.doings.front) manFront(S, ev);
  if (s === 3) winter(S, ev);
  if (s === 1) boatsSeen(S, ev);
  if (s === 2) reavers(S, ev);
  for (const h of living(S)) raiseMen(S, h);
  look(S, ev);
});
// after the mist and the marches of the season: nobody is told of a house that has just lost its last land
step(710, 'doings', (S, ev) => { if (!S.over && S.houses && S.armies) somethingHappens(S, ev); });

// ---------------------------------------------------------------------------------------- promises, moods, hosts
function promises(S, ev) {
  for (const h of living(S)) {
    const x = S.houses[h], w = x.flags.wish;
    if (w && w.until <= S.t + 1) delete x.flags.wish;
    if (x.until === null || x.until === undefined || (x.status !== 'truce' && x.status !== 'pact')) continue;
    if (x.until <= S.t + 1) { const was = x.status; setStatus(S, h, 'peace', { text: words(S, h, SAY.lapse[was]), tone: 'warn' }, ev); } else if (x.until === S.t + 2 && !lastEvening(Object.assign({}, S, { t: S.t + 1 }))) line(S, ev, h, SAY.soon[x.status], null, 'warn');
  }
}
// Nobody new comes in through a ring of enemies: a house whose hall is besieged has the men it has.
const shutIn = (S, h) => { const home = homeOf(S, h); return !!home && foesAt(S, h, home).length > 0; };
const raiseMen = (S, h) => { if (!shutIn(S, h) || count(S, h) > S.houses[h].power) muster(S, h); };
function seasonOfHouse(S, h) {
  const x = S.houses[h], rest = restOf(S, h), target = hostTarget(S, h), fights = x.status === 'war' || x.wars.length > 0;
  x.rel += Math.sign(rest - x.rel);
  x.exhaustion = Math.max(0, x.exhaustion + (fights ? N.exhWar : -N.exhPeace));
  if (x.power < target && !shutIn(S, h)) x.power = Math.min(target, x.power + POWER[h].back); else if (x.power > target + 2) x.power -= 1;
  raiseMen(S, h);
}
function tribute(S, ev) {
  for (const h of living(S)) {
    const x = S.houses[h];
    if (x.tributeUntil && x.tributeUntil === S.t + 1 && x.status !== 'vassal') line(S, ev, h, SAY.tributeEnds);
    if (!(x.dues > S.t)) continue;
    // the clerks have paid it already with the rest of the season's books (reckon(), step 200), or could not
    const n = x.duesN || 0, books = S.books && S.books.gold && S.books.gold.lines;
    if (books ? !books.some(l => l.k === 'dues' && l.h === h) && n : S.res.gold < n) { x.dues = 0; addRel(S, h, N.refused); x.flags.broken = S.t; line(S, ev, h, lastAct(S) ? SAY.duesLast : SAY.dues, null, 'bad', 'gold'); continue; }
    if (!books) S.res.gold -= n;
    if (x.dues === S.t + 1) line(S, ev, h, SAY.duesEnd, null, 'neutral', 'gold');
  }
}

// ---------------------------------------------------------------------------------------- wars between others
function others(S, ev) {
  for (const h of living(S)) {
    const x = S.houses[h], f = x.flags.feud;
    if (!f || f.until > S.t + 1) continue;
    delete x.flags.feud;
    if (S.houses[f.with].flags.called !== h && x.flags.called !== f.with) endFeud(S, h, f.with);
    for (const y of [x, S.houses[f.with]]) y.power = Math.max(1, y.power - 1);
    line(S, ev, h, SAY.feudEnds, { x: f.with }); seen(S);
  }
  const D = S.doings, there = h => S.houses[h].alive !== false && status(S, h) !== 'vassal';
  if (!D.front) {
    if (S.t + 1 !== FRONT.from || !there('dravane') || !there('sarn') || !touches(S, 'dravane', 'sarn')) return;
    D.front = { since: S.t + 1 };
    for (const h of ['dravane', 'sarn']) { const f = S.houses[h].flags.feud; if (f) { endFeud(S, h, f.with); delete S.houses[h].flags.feud; } S.houses[h].exhaustion = Math.min(S.houses[h].exhaustion, 6); }
    beginFeud(S, 'dravane', 'sarn');
    line(S, ev, 'dravane', SAY.frontBegins, null, 'warn', 'attack'); seen(S);
    return;
  }
  const a = S.houses.dravane, b = S.houses.sarn;
  if (S.t + 1 >= D.front.since + FRONT.last || !there('dravane') || !there('sarn') || !touches(S, 'dravane', 'sarn') || a.exhaustion >= FRONT.tired || b.exhaustion >= FRONT.tired) {
    D.front = null; endFeud(S, 'dravane', 'sarn');
    line(S, ev, 'dravane', SAY.frontEnds, null, 'neutral', 'attack'); seen(S);
    return;
  }
  const might = h => S.houses[h].power * (S.flags.sided === h ? FRONT.sided : 1), up = might('dravane') >= might('sarn') ? 'dravane' : 'sarn', low = up === 'dravane' ? 'sarn' : 'dravane';
  if (S.t % 2 === 0) for (const x of [a, b]) x.power = Math.max(1, x.power - 1);
  const won = chance(S, clamp(FRONT.base * might(up) / Math.max(1, might(low)), FRONT.low, FRONT.high)), p = FRONT.lands.filter(q => S.prov[q].owner === low && neighbours(q).some(n => S.prov[n].owner === up))[0];
  if (won && p && landsOf(S, low).length > 1) { conquer(S, p, up, 'field', ev); seen(S); } else if ((S.t + 1 - D.front.since) % 3 === 2) { line(S, ev, 'dravane', SAY.frontHolds[Math.floor((S.t + 1 - D.front.since) / 3) % SAY.frontHolds.length], null, 'neutral', 'attack'); seen(S); }
}

// ---------------------------------------------------------------------------------------- demands, and what comes of them
export const duesOf = S => N.duesBase + N.duesPerProvince * heldIds(S).length;
// the weakest province of yours that they could reach, or null
export function borderOf(S, h) {
  return heldIds(S).filter(p => neighbours(p).some(q => S.prov[q].owner === h)).sort((a, b) => garrisonMV(S, a) - garrisonMV(S, b))[0] || null;
}
const dares = (S, h, p) => POWER[h].aggr / 100 * houseMV(S, h) >= N.dare * (fieldMV(S) + garrisonMV(S, p));
const held = (S, h) => { const w = S.houses[h].flags.word; return w !== undefined && S.t - w < N.word; };      // by a peace made at court
const losing = x => x.wars.length > 0 && x.exhaustion >= 20;
function mayWar(S, h) { const x = S.houses[h]; return x.status === 'peace' && !x.flags.eye && !x.wed && !held(S, h) && !losing(x) && !(x.dues > S.t) && !((x.tributeUntil || 0) > S.t) && !!borderOf(S, h); }
// Once the last act has begun there is a larger matter in the north than anybody's border: no new wars, and the old ones stop.
const lastAct = S => (S.flags.act || 1) >= 3;
const angry = (S, h) => S.houses[h].flags.grudge !== undefined && POWER[h].aggr >= 60 && houseMV(S, h) >= 0.8 * fieldMV(S);

// They send you gold every year, so that you don't say what they did (name_the_patron, patron_draft): they don't ask you for some of it back.
const pays = (S, h) => !!S.flags.patron_held && !!S.traitor && PATRON_OF[S.traitor.seat] === h && ['tell', 'let'].indexOf((S.chose || {}).patron_draft) < 0;
function winter(S, ev) {
  if (lastAct(S) || (atWar(S).length && S.t < 20) || living(S).some(h => S.houses[h].flags.eye)) return;
  for (const h of living(S)) {
    const x = S.houses[h], F = x.flags;
    if (!mayWar(S, h) || POWER[h].from === null || S.t + 1 < POWER[h].from || pays(S, h) || rests(S, h)) continue;
    const owed = F.broken !== undefined;
    if (owed || angry(S, h)) { delete F.broken; F.demand = { t: S.t + 1, n: 0, ans: 'grudge', owed }; line(S, ev, h, owed ? SAY.unpaid : SAY.grudge, null, 'bad', 'attack'); seen(S); return; }
    if (fond(S, h) || x.rel >= 0 || !dares(S, h, borderOf(S, h)) || !chance(S, N.ask)) continue;
    const n = duesOf(S);
    F.demand = { t: S.t + 1, n, ans: null, again: !!S.flags['asked_' + h] || (h === 'sarn' && standsIn(S, h)) };      // the same as in the card: who has asked before brings no joke
    line(S, ev, h, sayAs(S, h, SAY.demand), { n }, 'bad', 'attack'); seen(S);
    raise(S, 'house_demand', { h, n }, false, ev);
    return;
  }
}
on('answer', (S, x) => {
  if (x.id !== 'house_demand' || !S.houses) return;
  const h = living(S).filter(o => S.houses[o].flags.demand && S.houses[o].flags.demand.ans === null)[0];
  if (!h) return;
  const y = S.houses[h], d = y.flags.demand;
  d.ans = x.k === 'pay' ? 'pay' : 'refuse'; d.k = x.k;
  if (d.ans === 'pay') { y.dues = S.t + N.dues; y.duesN = d.n; }
});
// { do: 'dues' }: the sign for it. What is paid is settled just above, when the answer has been given.
custom('dues', { describe: (S, e, ctx) => ({ text: '-' + ((ctx && ctx.n) || duesOf(S)) + ' gold a season for ' + N.dues + ' seasons', tone: 'bad', icon: 'gold' }), apply() {} });
// what they say when they come: that you said no, that they liked your answer and want the gold all the same, or what you owe them
const reason = (h, d) => SAY.why[d.ans === 'grudge' ? (d.owed ? 'owed' : 'grudge') : !d.ans ? 'none' : d.k !== 'reply' ? 'no' : d.again ? 'again' : SAY.why[h] ? h : 'still'];
function spring(S, ev) {
  for (const h of living(S)) {
    const x = S.houses[h], d = x.flags.demand;
    if (!d || d.t > S.t) continue;
    delete x.flags.demand;
    const grudge = d.ans === 'grudge';
    if (d.ans === 'pay' || lastAct(S) || !mayWar(S, h)) continue;
    if (grudge ? angry(S, h) || dares(S, h, borderOf(S, h)) : x.rel < 0 && dares(S, h, borderOf(S, h))) { delete x.flags.grudge; setStatus(S, h, 'war', { by: h, cause: grudge ? 'grudge' : 'demand', why: reason(h, d), more: { n: d.n } }, ev); sendParty(S, h, borderOf(S, h)); } else { delete x.flags.grudge; line(S, ev, h, grudge ? SAY.calms : SAY.yields, null, 'good'); seen(S); }
  }
  // those who knelt look at you again when the roads dry
  for (const h of living(S)) {
    const x = S.houses[h];
    if (x.status !== 'vassal' || !((fieldMV(S) < N.vassalWeak * houseMV(S, h) && x.rel < N.vassalRel) || (S.debt && S.debt.missed >= N.vassalArrears))) continue;
    setStatus(S, h, 'peace', { text: words(S, h, SAY.breaks), tone: 'bad' }, ev); addRel(S, h, -20); x.flags.broke = S.t; seen(S);
  }
}

// Tired, beaten twice over, frightened by something worse, or simply content: they would stop. If you never answer and never
// strike, the war goes out by itself.
// it has taken something from you, and you hold nothing that was ever its own
const content = (S, h) => S.houses[h].flags.took !== undefined && !heldIds(S).some(p => PROVINCES[p].owner === h);
// The Baron stops when he has lost twice in the field, or has lost Tollgate, and not for being tired. A house that came for one province
// and was thrown back has had enough of it.
const gaveIn = (S, h) => { const x = S.houses[h], F = x.flags;
  if (h === 'varkald') return x.beaten >= EYE.twice || S.prov.tollgate.owner === 'player';
  return F.beaten !== undefined && (F.lost !== undefined || !!F.small || x.beaten >= EYE.twice) && houseMV(S, h) <= N.proud * fieldMV(S); };
function weary(S, h, ev) {
  const x = S.houses[h], F = x.flags;
  if (F.asks === undefined) {
    if (x.exhaustion < N.tired * (h === 'varkald' ? EYE.stubborn : 1) && !gaveIn(S, h) && F.grey === undefined && !content(S, h) && !lastAct(S)) return;
    if (x.warT === S.t) return;
    F.asks = S.t; delete F.aim;
    line(S, ev, h, sayAs(S, h, SAY.ask), null, 'good', 'peace'); seen(S);
    return;
  }
  const quiet = S.t - Math.max(F.asks, F.struck || 0), inside = (S.armies || []).some(a => a.owner === 'player' && S.prov[a.at].owner === h);
  if (quiet >= (lastAct(S) ? 1 : N.patience) && !inside) { setStatus(S, h, 'peace', { text: words(S, h, lastAct(S) ? SAY.fadesLast : SAY.fades), tone: 'good' }, ev); F.faded = S.t; }          // not a truce: nobody gave their word
}

// The people whom the story asks you to deal with when their halls are taken (decisions.md 1.14)
on('conquest', (S, c, ev) => {
  if (c.to !== 'player' || c.from !== 'varkald' || !S.flags) return;
  if (c.p === 'irontor') { raise(S, 'ulric_in_chains', { h: 'varkald', p: c.p }, true, ev); return; }
  if ((S.court || []).some(x => x.id === 'taken_alive' && x.ctx.h === 'varkald' && x.ctx.lead)) return;      // he is in your tent, and can be asked himself
  if (c.p === 'tollgate' && status(S, 'varkald') === 'war' && S.prov.irontor.owner === 'varkald') raise(S, 'tollgate_terms', { h: 'varkald', p: c.p }, true, ev);
});
// With the Baron in your cellar his people have nobody to tell them to go on.
on('answer', (S, x) => { if (x.id === 'ulric_in_chains' && x.k === 'cell' && status(S, 'varkald') === 'war') S.houses.varkald.exhaustion = Math.max(S.houses.varkald.exhaustion, N.tired); });

// ---------------------------------------------------------------------------------------- the river
// In summer the boats are seen, in autumn they come: to a port, to the edge of the Fens, or up the river to Harrowdale when
// your host is small. An army standing there, or a pact, is enough to send them elsewhere.
function boatsSeen(S, ev) {
  delete S.doings.boats;
  if (S.houses.fens.alive === false) return;
  const pool = Object.keys(S.prov).filter(p => ['fens', 'grey'].indexOf(S.prov[p].owner) < 0 && (lvl(S.prov[p], 'port') || PROVINCES[p].adj.indexOf('drownedfens') >= 0));
  if (S.t >= N.reavers.from && fieldMV(S) < N.reavers.weak && S.houses.fens.rel < 0 && mine(S, 'harrowdale')) pool.push('harrowdale', 'harrowdale', 'harrowdale');
  const p = pick(S, pool);
  if (!p) return;
  S.doings.boats = p;
  if (mine(S, p) && !friendly(S, 'fens')) { line(S, ev, 'fens', SAY.boats, { p }, 'warn', 'attack'); seen(S); }
}
function reavers(S, ev) {
  const p = S.doings.boats, o = p && S.prov[p].owner;
  delete S.doings.boats;
  if (!p || S.houses.fens.alive === false || o === 'grey' || o === 'fens') return;
  if (o !== 'player') { if (S.houses[o] && chance(S, 0.5) && S.doings.robbed !== p) { line(S, ev, 'fens', o === p ? SAY.robbedHome : SAY.robbed, { p, x: o }); S.doings.robbed = p; } return; }
  if (friendly(S, 'fens')) return;
  if (armiesAt(S, p).some(a => a.owner === 'player')) { line(S, ev, 'fens', 'The boats saw your spears at {p}, and rowed on.', { p }, 'good', 'army'); seen(S); return; }
  seen(S);
  if (!besieged(S)) raise(S, 'reavers', { p, h: 'fens' }, false, ev);      // the ruler meets them on the river bank, and can't get there through an enemy's camp
  if ((S.court || []).some(c => c.id === 'reavers')) return;
  const n = Math.min(S.res.gold, N.reavers.gold), grain = Math.min(S.res.grain, N.reavers.grain);
  S.res.gold -= n; S.res.grain -= grain;
  line(S, ev, 'fens', SAY.reavers, { p, n: n || 'no', grain: grain || 'No' }, 'bad', 'attack');
}

// ---------------------------------------------------------------------------------------- the map is never still for long
function somethingHappens(S, ev) {
  const D = S.doings, quiet = S.t - D.last;
  if (S.t < 3 || quiet < N.quiet || (quiet < N.quietMost && !chance(S, N.doing))) return;
  const st = h => status(S, h), free = h => !!st(h) && st(h) !== 'war' && !S.houses[h].wars.length;
  const can = d => {
    const x = S.houses[d.h];
    if (!free(d.h) || d.h === D.who || (D.seen[d.id] !== undefined && S.t - D.seen[d.id] < N.again)) return false;
    if (d.feud && (!free(d.feud.with) || st(d.h) === 'vassal' || st(d.feud.with) === 'vassal' || S.t + d.feud.for >= FRONT.from - 1 && S.t < FRONT.from && d.h === 'dravane')) return false;
    if (d.at && S.prov[d.at].owner !== d.h) return false;
    if (d.wish && (x.flags.wish || (d.wish === 'friend' && st(d.h) !== 'peace') || (d.wish === 'gift' && x.giftT !== null && S.t + 1 - x.giftT < 4))) return false;
    return !d.when || d.when(S, x, st);
  };
  // what the ruler can do something about comes more often than what is merely news
  const d = weighted(S, DOINGS.filter(can), q => (q.wish ? 3 : q.feud ? 2 : q.power ? 1.5 : 2));
  if (!d) return;
  const x = S.houses[d.h];
  D.seen[d.id] = S.t; D.who = d.h; D.last = S.t;
  if (d.wish) x.flags.wish = { k: d.wish, until: S.t + 1 + d.for };
  if (d.power) { x.power += d.power; muster(S, d.h); }
  if (d.gold) S.res.gold += d.gold;
  if (d.mat) S.res.mat = Math.max(S.res.mat, Math.min(matCap(S), S.res.mat + d.mat));
  if (d.feud) { x.flags.feud = { with: d.feud.with, until: S.t + 1 + d.feud.for }; beginFeud(S, d.h, d.feud.with); }
  const last = S.grey && typeof S.grey.hostAt === 'number' && S.t + 1 >= S.grey.hostAt;                 // read on the last evening: there is nothing to be done about it any more
  tell(ev, d.text, d.gold || d.mat ? 'good' : 'neutral', d.gold ? 'gold' : d.mat ? 'mat' : d.h, null, last ? null : TODO[d.wish || (d.feud ? 'feud' : d.power ? 'power' : '')]);
}
