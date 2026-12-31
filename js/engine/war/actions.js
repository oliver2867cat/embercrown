// What the player may order: raising and paying off companies, marching, attacking, and answering those who attack.
import { action, custom, on, clamp, effect, applyEffect, EFFECTS, say, cue } from '../core.js';
import { UNIT } from '../data/units.js';
import { LATE, SAY } from '../data/north.js';
import { armyLimits, grainNeed, lvl, mine, upkeep } from '../ledger.js';
import { offer } from './conquest.js';
import { spendEmber } from '../works.js';
import { working } from '../council.js';
import * as BT from '../battle.js';
import { armiesOf, armyById, besieged, besiegers, dropArmy, firstHeld, goHome, hurt, laySiege, newArmy, newUnit, open, placesOf, siegeLeft, siegeLength, sweepEmpty, syncPower } from './armies.js';
import { cap1, placeOf } from './intel.js';
import { moveOff, planAttack, planDefence, yours } from './plans.js';
import { HIRED, isUnit, late, pay, price, raiseOff, recruitOff, training } from './recruit.js';
import { closePending, decided, openFight, prunePending, settle } from './fight.js';

// ---------------------------------------------------------------------------------------- companies
const unitIn = (a, u) => a.units.filter(x => x.id === u)[0] || null;
function hire(S, a, type, ev) {
  const c = price(S, type, a.at), wait = training(S, type);
  pay(S, c, n => spendEmber(S, n, ev, 'recruit', a.at));
  return { type, xp: Math.min(2, (S.council && working(S, 'marshal') ? 1 : 0) + (lvl(S.prov[a.at], 'barracks') > 2 ? 1 : 0)), ready: S.t + wait };
}

action('raise', {
  check: (S, a) => raiseOff(S, a.p),
  run(S, a, ev) {
    const u = hire(S, { at: a.p }, 'spears', ev), x = newArmy(S, { owner: 'player', at: a.p, units: [u] });
    say(ev, cap1(x.name) + ' gathers in ' + placeOf(a.p) + ', one company strong.', 'good'); cue(ev, 'horn');
  },
});
action('recruit', {
  check: (S, a) => recruitOff(S, a.army, a.unit),
  run(S, a, ev) {
    if (a.unit === HIRED) {
      const x = armyById(S, a.army);
      pay(S, price(S, HIRED), () => {});
      x.units.push(newUnit(S, { type: 'sellswords', xp: 1, until: S.t + LATE.hire.stay, extra: HIRED }));
      say(ev, 'A captain has taken your gold. His company stays for ' + (LATE.hire.stay === 2 ? 'two' : LATE.hire.stay) + ' seasons.', 'good'); cue(ev, 'coin');
      return;
    }
    const x = armyById(S, a.army), u = newUnit(S, hire(S, x, a.unit, ev));
    x.units.push(u);
    const wait = u.ready ? u.ready - S.t : 0;
    say(ev, cap1(UNIT[a.unit].one) + (wait ? ' has begun its training. It can fight in ' + (wait === 1 ? 'one season.' : wait + ' seasons.') : ' has joined.'), 'good'); cue(ev, 'coin');
  },
});
action('disband', {
  check(S, a) {
    const x = yours(S, a.army);
    return !x ? 'That army is not yours to order.' : !unitIn(x, a.u) ? 'That company is not in this army.' : null;
  },
  run(S, a, ev) {
    const x = armyById(S, a.army), u = unitIn(x, a.u);
    x.units = x.units.filter(y => y !== u);
    if (!x.units.length) dropArmy(S, x);
    say(ev, cap1(UNIT[u.type].one) + ' has gone home.', 'neutral');
  },
});
action('transfer', {
  check(S, a) {
    const x = yours(S, a.from), y = yours(S, a.to);
    if (!x || !y) return 'That army is not yours to order.';
    if (x === y) return 'That company is in this army already.';
    if (!unitIn(x, a.u)) return 'That company is not in this army.';
    if (x.at !== y.at) return 'The two armies must stand in the same province.';
    if (!unitIn(x, a.u).extra && placesOf(y) >= armyLimits(S).size) return 'The other army is full.';
    return x.moved && !y.moved ? 'These men have marched already this season. They can change armies in the next.' : null;
  },
  run(S, a, ev) {
    const x = armyById(S, a.from), y = armyById(S, a.to), u = unitIn(x, a.u);
    x.units = x.units.filter(z => z !== u); y.units.push(u);
    if (!x.units.length) dropArmy(S, x);
    say(ev, cap1(UNIT[u.type].one) + ' now marches with ' + y.name + '.', 'neutral');
  },
});

// ---------------------------------------------------------------------------------------- marching
action('move', {
  check: (S, a) => moveOff(S, a.army, a.to),
  run(S, a, ev) {
    const x = armyById(S, a.army);
    if (S.prov[a.to].owner === 'grey') { attack(S, a.army, a.to, 'assault', !!a.auto, ev); return; }          // into the mist
    x.siege = null; x.at = a.to; x.moved = true;
    say(ev, cap1(x.name) + ' has come to ' + placeOf(a.to) + '.', 'neutral'); cue(ev, 'step');
  },
});
// The first blow is the declaration. The houses' own module knows what that costs; without it, it is simply war.
function declare(S, h, ev) {
  if (EFFECTS.war) applyEffect(S, { war: h }, { by: 'player', cause: 'attack', h }, ev);
  const x = S.houses[h];
  if (x && x.status !== 'war') x.status = 'war';
}
const attackOff = (S, id, to, mode, both) => (['assault', 'siege', undefined].indexOf(mode) < 0 ? 'Decide first: storm the walls, or lay siege.' : planAttack(S, id, to, mode, both).off || null);
function attack(S, id, to, mode, auto, ev, both) {
  let pl = planAttack(S, id, to, mode, both);
  if (pl.declares) {
    declare(S, pl.declares, ev);
    pl = planAttack(S, id, to, mode, both);                       // friends may have gone home at the news, and others come
    if (pl.off) { say(ev, pl.off, 'neutral'); return; }
  }
  const a = armyById(S, id);
  if (pl.siege) {
    for (const x of [a].concat(pl.join.map(j => armyById(S, j)))) { laySiege(S, x, to); x.moved = true; }
    const n = siegeLeft(S, a);
    say(ev, cap1(a.name) + ' has laid siege to ' + placeOf(to) + '. It should yield in ' + (n === 1 ? 'one season.' : n + ' seasons.'), 'good'); cue(ev, 'horn');
    return;
  }
  if (pl.f.into) { spendEmber(S, pl.f.into, ev, 'mist', to); say(ev, SAY.into, 'warn'); }
  if (a.at !== to) for (const x of [a].concat(pl.f.join.map(j => armyById(S, j)))) x.siege = null;
  openFight(S, Object.assign(pl.f, { takes: pl.takes, gates: pl.gates }), !!auto, ev);
}
action('attack', {
  // both: every army of yours that stands beside this one and can still march goes with it
  check: (S, a) => attackOff(S, a.army, a.to, a.mode, !!a.both),
  run(S, a, ev) { attack(S, a.army, a.to, a.mode, a.auto, ev, !!a.both); },
});
action('siege', {
  check(S, a) {
    const x = yours(S, a.army);
    if (!x) return 'That army is not yours to order.';
    if (!x.siege) return 'This army is not besieging anything.';
    if (a.k === 'lift') return null;
    return a.k === 'assault' ? attackOff(S, a.army, x.at, 'assault') : 'Storm the walls or lift the siege: one or the other.';
  },
  run(S, a, ev) {
    const x = armyById(S, a.army);
    if (a.k === 'assault') { attack(S, a.army, x.at, 'assault', a.auto, ev); return; }
    const was = placeOf(x.at);
    goHome(S, x); x.moved = true;
    say(ev, 'The siege of ' + was + ' is lifted.', 'neutral');
  },
});
action('defend', {
  gates: ['defend'],
  check: (S, a) => (Number.isInteger(a.i) && a.i >= 0 && a.i < S.pendingBattles.length ? null : 'There is no such attack to answer.'),
  run(S, a, ev) {
    const f = planDefence(S, a.i);
    if (!f) { closePending(S, S.pendingBattles[a.i].id); say(ev, 'They have gone. There is nobody left to fight.', 'neutral'); return; }
    openFight(S, f, !!a.auto, ev);
  },
});

// ---------------------------------------------------------------------------------------- in the battle
const side = B => B.sides[0].is, copy = B => JSON.parse(JSON.stringify(B));
const during = (type, check, run) => action(type, { gates: ['battle'], check: (S, a) => check(S.battle, a), run });
const OVER = 'The battle is over.', shape = a => (a.preset !== undefined ? a.preset : a.slots);
during('battle.layout', (B, a) => BT.layout(copy(B), side(B), shape(a)), (S, a) => { BT.layout(S.battle, side(S.battle), shape(a)); });
during('battle.begin', B => (B.phase === 'deploy' ? null : 'The battle has begun already.'), (S, a, ev) => { BT.begin(S.battle); cue(ev, 'horn'); });
during('battle.order', (B, a) => BT.check(B, side(B), { o: a.o, lane: a.lane, u: a.u }) || null, (S, a) => {
  const no = BT.order(S.battle, side(S.battle), { o: a.o, lane: a.lane, u: a.u });
  if (no) throw new Error('order refused after its check: ' + no);
});
during('battle.tick', B => (B.res ? OVER : B.phase === 'fight' ? null : 'The battle has not begun yet.'), (S, a, ev) => {
  const n = Math.max(1, Math.min(6000, Math.floor(Number(a.n)) || 1));
  for (let i = 0; i < n && !S.battle.res; i++) for (const e of BT.tick(S.battle)) ev.push(e);
  if (S.battle.res) decided(S);
});
during('battle.auto', B => (B.res ? OVER : null), S => { BT.handOver(S.battle); decided(S); });
during('battle.retreat', B => {
  if (B.res) return OVER;
  const C = copy(B);
  BT.begin(C);
  return BT.retreat(C, side(C));
}, S => { BT.begin(S.battle); BT.retreat(S.battle, side(S.battle)); decided(S); });
during('battle.done', B => (B.res ? null : 'The battle is not settled yet.'), (S, a, ev) => { settle(S, ev); });

// ---------------------------------------------------------------------------------------- the last years: a town sends its young
// Once for every province: a company of Levy Spears, at once, wherever your army is nearest. It needs no place in it.
export function callOff(S, p) {
  const C = LATE.call, x = S.prov[p];
  if (!x || !mine(S, p)) return 'It is not yours to call on.';
  if (!late(S)) return 'It has not come to that.';
  if (x.called) return 'They have sent everybody they could spare.';
  if (besieged(S, p)) return placeOf(p) + ' is under siege. Its young men cannot get out.';
  if (x.pop < C.least) return 'There are hardly enough people in ' + placeOf(p) + ' to bake its bread.';
  return x.unrest >= 60 ? 'They will not come from ' + placeOf(p) + ' while unrest is at 60 or more.' : armiesOf(S, 'player').length ? null : 'You have no army to send them to.';
}
export const callInfo = (S, p) => (late(S) && mine(S, p) ? { label: 'Call up its young men', off: callOff(S, p), act: { type: 'callup', p },
  line: 'One company of Levy Spears, at once, and it needs no place in your army. ' + LATE.call.pop + ',000 people fewer, unrest +' + LATE.call.unrest + ', Commons ' + LATE.call.commons + '. It can be done once.' } : null);
on('provinceInfo', (S, x) => { if (S.armies) x.I.call = callInfo(S, x.p); });
action('callup', {
  check: (S, a) => callOff(S, a.p),
  run(S, a, ev) {
    const C = LATE.call, x = S.prov[a.p], l = armiesOf(S, 'player'), to = l.filter(y => y.at === a.p)[0] || l.filter(y => y.at === 'cinderfell')[0] || l[0];
    x.called = S.t; x.pop = Math.round((x.pop - C.pop) * 100) / 100; x.unrest = clamp(x.unrest + C.unrest, 0, 100);
    if (S.estates) S.estates.commons = clamp(S.estates.commons + C.commons, 0, 100);
    to.units.push(newUnit(S, { type: 'spears', extra: 'called' }));
    say(ev, 'The young of ' + placeOf(a.p) + ' have come to ' + to.name + '. Some of them brought their own spears.', 'warn'); cue(ev, 'horn');
  },
});

// ---------------------------------------------------------------------------------------- a day before the walls
// { do: 'siege', n }: what an answer does to the clock of the siege in ctx. Before somebody else's walls (the card siege_day): the gates open
// when the outcome has been read. Behind your own (ring_day, ring_letter): 1 is a season more to hold out, -1 a season less, but never the
// last one; 'lift' sends them home, and 'thin' takes one in five of them away. No siege is drawn out by more than MORE seasons: what would
// do that a third time costs them men instead.
const ring = (S, ctx) => { const p = ctx && ctx.p, own = p && S.prov[p] && S.prov[p].owner === 'player', l = p ? besiegers(S, p).filter(a => (a.owner === 'player') !== own) : []; return l.filter(a => a.id === ctx.army)[0] || l[0] || null; };
const THIN = 0.2, MORE = 2, drawn = (a, n) => (n === 1 && a && a.siege && (a.siege.more || 0) >= MORE ? 'thin' : n);
const behind = (S, e, name) => (e.n === 'lift' ? { text: 'The siege ends, and they go home', tone: 'good', icon: 'fort' } : e.n === 'thin' ? { text: 'They lose one man in five', tone: 'good', icon: 'attack' }
  : e.n > 0 ? { text: name + ' holds out a season longer', tone: 'good', icon: 'hourglass' } : { text: name + ' holds out a season less', tone: 'bad', icon: 'hourglass' });
custom('siege', {
  valid: e => (e.n === 1 || e.n === -1 || e.n === 'open' || e.n === 'lift' || e.n === 'thin' ? null : 'siege: n must be -1, 1, open, lift or thin'),
  describe(S, e, ctx) {
    if (ctx && ctx.p && S.prov[ctx.p] && S.prov[ctx.p].owner === 'player') return behind(S, { n: drawn(ring(S, ctx), e.n) }, placeOf(ctx.p));
    const a = ring(S, ctx), left = a ? siegeLeft(S, a) : 2;
    return e.n === 'open' || (e.n === -1 && left <= 1) ? { text: 'The gate stands open', tone: 'good', icon: 'fort' } : e.n === 'lift' ? { text: 'The siege ends, and your army goes home', tone: 'bad', icon: 'fort' }
      : e.n < 0 ? { text: 'The siege ends a season sooner', tone: 'good', icon: 'hourglass' } : { text: 'The siege lasts a season longer', tone: 'bad', icon: 'hourglass' };
  },
  apply(S, e, ctx) {
    const a = ring(S, ctx);
    if (!a) return;
    if (a.owner !== 'player') {
      const l = besiegers(S, a.siege.p).filter(x => x.owner !== 'player'), owners = l.map(x => x.owner).filter((o, i, L) => L.indexOf(o) === i);
      const n = drawn(a, e.n);
      if (n === 'lift') { for (const x of l) { goHome(S, x); x.moved = true; } for (const o of owners) if (S.houses && S.houses[o]) S.houses[o].flags.fed = S.houses[o].flags.fed || S.t; } else if (n === 'thin') { for (const x of l) x.units = hurt(x.units, THIN, true); for (const o of owners) syncPower(S, o); }
      else if (n > 0 || l.every(x => siegeLeft(S, x) > 1)) for (const x of l) { x.siege.turns -= n; if (n > 0) x.siege.more = (x.siege.more || 0) + 1; }
      return;
    }
    const all = besiegers(S, a.siege.p).filter(x => x.owner === 'player'), need = siegeLength(S, a.siege.p, 'player');
    if (e.n === 'lift') { for (const x of all) { goHome(S, x); x.moved = true; } return; }
    for (const x of all) { if (e.n !== 'open') x.siege.turns -= e.n; if (e.n === 'open' || x.siege.turns >= need) x.siege.open = true; }
  },
});
on('outcomeRead', (S, x, ev) => {
  if (!S.armies || S.over) return;
  for (const a of armiesOf(S, 'player')) if (a.siege && a.siege.open) { const p = a.siege.p; if (S.prov[p].owner !== 'player') { offer(S, p); say(ev, placeOf(p) + ' has opened its gates to you.', 'good'); } delete a.siege.open; }
});

// ---------------------------------------------------------------------------------------- what cards give and take
const many = (n, type) => (n === 1 ? cap1(UNIT[type].one) : n + ' companies of ' + UNIT[type].name);
// New men go to an army with room for them, at home if they can; an army is made for them if there is none.
export function join(S, list) {
  for (const u of list) {
    const l = armiesOf(S, 'player'), L = armyLimits(S), room = l.filter(a => placesOf(a) < L.size).sort((a, b) => (open(S, 'player', b.at) ? 1 : 0) - (open(S, 'player', a.at) ? 1 : 0) || a.units.length - b.units.length)[0], home = firstHeld(S);
    if (room) room.units.push(newUnit(S, u)); else if ((l.length < L.armies || !l.length) && home) newArmy(S, { owner: 'player', at: home, units: [u] }); else if (l.length) l[0].units.push(newUnit(S, u));
  }
}
// How many they are and what they cost you every season, in the ledger's own numbers. Bread is only mentioned where they eat more than others.
function keep(S, list, leave) {
  const V = Object.assign({}, S, { armies: S.armies.map(a => Object.assign({}, a, { units: a.units.slice() })) }), cost = X => { const u = upkeep(X); return u.units + u.supply; };
  join(V, list);
  const men = list.reduce((n, u) => n + UNIT[u.type].men, 0), gold = cost(V) - cost(S), grain = grainNeed(V).host - grainNeed(S).host;
  return men + ' soldiers' + (list.length > 1 ? ' in all' : '') + '. They cost you ' + gold + ' gold' + (grain > list.length ? ' and ' + grain + ' grain' : '') + ' every season, ' + leave + '.';
}
const count = n => (n === undefined ? 1 : n), fill = (n, u) => { const out = []; for (let i = 0; i < n; i++) out.push(Object.assign({}, u)); return out; };
effect('unit', {
  valid: e => (!isUnit(e.unit) ? 'unknown unit: ' + e.unit : Number.isInteger(count(e.n)) && count(e.n) > 0 ? null : 'n must be a whole number'),
  describe: (S, e) => ({ text: many(count(e.n), e.unit) + (count(e.n) === 1 ? ' joins you' : ' join you'), tone: 'good', icon: 'army', why: keep(S, fill(count(e.n), { type: e.unit }), 'for as long as you keep them') }),
  apply(S, e) { join(S, fill(count(e.n), { type: e.unit, xp: e.xp || 0 })); },
});
effect('sellswords', {
  valid: e => (Number.isInteger(e.sellswords) && e.sellswords > 0 && e.for > 0 ? null : 'sellswords needs a number and for'),
  describe: (S, e) => ({ text: many(e.sellswords, 'sellswords') + ' for ' + (e.for === 1 ? 'one season' : e.for + ' seasons'), tone: 'good', icon: 'army', why: keep(S, fill(e.sellswords, { type: 'sellswords' }), 'and then they leave').replace('every season', e.for === 1 ? 'for the season' : 'every season for ' + e.for + ' seasons') }),
  apply(S, e) { join(S, fill(e.sellswords, { type: 'sellswords', xp: 1, until: S.t + e.for })); },
});
effect('loseMen', {
  valid: e => (typeof e.loseMen === 'number' && e.loseMen > 0 && e.loseMen < 1 ? null : 'loseMen must be a share between 0 and 1'),
  describe: (S, e) => (armiesOf(S, 'player').length ? { text: Math.round(e.loseMen * 100) + ' in 100 of your soldiers lost', tone: 'bad', icon: 'army' } : null),
  apply(S, e) { loseMen(S, e.loseMen); },
});
export function loseMen(S, share) {
  const l = armiesOf(S, 'player'), most = l.slice().sort((a, b) => b.units.length - a.units.length)[0];
  for (const a of l) a.units = hurt(a.units, share, a === most);
  sweepEmpty(S); prunePending(S);
}
