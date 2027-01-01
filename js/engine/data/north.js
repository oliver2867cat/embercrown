// The north: its numbers (systems.md 8.1 to 8.7) and its few sentences. SPOILERS in the numbers. No sentence here may say more
// than weather, distance and rumour unless it is under a name that begins with `known`: those are used after the reveal only.
export const NORTH = {
  start: 2,                                // nothing gathers before the first Autumn
  neighbour: 0.25,                         // each dead neighbour beyond the first
  late: 26, lateRate: 2.2,                 // from this season on it comes faster
  base: 45, fort: 10, tower: 4, towerWatch: 4 /* more, with the Ash Watch */, people: 0.5, mountain: 10, seat: 20, beacon: 25, wardstone: 20, company: 2, companyMost: 10,
  assault: 3, perAsh: 80,                  // companies in an assault: 3, one per 80 ash, one per earlier assault there
  after: 0.25,                             // a beaten assault leaves the meter at a quarter
  flee: 0.4, crowd: 10,                    // of a fallen province's people, and what each living neighbour of yours feels
  guest: 20,                               // what a house thinks of a ruler who held its walls
  steps: [0.25, 0.5, 0.75, 0.9],           // the mist on the map
  swallows: 12,                            // the card grey_swallows waits until this season
  // the last years: every season the sun is lower, and the fields bring less, down to `most` of what they gave
  cold: { from: 28, step: 0.06, most: 0.45 },
  // The last winters: from `iron` on no drifters come any more, only those who once were soldiers, and they come seasoned; and the hall itself is
  // what they want most of all
  iron: 30, seasoned: [30, 33], hall: 8,
  swell: { from: 24, per: 1.3 },          // from this season on they are more every time: so many companies for each season (times swell, the difficulty)
  leave: { step: 2, gold: 3, people: 0.9, crowd: 14, most: 18 },      // a province given up: the mist must lie on its road; gold for the carts, for every thousand
                                           // people; the share of them who arrive; unrest where they go: crowd x newcomers / people there, up to `most`
};
// Marching into the mist to take a province back: in summer, for Ember, against as many as took it (war/plans.js, war/conquest.js)
export const INTO = { season: 1, ember: 2, more: 1, most: 6, people: 0.1, companies: 5, strip: 30 };
// The last two years, for whoever still has something to give: carts from the south beyond what the Exchange can move, captains for hire
// who need no place in an army, and a company of the young from every town, once.
export const LATE = { from: 28, carts: 2, dear: 2, hire: { gold: 75, more: 20, most: 4, stay: 2 }, call: { pop: 1, least: 3, unrest: 14, commons: -3 } };
// when it comes, and how many (8.6)
export const HOST = {
  fix: 28,
  day: { base: 38, own: 25, free: 300, ash: 40, min: 31, max: 38 },
  size: { base: 15, own: 15, free: 250, ash: 50, quenched: 3, min: 13, max: 30 },
  first: 0.4,                              // the share that comes by Lastlight first
  through: 0.45,                           // of a beaten first wave, what comes on all the same
  field: 0.34,                             // the share of the ruler's host that meets it, unless the largest army stands there itself
  // The battle at Cinderfell. In the field the Hollowed fight below their muster value, so an even fight on paper was never lost by
  // anybody (measured: tools/reigns.mjs). grim puts them back to what they are worth; heart is what readiness does for those who
  // stand there: 0.8 of their worth at nothing, 1.1 at a hundred, so that everything said and done for it is felt.
  grim: 1.2, heart: [0.8, 0.3],
  home: 1.15, ally: 48,                    // a field army on its own ground; what an ally or vassal sends, in muster value
  friends: 3,                              // how many of them can reach Cinderfell in time: as many as fill the readiness line. With all
                                           // eight houses coming, nobody who had bought enough friends could lose (measured: tools/reigns.mjs)
};
// readiness (8.7): the most a line can hold, and its name on the screen and in a chip
export const READY = {
  walls: { max: 25, text: 'Walls and watch', chip: 'walls', icon: 'walls' }, grain: { max: 15, text: 'Bread in store', chip: 'stores', icon: 'grain' },
  host: { max: 25, text: 'Those who will fight', chip: 'host', icon: 'army' }, folk: { max: 20, text: 'The realm behind you', chip: 'people', icon: 'commons' },
  allies: { max: 15, text: 'Friends', chip: 'friends', icon: 'envoy' },
};
// An answer whose line is full helps the next one. The sign says so, or nobody would know why soldiers fill the stores.
export const FULL = { walls: 'Your walls are as good as they can be', grain: 'Your stores are full', host: 'Your soldiers are as ready as they can be', folk: 'Your people are behind you already', allies: 'Your friends have promised all that they have' };
export const INSTEAD = { walls: 'the walls', grain: 'the stores', host: 'your soldiers', folk: 'your people', allies: 'your friends' };
// How it is counted: seasons of bread that fill the line; between which hearts an estate begins to stand with you and does so wholly;
// how many times their number the host line wants;
// thousands of people brought south for one point, and the most points they bring; the most points that answers at court can add to a
// line; what a point in an answer is worth.
export const COUNT = { bread: 8, heart: [40, 75], host: 1.4, brought: 2, broughtMost: 4, court: { walls: 10, grain: 6, host: 10, folk: 10, allies: 6 }, worth: 0.5 };
export const LABELS = [[80, 'Let them come'], [60, 'We will hold'], [40, 'We may hold'], [-1e9, 'We will fall']];

// ---------------------------------------------------------------------------------------- what is said
// the mist over a living province, in the map's four steps
export const MIST = [
  { word: 'Clear', text: 'The northern sky is clear over {p}.' },
  { word: 'Mist on the hills', text: 'There is mist on the hills beyond {p}. It is still there at noon.' },
  { word: 'Mist on the road', text: 'The mist has come down to the road in {p}. Travellers take the long way round.' },
  { word: 'Mist in the fields', text: 'The mist lies in the fields of {p}. Even the dogs refuse to go out.' },
  { word: 'Mist at the gates', text: 'The mist has reached the gates of {p}. Hardly anybody there can sleep.' },
];
export const SAY = {
  // each of these three is followed by what would still keep it out, if anything would (remedy() in north/gloom.js)
  soon: 'The mist will come into {p} when this season ends.',
  still: 'The mist did not get into {p} this time. It will try again when this season ends.',
  remedy: {
    built: 'What you are building there will be ready in time, and it is enough to keep it out.',
    // {n}: "three companies of your army", or "two more companies of your army" where some stand already; {g}: what does not count beside them
    men: '{n} there{g} would still keep it out.', guard: ', besides the town\'s own guard,',
    take: 'It would take {n} there to keep it out{g}.', none_: ' None can march there in time', some: ' Only {k} can march there in time', raise: ', but you can raise enough soldiers there now', next: ', but there is time to raise soldiers next door and march them in', fight: ' If it comes, whoever stands there will have to fight.',
    tower: 'A Watchtower begun there now would still keep it out.', stone: 'A Wardstone there would still keep it out.', ward: 'A miracle would still keep it out: Ward the Border, on the Realm page.',
    only: 'Nothing you could send there in time will keep it out, but a miracle still would: Ward the Border, on the Realm page. Without it, whoever stands there will have to fight.',
    none: 'Nothing that can be there in time will keep it out by itself. If it comes, whoever stands there will have to fight.',
  },
  never: ' What it has taken has never come back.',
  back: 'The mist did not come into {p}. What you did there has kept it out.',
  soonHall: 'The mist will come to Cinderfell, your capital, when this season ends. If your castle falls, your reign is over.',
  stillHall: 'The mist did not get to Cinderfell, your capital, this time. It will try again when this season ends. If your castle falls, your reign is over.',
  fell: 'No word comes out of {p} any more. The mist lies over the roads, and nobody who went to look has come back.',
  fellToo: 'No word comes out of {p} any more, either. The mist has taken it too.',
  armyAway: '{a} was camped outside {p} when the mist came. Your soldiers ran, and all of them got away. They are in {q} now.',
  armyGone: '{a} was camped outside {p} when the mist came. Nobody has heard from it since.',
  notYours: 'It was not your town. You don\'t have to do anything.',
  fellFirst: 'No word comes out of {p} any more. The mist has taken the town. A carter got as far as the first houses. He turned around, and he can\'t say why.',
  crowd: 'Families have fled from {p}, and some of them have come to {q}.',
  guest: 'The cold mist has come for {p}. It isn\'t your town, but your army is there.',
  guestHeld: '{p} was saved, and its people know that it was your army that stayed with them.',
  guestLost: '{p} is lost. What is left of your army has got away.',
  chronicle: 'The mist came down over {p}, and never went away again.',
  left: 'You have given up {p}. The houses are empty, and its people are on their way south, to {q}.', leftChron: 'You gave up {p}, and brought its people south.',
  into: 'Your army has marched into the mist. Magic fire is carried in front of it, to keep the soldiers alive.', out: '{p} is yours again. It is cold there, and hardly anybody is left.', outChron: 'Your army took {p} back from the mist.',
  cold: ['It is getting colder. From now on your fields will bring in less food every season.', 'Snow is lying on the barley. Your fields bring in only about {n} sacks for every 100 that they used to.'],
  more: 'The cold ones are on their way. After this season there are {n} more, and then they are here.', next: 'The cold ones are close. After this season there is one more, and then they are here.', last: 'This is the last season. When it ends, the cold ones will be at your walls.',
  firstHeld: 'Lastlight held out. More than half of the cold ones were stopped there. The others are still coming to you.',
  firstLost: 'Lastlight has fallen. Your people fought until they had no more arrows, and they stopped many of the cold ones.',
  home: 'The soldiers of Lastlight are standing on your wall tonight. The village up there has shut its gate, and all of the cold ones are walking past it, to you.',
  none: 'There is nobody at Lastlight to stop the cold ones. All of them are coming here.',
};
