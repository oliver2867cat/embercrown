// Small questions the story asks of a reign. Shared by every decision pack; pure, and safe on a half-empty state.
import { seasonOf } from '../core.js';

export const flag = (S, k) => (S.flags && S.flags[k]) || 0;
// Is Liora somewhere you could knock on her door?
export const home = S => !!(S.liora && ['court', 'envoy', 'commander'].indexOf(S.liora.role) >= 0);
export const bond = S => Number(flag(S, 'bond')) || 0;
export const chose = (S, id) => (S.chose && S.chose[id]) || null;
// the season a card was last seen, or -99
export const seen = (S, id) => (S.seenEv && S.seenEv[id] !== undefined ? S.seenEv[id] : -99);
export const winter = S => seasonOf(S.t) === 3;
// seasons left before the Host is at the gate (99 while nobody knows)
export const hostIn = S => (S.grey && S.grey.hostAt ? S.grey.hostAt - S.t : 99);
export const revealed = S => !!(S.grey && S.grey.revealed);
export const emberLog = S => (S.stats && S.stats.emberLog) || [];
export const emberSpent = S => (S.stats && S.stats.emberSpent) || 0;
// Ember drawn before the first winter was out: the barley, or whatever it was
export const firstDraw = S => {
  const l = emberLog(S).filter(e => e.t <= 3 && e.why !== 'red_sleep');
  return l.filter(e => e.why === 'thin_harvest' || e.why === 'bless')[0] || l[l.length - 1] || null;
};
export const lampLit = S => !!(flag(S, 'lamp') || flag(S, 'lamp_gate'));
// an enemy's ring is round your own hall: nobody rides out, and nobody comes in
export const shutIn = S => (S.armies || []).some(a => a.owner !== 'player' && a.siege && a.siege.p === 'cinderfell');
export const owns = (S, p) => !!(S.prov && S.prov[p] && S.prov[p].owner === 'player');
export const rel = (S, h) => (S.houses && S.houses[h] && S.houses[h].rel) || 0;
export const status = (S, h) => (S.houses && S.houses[h] && S.houses[h].alive !== false && S.houses[h].status) || null;
export const who = (S, seat) => (S.council && S.council[seat] && S.council[seat].who) || null;
// has anybody shown this ruler what company does for the cold ones? The Thane's hall, a kitchen, or the people with the doors
export const knowsCompany = S => !!(flag(S, 'warm_house') || flag(S, 'buckle_warm') || flag(S, 'liora_nursed') || flag(S, 'liora_bark') || chose(S, 'road_people'));
// The one question of the last night: who says yes to it, best friends first, and the house that says no (null if none does).
const HOUSE_IDS = ['varkald', 'dravane', 'hollin', 'lanternford', 'stonekin', 'fens', 'merrow', 'sarn'];
export const willing = S => HOUSE_IDS.filter(h => ['ally', 'vassal'].indexOf(status(S, h)) >= 0 || (status(S, h) === 'pact' && rel(S, h) >= 40)).sort((a, b) => rel(S, b) - rel(S, a));
export const refuser = S => HOUSE_IDS.filter(h => status(S, h) && willing(S).indexOf(h) < 0).sort((a, b) => rel(S, a) - rel(S, b))[0] || null;
// what a wonder is called when somebody else remembers the day of it: "the day you ..."
const DEEDS = {
  thin_harvest: 'blessed the barley', bless: 'blessed the fields', first_council: 'first drew on the fire', red_sleep: 'burned the sleep out of your sister',
  mend: 'healed the sick', forge: 'lit the forges with it', calm: 'quieted a whole town', farsight: 'looked through the fire', ward: 'raised the ward', high: 'called it down in battle',
};
export const deed = e => (e && DEEDS[e.why]) || 'worked your last wonder';
export const lastDraw = S => { const l = emberLog(S); return l.length ? l[l.length - 1] : null; };
// Who comes to the gate last, after it has been shut: osric, brannoch or ilse if the one you sent home has walked back, else the miller or a Keeper.
export const lastOne = S => (flag(S, 'judged') === 'patron' ? { chancellor: 'osric', marshal: 'brannoch', whisperer: 'ilse' }[(S.traitor && S.traitor.seat) || 'chancellor']
  : flag(S, 'burned_mill') ? 'miller' : 'keeper');
// Why no market can be given to your seat, or null
export const marketFull = S => { const x = S.prov && S.prov.cinderfell, n = x && x.b ? x.b.market || 0 : 0; return n >= 3 ? 'Your market is as large as it can be.' : !n && x && Object.keys(x.b || {}).length >= 6 ? 'There is no room left in Cinderfell for a market.' : null; };
