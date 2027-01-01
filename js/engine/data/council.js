// What each chair at the table is worth, how its holder carries themselves, and what they say when a card gives them no line
// of their own. Everybody is treated alike here: nothing in this file knows who is false.
export const SEAT_INFO = {
  chancellor: { office: 'Chancellor', governs: 'Money and laws', does: ['The clerks find 8% more gold in the same taxes.'], lost: 'Nobody checks the taxes. 8% less gold comes in.' },
  marshal: { office: 'Marshal', governs: 'The army', does: ['New companies arrive already trained.'], lost: 'New companies arrive without any training.' },
  whisperer: { office: 'Whisperer', governs: 'What people know', does: ['Once a season you can have one of your advisers looked into.'], lost: 'Nobody can look into your advisers for you.' },
  warden: { office: 'Hearthwarden', governs: 'The fire', does: ['Every miracle costs 1 Ember less.'], lost: 'Every miracle costs 1 Ember more.' },
};
// How somebody seems at your table. It proves nothing. Under ADRIFT they no longer do the work that the chair is for.
export const BEARING = [[80, 'devoted'], [60, 'loyal'], [40, 'dutiful'], [20, 'wavering'], [0, 'estranged']];
export const ADRIFT = 20;
export const LOYALTY = {
  start: { osric: 62, brannoch: 68, ilse: 56, thessaly: 74, mara: 64, corwin: 50, tansy: 66, ansel: 62 }, other: 45,
  heard: 2, unheard: -1,        // when their advice is taken, or not
  drift: 1, still: 3,           // a season's drift back toward where they started, once they are further from it than this
};
export const INQUIRY = { gold: 15 };
export const COUNSEL_KEPT = 5;
// Liora, by how often you have stopped for her
export const LIORA_WORD = [[6, 'very close to you'], [3, 'close to you'], [1, 'fond of you'], [0, 'keeping her distance']];

// Spoken for an answer that a councillor argues for without a line of their own.
export const GENERIC = {
  chancellor: ['I have thought it over, {grace}. This one.', 'I would do this, and I would do it soon.', 'This is the one that I could explain to anybody, {grace}.', 'It isn\'t perfect. But I would take it.'],
  marshal: ['This one, {grace}. I wouldn\'t lose any sleep over it.', 'If it were up to me, that\'s what I\'d do.', 'Do that, {grace}, and leave the rest to me.', 'That\'s the short way. I like the short way.'],
  whisperer: ['I would do this, {grace}.', 'I\'d do this, {grace}. I wouldn\'t tell anybody why.', 'This one, {grace}. You would wish afterwards that you had.', 'It\'s what they expect of you, {grace}. That can be useful.'],
  warden: ['This one, child.', 'I\'d do that, child. I wouldn\'t be sorry.', 'You know already, child. You only want somebody to say it.', 'Do that, child, and then eat something.'],
};

// ---------- how good a judge everybody is ----------
// From 1 to 5. right: how often somebody like that expects what will really happen; the rest of the time they say something else, and
// it is told afterwards what they had missed. learns: after how many seasons in the chair somebody new has learned one more.
// staff: what it costs to have a chair better informed, the first time and the second. kept: how many of their mistakes are remembered. waits: how
// many guesses may be waiting for the card that will settle them.
export const JUDGE = {
  start: { osric: 4, brannoch: 2, ilse: 3, thessaly: 3, mara: 3, corwin: 3, tansy: 2, ansel: 2, liora: 3 }, other: 1, lent: 2, most: 5,
  right: [0, 0.4, 0.58, 0.75, 0.87, 0.95],
  word: ['', 'often wrong', 'right half the time', 'mostly right', 'rarely wrong', 'almost never wrong'],
  learns: { mara: [4, 12], tansy: [4, 10], ansel: [4, 12], corwin: [8], liora: [12] },
  staff: [60, 120], kept: 8, waits: 24,
};
export const STAFF = {
  chancellor: { label: 'Hire two more clerks', does: 'They check the sums before anybody speaks.', have: 'More clerks check the sums.', done: 'Two new clerks sit down and begin to count.' },
  marshal: { label: 'Send out scouts', does: 'They go and look, so that nobody has to guess.', have: 'Scouts go and look first.', done: 'Four scouts ride out before it is light.' },
  whisperer: { label: 'Pay more people to listen', does: 'More ears, in more inns and kitchens.', have: 'More people listen for you.', done: 'From tonight there are more ears in more inns.' },
  warden: { label: 'Take on another Keeper', does: 'Somebody to read the old books and ask the other shrines.', have: 'A second Keeper reads the old books.', done: 'A young Keeper moves in, with a great many books.' },
};
// Said by somebody who has nothing to go on. Anybody may be sitting in the chair.
export const SHRUG = {
  chancellor: ['I can\'t work this one out, {grace}.', 'The numbers don\'t tell me.', 'I don\'t know. I have tried to count it, and I can\'t.'],
  marshal: ['No idea. I\'m a soldier.', 'I wouldn\'t like to guess.', 'Ask me about walls. About this I don\'t know.'],
  whisperer: ['I have heard nothing about it. That happens.', 'I don\'t know. Nobody is talking.', 'I can\'t tell you. I wish I could.'],
  warden: ['I don\'t know, child.', 'I can\'t see that far.', 'That one I can\'t tell you, child.'],
  liora: ['I honestly don\'t know.', 'I can\'t tell. What do you think?', 'Don\'t ask me. I would only be guessing.'],
};
