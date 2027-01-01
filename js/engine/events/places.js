// Towns won and lost: what it costs to have a kingdom. SPOILERS in tone, none in fact.
//
// The engine raises these from the map, with ctx { p, h, from, how }:
//   town_lost                             one of yours has gone, to the Grey or to an enemy (from: 'grey' or the house that has it)
//   town_home                             it was lost, and you have it again (from: whoever had it in between)
//   town_spared, town_held, town_sacked   about three seasons after a conquest: the bill
// town_road, town_road_lost and never_came follow from town_lost. The last three cards are the realm growing.
//
// A follow-up finds its parent's id in ctx.from, so who took the place is kept under another name: ctx.foe, 'grey' or a house.
// flag swore_back = the last province you swore to have back; swore_<province> = true for each of them until it is home.
//
// The news of a loss and of a homecoming is put together here:  what place it is (WHAT), who took it (FOE), what happened there (FELL, HOME),
// and, in a second paragraph, what has to be decided.
import { decision, wall } from '../events.js';
import { flag, marketFull, owns, shutIn } from '../data/storylib.js';
import { PROVINCES, PROVINCE_IDS, SEAT_OF } from '../data/provinces.js';
import { HOUSE, ownerName } from '../data/houses.js';
import { sortOf, theName } from '../data/places.js';

const IDS = PROVINCE_IDS.filter(p => p !== 'cinderfell');
const CORE = ['harrowdale', 'lastlight', 'cinderfell'], RUIN = ['solmere', 'eskhold', 'palefen'], POST = ['eskhold', 'palefen'];
const sworn = (S, p) => !!flag(S, 'swore_' + p);
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const town = c => theName(c.p), Town = c => cap(town(c)), many = c => c.p === 'drownedfens';
const foeName = (S, c) => (c.foe === 'rebels' ? 'the rebels' : ownerName(S, c.foe) || 'the enemy');
const nth = (c, list) => list[(((c.lost || 1) - 1) % list.length + list.length) % list.length];
const say = (x, S, c) => (typeof x === 'function' ? x(S, c) : x);
const eaten = S => !!(S.flags && S.flags.ate_horses);      // there are no horses left in the city (due_shield)

// what kind of place it is, for somebody who hears the name for the first time
const WHAT = {
  eskhold: 'the frozen city in the north', palefen: 'the great marsh in the north', lastlight: 'your fort in the north', harrowdale: 'your farming valley', highdelve: 'the miners\' city inside the mountain',
  irontor: 'the iron town in the mountains', tollgate: 'the gate town on the east road', rustmoor: 'the mining town on the moor', saltreach: 'the salt town on the coast', heronsquay: 'the great harbour city',
  goldstrand: 'the town where ships are built', crownmarch: 'the land of the horses', goldmead: 'the richest farmland there is', solmere: 'the ruined city of the old emperors', redwater: 'the brick town on the river',
  drakespire: 'the black castle in the south', lanternford: 'the city with the long bridge', candlemarch: 'the town of the holy candles', pilgrimsway: 'the town of inns for pilgrims', dawnspire: 'the holy city',
  whitestrand: 'the white fishing village', thornwood: 'the village in the treetops', stagholt: 'the hall of the forest people', elderglade: 'the oldest forest village', drownedfens: 'the marsh of the boat people',
};
const where = c => town(c) + (WHAT[c.p] ? ', ' + WHAT[c.p] : ''), Where = c => cap(where(c));
// who took it: [who they are, one or many]
const FOE = {
  varkald: ['The army of House Varkald, your neighbour in the east,', 1], merrow: ['The hired soldiers of House Merrow, the family that owns the bank,', 0], dravane: ['The army of House Dravane, the house of the dragon,', 1],
  sarn: ['The soldiers of Sarn, the holy city,', 0], hollin: ['The archers of House Hollin, the forest people,', 0], lanternford: ['The soldiers of Lanternford, the free city,', 0],
  stonekin: ['The Stonekin, the miners from the mountains,', 0], fens: ['The robbers from the Drowned Fens, the marsh people,', 0], rebels: ['Rebels, people of your own realm,', 0],
};
const foeWho = (S, c) => (FOE[c.foe] || ['An enemy army', 1]);
// ', which is in the hands of ...', but not where the town and its new masters have the same name
const held = (S, c) => (foeName(S, c) === town(c) ? ', whose people have driven you out' : `, which ${many(c) ? 'are' : 'is'} in the hands of ${foeName(S, c)}`);

// One card with several faces. pick(S, ctx) names the face; each has its own title, text, speaker (by, name) and, for every
// option, label, hint, outcome, council (what the table expects: [right, wrong, why]), line (the advocate's, where it is no guess), effects and hidden,
// and may have its own scene (or a function that picks one of its scenes: a list). A list instead of a string is told in turn.
export function faced(def, pick, faces) {
  const keys = Object.keys(faces), at = (S, c) => { const k = c && faces[c.face] ? c.face : pick(S, c || {}); return faces[k] ? k : keys[0]; };
  const turn = (x, S, c) => say(Array.isArray(x) ? nth(c, x) : x, S, c) || '';
  const only = (id, key) => keys.reduce((l, k) => l.concat((faces[k].a[id][key] || []).map(e => Object.assign({}, e, { if: (S, c) => at(S, c) === k && (!e.if || e.if(S, c)) }))), []);
  const d = Object.assign({
    setup: (S, c) => ({ face: pick(S, c) }),
    title: (S, c) => turn(faces[at(S, c)].title, S, c), text: (S, c) => turn(faces[at(S, c)].text, S, c), speaker: (S, c) => faces[at(S, c)].by || 'none',
  }, def);
  if (keys.some(k => faces[k].name)) d.speakerName = (S, c) => say(faces[at(S, c)].name, S, c) || '';
  if (keys.some(k => faces[k].scene)) { d.scenes = keys.reduce((l, k) => l.concat(faces[k].scenes || faces[k].scene || def.scene), []); d.scene = (S, c) => say(faces[at(S, c)].scene, S, c) || def.scene; }
  d.options = def.options.map(o => {
    const part = key => (S, c) => turn(faces[at(S, c)].a[o.id][key], S, c);
    const out = Object.assign({}, o, { label: part('label'), hint: part('hint'), outcome: part('outcome'), effects: (o.effects || []).concat(only(o.id, 'effects')), hidden: (o.hidden || []).concat(only(o.id, 'hidden')) });
    if (o.advocate && keys.some(k => faces[k].a[o.id].line)) out.advice = { [o.advocate]: part('line') };
    if (keys.some(k => faces[k].a[o.id].council)) out.council = (S, c) => say(faces[at(S, c || {})].a[o.id].council, S, c || {}) || null;
    return out;
  });
  return decision(d);
}

// ---------------------------------------------------------------------------------------- lost
// What happened there: [when the mist came down on it, when an enemy took it]
const FELL = {
  eskhold: [`Your garrison came home without orders. "The people who used to live there came back," says the captain. "They went in at their own front doors. We were in their way."`,
    `A hundred of your soldiers died there, for the walls of an empty city. Three escaped. When they crept back to bury the others, somebody had already done it.`],
  palefen: [`Your soldiers there lit a fire every night, so that you knew they were alive. On Tuesday there was no fire. Their hut is empty, and hundreds of footprints lead through it.`,
    `Nobody lives there. Your soldiers held the only road through it for a day and a half. Now their sergeant's wife wants to know what for.`],
  lastlight: [S => (S.flags && S.flags.stand === 'cinderfell'      // they had all been brought home already
    ? `There was nobody at Lastlight to hold the wall, because you had brought the soldiers home. A shepherd saw it turn white. Then the road was full of people, walking without a sound.`
    : S.flags && S.flags.sergeant_sleeps ? `The old sergeant has walked in with the last of his men. You had told him to rest, but he went back up when the bell rang. They shot every arrow they had, he says, and it made no difference.`
    : `The old sergeant has walked in with the last of his men and his watch book. They shot every arrow they had, he says, and it made no difference.`),
    `They came from the south, where the walls have always been low. In three hundred years nobody had thought that an enemy would come from that side.`],
  harrowdale: [`The fires went out house by house, from the top of the valley down. A carter put children on his cart until it was full. He keeps telling you how many it holds.`,
    `Tonight you can see their campfires from your walls, all down the valley. The harvest is in their barns now.`],
  highdelve: [`A woman has walked for six days to tell you. They closed one stone door after another, and every door froze. Her brother closed the last one, from the other side.`,
    `Your soldiers lie dead in a row in the third tunnel. The miners have written to you. They aren't allowed to sell you any more iron.`],
  irontor: [`The great furnaces went black one after another, and the smiths froze where they stood. Only the boy from the pump got out, through the air shaft.`,
    `Mules came down the mountain with your dead officers tied across the saddles. Each of them has a tag on his collar with his name on it, in good new iron.`],
  tollgate: [`The clerk closed the great gate. The dead pushed on it until it broke. One of them touched his hand, and three of his fingers are black.`,
    `Your captain had sold them the password. Seven of your thirty men got away. They know what he was paid for it. It wouldn't buy a horse.`],
  rustmoor: [`A shepherd saw them cross the moor in one long line, without a sound. His wife lit a huge fire. It went out like a candle. He has come here alone.`,
    `Your captain gave them the town for a horse and a safe road home. A miner met the horse on his way here. The saddle was empty.`],
  saltreach: [`Boats have been coming in all morning, so full that people have to stand. The sea froze behind them, they say. Two more boats set out with them and never arrived.`,
    `They crossed the salt flats at night, at low tide. Somebody had put out lanterns to show them the way. Your guards were found drowned in the salt tubs.`],
  heronsquay: [`Whoever escaped, escaped by ship. The dead walked down to the harbour and off the edge of the quay, and more came behind them, until the sea itself froze.`,
    `There was no battle. The rich families held a meeting and asked what each side would charge. Your governor spoke for an hour. Then they thanked him, and drowned him.`],
  goldstrand: [`A ship's pilot says that the tide went out and didn't come back. Then people came walking over the empty sand, up to their chests in mist.`,
    `You had paid for six new ships there. This morning all six sailed past your coast under the enemy's flag. The shipbuilders never even stopped working.`],
  crownmarch: [`The horses knew it first. Two nights before, they broke down their stables and ran, and everyone with any sense ran after them. The others were asleep.`,
    `A horse came home alone, with an arrow in its neck and your last letter in the bag. Your soldiers had tried to ride away. There isn't a tree there to hide behind.`],
  goldmead: [`A miller saw his wheel stop. The water had frozen, and people were walking across the ice. One was his wife's mother. He had carried her coffin himself.`,
    `Goldmead fed one in three of your people. Your captain had orders to burn the barns before he left. He couldn't do it, and now the enemy eats your bread.`],
  solmere: [`A few hundred families lived there with their goats, around a deep black pit. Thousands of the dead came through the streets. Every one of them walked around that pit.`,
    `Sixty of your men were sleeping in the old law courts, because the walls were thick. But there was only one door. None of them got out.`],
  redwater: [`The ferryman crossed the river fourteen times to save people. The dead didn't stop at the bank. They walked into the water, and then the river froze.`,
    `The town council signed it away at a quarter past ten. Your soldiers went on fighting until noon. In all that time nobody had gone to tell them.`],
  drakespire: [`It was the strongest castle in the world. The dead only leaned against the gate, more and more of them, until the iron was so cold that it cracked.`,
    (S, c) => (c.foe === 'dravane' && flag(S, 'seraphine') !== 'failed'
      ? `Queen Seraphine came out of the sun at noon, flying low on her dragon. Before the alarm bell had stopped, every guard on the tower was dead.`
      : `Your captain held the gate for five days and wrote to you every morning for help. All five letters arrived today, on the same mule.`)],
  lanternford: [`Their last vote came down the river by boat. Everyone with children had to leave at once. The others would stay and hold the bridge. Nobody had voted against it.`,
    `With soldiers in the council chamber, the councillors voted to go home. They voted for it all night long, until their speaker was hit in the mouth.`],
  candlemarch: [`The nuns lit every candle in the house, ten thousand of them, because they believed that it would keep the dead out. The candles went out row by row.`,
    `Your candles came on the usual day. Under them was a box with your captain's ring, still on his finger. The nuns had let the enemy in by the garden door.`],
  pilgrimsway: [`Pilgrims met a crowd on the road in the fog, and took it for a procession. They walked up to it with bread, singing. An innkeeper heard the singing stop.`,
    `Your governor could have run. He stood in the middle of the road, to keep it open for the sick, and they killed him there.`],
  dawnspire: [`The priests made the holy fire burn as high as the roof, and the people crowded round it, singing. "It didn't keep them out," says the only priest who escaped.`,
    `You had three hundred soldiers in a city of twenty thousand. An old woman took one of them by the sleeve and wouldn't let go. Then everybody did it. By noon it was over.`],
  whitestrand: [`A woman went down early to gather oysters. Hundreds of people were standing in the sea, with their backs to her. She rang the chapel bell. Hardly anyone woke up.`,
    `The people were given until dark to paint every door in the enemy's colours. You had twelve men there, and a cook. The priest has buried them in the sand.`],
  thornwood: [`The people stayed up in their tree houses and let the dead walk past below. But that took three days, and the cold climbed up to them.`,
    `The badges of your twenty-six guards were nailed to a tree across the road. You sent two scouts to look. By evening there were twenty-eight badges.`],
  stagholt: [`The forest people have always stood beside the path and let the dead walk past. This time there were so many that nobody had room to stand aside.`,
    `Your soldiers locked themselves in the hall and held it for two days. One man was allowed to live, so that he could tell you about it.`],
  elderglade: [`A boy of twelve has led eighty people out. The old ones stayed behind. Each of them went to stand beside the tree where their family is buried.`,
    (S, c) => (c.foe === 'hollin'      // the forest people themselves would never cut these trees
      ? `It never had a wall. Archers stepped out from behind every tree at once, and nine of your men died. The village has given them a young tree of their own, like any family.`
      : `It never had a wall, and it fell in one morning. Now they are cutting down the old trees, and every family there has buried its dead under one of them.`)],
  drownedfens: [`The boat people rowed out to the deep water and put out their lights. Then they heard the ice coming toward them across the marsh. A few boats got through.`,
    `A boat drifted up the river in the night. Your harbour captain was lying in it, killed with an eel spear. His pay was still in his pocket.`],
};
// The town did it by itself, and sent for its new masters afterwards.
const RISEN = {
  land: `It took them an hour, on market day. Your soldiers were sent home in their shirts. Two of them were killed. One had been cruel. The other was only a boy.`,
  quay: `It began with a quarrel about the price of a fishing net. By dark your soldiers were being held under water by people they had known for years.`,
  hold: `The alarm bell rang in the night, and your captain led his men out into the square. The townspeople had rung it. They were waiting on the roofs, with stones.`,
};
// The same enemy has taken the same town before.
const TWICE = {
  grey: `Most of the people had never unpacked. They came down the road with the same bundles as the last time, and they knew which barn to sleep in.`,
  foe: `It went faster than the last time. People came to their doors to see the new flag go up. Nobody cheered and nobody cried. They have seen it before.`,
};
const ASK = {
  grey: [`Hundreds got out and are on the road to you, with the mist right behind them. You can send help, or you can close that road.`,
    `Hundreds are still out there, on foot, in the dark. You can send men to fetch them. But an open road is open to everything.`,
    `It's the third time that you have lost a piece of your kingdom. The road is full of people, and everybody knows what walks behind them.`,
    `The people are on the road to you. The guards at the gate only want to know if they should open it.`],
  foe: [`Families are fleeing toward you, with enemy horsemen behind them. You can send men to bring them in, or burn the bridges in time.`,
    `Hundreds are hiding in barns along the road. You can send men to fetch them, or close the road before the enemy marches on.`,
    `It's the third time that you have lost a piece of your kingdom. The road is full of people, and the enemy is right behind them.`,
    `The people are on the road to you. The guards at the gate only want to know if they should open it.`],
  risen: `Those who stood by you are running for their lives. You can send men to bring them in, or close the road.`,
  post: `Thirty of your soldiers are still missing. You can send riders to look for them, or give them up and close the road.`,
  harrowdale: [`Half of your capital has family there, and its bread came from there. The people are on the road now, with the mist behind them.`,
    `Half of your capital has family there, and all of its bread came from there. The people are fleeing to you, and the enemy is hunting them.`],
  lastlight: [`The people of the village below the fort are still on the road. You can send help, or you can close the north road behind them.`,
    `The people of the village below the fort are hiding in the hills, and the enemy is looking for them. You can send men to fetch them, or close the north road.`],
};
const now = c => (c.foe === 'grey' ? 'grey' : 'foe'), lastTime = (S, c) => (S.towns && S.towns.last && S.towns.last[c.p]) || {};
const twice = (S, c) => !!c.again && RUIN.indexOf(c.p) < 0 && c.how !== 'revolt' && lastTime(S, c).was === now(c);
const isHome = c => !!PROVINCES[c.p] && PROVINCES[c.p].owner === c.foe;             // they have taken back what was theirs
const rose = c => c.how === 'revolt' && RUIN.indexOf(c.p) < 0;
const risen = c => c.foe !== 'grey' && RUIN.indexOf(c.p) < 0 && (rose(c) || (!!HOUSE[c.foe] && HOUSE[c.foe].kind === 'minor' && SEAT_OF[c.foe] === c.p));
const ask = c => (POST.indexOf(c.p) >= 0 ? ASK.post : CORE.indexOf(c.p) >= 0 && !c.again ? ASK[c.p][c.foe === 'grey' ? 0 : 1] : risen(c) ? ASK.risen : ASK[now(c)][Math.min(c.lost || 1, 4) - 1]);
function lostText(S, c) {
  const [who, one] = foeWho(S, c), has = one ? ' has' : ' have', again = twice(S, c);
  // He was spared, and kept his hall, and had no company of yours in it (letters() in war/season.js).
  const free = foeName(S, c) === town(c);                       // the town and its old masters have the same name
  if (c.how === 'treaty' && c.foe !== 'grey') return `${Where(c)}, ${free ? (many(c) ? 'have' : 'has') + ' sent your officials home' : 'now ' + (many(c) ? 'fly' : 'flies') + ' the flag of ' + foeName(S, c)}, and nobody had to draw a sword. The family that you spared there has written you a polite letter. ${free ? 'They had been free for three hundred years, they say, and they would like to be free again.' : 'Their old friends had sent them eleven letters and many presents, they say. You had sent them a bill.'}\nThose who are loyal to you are leaving the town. You can send men to bring them in, or close the road.`;
  const first = c.foe === 'grey' ? (again ? `You have lost ${town(c)} a second time. The Grey came back, the mist in which the dead walk. ` : `You have lost ${where(c)}. The Grey has swallowed it, the mist in which the dead walk. `)
    : again ? `You have lost ${town(c)} again. ${who}${has} taken it once more. `
      : rose(c) ? `You have lost ${where(c)}. The people there rose against you` + (c.foe === 'rebels' || !HOUSE[c.foe] ? '. ' : ` and gave the town to ${foeName(S, c)}. `)
        : risen(c) ? `You have lost ${where(c)}. Its own people have taken it back from you. `
          : `You have lost ${where(c)}. ${who}${has} taken it${isHome(c) ? ' back' : ''}. `;
  const L = FELL[c.p], what = again ? TWICE[now(c)] : risen(c) ? RISEN[sortOf(c.p)] : L ? say(L[c.foe === 'grey' ? 0 : 1], S, c) : '';
  return first + what + '\n' + ask(c);
}

const whose = (S, c) => (POST.indexOf(c.p) >= 0 ? 'post' : c.p === 'harrowdale' || c.p === 'lastlight' ? c.p + (c.foe === 'grey' ? '_grey' : '_foe') : c.foe === 'grey' ? 'grey' : 'foe');
// The first three times each has its own words. The fourth time people know how it goes; after that there is only one way to say it.
const sticky = (c, l) => l[Math.min(c.lost || 1, l.length) - 1];
// Oaths about lost towns: how many are still open, and how many there have ever been. No text comes twice, and nobody swears "to all of them" who has not.
const oaths = S => IDS.filter(p => sworn(S, p)).length, vowNo = S => Math.max(oaths(S), (S.towns && S.towns.sworn) || 0), stickyOath = (S, l) => l[vowNo(S) < 3 ? vowNo(S) : vowNo(S) === 3 && oaths(S) >= 3 ? 3 : 4];
const GO = { grey: ['Send riders to bring them in', 'Send wagons to fetch them', 'Ask who will still go out there', 'Send the next men on the list', 'Send men out once more'], foe: ['Send men to bring them in', 'Fetch them by the farm tracks', 'Send men under a white flag', 'Pay a smuggler to fetch them', 'Send men out once more'] };
const SHUT = { grey: ['Block the road', 'Break the bridge', 'Close the road and guard it', 'Build a wall across the road', 'Close the road'], foe: ['Burn the bridges', 'Block the road with carts', 'Close the whole valley', 'Move the border back', 'Close the road'] };
const SWEAR = { grey: ['Swear to win it back', 'Swear it in every town', 'Swear, and ask for volunteers', 'Swear to all of them', 'Swear it once more'], foe: ['Swear to win it back', 'Write your oath on the city gate', 'Swear it in the main square', 'Swear to all of them', 'Swear it once more'] };
const OWN = { harrowdale_grey: { shut: 'Break Harrow bridge' }, harrowdale_foe: { shut: 'Burn the fields by the river' }, lastlight_grey: { go: 'Send help to the village', shut: 'Close the north road' }, lastlight_foe: { go: 'Send help to the village', shut: 'Close the north road' }, post: { go: 'Send riders to find them', shut: 'Give them up', swear: 'Swear to go back there' } };
const plain = (S, c) => c.again || ['grey', 'foe'].indexOf(whose(S, c)) < 0;
const label = (key, L) => (S, c) => { const w = whose(S, c), own = (!c.again || w === 'post') && OWN[w] && OWN[w][key]; return own || (plain(S, c) ? L.grey[0] : key === 'swear' ? L[w][vowNo(S) < 3 ? vowNo(S) : oaths(S) >= 3 ? 3 : 4] : sticky(c, L[w])); };
const once = c => !c.again && (c.lost || 1) <= 3;                 // the fourth time, and the second time for the same town, it is told at once
const swearHint = (S, c) => (flag(S, 'swore_back') && flag(S, 'swore_back') !== c.p && !owns(S, flag(S, 'swore_back')) ? 'You have sworn this about ' + theName(flag(S, 'swore_back')) + ', too. It\'s still lost.' : 'In public. It costs nothing today, and nobody will forget it.');
const brought = c => (once(c) ? '' : ' By morning they are back, with almost a thousand people.');
const LAST_GO = `They go out. Some of them come back, and they bring some of the others with them. A clerk writes down the numbers. You have stopped asking to see his book. He still puts it on your table every morning.`;
const LAST_SHUT = `The barrier goes up in an hour, because your men have built so many. People come to the other side, look at it, and turn round without a word. In the city everybody knows about it. They talk about it only in whispers.`;
const LAST_OATH = `You raise your hand and say the words. The steps are crowded with people from the places that you have lost. They still cheer you. One of them, near the front, is counting something on his fingers.`;
const LOST = {
  grey: {
    go: [
      `Sixty riders leave, with bread in their saddlebags. From the wall you can follow their torches for five miles. Beyond that, the fog is lying on the road. One torch after another goes into it, until you can't see any.`,
      `{marshal}, your marshal, asks for men without children. Too many step forward, and some of them are lying. They ride out at a trot, with the empty wagons behind them. You leave the gate open and put a lamp in it.`,
      `Fewer men step forward now, because everybody has heard what is out there. Those who go have tied themselves together with a rope. If one of them stops walking, the others will feel it. You watch them until it's dark.`,
      `You don't have to ask any more. A list hangs at the gate, with everybody's turn on it. The men check each other's ropes, a baker brings them hot bread, and they go. By morning they have brought in almost a thousand people.`,
      LAST_GO,
    ],
    shut: [
      `Your soldiers pull trees across the road and light a ditch full of tar in front of them. Toward evening people arrive on the other side. They think that it's a mistake. They sit down and wait for somebody to let them through.`,
      `The bridge falls into the river at sunset. On the other bank stands a man with a cow and two sons. He calls across and asks where else he can cross. There is nowhere else. Nobody on your side wants to tell him.`,
      `The road is closed by noon. People come to the barrier and call out names. The guards have to be changed every hour, because they can't bear it. The second night is quieter. On the third night nobody calls any more.`,
      `The masons have done this before. They leave a gap at the top of the wall, as wide as a hand. All week people come after work and push bread through it. In the morning it's always gone. Nobody knows who takes it.`,
      LAST_SHUT,
    ],
    swear: [
      (S, c) => `You raise your hand on the castle steps, and swear to win back ${town(c)} and every house in it. Some people in the crowd escaped from there yesterday. Somebody has given them hot milk. They hold their cups, and they believe you.`,
      `You swear it in the market, and it's read out in every town that you still have. A woman asks if you could name a day. People tell her to be quiet. Then they cheer, and you hear yourself say that it won't be long.`,
      `You swear it. Then an old man at the front raises his own hand, and swears to go with you, and others do the same. Somebody brings a table and a list. By evening there are two hundred names on it. None of these people has ever held a spear.`,
      (S, c) => `You name ${town(c)}. Somebody in the crowd calls out the name of the place before it, and somebody else the one before that. They aren't angry. They want to help you remember. So you raise your hand and swear to win back all of them.`,
      LAST_OATH,
    ],
  },
  foe: {
    go: [
      `They go out after dark, with rags wrapped round the wheels of their carts. You're told to go to bed. At three in the morning you're still in the yard. Somewhere outside the walls a dog begins to bark, and suddenly it stops.`,
      `{marshal}, your marshal, draws the farm tracks on a map, because the road is watched. Families have been hiding in the barns there for two days. They have kept their babies quiet all that time. Your men leave as soon as it's dark.`,
      `Your captain rides out under a white flag. A second company follows him without one, in case the flag doesn't help. He wants the order in writing, with your name on it. You sign it, and he goes.`,
      `There is a man in the city who does this for a living now. He takes money for every grown person, and babies are free. He leaves at sunset with a lame horse and a cart of cabbages. All week people arrive who smell of cabbage.`,
      LAST_GO,
    ],
    shut: [
      (S, c) => `Your soldiers burn the bridges, and the mill on this side as well. The miller gets one hour to leave. It's a good line to defend. About three hundred people from ${town(c)} are standing on the wrong side of it.`,
      `Your archers stand behind a row of carts. The first people who come up the road are your own. Enemy horsemen are driving them along in front. The captain sends to ask you what he should do. Before he gets your answer, his men have shot.`,
      `Every gate in the valley is closed. That week a boy of twelve is caught letting people in through a drain. He has saved about a hundred. The drain is bricked up, and half of the city comes to shout at the bricklayers.`,
      `The border has moved so often that your carpenters have numbered the stakes, to save time. A farmer finds number eighty in the middle of his garden. He asks the officer if his house is inside or outside. The officer looks at his map. "Outside," he says.`,
      LAST_SHUT,
    ],
    swear: [
      `You swear it on your father's sword, in front of everyone who fits into the yard. They roar, and it goes on and on. Then {marshal}, your marshal, asks you how soon. All your lords are listening. "Soon," you say.`,
      (S, c) => `You swear to take ${town(c)} back from ${foeName(S, c)}. The words are painted on the city gate, with the date. Every morning a man comes and paints one stroke beside them. Nobody has told him to. He lost his house there.`,
      `The square is full, and they cheer you. It's the young ones who cheer. The women at the back are quiet. They are working out which of their sons will be old enough to fight by then.`,
      `Your clerk writes it down under the others, and has to begin a new page. People cheer. "Which one first?" a woman calls out. You have now sworn to win back all of them, and you don't know what to tell her.`,
      LAST_OATH,
    ],
  },
  harrowdale_grey: {
    go: (S, c) => `Everyone in your capital has a cousin in Harrowdale. The bakers go, and the ${eaten(S) ? 'masons' : 'grooms'}, and the clerk who reads you your letters. ` + (eaten(S) ? `You have no horses left. So they take every cart in the city, and pull them.` : `They take every cart in the city. {marshal}, your marshal, has given up trying to stop them.`) + brought(c),
    shut: `Harrow bridge has stood for five hundred years. It takes your masons all night to break it. In the morning a long line of carts arrives on the other side, full of people. The drivers know the masons, and call to them by name.`,
    swear: `You grew up on bread from Harrowdale, and so did everyone in the square. You tell them so, and you swear. A farmer's wife gives you a small bag of barley, all that she could save. It's for sowing, when you go back.`,
  },
  harrowdale_foe: {
    go: (S, c) => `Half of your men grew up there, and know every path. They go in at night, along the stream. One of them can see his own kitchen from the ditch. A stranger is sitting in it, eating his supper.` + brought(c),
    shut: `You burn the barley on your side of the river, so that the enemy can't eat it. People climb onto the walls to watch. It was their bread for the winter. The whole city smells of baking until Friday.`,
    swear: `You can see Harrowdale from the castle steps, and you point at it. Every head in the yard turns. The enemy's fires are burning down there. "Before the month is over!" a man shouts. You never said that. But the whole yard takes it up.`,
  },
  lastlight_grey: {
    go: (S, c) => (S.flags.stand === 'cinderfell' ? `The people in the village had wanted to stay. Now the old sergeant goes to fetch them, because he knows the road. He takes his watch book with him, so that he can call them by name.`
      : `The old sergeant wants to lead your men, because he knows the road. He's past sixty, and he has just walked for three days. He takes his watch book with him, so that he can call the people by name.`) + brought(c),
    shut: `Your men close the north road with stakes and burning tar. That night they hear a horn on the other side. It's two long notes, the signal for "open the gate". It blows for hours. Toward morning it stops.`,
    swear: S => (S.flags.stand === 'cinderfell' ? `You lay your hand on the watch book of Lastlight, and swear. The two hundred soldiers who came home from there are standing at the front. They don't cheer. One after another they put a hand on the book beside yours.`
      : `You lay your hand on the watch book of Lastlight, and swear. The soldiers who brought it here are standing at the front. They don't cheer. One after another they put a hand on the book beside yours. Then they look for somewhere to sleep.`),
  },
  lastlight_foe: {
    go: (S, c) => `Your men go over the hills at night, with two hundred pairs of boots. The families had run out of their houses barefoot, and it's a long way over the stones.` + brought(c),
    shut: `Your men build a row of small forts across the north road, facing your own old fort. The enemy looks down on them from Lastlight. That night he lights your beacon, the great fire on the tower, so that he can see them better.`,
    swear: `You swear that your own people will light the beacon of Lastlight again. For three hundred years the city has gone to bed by that light. That night people get up and go to their windows, to see if you have done it yet.`,
  },
  post: {
    go: (S, c) => (once(c) ? `Your riders take ropes, firewood and a bell. They ring it as they go, so that lost men can walk toward the sound. At the last farm people hear it pass. It gets fainter and fainter, and then it's gone.`
      : `Your riders take ropes, firewood and a bell, and ring it all the way. After three days they are back. They have found twenty of the thirty, sitting close together in a hollow. The bell had kept them awake.`),
    shut: `Nobody ever lived up there but soldiers, your lords say, and they were paid for it. Your men roll a great stone across the road. The next morning a man is sitting on the other side of it. By noon he is gone.`,
    swear: `You swear to go back. Nobody cheers. There isn't one house up there that anyone could live in. The wives of the missing soldiers have come to hear you. They stay until the end, and then one of them thanks you.`,
  },
};
// the same town for the second time
const SAME = {
  grey: {
    go: `Your men know the way by now. At the third milestone a fire is burning, and the people are standing round it in a ring, as they were shown the last time. The captain counts them twice. Nobody is missing. That has never happened to him before.`,
    shut: `They close the road in the same place. The stakes from the last time are still lying in the ditch, and only have to be set up. A few people come to the other side, see what is being done, and turn off into the hills.`,
    swear: `You raise your hand and swear it once more. "Didn't we win this one back already?" a boy asks loudly. His father tells him to be quiet. Then the crowd cheers, and nobody looks you in the face.`,
  },
  foe: {
    go: `Your men know the way by now, and so do the people who are coming toward them. They meet at night in a field, and nobody says a word. The captain counts them by touching each one on the shoulder. This time all of them are there.`,
  },
};
// the same town, and this time you do what you did not do then
const OTHER = {
  grey: { go: `Nobody went out for them the last time, and your captain knows it. He hangs lanterns on both sides of every wagon. By morning he's back, with almost a thousand people. They had already started to walk. They hadn't thought that anyone would come.` },
  foe: { go: `Nobody went for them the last time. Now your captain knocks at barn doors, and nobody opens until he can prove who sent him. By morning he's back, with almost a thousand people. One old man is still holding the stick that he hit him with.` },
  shut: `The last time, that road was open. People come up it with their bundles, and stop where the stakes begin. They wait to be let through, and nobody shouts. An old woman asks the sergeant whom she has to speak to about this.`,
};
// What was done about it the last time is in S.towns.last (towns.js). Where nobody knows, it is told as something that people are used to.
const lostPart = key => (S, c) => {
  const who = whose(S, c), L = LOST[who][key], usual = !Array.isArray(L) ? L : key === 'swear' ? stickyOath(S, L) : sticky(c, L);
  if (!c.again || who === 'post') return say(usual, S, c);
  const was = lastTime(S, c);
  if (key === 'swear') return say(SAME.grey.swear, S, c);
  if (was.did === key && (key === 'shut' || now(c) === 'foe' || was.was === 'grey')) return say(SAME[now(c)][key] || SAME.grey[key], S, c);
  if (was.did && was.did !== key) return say(key === 'shut' ? OTHER.shut : OTHER[now(c)].go, S, c);
  return say(Array.isArray(L) ? L[3] : L, S, c);
};
// what the council expects of it, in turn
const turn3 = (c, l) => l[Math.min(c.again ? Math.max(2, c.lost || 1) : c.lost || 1, 3) - 1];
const THEY_GO = [
  ["They'll go, {grace}, and they'll go tonight. Those are their own people on that road.", "Nobody will want to go out there in the dark. You will have to force them.", "Everybody had a cousin or a friend on that road. Nobody had to be forced."],
  ["You'll have enough men for it. Everybody knows somebody out there.", "Most of them will find a reason to stay at home.", "They would have had to explain that reason to their neighbours."],
  ["Fewer will want to go, by now. But some will go.", "Nobody goes out there any more, whatever you promise them.", "Some of them had once come to you down such a road themselves."],
], THEY_COME = ["They'll bring people home. We will need more beds, and more bread.", "They'll come back with empty wagons. Nobody is left out there.", "Those who were left behind knew that road, and waited beside it."];
const POST_GO = ["They'll go, {grace}, and they'll go tonight. Those are their own comrades out there.", "Nobody will want to go up there in the snow. You will have to force them.", "Each of them had once stood guard up there himself. Nobody had to be forced."];
const THEY_SHUT = [
  ["Nothing will come down that road. But our own people will stand there and call to us.", "It's hard, but everyone will understand it. They want to be safe.", "They do want to be safe. They also have cousins out there."],
  ["It will keep us safe, {grace}. They will curse you for it in every inn.", "They'll thank you for it, as soon as they feel safe.", "Nobody feels safe behind a barrier when their sister is outside it."],
  ["That's one road less to guard. Nobody will forgive us for it.", "By now they know that it has to be done. They won't blame you.", "They did blame you. They only didn't say it to your face."],
], THEY_HEAR = [
  ["It will give them hope, and it costs nothing today. One day they'll want to see it done.", "They won't listen. They have lost their homes, and these are only words.", "It was the only thing that anybody had offered them."],
  ["They'll be grateful, {grace}. But I am keeping a list of these promises, and so are they.", "They have heard it once already. Nobody will believe it a second time.", "They wanted to believe it. That's stronger than counting."],
  ["They'll still believe you, {grace}. But soon they'll ask which one comes first.", "They will laugh at you, {grace}. It's one promise too many.", "Nobody laughs who still has the key to a house out there."],
];
const POST_SHUT = ["We'll lose no more men up there. But the wives of those thirty will ask you why.", "Nobody will blame you for it. They were soldiers, and they were paid for it.", "Their wives had never thought that they were paid for that."];
const POST_HEAR = ["There will be no cheering. But the wives will know that you haven't forgotten their men.", "They'll cheer, {grace}. They always cheer when somebody swears to win.", "There's nothing up there that anybody wants back, except the men."];
// the fields by the river, burned so that the enemy finds nothing to eat
const burns = (S, c) => whose(S, c) === 'harrowdale_foe' && !c.again;
const THEY_BURN = ["It will stop them, {grace}. But it's our own people's bread that we burn.", "Everybody will understand it. They would rather burn it than give it to the enemy.", "They understood it. And then they stood on the wall and smelled their own bread burning."];
const smuggled = (S, c) => whose(S, c) === 'foe' && !c.again && (c.lost || 1) === 4;     // the one who does it for a living is paid
const HOPE = { post: 'If they find them, your soldiers come home.', lastlight: 'If they find them, four hundred people come to you.', other: 'If they find them, about a thousand people come to you.' };
const hope = c => (POST.indexOf(c.p) >= 0 ? 'post' : c.p === 'lastlight' && c.foe === 'grey' ? 'lastlight' : 'other');
decision({
  id: 'town_lost', kind: 'chain', fired: 'engine', urgent: true, order: 1, once: false, cooldown: 0, speaker: 'none', cause: false,
  scene: (S, c) => (!c.foe || c.foe === 'grey' ? 'waste' : c.how === 'treaty' ? 'council' : 'burning'), scenes: ['waste', 'council', 'burning'],
  when: (S, c) => !!c.p && !owns(S, c.p) && !shutIn(S),
  setup: (S, c) => ({ foe: c.from || c.h || 'grey', lost: (S.stats && S.stats.lost) || 1, how: c.how || '', again: ((S.towns && S.towns.gone && S.towns.gone[c.p]) || 0) > 1 }),
  title: (S, c) => (c.how === 'treaty' && c.foe !== 'grey' ? (many(c) ? 'The boat people changed sides' : `${Town(c)} has changed sides`) : risen(c) ? `A revolt in ${town(c)}` : c.foe === 'grey' ? nth(c, [`You have lost ${town(c)}`, `The mist took ${town(c)}`, `The people of ${town(c)}`]) : nth(c, [`You have lost ${town(c)}`, `The enemy has ${town(c)}`, `A new flag over ${town(c)}`])),
  text: lostText,
  options: [
    { id: 'go', label: label('go', GO), hint: (S, c) => (once(c) ? 'It takes men and bread. Your men may not come back either.' : smuggled(S, c) ? 'He knows the way. He wants a lot of gold for it.' : 'It takes men and bread. They know the way by now.'),
      effects: [{ manpower: -2, if: (S, c) => !smuggled(S, c) }, { gold: -30, scale: true, if: smuggled }, { grain: -10, scale: true }].concat(Object.keys(HOPE).map(k => ({ do: 'roll', odds: 0.58, win: 'town_road', lose: 'town_road_lost', in: 1, why: HOPE[k] + ' If they don\'t, your men won\'t come back either.', if: (S, c) => once(c) && hope(c) === k })),
        [{ pop: 1, p: 'seat', if: (S, c) => !once(c) && hope(c) !== 'post' }, { commons: 4, why: 'You went to get them.', if: (S, c) => !once(c) }]), hidden: [{ do: 'answered', k: 'go' }],
      advocate: 'warden', council: (S, c) => ({ warden: !once(c) ? THEY_COME : hope(c) === 'post' ? POST_GO : turn3(c, THEY_GO) }),
      outcome: lostPart('go') },
    { id: 'shut', label: label('shut', SHUT), hint: (S, c) => (POST.indexOf(c.p) >= 0 ? 'You would be safer. But they are your own soldiers.' : burns(S, c) ? 'The enemy would find nothing to eat there. Nor would your own people.' : turn3(c, ['It stops what is coming. Your own people are still out there.', 'You would be safer. Hundreds would be on the wrong side.', 'You would be safer. Everybody knows by now what it means.'])),
      effects: [{ dread: 5 }, { honor: -5 }, { commons: -5, why: 'Everybody knows somebody who was left on the other side.', if: (S, c) => !burns(S, c) && hope(c) !== 'post' }, { commons: -5, why: 'Those soldiers have families here.', if: (S, c) => hope(c) === 'post' }, { commons: -5, why: 'It was their own bread for the winter.', if: burns },
        { unrest: -4, p: 'all', why: 'They have seen what you are able to do, and they keep quiet.' }, { fort: 1, p: 'border', why: 'With that road closed, your border is easier to hold.', if: (S, c) => c.foe !== 'grey' && !burns(S, c) },
        { grain: -8, if: (S, c) => burns(S, c) && !!S.res && S.res.grain >= 8 }, { power: -2, house: 'ctx', why: 'An army that finds nothing to eat grows smaller every day.', if: (S, c) => burns(S, c) && !!c.h }], hidden: [{ grey: -6 }, { do: 'answered', k: 'shut' }],
      advocate: 'marshal', council: (S, c) => ({ marshal: burns(S, c) ? THEY_BURN : hope(c) === 'post' ? POST_SHUT : turn3(c, THEY_SHUT) }),
      outcome: lostPart('shut') },
    { id: 'swear', label: label('swear', SWEAR), hint: swearHint,
      effects: [{ commons: 7, why: 'They want to hear somebody say that it isn\'t over.', if: S => vowNo(S) < 1 }, { commons: 7, why: 'They still have the keys to their houses.', if: S => vowNo(S) === 1 }, { commons: 7, why: 'Somebody has to believe that they will see it again.', if: S => vowNo(S) > 1 }, { honor: 2 }], hidden: [{ later: 'never_came', in: 6 }, { do: 'answered', k: 'swear' }].concat(...IDS.map(p => [{ flag: 'swore_back', v: p, if: (S, c) => c.p === p }, { flag: 'swore_' + p, if: (S, c) => c.p === p }])),
      advocate: 'chancellor', council: (S, c) => ({ chancellor: hope(c) === 'post' ? POST_HEAR : THEY_HEAR[Math.min(oaths(S), 2)] }),
      outcome: lostPart('swear') },
  ],
});

// ---------------------------------------------------------------------------------------- the road
// You sent men out for the people of a lost town. town_road: they found them. town_road_lost: they did not.
const roadFace = (S, c) => (POST.indexOf(c.p) >= 0 ? 'post' : c.p === 'lastlight' && (c.foe === 'grey' || !c.foe) ? 'watch' : (c.foe === 'grey' || !c.foe ? 'grey' : 'foe') + (((c.lost || 1) - 1) % 3));
const IN = [{ pop: 1, p: 'seat' }, { grain: -12, scale: true }, { commons: 5, why: 'Half of the city had been afraid for somebody out there.' }];
const FED = [{ pop: 1, p: 'seat' }, { grain: -12, scale: true }];                      // they stay, whatever else you decide
const farms = why => [{ pop: 1, p: 'random' }, { gold: -15, scale: true }, { commons: 3, why: 'They have a roof again, and work for their hands.' }, { lords: -4, why }], FAMILY = 'They had promised those farms to their own families.';
faced({
  id: 'town_road', kind: 'chain', once: false, cooldown: 0, scene: 'waste', when: S => !shutIn(S),
  options: [{ id: 'in', advocate: 'warden' }, { id: 'farm', advocate: 'chancellor' }, { id: 'use', advocate: 'marshal' }],
}, roadFace, {
  grey0: {
    title: 'They found a thousand people', by: 'marshal',
    text: (S, c) => `The mist has taken ${where(c)}. Your men are back from there. ` + (eaten(S) ? `They carry the children on their shoulders, and pull others on handcarts.` : `They come on foot, because they have put the children on the horses, three to a saddle.`) + ` Five of them are dead. But behind the others walk a thousand and twelve people.\nAll the way, your captain had to shout at them not to sit down. Now they stand in your yard, and own nothing. Where should they go?`,
    a: {
      in: { label: 'Let them into the castle', hint: 'Your hall is warm. A thousand more people have to be fed.', effects: IN,
        outcome: `They sleep in your great hall, on the stairs and in the stables. In the middle of the night a man gets up and begins to count them aloud. Others join in. They do it every night now, to make sure that nobody has gone.`,
        council: { warden: ["They'll be grateful, and the city will be proud of it. But we'll need more bread.", "They'll be gone in a week. Nobody likes to live in somebody else's hall.", "They had nowhere else to go. So they stayed, and the city got used to them."] } },
      farm: { label: 'Give them empty farms', hint: 'Two hundred farms stand empty. Your lords want them for their own families.', effects: farms(FAMILY),
        outcome: `By Sunday there's smoke from two hundred chimneys. Your lords come to you one after another, and each of them tells you which nephew should have had that farm. One family sleeps in the yard beside its new house. It's too quiet inside, they say.`,
        council: { chancellor: ["They'll work hard on that land. But some of your lords wanted it, and they'll be angry.", "Your lords will grumble for a day. They have more land than they can plough.", "Every one of those farms had been promised to some lord's nephew."] } },
      use: { label: 'Put them on the walls', hint: 'They have seen what is coming. Your own soldiers haven\'t.', effects: [{ manpower: 4 }, { honor: -4 }, { commons: -3 }],
        outcome: `Everyone who can stand gets a spear, and a place between your soldiers. The soldiers ask them questions all night long. By the end of the week nobody asks any more. People in the city say that you should have given them a bed first.`,
        council: { marshal: ["We'll have more spears. But people will say that these poor souls needed a bed.", "They'll want revenge. Give them a spear, and they'll thank us for it.", "They had walked for three days without sitting down. They didn't want revenge. They wanted to sleep."] } },
    },
  },
  grey1: {
    title: 'The captain turned round', by: 'petitioner', name: 'Your captain',
    text: (S, c) => `Your captain is back from the road to ${town(c)}, which the mist has taken. He has brought nearly a thousand people, and a list. At the first milestone people were walking. At the third they were sitting down. At the fifth he found a school, with its teacher.\nFor the sixth milestone he has written nothing. "We turned round there," he says. Now his people are standing in your yard, and need a place to live.`,
    a: {
      in: { label: 'Find them beds in the city', hint: 'Two to a bed for months, and more bread for everyone.', effects: IN,
        outcome: `A family of weavers takes in the whole school, seventeen children and the teacher. He gives his lessons in their attic. His old class list has forty names on it. He reads out all forty every morning, and waits after each one. The children let him finish.`,
        council: { warden: ["The city will take them in, and be kind to them. But they won't forget who is missing.", "In a week the city will be sick of them. There isn't enough room as it is.", "People were proud of their guests. They told everybody how many they had."] } },
      farm: { label: 'Send them south, and give them land', hint: 'Further away from the mist. They would need tools and money.', effects: farms('They wanted that land for themselves.'),
        outcome: (S, c) => `You give them tools, and papers which say that the land is theirs. Where the road bends, they all stop and look back toward ${town(c)}. Then they walk on. Lord Farrant, one of your richest lords, had wanted that land for his sheep.`,
        council: { chancellor: ["Give them a paper with their name on it, and they'll stay. Some lord will feel robbed.", "They'll sell the land in a month and come back here.", "They had just lost one home. Nobody could have bought the second one from them."] } },
      use: { label: 'Question them about the mist', hint: 'Everything they saw. They would have to live through it again.', effects: FED.concat([{ honor: -3 }, { loyalty: 5, seat: 'marshal' }]), hidden: [{ grey: -9 }],
        outcome: `A clerk asks them one by one how many there were, how fast they walked, and what the fires did. It takes a week and fills a book. {marshal}, your marshal, learns it by heart. The woman who saw the most has stopped speaking.`,
        council: { marshal: ["It will hurt them to tell it. But we'll know how fast that mist comes.", "They were running for their lives. None of them will have seen anything useful.", "They had walked in front of it for two days. They knew exactly how fast it was."] } },
    },
  },
  grey2: {
    title: 'The man whose horse was shot',
    text: (S, c) => `Your captain has brought nine hundred people back from ${town(c)}, which the mist has taken. They arrive at two in the morning, with torches. He had only one rule: nobody stops, whatever happens. One man stopped, because his old horse couldn't go on. So the captain shot the horse.\nThe man has walked right behind him ever since. Now they're all at your gate, freezing, and nine hundred is a lot of people to feed.`,
    a: {
      in: { label: 'Open the gate and let them in', hint: 'Nine hundred more people, and your grain is what it is.', effects: IN,
        outcome: `In the gateway the man walks up to the captain and hits him in the face. Then he puts both arms around him and won't let go. Somebody has to push the two of them aside, because the others want to get to the fire.`,
        council: { warden: ["They'll be thankful for a fire. We'll feel it in the grain.", "There will be trouble. They'll tear that captain to pieces, for a start.", "The captain had been hard to every one of them. And every one of them was alive."] } },
      farm: { label: 'Share them among the villages', hint: 'Ten to each village, and ten to each of your lords.', effects: farms('Nobody had asked them if they wanted guests.'),
        outcome: `Every village takes ten, and every lord has to take ten as well, whether he likes it or not. The man who lost his horse gets a house with a stable. When the captain rides past, he comes to the fence and nods to him.`,
        council: { chancellor: ["The villages will take them in. The lords will complain that nobody asked them.", "The villages will fight about it. Nobody wants ten strangers.", "Each village was told that the next one had already taken eleven."] } },
      use: { label: 'Send the captain out again', hint: 'He thinks that there are others. His men are tired.', effects: FED.concat([{ manpower: -2 }, { honor: 5 }, { commons: 5 }]),
        outcome: `You let the others in, and he goes back the same night. He brings home thirty more, and then seven. The third time he's gone for two days. He returns with one boy on his back, and only half of his men. People take off their hats to him.`,
        council: { marshal: ["He'll find a few more, {grace}. And he'll lose a few men doing it.", "Nobody is left out there. He'll come back with nothing.", "They had been hiding in cellars, and came out only when they heard his voice."] } },
    },
  },
  foe0: {
    title: 'In the dark, holding on to a rope',
    text: (S, c) => `Your men have brought two hundred families out of ${town(c)}${held(S, c)}. They came through the enemy's lines at night, all holding on to one long rope.\nOne group met a patrol on the way. "They were only boys," says your captain, and keeps his bloody hands behind his back. Now the families are standing in your yard, with nothing but their clothes. Where should they go?`,
    a: {
      in: { label: 'Ask the city to take them in', hint: 'One family to every house that has a floor to sleep on.', effects: IN,
        outcome: `One street writes on a wall how many families it has taken. The next street beats it by two. On the third day some people come to complain to you. There are no families left, and they had wanted one too.`,
        council: { warden: ["Ask them street by street. They'll do it, if only to beat the next street.", "They'll close their doors. People in the city have hardly enough for themselves.", "Nobody wanted to live in the one street that had taken nobody."] } },
      farm: { label: 'Send them to work on the farms', hint: 'The farms need hands. Most of these people have only kept a shop.', effects: farms('They would rather have given that land to real farmers.'),
        outcome: `Each family gets a farm that stood empty, and a goat. At the first harvest a cloth merchant cuts his leg to the bone, and finishes the row before he sits down. Your lords say that it's a waste of good land.`,
        council: { chancellor: ["They'll learn it, slowly. Your lords will say that good land is being wasted on them.", "They'll be back in a month. A shopkeeper doesn't become a farmer.", "They had lost everything once. They weren't going to lose a farm because of a few blisters."] } },
      use: { label: 'Make soldiers of them', hint: 'They know every door in that town. One day you will need that.', effects: [{ manpower: 4 }, { dread: 3 }, { honor: -3 }],
        outcome: `No man over fifteen refuses the spear. Your captain trains them in the yard. "You will see faces that you know over there," he tells them. "You won't stop for them." He makes them repeat it, all together, until it sounds like one voice.`,
        council: { marshal: ["They'll fight hard, because it's their own town. It isn't a kind thing to ask of them.", "They're shopkeepers. They'll throw the spears away at the first noise.", "They had seen what was done in their own streets. Nobody had to teach them to hate."] } },
    },
  },
  foe1: {
    title: 'The old people in the barn', by: 'petitioner', name: 'Your captain, and a daughter',
    text: (S, c) => `Your captain has brought nine hundred and six people out of ${town(c)}${held(S, c)}. Thirty old people couldn't walk. So he hid them in a barn and left them there.\nThe mother of one woman was among them. Now the woman is standing in front of you, screaming at him. "I couldn't carry them all!" he shouts. "You didn't even tell me!" she says. They both turn to you.`,
    a: {
      in: { label: 'Thank the captain', hint: 'He has saved nine hundred and six people.', effects: IN,
        outcome: `You thank him in front of everybody, and his people get bread and beds. The woman eats what she's given and says nothing more. The next morning, when the gate is opened for a milk cart, she walks out through it, toward the barn.`,
        council: { warden: ["The city will honour him for the nine hundred. She will never forgive him, or you.", "She'll calm down when she has eaten and slept.", "It was her mother. She ate the bread because she needed it for the walk."] } },
      farm: { label: 'Send men to fetch the old people', hint: 'A dozen men, for thirty people who can\'t walk. The enemy is there.', line: 'Every family in this city has somebody who can\'t walk, {grace}. They\'re all watching you now.', effects: FED.concat([{ manpower: -1 }, { honor: 6 }, { commons: 4 }]),
        outcome: `A dozen men go back at night. Somebody has opened the barn. The old people are sitting along the wall, and each of them is holding a piece of bread. The enemy's soldiers had found them first. Your men bring them home on a hay cart.`,
        council: { marshal: ["It may cost us a man or two. But people will talk about it for years.", "The enemy will have found them by now. We'll bring home thirty bodies.", "The enemy had found them. But soldiers have grandmothers too."] } },
      use: { label: 'Take the captain\'s sword away', hint: 'He left thirty people to die. She would see him punished.', effects: FED.concat([{ commons: 6 }, { loyalty: -8, seat: 'marshal' }]), hidden: [{ manpower: -1 }],
        outcome: `He takes the sword off himself. "Which ones should I have left behind?" he asks you. The crowd boos him all the way to the gate. The next captain whom you send out brings everybody home, and loses half of his men doing it.`,
        council: { marshal: ["The crowd will like it. But the next officer won't dare to leave anybody, and that costs lives.", "It will be a good lesson. The next one will be more careful.", "The next one was afraid of you, and people who are afraid take risks."] } },
    },
  },
  foe2: {
    title: 'A hundred and sixty men for sale', by: 'herald', name: 'A letter from the enemy',
    text: (S, c) => `Your men got the women and children out of ${town(c)}. The enemy's commander stopped them on the road and let them go on. But he has kept the husbands, a hundred and sixty of them. He offers to sell them back to you.\nHe has put a wedding ring into the letter, to show that he means it. The wives are standing in your yard. They pass the ring from hand to hand, to see whose it is.`,
    a: {
      in: { label: 'Pay for the men', hint: 'They would come home. He would buy weapons with your gold.', line: 'There\'s a ring going from hand to hand down there, child. Pay him, and be done with it.', effects: [{ gold: -30, scale: true }, { commons: 7, why: 'A hundred and fifty-nine families have their men back.' }, { pop: 1, p: 'seat', why: 'The families stay here.' }, { lords: -3, why: 'They would rather have seen that gold spent on soldiers.' }],
        outcome: `The gold goes out on a mule, and the men come back on foot, a hundred and fifty-nine of them. The last one had tried to escape, and the commander politely returns the money for him. Your lords ask if you will now pay for every farmer.`,
        council: { chancellor: ["We'll get them back. Your lords won't like to see gold spent on farmers.", "He'll take the gold and keep the men. Why should he send them?", "He wanted to sell you prisoners again one day. So he dealt fairly."] } },
      farm: { label: 'Refuse, and tell the wives why', hint: 'He would buy weapons with your gold. The men would stay with him.', line: 'If we pay once, {grace}, he\'ll catch the next hundred and sixty tomorrow.', effects: [{ commons: -8 }, { dread: 5 }, { lords: 4 }, { pop: 1, p: 'seat', why: 'The women and children stay here.' }],
        outcome: `You tell them that he would only buy spears with it. They hear you out in silence. Your lords nod. A week later the men's shirts come floating down the river, one after another. Each wife knows her own by the stitching.`,
        council: { marshal: ["He won't feed prisoners whom he can't sell. I don't think that we'll see them again.", "He'll get tired of feeding them, and let them go.", "He had found a quicker way to stop feeding them."] } },
      use: { label: 'Free them by night', hint: 'They are all locked up in one building. Some would die.', effects: [{ manpower: -2 }, { commons: 4 }, { honor: 4 }, { dread: 2 }, { pop: 1, p: 'seat', why: 'The families stay here.' }],
        outcome: `Your soldiers climb in through the roof, and a hundred and twenty of the men get out alive. "It went well," {marshal}, your marshal, tells the crowd in the yard. Forty of the wives are still looking at the gate.`,
        council: { marshal: ["We'll get most of them out. Not all of them, {grace}.", "It's one door and a flat roof. We'll have every one of them home by breakfast.", "One of the prisoners cheered when he saw your soldiers. Every guard in the town heard him."] } },
    },
  },
  watch: {
    title: 'The sergeant\'s watch book', by: 'petitioner', name: 'The old sergeant of Lastlight',
    text: `The old sergeant of Lastlight, your lost fort in the north, has brought four hundred people out of the mist. He has written down all of their names in his watch book. It took him two nights.\nFor thirty years he has written "Lastlight" at the top of every page. This morning his hand did it again. But Lastlight is gone. He asks you what he should write there now, and where his people are going to live.`,
    a: {
      in: { label: 'Tell him to write "Cinderfell"', hint: 'They stay here in your capital. Four hundred more to feed.', effects: IN.slice(1),
        outcome: `He writes it, looks at it, and closes the book. His people sleep in the wool market, all together. Every evening some of them still get up to light the great fire on the tower. They get as far as the door. Then they remember, and come back.`,
        council: { warden: ["They'll be thankful for a roof. But part of them will still be up there on that tower.", "In a month they'll feel at home. A city makes you forget.", "They had lit that fire every evening of their lives. A city doesn't change that."] } },
      farm: { label: 'Give every family a farm', hint: 'He could write down where each of them lives. Your lords wanted those farms.', effects: farms(FAMILY).slice(1),
        outcome: `Every farm gets a page of its own in his book. On the first day of each month he walks from one to the next and checks that everybody is still there. Nobody has asked him to. Lord Cade, who had wanted the land, calls him the new landlord.`,
        council: { chancellor: ["They'll do well there. Your lords will be angry, because they wanted those farms themselves.", "These are soldiers' families. Not one of those fields will be ploughed.", "The old sergeant came by every month and looked at the fields. They got ploughed."] } },
      use: { label: 'Let him write "Lastlight"', hint: 'They mean to go back one day. Until then, your north wall needs guards.', effects: [{ manpower: 4 }, { honor: 2 }, { commons: 2 }],
        outcome: `He nods, and puts the book inside his coat. His people take over your north wall. Every evening when it gets dark, one of them shouts "Light the beacon!", and they all turn and look to the north, where nothing is burning.`,
        council: { marshal: ["They'll stand on that wall like iron. It's the one thing that they know how to do.", "They've seen too much. They'll run when the next fog comes.", "They had run once already, with four hundred people behind them. They didn't want to do it twice."] } },
    },
  },
  post: {
    title: 'They didn\'t dare to sit down', by: 'marshal', scene: 'snow',
    text: (S, c) => `Your riders have found twenty-six of the missing soldiers from ${town(c)}. They were standing in a hollow in the snow, in a ring, back to back. They had been told that whoever sits down out there never gets up again. So they had been standing for two nights.\nIt took a long time until they believed that they could stop. Now their sergeant wants to know if he has to go back up there.`,
    a: {
      in: { label: 'Bring them all home', hint: 'They have done enough. Nobody would be left to warn you.', effects: [{ manpower: 2 }, { commons: 3, why: 'Their families have them back.' }],
        outcome: `They sleep on the floor of the guardhouse for two days, in a ring, just as they had been standing. Their wives climb over them, sit down in the middle, and wait there until they wake up.`,
        council: { warden: ["Their families will bless you for it. The men themselves will need a long time.", "One good meal, and they'll be as they were.", "You can feed a man in an hour. These had been standing for two nights."] } },
      farm: { label: 'Send him back with new men', hint: 'Somebody has to see what is coming.', line: 'Somebody has to stand up there, {grace}. He at least knows what he is looking at.', effects: [{ manpower: -1 }, { dread: 4 }], hidden: [{ grey: -8 }],
        outcome: `"Yes, {grace}," he says. He asks for dry wood and for different men, and writes you a list of those who shouldn't be sent up there again. At the end he adds his own name. He looks at it, crosses it out, and goes.`,
        council: { marshal: ["He'll go, and we'll have our warning. Nobody will envy him.", "He'll refuse. No man goes up there twice.", "He had already thought about who else could do it. There was nobody."] } },
      use: { label: 'Let them leave the army', hint: 'All twenty-six, with honour. The other soldiers will hear of it.', effects: [{ honor: 6 }, { commons: 4 }, { loyalty: 3, seat: 'marshal' }],
        outcome: `They go home to their farms and their families. On the first night of hard frost the sergeant looks out of his window. They're all standing in the lane outside his house. They've come separately, from miles away. He opens the door and puts the kettle on.`,
        council: { marshal: ["The others will see that we don't use men until they break. That's worth twenty-six spears.", "Every soldier will want the same. By tomorrow there will be a line outside my door.", "The others had seen the faces of those twenty-six. Nobody wanted to have what they had."] } },
    },
  },
});

faced({
  id: 'town_road_lost', kind: 'chain', once: false, cooldown: 0, scene: 'field', when: S => !shutIn(S),
  options: [{ id: 'names', advocate: 'warden' }, { id: 'search', advocate: 'marshal' }, { id: 'stop', advocate: 'whisperer' }],
}, roadFace, {
  grey0: {
    title: S => (eaten(S) ? 'Only the dog came back' : 'Only one horse came back'), scene: 'wall',
    text: (S, c) => `You sent sixty men to meet the people who were fleeing from ${town(c)} and from the mist. ` + (eaten(S) ? `This morning their dog came home alone. It's a mild day, but there's frost in its fur. The bag of bread for the children is still tied to its back.` : `This morning one horse came home, with nobody on it. It's a mild day, but the saddle is covered with frost. The bread for the children is still in the bag.`) + `\nNobody has heard anything from the men. Their families are standing at the gate. So are others, who had a sister or a father on that road.`,
    a: {
      names: { label: 'Ring the bells for them', hint: 'All night. If anybody is still walking, they may hear it.', effects: [{ commons: 4 }, { keepers: 4 }],
        outcome: `The bell rings once for each of the sixty. Nobody knows how many others there were. So the priest goes on ringing until his arms give out, and then a woman takes the rope from him. At two in the morning it stops. Nobody has come.`,
        council: { warden: ["It will comfort people, and they'll come and help us ring. I don't think that anyone will answer.", "They'll hear it out there, {grace}. By morning some of them will be home.", "You could hear the bell for five miles. They had met the mist at the seventh."] } },
      search: { label: 'Send thirty men after them', hint: 'They would take the same road, into the same mist.', effects: [{ manpower: -2 }, { honor: 5 }],
        outcome: `They find them seven miles out, all together: your sixty men, and the people whom they had gone to save. They're walking side by side, away from you, with their eyes open. Your thirty go along with them for a mile and call their names. Nobody turns round.`,
        council: { marshal: ["We'll find out what happened to them. I don't think that we'll bring anybody back.", "They've only lost the road in the fog. Thirty men with torches will bring them home.", "They hadn't lost the road. They heard their own names, and went on walking."] } },
      stop: { label: 'Let nobody out any more', hint: 'All gates stay closed. Some people still have family out there.', effects: [{ dread: 5 }, { commons: -5, why: 'Half of the city has somebody on the other side of that gate.' }], hidden: [{ grey: -6 }],
        outcome: `The order hangs on every gate, with your seal on it. That night a man climbs down over the wall on a rope, and then another. The guards report it in the morning. They didn't see who it was, they say. They have left the ropes hanging.`,
        council: { whisperer: ["Some will go anyway, over the wall. And the guards will look the other way.", "They'll obey. They've all seen what came back this morning.", "An order doesn't stop anybody whose sister is still out there."] } },
    },
  },
  grey1: {
    title: 'The captain didn\'t call out', by: 'petitioner', name: 'Your captain', scene: 'bedroom',
    text: (S, c) => `Your captain is carried in, half frozen. He had found the people from ${town(c)}, he says, and his men stopped to give them bread. Only after an hour did he notice that nobody was eating it. By then his own men were walking away with them, into the mist.\nSo he ran. "I didn't call out to my men," he says. "Write that down, please. I didn't even call out." Fifty-eight of them are gone.`,
    a: {
      names: { label: 'Write it down as he says it', hint: 'Every soldier who goes north would hear it.', line: 'It was hard for him to say it, child. The least that we can do is write it down.', effects: [{ honor: 4 }], hidden: [{ grey: -7 }],
        outcome: `The clerk reads it back to him, and the captain signs it with the hand that he has left. "Read it to the next ones," he says. So it's read aloud to every company that goes north. Now they know that they must never stop.`,
        council: { marshal: ["It's an ugly thing to hear. It will save the next company that goes out there.", "It will only frighten the men. Nobody can learn anything from it.", "They learned never to stop on that road. Nobody had told him that."] } },
      search: { label: 'Hang him', hint: 'He lost fifty-eight men and saved himself.', effects: [{ dread: 7 }, { loyalty: -8, seat: 'marshal' }, { commons: -3, why: 'He was the only one who had come back, and he had told the truth.' }], hidden: [{ grey: 4 }],
        outcome: `He makes no trouble. He only asks if it can be done indoors, near a fire. Your companies still go north when they're told to. They camp at the second milestone, come home again, and report that they have seen nothing.`,
        council: { marshal: ["The men will learn from it. They'll learn never to tell you the truth.", "It will show the others that a captain doesn't leave his men.", "It showed them something else: whoever comes back and tells the truth will hang."] } },
      stop: { label: 'Tell the families another story', hint: 'That it was a battle, and that it was quick.', effects: [{ commons: 3, why: 'The families are proud of a battle that never happened.' }, { honor: -6 }, { gold: -10, scale: true }],
        outcome: `Fifty-eight families hear that it was a battle, and that it was quick. Each of them gets some money and a black ribbon. One mother asks the captain if he was with her boy at the end. "Yes," he says. "I held his hand."`,
        council: { whisperer: ["They'll believe it, because they want to. You and I will know better.", "Somebody will talk. In a week they'll know everything.", "Only the captain could have talked. He wanted the story to be true more than anybody else."] } },
    },
  },
  grey2: {
    title: 'The bread that nobody ate', scene: 'waste',
    text: (S, c) => `Your men never came back from ${town(c)}. So you go out yourself, with {marshal}, your marshal. At the fifth milestone you find their carts, standing in a square. The fires have burned out. A piece of bread is lying at every place, and nobody has taken a bite.\nFootprints lead into the square, and many more lead out again, toward the mist. Nobody fought here. Your men simply stood up and went along with the others.`,
    a: {
      names: { label: 'Burn the carts', hint: 'So that nobody ever stops there again.', effects: [{ mat: -8 }, { keepers: 3 }, { commons: 2 }], hidden: [{ grey: -6 }],
        outcome: `The wood is dry, and still it won't burn. It takes three tries and a barrel of tar. A priest says the prayer for the dead, though nobody has seen them die. The people from your city stand around the fire until there's nothing left.`,
        council: { warden: ["It will be a decent end for them, {grace}. People need to see that something was done.", "Dry wood burns. It will be over in an hour, and nobody will think of it again.", "The cold had gone so deep into that wood that it took them all day."] } },
      search: { label: 'Follow the footprints', hint: 'As far as {marshal} will let you go.', effects: [{ honor: 5 }, { loyalty: 4, seat: 'marshal' }],
        outcome: `They go straight ahead, even through a pond. In one place you can see the small feet of a child, and a man's beside them. Further on there's only the man's, and they're deeper. He had picked the child up. {marshal} takes your arm and turns you round.`,
        council: { marshal: ["We won't find them, {grace}. After an hour we turn round."] } },
      stop: { label: 'Leave everything as it is', hint: 'So that people can see what happens out there.', effects: [{ dread: 5 }, { commons: -5, why: 'The families of those men have to walk past that bread.' }], hidden: [{ grey: -4 }],
        outcome: `It stays there, bread and all, and the carters drive around it. By the end of the year the place has a name: the Table. Parents tell their children that they'll be sent to sit there if they're out after dark. Nobody uses that road at night.`,
        council: { whisperer: ["It will keep people off that road. And it will give them bad dreams.", "Poor people will take the carts and eat the bread. In a week nothing will be left.", "Nobody was poor enough to take anything from that place."] } },
    },
  },
  foe0: {
    title: 'Twenty sacks outside your gate', scene: 'dawn',
    text: (S, c) => `This morning twenty sacks are lying in a row outside your gate. Your guards have opened the first one. There's a dead man in it, one of your own soldiers. The enemy caught your men on the road to ${town(c)}, and has sent you the bodies.\nThe people whom they had gone to save aren't in the sacks. Nobody knows what has become of them. And the families of your soldiers are already running down to the gate.`,
    a: {
      names: { label: 'Open the sacks yourself', hint: 'Somebody has to tell the families who is in them.', line: 'You sent them out there, child. You should be the one who looks at their faces.', effects: [{ honor: 6 }, { loyalty: 5, seat: 'marshal' }],
        outcome: `You do it indoors with {marshal}, your marshal, while the families wait in the yard. It takes all morning. You had thought that you knew these men. You can name six of them. For the others you have to call in the mothers.`,
        council: { marshal: ["The men will remember that you did this with your own hands.", "The men won't like it. That's no work for a ruler.", "Every soldier had asked himself who would do it for him one day."] } },
      search: { label: 'Do the same to their men', hint: 'You have four of their people in your cells.', effects: [{ dread: 9 }, { honor: -9 }],
        outcome: `In your cells there are two scouts, a clerk, and the boy who carried the clerk's bag. You send the enemy four sacks. The boy had asked every day when he could go home. No more sacks arrive at your gate.`,
        council: { marshal: ["They'll stop, because now it costs them something. We won't be proud of it.", "They'll send us forty sacks for our four.", "Their soldiers had looked into those four sacks. Nobody over there wanted to be in the next one."] } },
      stop: { label: 'Ask for one day of truce', hint: 'To look for the others. You would have to ask the enemy politely.', effects: [{ commons: 4, why: 'The dead could be buried with their own names.' }, { lords: -4, why: 'They think that one doesn\'t ask an enemy for favours.' }, { honor: 2 }],
        outcome: (S, c) => `The enemy agrees. The people from ${town(c)} are lying dead beside a bridge, in their best clothes. They had dressed up to come to you. The enemy's soldiers help you to dig. At home your lords ask who says "please" to murderers.`,
        council: { whisperer: ["They'll agree to it. Your lords will call it begging.", "They'll say no, and laugh at us.", "Their soldiers had been looking at that bridge for two days. They wanted it to be over, too."] } },
    },
  },
  foe1: {
    title: 'Your men led the enemy to them', by: 'petitioner', name: 'Two soldiers who came back',
    text: (S, c) => `You sent men to find the people in hiding near ${town(c)}. Only two of your men have come back. They had walked along the farm tracks and called out "Bread!", as ordered. Hundreds of people came out of the barns and ran across the fields to them.\nThe enemy's horsemen had followed your men, and were waiting for exactly that. "They used us to find them," says the older soldier. "If we hadn't come, they'd be alive."`,
    a: {
      names: { label: 'Say that it was your order', hint: 'It was. Nobody in the city knows that yet.', line: 'It will come out, child. Let them hear it from you, and not in the market.', effects: [{ honor: 7 }, { commons: -4 }],
        outcome: `You say it from the castle steps, before anybody asks. A man calls out that his sister was in one of those barns. Then he waits for you to say something more. There's nothing more that you can tell him. He nods and goes home.`,
        council: { whisperer: ["They'll be angry with you, {grace}. But they'll remember that they heard it from you.", "They'll admire you for it. Courage always makes people cheer.", "Hundreds had died. Nobody cheers on such a day, whoever is being brave."] } },
      search: { label: 'Attack those horsemen tonight', hint: 'They are camped by the river, drunk on their victory.', effects: [{ manpower: -2 }, { dread: 6 }, { commons: 4 }],
        outcome: `It's over by three in the morning. At the edge of the camp slept the cooks and the stable boys, and your men killed those first. They come home singing, and the city sings with them. The older soldier had gone along. He isn't singing.`,
        council: { marshal: ["We can hurt them badly tonight. We'll lose some men too.", "We'll catch every one of those horsemen asleep, and lose nobody.", "The horsemen were at the far end of the camp, and woke up in time to fight."] } },
      stop: { label: 'Blame your men\'s dead captain', hint: 'He can\'t defend himself. Few people know whose order it was.', effects: [{ commons: 2, why: 'They were glad to have somebody to blame.' }, { honor: -8 }, { loyalty: -5, seat: 'marshal' }],
        outcome: `You announce that he took the wrong road. The two who came back are sent to a fort far away, with better pay. His widow gets only half of her pension, because it was his fault. She sends even that back to you.`,
        council: { whisperer: ["People will believe it. The army won't, and {marshal} won't.", "A dead man can't complain. Nobody will ask a second question.", "The captain had left a widow, and a marshal who had given him his orders. Both of them knew better."] } },
    },
  },
  foe2: {
    title: 'Your soldiers were sold as slaves', by: 'petitioner', name: 'A merchant with a bill', scene: 'hall',
    text: (S, c) => `Your men will not come back from ${town(c)}. The enemy caught them on the road, with all the people whom they had found, and sold them as slaves, across the border. A merchant has come to tell you. He bought twelve of them himself.\nHe will give them back to you, for what he paid and a little more. He has the bill with him. The twelve are standing outside your gate in the rain, tied together.`,
    a: {
      names: { label: 'Pay him for the twelve', hint: 'Twelve people come home. He makes a good profit.', line: 'They\'re standing in the rain with a rope around them, child. Talk about the price later.', effects: [{ gold: -20, scale: true }, { commons: 4 }],
        outcome: `He weighs the purse, and the twelve are untied. People run out with bread for them. "There were a thousand of us," one of them tells you. "He walked along the row, felt our arms and took the strongest." The merchant is already on his way back there.`,
        council: { chancellor: ["We'll get the twelve. And he'll learn that there's money in it.", "He's a decent man. He only wants back what he paid.", "He had felt their arms before he bought them. That was how decent he was."] } },
      search: { label: 'Free the twelve and hang him', hint: 'He buys and sells your people. But he did bring these home.', line: 'He bought our own soldiers, {grace}, and he wants a profit. I have a rope for him.', effects: [{ dread: 6 }, { honor: -3 }, { commons: 4 }],
        outcome: `He waves his bill until the rope is around his neck, and the crowd cheers. After that no merchant ever brings you anybody. Now and then you hear of one of your people: a groom in one town, a cook in another, who still talks as you do here.`,
        council: { whisperer: ["People will cheer. And nobody will ever bring us one of ours again.", "It will frighten the other traders so much that they'll let their slaves go.", "It did frighten them. So they sold the others as far away as they could."] } },
      stop: { label: 'Pay him to buy back the rest', hint: 'He knows the trade. It would cost a lot of gold.', line: 'He\'s the only one who knows where they all went, {grace}. Without him we\'ll never find them.', effects: [{ gold: -55, scale: true }, { commons: 7, why: 'Hundreds of families have somebody back.' }, { honor: 3 }, { pop: 1, p: 'seat' }],
        outcome: `They come home by tens and twenties. Each time the price is higher, because the market has heard who is buying. In the end you have most of the women and half of the men. The children had been sold first, and he can't find them.`,
        council: { chancellor: ["It will cost more every time. But he'll bring most of them back.", "The price will go down, when they see that we buy in large numbers.", "Only you wanted to buy exactly these people. The market knew it."] } },
    },
  },
  watch: {
    title: 'Four hundred names', by: 'petitioner', name: 'The old sergeant of Lastlight', scene: 'wall',
    text: `The old sergeant of Lastlight, your lost fort in the north, went back for the people of his village. He met them at the second milestone. All four hundred were walking the other way, into the mist, and none of them knew him.\nSo he read their names aloud from his watch book. Some of them turned their heads. Now he asks for a place on the city wall. He wants to stand there at night and go on reading.`,
    a: {
      names: { label: 'Let him read from the wall', hint: 'It would take three nights. The whole city would hear it.', effects: [{ commons: 4 }, { keepers: 4 }],
        outcome: `He reads until his voice is gone. Then a girl from the kitchen goes on, and after her a priest. On the third night somebody answers out of the dark. It's one boy. He had been walking with the others, and he had heard his name.`,
        council: { warden: ["People will come and read with him. It will do them good. Don't hope for more.", "Nobody will want to hear it. They'll hold their ears shut.", "Most of the city had known somebody on that list."] } },
      search: { label: 'Give him thirty men', hint: 'He wants to walk beside his people and call their names.', effects: [{ manpower: -2 }, { honor: 5 }],
        outcome: `They catch up with the villagers on the moor, and walk beside them for a night and half a day, calling. Nineteen of them stop. The others go on. The sergeant sits down on a wall and crosses out three hundred and eighty-one names.`,
        council: { marshal: ["He may bring back a few. Not many, {grace}, and we'll lose men for it.", "When they see his face, they'll all wake up and follow him home.", "Most of them had gone too far already. They heard him, and didn't know who he was."] } },
      stop: { label: 'Take the book away from him', hint: 'He hasn\'t slept since the fort fell. Your guards can\'t bear it.', effects: [{ dread: 5 }, { commons: -5, why: 'It was the only thing that he had left.' }], hidden: [{ grey: -6 }],
        outcome: `The book is locked away, and he doesn't complain. That evening he's standing on the wall again, with empty hands, and says the names. He has got to the letter M before anybody notices that he isn't reading. He knows all four hundred by heart.`,
        council: { whisperer: ["It won't stop him. And people will say that you have robbed an old man.", "He'll sleep at last, and thank you for it in the morning.", "He had written those names every night for thirty years. He didn't need the book."] } },
    },
  },
  post: {
    title: 'The bell came back alone', by: 'petitioner', name: 'A farmer\'s wife', scene: 'snow',
    text: (S, c) => `Your riders took a bell to ${town(c)} and rang it all the way, so that the lost soldiers could find them. None of them came back. But this morning the bell was standing in the road, at the last farm.\nThe farmer's wife has brought it to you. Every night for a week she heard it ringing out there, she says. Last night she got up and walked toward it. Her husband caught her at the gate.`,
    a: {
      names: { label: 'Hang it in the chapel', hint: 'With the names of the lost riders on it.', effects: [{ keepers: 4 }, { commons: 2 }],
        outcome: `It hangs beside the other bells, and it won't make a sound. A bell maker takes it down and looks for a crack. There isn't one. On cold mornings there's frost on that bell and on none of the others. People light candles under it, and pray.`,
        council: { warden: ["People will come and pray under it. I'm not sure that I want to hear it ring.", "It will ring for them every week, and their families will be comforted.", "Nobody could make it ring again. And nobody could find out why."] } },
      search: { label: 'Ring it from the castle wall', hint: 'If your men are alive, they may come to it. So may others.', effects: [{ honor: 4 }, { commons: 3 }, { manpower: 1 }],
        outcome: `You ring it yourself, from sunset on, and people stand around you with torches. About midnight a small light appears, far out, and comes closer. It's one of your riders, with his lantern. He can't tell you his own name. But he has come.`,
        council: { marshal: ["It's a small chance. One or two of them may still hear it.", "Nothing good will come to that bell. I'll have the archers ready.", "One of them still had his lantern, and still knew that sound."] } },
      stop: { label: 'Clear everybody off that road', hint: 'Every farm, for ten miles. They would lose their land.', line: 'She wanted to walk toward that bell, {grace}. The next one will have no husband to catch her.', effects: [{ commons: -5, why: 'Every farm for ten miles was somebody\'s home.' }, { dread: 3 }], hidden: [{ grey: -9 }],
        outcome: `Every house for ten miles is emptied, and the farmer's wife has to pack like everybody else. Now there's a wide strip of empty land between you and whatever is out there. "And who will milk the cows?" she asks. Nobody has thought of the cows.`,
        council: { marshal: ["We'll have ten empty miles, and see what is coming. The farmers will hate us for it.", "They'll be glad to go, after what she has heard.", "She was afraid of the bell. She was more afraid of losing the farm."] } },
    },
  },
});

// ---------------------------------------------------------------------------------------- home
// What you find there: [when it is won back from the mist, when it is won back from an enemy]. One line alone does for both.
const HOME = {
  eskhold: [`Old people are coming up the road with keys in their hands. They were young when they fled from this city, more than twenty years ago. They look for their street, and then for their house.`],
  palefen: [`There's only a hut there, and a road through the reeds. At night the farmers at the edge of the marsh can see your soldiers' fire again. They wave back with a lantern.`],
  lastlight: [`The beacon, the great fire on its tower, is burning again. You can see it from your bedroom, if you stand on a chair.`],
  harrowdale: [`Before breakfast the first cart of barley came in through your gate. People made way for it. Then they walked behind it, more and more of them, without a word.`],
  highdelve: [`Seventy people had gone down instead of out. Now they come up from the deepest tunnel, holding on to each other's belts, with their eyes shut against the daylight.`,
    `Eighty wagons full of iron come down the mountain for you. The miners had told the enemy that there was none left.`],
  irontor: [`Your men carried the first hot coals up there in a pan. By evening one hammer was working again. An old smith stood outside in the street and listened to it, and cried.`,
    `All the hammers are working again. The smiths have made you a present, a long, heavy chain. {marshal}, your marshal, asks them carefully what it's for. It's for a well.`],
  tollgate: [`The great gate goes up, and the first carts come through: grain, wool, more grain. Then comes a family on foot. They ask what it costs to go home.`,
    `Every army that has ever held the gate has cut its name into the gatepost. Your name is there twice now.`],
  rustmoor: [`The stream below the mine is running red again, as it always has. The people are carrying their beds back down from the hills.`,
    `The people had put everything they own out in the road, to save your soldiers the trouble of robbing them. You tell them to take it back inside.`],
  saltreach: [`They broke the ice on the salt flats with hammers. Then the sun shone for three days, and this morning the first new salt was lying there, as thin as paper.`,
    `The master of the salt works has sent you a barrel of herring. He sends one to everybody who takes the town. He has lost count of them.`],
  heronsquay: [`The first ship brings nothing but onions, and there are no merchants left to buy them. So everybody who has come back buys one, and carries it home like a treasure.`,
    `All the bells are ringing. The rich families give you the same dinner that they gave the enemy. Your badge is painted on the plates, on top of the other one.`],
  goldstrand: [`Two dozen families have come back. Their houses aren't safe yet, so they live in the half-built ships. In the evening there's smoke from six ships that have never been at sea.`,
    `The shipbuilders launch a ship for you, and you may knock out the last block yourself. The ship slides into the water, rolls, and floats.`],
  crownmarch: [`There's one horse left, a thin brown mare, and nobody can catch her. People have come back because of her. They've mended all the fences, and they leave the gate open.`,
    `They drive the whole herd past you, a thousand horses. It takes an hour. They had hidden the best ones from the enemy, up in the hills.`],
  goldmead: [`The ground is so hard that they open it with iron bars, and an old man sows behind them. Birds come down to steal the seed, and everybody stops to watch. They're the first birds.`,
    `The bakers have been at their ovens since three in the morning, and you can smell it from the hill. They've fed so many armies that nobody asks you how many you are.`],
  solmere: [`A few families live there with their goats, between the fallen columns. They come out from under the old stairs to see whose flag it is this time.`],
  redwater: [`The river is flowing again, and the ferryman is back. On some days nobody comes. He crosses anyway, waits for an hour on the other side, and comes home.`,
    `The town council is waiting at the landing place, in their best gold chains. It's the same council that signed the town away.`],
  drakespire: [`Your men lit the fires along the great stair, one after another, and you could see them for fifteen miles. People kept arriving for weeks. They had walked toward the light.`,
    `The old steward gives you the key to the castle, from a string around his neck. He had told the enemy that it was lost. They beat him for it.`],
  lanternford: [`One lamp was burning on the bridge when your men came. A woman had come back alone to light it. Now there are sixty, and the council has voted that the city still exists.`,
    `You cross the long bridge at dusk, while the lamps are being lit. A girl on a ladder asks you to hold it for her. So you hold it, all the way to the other side.`],
  candlemarch: [`A boy has found a beehive with a living sound in it. Grown men walk for miles to put an ear to it. Then they go and mend the roofs.`,
    `The nuns have a new leader, and she lets you make a candle. It comes out crooked. When you leave, you see that it's the one that they have lit.`],
  pilgrimsway: [`The first pilgrims are already there, two sisters with a donkey. Nobody had told them that the town was lost. The only open inn won't take their money.`,
    `A blind man at the gate feels your face with his hands, to find out who it is this time. "It's our own again!" he shouts, and all the doors open.`],
  dawnspire: [`Three hundred people have come back to a city of twenty thousand. They all eat together at one long table in the great shrine, with a stove at each end.`,
    `A little girl is supposed to give you a burning candle at the gate. She sneezes, and it goes out. The whole street sees it. Then somebody laughs, and soon everybody does.`],
  whitestrand: [`An old man and his grandson have gone out in a boat again. The boy held up an oyster in front of every house. In three of them somebody was there to see it.`,
    `They've painted the whole village white for you, and it isn't dry yet. You lean on the chapel, and leave the print of your hand on it. The priest asks you for the other hand too.`],
  thornwood: [`The people go from tree to tree and scratch the bark. Where it's still green underneath, they tie a red thread. You can see hundreds of them from the road.`,
    `All the ladders are down, and last night nobody pulled them up. The children sit in the branches and watch you climb. You're bad at it. They're too polite to laugh.`],
  stagholt: [`Sixty people are living in the great hall, behind a door made of deerskin. Outside, hundreds of small trees are coming up. An old man has put a stick beside each of them.`,
    `A young oak is growing in front of the hall. The people planted it over your dead soldiers, although you didn't rule them any more.`],
  elderglade: [`The boy of twelve who led them out has brought them back. He shows you his grandmother's tree. It's black and dead, but low down there's one green shoot.`,
    (S, c) => (c.foe === 'hollin' ? `The old trees are still standing. Your dead soldiers have a young one of their own, and it needs water every evening. The oldest woman in the village hands you the bucket.`
      : `All the old trees have been cut down. In front of every stump stands a family with a small tree in a pot. They ask you to plant the first one.`)],
  drownedfens: [`The ice has broken, and twelve boats are out on the water. An old woman puts a living eel into your hands. They do that when a baby is born. One has been.`,
    `Every boat of the marsh people comes out of the reeds, and they bang on the sides as you go by. That night {marshal}, your marshal, has everything counted, twice. Nothing has been stolen.`],
};
const HOME_AGAIN = [`The doors still have your chalk marks on them from the last time. Nobody runs ahead now. The people wait together at the corner, until somebody has gone in and lit a fire.`,
  `They cheer, but not for long. A man has your old flag under his arm. He asks if he should hang it out today, or wait for a week.`];
const ASK_HOME = {
  empty: `Hundreds of houses are standing empty. Some of their owners may still be alive. Others would be glad of any roof.`,
  town: `The people want to dance, to bury their dead, and to know who helped the enemy. What comes first?`,
  harrowdale: `Half of your capital is standing around that cart. They haven't tasted bread from the valley since you lost it. Now they all look at you.`,
  lastlight: `The old sergeant has sent you his watch book, a diary of every night. For the lost time he has left one line empty. What do you want to write there?`,
  wild: `Hardly anybody has lived there for a hundred years. What should become of it?`,
};
const KEPT = [`You had sworn it, and you have done it.`, `You had sworn that you would do it.`, `You had promised it, and you kept your word.`];
function homeFace(S, c) { return c.p === 'harrowdale' || c.p === 'lastlight' ? c.p : c.p === 'solmere' || c.p === 'palefen' ? 'wild' : c.foe === 'grey' || RUIN.indexOf(c.p) >= 0 ? 'empty' : 'town'; }
const homeText = (S, c) => {
  const grey = c.foe === 'grey' || !c.foe, L = HOME[c.p] || [''], t = (S && S.towns) || {}, l = lastTime(S, c), again = ((t.gone && t.gone[c.p]) || 0) > 1 && !!l.was && l.was === l.by && RUIN.indexOf(c.p) < 0 && CORE.indexOf(c.p) < 0;
  const own = !!HOUSE[c.foe] && HOUSE[c.foe].kind === 'minor' && SEAT_OF[c.foe] === c.p;
  return `You have won back ${where(c)}` + (again ? ', for the second time. ' : grey ? '. The mist is gone. ' : own ? '. ' : `. ${c.foe === 'rebels' ? 'The rebels are' : 'The enemy is'} gone. `) +
    (again ? HOME_AGAIN[grey ? 0 : 1] : say(L[grey ? 0 : 1] || L[0], S, c)) + (sworn(S, c.p) || flag(S, 'swore_back') === c.p ? ' ' + nth(c, KEPT) : '') + '\n' + ASK_HOME[homeFace(S, c)];
};
const HOMEWARD = [{ commons: 6, why: 'You had sworn to win it back, and you did.', if: (S, c) => sworn(S, c.p) }, { honor: 5, if: (S, c) => sworn(S, c.p) }].concat(...IDS.map(p => [{ flag: 'kept_back', if: (S, c) => c.p === p && sworn(S, p) }, { unflag: 'swore_' + p, if: (S, c) => c.p === p }, { unflag: 'swore_back', if: (S, c) => c.p === p && flag(S, 'swore_back') === p }]));
const kept = [{ loyalty: 6, seat: 'all', if: (S, c) => sworn(S, c.p), done: true }];
faced({
  id: 'town_home', kind: 'chain', fired: 'engine', once: false, cooldown: 0, order: 3, scene: 'dawn', cause: false,
  when: (S, c) => !!c.p && owns(S, c.p) && c.how !== 'sack',
  setup: (S, c) => { const foe = c.from || 'grey'; return { foe, lost: c.nth || (S.stats && S.stats.lost) || 1, face: homeFace(S, Object.assign({}, c, { foe })) }; },
  title: (S, c) => nth(c, [`${Town(c)} ${many(c) ? 'are' : 'is'} yours again`, `You have won back ${town(c)}`, `Home to ${town(c)}`]), text: homeText,
  options: [{ id: 'open', advocate: 'warden', effects: kept, hidden: HOMEWARD }, { id: 'dead', effects: kept, hidden: HOMEWARD }, { id: 'hard', advocate: 'marshal', effects: kept, hidden: HOMEWARD }],
}, homeFace, {
  empty: {
    title: 'Home', text: homeText,
    a: {
      open: { label: 'Give the houses away', hint: 'To anyone who lights a fire there. You pay for the repairs.', effects: [{ gold: -20, scale: true }, { pop: 2, p: 'ctx' }, { commons: 4 }],
        outcome: [
          `People come from everywhere with handcarts. Whatever is in a house belongs to the new family. A young couple get one where the table is still laid for five. They move in that night, and eat at one corner of it.`,
          `By the end of the month four hundred fires are burning. But all the new families sleep downstairs. They'll use the bedrooms, they tell you, when they know whose they were. So a clerk goes from house to house and tries to find out.`,
        ],
        council: { warden: ["It will fill up quickly. But it will take time until anybody feels at home there.", "Nobody will want to live there, after what has happened.", "Somebody who has slept under a cart for a year isn't afraid of an empty house."] } },
      dead: { label: 'Keep them for their owners', hint: 'You would have to look for them. Until then the houses stay empty.', effects: [{ honor: 5 }, { keepers: 3, why: 'The priests help with their old books of names.' }, { pop: 1, p: 'ctx' }],
        outcome: [
          `You have it announced in every camp and every market, and a seal is put on each door. That season two hundred owners come home and break their seal. The last of them is an old man. He takes out his key, and it still fits.`,
          `A clerk sits at the gate with the old tax list. Many who come have no papers left. So he asks them to describe their kitchen. Most of them begin to cry when they get to the window. Then he lets them in.`,
        ],
        council: { chancellor: ["Only some of them will come. But those will never forget it.", "Nobody will come. We'll be guarding empty houses for years.", "They had carried their keys with them all that time."] } },
      hard: { label: 'Turn the town into a fort', hint: 'It was lost once. You would need its houses for the stones.', effects: [{ fort: 1, p: 'ctx' }, { manpower: -1 }, { commons: -5 }],
        outcome: [
          `Every house on the north side is pulled down for its stones. It's a good wall. On one of the blocks there are lines in charcoal, each a little higher than the last, with a year beside it. Some family had measured their child there.`,
          `Your soldiers sleep in the school, and their horses in the chapel. When the first families come home, they're stopped at the gate. This is a fort now, they're told. From there they can see their own roofs.`,
        ],
        council: { marshal: ["It will hold the next time. The people who used to live there won't thank us.", "They'll be glad of the wall. They know what happens without one.", "They would have been glad of it, if it hadn't been built out of their houses."] } },
    },
  },
  town: {
    title: 'Home', text: homeText,
    a: {
      open: { label: 'Let them dance first', hint: 'You pay for the beer and the music. It\'s one night.', effects: [{ gold: -25, scale: true }, { commons: 6 }, { unrest: -14, p: 'ctx' }],
        outcome: [
          `They dance on the spot where the enemy's gallows stood. A carpenter took it down this morning and made a stage of it for the musicians. It's good, strong work, he says. He should know. They had forced him to build the gallows too.`,
          `They dance until it's light. You're passed down the whole street from one partner to the next, and everybody wants to tell you something. In the morning your back is covered with white handprints. All the bakers have danced with you.`,
        ],
        council: { warden: ["Let them make some noise. They've had to be quiet for so long. It will do them good.", "They won't feel like dancing. They have lost too many.", "Those who had lost somebody danced the longest."] } },
      dead: { label: 'Bury the dead first', hint: 'Many of them lie in shallow holes, without a name.', effects: [{ honor: 5 }, { commons: 3, why: 'You let them bury their own people by daylight.' }, { unrest: -8, p: 'ctx' }],
        outcome: [
          `Behind a loose brick they've hidden a list of everybody who was killed. It takes two days to bring them all to one place, your soldiers and the townspeople. An old woman reads out the names. She doesn't look at the list once.`,
          `The whole town comes out to dig, and your soldiers put down their spears and help. The first graves were made at night, in secret, and they weren't deep. By evening every one of the dead has a proper grave, and a name on it.`,
        ],
        council: { warden: ["They'll be more thankful for that than for any barrel of beer.", "They want to forget it all tonight. Nobody will come.", "They had buried their own families at night, like thieves. They couldn't forget that."] } },
      hard: { label: 'Find out who helped the enemy', hint: 'Everybody has a name for you. Not every name will be the right one.', line: 'Somebody here fed them and showed them the way. I want to know who, before we leave.', effects: [{ dread: 6 }, { lords: 3, why: 'Your lords like to see traitors hunted.' }, { honor: -4 }, { unrest: 8, p: 'ctx' }],
        outcome: [
          `By evening you have eighteen names, and the next day fifty. The first eighteen really had helped the enemy, and they hang. Most of the others, your officer finds out, only have a good field, or a wife whom somebody else wants.`,
          `They bring you a girl of seventeen, and they've cut off her hair. She had cooked for the enemy. So had her own mother, who is standing in the front row and shouting the loudest. Your captain puts the girl on a cart and takes her away from there.`,
        ],
        council: (S, c) => ({ whisperer: nth(c, [
          ["We'll get the right ones. And then everybody will begin to accuse his neighbour.", "They all know who it was. By evening we'll have the right names, and no others.", "The guilty were named on the first day. On the second day it was the turn of old quarrels."],
          ["They'll bring us somebody. I'd look closely at whoever shouts the loudest.", "They all know who it was. By evening we'll have the right names, and no others.", "The woman who shouted the loudest had done the same as the girl."],
        ]) }) },
    },
  },
  wild: {
    title: 'Home', text: homeText,
    a: {
      open: { label: 'Give the land to poor families', hint: 'They would have to begin with nothing. You would pay for tools.', effects: [{ gold: -20, scale: true }, { pop: 2, p: 'ctx' }, { commons: 4 }],
        outcome: `They come with handcarts and goats, poor families from everywhere. In the first month they live in tents. In the second month there's one roof, and all of them sleep under it. By the end of the year a boy has been born there. They name him after you.`,
        council: { warden: ["Some will come, {grace}. People who have nothing aren't afraid of an empty place.", "Nobody will go there. It's the end of the world.", "For them it was the first piece of land that had ever been their own."] } },
      dead: { label: 'Leave it to those who live there', hint: 'A few families, who never asked for a ruler.', effects: [{ honor: 5 }, { keepers: 3, why: 'The old shrines there are left in peace.' }, { pop: 1, p: 'ctx' }],
        outcome: `You leave them in peace. The few families there wait a month to see what it will cost them. Then they send you a goat, with a ribbon around its neck. Their cousins hear of it, and hundreds of them come back to live there too.`,
        council: { chancellor: ["It won't bring us a penny. But they'll remember that we left them alone.", "They'll think that you are weak, and take whatever they can get.", "All that they had ever wanted was to be left alone."] } },
      hard: { label: 'Build a fort there', hint: 'It was lost once. The workers would be taken from the farms.', effects: [{ fort: 1, p: 'ctx' }, { manpower: -1 }, { commons: -5 }],
        outcome: `Five hundred farmers are taken from their fields to build it. It's a strong, square, ugly fort, and the only thing for miles that stands up straight. When the men come home, the harvest is over. Their wives have brought it in alone.`,
        council: { marshal: ["It will hold the next time. The farmers who have to build it will curse us.", "It's good work and good pay. They'll be glad to go.", "It was harvest time, and nobody had asked them."] } },
    },
  },
  harrowdale: {
    title: 'Home', text: homeText,
    a: {
      open: { label: 'Bake bread for everybody', hint: 'The whole cart, tonight. It won\'t be much for each of them.', effects: [{ grain: -8, if: S => S.res.grain >= 8 }, { commons: 8 }, { unrest: -14, p: 'ctx' }],
        outcome: `The loaves are cut into pieces as small as a thumbnail, so that there's enough for the whole yard. You get one too, and there's sand in it. People stand there with their eyes closed. Nobody wants to be the first to swallow.`,
        council: { warden: ["They'll remember the taste of it for the rest of their lives, {grace}.", "It's too little. It will only make them hungrier.", "They hadn't come to get full. They wanted to taste it again."] } },
      dead: { label: 'Go there today and help', hint: 'Without guards and trumpets. Everything there has to be repaired.', effects: [{ honor: 4 }, { commons: 5, why: 'The whole valley tells the story of the ruler and the stone.' }, { unrest: -10, p: 'ctx' }],
        outcome: `By noon you're on Harrow bridge, where they're mending the wall. A man hands you a stone without looking up, and you put it where he points. "Other way up," he says. Then he sees who you are. You turn the stone the other way up.`,
        council: { chancellor: ["They'll like it, {grace}. They've never seen a ruler with dirty hands.", "They have no time for visitors. You'll only be in the way.", "They didn't need a visitor. But they could use somebody to carry stones."] } },
      hard: { label: 'Build a wall around the valley', hint: 'It has never had one, and your bread grows there.', effects: [{ fort: 1, p: 'ctx' }, { mat: -12, scale: true }, { commons: 3 }],
        outcome: `It goes up along the river, higher than a man, and round the mill and the nearest farms. The farmers complain that it keeps the sun off their beans. In the evening you see them walk along the inside of it, with one hand on the stones.`,
        council: { marshal: ["They'll complain about it all day, and they'll sleep better at night.", "Farmers hate walls. They'll carry off the stones to build pigsties.", "They had seen enemy soldiers eat at their own tables. They left every stone where it was."] } },
    },
  },
  lastlight: {
    title: 'Home', text: homeText,
    a: {
      open: { label: 'Write that they never gave up', hint: 'It isn\'t true. The sergeant knows that it isn\'t.', line: 'Let them have something to be proud of, child. They still have to live up there.', effects: [{ commons: 4, why: 'Everybody at home reads that the fort never gave up.' }, { honor: -3 }, { unrest: -8, p: 'ctx' }],
        outcome: `The sergeant reads it, and says nothing. That night the guards go on watch as usual. When the new men ask him what happened here, he says that it's all in the book. Then he opens it for them, at your page.`,
        council: { marshal: ["The men will be glad of it. They have to go on serving up there.", "The sergeant will tear that page out. He doesn't lie.", "He hadn't written it. You had. So he could leave it in, and say nothing."] } },
      dead: { label: 'Write the names of the dead', hint: 'All those that the sergeant remembers. One line won\'t be enough.', effects: [{ honor: 6 }, { keepers: 3, why: 'The priests have asked if they may read that page aloud once a year.' }],
        outcome: `There are a hundred and sixty-two. You write along the edge of the page, and over onto the next one, and all around that. The sergeant spells some of the names for you. He never has to stop and think.` },
      hard: { label: 'Promise him fifty more men', hint: 'By Friday, in your own handwriting. You would have to find them.', effects: [{ fort: 1, p: 'ctx' }, { manpower: -2 }, { commons: 2 }],
        outcome: `They're there on Thursday. The sergeant sends you the book again, so that you can read it. Under your promise he has written about the next night: "Beacon lit. Wind from the north. Two hundred and twelve men at supper."`,
        council: { marshal: ["You'll have your fifty, {grace}. And that wall will be stronger than it was.", "You won't find fifty who are willing. Everybody knows what happened up there.", "Many of them had served there before. They had only waited for somebody to ask."] } },
    },
  },
});

// ---------------------------------------------------------------------------------------- you swore it, and it is still lost
// Each of the three is told once a reign: whichever fits best and hasn't been told
// Said in public that it can't be done: then it is no longer a promise
const LET_GO = [].concat(...IDS.map(p => [{ unflag: 'swore_' + p, if: (S, c) => c.p === p }, { unflag: 'swore_back', if: (S, c) => c.p === p && flag(S, 'swore_back') === p }]));
const stillGone = (S, c) => {
  const fits = (CORE.indexOf(c.p) >= 0 ? ['core'] : []).concat(c.foe && c.foe !== 'grey' ? ['foe'] : ['grey']);
  return fits.filter(k => !flag(S, 'told_' + k))[0] || (flag(S, 'told_grey') ? fits[0] : 'grey');
};
faced({
  id: 'never_came', kind: 'chain', once: false, cooldown: 0, scene: 'hall',
  when: (S, c) => !!c.p && !owns(S, c.p) && !flag(S, 'told_' + stillGone(S, c)) && ((S.court || []).filter(x => x.id === 'never_came')[0] || { ctx: c }).ctx.p === c.p,      // two towns lost in one season: only the first is spoken of
  options: [{ id: 'own', advocate: 'warden', hidden: LET_GO }, { id: 'again' }, { id: 'quiet', advocate: 'whisperer' }],
}, stillGone, {
  grey: {
    title: 'A play about your promise', scene: 'market',
    text: (S, c) => `More than a year ago you swore to win back ${town(c)}. It's still lost. Tonight actors are playing in the square. One of them wears a paper crown. He raises his hand, swears to win back ${town(c)}, and sits down to supper. At the end of the play he's still eating.\nThe crowd laughs. The families who fled from there are sitting on the front bench, and they aren't laughing. Then everybody turns round to you.`,
    a: {
      own: { label: 'Stand up and tell the truth', hint: 'You swore it, and you can\'t do it.', effects: [{ commons: -5 }, { honor: 5 }], hidden: [{ flag: 'told_grey' }],
        outcome: `You stand up and say that you can't keep your promise. The actor takes off his paper crown. On the front bench a woman turns to her husband. "Then we can unpack," she says. They had been living out of their bags since that day.`,
        council: { warden: ["It will hurt them. But they'll stop waiting, and that's worth something.", "They'll love you for it, {grace}. Everybody likes an honest ruler.", "It was the end of their hope. Nobody thanks you for that on the same evening."] } },
      again: { label: 'Swear it again', hint: 'In front of everybody, and louder than the first time.', effects: [{ commons: 3 }, { honor: -7 }], hidden: [{ flag: 'told_grey' }],
        outcome: `You raise your hand and swear it once more. They clap. They have been clapping all evening, for the jokes and for the songs, and it sounds just the same. The actor with the paper crown claps too.`,
        council: { chancellor: ["They'll clap, because they want to believe it. But your word will be worth less than before.", "They'll see that you mean it. Your word will be worth more than before.", "They had watched an actor do exactly the same thing a minute earlier."] } },
      quiet: { label: 'Have the actor arrested', hint: 'An old law forbids him to mock the crown. The punishment is cruel.', effects: [{ dread: 7 }, { commons: -8 }, { honor: -5 }], hidden: [{ flag: 'told_grey' }],
        outcome: `He loses his tongue. That's the old law. In the same week the play is shown again, in a barn, and soon in a hundred barns. When the paper crown should speak, nobody says a word. The whole barn waits in silence, and then the play goes on.`,
        council: { whisperer: ["They'll play it in secret, all over the country. You'll like that even less.", "Without him there's no play. In a week it will be forgotten.", "Everybody knew his words by now. Nobody even had to say them."] } },
    },
  },
  foe: {
    title: 'They are still waiting for you', by: 'whisperer', scene: 'council',
    text: (S, c) => `You swore to win back ${town(c)} from the enemy. You haven't come. Now a letter has been smuggled out of the town, sewn into the hem of a skirt. "Since your promise we have left the back gate open for you every night," it says. "One of us always sits there and waits.\n"Last week they caught the one on watch, and killed him. Now somebody else sits there. Please tell us if we should go on."`,
    a: {
      own: { label: 'Tell them to stop waiting', hint: 'You won\'t come soon. It would be the truth.', effects: [{ commons: -5 }, { honor: 5 }], hidden: [{ flag: 'told_foe' }],
        outcome: `"Lock the gate," you write. The woman who will carry the letter can't read. She wants to know what it says, in case she has to swallow it. You tell her. She's silent for a long time. Then she asks you to send somebody else.`,
        council: { warden: ["It will save lives, {grace}. And it will break their hearts.", "They'll be relieved. Nobody likes to sit at a gate all night.", "That gate was all that they had left. They would have gone on sitting there."] } },
      again: { label: 'Tell them to go on', hint: 'One day you may need that gate. They would risk their lives for it.', effects: [{ commons: 2, why: 'They read your letter aloud in every cellar of the town.' }, { honor: -7 }], hidden: [{ flag: 'told_foe' }],
        outcome: `"Keep it open," you write. "We are coming." You mean it while you write it. Before the year is over they have caught the second man, and the third. Each time the gate was open. Each time you hadn't come.`,
        council: { marshal: ["That gate is worth a lot, if we go there. If we don't, it will cost lives.", "They'll manage. They know that town better than any guard.", "By now the guards knew exactly which gate they had to watch."] } },
      quiet: { label: 'Burn the letter', hint: 'Only you and {whisperer} have read it. They would get no answer.', effects: [{ honor: -5 }, { dread: 2 }], hidden: [{ flag: 'told_foe' }],
        outcome: `You throw it into the fire. A month later there's another letter, and then a third, and each is shorter than the last. Then a skirt arrives with nothing in the hem at all. {whisperer}, your spy, has opened the whole seam to make sure.`,
        council: { whisperer: ["They'll go on writing for a while. Then it will stop, and you will know why.", "They'll understand that silence means no, and lock the gate.", "They thought that their letters were getting lost. So they wrote again."] } },
    },
  },
  core: {
    title: 'Your promise, cut in stone', scene: 'market',
    text: (S, c) => `You swore to win back ${where(c)}. At first everybody asked you when. Now nobody asks any more. Instead there's a stone inside the gate. It says ${town(c)}, and under that stand the words that you swore, and the date. The people who fled from there paid for it with pennies.\nThe mason has left some space at the bottom, for what you did about it. Every day people stop and look at that space.`,
    a: {
      own: { label: 'Cut the last line yourself', hint: 'You would write that you could not do it.', effects: [{ commons: -5 }, { honor: 6 }], hidden: [{ flag: 'told_core' }],
        outcome: `You go down there with a chisel, and the mason shows you how to hold it. It takes you all morning to cut three words: I COULD NOT. A crowd is watching, and nobody says anything. When you've finished, an old man wipes the dust off the letters.`,
        council: { warden: ["They'll respect it, {grace}. It will still hurt them to read it.", "They'll be so moved that they'll forgive you everything.", "It was honest. But it also told them that they would never go home."] } },
      again: { label: 'Swear it again, with a new date', hint: 'The mason could change the date on the stone.', effects: [{ commons: -2 }, { honor: -7 }], hidden: [{ flag: 'told_core' }],
        outcome: `The mason does it so well that no stranger could see it. But the people who paid for that stone can see it. The next morning a row of pennies is lying on top of it. They've begun to collect for another stone.`,
        council: { chancellor: ["They paid for that stone. They'll see what has been changed.", "A new date, and a new hope. They'll be glad of it.", "They knew the old date by heart. It was the day when they had believed you."] } },
      quiet: { label: 'Have the stone taken away', hint: 'At night, on a cart. Every foreign visitor stops to read it.', effects: [{ dread: 5 }, { commons: -8 }, { honor: -4 }], hidden: [{ flag: 'told_core' }],
        outcome: `Your men sink it in the river after dark. In the morning there's a square of bare earth where it stood, and people walk around it. A year later grass has grown over the place. They still walk around it.`,
        council: { whisperer: ["They'll know who took it. And they'll remember where it stood.", "What nobody can see will be forgotten in a month.", "They had read it every day for a year. They didn't need the stone any more."] } },
    },
  },
});

// ---------------------------------------------------------------------------------------- the bill
const mine = how => (S, c) => !!c.p && owns(S, c.p) && CORE.indexOf(c.p) < 0 && RUIN.indexOf(c.p) < 0 && (!S.prov[c.p].how || S.prov[c.p].how === how);
const bySort = (S, c) => sortOf(c.p);
// who kept house and land there when you spared the place (their own scenes are in data/places.js)
const SPARED = { crownmarch: 'the horse-master', goldmead: 'the richest farmer', redwater: 'the mayor', candlemarch: 'the prioress', pilgrimsway: 'the richest innkeeper', thornwood: 'the head forester', stagholt: 'the keeper of the hall', elderglade: 'the eldest of the village' };
const spared = c => SPARED[c.p] || 'the landlord', lord = c => ({ highdelve: 'the old master of the mines', dawnspire: 'its old governor' }[c.p] || 'its old lord');
faced({
  id: 'town_spared', kind: 'chain', fired: 'engine', once: false, cooldown: 0, scene: 'council', when: mine('spare'),
  options: [{ id: 'hard', advocate: 'marshal' }, { id: 'deal', advocate: 'whisperer' }, { id: 'let', advocate: 'chancellor' }],
}, bySort, {
  quay: {
    title: 'Two sets of books', by: 'chancellor', scene: 'harbour',
    text: (S, c) => `When you took ${where(c)}, you let its seven richest families keep their houses. Now your clerk there has sent you two pages. In your book, sixty ships have paid harbour tax this season. In the families' own book, it's two hundred and twelve. They keep the rest.\nYour clerk is twenty-three, and he lives in the house of one of them. He asks you to be quick, because he thinks that they know.`,
    a: {
      hard: { label: 'Arrest all seven families', hint: 'At the same hour. Your clerk is still in that house.', effects: [{ gold: 35, scale: true }, { lords: -7, why: 'Rich families all over the country have heard of it, and count their own books.' }, { dread: 3 }, { unrest: 8, p: 'ctx' }],
        outcome: `Your soldiers come at breakfast. They find the money, and a false copy of your seal, and then your clerk. He's under the floor, dead, with his pens. Somebody had nailed the boards down again neatly, and put the rug back.`,
        council: { marshal: ["We'll get the money. I don't know if we'll be in time for the boy.", "Seven doors at the same hour. Nobody will have time to hurt him.", "They had noticed the missing pages two days before."] } },
      deal: { label: 'Demand half of the money', hint: 'They go on stealing, and you get your share.', line: 'A thief who shares with you is easier to watch than a thief who hides, {grace}.', effects: [{ gold: 25, scale: true }, { lords: 4, why: 'You have shown that one can do business with you.' }, { honor: -6 }], hidden: [{ unrest: 5, p: 'ctx' }],
        outcome: `They agree at once. Every season a plain wooden box arrives with your half in it. To make up for it, they raise the harbour tax for everybody else. Your clerk is given a post far away from the sea. He hadn't asked for one.`,
        council: { chancellor: ["They'll pay gladly. In the end some fisherman will pay for it.", "They'll be ashamed of themselves, and from now on they'll be honest.", "It cost them nothing. They took it from the small boats in the harbour."] } },
      let: { label: 'Get your clerk out first', hint: 'He would be safe. The families would keep the money.', line: 'He is twenty-three, {grace}, and he did exactly what we asked of him. Let\'s get him home first.', effects: [{ honor: 5 }, { gold: -15, scale: true }, { loyalty: 5, seat: 'chancellor' }],
        outcome: `He comes home under a load of hay. The families send his clothes after him, neatly folded, with a friendly letter. They hope that he'll soon feel better. They've sent it all to his mother's house. He had never told them where she lives.`,
        council: { whisperer: ["He'll live. And they'll find some polite way to threaten him.", "They don't suspect him at all. He could have stayed there for years.", "They had known it ever since the first page was missing."] } },
    },
  },
  land: {
    title: 'The man who held the lantern', by: 'petitioner', name: 'A farmer\'s wife', scene: 'hall',
    text: (S, c) => `When your army came to ${where(c)}, a farmer showed it the way, at night, with a lantern. After your victory you let ${spared(c)} keep all the land. Now the farmer has been thrown off his field because he helped you, with thirty families who had helped him.\n"We thought that you had won," his wife says to you. "It's my land," says ${spared(c)}. "You signed the paper yourself."`,
    a: {
      hard: { label: 'Give the land to the families', hint: 'You would have to tear up a paper that you signed.', effects: [{ lords: -9 }, { commons: 7 }, { unrest: -8, p: 'ctx' }],
        line: 'They do all the work on that land, and he owns it. I know whom I\'d rather have beside me.',
        outcome: `You give it to them in writing. That season three great lords can't send you the soldiers whom they had promised, and each has a good excuse. The thirty families plough their new land together. One of them always stands at the edge and watches the road.`,
        council: { chancellor: ["The people will cheer. Every lord will ask himself what his own papers are still worth.", "The lords will understand it. It's only one landowner, and an enemy at that.", "Every lord owns his land because of a paper that somebody once signed."] } },
      deal: { label: 'Find them land somewhere else', hint: 'You own some fields beside a marsh. You would pay for the houses.', effects: [{ gold: -25, scale: true }, { commons: 2 }, { lords: 3, why: 'Nobody has lost any land, and you have paid for it yourself.' }],
        outcome: `They all thank you. The farmer goes ahead to look at the new fields. He comes back and tells his wife that they're fine. He tells her three times. She grew up on a farm. She can see the wet clay on his trousers, up to the knee.`,
        council: { whisperer: ["Everybody will say thank you. Nobody will be happy with those fields.", "They'll be overjoyed. Land is land.", "The water stands in those fields for half of the year. Nobody had told them."] } },
      let: { label: 'Keep to what you signed', hint: 'If this paper is worth nothing, no paper is.', effects: [{ lords: 7, why: 'Every lord in the country owns his land because of such a paper.' }, { commons: -8 }, { unrest: 7, p: 'ctx' }],
        outcome: `The thirty families walk out past your guards in a long line. The farmer goes last. He has brought his lantern. In your gateway he holds it up, so that the others can see the step. Then he blows it out.`,
        council: { chancellor: ["The lords will trust your word. Nobody will ever hold up a lantern for us again.", "People will accept it. The law is the same for everybody.", "The law had thrown out everyone who had helped you, and nobody who had fought you."] } },
    },
  },
  hold: {
    title: 'A light in the middle of the night', scene: 'window',
    text: (S, c) => `When you took ${where(c)}, you let ${lord(c)} live, and keep his house. Tonight you're his guest. At midnight you see a light on the hill: three long flashes and a short one. Across the border another light answers.\nSomebody here is sending messages to your enemies. Now you understand why he asked you twice at supper if you wouldn't like a warmer room, at the back.`,
    a: {
      hard: { label: 'Arrest him tonight', hint: 'He has two grown sons. You haven\'t seen them all evening.', effects: [{ dread: 6 }, { lords: -7, why: 'Each of them wonders who will be taken out of his bed next.' }, { unrest: 9, p: 'ctx' }],
        outcome: `He comes down in his nightshirt between two guards. "I gave you supper," he says. "You gave me my house." He seems to think that this makes you even. The old man dies in your cells within the year. Nobody has found his sons.`,
        council: { marshal: ["We'll have him. But we won't have his sons, and they'll make trouble in the hills.", "Without him it's all over. His sons are too soft to do anything.", "There was a warm lamp on the hill, and two beds in that house that nobody had slept in."] } },
      deal: { label: 'Learn to read the signals', hint: 'He doesn\'t have to know that you were awake.', effects: [{ loyalty: 6, seat: 'whisperer' }, { dread: 3, why: 'Your enemies are afraid of soldiers whom you don\'t have.' }, { honor: -2 }],
        outcome: `{whisperer}, your spy, needs one week. The light tells your enemies how many soldiers you have, and where they sleep. It still shines every night, three long and one short. The old man thinks that nobody knows. But now the numbers come from you.`,
        council: { whisperer: ["Give me some time, and they'll believe whatever you want them to believe.", "It will take years. A light on a hill can mean anything.", "It was only a list of numbers: how many soldiers, and in which house."] } },
      let: { label: 'Make him a better offer', hint: 'A bag of gold "for the roof". He would know what it\'s for.', effects: [{ lords: 5, why: 'He has told his friends that you can be talked to.' }, { gold: -20, scale: true }, { unrest: -5, p: 'ctx' }],
        outcome: `In the morning you give him the gold. He goes pale. Then he thanks you and holds your horse. You ride down the hill with a stiff back and count the trees where an archer could stand. That night the hill stays dark.`,
        council: { chancellor: ["He'll take it. Somebody who can be bought once can be bought twice.", "He's a proud old man. He'll throw it at your feet.", "The roof leaks, and he has two sons who cost money."] } },
    },
  },
});

faced({
  id: 'town_held', kind: 'chain', fired: 'engine', once: false, cooldown: 0, scene: 'hall', when: mine('occupy'),
  options: [{ id: 'hard', advocate: 'marshal' }, { id: 'deal', advocate: 'warden' }, { id: 'let', advocate: 'chancellor' }],
}, bySort, {
  quay: {
    title: 'They sold the guardhouse', by: 'chancellor', scene: 'market',
    text: (S, c) => `Your soldiers have guarded ${where(c)}, since you took it. An inspector has listed what they've sold this year: a hundred spears, two gates, the roof of the guardhouse, and then the guardhouse. They rent out the cells by the week. And every shopkeeper pays them two silver a month, to be left alone.\nTheir captain has signed the list at the bottom. He thought that it was about his pay.`,
    a: {
      hard: { label: 'Hang the captain', hint: 'On market day, in front of the shopkeepers.', effects: [{ dread: 5 }, { honor: 3 }, { unrest: -8, p: 'ctx' }, { loyalty: -3, seat: 'marshal' }],
        outcome: `The shopkeepers close early to watch. When it's over, one of them walks up to the new captain and presses two silver into his hand. The new captain has a wife, and a small house. He stands there and looks at the money.`,
        council: { marshal: ["The town will be calmer for it. But somebody will try to buy the next captain too.", "It will put an end to it. No captain will ever take a penny there again.", "The shopkeepers had paid for so long that they thought it was a tax."] } },
      deal: { label: 'Replace the whole company', hint: 'Every soldier there goes home. You pay for new ones.', line: 'One bad captain can\'t sell a whole guardhouse, child. They all carried a piece of the roof.', effects: [{ gold: -30, scale: true }, { unrest: -10, p: 'ctx' }, { commons: 3 }],
        outcome: `The new company marches in while the old one marches out, fatter, with three wagons full of luggage. The shopkeepers stand in their doors and cheer. But your inspector hears what the soldiers say to each other in passing. They're telling the new men which shops pay on time.`,
        council: { chancellor: ["The town will be glad. But I'd send the inspector again next year.", "New men, and a clean start. That will be the end of it.", "The old company had told the new one everything that it needed to know."] } },
      let: { label: 'Take a share of the money', hint: 'The shopkeepers pay it every month anyway.', effects: [{ gold: 30, scale: true }, { honor: -8 }, { unrest: 10, p: 'ctx' }],
        outcome: `Now they pay three silver instead of two. They've nailed boards over their windows, and sell only after dark, to people whom they know. One of them refused to pay. In the harbour master's book it says that he drowned.`,
        council: { chancellor: ["It will bring in good money, until one of them can't pay any more.", "They're used to paying. They won't even notice.", "The captain had added your share to the price."] } },
    },
  },
  land: {
    title: 'Your own captain says no', by: 'herald', name: 'A letter from your captain', scene: 'farm',
    text: (S, c) => `Your soldiers have held ${where(c)}, since you took it. Now your tax collectors want even the seed that the people there need for sowing. Your own captain has answered for them.\n"I read them the order," he writes. "We have talked about it, and we won't do it. Without the seed they will starve, and so will we. There are eighty of us soldiers. I know what this letter may cost me."`,
    a: {
      hard: { label: 'Send soldiers to arrest him', hint: 'He has refused an order. Eighty men and a whole town stand behind him.', effects: [{ dread: 7 }, { honor: -6 }, { manpower: -2 }, { unrest: 12, p: 'ctx' }],
        outcome: `You win, after a month. The farmers had fought beside his soldiers. Now your officers want to bury the two apart, and they can't. In the end the farmers had been wearing uniforms, and the soldiers had been wearing farmers' coats.`,
        council: { marshal: ["We'll win. It will cost us good men on both sides.", "Eighty men won't fight their own army. They'll open the gate in a day.", "They weren't fighting for their captain. They were fighting for next year's bread."] } },
      deal: { label: 'Let them keep the seed', hint: 'Other towns have captains too, and they will hear of it.', effects: [{ grain: -14, scale: true, why: 'You had already counted their seed as yours.' }, { unrest: -14, p: 'ctx' }, { commons: 5 }, { lords: -5 }], line: 'You can\'t sow anything in the spring if you have eaten the seed, child.',
        outcome: (S, c) => `The captain writes to thank you. This time the village mayor has signed beside him. All his other letters had ended with "for the crown". This one ends with "for ${town(c)}". Your lords want to know who gives the orders in this country now.`,
        council: { chancellor: ["They'll have a harvest. Your lords will ask who gives the orders here.", "In a month every captain in the country will be writing us such letters.", "The other captains ate better than their farmers. They saw no reason to write."] } },
      let: { label: 'Call him home, alone', hint: 'He will know why. He may not come.', line: 'Then we\'d have the seed, {grace}, and nobody else would have to be hurt for it.', effects: [{ honor: 2 }, { loyalty: 4, seat: 'marshal' }, { unrest: 5, p: 'ctx' }, { grain: 8, scale: true }],
        outcome: `He comes, and lays his sword on your table. He has a wife there now, and a row of beans. You send him to a fort at the other end of the country. On Friday the seed arrives, all of it. There's no letter with it.`,
        council: { marshal: ["He'll come. Without him the town will give in, and it will hate us for it.", "He won't come. He thinks that we'd hang him.", "He had expected to hang. He came because the others would have paid for it."] } },
    },
  },
  hold: {
    title: 'Twelve dead at the supper table', by: 'marshal', scene: 'inn',
    text: (S, c) => `You conquered ${where(c)}, and left soldiers there. On Sunday twelve of them sat down to supper. In the morning they were still sitting there. Somebody had poisoned the beer. The cook has disappeared, and so has the girl who poured it.\nYour captain is sure that the whole town knows where those two are. But nobody says a word. So he has built a gallows in the square, and asks how many people he should hang.`,
    a: {
      hard: { label: 'Hang twelve of the townspeople', hint: 'They would draw straws for it, unless they give you the cook.', effects: [{ dread: 9 }, { honor: -9 }, { commons: -4 }, { unrest: 8, p: 'ctx' }],
        outcome: `They don't tell you where he is. The whole town draws straws, and it's over in an hour. A man of seventy begs to take his son's place, and isn't allowed to. That evening the cook walks in. He had been hiding two valleys away, and had only just heard.`,
        council: { marshal: ["They won't talk. Then we'll have to do it, and they'll hate us for a hundred years.", "They'll give us the cook before the first straw is drawn.", "They didn't know where he was any more. He had run further than they thought."] } },
      deal: { label: 'Bring your soldiers home', hint: 'The town would be yours only in name.', effects: [{ manpower: 1 }, { unrest: -14, p: 'ctx' }, { lords: -6 }, { dread: -4 }], line: 'They poisoned twelve boys, child. Ask yourself who had taught that town to hate so much.',
        outcome: `They march out on a wet morning, with the twelve on a wagon. People stand at their doors and watch. One woman steps out and lays her hand on the wagon as it goes by. Your lords say that anybody can drive you out now, with a bag of poison.`,
        council: { chancellor: ["It will be quiet there. Your lords will say that you ran away.", "They'll see that you mean well. Next year they'll welcome your soldiers.", "They hadn't asked for better soldiers. They had asked for none."] } },
      let: { label: 'Offer money for the cook', hint: 'Enough to buy a farm. It\'s a poor town.', effects: [{ gold: -25, scale: true, why: 'Your captain has paid informers, and they knew nothing.' }, { unrest: 4, p: 'ctx' }], line: 'Somebody over there is poor enough to talk, {grace}. It\'s cheaper than a gallows.',
        outcome: `You offer fifty gold, and then a hundred. After a month your notice is still hanging there. Somebody has written names under it in chalk, but not the cook's. They're the people who died on the day when you took the town.`,
        council: { whisperer: ["Nobody will take it, poor as they are.", "Somebody always takes the money. Give it a week.", "Whoever took it would have had to go on living there."] } },
    },
  },
});

faced({
  id: 'town_sacked', kind: 'chain', fired: 'engine', once: false, cooldown: 0, scene: 'ashes', when: mine('sack'),
  options: [{ id: 'hard', advocate: 'marshal' }, { id: 'deal', advocate: 'warden' }, { id: 'let', advocate: 'chancellor' }],
}, bySort, {
  quay: {
    title: 'A sergeant wants to be punished', by: 'petitioner', name: 'A sergeant of your army', scene: 'hall',
    text: (S, c) => `When you took ${where(c)}, you let your soldiers rob it and burn it. This sergeant was one of them. He can't sleep now. He has tried drink, and prayer, and getting married.\n"I want to be put on trial," he says. He has written down all that he did there, on two pages. "There must be a law against it. I've been to three judges. They told me to go home and rest."`,
    a: {
      hard: { label: 'Give him money and a cottage', hint: 'He only did what he was ordered to do.', effects: [{ gold: -15, scale: true }, { honor: -4 }, { loyalty: 5, seat: 'marshal' }],
        outcome: `He takes the paper and thanks you, because he was brought up to be polite. In the morning they find him dead in the stable, by his own hand. He had moved the horses to the other end first, so that they wouldn't be frightened.`,
        council: { marshal: ["The army will be glad that you look after your men. I don't think it will help him.", "A cottage, a garden, some quiet. That will put him right.", "He hadn't asked for rest. You were the fourth person who sent him home to get some."] } },
      deal: { label: 'Read what he has written', hint: 'All of it, while he stands in front of you.', line: 'Three judges have sent him home, child. He doesn\'t want a judge. He wants somebody to read it.', effects: [{ honor: 4 }, { dread: -3 }],
        outcome: `You had ordered all of it yourself, except for one thing, halfway down the second page. That was his own idea. He's watching you when you get to it. You read on to the end, and give him back the pages. "That's the one," he says.` },
      let: { label: 'Put him on trial', hint: 'Eight hundred soldiers were in that town with him.', effects: [{ honor: 7 }, { commons: 4 }, { loyalty: -8, seat: 'marshal' }, { manpower: -2 }],
        outcome: `He answers every question slowly, so that the clerk can write it down. He gets ten years, and thanks the judge. People in the street say that it was time. By the end of the week thirty more soldiers are standing outside the court, each with a piece of paper.`,
        council: { chancellor: ["It will be a fair trial. I'm only afraid of how many will come after him.", "One man, one trial, and everybody will be satisfied.", "That sergeant wasn't the only one of the eight hundred who couldn't sleep."] } },
    },
  },
  land: {
    title: 'They pay their tax to the penny', by: 'petitioner', name: 'Your tax collector', scene: 'ashes',
    text: (S, c) => `Your soldiers burned ${where(c)}, when you took it. Now no other place in the country pays its tax so well, on the right day, to the last penny. The money was lying on a table in the road.\nYour tax collector had to count it there. People stood in their burned doorways and watched him. He said good morning at every house. Nobody answered. He begs you not to send him there again.`,
    a: {
      hard: { label: 'Take the money', hint: 'It\'s a tax, and they have paid it.', effects: [{ gold: 20, scale: true, sure: true }, { dread: 4 }, { unrest: 6, p: 'ctx' }],
        outcome: `The next time it's right to the penny as well. Your collectors draw straws, and the loser has to go. One of them stuffs wool into his ears. It isn't because of any noise, he says. He can't bear to hear his own footsteps.`,
        council: { marshal: ["They'll go on paying. But that isn't peace, {grace}. I'd keep an eye on that town.", "They've learned their lesson. It will be the quietest town in the country.", "It was quiet, because nobody there would talk to you. They talked to each other."] } },
      deal: { label: 'Go there yourself', hint: 'With two guards, and without a speech.', effects: [{ honor: 6 }, { unrest: -6, p: 'ctx' }, { dread: -3 }],
        outcome: `They stand in their doorways again. There's a chair beside the table in the road, and you sit on it until it gets dark. Nobody speaks to you. At sunset a girl brings out a jug of water, puts it where you can reach it, and goes back inside.`,
        council: { warden: ["They won't forgive you, {grace}. But they'll remember that you came.", "They'll throw stones at you. After that it will be better.", "They had no anger left to throw at anybody."] } },
      let: { label: 'Send the money back', hint: 'They could rebuild some houses with it.', effects: [{ gold: -20, scale: true }, { commons: 4 }, { honor: 3 }],
        outcome: `You send a letter with it. On the next tax day the table is standing in the road again, with the new tax on it. Beside it lie your bag and your letter. Nobody has opened either of them. In other towns people say that at least you tried.`,
        council: { chancellor: ["Other towns will think well of you for it. That one won't take anything from you.", "They'll be grateful. Money heals most things.", "What they had lost there couldn't be sent back in a bag."] } },
    },
  },
  hold: {
    title: 'The girl with the kitchen knife', scene: 'wall',
    text: (S, c) => `Your soldiers burned ${where(c)}, when you took it. A girl of ten, whose whole family died there, has walked here all alone. Since yesterday she has been standing at your gate. She asks your guards, politely, which of the people who go in and out is you.\nThey've taken a kitchen knife away from her. She has asked if she can have it back.`,
    a: {
      hard: { label: 'Send her away', hint: 'With bread, on a cart that is going south.', line: 'She has walked all this way with a knife, {grace}. I don\'t want her inside these walls tonight.', effects: [{ dread: 4 }, { honor: -6 }, { commons: -4, why: 'The whole street had seen her at the gate. She was ten.' }],
        outcome: `The carter says that she jumped off at the first hill. You change the guard at your bedroom door, and a month later you change it again. Then you have bars put on your window. You tell the blacksmith that it's because of the birds.`,
        council: { whisperer: ["She'll come back. Not soon. But she's ten, and she has time.", "She'll forget it. Somebody will take her in, and she'll grow up.", "She had walked for weeks to find you. Now she knew the way."] } },
      deal: { label: 'Tell her who you are', hint: 'You would sit down with her on the step. The guards keep the knife.', line: 'She has come a long way to look at you, child. So let her look.', effects: [{ honor: 7 }, { commons: 3, why: 'The guards told everybody that you had sat down on the step with her.' }],
        outcome: `You sit down on the step, and tell her that it's you. She had thought that you would be older. She tells you about her family, all five of them, and what each was doing when the soldiers came in. When she has finished, she asks if she may go.` },
      let: { label: 'Give her work in your kitchen', hint: 'She would be warm and fed. She would also be close to you.', line: 'She has nobody left, {grace}, and that is our doing. We can at least feed her.', effects: [{ commons: 4, why: 'People like it that you didn\'t send her away.' }, { honor: 2 }], hidden: [{ flag: 'girl_in_kitchen' }],
        outcome: `She works hard, and Cook is fond of her. Every morning she brings you your breakfast, and she never spills a drop. She puts it down in front of you, folds her hands, and waits until you've begun to eat.`,
        council: { whisperer: ["She'll work well, and everybody will like her. I'd still let somebody taste your food.", "She'll be thankful. In a year she'll have forgotten why she came.", "She had learned to smile at everybody. She still watched you eat every morning."] } },
    },
  },
});

// ---------------------------------------------------------------------------------------- growing
// A large sum, all at once. If the money has gone since the card came, what is left does for a beginning, so that nobody is stuck.
const spend = n => [{ gold: -n, if: S => !S.res || S.res.gold >= n }, { gold: -10, if: S => !!S.res && S.res.gold < n && S.res.gold >= 10 }];
const fortOf = S => (S.prov && S.prov.cinderfell && S.prov.cinderfell.fort) || 0;
const wallsFull = S => (fortOf(S) >= 3 ? 'Your walls can\'t be made any stronger.' : null);
const count = S => IDS.concat('cinderfell').filter(p => owns(S, p)).length;
decision({
  id: 'seat_grown', kind: 'story', aside: true, order: 60, title: 'A new town outside your walls', scene: 'market', speaker: 'none',
  trigger: S => S.t >= 8 && !!S.prov && !!S.prov.cinderfell && S.prov.cinderfell.pop >= 13,
  text: S => `Your capital has become too small. People came here for work and found no room, so they have built a second town outside the walls: three streets, a well, a blacksmith, pigs. A man is hanging his front door. You ask him what this place is called. "Home," he says.\nBut there is no wall around it. ` + (S.chose && S.chose.act_three ? `When the cold ones come down that road, this is the first thing that they will reach.` : `If an enemy ever comes down that road, this is the first thing that he will reach.`),
  options: [
    { id: 'wall', label: 'Build a wall around it', hint: 'A whole mile of it. Then nobody has to live outside.', req: wallsFull,
      effects: [{ gold: -110 }, { mat: -20 }, { fort: 1, p: 'seat', if: S => fortOf(S) < 3 }, { commons: 4 }], hidden: [],
      advocate: 'marshal', council: { marshal: ["They'll be safe, and so will we. But people will go on building outside of it.", "That settles it for good. Everybody will be inside.", "People still came here for work, and the city was full again."] },
      outcome: `The new wall goes around the well and the blacksmith, and stops at the pigs. He had to stop somewhere, says the mason. Two families and a shoemaker are left outside. Before the year is over there's a new street out there.` },
    { id: 'market', label: 'Pave the streets, build a market', hint: 'It would bring in money every season. It wouldn\'t be safer.', req: marketFull,
      effects: spend(100).concat([{ grant: 'market', p: 'seat' }, { commons: 5 }]), hidden: [],
      advocate: 'chancellor', council: { chancellor: ["They buy and sell already, in the mud. On dry streets they'll do twice as much.", "It will stand empty. People buy where they have always bought, in the old city.", "The old market had been full for years. That was why they had come out here."] },
      outcome: `Now the streets are made of stone, and wide enough for two carts. On the first market day there are more stalls than houses. People who have never lived on a real street before come out and stand in the middle of it, just to try it.` },
    { id: 'inside', label: 'Bring them all into the city', hint: 'There is space, in the gardens of your lords.',
      effects: [{ gold: -70 }, { pop: 1, p: 'seat' }, { commons: 9, why: 'You gave poor families the best gardens in the city.' }, { lords: -10 }], hidden: [],
      advocate: 'warden', advice: { warden: 'They\'re sleeping in the mud out there, child. And in here there\'s a lawn with a sundial on it.' }, council: { chancellor: ["The families will bless you. Your lords will never forget what you did to their gardens.", "Your lords never even walk in those gardens. They won't miss them.", "Every one of those gardens had been planted by somebody's grandmother."] },
      outcome: `Soon eighty new houses are standing in the gardens of your lords. One old lord had a pear tree that his grandmother planted. He asks if he may cut it down himself. He's bad at it, and he won't let anybody help him.` },
  ],
});
decision({
  id: 'eight_provinces', kind: 'story', aside: true, order: 60, title: 'A village asks who you are', scene: 'council', speaker: 'herald', speakerName: 'A letter from a village',
  trigger: S => S.t >= 4 && count(S) >= 8,
  text: `You rule so much land by now that nobody knows all of it. This letter comes from a village that isn't on your maps. They have paid their taxes, they write, and sent six sons to your army.\nNow they would like to ask, if it isn't too much trouble, who you are. They have had three rulers, and nobody ever told them. You look around the table. Nobody here has ever been there either.`,
  options: [
    { id: 'ride', label: 'Go and visit every province', hint: 'Two months on the road, with everybody who has to come along.',
      effects: spend(70).concat([{ unrest: -10, p: 'all' }, { commons: 7 }]), hidden: [],
      advocate: 'warden', council: { warden: ["It will do more than any law, {grace}. People want to see a face.", "Nobody will come out to look at you. They have cows to milk.", "Nobody had ever come to see them before. They had even painted the chair."] },
      outcome: `In the village they've put a painted chair in the road for you. You ask about the six sons, by name. You had the names from {whisperer}, your spy, and one of them is wrong. His mother says that it's near enough, and thanks you for asking.` },
    { id: 'judges', label: 'Send every province a judge', hint: 'Somebody who owes nothing to the lords there.',
      effects: [{ gold: -90 }, { honor: 6 }, { unrest: -7, p: 'all' }, { lords: -7 }], hidden: [],
      advocate: 'chancellor', council: { chancellor: ["The people will learn that there's a law. Your lords will learn that it's for them too.", "Nobody will go to them. Out there people settle things with their fists.", "They had used their fists because there had never been a judge."] },
      outcome: `They leave in the rain, each with a chest full of law books. In the first year they hear three thousand cases. A lord loses one of them, against his own farmhand. He rides for a week to ask you if there has been some mistake.` },
    { id: 'towers', label: 'Send every province a captain', hint: 'With soldiers, a stone tower, and your flag on top.',
      effects: [{ gold: -80 }, { manpower: 5 }, { dread: 7 }, { unrest: 4, p: 'all' }], hidden: [],
      advocate: 'marshal', council: { marshal: ["They'll know who you are, and so will your enemies. They won't love that tower.", "They'll feel safe, and they'll be proud of the flag.", "They had asked a friendly question. This wasn't a friendly answer."] },
      outcome: `Now the village has its answer. It's fifty feet high, and the flag on it is as big as a barn door. On windy days they can hear it in the fields. Their own six sons are in another tower, at the other end of the country.` },
  ],
});
decision({
  id: 'full_treasury', kind: 'story', aside: true, order: 60, title: 'Too much gold for the floor', scene: 'crypt', speaker: 'chancellor',
  trigger: S => S.t >= 10 && !!S.res && S.res.gold >= 350 && !S.hungry,
  text: `Last night the floor of your treasury broke, because there was too much gold on it. Nobody was hurt. But it fell through into the old crypt below, and now your gold is lying all over the tombs of the dead kings. {chancellor}, your chancellor, holds the lantern while you climb down.\nYour father never saw so much in one place. Down here the gold does nothing for anybody. And by Friday everyone will know that it's here.`,
  options: [
    { id: 'wall', label: 'Build walls that will last', hint: 'Here and on your border. Work for six hundred masons.', req: wallsFull,
      effects: [{ gold: -240 }, { fort: 1, p: 'seat', if: S => fortOf(S) < 3 }, { fort: 1, p: 'border' }, { commons: 4 }], hidden: [{ grey: -6 }],
      advocate: 'marshal', council: { marshal: ["Those walls will outlive all of us. And six hundred families will eat well.", "People will grumble. You can't eat a wall.", "Somebody has to build a wall. Six hundred families were paid for it every week."] },
      outcome: `You lay the first stone yourself. Later the masons take it up again and lay it properly. Six hundred of them are paid every Saturday, and their children get fat. When the wall is finished, you can drive a cart along the top of it.` },
    { id: 'widows', label: 'Pay the widows of your wars', hint: 'Every one of them, for life. So far they got one small purse each.',
      effects: spend(220).concat([{ commons: 14 }, { honor: 8 }]), hidden: [],
      advocate: 'warden', council: { warden: ["More will come than you think, {grace}. And nobody will ever forget that you did it.", "It's too late for that. They'll take the money, and hate you as before.", "They hadn't waited for the money alone. They had waited for somebody to remember."] },
      outcome: `They have to come and sign for it. The line goes out through the gate and around the city wall, and it takes three days. You had given the orders for most of their husbands. You had never seen all of the widows at once.` },
    { id: 'army', label: 'Hire soldiers for good', hint: 'They would have to be paid every month, for ever.',
      effects: [{ gold: -230 }, { manpower: 6 }, { unit: 'menatarms', n: 2, xp: 1 }, { dread: 5 }, { lords: 3, why: 'Your lords sleep better behind somebody else\'s soldiers.' }], hidden: [],
      advocate: 'whisperer', council: { whisperer: ["Everybody will hear about the gold, and then about the army. They'll think twice.", "Soldiers like that run to whoever pays more. In a month half of them will be gone.", "Nobody could pay more than you. They had seen the hole in the floor."] },
      outcome: `They come from everywhere, because your money is real. They're good soldiers, and they have no home to go back to. {marshal}, your marshal, is delighted with them. {chancellor} has only one question: what will they do in the first month when you can't pay?` },
  ],
});

wall({ who: 'The girl from the kitchens', when: S => !!flag(S, 'girl_in_kitchen'), text: 'The girl who once came to you with a kitchen knife has brought your supper up here. She waits until you eat.' });
wall({ who: 'The ones you went back for', when: S => !!flag(S, 'kept_back'), text: 'The town that you swore to win back, and did, has sent you two hundred people. They have brought their own spears.' });
