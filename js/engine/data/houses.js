// Who the powers are: names, titles, captains and how they appear in running text. Identity only. What they are
// worth (hosts, temper, starting relations) is in data/powers.js, which follows docs/spec/systems.md.
//   name      in running text ("House Varkald", "the Stonekin"); fmt() capitalizes it at the start of a sentence
//   short     on the map and in tight rows
//   leader    in running text; leaderOf(S, id) also knows about a successor: heir, once the flag is set (or away: only for now), or gone(flags) is true
//   people    what its folk are called
//   captains  who leads its hosts, in the order they are used
//   many      the name is a plural ("the Stonekin have"): see verb() and agree()
//   word      one line for the envoy screen, true on the first day of the game
export const HOUSE = {
  varkald: {
    id: 'varkald', kind: 'great', name: 'House Varkald', short: 'Varkald', people: 'Varkalders', seat: 'irontor',
    leader: 'Baron Ulric', leaderFull: 'Baron Ulric Varkald, the Tollmaster', pron: 'he',
    heir: { flag: 'ulric_dead', away: 'ulric_jailed', awayFull: 'Runa Varkald, for the Baron', leader: 'Runa Varkald', leaderFull: 'Runa Varkald, the Tollmaster\'s widow', pron: 'she' },
    host: 'the Boar\'s Host', captains: ['Hacker Brand', 'Cousin Sigrun', 'Old Tusk'],
    word: 'He sells iron, takes tolls and sings loudly. He has wanted your road since before you were born.',
  },
  merrow: {
    id: 'merrow', kind: 'great', name: 'House Merrow', short: 'Merrow', people: 'Merrowmen', seat: 'heronsquay',
    leader: 'Lady Ysolde', leaderFull: 'Lady Ysolde Merrow, who owns the bank', pron: 'she',
    host: 'the Heron Companies', captains: ['Captain Quillon', 'Bettris Stane', 'the Factor\'s Hand'],
    word: 'Ships, wool and a bank. Half the world owes them money, and so do you.',
  },
  dravane: {
    id: 'dravane', kind: 'great', name: 'House Dravane', short: 'Dravane', people: 'Dravanes', seat: 'drakespire',
    leader: 'Queen Seraphine', leaderFull: 'Seraphine Dravane, Queen of the Dragon', pron: 'she',
    host: 'the Black Host', captains: ['Lord Castell Dravane', 'the Lady Amarant', 'Sir Joceran Vey'],
    word: 'The oldest family, the strongest army, and the last dragon in the world.',
  },
  hollin: {
    id: 'hollin', kind: 'great', name: 'House Hollin', short: 'Hollin', people: 'Hollinfolk', seat: 'stagholt',
    leader: 'Thane Rowan', leaderFull: 'Thane Rowan Hollin of the Deep Wood', pron: 'he',
    host: 'the Green Company', captains: ['Hesper Hollin', 'Warden Aldwin', 'Fletcher Wynn'],
    word: 'People of the forest. They put out their own magic fire long ago, and they won\'t say why.',
  },
  sarn: {
    id: 'sarn', kind: 'great', name: 'Sarn', short: 'Sarn', people: 'the Faithful', seat: 'dawnspire',
    leader: 'the Luminary', leaderFull: 'Malachar, Luminary of Sarn', pron: 'he',
    heir: { gone: F => !!F.malachar_held || F.malachar === 'stays', leader: 'Sister Verity', leaderFull: 'Sister Verity, for the Luminary', pron: 'she' },
    host: 'the Lantern Host', captains: ['Castellan Orrin', 'Sister Patience', 'the Lamp-Marshal'],
    word: 'The holy city. Its magic fire uses up more Ember in a week than you have.',
  },
  lanternford: {
    id: 'lanternford', kind: 'minor', name: 'Lanternford', short: 'Lanternford', people: 'Forders', seat: 'lanternford',
    leader: 'Speaker Tarn', leaderFull: 'Odile Tarn, Speaker of the Free City', pron: 'she',
    host: 'the City Bands', captains: ['Alderman Fisk', 'the Guild Captain'],
    word: 'A free city without a lord. They vote on everything, and their streets have very good lamps.',
  },
  stonekin: {
    id: 'stonekin', many: true, kind: 'minor', name: 'the Stonekin', short: 'Stonekin', people: 'Stonekin', seat: 'highdelve',
    leader: 'Elder Dagny', leaderFull: 'Dagny, Elder of Highdelve', pron: 'she',
    host: 'the Axe Hall', captains: ['Hallward Bruni', 'Deepdelver Ask'],
    word: 'Miners in a mountain. They take a long time to answer, and they never forget.',
  },
  fens: {
    id: 'fens', many: true, kind: 'minor', name: 'the Drowned Fens', short: 'Fens', people: 'Fenlanders', seat: 'drownedfens',
    leader: 'Cutter Maud', leaderFull: 'Cutter Maud of the Drowned Fens', pron: 'she',
    host: 'the Reavers', captains: ['Black Jory', 'Lucky Annis'],
    word: 'Robbers in flat boats. They are cheerful company. Count your spoons afterwards.',
  },
};
// the dead north: an owner on the map, never a party to talk to
export const GREY = { id: 'grey', kind: 'grey', name: 'the Grey', short: 'The Grey', people: 'the Hollowed', host: 'the Hollowed', captains: [] };

export function leaderOf(S, id, full) {
  const h = HOUSE[id];
  if (!h) return '';
  const F = (S && S.flags) || {}, away = h.heir && h.heir.away && !F[h.heir.flag] && F[h.heir.away], who = standsIn(S, id) ? h.heir : h;
  return full ? (away ? who.awayFull : who.leaderFull) : who.leader;
}
// Is somebody else speaking for this house by now?
// what a house is, for somebody who has never heard the name: "the Stonekin, the miners in the mountains,"
export const KNOWN_AS = { varkald: 'your neighbour', merrow: 'who own the bank', dravane: 'who have the last dragon', sarn: 'the holy city', hollin: 'the forest people', lanternford: 'the free city', stonekin: 'the miners in the mountains', fens: 'the marsh robbers' };
export const standsIn = (S, id) => { const h = HOUSE[id] && HOUSE[id].heir, F = (S && S.flags) || {}; return !!h && !!(h.gone ? h.gone(F) : F[h.flag] || F[h.away]); };
// a display name for any owner id
export function ownerName(S, id, short) {
  if (id === 'player') return 'House ' + (S && S.opts ? S.opts.house : 'Aldane');
  const h = id === 'grey' ? GREY : HOUSE[id];
  return h ? (short ? h.short : h.name) : '';
}
// Does the name of this owner take a plural verb? "House Sarn has", "the Stonekin have", "the rebels have".
export const isMany = id => id === 'rebels' || !!(HOUSE[id] && HOUSE[id].many);
export const verb = (id, one, more) => (isMany(id) ? more : one);
// The same for a sentence with {h} or {x} still in it: "{h} has" becomes "{h} have" for those who are many.
const MORE = { has: 'have', is: 'are', was: 'were', holds: 'hold', does: 'do' };
export const agree = (text, h, x) => (isMany(h) || isMany(x) ? text.replace(/\{(h|x)\} (has|is|was|holds|does)\b/g, (m, k, v) => (isMany(k === 'h' ? h : x) ? '{' + k + '} ' + MORE[v] : m)) : text);
