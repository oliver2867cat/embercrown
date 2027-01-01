// Small questions the story asks of a reign. Shared by every decision pack; pure, and safe on a half-empty state.
import { seasonOf } from '../core.js';
import { PROVINCES } from './provinces.js';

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
// Do ordinary people know what the fire does? You told them, or they have read it on their doors and seen you burn the paper.
export const realmKnows = S => !!flag(S, 'told_realm') || chose(S, 'it_gets_out') === 'burn';
export const emberLog = S => (S.stats && S.stats.emberLog) || [];
export const emberSpent = S => (S.stats && S.stats.emberSpent) || 0;
// Ember drawn before the first winter was out: the barley, or whatever it was
export const firstDraw = S => {
  const l = emberLog(S).filter(e => e.t <= 3 && e.why !== 'red_sleep');
  return l.filter(e => e.why === 'thin_harvest' || e.why === 'bless')[0] || l[l.length - 1] || null;
};
export const lampLit = S => !!(flag(S, 'lamp') || flag(S, 'lamp_gate'));
// an enemy's ring is round your own hall: nobody rides out, and nobody comes in
export const shutIn = S => ringed(S, 'cinderfell');
const ringed = (S, p) => (S.armies || []).some(a => a.owner !== 'player' && a.siege && a.siege.p === p);
// the mist has been announced for this town, or an enemy's ring lies round it: nobody there has time for ordinary things
export const threatened = (S, p) => !!(S.grey && S.grey.due && S.grey.due[p] !== undefined) || ringed(S, p);
// what the last night's battle left of the wall: did they break the gate itself, and did any of them get past the wall at all?
const lastDay = S => (S.grey && S.grey.day) || {};
export const wallHeld = S => !flag(S, 'walls_fell') && lastDay(S).result === 'won';
export const gateBroken = S => !wallHeld(S) || (lastDay(S).lines || [])[1] > 0;
export const gotIn = S => !wallHeld(S) || (lastDay(S).lines || []).some(x => x > 0);
// the town that the Queen's dragon burned because the ruler had asked for it (its name stands in the chronicle; the second wording is that of older reigns), or null
const BURNT = /^The Queen's dragon burned (.+?), because |^The dragon was sent to (.+?), at /, bare = s => s.replace(/^the /i, '');
export const burnt = S => { const l = (S.chronicle || []).map(x => BURNT.exec(x.text || '')).filter(Boolean).pop(), at = l && bare(l[1] || l[2]); return at ? Object.keys(PROVINCES).filter(p => bare(PROVINCES[p].name) === at)[0] || null : null; };
// what the ruler has done to a town that was this house's own: 'burned', 'sacked' or null
export const harmed = (S, h) => (burnt(S) && PROVINCES[burnt(S)].owner === h ? 'burned' : Object.keys(S.prov || {}).some(p => PROVINCES[p].owner === h && S.prov[p].how === 'sack') ? 'sacked' : null);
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
// what a miracle is called when somebody else remembers the day of it: "the day you ..."
const DEEDS = {
  thin_harvest: 'saved the barley', bless: 'blessed the fields', first_council: 'first used the magic fire', red_sleep: 'burned the sleep out of your sister',
  mend: 'healed the sick', forge: 'lit the forges with the magic fire', calm: 'calmed the whole kingdom', farsight: 'looked into the fire, to see your enemies', ward: 'drove back the mist',
  high: 'called the fire down in battle', battle: 'called the fire down in battle', recruit: 'gave the fire to your soldiers', mist: 'sent an army into the mist', strike_w: 'lit the hall at the Feast',
  tanners_fever: 'burned the fever out of seventy families', rain_seller: 'made it rain', wolf_winter: 'drove the wolves from the farms', first_snow: 'warmed the stones of Tallow Row',
};
export const deed = e => (e && DEEDS[e.why]) || 'worked your last miracle';
// Which of your miracles killed the village of Skelby, where it wasn't your sister's: the last one before the village was found that was big
// enough for fourteen people (one Ember is eleven) and isn't the first stone in the hermit's cloth, which has dead of its own.
// Null: it was the great healing day in Sarn.
export const skelby = S => {
  const at = ['quiet_village', 'fire_tally'].map(id => seen(S, id)).filter(t => t >= 0)[0], first = firstDraw(S);
  return emberLog(S).filter(e => e !== first && e.n >= 2 && e.t <= (at === undefined ? S.t : at) && ['emberguard', 'wardstone'].indexOf(e.why) < 0).pop() || null;
};
export const lastDraw = S => { const l = emberLog(S); return l.length ? l[l.length - 1] : null; };
// Who comes to the gate last, after it has been shut: osric, brannoch or ilse if the one you sent home has walked back, else the miller or a Keeper.
export const lastOne = S => (flag(S, 'judged') === 'patron' ? { chancellor: 'osric', marshal: 'brannoch', whisperer: 'ilse' }[(S.traitor && S.traitor.seat) || 'chancellor']
  : flag(S, 'burned_mill') ? 'miller' : 'keeper');
// Why no market can be given to your seat, or null
export const marketFull = S => { const x = S.prov && S.prov.cinderfell, n = x && x.b ? x.b.market || 0 : 0; return n >= 3 ? 'Your market is as large as it can be.' : !n && x && Object.keys(x.b || {}).length >= 6 ? 'There is no room left in Cinderfell for a market.' : null; };
