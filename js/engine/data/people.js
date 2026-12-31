// The named people of the court. Identity only: what a councillor brings to the realm belongs to the council rules.
//   short    in running text, and what the {chancellor} {marshal} {whisperer} {warden} tokens give
//   seat     the council seat this person holds or can be given (null for none)
//   seal     the wax seal used on their cards
//   word     how the council screen introduces them; true on the day they are met
export const PERSON = {
  osric: { id: 'osric', name: 'Osric Pell', short: 'Osric', formal: 'Pell', title: 'Chancellor', seat: 'chancellor', seal: 'chancellor', pron: 'he', age: 63,
    word: 'Has kept the realm\'s books for thirty years. Tidies when he is worried.' },
  brannoch: { id: 'brannoch', name: 'Sir Brannoch Hale', short: 'Brannoch', formal: 'Hale', title: 'Marshal', seat: 'marshal', seal: 'marshal', pron: 'he', age: 57,
    word: 'Fought beside your father at Eskarne. Bad knee, good judgement.' },
  ilse: { id: 'ilse', name: 'Ilse Wren', short: 'Ilse', formal: 'Wren', title: 'Whisperer', seat: 'whisperer', seal: 'whisperer', pron: 'she', age: 34,
    word: 'Knows what everybody had for supper, and who paid for it.' },
  thessaly: { id: 'thessaly', name: 'Mother Thessaly', short: 'Thessaly', formal: 'Mother Thessaly', title: 'Hearthwarden', seat: 'warden', seal: 'warden', pron: 'she', age: 61,
    word: 'Forty years at the fire. She is sixty-one, looks ninety, and will tell you what it cost.' },
  mara: { id: 'mara', name: 'Mara Quill', short: 'Mara', formal: 'Quill', title: 'Chancellor', seat: 'chancellor', seal: 'chancellor', pron: 'she', age: 26,
    word: 'A clerk who finds errors hilarious, and has found a great many.' },
  corwin: { id: 'corwin', name: 'Red Corwin', short: 'Corwin', formal: 'Corwin', title: 'Marshal', seat: 'marshal', seal: 'marshal', pron: 'he', age: 49,
    word: 'A sellsword. Has never broken a contract, and says so before he names the price.' },
  tansy: { id: 'tansy', name: 'Tansy', short: 'Tansy', formal: 'Tansy', title: 'Whisperer', seat: 'whisperer', seal: 'whisperer', pron: 'she', age: 17,
    word: 'Scullion. Nobody looks at who carries the soup.' },
  ansel: { id: 'ansel', name: 'Brother Ansel', short: 'Ansel', formal: 'Ansel', title: 'Hearthwarden', seat: 'warden', seal: 'warden', pron: 'he', age: 20,
    word: 'An archivist who asks forbidden questions, then says sorry.' },
  liora: { id: 'liora', name: 'Liora', short: 'Liora', formal: 'Liora', title: 'Your sister', seat: null, seal: 'liora', pron: 'she', age: 19,
    word: 'Your sister and your heir. Asks what everyone else is stepping around.' },
  wick: { id: 'wick', name: 'Wick', short: 'Wick', formal: 'Wick', title: 'A kitchen boy', seat: null, seal: 'crown', pron: 'he', age: 9,
    word: 'Nine years old. Put his hand in a shrine fire, and it did not burn.' },
  ashwalker: { id: 'ashwalker', name: 'the Ashwalker', short: 'the Ashwalker', formal: 'the Ashwalker', title: 'A hermit', seat: null, seal: 'ashwalker', pron: 'he', age: null,
    word: 'Walked out of the north in a snowstorm. Prefers the stable.' },
};
// who speaks for a seat while nobody holds it (used by the seat tokens and on cards spoken by an empty chair)
export const DEPUTY = {
  chancellor: 'the exchequer clerk', marshal: 'the captain of the guard', whisperer: 'the night porter', warden: 'the youngest Keeper',
};
// ... and by whoever a house has lent you for it, when you took one of theirs instead of naming your own
const LENT = {
  chancellor: [['merrow_clerk', 'Lady Ysolde\'s man'], ['two_chancellors', 'the chancellor from Lanternford'], ['own_sums', 'the exchequer clerk']],
  marshal: [['dravane_captain', 'the Queen\'s captain'], ['hollin_captain', 'the Hollin captain']],
  whisperer: [['sarn_ears', 'the man from Dawnspire'], ['merrow_ears', 'the man from the Quay']],
  warden: [['porter_rake', 'the night porter'], ['sarn_warden', 'the Keeper from Dawnspire']],
};
export function deputy(S, seat) {
  const l = (LENT[seat] || []).filter(x => S && S.flags && S.flags[x[0]])[0];
  return l ? l[1] : DEPUTY[seat] || '';
}
export const SEAT_TITLE = { chancellor: 'Chancellor', marshal: 'Marshal', whisperer: 'Whisperer', warden: 'Hearthwarden' };

// the person in a seat now, or null
export function holder(S, seat) {
  const c = S && S.council && S.council[seat];
  return c && c.who ? PERSON[c.who] || null : null;
}
// how to name a seat's holder in running text
export function seatName(S, seat) {
  const p = holder(S, seat);
  return p ? p.short : deputy(S, seat);
}
