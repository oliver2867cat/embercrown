// The one place where the battle screen meets the rules. Two assumptions about js/engine/military.js live here and
// nowhere else (contract section 8, "The battle in the campaign"):
//   1. S.battle is the battle itself, B, and military.js may hang one more key on it, about, which the simulation never
//      reads: { at: province id, place, foe: owner id, leader, scout: 0..3, odds: 0..1 for the player, spoils: [chips] }.
//      Every field may be missing; the screen then says less.
//   2. The answer to the action battle.tick carries the simulation's own events in ev, as tick() returned them (they
//      have k where the campaign's have t).
// battle.js is imported here directly: it is pure and stands alone, and the screen reads B sixty times a second.
import * as API from '../../engine/battle.js';
import { FORM, NOTE, WHO } from '../../engine/data/battle-lines.js';
import { TYPES } from '../../engine/data/combat.js';
import { E, ask } from '../../engine-entry.js';
import { S } from '../app.js';

export { FORM, NOTE, TYPES };
export const plain = type => { const w = WHO[type] || ''; return w.charAt(0).toUpperCase() + w.slice(1); };     // 'Spears': short enough for a third of a phone
export const { battleInfo, lineFor, lineRank, finished, FIELD_MAX } = API;
export const TICK = 1000 / API.TICKS;                                  // milliseconds of one step at 1x

export const mySide = B => (B.sides[0] && B.sides[0].is) || 'att';
export const orders = B => API.orderInfo(B, mySide(B));
export const lineup = B => API.deployment(B, mySide(B));

const HOUSES = ['varkald', 'merrow', 'dravane', 'hollin', 'sarn', 'lanternford', 'stonekin', 'fens', 'grey'];
export function about(B) {
  const a = B.about || {}, name = String((B.sides[1] && B.sides[1].name) || '');
  const foe = a.foe || HOUSES.find(h => name.toLowerCase().indexOf(h) >= 0) || (B.sides[1] && B.sides[1].persona === 'grey' ? 'grey' : 'none');
  const p = a.at ? ask('provinceInfo', null, S, a.at) : null;
  return { foe, name: name === 'enemy' || !name ? 'The enemy' : name, place: a.place || (p && p.name) || '', leader: a.leader || '', scout: a.scout === undefined ? 1 : a.scout, odds: typeof a.odds === 'number' ? a.odds : null, spoils: a.spoils || [] };
}
export const seen = B => API.seen(B, mySide(B), about(B).scout);
// One step of the clock. Not through dispatch: nothing is saved, no toast is due and nothing needs drawing but the field.
export function step() {
  const r = E.act(S, { type: 'battle.tick', n: 1 }, { fast: true });
  return r.err ? { err: r.err, bug: r.bug } : { ev: (r.ev || []).filter(e => e && e.k) };
}
