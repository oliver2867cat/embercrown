// What can stand in a province, what the land gives, and what it all costs (systems.md 1.2, 3.3 to 3.9, 3.13).
// Ported from docs/spec/sim/rules.mjs: change a number there first.

export const TERRAIN = {
  //          grain       people   garrison  winter and siege losses
  plains:   { name: 'Plains',   fert: 1.25, cap: 30, def: 1.00, winter: 1.00 },
  coast:    { name: 'Coast',    fert: 1.00, cap: 26, def: 1.00, winter: 1.00 },
  hills:    { name: 'Hills',    fert: 0.80, cap: 20, def: 1.25, winter: 1.25 },
  forest:   { name: 'Forest',   fert: 0.75, cap: 18, def: 1.25, winter: 1.00 },
  mountain: { name: 'Mountain', fert: 0.50, cap: 12, def: 1.50, winter: 1.50 },
  marsh:    { name: 'Marsh',    fert: 0.60, cap: 10, def: 1.25, winter: 1.50 },
};

// gold: every season from the province; the rest multiply the named thing
export const FEATURE = {
  seat:        { name: 'Seat', text: 'A house rules from here. More people can live here, and it takes longer to starve out.', popCap: 4 },
  core:        { name: 'Your own land', text: 'It has been yours since before you were born.' },
  beacon:      { name: 'Beacon', text: 'The old watch fire faces north. The Grey comes slowly here.' },
  breadbasket: { name: 'Breadbasket', text: 'Deep soil. The fields grow a fifth more.', grain: 1.2 },
  iron:        { name: 'Iron', text: 'Good seams. Mines give half as much again.', mine: 1.5 },
  pass:        { name: 'Pass', text: 'The road narrows here: 10 gold a season in tolls, and it is easier to hold.', gold: 10, garrison: 1.25 },
  harbour:     { name: 'Harbour', text: 'Deep water. Ports earn half as much again.', port: 1.5 },
  bank:        { name: 'Bank', text: 'The counting houses pay 15 gold a season.', gold: 15 },
  ford:        { name: 'Ford', text: 'Everybody crosses here. Markets earn half as much again.', market: 1.5 },
  freecity:    { name: 'Free city', text: 'Room for more people, and 10 gold a season in fees.', gold: 10, popCap: 6 },
  horses:      { name: 'Horses', text: 'Riders and Knights raised here cost a fifth less gold.', cavalryCost: 0.8 },
  deepwood:    { name: 'Deep wood', text: 'Old timber. Workyards give a quarter more, and it is easier to hold.', workyard: 1.25, garrison: 1.25 },
  holy:        { name: 'Holy city', text: 'Pilgrims leave 12 gold a season while its Hearth burns.', gold: 12 },
  drake:       { name: 'Dragon', text: 'The last dragon nests here, and answers to the Queen.' },
  reavers:     { name: 'Reavers', text: 'Flat boats come out of the reeds every autumn.' },
  ruin:        { name: 'Ruin', text: 'Nobody has built here for a hundred years.' },
  highhearth:  { name: 'High Hearth', text: 'The oldest fire in the land was here. It is out.' },
  greyed:      { name: 'Lost', text: 'The Grey has it. Nobody goes in.' },
};

export const ECON = {
  taxPerK: 3.0,                        // gold per thousand people a season, Fair tax
  subsist: 0.30,                       // grain per thousand people in an average season without a Farmstead
  seasonGrain: [0.6, 1.0, 2.4, 0.0],   // share of an average season that arrives in each (sums to 4)
  harvest: [0.85, 1.15],               // the Autumn roll
  growth: 0.02, seasonGrowth: [1.2, 1.2, 1.0, 0.2], popMin: 0.5,
  reachPerStep: 3, fortUpkeep: 2,
  grainCapBase: 80, grainCapPerProvince: 20, matCapBase: 100, matCapPerLevel: 30,
  overflowGrain: 0.5, overflowMat: 1.0,
  unrestBase: 10, unrestDrift: 0.25, unrestMaxStep: 10,
  steward: 0.08,                       // what a Chancellor in office adds to the gold income (decisions.md 1.10)
};

// by level; index 0 is "none"
export const YIELD = {
  farm: [0, 8, 17, 28], workyard: [0, 4, 8, 13], mineMat: [0, 5, 10, 16], mineGold: [0, 3, 6, 10],
  marketFlat: [0, 8, 16, 26], marketPct: [0, 0.10, 0.20, 0.30], portGold: [0, 10, 20, 34], portGrain: [0, 4, 8, 12],
  granaryCap: [0, 60, 130, 220], barracksCap: [0, 2, 4, 6], barracksRegen: [0, 0.3, 0.6, 1.0],
  shrineCalm: [0, 3, 6, 9], watchCalm: [0, 3, 6, 9],
};

// cost: [gold, materials, seasons] for level 1, 2, 3; l3: the Work a third level needs
export const BUILDING = {
  farm:       { name: 'Farmstead', plural: 'Farmsteads', icon: 'farm', cost: [[60, 10, 1], [110, 25, 1], [190, 50, 2]],
    text: 'Fields, barns and people to work them.' },
  workyard:   { name: 'Workyard', plural: 'Workyards', icon: 'workyard', cost: [[50, 0, 1], [100, 10, 1], [180, 30, 2]], l3: 'guilds',
    text: 'Timber and cut stone for everything else.' },
  mine:       { name: 'Mine', plural: 'Mines', icon: 'mine', cost: [[90, 15, 2], [170, 35, 2], [300, 70, 3]], terrain: ['hills', 'mountain'], l3: 'guilds',
    text: 'Ore for the yards, and a little gold.', where: 'A mine needs hills or mountains.' },
  market:     { name: 'Market', plural: 'Markets', icon: 'market', cost: [[80, 15, 1], [160, 35, 2], [300, 70, 2]], l3: 'guilds',
    text: 'Stalls, scales and honest weights. Taxes come in fuller, and the Exchange will deal with you.' },
  granary:    { name: 'Granary', plural: 'Granaries', icon: 'granary', cost: [[50, 20, 1], [100, 45, 1], [180, 90, 2]],
    text: 'Dry stone and a locked door. It keeps bread for a bad year, or a siege.' },
  barracks:   { name: 'Barracks', plural: 'Barracks', icon: 'barracks', cost: [[80, 25, 1], [160, 50, 2], [280, 90, 2]], l3: 'drillyards',
    text: 'More men will come, and better companies can be raised here.' },
  shrine:     { name: 'Shrine', plural: 'Shrines', icon: 'shrine', cost: [[70, 20, 1], [140, 40, 2], [260, 80, 2]], l3: 'sanctum',
    text: 'A small fire and somebody to sit with it. People are easier for having one.' },
  watchtower: { name: 'Watchtower', plural: 'Watchtowers', icon: 'watchtower', cost: [[40, 15, 1], [80, 35, 1], [150, 70, 2]],
    text: 'Eyes on the road. Thieves mind them, and so do enemies.' },
  port:       { name: 'Port', plural: 'Ports', icon: 'port', cost: [[100, 30, 2], [200, 60, 2], [360, 110, 3]], terrain: ['coast'], l3: 'guilds',
    text: 'Ships pay to tie up, and the boats bring fish in every season.', where: 'A port needs the coast.' },
};
export const MAX_LEVEL = 3;
// the price of raising the walls to level 1, 2 and 3
export const WALLS = [[120, 60, 2], [240, 120, 3], [420, 220, 4]];
export const BUILD_DISCOUNT = 0.9;     // willing hands: the Commons at 75 or more

export const EXCHANGE = {
  grain: { buy: 2.0, sell: 0.8 }, mat: { buy: 3.0, sell: 1.2 },
  friend: { buy: 0.85, sell: 1.2 }, guildsBuy: 0.9, winterGrain: 1.5, volumeBase: 30, volumePerLevel: 10,
};
export const DEBT = {
  creditBase: 200, perProvince: 100, perRel: 2, perHonour: 2, step: 50,
  arrearsPenalty: 0.10, arrearsLimit: 4, bankruptAt: 2,
  callFirst: 12, callEvery: 7, callMost: 3, callShare: 0.5, callMissRate: 0.02, callMissRel: -10, callMissHonour: -2, callPaidRel: 5,
  honourLow: 40, honourHigh: 75, mintRate: -0.01, arrearsRate: 0.02, minRate: 0.01,
};
// How much of a province's output reaches the crown, and how it resents you, by the way it was taken (systems.md 10.6, 3.7)
//   integ: [share at first, seasons that lasts, share after]     sore: unrest for seasons 0 to 3, 4 to 7, 8 to 11
export const TAKEN = {
  core:   { integ: [1, 0, 1], sore: [0, 0, 0], name: 'Crown land' },
  spare:  { integ: [0.75, 4, 0.85], sore: [15, 8, 0], unrest: 25, honor: 3, dread: 0, name: 'Held by its own lords', rel: -5 },
  occupy: { integ: [0.5, 4, 1], sore: [35, 20, 10], unrest: 40, honor: 0, dread: 3, name: 'Occupied', rel: -10 },
  sack:   { integ: [0.4, 6, 0.85], sore: [45, 30, 15], unrest: 55, honor: -8, dread: 12, name: 'Sacked', rel: -25 },
};
export const BECOMES_CORE = { seasons: 12, withSurvey: 8, unrestUnder: 30 };
