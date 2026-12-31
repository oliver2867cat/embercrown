// What the screens may know of the north. Before S.grey.revealed there is not a number in here, only weather.
import { PROVINCES, SEAT, isProvince } from '../data/provinces.js';
import { MIST, NORTH, SAY } from '../data/north.js';
import { WALLS } from '../data/buildings.js';
import { realmBurn } from '../works.js';
import { companiesAt, done, lvl, mine, revealed } from '../ledger.js';
import { when } from '../core.js';
import { assaultSize, coming, dead, deadNear, front, gathers, mist, remedy, resistWhy, resistance } from './gloom.js';
import { count, readyLabel, readyLines, readySum } from './host.js';
import { words } from './falls.js';

// What would hold it off longer there, with its number, in the order of what a ruler can do soonest
function helps(S, p) {
  const x = S.prov[p], N = NORTH, tower = lvl(x, 'watchtower'), out = [];
  if (companiesAt(S, p) * N.company < N.companyMost) out.push('your companies (+' + N.company + ' each, ' + count(N.companyMost / N.company) + ' at most)');
  if (x.fort < WALLS.length) out.push('higher walls (+' + N.fort + ')');
  if (tower < 3) out.push((tower ? 'a higher watchtower (+' : 'a watchtower (+') + (N.tower + (done(S, 'ashwatch') ? N.towerWatch : 0)) + ')');
  if (done(S, 'wardstones') && !x.wardstone) out.push('a Wardstone (+' + N.wardstone + ')');
  return out;
}
// For how many seasons it can bear it, if the realm burns as much as now: more gathers in the last years, and after a ward
const FAR = 24;
function lasts(S, p, edge, need) {
  const burn = realmBurn(S).total; let g = S.prov[p].gloom || 0;
  for (let i = 0; i < FAR; i++) { g += gathers({ ...S, t: S.t + i, grey: { ...S.grey, rebound: Math.max(0, (S.grey.rebound || 0) - i) } }, p, edge, burn); if (g >= need) return i + 1; }
  return FAR;
}
// The mist over one province: { p, front, mist: 0..4, word, text, soon, known: null | { have, need, percent, gain, size, why,
// left: seasons until it is too much, null while none gathers; helps: what would raise what it can bear } }.
// front: it touches the dead land. soon: something may come before the season is over. known: after the reveal only, and only for
// your own. Without p: every province at the edge of the living land, thickest first.
export function frontInfo(S, p) {
  if (!S.grey) return p ? null : [];
  if (p === undefined) return front(S).map(x => frontInfo(S, x.p)).sort((a, b) => b.mist - a.mist);
  if (!isProvince(p) || !S.prov[p]) return null;
  const name = PROVINCES[p].name, own = mine(S, p);
  if (dead(S, p)) return { p, front: false, dead: true, mist: 4, word: 'Lost', text: 'No word comes back from ' + name + '.', soon: false, known: null };
  const edge = deadNear(S, p), m = mist(S, p), soon = own && coming(S, p);
  const out = { p, front: edge > 0, dead: false, mist: m, word: MIST[m].word, text: words(soon ? (p === SEAT ? SAY.soonHall : SAY.soon) : MIST[m].text, { p: name }) + (soon ? ' ' + remedy(S, p) : ''), soon, known: null };
  if (revealed(S) && own && edge) {
    const need = resistance(S, p), have = Math.min(need, Math.round(S.prov[p].gloom || 0));
    out.known = { have, need, percent: Math.round(100 * have / need), gain: Math.round(gathers(S, p, edge, realmBurn(S).total) * 10) / 10, size: assaultSize(S, p), why: resistWhy(S, p), left: null, helps: helps(S, p) };
    if (out.known.gain > 0) out.known.left = lasts(S, p, edge, need);
  }
  return out;
}

const third = S => (S.flags.act || 1) >= 3;
// The bar of the last act: { total, label, lines: [{ k, have, max, text, why, more }] }, or null while nobody speaks of it.
export function readiness(S) {
  if (!S.grey || !third(S)) return null;
  const total = S.grey.day ? S.grey.day.ready : readySum(S);
  return { total, label: readyLabel(total), lines: readyLines(S) };
}
// The countdown of the last act, or null before it: { at, when, left, text, last, companies: how many, once somebody has counted them,
// stand: what was decided about Lastlight, first: how it went there, stage }.
export function northInfo(S) {
  const G = S.grey;
  if (!G || !third(S) || G.hostAt === null) return null;
  const left = Math.max(0, G.hostAt - S.t);
  return {
    at: G.hostAt, when: when(G.hostAt), left, last: left === 0, stage: G.stage || null, stand: S.flags.stand || null, first: (G.day && G.day.first) || null,
    text: left === 0 ? SAY.last : left === 1 ? SAY.next : words(SAY.more, { n: count(left) }), companies: S.flags.host_counted ? G.host : null,
  };
}
