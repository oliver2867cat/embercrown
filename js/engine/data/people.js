// The named people of the court. Identity only: what a councillor brings to the realm belongs to the council rules.
//   short    in running text, and what the {chancellor} {marshal} {whisperer} {warden} tokens give
//   seat     the council seat this person holds or can be given (null for none)
//   seal     the wax seal used on their cards
//   word     how the council screen introduces them; true on the day they are met
export const PERSON = {
  osric: { id: 'osric', name: 'Osric Pell', short: 'Osric', formal: 'Pell', title: 'Chancellor', seat: 'chancellor', seal: 'chancellor', pron: 'he', age: 63,
    word: 'Has looked after the money for thirty years. He worries a lot, and he is usually right to.' },
  brannoch: { id: 'brannoch', name: 'Sir Brannoch Hale', short: 'Brannoch', formal: 'Hale', title: 'Marshal', seat: 'marshal', seal: 'marshal', pron: 'he', age: 57,
    word: 'Fought beside your father in the north. Bad knee, brave heart. Often speaks before he thinks.' },
  ilse: { id: 'ilse', name: 'Ilse Wren', short: 'Ilse', formal: 'Wren', title: 'Whisperer', seat: 'whisperer', seal: 'whisperer', pron: 'she', age: 34,
    word: 'Your spy. Knows what everybody had for supper, and who paid for it.' },
  thessaly: { id: 'thessaly', name: 'Mother Thessaly', short: 'Thessaly', formal: 'Mother Thessaly', title: 'Hearthwarden', seat: 'warden', seal: 'warden', pron: 'she', age: 61,
    word: 'Forty years beside the fire. She is past sixty, and looks ninety.' },
  mara: { id: 'mara', name: 'Mara Quill', short: 'Mara', formal: 'Quill', title: 'Chancellor', seat: 'chancellor', seal: 'chancellor', pron: 'she', age: 26,
    word: 'A young clerk. Mistakes make her laugh, and she has found a great many.' },
  corwin: { id: 'corwin', name: 'Red Corwin', short: 'Corwin', formal: 'Corwin', title: 'Marshal', seat: 'marshal', seal: 'marshal', pron: 'he', age: 49,
    word: 'A soldier for hire. He has never broken a contract, and he says so before he names his price.' },
  tansy: { id: 'tansy', name: 'Tansy', short: 'Tansy', formal: 'Tansy', title: 'Whisperer', seat: 'whisperer', seal: 'whisperer', pron: 'she', age: 17,
    word: 'She used to wash the dishes. Nobody looks at the girl who carries the soup.' },
  ansel: { id: 'ansel', name: 'Brother Ansel', short: 'Ansel', formal: 'Ansel', title: 'Hearthwarden', seat: 'warden', seal: 'warden', pron: 'he', age: 20,
    word: 'He looked after the old books. Asks forbidden questions, and then says sorry.' },
  liora: { id: 'liora', name: 'Liora', short: 'Liora', formal: 'Liora', title: 'Your sister', seat: null, seal: 'liora', pron: 'she', age: 19,
    word: 'Your sister and your heir. She asks what nobody else dares to ask.' },
  wick: { id: 'wick', name: 'Wick', short: 'Wick', formal: 'Wick', title: 'A kitchen boy', seat: null, seal: 'crown', pron: 'he', age: 9,
    word: 'Nine years old. He put his hand into the holy fire, and it didn\'t burn him.' },
  ashwalker: { id: 'ashwalker', name: 'the Ashwalker', short: 'the Ashwalker', formal: 'the Ashwalker', title: 'A hermit', seat: null, seal: 'ashwalker', pron: 'he', age: null,
    word: 'Walked out of the north in a snowstorm. He would rather sleep in the stable.' },
};
// who speaks for a seat while nobody holds it (used by the seat tokens and on cards spoken by an empty chair)
export const DEPUTY = {
  chancellor: 'the treasury clerk', marshal: 'the captain of the guard', whisperer: 'the night porter', warden: 'the youngest priest',
};
// ... and by whoever a house has lent you for it, when you took one of theirs instead of naming your own
const LENT = {
  chancellor: [['merrow_clerk', 'Lady Ysolde\'s nephew'], ['two_chancellors', 'one of your two chancellors'], ['own_sums', 'the treasury clerk']],
  marshal: [['dravane_captain', 'the Queen\'s captain'], ['hollin_captain', 'the Hollin captain']],
  whisperer: [['sarn_ears', 'the man from Sarn'], ['merrow_ears', 'the man from Merrow']],
  warden: [['porter_rake', 'the night porter'], ['sarn_warden', 'the priest from Sarn']],
};
const lentTo = (S, seat) => (LENT[seat] || []).filter(x => S && S.flags && S.flags[x[0]])[0] || null;
export const LENDER = (S, seat) => (lentTo(S, seat) || [null])[0];        // not one of yours: the flag that says whose, or null
// Brother Ansel, the youngest priest, has gone out into the snow (cut_page, by_heart in north.js), and the night porter has his rake
const noAnsel = S => !!S && ((S.flags && !!S.flags.ansel_went) || (S.chose && !!S.chose.by_heart));
export function deputy(S, seat) {
  const l = lentTo(S, seat);
  return l ? l[1] : seat === 'warden' && noAnsel(S) ? 'the night porter' : DEPUTY[seat] || '';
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
// "{marshal}, your marshal, ..." is true of whoever has the chair. Of somebody who only stands in for an empty one, the same words say just that.
const CALLED = /\{(chancellor|marshal|whisperer)\}, (?:your (?:chancellor|marshal|spy)|who leads your army|who looks after your (money|spies now))([,.]?)/g;
const STANDS = { chancellor: 'who stands in as your chancellor', marshal: 'who stands in as your marshal', whisperer: 'who stands in as your spy' };
// It is said as long as it is new. Two seasons later the name alone will do; and if you have taken the work on yourself, they stand in for nobody.
const YOURS = { chancellor: 'own_sums', marshal: 'own_host' };
const known = (S, seat) => { const c = ((S && S.council) || {})[seat] || {}; return !!(S && S.flags && S.flags[YOURS[seat]]) || (typeof c.t === 'number' && S.t - c.t > 2); };
export const calledRight = (S, text) => text.replace(CALLED, (all, seat, its, end, at, whole) => {
  const by = LENDER(S, seat);
  if (holder(S, seat)) return all;
  if (by === 'two_chancellors' || (!its && (!by || by === 'own_sums') && known(S, seat)))
    return '{' + seat + '}' + (end === '.' || (end && (/^ (["\u201c]|but\b)/.test(whole.slice(at + all.length)) || /, (?:says|asks|thinks) $/.test(whole.slice(0, at)))) ? end : '');
  if (its || (by && by !== 'own_sums')) return all;
  return '{' + seat + '}, ' + (seat === 'whisperer' && S.flags && S.flags.no_whisperer ? 'who hears a good deal at night' : STANDS[seat]) + end;
});
