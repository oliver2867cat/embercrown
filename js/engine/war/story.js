// Battles that a card orders: { do: 'battle', foe, at, win, lose, size?, units?, walls?, kind? }. The foe is made to measure, so
// that a scene stays the fight its author meant however large the player's host has grown. Losing one costs men, never land.
import { custom, on } from '../core.js';
import { PROVINCES, SEAT, isProvince } from '../data/provinces.js';
import { HOUSES } from '../data/ids.js';
import { UNIT } from '../data/units.js';
import { TYPES } from '../data/combat.js';
import { friendly, mine } from '../ledger.js';
import { EIGHT, STORY_KIND, STORY_MOST } from '../data/war.js';
import { armiesAt, armiesOf, fighters, fullMen, garrisonUnits, mv } from './armies.js';
import { foeName, placeOf } from './intel.js';
import { openFight } from './fight.js';
import { whenClear } from './conquest.js';

const known = t => Object.prototype.hasOwnProperty.call(UNIT, t) || Object.prototype.hasOwnProperty.call(TYPES, t);
// 'spears' or { type, men?, xp?, n? }, as many as the card asks for
function named(units) {
  const out = [];
  for (const x of units) {
    const u = typeof x === 'string' ? { type: x } : x;
    if (u && known(u.type)) for (let i = 0; i < (u.n || 1); i++) out.push({ id: null, type: u.type, men: u.men || fullMen(u.type), xp: u.xp || 0 });
  }
  return out;
}
// Companies dealt from a house's list until they are worth about so much. Never fewer than two, or it is not a battle.
export function foeOf(foe, worthOf, room) {
  const out = [], all = EIGHT[foe] || EIGHT.rebels, list = room ? all.filter(onFoot) : all;
  while (out.length < (room ? room + 1 : STORY_MOST)) {
    const type = list[out.length % list.length], have = mv(out), then = have + mv([{ type, men: fullMen(type) }]);
    if (out.length >= 2 && Math.abs(then - worthOf) >= Math.abs(have - worthOf)) break;
    out.push({ id: null, type, men: fullMen(type), xp: 0 });
  }
  return out;
}
// Who can be there: armies in the place, else those next door, else whoever is left. They do not lose their march over it.
function whoComes(S, at, everyone) {
  const able = armiesOf(S, 'player').filter(a => fighters(S, a).length), here = able.filter(a => a.at === at), near = able.filter(a => PROVINCES[at].adj.indexOf(a.at) >= 0);
  const mineA = everyone ? able : here.length ? here : near.length ? near : able.slice(0, 1);
  return mineA.concat(armiesAt(S, at).filter(a => a.owner !== 'player' && friendly(S, a.owner) && fighters(S, a).length));
}
// Indoors: the best of those on foot who are in the castle, and then the guard from the wall. Nobody rides into a hall.
const onFoot = type => !UNIT[type].horse && type !== 'siege';
function inside(S, at, own, room) {
  const here = armiesAt(S, at).filter(a => a.owner === 'player' || friendly(S, a.owner)), l = here.reduce((n, a) => n.concat(fighters(S, a).filter(u => onFoot(u.type)).map(u => ({ a, u }))), []).sort((x, y) => mv([y.u]) - mv([x.u])).slice(0, room);
  return { armies: here.filter(a => l.some(x => x.a === a)), only: l.map(x => x.u.id), units: l.map(x => x.u), guard: garrisonUnits(S, own ? at : SEAT).filter(u => onFoot(u.type)).slice(0, room - l.length) };
}
export function storyPlan(S, o, ctx) {
  const at = o.at === 'seat' ? SEAT : o.at === 'ctx' ? (ctx || {}).p : o.at, K = STORY_KIND[o.kind] || (o.walls ? STORY_KIND.wall : STORY_KIND.field);
  const place = isProvince(at) ? at : SEAT, own = mine(S, place), folk = own && (!!K.folk || !!o.walls), I = K.room ? inside(S, place, own, K.room) : null, armies = I ? I.armies : whoComes(S, place, K.all);
  const f = {
    kind: K === STORY_KIND.stand ? 'stand' : o.kind || (o.walls ? 'wall' : 'field'), at: place, me: o.walls ? 'def' : K.me, armies: armies.map(a => a.id), foes: [], foe: o.foe,
    gar: folk ? 'me' : null, wall: o.walls ? Math.max(1, S.prov[place].fort) : K === STORY_KIND.stand ? S.prov[place].fort : 0, name: o.name || null, place: place === SEAT || K.me === 'att' ? K.place || placeOf(place) : placeOf(place),
    story: { win: o.win, lose: o.lose, ctx: ctx || {} },
  };
  if (K.terrain && !o.walls) f.terrain = K.terrain;
  if (K.weather) f.weather = K.weather;
  if (I) { f.only = I.only; if (I.guard.length) f.help = I.guard; }
  const men = I ? mv(I.units.concat(I.guard)) : armies.reduce((n, a) => n + mv(fighters(S, a)), 0) + (folk ? mv(garrisonUnits(S, place)) : 0);
  // no host at all: whoever keeps the hall takes down the spears from the wall
  if (!men) f.help = garrisonUnits(S, own ? place : SEAT);
  if (!men && !f.help.length) f.help = named(['spears', 'spears']);
  f.extra = o.units && o.units.length ? named(o.units) : foeOf(o.foe, (o.size || 1) * (men || mv(f.help)), K.room);
  if (!f.extra.length) f.extra = foeOf(o.foe, 30, K.room);
  return f;
}
// The table must be clear before a battle can begin on it: a card is read to its end first, and one battle follows another.
const clear = S => !S.over && !S.battle && !S.aftermath && !S.outcome;
function next(S, ev) {
  if (!S.storyFights || !S.storyFights.length || !clear(S)) return;
  const x = S.storyFights.shift();
  openFight(S, storyPlan(S, x.o, x.ctx), false, ev);
}
export function storyBattle(S, o, ctx, ev) {
  const keep = {};
  for (const k of ['foe', 'at', 'units', 'size', 'walls', 'kind', 'win', 'lose', 'name']) if (o[k] !== undefined) keep[k] = o[k];
  if (!S.storyFights) S.storyFights = [];
  S.storyFights.push({ o: keep, ctx: JSON.parse(JSON.stringify(ctx || {})) });
  next(S, ev || []);
}
on('outcomeRead', (S, x, ev) => next(S, ev));
whenClear(next);

custom('battle', {
  valid(e) {
    if (HOUSES.concat('grey', 'rebels').indexOf(e.foe) < 0) return 'battle: unknown foe ' + e.foe;
    if (!e.win || !e.lose) return 'battle needs win and lose';
    if (e.at !== 'seat' && e.at !== 'ctx' && !isProvince(e.at)) return 'battle: unknown place ' + e.at;
    if (e.kind && !STORY_KIND[e.kind]) return 'battle: unknown kind ' + e.kind;
    return e.units && !named(e.units).length ? 'battle: no such companies' : null;
  },
  describe: (S, e) => ({ text: 'A battle against ' + foeName(S, e.foe), tone: 'warn', icon: 'attack' }),
  apply(S, e, ctx, ev) { storyBattle(S, e, ctx, ev); },
});
