// What the table needs to know of the reign, read in one place. Rules are never worked out here: anything beyond the plain
// state comes from selectors through ask(), and each has something sensible to fall back on while its module is missing.
import { ask } from '../../engine-entry.js';
import { PROVINCES } from '../../engine/data/provinces.js';
import { ownerName } from '../../engine/data/houses.js';
import { PLACES, nearby } from './geo.js';
import { seasonAt } from './season.js';

export { PROVINCES };
export const placeName = id => (PROVINCES[id] ? PROVINCES[id].name : 'that place');
export const houseName = (S, o) => (o === 'rebels' ? 'Rebels' : ownerName(S, o));
export const realmName = (S, o) => (o === 'player' ? (S.opts && S.opts.house) || 'Your realm' : ownerName(S, o, true));
export const enemyOf = (S, o) => o === 'grey' || o === 'rebels' || !!(S.houses && S.houses[o] && S.houses[o].status === 'war');
const list = x => (Array.isArray(x) ? x : []);

// How many companies an army has. The player's is counted; anyone else's is only ever reckoned: { n, text, line }
export function sizeOf(S, a) {
  if (a.owner === 'player') return { n: a.units.length, text: String(a.units.length) };
  const I = ask('armyInfo', null, S, a.id), f = I && (I.force || I);
  const n = f && Array.isArray(f.est) ? f.est.length + (Number(f.unknown) || 0) : f && typeof f.about === 'number' ? f.about : null;
  return { n, text: n ? '~' + n : '?', line: (f && f.line) || '' };
}
export function siegeOf(S, a) {
  if (!a.siege || !a.siege.p) return null;
  const I = ask('armyInfo', null, S, a.id), need = Number((I && I.siege && I.siege.need) || a.siege.need) || 3;
  const left = I && I.siege && typeof I.siege.left === 'number' ? I.siege.left : Math.max(1, need - (a.siege.turns || 0));
  return { p: a.siege.p, turns: a.siege.turns || 0, need, left, off: (I && I.siege && I.siege.off) || null, done: Math.max(0.06, Math.min(1, (a.siege.turns || 0) / need)) };
}
export const armyOf = (S, id) => list(S && S.armies).find(a => String(a.id) === String(id)) || null;

// Where an army can go this season: [{ p, kind: 'march' | 'attack' | 'siege', off }]. Without military.js: nowhere.
export function movesOf(S, id) {
  const raw = ask('moveOptions', [], S, id);
  return list(raw).map(m => {
    if (typeof m === 'string') m = { p: m };
    const p = m.p || m.to || m.at, o = S.prov[p] ? S.prov[p].owner : null;
    return { p, kind: m.kind || m.k || (o === 'player' ? 'march' : 'attack'), off: m.off || null, label: m.label || null, line: m.line || null };
  }).filter(m => PROVINCES[m.p]);
}

export function readMap(S) {
  const P = {}, mine = [], armies = [], season = seasonAt(S.t), mist = {}, marks = {};
  for (const f of list(ask('frontInfo', [], S))) if (f && f.p) mist[f.p] = f.mist || 0;
  // what is about to go wrong, each at the place where it will: the worst one there is drawn
  const due = {};
  for (const d of list(ask('dangers', [], S))) if (d && d.p) { marks[d.p] = Math.max(marks[d.p] || 0, d.bad || d.fatal ? 2 : 1); if (/army|march|attack|raid|war|siege/.test(d.k || '')) (due[d.p] = due[d.p] || []).push(d); }
  const owner = id => (S.prov && S.prov[id] ? S.prov[id].owner : PROVINCES[id].owner);
  for (const id of PLACES) {
    const D = PROVINCES[id], p = (S.prov && S.prov[id]) || {}, o = owner(id), F = D.features || [];
    if (o === 'player') mine.push(id);
    P[id] = { id, name: D.name, owner: o, terrain: D.terrain, seat: F.indexOf('seat') >= 0, fort: p.fort || 0, hearth: p.hearth || null, high: F.indexOf('highhearth') >= 0, harbour: F.indexOf('harbour') >= 0,
      ruin: F.indexOf('ruin') >= 0, unrest: o === 'player' ? p.unrest || 0 : 0, build: o === 'player' && p.build ? (p.build.fort ? 'walls' : 'build') : null, mist: mist[id] || 0, mark: marks[id] || 0, pop: Math.round(p.pop || 0), b: p.b || {}, works: o === 'player' && p.build ? (p.build.fort ? 'walls' : p.build.b || null) : null, sieged: null, threats: [] };
  }
  const at = {};
  for (const a of list(S.armies)) {
    if (!P[a.at]) continue;
    const size = sizeOf(S, a), foe = a.owner !== 'player' && enemyOf(S, a.owner);
    const row = { id: String(a.id), owner: a.owner, at: a.at, name: a.name, text: size.text, moved: !!a.moved, siege: siegeOf(S, a), foe, i: 0, of: 0, charge: a.charge || (a.owner === 'grey' ? 'eskarne' : null) };
    (at[a.at] = at[a.at] || []).push(row);
    armies.push(row);
    if (row.siege && P[row.siege.p]) P[row.siege.p].sieged = { by: a.owner, done: row.siege.done };
    if (foe) for (const n of nearby(a.at)) if (P[n].owner === 'player') P[n].threats.push(a.at);
  }
  // whoever is expected at one of your places, and where he will come from
  const coming = Object.keys(due).filter(p => P[p] && P[p].owner === 'player' && !P[p].sieged).reduce((l, p) => l.concat(due[p].map(d => [P[d.from] ? d.from : P[p].threats[0], p])), []).filter((c, i, l) => c[0] && c[0] !== c[1] && l.findIndex(x => x[0] === c[0] && x[1] === c[1]) === i);
  // the player's own stand in front, where a thumb finds them
  for (const id of Object.keys(at)) { at[id].sort((x, y) => (x.owner === 'player' ? 0 : 1) - (y.owner === 'player' ? 0 : 1)); at[id].forEach((r, i) => { r.i = i; r.of = at[id].length; }); }
  return { season, coming, P, mine, armies, at, owner, falls: list(S.grey && S.grey.falls).filter(f => P[f.p] && P[f.p].owner !== 'grey').map(f => ({ p: f.p, soon: Math.max(1, f.t - S.t) })), battles: list(S.pendingBattles).map(b => b.at).filter(id => P[id]), sigil: (S.opts && S.opts.sigil) || 'crown' };
}

// The order in which the panel's arrows walk the realm: the seat first, then outward; after your own, whoever borders you.
export function tour(S) {
  const m = readMap(S), seen = ['cinderfell'], own = [];
  for (let i = 0; i < seen.length; i++) for (const n of nearby(seen[i])) if (seen.indexOf(n) < 0) seen.push(n);
  for (const id of seen) if (m.P[id].owner === 'player') own.push(id);
  const edge = seen.filter(id => m.P[id].owner !== 'player' && nearby(id).some(n => m.P[n].owner === 'player'));
  return own.concat(edge);
}
