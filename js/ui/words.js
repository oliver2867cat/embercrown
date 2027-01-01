// The words of this world, in plain English. A word on a card that has an entry here stands on a dotted line until the player has
// tapped it, or has met it a few times (settings.words, js/ui/app.js); the (i) of a card lists every one of them, met or not.
// Nothing here says more than everybody in the March knows on the first day: no entry may give away what the story means to tell.
//   [ id, title, text or S => text, the ways it is written (longest first) ]
export const OFTEN = 3;
const P = (S, seat, id) => !!(S && S.council && S.council[seat] && S.council[seat].who === id);
const sits = (seat, id, now, was) => S => (P(S, seat, id) ? now : was);
const land = (id, what, was) => S => {
  const o = S && S.prov && S.prov[id] && S.prov[id].owner;
  return what + (o === 'player' ? ' It is yours.' : o === 'grey' ? ' It is lost to the cold.' : o === 'rebels' ? ' Rebels hold it.' : was && o ? ' ' + was + ' Now ' + (HOLDS[o] || 'somebody else holds it') + '.' : o ? ' ' + cap(HOLDS[o] || 'somebody else holds it') + '.' : '');
};
const HOLDS = { varkald: 'Baron Ulric holds it', merrow: 'Lady Ysolde\'s family holds it', dravane: 'Queen Seraphine holds it', hollin: 'the forest people hold it', sarn: 'the Luminary holds it', lanternford: 'the free city of Lanternford holds it', stonekin: 'the Stonekin hold it', fens: 'the people of the Fens hold it' };
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

export const WORDS = [
  // the people nearest to you
  ['thessaly', 'Mother Thessaly', sits('warden', 'thessaly', 'Your Hearthwarden: she looks after the magic fire under your castle. She is past sixty, and looks ninety.', 'She looked after the magic fire under your castle for most of her life.'), ['Mother Thessaly', 'Thessaly']],
  ['osric', 'Osric Pell', sits('chancellor', 'osric', 'Your Chancellor: he looks after your money. He taught you to count, with biscuits.', 'He looked after your father\'s money, and then yours.'), ['Osric Pell', 'Osric']],
  ['brannoch', 'Sir Brannoch Hale', sits('marshal', 'brannoch', 'Your Marshal: he leads your soldiers. He taught you to ride.', 'He led your father\'s soldiers, and then yours.'), ['Sir Brannoch Hale', 'Sir Brannoch', 'Brannoch']],
  ['ilse', 'Ilse Wren', sits('whisperer', 'ilse', 'Your Whisperer: your spy. She hears what people say when you are not there. She hums.', 'She was your father\'s spy, and then yours.'), ['Ilse Wren', 'Ilse']],
  ['liora', 'Liora', 'Your younger sister. She is nineteen, and says what she thinks.', ['Liora']],
  ['pask', 'Old Pask', 'He looks after the lamps in your castle.', ['Old Pask', 'Pask']],
  // the families around you
  ['ulric', 'Baron Ulric of Varkald', 'The head of House Varkald, your nearest neighbour. He makes everybody pay who uses your road, and he would like your land as well.', ['Baron Ulric of Varkald', 'The Baron of Varkald', 'the Baron of Varkald', 'Baron Ulric', 'the Baron', 'The Baron', 'Ulric']],
  ['varkald', 'House Varkald', 'The family of Baron Ulric, your nearest neighbour. They have iron, soldiers and very little patience.', ['House Varkald', 'Varkald']],
  ['ysolde', 'Lady Ysolde of Merrow', 'The head of House Merrow, a rich family by the sea. She owns the bank, and you owe it money.', ['Lady Ysolde of Merrow', 'Lady Ysolde', 'Ysolde']],
  ['merrow', 'House Merrow', 'A rich family by the sea. They own ships, wool and the bank that your father borrowed from.', ['House Merrow', 'Merrow']],
  ['seraphine', 'Queen Seraphine of Dravane', 'The strongest ruler in the land. She has the biggest army, and the last dragon.', ['Queen Seraphine of Dravane', 'Queen Seraphine', 'Seraphine']],
  ['dravane', 'House Dravane', 'The strongest family in the land. Queen Seraphine is its head, and has the last dragon.', ['House Dravane', 'Dravane']],
  ['luminary', 'The Luminary of Sarn', 'The holy man who rules the city of Sarn. He heals the sick with fire, and thousands of people walk there to be healed.', ['The Luminary of Sarn', 'the Luminary of Sarn', 'The Luminary', 'the Luminary']],
  ['sarn', 'Sarn', 'A holy city in the south. The Luminary heals the sick there.', ['Sarn']],
  ['rowan', 'Thane Rowan of Hollin', 'The head of House Hollin, who live in the great forest. "Thane" is their word for a lord. They want nothing to do with magic fire.', ['Thane Rowan of Hollin', 'Thane Rowan', 'the Thane', 'The Thane', 'Rowan']],
  ['hollin', 'House Hollin', 'Forest people. They put their own magic fire out long ago, and they do not like to see it used.', ['House Hollin', 'Hollin']],
  ['lanternford', 'Lanternford', 'A free city with no lord. It is run by committees.', ['Lanternford']],
  ['stonekin', 'The Stonekin', 'Miners who live in the mountains east of you.', ['The Stonekin', 'the Stonekin', 'Stonekin']],
  ['tarn', 'Speaker Tarn', 'She speaks for the free city of Lanternford, which has no lord.', ['Speaker Tarn']],
  ['dagny', 'Elder Dagny', 'The head of the Stonekin, the miners in the mountains east of you.', ['Elder Dagny']],
  ['maud', 'Cutter Maud', 'The head of the people in the Drowned Fens, a great marsh in the south. They live by robbing.', ['Cutter Maud']],
  ['fens', 'The Drowned Fens', 'A great marsh in the south, and home to robbers in flat boats.', ['The Drowned Fens', 'the Drowned Fens', 'the Fens', 'Fenlanders']],
  // places
  ['march', 'The March', 'Your kingdom. A "march" is an old word for the land along a border.', ['the March', 'The March']],
  ['cinderfell', 'Cinderfell', 'Your home: the old castle with the magic fire under it, and the town around it.', ['Cinderfell']],
  ['harrowdale', 'Harrowdale', land('harrowdale', 'The town with the best fields of the March. Most of your bread grows there.'), ['Harrowdale']],
  ['lastlight', 'Lastlight', land('lastlight', 'The northernmost town of the March. Beyond it nobody lives.'), ['Lastlight']],
  ['tollgate', 'Tollgate', land('tollgate', 'The town where the road from your castle to the south begins.', 'It was your father\'s.'), ['Tollgate']],
  ['heronsquay', 'Heron\'s Quay', 'The great harbour of House Merrow, where the bank is.', ['Heron\'s Quay']],
  ['drakespire', 'Drakespire', 'The castle of Queen Seraphine, and of her dragon.', ['Drakespire']],
  ['eskarne', 'Eskarne', 'The kingdom that used to lie north of yours. Its fire went out twenty years ago. Nobody lives there now.', ['Eskarne']],
  ['solmere', 'Solmere', 'The old capital of an empire that fell a hundred years ago. It is a ruin.', ['Solmere']],
  ['grey', 'The Grey', 'The dead, cold country in the far north, and the mist that lies on it.', ['the Grey', 'The Grey']],
  // the fire, and those who judge
  ['hearth', 'The Hearth', 'The magic fire that burns under your castle. A few other towns have one as well.', ['the Hearth', 'The Hearth', 'Hearth']],
  ['ember', 'Ember', 'The magic that the fire gives. A ruler can spend it on great things. It comes back slowly.', ['Ember']],
  ['hearthwarden', 'Hearthwarden', 'The one who looks after the fire.', ['Hearthwarden']],
  ['commons', 'The Commons', 'The ordinary people of your kingdom.', ['the Commons', 'The Commons', 'the commons']],
  ['lords', 'The Lords', 'The nobles of your kingdom. They bring you taxes, and knights.', ['the Lords', 'The Lords']],
  ['keepers', 'The Keepers', 'The people who tend the magic fire and its shrines.', ['the Keepers', 'The Keepers', 'Keepers', 'Keeper']],
  // things
  ['redsleep', 'The red sleep', 'An illness that comes with the cold. The one who has it cannot be woken.', ['the red sleep', 'The red sleep', 'red sleep']],
  ['jubilee', 'The Jubilee', 'A holy day in Sarn, at the first snow. Bells are rung for it everywhere.', ['the Luminary\'s Jubilee', 'the Jubilee', 'The Jubilee', 'Jubilee']],
  ['feast', 'The Feast of Embers', 'The greatest feast of all. Every great family comes to it.', ['the Feast of Embers', 'The Feast of Embers', 'Feast of Embers']],
  ['postern', 'Postern', 'A small back gate in a castle wall.', ['postern']],
  ['levy', 'The levy', 'Ordinary people who are called up to be soldiers.', ['the levy', 'The levy', 'levy']],
  ['shrine', 'Shrine', 'A small house of prayer where Keepers tend a flame.', ['shrines', 'shrine']],
  ['almshouse', 'Almshouse', 'A house where the poor are fed.', ['almshouse']],
  ['reeve', 'Reeve', 'The man or woman who runs a village.', ['reeve']],
  ['herald', 'Herald', 'Somebody who speaks for a lord, and carries messages.', ['heralds', 'herald']],
  ['garrison', 'Garrison', 'The soldiers who stay in a town to guard it.', ['garrison']],
  ['vassal', 'Vassal', 'A lord who keeps his land, but has sworn to serve you.', ['vassals', 'vassal']],
  ['tithe', 'Tithe', 'A tax: one part in ten.', ['tithes', 'tithe']],
];
const BY = {}, FORMS = [];
for (const w of WORDS) { BY[w[0]] = w; for (const f of w[3]) FORMS.push([f, w[0]]); }
FORMS.sort((a, b) => b[0].length - a[0].length);
const quoted = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/'/g, '(?:\'|\u2019|&#39;|&#x27;)');
const RE = new RegExp('(^|[^\\p{L}\\p{N}-])(' + FORMS.map(f => quoted(f[0])).join('|') + ')(?![\\p{L}\\p{N}])', 'gu');
const plain = s => s.replace(/\u2019|&#39;|&#x27;/g, '\'');
const idOf = form => { const f = FORMS.filter(x => x[0] === plain(form))[0]; return f && f[1]; };
export const meaning = (S, id) => { const w = BY[id]; return w ? { id, title: w[1], text: typeof w[2] === 'function' ? w[2](S) : w[2] } : null; };

let met = {};                                     // word -> on how many cards it has been read, or OFTEN once it has been tapped
export const useWords = counts => { met = counts || {}; };
// every known word in a text, in the order in which they come
export function wordsIn(text) {
  const out = [];
  for (const m of String(text).matchAll(RE)) { const id = idOf(m[2]); if (id && out.indexOf(id) < 0) out.push(id); }
  return out;
}
// Marks the first place of each word that is still new to the player, in finished HTML of paragraphs without attributes.
// name: what the ruler is called, who may share a name with somebody here.
const MOST = 6;
export const marked = (html, name) => marker(name)(html);
// the same for several pieces that are read as one, like the lines of the news: each word once, in the first of them
export function marker(name) {
  const done = {};
  let n = 0;
  return html => String(html).replace(RE, (all, before, form) => {
    const id = idOf(form);
    if (!id || form === name || done[id] || (met[id] || 0) >= OFTEN || n >= MOST) return all;
    done[id] = true; n++;
    return before + '<span class="word" role="button" tabindex="0" data-u="word:' + id + '">' + form + '</span>';
  });
}
export function read(text) { const out = Object.assign({}, met); for (const id of wordsIn(text)) out[id] = Math.min(OFTEN, (out[id] || 0) + 1); return out; }
export const learnt = id => Object.assign({}, met, { [id]: OFTEN });
