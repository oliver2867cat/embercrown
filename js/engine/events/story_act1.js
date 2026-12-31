// Act I, the Small Crown: the bridge, the bank, the Baron, the drake, and who sits where at the Feast.
// The family and the fire are in spine.js, the north in north.js, and who did it in council.js.
import { decision, wall } from '../events.js';
import { flag, who, chose, seen, rel, status, owns } from '../data/storylib.js';

const atWar = (S, h) => status(S, h) === 'war';
const free = (S, h) => ['peace', 'truce', 'war'].indexOf(status(S, h)) >= 0;
const T = S => (S.traitor && S.traitor.seat) || 'chancellor';

// ------------------------------------------------------------------- the bridge
decision({
  id: 'harrow_bridge', kind: 'story', title: 'A table on the bridge', scene: 'field', speaker: 'marshal', order: 0, urgent: true,
  trigger: S => S.t === 1,
  text: S => `Varkald toll-men have set up a table on Harrow bridge. On your end of it. "They've brought cushions," says {marshal}. ` + ({
    wear: `Their sergeant asks politely after your neck. `,
    link: `Their sergeant is wearing half an iron link on a string. `,
    forge: `Their sergeant has a note. The Baron would like his iron back. `,
  }[chose(S, 'toll_chain')] || ``) + `Behind the table there are spears. In front of it is a queue of farmers with carts, in the rain. Every one of them has turned round to see what you'll do.`,
  options: [
    { id: 'clear', label: 'Clear the bridge', hint: 'Your first battle. Sir Brannoch will talk you through it.',
      effects: [{ do: 'battle', foe: 'varkald', at: 'harrowdale', win: 'bridge_won', lose: 'bridge_lost', size: 0.7, kind: 'bridge', why: 'If you win, the road is free, and their toll box is yours. If you lose, you lose soldiers, but no land.' }, { rel: -6, house: 'varkald' }], hidden: [],
      advocate: 'marshal', advice: { marshal: 'You\'ll never get a better one to learn on.' },
      outcome: `There is a moment, just before, when you can hear the river, and somebody's cow. Then everyone is running, and so are you.` },
    { id: 'pay', label: 'Pay, and learn their faces', hint: 'The farmers will watch you do it.',
      effects: [{ gold: -20 }, { lords: -5 }], hidden: [{ flag: 'toll_paid' }],
      advocate: 'chancellor', advice: { chancellor: 'Twenty gold. I have paid more to be insulted.' },
      outcome: `You count it out on to the table. The sergeant gives you a receipt, and hopes you'll have a good harvest. The farmers look at their boots. You will know him again, and the two with crossbows, and the one who couldn't look up.` },
    { id: 'cards', label: 'Sit down and play cards', hint: 'They have a table. It seems a waste.',
      effects: [{ rel: 7, house: 'varkald' }, { commons: -4 }], hidden: [{ flag: 'toll_cards' }, { later: 'toll_cards_debt', in: 3 }],
      outcome: `You play until dark, for buttons, with the sergeant. His name is Piers, and he can't bluff. The farmers go home the long way round. By the end of it you have every one of his buttons, and he owes you his coat.` },
  ],
});
decision({
  id: 'bridge_won', kind: 'chain', title: 'Less time than breakfast', scene: 'field', speaker: 'marshal', order: 0, urgent: true,
  text: `It has taken less time than breakfast. The cushions are in the river. Many are hurt, and seven dead, three of them yours. You had talked to one of the three this morning. The farmers are still in their queue. Nobody has told them they can go. The toll box is on the table, and Sergeant Piers is under it with a broken leg.`,
  options: [
    { id: 'give', label: 'Open the box to them', hint: 'They know what they paid.',
      effects: [{ commons: 8 }], hidden: [{ flag: 'bridge_won' }],
      outcome: `They come up one at a time and say what they paid, and nobody asks them to prove it. When the last cart has gone there is fourpence too much in the box. You never find out who it was who wouldn't say.` },
    { id: 'keep', label: 'Keep it, for your walls', hint: 'It is forty gold. The castle wall has a hole in it.',
      effects: [{ gold: 40 }, { lords: 3 }, { commons: -3 }], hidden: [{ flag: 'bridge_won' }],
      outcome: `It buys a good deal of stone. The farmers watch it go past them on a cart. You can see them working out what it comes to each.` },
    { id: 'home', label: 'Send the sergeant home', hint: 'With his leg set, and the box. Empty.',
      effects: [{ honor: 5 }, { rel: 6, house: 'varkald' }, { gold: 20 }], hidden: [{ flag: 'bridge_won' }, { flag: 'piers_home' }],
      outcome: `He goes in a cart, with the box on his knees. He doesn't thank you. He says, "He'll come himself, next time. You want to listen for the singing. When he sings all night, he's made up his mind."` },
  ],
});
decision({
  id: 'bridge_lost', kind: 'chain', title: 'Less time than breakfast', scene: 'field', speaker: 'marshal', order: 0, urgent: true,
  text: `It has taken less time than breakfast. There are fourteen dead, all of them yours, and you had talked to one of them this morning about the weather. Across the water the toll-men have sat down again. They don't shout anything. Their sergeant has taken his hat off. He keeps it off, in the rain, until the last of yours is on the cart.`,
  options: [
    { id: 'mine', label: 'Say it was your order', hint: 'It was.',
      effects: [{ honor: 7 }, { lords: -4 }], hidden: [{ flag: 'bridge_lost' }],
      outcome: `You say it in the yard, to the families. A woman near the front asks you what the plan had been. You tell her. She nods, slowly, as if it had been quite a good one.` },
    { id: 'dig', label: 'Say nothing. Dig.', hint: 'Fourteen is more than you would think.',
      effects: [{ commons: 6 }, { lords: -3 }], hidden: [{ flag: 'bridge_lost' }],
      outcome: `By dark your hands have gone, and they have stopped giving you the small spade.` },
    { id: 'learn', label: 'Ask what went wrong', hint: 'You will have to do this again.',
      effects: [{ unit: 'spears', n: 1, xp: 1 }, { commons: -3 }], hidden: [{ flag: 'bridge_lost' }],
      outcome: `"We stood in a line on a bridge," says {marshal}. "And so did they, and they'd got there first." There is something drawn on the tablecloth, in salt, with arrows. You sit up with it half the night.` },
  ],
});
decision({
  id: 'toll_cards_debt', kind: 'chain', cause: false, title: 'He never could bluff', scene: 'kitchen', speaker: 'petitioner', speakerName: 'Sergeant Piers, of Varkald', order: 40,
  when: S => free(S, 'varkald') || status(S, 'varkald') === 'pact',
  text: `Sergeant Piers has come to the kitchen door in the rain without a coat. It's yours, he says, he lost it fair, and he's come to pay the rest. In his hat he has the watch roster for Tollgate: who is on, who's asleep, and which door they prop open with a brick. "I thought about not coming," he says. "I'd only have lain awake."`,
  options: [
    { id: 'take', label: 'Take the roster', hint: 'You may never need it.',
      effects: [{ rel: -4, house: 'varkald' }], hidden: [{ flag: 'tollgate_roster' }],
      outcome: `He shows you which brick. Then he asks if there might be any soup. He hadn't liked to mention it until he'd paid.` },
    { id: 'stay', label: 'Ask him to stay', hint: 'The Baron has never got his name right.',
      effects: [{ unit: 'spears' }, { rel: -7, house: 'varkald' }], hidden: [{ flag: 'piers_stayed' }],
      outcome: `He thinks about it for so long that his soup goes cold. Then he goes out to the end of the road and comes back with a dozen others, who had been standing there to see how it went.` },
    { id: 'coat', label: 'Give him back his coat', hint: 'And the roster. It was only buttons.',
      effects: [{ honor: 4 }, { rel: 5, house: 'varkald' }], hidden: [{ flag: 'piers_coat' }],
      outcome: `He puts it on, there in the kitchen, and begins to do it up. It has no buttons. You had forgotten that they were his.` },
  ],
});

// ------------------------------------------------------------------- the bank
decision({
  id: 'bank_letter', kind: 'story', title: 'The bank has a date', scene: 'hall', speaker: 'merrow', speakerName: 'Mister Sallow, of the Merrow Bank', order: 30,
  trigger: S => S.t >= 1 && S.t <= 3 && S.debt && S.debt.owed > 0,
  text: `Mister Sallow, of the Merrow Bank, has a black ribbon on his hat. "The bank grieves with you," he says. "It would also like its {debt} gold, and it has a date in mind." Then he looks round at the servants. He would rather not say, in front of people, what the bank gets if you can't pay. He had supposed that you knew.`,
  options: [
    { id: 'swear', label: 'Promise to pay it all', hint: 'By the autumn of year three. He lends you more today.',
      effects: [{ oath: 'debt_merrow' }, { gold: 45 }], hidden: [],
      advocate: 'chancellor', advice: { chancellor: 'It can be done. I have a diagram.' },
      outcome: `He writes it down, and blots it, and turns it round for you to sign. "Your father would never give me a date," says Mister Sallow. He sounds as though he had been fond of him.` },
    { id: 'wool', label: 'Offer them the wool', hint: 'Two years of it, sold ahead. You sell little else.',
      effects: [{ do: 'wool', n: 8, for: 8 }, { debt: -90 }, { rel: 7, house: 'merrow' }], hidden: [{ flag: 'wool_sold' }], agenda: 'merrow',
      advice: { chancellor: 'Wool grows back, {grace}. I am told it is the best thing about it.' },
      outcome: `He is delighted. The bank has always admired your sheep. You are half way up the stairs before you start to wonder when it was that the bank had come to look at them.` },
    { id: 'ask', label: 'Send the servants out', hint: 'You would sooner hear it now.',
      effects: [{ lords: -3 }, { rel: 4, house: 'merrow' }], hidden: [{ flag: 'knows_security' }],
      outcome: `"The fire, {grace}," says Mister Sallow. "Stair and all. We did think it odd. It's worth ten times the loan. But he said it was the only thing in the house that he could do without."` },
  ],
});

// ------------------------------------------------------------------- the Baron
decision({
  id: 'toll_closed', kind: 'story', title: 'The Baron in person', scene: 'field', speaker: 'varkald', order: 6, urgent: true,
  trigger: S => S.t >= 5 && S.t <= 8 && ['peace', 'truce'].indexOf(status(S, 'varkald')) >= 0 && who(S, 'marshal') !== undefined,
  text: `Baron Ulric has come to close the road himself. He has brought a hundred riders, a striped tent, and a live goose, "for the table". He has plainly been looking forward to it. "There's no tax as honest as a bridge," says Baron Ulric. "My grandfather used to say that. A man can always swim." From today the toll is double.`,
  options: [
    { id: 'double', label: 'Pay him double', hint: 'It buys a year, perhaps.',
      effects: [{ gold: -60, scale: true }, { lords: -7 }, { rel: 5, house: 'varkald' }], hidden: [{ flag: 'toll_paid' }, { flag: 'baron_paid' }],
      advocate: 'chancellor', advice: { chancellor: 'I have priced the war. This is cheaper, until it isn\'t.' },
      outcome: `He counts it, moving his lips, and seems a little let down. He leaves you the goose anyway. It bites the steward, and nobody ever has the nerve to cook it.` },
    { id: 'war', label: 'Name a day', hint: 'War. You would be choosing the ground.',
      effects: [{ war: 'varkald' }, { lords: 6 }, { dread: 3 }], hidden: [],
      advocate: 'marshal', advice: { marshal: 'He\'ll come whatever you do. Better he comes angry.' },
      outcome: `He is so pleased that he embraces you. "Thursday?" says Baron Ulric. That night there are lamps in the striped tent until late, and you can hear him singing.` },
    { id: 'champions', label: 'Settle it by champions', hint: 'One of ours, one of theirs. A coin in the air.',
      effects: [{ lords: 3 }, { do: 'roll', odds: 0.5, win: 'champion_won', lose: 'champion_lost', why: 'If ours wins, the Baron pays you, and leaves the road alone for a year or more. If ours loses, you owe him a season\'s toll, or it is war.' }], hidden: [],
      outcome: `They find a flat place by the river. Both sides bring something to eat. {marshal} is asked to choose a champion, and says that won't be necessary, and starts to take off a perfectly good coat.` },
    { id: 'dinner', label: 'Ask him in to dinner', hint: 'He has brought the goose.',
      req: S => (chose(S, 'toll_chain') === 'forge' ? 'He is looking at your spearheads. He knows that iron.' : chose(S, 'harrow_bridge') === 'clear' && !flag(S, 'piers_home') ? 'He would, any other year. He knew some of the men on that bridge.' : null),
      effects: [{ gold: -20 }, { rel: 22, house: 'varkald' }, { pact: 'varkald', for: 6 }, { commons: -3 }], hidden: [{ flag: 'ulric_dined' }],
      outcome: `He stays all afternoon. He sings twice, and weeps once, about a horse. He is ten miles up the road before he remembers the toll, and then he is too embarrassed to come back. He sends you a man to say so.` },
  ],
});
decision({
  id: 'champion_won', kind: 'chain', title: 'Four minutes', scene: 'field', speaker: 'varkald', order: 0, urgent: true,
  text: `{marshal} goes down in the first minute, and gets up again, which nobody had planned for. It takes four. The Baron's man is sitting in the river, looking surprised. Ulric takes out a purse, looks at it, puts it back, and takes out a larger one. "Fair's fair," he says. His chin is not quite steady. He had bet his horse.`,
  options: [
    { id: 'purse', label: 'Take the purse', hint: 'And the road. He is a man of his word.',
      effects: [{ gold: 50 }, { lords: 6 }, { pact: 'varkald', for: 5 }], hidden: [{ flag: 'champion_won' }],
      outcome: `The tent comes down that evening. {marshal} can't lift a cup for a month, and tells the story to anyone who will hold one.` },
    { id: 'horse', label: 'Give him back his horse', hint: 'He has had it since it was a foal.',
      effects: [{ rel: 20, house: 'varkald' }, { honor: 4 }, { pact: 'varkald', for: 6 }], hidden: [{ flag: 'champion_won' }, { flag: 'ulric_horse' }],
      outcome: `He can't speak. He shakes your hand, and forgets to let go of it. Then he gets up on the horse, and rides it round your entire army, once, at a walk, so that everyone can have a look at it.` },
  ],
});
decision({
  id: 'champion_lost', kind: 'chain', title: 'Four minutes', scene: 'field', speaker: 'varkald', order: 0, urgent: true,
  text: `{marshal} goes down in the first minute, and gets up again, and goes down again. It takes four, all told. The Baron has come across the grass himself to look, with a flask. "Breathing," he says. "Good. Good man." He holds the cup. He is really very decent about it. You owe him a season's toll.`,
  options: [
    { id: 'pay', label: 'Pay him on the spot', hint: 'It was a fair fight.',
      effects: [{ gold: -65, scale: true }, { honor: 5 }, { pact: 'varkald', for: 4 }], hidden: [{ flag: 'champion_lost' }],
      outcome: `"I'll say this for you," says Baron Ulric, and then he can't think what it was. {marshal} comes home in the cart with the goose.` },
    { id: 'dispute', label: 'Dispute the footing', hint: 'The grass was wet. Everyone saw that it was wet.',
      effects: [{ war: 'varkald' }, { honor: -7 }, { lords: 2 }], hidden: [{ flag: 'champion_lost' }],
      outcome: `The Baron looks at the grass, and then at you. He isn't angry. He looks like someone who has bitten on a stone. He doesn't sing that night. The lamps go out early.` },
  ],
});
decision({
  id: 'varkald_raid', kind: 'story', title: 'Made out in full', scene: 'burning', speaker: 'marshal', order: 12, urgent: true,
  trigger: S => S.t >= 6 && S.t <= 11 && atWar(S, 'varkald') && S.prov.harrowdale.owner === 'player',
  text: `Riders at Harrowdale, before dawn. Two barns are burning, and they have taken the plough horses. There is a receipt nailed to the doorpost, made out in full, because the Baron is particular about such things. One old man is dead. He had got out, and then gone back in for his bellows. He isn't on the receipt.`,
  options: [
    { id: 'ride', label: 'Ride after them', hint: 'Plough horses are slow. You might catch them at the ford.',
      effects: [{ do: 'battle', foe: 'varkald', at: 'harrowdale', win: 'raid_won', lose: 'raid_lost', size: 0.85, kind: 'field', why: 'If you win, the horses come home, and some of his riders with them. If you lose, you lose soldiers, but no land.' }], hidden: [],
      advocate: 'marshal', advice: { marshal: 'They\'ve an hour on us, and they\'re leading sixty horses.' },
      outcome: `You can follow it in the dark. They have gone straight across the winter wheat.` },
    { id: 'bar', label: 'Put the fires out first', hint: 'The horses will be over the river by noon.',
      effects: [{ commons: 5 }, { grain: -12 }, { lords: -4 }], hidden: [],
      outcome: `You save one of the barns, more or less, with a line of buckets from the pond. In the spring they pull the ploughs themselves, six to a rope. You take an end for a morning, and can't stand up straight till Sunday.` },
    { id: 'burn', label: 'Burn something of his', hint: 'He will expect a receipt.',
      effects: [{ dread: 6 }, { honor: -6 }, { power: -1, house: 'varkald' }, { gold: 25 }], hidden: [{ flag: 'burned_mill' }],
      outcome: `It is a mill, at a place called Quernside. It goes up like paper. The miller stands in the road holding his cat, and asks your captain whether there is anything that he should sign.` },
  ],
});
decision({
  id: 'raid_won', kind: 'chain', title: 'At the ford', scene: 'field', speaker: 'marshal', order: 0, urgent: true,
  text: `You caught them at the ford. Plough horses will not be hurried, by anybody. You have the horses back, and six of the riders, sitting in a row on the bank with their hands on their heads. The one at the end is about sixteen, and he has a pair of bellows under his arm. He says he doesn't know why he picked them up.`,
  options: [
    { id: 'widow', label: 'Take him to the widow', hint: 'Him, and the bellows. She can decide.',
      effects: [{ commons: 6 }, { honor: 4 }, { unrest: -8, p: 'harrowdale' }], hidden: [{ flag: 'bellows_boy' }],
      outcome: `She looks at him, and then at the bellows. "He'd never let me touch those," she says. She shows the boy where the forge is. He is still there at midsummer, and she has moved the bellows down to where he can reach them.` },
    { id: 'ransom', label: 'Send the Baron a bill', hint: 'Made out in full.',
      effects: [{ gold: 60, scale: true }, { rel: 4, house: 'varkald' }], hidden: [],
      outcome: `Six men, one night's lodging, soup. He pays it by return. He has queried the soup.` },
    { id: 'hang', label: 'Hang them at the ford', hint: 'Where the next ones will see it.',
      effects: [{ dread: 8 }, { honor: -6 }, { power: -1, house: 'varkald' }], hidden: [{ flag: 'hanged_at_ford' }],
      outcome: `There aren't enough trees. It takes most of the afternoon. The horses stand and watch, patiently, with their harness on.` },
  ],
});
decision({
  id: 'raid_lost', kind: 'chain', title: 'At the ford', scene: 'field', speaker: 'marshal', order: 0, urgent: true,
  text: `They had left the horses standing in the ford, where you would be sure to see them, and they were in the trees on both sides. It is an old trick. {marshal} knows the name of it. On the way home you pass the barns again. People have come out. They start to cheer, and then see how many of you there are.`,
  options: [
    { id: 'walk', label: 'Get down and walk', hint: 'There are men who can\'t. They can have the horse.',
      effects: [{ commons: 5 }, { lords: -4 }, { honor: 3 }], hidden: [],
      outcome: `It is fourteen miles. Somewhere about the sixth, one of the men on your horse begins to tell a joke, and nobody stops him, and it turns out not to have an end.` },
    { id: 'wall', label: 'Put the money into walls', hint: 'You won\'t be caught in the open again.',
      effects: [{ gold: -45, scale: true }, { fort: 1, p: 'harrowdale' }], hidden: [],
      outcome: `They use the stones from the barns. One of them has a child's height cut into it, year by year, up to about the age of seven. The mason sets it on the inside.` },
  ],
});
decision({
  id: 'tollgate_terms', kind: 'story', title: 'He isn\'t asking', scene: 'field', speaker: 'varkald', speakerName: 'A Varkald herald', fired: 'engine', urgent: true, order: 4,
  text: `It is the same herald, thinner. The Baron would like to know what you would take, to stop. He would like it understood that he isn't asking. "He is asking," says the herald, when the door is shut. "He's been walking up and down all night. He keeps on saying the names of the bridges."`,
  options: [
    { id: 'knee', label: 'His knee', hint: 'He would keep his hall, and hold it from you.',
      effects: [{ vassal: 'varkald' }, { honor: 4 }, { lords: 4 }], hidden: [{ flag: 'ulric_vassal' }],
      req: S => (rel(S, 'varkald') < -70 ? 'He would rather die in it. He has said so, at some length.' : null),
      outcome: `He does it in the road, in the wet, in front of both armies, and then can't get up again. It takes you and the herald, one at each arm. "Thank you," says Baron Ulric, and is furious with himself.` },
    { id: 'gold', label: 'His gold', hint: S => (owns(S, 'tollgate') ? 'All of it. The road is yours already.' : 'All of it. He would keep the road.'),
      effects: [{ peace: 'varkald' }, { gold: 140 }], hidden: [],
      outcome: `It comes in the toll boxes, twenty-six years of them, each with its date. A good deal of it is in pennies. You know some of the farms.` },
    { id: 'irontor', label: 'Irontor', hint: 'Tell him that you are coming to fetch it.',
      effects: [{ dread: 5 }, { lords: 5 }, { commons: -4 }], hidden: [],
      outcome: `The herald writes it down. He asks how it is spelled, and then he shakes his head, and says that of course he knows how it is spelled. He was born there.` },
  ],
});
decision({
  id: 'ulric_in_chains', kind: 'story', title: 'Made to measure', scene: 'hall', speaker: 'varkald', fired: 'engine', urgent: true, order: 3,
  text: S => `Four men carry Baron Ulric in, because he won't walk. They have chained him to his own chair. His wife has packed him a lunch. ` + ({
    wear: `"I hope the chain was comfortable," he says. "I had it made to measure."`,
    link: `"I've still got your half a link," he says. "I'd had that chain made to measure."`,
    forge: `"Ninety-one spearheads, I'm told," he says. "And I'd had it made to measure."`,
  }[chose(S, 'toll_chain')] || `"I had a chain made for you once," he says. "To measure."`) + ` Then he looks round your hall, and up at the roof. "It's a good deal smaller than I'd been charging for," he says.`,
  options: [
    { id: 'chair', label: 'Give him back his chair', hint: 'And his hall. He would hold it from you.',
      effects: [{ vassal: 'varkald' }, { honor: 6 }, { lords: -4 }], hidden: [{ flag: 'ulric_vassal' }],
      outcome: `He stares at you. Then he puts his big face in his hands and cries, loudly, and has to be found a napkin. "Nobody tells you what to do about that," says Baron Ulric. "Somebody being decent. My grandfather never said a word."` },
    { id: 'cell', label: 'Give him a room downstairs', hint: 'With a good lock. His people will ask after him.',
      effects: [{ dread: 5 }, { lords: 4 }, { unrest: 8, p: 'irontor' }], hidden: [{ flag: 'ulric_jailed' }],
      outcome: S => (chose(S, 'toll_chain') === 'wear' ? `You have the chain brought up, and count the links for him, aloud, all four hundred. He joins in at about sixty. ` : `He wants to know what the rent is. `) + `The gaolers grow fond of him. In the evenings you can hear the whole cellar singing.` },
    { id: 'block', label: 'The block', hint: 'He has a wife. She does not sing.',
      effects: [{ dread: 10 }, { honor: -7 }, { unrest: 14, p: 'irontor' }], hidden: [{ flag: 'ulric_dead' }],
      outcome: `He sings, on the way across the yard. It's a comic song, about a miller, and it has a great many verses. He gets through nearly all of them. That evening his wife sends for him, and for the lunch basket.` },
  ],
});

// ------------------------------------------------------------------- a hundred and twenty men with nothing to do
decision({
  id: 'corwin_offer', kind: 'story', title: 'I recommend paying us', scene: 'field', speaker: 'petitioner', speakerName: 'Red Corwin, a captain for hire', order: 45,
  trigger: S => S.t >= 6 && S.t <= 19 && who(S, 'marshal') !== 'corwin',
  text: `There are a hundred and twenty sellswords in your lower field, cooking. Nobody asked them to be there. Their captain has red hair going grey, and a hat with a hole in it. "We'll be here till the weather turns, {grace}, whether you pay us or not," says Red Corwin. "I recommend paying us." He might be telling you that it looks like rain.`,
  options: [
    { id: 'hire', label: 'Pay them', hint: 'He has never broken a contract. Contracts end.',
      effects: [{ gold: -65, scale: true }, { sellswords: 2, for: 6 }, { commons: -3 }], hidden: [{ flag: 'corwin_hired' }],
      advocate: 'marshal', advice: { marshal: 'I\'d sooner have them where I can count them.' },
      outcome: `He reads the contract from beginning to end, with his finger under the words, and asks you to change one of them. It is "loyal". He would like it to say "punctual".` },
    { id: 'land', label: 'Give them the empty land', hint: 'It is empty because nothing grows there.', req: S => (owns(S, 'harrowdale') ? null : 'Harrowdale isn\'t yours to give.'),
      effects: [{ pop: 1, p: 'harrowdale' }, { lords: -5 }], hidden: [{ flag: 'corwin_settled' }, { later: 'corwin_ploughs', in: 4 }],
      outcome: `There is a silence. One of them bends down and picks up some of the field, and looks at it, and doesn't seem to know where to put it. "What do you do with it?" says Red Corwin.` },
    { id: 'road', label: 'Show them the road', hint: 'It is your road. They will be on it.',
      effects: [{ lords: 4 }], hidden: [{ later: 'corwin_robs', in: 3 }],
      outcome: `He takes his hat off to you, and means it. By noon they have packed, and scoured the pots, and filled in the latrines. They leave the field cleaner than they found it. They go north, to where the road is lonely.` },
  ],
});
decision({
  id: 'corwin_ploughs', kind: 'chain', cause: false, title: 'In battle order', scene: 'village', speaker: 'petitioner', speakerName: 'Red Corwin, a farmer', order: 60,
  when: S => who(S, 'marshal') !== 'corwin' && owns(S, 'harrowdale'),
  text: `You ride out to see what has become of them. They have ploughed all of it in battle order. The furrows run dead straight for half a mile, and then the entire field wheels to the left around a stone. "Habit," says Red Corwin. He has something to show you. He brings it out from behind his back, in both hands. It is a turnip.`,
  options: [
    { id: 'eat', label: 'Eat it', hint: 'He is watching you closely.',
      effects: [{ grain: 14 }, { commons: 5 }], hidden: [{ flag: 'corwin_farmer' }],
      outcome: `It is a terrible turnip. You eat the whole thing, raw, in front of a hundred and twenty men who have killed people for money. Not one of them breathes until you have finished.` },
    { id: 'levy', label: 'Ask how many would fight', hint: 'Not today. One day.',
      effects: [{ unit: 'menatarms' }, { manpower: 1 }, { commons: -3 }], hidden: [],
      outcome: `"All of us," says Red Corwin, after a while. "It's just that we'd want to be back by August." He puts the turnip away in his coat.` },
  ],
});
decision({
  id: 'corwin_robs', kind: 'chain', cause: false, title: 'One cart in ten', scene: 'snow', speaker: 'chancellor', order: 60,
  when: S => who(S, 'marshal') !== 'corwin',
  text: `Carts are being stopped on the north road, very politely, the carters say. They take one cart in ten, and give you a token to show the next lot, so that you won't be troubled twice. There hasn't been a robbery on it since. It is the best-run road in the kingdom. Their captain has a hat with a hole in it.`,
  options: [
    { id: 'warden', label: 'Make him warden of it', hint: 'He is doing the job already.',
      effects: [{ gold: 35, scale: true }, { commons: 4 }, { lords: -6 }], hidden: [{ flag: 'corwin_road' }],
      outcome: `He asks for a badge. You have one made, and he wears it on the hat, over the hole. One cart in twenty, from then on, and there's a lamp at every milestone.` },
    { id: 'cut', label: 'Ask for half', hint: 'Quietly. Nobody need write it down.',
      effects: [{ gold: 70, scale: true }, { honor: -6 }], hidden: [{ flag: 'road_half' }],
      outcome: `It comes on the first of the month, in a flour sack, with an account of every cart. He's scrupulously honest. It is a strange feeling to be the least honest person on the road.` },
    { id: 'hunt', label: 'Ride them down', hint: 'It will cost you men. It is your road.',
      effects: [{ loseMen: 0.08 }, { lords: 6 }, { dread: 4 }], hidden: [{ flag: 'corwin_hunted' }],
      outcome: `It takes three weeks and costs you seventeen men. They don't run. Corwin sends you his sword, with the contract tied round it, the one you never signed. By the spring there are robbers on the north road, and they aren't polite.` },
  ],
});

// ------------------------------------------------------------------- the drake
decision({
  id: 'drake_shadow', kind: 'story', title: 'Every dog lies down', scene: 'drake', speaker: 'dravane', order: 25, long: true,
  trigger: S => S.t >= 7 && S.t <= 9 && !atWar(S, 'dravane'),
  text: `A shadow goes over the yard, and every dog in the keep lies down. It takes a long time to go over. You had known that the Queen of Dravane had a dragon. You had thought of it as something on a flag. Within the hour there is a letter.\n"You will have seen Nightjar. He is quite tame. I should like to know whether you are. Seraphine. P.S. Sir Brannoch's girl feeds him. She has a way with him."`,
  options: [
    { id: 'equal', label: 'Say that you are not', hint: 'She may only be asking so that she can plan.',
      effects: [{ lords: 5 }, { honor: 2 }, { rel: -4, house: 'dravane' }], hidden: [{ flag: 'not_tame' }],
      outcome: `Her answer comes by return, and it is one word long. "Good."` },
    { id: 'neighbour', label: 'Say that you are', hint: 'It would be the truth. She has fourteen hundred spears.',
      effects: [{ rel: 14, house: 'dravane' }, { lords: -5 }], hidden: [{ flag: 'tame' }], agenda: 'dravane',
      advice: { marshal: 'I\'d tell her yes. My girl stands next to that thing.' },
      outcome: `She sends you a present. It is a collar, in soft leather, beautifully made. It is a joke, of course. It's your size.` },
    { id: 'invite', label: 'Ask her to the Feast', hint: 'You will need a bigger table.',
      effects: [{ rel: 8, house: 'dravane' }, { gold: -15 }], hidden: [{ flag: 'seraphine_invited' }],
      outcome: `"Will there be dancing?" she writes. "He likes to watch." The groundsman asks you, carefully, how much a dragon weighs.` },
  ],
});

// ------------------------------------------------------------------- the Feast, before
const GUEST = [{ rel: -3, house: 'all' }];
const seat1 = (h, text) => S => (status(S, h) === 'war' ? 'You are at war. The letter says yes all the same.' : text);
decision({
  id: 'feast_seat', kind: 'story', title: 'One chair', scene: 'feast', speaker: 'chancellor', order: 7, urgent: true,
  trigger: S => S.t === 9,
  text: `The Feast of Embers comes to Cinderfell this autumn, for the first time in forty years. Your father asked for it, and nobody can say why. Every great house has written to accept, and every one of them has enquired, in the last paragraph, where it will be sitting. There is one chair at your right hand.`,
  options: [
    { id: 'dravane', label: 'Queen Seraphine', hint: seat1('dravane', 'She has the largest army.'), effects: [{ rel: 15, house: 'dravane' }].concat(GUEST), hidden: [{ flag: 'feast_seat', v: 'dravane' }], agenda: 'dravane',
      advice: { marshal: 'Put her where I can see her hands.' },
      outcome: `She asks only that the window behind her be left open, so that he can see in.` },
    { id: 'merrow', label: 'Lady Ysolde', hint: seat1('merrow', 'She owns the chair, strictly speaking.'), effects: [{ rel: 15, house: 'merrow' }].concat(GUEST), hidden: [{ flag: 'feast_seat', v: 'merrow' }], agenda: 'merrow',
      advice: { chancellor: 'She will put a price on the chair. It is still the cheapest of the four.' },
      outcome: `She sends ahead her own cushion, her own cup, and a man to count the spoons. He counts them before the Feast, and he'll count them after it.` },
    { id: 'sarn', label: 'The Luminary', hint: seat1('sarn', 'The Keepers will be so happy.'), effects: [{ rel: 15, house: 'sarn' }, { keepers: 4 }].concat(GUEST), hidden: [{ flag: 'feast_seat', v: 'sarn' }], agenda: 'sarn',
      advice: { whisperer: 'He never says anything at dinner. I find that restful in a guest.' },
      outcome: `He'd have been content with a stool by the kitchen door, he writes. He encloses a plan of the hall, with his chair marked on it.` },
    { id: 'hollin', label: 'Thane Rowan', hint: seat1('hollin', 'The others will think that you have forgotten how it\'s done.'), effects: [{ rel: 15, house: 'hollin' }].concat(GUEST), hidden: [{ flag: 'feast_seat', v: 'hollin' }],
      outcome: `He writes back on a piece of bark. He will sit where he is put, and he thanks you. But not near the fire, if it is all the same to you. Any of the fires.` },
  ],
});
decision({
  id: 'feast_door', kind: 'story', title: 'Eleven doors', scene: 'hall', speaker: 'marshal', order: 8, urgent: true,
  trigger: S => S.t === 9,
  text: `Two hundred strangers, with knives for their meat, and eleven doors. {marshal} says that doors are the host's business. {chancellor} knows of a firm, very reasonable, who bring their own tunics. {whisperer} says that the best guards are the ones whom nobody takes for guards, and that somebody will have to carry the plates.\nWho holds the doors?`,
  options: [
    { id: 'marshal', label: '{marshal}\'s soldiers', hint: 'They know the walls. They have boots.', effects: [{ loyalty: 5, seat: 'marshal' }, { lords: 2 }], hidden: [{ flag: 'feast_door', v: 'marshal' }],
      outcome: `{marshal} walks round all eleven of them, twice, trying the handles.` },
    { id: 'chancellor', label: '{chancellor}\'s firm', hint: 'Forty men, one price, no feeding.', effects: [{ loyalty: 5, seat: 'chancellor' }, { gold: 15 }], hidden: [{ flag: 'feast_door', v: 'chancellor' }],
      outcome: `They come in the afternoon, in two wagons, and are very quiet and professional. They have asked for the hall to be paced out for them beforehand. Somebody has done it.` },
    { id: 'whisperer', label: '{whisperer}\'s waiters', hint: 'You won\'t know which ones they are.', effects: [{ loyalty: 5, seat: 'whisperer' }, { commons: 2 }], hidden: [{ flag: 'feast_door', v: 'whisperer' }],
      outcome: `You try all evening to pick them out. You are nearly sure about the girl with the soup.` },
    { id: 'own', label: 'Your own household', hint: 'Grooms and cooks. It will cost you, and it will hurt feelings.', effects: [{ gold: -30 }, { loyalty: -4, seat: 'all' }], hidden: [{ flag: 'feast_door', v: 'own' }],
      outcome: `Cook takes the north door, with a rolling pin. The lampman takes the south. Nobody at your table remarks upon it, all through dinner.` },
  ],
});
decision({
  id: 'bank_date', kind: 'story', title: 'Every coin', scene: 'hall', speaker: 'merrow', speakerName: 'Mister Sallow, of the Merrow Bank', order: -2, urgent: true, first: true, fired: 'engine',
  text: `Mister Sallow has come a day early for the Feast, with the ledger under his arm. He opens it at the page that you signed, and turns it round. "Every coin," it says, in your writing. There are {debt} still to pay. He doesn't say anything. He has taken off his hat, and is holding it, like somebody waiting for news of a friend.`,
  options: [
    { id: 'silver', label: 'Sell him the silver', hint: 'Your mother\'s. It would very nearly cover it.',
      effects: [{ keepOath: 'debt_merrow' }, { debt: -9999 }, { gold: -60, scale: true }, { lords: -7 }], hidden: [{ flag: 'silver_sold' }],
      outcome: `He weighs it himself, on the kitchen scales, and he is scrupulous about it. He gives you back one spoon. It has been chewed, he says, by a child, and the bank couldn't possibly put a figure on it.` },
    { id: 'wool', label: 'Give him the wool instead', hint: 'It isn\'t what you swore. You would both know that.',
      req: S => (flag(S, 'wool_sold') ? 'He has the wool already.' : null),
      effects: [{ breakOath: 'debt_merrow' }, { do: 'wool', n: 16, for: 8 }, { debt: -190 }, { honor: 4 }], hidden: [{ flag: 'wool_sold' }],
      outcome: S => `"It isn't what it says," says Mister Sallow. He takes a long time over the pen. "I shall put down that you offered." Then he asks if he might have his supper in the kitchen. ` +
        (T(S) === 'chancellor' ? `He says that he'll be asked to read aloud tomorrow.` : `He doesn't care to be watched while he eats.`) },
    { id: 'say', label: 'Say that you broke it', hint: 'You did. He would sooner hear it from you.',
      effects: [{ breakOath: 'debt_merrow' }, { honor: 3 }], hidden: [],
      outcome: `"Thank you," says Mister Sallow, and writes it in the margin, small. "Your father used to hide in the pantry." He shuts the book. He stays to supper, and eats everything as though he were sorry about it.` },
  ],
});

// ------------------------------------------------------------------- the Feast, after
const SORRY = { chancellor: 'merrow', marshal: 'dravane', whisperer: 'sarn' };
const won = S => !!chose(S, 'feast_won');
decision({
  id: 'name_the_patron', kind: 'story', title: 'They are appalled', scene: 'council', speaker: 'none', order: 6, urgent: true, long: true,
  trigger: S => S.t >= 11 && S.t <= 14 && !!flag(S, 'judged') && S.traitor && S.traitor.struck,
  setup: S => ({ h: SORRY[T(S)] }),
  text: S => ({
    chancellor: `Lady Ysolde writes that she is appalled. Mister Sallow has been dismissed. The guards were from a firm. ` + (won(S) ? `She has the honour to remain your friend, and your banker, and she encloses a ham.` : `She understands that a quantity of silver has gone astray, and she would be so glad to lend you some. She encloses a ham.`) + `\nIt is a very well made lie, and everybody at the table has read it, and they are all looking at the ham.`,
    marshal: (won(S) ? `Queen Seraphine writes that four hundred of her men were lost on a night march. She is told that their maps were poor. She would be glad to have the banners back.`
      : chose(S, 'feast_paid') ? `Queen Seraphine writes that four hundred of her men lost their way, on a night march. She is told that you were civil to them. She would like you to know that the gold will be spent on maps.`
        : `Queen Seraphine has sent your horses back. They have been groomed, and their manes are plaited. She is told that some of her men lost their way on a night march, and brought them home by mistake.`) + ` She doesn't say that she is sorry, and she doesn't say that she isn't.\nEverybody at the table has read it. They are waiting for you.`,
    whisperer: `The Luminary writes that he wept. A few poor souls, he says, misled by too much love. ` + (won(S) ? `He has ordered a month of prayer, for you in particular, and he is sending a bell.` : `He hears that you have lost a great many papers. He has some excellent clerks, who would be so happy to help you write them again. He is sending a bell.`) + `\nEverybody at the table has read it. {warden} would like to know, in a small voice, how large the bell is.`,
  }[T(S)]),
  options: [
    { id: 'aloud', label: 'Call it what it was', hint: 'In every market square. They will not forgive it.',
      effects: [{ honor: 6 }, { commons: 4 }, { lords: 3 }, { rel: -20, house: 'patron' }], hidden: [{ flag: 'patron_named' }],
      outcome: S => ({
        chancellor: `It is read out in every market, with the interest. By the end of the week people are bringing you hams. You have never seen so many. They come with notes.`,
        marshal: won(S) ? `You send the banners back, washed and folded, with a list of names, and the ages next to them. You have it read out in every market, too. The youngest was fifteen.`
          : `You write it all down, and what time it was, and who was standing where, and have it read out in every market in the north. You send her a copy. It comes back with the spelling put right.`,
        whisperer: `The bell arrives anyway. You have it melted down in the square, and there's enough for six hundred cooking pots. People say that the soup tastes of it.`,
      }[T(S)]) },
    { id: 'war', label: 'Answer it with an army', hint: 'Every house in the north would understand.',
      effects: [{ war: 'patron' }, { lords: 5 }, { dread: 6 }], hidden: [{ flag: 'patron_named' }],
      outcome: S => ({
        chancellor: `You send the ham back, with a herald in full armour. He is to say the word clearly, and to wait for a receipt. Lady Ysolde writes him one. She has beautiful handwriting. Under "Reason" she has put "Clerical error".`,
        marshal: `Your herald throws your glove down on the floor of her hall. The Queen gets up and fetches it herself, and asks him if you would like it back. He says that it isn't that sort of glove. "Then I'll bring it," she says.`,
        whisperer: `The bell has got as far as the river when you have it turned round, and one word cut into it. It takes four oxen to deliver a declaration of war. He could hear it coming for two days.`,
      }[T(S)]) },
    { id: 'hold', label: 'Answer it in private', hint: 'Blackmail, politely. They would pay to keep it quiet.',
      effects: [{ gold: 90, scale: true }, { dread: 4 }, { honor: -4 }], hidden: [{ flag: 'patron_held' }],
      outcome: `You write that you quite understand. You mention, in passing, that you have kept every scrap of paper. The reply is prompt, and warm, and has a banker's draft in it. There will be another one in the spring. You hadn't asked for it.` },
    { id: 'thank', label: S => ({ chancellor: 'Thank her for the ham', marshal: won(S) ? 'Send the banners back' : 'Thank her for the letter', whisperer: 'Thank him for the bell' }[T(S)]), hint: 'You can\'t afford to know what you know. Not yet.',
      effects: [{ rel: 10, house: 'patron' }, { lords: -6 }, { commons: -3 }], hidden: [{ flag: 'patron_hidden' }],
      outcome: S => `It takes you most of an evening to write three polite lines. Afterwards you go down to the hall. ` + (chose(S, 'feast_paid') ? `They have put the chairs straight. You know exactly which one it was.` : `They have scrubbed the floor. You know exactly where to put your feet.`) },
  ],
});

// ------------------------------------------------------------------- the first winter after the Feast
// The day that is cut into the doorpost in north.js (quiet_village). It comes round again in story_act2.js (jubilee_2).
decision({
  id: 'jubilee', kind: 'story', title: 'Ring for it', scene: 'shrine', speaker: 'petitioner', speakerName: 'A Keeper from Dawnspire', order: 20, urgent: true,
  trigger: S => S.t === 11 && !!status(S, 'sarn') && status(S, 'sarn') !== 'war',
  text: S => `Once a year, at first snow, the Luminary heals all day, and every town in the north rings its bells for him. This year it is to be a thousand people. He has kept thirty places for Cinderfell. There is a queue in the yard already. Some of them have been carried here. ` +
    (T(S) === 'whisperer' && S.traitor && S.traitor.struck ? `He doesn't mention the Feast.` : `They have all washed their faces.`),
  options: [
    { id: 'send', label: 'Send the thirty', hint: 'In carts, with straw. He asks nothing for it.',
      effects: [{ gold: -10 }, { commons: 6 }, { rel: 6, house: 'sarn' }], hidden: [], agenda: 'sarn',
      advocate: 'warden', advice: { warden: 'Let them go, child. It is what it\'s for.', whisperer: 'Thirty people walk home. I can\'t think what there would be to look into.' },
      outcome: `Thirty go in the carts, and thirty walk home. One has her crutches over her shoulder. A boy who had never heard anything in his life is standing under the bell tower with his mouth open, and won't come away.` },
    { id: 'ring', label: 'Ring, and send nobody', hint: 'It is a long road, and a cold one.',
      effects: [{ keepers: 4 }, { commons: -2 }], hidden: [],
      outcome: `They ring from first light. It is a still day. You can hear the bells in the next valley, and the one after that, and on up the road until there aren't any. The people in the yard listen for a while, and go home.` },
    { id: 'quiet', label: 'No bells this year', hint: 'Thane Rowan has asked you not to. He won\'t say why.',
      effects: [{ rel: 10, house: 'hollin' }, { keepers: -7 }, { commons: -4 }], hidden: [],
      advocate: 'whisperer', advice: { whisperer: 'I\'m told that the Thane sits up all that night. With the door wedged.' },
      outcome: `It is very quiet. The thirty of them stand about in the yard until it gets dark, in case you should change your mind. Then they help one another down the hill. The last one turns round, and waves.` },
  ],
});

// ------------------------------------------------------------------- the last evening
wall({ who: 'The goose', when: S => chose(S, 'toll_closed') === 'double' || chose(S, 'champion_lost') === 'pay', text: 'The Baron\'s goose has got up on to the wall. Nobody dares move it. They\'ve decided that it is a good sign.' });
wall({ who: 'Sergeant Piers', when: S => !!flag(S, 'piers_stayed'), text: 'Sergeant Piers is playing cards for buttons on the south stair, and losing. Every one of his men has a full coat.' });
wall({ who: 'Sergeant Piers', when: S => !!flag(S, 'piers_home') && flag(S, 'ulric_vassal'), text: 'Sergeant Piers has come up the road on his bad leg. He has brought cushions.' });
wall({ who: 'The bridge', when: S => !!flag(S, 'bridge_lost'), text: 'Fourteen names are chalked up by the main gate, in good straight letters. The top one liked to talk about the weather.' });
wall({ who: 'Corwin\'s men', when: S => !!flag(S, 'corwin_farmer') && who(S, 'marshal') !== 'corwin', text: 'Red Corwin\'s men have walked in from their fields, in step. They would like to be back by August, they say.' });
wall({ who: 'The bellows boy', when: S => !!flag(S, 'bellows_boy'), text: 'The boy from the ford is keeping the east braziers hot, with a pair of old bellows. Nobody else may touch them.' });
wall({ who: 'The ford', when: S => !!flag(S, 'hanged_at_ford'), text: 'Six of the ones out there are wearing rope. They have come from the ford, and stopped just below you.' });
wall({ who: 'The bell boy', when: S => chose(S, 'jubilee') === 'send', text: 'The boy who came back from the Jubilee with his hearing is up in the bell tower. He asked to ring it.' });
