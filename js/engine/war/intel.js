// What is known of the other side, and how a fight would go. Pure: nothing here changes S.
//
// Numbers from here are honest: the odds are the ones a battle left to the captains is really fought at (decisions.md 3.3).
// What may be wrong is the count of an army nobody has a clear view of, and then it is wrong for everybody alike.
import { seasonOf } from '../core.js';
import { hashSeed } from '../rng.js';
import { autoResolve, weatherFor } from '../battle.js';
import { WAR } from '../data/combat.js';
import { HABIT, GROUND, GROUND_NAME, SKYLINE, SKY_NAME, WALLS } from '../data/battle-lines.js';
import { PROVINCES, SEAT_OF, neighbours } from '../data/provinces.js';
import { HOUSE, ownerName } from '../data/houses.js';
import { friendly, lvl, mine } from '../ledger.js';
import { working } from '../council.js';
import { holder } from '../data/people.js';
import { WAR_NUM } from '../data/war.js';
import { armyById, garrisonUnits, leaderOfArmy, bestLeader, drakeWith, fighters, mv, fullMen } from './armies.js';

export const cap1 = s => s.charAt(0).toUpperCase() + s.slice(1);
export const placeOf = p => (PROVINCES[p] ? PROVINCES[p].name : '');
export const foeName = (S, o, short) => (o === 'rebels' ? 'the rebels' : ownerName(S, o, short));

// ---------------------------------------------------------------------------------------- the sky
// One sky for a province and a season, the same however often it is looked at, so that a preview and the battle agree.
export const skyAt = (S, p) => weatherFor({ rng: hashSeed(S.seed + ':' + S.t + ':' + p) }, seasonOf(S.t));
export const skyInfo = w => ({ id: w, name: SKY_NAME[w], line: SKYLINE[w] });
export const groundInfo = t => ({ id: t, name: GROUND_NAME[t], line: GROUND[t] });
export const wallLine = n => WALLS[n] || WALLS[0];

// ---------------------------------------------------------------------------------------- odds in words
const WORDS = [[0.95, 'Certain'], [0.75, 'Very likely'], [0.55, 'Likely'], [0.45, 'Even odds'], [0.25, 'Unlikely'], [0.06, 'Long odds'], [-1, 'Hopeless']];
export const oddsText = p => WORDS.filter(w => Math.round(p * 100) / 100 >= w[0])[0][1];
export const chance = p => ({ odds: p, percent: Math.round(p * 100), word: oddsText(p) });

// ---------------------------------------------------------------------------------------- the setup of a battle
// A plan of a fight, f: { kind, at, me: 'att' | 'def', armies: [ids on the player's side], foes: [ids], foe: owner,
//   gar: 'me' | 'foe' | null (whose militia is there), wall: 0 to 3, extra, help: their and your companies out of no army,
//   heart?, grim?: what the last evening makes of your side and of theirs (north/last.js),
//   terrain?, weather?, name?, easy? (the captains fight it: at standard, whatever the reign is played at) }
// Kept in S.fight while it is fought. setupOf turns it into what js/engine/battle.js wants.
export const troops = (S, ids) => ids.map(id => armyById(S, id)).filter(Boolean).reduce((l, a) => l.concat(fighters(S, a)), []);
const bare = u => ({ id: u.id === undefined ? null : u.id, type: u.type, men: u.men, xp: u.xp || 0 });
const homeEmber = (S, h) => { const p = S.prov[SEAT_OF[h]]; return p && (p.owner !== h || p.hearth === 'dark' || p.hearth === 'quenched') ? 0 : (WAR[h] && WAR[h].ember) || 0; };
export function setupOf(S, f, seed) {
  const other = f.me === 'att' ? 'def' : 'att', owner = S.prov[f.at].owner, militia = f.gar ? garrisonUnits(S, f.at) : [];
  const ours = troops(S, f.armies).concat(f.help || []), theirs = troops(S, f.foes).concat(f.extra || []), get = ids => ids.map(id => armyById(S, id)).filter(Boolean);
  const mineA = get(f.armies).filter(a => a.owner === 'player'), lead = bestLeader(S, mineA, 'player'), against = bestLeader(S, get(f.foes), f.foe);
  const side = (units, gar, home, own) => {
    const g = gar ? mv(militia) : 0, k = own || (g ? (g * WAR_NUM.folk[f.wall || 0] + mv(units)) / (g + mv(units)) : 1);
    return { units: units.concat(gar ? militia : []).map(bare), mor: home ? 10 : 0, atk: k, def: k };
  };
  const me = Object.assign(side(ours, f.gar === 'me', owner === 'player' && ours.length > 0, f.heart), { owner: 'player', name: foeName(S, 'player'), cmd: f.lead || lead.cmd, spells: { ember: S.res ? S.res.ember : 0 } });
  const drake = drakeWith(S, f.foe, get(f.foes)) || (f.foe === 'dravane' && f.gar === 'foe' && f.at === 'drakespire');
  const foe = Object.assign(side(theirs, f.gar === 'foe', owner === f.foe && f.foes.length > 0, f.grim), { owner: f.foe, name: cap1(f.name || foeName(S, f.foe)), cmd: against.cmd, spells: { ember: homeEmber(S, f.foe), drake: drake ? WAR.dravane.drake : 0 } });
  return {
    seed: seed || 1, terrain: f.terrain || PROVINCES[f.at].terrain, weather: f.weather || skyAt(S, f.at), walls: f.wall || 0,
    kind: f.kind === 'stand' ? 'stand' : f.wall ? (f.me === 'att' ? 'assault' : 'defence') : 'field', playerSide: f.me, difficulty: f.easy ? 'standard' : S.opts.difficulty, [f.me]: me, [other]: foe,
  };
}
// The player's chance of winning it, 0 to 1, if the captains fight it. It is not reckoned but tried: the battle is fought a few
// times over, unseen, and the wins are counted. battle.odds() is quicker, but it was fitted to open fields between equals and
// is far out for a handful of townsfolk behind a wall (contract section 8). The answers are remembered: a screen asks again
// and again, and the same battle always has the same odds.
const TRIED = new Map(), FIRST = 12, MOST = 24;       // nine first tries called one battle in sixty "Certain" that was lost four times in ten
export function oddsOf(S, f) {
  const setup = setupOf(S, Object.assign({}, f, { easy: true })), key = JSON.stringify(setup), known = TRIED.get(key);
  if (known !== undefined) return known;
  let n = 0, won = 0;
  const some = m => { for (; n < m; n++) { setup.seed = 1 + hashSeed(key + n) % 4294967294; if (autoResolve(setup).winner === f.me) won++; } };
  some(FIRST);
  if (won && won < FIRST) some(MOST);
  const p = (won + 0.4) / (n + 0.8);
  if (TRIED.size > 80) TRIED.clear();
  TRIED.set(key, p);
  return p;
}

// ---------------------------------------------------------------------------------------- scouting
const tower = (S, p) => (mine(S, p) ? lvl(S.prov[p], 'watchtower') : 0);
const towerNear = (S, p) => [p].concat(neighbours(p)).reduce((n, x) => Math.max(n, tower(S, x)), 0);
const seesAll = (S, a) => a.owner === 'player' || friendly(S, a.owner) || (S.farsight && S.farsight[a.owner] >= S.t) || towerNear(S, a.at) >= 2;
const tens = n => Math.max(10, Math.round(n / 10) * 10);
export const reckoner = S => (working(S, 'marshal') ? holder(S, 'marshal').name : 'the captain of the guard');
// how much of an army the setup page may show: 0 the count, 1 the front, 2 both lines, 3 everything
export const scoutOf = (S, a) => (seesAll(S, a) ? 3 : towerNear(S, a.at) ? 2 : 1);

// What is known of an army that is not yours. The guess is off by one company at most, and stays the same all season.
export function estimate(S, id) {
  const a = armyById(S, id);
  if (!a) return null;
  const units = fighters(S, a), n = units.length, H = HOUSE[a.owner], who = leaderOfArmy(S, a), persona = (WAR[a.owner] || WAR.rebels).persona;
  const out = { est: [], unknown: 0, by: reckoner(S), watch: towerNear(S, a.at) || seesAll(S, a) ? n : null, leader: who.name, habit: null, exact: false };
  if (seesAll(S, a)) return Object.assign(out, { est: units.map(u => ({ type: u.type, men: u.men })), habit: HABIT[persona], exact: true });
  const guess = Math.max(1, n + (hashSeed(a.id + ':' + S.t + ':' + S.seed) % 3) - 1), sure = Math.min(n, Math.ceil(guess / 2));
  out.est = units.slice(0, sure).map(u => ({ type: u.type, men: Math.min(fullMen(u.type), tens(u.men)) }));
  out.unknown = Math.max(0, guess - sure);
  if (out.watch !== null && H) out.habit = HABIT[persona];
  return out;
}
// several armies, a story's companies and the militia together, in the same shape
export function known(S, f) {
  const parts = f.foes.map(id => estimate(S, id)).filter(Boolean), out = { est: [], unknown: 0, by: reckoner(S), watch: null, leader: '', habit: null, exact: true };
  for (const e of parts) {
    out.est = out.est.concat(e.est); out.unknown += e.unknown; out.exact = out.exact && e.exact;
    if (e.watch !== null) out.watch = (out.watch || 0) + e.watch;
    out.leader = out.leader || e.leader; out.habit = out.habit || e.habit;
  }
  if (f.extra) out.est = out.est.concat(f.extra.map(u => ({ type: u.type, men: u.men })));
  // walls and the people on them can be counted from the road
  if (f.gar === 'foe') { const g = garrisonUnits(S, f.at); out.est = out.est.concat(g.map(u => ({ type: u.type, men: u.men }))); if (out.watch !== null) out.watch += g.length; if (!parts.length) out.habit = HABIT[(WAR[f.foe] || WAR.rebels).persona]; }
  return out;
}
