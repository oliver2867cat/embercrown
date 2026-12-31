// Court petitions, pack b2: invented names begin with K, L, M or N.
import { decision, wall } from '../events.js';
import { chose, flag, home, owns, revealed, status, winter } from '../data/storylib.js';

const war = (S, h) => status(S, h) === 'war';

// ---------------------------------------------------------------------------------------- the camp
decision({
  id: 'names_on_roll', kind: 'petition', act: [1, 2], title: 'Any other business', scene: 'council', speaker: 'petitioner', speakerName: 'Kerra Voss, for the camp',
  when: S => S.t >= 1 && S.t <= 20 && owns(S, 'lastlight'),
  text: `Twenty years ago the last carts out of Eskarne stopped beside your north road. They have a school there now, and a brewery. "Item one," says Kerra Voss, from a sheet of paper. "Our baker was robbed on Tuesday. Your constable says that he wasn't, because we aren't on the roll. Item two. We want to be taxed, levied and hanged like anybody else."`,
  options: [
    { id: 'write', label: 'Write them all down', hint: 'Tallow Row has poor of its own.',
      effects: [{ gold: 20, scale: true }, { honor: 5 }, { commons: -6 }], hidden: [{ later: 'camp_school', in: 4 }],
      advocate: 'chancellor', advice: { chancellor: 'Seven hundred people who have never paid us a penny, and they\'re begging to.' },
      outcome: `There's a column for where they were born. The clerk tells an old man that he can't put Eskarne, it isn't a place now. The old man spells it for him. So do the next six hundred and ninety-eight.` },
    { id: 'spears', label: 'Any who\'ll carry a spear', hint: 'It would split them down the middle.',
      effects: [{ manpower: 3 }, { mat: -8, scale: true }, { commons: -2 }], hidden: [{ later: 'camp_school', in: 4 }],
      advocate: 'marshal', advice: { marshal: 'They\'ve stood in the cold for twenty years. I can\'t teach that.' },
      outcome: `Kerra puts it to a vote. In the morning all seven hundred are in line for a spear, including a baby, and a man with one arm, and her mother, who is ninety. "Any who'll carry one," says Kerra. "Mother, hold it up."` },
    { id: 'no', label: 'There\'s no room', hint: 'Then they still aren\'t there.',
      effects: [{ commons: 4 }, { lords: 4 }, { honor: -5 }], hidden: [{ later: 'camp_school', in: 4 }],
      outcome: `"I'll minute that," says Kerra. Within the week there's a table across the north road, and a toll of a penny a cart. Your magistrate has been through the law twice. According to the roll there is no one there to arrest.` },
  ],
});
decision({
  id: 'camp_school', kind: 'chain', small: true, title: 'Page sixteen', scene: 'village', speaker: 'petitioner', speakerName: 'Kerra Voss, for the camp',
  text: (S, c) => `"Lazy!" says Kerra Voss. She hasn't brought a paper with her. ` + (c.k === 'no' ? `The camp's children go to school in Cinderfell, roll or no roll. ` : `The camp's children have started school in Cinderfell. `) +
    `On page sixteen it says that Eskarne's fire went out because the people were lazy. Her grandson Milo, who's six, tore the page out and ate it. There are parents fighting in the yard. "My husband held that gate for two nights," she says. "Lazy!"`,
  options: [
    { id: 'theirs', label: 'Let the camp write it', hint: 'The Keepers wrote the old one.',
      effects: [{ honor: 5 }, { commons: 4 }, { keepers: -7 }],
      outcome: `Their page doesn't say why. It's a list of all the streets in Eskarne, up one side and down the other, to be learned by heart. You hear it one evening through a window. The girls in Tallow Row are skipping to it.` },
    { id: 'tear', label: 'Tear out page sixteen', hint: 'Fifteen, seventeen. Children can count.',
      effects: [{ keepers: 3 }, { lords: 3 }, { honor: -3 }],
      outcome: `Now every new class wants to know what was on it. The teacher goes red. The big ones tell the little ones, behind the wood store, and the way they tell it Eskarne was eaten.` },
    { id: 'own', label: 'Give them their own school', hint: 'Then no one has to share a bench.',
      effects: [{ gold: -35, scale: true }, { commons: 6 }, { keepers: 2 }],
      advocate: 'warden', advice: { warden: 'You don\'t stop children fighting. You only move it further from the windows.' },
      outcome: `The camp builds it in ten days. It has three windows and a map. Soon there's a line of mothers from Tallow Row at the door. They've nothing against anybody, they say, and is there a place?` },
  ],
});
decision({
  id: 'camp_first', kind: 'petition', act: [3], title: 'Matters arising', scene: 'wall', speaker: 'petitioner', speakerName: 'Kerra Voss, for the camp', weight: 4,
  when: S => ['write', 'spears'].indexOf(chose(S, 'names_on_roll')) >= 0,
  text: `The whole camp is in your yard, packed, with the old people already up on the carts. It took them an hour. "We've left a city before," says Kerra Voss. "Item one: no one goes back for a cat." She turns her paper over. "Item two. Last time we were the ones who ran. We've voted. We'd like the north wall."`,
  options: [
    { id: 'wall', label: 'Give them the north wall', hint: 'It is where it will come first.',
      effects: [{ manpower: 3 }, { honor: 5 }, { commons: -4 }],
      outcome: `They go up by streets: Needle Lane, the Steps, both sides of Fish Hill. After Fish Hill there's a gap, twelve paces of it. The next street comes up the stairs and leaves the gap where it is, and stands on the far side.` },
    { id: 'lead', label: 'Teach the town to leave', hint: 'She has come to ask for the opposite.',
      effects: [{ commons: 8 }, { unrest: -8, p: 'seat' }, { manpower: -1 }],
      advocate: 'whisperer', advice: { whisperer: 'I hear what people pack, {grace}. It\'s clocks. They\'d all die of clocks.' },
      outcome: `She calls you several things that aren't on the paper. Then she rings the town bell at three in the morning, every morning, until all Cinderfell can be out on the road in an hour. One boy goes back for a cat.` },
    { id: 'spread', label: 'Spread them among the rest', hint: 'It would break up the streets.',
      effects: [{ lords: 5 }, { dread: -4 }, { honor: -2 }],
      advocate: 'marshal', advice: { marshal: 'I want one in each company who has seen it. They\'ll steady the rest.' },
      outcome: `So there's one at every brazier. Around midnight the boys always ask what it was like. "Long," says Kerra's brother. He has never told anyone more than that. Then he's drawing them the harbour, on the wall, with a burnt stick.` },
  ],
});

// ---------------------------------------------------------------------------------------- the river
decision({
  id: 'river_moved', kind: 'petition', act: [1, 2], title: 'Lord Lambert is abroad', scene: 'hall', speaker: 'petitioner', speakerName: 'Lord Lambert of Otterby',
  when: S => S.t >= 2 && owns(S, 'harrowdale') && !!(S.prov.crownmarch && S.prov.crownmarch.owner === 'dravane') && !war(S, 'dravane') && !winter(S), setup: () => ({ p: 'harrowdale' }),
  text: `Lord Lambert went to bed on Tuesday in {p} and woke up in Dravane. The river is the border, and the river has moved. It has gone round the back of Otterby, mill and all. "I'm a foreigner!" says Lord Lambert. He is wet to the armpits. "A man has been already about their taxes. They're lower. My wife is being unbearable."`,
  options: [
    { id: 'go', label: 'Then he\'s in Dravane', hint: 'The law is the law, even when it\'s wet.', agenda: 'dravane',
      effects: [{ rel: 12, house: 'dravane' }, { honor: 3 }, { lords: -6 }], hidden: [{ later: 'river_back', in: 4 }],
      advice: { marshal: 'A border you argue about wants a garrison. A river does the job for nothing.' },
      outcome: `He swims home. Within the month he has written eight letters to Queen Seraphine about the state of her roads. She sends them on to you, in a bundle, with a note. "Is he always like this?"` },
    { id: 'stones', label: 'Move the border stones', hint: 'At night. Her people can count stones.',
      effects: [{ lords: 6 }, { rel: -6, house: 'dravane' }, { honor: -2 }], hidden: [{ later: 'river_back', in: 4 }],
      advocate: 'marshal', advice: { marshal: 'Eight men and a dark night. A border\'s only where people have stopped arguing.' },
      outcome: `Your men are half way over the meadow, in the dark, when they meet Dravane's men rolling stones the other way. No one can think what to say. In the end they give each other a hand with the big one.` },
    { id: 'river', label: 'Put the river back', hint: 'Two hundred spades, and a river\'s opinion.',
      effects: [{ gold: -40, scale: true }, { commons: 4 }, { lords: 5 }], hidden: [{ later: 'river_back', in: 4 }],
      outcome: `It takes three weeks and a dam. Lord Lambert directs it himself from a chair. The river goes back beautifully, along the whole of its old bed, except for one short cut, through Lord Lambert's dining room.` },
  ],
});
decision({
  id: 'river_back', kind: 'chain', small: true, title: 'Are we invading?', scene: 'dawn', speaker: 'petitioner', speakerName: 'Captain Nicol Mere, of Dravane',
  text: (S, c) => `The river has moved again. This time it has gone round behind a Dravane customs house, with twenty soldiers in it, asleep. Their captain has walked to your gate in his nightshirt to ask if he's invading you. He has read up what you decided about Otterby. ` +
    (c.k === 'go' ? `"The river's the border," he says. "You were quite firm."` : c.k === 'stones' ? `"The stones are the border," he says. "Only we've lost the stones."` : `"You put it back, that time," he says. "We haven't any spades."`),
  options: [
    { id: 'keep', label: 'Welcome to the March', hint: 'A customs house, and all its customs.',
      effects: [{ gold: 50, scale: true }, { lords: 4 }, { rel: -12, house: 'dravane' }],
      advocate: 'chancellor', advice: { chancellor: 'They were taking in more than our whole bridge. I should hate to wake them.' },
      outcome: `They go on charging everyone who comes over the water, only now it's Dravane that comes over the water. Captain Mere sends his old Queen a bill for two cows and a wheelbarrow. She pays it by return. {chancellor} worries about that for a month.` },
    { id: 'back', label: 'Row them home', hint: S => (chose(S, 'river_moved') === 'go' ? 'Otterby will hear that you do that.' : 'A receipt for every boat.'),
      effects: [{ rel: 10, house: 'dravane' }, { honor: 3 }, { lords: -5 }],
      outcome: (S, c) => `You lend them three boats, and Captain Mere signs for each one. ` + (chose(S, 'river_moved') === 'go' ? `On the far bank Lord Lambert is standing with his bags packed and his wife in tears. He'd heard that you were giving people back.` : `Half way over he stops rowing to watch a heron. Then the current has him, and by the time he lands he's in Merrow.`) },
    { id: 'ask', label: 'Ask them which they\'d like', hint: 'I don\'t think it has been tried.',
      effects: [{ commons: 4 }, { honor: 4 }, { rel: -4, house: 'dravane' }, { lords: -2 }],
      outcome: `The twenty of them hold a meeting on the stairs. They come out for whichever side the river isn't on. The cellar has flooded twice, and they've nothing against either crown, but they had cheeses down there.` },
  ],
});

// ---------------------------------------------------------------------------------------- the beacon
decision({
  id: 'beacon_daughter', kind: 'petition', act: [1, 2], title: 'References', scene: 'council', speaker: 'petitioner', speakerName: 'Nesta Loy, of Lastlight',
  when: S => S.t >= 1 && owns(S, 'lastlight'), setup: () => ({ p: 'lastlight' }),
  text: `Lord Garrick's cousin Lionel has applied to be Keeper of the Beacon at {p}. He has two references and has designed a sash. There's an old woman behind him, out of breath. "There's a keeper," says Nesta Loy. "It was Father. Then his chest went, so I've been taking the wood up." When did his chest go? She counts. "Ten years at midwinter."`,
  options: [
    { id: 'hers', label: 'The post is hers', hint: 'With ten years\' back pay. She has kept count.',
      effects: [{ gold: -25, scale: true }, { commons: 6 }, { lords: -4 }],
      advocate: 'chancellor', advice: { chancellor: 'We\'ve paid a dead man\'s wage into a jar for ten years. I did wonder.' },
      outcome: `She signs for the money, and then she asks who she should see about the hole in the roof. She has been wanting to complain to the crown since she was fifty-eight, but it had never been her roof.` },
    { id: 'cousin', label: 'Give it to Lionel', hint: 'Lord Garrick has a great many cousins.',
      effects: [{ gold: 30, scale: true }, { lords: 6 }, { commons: -5 }],
      outcome: `Lionel is up there by eight each evening, in the sash. He goes to bed at ten. At a quarter past ten Nesta Loy comes up the back way and lights it properly.` },
    { id: 'both', label: 'Both of them', hint: 'It is a small tower.',
      effects: [{ gold: -12, scale: true }, { lords: 3 }, { commons: 2 }], hidden: [{ later: 'beacon_false', in: 4 }],
      advocate: 'whisperer', advice: { whisperer: 'Two people who can\'t abide each other never both fall asleep, {grace}.' },
      outcome: `She says that he stacks wood like a gentleman. He says that she hums. Neither will go to bed while the other one's awake. The captain at {p} has never known a watch like it. He asks if you could please move one of them.` },
  ],
});
decision({
  id: 'beacon_false', kind: 'chain', small: true, title: 'All the bells', scene: 'dawn', speaker: 'petitioner', speakerName: 'Nesta Loy, of Lastlight', setup: S => (owns(S, 'lastlight') ? {} : null),
  text: `The beacon went up at midnight, and every bell in the March rang. Two thousand people stood on the walls till dawn in their nightshirts, holding billhooks. Nothing came. Lionel had fallen down the beacon stair and broken his hip, and Nesta Loy couldn't lift him. "What was I meant to do?" she says. "Shout?" It's a hanging matter. It says so on the door.`,
  options: [
    { id: 'law', label: 'Rules are rules', hint: 'She can keep her neck. She can\'t keep the post.',
      effects: [{ lords: 5 }, { dread: 3 }, { commons: -5 }],
      advocate: 'marshal', advice: { marshal: 'I had men on that wall saying goodbye to their wives. It can\'t be nothing.' },
      outcome: `The new man has excellent eyes. Nesta Loy goes to keep house for Lionel, who can't do stairs. If the beacon's a minute late the captain gets a note about it. The notes are in two different hands, and they disagree about the minute.` },
    { id: 'bell', label: 'Give them a small bell', hint: 'One ring for a hip. Two for the end.',
      effects: [{ gold: -8 }, { commons: 5 }, { honor: 2 }],
      outcome: `They're good about the bell. It rings when they're out of milk. It rings when he's cheating at cards. Inside a month the garrison has stopped hearing it. {marshal} asks you, not joking, what they'd ring if it were the end.` },
    { id: 'again', label: 'Thank her, in public', hint: 'The next one will be Lionel\'s hip as well.',
      effects: [{ commons: 7 }, { unrest: 6, p: 'all' }, { lords: -3 }],
      outcome: `She gets a round of applause in the square, and Lionel gets a chair with wheels. A week later a barn burns down at Reedwick, on the hill, and no one gets up. "It'll be his hip," they say, all down the valley.` },
  ],
});

// ---------------------------------------------------------------------------------------- the patrol
decision({
  id: 'lost_patrol', kind: 'petition', act: [1, 2], title: 'He fell behind', scene: 'snow', speaker: 'marshal',
  when: S => (winter(S) || S.t % 4 === 0) && S.t >= 3 && owns(S, 'lastlight'), setup: () => ({ p: 'lastlight' }),
  text: `Six men went out from {p} for a week, and five came back after three. Ask about the sixth, Noll Kemp, and they say, "He fell behind." All five of them say it, in the same three words. {marshal} has noticed something else, and wishes that he hadn't. They had food for a week. They've put on weight.`,
  options: [
    { id: 'press', label: 'Take them one by one', hint: 'The youngest cries at night.',
      effects: [{ dread: 4 }, { honor: 3 }, { manpower: -1 }], hidden: [{ later: 'patrol_farm', in: 1 }],
      advocate: 'whisperer', advice: { whisperer: 'Begin with something easy. What they had for supper, for instance.' },
      outcome: `The youngest is called Kit. He gets as far as the third question, which is only what they ate. "Ham," says Kit, and puts his hand over his mouth.` },
    { id: 'second', label: 'Send six more', hint: 'The same road, in the same snow.',
      effects: [{ grain: -8, scale: true }, { lords: 3 }], hidden: [{ later: 'patrol_farm', in: 1 }],
      outcome: `The second patrol takes a sledge, in case Noll Kemp has only hurt his leg. They're back in five days. Their sergeant asks if he can speak to you outside, where there's some air.` },
    { id: 'let', label: 'He fell behind', hint: 'His mother lives in Tanners\' Row.',
      effects: [{ manpower: 2 }, { lords: 2 }, { honor: -4 }], hidden: [{ later: 'patrol_mother', in: 3 }],
      advocate: 'marshal', advice: { marshal: 'I\'ve got five men and a story. Pull at it, and I may have neither.' },
      outcome: `The five of them thank you, all together. After that they're never apart. They eat at the end of the table with their backs to the wall, and when one of them gets up for the salt the other four stop talking until he's back.` },
  ],
});
decision({
  id: 'patrol_farm', kind: 'chain', small: true, title: 'What was in the loft', scene: 'ashes', speaker: 'marshal',
  text: `There was a farm up there, with two old people on it, and a winter's hams. The old people are under the snow in the yard. Noll Kemp is on the doorstep, outside, facing the way the others came. There was a girl in the loft, Lindy, who is ten. She counted five of them. She has asked who's going to do the cow.`,
  options: [
    { id: 'hang', label: 'Hang the five', hint: 'Every company will be made to watch.',
      effects: [{ dread: 8 }, { honor: 4 }, { commons: 3 }, { manpower: -2 }],
      advocate: 'marshal', advice: { marshal: 'They were my men. I\'d like to be the one who reads it out.' },
      outcome: `Kit wants it written down that Noll said no. He tells the clerk so, all the way up the ladder. "He said no. He said it at the gate. Have you got that? Put that he said it at the gate."` },
    { id: 'girl', label: 'Ask Lindy', hint: 'She is ten. She knows their voices.',
      effects: [{ honor: 3 }, { commons: 5 }, { lords: -6 }],
      outcome: `She wants three proper graves, with the big stones on. She sits on the wall with a stick, and makes them do one of them again. When it's finished she goes in to the cow. "They can go now," she says. {marshal} asks her where.` },
    { id: 'quiet', label: 'Say that Noll was killed', hint: 'By no one. By the hills. Five spears kept.',
      effects: [{ manpower: 2 }, { lords: 5 }, { honor: -8 }],
      outcome: `The five are posted to five different forts. Lindy is found a place in the laundry at the keep. She's a good worker. One morning, across the yard, she hears a man asking the way to the stables, and puts down the basket.` },
  ],
});
decision({
  id: 'patrol_mother', kind: 'chain', small: true, title: 'What it\'s for', scene: 'hall', speaker: 'petitioner', speakerName: 'Nan Kemp, of Tanners\' Row',
  text: `Nan Kemp's son is the one who fell behind. She counts out a purse on to your table: a soldier's whole pay, for three quarters. One of the five has been bringing it to her door, the youngest, Kit. He puts it on the sill and runs. "I'm not a fool," says Nan Kemp. "What's he paying me for?"`,
  options: [
    { id: 'say', label: 'Say you didn\'t ask', hint: 'It is the truth, and it is yours.',
      effects: [{ honor: 6 }, { commons: -5 }, { dread: -2 }],
      outcome: `"No," says Nan Kemp. She puts the pennies back in the purse, one at a time, because they're for something, whatever it is. "But you'd noticed," she says. "You'd not have gone that colour, else."` },
    { id: 'fetch', label: 'Send for Kit', hint: 'He is on duty. He is seventeen.',
      effects: [{ honor: 4 }, { commons: 4 }, { manpower: -2 }, { lords: -3 }],
      advocate: 'warden', advice: { warden: 'He\'s been trying to tell her since it happened. All he had was pennies.' },
      outcome: `He sees who it is, and it all comes out of him on the good carpet: the farm, two old people, a winter's hams. Noll had stood in the gate. She hears it to the end. "Which way was he facing?" says Nan Kemp.` },
    { id: 'pension', label: 'Write "killed in service"', hint: 'With a pension. She will have it in writing.',
      effects: [{ gold: -20, scale: true }, { commons: 4 }, { honor: -4 }],
      advocate: 'chancellor', advice: { chancellor: 'There\'s a form for it. It has never needed to be true.' },
      outcome: `She can't read it, so you read it to her. She has you go back to "service". Then she gives you the pennies. If he died properly, she says, that boy doesn't owe her anything, and somebody should tell him so.` },
  ],
});

// ---------------------------------------------------------------------------------------- the sausages
decision({
  id: 'sausage_truce', kind: 'petition', act: [1, 2], title: 'The rate of exchange', scene: 'field', speaker: 'marshal',
  when: S => S.t >= 2 && (war(S, 'varkald') || (winter(S) && !!S.prov.tollgate && S.prov.tollgate.owner === 'varkald' && ['ally', 'vassal'].indexOf(status(S, 'varkald')) < 0)),
  text: S => (war(S, 'varkald') ? `{marshal} has mislaid the war. There has been no fighting on the Varkald side for eight days. ` : `The Tollgate road is your worst post, and not one man has asked to leave it since it snowed. `) +
    `Between the lines there's a table. Ours bring onions, theirs bring sausages, and there's a slate with the rate of exchange. Their cook is called Kunz, and he puts apple in. {marshal} has brought you one, as evidence. It has a bite out of it.`,
  options: [
    { id: 'let', label: 'I haven\'t seen this', hint: 'The next war may be hard to start.',
      effects: [{ commons: 5 }, { manpower: 1 }, { lords: -6 }],
      outcome: `It lasts all season. There's one bad day, over mustard, when two men need stitches. Both sides are ashamed of themselves, and the next morning there's a cloth on the table.` },
    { id: 'back', label: 'Order them back to it', hint: 'They know each other\'s names by now.',
      effects: [{ lords: 6 }, { dread: 4 }, { commons: -5 }],
      advocate: 'marshal', advice: { marshal: 'Another week of onions and I haven\'t got an army. I\'ve got a market.' },
      outcome: `They do as they're told. They shout before they loose, and they aim high, and so do the Varkalders. It goes on well enough like that for two days. On the third, Kunz stands up to stir a pan.` },
    { id: 'use', label: 'Send ours with poppy in', hint: 'It would work. It would only work once.',
      effects: [{ gold: 60, scale: true }, { dread: 5 }, { honor: -8 }, { rel: -10, house: 'varkald', if: S => war(S, 'varkald') }, { rel: -24, house: 'varkald', if: S => !war(S, 'varkald') }],
      outcome: `Two hundred Varkalders wake up tied together in pairs, with terrible headaches. The Baron buys them back. Kunz stops in front of you on his way out. He'd saved your lads the end pieces, he says. They're in a cloth, under the table.` },
  ],
});

// ---------------------------------------------------------------------------------------- the lady's servants
decision({
  id: 'forty_servants', kind: 'petition', act: [1, 2], title: 'She travels light', scene: 'dawn', speaker: 'dravane', speakerName: 'Lady Melisande of Crownmarch',
  when: S => S.t >= 2 && S.t <= 22 && !war(S, 'dravane') && ['ally', 'vassal'].indexOf(status(S, 'dravane')) < 0,
  text: `Lady Melisande is on her way to her sister's, and asks leave to cross your land. She has thirty servants with her. They've brought her trunks into the yard, in step. One of the maids has shaved this morning, but not well. A groom dropped a bucket just now, and all thirty of them put a hand to the left hip.`,
  options: [
    { id: 'cross', label: 'Do give her our love', hint: 'Her sister\'s house has fine views of your roads.', agenda: 'dravane',
      effects: [{ rel: 12, house: 'dravane' }, { gold: 15, scale: true }, { lords: -4 }],
      advice: { marshal: 'Stop a lady over her luggage and we\'d be the joke of every court. Wave.' },
      outcome: `They're through in a day, singing. A month later {whisperer} finds a map of the March on sale in Harrow market. It's Dravane work, and far better than yours. You buy six. It has all your wells on it.` },
    { id: 'escort', label: 'Thirty of ours, as well', hint: 'Out of politeness. One each.',
      effects: [{ rel: 3, house: 'dravane' }, { manpower: -1 }, { lords: 4 }],
      advocate: 'marshal', advice: { marshal: 'One of mine beside every footman. If they stop to pick flowers, so do we.' },
      outcome: `It's four days to the border, and they compare wages the whole way. You sent thirty, and you get back twenty-seven. The other three are footmen now. They've written to their mothers about the livery.` },
    { id: 'behind', label: 'The servants stay here', hint: 'She says that she can\'t do her own hair.',
      effects: [{ mat: 10, scale: true }, { rel: -8, house: 'dravane' }, { dread: 2 }],
      outcome: `She goes on with one maid and a large hat. The thirty wait in your barracks, and dig you a proper ditch. On the third day the maid who shaves badly asks {marshal} what the chances are of her ladyship not coming back.` },
  ],
});

// ---------------------------------------------------------------------------------------- the wedding
decision({
  id: 'border_wedding', kind: 'petition', act: [1, 2], title: 'Two mothers', scene: 'hall', speaker: 'petitioner', speakerName: 'Mabel Larkin and Magda Brandt',
  when: S => S.t >= 5 && owns(S, 'harrowdale') && !!S.prov.tollgate && S.prov.tollgate.owner === 'varkald', setup: () => ({ p: 'harrowdale' }),
  text: S => `On Saturday Ned Larkin from {p} is marrying Kati Brandt from Tollgate` + (war(S, 'varkald') ? `, war or no war. ` : `, in Varkald. `) +
    `The two mothers have walked here together, not speaking. They've both said that they're delighted. They want you to forbid it, loudly, so that it's you and not them. "It'd be a kindness," says Magda Brandt. It hurts her to say it in front of the other one.`,
  options: [
    { id: 'bless', label: 'Bless it, loudly', hint: 'They will have to go through with it.',
      effects: [{ commons: 5 }, { rel: 5, house: 'varkald' }, { lords: -5 }],
      advocate: 'warden', advice: { warden: 'Nothing joins two women like having been let down by the same person.' },
      outcome: `They're so angry with you that they talk about it all the way home, and by the bridge they're arm in arm. The cake has your face on it. They cut it together, starting at the neck.` },
    { id: 'forbid', label: 'Forbid it', hint: 'You will be the only villain. That is the idea.',
      effects: [{ lords: 5 }, { dread: 3 }, { commons: -6 }],
      outcome: `Kati Brandt calls you something in Varkaldish. Both mothers weep, and hold the children, and shake their heads at you. The two of them are married by a toll-man that same night, on the middle of the bridge. He charges them for a cart.` },
    { id: 'attend', label: 'What time on Saturday?', hint: 'You will be put between the mothers.',
      effects: [{ gold: -20, scale: true }, { commons: 6 }, { honor: 2 }],
      outcome: `It lasts seven hours. "She's a big girl," says Mabel Larkin in your left ear. "He's got no chin," says Magda Brandt in the right one. You pass these remarks across, improved. Later on each of them tells you that the other has lovely manners.` },
  ],
});

// ---------------------------------------------------------------------------------------- the cousin
decision({
  id: 'cousin_claim', kind: 'petition', act: [1, 2], title: 'Something about ducks', scene: 'council', speaker: 'petitioner', speakerName: 'Your cousin Godric',
  when: S => S.t >= 3 && S.t <= 18,
  text: `Your cousin Godric breeds ducks. He was in the library for something about ducks, and he has found a law. It hasn't been used in ninety years. It gives the crown to the eldest daughter's side, which is his. "I thought you should have it before anybody else did," says Godric. He's scarlet. The three lords behind him have come about the ducks, they say.`,
  options: [
    { id: 'laugh', label: 'Laugh', hint: 'So does he. Count who else does.',
      effects: [{ commons: 4 }, { dread: -3 }, { lords: -4 }], hidden: [{ later: 'cousin_dinner', in: 3 }],
      outcome: `He laughs until he has to be given water. "I'd be dreadful," says Godric. On his way out, Lord Cade holds the door for him. You've known Lord Cade all your life, and you had thought there was something wrong with his arm.` },
    { id: 'seat', label: 'A seat at your table', hint: 'Where you can hear him.',
      effects: [{ lords: 5 }, { honor: 3 }, { commons: -3 }], hidden: [{ later: 'cousin_dinner', in: 3 }],
      advocate: 'chancellor', advice: { chancellor: 'I\'d have him indoors. A claim gets bigger if you leave it out in the rain.' },
      outcome: `He listens to everyone. He asks a simple question about salt, and no one in the room knows the answer. He brings eggs. Nowadays, before anything's decided, there's a small pause, in case Godric has something to say.` },
    { id: 'tower', label: 'The tower', hint: 'He will thank you for the view.',
      effects: [{ dread: 7 }, { honor: -5 }, { lords: -4 }], hidden: [{ later: 'cousin_dinner', in: 3 }],
      advocate: 'whisperer', advice: { whisperer: 'He\'s the nicest man in the March. That is the sort they use, {grace}.' },
      outcome: `He goes up without any fuss and compliments the gaoler on his stairs. He only asks if someone could see to the ducks. There are three hundred. They arrive the next morning, on foot, down the middle of the road, and settle in your courtyard.` },
  ],
});
decision({
  id: 'cousin_dinner', kind: 'chain', small: true, title: 'It sounded lovely', scene: 'feast', speaker: 'petitioner', speakerName: 'Your cousin Godric',
  text: (S, c) => (c.k === 'tower' ? `Once a month you go up and have dinner with your cousin Godric, in the tower. ` : c.k === 'seat' ? `Your cousin Godric always sits by you at dinner. ` : `Your cousin Godric has come to dinner, and brought the duck. `) +
    `Over the pudding he goes pink. "They've asked me again," he says. "Lord Cade and the other two. If I'd like your crown. They've fixed a date. I told them it sounded lovely. I can't say no to people." He has written the date on his cuff, so as not to miss it.`,
  options: [
    { id: 'spy', label: 'Go, and tell me everything', hint: 'He has never kept a secret in his life.',
      effects: [{ lords: 5 }, { gold: -15, scale: true }], hidden: [{ later: 'cousin_crown', in: 4 }],
      advocate: 'whisperer', advice: { whisperer: 'The worst spy I ever had was also the only one they all liked.' },
      outcome: `He takes a notebook, and explains to them straight away that it's for you. There's a silence. Then Lord Cade begins to dictate. What you get is five pages of grievances, numbered, in Godric's round hand. Most of them are fair.` },
    { id: 'renounce', label: 'Tell the whole hall no', hint: 'On his feet, before the cheese.',
      effects: [{ honor: 5 }, { commons: 3 }, { lords: -5 }], hidden: [{ later: 'cousin_crown', in: 4 }],
      outcome: `He gets up on a chair and gives away the crown of the March in ninety seconds. Grown men have to find a napkin. "You see?" says Lord Denholm, blowing his nose. "Now that's how a king would have done it."` },
    { id: 'law', label: 'Cut the law out', hint: 'The lords will ask what else gets cut.',
      effects: [{ dread: 5 }, { honor: -3 }, { lords: -3 }], hidden: [{ later: 'cousin_crown', in: 4 }],
      advocate: 'chancellor', advice: { chancellor: 'It is one page. I have a sharp knife, and a poor memory.' },
      outcome: `{chancellor} scrapes the page clean. There's an older law underneath. By that one, the crown belongs to a family called Nutt, who keep the ferry at Candle Ford. You all agree that it's late, and that the light is poor.` },
  ],
});
decision({
  id: 'cousin_crown', kind: 'chain', small: true, title: 'It won\'t come off', scene: 'dawn', speaker: 'petitioner', speakerName: 'Your cousin Godric',
  text: S => (chose(S, 'cousin_claim') === 'tower' ? `Three lords stole your cousin Godric out of the tower last night, and crowned him in a barn. He's back. ` : `Three lords crowned your cousin Godric last night, in a barn. He has walked over to tell you. `) +
    `He's still wearing it, because it won't come off over his ears. "By then they'd all sworn to obey me," says Godric. "So I told them to obey you." They're in the yard, in the rain. He has told them to say sorry.`,
  options: [
    { id: 'hang', label: 'It is still treason', hint: 'All of them. He did put it on.',
      effects: [{ dread: 11 }, { honor: -4 }, { lords: -9 }, { gold: 60, scale: true }],
      advocate: 'marshal', advice: { marshal: 'A crown\'s a crown. The next lot might find one who enjoys it.' },
      outcome: `Godric says that yes, he can see that. The smith has to file the crown off him, close to the skin, and his hands aren't steady. Godric keeps still for him, and tells him about ducks.` },
    { id: 'fine', label: 'Fine them. Feed him', hint: 'Lord Cade will pay, and remember.',
      effects: [{ gold: 70, scale: true }, { lords: -6 }, { commons: 3 }],
      advocate: 'chancellor', advice: { chancellor: 'A gold piece for each word of the oath. It was a long oath, I understand.' },
      outcome: `It takes butter, and Cook's knee. Afterwards you hold the thing up to the window. It's better made than yours. Lord Cade says stiffly from the doorway that they had wanted to do it properly.` },
    { id: 'barn', label: 'Let him rule the barn', hint: 'One barn, three lords, and the ducks.',
      effects: [{ commons: 6 }, { lords: 5 }, { dread: -8 }],
      outcome: `King Godric reigns in the barn for ten weeks. The lords have to come in backwards. He settles a divorce, and a matter about a pig that had been going on since his grandfather's day. People cry when he abdicates. He's needed for the hatching.` },
  ],
});

// ---------------------------------------------------------------------------------------- the nurse
decision({
  id: 'nurses_son', kind: 'petition', act: [1, 2], title: 'Mab Kettle\'s boy', scene: 'hall', speaker: 'petitioner', speakerName: 'Mab Kettle, your old nurse',
  when: S => S.t >= 3,
  text: `Mab Kettle brought you up. She taught you to swim, and to lie to your father with a straight face. On Friday her son Luke killed a man called Lew Moss, over a game of skittles. Luke says so himself. She hasn't come to ask you for anything. She has come so that you won't hear from anyone else that she was in the building.`,
  options: [
    { id: 'pardon', label: 'Pardon him', hint: 'Lew Moss had a brother. He is here too.',
      effects: [{ dread: -3 }, { honor: -7 }, { commons: -5 }, { manpower: 1 }], hidden: [{ later: 'nurse_brother', in: 2 }],
      outcome: `She thanks you in the voice that she kept for tradesmen. Then she tells you, since there's no one else who would. She'd had two to bring up, she says, and she had always thought that one of them came out right.` },
    { id: 'law', label: 'The law', hint: 'He taught you to whistle.',
      effects: [{ honor: 7 }, { lords: 4 }, { dread: 2 }], hidden: [{ later: 'nurse_minds', in: 4 }],
      advocate: 'chancellor', advice: { chancellor: 'If it were anyone else\'s son you\'d not have asked us, {grace}.' },
      outcome: `On the morning she goes to Luke first, and does up his collar. Then she crosses the yard to where you're standing, and does up yours.` },
    { id: 'pension', label: 'The law, and a pension', hint: 'She will send it back.',
      effects: [{ honor: 4 }, { gold: -15, scale: true }, { commons: 4 }], hidden: [{ later: 'nurse_minds', in: 4 }],
      outcome: `Luke hangs on the Monday. The money goes out to her at quarter day, and it comes back by the same boy, with the string still on. So does the next. The third comes back too, with your spelling corrected.` },
  ],
});
decision({
  id: 'nurse_brother', kind: 'chain', small: true, title: 'Just the once, or everybody', scene: 'hall', speaker: 'petitioner', speakerName: 'Nicholas Moss',
  text: `Last night, in Tanners' Row, Lew Moss's brother killed Luke Kettle. He had waited for him since you let him go. "I haven't got a defence," says Nicholas Moss. "I've got a question. The pardon. Was that just the once, or is it everybody?" Mab Kettle has come as well, in black. This time she does want something. She wants you to let him off.`,
  options: [
    { id: 'pardon', label: 'Pardon him too', hint: 'It will be all over town by supper.',
      effects: [{ commons: 5 }, { lords: -7 }, { unrest: 6, p: 'seat' }],
      outcome: `"There," says Mab Kettle to the whole room. "That's enough now." On Monday there are seven people at the gate who have each killed somebody, and have heard that it's free.` },
    { id: 'law', label: 'The law, this time', hint: 'He will ask you what the difference was.',
      effects: [{ lords: 6 }, { dread: 4 }, { commons: -7 }],
      advocate: 'marshal', advice: { marshal: 'It has to start some day. It\'s hard on the man who gets the day.' },
      outcome: `You have a whole night to think what the difference was. At six you go down and tell him. Nicholas Moss hears you right through to the end. "No," he says. "But it was good of you to come down."` },
    { id: 'wood', label: 'He can carry her wood', hint: 'For life. She hasn\'t said she wants it.',
      effects: [{ honor: 5 }, { commons: 2 }, { lords: -5 }],
      advocate: 'warden', advice: { warden: 'They\'ve each got half of the same thing. I shouldn\'t like to say what.' },
      outcome: `He's there every Saturday with a load on his back. She doesn't let him in. She tells him through the door that it's the wrong sort of wood, and he goes away, and comes back with the right sort.` },
  ],
});
decision({
  id: 'nurse_minds', kind: 'chain', small: true, title: 'What they call her', scene: 'village', speaker: 'petitioner', speakerName: 'Nicholas Moss',
  text: `Lew Moss left three small boys, and a widow, Keziah, who works all day at the dye vats. His brother has just found out who has been minding the boys. "It's Mab Kettle," says Nicholas Moss. He can hardly get it out. "Her son killed him, and they call her Gran. You tell her to stop, or I'll go round there and tell her."`,
  options: [
    { id: 'on', label: 'She can go on', hint: 'He will go round there.',
      effects: [{ commons: 5 }, { honor: 2 }, { lords: -3 }, { unrest: 3, p: 'seat' }],
      outcome: `He goes round there. It's bath night. Mab Kettle has soap to the elbows, and doesn't say anything. She passes him a towel, and then the middle boy, and he has to take hold with both hands, because it's slippery.` },
    { id: 'away', label: 'Tell her to stop', hint: 'You know what she will do. She will do it.',
      effects: [{ lords: 5 }, { dread: 2 }, { commons: -4 }],
      advocate: 'chancellor', advice: { chancellor: 'He\'s their uncle. He has the right. I wish that I liked it more.' },
      outcome: `She does as she's told. But the road past the dye works belongs to everyone, and at six o'clock she's on it. The boys go by her in a line, with their uncle. She tells each of them what's wrong with his collar.` },
    { id: 'keziah', label: 'Ask Keziah', hint: 'She is losing pay to be here.',
      effects: [{ honor: 4 }, { commons: 3 }, { keepers: -2 }],
      outcome: `Her arms are blue to the shoulder. "I know whose mother she is," says Keziah Moss. "She came and told me, the day after. She'd got nothing to do with her hands, she said. Well, I've three boys. Can I go? They dock you."` },
  ],
});

// ---------------------------------------------------------------------------------------- the fool
decision({
  id: 'fools_joke', kind: 'petition', act: [1, 2], title: 'You, at dinner', scene: 'feast', speaker: 'petitioner', speakerName: 'Midge, the fool',
  when: S => S.t >= 4,
  text: S => `Midge the fool has a colander on her head, and she's being you. ` +
    (S.dread >= 40 ? `She sits down, and the whole of the first bench stops chewing. ` : S.res.gold < 40 ? `She picks up a spoon, asks what it cost, and puts it back. ` : `She does the way you say "I see" when you don't. `) +
    `Lord Denholm has gone under the table. Then she does you being told a joke, and waiting for it to be over. The laugh stops halfway. It has occurred to all of them, at the same moment, that you're there.`,
  options: [
    { id: 'laugh', label: 'Laugh', hint: 'She has already done your laugh.',
      effects: [{ commons: 5 }, { dread: -5 }, { lords: -3 }], hidden: [{ later: 'fools_husband', in: 2 }],
      outcome: `It comes out exactly as she did it, with the little snort. That finishes them. Lord Denholm has to be carried out to the air. For a month you can't say "I see" to anyone.` },
    { id: 'answer', label: 'Get up and do her', hint: 'You have watched her, too.',
      effects: [{ lords: 5 }, { honor: 2 }, { commons: -3 }], hidden: [{ later: 'fools_husband', in: 2 }],
      advocate: 'whisperer', advice: { whisperer: 'Do the thing she does with the door, {grace}. I\'ve often wondered about it.' },
      outcome: `You do the walk, and the elbows. You do how she always works her way round to the side of the room where she can see the door. It's good. They're roaring. Midge has stopped smiling. She hadn't known that it showed.` },
    { id: 'kitchens', label: 'The kitchens', hint: 'She can be funny about turnips.',
      effects: [{ dread: 5 }, { lords: 3 }, { commons: -5 }],
      outcome: `Dinner is quieter now. You can hear people swallow. On the third evening it comes up through the floor from the kitchens, twenty people laughing till they howl. All along the high table they're giving their attention to the peas.` },
  ],
});
decision({
  id: 'fools_husband', kind: 'chain', small: true, title: 'What the door was for', scene: 'hall', speaker: 'petitioner', speakerName: 'Marl Kinch, a horse dealer',
  text: (S, c) => `Marl Kinch is a pleasant man with a good coat. He has come for his wife, and he has the marriage lines with him. There's no hurry, he says, she can finish her supper. ` +
    (c.k === 'answer' ? `Now you know why Midge always stood where she could see the door. ` : `Midge has gone in behind the dresser, and it isn't a joke. `) + `The law's on his side. She isn't being anyone. You hadn't known that she had a face.`,
  options: [
    { id: 'law', label: 'He has the papers', hint: 'So would half the husbands in the March.',
      effects: [{ lords: 6 }, { keepers: 4 }, { commons: -7 }, { honor: -3 }],
      outcome: `She gets her bundle. At the door he takes her arm, above the elbow, and she fits her step to his at once, without a mistake. It's the best thing that she has ever done, and you'd never have known she was doing it.` },
    { id: 'buy', label: 'What would he take?', hint: 'He deals in horses. He will name a price.',
      effects: [{ gold: -50, scale: true }, { commons: 5 }, { lords: -2 }],
      advocate: 'chancellor', advice: { chancellor: 'I have paid more for a worse horse. I\'d pay it, {grace}.' },
      outcome: `He counts it, and gives you a receipt with her name on. You give it to Midge. She has it on the wall of her room. On feast days she reads it to the hall in his voice: one mare, thirteen hands, bites.` },
    { id: 'do_him', label: 'Midge, do him', hint: 'In front of everybody. If she can.',
      effects: [{ commons: 7 }, { dread: 3 }, { lords: -6 }, { keepers: -3 }],
      advocate: 'warden', advice: { warden: 'She\'s frightened out of her wits. I believe she always is, just before.' },
      outcome: `Her voice shakes at first. She does him coming in at night, putting his keys down, being pleasant. There isn't one laugh. Now the whole hall knows what it's like in that house, and Marl Kinch has to get past them all.` },
  ],
});

// ---------------------------------------------------------------------------------------- the taster
decision({
  id: 'taster_resigns', kind: 'petition', act: [1, 2], title: 'One bite', scene: 'kitchen', speaker: 'petitioner', speakerName: 'Mungo Lisle, your taster',
  when: S => S.t >= 3,
  text: `Mungo Lisle has been a taster for sixteen years, and he'd like to stop. It isn't the danger. He has never minded the danger. "It's the one bite," he says. "One bite of the goose. One bite of the plum tart. Then they take it away, and I hear you finishing it." He's near tears. "I've never found out how a dinner ends."`,
  options: [
    { id: 'plate', label: 'Let him have the plate', hint: 'What will you have?',
      effects: [{ gold: -12, scale: true }, { lords: 3 }, { commons: 2 }],
      outcome: `He eats all of it, with his eyes shut, and uses the bread. Then he says that it was perfectly safe. You have an egg. You have an egg on Tuesday as well. By Friday you know a good deal about eggs.` },
    { id: 'go', label: 'Let him go', hint: 'He knows what can be hidden in a pie.',
      effects: [{ commons: 3 }, { gold: 12, scale: true }, { lords: -3 }], hidden: [{ later: 'three_hams', in: 3 }],
      outcome: `He opens a pie shop by the gate, and he's happy. You advertise. There's one applicant, a thin man, who wants to know if he'd be told beforehand which things he wasn't expected to like.` },
    { id: 'pot', label: 'Eat from the common pot', hint: 'They would have to poison two hundred.',
      effects: [{ commons: 6 }, { honor: 2 }, { lords: -6 }], hidden: [{ later: 'three_hams', in: 3 }],
      advocate: 'marshal', advice: { marshal: 'It\'s what we do in the field. No one ever poisoned a stew you could notice.' },
      outcome: `You have stew at the long table, between a groom and a drain-digger. No one can eat for nerves. On the third day the groom asks if you want that bone. A week later the lords are sending down to ask what's so funny.` },
  ],
});
const noBaron = S => flag(S, 'ulric_dead') || flag(S, 'ulric_jailed');
decision({
  id: 'three_hams', kind: 'chain', small: true, title: 'A professional question', scene: 'kitchen', speaker: 'petitioner', speakerName: 'Mungo Lisle, pies', setup: S => (status(S, 'varkald') && status(S, 'merrow') ? {} : null),
  text: S => `Mungo Lisle has run all the way from his pie shop. On Monday a gentleman asked him what you can put in a ham that no one would taste. "So I told him," says Mungo. "He asked so nicely. It was only just now, in the bath." Three hams have come for you since Monday: from Lord Farrant, Lady Ysolde and ${noBaron(S) ? 'Runa Varkald' : 'Baron Ulric'}.`,
  options: [
    { id: 'burn', label: 'Burn all three', hint: 'And three letters to say how good they were.',
      effects: [{ grain: -8, scale: true }, { dread: 2 }, { rel: 3, house: 'merrow' }, { rel: 3, house: 'varkald' }],
      outcome: `You write three charming letters. All three of them are so pleased that they send another ham.` },
    { id: 'givers', label: 'Invite the givers to dine', hint: 'Each to be served his own.',
      effects: [{ gold: -20, scale: true }, { lords: 4 }, { dread: 4 }],
      advocate: 'whisperer', advice: { whisperer: 'I\'d like to be there, please. I\'d like to sit where I can see their forks.' },
      outcome: S => `Lord Farrant has two helpings. The lady's man has three. ${noBaron(S) ? 'Runa Varkald cleans her' : 'The Baron\'s herald cleans his'} plate and asks for the bone. A week later {whisperer} runs the gentleman to earth. He's a rat-catcher. Rats, he says, are terribly fussy.` },
    { id: 'mungo', label: 'What does Mungo think?', hint: 'He has already picked up a fork.',
      effects: [{ commons: 4 }, { grain: 8, scale: true }, { honor: -3 }],
      outcome: `"I'd have to be sure," says Mungo, and pulls up a chair. He's sure by ten o'clock at night. He's dreadfully ill. The physician puts an ear to his stomach, and has seen this before. It's what happens to a man who eats three hams.` },
  ],
});

// ---------------------------------------------------------------------------------------- the orphans

decision({
  id: 'temple_school', kind: 'petition', act: [1, 2], title: 'We have had biters', scene: 'shrine', speaker: 'sarn', speakerName: 'Sister Lucasta, of Dawnspire',
  when: S => S.t >= 4 && S.t <= 22 && !war(S, 'sarn') && !!status(S, 'sarn'),
  text: S => `Dawnspire will school every orphan in the March, for nothing. Sister Lucasta has brought carts, with cushions. There are thirty of them in your almshouse, in eight beds. ` + (home(S) ? `Liora has her arms folded. ` : `The matron has already packed. `) +
    `One of the thirty is Kitty, who's seven, and has just bitten Sister Lucasta to the bone. "We've had biters," says Sister Lucasta kindly, and holds out the other hand.`,
  options: [
    { id: 'send', label: 'Send them', hint: 'Letters, sums, and a bed each.', agenda: 'sarn',
      effects: [{ grain: 14, scale: true }, { keepers: 6 }, { rel: 10, house: 'sarn' }, { commons: -5 }], hidden: [{ later: 'kitty_letter', in: 4 }],
      advice: { whisperer: 'I\'ve seen where they sleep now, {grace}. I\'d put them on the carts myself.' },
      outcome: S => `Kitty goes in the last cart, next to the driver. On the way through she gets hold of the gatepost. ` + (home(S) ? `Liora` : `The matron`) + ` has to take her fingers off it, one at a time, saying what a treat it's going to be.` },
    { id: 'school', label: 'A school here, then', hint: 'You will need a roof and a teacher.',
      effects: [{ gold: -60, scale: true }, { commons: 7 }, { honor: 3 }],
      advocate: 'whisperer', advice: { whisperer: 'One hears a town through its children. I should miss them.' },
      outcome: `It has a roof before the year's out, most of it. The teacher's a retired sergeant called Lum, who only knows three things. Within the year thirty children can read a map, sharpen anything, and swear in Merrow.` },
    { id: 'no', label: 'They aren\'t mine to give', hint: 'Thirty in eight beds.',
      effects: [{ commons: 4 }, { keepers: -5 }, { rel: -5, house: 'sarn' }, { grain: -6, scale: true }],
      outcome: `Sister Lucasta leaves you the cushions. That night the rain comes in through the almshouse roof. They sleep in one heap, with Kitty on the outside, and in the morning there's a baker at the door, holding his thumb, who says he'll take that one.` },
  ],
});
decision({
  id: 'kitty_letter', kind: 'chain', small: true, title: 'I like the porridge', scene: 'window', speaker: 'none',
  text: `Thirty letters from Dawnspire, one from each orphan, in a beautiful hand. "I am well. I am warm. We rise at five and are useful. I like the porridge. Thank you for sending me." {whisperer} has put them side by side. They're the same letter, to the comma. One of them has a corner missing. You hold it up to the window. Those are teeth.`,
  options: [
    { id: 'fetch', label: 'Fetch Kitty home', hint: 'The other twenty-nine will watch the cart go.',
      effects: [{ gold: -15, scale: true }, { commons: 5 }, { rel: -7, house: 'sarn' }, { keepers: -3 }],
      outcome: `She curtsies. She can do long division, and she says thank you to doors. She sleeps with her hands outside the covers. In the seventh week the baker's boy takes her bun, and you can hear him from the keep. They send for a cake.` },
    { id: 'visit', label: 'Go and see for yourself', hint: 'They will be so pleased to have you.',
      effects: [{ rel: 6, house: 'sarn' }, { honor: 4 }, { lords: -4 }],
      outcome: `There's a bed each. The porridge is good. You try all afternoon to find the thing that's wrong with it. "Are you happy here?" you ask them. "Yes, thank you," say thirty children, and wait to see if you have another one.` },
    { id: 'file', label: 'They\'re warm. They\'re fed', hint: 'It says so thirty times.',
      effects: [{ keepers: 4 }, { rel: 5, house: 'sarn' }, { grain: 8, scale: true }, { commons: -4 }],
      advocate: 'chancellor', advice: { chancellor: 'I went to a school like that. I was never late again.' },
      outcome: `There are thirty more at midsummer, and thirty at the new year. The hand gets better every time. By the third bundle you can't find a corner missing on any of them. You go through it twice.` },
  ],
});

// ---------------------------------------------------------------------------------------- the barns
decision({
  id: 'locked_granary', kind: 'petition', act: [1, 2], title: 'You can smell it', scene: 'burning', speaker: 'petitioner', speakerName: 'Moll Kite, of Tallow Row',
  when: S => S.t >= 2 && (S.res.grain <= 25 || winter(S)),
  text: `"You stand in the road and you can smell the bloody barley!" Moll Kite has a baby on one arm and a crowbar in her other hand, and two hundred people behind her with torches. Lord Garrick's barns are full to the roof. He won't sell till the end of the month. He has a chart. He's up on the wall there, explaining the chart.`,
  options: [
    { id: 'seize', label: 'Open the barns', hint: 'Every lord with a barn will hear of it.',
      effects: [{ grain: 18, scale: true }, { commons: 8 }, { lords: -11 }],
      advocate: 'marshal', advice: { marshal: 'I can hold that gate or open it. My lads have mothers in that crowd.' },
      outcome: `Moll Kite goes in first, yelling, and comes out quiet. There's one row of sacks, all along the front. Behind that there are planks, painted yellow. Lord Garrick has come down off the wall. "I do have a chart," he says.` },
    { id: 'buy', label: 'Buy it, on the bank', hint: 'The Merrow Bank is never shut.', agenda: 'merrow',
      effects: [{ grain: 24, scale: true }, { debt: 70 }, { lords: 6 }, { rel: 4, house: 'merrow' }], hidden: [{ later: 'garrick_boards', in: 1 }],
      advice: { chancellor: 'The bank will lend by return. No lord robbed, and everyone fed by Friday.' },
      outcome: `He's delighted. It bears out the chart, he says. But he won't let your carters into the barns. He carries out every sack himself, all night, in his good coat, a man of sixty, and he shuts the door behind him each time.` },
    { id: 'dine', label: 'Dine with him. On nothing', hint: 'A table in the road, and two empty plates.',
      effects: [{ grain: 9, scale: true }, { commons: 6 }, { honor: 2 }, { lords: -5 }], hidden: [{ later: 'garrick_boards', in: 1 }],
      advocate: 'chancellor', advice: { chancellor: 'He can stand to be hated, that one. I don\'t believe he\'s ever been watched.' },
      outcome: `He has to sit, since you're sitting. Two hundred people come up close to watch you both have no dinner. You ask him to pass the salt. Around three his stomach starts making speeches. He sends for the key.` },
  ],
});
decision({
  id: 'garrick_boards', kind: 'chain', small: true, title: 'Painted yellow', scene: 'crypt', speaker: 'petitioner', speakerName: 'Lord Garrick, by the back stairs',
  text: `Lord Garrick has come up the back way with a candle. The barns weren't full. There was one row of sacks, along the front. The rest is boards, and he painted them himself. He has had nothing for two years. "They all think that I'm a monster," he says. "They mustn't find out I'm not." The bank would come. So would the sympathy.`,
  options: [
    { id: 'keep', label: 'Keep his secret', hint: 'He will need someone to shout at him in public.',
      effects: [{ lords: 7 }, { loyalty: 3, seat: 'chancellor' }, { honor: -2 }, { commons: -2 }],
      outcome: `You denounce him in the square on Sunday, with your fist. He sneers at everyone, and it's a terrible sneer, he has no gift for it. That night he sends you a cheese, to say thank you. It's a small one.` },
    { id: 'tell', label: 'Tell them he\'s poor', hint: 'He has asked you for one thing.',
      effects: [{ commons: 5 }, { honor: 3 }, { lords: -7 }],
      advocate: 'whisperer', advice: { whisperer: 'It is worth more told than kept, {grace}. I\'m sorry to know that.' },
      outcome: `The next morning there's a loaf on his wall. Then there's an onion. Then Moll Kite comes up the drive with the baby and a hot pie, and hammers on his front door, and he hides from her behind the boards till dark.` },
    { id: 'lend', label: 'Lend him the seed', hint: 'He has the land. He has run out of everything else.',
      effects: [{ grain: -10, scale: true }, { gold: -15, scale: true }, { lords: 6 }, { commons: 3 }],
      outcome: `He ploughs it himself, by moonlight, so as not to be seen. Everyone can see him. They stand along the hedge in the dark, and when the plough sticks he can hear a whole village trying not to say anything.` },
  ],
});

// ---------------------------------------------------------------------------------------- the silver
decision({
  id: 'deep_vein', kind: 'petition', act: [1, 2], title: 'Put your ear on it', scene: 'crypt', speaker: 'petitioner', speakerName: 'Kester Rudd, a foreman',
  when: S => S.t >= 6 && owns(S, 'cinderfell'), setup: () => ({ p: 'cinderfell' }),
  text: `You're half a mile under the hill behind {p}, with a candle on your hat. Kester Rudd wanted you to see it. It's silver, as wide as his arm, going straight back into the rock. The men are on shares, and they're all grinning. Then he takes your hand and lays it flat on the prop. "That's her talking," says Kester. The prop is humming.`,
  options: [
    { id: 'dig', label: 'Dig', hint: 'Better than even. The men want to.',
      effects: [{ commons: 2 }, { do: 'roll', odds: 0.6, win: 'vein_silver', lose: 'vein_fall', in: 1, why: 'If the roof holds, there is silver. If it doesn\'t, there are men under it.' }],
      outcome: `They cheer, but quietly, with their caps off, so as not to annoy her. On the way up Kester shows you his boy Nye, who's fourteen and has the lightest pick.` },
    { id: 'shore', label: 'Shore it up first', hint: 'Half a wood, and no shares until it is done.',
      effects: [{ mat: -22, scale: true }, { commons: -3 }, { grant: 'mine', p: 'ctx' }],
      advocate: 'marshal', advice: { marshal: 'I\'ve dug men out before. You find the caps first. Shore it, {grace}.' },
      outcome: `It takes all season and every oak in the lower wood, and the men curse you at each one. When it's finished Kester puts your hand on the new prop. You can't feel anything. "She's sulking," he says.` },
    { id: 'bank', label: 'Let Merrow engineers do it', hint: 'The bank would hold the plans.', agenda: 'merrow',
      effects: [{ gold: 90, scale: true }, { debt: 60 }, { rel: 6, house: 'merrow' }, { commons: -4 }],
      advice: { chancellor: 'They have pumps, and iron props. We have candles. I know which I\'d stand under.' },
      outcome: `They come with a pump, and brass instruments, and forty yards of their own rope. No one is hurt. In the evenings the engineers draw. It's a lovely piece of draughtsmanship, and it goes a good way past the silver, to underneath your keep.` },
    { id: 'close', label: 'Close it', hint: 'Every man here will know what he lost.',
      effects: [{ honor: 3 }, { commons: -5 }],
      outcome: `They brick it up. That Sunday, and most Sundays, there are families on the hill with a picnic, sitting on top of it. They point out to each other where it goes.` },
  ],
});
decision({
  id: 'vein_silver', kind: 'chain', small: true, title: 'Ninety feet further', scene: 'window', speaker: 'petitioner', speakerName: 'Kester Rudd, a foreman',
  text: `It held. There's silver all over your table, black, and heavier than it looks. Kester Rudd has bought a hat. His men have bought hats. They've also bought a cow each, on credit, against the next ninety feet. The prop has stopped humming, he says. He tells you that twice. He says that he doesn't like it when she goes quiet.`,
  options: [
    { id: 'stop', label: 'Stop there', hint: 'Someone will have to give back the cows.',
      effects: [{ gold: 90, scale: true }, { commons: -5 }, { honor: 3 }],
      advocate: 'chancellor', advice: { chancellor: 'We have won once. I should like us to be people who only did it once.' },
      outcome: `Nothing falls down. That's the trouble. The prop holds, and every pay day some man works out on the wall what he'd have had. Kester tells them that she'd have come down. He can't prove it. He has had to sell the hat.` },
    { id: 'again', label: 'Ninety feet, then', hint: 'Worse than even, now.',
      effects: [{ gold: 110, scale: true }, { commons: 4 }, { do: 'roll', odds: 0.4, win: 'vein_out', lose: 'vein_fall', in: 1, why: 'If the roof holds, they come up rich. If it doesn\'t, there are men under it.' }],
      outcome: `Kester takes his hat off and leaves it on your table. He says that he'll be back for it. "I'm not being funny," he says. "It cost eight pence."` },
  ],
});
decision({
  id: 'vein_out', kind: 'chain', small: true, title: 'Home all day', scene: 'village', speaker: 'petitioner', speakerName: 'Lettice Rudd, the foreman\'s wife',
  text: `"Put him back down!" says Lettice Rudd. She has a fur collar on, and a cow outside. The silver's finished. They got to the end of it, no one died, and the whole gallery's rich, so now they're at home. "He's moved my dresser," she says. "Twice! He's up at five, sitting there in the bloody hat. Find them a hole, or I'll dig one."`,
  options: [
    { id: 'hole', label: 'Find them a hole', hint: 'There is nothing in the next hill but hill.',
      effects: [{ gold: 70, scale: true }, { commons: 6 }],
      outcome: `They all know that there's nothing in it. They go down at five and come up at six, black to the eyes, and eat standing up. The props are the best you've ever seen. Kester has carved ivy round the tops.` },
    { id: 'wall', label: 'They can mend the walls', hint: 'They have only ever built downwards.',
      effects: [{ gold: 30, scale: true }, { fort: 1, p: 'ctx' }, { commons: 2 }],
      advocate: 'marshal', advice: { marshal: 'Twenty men who can put up stone and don\'t want paying. Quick, before she calms down.' },
      outcome: `They start with the footings. Then they want to see what's under the footings. It's a good wall, when it's done, and it goes up fourteen feet. It also goes down thirty, with steps.` },
    { id: 'rich', label: 'Rich men stay at home', hint: 'The rest of the wives are in the yard.',
      effects: [{ gold: 120, scale: true }, { commons: -6 }],
      outcome: `Three of them open inns, side by side, so as to have somewhere to be at five in the morning. No one drinks in any of them but the other two. Lettice Rudd has had the dresser nailed to the wall.` },
  ],
});
decision({
  id: 'vein_fall', kind: 'chain', small: true, title: 'Knocking', scene: 'ruin', speaker: 'petitioner', speakerName: 'Kester Rudd, a foreman',
  text: `It came down on the early shift. There are seven of them behind it, and they're knocking. One of the seven is Kester Rudd's boy, Nye. The roof on this side is still dropping in handfuls. Twenty men have picked up their shovels. Kester is in front of them with his arms out. "You're the only one they'll listen to," he says. "Tell them no."`,
  options: [
    { id: 'dig', label: 'Let them dig', hint: 'Twenty in, for seven.',
      effects: [{ commons: 7 }, { manpower: -3 }, { lords: -3 }],
      outcome: `They get a hole through at dawn, the width of a boy. Nye comes out of it, and two more. Then it comes down again. Kester has his son by the shirt. He's counting the men who went in, and he doesn't get to twenty.` },
    { id: 'no', label: 'Tell them no', hint: 'You will all have to stand there and hear it.',
      effects: [{ dread: 5 }, { honor: 5 }, { commons: -8 }],
      advocate: 'marshal', advice: { marshal: 'It should come from you. If he says it, he\'ll have said it for good.' },
      outcome: `They put down the shovels. Kester gets a hammer, and goes up to the rock, and knocks back. He does the tune that they sing on pay day. He keeps on with it all night, and then he's only listening, and then he starts again.` },
    { id: 'stonekin', label: 'Fetch the Stonekin', hint: 'They\'re two days off, and they don\'t run.', req: S => (!status(S, 'stonekin') || war(S, 'stonekin') ? 'There is no one at Highdelve who would come.' : null),
      effects: [{ gold: -40, scale: true }, { rel: 6, house: 'stonekin' }, { commons: 3 }, { manpower: -1 }],
      outcome: `Five old women come, with wedges. They listen to the rock for an hour, and Kester has to be held. Then they take out one stone. There are six men behind it, and Nye, holding up one of them, who's dead. He won't be told.` },
  ],
});

// ---------------------------------------------------------------------------------------- the count
decision({
  id: 'the_count', kind: 'petition', act: [1, 2], title: 'Some remarks', scene: 'council', speaker: 'petitioner', speakerName: 'Nicodemus Lamb, a clerk',
  when: S => S.t >= 1 && S.t <= 12 && owns(S, 'lastlight'), setup: () => ({ p: 'lastlight' }),
  text: `Nicodemus Lamb, a clerk, has prepared some remarks. There are thirty-seven pages of them. On page twelve it emerges that no one has ever counted the people in the March. You know what they owe, and how many pigs they have. He'd need a mule, and a year. {marshal} is asleep. "I was coming to that," says Nicodemus Lamb, and turns to page thirteen.`,
  options: [
    { id: 'count', label: 'Give him a mule', hint: 'The lords will have to say how many tenants they\'ve got.',
      effects: [{ gold: -25, scale: true }, { manpower: 2 }, { lords: -5 }, { honor: 3 }], hidden: [{ later: 'count_short', in: 4 }],
      advocate: 'chancellor', advice: { chancellor: 'I listened to all of it. I\'ve waited thirty years for that man.' },
      outcome: `There's a letter every week. "Reedwick, two hundred and twelve. Was bitten by a dog. Reedwick, two hundred and thirteen, the owner of the dog having come out from behind the door."` },
    { id: 'grain', label: 'Count the barley instead', hint: 'It keeps still.',
      effects: [{ grain: 15, scale: true }, { lords: -6 }],
      outcome: `He's back in a month with a table. By the returns, Lord Denholm's household gets through a cow a day and two hundred loaves. There are only the two of them. Some carts come round from Lord Denholm that evening, with things that he'd overlooked.` },
    { id: 'self', label: 'They can count themselves', hint: 'Every village will send in a number.',
      effects: [{ commons: 4 }, { lords: 3 }, { honor: -2 }],
      outcome: `Candle Ford sends in six hundred. Reedwick, which can't stand Candle Ford, sends in eight. A place called Nether Ness, which isn't on your map, writes, "Seven." Later in the year a man walks thirty miles with another letter from Nether Ness. "Eight."` },
  ],
});
decision({
  id: 'count_short', kind: 'chain', small: true, title: 'One page', scene: 'waste', speaker: 'petitioner', speakerName: 'Nicodemus Lamb, a clerk', setup: S => (owns(S, 'lastlight') ? {} : null),
  text: S => `Nicodemus Lamb is back, with one page. By the christenings there should be three hundred and twelve people on the hill farms above {p}. He has been round twice, and he makes it two hundred and fifty-six. "The beds had been slept in," he says. "They'd left the dogs." He has lost his place. ` +
    (revealed(S) ? `You could tell him where they are.` : `He'd be glad to be told that he can't add.`),
  options: [
    { id: 'soldiers', label: 'Send him back, with soldiers', hint: 'He has asked if he needs to go.',
      effects: [{ gold: -15, scale: true }, { honor: 4 }, { unrest: -4, p: 'ctx' }],
      advocate: 'marshal', advice: { marshal: 'Fifty-six people is a company, {grace}. I\'d notice if I\'d lost a company.' },
      outcome: `They find one farm that he'd missed. There's an old woman there, and a table laid for six. The others have only stepped out for some air, she says. She has kept their dinner warm. No one can tell any more what it was.` },
    { id: 'big', label: 'Put three hundred and twelve', hint: 'Taxes and nerves both run on that number.',
      effects: [{ gold: 30, scale: true }, { lords: 5 }, { honor: -5 }],
      advocate: 'chancellor', advice: { chancellor: 'A roll is what people owe. It has never been a list of who is in.' },
      outcome: `At quarter day the tax comes in from the hill farms, for three hundred and twelve. You ask how. The neighbours have been paying for the others. They didn't want them to come home and be in trouble.` },
    { id: 'names', label: 'Read out the names', hint: 'In the chapel, all fifty-six.',
      effects: [{ commons: 6 }, { keepers: 3 }, { unrest: 6, p: 'ctx' }, { lords: -3 }],
      outcome: `He has no voice for it. He does it farm by farm, with ages, on one note, and there isn't a cough. When he has finished he asks if he has left anybody out. Eight hands go up.` },
  ],
});

// ---------------------------------------------------------------------------------------- the wolves
decision({
  id: 'wolf_winter', kind: 'petition', act: [1, 2], title: 'Ever so frightened', scene: 'snow', speaker: 'petitioner', speakerName: 'Ned Lugg, a cowman\'s son',
  when: S => winter(S) && !revealed(S) && owns(S, 'harrowdale'), setup: () => ({ p: 'harrowdale' }),
  text: `Ned Lugg isn't quick, and he has had a wonderful morning. There was a wolf in with the calves, so he went in and shut the door, to stop it getting out. "It was ever so frightened," says Ned. That's the sixth byre in {p} this week. They're coming down as far as the wells. His father makes him roll up his sleeve.`,
  options: [
    { id: 'hunt', label: 'Call out the lords', hint: 'With horses, over the winter wheat.',
      effects: [{ lords: 8 }, { grain: -10, scale: true }, { commons: -3 }],
      outcome: `They get seven wolves, two hounds, and a cow that Lord Farrant took for something else in the dusk. They've been over every field in the valley, at the gallop, in a line. A deputation of farmers asks if they could have the wolves back.` },
    { id: 'bounty', label: 'A penny an ear', hint: 'An ear is only an ear.',
      effects: [{ gold: -25, scale: true }, { commons: 6 }],
      advocate: 'marshal', advice: { marshal: 'Pay the men who live there. They know which door it comes in by.' },
      outcome: `By the thaw you've paid for six hundred ears. There can't have been more than sixty wolves. It's peaceful, though. You ride through Candle Ford at midnight, right down the middle of the street, and not one dog barks.` },
    { id: 'feed', label: 'Feed them', hint: 'Dead horses, at the edge of the wood.',
      effects: [{ mat: -6, scale: true }, { rel: 9, house: 'hollin' }, { commons: -3 }, { lords: -4 }, { honor: 2 }],
      outcome: `The lords say it's an insult, the farmers say it's a waste, and the glue-maker is beside himself. The wolves come as far as the horse, and eat, and go home. Ned's up there most evenings. He has told them their names.` },
    { id: 'fire', label: 'A ring of fire', hint: 'Round every farm. Hollin will see it from the forest.', agenda: 'sarn',
      effects: [{ ember: -2 }, { commons: 7 }, { keepers: 5 }, { rel: -5, house: 'hollin' }],
      advice: { whisperer: 'No one bitten, and nothing killed. It\'s the only kind answer on the table, {grace}.' },
      outcome: `The Keepers carry it out in iron baskets. All over {p} the snow runs off the roofs. The wolves sit down at the edge of the light and sing, and people bring chairs out to listen. By morning there are primroses along the ditch.` },
  ],
});

wall({ who: 'the camp', when: S => chose(S, 'names_on_roll') === 'no', text: 'The camp on the north road is empty. The minutes are pinned to the school door. "Item one: to leave. Carried."' });
wall({ who: 'the patrol', when: S => chose(S, 'lost_patrol') === 'let' && chose(S, 'patrol_mother') !== 'fetch', text: 'The five who came back are standing together, by the stair. They keep leaving a space, and closing it up again.' });
wall({ who: 'Kester', when: S => chose(S, 'vein_fall') === 'no', text: 'Kester Rudd is on his own at the far end. He keeps knocking on the stone. No one asks him to stop.' });
wall({ who: 'Godric', when: S => chose(S, 'cousin_crown') === 'hang', text: 'There are ducks all along the north wall. The company there won\'t have them moved. They\'ve been told whose they were.' });
wall({ who: 'Mab', when: S => !!chose(S, 'nurses_son'), text: 'Mab Kettle has come up without being asked. She\'s going along the line, doing up collars.' });
wall({ who: 'Nesta', when: S => chose(S, 'beacon_daughter') === 'both' && chose(S, 'beacon_false') !== 'law', text: 'Nesta Loy has carried Lionel up the steps on her back. He says that she hums. She says that he could walk.' });
wall({ who: 'Midge', when: S => ['do_him', 'buy'].indexOf(chose(S, 'fools_husband')) >= 0, text: 'Midge is being Lord Denholm putting on a helmet. She has had her back to the stairs all evening.' });
wall({ who: 'Ned', when: S => chose(S, 'wolf_winter') === 'feed', text: 'Ned Lugg has brought something large on a rope. He says it\'s a dog. It has the parapet to itself.' });
wall({ who: 'Kunz', when: S => chose(S, 'sausage_truce') === 'let', text: 'Kunz the Varkalder has got a pan going by the third brazier. There\'s a slate up. Tonight it says, "No charge."' });
wall({ who: 'Garrick', when: S => chose(S, 'garrick_boards') === 'tell', text: 'Lord Garrick is eating half a pie, where everyone can see. Moll Kite has the other half, and the crowbar.' });
