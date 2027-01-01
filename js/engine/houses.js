// The powers of the realm as the rules see them: what is kept about each, how strong it is, what it leans towards, and the
// one door through which peace turns to war and back. Nothing here decides anything: envoys and effects are in diplomacy.js,
// what the houses do of their own accord in ai.js, what the screens show in houses-info.js.
//
// S.houses[h] = { alive, rel, status, until, power, burn, wars, envoyT, wed, exhaustion, score, tributeUntil, dues, giftT, pactT, warT, flags }
//   dues     you pay them tribute until this season (0: you do not)      warT   the season your present war with them began
//   beaten   how many battles they have lost to you in this war, or in the last one if it is over
//   flags    beaten, lost, took, grey   what has happened to them in this war (the season it did)
//            asks      since when they have wanted a truce          aim     { p, t } where their host is gathering, and since when
//            demand    { t, n, ans } a tribute asked of you: war may follow at the end of season t      grudge   you asked too much of them
//            wish      { k, until } bad luck or loneliness that an envoy could use       word   a peace made at court: they keep it
//            eye       { p, t, kind, ... } the province of yours that they mean to come for next season (ai.js)      sore   since when they have hated you for a war they lost
//            feud      { with, until } a small war of their own           fought  you beat the north on their soil
// S.doings = { last, seen: { [id]: t }, front: null | { since } }        when somebody last did something the player could see
import { init, on, emit, tell, say, chron, clamp, applyEffect, seasonOf, EFFECTS } from './core.js';
import { PROVINCES, SEAT, SEAT_OF, neighbours } from './data/provinces.js';
import { HOUSES } from './data/ids.js';
import { HOUSE, agree, leaderOf } from './data/houses.js';
import { POWER, HOUSE_NUM as N, EYE, REST, SAY } from './data/powers.js';
import { difficulty } from './data/difficulty.js';
import { TRADE, boundHearths, done, heldIds, status } from './ledger.js';
import { ECON } from './data/buildings.js';
import { armiesOf, siegeLeft } from './war/armies.js';
import { fmt } from './events.js';

const blank = h => ({
  alive: true, rel: POWER[h].rel, status: 'peace', until: null, power: POWER[h].host, gold: 0, burn: POWER[h].burn, wars: [], envoyT: null, wed: null,
  exhaustion: 0, score: 0, tributeUntil: 0, dues: 0, giftT: null, pactT: null, warT: null, beaten: 0, flags: {},
});
const noDoings = () => ({ last: 0, seen: {}, front: null, threat: 0 });
export const rivals = (S, h) => (h === 'varkald' ? 1 : difficulty(S).rival);
init(200, 'powers', S => {
  S.houses = {}; S.doings = noDoings();
  for (const h of HOUSES) S.houses[h] = Object.assign(blank(h), { power: Math.round(POWER[h].host * rivals(S, h)) });
});
on('migrate', S => {
  if (!S.houses) return;
  for (const h of HOUSES) S.houses[h] = Object.assign(blank(h), S.houses[h] || {});
  S.doings = Object.assign(noDoings(), S.doings || {});
});

// ---------------------------------------------------------------------------------------- small questions
export const living = S => HOUSES.filter(h => S.houses && S.houses[h] && S.houses[h].alive !== false);
export const landsOf = (S, h) => Object.keys(S.prov || {}).filter(p => S.prov[p].owner === h);
export const people = (S, h) => landsOf(S, h).reduce((n, p) => n + S.prov[p].pop, 0);
const AT_START = HOUSES.reduce((o, h) => { const l = Object.keys(PROVINCES).filter(p => PROVINCES[p].owner === h); o[h] = { n: l.length, pop: l.reduce((n, p) => n + PROVINCES[p].pop, 0) }; return o; }, {});
export const halved = (S, h) => landsOf(S, h).length <= AT_START[h].n / 2;
export const touches = (S, h, owner) => landsOf(S, h).some(p => neighbours(p).some(q => S.prov[q].owner === owner));
// "the Black Host" says nothing to somebody who has not learned the names: the house goes with it, unless the line names it anyway
export const hostName = h => HOUSE[h].host + ' of ' + (HOUSE[h].many ? 'the ' : '') + HOUSE[h].short;
export const words = (S, h, text, more) => {
  const own = { h: () => HOUSE[h].name, leader: () => leaderOf(S, h), host: () => (/\{h\}/.test(text) ? HOUSE[h].host : hostName(h)), x: () => (more && more.x ? HOUSE[more.x].name : null), p: () => (more && PROVINCES[more.p] ? PROVINCES[more.p].name : null), at: () => (more && PROVINCES[more.at] ? PROVINCES[more.at].name : null),
    n: () => (more && more.n !== undefined ? String(more.n) : null), grain: () => (more && more.grain !== undefined ? String(more.grain) : null), name: () => S.opts.name, grace: () => 'Your Grace', house: () => S.opts.house };
  if (/s$/.test(HOUSE[h].host)) text = text.replace('{host} is', '{host} are').replace('{host} has', '{host} have');       // the Heron Companies, the Reavers
  return fmt(S, { h }, agree(text, h, more && more.x), own);
};
export const bind = s => s === 'pact' || s === 'ally' || s === 'vassal';

// ---------------------------------------------------------------------------------------- strength
export function hostTarget(S, h) {
  const P = POWER[h], land = AT_START[h].pop ? N.land + (1 - N.land) * people(S, h) / AT_START[h].pop : 1;
  return Math.max(1, Math.round(Math.min(P.most, P.host + P.grow * S.t / 4) * land * rivals(S, h)));
}
export const atFront = (S, h) => !!(S.doings && S.doings.front) && (h === 'dravane' || h === 'sarn');
// what a house could bring against you, in muster value: one that fights in the south spares two fifths of its host
export const houseMV = (S, h) => (S.houses[h].power || 0) * POWER[h].value * (atFront(S, h) ? N.busy : 1);

// ---------------------------------------------------------------------------------------- what they think of you
export function addRel(S, h, n) { const x = S.houses[h]; if (x && x.alive !== false) x.rel = clamp(Math.round(x.rel + n), -100, 100); }
export function restWhy(S, h) {
  const x = S.houses[h], P = POWER[h], out = [], add = (text, n) => { if (Math.abs(n) >= 0.05) out.push({ text, n }); };
  add(P.rel < 0 ? 'What they have always thought of your house' : 'An old good will', P.rel);
  add(x.status === 'ally' ? 'You are allies' : 'You have a pact', x.status === 'ally' || x.status === 'pact' ? REST[x.status] : 0);
  const wide = heldIds(S).length - EYE.fear + 2;
  if (HOUSE[h].kind === 'great' && wide > 0 && !bind(x.status) && touches(S, h, 'player')) add('You have grown too large for their comfort', Math.max(EYE.largeMost, EYE.large * wide));
  add('There was a wedding', x.wed ? REST.wed : 0);
  add('They have not forgotten the war they lost to you', sore(S, h) ? EYE.soreRel : 0);
  const taken = heldIds(S).filter(p => PROVINCES[p].owner === h);
  add(taken.length ? 'You hold ' + PROVINCES[taken[0]].name + (taken.length > 1 ? ' and more that was theirs' : '') : '', taken.length ? REST.land : 0);
  add(S.honor >= 50 ? 'They trust your word' : 'They don\'t trust your word', REST.trust * (S.honor - 50) * P.trust / 50);
  add('They have heard what you do to people', -REST.dread * S.dread * (1 - P.fear / 100));
  if (h === 'sarn') add(S.estates.keepers >= 50 ? 'Your Keepers speak well of you' : 'Your Keepers speak ill of you', (S.estates.keepers - 50) * REST.sarnKeepers);
  if (h === 'hollin') {
    add('A Hearth you put out', REST.hollinQuenched * ((S.grey && S.grey.quenched) || 0));
    add('Hearths you keep burning', REST.hollinBound * boundHearths(S).filter(p => p !== 'cinderfell').length);
  }
  return out;
}
export const restOf = (S, h) => clamp(Math.round(restWhy(S, h).reduce((n, l) => n + l.n, 0)), -100, 100);

// ---------------------------------------------------------------------------------------- war and peace
// In the report while the season turns, a line on the screen otherwise; an answer or an envoy tells it on its own card.
//   first: told however much else the season brought (the end of a war, or of a siege at your gate)
export function announce(S, ev, text, tone, icon, kind, first) {
  if (S.dawn) { tell(ev, text, tone, icon || 'attack'); if (first) ev[ev.length - 1].first = true; } else if (!S.outcome) say(ev, text, tone);
  if (kind) chron(S, text, kind);
}
export const sore = (S, h) => { const t = S.houses[h].flags.sore; return t !== undefined && S.t - t < EYE.sore; };
export const seen = S => { if (S.doings) S.doings.last = S.t; };
export function endFeud(S, a, b) { for (const [x, y] of [[a, b], [b, a]]) if (S.houses[x]) S.houses[x].wars = (S.houses[x].wars || []).filter(z => z !== y); }
export function beginFeud(S, a, b) { for (const [x, y] of [[a, b], [b, a]]) if (S.houses[x].wars.indexOf(y) < 0) S.houses[x].wars.push(y); }

// A cause for war in the eyes of the world, as a sentence, or null (systems.md 5)
export function causeAgainst(S, h) {
  const x = S.houses[h], land = landsOf(S, h).filter(p => PROVINCES[p].owner === 'player' || S.prov[p].was === 'player')[0];
  if (land) return 'They hold ' + PROVINCES[land].name + ', which was yours.';
  if (x.flags.raided) return 'They came to ' + PROVINCES[x.flags.raided].name + ' to rob you.';
  if (x.flags.broke) return 'They broke their word to you.';
  if (x.flags.eye && x.flags.eye.t !== null && S.prov[x.flags.eye.p].owner === 'player') return 'They are gathering an army against you.';
  const friend = (x.wars || []).filter(o => status(S, o) === 'ally')[0];
  if (friend) return 'They are at war with ' + HOUSE[friend].name + ', your ally.';
  if (h === 'varkald' && S.seenEv && S.seenEv.harrow_bridge !== undefined) return 'They took a toll on your own bridge.';
  return null;
}
// What it would do to your name to begin a war with them today: { honour, why, call }
export function warCost(S, h) {
  const x = S.houses[h], H = N.honour, helps = (x.wars || []).some(o => status(S, o) === 'ally');
  // why: said before; then: said afterwards, beside what it cost
  if (x.wed) return { honour: H.wed, why: 'You are bound to them by a wedding.', then: 'There had been a wedding between your two houses.' };
  if (x.status === 'ally') return { honour: H.ally, why: 'They are your ally.', then: 'They were your ally, and you attacked them.' };
  if (x.status === 'truce') return { honour: H.truce, why: 'You gave them a truce.', then: 'You had promised them a truce, and you broke it.' };
  if (bind(x.status)) return { honour: H[x.status], why: x.status === 'pact' ? 'You have a pact with them.' : 'They have sworn to you.', then: x.status === 'pact' ? 'You had signed a pact with them, and you broke it.' : 'They had sworn to follow you, and you attacked them.' };
  const why = causeAgainst(S, h);
  return why ? { honour: helps ? H.call : 0, why, then: 'Your ally is at war with them, and you have come to help.' } : { honour: H.none, why: 'They have given you no cause.', then: 'They had given you no reason.' };
}

// The one door. to: a status; o: { until, by: 'player' | house, cause, text /* what the world hears */, tone, quiet }. Returns true if anything changed.
export function setStatus(S, h, to, o, ev) {
  const x = S.houses && S.houses[h];
  o = o || {}; ev = ev || [];
  if (!x || x.alive === false) return false;
  const was = x.status, until = o.until === undefined ? null : o.until;
  if (was === to) { if (x.until !== null && was !== 'war') x.until = until === null ? null : Math.max(x.until, until); return false; }
  if (was === 'pact' || was === 'ally' || was === 'vassal') x.tributeUntil = was === 'vassal' ? 0 : x.tributeUntil;
  // what a friend's merchants brought is gone with the friend, and the books must not be the first to say so
  const lost = bind(was) && !bind(to) && !o.quiet ? Math.round((TRADE[h] || 0) * (done(S, 'roads') ? ECON.roads.trade : 1)) : 0;
  if (lost) tell(ev, words(S, h, 'No more trade with {h}: ' + lost + ' gold less, every season.'), 'warn', 'gold');
  x.status = to; x.until = until;
  if (to === 'pact' || (to === 'ally' && was !== 'pact')) x.pactT = S.t;
  if (to === 'vassal') { x.rel = Math.max(0, x.rel); x.tributeUntil = 0; x.dues = 0; }
  if (to === 'ally') x.dues = 0;
  if (to === 'war') {
    Object.assign(x, { score: 0, warT: S.t, dues: 0, tributeUntil: 0, beaten: 0 });
    for (const k of ['beaten', 'lost', 'took', 'grey', 'asks', 'aim', 'demand', 'grudge', 'eye', 'again', 'back', 'twice', 'small', 'party', 'kind', 'faded']) delete x.flags[k];
    if (x.wed) divorce(S, h, ev);
    if (!o.quiet) announce(S, ev, o.text || words(S, h, (o.by === 'player' ? 'You are at war with {h}.' : SAY.war[h] || '{h} has declared war on you.') + (o.why ? ' ' + o.why : ''), o.more), 'bad', 'attack', 'war');
    seen(S);
    emit('war', S, { house: h, by: o.by || h, cause: o.cause || null }, ev);
    return true;
  }
  if (o.text && !o.quiet) announce(S, ev, o.text, o.tone || 'neutral', to === 'peace' || to === 'truce' ? 'peace' : h, 'event', was === 'war');
  if (bind(to) || to === 'truce') delete x.flags.sore;
  if (was === 'war') {
    if (to === 'peace' && (x.beaten || x.flags.lost !== undefined)) x.flags.sore = S.t;
    for (const k of ['asks', 'aim']) delete x.flags[k];
    for (const f of living(S)) if (S.houses[f].flags.called === h) { endFeud(S, f, h); delete S.houses[f].flags.called; }
    delete x.flags.called;
    if (!o.text && !o.quiet) announce(S, ev, words(S, h, 'The war with {h} is over.'), 'good', 'peace', 'war');
    seen(S);
    emit('peace', S, { house: h, how: to }, ev);
  }
  return true;
}
function divorce(S, h, ev) {
  const x = S.houses[h], who = x.wed;
  x.wed = null;
  chron(S, words(S, h, 'The war ended the marriage with {h}.'), 'event');
  if (who === 'liora' && EFFECTS.liora && S.liora && S.liora.role === 'wed') applyEffect(S, { liora: 'court' }, { h }, ev);
}
// You begin it: what that costs in Honour, and in everybody else's eyes.
export function declareWar(S, h, cause, ev, text) {
  const c = warCost(S, h);
  if (bind(S.houses[h].status) || S.houses[h].status === 'truce') S.houses[h].flags.faithless = S.t;      // they remember it when you ask for the next pact
  if (c.honour) S.honor = clamp(S.honor + c.honour, 0, 100);
  for (const o of living(S)) if (o !== h) addRel(S, o, N.others);
  if (c.honour > 0) for (const o of S.houses[h].wars) if (status(S, o) === 'ally') addRel(S, o, 10);
  return setStatus(S, h, 'war', { by: 'player', cause, text }, ev);
}

// ---------------------------------------------------------------------------------------- what a war leaves behind in their minds
on('battleEnd', (S, b) => {
  const x = S.houses && S.houses[b.foe];
  if (x && x.alive !== false && x.status === 'war') { x.flags.struck = S.t; 
    // chasing his riders to the ford (the card varkald_raid) is not yet a battle lost
    const chase = b.foe === 'varkald' && b.at === 'harrowdale' && S.seenEv && S.seenEv.varkald_raid === S.t && b.kind === 'field';
    if (b.result === 'won' && !chase) { x.flags.beaten = S.t; x.beaten = (x.beaten || 0) + 1; if (b.foe === 'varkald' && x.beaten === 1) x.flags.again = S.t; }
  }
  const host = S.houses && S.prov && S.prov[b.at] && S.houses[S.prov[b.at].owner];
  if (b.foe === 'grey' && b.result === 'won' && host) host.flags.fought = S.t;
});
on('conquest', (S, c) => {
  const x = S.houses && S.houses[c.from], y = S.houses && S.houses[c.to];
  if (x && x.alive !== false) { if (c.to === 'player') { x.flags.lost = S.t; x.flags.struck = S.t; } if (c.to === 'grey') x.flags.grey = S.t; delete x.flags.aim; }
  if (y && c.from === 'player') { y.flags.took = S.t; y.flags.struck = S.t; }
  if (x && x.alive === false) { x.wed = null; for (const o of x.wars.slice()) endFeud(S, c.from, o); }
});

// ---------------------------------------------------------------------------------------- who is coming
// What the houses threaten now, each at its place: [{ id, k: 'siege' | 'march' | 'war' | 'raid' | 'demand', p, h, from /* where they stand now */, t /* when it comes */, text, bad, fatal, icon, fresh }].
// fresh: the report of this very dawn has said it in its own words.
// where the army that means p stands: where it was last seen, or at another of its borders with p; null if there is none, for then nobody comes yet
function standsAt(S, h, p, was) {
  const here = q => S.prov[q].owner === h && armiesOf(S, h).some(a => a.at === q && !a.vanish && !a.aid && !a.siege);
  return here(was) ? was : neighbours(p).filter(here)[0] || null;
}
export function houseDangers(S) {
  const out = [], said = {}, add = (k, h, p, t, text, bad, more) => { const at = p + '/' + h; if (p && said[at]) return; if (p) said[at] = true; out.push(Object.assign({ id: k + '_' + (h || 'x') + (p ? '_' + p : ''), k, h, p, t, text, bad, fatal: false, icon: k === 'siege' ? 'fort' : k === 'demand' ? 'gold' : 'attack' }, more || {})); };
  for (const a of S.armies || []) if (a.siege && a.owner !== 'player' && a.owner !== 'grey' && a.owner !== 'rebels' && S.houses[a.owner] && S.prov[a.siege.p].owner === 'player' && a.siege.p !== SEAT) {
    const n = siegeLeft(S, a); add('siege', a.owner, a.siege.p, S.t + n, words(S, a.owner, SAY.camp, { p: a.siege.p, n: n === 1 ? 'one season' : n + ' seasons' }), true, { fresh: a.siege.since === S.t - 1, from: a.at });
  }
  for (const h of living(S)) {
    const x = S.houses[h], F = x.flags;
    if (x.status === 'war') { const at = F && F.aim && F.asks === undefined && S.prov[F.aim.p].owner === 'player' ? standsAt(S, h, F.aim.p, F.aim.at) : null; if (at) add('march', h, F.aim.p, S.t + 1, words(S, h, SAY.gather, { p: F.aim.p, at }), true, { from: at }); continue; }
    if (!F) continue;
    if (F.eye && F.eye.t !== null && S.prov[F.eye.p].owner === 'player') add(F.eye.kind === 'raid' ? 'raid' : 'war', h, F.eye.p, S.t + (seasonOf(S.t) === 3 ? 2 : 1), words(S, h, (seasonOf(S.t) === 3 ? SAY.eyeWinter : SAY.eye)[F.eye.kind], { p: F.eye.p, at: F.eye.at }), true, { from: F.eye.at });
    if (F.demand && (F.demand.ans === 'grudge' || F.demand.ans === 'refuse')) add('demand', h, null, S.t + 1, words(S, h, F.demand.ans === 'grudge' ? SAY.grudgeIs : SAY.refusedIt), true);
  }
  return out;
}
on('dangers', (S, b) => { if (S.houses) for (const d of houseDangers(S)) b.out.push(d); });
export const seatHeld = (S, h) => !!S.prov[SEAT_OF[h]] && S.prov[SEAT_OF[h]].owner === 'player';
