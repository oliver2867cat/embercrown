// A battle, start to finish. Pure and standalone: contract section 8 is the promise, docs/spec/battle.md the description.
// Outside, the sides are the campaign's 'att' and 'def'. Inside, side 0 is always the player's (the bottom of the screen);
// when nobody plays (no playerSide) the attacker is side 0. Nothing here throws, whatever it is given.
import { rand } from './rng.js';
import { TYPES, COMMANDERS, WAR, SKY, TPS, SPELLS, G, DIFF, K, TERRAIN, WEATHER, PERSONA, FORMS } from './data/combat.js';
import { SAY, OUTCOME, FORM, lineFor, RANK } from './data/battle-lines.js';
import { createBattle as build, layout as arrange, begin as start, formation, planLine } from './battle/setup.js';
import { order as give, refusal } from './battle/orders.js';
import { spell, spellRefusal, drake, drakeRefusal } from './battle/spells.js';
import { retreat as leave, aftermath } from './battle/end.js';
import { step } from './battle/step.js';
import { aiStep } from './battle/ai.js';
import { odds as chances } from './battle/auto.js';
import { battleInfo as infoOf, orderInfo as ordersOf, seenOf, deployed } from './battle/info.js';
import { whyOf, turnsOf } from './battle/tell.js';

const DIFFS = ['story', 'standard', 'iron'];
const KINDS = ['field', 'assault', 'defence', 'stand'];
const own = (o, k) => (o && typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k) ? o[k] : undefined);
const num = (x, d) => (typeof x === 'number' && isFinite(x) ? x : d);
const list = (x) => (Array.isArray(x) ? x : []);

// ---------- from the campaign's words to the simulation's ----------
const isSide = (w) => w === 'att' || w === 'def';
const idx = (B, w) => (w === 'att' ? B.set.attacker : 1 - B.set.attacker);
const name = (B, s) => (s === B.set.attacker ? 'att' : 'def');

// A company the simulation can use, or null: unknown kinds and empty companies stay at home.
function company(u) {
  const t = own(TYPES, u && u.type);
  if (!t) return null;
  const men = Math.min(t.men, num(u.men, t.men));
  return men > 0 ? { id: u.id === undefined ? null : u.id, type: u.type, men, xp: Math.max(0, Math.min(3, num(u.xp, 0))) } : null;
}
const companies = (units) => list(units).map(company).filter(Boolean);

function captainOf(c) {                    // cmd: a commander id, 'leader' or 'captain' of the owner's house, or { skill, traits, kept }
  const W = own(WAR, c.owner);
  const m = c.cmd && typeof c.cmd === 'object' ? c.cmd : own(COMMANDERS, c.cmd) || (W ? (c.cmd === 'leader' ? W.leader : W.captain) : COMMANDERS.guard);
  const out = { skill: Math.max(1, Math.min(5, num(m.skill, 3))), traits: list(m.traits).concat(list(c.traits)) };
  if (m.kept) out.kept = true;             // somebody the story still needs: no roll of the dice kills them
  if (m.prize) out.prize = true;           // and the other side would sooner have this one alive
  return out;
}
function toCfg(setup, auto) {
  const x = setup || {}, me = isSide(x.playerSide) ? x.playerSide : 'att', foe = me === 'att' ? 'def' : 'att', played = isSide(x.playerSide);
  const side = (w, ai, mine) => {
    const c = x[w] || {}, W = own(WAR, c.owner) || {}, sp = mine && auto ? {} : c.spells || {};     // captains never burn the player's Ember
    return {
      name: c.name, units: companies(c.units), ai, aiOnly: Array.isArray(c.only) && c.only.length ? c.only : null, persona: own(PERSONA, c.ai) ? c.ai : W.persona || 'captain', formation: FORMS.includes(c.form) ? c.form : W.form || 'shield',
      ember: Math.max(0, num(sp.ember, 0)), drake: Math.max(0, num(sp.drake, 0)), mor: num(c.mor, 0), atk: num(c.atk, 1), def: num(c.def, 1), tire: num(c.tire, 1), owner: typeof c.owner === 'string' ? c.owner : '', cmd: captainOf(c),
    };
  };
  const level = Math.max(0, Math.min(3, Math.floor(num(x.walls, 0)))), hard = DIFFS.indexOf(x.difficulty);
  return {
    seed: num(x.seed, 1), terrain: own(TERRAIN, x.terrain) ? x.terrain : 'plains', weather: own(WEATHER, x.weather) ? x.weather : 'clear',
    kind: KINDS.includes(x.kind) ? x.kind : 'field', attacker: me === 'att' ? 0 : 1, diff: auto || hard < 0 ? 1 : hard, wall: level ? { level } : null, stout: num(x.stout, 1), tMax: num(x.last, 0),
    script: list(x.script).map((e) => Object.assign({}, e, { side: e.side === me ? 0 : 1 }, e.units ? { units: companies(e.units) } : {})),
    sides: [side(me, auto, played), side(foe, true, false)],
  };
}
function make(setup, auto) {
  const B = build(toCfg(setup, auto));
  B.q = [];                                // events between two ticks: orders are given while the clock stands still
  B.set.led = !auto;
  B.sides.forEach((S, s) => { S.is = name(B, s); });
  return B;
}

// ---------- before ----------
// setup: { seed, terrain, weather, walls: 0 to 3, kind: 'field' | 'assault' | 'defence' | 'stand', playerSide, difficulty,
//   att, def: { owner, name, cmd, units: [{ id, type, men, xp }], spells: { ember, drake }, traits, ai, form, mor, atk, def },
//   script: [{ at, kind: 'reinforce' | 'defect', side, units, type, text }] }
export function createBattle(setup) { return make(setup, !isSide(setup && setup.playerSide)); }
// x: 'shield' | 'hammer' | 'horns' | 'deep', or { front: [n, n, n], support: [n, n, n], reserve: [n, ...] }, where n is a
// unit's place in its side's list and null an empty slot. Returns null or a sentence.
export function layout(B, side, x) { return isSide(side) ? arrange(B, idx(B, side), x) : SAY.noSide; }
export const deployment = (B, side) => (isSide(side) ? deployed(B, idx(B, side)) : null);
export function begin(B) { start(B); }
export function seen(B, side, scout) { return isSide(side) ? seenOf(B, 1 - idx(B, side), num(scout, 0)) : null; }
// Weather for a season (0 to 3), if the campaign has no opinion. o is anything with an rng field.
export function weatherFor(o, season) {
  const W = SKY[season] || SKY[0];
  let r = rand(o) * 100;
  for (const k in W) { r -= W[k]; if (r < 0) return k; }
  return 'clear';
}

// ---------- during ----------
// o: { o: 'charge' | 'hold' | 'loose' | 'fall' | 'reserve' | 'rally' | 'firestorm' | 'ward' | 'courage' | 'drake', lane: 0 to 2,
//      u?: battle id of the reserve to send }. Holding a lane that holds lets it go. Returns null or a sentence.
const laneOf = (o) => (o.lane === undefined || o.lane === null ? 1 : o.lane);
const optOf = (o) => (o.u ? { unit: o.u } : {});
function hearing(B, side, o) {             // is there anyone to hear this order at all?
  if (!isSide(side)) return SAY.noSide;
  if (!o || typeof o !== 'object') return SAY.noOrder;
  if (B.phase === 'deploy') return SAY.notBegun;
  if (B.res) return SAY.over;
  return B.sides[idx(B, side)].ai ? SAY.notYours : null;
}
export function order(B, side, o) {
  const no = hearing(B, side, o);
  if (no) return no;
  const s = idx(B, side), l = laneOf(o);
  return (own(SPELLS, o.o) ? spell(B, s, o.o, l, B.q) : o.o === 'drake' ? drake(B, s, l, B.q) : give(B, s, o.o, l, B.q, optOf(o))).err || null;
}
export function check(B, side, o) {        // what order() would answer. Changes nothing
  const no = hearing(B, side, o);
  if (no) return no;
  const s = idx(B, side), l = laneOf(o);
  return own(SPELLS, o.o) ? spellRefusal(B, s, o.o, l) : o.o === 'drake' ? drakeRefusal(B, s, l) : refusal(B, s, o.o, l, optOf(o));
}
export const orderInfo = (B, side) => (isSide(side) ? ordersOf(B, idx(B, side)) : null);
export function retreat(B, side) {
  if (!isSide(side)) return SAY.noSide;
  if (!B.res && B.sides[idx(B, side)].ai && B.set.led) return SAY.notYours;
  return leave(B, idx(B, side), B.q).err || null;
}
// A battle saved by an earlier version of the game, half way or finished: give it the fields it lacks.
function older(B) {
  if (B.set.kind === 'stand' && !B.set.lines) B.set.lines = [0, 1, 2].map((l) => (B.set.wall && B.set.wall.hp[l] > 0 ? 0 : 1));
  if (B.tale) return;
  B.tale = []; if (B.set.wall && !B.set.wall.climb) B.set.wall.climb = [0, 0, 0];
  for (const L of B.lanes) Object.assign(L, { blow: [null, null], calm: [0, 0], trap: [0, 0] });
  for (const S of B.sides) { S.owner = S.owner || ''; S.brokeT = -999; S.going = 0; if (S.ai) S.ai.past = []; }
  for (const u of B.units) { u.open = 0; u.brave = 0; u.self = 0; }
}
export function battleInfo(B) { older(B); return infoOf(B); }
export function tick(B) {
  const ev = B.q; B.q = [];
  if (B.phase !== 'fight') return ev;
  older(B);
  for (let s = 0; s < 2; s++) aiStep(B, s, ev);
  return step(B, ev);
}
const runOut = (B) => { while (!B.res) tick(B); return finished(B); };
// The player leaves a battle to the captains: they take over at once, spend no Ember, and fight it to the end.
export function handOver(B) {
  const S = B.sides[0];
  if (!B.res && !S.ai) {
    S.ai = { intent: null, next: Math.max(B.tick, K.FORM - 10), hold: [0, 0, 0], n: 0, past: [], only: null };
    S.regen *= DIFF[1].regen; S.ember = 0; if (S.drake) S.drake.passes = 0;
  }
  start(B);
  return runOut(B);
}

// ---------- after ----------
export function finished(B) {
  if (!B.res) return null;
  older(B);
  const a = aftermath(B), by = (f) => ({ [name(B, 0)]: f(a.sides[0]), [name(B, 1)]: f(a.sides[1]) });
  const won = B.res.winner === 0, left = B.res.reason === 'retreat';
  return {
    winner: name(B, B.res.winner), reason: B.res.reason, retreat: left, seconds: B.res.tick / TPS,
    why: whyOf(B), turns: turnsOf(B),
    title: B.set.led ? (won ? OUTCOME.won : left ? OUTCOME.left : OUTCOME.lost) : null,
    line: B.set.led ? lineFor(B, { k: 'end', winner: B.res.winner, reason: B.res.reason }) : null,
    losses: by((x) => ({ start: x.start, end: x.end, share: x.start ? 1 - x.end / x.start : 0 })),
    survivors: by((x) => x.units.filter((u) => !u.disband).map((u) => ({ id: u.src, type: u.type, men: u.men, xp: u.xp }))),
    units: by((x) => x.units), commander: by((x) => x.cmd), ember: by((x) => x.emberSpent),
  };
}

// ---------- without the screen ----------
export function autoResolve(setup) { const B = make(setup, true); B.set.led = isSide(setup && setup.playerSide); start(B); return runOut(B); }
// The same battle in slices, for the odds: begun with a placing (or null), and gone on with by n ticks at a time. autoGo answers
// with the side that has won, or null while it is still being fought.
export function autoBegin(setup, slots, side) { const B = make(setup, true); B.set.led = true; if (slots) layout(B, side, slots); start(B); return B; }
export function autoGo(B, n) { for (let i = 0; i < n && !B.res; i++) tick(B); return B.res ? name(B, B.res.winner) : null; }
export function odds(setup) {              // the attacker's chance, 0 to 1
  const x = setup || {};
  const c = (w) => {
    const p = x[w] || {}, sp = w === x.playerSide ? {} : p.spells || {};
    return { units: companies(p.units), skill: captainOf(p).skill, ember: num(sp.ember, 0), drake: num(sp.drake, 0), mor: num(p.mor, 0), atk: num(p.atk, 1), def: num(p.def, 1) };
  };
  return chances(c('att'), c('def'), { terrain: x.terrain, weather: x.weather, attacker: 0, wall: Math.max(0, Math.min(3, Math.floor(num(x.walls, 0)))), stand: x.kind === 'stand' });
}
// What companies are worth on the map (systems spec 10.1): a company short of men is worth its share.
export const muster = (units) => companies(units).reduce((n, u) => n + TYPES[u.type].muster * u.men / TYPES[u.type].men, 0);
export const FIELD_MAX = G.FIELD_MAX, TICKS = TPS, FORM_UP = K.FORM / TPS;
export const formLine = (name, types) => (FORM[name] ? planLine(FORM[name], types) : '');       // what a plan of battle comes to with these companies
export { lineFor, RANK as lineRank, formation };
