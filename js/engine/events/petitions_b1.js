// Court petitions, pack B1: invented names begin with G, H, I or J.
import { decision, wall } from '../events.js';
import { chose, emberSpent, flag, home, owns, revealed, status, winter } from '../data/storylib.js';

const has = (S, p) => owns(S, p);

// ---------------------------------------------------------------------------------------- Joss
decision({
  id: 'market_orphans', kind: 'petition', act: [1, 2], title: 'That was Tuesday', scene: 'council', speaker: 'petitioner', speakerName: 'Joss, who speaks for them',
  when: S => S.t >= 1 && S.t <= 18,
  text: `Joss is twelve. There are twenty-three of them, living in the roof of the corn exchange, and she does the talking. She has put three things on your table: a lord's false teeth, the key to your pantry, and your own comb. "That was Tuesday," says Joss. "So what's it worth to you, not having a Wednesday?"`,
  options: [
    { id: 'mill', label: 'Send them to the mill', hint: 'He pays by the head. He does feed them.',
      effects: [{ gold: 32, scale: true }, { lords: 4 }, { commons: -5 }], hidden: [{ later: 'joss_mill', in: 2 }],
      advocate: 'chancellor', advice: { chancellor: 'Twenty-three wages coming in, for once. I could weep.' },
      outcome: `Joss reads the miller's paper all the way down before she'll let the others make their marks. Then she turns it over. There's nothing on the back. She asks him if she can borrow the pen.` },
    { id: 'beds', label: 'Beds at the almshouse', hint: 'Girls down one side, boys down the other.',
      effects: [{ gold: -25, scale: true }, { commons: 6 }],
      outcome: S => `Joss wants to know which side the doors lock from. Then they push all the beds together, into one, in the middle of the floor. There's a rule against that. She stands beside it with her arms out until ` + (home(S) ? `Liora has torn up the rule.` : `the matron gives in.`) },
    { id: 'hire', label: 'Put them on wages', hint: 'Twenty-three pairs of ears. They fit up chimneys.',
      effects: [{ gold: -16, scale: true }, { honor: -3 }], hidden: [{ later: 'joss_chimney', in: 3 }],
      advocate: 'whisperer', advice: { whisperer: 'I\'ve paid grown men for less, and they had to be given a horse.' },
      outcome: `She has you turn out both your hands before she'll shake one. By Sunday you know what Lord Cade owes his tailor, and what the tailor has told Lady Cade.` },
  ],
});
decision({
  id: 'joss_mill', kind: 'chain', small: true, title: 'On the back', scene: 'village', speaker: 'petitioner', speakerName: 'The miller, in a rage',
  text: `The mill has stopped. Joss is on top of the wheel with the sluice key down her dress. The children are sitting along the wall, and since this morning so are the grown men. The miller wants soldiers. Joss wants what it says on the back of the paper: ten silver a finger. Hettie has lost two. His mark is under it.`,
  options: [
    { id: 'read', label: 'Read him the back', hint: 'Every other master in town is listening.',
      effects: [{ commons: 7 }, { honor: 3 }, { lords: -7 }],
      outcome: `He pays for Hettie's fingers there and then, and has to hold on to the gatepost. By harvest there are papers going round the quarry, and the tannery, and the laundry. All the masters have learned to turn them over.` },
    { id: 'down', label: 'Fetch her down', hint: 'It is a slippery wheel, and she\'s twelve.',
      effects: [{ lords: 6 }, { dread: 4 }, { commons: -7 }],
      advocate: 'marshal', advice: { marshal: 'Give in to a girl on a wheel and by Friday they\'ll all be up there.' },
      outcome: `It takes a corporal and two ladders. She drops the key in the millrace on her way past. They drag for it for three weeks, and for three weeks the whole town eats its barley boiled.` },
    { id: 'run', label: 'Let Joss run it', hint: 'The miller is standing next to you.',
      effects: [{ grain: 14, scale: true }, { lords: -5 }, { commons: -2 }],
      outcome: `She does it for less. There are fines now, for lateness, and for talking, and for being sick on the flour. You ask Hettie if she remembers the old miller. "He was soft," says Hettie.` },
  ],
});
decision({
  id: 'joss_chimney', kind: 'chain', small: true, title: 'Jackdaws', scene: 'council', speaker: 'petitioner', speakerName: 'Joss',
  text: `Ivo is stuck in Lord Denholm's chimney. He's eight. Lord Denholm can hear a noise up there, and takes it for jackdaws. One smokes them out, with wet straw. He'll light it when he has had his dinner. "Ivo won't shout," says Joss. "I taught them that. Whatever happens, you don't shout. That's what I've come about."`,
  options: [
    { id: 'mine', label: 'Say that he\'s yours', hint: 'They will all go home and look up their chimneys.',
      effects: [{ honor: 5 }, { lords: -8 }], hidden: [{ later: 'joss_stool', in: 4 }],
      outcome: `They have him out before the pudding, with a cramp. Then every lord in the March has his chimneys searched. Lord Farrant's people don't find anyone. He writes to ask what he has done, to be left out.` },
    { id: 'rope', label: 'Send Joss over the roof', hint: 'If she\'s caught, you have never met.',
      effects: [{ gold: -12, scale: true }, { honor: -3 }], hidden: [{ later: 'joss_stool', in: 4 }],
      advocate: 'whisperer', advice: { whisperer: 'She got into your pantry. I\'d back her against a gutter.' },
      outcome: `She goes up in the rain with a clothes line. Ivo won't be put to bed until he has given his report. Lord Denholm is short of money, and hums. Then he's sick in the coal bucket, and can't hold the cup for shaking.` },
    { id: 'straw', label: 'Let him light it', hint: 'Joss is watching you think.',
      effects: [{ lords: 4 }, { dread: 4 }, { honor: -8 }], hidden: [{ later: 'joss_bank', in: 3 }],
      outcome: `He stands two armfuls of it. Then he comes down with his hair alight, and says that he was after the jackdaws. He goes on saying it for three days. Joss brings your money back. She hadn't spent any.` },
  ],
});
decision({
  id: 'joss_stool', kind: 'chain', small: true, title: 'Any other business', scene: 'council', speaker: 'petitioner', speakerName: 'Joss, with a paper',
  text: `Joss has brought her own stool. She has set it down at the council table, next to {chancellor}, and she has a paper, with items. There are sixty of them now, in every house that matters, and one in Drakespire, doing the grates. "I'm not asking for a vote," says Joss. "I just think you lot should stop discussing things that I've already dealt with."`,
  options: [
    { id: 'stay', label: 'The stool can stay', hint: 'Item one is about this table.',
      effects: [{ commons: 6 }, { lords: -7 }, { loyalty: -4, seat: 'whisperer' }],
      outcome: `Item one is that you can all be heard from the pantry. Item two is a widow, whom the night man lets in by the west gate. {whisperer} had come with a list as well, and can be seen crossing most of it out.` },
    { id: 'school', label: 'Have her taught', hint: 'By the Keepers. There is a wall round it.',
      effects: [{ gold: -22, scale: true }, { keepers: 4 }, { honor: 2 }],
      advocate: 'warden', advice: { warden: 'She prays like a girl pricing a cow. Send her. It\'ll do them good.' },
      outcome: `Within the month she has the porter working for her. She writes to tell you how much goes into the Keepers' poor box, and how much comes out. She just gives you the two numbers.` },
    { id: 'break', label: 'Break them up, tonight', hint: 'Sixty children who know where everything is.',
      effects: [{ lords: 7 }, { dread: 4 }, { commons: -6 }],
      outcome: `The guard goes out at midnight, to sixty beds, and they're cold. In the morning every drawer in the keep is standing open. Nothing has been taken. It has all been moved one drawer along.` },
  ],
});
decision({
  id: 'joss_bank', kind: 'chain', small: true, title: 'The third thing', scene: 'hall', speaker: 'petitioner', speakerName: 'Joss, of the Merrow Bank',
  text: `Joss comes in by the front door, in a grey dress that fits, with the Merrow Bank's ribbon on it. They pay double. "I've told them about your pantry stair," she says, "and the loose bar in the armoury. There's a third thing. I haven't told them yet. I came to see if you'd anything to say." Ivo has her bag. He has no eyebrows.`,
  options: [
    { id: 'sorry', label: 'Say sorry to Ivo', hint: 'In front of the court. He\'s standing there.',
      effects: [{ honor: 5 }, { commons: 3 }, { lords: -5 }],
      outcome: `"It was hot," says Ivo, when you've finished. He seems to think that covers it. Joss waits, to see if there's going to be any more. Then she tells you. It's the bolt on your own bedroom door.` },
    { id: 'treble', label: 'Pay her treble', hint: 'She learned to bargain at your table.',
      effects: [{ gold: -55, scale: true }, { lords: 2 }],
      outcome: `It's the bolt on your own bedroom door. You have a new one on by dark. You're lying there admiring it when it comes to you to wonder who else she has sold the old one to.` },
    { id: 'cell', label: 'Shut the door behind her', hint: 'She drew you a map of the cells, once.',
      effects: [{ dread: 5 }, { rel: -8, house: 'merrow' }],
      outcome: `She's out by the morning, and so are the two men from next door. The bank is sorry to hear that there has been a misunderstanding. It encloses the bill for the dress.` },
  ],
});

// ---------------------------------------------------------------------------------------- bread after dark
decision({
  id: 'night_market', kind: 'petition', act: [1, 2], title: 'Two queues', scene: 'village', speaker: 'marshal', weight: 3,
  when: S => S.t >= 2 && (S.res.grain < 25 || !!(S.laws && S.laws.rations === 2)),
  text: `There is bread in Cinderfell after all. You go to the tannery yard once it's dark, and it costs five times what it should. The watch have been to see. A woman called Griet runs it, and she told them to buy something or get out of the road. There are two queues, they say. Only one of them pays. They can't tell you why.`,
  options: [
    { id: 'raid', label: 'Raid it', hint: 'A hundred loaves, and a woman who bites.',
      effects: [{ grain: 12, scale: true }, { lords: 5 }, { commons: -7 }],
      advocate: 'marshal', advice: { marshal: 'There\'s a law about bread and lanterns. Give me an hour and I\'ll find it.' },
      outcome: `They bring in the bread, the cash box, Griet, and a corporal with a bitten ear. The next evening the queue that didn't pay is outside your gate. They've brought their plates. They only want to be told where it has moved to.` },
    { id: 'tax', label: 'Tax it', hint: 'One loaf in ten, or the money.',
      effects: [{ gold: 38, scale: true }, { commons: -4 }],
      advocate: 'chancellor', advice: { chancellor: 'If we can\'t stop it, I should at least like it to add up.' },
      outcome: `She pays on the first night, to the penny, and asks for a receipt. When the watch go by again there is one queue.` },
    { id: 'shop', label: 'Go and buy a loaf', hint: 'In your oldest cloak, with the hood up.',
      effects: [{ gold: -10 }, { commons: 4 }, { lords: -2 }],
      outcome: `Griet rubs the hem of your cloak between two fingers, and charges you for six. You get one. "The other five are for them," she says. The next customer has a scarf up to the eyes, and {chancellor}'s cough, and is charged for ten.` },
  ],
});

// ---------------------------------------------------------------------------------------- the barn
decision({
  id: 'barn_burner', kind: 'petition', act: [1, 2], title: 'It smelled of toast', scene: 'burning', speaker: 'petitioner', speakerName: 'Huck Illing, still black', weight: 2,
  when: S => S.t >= 3 && winter(S) && has(S, 'harrowdale'), setup: () => ({ p: 'harrowdale' }),
  text: S => `You could smell toast for two miles. Lord Farrant had a barn in {p}, locked, and full to the rafters, and people there are boiling hay. Huck Illing burned it down. ` + (flag(S, 'vow') === 'shield' ? `"You SWORE!" he shouts at you. "No one would starve! I was there! I cheered!"` : `"It's no emptier than it was yesterday!" he shouts. "Not for us!"`) + ` Lord Farrant was keeping it for the right moment, he says. He wants Huck hanged.`,
  options: [
    { id: 'hang', label: 'Hang him', hint: 'Most of the crowd will be hungrier than he is.',
      effects: [{ lords: 7 }, { dread: 4 }, { commons: -7 }],
      advocate: 'marshal', advice: { marshal: 'He burned bread. I don\'t care whose it was, he burned bread.' },
      outcome: `He uses his last words to ask the front row what they had for breakfast. They tell him, one by one. When it's over they don't go home. They walk up to Lord Cade's barn and stand round it, and Lord Cade opens it.` },
    { id: 'both', label: 'Farrant pays as well', hint: 'He\'ll say that his barn was the victim.',
      effects: [{ grain: 18, scale: true }, { honor: 4 }, { lords: -8 }], hidden: [{ later: 'barn_empty', in: 2 }],
      outcome: `Huck goes to the quarry until he has earned a barn. Lord Farrant is fined a winter's barley, and says it's impossible, he's been burned out. Then he pays, the same afternoon. He'd had another one.` },
    { id: 'door', label: 'Leave a door open', hint: 'You never heard of him. They will have.',
      effects: [{ commons: 8 }, { lords: -7 }, { honor: -3 }], hidden: [{ later: 'barn_empty', in: 2 }],
      outcome: `Huck won't go. He wants his trial. He has a speech. In the end two of the guards carry him out as far as the road, set him down, and run.` },
  ],
});
decision({
  id: 'barn_empty', kind: 'chain', small: true, title: 'The right moment', scene: 'farm', speaker: 'petitioner', speakerName: 'Lord Farrant, on a tall horse',
  text: `After Huck Illing, not one lord wanted his barn to be next. They all threw their doors open, and barley went for a penny a sack. People ate until it hurt. Some of it went to the pigs. Now it's gone, everywhere, and the harvest is weeks off. Lord Farrant has ridden over to tell you what he'd been keeping his for. "Now," he says.`,
  options: [
    { id: 'quay', label: S => (owns(S, 'heronsquay') || (S.prov.heronsquay || {}).owner !== 'merrow' ? 'Buy from the south' : 'Buy from the Quay'), hint: 'They\'ve seen your barns. They were open.', agenda: 'merrow',
      effects: [{ gold: -60, scale: true }, { grain: 24, scale: true }, { rel: 5, house: 'merrow' }],
      advice: { chancellor: 'They have ships standing by. Sign now, and they eat on Friday.' },
      outcome: S => ((S.prov.heronsquay || {}).owner !== 'merrow' ? `The carts` : `The ships`) + ` are in by Friday. It's good barley. Every sack has Lord Farrant's seal on it. He sold it to them in the winter, the week before the fire, all but the one barn.` },
    { id: 'crown', label: 'Fill your own barn', hint: 'By force, from every lord, at the harvest.',
      effects: [{ grain: 10, scale: true }, { lords: -8 }, { commons: -3 }],
      advocate: 'chancellor', advice: { chancellor: 'One barn, one key, and I\'ll sleep on the step with it.' },
      outcome: `They send you the tenth that was at the bottom. There's a harness in it, and half a rat. But it's full, and it's yours, and by the first frost there's a man on guard outside it with a pitchfork. It's Huck Illing.` },
    { id: 'speech', label: 'Let Huck explain it', hint: 'He still has that speech.',
      effects: [{ lords: 6 }, { commons: -6 }, { honor: 2 }],
      outcome: `He stands on a cart and gives them all of it, and it's a fine speech. They hear him out. Then a woman at the front, quite kindly, asks him what's for dinner.` },
  ],
});

// ---------------------------------------------------------------------------------------- the bone-setter
decision({
  id: 'well_witch', kind: 'petition', act: [1, 2], title: 'It\'s the well', scene: 'village', speaker: 'petitioner', speakerName: 'Ishbel, held by the hair',
  when: S => S.t >= 1 && S.t <= 20,
  text: `Two are dead at Candle Ford, and the well tastes wrong, and they've settled who did it. Ishbel sets bones there. She has told every one of them that they're fat, or drunk, or married to a fool, and she has generally been right. They've got her by the hair. "It's the WELL, you turnips," says Ishbel. "Who drinks downhill of a tannery?"`,
  options: [
    { id: 'keepers', label: 'Let the Keepers ask her', hint: 'They\'ll be kind to her. She won\'t be.', agenda: 'sarn',
      effects: [{ keepers: 6 }, { commons: 4 }, { honor: -5 }], hidden: [{ later: 'well_rye', in: 3 }],
      advice: { whisperer: 'Get her out of the street, at least. She\'s safer with them than with her neighbours.' },
      outcome: `They ask her every day for a week if she's sorry. The well is blessed on the Sunday, with singing. The Keeper who blessed it drinks the first cup. By Tuesday they're asking if anyone in the place knows what to do for cramps.` },
    { id: 'drink', label: 'Drink from the well', hint: 'In front of them all. It smells of dog.',
      effects: [{ honor: 5 }, { commons: 4 }, { lords: -5 }], hidden: [{ later: 'well_rye', in: 3 }],
      outcome: `You drink it down, and tell them that it's the well. Then you're sick on an alderman. Ishbel holds your head for two days. You're an idiot, she says, and you don't eat enough, and has anyone ever mentioned your spine?` },
    { id: 'dig', label: 'Dig them a new one', hint: 'She will have a view about where.',
      effects: [{ gold: -30, scale: true }, { commons: 6 }], hidden: [{ later: 'well_rye', in: 3 }],
      advocate: 'chancellor', advice: { chancellor: 'A well costs thirty. So does a riot, and you can\'t drink from it.' },
      outcome: `Ishbel walks up the hill, spits, and says there. The mason has a chart, and digs somewhere better. She brings her dinner every day and watches him not find water.` },
  ],
});
decision({
  id: 'well_rye', kind: 'chain', small: true, title: 'Black teeth', scene: 'farm', speaker: 'petitioner', speakerName: 'Ishbel, who sets bones',
  text: (S, c) => (c.k === 'keepers' ? `A slate has come from Dawnspire, where the Keepers have Ishbel. It's in chalk, and it's rude.` : `Ishbel has walked in past the guards, who used to try and stop her.`)
    + ` Your rye has got black teeth in it, she says. One ear in a hundred. Eat that, and you'll dance till your heart stops. Burn it. It's a whole valley's bread, and everyone who has tried it says that it tastes the same as ever. She can't prove a thing.`,
  options: [
    { id: 'burn', label: 'Burn it', hint: 'They will stand there and watch you do it.',
      effects: [{ grain: -20, scale: true }, { honor: 3 }, { commons: -5 }],
      outcome: `A pedlar had been round before you, with a cart. In the new year there's a funny story out of Tollgate, about a street where they all danced for two days. The rest of the town brought chairs.` },
    { id: 'pick', label: 'Pick it over by hand', hint: 'It wants small fingers. It will be nearly all.',
      effects: [{ gold: -14, scale: true }, { unrest: 6, p: 'seat' }],
      advocate: 'chancellor', advice: { chancellor: 'There are a hundred ears to one. I can\'t burn ninety-nine for that.' },
      outcome: (S, c) => `It takes every child in the valley. They get nearly all of it. There's one house, by the ford, ` + (c.k === 'keepers' ? `with three beds in it. In the spring there's another slate from Dawnspire. It asks for the number, and nothing else.` : `and after that Ishbel goes round herself, with a candle, and does the sacks again.`) },
    { id: 'nicely', label: 'Ask her to say please', hint: 'They\'d do it for a person they liked.',
      effects: [{ grain: -10, scale: true }, { commons: 2 }, { lords: -2 }], req: (S, c) => (c.k === 'keepers' ? 'You gave her to the Keepers.' : null),
      outcome: `She practises on the guards. Then she stands up on a cart. "Please," says Ishbel, "don't eat it, you," and there she stops, dark red, holding on to the rail. She doesn't say it. They're so shaken that most of them burn theirs.` },
  ],
});

// ---------------------------------------------------------------------------------------- the brandy
decision({
  id: 'smuggler_road', kind: 'petition', act: [1, 2], title: 'A few words', scene: 'hall', speaker: 'petitioner', speakerName: 'Gil Hask, in the brandy trade',
  when: S => S.t >= 2 && S.t <= 20,
  text: `They've caught Gil Hask at last, with twelve barrels, no papers, and a mule that knows the way by itself. He's delighted to meet you. He is in and out of every great house in the North, he says, by the cellar door. It's wonderful how people will talk in front of a man with a barrel.`,
  options: [
    { id: 'hang', label: 'Hang him', hint: 'He has asked if there\'ll be a crowd.',
      effects: [{ lords: 7 }, { dread: 3 }, { commons: -7 }],
      outcome: `On the steps he asks if he might say a few words, about some of the people he has had the honour to serve. Lord Farrant shouts for the drums. So does Lord Cade. So does the captain of the guard.` },
    { id: 'tax', label: 'Tax him, quietly', hint: 'One barrel in six. Nothing on paper.',
      effects: [{ gold: 34, scale: true }, { honor: -4 }], hidden: [{ later: 'smuggler_favour', in: 3 }],
      advocate: 'chancellor', advice: { chancellor: 'I shall put it down as vinegar.' },
      outcome: `On the first of the month there's a barrel by the pantry door. It goes into the books as vinegar. By the end of the winter the vinegar has paid for a new roof on the granary, and two months of the night watch.` },
    { id: 'hire', label: 'Buy what he hears', hint: 'He tells you everything. He tells everyone.',
      effects: [{ gold: -18, scale: true }, { lords: -3 }, { commons: 3 }], hidden: [{ later: 'smuggler_favour', in: 3 }],
      advocate: 'whisperer', advice: { whisperer: 'I\'ve been trying to get into that cellar at Irontor since before you were born.' },
      outcome: S => `The first page begins with what you had for breakfast, to show willing. ${status(S, 'dravane') ? 'Queen Seraphine does her own sums, late at night, and swears' : 'Lord Cade dyes his beard'}. ` + (flag(S, 'ulric_dead') || flag(S, 'ulric_vassal') || flag(S, 'ulric_jailed') ? `At Heron's Quay they've been buying up your bread, a barrel at a time, since the thaw.` : `Baron Ulric's sergeants haven't been paid since the thaw, and three have asked Gil if he needs a hand.`) },
  ],
});
decision({
  id: 'smuggler_favour', kind: 'chain', small: true, title: 'It may sneeze', scene: 'kitchen', speaker: 'petitioner', speakerName: 'Gil Hask, in the brandy trade',
  text: `"There's a barrel going south on Thursday," says Gil Hask, "and I'd take it kindly if your lads didn't open it. It's good brandy. It may sneeze." Lord Cade's daughter Jessamy has been missing since Sunday. She was going to be married this week, to a man of sixty who has buried three. Lord Cade is upstairs, in tears. He can't think why she'd go.`,
  options: [
    { id: 'pass', label: 'Stamp it through', hint: 'Your mark goes on the lid, with the date.',
      effects: [{ commons: 4 }, { honor: -2 }], hidden: [{ later: 'smuggler_price', in: 3 }],
      outcome: `The sergeant stamps the lid, and wishes it a pleasant journey. "Thank you," says the barrel.` },
    { id: 'open', label: 'Open the barrel', hint: 'The bridegroom has already paid for the wine.',
      effects: [{ lords: 8 }, { commons: -4 }, { honor: -2 }],
      advocate: 'marshal', advice: { marshal: 'He\'s a father. And he has thirty riders, and we need them.' },
      outcome: `She has her knees up to her chin, and a book. Lord Cade can't speak. "You could have just been stupid about it," says Jessamy, to you. The wedding is on Friday. They send you a piece of the cake.` },
    { id: 'cade', label: 'Let Cade talk to it', hint: 'Through the lid. The bridegroom will hear of it.',
      effects: [{ honor: 5 }, { lords: -6 }],
      outcome: `He sits down next to it on the cart, in the rain, for an hour. You're too far off to hear. When he gets down he tells the sergeant that it's brandy. He asks him to see that it's kept out of the wind.` },
  ],
});
decision({
  id: 'smuggler_price', kind: 'chain', small: true, title: 'Contents: one', scene: 'hall', speaker: 'petitioner', speakerName: 'Lord Cade, with a barrel lid',
  text: `"It says ONE," says Lord Cade. He has a barrel lid with him, from an inn on the south road. It has your mark on it, and your sergeant has filled in the contents. He wants his daughter. Gil Hask is at the kitchen door. Lord Cade has offered him ninety gold, he says, sadly. He'd so much rather you paid him not to say.`,
  options: [
    { id: 'pay', label: 'Pay Gil to forget', hint: 'He has a wonderful memory.',
      effects: [{ gold: -65, scale: true }, { commons: 2 }],
      outcome: `He bites one of the coins. Only then does he mention that he's had Lord Cade's ninety too. "I told him Lanternford," says Gil. "It's a big place. He'll be weeks."` },
    { id: 'tell', label: 'Tell Cade yourself', hint: 'Where she is, and who let her go.',
      effects: [{ honor: 6 }, { lords: -7 }],
      outcome: `She makes candles on Heron's Quay, over a shop. Lord Cade is gone for a month. He comes back with two dozen, and you're all given one. "She made me pay for them," he says. He tells the porter as well. "Full price."` },
    { id: 'gil', label: 'Say that Gil forged it', hint: 'Lord Cade wants to hang a man for this.',
      effects: [{ lords: 6 }, { honor: -7 }, { rel: 5, house: 'merrow' }],
      outcome: S => `Gil has a cousin on the gate, and he's over the hill by dark. He bears you no grudge, he writes. But he has had to sell up. Everything he knew about you has gone to ${status(S, 'merrow') ? 'Lady Ysolde' : 'Lanternford'}, in one lot.` },
  ],
});

// ---------------------------------------------------------------------------------------- the pardons
decision({
  id: 'forged_pardon', kind: 'petition', act: [1, 2], title: 'Two silver each', scene: 'council', speaker: 'petitioner', speakerName: 'Hew, a page, thirteen',
  when: S => S.t >= 2,
  text: S => `The butcher has been sent for about his thumb, which was on the scales. He puts down a pardon. It forgives him, and it has your seal on it, and the seal is real. Your page Hew has been pressing it in bread dough and selling the pressings, two silver each. ` + (S.dread >= 30 ? `He can't make them fast enough, he says, since you were crowned.` : `He has sold a hundred and sixty. He's saving for a horse.`),
  options: [
    { id: 'whip', label: 'Ten strokes', hint: 'It is what a page gets.',
      effects: [{ lords: 5 }, { keepers: 2 }, { commons: -3 }],
      advocate: 'marshal', advice: { marshal: 'I had ten for less. I\'d only sat on a duke.' },
      outcome: `The sergeant has got as far as two when Hew asks if he may fetch something out of his shirt. It's a pardon. It's made out to him, for the pardons. The sergeant knows that seal when he sees it. He puts down the strap.` },
    { id: 'buyers', label: 'Find out who bought', hint: 'He kept a list. He is a careful boy.',
      effects: [{ gold: 12, scale: true }, { lords: -4 }], hidden: [{ later: 'pardon_gideon', in: 1 }],
      advocate: 'whisperer', advice: { whisperer: 'A hundred and sixty people with something to be forgiven. Oh, do let me see.' },
      outcome: `Most of them haven't been accused of anything. An old man has bought one for something he did in the year of the flood. One woman has bought one for next month. Lord Denholm has a book of ten.` },
    { id: 'sell', label: 'Put the price up', hint: 'Two silver was a boy\'s price.',
      effects: [{ gold: 58, scale: true }, { honor: -7 }, { keepers: -5 }],
      outcome: `At twelve silver they go faster than they did at two. One market day a man stands up on a barrel and reads his out loud, down to the seal. He gives it to his wife to hold. Then he hits his brother-in-law.` },
  ],
});
decision({
  id: 'pardon_gideon', kind: 'chain', small: true, title: 'What happened to Gideon', scene: 'kitchen', speaker: 'petitioner', speakerName: 'Halla Gorse',
  text: `Halla Gorse paid her two silver like the rest, and she has walked in to ask if hers still counts. It's made out to her, "for what happened to Gideon". Until today, no one had reported that anything had happened to Gideon. The neighbours think he went to his brother's. "He hasn't got a brother," says Halla. She has feathers on her sleeves.`,
  options: [
    { id: 'good', label: 'Tell her it\'s good', hint: 'It is your seal, whoever pressed it.',
      effects: [{ commons: 5 }, { keepers: -5 }, { honor: -2 }],
      outcome: `She puts one hand on the table, and then the other. Then she thanks you, and walks home. That summer she has her yard paved. She does it by herself, in the evenings, and she won't be helped.` },
    { id: 'dig', label: 'Send men to dig', hint: 'There is a henhouse. It is new.',
      effects: [{ lords: 5 }, { keepers: 4 }, { commons: -6 }],
      outcome: `He's under the henhouse. The captain lays what they found on your table. It's a belt. It was wound twice round his hand, he says, with the buckle at the other end, and they'd had to break the fingers to get it off.` },
    { id: 'ask', label: 'Ask what happened', hint: 'She will tell you. Then you\'ll have been told.',
      effects: [{ honor: 4 }, { commons: 2 }, { lords: -5 }],
      outcome: `She begins with the supper on the day they were married, and leaves nothing out. It gets dark. The clerk was writing it all down, to begin with. Some time before she comes to the winter with the baby, he puts his pen away.` },
  ],
});

// ---------------------------------------------------------------------------------------- the bridge
decision({
  id: 'toll_bridge', kind: 'petition', act: [1, 2], title: 'The far bank', scene: 'waste', speaker: 'petitioner', speakerName: 'Gudrun Holt, a builder',
  when: S => S.t >= 1 && has(S, 'harrowdale'), setup: () => ({ p: 'harrowdale' }),
  text: `At the gorge above {p} you cross in a basket, on a rope, and every spring there's one basket fewer. Gudrun Holt will put a stone bridge there for nothing. She only wants to keep the toll, for twenty years. She has brought the deed, and a model. She'd run out of wood, so it's made of gingerbread. She has eaten the far bank.`,
  options: [
    { id: 'deed', label: 'Sign her deed', hint: 'Twenty years. It\'s a long deed, as well.', agenda: 'merrow',
      effects: [{ commons: 6 }, { grain: 8, scale: true }, { lords: -3 }], hidden: [{ later: 'bridge_country', in: 5 }],
      advice: { chancellor: 'A bridge for the price of the ink. I\'ve read it through. I\'d sign twice.' },
      outcome: `It's up before the frost, and it's beautiful. The first cart across it is a wedding. Gudrun charges them for the horse, the cart, the bride, and the bride's mother, who is large.` },
    { id: 'build', label: 'Build it yourself', hint: 'Your masons say that they\'ve done bridges.',
      effects: [{ gold: -58, scale: true }, { mat: -8, scale: true }, { commons: 9 }, { lords: 2 }],
      advocate: 'chancellor', advice: { chancellor: 'Look at page six. It doesn\'t say the toll. It says the ground.' },
      outcome: `The masons start from both sides at once. In the middle, where they meet, there's a step, as high as your hand. The carters all know to shout when they come to it.` },
    { id: 'half', label: 'Ask for half the toll', hint: 'She agrees at once. She has another deed.',
      effects: [{ gold: 26, scale: true }, { commons: 3 }, { lords: -3 }], hidden: [{ later: 'bridge_country', in: 5 }],
      outcome: `Your half of the pennies comes on every quarter day, in a bag. Gudrun has been scrupulous about it. She has had them sawn.` },
  ],
});
decision({
  id: 'bridge_country', kind: 'chain', small: true, title: 'Eighty yards long', scene: 'window', speaker: 'petitioner', speakerName: 'The gaoler, out of breath',
  text: `There's an inn on Gudrun Holt's bridge now, and a pie shop, and a man who pulls teeth. None of them pays you tax. The deed gave her the ground as well, and she has read it more recently than you have. This morning a thief broke out of your gaol, ran halfway across, and stopped. He's having a pie. He waved.`,
  options: [
    { id: 'envoy', label: 'Send an ambassador', hint: 'She will have to find him a chair.',
      effects: [{ gold: 26, scale: true }, { lords: -5 }],
      outcome: `He's received in state, between the pie shop and the wall. There's a treaty. She'll send back any thief who hasn't paid for a room. You will stop calling it "the bridge" in letters. It's called Holt.` },
    { id: 'gates', label: 'A gate at each end', hint: 'She has the bridge. You have both the banks.',
      effects: [{ gold: 48, scale: true }, { commons: -7 }],
      advocate: 'chancellor', advice: { chancellor: 'The deed stops at the last stone. I\'ve been out to see which stone.' },
      outcome: `Now you pay to get on to it, and you pay Gudrun, and you pay to get off. In the spring, one of the carters gets out the old basket.` },
    { id: 'guard', label: 'Send in the guard', hint: 'Twelve men, up to a painted line.',
      effects: [{ lords: 5 }, { dread: 3 }, { honor: -5 }],
      advocate: 'marshal', advice: { marshal: 'I\'ve never invaded a pie shop. I\'m willing to learn.' },
      outcome: `Gudrun stands on the line with her hand out. It's a penny each. The sergeant has no change, and has to send back for some. By then the thief has finished his pie, and gone out at the far end.` },
  ],
});

// ---------------------------------------------------------------------------------------- the wagons
decision({
  id: 'coughing_caravan', kind: 'petition', act: [1, 2], title: 'It\'s the dust', scene: 'dawn', speaker: 'petitioner', speakerName: 'Hanne, who leads the wagons',
  when: S => S.t >= 2 && S.res.grain < 90,
  text: S => `Thirty wagons of grain are standing at your gate, and the woman who leads them is coughing. "It's the dust," says Hanne. The drivers are coughing too, all the way back down the line. So is one of the mules. ` + (winter(S) ? `It's snowing on the sacks, and she wants paying today.` : `She wants paying today, before it rains.`) + ` Behind you, in Tallow Row, they've already come out with their sacks.`,
  options: [
    { id: 'in', label: 'Let them in', hint: 'They\'ll sleep in the Row, three to a bed.',
      effects: [{ gold: -20, scale: true }, { grain: 34, scale: true }, { commons: 5 }, { do: 'roll', odds: 0.55, win: 'cough_dust', lose: 'cough_row', in: 1, why: 'If it is only the dust, you have cheap bread. If it isn\'t, there is sickness in your town.' }],
      outcome: `The town carries it in on its own back, singing. The drivers are asked home, all over Tallow Row. You have your window open. All night you can hear them, first one, and then another, further off, like dogs.` },
    { id: 'hold', label: 'Ten days outside', hint: 'There\'s no roof out there for it, or for them.',
      effects: [{ gold: -20, scale: true }, { grain: 15, scale: true }, { commons: -3 }],
      advocate: 'warden', advice: { warden: 'Ten days isn\'t long. Ask anyone who\'s had the other thing.' },
      outcome: `On the tenth morning all the drivers are standing at the rope, as well as you are, and in a filthy temper. It has rained on every one of the ten. The wagons have turned green. It's about as high as your thumb.` },
    { id: 'burn', label: 'Burn it on the road', hint: 'All thirty. It is not their fault either.',
      effects: [{ dread: 5 }, { lords: 5 }, { commons: -7 }],
      outcome: `It burns all night. In the morning the drivers have nothing to drive, so they walk home, all thirty of them, coughing. It's a fortnight on foot. They're asked in at every village on the way.` },
  ],
});
decision({
  id: 'cough_dust', kind: 'chain', small: true, title: 'A close vote', scene: 'hall', speaker: 'petitioner', speakerName: 'Two men from Lanternford',
  text: `It was the dust. The drivers got better in a week, and one of them has married. Lanternford had thirty wagons from the same yard. They held a vote on theirs, a hundred and twelve to ninety-seven, and burned them. Now they're hungry. They've sent a man to buy your grain. The ninety-seven have sent another man, on his own horse.`,
  options: [
    { id: 'dear', label: 'At five times the price', hint: 'They will pay it, and they\'ll write it down.',
      effects: [{ gold: 75, scale: true }, { grain: -14, scale: true }, { rel: -10, house: 'lanternford' }],
      outcome: `They pay. It takes them three votes and a recount, and the last of the money is in candlesticks.` },
    { id: 'cost', label: 'For what it cost you', hint: 'Speaker Odile doesn\'t forget. She keeps minutes.',
      effects: [{ gold: 14, scale: true }, { grain: -14, scale: true }, { rel: 14, house: 'lanternford' }, { honor: 3 }],
      outcome: `Speaker Odile Tarn writes to thank you, on behalf of the city. It was carried, she says, with two against, who thought that the letter was too warm.` },
    { id: 'list', label: 'Only those who voted no', hint: 'The second man has brought a list.',
      effects: [{ gold: 42, scale: true }, { grain: -12, scale: true }, { rel: -4, house: 'lanternford' }],
      outcome: `The list is longer when he comes back with it. Two hundred and six of them, it now turns out, had voted no. The other three are thought to have moved away.` },
  ],
});
decision({
  id: 'cough_row', kind: 'chain', small: true, title: 'Chalk', scene: 'village', speaker: 'none',
  text: `It wasn't the dust. Hanne is dead. There's chalk on thirty doors in Tallow Row, and behind some of them the coughing has stopped. The next street wants the Row shut at both ends, tonight, before anyone's cousin gets out. There are two hundred people in there. Some of them are well. They're at the upstairs windows, shouting to you how well they are.`,
  options: [
    { id: 'shut', label: 'Shut both ends', hint: 'Until it has finished.',
      effects: [{ dread: 5 }, { lords: 6 }, { commons: -9 }],
      advocate: 'marshal', advice: { marshal: 'Two hundred in there, thousands out here. I hate that I can do that sum.' },
      outcome: `They let bread down over the wall at noon, in a basket, and draw the basket up again empty. In the third week it comes back with the bread still in it.` },
    { id: 'sort', label: 'Fetch out the well ones', hint: 'Someone will have to go in and choose.',
      effects: [{ manpower: -1 }, { unrest: 8, p: 'seat' }, { commons: 3 }],
      outcome: `Six guards go in, with vinegar on their scarves, and bring out a hundred and thirty. You're at the gate to count them. A girl is telling the sergeant that her brother is perfectly well. She's holding him up by the belt.` },
    { id: 'go', label: 'Go in and help', hint: 'The lords would have to find another ruler.',
      effects: [{ honor: 6 }, { commons: 9 }, { lords: -10 }],
      outcome: `You carry water in the Row for sixteen days, and you don't catch it. The page who came in after you, with the other bucket, does.` },
  ],
});

// ---------------------------------------------------------------------------------------- cloth
decision({
  id: 'cheap_cloth', kind: 'petition', act: [1, 2], title: 'Half the price', scene: 'window', speaker: 'petitioner', speakerName: 'Gerda, a weaver, shouting',
  when: S => S.t >= 2 && S.t <= 18 && status(S, 'merrow') !== 'war',
  text: S => `The looms have stopped, and all your weavers are in the yard, shouting. The Quay is selling cloth here at half the price. It's good cloth, too. "They'll have us in the ground by ` + (winter(S) || S.t % 4 === 2 ? 'spring' : 'winter') + `!" shouts Gerda. "And our children! I hope you'll be nice and WARM!" She has a fine red shawl on. You've never seen that red made in Cinderfell.`,
  options: [
    { id: 'in', label: 'Let the cloth in', hint: 'Half the yard is wearing it already.', agenda: 'merrow',
      effects: [{ gold: 38, scale: true }, { rel: 6, house: 'merrow' }, { commons: -5 }], hidden: [{ later: 'cloth_dear', in: 5 }],
      advice: { chancellor: 'Every poor child gets a warm winter, at half the price. I can\'t call that wicked.' },
      outcome: `It's a good winter to be cold in. They're selling red shawls off a cart. In the new year people put the looms out for the rubbish men, and then fetch them in again. They burn well. They've been oiled for sixty years.` },
    { id: 'toll', label: 'Double it at the gate', hint: 'You have three gates. They have carts with false floors.',
      effects: [{ gold: 18, scale: true }, { commons: 4 }, { rel: -10, house: 'merrow' }],
      advocate: 'chancellor', advice: { chancellor: 'It\'s half the price until there\'s no one left to undercut. I\'ve seen that sum before.' },
      outcome: `The carts stop coming. But there's a lot of red about, and a surprising number of people have put on weight. On Friday the sergeant at the south gate gives a stout widow a friendly pat, and she unrolls. She's thirty yards long.` },
    { id: 'buy', label: 'Buy the whole year\'s cloth', hint: 'Two miles of it. You haven\'t asked what colour.',
      effects: [{ gold: -58, scale: true }, { commons: 9 }], hidden: [{ later: 'cloth_brown', in: 4 }],
      outcome: `They cheer you, and go back in, and you can hear the looms from the keep, all night. In the autumn it begins to be delivered. It's brown. By the first snow you can't get into the chapel for it.` },
  ],
});
decision({
  id: 'cloth_dear', kind: 'chain', small: true, title: 'Louder', scene: 'village', speaker: 'petitioner', speakerName: 'Gerda, at an attic window',
  text: `The Quay has sent up its new prices. Cloth costs twice what it did on the day the weavers stood in your yard. There is one loom left in Cinderfell. It's in an attic, and it's Gerda's, and she'll teach anyone you like to send her. She wants one thing first. She'll stand at the window. You're to stand down in the yard, and shout.`,
  options: [
    { id: 'shout', label: 'Go and shout', hint: 'She will open the window when she can hear you.',
      effects: [{ gold: -15, scale: true }, { commons: 7 }, { lords: -5 }],
      outcome: `It's at the third try that the window goes up. "What?" says Gerda, with her hand behind her ear. The whole street has come out by now. You say it again.` },
    { id: 'pay', label: 'Pay what the Quay asks', hint: 'It is still good cloth.', agenda: 'merrow',
      effects: [{ gold: -36, scale: true }, { rel: 6, house: 'merrow' }, { lords: 3 }],
      advice: { chancellor: 'We\'d wait three years for her pupils. People are cold on Monday.' },
      outcome: `The bales come up the south road with the price painted on them. It's been done neatly, in black, with a space left next to it.` },
    { id: 'take', label: 'Send men for the loom', hint: 'One loom, and one old woman.',
      effects: [{ mat: 8, scale: true }, { lords: 2 }, { commons: -5 }],
      outcome: `She hands it over without a word. It has two hundred and six working parts, and she has put them all in the one sack.` },
  ],
});
decision({
  id: 'cloth_brown', kind: 'chain', small: true, title: 'Two miles of brown', scene: 'field', speaker: 'marshal',
  text: S => `You still have most of two miles of brown cloth. {marshal} put a company in it, for a joke. Last night ` + (status(S, 'varkald') === 'war' ? `forty Varkald lances came over the border to look for them. They crossed the field at dusk, right past them,` : `Lord Farrant rode home across a field at dusk, right through the middle of them,`) + ` and never drew rein. It looked like ploughing. It could be the whole army. Lord Farrant says that he'd sooner lose in red.`,
  options: [
    { id: 'army', label: 'Dress the whole army', hint: 'They\'ll hate it, and so will the girls.',
      effects: [{ manpower: 3 }, { lords: -8 }],
      advocate: 'marshal', advice: { marshal: 'I\'ve buried a lot of red. Give me the brown.' },
      outcome: `In the first month a company loses its captain, in a turnip field, in broad daylight. He'd told them to hide. It takes him two days to find them.` },
    { id: 'baron', label: 'Sell it to the Baron', hint: 'He has asked the price. He hasn\'t asked why.', req: S => (flag(S, 'ulric_dead') ? 'The Baron has no more use for cloth.' : flag(S, 'ulric_jailed') ? 'The Baron is in your cellar. He has a coat.' : status(S, 'varkald') === 'war' ? 'You are at war with him.' : null),
      effects: [{ gold: 52, scale: true }, { rel: 6, house: 'varkald' }],
      outcome: `He takes the lot, for his toll-men. Your farmers come to complain. They used to be able to see them.` },
    { id: 'give', label: 'Give it all away', hint: 'To anyone who asks. They will all ask.',
      effects: [{ commons: 8 }, { gold: -8 }, { lords: -4 }],
      outcome: `By midwinter the whole of Tallow Row is in brown. A lady visiting Lord Farrant asks what order they belong to, and gives them money. Word gets about. There's a street now where they've learned to walk slowly, and hum.` },
  ],
});

// ---------------------------------------------------------------------------------------- the physician
decision({
  id: 'the_physician', kind: 'petition', act: [1, 2], title: 'As long as you like', scene: 'shrine', speaker: 'petitioner', speakerName: 'Imke Grote, a physician',
  when: S => S.t >= 3 && S.t <= 22,
  text: `Lanternford has lent you a physician, the way you'd lend a ladder. Imke Grote doesn't pray before she starts, or afterwards, and says so. In two days she has lanced an alderman, and told a Keeper that it was only wind. The Keepers want her gone. Speaker Odile's letter says that you may have her for as long as you like. It says so twice.`,
  options: [
    { id: 'keep', label: 'Keep her', hint: 'The Keepers have been doing this for free.',
      effects: [{ commons: 7 }, { keepers: -7 }], hidden: [{ later: 'imke_fever', in: 3 }],
      outcome: `She has the room behind the almshouse, where the babies are born, and the best scissors in the keep. Half the women in the Row ask for her now. The other half ask for Jonet, who has a bottle, and a song.` },
    { id: 'back', label: 'Send her back', hint: 'Politely. It is their ladder.', agenda: 'sarn',
      effects: [{ keepers: 7 }, { commons: -3 }, { rel: -4, house: 'lanternford' }],
      advice: { whisperer: 'People get well because they believe that they will. I shouldn\'t meddle with that.' },
      outcome: `She has her bag packed in a quarter of an hour, like a person who has done it before. A week later there's a letter from Speaker Odile, in some dismay, asking what she did this time.` },
    { id: 'garrison', label: 'Give her to the garrison', hint: 'Where they won\'t ask her if she prays.',
      effects: [{ gold: -12, scale: true }, { manpower: 2 }, { keepers: -2 }], hidden: [{ later: 'imke_fever', in: 3 }],
      advocate: 'marshal', advice: { marshal: 'I\'ve a barracks full of toes. She can swear at the altar for all I care.' },
      outcome: `The soldiers ask her one question, which is whether it has to come off. Mostly it doesn't, now. She says "Next!" without lifting her head. They've begun to say it to each other at dinner, in her voice.` },
  ],
});
decision({
  id: 'imke_fever', kind: 'chain', small: true, title: 'Carried', scene: 'crypt', speaker: 'petitioner', speakerName: 'Imke Grote, a physician',
  text: (S, c) => (c.k === 'garrison' ? `Seven soldiers are dead, of cuts you could cover with a thumb. The ones who sneak off to Jonet, the midwife, are fine.` : `Seven women are dead in the room behind the almshouse, all in the week after the baby. Jonet's are fine.`)
    + ` "I've seen this fever before," says Imke Grote. She has been up all night with the lists. "It's me. I carry it, from one to the next. I don't know how. I told them in Lanternford. They took a vote, and found that I didn't."`,
  options: [
    { id: 'look', label: 'Let her find out how', hint: 'She will have to go on, to find out.',
      effects: [{ gold: -14, scale: true }, { honor: 3 }, { commons: -5 }],
      outcome: `She tries wine, and ashes, and gloves. In the end it's lye, hot, to the elbows, every time. It takes the skin off her. After that there aren't any more. It took her seven weeks, and there were three.` },
    { id: 'jonet', label: 'Ask Jonet to watch her', hint: 'Jonet can\'t read. She has never lost one.',
      effects: [{ commons: 5 }, { keepers: 2 }, { lords: -4 }],
      outcome: `Jonet takes hold of both her hands, and smells them. "What do you do of a morning," she says, "before you come to us?" Imke tells her. She opens the ones who have died, to find out why.` },
    { id: 'home', label: 'Send her home', hint: 'You know now why she was lent.',
      effects: [{ keepers: 6 }, { rel: -6, house: 'lanternford' }],
      outcome: S => (status(S, 'lanternford') && status(S, 'merrow') ? `She'd thought that you might, she says. In the spring Lanternford lends her to Lady Ysolde. The letter says for as long as she likes.` : `She'd thought that you might, she says. In the spring there's a letter from a town that you've never heard of. They have a physician coming. Would you recommend her?`) },
  ],
});

// ---------------------------------------------------------------------------------------- the press
decision({
  id: 'the_press', kind: 'petition', act: [1, 2], title: 'A page in a breath', scene: 'council', speaker: 'petitioner', speakerName: 'Jasper Inch, a printer',
  when: S => S.t >= 4 && S.t <= 22,
  text: `Jasper Inch has a machine on a handcart. It bites down on a sheet of paper, and there's the page, all of it, in a breath. He does two hundred while you watch. It's the Keepers' morning prayer. That takes Brother Hilary a week, and Brother Hilary is here. He's going through one with his finger, hoping. "'Keep us from the old,'" he reads out.`,
  options: [
    { id: 'allow', label: 'Let him print', hint: 'Anything. You will not see it first.',
      effects: [{ commons: 7 }, { lords: -5 }, { keepers: -2 }], hidden: [{ later: 'press_obituary', in: 4 }],
      outcome: `The first thing he sells is a list of what a loaf weighs at every baker's in the town. The bakers club together, and buy all of them. He thanks them, and prints some more.` },
    { id: 'licence', label: 'Print what you approve', hint: 'All of it will have to be read. By you.',
      effects: [{ gold: 28, scale: true }, { commons: -2 }, { lords: 2 }], hidden: [{ later: 'press_obituary', in: 4 }],
      advocate: 'whisperer', advice: { whisperer: 'Oh, let him. It saves me opening people\'s letters.' },
      outcome: `In the first week there are two pages for you to pass. By midwinter it's a sackful. You read them in bed, to begin with. Then you have a small seal made, and give it to a clerk.` },
    { id: 'break', label: 'Break it', hint: 'Brother Hilary has brought a hammer.', agenda: 'sarn',
      effects: [{ keepers: 8 }, { commons: -4 }],
      advice: { whisperer: 'He can make a thousand of anything. It would only need to be one lie.' },
      outcome: `Brother Hilary does it himself, and he's thorough. That night, going past the chapel, you see that there's a candle lit. He's at his desk. He has got as far as "Keep us".` },
  ],
});
decision({
  id: 'press_obituary', kind: 'chain', small: true, title: 'You died on Tuesday', scene: 'window', speaker: 'petitioner', speakerName: 'Jasper Inch, a printer',
  text: (S, c) => `It's in Jasper Inch's paper, with a black edge. He'd had it ready in a drawer, in case, and the boy picked up the wrong tray. They've sold two thousand. ` + (S.dread >= 40 ? `It says that you were firm. Some people have bought two.`
    : S.estates.commons >= 65 ? `It says that you listened. There's a crowd at the gate, in tears, and it won't believe the porter.`
      : emberSpent(S) >= 8 && !revealed(S) ? `It says that you kept us warm. There are candles all along the wall.`
        : `It says that you were young. The rest is about your father.`) + (c.k === 'licence' ? ` At the bottom, small, it says "Passed by the crown".` : ` He's so sorry. He had thought it was rather good.`),
  options: [
    { id: 'wave', label: 'Go out and wave', hint: 'They will compare you with the paper.',
      effects: [{ commons: 5 }, { dread: -2 }],
      outcome: `There's a cheer. You wave until your arm aches. Then a man at the front calls up to ask if this means that the shops will be open.` },
    { id: 'dead', label: 'Stay dead until Friday', hint: 'It is only Wednesday. See who comes.',
      effects: [{ dread: 4 }, { honor: -2 }, { lords: -4 }, { gold: 24, scale: true }],
      advocate: 'whisperer', advice: { whisperer: 'Two days! I\'ve known people pay for one.' },
      outcome: `By Thursday noon the bank has asked who inherits, and Lord Farrant has been found sitting in your chair, to try the height. An old man has walked in from the hills with a chicken. It's for you, he says. For the journey.` },
    { id: 'print', label: 'Make him correct it', hint: 'In the same place, and the same size.',
      effects: [{ honor: 2 }, { lords: 4 }, { keepers: 2 }],
      outcome: `It's in the next one, as large as you like. "The Crown was not dead," it says, "at the time of going to press."` },
  ],
});

// ---------------------------------------------------------------------------------------- horses
decision({
  id: 'horse_buyer', kind: 'petition', act: [1, 2], title: 'What do they weigh', scene: 'farm', speaker: 'petitioner', speakerName: 'Gervase Tulk, buying horses',
  when: S => S.t >= 1 && S.t <= 20 && status(S, 'dravane') !== 'war',
  text: `Gervase Tulk has come all the way from Crownmarch to buy riding horses, and he pays double. He hasn't opened a mouth, or picked up a foot. He only asks what they weigh. He has put chalk on twenty of yours, in the north stable. Hamo, who does the mucking out, is standing in front of the chestnut mare with his arms spread.`,
  options: [
    { id: 'sell', label: 'Sell him the twenty', hint: 'Hamo has been told to move twice.', agenda: 'dravane',
      effects: [{ gold: 92, scale: true }, { rel: 5, house: 'dravane' }, { lords: -6 }], hidden: [{ later: 'horse_pen', in: 1 }],
      advice: { marshal: 'They eat all year and fight for a week. Take his money. It doesn\'t need brushing.' },
      outcome: `They go out at the gate nose to tail. Hamo walks beside the chestnut as far as the ford, and then as far as the hill. He isn't back for his supper.` },
    { id: 'old', label: 'Sell him the old ones', hint: 'There is a tin of blacking in the tack room.',
      effects: [{ gold: 40, scale: true }, { honor: -4 }],
      advocate: 'marshal', advice: { marshal: 'I learned on some of those. Black their noses and stand them in the shade.' },
      outcome: `He takes every one of them, and the blind one, and pays you double. The blacking comes off on his glove, and he doesn't remark on it. He asks if you'd have any more like that. He'd take them fatter.` },
    { id: 'buy', label: 'Offer to buy his', hint: 'He has the pick of three counties on a string.',
      effects: [{ gold: -36, scale: true }, { manpower: 2 }, { lords: 6 }, { rel: -5, house: 'dravane' }],
      outcome: `He has named a price before he thinks. Then there he is outside your gate, with two hundred miles to go. He has left his saddlebag. There's a list in it of every stable you own, and which of your lords is short of money.` },
  ],
});
decision({
  id: 'horse_pen', kind: 'chain', small: true, title: 'When he whistled', scene: 'shrine', speaker: 'petitioner', speakerName: 'Hamo, from the stables',
  text: `Hamo followed them all the way to Drakespire. "It isn't a stable," he says. "It's a pen, on a hill. They didn't even take the halters off." He hadn't understood, until all the dogs lay down. In the night he whistled, and the chestnut came over the rail. She's behind the altar now. Gervase Tulk is at the gate, with a receipt.`,
  options: [
    { id: 'give', label: 'Give her back', hint: 'It is a perfectly good receipt.',
      effects: [{ honor: 3 }, { rel: 6, house: 'dravane' }, { commons: -5 }],
      outcome: `Hamo asks if he can bring her out himself, so that she won't worry. He talks to her the whole way across the yard. He gives Gervase Tulk the rope, and tells him which ear she likes scratched.` },
    { id: 'pay', label: 'Pay back the money', hint: 'He will want the double as well.',
      effects: [{ gold: -16, scale: true }, { commons: 4 }, { lords: -4 }],
      outcome: `Gervase Tulk is perfectly nice about it. It happens, he says. Only he was sent out for twenty. On his way south he stops at Lord Farrant's, and makes up the number.` },
    { id: 'lie', label: 'What horse?', hint: 'It is a good big altar.',
      effects: [{ commons: 6 }, { honor: -3 }, { rel: -8, house: 'dravane' }],
      outcome: `You give him your word, in the porch of the shrine. In the silence afterwards the shrine neighs. "Choir practice," says Pask.` },
  ],
});

// ---------------------------------------------------------------------------------------- a tenth
const SHIP = 'If she comes home, your tenth can bring back twice what you paid, or more. If she doesn\'t, the gold is gone, and there will be widows to pay.';
decision({
  id: 'harbour_share', kind: 'petition', act: [1, 2], title: 'A tenth of a ship', scene: 'harbour', speaker: 'petitioner', speakerName: 'Inigo Hurle, a captain',
  when: S => S.t >= 2 && S.t <= 20 && status(S, 'merrow') !== 'war',
  text: `Inigo Hurle talks so low that you have to lean in. South, he says. The pepper lies about on the beach there, like gravel. He has a tenth of a Merrow ship to sell, the Good Intent, and it'll pay you back five times over. His chart gets vaguer towards the bottom. For another twenty he'd paint your name on her side, in gold.`,
  options: [
    { id: 'buy', label: 'Buy the tenth', hint: 'Thirteen men and a boy. They get wages.', agenda: 'merrow',
      effects: [{ gold: -42, scale: true }, { rel: 5, house: 'merrow' }, { do: 'roll', odds: 0.55, win: 'ship_home', lose: 'ship_lost', in: 4, why: SHIP }],
      advice: { chancellor: 'Gold in a chest only gets older. A tenth is a modest sort of courage.' },
      outcome: `He gives you a certificate, with a picture of a ship at the top. It's a different ship. It has more masts.` },
    { id: 'name', label: 'And your name on her', hint: 'It will be the first thing that anyone sees.',
      effects: [{ gold: -60, scale: true }, { lords: 5 }, { commons: 3 }, { do: 'roll', odds: 0.55, win: 'ship_home', lose: 'ship_lost', in: 4, why: SHIP }],
      outcome: `They spell it wrong on the one side. There isn't time to do it again. So they go round to the other side, and do that one to match.` },
    { id: 'no', label: 'No', hint: 'He will only go to Lord Denholm.',
      effects: [{ lords: 4 }, { honor: 1 }],
      advocate: 'chancellor', advice: { chancellor: 'I\'ll do business with these people. I don\'t care to own a share in their weather.' },
      outcome: `Lord Denholm takes it. He gets a berth for his steward's boy thrown in, who is twelve, and mad about the sea.` },
  ],
});
decision({
  id: 'ship_home', kind: 'chain', small: true, title: 'Which tenth', scene: 'harbour', speaker: 'petitioner', speakerName: 'Inigo Hurle, in a new hat',
  text: (S, c) => `The Good Intent is home. There isn't any pepper. There's ivory, and it sold for so much that Inigo Hurle has bought a hat. ` + (c.k === 'name' ? `They cheered your name all along the quay, both spellings. ` : '')
    + `There's a lion as well. It's alive, in a crate, and it has eaten the cat. The owners have agreed to have it skinned, and shared out. They've written to ask which tenth you'd like.`,
  options: [
    { id: 'skin', label: 'Any tenth will do', hint: 'A lion skin is worth more than a lion.',
      effects: [{ gold: 118, scale: true }, { commons: -3 }],
      outcome: `Your share of the ivory comes in a strongbox. Your share of the lion comes in a hatbox. It's one ear, and some of the forehead.` },
    { id: 'whole', label: 'Buy the other tenths', hint: 'It eats a sheep a day.',
      effects: [{ gold: 58, scale: true }, { commons: 7 }],
      outcome: `It lives in the dry end of the moat. People bring their dinner and sit along the edge to watch it have its own. On the second Sunday it yawns, and the whole crowd moves back a yard, all together, like a tide.` },
    { id: 'queen', label: 'Send it to Queen Seraphine', hint: 'She is known to keep animals.', req: S => (status(S, 'dravane') ? null : 'She has nowhere left to keep it.'),
      effects: [{ gold: 74, scale: true }, { rel: 12, house: 'dravane' }],
      outcome: `The answer is one line long. "They have met," writes Queen Seraphine, "and have agreed not to discuss it."` },
  ],
});
decision({
  id: 'ship_lost', kind: 'chain', small: true, title: 'One and three-tenths', scene: 'harbour', speaker: 'petitioner', speakerName: 'A clerk from the Merrow Bank',
  when: S => !!status(S, 'merrow'),
  text: (S, c) => `The Good Intent isn't coming back. A fishing boat has found her rudder. ` + (c.k === 'name' ? `It was your name on the side, so the thirteen widows have come to you. They've walked here from the coast. The bank's clerk has come as well, by carriage.` : `The thirteen widows went to the bank, and the bank's clerk has come to you.`)
    + ` You owned a tenth of the ship, he says, so you owe a tenth of the widows. He makes that one and three-tenths. He has it written down.`,
  options: [
    { id: 'share', label: 'Pay your share', hint: 'He has picked out which ones.',
      effects: [{ gold: -8, scale: true }, { lords: 4 }, { honor: -4 }],
      outcome: `The one is called Hilda Rudge, and she gets twenty gold. The three-tenths is Joan Pike. She gets six, and a slip of paper that shows how it was worked out. She can't read. She asks you if you'd go through it with her.` },
    { id: 'all', label: 'Pay all thirteen', hint: 'The clerk says that it sets a precedent.',
      effects: [{ gold: -56, scale: true }, { commons: 7 }, { honor: 4 }],
      outcome: `Twelve of them take it. Joan Pike pushes hers back across the table. She isn't being proud, she says. It's just that they've found a rudder. No one has found him.` },
    { id: 'back', label: 'Send him to Lady Ysolde', hint: 'All the other tenths were hers.',
      effects: [{ commons: 3 }, { debt: 45 }, { rel: -5, house: 'merrow' }],
      outcome: `Lady Ysolde pays all thirteen, in full, on the same day, with her own hands. People talk about it all along the coast. Then she puts it on your bill.` },
  ],
});

// ---------------------------------------------------------------------------------------- the oak
decision({
  id: 'kings_oak', kind: 'petition', act: [1, 2], title: 'It goes through the oak', scene: 'village', speaker: 'petitioner', speakerName: 'The royal surveyor',
  when: S => S.t >= 2 && S.t <= 22 && has(S, 'lastlight'), setup: () => ({ p: 'lastlight' }),
  text: `The new road to {p} is going to be straight. The surveyor has drawn it with a ruler, and the ruler goes through the oak at Hallow End. It's older than the crown. Everyone there was married under it, some of them more than once. Going round means half a day more for every wagon. In winter, up at {p}, they're counting the days.`,
  options: [
    { id: 'cut', label: 'Cut it down', hint: 'It is only one tree. They\'ll say it isn\'t.',
      effects: [{ mat: 16, scale: true }, { lords: 5 }, { commons: -7 }],
      advocate: 'marshal', advice: { marshal: 'I\'ve waited on that road for bread. I\'d have cut down my own mother.' },
      outcome: `It takes them three weeks. Inside, it's hollow, and there are names cut all the way up, in pairs. One pair is your grandfather, and a girl who wasn't your grandmother.` },
    { id: 'bend', label: 'Bend the road', hint: 'The surveyor asks if you mean on purpose.',
      effects: [{ gold: -20, scale: true }, { commons: 6 }, { lords: -2 }],
      outcome: `He does it, and he can't bear to go and see it. Every carter who drives that road will ask why it goes round like that. At Hallow End there will always be a person with the afternoon free to tell him.` },
    { id: 'vote', label: 'Let the village vote', hint: 'All hundred and seventy-one. They\'re mostly cousins.',
      effects: [{ commons: 4 }, { honor: 2 }], hidden: [{ later: 'oak_vote', in: 1 }],
      outcome: `They've never had one before, and they take to it. By the end of the week there's an oak baker and a road baker, and a man has moved out of his own house.` },
  ],
});
decision({
  id: 'oak_vote', kind: 'chain', small: true, title: 'Eighty-six to eighty-five', scene: 'village', speaker: 'petitioner', speakerName: 'The royal surveyor',
  text: `Eighty-six of them voted to cut the oak down, and eighty-five to keep it. The eighty-five are in it. They've gone up with their bedding, and a goat, and a grandmother, in a chair, on ropes. The eighty-six are standing underneath with axes. They want to know what the point was of winning. The surveyor asks if he could go home now.`,
  options: [
    { id: 'down', label: 'The vote stands', hint: 'The guard can fetch them down, branch by branch.',
      effects: [{ mat: 14, scale: true }, { lords: 5 }, { commons: -8 }],
      outcome: `It takes two days. The goat is last. Then the eighty-six cut it down, and stand there with their axes. "You can see Lord Garrick's house," one of them says. None of them had known. It's a big house.` },
    { id: 'one', label: 'Find the odd one', hint: 'There was only one vote in it.',
      effects: [{ gold: -8, scale: true }, { commons: 4 }, { honor: -2 }],
      outcome: `You go round and ask, door by door. It's Job Inkpen. He voted to cut it. He'd thought that it was about the pigs.` },
    { id: 'bend', label: 'Bend the road anyway', hint: 'You did ask them. They\'ll remind you.',
      effects: [{ commons: 2 }, { honor: -4 }, { pop: 1, p: 'ctx' }, { lords: -2 }],
      outcome: `The eighty-five climb down, singing. The eighty-six don't say a word. By spring there are two villages. The new one is half a mile up the road, in the middle of a field, and there isn't a tree in it.` },
  ],
});

// ---------------------------------------------------------------------------------------- salt
decision({
  id: 'salt_right', kind: 'petition', act: [1, 2], title: 'A short history of salt', scene: 'council', speaker: 'petitioner', speakerName: 'Jeremias Guth, of the Quay',
  when: S => S.t % 4 === 2 && S.t <= 22 && status(S, 'merrow') !== 'war',
  text: `"Which brings us to herring," says Jeremias Guth. He has been talking about salt since ten o'clock. He began with the sea. {marshal} is asleep, sitting up. Without salt there's no meat after the new year, and he'll pay you a hundred for the right to sell it. "The only right," he did say, once, an hour ago, in a sentence about seals.`,
  options: [
    { id: 'sell', label: 'Sell him the right', hint: 'He has brought the money, and a second volume.', agenda: 'merrow',
      effects: [{ gold: 90, scale: true }, { rel: 4, house: 'merrow' }, { commons: -7 }],
      advice: { chancellor: 'One man to watch, not thirty. He has promised in writing not to raise the price.' },
      outcome: `He's as good as his word. The price of a bag of salt doesn't go up by a penny, all winter. It's only the bag.` },
    { id: 'five', label: 'Sell it to five men', hint: 'They all hate him. They hate each other.',
      effects: [{ gold: 42, scale: true }, { rel: -5, house: 'merrow' }, { commons: 1 }],
      advocate: 'chancellor', advice: { chancellor: 'Five thieves will keep an eye on each other. It\'s cheaper than a constable.' },
      outcome: `They each cut the price, to ruin the rest. One of them gives away a pickled egg with every bag. By midwinter two have gone home, ruined, and the other three have been seen having dinner together.` },
    { id: 'free', label: 'Free salt this winter', hint: 'As much as they can carry. They\'ll bring barrows.',
      effects: [{ gold: -32, scale: true }, { commons: 9 }, { lords: -2 }],
      outcome: `A man in Tanners' Row salts his pig, and his goose, and his neighbour's goose. With what's left he has drawn a line across the doorway, against his wife's mother. He says that it's holding.` },
  ],
});

wall({ who: 'Joss', when: S => chose(S, 'joss_stool') === 'stay', text: 'Joss has sixty of hers along the wall, with whistles. She has moved all your captain\'s men one place along.' });
wall({ who: 'Ivo', when: S => chose(S, 'joss_chimney') === 'straw', text: 'Ivo has come, with the bank\'s bag. The men offered him a place by the brazier. He\'d rather not.' });
wall({ who: 'Griet', when: S => !!chose(S, 'night_market') && chose(S, 'night_market') !== 'raid', text: 'Griet is giving out bread on the stair. There is one queue, and it doesn\'t pay.' });
wall({ who: 'Huck', when: S => !!chose(S, 'barn_burner') && chose(S, 'barn_burner') !== 'hang', text: 'Huck Illing has a torch and a speech. They\'ve put him at the far end from the granary.' });
wall({ who: 'Halla', when: S => chose(S, 'pardon_gideon') === 'good', text: 'Halla Gorse has brought her own spade. It has seen some use.' });
wall({ who: 'the Row', when: S => chose(S, 'cough_row') === 'shut', text: 'There is a stretch of wall that Tallow Row was to hold. Thirty doors, it said on the plan. It\'s empty.' });
wall({ who: 'the second bucket', when: S => chose(S, 'cough_row') === 'go', text: 'They are passing buckets up from the well. You turn to hand one to your page. It\'s a different page.' });
wall({ who: 'Gudrun', when: S => chose(S, 'bridge_country') === 'envoy', text: 'Holt has sent its army. It\'s Gudrun, and the man who pulls teeth. They\'ve asked for a flagpole.' });
wall({ who: 'the lion', when: S => chose(S, 'ship_home') === 'whole', text: 'They have brought the lion up out of the moat. It\'s asleep against the gate. Half the watch is asleep against it.' });
wall({ who: 'Lord Cade', when: S => chose(S, 'smuggler_favour') === 'open', text: 'Lord Cade has the south stair. He asks everyone who comes by if there was a letter from Jessamy. There wasn\'t.' });
