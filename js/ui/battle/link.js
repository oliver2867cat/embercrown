// The one place where the battle screen meets the rules. Two assumptions about js/engine/military.js live here and
// nowhere else (contract section 8, "The battle in the campaign"):
//   1. S.battle is the battle itself, B, and military.js may hang one more key on it, about, which the simulation never
//      reads: { at: province id, place, foe: owner id, leader, scout: 0..3, odds: 0..1 for the player, spoils: [chips] }.
//      Every field may be missing; the screen then says less.
//   2. The answer to the action battle.tick carries the simulation's own events in ev, as tick() returned them (they
//      have k where the campaign's have t).
// battle.js is imported here directly: it is pure and stands alone, and the screen reads B sixty times a second.
import * as API from '../../engine/battle.js';
import { FORM, NOTE, WHO, unrallied } from '../../engine/data/battle-lines.js';
import { TYPES } from '../../engine/data/combat.js';
import { E, ask } from '../../engine-entry.js';
import { S } from '../app.js';

export { FORM, NOTE, TYPES };
export const called = type => WHO[type] || 'soldiers';                     // 'spears', in the middle of a sentence
export const plain = type => { const w = WHO[type] || ''; return w.charAt(0).toUpperCase() + w.slice(1); };     // 'Spears': short enough for a third of a phone
export const { lineFor, lineRank, finished, FIELD_MAX } = API;
export const TICK = 1000 / API.TICKS;                                  // milliseconds of one step at 1x

// What the rules say of the fight, with the few things filled in that the screen cannot do without: what stands in each
// lane on one scale, whose the lane is, and one sentence about it all.
const NEAR = ['left', 'centre', 'right'];
export function battleInfo(B) {
  const I = API.battleInfo(B);
  for (const L of I.lanes) {
    if (!L.weight) L.weight = [0, 1].map(s => Math.round([L.front[s], L.support[s]].reduce((n, u) => n + (u ? u.men : 0), 0)));
    if (!L.edge) { const f = L.front.map(u => (u ? u.men * (0.4 + 0.6 * (u.heart === null ? 1 : u.heart)) : 0)); L.edge = f[0] > f[1] * 1.25 ? 'ours' : f[1] > f[0] * 1.25 ? 'theirs' : 'even'; }
  }
  if (!I.say) {
    const at = I.lanes.findIndex(L => L.state[0] === 'wavering'), won = I.lanes.findIndex(L => L.melee && L.edge === 'ours'), hard = I.lanes.findIndex(L => L.melee && L.edge === 'theirs');
    I.say = I.forming ? 'They are forming up. Give your first orders.' : at >= 0 ? 'Your ' + NEAR[at] + ' is wavering.' : hard >= 0 ? 'Your ' + NEAR[hard] + ' is being pushed back.' : won >= 0 ? 'Your ' + NEAR[won] + ' is winning.' : I.lanes.some(L => L.melee) ? 'The lines are locked. Neither side is giving ground.' : 'The lines are closing.';
  }
  I.say = taught(B, I.say);
  return I;
}
// What is said speaks of no order that the ruler has not been given yet
export const taught = (B, text) => (learned(B).all ? text : unrallied(text));
// Which orders are on the table. Four to begin with; giving ground and rallying join them in the second battle, and the
// powers of the Ember in the third, or as soon as fire is what is needed. The save knows how many battles there were.
export const FIRST = ['charge', 'hold', 'loose', 'reserve'];
export function learned(B) {
  const t = (S && S.stats) || {}, fought = (t.battlesWon || 0) + (t.battlesLost || 0), me = B.sides[0], grey = about(B).foe === 'grey' || B.set.kind === 'stand';
  return { fought, all: fought >= 1 || B.set.kind === 'stand', powers: (me.ember || 0) + (me.emberSpent || 0) > 0 && (fought >= 2 || grey), drake: !!me.drake };
}
export const mySide = B => (B.sides[0] && B.sides[0].is) || 'att';
export const orders = B => API.orderInfo(B, mySide(B));
export const lineup = B => API.deployment(B, mySide(B));

const HOUSES = ['varkald', 'merrow', 'dravane', 'hollin', 'sarn', 'lanternford', 'stonekin', 'fens', 'grey'];
// Fights inside a story have a place of their own; the ground of the province would be the wrong word for it
export const WHERE = { bridge: 'a meadow by a river', hall: 'your own great hall', gate: 'the gate of your own town' };
export function about(B) {
  const a = B.about || {}, name = String((B.sides[1] && B.sides[1].name) || '');
  const foe = a.foe || HOUSES.find(h => name.toLowerCase().indexOf(h) >= 0) || (B.sides[1] && B.sides[1].persona === 'grey' ? 'grey' : 'none');
  const p = a.at ? ask('provinceInfo', null, S, a.at) : null;
  return { foe, siege: !!(p && !p.yours), site: (S && S.fight && S.fight.kind) || '', name: name === 'enemy' || !name ? 'The enemy' : name, place: a.place || (p && p.name) || '', leader: a.leader || '', scout: a.scout === undefined ? 1 : a.scout, odds: typeof a.odds === 'number' ? a.odds : null, spoils: a.spoils || [] };
}
export const seen = B => API.seen(B, mySide(B), about(B).scout);
// One step of the clock. Not through dispatch: nothing is saved, no toast is due and nothing needs drawing but the field.
export function step() {
  const r = E.act(S, { type: 'battle.tick', n: 1 }, { fast: true });
  return r.err ? { err: r.err, bug: r.bug } : { ev: (r.ev || []).filter(e => e && e.k) };
}
