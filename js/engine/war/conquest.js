// What becomes of a taken province: who owns it, what the loser feels, where the beaten go, and when a reign ends over it.
import { action, applyEffects, emit, say, tell, cue, chron, raise, clamp, pictureOf, signsOnCard } from '../core.js';
import { PROVINCES, SEAT, SEAT_OF, isProvince } from '../data/provinces.js';
import { HOUSES } from '../data/ids.js';
import { TAKEN } from '../data/buildings.js';
import { INTO, SAY } from '../data/north.js';
import { r2 } from '../ledger.js';
import { fmt } from '../events.js';
import { placeLine } from '../data/places.js';
import { CHOICES, YOURS } from '../data/war.js';
import { takeProvince } from '../economy.js';
import { endReign } from '../season.js';
import { has } from '../ledger.js';
import { KNOWN_AS, verb } from '../data/houses.js';
import { prunePending } from './fight.js';
import { armiesOf, armiesAt, armyById, besiegers, dropArmy, fallBack, hostile, isHouse, muster, open, removeArmies } from './armies.js';
import { cap1, foeName, placeOf } from './intel.js';

// Season steps speak in the dawn report, everything else in a toast. S.dawn stands only while a season is being ended.
export const inSeason = S => !!S.dawn;
export function news(S, ev, text, tone, icon, more) { if (inSeason(S)) tell(ev, text, tone, icon || 'attack', null, more); else say(ev, text, tone); }

// whom a province goes back to when it breaks free
export const formerOwner = (S, p) => {
  const h = S.prov[p].was || PROVINCES[p].owner;
  return isHouse(h) && S.houses && S.houses[h] && S.houses[h].alive !== false ? h : 'fens';
};
const landsOf = (S, h) => Object.keys(S.prov).filter(p => S.prov[p].owner === h);

// The loser's half: tired of war, poorer by a seat, or gone altogether.
function bereave(S, h, p, to, ev) {
  const x = S.houses && S.houses[h];
  if (!x || x.alive === false) return;
  x.exhaustion = (x.exhaustion || 0) + 10;
  if (to === 'player') x.score = (x.score || 0) + 15;
  if (!landsOf(S, h).length) {
    x.alive = false; x.power = 0;
    removeArmies(S, h);
    S.pendingBattles = (S.pendingBattles || []).filter(b => armyById(S, b.attacker));
    news(S, ev, cap1(foeName(S, h)) + (KNOWN_AS[h] ? ', ' + KNOWN_AS[h] + ',' : '') + verb(h, ' has lost the last of its land. Its army has broken up.', ' have lost the last of their land. Their army has broken up.'), 'neutral', 'attack');
    chron(S, cap1(foeName(S, h)) + verb(h, ' lost the last of its land.', ' lost the last of their land.'), 'war');
  } else if (SEAT_OF[h] === p && typeof x.power === 'number') { x.power = Math.ceil(x.power / 2); muster(S, h); }
}
// everyone who can no longer stand in p goes somewhere he can
function clear(S, p) {
  for (const a of armiesAt(S, p)) {
    if (a.siege && a.siege.p === p && !hostile(S, a.owner, S.prov[p].owner)) a.siege = null;
    if (!a.siege && !open(S, a.owner, p) && a.owner !== 'grey') { if (a.vanish) dropArmy(S, a); else fallBack(S, a, p); }
  }
}

// A province changes hands between others, or is lost by the player. how: 'field', 'assault', 'siege', 'revolt', 'treaty' ...
export function conquer(S, p, owner, how, ev) {
  if (!isProvince(p) || !S.prov[p]) return;
  if (owner === 'player') { take(S, p, how, ev); return; }
  const pr = S.prov[p], from = pr.owner;
  if (from === owner) return;
  const by = foeName(S, owner);
  Object.assign(pr, { owner, how: how || 'field', held: 0, build: null, bound: false, bless: false, rage: 0, withhold: false, grey: owner === 'grey' });
  if (from === 'player') {
    if (owner !== 'grey') pr.was = 'player';
    S.stats.lost = (S.stats.lost || 0) + 1;
    const x = S.houses && S.houses[owner];
    if (x) x.score = (x.score || 0) - 15;
    if (S.aftermath && S.aftermath.p === p) S.aftermath = next(S);
    news(S, ev, placeOf(p) + ' has fallen to ' + by + '.', 'bad', 'fort'); cue(ev, 'bad');
    chron(S, placeOf(p) + ' was lost to ' + by + '.', 'war');
  } else {
    bereave(S, from, p, owner, ev);
    if (owner !== 'grey') { news(S, ev, cap1(by) + verb(owner, ' has', ' have') + ' taken ' + placeOf(p) + ' from ' + foeName(S, from) + '.', 'neutral', 'attack'); chron(S, cap1(by) + ' took ' + placeOf(p) + '.', 'war'); }
  }
  clear(S, p);
  emit('conquest', S, { p, from, to: owner, how: how || 'field' }, ev);
  // Inside a season step 800 ends the reign for this. At dawn nobody else would.
  if (p === SEAT && from === 'player' && !inSeason(S) && !S.over && !S.flags.walls_fell) endReign(S, owner === 'grey' ? 'ash' : 'conquered', ev);
}

// ---------------------------------------------------------------------------------------- the player's own conquests
const next = S => { const q = S.aftermath && S.aftermath.next; return q && q.length ? { kind: 'conquest', p: q[0].p, from: q[0].from, next: q.slice(1) } : null; };
// A province has opened its gates. Nothing is taken until the ruler has said how.
export function offer(S, p) {
  const from = S.prov[p].owner, A = S.aftermath;
  if (from === 'player' || (A && (A.p === p || (A.next || []).some(x => x.p === p)))) return;
  if (A) A.next = (A.next || []).concat({ p, from }); else S.aftermath = { kind: 'conquest', p, from, next: [] };
}
export const choicesAt = p => (has(p, 'ruin') || has(p, 'greyed') ? ['occupy'] : ['spare', 'occupy', 'sack']);
export function take(S, p, k, ev) {
  const from = S.prov[p].owner, name = placeOf(p), how = choicesAt(p).indexOf(k) >= 0 ? k : 'occupy';
  if (from === 'player') return null;
  const mist = from === 'grey' ? mistNote(S, p) : null, name_ = [S.honor, S.dread];
  const loot = takeProvince(S, p, how, ev), T = TAKEN[how], st = S.stats;
  S.prov[p].was = from;
  if (mist) { [S.honor, S.dread] = name_; wake(S, p, how, mist, loot); }
  st.taken = (st.taken || 0) + 1;
  if (how === 'sack') st.sacked = (st.sacked || 0) + 1;
  if (how === 'occupy') st.occupied = (st.occupied || 0) + 1;
  for (const h of HOUSES) {
    const x = S.houses && S.houses[h], n = h === from ? T.rel : how === 'sack' && !mist ? T.others : 0;
    if (x && x.alive !== false && n) x.rel = clamp(x.rel + n, -100, 100);
  }
  bereave(S, from, p, 'player', ev);
  for (const a of armiesOf(S, 'player')) if (a.siege && a.siege.p === p) a.siege = null;
  clear(S, p);
  say(ev, mist ? fill(SAY.out, name) : how === 'sack' ? name + ' is yours, what is left of it. ' + loot.gold + ' gold and ' + loot.mat + ' materials were carried off.' : name + ' is yours.', how === 'sack' ? 'warn' : 'good');
  cue(ev, how === 'sack' ? 'ash' : 'horn');
  chron(S, mist ? fill(SAY.outChron, name) : (PROVINCES[p].owner === 'player' ? { spare: name + ' was won back, and nobody was punished.', occupy: name + ' was won back for the crown.', sack: name + ' was won back, and burned for three days.' }
    : { spare: name + ' was taken, and its lords kept their halls.', occupy: name + ' was taken for the crown.', sack: name + ' was taken, and burned for three days.' })[how], 'war');
  emit('conquest', S, { p, from, to: 'player', how }, ev);
  return loot;
}
// Fetched back out of the mist: one in ten of its people, one building that still has a roof, and nobody's anger.
const fill = (text, name) => text.replace('{p}', name);
export const mistNote = (S, p) => (S.grey && S.grey.lost && S.grey.lost[p]) || { t: S.t, pop: PROVINCES[p].pop, b: {}, from: PROVINCES[p].owner };
export const mistPeople = (S, p, how) => r2(Math.max(0.5, mistNote(S, p).pop * INTO.people * (how === 'spare' ? 1.5 : 1)));
function wake(S, p, how, note, loot) {
  const x = S.prov[p], left = how === 'sack' || note.left ? null : Object.keys(note.b || {}).sort((a, b) => note.b[b] - note.b[a])[0];
  const mine_ = PROVINCES[p].owner === 'player';
  Object.assign(x, { pop: mistPeople(S, p, how), b: left ? { [left]: 1 } : {}, unrest: 10, gloom: 0, was: mine_ ? undefined : isHouse(note.from) ? note.from : PROVINCES[p].owner });
  if (mine_) { x.how = 'core'; delete x.was; }
  if (how === 'sack') { const n = INTO.strip; loot.gold += n; loot.mat += n; S.res.gold += n; S.res.mat += n; }
  if (S.grey) { S.grey.regained = (S.grey.regained || 0) + 1; delete (S.grey.lost || {})[p]; }
  S.stats.fromMist = (S.stats.fromMist || 0) + 1;
}
let after = () => {};                       // what story.js wants done when the table is clear again
export const whenClear = fn => { after = fn; };
export const tableClear = (S, ev) => after(S, ev);

action('aftermath', {
  gates: ['aftermath'],
  check(S, a) {
    if (typeof a.k !== 'string' || !CHOICES[a.k] || !Object.prototype.hasOwnProperty.call(CHOICES, a.k)) return 'Choose what becomes of the province.';
    return choicesAt(S.aftermath.p).indexOf(a.k) < 0 ? 'There is nobody left there to spare, and nothing to carry off.' : null;
  },
  run(S, a, ev) {
    const p = S.aftermath.p, from = S.prov[p].owner;
    S.aftermath = next(S);
    const n = ev.length, loot = take(S, p, a.k, ev), text = fmt(S, { p }, placeLine(S, a.k, { p, from }));
    // no page shows a line of the report outside a season: what the bank and a prisoner have to say about it stands on the page itself
    const also = ev.slice(n).filter(e => e.t === 'report').map(e => '\n' + e.text).join('');
    // the ruler sees what came of it, like any other answer (not when a second town is waiting with its gates open)
    if (loot && text && !S.outcome && !S.aftermath && !S.over) {
      const sack = a.k === 'sack', chips = [[loot.gold, 'gold', 'gold'], [loot.mat, 'materials', 'mat']].filter(x => sack && x[0] > 0).map(x => ({ text: '+' + x[0] + ' ' + x[1], tone: 'good', icon: x[2] }));
      S.outcome = { id: 'taken', k: a.k, title: placeOf(p), scene: sack ? 'burning' : has(p, 'ruin') ? 'ruin' : a.k === 'spare' ? 'feast' : pictureOf(S, 'village'), speaker: 'none', said: '\u201C' + (PROVINCES[p].owner === 'player' && from !== 'grey' ? YOURS : CHOICES)[a.k].label + '\u201D', text: text + also, chips, more: false };
      signsOnCard(S, ev, n);                     // the land that was promised to somebody, say
    }
    prunePending(S);                        // whoever was on his way to fight for it has gone home: nobody may wait for an answer to that
    tableClear(S, ev);
  },
});

// Rebels who were left alone: conquered land goes back to whoever had it, your own land becomes the People's Rising.
export function rebelsWin(S, p, ev) {
  const core = S.prov[p].how === 'core' || p === SEAT;
  for (const a of besiegers(S, p)) if (a.owner === 'rebels') dropArmy(S, a);
  if (!core) { conquer(S, p, formerOwner(S, p), 'revolt', ev); return; }
  S.prov[p].unrest = 75; S.prov[p].rage = 0;
  news(S, ev, 'The rebels hold the streets of ' + placeOf(p) + ', and they are not going home.', 'bad', 'unrest');
  if ((S.oaths || []).some(o => o.id === 'relief' && o.status === 'open' && o.mark === p)) applyEffects(S, [{ breakOath: 'relief' }], { p }, ev);      // somebody had promised to come
  if (S.seenEv) delete S.seenEv.commons_break;                  // they hold the streets: this one can't wait until the last rising is forgotten
  raise(S, 'commons_break', { p }, true, ev);
}
