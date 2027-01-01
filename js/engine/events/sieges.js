// Before the walls, and leaving. SPOILERS in tone, none in fact.
//
//   siege_day    raised once a season for as long as a siege of yours lasts, with ctx { p, army } (war/season.js).
//                Six faces, one after another, and none of them twice; a reign begins with a different one by its seed.
//   town_given   raised by towns.js when you give a province up and bring its people south, with ctx { p, people, to }.
//   taken_alive  raised after a battle you won, when somebody with a name fell into your hands, with ctx { h, p, who, lead } (war/fight.js):
//                lead is true for the head of a house. Each of the five great ones has a face, the first time. Flag taken_<house> counts,
//                and taken_<house>_heir for whoever leads it afterwards: it is only "again" for the same person.
//                A captain who is kept leaves flag kept_<house>_<i> (war/armies.js), and leads nobody until there is peace.
//
// The custom effect { do: 'siege', n } is the siege clock: -1 a season sooner, 1 a season later, 'open' the gate stands open.
// { inc: 'siege_days' } and { inc: 'given_up' } count the days and the towns. When every face has been told, no card comes any more.
// Told again on the closing pages (data/epilogue_more.js): beacon_left, seed_stored, inn_letter, keys_hung, keys_truth, danced_twice.
import { tell } from '../core.js';
import { decision } from '../events.js';
import { flag, status } from '../data/storylib.js';
import { HOUSES } from '../data/ids.js';
import { HOUSE, standsIn } from '../data/houses.js';
import { WAR_NUM } from '../data/war.js';
import { theName } from '../data/places.js';
import { faced } from './places.js';

// what you are besieging, for somebody who has never heard the name: "Highdelve, which belongs to the Stonekin,"
const goal = (S, c) => { const o = S.prov && S.prov[c.p] && S.prov[c.p].owner; return town(c) + (HOUSE[o] && HOUSE[o].name !== town(c) ? ', which belongs to ' + HOUSE[o].name : '') + ','; };
const at = (list, n) => list[((n % list.length) + list.length) % list.length];
const here = 'ctx', town = c => theName(c.p);
// what the council expects of an answer stands with the face, like everything else: { seat: [right, wrong, why] }
const guesses = (pick, faces) => id => (S, c) => { const f = faces[(c || {}).face] || faces[pick(S, c || {})], g = f && f.a[id].council; return (typeof g === 'function' ? g(S, c) : g) || null; };

// ---------------------------------------------------------------------------------------- outside somebody's walls
const DAYS = {
  ditch: {
    title: 'Three hundred people in the ditch', by: 'marshal',
    text: (S, c) => `Your army is besieging ${goal(S, c)} and nobody can get in or out. Yesterday the town pushed out three hundred people who can't fight: old people, and women with babies. Your soldiers won't let them through either. So now they are sitting in the ditch, between the town wall and your camp.\nThe town has done it to save bread. "If we feed them, we're feeding the town," says {marshal}, your marshal.`,
    a: {
      soft: { label: 'Let them through and feed them', hint: 'They will live. It is exactly what the town is hoping for.', line: "They are old people and babies, child. I don't care whose bread it saves.",
        effects: [{ grain: -14, scale: true }, { honor: 8 }, { do: 'siege', n: 1 }],
        outcome: `By evening all three hundred have had a bowl of soup, and they are on their way to safety. On the wall one man begins to clap, all alone, until somebody pulls him down. "That's three hundred loaves a day that they don't have to bake," says {marshal}.`,
        council: { marshal: ["The town will hold out longer. Every mouth that we feed is a mouth less for them.", "Their soldiers will be so grateful that they'll open the gate for us.", "Grateful soldiers still have a commander. And now he had three hundred fewer people to feed."] } },
      hard: { label: 'Leave them in the ditch', hint: 'Nobody gives them food. The soldiers on the wall are their sons.',
        effects: [{ honor: -12 }, { dread: 8 }, { commons: -6, why: 'Your own soldiers have to watch it, and they write home about it.' }, { do: 'siege', n: -1 }],
        outcome: `On the third night a soldier climbs down the wall on a rope, with a loaf in his shirt, and your archers shoot him. After that there is one every night. The people in the ditch are dying, and so are the men who guard the wall.`,
        council: { marshal: ["Their sons will climb down with bread, and our archers will be waiting.", "The town will be ashamed of itself, and it will take them back in tomorrow.", "The commander wasn't ashamed. Only their sons were."] } },
      third: { label: 'Send them back, each with a loaf', hint: 'The town has to open the gate for the bread. Everybody there is hungry.',
        effects: [{ grain: -16, scale: true }, { honor: -3 }, { unrest: 10, p: here }, { do: 'siege', n: -1 }],
        outcome: `The gate opens for the bread and shuts behind it. But three hundred loaves are nothing for a town of thousands. In the night neighbours kill each other for them in the market place. By morning the commander has put twice as many guards around his own house.`,
        council: { chancellor: ["A little bread in a hungry town is worse than none. They will fight over it.", "They'll share it and bless your name, and it will make them stronger.", "There were thousands of them, and three hundred loaves. There was nothing to share."] } },
    },
  },
  market: {
    title: 'Your soldiers trade with the enemy', by: 'marshal', scene: 'camp',
    text: (S, c) => `Your army is besieging ${goal(S, c).replace(/,$/, '')}. {marshal}, your marshal, has found out why it is so quiet on Friday nights. Your soldiers and theirs meet in the ditch and hold a market. Yours bring bread, and theirs bring wine. A man whom both sides trust holds the scales.\nIt has been going on for weeks, and it helps the town to hold out. But while the market lasts, they leave a side gate open.`,
    a: {
      soft: { label: 'Let them have their market', hint: 'Some of your bread goes into the town. Nobody dies on Fridays.', line: "They sell each other onions, child. It's the only good thing in this whole war.",
        effects: [{ honor: 5 }, { unrest: -12, p: here }, { do: 'siege', n: 1 }],
        outcome: `On Friday you go down yourself, in a borrowed coat, and buy an onion that you don't need. "They say that the {ruler} over there isn't as bad as people think," says the woman who sells it to you. "But they say that about ours too."`,
        council: { whisperer: ["They won't hate us so much when this is over. But it won't be over soon.", "Men who drink together don't fight. They will open the big gate for us before long.", "They liked the market. Why should they open the gate and put an end to it?"] } },
      hard: { label: 'Attack through the side gate', hint: 'Twenty men with knives, on Friday, in the middle of the market.',
        effects: [{ honor: -14 }, { dread: 6 }, { loyalty: -5, seat: 'marshal', why: 'He has to lead an army that is ashamed of itself.' }, { do: 'siege', n: 'open' }],
        outcome: `The man with the scales dies first. It is over in a few minutes, and the gate is yours. The next day the rest of your army walks past the twenty who did it. Nobody will sit down to eat with them.`,
        council: { marshal: ["It will work. But our own men won't thank us for it. They have friends down there.", "The whole army will be proud of it. Every man wants to go home.", "Half of your army had traded in that ditch. They knew those people by name."] } },
      third: { label: 'Forbid the market', hint: 'No more bread for the town, and no more wine for your men.', line: "That's our bread, {grace}. We carry it here for fifty miles, and then they eat it.",
        effects: [{ loyalty: 3, seat: 'marshal', why: 'He had wanted to put an end to it for weeks.' }, { commons: -3, why: 'Your soldiers had liked their Fridays.' }, { do: 'siege', n: -1 }],
        outcome: `The order is read out on Thursday. On Friday your archers are standing along the ditch. But some of the people from the town haven't heard of it, and they come down as always, with their wine. One of them holds up his empty hand. Your archers shoot.`,
        council: { marshal: ["Without our bread they'll have to give up sooner. My men will sulk.", "They will only meet somewhere else, and we'll never find out where.", "There is only one ditch, and since Friday nobody goes down there any more."] } },
    },
  },
  chapel: {
    title: 'Children are sleeping above it', by: 'petitioner', name: 'The master of your miners', scene: 'mine',
    text: (S, c) => `Your army is besieging ${goal(S, c).replace(/,$/, '')}. Your miners have dug a tunnel under the town wall. If they burn the wooden props, the wall will fall. But they went the wrong way, and the tunnel ends under a chapel.\n"It would still bring the wall down," says the master of the miners. He rubs his neck. They can hear singing down there, he says. The town's children sleep in that chapel, safe from your stones.`,
    a: {
      soft: { label: 'Warn the town', hint: 'They will save the children. Then they will find your tunnel.', line: "There are children singing down there, child. What is there to think about?",
        effects: [{ honor: 8 }, { manpower: -1 }, { loyalty: -6, seat: 'marshal', why: 'His men dug that tunnel for weeks, and you gave it away.' }, { do: 'siege', n: -1, why: 'A town gives up sooner to somebody who does that.' }],
        outcome: `A boy with a white shirt on a stick shouts it up to the gate. That night the children are taken out. Then the town floods the tunnel, and two of your miners drown. The commander sends you one word: "Thanks." Inside, people begin to talk of giving up.`,
        council: { whisperer: ["We will lose the tunnel. But they won't fight to the last man against somebody like that.", "They'll think that it's a trick, and they'll leave the children where they are.", "You had told them where your own tunnel was. Nobody gives that away for a trick."] } },
      hard: { label: 'Burn the props now', hint: 'The wall will fall. So will the chapel, with everybody in it.',
        effects: [{ honor: -18 }, { dread: 14 }, { commons: -8, why: 'Everybody at home has heard what stood above the tunnel.' }, { do: 'siege', n: 'open' }],
        outcome: `The chapel and the wall go down together. There is a gap now that six carts could drive through. Your soldiers have waited for it for weeks. They stand in front of it and look at the stones. It is an hour before the first of them goes in.`,
        council: { marshal: ["The wall will come down. I don't know if my men will want to go through it.", "They will storm in before the dust has settled. They've waited long enough.", "The miners had told everybody in the camp about the singing."] } },
      third: { label: 'Dig on, past the chapel', hint: 'Another month underground, and a lot more wood.',
        effects: [{ mat: -10, scale: true }, { honor: 4 }, { do: 'siege', n: 1 }],
        outcome: `Your miners dig on, bent double in the dark. To find their way they listen for the chapel, and keep it on their left. After a month most of them know the children's evening song. Some of them sing it on the way back to the camp.`,
        council: { chancellor: ["It will cost us wood, and it will cost us weeks.", "They know the ground now. It's only a matter of days.", "They had to dig a wide circle around the chapel, and prop up every foot of it."] } },
    },
  },
  stream: {
    title: 'The water is killing your army', by: 'petitioner', name: 'The camp doctor', scene: 'camp',
    text: (S, c) => `Your army is besieging ${goal(S, c)} and more soldiers have died of sickness than of arrows. The camp doctor has drawn a map, with a cross for every man. All the crosses lie along the stream from which you drink.\nYou would have to move the camp to the other side of the hill. Then the road into the town would be open for a day. They have cattle waiting, says {marshal}, your marshal.`,
    a: {
      soft: { label: 'Move the camp', hint: 'Your men will have clean water. The road will be open for a day.', line: "Your own men are dying there, child. Get them away from that water.",
        effects: [{ honor: 3 }, { do: 'siege', n: 1 }],
        outcome: `Sixty cattle run into the town, and everybody there stands on the wall and cheers. You can hear it on your hill. But that week the doctor draws only two new crosses on his map. The week before, there were thirty-one.`,
        council: { marshal: ["They'll get their cattle in, and we'll be here longer. But we'll be alive.", "They won't notice anything until the evening. By then the road will be closed again.", "Their herdsmen had been watching the road day and night, for weeks."] } },
      hard: { label: 'Throw the dead over the wall', hint: 'Your machines can throw that far. Then the town will be sick too.', line: "I hate it. But it would be over in two weeks, and we'd stop burying our own men.",
        effects: [{ honor: -16 }, { dread: 10 }, { pop: -1, p: here }, { loseMen: 0.05, why: 'Your own men are still drinking from the stream.' }, { do: 'siege', n: -1 }],
        outcome: (S, c) => `Your machines need two nights for it, and you don't watch. Within a week fires are burning in the graveyard of ${town(c)}, day and night. On the tenth day the commander climbs the wall, with a cloth over his mouth. He only looks at you.`,
        council: { warden: ["They will catch it, child, in every house. The healthy ones first, and then the children.", "It will only disgust them, child. Nobody has ever caught a fever from the dead.", "Some of the dead had fallen into the wells, and the whole town drank from them."] } },
      third: { label: 'Stay and boil the water', hint: 'The road stays closed. There isn\'t much firewood left.', line: "We have spent a fortune on keeping that road closed, {grace}. One day open, and it was all for nothing.",
        effects: [{ loseMen: 0.12 }],
        outcome: `Your men boil what they can. There is never enough wood for all of it. In the mornings {marshal} used to call every soldier by his name. It took too long, because so many didn't answer. Now they only raise their hands, and somebody counts.`,
        council: { marshal: ["We'll keep the road closed. And we'll go on burying men every morning.", "Boiled water is safe. In a week the sick will be back on their feet.", "You need a forest to boil water for an army. The men were thirsty, and they drank from the stream."] } },
    },
  },
  wedding: {
    title: 'A wedding during the siege', by: 'petitioner', name: 'A letter tied to an arrow', scene: 'wall',
    text: (S, c) => `Your army is besieging ${goal(S, c).replace(/,$/, '')}. This morning an arrow came over the wall with a letter tied to it. It is from a saddle maker. His daughter is getting married on Saturday, beside the tower that your machines are shooting at.\nHe asks you not to shoot on that day. He would wait for the end of the war, he writes, but the goose isn't getting any fatter. He has enclosed an invitation for you.`,
    a: {
      soft: { label: 'Don\'t shoot on Saturday', hint: 'A quiet day for them, and one for your own soldiers.', line: "It's one Saturday, child. The wall will still be there on Sunday.",
        effects: [{ honor: 5 }, { commons: 3, why: 'Your soldiers write home about the wedding.' }, { unrest: -10, p: here }],
        outcome: `On Saturday people on both sides of the wall throw their caps in the air. On Sunday the bridegroom is back on the tower with his spear. He has a headache, and he waves to your men. They wave back. Then they load the machines again.`,
        council: { liora: ["It will be a good day for everybody. They'll remember who gave it to them.", "They'll use the day to repair the tower, and we'll have to start all over again.", "The whole town was dancing. Nobody lifted a single stone."],
          marshal: ["Nothing will change, except that they'll hate us a little less.", "My men will get soft. On Sunday they won't want to shoot any more.", "They had waved to the bridegroom, and then they had loaded the machines. They knew their work."] } },
      hard: { label: 'Shoot on Saturday', hint: 'Everybody will be in one place, and the guards will be drunk.',
        effects: [{ honor: -12 }, { dread: 10 }, { do: 'siege', n: -1 }],
        outcome: `The third stone hits the chapel. A man walks out of the gate, in his good coat, with a flower in it, and nobody has the heart to stop him. He comes to your camp. "I wrote you a letter," says the saddle maker. "Which one of you can't read?"`,
        council: { marshal: ["It will break their courage. We won't be proud of it.", "It will make them so angry that they'll hold out until next year.", "Half of the town had been in that chapel. The other half only wanted it to be over."] } },
      third: { label: 'Go to the wedding', hint: 'You need a present. You could see how much food they still have.', line: "A present for a bride costs less than another month of war, {grace}.",
        effects: [{ gold: -15, scale: true }, { honor: 4 }, { lords: -6, why: 'You danced with the enemy while your lords were sleeping in tents.' }, { do: 'siege', n: -1 }], hidden: [{ flag: 'danced_twice' }],
        outcome: `They put you beside the bride's grandmother, because nobody else dares to sit there. You dance with her twice. She tells you how much flour is left, and who is hiding it. "I'm eighty-four," she says. "I'd like this to be over while I can still chew."`,
        council: { whisperer: ["You'll come back with more than a piece of goose. People talk at weddings.", "They will take you prisoner before the soup is cold.", "The saddle maker had invited you. Nobody in that town would have touched a guest."] } },
    },
  },
  lantern: {
    title: 'A man who would sell his town', by: 'petitioner', name: 'A man from inside the walls', scene: 'wall',
    text: (S, c) => `Your army is besieging ${goal(S, c).replace(/,$/, '')}. Last night a man came down the wall in a basket. On Thursday, at three in the morning, he would open the east gate for you. A light in the third window would show you that it's done.\nThe captain of that gate is his wife's brother, and even lets him hold the lantern. For this the man wants two things: the captain's house, and the captain hanged.`,
    a: {
      soft: { label: 'Warn the captain of the gate', hint: 'You give the gate away. He should know who holds his lantern.', line: "He would hang his wife's brother for a house, child. Don't shake that man's hand.",
        effects: [{ honor: 9 }, { unrest: -14, p: here }, { loyalty: -6, seat: 'marshal', why: 'He could have had that gate on Thursday.' }, { do: 'siege', n: -1, why: 'The captain has begun to talk to you.' }],
        outcome: `You keep the man in a tent and send a letter over the wall. For two days there is no answer. Then the captain writes back. "You could have had us for the price of a house," he says. "What would you offer us if we stopped fighting?"`,
        council: { whisperer: ["He won't open the gate for us. But he will tell everybody in there what you did.", "He won't believe a word of it. It's his own sister's husband.", "You had written about the third window and the lantern. Only his own family knew of that."] } },
      hard: { label: 'Accept his offer', hint: 'He gets the house, and the captain hangs. You get the gate.',
        effects: [{ honor: -8 }, { dread: 3 }, { do: 'siege', n: 'open' }],
        outcome: `At three the gate opens without a sound. He has oiled it. In the third window his wife is holding up a light and waving to him. Then she sees how many soldiers are coming in behind him, and she begins to call for her brother.`,
        council: { marshal: ["He'll open it, and nobody will have to climb a ladder. It won't be a pretty sight.", "It's a trap. There will be archers behind that gate.", "There was no trick in it. He had wanted that house for years."] } },
      third: { label: 'Accept it, and then hang him', hint: 'You get the gate, and keep the house. You would be breaking your word.', line: "He sells whoever trusts him, {grace}. One day he would sell us, too.",
        effects: [{ honor: -4 }, { dread: 8 }, { lords: 3, why: 'No lord likes a man who opens gates at night.' }, { do: 'siege', n: 'open' }],
        outcome: `He does exactly what he promised, and the captain dies at the gate. "But I opened it for you!" the man shouts under the gallows. The next day his wife comes to ask for the body. You ask her which one. Nobody had told her about her brother.`,
        council: { marshal: ["We'll have the gate, and the whole army will be glad to see him hang.", "He will smell it, and he won't come on Thursday.", "He had never thought of it. You had given him your word, and he believed you."] } },
    },
  },
};
const DAY = Object.keys(DAYS), daysTold = S => flag(S, 'siege_days') || 0, dayOf = S => at(DAY, (S.seed || 0) + daysTold(S)), dayGuess = guesses(dayOf, DAYS);
faced({
  id: 'siege_day', kind: 'chain', fired: 'engine', once: false, cooldown: 0, scene: 'field',
  setup: (S, c) => (daysTold(S) < DAY.length && S.prov[c.p] && S.prov[c.p].owner !== 'player' ? { face: dayOf(S) } : null),
  options: ['soft', 'hard', 'third'].map((id, i) => ({ id, advocate: ['warden', 'marshal', 'chancellor'][i], council: dayGuess(id), hidden: [{ inc: 'siege_days' }] })),
}, dayOf, DAYS);

// ---------------------------------------------------------------------------------------- a town given up
const GIVEN = {
  lastlight: {
    title: 'The last night at Lastlight', by: 'petitioner', name: 'The sergeant at Lastlight', scene: 'snow',
    text: `You have given up Lastlight, your fort in the north, and ordered its people south. The sergeant there has a question. For three hundred years a fire has burned on the tower every night, to show that somebody is on guard. His book of rules doesn't say how to stop it.\nShould he put it out, or leave it burning? And may the cat come along? She is on the list of his soldiers.`,
    a: {
      one: { label: 'Put the fire out', hint: 'At dusk, with all the soldiers standing around it.', effects: [{ honor: 4 }, { commons: -4, why: 'The north is dark at night now, for the first time in their lives.' }],
        outcome: `They put it out at dusk, with the cat in a basket. That night, in villages ten miles away, people wake up and go out into the street in their nightshirts. They don't know what has woken them. Then somebody looks up to the north, and it is dark.`,
        council: { whisperer: ["It will frighten people who have never even seen the fort.", "Nobody will miss it. Who looks to the north at night?", "They had never looked at it. They had only known that it was there."] } },
      two: { label: 'Leave it burning', hint: 'There is wood for two nights. Then it will go out by itself.', effects: [{ keepers: 5, why: 'The priests believe that nobody should ever put a fire out.' }, { commons: -2, why: 'People ask who is still up there.' }], hidden: [{ flag: 'beacon_left' }],
        outcome: `They pile up the wood, and go. You can see the fire from your north window that night, and the next. On the third night it should be out, but it is burning higher. Somebody is putting wood on it. You count your soldiers twice. All of them are here.`,
        council: { marshal: [null, "It will burn for two nights, and then it will be dark up there.", "Somebody put new wood on it. None of our people had stayed behind."] } },
      three: { label: 'Go and tell the village yourself', hint: 'They have lived behind that wall for three hundred years.', effects: [{ gold: -10, scale: true }, { honor: 7 }, { commons: 4, why: 'You rode all the way up there to tell them yourself.' }],
        outcome: `They take it well. They thank you for lending them the soldiers for so long. Two hundred people come away with you, and all their hens. At the end of the street an old man asks you to wait. He goes back and shuts the gate.`,
        council: { liora: ["They'll come, if you ask them yourself. It won't be easy to watch.", "They will never leave that place. You'll have to carry them out.", "They had seen what comes out of the north. They had only been too proud to ask."] } },
    },
  },
  harrowdale: {
    title: 'They brought nothing but seed', by: 'petitioner', name: 'The old man who leads them',
    text: `You have given up Harrowdale, your farming valley, and today its people arrive at your gate. They have left even their beds behind. Their carts are full of seed for next year's fields, and they have walked beside them for three days.\n"You can sleep on a floor," says the old man who leads them. "You can't sow one." He asks you which fields they may have. You have none to spare. And all of them will need bread.`,
    a: {
      one: { label: 'Give them your deer park', hint: 'It is good land. Your lords have always hunted there.', effects: [{ commons: 9, why: 'Three days after they lost their valley, they are farmers again.' }, { lords: -6, why: 'They have nowhere to hunt now.' }],
        outcome: `By evening the deer are gone, and the first field has been ploughed. The old man walks up and down on it, and tastes the earth. "It'll do," he says. Then he goes behind a cart for a while, so that nobody sees him cry.`,
        council: { chancellor: ["They'll have it ploughed in no time. The lords won't forget their hunting, though.", "Nothing will grow there but grass and thistles. It's a park, and not a farm.", "Nobody had ever ploughed it. After a hundred years of deer it was the best soil that you had."] } },
      two: { label: 'Bake bread from it', hint: 'Bread for a while. Next year there would be nothing to sow.', effects: [{ grain: 30, scale: true }, { commons: -9, why: 'They had left everything else behind for that seed.' }],
        outcome: `It makes eleven days of bread, and it is good bread. The people from Harrowdale stand in line for it with everybody else, and don't say a word. But each of them has kept back a handful of seed. You can see them holding it in their pockets.`,
        council: { chancellor: ["We'll have bread for a week or two. They'll never forgive us for it.", "They'll be hungry as well by tomorrow, and then they'll understand.", "They were hungry already. They had walked for three days beside all that grain."] } },
      three: { label: 'Keep it until they can go home', hint: 'You promise them that you will win their valley back.', effects: [{ honor: 4 }, { commons: 3, why: 'They believe your promise.' }], hidden: [{ flag: 'seed_stored' }, { flag: 'swore_back', v: 'harrowdale' }, { flag: 'swore_harrowdale' }],
        outcome: `The sacks go up to the dry loft above your hall, each with the name of its field on it. Once a week the seed has to be turned, or it rots. They take turns. In the evening you can hear them up there, reading out the names.`,
        council: { warden: ["They will live on that promise, child. And they'll remind you of it every week.", "By midwinter they'll have forgotten about it, child, and eaten the seed.", "Every week they went up there to turn it. Nobody can forget a thing like that."] } },
    },
  },
  coffins: {
    title: 'They have dug up their dead', by: 'petitioner', name: (S, c) => `A man from ${town(c)}`, scene: 'bridge',
    text: (S, c) => `You have given up ${town(c)}, and its people are coming south. Today the first carts have come to the bridge, and they are full of coffins. They have dug up their dead. In the north the dead get up and walk. "My son isn't going to walk," says the man on the first cart. He keeps his hand flat on the lid.\nBut old people are waiting too, who can't walk, and the last sacks of barley. There isn't room for everything.`,
    a: {
      one: { label: 'Take the old people first', hint: 'The coffins would have to stay on the bridge.', effects: [{ honor: 5 }, { commons: -4, why: 'They had to leave their dead on a bridge.' }],
        outcome: `The old people are lifted onto the carts, together with their chairs. The coffins stand on the bridge in a long row, with a candle on each of them. In the morning somebody has turned them all around, so that they face south.`,
        council: { warden: ["The old ones will live, child. The others will look back at that bridge the whole way.", "They'll see that you're right, child, and they'll leave their dead in peace.", "They lit a candle on every coffin. People don't do that for something that they have let go."] } },
      two: { label: 'Load the barley first', hint: 'The dead don\'t eat. Everybody else does.', effects: [{ grain: 22, scale: true }, { commons: -7, why: 'You left their dead on a bridge, for some sacks of grain.' }, { honor: -3 }],
        outcome: `Nobody argues. They lift the coffins down very carefully, and they lift the sacks up. The man on the first cart takes the reins. After a mile you see that he is holding his hand flat on a sack of barley.`,
        council: { chancellor: ["It will feed us for weeks. They won't thank us for it.", "They will be grateful as soon as they smell the bread.", "They would rather have gone hungry. They had dug up their dead so that they wouldn't have to leave them."] } },
      three: { label: 'Burn the dead here, together', hint: 'Tonight, in the market place. Then none of them will ever walk.', effects: [{ commons: 5, why: 'They don\'t have to be afraid for their dead any more.' }, { keepers: -7, why: 'You burned the dead without a priest, and the shrine\'s benches with them.' }],
        outcome: `They use the benches from the shrine for the fire, and stand around it all night. In the morning everybody takes a cup of ashes along. A boy asks how you know which are yours. "You don't," says the man with the dead son, and holds out his cup.`,
        council: { warden: ["It will comfort them, child. The priests will be beside themselves.", "No mother will let you burn her child in a market place.", "They were more afraid that their dead would get up and walk."] } },
    },
  },
  staying: {
    title: 'Thirty people who won\'t leave', by: 'petitioner', name: 'The old people at the inn', scene: 'inn',
    text: (S, c) => `You have given up ${town(c)}, and the last cart is ready to leave. But thirty people aren't on it. They are old, and they want to die at home. They have moved into the inn together, with the firewood of the whole street, and a ham.\nNobody will protect them there, and they know it. They only ask you for a letter. It should say that it was their own decision, and that you didn't leave them behind.`,
    a: {
      one: { label: 'Carry them out', hint: 'They would live. It takes sixty soldiers and thirty chairs.', effects: [{ gold: -8, scale: true }, { honor: 3 }, { commons: -3, why: 'Nobody likes to see old people dragged out of an inn.' }],
        outcome: `They are carried out on their chairs, and they shout words at your soldiers that your soldiers have never heard before. Somebody goes back for the ham. By the second day they have drawn up a list of who may sit next to the driver, and for how long.`,
        council: { marshal: ["They'll curse us for the whole journey. But they'll live.", "It will break their hearts. Half of them won't survive the journey.", "They were far too angry to die. And secretly they were enjoying it."] } },
      two: { label: 'Give them the letter', hint: 'You write it yourself. Then you leave without them.', effects: [{ commons: 4, why: 'They were allowed to decide for themselves.' }, { keepers: -5, why: 'The priests say that you left thirty people to the cold.' }], hidden: [{ flag: 'inn_letter' }],
        outcome: `They hang your letter over the bar. A week later a carter goes back for a wheel. There was a light at the inn, he tells you, and singing, and he knocked. Then he began to wonder who would open, and he ran. He asks you if that was right.`,
        council: { liora: ["They'll be happy there, for as long as the wood lasts.", "They will change their minds after the first cold night, and come after us.", "They had carried in the wood of a whole street. They hadn't planned to change their minds."] } },
      three: { label: 'Have supper with them', hint: 'The cart can wait for an hour. You could ask them once more.', effects: [{ gold: -12, scale: true }, { honor: 6 }, { commons: 3, why: 'Everybody on the last cart saw you go in and sit down.' }],
        outcome: `You ask them to come with you, and they ask if you would like some ham. A woman of eighty beats you at cards and wins your ring. She'll look after it, she says. Then all thirty come out to see you off. "Careful, it's icy," they call after you.`,
        council: { whisperer: ["They won't come. But they'll be very glad that you sat down with them.", "One good supper, and you will talk them all onto that cart.", "They had thought about it for a long time, and they weren't sad. They only wanted company."] } },
    },
  },
  keys: {
    title: 'Four hundred house keys', by: 'petitioner', name: 'A clerk with a heavy box', scene: 'hall',
    text: (S, c) => `You have given up ${town(c)}. Before its people left, they locked their doors and gave your clerk the keys, four hundred of them. Nobody had asked them to do it. Every key has a label. "Sticks in wet weather." "Lift and push." "Back door only, the front is my sister's."\nThey want them back when they go home. But nobody will be going home for a long time. The clerk asks what he should tell them.`,
    a: {
      one: { label: 'Hang the keys in your hall', hint: 'They can see them there. You don\'t have to say anything.', effects: [{ commons: 6, why: 'Somebody is looking after their houses, even if it is only the keys.' }, { lords: -3, why: 'They say that your hall looks like a locksmith\'s shop.' }], hidden: [{ flag: 'keys_hung' }],
        outcome: `Every key gets its own nail. When somebody opens the door, they all move a little, and it sounds like rain. People stop on their way out, find their own key, and look at it for a while. Then they go and ask for work.`,
        council: { whisperer: ["It will do them good to see them. The lords will turn up their noses.", "It will only make them homesick. They'll soon stop coming to your hall.", "They were homesick in any case. In your hall they could see that nobody had thrown their key away."] } },
      two: { label: 'Tell them the truth', hint: 'They won\'t be going home soon, and perhaps never.', effects: [{ honor: 8 }, { commons: -4, why: 'They had hoped to be home again in a few weeks.' }], hidden: [{ flag: 'keys_truth' }],
        outcome: `You tell them, and it goes very quiet. Then a woman comes up to the table and asks for her key. She knows that she won't need it, she says. But she has carried it in her apron for thirty years, and the apron doesn't hang straight without it.`,
        council: { liora: ["It will hurt them. But they'll know that you don't lie to them.", "They'll shout at you, and nobody will believe anything that you say any more.", "Most of them had guessed it. They had locked their doors all the same."] } },
      three: { label: 'Melt the keys down', hint: 'Iron is iron. Your army needs spears.', effects: [{ mat: 14, scale: true }, { commons: -7, why: 'You melted the last thing that they had from home.' }],
        outcome: `It makes sixty spears, and very good ones. Your smith can't throw the labels away. He has nailed one of them over the door of his forge, where everybody can read it: "Lift and push." His door sticks as well.`,
        council: { marshal: ["We'll get good spears out of it. Those people will never forgive us.", "They'll be proud to hear that their keys are fighting for them.", "Nobody had asked them. They found out when they read a label over the smith's door."] } },
    },
  },
};
const PLAIN = ['coffins', 'staying', 'keys'], townsTold = S => flag(S, 'given_up') || 0, givenOf = (S, c) => (GIVEN[c.p] ? c.p : at(PLAIN, (S.seed || 0) + townsTold(S))), givenGuess = guesses(givenOf, GIVEN);
faced({
  id: 'town_given', kind: 'chain', fired: 'engine', once: false, cooldown: 0, urgent: true, scene: 'village',
  setup: (S, c) => (GIVEN[c.p] || townsTold(S) < PLAIN.length ? { face: givenOf(S, c) } : null),
  options: ['one', 'two', 'three'].map(id => ({ id, council: givenGuess(id), hidden: [{ inc: 'given_up', if: (S, c) => !GIVEN[c.p] }] })),
}, givenOf, GIVEN);

// ---------------------------------------------------------------------------------------- somebody of theirs, in your hands
// Money now, or a name for decency, or the end of it: selling and sending home leave the war as it is, and say so.
const cap = t => (t || '').charAt(0).toUpperCase() + (t || '').slice(1);
const goesOn = one => (S, c) => one + (status(S, c.h) === 'war' ? ' The war goes on.' : '');
const FREE = 'You ask for nothing in return.';
const owes = S => !!(S.debt && S.debt.owed >= 200);
const nest = S => !!(S.prov && S.prov.drakespire && S.prov.drakespire.owner === 'dravane');
const HEADS = {
  varkald: {
    title: 'The Baron is your prisoner', scene: 'camp',
    text: `You have won the battle, and you have caught Baron Ulric of Varkald himself, the neighbour who makes your people pay for every road. His horse fell on him, and then it ran home without him. Your soldiers bring him into the camp on a cart full of turnips.\nThey lean him against a wheel. "Well?" he asks. "How much am I worth?" You can see that he is hoping for a very large sum.`,
    a: {
      sell: { label: 'Ask his wife for a ransom', hint: goesOn('She has the keys to his money.'), effects: [{ gold: 120, scale: true, sure: true }],
        outcome: `The gold is there on Friday, with a receipt for you to sign, and a list from his wife of everything that he isn't allowed to eat. When the Baron hears how much she has paid, he limps through the whole camp and tells everybody.`,
        council: { chancellor: ["She'll pay in full, and quickly. And then we'll have to fight him again.", "She will bargain for months. A woman with his money doesn't need him.", "She had sent the gold before she had finished reading your letter. She wanted him back."] } },
      home: { label: 'Let him go home for nothing', hint: goesOn('You don\'t ask for a ransom.'), effects: [{ honor: 8 }, { rel: 12, house: 'ctx' }],
        outcome: `The Baron turns pale. "For nothing?" he says. Nobody has ever let him through for nothing, and he doesn't know what to do with his hands. At your last guard post he gives the soldier a penny. "For using the road," he says. Then he waits for his receipt.`,
        council: { whisperer: ["He won't know what to make of it. He will think better of you than before.", "He'll laugh at us all the way home, and tell everybody that you're soft.", "He has always taken money from everybody. Nobody had ever given him something for nothing."] } },
      sign: { label: 'Make him sign a peace', hint: 'He gets no supper before he has signed.', effects: [{ peace: 'ctx' }],
        outcome: `He holds out until somebody carries a roast goose past him. Then he signs in three places, and once more on the tablecloth, to be sure. "I would have held out longer," says Baron Ulric with his mouth full, "if it had been a worse goose."`,
        council: { marshal: ["He'll sign. He has lost, he is hungry, and he isn't a fool.", "He will never sign. He'd rather starve in front of us, out of pride.", "He is proud. But he had had nothing since breakfast, and it was a very good goose."] } },
    },
  },
  dravane: {
    title: 'The dragon on the barn roof', scene: 'drake',
    text: `You have won the battle, and you have caught Queen Seraphine of Dravane, the only ruler who has a dragon. She was fighting on foot, with a broken lance. Your soldiers have locked her in a barn.\nAt dusk her dragon, Nightjar, lands on the roof and looks in at the door. That is all he does. Nobody in the camp goes to bed. "He'll wait for me," the Queen calls through the boards. "But he isn't good at it."`,
    a: {
      sell: { label: 'Ask for a ransom', hint: goesOn('Her kingdom can pay a lot.'), effects: [{ gold: 150, scale: true, sure: true }],
        outcome: `Her treasurer brings the gold himself. He counts it out under the edge of the roof, and doesn't look up. There is something extra for the barn. "What's wrong with the barn?" asks {marshal}, your marshal. Then the Queen leaves, and the dragon goes with her. So does the roof.`,
        council: { chancellor: ["They will pay at once. Nobody wants that dragon to lose its patience.", "They'll let us wait. There are lords at her court who would like her chair.", "Somebody would have had to explain the delay to the dragon."] } },
      home: { label: 'Open the barn door', hint: goesOn(FREE), effects: [{ honor: 8 }, { rel: 14, house: 'ctx' }],
        outcome: `She stops in the doorway and looks at you for a long time. "I wouldn't have let you go," says Seraphine. Then she says one word to the roof. The dragon's shadow passes over your whole camp, and behind it you can hear your soldiers breathe again.`,
        council: { marshal: ["She will remember it. And we'll all sleep, once that thing is off the roof.", "She'll be back tonight, on the dragon, and this camp will burn.", "She could have had the camp burned at any time that evening. She hadn't done it."] } },
      sign: { label: 'Ask her for peace', hint: 'In writing, tonight. The dragon is still up there.', effects: [{ peace: 'ctx' }],
        outcome: `She reads the treaty twice and puts in a comma. "At home they'll say that somebody forced me," says Seraphine, and signs it. Behind her a board falls down from above, with some straw on it. "I'll tell them that it was the roof."`,
        council: { marshal: ["She'll sign it. She has lost, and she knows it.", "She won't sign anything, with a dragon sitting up there on her side.", "A dragon can burn a camp. It can't win back a battle that is already lost."] } },
    },
  },
  sarn: {
    title: 'He is nursing your wounded', scene: 'camp',
    text: `You have won the battle against the holy city of Sarn. All evening your soldiers look for the Luminary, the holy man who rules there. They find him behind your own lines, kneeling in the straw. He had walked over to take care of your wounded, because they were closer.\n"One moment," he says, without turning around, and finishes a bandage. He is your prisoner now. But the wounded men won't let anybody take him away.`,
    a: {
      sell: { label: 'Ask Sarn for a ransom', hint: goesOn('His people would give anything for him.'), effects: [{ gold: 130, scale: true, sure: true }, { keepers: -6, why: 'You let poor people pay for a holy man.' }],
        outcome: `In forty villages people pass a plate around for him. Nearly all of it is pennies, and it takes {chancellor}, who looks after your money, two days to count them. The Luminary helps. He knows who gave which penny, or so he says.`,
        council: { chancellor: ["We'll get our money. The poor will pay it, and the priests won't let us forget that.", "The temple is rich. It will pay out of one of its golden cups.", "The temple didn't pay. It passed a plate around in forty villages."] } },
      home: { label: 'Walk him back yourself', hint: goesOn(FREE), effects: [{ honor: 8 }, { keepers: 6, why: 'You gave them back their holy man, and carried the lantern for him.' }, { rel: 12, house: 'ctx' }],
        outcome: `You walk him across the battlefield with a lantern, and he takes your arm where the ground is bad. "You must be so tired," he says when you get there. He says it to everybody. That night you sleep for eleven hours.`,
        council: { whisperer: ["His people will love you for it, and so will your own priests.", "He will tell them that Heaven opened his prison. Nobody will thank you.", "Hundreds of his soldiers had seen the lantern, and who was carrying it."] } },
      sign: { label: 'Offer him freedom for peace', hint: 'He only has to sign. He is still busy.', effects: [{ peace: 'ctx' }],
        outcome: `The Luminary signs it on the lid of a box, and hardly looks at it. Then he goes back into the straw. Eleven more of your men are waiting for him. It would be a pity, he says, if they died of a war that is already over.`,
        council: { warden: ["He will sign it, child. He wants to get back to the wounded.", "He'll want to pray over it first, child, and that can take him a week.", "There were eleven men who couldn't wait a week."] } },
    },
  },
  merrow: {
    title: 'She has worked out her own price', scene: 'camp',
    text: S => `You have won the battle, and you have caught Lady Ysolde of Merrow, who owns the bank. Your soldiers found her in her carriage behind the lines, doing her accounts. She hasn't stopped since.\n"I have worked out what I'm worth," she says. She turns the book around, so that you can read it. It is a very fair price. ` + (owes(S) ? `"As you see, I have taken it off your debt," she says. "Then nobody has to carry the gold."` : `"I have taken something off for my age," says Lady Ysolde.`),
    a: {
      sell: { label: 'Accept her price', hint: (S, c) => goesOn(owes(S) ? 'It comes off your debt.' : 'She pays in gold.')(S, c), effects: [{ debt: -200, if: owes, sure: true }, { gold: 150, scale: true, if: S => !owes(S), sure: true }],
        outcome: `She has written the receipt already, and she lends you her pen to sign it. You shake hands. She gets into the carriage and pulls down the blind. Then the blind goes up again. She would like to have her pen back.`,
        council: { chancellor: ["It will be correct to the last penny. She would never cheat over her own price.", "There's a trick in it somewhere. We'll find it when it's too late.", "It was her own price. She would have been insulted to be cheaper."] } },
      home: { label: 'Let her drive home for nothing', hint: goesOn('You don\'t ask for anything.'), effects: [{ honor: 8 }, { rel: 12, house: 'ctx' }],
        outcome: `Her window comes down. "What do you want for it?" asks Lady Ysolde. You want nothing, you tell her. The window goes up, and comes down again. "But what do you want?" She is still looking back at you when her carriage gets to the bridge.`,
        council: { chancellor: ["It will worry her more than any price. She'll be careful with us for a while.", "She will think that we can't count, and she'll treat us that way from now on.", "She can work with any price. She had never met anybody who didn't have one."] } },
      sign: { label: 'Let her write a peace treaty', hint: 'Nobody in the land writes better contracts.', effects: [{ peace: 'ctx' }],
        outcome: `It is a beautiful treaty, in two copies. {chancellor}, who looks after your money, reads it all night with a candle and a magnifying glass, and searches for the trap. There isn't one. "I was in a hurry," says Lady Ysolde, when you mention it. "Please don't tell anybody."`,
        council: { chancellor: ["She'll write a fair one. Every day in this camp costs her a fortune.", "There will be a trap in it. Nobody will find it until the day she needs it.", "Nobody was running her bank. She didn't take the time to hide anything in it."] } },
    },
  },
  hollin: {
    title: 'The lord in the oak tree', scene: 'forest',
    text: `You have won the battle, and your soldiers have found Thane Rowan of Hollin, the lord of the forest people. He had been sitting in an oak all day, to see how the battle went. They asked him to come down, and he came down.\nNow he is standing in front of you and picking the bark off his sleeves. You wait for him to say something. You wait for a long time. "Good tree," says Thane Rowan.`,
    a: {
      sell: { label: 'Ask his people for a ransom', hint: goesOn('They have little gold, and a lot of wood.'), effects: [{ mat: 60, scale: true, sure: true }, { gold: 60, scale: true, sure: true }],
        outcome: `They send forty carts, and every log on them is oak. On the last one sits a boy, who has learned his message by heart. "They want to know if that's enough," he says. "And I'm supposed to say that there's more."`,
        council: { chancellor: ["They'll send what we ask for, and they won't say a word about it.", "They'll leave him here. Nobody has ever heard them say that they liked him.", "Nobody has ever heard them say anything. They had cut down forty carts of oak for him."] } },
      home: { label: 'Let him go back to his forest', hint: goesOn(FREE), effects: [{ honor: 8 }, { rel: 14, house: 'ctx' }],
        outcome: `He looks at the trees, and then at you. He pulls a knife out of his boot, which nobody had found, and puts it into your hand. Then he goes. After nine steps you can't see him any more. It is a very good knife.`,
        council: { whisperer: ["He'll thank you, in his own way. It won't be with words.", "He will just walk off, and we'll never know if he cared.", "He gave you his own knife. Among the forest people that is a long speech."] } },
      sign: { label: 'Ask him for his word on peace', hint: 'He doesn\'t give it often. He has never broken it.', effects: [{ peace: 'ctx' }],
        outcome: `He thinks about it. "Peace," says Thane Rowan. {chancellor}, who looks after your money, asks if he would also write that down. He thinks about that for so long that somebody has to refill the lamp. "Peace," says Thane Rowan, louder.`,
        council: { marshal: ["If he says it, it will hold. We won't get it on paper.", "He'll say nothing at all. He has been saying nothing since he came down.", "He only says what he means. This time he meant it, so he said it twice."] } },
    },
  },
};
// The others, and whoever speaks for a house by now
const HEAD = {
  title: 'You have caught the enemy leader', scene: 'camp',
  text: (S, c) => `You have won the battle, and your soldiers have caught ${c.who}, who leads {h}. Your prisoner is sitting on a drum outside your tent, with a blanket and some supper. Everybody in the camp has found a reason to walk past.\n"So that's that," says ${c.who}. In the dark, beyond your guards, some of the enemy's people are sitting around a small fire. They want to see what you will do.`,
  a: {
    sell: { label: 'Ask for a ransom', hint: goesOn('Their people would have to collect the money.'), effects: [{ gold: 110, scale: true, sure: true }],
      outcome: (S, c) => `The money comes in three bags. Two of them are the savings of ordinary people, and there is a list of their names. ${cap(c.who)} asks you for the list, folds it up small, and rides home with it, not very fast.`,
      council: { chancellor: ["They'll find the money, if they have to empty their own pockets for it.", "They won't pay. They'll simply choose somebody else.", "People had given their savings. Nobody does that for somebody whom they can replace."] } },
    home: { label: 'Let your prisoner go home', hint: goesOn(FREE), effects: [{ honor: 8 }, { rel: 12, house: 'ctx' }],
      outcome: `You walk to the last guard post together. The people around the fire stand up, and nobody speaks. An old man takes his hat off to you. Then he remembers who you are, and he can't decide if he should put it on again.`,
      council: { whisperer: ["They'll talk about it at home, and some of them will stop hating us.", "They'll say that we were afraid to do anything else.", "They had sat by that fire because they expected a hanging."] } },
    sign: { label: 'Ask for peace, in writing', hint: 'It could be signed here and now, on the drum.', effects: [{ peace: 'ctx' }],
      outcome: (S, c) => `The treaty is signed on the drum, which makes a noise at every full stop. "I would have signed that a month ago," says ${c.who}, "if anybody had asked me."`,
      council: { marshal: ["We'll get a signature. Nobody likes to go on losing.", "We won't get a signature from that one. We'll have to go on fighting.", "Nobody had ever asked. Both sides had been waiting for the other one to do it."] } },
  },
};
const CAPTAIN = {
  title: 'You have caught an enemy captain', scene: 'camp',
  text: (S, c) => `You have won the battle, and your soldiers have caught ${c.who}, one of the captains of {h}. The prisoner gives you the sword politely, with the handle first. "What happens now?"\n{marshal}, your marshal, knows the custom. The price for a captain is fifty gold. You could also be generous, and ask for nothing. Or you could keep your prisoner here. There is a whole company out there that won't follow anybody else.`,
  a: {
    sell: { label: 'Take the fifty gold', hint: goesOn('It will be paid by Friday.'), effects: [{ gold: 50, sure: true }],
      outcome: (S, c) => `The money is there on Friday. ${cap(c.who)} has taught your guards a card game in the meantime, and rides away owing them fourpence. A week later somebody brings the fourpence.`,
      council: { chancellor: ["They'll pay on time. And we'll meet that captain again in the next battle.", "They will send half of it, and a long letter with excuses.", "Everybody pays for captains. Next time it could be one of ours."] } },
    home: { label: 'Let the captain go for nothing', hint: 'You give back the sword, and you lend a horse.', effects: [{ honor: 4 }, { rel: 6, house: 'ctx' }],
      outcome: `The captain rides away on a horse from your stable. A month later the horse comes home by itself, well brushed, with a bag of apples tied to the saddle. Over there, you hear, some people speak kindly of you now.`,
      council: { whisperer: ["They'll speak a little better of us over there. It may be worth more than fifty gold.", "They will keep the horse, and they'll laugh about us.", "It was a matter of honour over there as well. They even sent apples."] } },
    sign: { label: 'Keep the captain prisoner', hint: 'In a room above your gate, with a good lock.', effects: [{ power: -1, house: 'ctx' }, { dread: 2 }],
      outcome: (S, c) => `Within a week half of that company has gone home, and the other half has gone to look for them. ${cap(c.who)} sits at the window above your gate, hears that it squeaks, and asks your guards for some oil.`,
      council: { marshal: ["That company will fall apart. It won't follow anybody else.", "They'll choose a new captain by Monday, and nothing will have changed.", "They had meant it. Half of them went home before Monday."] } },
  },
};
const AGAIN = {
  title: 'The same prisoner as last time', scene: 'camp',
  text: (S, c) => `You have won another battle, and your soldiers have caught ${c.who}, who leads {h}. Again. Your guards don't even cross their spears any more. They only hold the tent open.\n"Is it the same tent?" asks ${c.who}. It is, and somebody has swept it. If this goes on, says {marshal}, your marshal, we'll have to put up a hook for the hat. You could take the money again. Or you could put an end to it.`,
  a: {
    sell: { label: 'Ask for a ransom again', hint: goesOn('They paid the last time, too.'), effects: [{ gold: 110, scale: true, sure: true }],
      outcome: `The money is already on the road when your letter gets there. They had sent it off on the evening before the battle, just in case.`,
      council: { chancellor: ["They'll pay again. They know the price by now.", "They can't have anything left after the last time.", "They had put the money aside before the battle. They had a feeling."] } },
    home: { label: 'Let your prisoner go again', hint: goesOn(FREE), effects: [{ honor: 6 }, { rel: 10, house: 'ctx' }],
      outcome: (S, c) => `You both know the way to the last guard post by now. "We must stop meeting like this," says ${c.who}. It isn't much of a joke. But it has been a long day, and everybody laughs until they have to sit down.`,
      council: { whisperer: ["They'll like us a little better each time. It's a slow way to make friends.", "They'll think that we are fools, and that they can't lose.", "They had lost again. They knew very well who was being kind to whom."] } },
    sign: { label: 'Make peace, in writing', hint: 'Then there won\'t be a next battle.', effects: [{ peace: 'ctx' }],
      outcome: (S, c) => `The treaty is signed standing up. "So I won't see this tent again," says ${c.who}, and has a last look around. {marshal} puts up the hook for the hat all the same.`,
      council: { marshal: ["This time we'll get a signature. Everybody is tired of it.", "We won't get one. By now it's a matter of pride.", "It is hard to be proud in the same tent twice."] } },
  },
};
const heir = (S, h) => (standsIn(S, h) ? '_heir' : '');
const headOf = (S, c) => (flag(S, 'taken_' + c.h + heir(S, c.h)) ? 'again' : HEADS[c.h] && !standsIn(S, c.h) && (c.h !== 'dravane' || nest(S)) ? c.h : 'head');
const takenOf = (S, c) => (c.lead ? headOf(S, c) : 'captain'), TAKEN = Object.assign({ head: HEAD, captain: CAPTAIN, again: AGAIN }, HEADS), takenGuess = guesses(takenOf, TAKEN);
faced({
  id: 'taken_alive', kind: 'house', fired: 'engine', urgent: true, once: false, scene: 'field', when: (S, c) => !!status(S, c.h),
  // the house has just lost its last town, and there is nobody left to make terms with
  leaves(S, c, ev) { const t = `${cap(c.who)} was your prisoner, and is free now. Friends came and paid ${WAR_NUM.ransom} gold, because the family has nothing left to pay with.`; S.res.gold += WAR_NUM.ransom; tell(ev, t, 'good', 'gold'); },
  speaker: (S, c) => c.h || 'none', speakerName: (S, c) => cap(c.who || ''),
  options: ['sell', 'home', 'sign'].map(id => ({ id, council: takenGuess(id), hidden: HOUSES.flatMap(h => ['', '_heir'].map(x => ({ inc: 'taken_' + h + x, if: (S, c) => !!c.lead && c.h === h && heir(S, h) === x })).concat(
    id === 'sign' ? HOUSE[h].captains.map((name, i) => ({ flag: 'kept_' + h + '_' + i, if: (S, c) => !c.lead && c.h === h && c.who === name && status(S, h) === 'war' })) : [])) })),
}, takenOf, TAKEN);
