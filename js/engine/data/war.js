// War on the map: the numbers of systems.md 9.1, 9.2 and 10.3 to 10.6 that have no other home, and the names of the
// player's armies and captains. What a company costs is in units.js, how it fights in combat.js.
import { GREY_EIGHT } from './combat.js';

// What a host is made of, in every eight companies. An army takes its companies by dealing round the list from the left,
// one of each kind that still has any, so the first few always show what a house is like.
export const HOST_OF = {
  varkald: [['spears', 3], ['menatarms', 3], ['archers', 1], ['riders', 1]],
  merrow: [['sellswords', 4], ['archers', 3], ['spears', 1]],
  dravane: [['knights', 2], ['menatarms', 2], ['archers', 2], ['spears', 2]],
  hollin: [['rangers', 4], ['archers', 3], ['spears', 1]],
  sarn: [['menatarms', 3], ['archers', 2], ['spears', 2], ['emberguard', 1]],
  lanternford: [['menatarms', 4], ['archers', 2], ['spears', 2]],
  stonekin: [['axemen', 8]],
  fens: [['archers', 3], ['menatarms', 3], ['spears', 2]],
  rebels: [['spears', 8]],
};
export const EIGHT = {};
for (const h of Object.keys(HOST_OF)) {
  const left = HOST_OF[h].map(x => x.slice()), out = [];
  while (out.length < 8) for (const x of left) if (x[1] > 0) { x[1] -= 1; out.push(x[0]); }
  EIGHT[h] = out;
}
EIGHT.grey = GREY_EIGHT.slice();
export const RIVAL_ARMY = 8;               // companies in one army of a rival house
export const START_ARMY = ['spears', 'spears', 'archers', 'menatarms'];

export const WAR_NUM = {
  home: 1.15,                              // a field army on its own land
  drake: 30,                               // what the dragon adds to the army its Queen leads
  folk: [1.2, 2.2, 0.9, 0.75],               // what townsfolk are worth beside soldiers, by the walls they stand on: measured (tests/war-fights.test.mjs), so
                                           // that an assault at 1.8 times the garrison's value really is the good bet systems.md 10.5 says it is.
                                           // They were 1, 1.3, 0.8, 0.6: a palisade fell to its own weight in spears, nine times in ten
  assault: 1.8,                            // how many times the garrison an assault left to the captains needs
  disband: 0.25,                           // a company under this share of its men goes home
  recover: 0.2, recoverStanding: 0.4, recoverHealers: 0.15,
  siegeLoss: 0.04, winterLoss: 0.08,
  hunger: 0.12, hungerMost: 0.4,            // of those behind the walls, who cannot stand on them any more, for every season of a siege
  turn: 0.3,                               // how likely, each season, the lord you left in his hall begins to write to your enemy
  revoltSeasons: 2,                        // how long a province in revolt can hold out
  leave: 3, lastFew: 2,                              // companies who stay whether they are paid or not
  unpaid: 0.05,                            // men who leave when the season's pay had to come from the bank
  swords: 6, kin: { pact: 2, more: 4 },    // the most hired companies, and of an ally's own
  ransom: 50,                              // gold for a captain taken alive, theirs or yours
  wounded: 2, prisoner: 4,                 // seasons without a commander who was hurt, or whom you could not buy back at once
  raw: 4, rawSkill: 1,                     // a new captain, promoted in a hurry, is worse at it for so many seasons
};

// how a story battle is fought: who attacks, on what ground, under what sky (null: as the province and the season have it)
// room: indoors there is room for so many companies, on foot, and only of those who are in the castle
export const STORY_KIND = {
  bridge: { me: 'att', terrain: 'plains', place: 'the bridge' }, field: { me: 'att' }, road: { me: 'att', terrain: 'plains', place: 'the north road' },
  hall: { me: 'def', terrain: 'plains', weather: 'clear', place: 'the great hall', room: 5 }, gate: { me: 'def', terrain: 'plains', folk: true, place: 'the gate' },
  wall: { me: 'def', folk: true, place: 'the walls' }, stand: { me: 'def', folk: true, all: true, place: 'Cinderfell' },
};
// The first battle of a reign is where one learns to answer. There the enemy makes only moves that one of the four first orders meets
// (charge, hold, loose, reserve: js/ui/battle/link.js, FIRST).
export const FIRST_MOVES = ['charge', 'press', 'recharge', 'volley', 'hold', 'fall', 'reserve', 'strike', 'allout', 'relief', 'tired', 'still', 'skirmish', 'captain', 'mass', 'hunt'];
export const STORY_MOST = 14;              // companies in a story battle, however large the player's host

export const ARMY_NAMES = ['the Crown\'s Own', 'the Harrow Watch', 'the Beacon Company', 'the Ash Road Company', 'the Hill Muster', 'the River Guard'];
// the captains of your second and third army, and those who follow them: every third name is the same army's next captain
export const CAPTAINS = ['Captain Edda Marsh', 'Captain Robb Tarrow', 'Captain Hild Carrow', 'Captain Joss Fenner', 'Captain Wynn Sorrel', 'Captain Alda Pike', 'Captain Tobin Reeve', 'Captain Greta Holm', 'Captain Perrin Lowe'];
export const GRADES = ['green', 'trained', 'veteran', 'elite'];
export const CHOICES = {
  spare: { label: 'Let its lords stay', hint: 'They keep part of the taxes for good.' },
  occupy: { label: 'Rule it yourself', hint: 'In a year all of its taxes are yours. Until then it needs soldiers.' },
  sack: { label: 'Let your army plunder it', hint: 'Three days. They take what they can carry. Many people will die.' },
};
// the same where the mist has been and nobody is left
export const EMPTY = {
  spare: { label: 'Give it back to its people', hint: 'Whoever had a house here may come home.' },
  occupy: { label: 'Settle it yourself', hint: 'First soldiers, and then a fire in every house.' },
  sack: { label: 'Strip the empty houses', hint: 'Lead, bells, hinges. Nobody is left to mind.' },
};
// the same in one of your own first towns, won back from an enemy: nobody in there is a foreign lord
export const YOURS = {
  spare: { label: 'Punish nobody', hint: 'Whoever grew rich under the enemy stays rich, and keeps part of the taxes.' },
  occupy: { label: 'Put your own officers in charge', hint: 'In a year all of its taxes are yours again. Until then it needs soldiers.' },
  sack: { label: 'Let your army plunder it', hint: 'Three days, in a town of your own. Many people will die.' },
};
export const KNOWN_YOURS = {
  spare: ['whisperer', 'People will call you fair. But some of them still have friends on the other side.'],
  occupy: ['marshal', 'They are tired of soldiers, even of ours. Without any there, they will revolt.'],
  sack: ['whisperer', 'They are your own people, {grace}. Every town will hear of it.'],
};
// what everybody at the table knows about each of them: [who says it, what they say]
export const KNOWN = {
  spare: ['whisperer', 'People will call you fair. But its lords still have friends on the other side.'],
  occupy: ['marshal', 'They will hate us for a year. Leave soldiers there, or they will revolt.'],
  sack: ['whisperer', 'Every town will hear of it, {grace}, and every other house.'],
};
export const KNOWN_EMPTY = {
  spare: ['warden', 'More of them will come home if it is their own house.'],
  occupy: ['marshal', 'Soldiers will go anywhere. Families take longer.'],
  sack: ['chancellor', 'It pays once. After that nobody will want to live there.'],
};
