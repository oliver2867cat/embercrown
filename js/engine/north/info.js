// What the screens may know of the north. Before S.grey.revealed there is not a number in here, only weather.
import { PROVINCES, SEAT, isProvince } from '../data/provinces.js';
import { MIST, SAY } from '../data/north.js';
import { realmBurn } from '../works.js';
import { mine, revealed } from '../ledger.js';
import { when } from '../core.js';
import { assaultSize, coming, dead, deadNear, front, gathers, mist, resistWhy, resistance } from './gloom.js';
import { count, readyLabel, readyLines, readySum } from './host.js';
import { words } from './falls.js';

// The mist over one province: { p, front, mist: 0..4, word, text, soon, known: null | { have, need, percent, gain, size, why } }.
// front: it touches the dead land. soon: something may come before the season is over. known: after the reveal only, and only for
// your own. Without p: every province at the edge of the living land, thickest first.
export function frontInfo(S, p) {
  if (!S.grey) return p ? null : [];
  if (p === undefined) return front(S).map(x => frontInfo(S, x.p)).sort((a, b) => b.mist - a.mist);
  if (!isProvince(p) || !S.prov[p]) return null;
  const name = PROVINCES[p].name, own = mine(S, p);
  if (dead(S, p)) return { p, front: false, dead: true, mist: 4, word: 'Lost', text: 'No word comes back from ' + name + '.', soon: false, known: null };
  const edge = deadNear(S, p), m = mist(S, p), soon = own && coming(S, p);
  const out = { p, front: edge > 0, dead: false, mist: m, word: MIST[m].word, text: words(soon ? (p === SEAT ? SAY.soonHall : SAY.soon) : MIST[m].text, { p: name }), soon, known: null };
  if (revealed(S) && own && edge) {
    const need = resistance(S, p), have = Math.min(need, Math.round(S.prov[p].gloom || 0));
    out.known = { have, need, percent: Math.round(100 * have / need), gain: Math.round(gathers(S, p, edge, realmBurn(S).total) * 10) / 10, size: assaultSize(S, p), why: resistWhy(S, p) };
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
