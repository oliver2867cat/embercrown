// What each power is worth and what it is like: every number of systems.md 9.1 to 9.5, and how the powers sound in the
// dawn report. Who they are (names, leaders, captains) is in houses.js; how they answer an envoy is in envoy-lines.js.
//   host, grow, most, back   companies: on the first day, more each year, never above, won back each season
//   value    the mean muster value of one company        trade   gold a season from a friend
//   rel      what they think of you on the first day     burn    Ember they feed their own Hearth each season
//   aggr, greed, pride, trust, fear   temper, 0 to 100
//   from     the first season in which they may ask for tribute, or come for a province (the first year teaches, then they press);
//            null: they never make war on you of their own accord      raids   they come to rob, never to stay
import { standsIn } from './houses.js';
import { RANK_MARRIAGE } from './ranks.js';
export const POWER = {
  varkald: { host: 6, grow: 0.5, most: 10, back: 1, value: 14, trade: 6, rel: -30, aggr: 80, greed: 70, pride: 50, trust: 20, fear: 70, burn: 0, from: 5 },
  merrow: { host: 6, grow: 0.5, most: 11, back: 1, value: 15, trade: 14, rel: 0, aggr: 30, greed: 90, pride: 40, trust: 60, fear: 40, burn: 2, from: 7 },
  dravane: { host: 14, grow: 1.0, most: 24, back: 2, value: 17, trade: 12, rel: -10, aggr: 60, greed: 40, pride: 95, trust: 50, fear: 20, burn: 2, from: 8 },
  hollin: { host: 8, grow: 0.45, most: 12, back: 1, value: 15, trade: 8, rel: 5, aggr: 15, greed: 20, pride: 50, trust: 90, fear: 30, burn: 0, from: null },
  sarn: { host: 11, grow: 0.65, most: 18, back: 2, value: 16, trade: 10, rel: 0, aggr: 50, greed: 30, pride: 70, trust: 40, fear: 30, burn: 4, from: 14 },
  lanternford: { host: 5, grow: 0.2, most: 7, back: 1, value: 15, trade: 12, rel: 10, aggr: 5, greed: 80, pride: 30, trust: 60, fear: 60, burn: 0, from: 16, minor: true },
  stonekin: { host: 4, grow: 0.1, most: 5, back: 1, value: 20, trade: 5, rel: 0, aggr: 10, greed: 30, pride: 70, trust: 80, fear: 10, burn: 0, from: 8, minor: true, raids: true },
  fens: { host: 3, grow: 0.1, most: 4, back: 1, value: 14, trade: 0, rel: -10, aggr: 70, greed: 80, pride: 20, trust: 10, fear: 80, burn: 0, from: 6, minor: true, raids: true },
};

export const HOUSE_NUM = {
  land: 0.4,                               // the share of a host that does not depend on how much land is left
  busy: 0.4,                               // of its host, what a house at the southern front can spare for you
  exhWar: 3, exhPeace: 2, tired: 30,       // exhaustion a season; asks for a truce from `tired`
  truce: 8, tribute: 8, dues: 8,           // seasons
  duesBase: 20, duesPerProvince: 2,        // gold a season that a demand asks of you
  dare: 0.9, attack: 1.2, besiege: 0.8, relieve: 0.8,
  ask: 0.6,                                // the chance, each winter, that a house which could demand something does
  proud: 1.5,                              // beaten and poorer by a province, it asks for a truce unless its host is this much larger than yours
  patience: 5,                             // seasons a house that asked for a truce waits, unhurt, before the war simply stops
  word: 6,                                 // seasons for which a peace made at court holds a house back
  vassalWeak: 0.8, vassalRel: -30, vassalArrears: 2,
  refused: -10, bow: -15, others: -5,      // relation: a demand refused, a demand met, everybody else when you begin a war
  honour: { none: -5, pact: -15, truce: -20, ally: -25, wed: -25, vassal: -15, call: 3 },
  aid: 3,                                  // companies a called ally or vassal sends
  plunder: 80, plunderUnrest: 15,          // what the Baron takes the first time he has Cinderfell at his mercy
  reavers: { grain: 8, gold: 10, weak: 60, from: 5 },     // the Fens in autumn; under `weak` muster value they come up the river as well
  quiet: 2, quietMost: 3, doing: 0.6, again: 24,           // how long the map may be still before somebody does something; how soon a deed may come again
};
// A neighbour picks a province, says so without meaning to, and comes for it a season later (ai.js). gap: how many quiet seasons
// before somebody may, and by when somebody must; chance: in between, each season. rel: nobody who likes you this much does it.
// need: how much stronger than what guards the place they want to be, for a battle, a siege and a raid. sore: seasons a grudge lasts.
// fear: with this much land you are the one they are afraid of, and then two may come together.
export const EYE = {
  gap: { story: [5, 8], standard: [3, 4], iron: [2, 4] }, chance: 0.45, rel: 20, gift: -45, need: { field: 1.2, wall: 1.1, raid: 0.75 }, paid: 3,
  raid: { share: 0.4, least: 2, most: 4, gold: 35, grain: 14, rel: -5 }, sore: 12, soreRel: -10, fear: 6, together: 0.6, back: 3, safe: 16,
  swords: 3, twice: 2, stubborn: 1.6,      // the Baron: whom he hires for his second coming, how often he must be beaten, how much longer than others he goes on
  party: { least: 80, bring: 1.95, more: 2.8 },   // what they send for one province, against what guards it and half your best army
  small: 4, patient: 18,                   // a realm of so few provinces is robbed before it is conquered, until this season
  large: -6, largeMost: -30,               // what every province from the fifth on does to your neighbours' regard
};
export const FRONT = { from: 16, last: 10, tired: 30, lands: ['redwater', 'candlemarch'], base: 0.10, low: 0.05, high: 0.30, sided: 1.25 };
// what a relation leans towards (systems.md 9.3)
export const REST = { pact: 10, ally: 20, vassal: 0, wed: 15, land: -20, trust: 0.3, dread: 0.2, sarnKeepers: 0.5, hollinQuenched: 10, hollinBound: -3 };

// Envoys: score = base + rel x relation + honour x H + fear + power x P + circumstances. Yes at 50 or more.
export const ENVOY = {
  yes: 50, forsworn: -30, low: 25,
  gift: { 50: 5, 100: 10, 200: 18, every: 4, wish: 2 },
  pact: { base: 35, rel: 0.5, honour: 1, border: 10, atWar: 10, wish: 10, for: 12, again: 4, gold: 25, perProvince: 5 },   // for so many seasons; how soon it may be renewed; what the envoy carries
  alliance: { base: -10, rel: 0.5, honour: 1, enemy: 15, greyTook: 10, fought: 25, wed: 10, truth: 20, hollinQuenched: 20, hollinBound: -10, sarnQuenched: -30, sarnKeepers: 0.5, age: 4, honor: 25, dread: 85 },
  marriage: { base: -5, rel: 0.5, honour: 1, rank: RANK_MARRIAGE, pride: 5, gain: 25, safe: -40, commons: 40, dread: 50 },
  tribute: { base: -10, rel: 0.25, honour: 1, power: 1, pride: 4, aggr: 60, strength: 0.8 },
  submit: { base: -40, minor: -20, rel: 0.5, honour: 0.5, power: 1.5, pride: 2, seat: 40, half: 20, grey: 15 },
  truce: { yes: 20, tribute: 50, asks: 40, gold: 40, perProvince: 8, more: 0.5, says: { won: 10, lost: 10, took: 25, gave: 15 } },     // says: what a battle in the open (war/fight.js) and a town (war/conquest.js) do to the sum, for the line that explains it; gold only if they have not asked for it themselves; half as much again for every truce they have had from you before
  call: { honor: 75 },
};
export const ENVOYS = ['gift', 'pact', 'alliance', 'marriage', 'truce', 'call', 'tribute', 'submit', 'war'];     // in the order they are shown

// -100 .. 100 in a word (ui.md 9.5)
export const regard = n => (n <= -60 ? 'hostile' : n <= -20 ? 'cold' : n < 20 ? 'wary' : n < 40 ? 'cordial' : n < 60 ? 'warm' : 'close');

// one line on their temper, and what they are after when nothing else is going on
export const TEMPER = {
  varkald: 'Loud, proud, easily pleased, easily insulted.', merrow: 'Patient, polite, never once out of pocket.', dravane: 'Proud past reason, and always counting.',
  hollin: 'Slow to trust, and then for good.', sarn: 'Gentle, certain, and hard to argue with.', lanternford: 'Fair, tidy, and fond of a vote.',
  stonekin: 'They say little, and they keep it.', fens: 'Cheerful thieves. They respect a big stick.',
};
export const WANTS = {
  varkald: 'A toll on every cart that uses your road.', merrow: 'Your debt paid slowly, and your wool bought cheaply.', dravane: 'Every crown in the land to be a little lower than hers.',
  hollin: 'Fewer fires in the world. A given word that stays given.', sarn: 'More shrines, more candles, and nobody asking questions.', lanternford: 'Quiet roads and a full market.',
  stonekin: 'To be left alone with the mountain, and paid on time.', fens: 'Whatever you have left near the water.',
};
export const WISH = { gift: 'They have had bad luck. A gift now would count double.', friend: 'They are looking for a friend. A pact would come easier now.' };

// ---------------------------------------------------------------------------------------- how it sounds in the report
// Tokens as in the cards: {h} the house, {leader} its leader now, {p} a province. {x} is another house, {n} a number.
export const sayAs = (S, h, T) => (T[h + 'Heir'] && standsIn(S, h) ? T[h + 'Heir'] : T[h]);        // what a house says for itself, or whoever stands in for its head
export const SAY = {
  demand: {
    varkald: '{leader} wants {n} gold a season for your own road, and is counting your spears while you think.', merrow: 'House Merrow proposes a fee of {n} gold a season. The clerk who brought it had been measuring your gate.',
    dravane: '{leader} asks you for {n} gold a season. She does not explain.', sarn: 'The Luminary suggests a tithe of {n} gold a season. His Lantern Host suggests it too.', sarnHeir: '{leader} suggests a tithe of {n} gold a season. The Lantern Host suggests it too.',
    lanternford: 'Lanternford has voted you a road levy of {n} gold a season. It carried by one.', stonekin: 'The Stonekin say that you owe them {n} gold a season. They have not said what for.', fens: 'Cutter Maud offers not to rob you, for {n} gold a season.',
  },
  yields: '{h} has counted your spears again, and thought better of it.',
  grudge: '{leader} has not forgotten what you asked for. {h} is calling up every spear.',
  war: {
    varkald: '{leader} has declared war on you, by herald, with a drum.', merrow: 'House Merrow has declared war on you, in writing, with interest.', dravane: '{leader} has declared war on you. The Black Host is on the road.',
    sarn: 'Sarn has declared war on you, and is praying for you.', lanternford: 'Lanternford has declared war on you. It is in the minutes.', stonekin: 'The Stonekin have come up out of the mountain. They call it a debt.', fens: 'The Drowned Fens have declared war, more or less. They took the messenger\'s horse.',
  },
  gather: '{host} is gathering in {at}, one march from {p}.',
  eye: { war: '{host} is gathering in {at}, one march from {p}. They will come next season, unless something changes their mind.', raid: 'Riders from {h} have been seen above {p}, counting barns. They will be back next season, and not to count.' },
  eyeWinter: { war: '{host} is gathering in {at}, one march from {p}. They will come when the roads are open, in the summer, unless something changes their mind.', raid: 'Riders from {h} have been seen above {p}, counting barns. They will be back in the summer, and not to count.' },
  together: '{h} and {x} have sworn to stand together. They say that you have grown too large.',
  off: {
    pact: '{h} has your word now. {host} has gone home from the border of {p}.', gift: 'Your gift reached {h} in time. {host} will not come to {p}.', wall: '{host} has seen the new wall at {p}, and gone home.',
    men: '{host} has counted the spears at {p} again, and gone home.', else: '{host} has thought better of {p}, and gone home.',
  },
  refusedIt: '{h} has not had the gold it asked you for. There may be war over it in the spring.',
  offRaid: 'The riders from {h} have not been seen above {p} again. They found somewhere easier.',
  camp: '{host} is camped before the walls of {p}. The gates will open in {n}, unless somebody drives them off.',
  again: '{leader} has sold the silver and hired sellswords. You beat the Boar\'s Host once, and it means to come again.',
  burns: 'On the way {leader}\'s riders burned a farm at {p}.',
  robbedYou: '{h} came to {p} for whatever could be carried: {n} gold and {grain} grain.',
  robbedNot: '{h} went home from {p} with nothing.',
  fedOther: ['{host} has gone home from Cinderfell with {n} gold and everything in the lower yard. You have a truce.', '{host} has gone home from Cinderfell. There was no gold, so they took everything in the lower yard. You have a truce.'],
  comes: '{leader} has come up to {p} with every man he has. You can hear them singing.',
  comesHeir: '{leader} has come up to {p} with every man there is. Nobody is singing.',
  fed: ['The Boar\'s Host has gone home from Cinderfell, with {n} gold, your cattle and the good gate. You have a truce.', 'The Boar\'s Host has gone home from Cinderfell. There was no gold, so they took your cattle and the good gate. You have a truce.'],
  home: '{host} has given up on {p} and gone home.',
  ask: {
    varkald: '{leader} is tired of this war, and would take a truce if somebody offered one.', merrow: 'House Merrow has worked out what the war costs. An envoy would find the door open.', dravane: '{leader} has let it be known that an envoy would not be turned away.',
    sarn: 'The Luminary is praying for peace, quite loudly. Send an envoy.', sarnHeir: '{leader} would talk about a truce, and about the Luminary. She asks if he is eating. Send an envoy.', lanternford: 'Lanternford has tabled a motion to stop the war. It needs a seconder.', stonekin: 'The Stonekin have put their axes down. They have not said anything about it.', fens: 'Cutter Maud says she is only fighting out of politeness now. She would take a truce.', hollin: 'House Hollin would sooner stop. An envoy would be heard.',
  },
  fades: 'Nobody has fought {h} for so long that the war has simply stopped.',
  fadesLast: 'With the north as it is, {h} has let the war with you drop. Nobody has signed anything.',
  lapse: { truce: 'The truce with {h} is over.', pact: 'Your pact with {h} has run out.' },
  soon: { truce: 'The truce with {h} runs out at the end of this season.', pact: 'Your pact with {h} runs out at the end of this season.' },
  tributeEnds: '{h} has paid you the last of the tribute.',
  breaks: '{h} has stopped paying you, and stopped calling you lord.',
  dues: 'You could not pay {h} what you promised. They will come for it in the spring.',
  duesEnd: 'You have paid {h} the last of what you promised.',
  reavers: '{leader}\'s boats came up to {p} in the night. {grain} grain and {n} gold went back down the river with them.',
  boats: 'Flat boats have been seen below {p}, counting your chickens.',
  robbed: 'The Drowned Fens have robbed {p} this autumn. {x} is furious.',
  robbedHome: 'The Drowned Fens have robbed {p} this autumn, and left a note.',
  frontBegins: 'Queen Seraphine is marching on Sarn. Both sides say that it will be short.',
  frontEnds: 'Queen Seraphine and Sarn have stopped fighting. Neither will say who won.',
  frontHolds: ['The Black Host and the Lantern Host are still facing each other across a wet field.', 'Queen Seraphine has buried another company in the south. So has Sarn.', 'Sarn is holding, and singing about it.'],
  feudEnds: '{h} and {x} have stopped fighting. Nobody has apologized.',
  joins: '{h} has joined your war against {x}.',
  aidHome: 'The company that {h} lent you has gone home.',
};
