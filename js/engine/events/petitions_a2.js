// Court petitions, second pack: invented names begin with D, E or F.
import { decision, wall } from '../events.js';
import { chose, flag, owns, revealed, status, winter } from '../data/storylib.js';
import { standsIn } from '../data/houses.js';

const autumn = S => S.t % 4 === 2, summer = S => S.t % 4 === 1, spring = S => S.t % 4 === 0;

// ---------------------------------------------------------------------------------------- the leg
decision({
  id: 'sergeants_land', kind: 'petition', act: [1, 2], title: 'What was in the leg', scene: 'council', speaker: 'petitioner', speakerName: 'Sergeant Dunstan Flint',
  when: S => S.t >= 2,
  text: `Sergeant Flint has taken his leg off and put it on your table. It's oak, and hollow, and the paper in it is in your father's hand: ground of his own for every man who marched to Eskarne. It isn't signed. "He'd sign once we were all home, he said. Well, there's sixty outside, and that's all there's going to be. Where's my bloody field?"`,
  options: [
    { id: 'swear', label: 'Swear it, out loud', hint: S => (flag(S, 'vow') === 'restorer' ? 'You swore to win the land back. Here is who for.' : 'It takes five provinces to find that much ground.'),
      effects: [{ oath: 'veterans_land' }, { commons: 4 }, { lords: -4 }], hidden: [{ later: 'sergeants_liars', in: 5 }],
      advocate: 'marshal', advice: { marshal: 'Every man you ever ask to fight will want to know how this came out.' },
      outcome: `He has you sign it. Then he has {chancellor} sign it, and the page, and a man who had come about the drains. The other fifty-nine are out in the yard, in the rain, already fighting over who gets the one with the stream.` },
    { id: 'coin', label: 'Coin, here and now', hint: 'Sixty old soldiers, and a town full of inns.',
      effects: [{ gold: -50, scale: true }, { commons: 4 }], hidden: [{ later: 'sergeants_liars', in: 5 }],
      outcome: `Flint takes it for all sixty, in one bag, and asks you for a guard as far as the gate, because he knows what they're like. By Saturday there isn't a drop left in Cinderfell. One of them has bought a bear.` },
    { id: 'unsigned', label: 'It isn\'t signed', hint: 'He can read. He knows that.',
      effects: [{ lords: 6 }, { honor: -4 }, { commons: -3 }], hidden: [{ later: 'sergeants_leg', in: 4 }],
      advocate: 'chancellor', advice: { chancellor: 'A promise with no name at the bottom is only handwriting.' },
      outcome: `He straps the leg back on, with the whole council watching, one buckle and then the next. "No," he says, when he has got to the last of them. "I never signed nothing neither. I just went."` },
  ],
});
decision({
  id: 'sergeants_liars', kind: 'chain', small: true, title: 'The long line', scene: 'hall', speaker: 'petitioner', speakerName: 'Sergeant Dunstan Flint',
  text: (S, c) => `Sixty men came back from Eskarne. ` + (c.k === 'coin' ? `You paid them. ` : `You swore them land. `) + `Today there are two hundred in the yard, and Flint has put them in two lines. The long one is telling everybody about the white horses. The short one can't remember, and is there a privy? "You want the short one," says Flint. "I charged the others a penny each to get in."`,
  options: [
    { id: 'short', label: 'Only the short line', hint: 'You\'ll have to send a hundred and forty home.',
      effects: [{ honor: 5 }, { commons: -4 }, { lords: 2 }],
      outcome: `The long line goes home, shouting. One old man stays where he is. He wasn't at Eskarne, he says. His boy was. He'd got the rest of it by heart, over the years, from anyone who would tell him.` },
    { id: 'all', label: 'Feed the whole yard', hint: 'They wanted it badly enough to lie.',
      effects: [{ gold: -30, scale: true }, { commons: 8 }, { lords: -4 }],
      outcome: `At supper a man from the long line tells them about the white horses, and he weeps, and so does half the hall. One of the sixty leans across to Flint. "Were there horses?" he says. "No," says Flint. "Pass the mustard."` },
    { id: 'cell', label: 'Put Flint in a cell', hint: 'There\'s a fortune in pennies in that leg.',
      effects: [{ gold: 12, scale: true }, { dread: 4 }, { lords: 4 }, { commons: -5 }],
      outcome: `He goes quietly, except that he jingles. By suppertime it turns out that the gaoler was at Eskarne. He can tell you all about the white horses.` },
  ],
});
decision({
  id: 'sergeants_leg', kind: 'chain', small: true, title: 'Next to the money', scene: 'village', speaker: 'marshal',
  text: `Wherever your recruiting table goes, Sergeant Flint comes too. He unstraps his leg, and lays it on the table next to the money, and doesn't say a word. {marshal} has been through the law, and there's nothing against it. At Candle Ford they didn't get a single man. At Reedwick they got one, and he had thought that they were selling legs.`,
  options: [
    { id: 'sign', label: 'Sign the old paper', hint: 'He has it with him. He has brought ink.',
      effects: [{ oath: 'veterans_land' }, { honor: 4 }, { lords: -4 }, { manpower: 1 }],
      outcome: `He blows on your name until it's dry. Then the paper goes into the leg, and the leg goes on to the sergeant, and he turns round and tells the next boy in the queue to stand up straight, he isn't a bloody washing line.` },
    { id: 'hire', label: 'Hire him to recruit', hint: 'He will tell them what it was like.',
      effects: [{ gold: -20, scale: true }, { manpower: 3 }, { lords: -2 }],
      advocate: 'marshal', advice: { marshal: 'They don\'t trust a man with all his fingers. I never did.' },
      outcome: `"It's cold, the food is muck, and you'll lose bits," says Flint. "Next." The crown has never spoken to them like that. They're standing three deep. One lad asks him which bits, and Flint has a think, and tells him.` },
    { id: 'take', label: 'Take the leg away', hint: 'He can\'t very well run after it.',
      effects: [{ dread: 5 }, { manpower: 2 }, { commons: -7 }],
      outcome: `It goes into the armoury, with a label on. At the next fair there are seven old men beside your table, each with one trouser leg pinned up. Two of them aren't missing one. They've got it bent up behind, and it's killing them.` },
  ],
});

// ---------------------------------------------------------------------------------------- the cake
decision({
  id: 'harvest_deserter', kind: 'petition', act: [1, 2], title: 'A cake for the sergeant', scene: 'hall', speaker: 'petitioner', speakerName: 'A sergeant, in a rage',
  when: S => S.t >= 2 && autumn(S),
  text: `Dickon Fell walked off from his company in the second week of harvest, got his mother's barley in, and walked back. He's burnt brown. He has brought the sergeant a cake. The sergeant hanged two lads for this last year, and they had to be dragged back by the hair. "Why did you come BACK?" he shouts. "You stupid, stupid boy!"`,
  options: [
    { id: 'hang', label: 'Hang him like the others', hint: 'There are two mothers who will be watching.',
      effects: [{ dread: 7 }, { lords: 6 }, { commons: -8 }],
      outcome: `The sergeant ties it himself, since he tied the other two. Dickon lifts his chin out of the way, to help him. They find the cake at suppertime, on the guardroom table, with one slice cut.` },
    { id: 'lash', label: 'Twenty lashes', hint: 'Then everybody knows what a harvest costs.',
      effects: [{ dread: 3 }, { lords: 2 }, { commons: -3 }], hidden: [{ later: 'lash_queue', in: 4 }],
      advocate: 'marshal', advice: { marshal: 'He walked back. Take the skin off him, and then, for pity\'s sake, promote him.' },
      outcome: `He counts them himself, because the drummer gets lost after twelve. In the morning he's at drill, standing oddly. All that week men come and lean on the end of his bunk. How many acres was that, they ask him, for the twenty?` },
    { id: 'leave', label: 'Harvest leave, for everyone', hint: 'Every autumn. The barracks will be empty.', agenda: 'dravane',
      effects: [{ grain: 12, scale: true }, { commons: 6 }, { lords: -6 }],
      advice: { marshal: 'A man who has just been home knows what he\'s guarding. Let them all go.' },
      outcome: `They go off down the road singing. The sergeant stays behind with a hundred empty beds. He has asked the clerk for some paper. He is writing to two women in Harrowdale, to tell them that there's a new rule.` },
  ],
});
decision({
  id: 'lash_queue', kind: 'chain', small: true, title: 'Theirs now, please', scene: 'field', speaker: 'marshal',
  text: `The first morning of harvest, and there's a queue at the whipping post. It goes round the stable and out of the gate: a hundred and thirty men with their shirts over their arms. They've worked it out. Dickon Fell got twenty for going home. They want theirs now, please, before the dew's off. The man with the whip has asked for an assistant.`,
  options: [
    { id: 'go', label: 'Tell them to go home', hint: 'All of them. With their shirts on.',
      effects: [{ grain: 12, scale: true }, { commons: 7 }, { lords: -7 }],
      outcome: `They don't believe it. They hang about by the gate, in case it's a trick, and you have to send Dickon out to go first. He walks as far as the bridge, turns round, and does a cartwheel.` },
    { id: 'give', label: 'Give them what they\'re owed', hint: 'A hundred and thirty times twenty.',
      effects: [{ grain: 12, scale: true }, { dread: 7 }, { commons: -7 }, { lords: 3 }],
      outcome: `By the sixtieth man he's hitting them about as hard as you'd beat a rug. They thank him, one after another, and set off over the fields. That year the sacks come in with pink on them, where they were carried.` },
    { id: 'raise', label: 'Make it sixty lashes', hint: 'That ought to shorten the queue.',
      effects: [{ lords: 5 }, { dread: 3 }, { grain: 8, scale: true }, { commons: -3 }],
      advocate: 'chancellor', advice: { chancellor: 'If a thing sells out in one morning, {grace}, it was too cheap.' },
      outcome: `They go behind the stable to talk it over. Then they send you Dickon Fell, as a man with experience, and he has an offer. Thirty-five, he says. And they'll do your barley first.` },
  ],
});

// ---------------------------------------------------------------------------------------- the watch at Lastlight
decision({
  id: 'wives_on_wall', kind: 'petition', act: [1, 2], title: 'Men of modest reach', scene: 'wall', speaker: 'petitioner', speakerName: 'The captain at Lastlight',
  when: S => S.t >= 1 && !spring(S) && owns(S, 'lastlight'), setup: () => ({ p: 'lastlight' }),
  text: `Not one man late, not one asleep. The captain at {p} has never had such a watch, and he thought he'd better find out why. It's the wives. They have stood it since the thaw, in their husbands' helmets. The husbands are in the inn. "It stinks in here," says one of them, Edda Fitch, from inside hers.`,
  options: [
    { id: 'rolls', label: 'Put them on the rolls', hint: 'Their own names. Their own wages.',
      effects: [{ gold: -14, scale: true }, { manpower: 2 }, { commons: 5 }, { lords: -7 }], hidden: [{ later: 'best_shot', in: 5 }],
      outcome: `The husbands are struck off. At sunset they're all out in the lane, sober, wanting to know what a man is supposed to do with himself of an evening. Edda Fitch tells them. There are five children, two cows and the roof.` },
    { id: 'home', label: 'Send them home', hint: 'The men took your penny. Let them earn it.',
      effects: [{ lords: 6 }, { honor: 2 }, { commons: -5 }],
      outcome: `The men go up that same night. Two of them fall off, on the inside, luckily. The women lie awake at home through the hours when they used to be on, and hear them fall.` },
    { id: 'bows', label: 'Send up better bows', hint: 'And no questions. The rolls can stay as they are.',
      effects: [{ gold: -22, scale: true }, { manpower: 2 }, { commons: 3 }, { honor: -2 }], hidden: [{ later: 'best_shot', in: 5 }],
      advocate: 'marshal', advice: { marshal: 'I have seen nothing, and I\'d like to see more of it.' },
      outcome: `They're cut for a shorter arm. The order says that they are for men of modest reach. The husbands sign for them, and carry them as far as the corner.` },
  ],
});
decision({
  id: 'best_shot', kind: 'chain', small: true, title: 'A hundred and twenty paces', scene: 'waste', speaker: 'petitioner', speakerName: 'The captain at Lastlight',
  setup: S => (owns(S, 'lastlight') ? { p: 'lastlight' } : null),
  text: `Edda Fitch is the best shot on the wall at {p}. On Tuesday something came up to the gate out of the fog. She challenged it three times, as she's ordered to, and hit it at a hundred and twenty paces. It was her husband, coming home from the inn the wrong way. What did she call out, exactly? "'Is that you, Ern?'" says Edda.`,
  options: [
    { id: 'rule', label: 'Three times is the rule', hint: 'Every husband in {p} is listening.',
      effects: [{ commons: 3 }, { dread: 3 }, { honor: -4 }],
      outcome: (S, c) => (c.k === 'bows' ? `The rolls still say that it was Ern Fitch on watch that night. So he came up to the gate, and challenged himself three times, and got no answer. The captain writes it all down. He goes through two pens.`
        : `She's back on the wall that night. The inn at {p} has taken to closing at ten. It hasn't been asked to. The men all leave together, holding a lantern, singing, so that there can't be any mistake.`) },
    { id: 'try', label: 'Try her for it', hint: 'The whole watch will have to swear.',
      effects: [{ lords: 5 }, { honor: 3 }, { commons: -5 }],
      advocate: 'whisperer', advice: { whisperer: 'She can take the left eye off a scarecrow, I\'m told. Or the right. To order.' },
      outcome: `The women of the watch come down in a cart, and swear one after another that what they saw was a wolf. You'd have had to believe it, but for the youngest, who wanted to be a help. "It had a hat on," she says.` },
    { id: 'ask', label: 'Ask her if she knew', hint: 'Send the captain out first.',
      effects: [{ honor: 2 }, { lords: -3 }, { commons: 2 }],
      outcome: `She takes her helmet off to answer. "He walked with his left arm out," says Edda. "For the wall. Even where there wasn't one." Then she puts it on again and does up the strap, because she isn't off until seven.` },
  ],
});

// ---------------------------------------------------------------------------------------- the stable
const baron = S => status(S, 'varkald') && status(S, 'varkald') !== 'war' && !flag(S, 'ulric_dead') && !flag(S, 'ulric_jailed') && !owns(S, 'tollgate');
decision({
  id: 'sick_horses', kind: 'petition', act: [1, 2], title: 'What came out of Duchess', scene: 'burning', speaker: 'petitioner', speakerName: 'Felix, the head groom',
  when: S => S.t >= 3 && !!baron(S),
  text: `Felix has brought you his handkerchief, open. That came out of Duchess, he says, and it's glanders. Six of them have it. Thirty haven't, or haven't yet. He wants the stable burned tonight, with the straw and the harness and those six. There's a dealer from Tollgate in the yard, though, buying for the Baron. He's cheerful, he's short-sighted, and he pays cash.`,
  options: [
    { id: 'burn', label: 'Burn it tonight', hint: 'Six horses, and a good roof.',
      effects: [{ gold: -35, scale: true }, { mat: -12, scale: true }, { honor: 4 }, { lords: 3 }],
      advocate: 'marshal', advice: { marshal: 'I\'ve seen it go through a camp. We rode in, and we walked home.' },
      outcome: `Felix does the six himself, with his sleeves rolled up, and has a word with each of them first, about oats. Then he lights the straw. The other thirty stand in the bottom field all night with their backs to it.` },
    { id: 'part', label: 'Part them, and hope', hint: 'A month, a chalk line, and Felix.',
      effects: [{ gold: -8, scale: true }], hidden: [{ do: 'roll', odds: 0.5, win: 'horses_clean', lose: 'horses_worse', in: 1 }],
      outcome: `Felix carries his bed into the stable, and draws a chalk line across the floor, with the six on one side of it. He explains it to Duchess. She breathes on him.` },
    { id: 'sell', label: 'Sell the Baron the six', hint: 'They\'ll look well enough until Thursday.',
      effects: [{ gold: 60, scale: true }, { honor: -7 }], hidden: [{ later: 'horses_beef', in: 3 }],
      advocate: 'chancellor', advice: { chancellor: 'He has had a toll off every cart we own. I should call it change.' },
      outcome: `The dealer runs his hand down Duchess's leg, and he's delighted. That's a good solid animal, he says. Felix is made to hold the halter while they write it down. Then he has to help push her up the ramp.` },
  ],
});
decision({
  id: 'horses_clean', kind: 'chain', small: true, title: 'Six buckets of oats', scene: 'farm', speaker: 'petitioner', speakerName: 'Felix, the head groom',
  text: `A month, and not one more horse has sickened. {marshal} has ordered beer. You ask Felix where he has put the six. "Under the midden," he says. He did it the first night, with a hammer, an hour after you'd told him not to. He has carried six buckets of oats across the yard every day since, so that you shouldn't hear of it.`,
  options: [
    { id: 'master', label: 'Make him master of horse', hint: 'He was right. He also did as he liked.',
      effects: [{ gold: -8, scale: true }, { honor: 4 }, { lords: -4 }, { commons: 3 }],
      outcome: `He says that he'd sooner not, thank you. Then he tells you that he did Duchess last. He'd been hoping to get used to it, but she kept putting her nose in his pocket.` },
    { id: 'dismiss', label: 'Send him away', hint: 'You gave an order, and got oats.',
      effects: [{ dread: 5 }, { lords: 5 }, { commons: -4 }],
      outcome: `He goes that afternoon, with his bed on his back. The thirty come up to the rail to watch him, and they stand there till it's dark. It takes five men and a dog to turn them round.` },
    { id: 'beer', label: 'Drink the beer', hint: 'There\'s no need to go into it.',
      effects: [{ commons: 3 }, { honor: -3 }, { lords: 2 }],
      outcome: `{marshal} gives a toast to cool heads, and calls on Felix to tell the young ones how it's done. Felix stands up. It was mostly the chalk, he says.` },
  ],
});
decision({
  id: 'horses_worse', kind: 'chain', small: true, title: 'Through the stable door', scene: 'burning', speaker: 'petitioner', speakerName: 'Felix, through a door',
  text: `It's in all thirty-six of them now, and it's in Felix. Men can catch it, it turns out. He has barred the stable from the inside, and you have to talk through the door. Would you burn it tonight, he says, while the wind's off the town? Don't wait for him to come out. It'll be Thursday, whatever you do.`,
  options: [
    { id: 'burn', label: 'Do as he asks', hint: 'He has thought about it. He has had time.',
      effects: [{ mat: -14, scale: true }, { dread: 5 }, { lords: 3 }],
      outcome: `The straw's piled up and the torch is lit. You ask him if he's ready. "No," says Felix. You wait. The man with the torch changes hands. "All right," says Felix.` },
    { id: 'wait', label: 'Wait for Thursday', hint: 'The wind is going round.',
      effects: [{ unrest: 14, p: 'seat' }, { commons: -4 }],
      outcome: `You talk to him about horses, mostly. He had a mare when he was a boy that could open gates. On Wednesday he asks you if it's Thursday. On Friday the carters' horses are coughing, all the way down Tallow Row.` },
    { id: 'fetch', label: 'Break the door down', hint: 'Two men will have to carry him.',
      effects: [{ gold: -30, scale: true }, { mat: -14, scale: true }, { manpower: -1 }, { commons: 5 }],
      outcome: `He fights them, and calls them every name there is. He dies in a clean bed. The two men who carried him are in the next room. By the end of the month one of them is well enough to ask for the other.` },
  ],
});
decision({
  id: 'horses_beef', kind: 'chain', small: true, title: 'So cheap it seemed rude', scene: 'kitchen', speaker: 'petitioner', speakerName: 'The barracks cook',
  setup: S => (baron(S) ? {} : null),
  text: `The Baron never said a word about those horses. Then {chancellor} was offered twenty barrels of salt beef from Tollgate, so cheap that it seemed rude to ask. The garrison is on its third barrel. The barracks cook has brought you what was at the bottom of it. It's a horseshoe. It has your crown stamped on it. "They've all had seconds," says the cook.`,
  options: [
    { id: 'tell', label: 'Tell the garrison', hint: 'All two hundred, before dinner.',
      effects: [{ grain: -10, scale: true }, { honor: 6 }, { commons: -2 }],
      outcome: `There's a silence, and then there's a rush for the door. At the end of the long table one man goes on eating. He used to drive her, he says. She never could stand waste.` },
    { id: 'quiet', label: 'Say nothing', hint: 'It has been boiled for six hours.',
      effects: [{ grain: 10, scale: true }, { honor: -5 }],
      outcome: `They finish all twenty barrels. In a month or two they send you a deputation, with their hair wet. They'd like to thank you, and to ask if there's any more where that came from.` },
    { id: 'dine', label: 'Ask the Baron to dinner', hint: 'Give him the large plate.',
      effects: [{ gold: -12, scale: true }, { rel: 9, house: 'varkald' }, { lords: 5 }, { dread: 2 }],
      outcome: `"Is this the beef?" says Baron Ulric, and he has three helpings, with his eye on you. "My grandfather used to say, never sell a horse to a man who can cook." He's having a lovely evening. He asks for the recipe.` },
  ],
});

// ---------------------------------------------------------------------------------------- the empty wall
decision({
  id: 'thin_garrison', kind: 'petition', act: [1, 2], title: 'Up and down', scene: 'dawn', speaker: 'petitioner', speakerName: 'Fulk, a carter',
  when: S => autumn(S) && owns(S, 'harrowdale'), setup: () => ({ p: 'harrowdale' }),
  text: `The same stretch of the {p} road, the same two men, and the same dog. That was the sixth barley cart since Sunday. Fulk, who was driving it, wants soldiers, and the only ones to be had are on your own wall. "Well, what do they DO up there?" says Fulk. "I've watched them. They walk to the end, and then they walk back."`,
  options: [
    { id: 'send', label: 'Send your own garrison', hint: S => (['varkald', 'dravane', 'merrow', 'sarn'].some(h => status(S, h) === 'war') ? 'Three weeks, with a war on.' : 'Three weeks. The keep will have you and Cook.'), agenda: 'dravane',
      effects: [{ grain: 18, scale: true }, { commons: 6 }], hidden: [{ later: 'sentries_counted', in: 2 }],
      advice: { marshal: 'They\'re getting fat up there. Give me three weeks and a road.' },
      outcome: `They catch the dog on the second day. The barley comes in by moonlight, with singing. Along the wall the captain has hung up the spare helmets, on poles, and from the road you'd never know.` },
    { id: 'clubs', label: 'Give the carters cudgels', hint: 'Fulk knows some lads.',
      effects: [{ gold: -12, scale: true }, { grain: 10, scale: true }, { commons: 2 }, { unrest: 7, p: 'ctx' }],
      outcome: `Fulk knows twelve lads. They've never had such a time in their lives. They beat the two men, and a pedlar, and the clerk who had come to count the carts, and then each other. The dog has joined them.` },
    { id: 'lords', label: 'The lords can guard them', hint: 'It is their barley too.',
      effects: [{ grain: 10, scale: true }, { lords: 5 }, { commons: -6 }],
      advocate: 'chancellor', advice: { chancellor: 'Their barley, their road. Let them find out what a spear costs.' },
      outcome: `Each of the lords sends some men out after dark, in cloaks, so as not to frighten the robbers off. By dawn Garrick's have captured Cade's, and Denholm's have captured both. The barley went through at midnight. The two men had helped to push.` },
  ],
});
decision({
  id: 'sentries_counted', kind: 'chain', small: true, title: 'Numbers in chalk', scene: 'wall', speaker: 'petitioner', speakerName: 'The captain of the guard',
  text: `A quiet week. Then the boy who scrapes the moss off the wall asks what the numbers are for. They're in chalk, low down, one at each sentry's post. 52. 38. 61. The captain walks it himself, counting, and by the third post he's not whistling. It's how many paces the man goes before he turns round. By the postern it only says "asleep".`,
  options: [
    { id: 'rub', label: 'Scrub them off', hint: 'And double the watch.',
      effects: [{ gold: -25, scale: true }, { dread: 3 }, { lords: 3 }],
      outcome: `In the morning they're all back, in the same hand. The captain walks it again. They've been corrected for the new men. By the postern it says "awake".` },
    { id: 'change', label: 'Change the numbers', hint: 'By five paces each. Then sit up and wait.',
      effects: [{ lords: 5 }, { dread: 3 }, { unrest: 4, p: 'seat' }],
      advocate: 'whisperer', advice: { whisperer: 'It\'s good handwriting. I should so like to meet it.' },
      outcome: `On the third night a man comes over by the north tower, just when the chalk had told him to. The sentry is facing him. They're both so surprised that they say good evening. It's the last thing that you ever get out of him.` },
    { id: 'dice', label: 'Let them walk by dice', hint: 'No two nights the same. Nor any two men.',
      effects: [{ manpower: -1 }, { commons: 4 }, { lords: -3 }],
      outcome: `Every sentry gets a pair of dice. From below it looks like hens. Two men have walked into each other, and a third has gone off the end of the west stair, on a double six. But there's no more chalk.` },
  ],
});

// ---------------------------------------------------------------------------------------- the fords
decision({
  id: 'border_courtesy', kind: 'petition', act: [1, 2], title: 'Such nice manners', scene: 'village', speaker: 'petitioner', speakerName: 'Captain Emeric Dane, hunting',
  when: S => S.t >= 1 && !winter(S) && owns(S, 'harrowdale') && status(S, 'dravane') && status(S, 'dravane') !== 'war', setup: () => ({ p: 'harrowdale' }),
  text: `Twelve huntsmen from Dravane, with clean collars. They've lost a stag in {p}, and might they water their horses? Their captain, Emeric Dane, has already helped Dulcie Elm to catch her pig. He has such nice manners that he's back in the saddle before you see what is missing. They've followed that stag for three days, and they haven't brought a dog.`,
  options: [
    { id: 'yes', label: 'Of course they may', hint: 'It is only water.', agenda: 'dravane',
      effects: [{ rel: 11, house: 'dravane' }, { commons: 3 }], hidden: [{ later: 'ford_captain', in: 6 }],
      advice: { marshal: 'Refuse them and you\'ve made an enemy over a bucket. Where\'s the harm?' },
      outcome: `They water them at the mill ford. Then they water them at the stone ford, and at the one behind the chapel, and at the one that only {p} people know about. They're thirsty horses.` },
    { id: 'no', label: 'No, and good day', hint: 'He will thank you for it, beautifully.',
      effects: [{ rel: -8, house: 'dravane' }, { lords: 5 }, { honor: 2 }],
      advocate: 'marshal', advice: { marshal: 'I never knew a stag yet that stopped at every ford in the valley.' },
      outcome: `"Of course," says the captain, and he bows, and tells you what a pretty valley it is. On his way out of it he gets off and hangs Dulcie Elm's gate straight for her. She thinks that you might take a lesson.` },
    { id: 'ride', label: 'Yes, and ride along', hint: 'Three days of being polite back.',
      effects: [{ rel: 5, house: 'dravane' }, { gold: -10, scale: true }, { lords: 4 }], hidden: [{ later: 'ford_captain', in: 6 }],
      outcome: `You show them one ford, the worst one, five times, from different sides. He thanks you every time. On the last evening he asks you, in confidence, what one does with a stag if one gets one.` },
  ],
});
decision({
  id: 'ford_captain', kind: 'chain', small: true, title: 'The middle three', scene: 'council', speaker: 'petitioner', speakerName: 'Emeric Dane, formerly a captain',
  setup: S => (status(S, 'dravane') && owns(S, 'harrowdale') ? { p: 'harrowdale' } : null),
  text: S => `Emeric Dane is back, on a borrowed horse` + (status(S, 'dravane') === 'war' ? `, through the middle of a war` : ``) + `. He has left the Queen's service, he says, and he wants to marry Dulcie Elm. He gives you a paper with every ford in {p} on it, and how deep, month by month. "That's what I sent home," he says. "The middle three are wrong. I had met her by then."`,
  options: [
    { id: 'marry', label: 'Let him marry her', hint: 'Or he\'s still working, and she is very useful.',
      effects: [{ commons: 6 }, { lords: -4 }, { rel: -5, house: 'dravane' }],
      outcome: `It's a good wedding. The pig is there. He walks his wife home by the stone ford, in the dark, in his best clothes, and goes in up to the neck. That's one of the three, he says, when he can speak. He'd forgotten which.` },
    { id: 'measure', label: 'Have the fords measured', hint: 'A week\'s work, and a tall man.',
      effects: [{ gold: -14, scale: true }, { lords: 4 }, { commons: -2 }],
      advocate: 'chancellor', advice: { chancellor: 'He may be in love and lying. I believe that it\'s been done.' },
      outcome: `The first is wrong by a yard, as he said. So is the second. The third is right to the inch. "It can't be," says Dane. You can act that, but you can't act the colour he has gone. "Then who else has she sent?"` },
    { id: 'back', label: 'Send him to the Queen', hint: 'She\'ll know what to do with him.',
      effects: [{ rel: 9, house: 'dravane' }, { honor: -5 }, { commons: -4 }],
      outcome: `He's back within the month, with a silver jug. He'd told her about the middle three himself, the Queen writes, on the day he resigned, and she had wished him joy. The jug is for Dulcie Elm. She hopes that you can spare him now.` },
  ],
});

// ---------------------------------------------------------------------------------------- the map
decision({
  id: 'the_scout', kind: 'petition', act: [1, 2], title: 'He wishes they hadn\'t creased it', scene: 'dawn', speaker: 'petitioner', speakerName: 'Emlyn, with charcoal on his nose',
  when: S => S.t >= 3,
  text: `They caught Emlyn on the east bank, with charcoal and a map of your walls. He won't say who sent him. He wishes they hadn't creased it. It's beautiful. It has every tower, every drain, and the short step on the cellar stair. It has a door in the north wall that you've never seen. You go and see. There's a door.`,
  options: [
    { id: 'hang', label: 'Hang him', hint: 'It is what you do with them.',
      effects: [{ dread: 6 }, { lords: 5 }, { commons: -3 }],
      advocate: 'marshal', advice: { marshal: 'You can take the map off him. It\'s still in his head.' },
      outcome: `He asks if he could finish the gatehouse first. They give him until noon. You keep the map, since it's the only one there is that shows the drains. In the corner, where another man would have signed it, he has put, "Not right yet."` },
    { id: 'turn', label: 'He can draw for us', hint: 'He has never been paid for it before.',
      effects: [{ gold: -25, scale: true }, { fort: 1, p: 'seat' }, { lords: -3 }],
      advocate: 'whisperer', advice: { whisperer: 'He wants to be told that it\'s good, {grace}. I\'ve never had one so cheap.' },
      outcome: `He walks round the walls with your mason, talking. By Friday the mason has stopped being insulted, and is running to keep up. Who sent him? It was a man in an inn, says Emlyn. He'd said that it couldn't be done.` },
    { id: 'home', label: 'Correct it, send him home', hint: 'A moat here. A well there. All lies.', agenda: 'dravane',
      effects: [{ lords: 4 }, { honor: -2 }], hidden: [{ later: 'moat_boat', in: 4 }],
      advice: { marshal: 'Let him run, with a ditch drawn where there isn\'t one. They\'ll trust their own man.' },
      outcome: `You take his charcoal, and draw a moat all along the south side. He has to turn his back. "They'll think that I did that," says Emlyn.` },
  ],
});
decision({
  id: 'moat_boat', kind: 'chain', small: true, title: 'Six men and a boat', scene: 'kitchen', speaker: 'petitioner', speakerName: 'Cook, with a rolling pin',
  text: `At two in the morning the watch found six men lying in the cabbages, with a boat. They had carried it from the river on their heads. They won't say who sent them. They'd been told that there was a moat. It was marked. There's no call to laugh. Cook is standing over them with a rolling pin. The boat is on her beans.`,
  options: [
    { id: 'cells', label: 'Lock them up', hint: 'And the boat, as evidence.',
      effects: [{ dread: 3 }, { lords: 5 }, { commons: -2 }],
      advocate: 'marshal', advice: { marshal: 'Six men who\'ll carry a boat three miles are six men I\'d keep an eye on.' },
      outcome: `They ask for two cells. The other five aren't speaking to the one who had read the map.` },
    { id: 'march', label: 'Send them home by daylight', hint: 'With the boat, through the middle of town.',
      effects: [{ commons: 7 }, { honor: 2 }, { lords: -4 }],
      outcome: `It has to go back on their heads. The children walk behind them the whole length of the high street, rowing. You hear later what they told people when they got home. The moat is sixty feet wide, and there are things in it.` },
    { id: 'dig', label: 'Dig the moat', hint: 'They\'d look so stupid if it were there.',
      effects: [{ gold: -55, scale: true }, { fort: 1, p: 'seat' }, { lords: 4 }],
      outcome: `The diggers follow the line on the map, which is your line, and you had been leaning on your elbow. It goes through the beans, and all the way round the privy. By the end of the year there are ducks on it.` },
  ],
});

// ---------------------------------------------------------------------------------------- the coal
decision({
  id: 'coal_in_pot', kind: 'petition', act: [1, 2], title: 'Three holes', scene: 'hearth', speaker: 'petitioner', speakerName: 'Elin and Frida, both talking',
  when: S => S.t >= 1 && !revealed(S),
  text: `There's a hole in Frida Ebb's ceiling, and one in the table underneath it, and one in the floor underneath that. A coal from the shrine did it. Elin upstairs had stolen it, in a porridge pot, for her boy, who has never been warm. She dropped it. It's still lit. "You should see his cheeks!" says Elin. "You should see my TABLE," says Frida.`,
  options: [
    { id: 'take', label: 'Take it back', hint: 'It was never hers. It is everyone\'s.',
      effects: [{ keepers: 7 }, { commons: -5 }],
      outcome: `Two Keepers carry it off down the street with the long tongs. The boy waves to it out of the window. By evening Elin has him round at the baker's, leaning on the wall where the oven is.` },
    { id: 'leave', label: 'Let it burn', hint: 'In iron, this time. With a lid.',
      effects: [{ commons: 6 }, { keepers: -4 }], hidden: [{ later: 'coal_thrives', in: 5 }],
      advocate: 'warden', advice: { warden: 'There\'s a hill of it under this house. It won\'t miss one coal.' },
      outcome: `The smith makes a pot for it, with feet. Within the week Davy is down in the street with his jacket off, fighting a boy twice his size. The whole stair is at its windows, and the loudest of them is Frida.` },
    { id: 'law', label: 'The law is the law', hint: 'A month in the cells, and a new table.',
      effects: [{ lords: 5 }, { keepers: 3 }, { commons: -5 }],
      advocate: 'chancellor', advice: { chancellor: 'If one may take a coal, one may take a shovelful. I have a cellar.' },
      outcome: `Frida has the boy while his mother's away, as there isn't anybody else, and she complains about it to the whole street. When Elin gets home the table has been mended. The hole in the ceiling hasn't. They'd got used to passing things through it.` },
  ],
});
decision({
  id: 'coal_thrives', kind: 'chain', small: true, title: 'A coal for Frida, too', scene: 'village', speaker: 'petitioner', speakerName: 'Elin, from upstairs',
  text: S => `Davy has grown out of everything he owns. He's loud, he has broken two windows, and people cross Tallow Row to feel how warm his hands are. It's Frida Ebb downstairs who isn't well. She sleeps all day with the stove lit, and she wakes up cold. ` + (revealed(S) ? `Elin wants to give her a coal as well. She can't think why you've gone so quiet.` : `Elin is worried sick. She has come to ask if Frida could have a coal as well.`),
  options: [
    { id: 'give', label: 'Give her one', hint: S => (revealed(S) ? 'You know whose it would be.' : 'It has done wonders for the boy.'),
      effects: [{ commons: 5 }, { keepers: 3 }, { honor: -6, if: revealed }], hidden: [{ later: 'coal_stair', in: 5 }],
      outcome: `She's up in three days, shouting at Davy through the hole in the ceiling. It has been a bad year for chills, says Elin. Now it's the old man across the landing.` },
    { id: 'bed', label: 'Move her in with Davy', hint: 'Next to the pot. Elin offers.',
      effects: [{ commons: 3 }, { honor: 2 }, { keepers: -3 }],
      outcome: `Frida's better inside a day. She tells Davy about her husband, and he tells her about his tooth. Elin has put a plank over the hole, to keep the good of it in. Downstairs, on the table, the water has frozen in Frida's jug.` },
    { id: 'third', label: S => (revealed(S) ? 'Tell Elin why' : 'Send her a physician'), hint: S => (revealed(S) ? 'She has a right to know. So has Frida.' : 'He will want to bleed her.'),
      effects: [{ gold: -14, scale: true, if: S => !revealed(S) }, { commons: 2, if: S => !revealed(S) }, { honor: 6, if: revealed }, { commons: -4, if: revealed }],
      outcome: S => (revealed(S) ? `"But she gives him DUMPLINGS," says Elin. "She says he wants feeding up." She goes home, and carries the pot down the stairs and along to the shrine herself. Davy helps her with the lid.`
        : `He's thorough. He can't find anything wrong with her that he knows the name of, so he writes down "cold", and then his fee. On his way out he stops on the stairs, outside Elin's door, and warms his hands.`) },
  ],
});
decision({
  id: 'coal_stair', kind: 'chain', small: true, title: 'Sixteen pots', scene: 'burning', speaker: 'petitioner', speakerName: 'The house next door',
  text: S => `There's a coal on every landing of Elin's house now. The Keepers gave up counting at sixteen. The babies are fat, and a grandmother on the third floor has taken up dancing. ` + (revealed(S) ? `The house next door has sent ten people in scarves. They're all poorly, down that side. They don't grudge anyone, they tell you, coughing. They'd only like some too.` : `The house next door has sent ten people to see you, in scarves. They're all poorly down that side. They don't grudge anyone, they say. They'd only like some too.`),
  options: [
    { id: 'more', label: 'Coals for next door', hint: 'And then there\'s the house after that.', agenda: 'sarn',
      effects: [{ ember: -1 }, { commons: 7 }, { keepers: 6 }, { honor: -6, if: revealed }],
      advice: { whisperer: 'A fire in every kitchen, {grace}. They\'d bless your name in their sleep.' },
      outcome: `By the end of the month you can pick out that street from the keep at night. It glows. You'd think there was a wedding in every house, down as far as the tan pits. There they're hanging quilts over the doors.` },
    { id: 'yard', label: 'One pot, in the yard', hint: 'Let both houses come down to it.',
      effects: [{ commons: -3 }, { keepers: -2 }, { honor: 5 }],
      outcome: `They come down in the evenings, both houses, with their own chairs, and complain about each other. It isn't what you'd call warm. Davy says that it was better before. The grandmother has got the old man from across the landing up on his feet.` },
    { id: 'back', label: 'Take back all sixteen', hint: 'You will have to do it with guards.',
      effects: [{ commons: -8 }, { dread: 3 }, { honor: 4, if: revealed }, { ember: 1 }],
      advocate: 'whisperer', advice: { whisperer: 'It goes from door to door, I\'m told. I don\'t care for things that do that.' },
      outcome: `They stand in the street in a row at dusk, sixteen pots, with their lids on. The grandmother goes back up to the third floor, one stair at a time. Next door, someone has opened a window.` },
  ],
});

// ---------------------------------------------------------------------------------------- the bore
decision({
  id: 'ash_preacher', kind: 'petition', act: [1, 2], title: 'Seven points', scene: 'village', speaker: 'petitioner', speakerName: 'Eustace Dole, on a box',
  when: S => S.t >= 2 && !revealed(S),
  text: `The fire is hungry, says Eustace Dole. He says it every day, in the market, on a box. There are seven points, and each of them has a second half. The butchers have signed a petition, and so has the blind man, who was there first. The Keepers want him stopped because it's wicked. Everyone else only wants him stopped.`,
  options: [
    { id: 'silence', label: 'Shut him up', hint: 'There\'s room for him in the lower cells.', agenda: 'sarn',
      effects: [{ keepers: 7 }, { dread: 2 }, { commons: -2 }], hidden: [{ later: 'preacher_cells', in: 2 }],
      advice: { whisperer: 'Today he\'s a bore. One day he\'ll say it well, and you\'ll wish that you had.' },
      outcome: `They take the box away first. He goes along with the guards quite happily, and you can hear him explaining it to them the whole way down. "Sixthly," says Eustace.` },
    { id: 'talk', label: 'Let him talk', hint: 'He can\'t go on for ever.',
      effects: [{ honor: 4 }, { commons: 2 }, { keepers: -6 }],
      outcome: `Within the month the stalls have moved round the corner, and he has the market to himself. An old woman comes on Saturdays with her knitting. She doesn't hold with a word of it, she says, but where else is there to sit?` },
    { id: 'answer', label: '{warden} can answer him', hint: 'On another box. In front of everybody.',
      effects: [{ commons: 5 }, { keepers: 3 }, { lords: -4 }],
      advocate: 'chancellor', advice: { chancellor: 'Let them hear both sides. By the fourth point they will be begging for ours.' },
      outcome: `He gets through all seven, and they boo. Then {warden} asks him one thing. Hungry for what? He opens his mouth. He goes back through his notes, and then he goes through them again. "It doesn't say," says Eustace.` },
  ],
});
decision({
  id: 'preacher_cells', kind: 'chain', small: true, title: 'They have all confessed', scene: 'crypt', speaker: 'petitioner', speakerName: 'The gaoler, who hasn\'t slept',
  text: S => `Everyone in the lower cells has confessed. Two of them have confessed to the same horse, and one to a murder in a town that he has never been to. They'll sign whatever you like. They only ask to be moved. ` + (revealed(S) ? `Eustace Dole is in there with them, in the dark, explaining. He's right, as you know now, and it hasn't helped.` : `Eustace Dole is in there with them, in the dark. He's up to twelve points. "He does it in his SLEEP," says the gaoler.`),
  options: [
    { id: 'free', label: 'Let Eustace go', hint: 'Back to the market, with five new points.',
      effects: [{ commons: 3 }, { honor: 3 }, { keepers: -5 }],
      outcome: `The cells carry him to the gate on their shoulders. There's a crowd waiting outside, three hundred at least, to hear what they did to him down there. He tells them. They go home.` },
    { id: 'sign', label: 'Let them all sign', hint: 'Thirty crimes closed in one afternoon.',
      effects: [{ lords: 6 }, { dread: 4 }, { honor: -5 }],
      advocate: 'chancellor', advice: { chancellor: 'It\'s the tidiest quarter that the court has ever had. I had to sit down.' },
      outcome: `The murderer, who isn't one, gets a cell to himself, with a view. He has never been so happy. A letter comes from the man who really did it. He's a cooper in Reedwick, and he's offended.` },
    { id: 'write', label: 'Make him write it down', hint: 'It would be quieter.',
      effects: [{ gold: -8, scale: true }, { keepers: -2 }, { commons: 2 }, { honor: 2 }],
      outcome: S => (revealed(S) ? `It's three hundred pages long. You read it, over a week of nights. Most of it is about candles. But it's there, on page sixty, in half a sentence, and then he goes on to something else.`
        : `The silence is like a holiday. It comes to three hundred pages. {chancellor} promises to file it, and does, in front of you, in a drawer with "Fuel" on it.`) },
  ],
});

// ---------------------------------------------------------------------------------------- the finger
decision({
  id: 'saints_finger', kind: 'petition', act: [1, 2], title: 'First finger, left hand', scene: 'shrine', speaker: 'petitioner', speakerName: 'Keeper Dorrit and Keeper Enoch',
  when: S => S.t >= 4 && owns(S, 'harrowdale') && !revealed(S),
  text: `Two Keepers each have a shrine, and each shrine has the first finger of Saint Oriel's left hand. "Hers is off a CHICKEN," says Keeper Enoch. Keeper Dorrit puts her finger down, in its silver box, and hits him. His rolls away under the benches in its glass. People walk for days to both, with warts.`,
  options: [
    { id: 'test', label: 'Try them out on warts', hint: 'Twenty people. Ten to a finger.',
      effects: [{ honor: 4 }, { commons: 3 }, { keepers: -6 }],
      outcome: `In a month all twenty are clear. So is the page. He had been given a carrot in a box, to keep the thing fair. Keeper Dorrit and Keeper Enoch have stopped fighting. They have gone, together, to find the carrot.` },
    { id: 'both', label: 'They are both real', hint: 'She was a remarkable woman.',
      effects: [{ commons: 6 }, { keepers: 2 }, { honor: -4 }],
      advocate: 'warden', advice: { warden: 'I\'ve seen five of her fingers, and a knee with a thumb on. People get better.' },
      outcome: `It's given out that Saint Oriel had two left hands. A statue goes up. Left-handed people come from all over the March to touch it, and Dorrit and Enoch have to be civil to each other, about where to put the carts.` },
    { id: 'ask', label: 'Ask the Luminary', hint: 'He will be kind to all three of you.', agenda: 'sarn', req: S => (!status(S, 'sarn') ? 'There is no one at Dawnspire to ask.' : standsIn(S, 'sarn') ? 'He isn\'t at Dawnspire. He is here.' : null),
      effects: [{ rel: 9, house: 'sarn' }, { keepers: 4 }, { gold: -10, scale: true }],
      advice: { whisperer: 'He would be so touched to be asked. And then it\'s been settled by someone else.' },
      outcome: `His answer comes in a casket. It is the first finger of her left hand, he writes, and he has always been a little uneasy at having it. It's a much better one. It has a ring on.` },
  ],
});

// ---------------------------------------------------------------------------------------- the Row
decision({
  id: 'tanners_fever', kind: 'petition', act: [1, 2], title: 'Tanners\' Row', scene: 'village', speaker: 'petitioner', speakerName: 'The Dyce sisters, uninvited',
  when: S => S.t >= 2 && !revealed(S),
  text: `There's fever in Tanners' Row. On Monday it was one house. It's Thursday, and the bell has stopped, because the ringer has it. {warden} could go down there with the fire tonight. The captain has sent for planks and nails. And the two Dyce sisters, who do herbs, have turned up without being asked. One of them has already spat on your floor.`,
  options: [
    { id: 'fire', label: 'Burn it out tonight', hint: 'It works. It always has.', agenda: 'sarn',
      effects: [{ ember: -3 }, { commons: 9 }, { keepers: 6 }],
      advocate: 'warden', advice: { warden: 'Give me the one night, and an arm to come home on.', whisperer: 'Let them wake up well, and remember who sent it. Why be thrifty with children?' },
      outcome: `{warden} goes down the Row at midnight with the fire held in both hands, and house after house lights up gold from the inside. By breakfast they're out in the road in their nightshirts, shouting for bacon. The ringer rings until the rope breaks.` },
    { id: 'shut', label: 'Nail up the street', hint: 'It would stay in the Row, at least.',
      effects: [{ dread: 6 }, { pop: -1, p: 'seat' }, { commons: -7 }, { lords: 7 }], hidden: [{ later: 'keeps_drain', in: 1 }],
      advocate: 'marshal', advice: { marshal: 'Seventy families in there. Six hundred outside. I hate it, and I\'d do it now.' },
      outcome: `They ask for water through the planks, and it's handed in over the top. Then they ask for a Keeper. On the sixth day a girl's voice asks for a skipping rope. She gets one. You can hear it going all that afternoon.` },
    { id: 'pay', label: 'Pay the Dyce sisters', hint: 'They want it first. They want a chair, too.',
      effects: [{ gold: -35, scale: true }, { commons: 5 }, { lords: -3 }], hidden: [{ later: 'keeps_drain', in: 1 }],
      outcome: `"You stink," says the elder Miss Dyce, at every door, and hands in something black. "ALL of it." They lose five. On her way home she holds a jug under your nose, from the well in the Row. "That's you, that is," she says.` },
  ],
});
decision({
  id: 'keeps_drain', kind: 'chain', small: true, title: 'This is the hill', scene: 'council', speaker: 'petitioner', speakerName: 'The elder Miss Dyce',
  text: (S, c) => (c.k === 'shut' ? `The planks are off, and the Dyce sisters were first in. ` : `The Dyce sisters are back. `) + `The elder one has drawn you a picture. This is the hill. This is your keep on top of it. This is your drain. And this is the well in Tanners' Row. "They've been drinking you," she says. "Sixty years." The Row has a fever every summer. They have a saint for it.`,
  options: [
    { id: 'drain', label: 'Dig a new drain', hint: 'The long way round, down to the river.',
      effects: [{ gold: -65, scale: true }, { commons: 9 }, { honor: 3 }],
      outcome: `It takes two months, and most of the garden. The Row has no more fever. Then a man comes to see you, close to tears. He sells the fever saint's candles, and so did his father. What did they ever do to you?` },
    { id: 'well', label: 'Dig them a new well', hint: 'Uphill of you. It costs half as much.',
      effects: [{ gold: -30, scale: true }, { commons: 5 }],
      advocate: 'chancellor', advice: { chancellor: 'I costed the drain, {grace}, and then I had to go outside.' },
      outcome: `They have to come up to it, with buckets, twice a day, and it's under your window. They talk. Inside a month you know who's marrying, who's cheating, and what they all think of you. {whisperer} has asked if the well could be moved.` },
    { id: 'beer', label: 'Say nothing. Send beer.', hint: 'Every week, out of the keep\'s own cellar.',
      effects: [{ commons: 4 }, { honor: -5 }, { lords: -4 }],
      outcome: `Five barrels go down to the Row on Mondays, with your compliments. They can't think what they've done. They drink your health in it, from the smallest up, and go right off water. They haven't had a fever since.` },
  ],
});

// ---------------------------------------------------------------------------------------- the rain
const barleyRain = S => S.t % 4 === 1 && owns(S, 'harrowdale');
decision({
  id: 'rain_seller', kind: 'petition', act: [1, 2], title: 'Half now, half when wet', scene: 'farm', speaker: 'petitioner', speakerName: 'Doctor Erasmus Finn',
  when: S => S.t >= 1 && barleyRain(S) && !revealed(S),
  text: `It hasn't rained for fifty days, and the ducks are walking. Doctor Erasmus Finn has come about it, with a drum, a stuffed heron, and a wife to hit the drum. He sells rain. It's half now, and half when wet. He did Lanternford last year. "They had floods," says Mrs Finn, and he treads on her foot.`,
  options: [
    { id: 'hire', label: 'Pay him his half', hint: 'What harm can a heron do?',
      effects: [{ gold: -20, scale: true }, { grain: 12, scale: true }, { commons: 4 }], hidden: [{ later: 'rain_bill', in: 1 }],
      advocate: 'chancellor', advice: { chancellor: 'If it stays dry, we shall have been robbed of only half.' },
      outcome: `He does something with the heron that you'd sooner not have seen. Nothing happens until you've gone in to dinner. Then it comes down in ropes, and all of Tallow Row is out in the street with its mouth open.` },
    { id: 'flog', label: 'Flog him', hint: 'He has done this to poorer people than you.',
      effects: [{ dread: 3 }, { lords: 6 }, { honor: 2 }, { commons: -3 }], hidden: [{ later: 'rain_bill', in: 1 }],
      outcome: `At the fifth stroke a drop falls on the man with the whip. At the sixth they have all got their faces turned up. By the tenth you can't hear Doctor Finn for the noise of it. He's shouting that this will be extra.` },
    { id: 'fire', label: 'Ask {warden} for some', hint: 'You have a fire. He has a heron.', agenda: 'sarn',
      effects: [{ ember: -2 }, { grain: 24, scale: true }, { keepers: 6 }, { commons: 3 }], hidden: [{ later: 'rain_bill', in: 1 }],
      advice: { whisperer: 'Why pay a mountebank for a thing that you own already?' },
      outcome: `{warden} puts one hand in the fire, and a cloud comes over the hill by itself, stops above the barley, and opens. At breakfast Doctor Finn is in the yard, wet through, to be congratulated. He had been drumming since noon.` },
  ],
});
decision({
  id: 'rain_bill', kind: 'chain', small: true, title: 'To rain, one, large', scene: 'window', speaker: 'petitioner', speakerName: 'A bill, delivered by a wet boy',
  text: (S, c) => `Doctor Finn's bill has come. "To rain, one, large. To one heron, spoiled. ` + (c.k === 'flog' ? `To ten lashes, borne in the course of business."` : c.k === 'fire' ? `To encouraging the crown's own cloud."` : `To the second half, as agreed."`)
    + ` It hasn't stopped raining since. The barley is lying down in the fields, and there are eels in the lower town. On the back, in smaller writing, it says that there is a separate charge for making it stop.`,
  options: [
    { id: 'pay', label: 'Pay to make it stop', hint: 'Both sides of the bill.',
      effects: [{ gold: -45, scale: true }, { grain: 8, scale: true }, { lords: -3 }],
      outcome: `He sends you the heron, with instructions. You're to stand it in the yard, facing west, and be patient. On the third day the sun comes out. There's a smell, and there's steam coming off the heron.` },
    { id: 'refuse', label: 'Not a penny', hint: 'It is only weather. Probably.',
      effects: [{ lords: 4 }, { honor: 2 }, { commons: -4 }],
      outcome: `It stops the next morning, all by itself, and you're so pleased about it that you tell people at dinner. It goes on stopping. By the time that anyone mentions it, the ducks are walking again.` },
    { id: 'wife', label: 'Send for Mrs Finn', hint: 'She seemed to know more about it.',
      effects: [{ gold: -10, scale: true }, { commons: 4 }, { keepers: -2 }],
      outcome: `"You turn up at fifty days," says Mrs Finn, "because it never goes sixty. That's all it is." It should stop by Tuesday. She has left him, she says, over the heron. Would you have any use for a drum?` },
  ],
});

// ---------------------------------------------------------------------------------------- the rooks
decision({
  id: 'rook_bounty', kind: 'petition', act: [1, 2], title: 'A penny a rook', scene: 'farm', speaker: 'petitioner', speakerName: 'Frances Eddowes, a farmer',
  when: S => S.t >= 1 && spring(S) && owns(S, 'harrowdale'), setup: () => ({ p: 'harrowdale' }),
  text: `They have built a nest in the scarecrow. Frances Eddowes put it up herself, in her late husband's good jacket, and the rooks of {p} sit along its arms, to watch the sowing, and come down and eat it. A penny a bird, she says, and they'd be gone by midsummer. Her grandson's here too. "Is that a penny for EACH one?" says Ferdy.`,
  options: [
    { id: 'pay', label: 'A penny a rook', hint: 'There can\'t be that many of them.',
      effects: [{ gold: -16, scale: true }, { commons: 6 }, { grain: 6, scale: true }], hidden: [{ later: 'rook_grubs', in: 5 }],
      outcome: `They come in by the sack. {chancellor} pays on the feet, until it comes out that a rook has two. By midsummer the sky over {p} has nothing in it, and Ferdy Eddowes, who is ten, has seven men working for him.` },
    { id: 'no', label: 'Leave the rooks alone', hint: 'She will tell you what she thinks of you.',
      effects: [{ lords: 4 }, { honor: 1 }, { commons: -4 }],
      advocate: 'chancellor', advice: { chancellor: 'Pay for dead birds, and you will be astonished how many there turn out to be.' },
      outcome: `She takes the jacket off the scarecrow and puts it on, and stands there in its place. She does it every day until the barley's up. People going by on the road wave to her. The rooks have sat on her twice.` },
    { id: 'move', label: 'Pay to move the nests', hint: 'To another person\'s elms.',
      effects: [{ gold: -20, scale: true }, { commons: 5 }, { grain: 6, scale: true }, { lords: -7 }],
      outcome: `Ninety nests go up by ladder into Lord Farrant's avenue. The rooks watch it all from the scarecrow, and don't say a thing. Next morning they've moved in. Lord Farrant's bedroom is on that side.` },
  ],
});
decision({
  id: 'rook_grubs', kind: 'chain', small: true, title: 'What used to eat them', scene: 'farm', speaker: 'petitioner', speakerName: 'Ferdy Eddowes, a man of business',
  setup: S => (owns(S, 'harrowdale') ? { p: 'harrowdale' } : null),
  text: `The barley in {p} has gone yellow, and when you pull it there's no root on it. It's grubs. There have never been so many. "What used to eat them?" says {marshal}, and then it goes quiet. Ferdy Eddowes has been waiting by the door for this. He kept some rooks back, he says, in a barn, in case. He's got three hundred. They're sixpence.`,
  options: [
    { id: 'buy', label: 'Sixpence, then', hint: 'You paid him a penny for the others.',
      effects: [{ gold: -40, scale: true }, { grain: 14, scale: true }, { commons: 4 }], hidden: [{ later: 'rook_tin', in: 5 }],
      outcome: `He won't split a pair. All over {p} people come out of their houses to hear it, three hundred rooks coming down on the barley, shouting. Frances Eddowes has run out into the middle of it. One of them settles on her arm.` },
    { id: 'seize', label: 'They\'re yours. Take them', hint: 'He is ten. What can he do?',
      effects: [{ grain: 14, scale: true }, { dread: 4 }, { honor: -5 }, { commons: -4 }], hidden: [{ later: 'rook_tin', in: 5 }],
      outcome: `Your men have the barn doors off by noon. Ferdy stands beside them and counts the birds out, aloud, so that there won't be any misunderstanding later. You have his bill by the end of the week. He has put in for the doors.` },
    { id: 'beans', label: 'Plough it in, sow beans', hint: 'A person can learn to like beans.',
      effects: [{ grain: -10, scale: true }, { commons: -2 }, { lords: 4 }], hidden: [{ later: 'rook_tin', in: 5 }],
      advocate: 'chancellor', advice: { chancellor: 'He has three hundred mouths in that barn. I should wait until they\'re hungry.' },
      outcome: `Three hundred rooks eat two sacks a day. Ferdy comes in on the Friday, and says fourpence. A week after that he says tuppence. The Friday after that you wake up, and there they all are on the beans, and no Ferdy.` },
  ],
});
decision({
  id: 'rook_tin', kind: 'chain', small: true, title: 'He has brought a cushion', scene: 'council', speaker: 'petitioner', speakerName: 'Ferdy Eddowes, who is twelve',
  text: (S, c) => `Ferdy Eddowes has brought a cushion, so as to reach the table. ` + (c.k === 'beans' ? `He lost his shirt on those rooks, he says, but he went into beans. ` : `He did well out of rooks, and he put it into beans. `)
    + `Then he lent it to lords. In this tin he has got Lord Denholm's house, and Lord Garrick's horses, and most of Lord Cade. It isn't as much fun as he'd thought. He'd like to sell it to you before bedtime.`,
  options: [
    { id: 'buy', label: 'Buy the tin', hint: 'Three lords, who would have to be polite.',
      effects: [{ gold: -70, scale: true }, { lords: 9 }, { dread: 5 }, { honor: -3 }],
      outcome: `That night at supper Lord Cade passes you the salt before you've asked for it. Lord Denholm laughs at a thing you say about the weather, and goes on until you tell him he can stop. Ferdy has bought a dog.` },
    { id: 'burn', label: 'Pay half, and burn it', hint: 'Let the lords find out who did that.', agenda: 'merrow',
      effects: [{ gold: -35, scale: true }, { lords: 6 }, { honor: 5 }],
      advice: { chancellor: 'A grateful lord spends like a lord, and all of it in our markets.' },
      outcome: `They come to thank you, all three together, and Lord Garrick can't get to the end of his sentence. By the end of the month he has borrowed it again, twice over, from the Merrow Bank. He gave them your name.` },
    { id: 'bed', label: 'Gran is right', hint: 'It is past eight o\'clock.',
      effects: [{ commons: 5 }, { lords: 3 }, { honor: 2 }],
      outcome: `He leaves the tin with you until he's sixteen, and you put it up on a high shelf. Three lords have begun to ask after his health. They ask so often, and so tenderly, that Ferdy thinks there must be something wrong with him.` },
  ],
});

// ---------------------------------------------------------------------------------------- the two hundred acres
decision({
  id: 'heiress', kind: 'petition', act: [1, 2], title: 'Go on, then', scene: 'hall', speaker: 'petitioner', speakerName: 'Effie Dunmore, fourteen',
  when: S => S.t >= 2,
  text: `Effie Dunmore is fourteen. She has two hundred acres, no father since Tuesday, and three gentlemen who want to marry it. The youngest is thirty-eight. "That one's had two wives, and they died of HIM," says Effie. "That one's got a cough. That one asked about the drains before he asked my name." By law it's for you to say. "Go on, then."`,
  options: [
    { id: 'ward', label: 'She will live here', hint: 'Until she\'s of age. She will have opinions.',
      effects: [{ gold: -10, scale: true }, { honor: 5 }, { lords: -6 }], hidden: [{ later: 'heiress_ward', in: 11 }],
      advocate: 'whisperer', advice: { whisperer: 'Oh, do keep her. I have to pay people to be that rude to me.' },
      outcome: `She brings one trunk. By the second evening she has put you right about the wine, the curtains and your hair, and {chancellor} isn't speaking to her. On the third you hear the pair of them shouting over the accounts. She has found a mistake.` },
    { id: 'offer', label: 'Take the best offer', hint: 'That is the cough. He\'s in shipping.', agenda: 'merrow',
      effects: [{ gold: 80, scale: true }, { commons: -6 }, { honor: -6 }], hidden: [{ later: 'heiress_widow', in: 8 }],
      advice: { chancellor: 'He\'s rich, and he isn\'t well. Of the three it\'s the kindest.' },
      outcome: `He pays in full, in a wheelbarrow. Effie says nothing in the chapel, and nothing on the steps, and nothing when they put her up into the cart. You hadn't known that she could do that.` },
    { id: 'answer', label: 'Let her answer them', hint: 'Out loud, here, one at a time.',
      effects: [{ commons: 8 }, { lords: -8 }], hidden: [{ later: 'heiress_thursdays', in: 8 }],
      outcome: `She does them in order of age. She does their teeth, and their debts, and both wives, by name. By the end there are people standing on the window sills. The cough proposes all over again. He hasn't enjoyed anything so much in years.` },
  ],
});
decision({
  id: 'heiress_widow', kind: 'chain', small: true, title: 'The same wheelbarrow', scene: 'hall', speaker: 'petitioner', speakerName: 'Effie Dunmore, sixteen, in black',
  text: `The cough got him in the end. Effie Dunmore is sixteen, and she has seven hundred acres, two ships, and the wheelbarrow. She pushes it up the hall herself, and tips it out in front of you. By law you may give her away again tomorrow. "That's what you got for me," says Effie. She used to be louder. "I'd like to buy me."`,
  options: [
    { id: 'sell', label: 'Take it. She is free', hint: 'It is the price that you set.',
      effects: [{ gold: 80, scale: true }, { commons: 2 }, { lords: -5 }, { honor: -2 }],
      outcome: `She has you write out a receipt, and corrects the spelling. She leaves the wheelbarrow where it is. "You keep that," says Effie. "For the next one."` },
    { id: 'free', label: 'Give it back to her', hint: 'You\'d be saying that it was wrong.',
      effects: [{ honor: 7 }, { commons: 4 }, { lords: -5 }],
      outcome: `"No," says Effie. "If you give it, you can take it back." So you pick one penny out of the heap, and write down that you've had it, and both of you sign. Then you help her to load up the rest.` },
    { id: 'again', label: 'There has been an offer', hint: 'Seven hundred acres. Two ships.',
      effects: [{ gold: 130, scale: true }, { lords: 7 }, { dread: 5 }, { honor: -9 }, { commons: -9 }],
      outcome: `"All right," says Effie. The gentleman is still choosing his gloves when word comes up from Heron's Quay that both the ships have gone. She was on the second one, it says. She was steering it.` },
  ],
});
decision({
  id: 'heiress_ward', kind: 'chain', small: true, title: 'Nothing wrong with him', scene: 'feast', speaker: 'petitioner', speakerName: 'Effie Dunmore, almost seventeen',
  text: `Effie Dunmore has been at your table for close on three years, and rude to everyone at it. Now a farmer's son in Reedwick has written to her. He's twenty. He has no land, and he can't spell. She has been through it for you with a pen. "There's nothing WRONG with him," says Effie, in a fury. "I've LOOKED. You'll have to say no."`,
  options: [
    { id: 'yes', label: 'Say yes', hint: 'Two hundred acres, and he can\'t spell "acre".',
      effects: [{ commons: 5 }, { lords: -7 }, { honor: 2 }],
      outcome: `She calls you a coward, and slams the door. She opens it again to thank you, and slams it. At the wedding he makes a speech, off a sheet of paper. She has been over it with the pen, and only taken out one comma.` },
    { id: 'no', label: 'Say no, then', hint: 'She did ask.',
      effects: [{ lords: 5 }, { commons: -3 }],
      outcome: `"Right," says Effie. "Good." In the morning there's a ladder at her window, and {chancellor}'s horse has gone. The note says that you did your best.` },
    { id: 'dine', label: 'Have him to dinner', hint: 'Put him next to {chancellor}.',
      effects: [{ gold: -10, scale: true }, { commons: 3 }, { lords: -2 }],
      outcome: `She tells him that his collar's crooked, and that he's wrong about sheep. He chews for a bit. "What's right about sheep, then?" he says, and he wants to know. She goes scarlet. {chancellor} passes you a note under the table. It says, "Oh well."` },
  ],
});
decision({
  id: 'heiress_thursdays', kind: 'chain', small: true, title: 'She did my ears', scene: 'village', speaker: 'petitioner', speakerName: 'Lord Garrick, in a passion',
  text: `Effie Dunmore does it for other people now. She's in the old mill, on Thursdays. Girls come from three valleys, and bring the gentleman, and sometimes the father, and Effie tells him no for them, out loud, with the reasons. Lord Garrick has made a list of twelve weddings that are off. One of them was his. "She did my EARS!" shouts Lord Garrick.`,
  options: [
    { id: 'seal', label: 'Give her a licence', hint: 'With a seal on, for over the door.',
      effects: [{ commons: 7 }, { honor: 2 }, { lords: -9 }],
      outcome: `It's a help, having it official. Men have started to come in on Wednesdays, by themselves, by the back door, to ask her what's wrong with them while there's still time. One of them has had his teeth out. One has stopped shouting.` },
    { id: 'shut', label: 'Shut the mill', hint: 'There are twelve lords in this. And their sons.',
      effects: [{ lords: 8 }, { dread: 2 }, { commons: -7 }],
      outcome: `You put a guard on the door. On Thursday there are twenty girls in the road in front of him. They ask him, one after another, if he's happy in his work. On Friday he hands in his spear.` },
    { id: 'garrick', label: 'Send Garrick back in', hint: 'He walked out before the end.',
      effects: [{ honor: 4 }, { commons: 3 }, { lords: -4 }],
      outcome: `He's in there for an hour. It seems that she'd only got as far as the ears. There was a second half, and it was all the good things, and nobody had ever said any of them to him. He asks her for a copy.` },
  ],
});

// ---------------------------------------------------------------------------------------- the hunt
decision({
  id: 'lords_hunt', kind: 'petition', act: [1, 2], title: 'The best line', scene: 'farm', speaker: 'none',
  when: S => S.t >= 1 && summer(S) && owns(S, 'harrowdale'), setup: () => ({ p: 'harrowdale' }),
  text: `Lord Farrant has asked you to hunt with them, and it's a perfect morning, and you've got the good horse. The stag's away over the stream. The best line is straight through Esther Dunn's barley, three weeks off cutting. She has run out to stand in the gateway, with both her arms held out across it. There are thirty horses coming up behind you.`,
  options: [
    { id: 'ride', label: 'Jump the gate', hint: S => (S.dread >= 40 ? 'She\'ll get down. She has heard about you.' : 'She\'ll get down. They always do.'),
      effects: [{ lords: 10 }, { commons: -7 }, { unrest: 8, p: 'ctx' }],
      outcome: `She gets down. You have never gone so fast in your life, and they're all cheering, and Lord Cade is singing. You kill before noon. Riding home, you see it from the side. There's a street through the barley, as wide as Tallow Row.` },
    { id: 'round', label: 'Pull up, go round', hint: 'By the lane. At a walk.',
      effects: [{ commons: 7 }, { honor: 2 }, { lords: -8 }],
      outcome: `You pull up so hard that Lord Cade goes on without his horse. You all go by at a walk, and lose the stag, and the dogs. Esther Dunn still has her arms out. Her son has to come and take them down.` },
    { id: 'foot', label: 'Get down and walk it', hint: 'All thirty of them, in single file.',
      effects: [{ commons: 4 }, { honor: 3 }, { lords: -3 }],
      outcome: `They haven't been on foot in a field since they were boys. Garrick finds a frog. Young Lord Peverell, who isn't let near horses, has been following in a cart, and he's the first to see the stag. He doesn't tell anybody until it's gone.` },
  ],
});

// ---------------------------------------------------------------------------------------- the last night
wall({ who: 'Sergeant Flint', when: S => chose(S, 'sergeants_land') === 'swear' || chose(S, 'sergeants_leg') === 'sign' || chose(S, 'sergeants_leg') === 'hire', text: 'Sergeant Flint has taken his leg off, to be comfortable. He has a hammer, and it\'s a good leg.' });
wall({ who: 'Flint\'s sixty', when: S => chose(S, 'sergeants_leg') === 'take', text: 'Seven old men are sitting along the bottom of the wall. One of them has asked if the armoury is open.' });
wall({ who: 'Dickon Fell', when: S => chose(S, 'harvest_deserter') === 'lash' || chose(S, 'harvest_deserter') === 'leave', text: 'Dickon Fell went home this morning, to see to his mother. He\'s back. There\'s cake.' });
wall({ who: 'Dickon\'s mother', when: S => chose(S, 'harvest_deserter') === 'hang', text: 'Dickon Fell\'s mother has brought up a sack of barley. She gives it to the sergeant. She won\'t give it to you.' });
wall({ who: 'Edda Fitch', when: S => chose(S, 'best_shot') === 'rule' || chose(S, 'best_shot') === 'ask', text: 'Edda Fitch has the north tower. She has asked for everyone to be told, please, to call out their names in full.' });
wall({ who: 'Felix', when: S => chose(S, 'horses_worse') === 'burn', text: 'The new head groom has chalked "Felix" over the stable door. The horses are inside. They\'ve gone quiet.' });
wall({ who: 'Frida Ebb', when: S => chose(S, 'coal_thrives') === 'give', text: 'Davy has come up with his mother. Frida Ebb was the fifth in that house, he says. He\'s counting on his fingers.' });
wall({ who: 'Eustace Dole', when: S => !!chose(S, 'ash_preacher') && chose(S, 'preacher_cells') !== 'sign', text: 'Eustace Dole has found a box. He\'s at the south end. If you want a quiet place, they\'re all at the north.' });
wall({ who: 'Ferdy Eddowes', when: S => !!chose(S, 'rook_tin'), text: 'Ferdy Eddowes is selling arrows, at cost. He says that he must be going soft.' });
wall({ who: 'Effie', when: S => !!(chose(S, 'heiress_ward') || chose(S, 'heiress_thursdays')), text: 'Effie Dunmore is going along the front rank, telling each man what\'s wrong with how he is standing. They\'re standing better.' });
wall({ who: 'Effie gone', when: S => chose(S, 'heiress_widow') === 'again', text: 'Two ships were seen off Heron\'s Quay, going south. She didn\'t signal.' });
