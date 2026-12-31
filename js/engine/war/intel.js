// What is known of the other side, and how a fight would go. Pure: nothing here changes S.
//
// Numbers from here are honest: the odds are the ones a battle left to the captains is really fought at (decisions.md 3.3).
// What may be wrong is the count of an army nobody has a clear view of, and then it is wrong for everybody alike. Where a watchtower
// has counted too, an honest marshal says the same number. SPOILER: a false one makes the army of his friends a third smaller.
import { seasonOf } from '../core.js';
import { hashSeed } from '../rng.js';
import { autoBegin, autoGo, deployment, weatherFor } from '../battle.js';
import { COMMANDERS, FORMS, WAR, STAND, TERRAIN, TYPES, WEATHER } from '../data/combat.js';
import { holdAt, standGrim, sideValue } from '../battle/auto.js';
import { HABIT, GROUND, GROUND_NAME, SKYLINE, SKY_NAME, WALLS } from '../data/battle-lines.js';
import { PROVINCES, SEAT_OF, neighbours } from '../data/provinces.js';
import { HOUSE, ownerName } from '../data/houses.js';
import { friendly, lvl, mine } from '../ledger.js';
import { working } from '../council.js';
import { holder } from '../data/people.js';
import { FIRST_MOVES, WAR_NUM } from '../data/war.js';
import { LABELS } from '../data/north.js';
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
const WORDS = [[0.95, 'Certain'], [0.8, 'Very likely'], [0.62, 'Likely'], [0.4, 'Even odds'], [0.2, 'Unlikely'], [0.06, 'Long odds'], [-1, 'Hopeless']];
export const oddsText = p => WORDS.filter(w => Math.round(p * 100) / 100 >= w[0])[0][1];
// takes a share from 0 to 1, or an answer of oddsOf(), which it gives back as it is
export const chance = p => (p && typeof p === 'object' ? p : { odds: p, percent: Math.round(p * 100), word: oddsText(p), sure: true });

// ---------------------------------------------------------------------------------------- the setup of a battle
// A plan of a fight, f: { kind, at, me: 'att' | 'def', armies: [ids on the player's side], foes: [ids], foe: owner,
//   gar: 'me' | 'foe' | null (whose militia is there), wall: 0 to 3, extra, help: their and your companies out of no army,
//   heart?, grim?: what the last evening makes of your side and of theirs (north/last.js),
//   terrain?, weather?, name?, easy? (the captains fight it: at standard, whatever the reign is played at) }
// Kept in S.fight while it is fought. setupOf turns it into what js/engine/battle.js wants.
export const troops = (S, ids) => ids.map(id => armyById(S, id)).filter(Boolean).reduce((l, a) => l.concat(fighters(S, a)), []);
// your own companies in this fight. f.only: the ids of those there was room for
export const taking = (S, f) => troops(S, f.armies).filter(u => !f.only || f.only.indexOf(u.id) >= 0);
const bare = u => ({ id: u.id === undefined ? null : u.id, type: u.type, men: u.men, xp: u.xp || 0 });
const homeEmber = (S, h) => { const p = S.prov[SEAT_OF[h]]; return p && (p.owner !== h || p.hearth === 'dark' || p.hearth === 'quenched') ? 0 : (WAR[h] && WAR[h].ember) || 0; };
export function setupOf(S, f, seed) {
  const other = f.me === 'att' ? 'def' : 'att', owner = S.prov[f.at].owner, militia = f.gar ? garrisonUnits(S, f.at) : [];
  const ours = taking(S, f).concat(f.help || []), theirs = troops(S, f.foes).concat(f.extra || []), get = ids => ids.map(id => armyById(S, id)).filter(Boolean);
  const mineA = get(f.armies).filter(a => a.owner === 'player'), lead = bestLeader(S, mineA, 'player'), against = bestLeader(S, get(f.foes), f.foe);
  const side = (units, gar, home, own) => {
    const g = gar ? mv(militia) : 0, k = own || (g ? (g * WAR_NUM.folk[f.wall || 0] + mv(units)) / (g + mv(units)) : 1);
    return { units: units.concat(gar ? militia : []).map(bare), mor: home ? 10 : 0, atk: k, def: k };
  };
  const me = Object.assign(side(ours, f.gar === 'me', owner === 'player' && ours.length > 0, f.heart), f.form ? { form: f.form } : {}, { owner: 'player', name: foeName(S, 'player'), cmd: f.lead || lead.cmd, spells: { ember: S.res ? S.res.ember : 0 } });
  const drake = drakeWith(S, f.foe, get(f.foes)) || (f.foe === 'dravane' && f.gar === 'foe' && f.at === 'drakespire');
  const foe = Object.assign(side(theirs, f.gar === 'foe', owner === f.foe && f.foes.length > 0, f.grim), { owner: f.foe, name: cap1(f.name || foeName(S, f.foe)), cmd: against.cmd, spells: { ember: homeEmber(S, f.foe), drake: drake ? WAR.dravane.drake : 0 } });
  if (f.kind === 'bridge' && S.stats && !S.stats.battlesWon && !S.stats.battlesLost) foe.only = FIRST_MOVES;
  if (f.waves) return standSetup(S, f, { seed: seed || 1, terrain: f.terrain || PROVINCES[f.at].terrain, weather: f.weather || 'snow', walls: f.wall || 0, kind: 'stand', playerSide: f.me, difficulty: f.easy ? 'standard' : S.opts.difficulty, [f.me]: me, [other]: foe }, me, foe);
  return {
    seed: seed || 1, terrain: f.terrain || PROVINCES[f.at].terrain, weather: f.weather || skyAt(S, f.at), walls: f.wall || 0,
    kind: f.kind === 'stand' ? 'stand' : f.wall ? (f.me === 'att' ? 'assault' : 'defence') : 'field', playerSide: f.me, difficulty: f.easy ? 'standard' : S.opts.difficulty, [f.me]: me, [other]: foe,
  };
}
// Why an attack looks no better than it does, in at most two reasons, and what would help most. Said only where the odds are not good.
const skillOf = side => ((typeof side.cmd === 'string' ? COMMANDERS[side.cmd] : side.cmd) || {}).skill || 3;
// how much stronger, in a measure one can picture; null when there is little in it
const STRONGER = [[3.6, 'they are many times as strong as you'], [2.5, 'they are about three times as strong as you'], [1.75, 'they are about twice as strong as you'], [1.42, 'they are half as strong again as you'],
  [1.28, 'they are stronger than you by about a third'], [1.15, 'they are stronger than you by about a fifth'], [1.06, 'they are stronger than you by about a tenth']];
const stronger = r => (STRONGER.filter(x => r >= x[0])[0] || [0, null])[1];
// percent: your chance, once it is known. Two sides who look nearly alike do not win by turns: whoever is a little better led, or a little
// stronger, wins most of the time. Nobody expects that, so it is said, from the very number that stands above it.
export function whyPoor(S, f, ring, percent) {
  const x = setupOf(S, f, 1), me = x[f.me], foe = x[f.me === 'att' ? 'def' : 'att'], a = sideValue(me.units), b = sideValue(foe.units), r = a ? b * (foe.atk || 1) / (a * (me.atk || 1)) : 9, T = TERRAIN[x.terrain] || {}, W = WEATHER[x.weather] || {};
  const part = c => (a ? sideValue(me.units.filter(u => TYPES[u.type].cls === c)) / a : 0), why = [], help = [], say = l => (l.length > 1 ? l[0] + ', and ' + l[1] : l[0]);
  if (stronger(r)) why.push(stronger(r));
  if (x.walls) why.push('they stand behind walls');
  if (foe.spells && foe.spells.drake) why.push('their dragon will be there');
  if (part('cav') >= 0.34 && T.cavChg < 0.6) why.push('horsemen are little use on this ground');
  if (part('rng') >= 0.34 && (T.mis < 1 || W.mis < 1)) why.push('your archers cannot see far today');
  if (skillOf(foe) - skillOf(me) >= 2) why.push('they have the better captain');
  if (!why.length) why.push(foe.mor > 0 ? 'they fight on their own ground' : 'the two sides are about equal');
  if (r >= 1.06 || !x.walls) help.push('more companies');
  if (x.walls && !me.units.some(u => u.type === 'siege')) help.push('siege engines');
  if (x.walls && ring) help.push('a siege instead of a storm');
  const enough = percent < 20 && r < 1.75 ? ' That is enough: they would win this battle ' + (percent < 6 ? 'nearly every time' : ['eight', 'nine'][percent < 15 ? 1 : 0] + ' times in ten') + '.' : '';
  return cap1(say(why.slice(0, 2))) + '.' + enough + ' What would help: ' + (help.length > 1 ? help.slice(0, -1).join(', ') + ' or ' + help[help.length - 1] : help[0]) + '.';
}
// The last stand. Ten companies stand on the wall and behind it when it begins; everybody else comes up while it is being fought,
// friends one after the other. The others come in waves. f.helps: [{ at, text, house, name, units, own? }], own: a share of those of
// your own for whom there was no room; f.waves: [{ at, text, units }] after the first, which is f.extra.
//
// What they are worth there: horse, about a third of what it is in a field (3, 6 and 11 companies of knights, 240 battles each: told 73%
// and held 74, 75 and 73%). Of a crowd that waits in the yard only the best five of each group are counted, because most never get to fight.
const onWall = (units, late) => units.reduce((n, u) => n + sideValue([u]) * (TYPES[u.type].cls === 'cav' ? 0.35 : 1), 0) * (late || 1);
function standSetup(S, f, x, me, foe) {
  const all = me.units, worthOf = u => onWall([u]), use = h => (h.own ? h.units.slice().sort((a, b) => worthOf(b) - worthOf(a)).slice(0, 5) : h.units),
     bows = u => TYPES[u.type].cls === 'rng', best = all.slice().sort((a, b) => worthOf(b) - worthOf(a));
  const shots = best.filter(bows).slice(0, 3), first = shots.concat(best.filter(u => !bows(u)).slice(0, 10 - shots.length)), rest = best.filter(u => first.indexOf(u) < 0);
  const own = f.helps.filter(h => h.own).length, help = f.helps.map((h, i) => Object.assign({ kind: 'help', own: h.own, side: f.me, at: h.at, text: h.text, house: h.house || null, name: h.name || '' }, { units: h.own ? rest.filter((u, k) => k % own === h.own - 1) : h.units.map(bare) })).filter(h => h.units.length);
  me.units = all.filter(u => first.indexOf(u) >= 0);
  me.tire = f.tire; me.mor = 10; me.atk = me.def = 1;
  const late = help.reduce((n, h) => n + onWall(use(h), 1 - h.at / STAND.last), 0), they = foe.units.concat(...f.waves.map(w => w.units));
  foe.atk = f.grim || standGrim({ me: onWall(me.units), late, help: help.reduce((n, h) => n + use(h).length, 0), foe: sideValue(they), n: they.length, first: sideValue(foe.units), stout: f.stout, wall: x.walls }, f.ready);
  foe.def = Math.pow(foe.atk, STAND.guard);
  return Object.assign(x, { stout: f.stout, last: STAND.last, script: help.concat(f.waves.map(w => ({ kind: 'wave', side: f.me === 'att' ? 'def' : 'att', at: w.at, text: w.text, units: w.units.map(bare) }))) });
}
// The player's chance of winning it, if the captains fight it. It is not reckoned but tried: the battle is fought over and over,
// unseen, and the wins are counted. battle.odds() is quicker, but it was fitted to open fields between equals and is far out for a
// handful of townsfolk behind a wall (contract section 8).
//
// Thirty-two battles are more than a phone can fight at once, so they are fought a slice at a time: every call goes on where the last
// one stopped, for about SLICE milliseconds, and the answer gets better until `sure`. The same battle always comes to the same
// answer, however it was sliced. Where there is no screen to keep alive (tests, tools), or with `all`, a call finishes at once.
// These answers live outside S: nothing in the rules may depend on one that is not asked for with `all`.
const TRIED = new Map(), TRIES = 32, PLAIN = 16, LEAST = 6, SLICE = 11, STEP = 40;
// enough, when the battle has been fought TRIES times, or PLAIN times and always with the same end
const enough = T => T.n >= TRIES || (T.n >= PLAIN && (T.won === 0 || T.won === T.n));
let atOnce = typeof document === 'undefined';
export const thorough = on => { atOnce = !!on; };           // for a test of the sliced way
const clock = () => (typeof performance !== 'undefined' && performance.now ? performance.now() : 0);
// how long one call may go on: a function that says whether there is time for another step
const patience = all => { const from = clock(); let steps = 0; return () => { const ok = all || atOnce || !steps || (clock() - from < SLICE && steps < 200); steps++; return ok; }; };
// line: one of the four formations by name, or the places of a line laid out by hand
function tried(setup, me, line, time, most) {
  const base = JSON.stringify(setup), form = typeof line === 'string', key = base + (form ? line : JSON.stringify(line));
  let T = TRIED.get(key);
  if (!T) {
    if (TRIED.size > 90) for (const k of Array.from(TRIED.keys()).slice(0, 45)) TRIED.delete(k);
    T = { n: 0, won: 0, ends: [], B: null }; TRIED.set(key, T);
  }
  // the same seeds for every line-up of one battle, so that what changes in the answer is the line-up and not the luck
  while (!enough(T) && T.n < (most || TRIES) && time()) {
    if (!T.B) T.B = autoBegin(Object.assign({}, setup, { seed: 1 + hashSeed(base + T.n) % 4294967294 }, form ? { [me]: Object.assign({}, setup[me], { form: line }) } : {}), form ? null : line, me);
    const w = autoGo(T.B, STEP);
    if (w) { T.n++; if (w === me) T.won++; T.ends.push(T.B.res.resolve[0] - T.B.res.resolve[1]); T.B = null; }
  }
  return T;
}
// How the first n battles ended: how much more heart was left in your side (side 0) than in theirs. A few battles tell more by this
// than by who won them. Never more than n of them are looked at, even if more were fought, because somebody has asked for the odds of
// one line-up on its own page: what the captains choose must not depend on which pages were open.
const lead = (T, n) => T.ends.slice(0, n).reduce((a, x) => a + x, 0) / n;
// The captains line the companies up in whichever of the four ways goes best. In each round those still in are fought for as many
// battles, and the best go on to the next; the last one is then fought until the answer is good. Anything but the shield wall has to be
// better by more than MARGIN. { form, T }, or { T } while they are still comparing.
const ROUNDS = [[4, 4], [2, 10]], MARGIN = 0.05;
function choose(setup, me, time) {
  let l = FORMS;
  for (const [keep, most] of ROUNDS) {
    l = l.slice(0, keep); const T = l.map(form => tried(setup, me, form, time, most));
    if (T.some(x => x.n < most)) return { T: T[0] };
    l = l.map((form, i) => [form, lead(T[i], most) + (form === FORMS[0] ? MARGIN : 0), i]).sort((a, b) => b[1] - a[1] || a[2] - b[2]).map(x => x[0]);
  }
  return { form: l[0] };
}
function best(setup, me, time) {
  const c = choose(setup, me, time);
  return c.form ? { form: c.form, T: tried(setup, me, c.form, time) } : c;
}
function answer(S, f, T, open_) {
  // Fewer than LEAST battles tell nothing: the answer is `early` then, and no screen shows a figure. (A quick reckoning used to stand in
  // for them. It said "hopeless" of one defence in ten that was as good as certain.)
  const done = !open_ && enough(T), weight = done ? 1 : 2, x = chance((T.won + weight * 0.5) / (T.n + weight));
  if (f.kind === 'stand') x.word = readyWord(S);              // the last one is never certain and never hopeless
  x.sure = done;
  if (!done && T.n < LEAST) x.early = true;
  return x;
}
const readyWord = S => { const G = S.grey, r = G && G.day ? G.day.ready : 0; return LABELS.filter(l => r >= l[0])[0][1]; };
// The last stand is weighed so that readiness is the truth about it (standGrim), and its word is the readiness label.
const lastOdds = f => { const x = chance(holdAt(f.ready)); x.word = LABELS.filter(l => f.ready >= l[0])[0][1]; return x; };
export function oddsOf(S, f, all) {
  if (f.waves) return lastOdds(f);
  const b = best(setupOf(S, plain(f)), f.me, patience(all));
  const x = answer(S, f, b.T, !b.form);
  if (!b.form) x.lined = false;                              // they do not know yet how they will stand
  return x;
}
const plain = f => { const x = Object.assign({}, f, { easy: true }); delete x.form; return x; };
// How the captains will line up, for a battle that is about to begin. It is the way the odds above were counted for.
export const formOf = (S, f) => (f.waves || f.kind === 'stand' ? null : choose(setupOf(S, plain(f)), f.me, patience(true)).form);
// The same while a battle is being lined up on the screen: for the placing and the formation as they are now. Null once it has begun.
export function battleOdds(S) {
  const f = S.fight, B = S.battle;
  if (!f || !B || B.phase !== 'deploy') return null;
  if (f.waves) return lastOdds(f);
  const d = deployment(B, f.me);
  return answer(S, f, tried(setupOf(S, plain(f)), f.me, d.form || { front: d.front, support: d.support, reserve: d.reserve }, patience(false)));
}

// ---------------------------------------------------------------------------------------- scouting
const tower = (S, p) => (mine(S, p) ? lvl(S.prov[p], 'watchtower') : 0);
const towerNear = (S, p) => [p].concat(neighbours(p)).reduce((n, x) => Math.max(n, tower(S, x)), 0);
const seesAll = (S, a) => a.owner === 'player' || friendly(S, a.owner) || (S.farsight && S.farsight[a.owner] >= S.t) || towerNear(S, a.at) >= 2;
const tens = n => Math.max(10, Math.round(n / 10) * 10);
export const reckoner = S => (working(S, 'marshal') ? holder(S, 'marshal').name : 'the captain of the guard');
// the count of an army that is not yours, in the words that every page uses for it
export const reckoned = (n, by) => (n ? 'About ' + (n === 1 ? 'one company' : n + ' companies') + ', by ' + by + '\'s reckoning' : 'Nobody has counted it');
// how much of an army the setup page may show: 0 the count, 1 the front, 2 both lines, 3 everything
export const scoutOf = (S, a) => (seesAll(S, a) ? 3 : towerNear(S, a.at) ? 2 : 1);

// What is known of an army that is not yours. The guess is off by one company at most, and stays the same all season; it is right
// where a watchtower sees them.
export function estimate(S, id) {
  const a = armyById(S, id);
  if (!a) return null;
  const units = fighters(S, a), n = units.length, H = HOUSE[a.owner], who = leaderOfArmy(S, a), persona = (WAR[a.owner] || WAR.rebels).persona;
  const out = { est: [], unknown: 0, by: reckoner(S), watch: towerNear(S, a.at) || seesAll(S, a) ? n : null, leader: who.name, habit: null, exact: false };
  if (seesAll(S, a)) return Object.assign(out, { est: units.map(u => ({ type: u.type, men: u.men })), habit: HABIT[persona], exact: true });
  const T = S.traitor, kind = out.watch !== null && a.owner === 'dravane' && !!T && T.seat === 'marshal' && !T.exposed && !T.struck && working(S, 'marshal') && holder(S, 'marshal').id === 'brannoch';
  const guess = Math.max(1, kind ? Math.min(n - 1, Math.round(n * 2 / 3)) : out.watch !== null ? n : n + (hashSeed(a.id + ':' + S.t + ':' + S.seed) % 3) - 1), sure = Math.min(n, Math.ceil(guess / 2));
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
