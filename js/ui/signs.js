// What the signs under an answer mean, in plain words. A sign is the engine's { text, tone, icon, about }. Its words stand under it
// where an answer is opened and where its outcome is told, until the player has met that kind of sign a few times: settings.signs
// counts them (js/ui/app.js), so that somebody who knows the game is not told everything for ever.
export const ENOUGH = 3;
const HOUSES = ['varkald', 'merrow', 'dravane', 'hollin', 'sarn', 'lanternford', 'stonekin', 'fens'];
export function kindOf(c) {
  const t = String(c.text), i = c.icon === 'honor' ? 'honour' : c.icon, moved = /[+\-\u2212]\s?\d/.test(t);
  if (/^Readiness/.test(t)) return 'ready';
  if (/debt/i.test(t)) return 'debt';
  if (/bank asks/.test(t)) return 'interest';
  if (i === 'oath' || i === 'oaths') return /kept/.test(t) ? 'kept' : /broken/.test(t) ? 'broken' : 'oath';
  if (/^Pact/.test(t)) return 'pact';
  if (/^Alliance/.test(t)) return 'ally';
  if (/^(Peace|Truce)/.test(t)) return 'peace';
  if (/holds? (its|their) land from you/.test(t)) return 'vassal';
  if (/^War with/.test(t)) return 'war';
  if (/^A battle/.test(t)) return 'battle';
  if (/ people in /.test(t)) return moved ? 'people' : null;
  if (i === 'army') return /joins? you/.test(t) ? 'company' : null;
  if (i === 'envoys') return moved ? 'all' : null;
  if (HOUSES.indexOf(i) >= 0) return moved ? 'house' : null;
  if (i === 'fort' || i === 'walls') return moved ? 'walls' : null;
  return ['commons', 'lords', 'keepers', 'honour', 'dread', 'gold', 'grain', 'mat', 'ember', 'manpower', 'unrest', 'loyalty', 'dice', 'whispers'].indexOf(i) >= 0 ? i : null;
}
const FAMILY = { varkald: 'Baron Ulric\u2019s family', merrow: 'Lady Ysolde\u2019s family', dravane: 'Queen Seraphine\u2019s family', hollin: 'Thane Rowan\u2019s people', sarn: 'The Luminary\u2019s people', lanternford: 'The people of Lanternford', stonekin: 'The miners in the mountains', fens: 'The people of the marsh' };
const both = (a, b) => (up => (up ? a : b));
const MEANS = {
  commons: both('Ordinary people like you better.', 'Ordinary people like you less.'),
  lords: both('The nobles like you better.', 'The nobles like you less.'),
  keepers: both('Those who tend the fire like you better.', 'Those who tend the fire like you less.'),
  honour: both('More people believe your word.', 'Fewer people believe your word.'),
  dread: both('More people are afraid of you. Your towns keep quieter, and your neighbours like you less.', 'Fewer people are afraid of you.'),
  gold: both('Into your treasury.', 'Out of your treasury, now.'),
  grain: both('Food for your people.', 'Food out of your stores.'),
  mat: both('Timber, stone and iron, to build with.', 'Timber, stone and iron, used up.'),
  ember: both('Magic from the fire, yours to spend.', 'Magic from the fire, spent now.'),
  manpower: both('More people who could become soldiers.', 'Fewer people left who could become soldiers.'),
  unrest: both('People there are closer to revolt.', 'People there are calmer.'),
  people: both('More people live there: more hands, and more mouths.', 'Fewer people live there now.'),
  loyalty: both('More likely to stand by you.', 'Less likely to stand by you.'),
  house: (up, c) => { const who = FAMILY[c.icon] || 'That family', like = / (family|bank)$/.test(who) ? ' likes' : ' like'; return who + like + (up ? ' you better.' : ' you less. Whoever hates you may attack.'); },
  all: both('Every great family likes you better.', 'Every great family likes you less.'),
  walls: both('Higher walls are harder to storm.', 'Lower walls are easier to storm.'),
  ready: both('You are better prepared for what is coming.', 'You are less prepared for what is coming.'),
  debt: (up, c) => (/cleared/.test(c.text) ? 'You owe the bank nothing more.' : up ? 'You owe the bank more.' : 'You owe the bank less.'),
  interest: () => 'What you owe grows faster.',
  oath: (up, c) => c.about || 'A promise. Whoever heard it will hold you to it.',
  kept: () => 'You kept your word, and it is remembered.',
  broken: () => 'You break your word, and it is remembered.',
  pact: () => 'Neither of you may attack the other.',
  ally: () => 'They are your friends, and may fight beside you.',
  peace: () => 'The fighting stops.',
  vassal: () => 'They keep their land, but you are above them now.',
  war: () => 'Their armies may march on you, and yours on them.',
  battle: () => 'You can command it yourself, or leave it to your captains.',
  company: () => 'A company is about a hundred soldiers.',
  dice: () => 'The chance that it works.',
  whispers: () => 'Something new about the night your father died.',
};
const up = c => !/[\-\u2212]\s?\d/.test(String(c.text));
export const means = c => { const k = kindOf(c); return k && MEANS[k] ? MEANS[k](up(c), c) : ''; };

let seen = {}, veiled = false;                    // seen: kind -> how many sealed answers have carried it
export const useSigns = (counts, hide) => { seen = counts || {}; veiled = !!hide; };
export const plainly = c => { const k = kindOf(c); return k && (seen[k] || 0) < ENOUGH ? means(c) : ''; };
// the counts after one more answer with these signs
export function met(list) {
  const out = Object.assign({}, seen);
  for (const k of new Set((list || []).map(kindOf).filter(Boolean))) out[k] = Math.min(ENOUGH, (out[k] || 0) + 1);
  return out;
}
// settings.blind: somebody who would rather be surprised sees only what has to be paid on the spot, and what would be promised.
const PRICE = ['gold', 'grain', 'mat', 'ember', 'manpower'];
export const hidden = () => veiled;
export const shown = list => (veiled ? (list || []).filter(c => kindOf(c) === 'oath' || (PRICE.indexOf(kindOf(c)) >= 0 && !up(c))) : list || []);
