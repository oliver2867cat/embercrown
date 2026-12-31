// The army's part of the end of a season (step 700), and the hosts of the first day (init 300).
import { step, init, on, raise, seasonOf, tell, clamp } from '../core.js';
import { chance } from '../rng.js';
import { HOUSES } from '../data/ids.js';
import { SEAT } from '../data/provinces.js';
import { TERRAIN } from '../data/buildings.js';
import { verb } from '../data/houses.js';
import { START_ARMY, WAR_NUM } from '../data/war.js';
import { UNIT } from '../data/units.js';
import { REFILL, companiesAt, done, heldIds, refills, setWorn } from '../ledger.js';
import { armiesOf, dropArmy, foesAt, fullMen, goHome, hostile, hurt, laySiege, muster, newArmy, open, postsOf, siegeLength, sweepEmpty, syncPower, terrainOf } from './armies.js';
import { cap1, foeName, placeOf } from './intel.js';
import { conquer, offer, rebelsWin } from './conquest.js';
import { prunePending, queueDefence } from './fight.js';
import { beset, press } from './others.js';
import { loseMen } from './actions.js';

const POWER = { varkald: 6, merrow: 6, dravane: 14, hollin: 8, sarn: 11, lanternford: 5, stonekin: 4, fens: 3 };       // only while nobody says how strong they are
init(300, 'armies', S => {
  Object.assign(S, { armies: [], pendingBattles: [], battle: null, aftermath: null, fight: null, storyFights: [], hurt: {}, captains: {} });
  newArmy(S, { owner: 'player', at: SEAT, units: START_ARMY });
  for (const h of HOUSES) {
    const x = S.houses && S.houses[h];
    if (!x) continue;
    if (typeof x.power !== 'number') x.power = POWER[h];
    muster(S, h);
    const post = postsOf(S, h);
    for (const a of armiesOf(S, h)) if (post[a.id]) a.at = post[a.id];
  }
});

const several = (n, one, more) => (n === 1 ? one : n + more);
// the share of an army that a season costs it: in camp before walls, or in winter on somebody else's land
function wear(S, a) {
  const winter = seasonOf(S.t) === 3, tough = done(S, 'standinghost') ? 0.5 : 1, hold = a.siege && hostile(S, a.owner, S.prov[a.at].owner);
  const share = hold ? (winter ? WAR_NUM.winterLoss : WAR_NUM.siegeLoss) : winter && !open(S, a.owner, a.at) ? WAR_NUM.winterLoss : 0;
  return share * TERRAIN[terrainOf(a.at)].winter * (a.owner === 'player' ? tough : 1);
}
setWorn((S, a) => { const n = wear(S, a); return n ? hurt(a.units.map(u => Object.assign({}, u)), n, true) : a.units; });

// Whoever fights for money goes first, then the dearest companies you have, until what is left can be paid. The last few stay whatever happens.
function unpaid(S, hole, ev) {
  loseMen(S, WAR_NUM.unpaid);
  const all = armiesOf(S, 'player').reduce((n, a) => n.concat(a.units.map(u => ({ a, u }))), []).sort((x, y) => (y.u.type === 'sellswords') - (x.u.type === 'sellswords') || UNIT[y.u.type].up - UNIT[x.u.type].up), gone = [];
  for (const { a, u } of all) {
    if (hole <= 0 || all.length - gone.length <= WAR_NUM.lastFew || gone.length >= WAR_NUM.leave) break;
    a.units = a.units.filter(x => x !== u); hole -= UNIT[u.type].up; gone.push(u.type);
  }
  const NUM = ['', '', 'two', 'three', 'four', 'five', 'six'], left = gone.filter((t, i) => gone.indexOf(t) === i).map(t => { const n = gone.filter(x => x === t).length; return n > 1 ? (NUM[n] || n) + ' companies of ' + UNIT[t].name : UNIT[t].one; });
  if (gone.length) sweepEmpty(S);
  tell(ev, gone.length > 1 ? 'The pay came late. ' + cap1(left.length > 1 ? left.slice(0, -1).join(', ') + ' and ' + left[left.length - 1] : left[0]) + ' have gone home over it.' : gone.length ? 'The pay came late. ' + cap1(left[0]) + ' has gone home over it.' : 'The pay came late, and one soldier in twenty did not wait for it.', 'bad', 'army');
}
step(700, 'military', (S, ev) => {
  if (S.over || !S.armies) return;
  const armies = S.armies.slice(), here = a => S.armies.indexOf(a) >= 0, winter = seasonOf(S.t) === 3;
  // A season's pay that had to come from the bank came late, and some did not wait for it.
  const gold = S.books && S.books.gold && S.books.gold.lines;
  if (gold && gold.some(l => l.k === 'arrears' && l.n > 0) && armiesOf(S, 'player').length) unpaid(S, gold.reduce((n, l) => n + (l.k === 'arrears' ? l.n : 0), 0), ev);

  // the road, the cold and the camp before the walls
  let cold = false;
  for (const a of armies) {
    if (!here(a)) continue;
    const own = a.owner === 'player', share = wear(S, a);
    if (!share || a.vanish || a.owner === 'grey') continue;
    a.units = hurt(a.units, share, true);
    if (own && winter) cold = true;
  }
  if (cold) tell(ev, 'Winter was hard on the soldiers far from home.', 'bad', 'army');

  letters(S, ev);
  sieges(S, armies, here, ev);
  if (S.over) return;
  recover(S, ev);
  settleIn(S, ev);
  for (const a of S.armies) a.moved = false;
  sweepEmpty(S); prunePending(S);
});

// A lord whom you left in his hall has old friends. While they are at war with you, or while your own Lords are sick of you, and no
// company stands there, he writes to them. That is seen a season before he opens the gate to them.
const oldFriend = (S, p) => { const h = S.prov[p].was; return h && S.houses && S.houses[h] && S.houses[h].alive !== false ? h : null; };
const wavers = (S, p) => { const x = S.prov[p], h = oldFriend(S, p); return x.how === 'spare' && !!h && !companiesAt(S, p) && (S.houses[h].status === 'war' || (S.houses[h].status === 'peace' && S.estates && S.estates.lords < 30)); };
function letters(S, ev) {
  for (const p of heldIds(S)) {
    const x = S.prov[p];
    if (!wavers(S, p)) { if (x.turn) { delete x.turn; tell(ev, 'The lord of ' + placeOf(p) + ' has stopped writing letters.', 'good', 'lords'); } continue; }
    if (x.turn) { delete x.turn; tell(ev, 'The lord of ' + placeOf(p) + ' has opened its gates to ' + foeName(S, oldFriend(S, p)) + '.', 'bad', 'lords'); conquer(S, p, oldFriend(S, p), 'treaty', ev); } else if (chance(S, WAR_NUM.turn)) x.turn = S.t + 1;
  }
}
on('dangers', (S, b) => {
  if (S.armies) for (const p of heldIds(S)) if (S.prov[p].turn && wavers(S, p)) b.out.push({ id: 'letters_' + p, k: 'letters', p, t: S.t + 1, text: 'The lord of ' + placeOf(p) + ' is writing to ' + foeName(S, oldFriend(S, p)) + '. A company there would keep him honest. Without one he will open the gates to them.', bad: true, fatal: false, icon: 'lords' });
});

function sieges(S, armies, here, ev) {
  const fallen = {}, inside = {};
  let day = null;
  for (const a of armies) {
    if (!here(a) || !a.siege) continue;
    const p = a.siege.p, o = S.prov[p].owner;
    if (a.at !== p || !hostile(S, a.owner, o)) { a.siege = null; continue; }
    if (S.pendingBattles.some(b => b.attacker === a.id)) continue;
    if (o === 'player' && a.owner !== 'grey' && !inside[p]) inside[p] = a;
    if (a.owner !== 'player' && a.siege.since === S.t) continue;          // the ring closes; the defender has a season to break it
    a.siege.turns += 1;
    if ((a.siege.turns >= siegeLength(S, p, a.owner) || a.siege.open) && !fallen[p]) fallen[p] = a;
    else if (a.owner === 'player' && !day && !S.flags.last_season) day = { p, army: a.id };
  }
  for (const p of Object.keys(fallen)) {
    const a = fallen[p];
    if (!here(a) || !a.siege || !hostile(S, a.owner, S.prov[p].owner)) continue;
    if (a.owner === 'player') { offer(S, p); tell(ev, placeOf(p) + ' has opened its gates to you.', 'good', 'fort'); } else if (a.owner === 'rebels') rebelsWin(S, p, ev);
    else { for (const x of armiesOf(S, a.owner)) if (x.siege && x.siege.p === p) x.siege = null; conquer(S, p, a.owner, 'siege', ev); }
  }
  // one day before the walls is told at court, for as long as it lasts
  if (day && !fallen[day.p]) raise(S, 'siege_day', day, false, ev);
  // and so is one behind your own
  if (!S.over && !S.flags.last_season) for (const p of Object.keys(inside)) if (!fallen[p]) raise(S, p === SEAT ? 'ring_day' : 'ring_letter', Object.assign({ p, army: inside[p].id }, S.houses && S.houses[inside[p].owner] ? { h: inside[p].owner } : {}), false, ev);
}

// Recruits finish, the wounded come back, and hired captains leave when their time is up.
function recover(S, ev) {
  const mine = refills(S, S.res.gold, S.manpower), bill = mine.reduce((n, x) => n + x.gold, 0);
  let trained = 0, left = 0;
  for (const x of mine) { x.u.men = Math.min(fullMen(x.u.type), Math.round(x.u.men + x.gap * fullMen(x.u.type))); S.manpower = clamp(Math.round((S.manpower - x.man) * 100) / 100, 0, 1e9); }
  S.res.gold -= bill;
  if (bill && S.books && S.books.gold) S.books.gold.lines.push({ k: 'refill', label: REFILL, n: -bill });
  for (const a of S.armies) {
    const own = a.owner === 'player';
    for (const u of a.units) {
      if (u.ready > S.t) { if (u.ready <= S.t + 1) { delete u.ready; if (own) trained++; } continue; }
      delete u.ready;
      if (!own && a.owner !== 'grey' && !a.vanish) u.men = Math.min(fullMen(u.type), Math.round(u.men + WAR_NUM.recover * fullMen(u.type)));
    }
    const stay = a.units.filter(u => u.until === undefined || u.until > S.t + 1);
    left += a.units.length - stay.length; a.units = stay;
  }
  sweepEmpty(S);
  for (const h of HOUSES) syncPower(S, h);
  if (trained) tell(ev, several(trained, 'A new company has', ' new companies have') + ' finished training.', 'good', 'army');
  if (left) tell(ev, several(left, 'A company of sellswords has', ' companies of sellswords have') + ' served out the contract and gone.', 'neutral', 'army');
}

// Nobody stands in a land where he has no business: enemies lay siege or fight, guests who have outstayed a pact go home.
function settleIn(S, ev) {
  for (const a of S.armies.slice()) {
    if (S.armies.indexOf(a) < 0 || S.pendingBattles.some(b => b.attacker === a.id)) continue;
    if (a.vanish) { dropArmy(S, a); continue; }
    if (a.siege || open(S, a.owner, a.at)) {
      if (!a.siege && a.owner !== 'player' && foesAt(S, a.owner, a.at).some(x => x.owner === 'player')) queueDefence(S, a, a.at);
      continue;
    }
    const o = S.prov[a.at].owner;
    if (!hostile(S, a.owner, o)) goHome(S, a);
    else if (a.owner === 'player') { if (S.prov[a.at].fort && !(S.aftermath && S.aftermath.p === a.at)) laySiege(S, a, a.at); }
    else if (o === 'player') { if (S.prov[a.at].fort || a.owner === 'rebels') { laySiege(S, a, a.at); beset(S, a.owner, a.at, ev); } else queueDefence(S, a, a.at); }
    else if (foesAt(S, a.owner, a.at).length) goHome(S, a); else press(S, a, a.at, ev);
  }
}
