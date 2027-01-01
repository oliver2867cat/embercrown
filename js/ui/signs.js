// What the signs under an answer mean, in plain words. A sign is the engine's { text, tone, icon, about }. Its words stand under it
// where an answer is opened and where its outcome is told, until the player has met that kind of sign a few times: settings.signs
// counts them (js/ui/app.js), so that somebody who knows the game is not told everything for ever.
export const ENOUGH = 3;
const HOUSES = ['varkald', 'merrow', 'dravane', 'hollin', 'sarn', 'lanternford', 'stonekin', 'fens'];
export function kindOf(c) {
  const t = String(c.text), i = c.icon === 'honor' ? 'honour' : c.icon, moved = /[+\-\u2212]\s?\d/.test(t);
  if (/^Readiness/.test(t)) return 'ready';
  if (i === 'exchange') return 'exchange';
  if (/^The rebels go home/.test(t)) return 'home';
  if (/^No Ember comes in/.test(t)) return 'dry';
  if (/^Your store of Ember/.test(t)) return 'full';
  if (/^The Hearth of .* goes out/.test(t)) return 'cold';
  if (/ Ember a season/.test(t)) return 'glow';
  if (/ room for Ember/.test(t)) return 'bowl';
  if (/ (taxes|rations), .*seasons$|: \d+ seasons$/.test(t)) return 'bound';
  if (/^Garrison /.test(t)) return 'garrison';
  if (/^You are as ready/.test(t)) return null;
  if (/debt/i.test(t)) return 'debt';
  if (/ gold a season/.test(t)) return 'income';
  if (/bank asks/.test(t)) return 'interest';
  if (i === 'oath' || i === 'oaths') return /kept/.test(t) ? 'kept' : /broken/.test(t) ? 'broken' : 'oath';
  if (/^Pact/.test(t)) return 'pact';
  if (/^Alliance/.test(t)) return 'ally';
  if (/^(Peace|Truce)/.test(t)) return 'peace';
  if (/holds? (its|their) land from you/.test(t)) return 'vassal';
  if (/^War with/.test(t)) return 'war';
  if (/^A battle/.test(t)) return 'battle';
  if (/ holds out a season /.test(t)) return 'hold';
  if (/^The siege ends, and they go/.test(t)) return 'gone';
  if (/^Your siege of .* ends$/.test(t)) return 'lifted';
  if (/^They lose one man/.test(t)) return 'fewer';
  if (/harvest is halved$/.test(t)) return 'seed';
  if (/ keeps the mist out | holds better, but /.test(t)) return 'lamps';
  if (/ back to level \d/.test(t)) return 'lower';
  if (/^Unrest \d/.test(t)) return 'anger';          // how it stands there, and not how it moves
  if (/^Every other house /.test(t)) return moved ? 'all' : null;
  if (/ people in /.test(t)) return moved ? 'people' : null;
  if (i === 'army') return /joins? you/.test(t) ? 'company' : null;
  if (i === 'envoys') return moved ? 'all' : null;
  if (HOUSES.indexOf(i) >= 0) return moved ? 'house' : null;
  if (i === 'fort' || i === 'walls') return moved ? 'walls' : null;
  if (i === 'dice' || i === 'whispers') return i;
  // the picture alone says nothing: only a sign that goes up or down by a number is what its picture shows
  return (moved || (/ rises?$/.test(t) && ['commons', 'lords', 'keepers'].indexOf(i) >= 0)) && ['commons', 'lords', 'keepers', 'honour', 'dread', 'gold', 'grain', 'mat', 'ember', 'manpower', 'unrest', 'loyalty'].indexOf(i) >= 0 ? i : null;
}
// What changes the realm itself, and not only a figure in it. Such a sign is never among those that are only counted (settle() in dom.js).
const BIG = ['war', 'battle', 'broken', 'kept', 'oath', 'dice', 'ally', 'vassal', 'pact', 'peace', 'income', 'interest', 'bound', 'dry', 'cold', 'seed', 'home', 'hold', 'gone', 'lifted', 'lamps'];
export const big = c => BIG.indexOf(kindOf(c)) >= 0;
const FAMILY = { varkald: 'Baron Ulric\u2019s family', merrow: 'Lady Ysolde\u2019s family, who own the bank,', dravane: 'Queen Seraphine\u2019s family', hollin: 'Thane Rowan\u2019s people', sarn: 'The Luminary\u2019s people', lanternford: 'The people of Lanternford', stonekin: 'The miners in the mountains', fens: 'The people of the marsh' };
const both = (a, b) => (up => (up ? a : b));
const MEANS = {
  commons: both('Ordinary people like you better.', 'Ordinary people like you less.'),
  lords: both('The nobles like you better.', 'The nobles like you less.'),
  keepers: both('Those who tend the fire like you better.', 'Those who tend the fire like you less.'),
  honour: both('More people believe your word.', 'Fewer people believe your word.'),
  dread: both('More people are afraid of you. Your towns keep quieter, and your neighbours like you less.', 'Fewer people are afraid of you.'),
  gold: both('Into your treasury.', 'Out of your treasury, now.'),
  income: both('Every season, into your treasury.', 'Every season, out of your treasury.'),
  grain: both('Food for your people.', 'Food out of your stores.'),
  mat: both('Timber, stone and iron, to build with.', 'Timber, stone and iron, used up.'),
  ember: both('Magic from the fire, yours to spend.', 'Magic from the fire, spent now.'),
  glow: both('Every season, magic from the fire, yours to spend.', 'Every season, magic from the fire that is used up.'),
  bowl: () => 'Your fire can hold more magic before any of it is lost.',
  full: () => 'Your fire holds as much magic as it can. Spend some first, or lose what this would bring.',
  dry: () => 'You can spend what you have, but no new magic comes to you until then.',
  cold: () => 'It gives no magic any more, to you or to anybody.',
  exchange: () => 'There you can sell what you have too much of, and buy what you need.',
  bound: () => 'These two laws are fixed at the gentlest, and you may not change them until then.',
  home: () => 'They put down their weapons, and the roads are free again.',
  garrison: () => 'Whoever attacks this place meets a harder fight.',
  manpower: both('More people who could become soldiers.', 'Fewer people left who could become soldiers.'),
  unrest: both('People there are closer to revolt.', 'People there are calmer.'),
  anger: () => 'How angry the people there are, out of 100. Above 50 is trouble, above 75 is close to revolt. An angry town pays less.',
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
  hold: (up, c) => (/less$/.test(c.text) ? 'The gates open sooner, unless you drive them off first.' : 'A season more to raise men, to drive them off, or to make peace.'),
  gone: () => 'You are still at war with them. They may come again.',
  lifted: () => 'Your army there breaks camp and comes home. The town stays theirs.',
  seed: () => 'There is nothing to sow in spring, so the autumn brings half the bread.',
  fewer: () => 'There are fewer of them now, so they are easier to beat.',
  lower: () => 'It gives less than before. You can build it up again.',
  lamps: (up, c) => (/keeps/.test(c.text) ? 'It will try again in the season after.' : 'It will come in all the same, and have to be fought.'),
  dice: () => 'The chance that it works.',
  whispers: () => 'Something new about the night your father died.',
};
const up = c => !/[\-\u2212]\s?\d/.test(String(c.text));
export const means = c => { const k = kindOf(c); return k && MEANS[k] ? MEANS[k](up(c), c) : ''; };

let seen = {}, veiled = false;                    // seen: kind -> how many sealed answers have carried it
export const useSigns = (counts, hide) => { seen = counts || {}; veiled = !!hide; };
// a sign with a reason of its own always says it; of a battle one is also told, the first few times, who may lead it
export const explain = c => (c.why ? c.why + (kindOf(c) === 'battle' && plainly(c) ? ' ' + plainly(c) : '') : plainly(c));
// who a house is has to be learned for each of them
const keyOf = c => (kindOf(c) === 'house' ? 'house.' + c.icon : kindOf(c));
export const plainly = c => { const k = keyOf(c); return k && (seen[k] || 0) < ENOUGH ? means(c) : ''; };
// the counts after one more answer with these signs
export function met(list) {
  const out = Object.assign({}, seen);
  for (const k of new Set((list || []).map(keyOf).filter(Boolean))) out[k] = Math.min(ENOUGH, (out[k] || 0) + 1);
  return out;
}
// Before an answer is sealed the player sees what is certain: what has to be paid on the spot, what would be promised, a war, a peace, a
// battle, a chance, and what the card itself has offered (sure: in the card's data). The rest is found out, and the council says what it
// expects (js/engine/forecasts.js). settings.exact: somebody who would rather see every result beforehand.
const PRICE = ['gold', 'grain', 'mat', 'ember', 'manpower', 'income', 'glow'];
export const hidden = () => veiled;
const CERTAIN = ['oath', 'kept', 'broken', 'war', 'peace', 'pact', 'ally', 'vassal', 'battle', 'dice', 'bound', 'debt', 'company', 'home', 'gone', 'lifted', 'cold', 'dry', 'seed', 'exchange'];
export const certain = c => !!c.sure || CERTAIN.indexOf(kindOf(c)) >= 0 || (PRICE.indexOf(kindOf(c)) >= 0 && !up(c));
export const shown = list => (veiled ? (list || []).filter(certain) : list || []);
