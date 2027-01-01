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
  beacon:      { name: 'Beacon', text: 'An old watch fire that can be seen far to the north. The Grey comes more slowly here.' },
  breadbasket: { name: 'Breadbasket', text: 'Deep soil. The fields grow a fifth more.', grain: 1.2 },
  iron:        { name: 'Iron', text: 'There is a lot of iron here. Mines give half as much again.', mine: 1.5 },
  pass:        { name: 'Pass', text: 'The road narrows here: 10 gold a season in tolls, and it is easier to hold.', gold: 10, garrison: 1.25 },
  harbour:     { name: 'Harbour', text: 'Deep water. Ports earn half as much again.', port: 1.5 },
  bank:        { name: 'Bank', text: 'The bank has its offices here, and they pay 15 gold a season.', gold: 15 },
  ford:        { name: 'Ford', text: 'Everybody crosses here. Markets earn half as much again.', market: 1.5 },
  freecity:    { name: 'Free city', text: 'There is room for more people, and the market pays you 10 gold a season.', gold: 10, popCap: 6 },
  horses:      { name: 'Horses', text: 'Riders and Knights raised here cost a fifth less gold.', cavalryCost: 0.8 },
  deepwood:    { name: 'Deep wood', text: 'Very old trees. Workyards give a quarter more, and it is easier to hold.', workyard: 1.25, garrison: 1.25 },
  holy:        { name: 'Holy city', text: 'Pilgrims leave 12 gold a season while its Hearth burns.', gold: 12 },
  drake:       { name: 'Dragon', text: 'The last dragon in the world sleeps here. It obeys the Queen.' },
  reavers:     { name: 'Reavers', text: 'Robbers live here. Their flat boats come out of the reeds every autumn.' },
  ruin:        { name: 'Ruin', text: 'Nobody has built here for a hundred years.' },
  highhearth:  { name: 'High Hearth', text: 'The oldest fire in the land was here. It is out.' },
  greyed:      { name: 'Lost', text: 'The Grey has it. Nobody goes in.' },
};

export const ECON = {
  taxPerK: 3.0,                        // gold per thousand people a season, Fair tax
  subsist: 0.30,                       // grain per thousand people in an average season without a Farmstead
  famine: [0.35, 0.95],                 // the share of the bread that must be missing before the famine meter rises by one, and by two
  seasonGrain: [0.6, 1.0, 2.4, 0.0],   // share of an average season that arrives in each (sums to 4)
  harvest: [0.85, 1.15],               // the Autumn roll
  growth: 0.02, seasonGrowth: [1.2, 1.2, 1.0, 0.2], popMin: 0.5,
  reachPerStep: 3, fortUpkeep: 2,
  wide: [4, 0.25], wideUnrest: [5, 4], // beyond four provinces each makes all of them 25% dearer to govern; beyond five, unrest +4 in every one
  supply: [6, 0.05], away: 0.25,       // beyond so many companies each makes all of them 5% dearer to keep; on somebody else's land a quarter more
  roads: { reach: 0.5, supply: 0.5, trade: 1.5 },                                           // what the King's Roads make of these
  best: { volume: 30, walls: 0.75, arms: 0.75, bread: 0.75, shrine: 3 },                      // what a third level opens: a market or port, a workyard, a mine, a granary, a shrine; companies raised at a barracks know their trade; a farm feeds the companies that stand there
  worth: { mat: 2, grain: 1.5 },       // what a load of stone and a sack of grain are worth in gold, when a building is asked what it brings back
  hunger: { lose: 0.02, more: 0.18 },  // the share of the people who go when there is no bread, and more the less there is
  disorder: 140,                       // unrest that would cost a province everything it makes
  grainCapBase: 80, grainCapPerProvince: 20, matCapBase: 100, matCapPerLevel: 30,
  overflowGrain: 0.5, overflowMat: 1.0,
  unrestBase: 10, unrestDrift: 0.25, unrestMaxStep: 10,
  steward: 0.08,                       // what a Chancellor in office adds to the gold income (decisions.md 1.10)
};

// by level; index 0 is "none"
export const YIELD = {
  farm: [0, 8, 17, 28], workyard: [0, 4, 9, 15], mineMat: [0, 5, 10, 16], mineGold: [0, 4, 9, 15],
  marketFlat: [0, 9, 20, 34], marketPct: [0, 0.10, 0.20, 0.30], portGold: [0, 11, 25, 42], portGrain: [0, 4, 8, 12],
  granaryCap: [0, 60, 130, 220], barracksCap: [0, 2, 4, 6], barracksRegen: [0, 0.3, 0.6, 1.0],
  shrineCalm: [0, 3, 6, 9], watchCalm: [0, 3, 6, 9],
};

// cost: [gold, materials, seasons] for level 1, 2, 3; l3: the Work a third level needs
export const BUILDING = {
  farm:       { name: 'Farmstead', plural: 'Farmsteads', icon: 'farm', cost: [[42, 4, 1], [80, 18, 1], [135, 35, 2]],
    text: 'Fields, barns and people to work them.' },
  workyard:   { name: 'Workyard', plural: 'Workyards', icon: 'workyard', cost: [[36, 0, 1], [60, 6, 1], [80, 18, 2]], l3: 'guilds',
    text: 'Wood and cut stone, for everything else that you want to build.' },
  mine:       { name: 'Mine', plural: 'Mines', icon: 'mine', cost: [[56, 8, 2], [90, 18, 2], [130, 25, 3]], terrain: ['hills', 'mountain'], l3: 'guilds',
    text: 'Iron, which you need for building, and a little gold.', where: 'A mine needs hills or mountains.' },
  market:     { name: 'Market', plural: 'Markets', icon: 'market', cost: [[50, 5, 1], [70, 12, 2], [120, 28, 2]], l3: 'guilds',
    text: 'Stalls, and scales that don\'t cheat anybody. You get more taxes, and the Exchange will trade with you.' },
  granary:    { name: 'Granary', plural: 'Granaries', icon: 'granary', cost: [[50, 20, 1], [100, 45, 1], [180, 90, 2]],
    text: 'A dry stone house with a good lock. It keeps grain for a bad year, or for a siege.' },
  barracks:   { name: 'Barracks', plural: 'Barracks', icon: 'barracks', cost: [[80, 25, 1], [160, 50, 2], [280, 90, 2]], l3: 'drillyards',
    text: 'More men join your army, and you can raise better companies here.' },
  shrine:     { name: 'Shrine', plural: 'Shrines', icon: 'shrine', cost: [[70, 20, 1], [140, 40, 2], [260, 80, 2]], l3: 'sanctum',
    text: 'A small fire, and a priest who looks after it. People are calmer where there is one.' },
  watchtower: { name: 'Watchtower', plural: 'Watchtowers', icon: 'watchtower', cost: [[40, 15, 1], [80, 35, 1], [150, 70, 2]],
    text: 'Somebody up there always watches the road. Thieves don\'t like that, and neither do enemies.' },
  port:       { name: 'Port', plural: 'Ports', icon: 'port', cost: [[66, 12, 2], [105, 25, 2], [180, 45, 3]], terrain: ['coast'], l3: 'guilds',
    text: 'Ships pay to land here, and the fishing boats bring in food every season.', where: 'A port needs the coast.' },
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
  creditBase: 200, perProvince: 100, perRel: 2, perHonour: 2, step: 50, heavy: 450, heavyRate: 0.02,      // whoever owes more than this pays 2% more on all of it
  arrearsPenalty: 0.05, arrearsLimit: 6, bankruptAt: 2.5,
  callFirst: 12, callEvery: 7, callMost: 3, callShare: 0.5, callMissRate: 0.02, callMissRel: -10, callMissHonour: -4, callMissLords: -4, callPaidRel: 5,
  honourLow: 40, honourHigh: 75, mintRate: -0.01, arrearsRate: 0.01, maxRate: 0.12, minRate: 0.01,
};
// How much of a province's output reaches the crown, and how it resents you, by the way it was taken (systems.md 10.6, 3.7)
//   integ: [share at first, seasons that lasts, share after]     sore: unrest for seasons 0 to 3, 4 to 7, 8 to 11
export const TAKEN = {
  core:   { integ: [1, 0, 1], sore: [0, 0, 0], name: 'Crown land' },
  spare:  { integ: [0.65, 4, 0.7], sore: [15, 8, 0], unrest: 25, honor: 3, dread: 0, name: 'Held by its own lords', rel: -5 },
  occupy: { integ: [0.5, 4, 1], sore: [28, 16, 8], unrest: 40, honor: 0, dread: 3, name: 'Occupied', rel: -10, alone: 12 },        // alone: unrest while no company of yours stands there, for the first year
  sack:   { integ: [0.4, 6, 0.75], sore: [45, 30, 15], unrest: 55, honor: -8, dread: 12, name: 'Sacked', rel: -25, others: -12 },
};
export const BECOMES_CORE = { seasons: 12, withSurvey: 8, unrestUnder: 30 };
