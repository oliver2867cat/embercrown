// What each chair at the table is worth, how its holder carries themselves, and what they say when a card gives them no line
// of their own. Everybody is treated alike here: nothing in this file knows who is false.
export const SEAT_INFO = {
  chancellor: { office: 'Chancellor', governs: 'Coin and law', does: ['The clerks find 8% more gold in the same taxes.'], lost: 'Nobody goes over the tax rolls. 8% less gold comes in.' },
  marshal: { office: 'Marshal', governs: 'The host', does: ['New companies arrive already trained.'], lost: 'New companies arrive green.' },
  whisperer: { office: 'Whisperer', governs: 'What people know', does: ['One inquiry a season, into anybody at your table.'], lost: 'There is nobody to make inquiries.' },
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
  chancellor: ['I have done the sum twice. This one.', 'It is the cheaper mistake, if it is one.', 'I should sleep better, {grace}. I mention it only as a consideration.', 'There is a precedent. There is always a precedent.',
    'I would do this, and I would do it quickly.', 'It isn\'t elegant. It balances.'],
  marshal: ['This one. I\'d not lose sleep over it.', 'If it were mine to choose, that\'s how I\'d go.', 'Do that, and let me worry about the rest.', 'It\'s what your father would have done. Take that how you like.',
    'It\'s the short road. I\'m fond of a short road.', 'I\'ve seen the other way tried. This.'],
  whisperer: ['People will like this one. The ones who matter.', 'I\'d do this. I\'d not say why, either.', 'It will be told well. That\'s most of it.', 'This is what they expect of you. That can be useful.',
    'I hear that this is the wise thing. I hear it from several people.', 'This, {grace}. The other one gets out by Thursday.'],
  warden: ['This one, child.', 'I\'d do that. I\'ve never been sorry for it.', 'It\'s the kind one. I like to start with the kind one.', 'You know already. You only want somebody to say it.',
    'Do that, and then eat something.', 'That\'s the one that lets you sleep.'],
};
