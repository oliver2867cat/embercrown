// War that the player does not order: rival armies on the march, attacks out of nowhere, rebels, and battles between others,
// which are settled at once by the table of systems.md 10.5.
import { custom, on, clamp } from '../core.js';
import { SEAT, adjacent, isProvince } from '../data/provinces.js';
import { verb } from '../data/houses.js';
import { garrisonMV, mine } from '../ledger.js';
import { WAR_NUM } from '../data/war.js';
import { armiesAt, armiesOf, armyById, armyMV, besiegers, dropArmy, fallBack, foesAt, goHome, hostile, hurt, laySiege, newArmy, open, sweepEmpty, syncPower } from './armies.js';
import { cap1, foeName, placeOf } from './intel.js';
import { conquer, inSeason, news } from './conquest.js';
import { prunePending, queueDefence } from './fight.js';

// attacker's value over defender's -> who wins and the share each side loses
export function byRatio(ratio) {
  return ratio >= 1 ? { win: true, att: clamp(0.28 / ratio, 0.06, 0.28), def: 0.55 } : { win: false, att: 0.45, def: clamp(0.28 * ratio, 0.06, 0.28) };
}
// against a garrison alone: fort 0 needs its equal, walls 1.8 times that
export function byStorm(att, garrison, fort) {
  const q = garrison / Math.max(1e-9, att);
  if (fort) return att >= WAR_NUM.assault * garrison ? { win: true, att: clamp(0.3 * q, 0.05, 0.3) } : { win: false, att: 0.45 };
  return att >= garrison ? { win: true, att: clamp(0.2 * q, 0.02, 0.2) } : { win: false, att: 0.45 };
}
function bleed(S, armies, share) {
  for (const a of armies) a.units = hurt(a.units, share);
  sweepEmpty(S);
  for (const a of armies) syncPower(S, a.owner);
}
const standing = (S, a) => armyById(S, a.id) === a;
const retreat = (S, a, field) => { if (!standing(S, a)) return; if (a.vanish) dropArmy(S, a); else fallBack(S, a, field); };

// Army a against foes in the open at p. True if it wins.
function meet(S, a, foes, p) {
  const home = x => (S.prov[p].owner === x.owner ? WAR_NUM.home : 1);
  const r = byRatio(armyMV(S, a) * home(a) / Math.max(0.1, foes.reduce((n, x) => n + armyMV(S, x) * home(x), 0)));
  bleed(S, [a], r.att); bleed(S, foes, r.def);
  if (r.win) for (const x of foes) retreat(S, x, p); else retreat(S, a, p);
  return r.win && standing(S, a);
}
// Army a, alone on the field at p, wants the place. 'taken' | 'siege' | 'lost'
export function press(S, a, p, ev, mode) {
  const pr = S.prov[p], g = garrisonMV(S, p), have = armiesOf(S, a.owner).filter(x => x.at === p).reduce((n, x) => n + armyMV(S, x), 0);
  if (pr.fort && mode !== 'assault' && (mode === 'siege' || have < WAR_NUM.assault * g)) { laySiege(S, a, p); return 'siege'; }
  const r = byStorm(have, g, pr.fort);
  bleed(S, [a], r.att);
  if (!standing(S, a)) return 'lost';
  if (!r.win) { retreat(S, a, p); return 'lost'; }
  a.siege = null;
  conquer(S, p, a.owner, pr.fort ? 'assault' : 'field', ev);
  return 'taken';
}

// They lie before a place of yours. Of Cinderfell the season's warning tells, by name and with how long there is (ai-war.js): not twice
export const beset = (S, h, p, ev) => { if (p !== SEAT || !inSeason(S)) news(S, ev, cap1(foeName(S, h)) + verb(h, ' has', ' have') + ' laid siege to ' + placeOf(p) + '.', 'bad', 'fort'); };

// A rival's army moves one province. If that enters the player's land or meets the player's army, it waits for the player's
// answer; anything between others is settled at once. mode: 'siege' or 'assault' to insist, else the army does what its strength
// allows. Returns false (it could not) | 'moved' | 'queued' | 'siege' | 'won' | 'lost' | 'taken'.
export function march(S, id, to, ev, mode) {
  const a = armyById(S, id);
  ev = ev || [];
  if (!a || a.owner === 'player' || a.moved || !isProvince(to) || (a.at !== to && !adjacent(a.at, to))) return false;
  const O = S.prov[to].owner, from = a.at;
  if ((O === 'grey' && a.owner !== 'grey') || (!open(S, a.owner, to) && !hostile(S, a.owner, O)) || (a.at === to && a.siege && !mode)) return false;
  const go = () => { if (from !== to) a.from = from; a.at = to; a.moved = true; if (from !== to) a.siege = null; };
  const foes = foesAt(S, a.owner, to), yours = foes.filter(x => x.owner === 'player');
  if (O === 'player' && hostile(S, a.owner, 'player')) {
    go();
    const wall = S.prov[to].fort, def = garrisonMV(S, to) + yours.reduce((n, x) => n + armyMV(S, x), 0);
    if (mode === 'siege' ? wall : mode !== 'assault' && wall && armyMV(S, a) < WAR_NUM.assault * def) {
      laySiege(S, a, to);
      beset(S, a.owner, to, ev);
      return 'siege';
    }
    queueDefence(S, a, to);
    news(S, ev, cap1(foeName(S, a.owner)) + verb(a.owner, ' marches', ' march') + ' on ' + placeOf(to) + '.', 'bad', 'attack');
    return 'queued';
  }
  if (yours.length) { go(); queueDefence(S, a, to); news(S, ev, cap1(foeName(S, a.owner)) + verb(a.owner, ' marches', ' march') + ' against your army in ' + placeOf(to) + '.', 'bad', 'attack'); return 'queued'; }
  if (foes.length) {
    const p = a.at; go();
    if (!meet(S, a, foes, to)) { if (standing(S, a) && a.at === to && p !== to && open(S, a.owner, p)) a.at = p; return 'lost'; }
    if (open(S, a.owner, to)) return 'won';
  }
  go();
  if (open(S, a.owner, to)) { delete a.from; return 'moved'; }
  return press(S, a, to, ev, mode);
}

// An attack on one of the player's provinces by a force that has no place on the map. It waits for an answer like any other
// and is gone when that is over. kind: 'assault' (the default: the province is at stake) or 'raid' (only its peace is).
export function strike(S, o, ev) {
  if (!o || !isProvince(o.at) || !mine(S, o.at) || !o.units || !o.units.length) return null;
  const a = newArmy(S, { owner: o.owner, at: o.at, units: o.units, name: o.name, cmd: o.cmd });
  a.vanish = true; a.moved = true;
  if (isProvince(o.from)) a.from = o.from;
  queueDefence(S, a, o.at, o.kind);
  news(S, ev || [], cap1(o.name || foeName(S, o.owner)) + (o.kind === 'raid' ? ' came to rob ' : ' came for ') + placeOf(o.at) + '.', 'bad', 'attack');
  return a;
}

on('revolt', (S, x, ev) => {
  if (!mine(S, x.p) || besiegers(S, x.p).some(a => a.owner === 'rebels')) return;
  const units = []; for (let i = 0; i < Math.max(1, x.n || 1); i++) units.push('spears');
  const a = newArmy(S, { owner: 'rebels', at: x.p, units, name: 'the rebels of ' + placeOf(x.p) });
  if (!a) return;
  laySiege(S, a, x.p);
  news(S, ev, placeOf(x.p) + ' has risen. ' + units.length + ' companies of rebels hold the roads there.', 'bad', 'unrest');
});

// Land that has changed hands may have sent home somebody who was on his way to fight for it.
on('conquest', S => prunePending(S));
// A card has talked them round: { do: 'rebels_home' } for the province of the card.
custom('rebels_home', {
  describe: () => ({ text: 'The rebels go home', tone: 'good', icon: 'unrest' }),
  apply(S, e, ctx) {
    for (const a of armiesAt(S, ctx.p).filter(x => x.owner === 'rebels')) dropArmy(S, a);
    const p = S.prov[ctx.p];
    if (p) { p.unrest = Math.min(p.unrest, 55); p.rage = 0; }
    prunePending(S);
  },
});

// Peace: everybody lets go of everybody's walls and walks home.
on('peace', (S, x) => {
  const h = x.house;
  if (hostile(S, h, 'player')) return;
  for (const a of armiesOf(S, h)) if (a.vanish) dropArmy(S, a); else if (S.prov[a.at].owner === 'player') goHome(S, a);
  for (const a of armiesOf(S, 'player')) if (S.prov[a.at].owner === h || (a.siege && S.prov[a.siege.p].owner === h)) goHome(S, a);
  prunePending(S);
});
