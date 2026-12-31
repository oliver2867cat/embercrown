// The last act, from the day the date is known to the last card (systems.md 8.6, decisions.md 1.11 and 1.12).
//
// S.grey.stage says how far the last evening has come. It is moved on by whatever the ruler finishes, one step at a time, and
// everything between two steps lies in S, so a save made anywhere resumes exactly:
//   null -> 'first' -> 'wall' -> 'evening' -> 'stand' -> 'fire'
//   first   the wave at Lastlight, the night before: fought if the largest army is there, else told by the watch book (two_hundred)
//   the_wall, last_evening   cards                 stand   the battle at Cinderfell
//   fire    last_fire; from there the cards lead on by themselves to an ending
// S.grey.day = { companies, ready, first: null | { held, fought, through, empty }, told, coming, result } is what that night was.
import { on, custom, emit, raise, say, tell, chron, clamp } from '../core.js';
import { SEAT } from '../data/provinces.js';
import { HOST, READY, SAY } from '../data/north.js';
import { HOLLOWED_MV } from '../data/units.js';
import { garrisonMV, mine } from '../ledger.js';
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
custom('ready', {
  valid: e => (!Object.prototype.hasOwnProperty.call(READY, e.k) ? 'ready: k must be walls, grain, host, folk or allies' : Number.isInteger(e.n) && e.n ? null : 'ready needs a whole number'),
  describe(S, e) {
    const R = READY[e.k], l = S.grey && e.n > 0 ? readyLines(S).filter(x => x.k === e.k)[0] : null, room = l ? l.max - l.have : 99;
    return room <= 0 ? { text: 'Readiness, ' + R.chip + ': full already', tone: 'neutral', icon: R.icon } : { text: 'Readiness, ' + R.chip + ' ' + (e.n > 0 ? '+' + Math.min(room, e.n) : '-' + Math.abs(e.n)), tone: e.n > 0 ? 'good' : 'bad', icon: R.icon };
  },
  apply(S, e) {
    const G = S.grey, open = G && G.day && !G.day.result, was = open ? readySum(S) : 0;
    if (!G) return;
    G.ready[e.k] = (G.ready[e.k] || 0) + e.n;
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
  S.grey.day = { companies: S.grey.host, ready: readySum(S), first: null, told: false, coming: S.grey.host, result: null };
}

// ---------------------------------------------------------------------------------------- the first wave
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
  D.first = { held, fought, through, empty: false };
  D.coming = D.companies * (1 - HOST.first + HOST.first * through);
  say(ev, held ? SAY.firstHeld : SAY.firstLost, held ? 'good' : 'bad');
  chron(S, held ? 'Lastlight held the first of them.' : 'Lastlight fell, on the last night but one, with its beacon lit.', 'war');
}
const company = l => l.map(u => ({ type: u.type, men: u.part ? Math.round(fullMen(u.type) * u.part) : fullMen(u.type) }));

// ---------------------------------------------------------------------------------------- the stand itself
function theStand(S, ev) {
  const D = S.grey.day, plan = storyPlan(S, { foe: 'grey', at: SEAT, units: company(companiesFor(Math.max(2, D.coming))), kind: 'stand', name: 'the Grey', win: null, lose: null }, {});
  for (const a of armiesOf(S, 'player')) { a.siege = null; a.at = SEAT; }
  // Everybody who swore to come has sent what they could; a house whose own army is here already has sent that.
  const there = plan.armies.map(id => S.armies.filter(a => a.id === id)[0].owner);
  let help = plan.help || [];
  for (const h of sworn(S).slice(0, HOST.friends)) if (there.indexOf(h) < 0) help = help.concat(foeOf(h, HOST.ally));
  if (S.flags.stand === 'cinderfell' && mine(S, 'lastlight')) help = help.concat(garrisonUnits(S, 'lastlight'));
  if (help.length) plan.help = help;
  plan.heart = HOST.heart[0] + HOST.heart[1] * D.ready / 100; plan.grim = HOST.grim;
  openFight(S, plan, false, ev);
}
