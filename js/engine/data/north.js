// The north: its numbers (systems.md 8.1 to 8.7) and its few sentences. SPOILERS in the numbers. No sentence here may say more
// than weather, distance and rumour unless it is under a name that begins with `known`: those are used after the reveal only.
export const NORTH = {
  start: 2,                                // nothing gathers before the first Autumn
  neighbour: 0.25,                         // each dead neighbour beyond the first
  late: 28, lateRate: 1.5,                 // from this season on it comes faster
  base: 45, fort: 10, tower: 4, towerWatch: 4 /* more, with the Ash Watch */, people: 0.5, mountain: 10, seat: 20, beacon: 25, wardstone: 20, company: 2, companyMost: 10,
  assault: 3, perAsh: 80,                  // companies in an assault: 3, one per 80 ash, one per earlier assault there
  after: 0.25,                             // a beaten assault leaves the meter at a quarter
  flee: 0.4, crowd: 10,                    // of a fallen province's people, and what each living neighbour of yours feels
  guest: 20,                               // what a house thinks of a ruler who held its walls
  steps: [0.25, 0.5, 0.75, 0.9],           // the mist on the map
  swallows: 12,                            // the card grey_swallows waits until this season
};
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
  walls: { max: 30, text: 'Walls and watch', chip: 'walls', icon: 'walls' }, grain: { max: 15, text: 'Bread in store', chip: 'stores', icon: 'grain' },
  host: { max: 30, text: 'Those who will fight', chip: 'host', icon: 'army' }, folk: { max: 10, text: 'The realm behind you', chip: 'people', icon: 'commons' },
  allies: { max: 15, text: 'Friends', chip: 'friends', icon: 'envoy' },
};
export const LABELS = [[80, 'Let them come'], [60, 'We will hold'], [40, 'We may hold'], [-1e9, 'We will fall']];

// ---------------------------------------------------------------------------------------- what is said
// the mist over a living province, in the map's four steps
export const MIST = [
  { word: 'Clear', text: 'The northern sky is clear over {p}.' },
  { word: 'Mist on the hills', text: 'There is mist on the hills beyond {p}. It does not lift at noon.' },
  { word: 'Mist on the road', text: 'The mist has come down to the road in {p}. Travellers are taking the long way round.' },
  { word: 'Mist in the fields', text: 'The mist lies in the fields of {p}, and the dogs will not go out.' },
  { word: 'Mist at the gates', text: 'The mist stands at the gates of {p}. Nobody is sleeping much.' },
];
export const SAY = {
  soon: 'Something may come out of the mist at {p} before the season is over. Walls, a watchtower or a company there would help.',
  soonHall: 'Something may come out of the mist at Cinderfell before the season is over. If the hall falls, the reign falls with it.',
  fell: 'No word comes out of {p} any more. The mist lies over the roads, and nobody who went to look has come back.',
  fellFirst: 'No word comes out of {p}. A carter says that he turned round at the boundary stone, and that he could not tell you why.',
  crowd: 'Families from {p} are on the road, and some of them have stopped in {q}.',
  guest: 'The Grey has come for {p}, where your army is a guest.',
  guestHeld: 'The people of {p} know whose army stood with them.',
  guestLost: '{p} is lost, and your army has come away from it.',
  chronicle: 'The mist came down over {p}, and did not lift.',
  more: 'After this season there are {n} more, and then they are here.', next: 'After this season there is one more, and then they are here.', last: 'This is the last season. When it ends, they are here.',
  firstHeld: 'Lastlight held. Fewer than half of those who came to it are still on the road to you.',
  firstLost: 'Lastlight is gone. They fought there until the arrows ran out, and it cost the others dearly to pass.',
  home: 'Lastlight stands empty. Its people are on your wall tonight, and all of them are coming here.',
  none: 'There is nobody at Lastlight to stop them, and all of them are coming here.',
};
