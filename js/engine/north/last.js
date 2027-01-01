// The last act, from the day the date is known to the last card (systems.md 8.6, decisions.md 1.11 and 1.12).
//
// S.grey.stage says how far the last evening has come. It is moved on by whatever the ruler finishes, one step at a time, and
// everything between two steps lies in S, so a save made anywhere resumes exactly:
//   null -> 'first' -> 'wall' -> 'evening' -> 'stand' -> 'fire'
//   first   the wave at Lastlight, the night before: fought if the largest army is there, else told by the watch book (two_hundred)
//   the_wall, last_evening   cards                 stand   the battle at Cinderfell
//   fire    last_fire; from there the cards lead on by themselves to an ending
// S.grey.day = { companies, ready, men, first: null | { held, fought, through, empty, lost }, told, coming, result, lines } is what that night
// was. men is how many soldiers you had when it began, first.lost how many of them the first wave cost.
import { on, custom, emit, raise, say, tell, chron, clamp } from '../core.js';
import { SEAT } from '../data/provinces.js';
import { COUNT, FULL, HOST, INSTEAD, READY, SAY } from '../data/north.js';
import { HOLLOWED_MV } from '../data/units.js';
import { garrisonMV, mine } from '../ledger.js';
import { STAND } from '../data/combat.js';
import { COME } from '../data/battle-lines.js';
import { HOUSE, agree } from '../data/houses.js';
import { armiesOf, fieldMV, garrisonUnits, mv, storyBattle } from '../military.js';
import { fighters, fullMen } from '../war/armies.js';
import { byRatio } from '../war/others.js';
import { loseMen } from '../war/actions.js';
import { foeOf, storyPlan } from '../war/story.js';
import { openFight } from '../war/fight.js';
import { companiesFor, words } from './falls.js';
import { count, hostForecast, readyLines, readySum, seasons, sparedShare, sworn } from './host.js';

const here = (S, id) => (S.court || []).some(c => c.id === id);

// ---------------------------------------------------------------------------------------- the date
on('seasonStart', (S, x, ev) => {
  const G = S.grey;
  if (!G || S.over || S.t < HOST.fix) return;
  // an old save may come here late: there is always one season in which to see who comes
  if (G.hostAt === null) G.hostAt = Math.max(hostForecast(S).t + (G.delay || 0), S.t + 2);
  G.host = hostForecast(S).companies;
  const left = G.hostAt - S.t;
  if (S.t > HOST.fix && left <= 3 && left >= 0) tell(ev, left === 0 ? SAY.last : left === 1 ? SAY.next : words(SAY.more, { n: count(left) }), 'bad', 'hourglass');
  nearing(S, ev);
});
// what the calendar brings by itself: the road from the south, and then nothing but the story
function nearing(S, ev) {
  const G = S.grey;
  if (S.t >= G.hostAt - 1 && !G.called) { G.called = true; raise(S, 'who_comes', {}, true, ev); }
  if (S.t >= G.hostAt) S.flags.last_season = true; else delete S.flags.last_season;
}
custom('host_delay', {
  valid: e => (Number.isInteger(e.n) && e.n ? null : 'host_delay needs a whole number of seasons'),
  describe: (S, e) => ({ text: 'They come ' + (Math.abs(e.n) === 1 ? 'a season' : seasons(Math.abs(e.n))) + (e.n > 0 ? ' later' : ' sooner'), tone: e.n > 0 ? 'good' : 'bad', icon: 'hourglass' }),
  apply(S, e, ctx, ev) {
    const G = S.grey;
    if (!G || G.stage) return;
    if (G.hostAt === null) { G.delay = (G.delay || 0) + e.n; return; }
    G.hostAt = Math.max(G.hostAt + e.n, e.n < 0 ? Math.min(G.hostAt, S.t + 1) : 0);           // sooner, but never tonight
    nearing(S, ev);
  },
});
// What an answer brings, and where: { k, n }. Points in the cards count half, and never nothing. When a line is full, one point goes
// to the line that needs it most, so that no answer is given for nothing while anything is still to be had. told: what the effects
// of the same answer have promised before this one.
export function brings(S, e, told) {
  const n = Math.sign(e.n) * Math.max(1, Math.round(Math.abs(e.n) * COUNT.worth)), before = (told && (told.ready = told.ready || {})) || {};
  if (!S.grey) return { k: e.k, n };
  if (n < 0) { before[e.k] = (before[e.k] || 0) + n; return { k: e.k, n }; }
  const more = Object.assign({}, S.grey.ready);
  for (const k of Object.keys(before)) more[k] = (more[k] || 0) + before[k];           // what it takes makes room, just as when it is carried out
  const L = readyLines(Object.assign({}, S, { grey: Object.assign({}, S.grey, { ready: more }) })), own = L.find(l => l.k === e.k), next = L.slice().sort((a, b) => b.room - a.room)[0];
  const to = own.room > 0 ? { k: e.k, n: Math.min(own.room, n) } : next.room > 0 ? { k: next.k, n: 1 } : { k: e.k, n: 0 };
  before[to.k] = (before[to.k] || 0) + to.n;
  return to;
}
custom('ready', {
  valid: e => (!Object.prototype.hasOwnProperty.call(READY, e.k) ? 'ready: k must be walls, grain, host, folk or allies' : Number.isInteger(e.n) && e.n ? null : 'ready needs a whole number'),
  describe(S, e, ctx, told) {
    const to = brings(S, e, told), R = READY[to.k];
    return to.n ? Object.assign({ text: 'Readiness, ' + R.chip + ' ' + (to.n > 0 ? '+' : '-') + Math.abs(to.n), tone: to.n > 0 ? 'good' : 'bad', icon: R.icon }, to.k !== e.k ? { why: FULL[e.k] + ', so this helps ' + INSTEAD[to.k] + ' instead.' } : null) : { text: 'You are as ready as you can be', tone: 'neutral', icon: R.icon };
  },
  apply(S, e) {
    const G = S.grey, open = G && G.day && !G.day.result, was = open ? readySum(S) : 0;
    if (!G) return;
    const to = brings(S, e);
    G.ready[to.k] = (G.ready[to.k] || 0) + to.n;
    if (open) G.day.ready = clamp(G.day.ready + readySum(S) - was, 0, 100);          // on the last evening everything still counts
  },
});
custom('reveal', { valid: () => null, describe: () => null, apply(S) { if (S.grey) S.grey.revealed = true; } });

// ---------------------------------------------------------------------------------------- the last evening
on('beforeSeason', (S, x, ev) => {
  const G = S.grey;
  if (!G || S.over || G.hostAt === null || S.t < G.hostAt) return;
  x.taken = true;
  S.report = null;
  onward(S, ev);
});
const READ = { first: 'two_hundred', wall: 'the_wall', evening: 'last_evening' };
on('outcomeRead', (S, x, ev) => { if (S.grey && S.grey.stage && READ[S.grey.stage] === x.id) onward(S, ev); });
on('battleEnd', (S, x, ev) => {
  const G = S.grey, D = G && G.day;
  if (!D || x.foe !== 'grey') return;
  if (G.stage === 'first' && !D.first && x.at === 'lastlight') { firstOver(S, x.result === 'won', x.losses ? 1 - x.losses.att.share : null, true, ev); onward(S, ev); }
  else if (G.stage === 'stand' && !D.result && x.kind === 'stand') {
    D.result = x.result;
    if (x.lines) D.lines = x.lines;                  // how each lane ended: 0 the wall stood, 1 they stood in the streets behind it, 2 lost
    if (x.result !== 'won') S.flags.walls_fell = true;
    S.stats.spared = sparedShare(D.ready, x.result !== 'won');
    onward(S, ev);
  }
});

const put = (S, id, ev) => { raise(S, id, {}, true, ev); return here(S, id); };
// Goes on until there is something for the ruler to do. Every step is safe to ask for again: a card that is at court already, or a
// battle that is waiting to be fought, is left alone.
export function onward(S, ev) {
  const G = S.grey;
  for (let i = 0; i < 8 && !S.over && !S.battle; i++) {
    if (!G.stage) { G.stage = 'first'; night(S); }
    else if (G.stage === 'first') {
      if (!G.day.first && theFirst(S, ev)) return;
      if (!G.day.told) { G.day.told = true; if (!G.day.first.empty && put(S, 'two_hundred', ev)) return; }
      if (here(S, 'two_hundred')) return;
      G.stage = 'wall'; if (put(S, 'the_wall', ev)) return;
    }
    else if (G.stage === 'wall') { if (here(S, 'the_wall')) return; G.stage = 'evening'; if (put(S, 'last_evening', ev)) return; }
    else if (G.stage === 'evening') { if (here(S, 'last_evening')) return; G.stage = 'stand'; }
    else if (G.stage === 'stand') { if (!G.day.result) { theStand(S, ev); return; } G.stage = 'fire'; if (put(S, 'last_fire', ev)) return; }
    else {
      // the cards lead on from here by themselves; if one was ever lost, the question is put again, and at the very worst the night ends
      if ((S.court || []).length || put(S, 'last_choice', ev)) return;
      emit('end', S, { ending: 'kindling' }, ev); return;
    }
  }
}
// It is counted now, before anybody has fallen; what is said and done on the last evening is added to it.
function night(S) {
  S.grey.host = hostForecast(S).companies;
  S.grey.day = { companies: S.grey.host, ready: readySum(S), men: soldiers(S), first: null, told: false, coming: S.grey.host, result: null };
}

// ---------------------------------------------------------------------------------------- the first wave
const soldiers = S => armiesOf(S, 'player').reduce((n, a) => n + a.units.reduce((m, u) => m + u.men, 0), 0);
const strength = a => mv(a.units);
const largest = S => armiesOf(S, 'player').filter(a => fighters(S, a).length).sort((a, b) => strength(b) - strength(a))[0] || null;
// true when it is to be fought in person
function theFirst(S, ev) {
  const D = S.grey.day, wave = D.companies * HOST.first, home = S.flags.stand === 'cinderfell';
  if (!mine(S, 'lastlight') || home) {
    D.first = { held: false, fought: false, through: 1, empty: true };
    say(ev, home && mine(S, 'lastlight') ? SAY.home : SAY.none, 'neutral');
    return false;
  }
  const big = largest(S);
  if (big && big.at === 'lastlight') { storyBattle(S, { foe: 'grey', at: 'lastlight', units: company(companiesFor(wave)), walls: S.prov.lastlight.fort > 0, kind: 'wall', name: 'the Grey', win: null, lose: null }, {}, ev); return true; }
  const r = byRatio(wave * HOLLOWED_MV / Math.max(1, garrisonMV(S, 'lastlight') + HOST.field * HOST.home * fieldMV(S)));
  if (armiesOf(S, 'player').length) loseMen(S, r.def * HOST.field);
  firstOver(S, !r.win, r.win ? 1 - r.att : HOST.through, false, ev);
  return false;
}
function firstOver(S, held, left, fought, ev) {
  const D = S.grey.day, through = clamp(left === null ? 1 : held ? Math.min(left, HOST.through) : left, 0, 1);
  D.first = { held, fought, through, empty: false, lost: D.men ? Math.max(0, Math.round(D.men - soldiers(S))) : 0 };
  D.coming = D.companies * (1 - HOST.first + HOST.first * through);
  say(ev, held ? SAY.firstHeld : SAY.firstLost, held ? 'good' : 'bad');
  chron(S, held ? 'Lastlight held the first of them.' : 'Lastlight fell, on the last night but one, with its beacon lit.', 'war');
}
const company = l => l.map(u => ({ type: u.type, men: u.part ? Math.round(fullMen(u.type) * u.part) : fullMen(u.type) }));

// ---------------------------------------------------------------------------------------- the stand itself
// Why companies stand short on the last line-up: said once, before it is shown.
const SHORT = {
  least: 20,
  held: 'Lastlight has held. It cost {n} of your men, so some of your companies are short tonight.',
  fell: 'Lastlight has fallen. {n} of your men did not come back from it, so some of your companies are short tonight.',
};
function theStand(S, ev) {
  const D = S.grey.day, they = company(companiesFor(Math.max(6, D.coming))), have = {}, n = they.length;
  for (const l of readyLines(S)) have[l.k] = l.have;
  // three waves, each a mix of everything that comes
  const cut = STAND.waves.map(x => Math.max(2, Math.round(x * n))), waves = [[], [], []];
  cut[2] = n - cut[0] - cut[1];
  they.forEach((u, i) => { const w = [0, 1, 2].sort((a, b) => waves[a].length / cut[a] - waves[b].length / cut[b] || b - a)[0]; waves[w].push(u); });
  const plan = storyPlan(S, { foe: 'grey', at: SEAT, units: waves[0], kind: 'stand', name: 'the Grey', win: null, lose: null }, {});
  for (const a of armiesOf(S, 'player')) { a.siege = null; a.at = SEAT; }
  // Everybody who swore to come has sent what they could, and they come in while it is being fought; a house whose own army is here
  // already has sent that. Whoever finds no room on the wall comes up later too, and so does the town, when it is behind you.
  const there = plan.armies.map(id => S.armies.filter(a => a.id === id)[0].owner), helps = [];
  sworn(S).slice(0, HOST.friends).filter(h => there.indexOf(h) < 0).forEach((h, i) => helps.push({ at: STAND.friends[i], house: h, name: HOUSE[h].name, text: agree(COME.friend[i % 3], h).replace('{h}', HOUSE[h].name.charAt(0).toUpperCase() + HOUSE[h].name.slice(1)), units: foeOf(h, HOST.ally) }));
  if (S.flags.stand === 'cinderfell' && mine(S, 'lastlight')) helps.push({ at: STAND.lastlight, text: COME.lastlight, units: garrisonUnits(S, 'lastlight') });
  STAND.own.forEach((at, i) => helps.push({ at, own: i + 1, text: COME.own[i], units: [] }));
  STAND.folk.forEach((at, i) => { if (have.folk >= STAND.folkAt[i]) helps.push({ at, text: COME.folk[i], units: [0, 1].map(() => ({ id: null, type: 'spears', men: STAND.folkMen, xp: 0 })) }); });
  Object.assign(plan, {
    helps, waves: waves.slice(1).map((units, i) => ({ at: STAND.at[i], text: i ? COME.wave3 : COME.wave2, units })), ready: D.ready,
    tire: STAND.tire[0] + STAND.tire[1] * have.grain / READY.grain.max, stout: STAND.stout[0] + STAND.stout[1] * have.walls / READY.walls.max,
  });
  openFight(S, plan, false, ev);
  const lost = D.first && D.first.lost;
  if (S.battle && lost >= SHORT.least) S.battle.about.news = words(D.first.held ? SHORT.held : SHORT.fell, { n: String(lost).replace(/(\d)(\d{3})$/, '$1,$2') });
}
