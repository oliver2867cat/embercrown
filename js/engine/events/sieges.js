// Before the walls, and leaving. SPOILERS in tone, none in fact.
//
//   siege_day    raised once a season for as long as a siege of yours lasts, with ctx { p, army } (war/season.js).
//                Six faces, one after another; a reign begins with a different one by its seed.
//   town_given   raised by towns.js when you give a province up and bring its people south, with ctx { p, people, to }.
//   taken_alive  raised after a battle you won, when somebody with a name fell into your hands, with ctx { h, p, who, lead } (war/fight.js):
//                lead is true for the head of a house. Each of the five great ones has a face, the first time. Flag taken_<house> counts,
//                and taken_<house>_heir for whoever leads it afterwards: it is only "again" for the same person.
//                A captain who is kept leaves flag kept_<house>_<i> (war/armies.js), and leads nobody until there is peace.
//
// The custom effect { do: 'siege', n } is the siege clock: -1 a season sooner, 1 a season later, 'open' the gate stands open.
// { inc: 'siege_days' } and { inc: 'given_up' } count the days and the towns, so that no face comes twice running.
// Told again on the closing pages (data/epilogue_more.js): beacon_left, seed_stored, inn_letter, keys_hung, keys_truth, danced_twice.
import { tell } from '../core.js';
import { decision } from '../events.js';
import { flag, status } from '../data/storylib.js';
import { HOUSES } from '../data/ids.js';
import { HOUSE, standsIn } from '../data/houses.js';
import { WAR_NUM } from '../data/war.js';
import { faced } from './places.js';

const at = (list, n) => list[((n % list.length) + list.length) % list.length];
const here = 'ctx';

// ---------------------------------------------------------------------------------------- outside somebody's walls
const DAYS = {
  ditch: {
    title: 'Between the lines', by: 'marshal',
    text: `Yesterday {p} opened a side gate and put out everyone who can't fight. Three hundred, old people mostly, and some with babies. Then it was shut. Your pickets turned them back, as they'd been told to. Now they're sitting in the ditch between the walls and you. "If we feed them," says {marshal}, "we're feeding the town."`,
    a: {
      soft: { label: 'Feed them', hint: 'It\'s what their governor is counting on.', line: `They're people, and they're hungry, and it's you they're looking at.`,
        effects: [{ grain: -14, scale: true }, { honor: 8 }, { do: 'siege', n: 1 }],
        outcome: `They're through by evening, with a bowl each. On the wall a man begins to clap, slowly, by himself, until somebody pulls him down. "Three hundred loaves a day," says {marshal}, "that they needn't bake."` },
      hard: { label: 'Leave them where they are', hint: 'The men on the wall are their sons.', line: `Feed them, and we'll still be sitting here when the leaves turn.`,
        effects: [{ honor: -12 }, { dread: 8 }, { commons: -6 }, { do: 'siege', n: -1 }],
        outcome: `On the third night a man lets himself down from the wall on a rope, with a loaf in his shirt. Your archers have their orders. After that there's one every night. It's the quickest that {marshal} has ever seen a wall get thin.` },
      third: { label: 'A loaf each, then back', hint: 'They\'ll carry it in. Watch what happens next.', line: `A loaf each comes cheaper than a month. I've done the sum.`,
        effects: [{ grain: -16, scale: true }, { honor: -3 }, { unrest: 10, p: here }, { do: 'siege', n: -1 }],
        outcome: `The gate opens for the loaves, and shuts again behind them. There are three hundred, for a town of thousands. By morning people have been killed over bread in the market, by neighbours. The governor has doubled the guard, on his own house.` },
    },
  },
  market: {
    title: 'On Fridays there\'s a market', by: 'marshal',
    text: `{marshal} found it by falling into it. On Fridays after dark your men and theirs hold a market, in the ditch. Bread goes one way and wine the other. There's a man whom both sides trust to hold the scales. It's been going on for weeks. "Two of mine have stood godfather," says {marshal}.`,
    a: {
      soft: { label: 'Let them have their Fridays', hint: 'And go down yourself, once, in a borrowed coat.', line: `It's the one hour of the week when nobody down there is afraid.`,
        effects: [{ honor: 5 }, { unrest: -12, p: here }, { do: 'siege', n: 1 }],
        outcome: `You go on Friday, in a borrowed coat, and buy an onion you don't need. "They say the {ruler} over there isn't as bad as people make out," says the woman who sells it to you. "Mind, they say that about ours."` },
      hard: { label: 'Twenty men, with knives', hint: 'The side gate stands open till the last onion\'s sold.', line: `A gate opens on Fridays. I'd be no use to you if I didn't say so.`,
        effects: [{ honor: -14 }, { dread: 6 }, { loyalty: -5, seat: 'marshal' }, { do: 'siege', n: 'open' }],
        outcome: `The first to die is the man with the scales. After that it's quick, and the gate is yours, and it stays open. Your own men go past the twenty all next day. Nobody will sit down to eat with them.` },
      third: { label: 'Put a stop to it', hint: 'No bread over, no wine back. Say it once.', line: `That's our bread going over the wall, and what we get for it is a headache.`,
        effects: [{ loyalty: 3, seat: 'marshal' }, { commons: -3 }, { do: 'siege', n: -1 }],
        outcome: `The order's read out on Thursday. On Friday there are archers along the ditch. Some of the others haven't heard, and come down as usual, with the wine. One of them holds up his free hand, to show that it's empty.` },
    },
  },
  chapel: {
    title: 'Under the chapel', by: 'petitioner', name: 'The master miner',
    text: `The tunnel is sixty feet in. It should have come up under the east tower. It's under the chapel. "It'll do," says the master miner. "Bring that down and the wall goes with it." He rubs his neck. He ought to say that you can hear singing. They've got the children sleeping in there, out of the way of the stones.`,
    a: {
      soft: { label: 'Tell the town', hint: 'They\'ll find the tunnel. That\'s the price of it.', line: `There are children over it. Say so, and say it loudly.`,
        effects: [{ honor: 8 }, { manpower: -1 }, { loyalty: -6, seat: 'marshal' }, { do: 'siege', n: -1, why: 'A town gives up sooner to somebody who does that.' }],
        outcome: `A boy with a white shirt on a stick shouts it up at the gate. That night the children are moved, and the governor floods the tunnel, with two of yours in it. He writes you one word, "Thanks". Soon he asks about terms.` },
      hard: { label: 'Light the props', hint: 'The wall comes down. So does the chapel.', line: `It's what we dug it for. I'd ask you to be quick about deciding.`,
        effects: [{ honor: -18 }, { dread: 14 }, { commons: -8 }, { do: 'siege', n: 'open' }],
        outcome: `It goes down all at once, with a sound like a cough, and there's a gap you could drive six carts through. Your men have waited weeks for it. They stand looking at it. It's an hour before anyone can be got to go in.` },
      third: { label: 'Dig on, to the tower', hint: 'Another month underground, and more timber.', line: `Dig on. Timber costs less than some other things.`,
        effects: [{ mat: -10, scale: true }, { honor: 4 }, { do: 'siege', n: 1 }],
        outcome: `They dig on, bent double. To know where they are they listen for the chapel, and keep it on their left. By the end of the month most of them know the evening hymn. Some of them sing it, on the way back to camp.` },
    },
  },
  stream: {
    title: 'The other side of the stream', by: 'petitioner', name: 'The camp surgeon',
    text: `More of your men have died of the water than of {p}. The surgeon has made a map, with a cross for each, and the crosses all lie along the stream. The camp must move to the other side of the hill. "And the south road would be open for a day," says {marshal}. "They've cattle waiting for that."`,
    a: {
      soft: { label: 'Move the camp', hint: 'A day with the road open. They\'ll use it.', line: `Nobody ever won a war against a stream. Move.`,
        effects: [{ honor: 3 }, { do: 'siege', n: 1 }],
        outcome: `Sixty head of cattle go in at a run, and the whole town stands on the wall and cheers them. You hear it from the hill. The surgeon puts two crosses on his map that week. The week before, it was thirty-one.` },
      hard: { label: 'Send it over the wall', hint: 'What\'s in the stream, and who died of it.', line: `It's been done before, and it works. I'd as soon not watch.`,
        effects: [{ honor: -16 }, { dread: 10 }, { pop: -1, p: here }, { do: 'siege', n: -1 }],
        outcome: `It takes the machines two nights. You aren't asked to watch. Within the week there are fires in the churchyard, day and night. On the tenth the governor comes to the parapet with a cloth over his mouth. He doesn't shout. He looks at you.` },
      third: { label: 'Stay where we are', hint: 'Boil it, he says. He doesn\'t say with what wood.', line: `Moving costs nine days, and we haven't got nine days.`,
        effects: [{ loseMen: 0.12 }],
        outcome: `You stay. They boil what they can. {marshal} used to call the roll by name in the mornings. It took too long, with the gaps, and the men began to listen for them. Now it's done by a show of hands.` },
    },
  },
  wedding: {
    title: 'A day for the wedding', by: 'petitioner', name: 'A letter over the wall',
    text: `An arrow comes over with a letter tied to it. It's from a saddler. His daughter is to be married on Saturday. He knows how things stand, but the goose is getting no fatter. The chapel is beside the tower that your machines aim at. Would you mind not shooting, just for the day? He encloses an invitation.`,
    a: {
      soft: { label: 'Give them their Saturday', hint: 'One quiet day. The men would like one, too.', line: `Let them have it. They'll remember who it was that didn't shoot.`,
        effects: [{ honor: 5 }, { commons: 3 }, { unrest: -10, p: here }],
        outcome: `On Saturday there are caps in the air on both sides of the wall. On Sunday the bridegroom is back at his post on the tower, a little the worse for wear. He waves. The machines are loaded at six.` },
      hard: { label: 'Shoot on Saturday', hint: 'They\'ll all be in one place.', line: `The whole watch will be drunk by noon. I only mention it.`,
        effects: [{ honor: -12 }, { dread: 10 }, { do: 'siege', n: -1 }],
        outcome: `After the third stone a man walks out of the gate, in his good coat, with a flower in it. Nobody can bring himself to stop him. He walks the whole way across to your lines, and asks who it was that can't read.` },
      third: { label: 'Put on a clean shirt', hint: 'You\'re invited. Take a present, and count the sacks.', line: `Somebody should go. Somebody who can count.`,
        effects: [{ gold: -15, scale: true }, { honor: 4 }, { lords: -6 }, { do: 'siege', n: -1 }], hidden: [{ flag: 'danced_twice' }],
        outcome: `They sit you beside the grandmother, since nobody else would dare. You dance with her twice. She tells you how much flour there is, to the sack, and who's hiding it. "I'm eighty-four," she says. "I'd like this over while I can still chew."` },
    },
  },
  lantern: {
    title: 'A light in the third window', by: 'petitioner', name: 'A man in a basket',
    text: `He came down the wall by night, in a basket. On Thursday at three, he says, he'll open the east gate, and there'll be a light in the third window to show it's done. The captain of the gate is his wife's brother. He'd want him hanged, and he'd want the house. "He trusts me," he says. "He lets me hold the lantern."`,
    a: {
      soft: { label: 'Write to the captain', hint: 'He ought to know who\'s holding his lantern.', line: `A man who'd sell his wife's brother would sell you by the spring.`,
        effects: [{ honor: 9 }, { unrest: -14, p: here }, { loyalty: -6, seat: 'marshal' }],
        outcome: `There's no answer for two days. Then the lantern's hung out over the gate, on a long pole, so that everyone can see who isn't holding it. The captain sends you a note. "What would you give us," it says, "if we stopped?"` },
      hard: { label: 'Thursday, at three', hint: 'He gets the house. You get the gate.', line: `Thursday at three. Nobody has to go up a ladder.`,
        effects: [{ honor: -8 }, { dread: 3 }, { do: 'siege', n: 'open' }],
        outcome: `The gate opens without a sound. He's oiled it. There's a light in the third window, and a woman holding it up, and waving. It's her husband she's waving to. Then she sees who's behind him, and how many, and looks round for her brother.` },
      third: { label: 'Take it, then hang him', hint: 'A man who does it once has done it before.', line: `Take the gate, and save yourself the price of a house.`,
        effects: [{ honor: -4 }, { dread: 8 }, { lords: 3 }, { do: 'siege', n: 'open' }],
        outcome: `He does as he promised, to the minute. "But I opened it," he says on the ladder, several times, as if you might have forgotten. Next day a woman comes to ask for the body. You ask which one. She hadn't known there were two.` },
    },
  },
};
const DAY = Object.keys(DAYS), dayOf = S => at(DAY, (S.seed || 0) + (flag(S, 'siege_days') || 0));
faced({
  id: 'siege_day', kind: 'chain', fired: 'engine', once: false, cooldown: 0, scene: 'field',
  setup: (S, c) => (S.prov[c.p] && S.prov[c.p].owner !== 'player' ? { face: dayOf(S) } : null),
  options: ['soft', 'hard', 'third'].map((id, i) => ({ id, advocate: ['warden', 'marshal', 'chancellor'][i], hidden: [{ inc: 'siege_days' }] })),
}, dayOf, DAYS);

// ---------------------------------------------------------------------------------------- a town given up
const GIVEN = {
  lastlight: {
    title: 'Three hundred years', by: 'petitioner', name: 'The sergeant at Lastlight',
    text: `The sergeant at Lastlight has sent your order back, to be signed again. He's sorry to trouble you. It's only that there's no page for it. The beacon's been lit every night for three hundred years, and the book doesn't say how one stops. Is it to be put out, or left to go out? And is the cat to come? She's on the strength.`,
    a: {
      one: { label: 'Put it out properly', hint: 'At dusk, with the men drawn up.', effects: [{ honor: 4 }, { commons: -4 }],
        outcome: `It's done at dusk, with the men drawn up, and the cat in a basket. That night, in villages ten miles south, people come out into the street in their nightshirts. They can't tell what has woken them. They ask one another what's different.` },
      two: { label: 'Leave it burning', hint: 'Let whatever comes find a light on.', effects: [{ keepers: 5 }, { commons: -2 }], hidden: [{ flag: 'beacon_left' }],
        outcome: `They build it high and leave it. You can see it from the north window that night, and the next. By the third it ought to be out. It's higher. Somebody is feeding it. You count the men in the yard, twice. They're all here.` },
      three: { label: 'Tell the village yourself', hint: 'They\'ve lived behind that wall a long time.', effects: [{ gold: -10, scale: true }, { honor: 7 }, { commons: 4 }],
        outcome: `They're very good about it. They thank you for the loan of the soldiers. Two hundred people come away with you, with their hens. At the end of the street an old man asks you to wait. He goes back, and shuts the gate.` },
    },
  },
  harrowdale: {
    title: 'What they\'ve brought', by: 'petitioner', name: 'The reeve of Harrowdale',
    text: `Harrowdale comes in on the third day. They haven't brought the beds, or the clock, or the grandmother's dresser. They've brought seed. Every cart is full of it, down to the axles, and the people are walking. "You can sleep on a floor," says the reeve. "You can't sow one." He'd like to know which of your fields is theirs.`,
    a: {
      one: { label: 'Give them the deer park', hint: 'It\'s good land. Your lords hunt there, mostly.', effects: [{ commons: 9 }, { lords: -6 }],
        outcome: `They've the deer out by evening, and the first furrow cut by dark. The reeve walks it, up and down, and tastes the earth. "It'll do," he says. Then he has to go and stand behind a cart for a while.` },
      two: { label: 'It\'s needed for bread', hint: 'There are people here who are hungry now.', effects: [{ grain: 30, scale: true }, { commons: -9 }],
        outcome: `It makes eleven days of bread, and good bread, too. They queue for it with everyone else. Nobody from Harrowdale says a word. But they've each kept back a handful, and you see them with a hand in a pocket, counting.` },
      three: { label: 'Store it. We\'re going back', hint: 'You\'d have to mean it.', effects: [{ honor: 4 }, { commons: 3 }], hidden: [{ flag: 'seed_stored' }, { flag: 'swore_back', v: 'harrowdale' }, { flag: 'swore_harrowdale' }],
        outcome: `It goes up into the dry loft over your hall. Every sack has the name of its field on it. It has to be turned once a week. They do it in turns, and you can hear them up there, reading out the names.` },
    },
  },
  coffins: {
    title: 'Nearly all coffins', by: 'petitioner', name: 'The carts',
    text: `The carts from {p} have been coming in for three days. On the fourth they're nearly all coffins. They've dug them up. "You've seen what comes out of there," says the man at the front. He's got his hand flat on a lid. "I'm not having him walk." There are people behind him in chairs, who can't, and sacks of barley.`,
    a: {
      one: { label: 'The living first', hint: 'The coffins can wait at the bridge.', effects: [{ honor: 5 }, { commons: -4 }],
        outcome: `The chairs go up on the carts, with the people in them. The coffins stand along the bridge, in a row, with a candle on each. In the morning someone's turned them all round, so that they face south.` },
      two: { label: 'Load the barley', hint: 'The dead don\'t eat. Everyone else does.', effects: [{ grain: 22, scale: true }, { commons: -7 }, { honor: -3 }],
        outcome: `Nobody argues. They lift the coffins down, very carefully, and lift the sacks up. The man at the front takes the reins. After a mile or so you see that he has his hand flat on a sack.` },
      three: { label: 'Burn them here, together', hint: 'With the pews, in the market place. Tonight.', effects: [{ commons: 5 }, { keepers: -7 }],
        outcome: `It's the warmest any of them have been all year. They stand close to it. In the morning each takes a cupful away. A boy asks how you can tell whose you've got. "You can't," says the man, and holds out his cup.` },
    },
  },
  staying: {
    title: 'Thirty who are staying', by: 'petitioner', name: 'The inn at {p}',
    text: `The last cart's ready to leave {p}. There are thirty who aren't on it. None of them's young. They've all moved into the inn, with the firewood from every house in the street, a ham, and a rota. They aren't making any trouble. They'd like a letter, that's all, to say that you didn't make them.`,
    a: {
      one: { label: 'Carry them out', hint: 'Thirty chairs, sixty men, and a good deal of language.', effects: [{ gold: -8, scale: true }, { honor: 3 }, { commons: -3 }],
        outcome: `They're carried out in their chairs, and they've words for your men that your men have to ask the meaning of. Somebody brings the ham. By the second day they've a rota for who sits next to the driver.` },
      two: { label: 'Give them the letter', hint: 'In your own hand. They\'ll hang it over the bar.', effects: [{ commons: 4 }, { keepers: -5 }], hidden: [{ flag: 'inn_letter' }],
        outcome: `A carter comes through, the week after. He'd gone back for a wheel. There was a light on at the inn, he says, and singing, and he knocked. Then he thought about it, and didn't go in. He'd like to know if that was right.` },
      three: { label: 'Stay to supper', hint: 'The cart can wait an hour.', effects: [{ gold: -12, scale: true }, { honor: 6 }, { commons: 3 }],
        outcome: `There's ham. A woman of eighty beats you at cards, and takes your ring, and says that she'll look after it. They all come out to see you off. "Mind the ice," they call, the whole length of the street.` },
    },
  },
  keys: {
    title: 'Four hundred keys', by: 'petitioner', name: 'A clerk, with a crate',
    text: `The people of {p} have locked their doors, and handed in the keys. Nobody asked them to. The clerk has four hundred, each with a label: "sticks in wet weather", "lift and push", "the back, the front's my sister's". They'll want them again in spring. He'd like to know what he should tell them.`,
    a: {
      one: { label: 'Hang them in the hall', hint: 'Where you\'ll see them at every meal.', effects: [{ commons: 6 }, { lords: -3 }], hidden: [{ flag: 'keys_hung' }],
        outcome: `There's a nail for each. When the door opens they all move a little, and it sounds like rain. People stop on their way out, and find their own, and look at it. Then they go and see about work.` },
      two: { label: 'Tell them the truth', hint: 'They won\'t be going back. Not in spring.', effects: [{ honor: 8 }, { commons: -4 }], hidden: [{ flag: 'keys_truth' }],
        outcome: `You tell them. It's very quiet. Then a woman comes up to the table and asks for hers. She knows, she says. It's only that she's carried it for thirty years, and her apron won't hang straight without it.` },
      three: { label: 'Iron is iron', hint: 'Four hundred keys make a good many spearheads.', effects: [{ mat: 14, scale: true }, { commons: -7 }],
        outcome: `They make sixty spearheads, and very good ones. The smith keeps the labels. He doesn't like to throw them out, he says. He's nailed up "lift and push" over the door of the forge. That door does stick.` },
    },
  },
};
const PLAIN = ['coffins', 'staying', 'keys'], givenOf = (S, c) => (GIVEN[c.p] ? c.p : at(PLAIN, (S.seed || 0) + (flag(S, 'given_up') || 0)));
faced({
  id: 'town_given', kind: 'chain', fired: 'engine', once: false, cooldown: 0, urgent: true, scene: 'village',
  setup: (S, c) => ({ face: givenOf(S, c) }),
  options: ['one', 'two', 'three'].map(id => ({ id, hidden: [{ inc: 'given_up' }] })),
}, givenOf, GIVEN);

// ---------------------------------------------------------------------------------------- somebody of theirs, in your hands
// Money now, or a name for decency, or the end of it: selling and sending home leave the war as it is, and say so.
const cap = t => (t || '').charAt(0).toUpperCase() + (t || '').slice(1);
const goesOn = one => (S, c) => one + (status(S, c.h) === 'war' ? ' The war goes on.' : '');
const PAID = 'They\'ll pay.', FREE = 'For nothing.';
const owes = S => !!(S.debt && S.debt.owed >= 200);
const nest = S => !!(S.prov && S.prov.drakespire && S.prov.drakespire.owner === 'dravane');
const HEADS = {
  varkald: {
    title: 'What do I cost?',
    text: `Baron Ulric comes in on a turnip cart. His horse fell on him, and then went home without him. He wants it written down that it wasn't the horse's fault. "Well?" he says, when he has been propped up against a wheel. "What do I cost?" You can see that he badly wants it to be a lot.`,
    a: {
      sell: { label: 'Send for the money', hint: goesOn('His wife will pay.'), effects: [{ gold: 120, scale: true }],
        outcome: `It's there by the Friday, with a receipt for you to sign, and a list from his wife of what he's not to eat. He is told the sum. He goes all round the camp, telling people, until it's time for him to leave.` },
      home: { label: 'Send him home', hint: goesOn(FREE), effects: [{ honor: 8 }, { rel: 12, house: 'ctx' }],
        outcome: `"For nothing?" says the Baron. He looks ill. Nobody has ever let him through for nothing, and he doesn't know where to put his hands. At the last picket he gives the sentry a penny. "For the road," he says. He waits for the receipt.` },
      sign: { label: 'Peace, and then supper', hint: 'He signs before he eats.', effects: [{ peace: 'ctx' }],
        outcome: `He holds out until the goose goes by. Then he signs in three places, and once on the tablecloth, to be sure. "I'd have held out for longer," says Baron Ulric, with his mouth full, "if it had been a worse goose."` },
    },
  },
  dravane: {
    title: 'He won\'t come down', scene: 'drake',
    text: `Queen Seraphine was taken on foot, with a broken lance and no helmet. You've put her in the big barn. At dusk Nightjar settles on the roof of it, and looks in at the door. He doesn't do anything else. Nobody has gone to bed. "He'll wait for me," says Seraphine, through the planks. "I ought to tell you that he isn't good at it."`,
    a: {
      sell: { label: 'Send for the money', hint: goesOn(PAID), effects: [{ gold: 150, scale: true }],
        outcome: `Her treasurer brings it himself, and counts it out under the eaves, not looking up. He has put in something extra for the barn. "What barn?" says {marshal}. When she has gone, and Nightjar after her, you see what he meant.` },
      home: { label: 'Open the barn door', hint: goesOn(FREE), effects: [{ honor: 8 }, { rel: 14, house: 'ctx' }],
        outcome: `She stops in the doorway, and looks at you for longer than is usual. "I wouldn't have," says Seraphine. She says one word to the roof. The shadow goes over your lines, end to end, and behind it you can hear men begin to breathe.` },
      sign: { label: 'Ask her for peace', hint: 'In writing, tonight. He is still up there.', effects: [{ peace: 'ctx' }],
        outcome: `She reads it twice, and puts in a comma. "They will say at home that I was made to," says Seraphine, and signs. A plank comes down behind her, with some straw on it. "I'll tell them that it was the roof."` },
    },
  },
  sarn: {
    title: 'Behind your own lines',
    text: `They look for the Luminary of Sarn all evening. You find him behind your own lines, in the straw, with his sleeves rolled up. He had walked over to see to your wounded, since they were nearer. "One moment," he says, without turning round, and ties off a bandage. The men on either side of him won't hear of his being moved.`,
    a: {
      sell: { label: 'Send to Dawnspire', hint: goesOn(PAID), effects: [{ gold: 130, scale: true }, { keepers: -6 }],
        outcome: `They pass a plate round for him, in forty villages. It's nearly all in farthings, and it takes {chancellor} two days to count. The Luminary helps. He knows which farthing came from whom, or says that he does.` },
      home: { label: 'Walk him back yourself', hint: goesOn(FREE), effects: [{ honor: 8 }, { keepers: 6 }, { rel: 12, house: 'ctx' }],
        outcome: `You walk him across the field by lantern, and he takes your arm where the ground is bad. "You must be so tired," he says, on the other side. He says it to everyone. You sleep for eleven hours.` },
      sign: { label: 'Peace, for his freedom', hint: 'There is a pen in the straw somewhere.', effects: [{ peace: 'ctx' }],
        outcome: `"Of course," says the Luminary, and signs it on the lid of a box. Then he goes back to the straw. He has eleven more to see to. It would be a pity, he says, to die of a war that was over.` },
    },
  },
  merrow: {
    title: 'A very fair figure',
    text: S => `Lady Ysolde was taken in her carriage, behind the line, doing accounts. She hasn't stopped. "I have worked out what I'm worth," she says, and turns the book round, so that you can read it. It's a very fair figure. ` + (owes(S) ? `"You'll see that I have taken it off what you owe. It saves carrying."` : `"I've allowed for wear," says Lady Ysolde.`),
    a: {
      sell: { label: 'Take her figure', hint: (S, c) => goesOn(owes(S) ? 'It comes off your debt.' : 'In gold.')(S, c), effects: [{ debt: -200, if: owes }, { gold: 150, scale: true, if: S => !owes(S) }],
        outcome: `She has the receipt ready, and lends you her pen to sign it. You've shaken hands, and she is in the carriage with the blind down, when it comes up again. She would like the pen.` },
      home: { label: 'Shut the carriage door', hint: goesOn(FREE), effects: [{ honor: 8 }, { rel: 12, house: 'ctx' }],
        outcome: `The window comes down. "What do you want for it?" says Lady Ysolde. Nothing, you tell her. The window goes up. It comes down again. "But what do you want?" she says. She is still looking back at you when they get to the bridge.` },
      sign: { label: 'Have her draw up peace', hint: 'She has the paper with her.', effects: [{ peace: 'ctx' }],
        outcome: `It's a beautiful piece of work, in two copies. {chancellor} goes over it all night with a candle and a lens, looking for the catch. There isn't one. "I was hurried," says Lady Ysolde, when it's mentioned. "I do hope that it won't get about."` },
    },
  },
  hollin: {
    title: 'Up an oak',
    text: `Thane Rowan is taken up an oak, where he had been all day, seeing how it went. He comes down when he's asked to. He stands in front of you, and picks the bark off his sleeves, and you wait for him to say something. You wait for some time. "Good tree," says Thane Rowan.`,
    a: {
      sell: { label: 'Send to Stagholt', hint: goesOn('They\'ll pay, and most of it in timber.'), effects: [{ mat: 60, scale: true }, { gold: 60, scale: true }],
        outcome: `It comes on forty carts, and every log is oak. On the last of them there's a boy with a message, which he has been practising. "They said to ask, is that enough?" says the boy. "And to say that there's more."` },
      home: { label: 'Point him at the trees', hint: goesOn(FREE), effects: [{ honor: 8 }, { rel: 14, house: 'ctx' }],
        outcome: `He looks at the trees, and at you. Then he takes a knife out of his boot, which nobody had found, and puts it in your hand, and goes. You lose sight of him in nine steps. It's a very good knife.` },
      sign: { label: 'Ask him for his word', hint: 'On peace. He doesn\'t give it often.', effects: [{ peace: 'ctx' }],
        outcome: `"Peace," says Thane Rowan. {chancellor} asks if he'd care to put that in writing. He turns it over for so long that the lamp has to be filled. "Peace," says Thane Rowan, louder.` },
    },
  },
};
// The others, and whoever speaks for a house by now
const HEAD = {
  title: 'Outside your tent',
  text: (S, c) => `${cap(c.who)} has been given a drum to sit on, outside your tent, and a blanket, and some of what there was for supper. The whole camp has found some reason to walk past. "So that's that," says ${c.who}. Out beyond the pickets there's a small fire. It's a few of the other side. They haven't gone home.`,
  a: {
    sell: { label: 'Send for the money', hint: goesOn(PAID), effects: [{ gold: 110, scale: true }],
      outcome: (S, c) => `It comes in three bags, and two of them are other people's savings. There's a list of whose. ${cap(c.who)} asks for the list, and folds it up small, and rides away with it, not very fast.` },
    home: { label: 'Let your guest go home', hint: goesOn(FREE), effects: [{ honor: 8 }, { rel: 12, house: 'ctx' }],
      outcome: `You go as far as the pickets together. The people round the fire stand up. Nobody says anything clever. One of them, an old man, takes his hat off to you, and remembers who you are, and can't decide whether to put it on again.` },
    sign: { label: 'Peace, in writing', hint: 'It can be signed on the drum.', effects: [{ peace: 'ctx' }],
      outcome: (S, c) => `It's signed on the drum, which makes a noise at every full stop. "I'd have put my name to that a month ago," says ${c.who}, "if anybody had brought a drum."` },
  },
};
const CAPTAIN = {
  title: 'Fifty, as a rule',
  text: (S, c) => `${cap(c.who)} has been taken alive, and hands you the sword the right way round. "What happens now?" {marshal} has looked it up. It's fifty gold, as a rule. Or one can be handsome about it. "Or one can keep whoever it is," says {marshal}. "There's a company out there that won't follow anybody else."`,
  a: {
    sell: { label: 'Fifty, then', hint: goesOn('Paid by the Friday.'), effects: [{ gold: 50 }],
      outcome: (S, c) => `It's paid by the Friday. ${cap(c.who)} has been teaching your pickets a card game, and leaves owing them fourpence, and sends it.` },
    home: { label: 'Be handsome about it', hint: 'The sword, a horse, and no bill.', effects: [{ honor: 4 }, { rel: 6, house: 'ctx' }],
      outcome: `You give back the sword, and lend a horse. A month later the horse comes home by itself, brushed, with a bag of apples tied on. It took the other side most of an evening, you hear, to find something wrong with it.` },
    sign: { label: (S, c) => `Keep ${c.who || 'them'} here`, hint: 'Over the gate, with a good lock.', effects: [{ power: -1, house: 'ctx' }, { dread: 2 }],
      outcome: (S, c) => `Within the week half of that company has gone home, and the rest have gone to look for them. ${cap(c.who)} has noticed that your gate sticks, and asks for some oil.` },
  },
};
const AGAIN = {
  title: 'The same tent',
  text: (S, c) => `It's ${c.who}. Again. The guards have given up crossing their spears, and only hold the tent open. "Is it the same tent?" asks ${c.who}. It is. Somebody has swept it. If this goes on, says {marshal}, there'll have to be a hook for the hat.`,
  a: {
    sell: { label: 'Send for the money', hint: goesOn(PAID), effects: [{ gold: 110, scale: true }],
      outcome: `The money was on the road already. They had sent it off on the evening before the battle, in case.` },
    home: { label: 'The same road home', hint: goesOn(FREE), effects: [{ honor: 6 }, { rel: 10, house: 'ctx' }],
      outcome: `"We must stop meeting like this," you're told. It isn't much of a joke. But it has been a long day, and everybody in the tent laughs at it until they have to sit down.` },
    sign: { label: 'Peace, in writing', hint: 'And no more battles.', effects: [{ peace: 'ctx' }],
      outcome: (S, c) => `It's signed standing up. "So I shan't be seeing the tent again," says ${c.who}, and has a last look round it. {marshal} has the hook put up all the same.` },
  },
};
const heir = (S, h) => (standsIn(S, h) ? '_heir' : '');
const headOf = (S, c) => (flag(S, 'taken_' + c.h + heir(S, c.h)) ? 'again' : HEADS[c.h] && !standsIn(S, c.h) && (c.h !== 'dravane' || nest(S)) ? c.h : 'head');
faced({
  id: 'taken_alive', kind: 'house', fired: 'engine', urgent: true, once: false, scene: 'field', when: (S, c) => !!status(S, c.h),
  // the house has just lost its last town, and there is nobody left to make terms with
  leaves(S, c, ev) { const t = `${cap(c.who)} was bought free by friends, for ${WAR_NUM.ransom} gold. There is no house left to ask.`; S.res.gold += WAR_NUM.ransom; tell(ev, t, 'good', 'gold'); },
  speaker: (S, c) => c.h || 'none', speakerName: (S, c) => cap(c.who || ''),
  options: [
    { id: 'sell', advice: { chancellor: 'That\'s a season\'s wages, sitting down.' } },
    { id: 'home', advice: { warden: 'Somebody has to go first, child. It\'s generally whoever can afford to.' } },
    { id: 'sign', advice: { marshal: (S, c) => (c.lead ? 'I\'d sooner have it in writing than have it all to do again.' : 'One captain less is worth a company of ours.') } },
  ].map(o => Object.assign(o, { hidden: HOUSES.flatMap(h => ['', '_heir'].map(x => ({ inc: 'taken_' + h + x, if: (S, c) => !!c.lead && c.h === h && heir(S, h) === x })).concat(
    o.id === 'sign' ? HOUSE[h].captains.map((name, i) => ({ flag: 'kept_' + h + '_' + i, if: (S, c) => !c.lead && c.h === h && c.who === name && status(S, h) === 'war' })) : [])) })),
}, (S, c) => (c.lead ? headOf(S, c) : 'captain'), Object.assign({ head: HEAD, captain: CAPTAIN, again: AGAIN }, HEADS));
