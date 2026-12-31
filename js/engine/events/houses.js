// The powers on the map, as people. Kind 'house': about every third season the court draws one whose `when` is true.
// Invented names begin with O or R. After the last line of dashes: six cards that any of several houses may bring, each in its own voice.
import { decision, wall } from '../events.js';
import { HOUSE, isMany, standsIn } from '../data/houses.js';
import { chose, flag, home, owns, rel, revealed, status, winter } from '../data/storylib.js';

const calm = (S, h) => !!status(S, h) && status(S, h) !== 'war' && !(h === 'sarn' && standsIn(S, h));          // nobody at Dawnspire has presents for whoever holds the Luminary
const loose = (S, h) => ['peace', 'truce'].indexOf(status(S, h)) >= 0;
const between = (S, a, b) => S.t >= a && S.t <= b;
const owed = S => (S.debt && S.debt.owed) || 0;
// dismissed after the Feast if it was the bank's knife, and taken on again under another name (see bank_call)
const clerk = S => (S.traitor && S.traitor.seat === 'chancellor' && S.traitor.struck ? 'Swallow' : 'Sallow');
const baron = S => calm(S, 'varkald') && !flag(S, 'ulric_dead') && !flag(S, 'ulric_jailed');

// ---------------------------------------------------------------------------------------- Varkald: dinner
decision({
  id: 'ulric_table', kind: 'house', act: [1, 2], title: 'A penny for the door', scene: 'feast', speaker: 'varkald',
  when: S => between(S, 3, 24) && baron(S) && loose(S, 'varkald') && rel(S, 'varkald') > -60,
  text: `There's a toll on the door at Irontor, a penny. There's another on the next door, and one on any chair with a back. A small boy goes round behind you with a slate. It's the best evening you've had since the crown. Baron Ulric has carved an ox, and sung twice, and now he wants to swear brotherhood. He has sent for a knife.`,
  options: [
    { id: 'pay', label: 'Pay what\'s on the slate', hint: 'You had a chair with a back.',
      effects: [{ gold: -14, scale: true }, { rel: 11, house: 'varkald' }],
      outcome: `Sixty-seven pence. The Baron walks you to your horse himself, with a torch, and makes a step of his hands for your foot. "That's free," he says, and is so moved by it that he has to lean on the gatehouse. It's a thatched gatehouse.` },
    { id: 'query', label: 'Ask to see the slate', hint: 'It says that you have used the stairs.',
      effects: [{ rel: 6, house: 'varkald' }, { commons: 3 }, { lords: -4 }],
      advocate: 'chancellor', advice: { chancellor: 'I never pay a bill that I haven\'t read. Least of all in chalk.' },
      outcome: `The Baron reads it, moving his lips. There isn't any toll on his doors. The boy is called Rafe, he belongs to the cook, and he has done it to every guest for two years. Baron Ulric picks him up and kisses him.` },
    { id: 'swear', label: 'Hold out your hand', hint: 'Every farmer on your road will hear of it.',
      effects: [{ pact: 'varkald' }, { commons: -6 }],
      advocate: 'marshal', advice: { marshal: 'He\'s a rogue. But I\'d sooner have him across the table than across the river.' },
      outcome: `It hurts. Nearly all of the blood is his. In the morning you are brothers, and neither of you can say what was sworn. There was something about cows. The boy has it on the slate. He wants threepence to read it out.` },
    { id: 'sing', label: 'Give them one of yours', hint: 'It puts off the knife.',
      effects: [{ rel: 5, house: 'varkald' }, { dread: -3 }],
      outcome: `You do the one that your nurse taught you, with the rude verse. The hall goes quiet. It's about the Baron's grandfather. "We have it the other way about," he says, and climbs on to the table, and sings you the one about yours.` },
  ],
});

// ---------------------------------------------------------------------------------------- Varkald: the quiet son
decision({
  id: 'ulric_son', kind: 'house', act: [1, 2], title: 'After boar', scene: 'kitchen', speaker: 'petitioner', speakerName: 'Osgar Varkald, by the back door',
  when: S => between(S, 4, 21) && baron(S),
  text: `There's a huge young man in the kitchen, with a broken nose, and a book inside his shirt. It's Osgar Varkald. He has ridden all night. He wants to learn how bridges stay up. At home he's only been taught to stand on them, he says, with a spear. His father thinks that he's out after boar. His father will think so until supper.`,
  options: [
    { id: 'desk', label: 'Find him a desk', hint: 'The Baron has only the one son.',
      effects: [{ rel: -9, house: 'varkald' }, { mat: 10, scale: true }], hidden: [{ later: 'osgar_ransom', in: 3 }],
      advocate: 'chancellor', advice: { chancellor: 'We pay a man to say our bridges are sound. He has never once got wet.' },
      outcome: `He breaks two chairs in the archive, and mends them better than they were. At breakfast he shows you, with the bread, why Harrow bridge hums in a wind. It falls into the milk. He goes white, and asks if anybody was on it.` },
    { id: 'books', label: 'Send him home with books', hint: 'As many as he can carry.',
      effects: [{ rel: 3, house: 'varkald' }, { honor: -2 }], hidden: [{ later: 'osgar_bridge', in: 4 }],
      outcome: `He ties five of them under his cloak, where they give him a paunch. "I'll say that it was a big one," says Osgar, "and I'll say it got away." He goes out through the scullery, sideways, so as not to be any trouble.` },
    { id: 'tell', label: 'Write to his father', hint: 'He would do the same for you. He would charge.',
      effects: [{ rel: 13, house: 'varkald' }, { honor: -5 }], hidden: [{ later: 'osgar_crack', in: 5 }],
      advocate: 'marshal', advice: { marshal: 'That\'s the next Baron, eating our bread. There\'ll be a drum at the gate by Tuesday.' },
      outcome: `The Baron comes for him, with thirty riders and a led horse. He wrings your hand. There are tears running into his beard. "Bridges," he says. Osgar gives you back the book. He has left a straw in it, to keep his place.` },
  ],
});
decision({
  id: 'osgar_ransom', kind: 'chain', title: 'A good big one', scene: 'field', speaker: 'varkald',
  when: S => baron(S), 
  text: `Baron Ulric has told the whole of the east road that you're holding his son hostage. It's easier to say than the other thing, and people have been so kind. Now he's at your gate with a chest and two trumpeters. He'd take it as a favour if you'd let him pay a ransom. "A good big one," he says. "He's my only boy."`,
  options: [
    { id: 'take', label: 'Take the ransom', hint: 'Osgar will hear the trumpets.',
      effects: [{ gold: 75, scale: true }, { rel: 9, house: 'varkald' }, { honor: -5 }],
      advocate: 'chancellor', advice: { chancellor: 'He has offered twice what I would have dared to ask.' },
      outcome: `Osgar comes down to see what the noise is. He's embraced, and put up on a horse. At the gate he asks what he went for, and his father tells him, proudly. "That's a bridge and a half," says Osgar.` },
    { id: 'show', label: 'Show him the arch', hint: 'It is made of kindling. The Baron is a big man.',
      effects: [{ rel: 6, house: 'varkald' }, { lords: -4 }, { commons: 3 }], hidden: [{ flag: 'osgar_stays' }],
      outcome: `Osgar has built it across two benches, without a nail. He asks his father to stand on it. It creaks, and holds. "What does it cost to go over?" says Baron Ulric, from up there. "Nothing," says Osgar. His father does his best with that.` },
    { id: 'no', label: 'Not for any money', hint: 'He has to have something to tell them at home.',
      effects: [{ dread: 3 }, { lords: 4 }, { rel: -4, house: 'varkald' }], hidden: [{ flag: 'osgar_stays' }],
      outcome: `He's delighted. He curses you up and down the road for a quarter of an hour, with gestures. The trumpeters have to write some of it down. Then he comes round the far side of his horse, and asks if the boy's room is dry.` },
  ],
});
decision({
  id: 'osgar_bridge', kind: 'chain', title: 'Half a mile upstream', scene: 'field', speaker: 'varkald',
  when: S => baron(S),
  text: `There's a new bridge over the Harrow, half a mile above the Baron's, with no toll on it. It went up at night. A big man built it by himself, the farmers say, with a broken nose, and he wouldn't take anything but an egg. Baron Ulric has come about it. He's holding a book. It has your shelf mark in it.`,
  options: [
    { id: 'own', label: 'It\'s my book', hint: 'He has his whole tollhouse with him.',
      effects: [{ honor: 5 }, { commons: 5 }, { rel: -6, house: 'varkald' }],
      outcome: `"I know it's yours," says the Baron. "I've read it. I had the chaplain in for the long words." Last night he walked out to the middle, he says, and jumped. It never creaked. He holds the book over his face. "My boy," he says.` },
    { id: 'deny', label: 'Never seen it before', hint: 'Then he can do what he likes with the bridge.',
      effects: [{ rel: 5, house: 'varkald' }, { honor: -5 }, { commons: -3 }],
      outcome: `He has it pulled down. Twelve men work at it for a week, with bars, and get off part of a handrail. In the end they put a table on it. When the river's up, the sergeant says, it's the only place he'd stand.` },
    { id: 'toll', label: 'Put your own toll there', hint: 'Half of it stands on your side.',
      effects: [{ gold: 45, scale: true }, { rel: -8, house: 'varkald' }, { commons: -6 }],
      outcome: `Now there are two tables, one at each end, and a daily fight about who has the middle. The farmers have gone back to the ford. Late in the month a light is seen, a mile further up, and you can hear hammering.` },
  ],
});
decision({
  id: 'osgar_crack', kind: 'chain', title: 'Good at passing things on', scene: 'window', speaker: 'petitioner', speakerName: 'Osgar Varkald, with his left hand',
  when: S => calm(S, 'varkald'), cause: `You wrote to Osgar Varkald's father, and told him where his son was.`,
  text: `The writing is terrible. They put him in the front rank, says Osgar Varkald, to make a man of him, and he lost the right hand. Now he counts carts on Harrow bridge. There's a crack in the middle pier that he can get his thumb in. He told his father, who laughed. He's telling you, he says, because you're good at passing things on.`,
  options: [
    { id: 'mend', label: 'Mend it, and pay', hint: 'It is the Baron\'s pier.',
      effects: [{ gold: -50, scale: true }, { commons: 6 }, { honor: 3 }],
      outcome: `Your masons go down to it in a basket, and come up grey. It had about a month left. Baron Ulric sends you a goose, and a bill for the days that it was shut. There's nothing from Osgar. He didn't write to be thanked.` },
    { id: 'shut', label: 'Shut our end', hint: 'The farmers will have to use the ford.',
      effects: [{ commons: -5 }, { rel: -5, house: 'varkald' }, { power: -1, house: 'varkald' }],
      advocate: 'marshal', advice: { marshal: 'We\'ve told him. If he wants to stand on it, that\'s his own neck.' },
      outcome: `The farmers curse you all summer from up to their waists. In the autumn it goes, in the middle of the night, with two toll-men on it. The Baron's grandfather used to say that a man can always swim. One of them could.` },
    { id: 'fetch', label: 'Send for Osgar', hint: 'He came here once before.',
      effects: [{ gold: -25, scale: true }, { rel: -8, house: 'varkald' }, { commons: 3 }], hidden: [{ flag: 'osgar_stays' }],
      outcome: `He comes, and sits where he sat the first time, and keeps that sleeve under the table. He doesn't want a desk now. He wants a boat, a rope, and a boy who'll do as he's told. By winter the pier is sound.` },
  ],
});

// ---------------------------------------------------------------------------------------- Merrow: eight ships
decision({
  id: 'merrow_storm', kind: 'house', act: [1, 2, 3], title: 'The borrower signs here', scene: 'harbour', speaker: 'merrow',
  when: S => between(S, 7, 29) && calm(S, 'merrow') && owns(S, 'harrowdale') && S.res.gold >= 110,
  text: `Eight ships, in one night, off Goldstrand. Lady Ysolde has come herself, with salt on her sleeves. She has brought the form. It's the one that your father signed, and she has filled in the top half. "I believe that I am the borrower," she says. She has to turn it round to see which end that is.`,
  options: [
    { id: 'rates', label: 'At her own rates', hint: 'Fourteen in the hundred. It\'s on the back.',
      effects: [{ gold: -100, scale: true }, { rel: 4, house: 'merrow' }], hidden: [{ later: 'storm_paid', in: 4 }],
      advocate: 'chancellor', advice: { chancellor: 'Her terms, her form, her ink. I have waited thirty years to say it.' },
      outcome: `She signs, and dates it, and asks for a copy. "Fourteen," says Lady Ysolde. "I had always supposed that people were being dramatic."` },
    { id: 'free', label: 'Make it a present', hint: 'There isn\'t a box for that on the form.', agenda: 'merrow',
      effects: [{ gold: -100, scale: true }, { rel: 20, house: 'merrow' }, { lords: -3 }], hidden: [{ later: 'storm_queue', in: 2 }],
      advice: { chancellor: 'Do it handsomely. A favour at that bank is worth more than fourteen.' },
      outcome: `She sits there with the pen up. "And what is it that you want?" she says. You tell her. She writes "nil" in the box for the rate, and initials it, and asks if she might have a glass of water.` },
    { id: 'sink', label: 'Let it sink', hint: 'Some of those ships were carrying what you owe.',
      effects: [{ rel: -14, house: 'merrow' }, { power: -1, house: 'merrow' }, { lords: 5 }], hidden: [{ later: 'storm_sold', in: 2, if: S => owed(S) > 60 && calm(S, 'fens') }],
      advocate: 'marshal', advice: { marshal: 'Every crossbow that she can\'t pay for is one that isn\'t pointed at us.' },
      outcome: `"Of course," says Lady Ysolde. "I should have advised you to say the same." She takes the form with her, since they're a penny each. From the window you see her in the yard, adding something up on her fingers. She does it twice.` },
  ],
});
decision({
  id: 'storm_paid', kind: 'chain', title: 'With interest', scene: 'council', speaker: 'merrow',
  when: S => calm(S, 'merrow'),
  text: `Lady Ysolde pays on the day, to the penny, with the interest in a bag of its own. There's a slip pinned on, to say where it was raised. One always encloses that. "Recovered from the widows of eight crews: wages advanced, for days not worked." There are two hundred and six names. Beside one of them it says, "Is sorry it is short."`,
  options: [
    { id: 'keep', label: 'Enter it as interest', hint: 'It is what the paper says.',
      effects: [{ gold: 150, scale: true }, { honor: -7 }, { commons: -3 }],
      advocate: 'chancellor', advice: { chancellor: 'It\'s a filthy sum, and it\'s correct. I can\'t find the line where we refuse it.' },
      outcome: `The bag's heavier than the chest, because it's nearly all pennies. {chancellor} has to count it twice. Some of them have been sewn into something, and there's still thread in them.` },
    { id: 'round', label: 'Give the widows theirs back', hint: 'In a cart, down her own street.',
      effects: [{ gold: 100, scale: true }, { commons: 6 }, { rel: -5, house: 'merrow' }],
      outcome: `It goes round Heron's Quay, door by door, with your badge on. A clerk from the bank walks behind, and has each of the women sign for it. There's a small charge for the signature.` },
    { id: 'read', label: 'Read her the names', hint: 'All two hundred and six. Aloud.',
      effects: [{ gold: 100, scale: true }, { honor: 5 }, { rel: -10, house: 'merrow' }],
      outcome: `She hears you out, with her hands in her lap. She doesn't fidget. "It's only the standard clause," says Lady Ysolde, when you've done. "You'll find it in yours."` },
  ],
});
decision({
  id: 'storm_queue', kind: 'chain', title: 'Perfectly sound', scene: 'harbour', speaker: 'merrow', speakerName: S => `Mister ${clerk(S)}, out of breath`,
  when: S => calm(S, 'merrow'), cause: 'You gave Lady Ysolde the money, and asked for nothing.',
  text: S => `Your kindness has got about. Lady Ysolde was given money, by a friend, and people have asked themselves what sort of bank needs a friend. There's a queue. It goes along the quay and out on to the sea wall, and they've all brought sacks. Mister ${clerk(S)} has run part of the way here. The bank is perfectly sound, he says, twice.`,
  options: [
    { id: 'chest', label: 'Bring them a heavy chest', hint: 'It needn\'t have money in it.',
      effects: [{ rel: 16, house: 'merrow' }, { honor: -4 }],
      outcome: S => `You carry it in through the whole queue, and ask, loudly, for a receipt. It's full of horseshoes. ${clerk(S)} knows, because he has the other end. He makes out a receipt for two thousand, and his hand doesn't shake until the last nought.` },
    { id: 'bill', label: 'Send her a bill', hint: 'A rude one. Fourteen in the hundred.',
      effects: [{ gold: 95, scale: true }, { rel: 3, house: 'merrow' }, { commons: -3 }],
      advocate: 'chancellor', advice: { chancellor: 'People don\'t trust a gift. Fleece her in public. It\'s the kindest thing.' },
      outcome: S => `${clerk(S)} reads it out from the bank steps, down to the rate. You can hear the sigh go all the way along the wall. They pick up their sacks and go home to their dinners. Under the total Lady Ysolde has written, "Thank you."` },
    { id: 'join', label: 'Join the queue', hint: 'If it is going to go, get yours out first.',
      effects: [{ gold: 70, scale: true }, { rel: -18, house: 'merrow' }, { power: -1, house: 'merrow' }],
      outcome: `{chancellor} stands in it for two days, between a man from Lanternford and a paymaster in a black coat. They share a pie. They all agree that there's nothing in it. Behind them the queue has got as far as the lighthouse.` },
  ],
});
decision({
  id: 'storm_sold', kind: 'chain', title: 'In a lot with some rope', scene: 'kitchen', speaker: 'fens',
  when: S => calm(S, 'fens') && owed(S) > 0, cause: 'You wouldn\'t lend Lady Ysolde a penny.',
  text: `Lady Ysolde has had to sell some paper. A piece of yours went cheap, in a lot with some wet rope. Cutter Maud wanted the rope. She has your debt here, in a jar. "Says you owe me money," says Maud. She sounds shy about it. "I've never been owed before, love. What do I do? Do I come round?"`,
  options: [
    { id: 'spoons', label: 'Buy it back', hint: 'She would sooner have it in spoons.',
      effects: [{ debt: -80 }, { gold: -40, scale: true }],
      outcome: `She knows where she is with spoons, she says. Cook counts them out to her, one by one, breathing through her nose. Maud hands over the jar, and then, to be fair, gives you two of them back. They aren't the same two.` },
    { id: 'explain', label: 'Explain about interest', hint: 'It may take an hour.',
      effects: [{ debt: -40 }, { rel: 8, house: 'fens' }, { rel: -8, house: 'merrow' }],
      outcome: `"So it goes up," says Maud, "when nobody's touched it." She has robbed boats since she was ten, and she's gone the colour of tallow. "And they let her walk about?" She pushes the jar across to you with one finger. You can keep it.` },
    { id: 'round', label: 'Yes, she comes round', hint: 'On the first of the month. For ever, probably.',
      effects: [{ debt: -60 }, { rel: 10, house: 'fens' }, { grain: -8, scale: true }, { lords: -4 }],
      outcome: `She comes on the first of the month, has her dinner, and goes home with something under her coat. She always shows you what. Last month it was the dog. He was back by Tuesday. She has marked him down as a loss.` },
  ],
});
decision({
  id: 'merrow_ledger', kind: 'house', act: [2], title: 'Your page', scene: 'council', speaker: 'merrow',
  when: S => S.t >= 14 && status(S, 'merrow') && status(S, 'merrow') !== 'war' && rel(S, 'merrow') >= 5,
  text: `Lady Ysolde has sent the clerks out, and opened the ledger at your page. There's the date you were crowned. Under it, in her small clear hand, it says, "Eighteen months." There's a sum next to that, for flowers. She moves the candle, so that you can see it better. "I'm so seldom wrong," she says. "I wish you'd tell me what I missed."`,
  options: [
    { id: 'tell', label: 'Tell her', hint: 'She will want to know the price of it.', agenda: 'merrow',
      effects: [{ rel: 12, house: 'merrow' }, { debt: -40 }, { lords: -5 }],
      advice: { chancellor: 'She has shown us her book. It would be churlish to sit on ours.' },
      outcome: `You tell her who sat up, that first winter, and who brought wood without being asked. She writes it all down. "And what does one pay them?" she says. You tell her. The pen stops. "How awkward," says Lady Ysolde. "Then I can't buy it."` },
    { id: 'pen', label: 'Ask her for the pen', hint: 'It is the only copy.',
      effects: [{ lords: 5 }, { honor: 3 }, { rel: -4, house: 'merrow' }],
      advocate: 'whisperer', advice: { whisperer: 'One is shown a page like that in order to be frightened. I shouldn\'t oblige her.' },
      outcome: `You cross out the eighteen months, and write, "Not yet." She sands it for you. She'd have preferred a figure, she says. When you get up to go she's still sitting there, with her finger on the line for the flowers.` },
    { id: 'other', label: S => (home(S) ? 'Ask for Liora\'s page' : 'Ask to see Ulric\'s'), hint: 'There is a page for everybody.',
      effects: [{ rel: 5, house: 'merrow' }, { dread: 2 }, { gold: -10, scale: true }],
      outcome: S => (home(S) ? `There was a number on it. It has been scratched out and put higher, five times, and the last time the nib went through. "I've stopped," says Lady Ysolde. "What does she want? I've had it looked into, and I'm told it's roofs."`
        : `It's a short one. "Can be flattered." There's a rate for it. She lets you turn over the others. The last page in the book is her own. You just have time to see that there's nothing on it, not even the name.`) },
  ],
});

// ---------------------------------------------------------------------------------------- Dravane: what he ate
decision({
  id: 'nightjar_sheep', kind: 'house', act: [1, 2], title: 'As claimed', scene: 'drake', speaker: 'dravane',
  when: S => between(S, 8, 27) && calm(S, 'dravane') && owns(S, 'harrowdale') && !flag(S, 'dragon_used') && !flag(S, 'dragon_burned'), setup: () => ({ p: 'harrowdale' }),
  text: `The dragon has been at your flocks. This has come from Drakespire, with a bag.
"To thirty-one sheep, as claimed by your shepherds: sixty-two gold. To one dog, for his nerves: a bone. To one shepherd, carried some way and put down: my apologies.
P.S. Nightjar was ill on Tuesday, all over my courtyard. I have had it gone through. I make it twelve. Seraphine."`,
  options: [
    { id: 'all', label: 'Pay out for thirty-one', hint: 'She can count. She has told you so.',
      effects: [{ gold: 12, scale: true }, { commons: 6 }, { rel: -5, house: 'dravane' }],
      outcome: `The shepherds are so pleased that they lose another twenty on the Thursday. Her answer comes by return. Nightjar was at home on Thursday, writes the Queen. He had a cold. She was reading to him.` },
    { id: 'back', label: 'Send back the difference', hint: 'The shepherds have already spent theirs.',
      effects: [{ honor: 5 }, { rel: 9, house: 'dravane' }, { commons: -5 }],
      advocate: 'whisperer', advice: { whisperer: 'She has let us know that she knows. One should answer that with money.' },
      outcome: `They swear to thirty-one, on their mothers. They're still swearing to it on Sunday, in the chapel at Candle Ford, when there's a cough from up in the loft. It's followed by a bleat.` },
    { id: 'field', label: 'Give him a field', hint: 'With a wall round it, and some old ewes.', agenda: 'dravane',
      effects: [{ rel: 14, house: 'dravane' }, { grain: -8, scale: true }, { commons: -3 }],
      advice: { marshal: 'He\'ll come anyway. This way we know where not to stand.' },
      outcome: `He comes on Mondays. He doesn't eat them. He lies down in the middle, and they get up on him out of the wet. Two men in black come with him, to see that he's comfortable. They're most interested in your roads.` },
  ],
});
decision({
  id: 'dravane_story', kind: 'house', act: [2], title: 'How it ended', scene: 'window', speaker: 'dravane', long: true,
  when: S => S.t >= 13 && calm(S, 'dravane') && rel(S, 'dravane') > -45 && owns(S, 'harrowdale'),
  text: `Every child in the March knows how the empire ended. There was a battle at Candle Ford, and the Emperor ran. They act it each summer, with a straw Emperor. Queen Seraphine comes of the same family, and now she has found the treaty. Your house never rebelled, it says. It wrote three times, asking to be kept. "We couldn't afford you," says the Queen. "I'm so sorry. I thought you knew."`,
  options: [
    { id: 'read', label: 'Read it at Candle Ford', hint: 'On the day, in front of the straw Emperor.',
      effects: [{ honor: 7 }, { lords: -6 }, { commons: -3 }],
      advocate: 'whisperer', advice: { whisperer: 'She has a copy, and I\'m told she has a printer. Let it be us.' },
      outcome: `They hear you out. Then they do the battle, the same as ever. But the old man who plays the Emperor doesn't run, this year. He stops at the edge of the field, with his crown on crooked, and waits to be asked back.` },
    { id: 'box', label: 'Back in its box', hint: 'There are two copies. She has the other.',
      effects: [{ lords: 5 }, { honor: -4 }, { rel: 3, house: 'dravane' }],
      outcome: `"As you like," says the Queen. In the summer, on the morning of the battle, a black wreath is delivered for the straw Emperor. There's a card with it. "From the family."` },
    { id: 'ask', label: 'Ask to be taken back', hint: 'It is a joke. Lord Garrick has had to sit down.', agenda: 'dravane',
      effects: [{ rel: 12, house: 'dravane' }, { pact: 'dravane' }, { lords: -8 }],
      advice: { marshal: 'It\'s only a joke. And there\'d be fewer of them drilling on that border.' },
      outcome: `She laughs. It's a snort, and it surprises her more than you. Then she turns the treaty over and does the sum again on the back, with oats at what they are now. "No," says Queen Seraphine. "But it's closer than I'd have thought."` },
  ],
});

// ---------------------------------------------------------------------------------------- Hollin: sixty oaks
decision({
  id: 'hollin_stumps', kind: 'house', act: [1, 2], title: 'One of sixty', scene: 'farm', speaker: 'petitioner', speakerName: 'A man of Thane Rowan\'s',
  when: S => between(S, 4, 25) && calm(S, 'hollin'),
  text: `It has taken ten oxen. There's one oak stump on the cart, roots and all, as wide as your bed, and no letter. Lord Orme has felled sixty like it for his new hall. The man from Hollin shows you the rings. They've put brass pins in, to help. That one's your grandfather. That's your first king. It's about half way to the middle.`,
  options: [
    { id: 'roof', label: 'Take Lord Orme\'s roof down', hint: 'He has sent out cards for the opening.',
      effects: [{ rel: 16, house: 'hollin' }, { honor: 3 }, { lords: -9 }],
      outcome: `The beams go back on sixty carts. Hollin doesn't want them for anything. They lay each one down next to its own stump, the right way round. Lord Orme holds his opening under the stars, and tells everybody that it was the plan.` },
    { id: 'orme', label: 'Send them Lord Orme', hint: 'He is sure that he can explain.',
      effects: [{ rel: 9, house: 'hollin' }, { lords: -5 }], hidden: [{ later: 'orme_green', in: 4 }],
      advocate: 'whisperer', advice: { whisperer: 'They won\'t hurt him. I\'m told they talk to him about trees.' },
      outcome: `He goes off behind the cart with two servants and a chair. It can all be settled between gentlemen, he says. The Thane's man walks next to him. For six miles he doesn't answer, and by then Lord Orme has stopped as well.` },
    { id: 'table', label: 'It would make a table', hint: 'With all your family on it.',
      effects: [{ mat: 22, scale: true }, { lords: 5 }, { rel: -16, house: 'hollin' }],
      advocate: 'marshal', advice: { marshal: 'They\'re cut. You can\'t put a tree back. And that roof wants an army under it.' },
      outcome: `It goes into the council room with the pins still in. Lords like to find their grandfathers on it. A wet ring has come up beside {chancellor}'s cup, and it won't rub out, and in the morning it's there again. It's sap.` },
  ],
});
decision({
  id: 'orme_green', kind: 'chain', title: 'As thick as your thumb', scene: 'hall', speaker: 'petitioner', speakerName: 'Lady Orme, with a summons',
  when: S => calm(S, 'hollin'), cause: 'You sent Lord Orme to Hollin, to explain about the oaks.',
  text: `Another stump has come from Hollin, by wheelbarrow. It's a hazel, as thick as your thumb. Your gardener cut it on Monday, for his beans. There's a summons tied to it, signed by Lord Orme. He has a beard now, and walks the border at night with a stick. Lady Orme has come in behind the barrow. Is there any of him left, she asks?`,
  options: [
    { id: 'fine', label: 'Pay for the hazel', hint: 'One penny, and you have to plant two.',
      effects: [{ rel: 8, house: 'hollin' }, { lords: -4 }],
      outcome: `He comes to see it done. You're given a receipt, and a talking-to about the time of year. After he has gone you find a chair by the gate, made out of windfall. It must have taken him all winter. One leg is short.` },
    { id: 'home', label: 'Order him home', hint: 'To sixty oak beams, and his wife.',
      effects: [{ lords: 6 }, { rel: -7, house: 'hollin' }],
      outcome: `He comes. At his own table he sits with his head right back, and lets the fish go cold. Then he gets up on his chair, and says sorry to them, one beam at a time. "How long would Hollin keep him?" asks Lady Orme.` },
    { id: 'wife', label: 'Send her to fetch him', hint: 'She has brought a clean shirt for him.',
      effects: [{ rel: 5, house: 'hollin' }, { lords: -2 }, { mat: -8 }],
      outcome: `She's gone a week, and then it's a month. Then there's a stump. It's the big yew from behind your chapel, that you had down for the new pews. She has put the pins in herself. She has marked the day that she was married.` },
  ],
});
decision({
  id: 'hollin_answer', kind: 'house', act: [1, 2], title: 'How he was', scene: 'hall', speaker: 'hollin',
  when: S => between(S, 5, 23) && S.t % 4 >= 2 && calm(S, 'hollin') && ['ally', 'vassal'].indexOf(status(S, 'hollin')) < 0 && rel(S, 'hollin') >= 5 && !(S.oaths || []).some(o => o.id === 'stag_oath'),
  text: S => `In the spring you asked Thane Rowan how he was. You were being polite. Now it's ` + (winter(S) ? `midwinter, and he's in your hall with snow on him.` : `October, and he's in your hall with leaves on him.`) + ` He walked. "Not well," says the Thane. He has thought about it. He buried his brother at midsummer, and had no one to say so to. He has been wondering, he says, what it takes to have kin.`,
  options: [
    { id: 'kin', label: 'Ask him what it takes', hint: S => (revealed(S) ? 'Four seasons without the fire. You know why, now.' : 'Four seasons without the fire. He won\'t say why.'),
      effects: [{ oath: 'stag_oath' }, { keepers: -5 }],
      outcome: `"Four seasons," says Rowan. "People find the winter long." He doesn't smile. But he eats everything on the table, and asks who made it, and goes down to the kitchen by himself to tell her.` },
    { id: 'listen', label: 'Sit down with him', hint: 'He is not a quick talker. Lord Garrick is waiting.',
      effects: [{ rel: 12, house: 'hollin' }, { lords: -4 }],
      outcome: `By the second candle he has got to what his brother used to whistle. He can't whistle. He tries. You think that you have it, and you do it back to him, nearly right, and he shuts his eyes and nods, to keep the time.` },
    { id: 'tell', label: 'Tell him how you are', hint: 'Nobody else has asked you.',
      effects: [{ rel: 7, house: 'hollin' }, { honor: 3 }, { dread: -3 }],
      outcome: `You hadn't meant to go on for as long as that. He hears all of it. "I'll think about that," says the Thane. He puts his cloak on, and walks home to do it. You should have it by the spring.` },
  ],
});

// ---------------------------------------------------------------------------------------- Sarn: a present for the hall
decision({
  id: 'sarn_brazier', kind: 'house', act: [1, 2], title: 'You won\'t know we\'re here', scene: 'hearth', speaker: 'petitioner', speakerName: 'Brother Osmund, of Dawnspire',
  when: S => between(S, 3, 15) && !revealed(S) && calm(S, 'sarn'),
  text: `It's bronze, it's the size of a hay cart, and it has come two hundred miles alight. The Luminary has sent it for your hall. He has sent three Keepers to tend it: Brother Oswin, Sister Ruth and Brother Osmund. "You won't know we're here," says Brother Osmund. He's already half way to the kitchen, to ask if Cook's niece has had the baby.`,
  options: [
    { id: 'both', label: 'Both, with thanks', hint: 'It will be the warmest hall in the North.', agenda: 'sarn',
      effects: [{ keepers: 7 }, { ember: 1 }, { rel: 9, house: 'sarn' }], hidden: [{ ash: 6 }, { later: 'brazier_letters', in: 3 }],
      advice: { whisperer: 'A warm hall, and three more pairs of hands. I can\'t find the harm in it.' },
      outcome: `It's wonderful. People who have had their coats on since September come in and sit round it with their sleeves rolled up. They get talking. Sister Ruth is such a good listener.` },
    { id: 'only', label: 'Only the brazier', hint: 'You have someone who can work a poker.',
      effects: [{ commons: 5 }, { keepers: 2 }, { rel: -4, house: 'sarn' }], hidden: [{ ash: 4 }],
      advocate: 'warden', advice: { warden: 'It\'s lovely bronze, and I know which end to poke.' },
      outcome: `Brother Osmund writes out some instructions, in case. There are thirty pages. The last one, which might come in useful, is everybody's birthday. He had been in the house for an hour and a half.` },
    { id: 'back', label: 'Send it all home', hint: 'It will take them a day to turn it round.',
      effects: [{ lords: 4 }, { keepers: -4 }, { rel: -9, house: 'sarn' }],
      advocate: 'whisperer', advice: { whisperer: 'He knew about the baby. I didn\'t know about the baby.' },
      outcome: `Sister Ruth goes along the servants' table first, and shakes everyone by the hand, and has a word with each. When the cart goes out of the gate there are twenty people in the yard in tears. One is the captain of the guard.` },
  ],
});
decision({
  id: 'brazier_letters', kind: 'chain', title: 'Thirty-seven letters', scene: 'kitchen', speaker: 'whisperer',
  when: S => calm(S, 'sarn'),
  text: `The Luminary has written to your household. It isn't to you. It's to all thirty-seven of them, by name. He asks after the porter's chest. He has paid for the scullion's brother to learn a trade. Cook has hers in her apron, and she won't say what's in it. He hasn't asked any of them for anything. "No," says {whisperer}. "He hasn't."`,
  options: [
    { id: 'home', label: 'Send the three Keepers home', hint: 'They have been so kind to everybody.',
      effects: [{ rel: -9, house: 'sarn' }, { commons: -5 }, { lords: 3 }],
      advocate: 'warden', advice: { warden: 'I never trust a man who remembers my birthday.' },
      outcome: `They leave before it's light, so as not to make a fuss. Nothing is said to you about it by anyone. For a month your dinner comes up cold, on a hot plate.` },
    { id: 'rollo', label: 'Invent a footman', hint: 'Call him Rollo. Give him a bad back, and doubts.',
      effects: [{ gold: -8 }, { lords: 4 }, { honor: -2 }],
      outcome: `You let Sister Ruth hear about Rollo. Inside a month they're praying for his back in every shrine in the south. A man walks here from Dawnspire with an ointment. He'll give it to nobody else. In the end you have to hire a Rollo.` },
    { id: 'let', label: 'Let them write back', hint: 'You can hardly go through people\'s aprons.', agenda: 'sarn',
      effects: [{ commons: 5 }, { keepers: 4 }, { rel: 5, house: 'sarn' }, { lords: -3 }],
      advice: { whisperer: 'They\'re only letters. People will say worse if one reads them.' },
      outcome: `Thirty-seven answers go off by the next cart. Cook's is the fattest. You meet her on the back stairs, and she goes red, and says that she only told him you weren't eating.` },
  ],
});

// ---------------------------------------------------------------------------------------- Sarn: two thousand on foot
decision({
  id: 'sarn_pilgrims', kind: 'house', act: [1, 2], title: 'The verse about bread', scene: 'dawn', speaker: 'petitioner', speakerName: 'Rosamund Oake, at the front',
  when: S => between(S, 4, 16) && !revealed(S) && calm(S, 'sarn') && owns(S, 'harrowdale'), setup: () => ({ p: 'harrowdale' }),
  text: `You can hear them by breakfast, and by noon you can smell them. It's two thousand people, on foot, singing, on their way to be healed at Dawnspire. They brought food for a week. That was three weeks ago. "We won't be any trouble," says Rosamund Oake, who is at the front, with a goat. Behind her they've got to the verse about bread.`,
  options: [
    { id: 'feed', label: 'Feed them', hint: 'All two thousand. They look so happy.',
      effects: [{ grain: -26, scale: true }, { keepers: 7 }, { rel: 8, house: 'sarn' }, { commons: 3 }], hidden: [{ later: 'pilgrim_eyes', in: 2 }],
      advocate: 'warden', advice: { warden: 'There\'s a man at the back carrying his mother. Open the barn.' },
      outcome: `They sing in the queue, and while they eat, and then there's one about having eaten. In the morning they've gone, and so have sixty people of yours. The baker has left a note to say that the oven's still hot.` },
    { id: 'work', label: 'A day\'s work first', hint: 'There is a ditch that wants digging.',
      effects: [{ grain: -10, scale: true }, { mat: 16, scale: true }, { keepers: -4 }], hidden: [{ later: 'pilgrim_eyes', in: 2 }],
      advocate: 'chancellor', advice: { chancellor: 'Two thousand suppers is a sum of money. Let it at least be a ditch.' },
      outcome: `Half of them can't bend, and a good few can't see. They're done by dusk. It was the blind ones who did the lining up, with a string. You've never seen a straighter ditch. It goes clean through the middle of Lord Garrick's orchard.` },
    { id: 'past', label: 'Wave them past', hint: 'It is two days to the next gate.',
      effects: [{ dread: 3 }, { lords: 3 }, { keepers: -6 }, { commons: -3 }],
      outcome: `They thank you. Rosamund Oake has to leave the goat behind, because it's lame, and she asks your gate sergeant if he'd mind. For a week after that he can hear them, whenever the wind goes round. So can the goat.` },
  ],
});
decision({
  id: 'pilgrim_eyes', kind: 'chain', title: 'He has seen a pig', scene: 'village', speaker: 'petitioner', speakerName: 'Roz, a thatcher\'s wife',
  cause: 'Two thousand pilgrims came through on their way to Dawnspire.',
  text: `Odo the thatcher went by here blind, holding on to his wife's sleeve. He has come home seeing. After thirty years in the dark, he can't stop. He has seen a pig. There was a waterfall, and it took two days to get him past it. "He hasn't said a word since," says Roz. "He points." Who does she see about having it undone?`,
  options: [
    { id: 'ask', label: 'Go and ask Odo', hint: 'He is out in the yard, with a duck.',
      effects: [{ commons: 4 }, { lords: -3 }],
      outcome: `He hasn't dared to turn round, says Odo. He has been married to that voice for thirty years, and he's got a picture of what goes with it. "What if I pull a face?" he says. "She'd see." Behind you Roz has stopped talking.` },
    { id: 'scarf', label: 'Prescribe a scarf', hint: 'Over the eyes, for an hour, after supper.',
      effects: [{ commons: 3 }, { rel: -4, house: 'sarn' }],
      outcome: `They both think it's daft. They do it, all the same. The neighbours can hear the pair of them until all hours, arguing, as happy as pigs. On Sundays she wears one as well.` },
    { id: 'no', label: 'It can\'t be undone', hint: 'People have walked further for less.',
      effects: [{ keepers: 4 }, { rel: 3, house: 'sarn' }, { commons: -2 }],
      outcome: `She knows that, says Roz. She only wanted to say it to a person. Odo comes in to fetch her, and walks straight into the door, because of the ceiling.` },
  ],
});

// ---------------------------------------------------------------------------------------- Sarn: all of them, in a day
decision({
  id: 'sarn_healing', kind: 'house', act: [1, 2], title: 'He has brought a cushion', scene: 'shrine', speaker: 'sarn', weight: 2,
  when: S => between(S, 7, 15) && !revealed(S) && calm(S, 'sarn') && rel(S, 'sarn') > -25,
  text: `"All of them," says the Luminary. Every sick person in your realm, made well, in one day. He doesn't want any money for it. He would only ask you to come down to the Hearth at dawn, once, and kneel, where people can see. He has let his dinner go cold, telling you. He has brought a cushion. He wasn't sure about the floor.`,
  options: [
    { id: 'kneel', label: 'Kneel', hint: 'Once, at dawn, in front of everyone.', agenda: 'sarn',
      effects: [{ commons: 13 }, { keepers: 9 }, { rel: 14, house: 'sarn' }, { lords: -8 }], hidden: [{ ash: 20 }, { flag: 'all_healed' }, { later: 'one_farm', in: 3 }],
      advice: { whisperer: 'It\'s one morning, on one cushion. Crowns have done more for a loan.' },
      outcome: `The bells go at sunrise, and after that nobody can tell it in order. A deaf man is shouting that it's loud. The whole almshouse is out in the road in its nightshirts. In the infirmary the doctor is going from bed to bed, laughing.` },
    { id: 'children', label: 'The children. Only them.', hint: 'You would kneel where only he can see.',
      effects: [{ commons: 7 }, { keepers: 4 }, { rel: 5, house: 'sarn' }, { lords: -3 }], hidden: [{ ash: 8 }, { later: 'one_farm', in: 3 }],
      advocate: 'warden', advice: { warden: 'If you can\'t ask for all of it, child, ask for the small ones.' },
      outcome: `It takes a quarter of an hour. You had never known how many of them there were who didn't run. The noise in the streets goes on until dark. The old people lie in the almshouse with the window open, listening to it.` },
    { id: 'no', label: 'No, thank you', hint: 'It will be all over town by tonight.',
      effects: [{ lords: 6 }, { commons: -8 }, { rel: -4, house: 'sarn' }],
      advocate: 'whisperer', advice: { whisperer: 'I\'m told that he never asks for the large thing first.' },
      outcome: `He takes it kindly. On his way out he stops to see to a carter's hand, since he's here. In the evening there's a woman at your gate, with a boy on her hip who's too big to carry. She came to see your face.` },
  ],
});
decision({
  id: 'one_farm', kind: 'chain', title: 'Such a lovely colour', scene: 'snow', speaker: 'petitioner', speakerName: 'Rhoda Rook, who can walk',
  when: S => calm(S, 'sarn'), cause: 'The Luminary healed your people, because you asked him to.',
  text: `Rhoda Rook hadn't walked since she was two. She walks everywhere now. She went twelve miles over the border by herself, to show Rolf, at his mother's farm. They were all at the table, she says, with such a lovely colour, and she couldn't wake one of them. Then she walked here. "You got him to do me," says Rhoda. "Could you ask again?"`,
  options: [
    { id: 'ask', label: 'Ask him again', hint: S => (revealed(S) ? 'You know where he would get it.' : 'He would be glad to. He always is.'), agenda: 'sarn',
      effects: [{ rel: 6, house: 'sarn' }, { keepers: 4 }, { honor: -7, if: revealed }, { lords: -3 }], hidden: [{ ash: 8 }],
      advice: { whisperer: 'He came for a whole realm. One farm is hardly a favour.' },
      outcome: `He comes himself, by cart, in the rain. Rolf sits up, and asks what there is for supper, and then he sees who's standing in the doorway. The Luminary does the other five while he's there. He won't take so much as an egg.` },
    { id: 'cart', label: 'Send a cart for them', hint: 'Six people, flushed and cold, and twelve miles.',
      effects: [{ gold: -20, scale: true }, { commons: 4 }, { unrest: 5, p: 'seat' }],
      outcome: S => (flag(S, 'liora_nursed') || revealed(S) ? `Cook won't have them upstairs. They go in a row by the kitchen range, and she bangs her pans, as she did for your sister. On the twentieth day Rolf says that it's loud. Rhoda goes round and round the table. She can't keep still.`
        : `They're given a cool room, and quiet. That's the rule. On the tenth night Rolf gets up, and goes out past her with his eyes shut. She can keep up with him now. She goes a long way with him, holding his hand.`) },
    { id: 'once', label: 'It was only the once', hint: 'It is what he offered. It is what you knelt for.',
      effects: [{ honor: -3 }, { commons: -4 }, { lords: 4 }, { dread: 2 }],
      outcome: `She nods. She isn't stupid. Could he have hers, then, she asks, if that would be less trouble? She has sat down on the floor to say it, with her legs out in front of her, ready.` },
  ],
});

// ---------------------------------------------------------------------------------------- Lanternford: a day short
decision({
  id: 'lantern_air', kind: 'house', act: [1, 2], title: 'All but a day', scene: 'hall', speaker: 'petitioner', speakerName: 'Rufus Oat, a ploughman',
  when: S => between(S, 2, 23) && calm(S, 'lanternford'),
  text: `A year in Lanternford makes a bondsman free. Rufus Oat ran there from Lord Garrick's land, and he had done all of it but a day, when the wind took his hat. He went out through the gate after it. Garrick's bailiff was sitting there. The city says that he's theirs. Lord Garrick says that a day's a day. Speaker Tarn has sent a brick.`,
  options: [
    { id: 'back', label: 'He goes back to Garrick', hint: 'A day is a day.',
      effects: [{ lords: 7 }, { rel: -8, house: 'lanternford' }, { commons: -4 }],
      advocate: 'chancellor', advice: { chancellor: 'Let one go for a hat, and by harvest they\'ll all have hats.' },
      outcome: `He walks home on a rope, behind the bailiff's horse. He doesn't give any trouble. He's counting out loud. He has started again at one.` },
    { id: 'brick', label: 'Stand him on the brick', hint: 'It is a piece of the city. She has enclosed a certificate.',
      effects: [{ rel: 10, house: 'lanternford' }, { commons: 4 }, { lords: -8 }], hidden: [{ later: 'air_master', in: 5 }],
      outcome: `He stands on it in your hall, from one noon to the next. The kitchen comes up in shifts to keep him awake, with songs. When the clock strikes he can't get down, because his knees have locked. They carry him out on it.` },
    { id: 'buy', label: 'Buy him from Garrick', hint: 'There are six hundred others. They will hear the price.',
      effects: [{ gold: -30, scale: true }, { commons: 4 }, { rel: 3, house: 'lanternford' }], hidden: [{ later: 'air_master', in: 5 }],
      advocate: 'whisperer', advice: { whisperer: 'I\'m told Lord Garrick is short. He\'d sell you the bailiff.' },
      outcome: `Lord Garrick takes thirty gold for him, and says that he has been robbed. On the Monday there are some fifty bondsmen in the road outside your gate. They're standing in a row, holding up their hats, and waiting for a wind.` },
  ],
});
decision({
  id: 'air_master', kind: 'chain', title: 'The same hat', scene: 'council', speaker: 'petitioner', speakerName: 'Rufus Oat, of Lanternford',
  when: S => calm(S, 'lanternford'), cause: 'Rufus Oat was a day short of being free, and you let him have it.',
  text: `Rufus Oat, of Lanternford, has come about some property. He has a rope works now, and a fur collar, and a vote. His apprentice has run away with two years still to do, and has got in among your carters. He has brought the paper, and it's signed, with a cross. "It's the principle," says Rufus Oat. He has the same hat.`,
  options: [
    { id: 'give', label: 'Give him the boy', hint: 'It is signed. A day is a day.',
      effects: [{ rel: 7, house: 'lanternford' }, { lords: 4 }, { commons: -6 }],
      outcome: `They go off down the road with a length of his own rope between them. It's good rope. At the bend the wind gets up, and the two of them each put a hand to their heads.` },
    { id: 'brick', label: (S, c) => (c.k === 'brick' ? 'Send for the brick' : 'Ask after his hat'), hint: 'He will know what you mean.',
      effects: [{ honor: 4 }, { commons: 4 }, { rel: -6, house: 'lanternford' }],
      outcome: `"That was different," says Rufus Oat. He says it again on the stairs, and you can hear him saying it in the yard. He's past Candle Ford before he turns the cart round. He tears up the paper, and asks you for a receipt.` },
    { id: 'pay', label: 'Buy out the two years', hint: 'He will want to weigh the coins.',
      effects: [{ gold: -22, scale: true }, { commons: 3 }, { rel: 4, house: 'lanternford' }],
      outcome: `The boy's name is Rob, and he's twelve. He asks you what he has to do now. You tell him that he can do as he likes. He has never heard of it. "Until when?" says Rob.` },
  ],
});

// ---------------------------------------------------------------------------------------- Lanternford: the vote
const speech = S => S.honor >= 50;
const deeds = S => (S.dread >= 40 || S.honor < 35 ? 0 : S.honor >= 55 || (S.estates && S.estates.commons >= 60) ? 2 : 1);
const vote = (odds, on) => ({ do: 'roll', odds, win: 'vote_carried', lose: 'vote_lost', if: on, why: 'If it is carried, Lanternford is on your side from now on. If it is lost, they stay at home, and there is no harm done.' });
decision({
  id: 'lantern_vote', kind: 'house', act: [2], title: 'One question each', scene: 'village', speaker: 'lanternford',
  when: S => S.t >= 14 && loose(S, 'lanternford') && rel(S, 'lanternford') > -30,
  text: `Lanternford votes tonight on whether to stand with you. Until then you have to sit on a chair in the fish market, and anyone may ask you one question. It's the law. The queue goes round the corner. The small girl at the front has been here since before dawn. She has hers written on her hand. "Would you die for us?" she says.`,
  options: [
    { id: 'speak', label: 'Yes', hint: 'It is what they all say.',
      effects: [vote(0.7, speech), vote(0.45, S => !speech(S)), { lords: -2 }],
      advocate: 'marshal', advice: { marshal: 'Say yes. We all say it. Now and then it\'s true.' },
      outcome: `She nods. The next one's a fishmonger, who asks you the price of a herring. By dusk you've had two hundred, and your voice has gone. The girl is under your chair. She has been there since noon, to hear if it changed.` },
    { id: 'bench', label: 'No', hint: 'They can all hear you.',
      effects: [vote(0.75, S => deeds(S) === 2), vote(0.5, S => deeds(S) === 1), vote(0.25, S => deeds(S) === 0), { honor: 3 }],
      advocate: 'warden', advice: { warden: 'She got up in the dark to ask you that. Tell her the truth.' },
      outcome: `"Oh," she says, and writes it on the other hand. It goes back along the queue from mouth to mouth, and round the corner, and you can hear it going. Then, a long way off, a man laughs, and that comes all the way back.` },
    { id: 'dine', label: 'Pies for the whole queue', hint: 'It isn\'t against the law. They looked.',
      effects: [vote(0.8), { gold: -45, scale: true }, { honor: -5 }],
      advocate: 'chancellor', advice: { chancellor: 'It\'s cheaper than losing. I have put it down as fish.' },
      outcome: `After that they only ask if there's any with mutton. The girl has three. At dusk she's back at the front, pale green, with gravy to the elbow, trying to make out what it says on her hand.` },
  ],
});
decision({
  id: 'vote_carried', kind: 'chain', title: 'He spoke for two hours', scene: 'hall', speaker: 'petitioner', speakerName: 'Roderick Oldacre, who voted against', cause: false,
  text: `It's carried, by one. Lanternford will stand with you. Roderick Oldacre is eighty, and sells string, and he spoke against it for two hours. Now he's in your hall, with his two grandsons. They've got new helmets, with their names in. They're the first on the list. "I told them that you'd get these two killed," he says. "Then it was carried."`,
  options: [
    { id: 'take', label: 'Put them in the line', hint: 'It is what was voted.',
      effects: [{ ally: 'lanternford' }, { rel: 6, house: 'lanternford' }, { commons: -4 }],
      advocate: 'marshal', advice: { marshal: 'They\'re no worse than I was. Only cleaner.' },
      outcome: `He goes along the line with them, seeing to their straps. After that there's a letter from him every month, with the reasons against. They're numbered. You've come to open it before any of the others.` },
    { id: 'home', label: 'Send those two home', hint: 'It wouldn\'t stop at two.',
      effects: [{ pact: 'lanternford' }, { rel: 9, house: 'lanternford' }, { commons: 4 }],
      outcome: `By the end of the week there have been sixty grandfathers at the gate, and you've signed for every one. Lanternford still stands with you. It's standing further back.` },
    { id: 'hear', label: 'Ask to hear the speech', hint: 'All of it. Lord Garrick has a dinner to go to.',
      effects: [{ ally: 'lanternford' }, { honor: 3 }, { lords: -7 }],
      outcome: `There isn't one insult in it. It's only what happens, in order. {marshal} meant to stay for the first part, and is still there at the end. Then the old man asks for water, and puts his grandsons' collars straight, and gives them to you.` },
  ],
});
decision({
  id: 'vote_lost', kind: 'chain', title: 'Lost, by one', scene: 'council', speaker: 'petitioner', speakerName: 'Ottilie Reave, a candle maker', cause: false,
  text: `It's lost, by one. The one is out here in the corridor, crying. Ottilie Reave makes candles, she speaks for the west ward, and she was for you. She put her hand up at the wrong time. She'd thought that they were still on the pigs. They can vote again, says Speaker Tarn, if you object in writing. The minutes would have to say why.`,
  options: [
    { id: 'object', label: 'Object, in writing', hint: 'They print the minutes. People buy them.',
      effects: [{ pact: 'lanternford' }, { honor: -4 }, { rel: 3, house: 'lanternford' }],
      advocate: 'chancellor', advice: { chancellor: 'It\'s one woman\'s blushes against five companies of pike.' },
      outcome: `The second time it's carried by thirty. It's all in the minutes, with the pigs. The boys in her street grunt when she goes by. She has sent you a dozen candles, to say how sorry she is. She has sent the boys some, too.` },
    { id: 'thank', label: 'Thank her for coming out', hint: 'And let it stand.',
      effects: [{ rel: 9, house: 'lanternford' }, { honor: 4 }, { mat: 10, scale: true }],
      outcome: `You tell her about the time that you knighted the wrong man. She laughs, with her nose running. In the autumn a cart comes up from Lanternford, with two thousand good candles, and there isn't a bill. It says on the lid, "For."` },
  ],
});

// ---------------------------------------------------------------------------------------- the Stonekin
decision({
  id: 'stone_answer', kind: 'house', act: [1, 2], title: 'Aye', scene: 'snow', speaker: 'stonekin',
  when: S => between(S, 3, 26) && calm(S, 'stonekin'),
  text: `Elder Dagny is on your step, with a company of axemen behind her. "Aye," she says. That's the answer. {chancellor} has been through the letter books in a nightshirt. Your grandfather wrote to Highdelve once, sixty years ago, the week that Varkald was at the gate. It was one line. "Will you come?" They went in to think. Where should they stand?`,
  options: [
    { id: 'over', label: 'Tell her that it\'s over', hint: 'By about sixty years.',
      effects: [{ rel: 11, house: 'stonekin' }, { honor: 4 }, { lords: -2 }],
      outcome: `Dagny considers that, in the doorway, with the weather coming in round her. "Did he win?" she says. He did, you tell her. "Good," says Dagny. "Then we weren't late." They turn about, all together, and set off home.` },
    { id: 'wall', label: 'Show them the wall', hint: 'You could say that it is quiet today.',
      effects: [{ unit: 'axemen', n: 1 }, { grain: -10, scale: true }, { honor: -4 }],
      advocate: 'marshal', advice: { marshal: 'I\'d not call it lying. There\'s sure to be something along.' },
      outcome: `They take the north side, and stand there, facing out. You mean to explain at supper. By the end of the month you still haven't. "Quiet," says Dagny, whenever you come up. She has begun to think that your grandfather was a nervous man.` },
    { id: 'bridge', label: 'Point them at Varkald', hint: 'It was his grandfather. But that is the same bridge.',
      req: S => (loose(S, 'varkald') || status(S, 'varkald') === 'war' ? null : 'Varkald isn\'t at your gate, or anywhere near it.'),
      effects: [{ power: -1, house: 'varkald' }, { rel: -16, house: 'varkald' }, { rel: 6, house: 'stonekin' }, { commons: 4 }],
      outcome: `They don't hurt anybody. They pick up the tollhouse, with the toll-men in it, and carry it back over the river, and put it down facing the other way. Then they go home. Irontor has written to ask what it did. It means lately.` },
  ],
});
decision({
  id: 'stone_axes', kind: 'house', act: [1, 2, 3], title: 'Weight for weight', scene: 'kitchen', speaker: 'stonekin',
  when: S => between(S, 5, 30) && calm(S, 'stonekin') && S.res.grain >= 30,
  text: `They'll lend you axes, says Elder Dagny, for barley, weight for weight. She has brought the scales. A man gets up on one side, and your barley goes on the other. It has been a hungry year under the mountain. There are new holes in all their belts. But they clank when they walk, and sit down with care. There's granite in their pockets.`,
  options: [
    { id: 'stand', label: 'Weigh them as they stand', hint: 'You could remark on how well they look.',
      effects: [{ grain: -34, scale: true }, { unit: 'axemen', n: 2 }, { rel: 12, house: 'stonekin' }],
      advocate: 'warden', advice: { warden: 'If you say one word about pockets I shall kick you.' },
      outcome: `The first one weighs as much as a bull calf. "Big bones," says Dagny. "Yes," you say. It goes on until dark, and that's all that either of you says. Afterwards there's a pile of stones behind the stable door, as high as your waist.` },
    { id: 'pockets', label: 'Ask about the pockets', hint: 'It is a question of your barley.',
      effects: [{ grain: -16, scale: true }, { unit: 'axemen', n: 2 }, { rel: -16, house: 'stonekin' }],
      advocate: 'chancellor', advice: { chancellor: 'I can see a corner of granite from here.' },
      outcome: `They do it in a row, and lay the stones down by their feet. They won't be hurried. It doesn't come to much, what's left on the scale. The one at the end is about fifteen. Elder Dagny turns out her own.` },
    { id: 'gift', label: 'Give them the barley', hint: 'They have no word for that.',
      effects: [{ grain: -24, scale: true }, { rel: 8, house: 'stonekin' }, { honor: 4 }],
      outcome: `It's back at your gate in three days. "We don't," says the driver. You have it tipped off a bank on their side, by accident. In the spring Dagny writes. They found some barley of yours. They had to eat it, because of the mice.` },
  ],
});

// ---------------------------------------------------------------------------------------- the Drowned Fens
decision({
  id: 'maud_terms', kind: 'house', act: [1, 2], title: 'What friends pay', scene: 'window', speaker: 'fens',
  when: S => between(S, 4, 25) && loose(S, 'fens'),
  text: `Your window was shut when you went to sleep. Cutter Maud is on the end of the bed, with a candle, eating your apple. "I'd never rob a friend," she says. "So let's talk about what being friends costs." It's two barrels of brandy at midwinter. It's no patrols on her birthday, and you have to come to it. She wants to be a Dame.`,
  options: [
    { id: 'shake', label: 'Arise, Dame Maud', hint: 'There are ladies who have waited years for that.',
      effects: [{ pact: 'fens' }, { gold: -18, scale: true }, { lords: -7 }],
      advocate: 'whisperer', advice: { whisperer: 'She walked past six of your guards. I\'d want that on our side.' },
      outcome: `"Dame Maud," she says, and tries it again, lower. She goes out by the window, from habit. A week later a barge ties up at your water gate, with a present. It's a bed. It has a coat of arms on it. It's still warm.` },
    { id: 'enemies', label: 'And what do enemies pay?', hint: 'You only want to compare.',
      effects: [{ rel: -6, house: 'fens' }, { gold: -10, scale: true }, { lords: 5 }],
      outcome: `She's hurt. "Enemies don't pay anything," says Maud. "That's how you can tell." After she has gone you light a candle and go round the room. She has taken one of everything that you had two of.` },
    { id: 'party', label: 'Only the birthday', hint: 'It is in a boat. It is in October.',
      effects: [{ rel: 10, house: 'fens' }, { lords: -4 }, { commons: 3 }],
      outcome: `You're put next to Black Jory, who weeps when he drinks. There's a file in the cake. That's traditional. At midnight Maud makes a speech. They've had crowned heads come before, she says, but it was always with troops. Then she can't go on.` },
  ],
});
decision({
  id: 'maud_wreck', kind: 'house', act: [1, 2], title: 'The cargo can talk', scene: 'harbour', speaker: 'fens',
  when: S => between(S, 6, 27) && calm(S, 'fens') && calm(S, 'merrow'),
  text: `A Merrow ship is on Cutter Maud's mud, and what's on her mud is hers. Only this cargo can talk. It's fifty people, on their way to the salt pans, to work off what they owe the bank. Lady Ysolde wants them back. She has sent the list, with the values. You're to judge. "I've nicked all sorts," says Maud. "Never had one thank me."`,
  options: [
    { id: 'bank', label: 'They\'re the bank\'s', hint: 'They signed. So did your father.', agenda: 'merrow',
      effects: [{ rel: 10, house: 'merrow' }, { debt: -45 }, { honor: -7 }, { commons: -5 }],
      advice: { chancellor: 'I don\'t like it either. But if their paper\'s worthless, then so is ours.' },
      outcome: S => `They go back up the plank in the order of the list, and Mister ${clerk(S)} ticks them. He's got one over. It was born on the mud, on the Tuesday. He thinks about that. Then he puts it in at the bottom, under interest.` },
    { id: 'mud', label: 'Mud is mud', hint: 'It has been the law for as long as there was mud.',
      effects: [{ rel: 9, house: 'fens' }, { rel: -12, house: 'merrow' }, { commons: 4 }],
      advocate: 'marshal', advice: { marshal: 'I\'ve met that salt. Two winters, most of them last.' },
      outcome: `She puts them off on the first dry land, wishes them luck, and keeps the chains, which are good iron. A dozen won't get out of the boat. They ask her what you have to do to join. "Nothing, love," says Maud. "That's the trouble."` },
    { id: 'buy', label: 'Buy the whole list', hint: 'It has all been added up for you.',
      effects: [{ gold: -80, scale: true }, { commons: 9 }, { rel: 3, house: 'merrow' }],
      advocate: 'chancellor', advice: { chancellor: 'It\'s less than I\'d feared. I wish that it were more.' },
      outcome: `A cooper is seven gold, on the list, and a grandmother is two. They're at your gate by the Friday. An old woman at the front has her sleeves rolled up already. She wants to be told where one goes to start paying you back.` },
  ],
});

// ---------------------------------------------------------------------------------------- whoever it is this time
// Six cards that any of several houses may bring. faces: { [house]: { title, text, when?, by? (a petitioner, not the leader), a: { [option]: { label, hint, outcome, line?, effects? } } } }.
// ctx.h is settled when the card arrives. The same house never brings the same card twice in a reign (flag <id>_<house>).
const say = (x, S, c) => (typeof x === 'function' ? x(S, c) : x);
function voices(def, fit, faces) {
  const all = Object.keys(faces), face = c => faces[c && faces[c.h] ? c.h : all[0]];
  const ok = (S, h) => fit(S, h) && (!faces[h].when || faces[h].when(S));
  const free = S => all.filter(h => !flag(S, def.id + '_' + h) && ok(S, h));
  const { bounds, more, options, ...rest } = def;
  const part = (id, k) => (S, c) => say(face(c).a[id][k], S, c) || '';
  decision(Object.assign({
    kind: 'house', act: [1, 2], once: false, cooldown: 10,
    when: (S, c) => between(S, bounds[0], bounds[1]) && (c && faces[c.h] ? ok(S, c.h) : free(S).length > 0),
    setup: S => { const l = free(S), h = l[((S.seed || 0) + S.t * 7) % (l.length || 1)]; return h ? Object.assign({ h }, more ? more(S, h) : {}) : null; },
    title: (S, c) => say(face(c).title, S, c), text: (S, c) => say(face(c).text, S, c), speaker: (S, c) => (face(c).by ? 'petitioner' : faces[(c || {}).h] ? c.h : all[0]),
    speakerName: all.some(h => faces[h].by) ? (S, c) => face(c).by : undefined,
    options: options.map(o => {
      const lines = all.some(h => faces[h].a[o.id].line);
      return Object.assign({}, o, {
        label: part(o.id, 'label'), hint: part(o.id, 'hint'), outcome: part(o.id, 'outcome'),
        effects: (o.effects || []).concat(...all.map(h => (faces[h].a[o.id].effects || []).map(e => Object.assign({}, e, { if: (S, c) => c.h === h && (!e.if || e.if(S, c)) })))),
        hidden: all.map(h => ({ flag: def.id + '_' + h, if: (S, c) => c.h === h })).concat(o.hidden || []), more: false,
      }, lines && o.advocate ? { advice: { [o.advocate]: part(o.id, 'line') } } : {});
    }),
  }, rest));
}

// ---------------------------------------------------------------------------------------- an insult
const mild = l => l.map(e => Object.assign({ if: (S, c) => c.h !== 'varkald' }, e)); // (Irontor's isn't: it brings effects of its own)
voices({
  id: 'house_insult', bounds: [3, 27], scene: 'hall',
  options: [
    { id: 'laugh', effects: mild([{ commons: 4 }, { lords: -4 }, { rel: 5, house: 'ctx' }]) },
    { id: 'back', effects: mild([{ commons: 3 }, { honor: -3 }, { rel: -3, house: 'ctx' }]), advocate: 'whisperer' },
    { id: 'hard', effects: mild([{ lords: 6 }, { dread: 3 }, { rel: -8, house: 'ctx' }]), advocate: 'marshal' },
  ],
}, (S, h) => loose(S, h) && rel(S, h) < 30, {
  varkald: {
    title: 'They needed a ruler', when: baron,
    text: `Every summer the lads of Irontor chase your grandfather over the bridge. It's a game. One of them has to be him, in a straw crown, and the rest have dung. This year they wanted it done properly, so they took your ploughman, off the road. Old Reuben is seventy-one. He has come home with a medal. The Baron writes that he was marvellous.`,
    a: {
      laugh: { label: 'Ask Reuben what he\'d like', hint: 'He hasn\'t sat down yet.', effects: [{ commons: 5 }, { lords: -4 }, { rel: 2, house: 'ctx' }],
        outcome: `Did he do it right? He had only seen you the once, from a field, so he'd tried to go the way that you might. He fell down in the middle. "You wouldn't have," says Reuben. You help him to get the medal off.` },
      back: { label: 'Go and run it yourself', hint: 'They will have kept some of the dung.', line: 'Walk. I\'d pay to see their faces, if you walked.', effects: [{ commons: 8 }, { lords: -7 }, { rel: 5, house: 'ctx' }],
        outcome: `All Irontor is out. You put on the straw crown, and you walk. It's a long bridge. Two hundred lads stand there with their hands full, and can't think how to begin. At the far end the Baron is holding out a towel.` },
      hard: { label: 'Make their herald run it', hint: 'He is sixty. He only brought the letter.', line: 'They\'ve had their game. Let\'s have ours.', effects: [{ dread: 7 }, { honor: -5 }, { lords: 5 }, { rel: -9, house: 'ctx' }],
        outcome: `He gives his chain to your porter to mind. The first time he falls, your lads all laugh. But their hands are full, and he has to get across, so they go on throwing, and he goes on getting up. It's quiet by then.` },
    } },
  dravane: {
    title: 'Who helped?',
    text: `Queen Seraphine has sent back your last letter. She has corrected it. It's done kindly, in red, with a note in the margin at each place where you lost your way. There are twenty-six. At the bottom she has put, "Much better. Who helped?" It was read out at dinner in Drakespire, says the herald. He thinks that it was well received.`,
    a: {
      laugh: { label: 'Write it out again', hint: 'Without the twenty-six.',
        outcome: `It comes back inside the month with one word at the bottom. The word is "Good." You're ashamed of how much you like it. {chancellor} comes in and finds you holding it up to the window, to see if there's any more on the back.` },
      back: { label: 'Correct one of hers', hint: 'It may mean sitting up. She doesn\'t make mistakes.', line: 'I\'ve kept all her letters. There\'s a comma in the third one.',
        outcome: `You're up until three. There is a comma. You send it to her with a ring round it, and there's no answer. Then you hear that her old governess has been fetched back from the coast, at eighty, to be asked about it.` },
      hard: { label: 'Have the herald say sorry', hint: 'He only brought it.', line: 'Make him do it on his knees. She\'ll hear.',
        outcome: `He does it beautifully. He has done it in six courts since the spring, he says, getting up again. There's a longer one, with a sob in it, if you should want that.` },
    } },
  lanternford: {
    title: 'Six weeks, and more benches',
    text: `They're doing a play about you in Lanternford. It's a comedy. It's in its sixth week, and they've had to bring in more benches. You're done by a fat man called Oswald Reed, who falls over the throne. Speaker Tarn writes that she's mortified, and that it's a free city, and that she has only been twice. She encloses a ticket.`,
    a: {
      laugh: { label: 'Use the ticket', hint: 'It is in the second row. He will see you.',
        outcome: `He does see you. He forgets to fall over. He does the rest of it quietly, and by the end he's a person whom you would follow anywhere, and there isn't a cough. They take it off that week. It had stopped being funny.` },
      back: { label: 'Put on one about them', hint: 'It would have committees in it.', line: 'I know a man who can do Alderman Fisk. He can do the walk.',
        outcome: `It's called "The Quorum", and it lasts for five hours. The whole council of Lanternford comes up to see it. They don't laugh once. They take notes. On the way out Speaker Tarn tells you that she has never seen a meeting so well run.` },
      hard: { label: 'Have it stopped', hint: 'They would have to vote on it.', line: 'They\'ll be doing it in the barracks next, with the falling over.',
        outcome: `It's stopped, by three votes. Then there's a new one, about a ruler who can't take a joke. Oswald Reed doesn't fall over in it. He sits on a chair for an hour, being offended. They're coming in from Goldstrand for it.` },
    } },
  fens: {
    when: S => owns(S, 'harrowdale'),
    title: 'It draws well',
    text: `Cutter Maud has got your flag, the big one, off the gatehouse. She has cut it down for a sail. She has been up and down past Harrowdale with it since Sunday, close in. It draws well, she sends to say. There's only one thing wrong with it. All the villages keep turning out on the bank to cheer, and bringing her eggs.`,
    a: {
      laugh: { label: 'Let her keep it', hint: 'And the eggs.',
        outcome: `It gets worse, she says. She has had to open a fair, and settle a quarrel about a hedge. On Thursday they brought her a leper. She hands you back the flag herself. "I don't know how you stand it," says Maud.` },
      back: { label: 'Go and take hers', hint: 'It is flying behind her house.', line: 'Six men and a flat boat. I\'m told that she sleeps like a sack.',
        outcome: `They go in by night, and come home with a huge black thing, in triumph, and it goes up on your gatehouse with a trumpet. By noon word has come from the Fens. That isn't her flag. It was only out to dry.` },
      hard: { label: 'Fire on the boat', hint: 'It is your own flag. They are cheering it.', line: 'It\'s a thief in a boat. The paint on it\'s neither here nor there.',
        outcome: `The first bolt goes through the middle of it. All along the bank they stop cheering. They had thought that it was you out there. Maud stands up and bows to you, and goes home down the river. She has never had the hole mended.` },
    } },
});

// ---------------------------------------------------------------------------------------- a man at the postern
voices({
  id: 'house_defector', bounds: [5, 27], scene: 'wall',
  options: [
    { id: 'keep', effects: [{ rel: -8, house: 'ctx' }], advocate: 'warden' },
    { id: 'back', effects: [{ rel: 8, house: 'ctx' }, { honor: -3 }], advocate: 'chancellor' },
    { id: 'use', effects: [{ honor: -2 }], advocate: 'whisperer' },
  ],
}, calm, {
  varkald: {
    title: 'He charged for the wheels', when: baron, by: 'Sergeant Orrick, of the Baron\'s bridges',
    text: `Sergeant Orrick has been on the Baron's bridges for twenty years. Last week a woman came over with a coffin on a cart. He charged her for the wheels. She counted it out, and thanked him. Now he's at your postern with the toll bar on his shoulder. He isn't sure why. "I'd like to hold a door," he says. "Have you got one?"`,
    a: {
      keep: { label: 'Give him a door', hint: 'He is holding this one for you now.', line: 'I\'ve a draughty one at the shrine. He can start tonight.', effects: [{ commons: 5 }],
        outcome: `He's on the almshouse door. He has it open before people have knocked. He can hear them, he says, out in the road, making up their minds. In the evenings they have to come and tell him that it's allowed to be shut.` },
      back: { label: 'Send him back', hint: 'With the bar. It belongs to the Baron.', line: 'If we take in one toll-man, we shall have to feed the lot.', effects: [{ lords: 2 }],
        outcome: `The Baron forgives him, at the top of his voice, and puts him on the same bridge. Coffins go over free there now. It's just that whenever there's one on the road, the sergeant has gone to see about his dinner.` },
      use: { label: 'Send him back, to listen', hint: 'He has an honest face.', line: 'Twenty years on that road. One would only have to ask him the time.', effects: [{ rel: 4, house: 'ctx' }, { gold: 12, scale: true }],
        outcome: `He's the worst spy that you've ever had. He comes to the wall once a month, and tells you what the Baron is planning, and then what he has told the Baron about you. It's only fair, says Sergeant Orrick.` },
    } },
  merrow: {
    title: 'He can\'t stop', by: 'Rowley Orr, a clerk',
    text: `Rowley Orr was a clerk at the Merrow Bank for eighteen years. He has walked here in his indoor coat. He knows what everybody owes, and he can't stop. He says it in his sleep, he tells you, and now he can't see a face without the figure. He knows yours. Is there any work here where nothing has to be added up?`,
    a: {
      keep: { label: 'Send him to the gardener', hint: 'It\'s beans. How could it hurt?', line: 'He wants earth under his nails. Look at them. They\'re like paper.', effects: [{ grain: 8 }, { commons: 2 }],
        outcome: `He's happy. You find him between the rows in the evenings, with his lips moving, touching each plant on the head. There are eleven hundred and six. One has been owing since May. He's giving it until Friday.` },
      back: { label: 'Send him home', hint: 'He could be at his desk by the end of the week.', line: 'He\'s a walking bank vault. I would sooner that he walked home.', effects: [{ debt: -30 }],
        outcome: `Lady Ysolde is grateful, and says so, in a figure. He's at his old desk, she writes, and seems much better. They've turned it to the wall.` },
      use: { label: 'Ask him what they owe', hint: 'Lord Garrick. Lord Farrant. All of them.', line: 'He\'d feel so much lighter if he told someone.', effects: [{ lords: -5 }, { dread: 6 }, { gold: 25, scale: true }],
        outcome: `It takes him a night and a morning, without notes, and then he puts his head down on your table and sleeps. At dinner you pass Lord Garrick the salt, and tell him not to worry about the thirtieth. He can't get the lid off.` },
    } },
  dravane: {
    title: 'It takes six days', by: 'Colonel Rusk, of the Black Host',
    text: `Colonel Rusk drew up the plan for taking your keep. He did it for Queen Seraphine, and it's the best thing that he has ever done. It takes six days. She had it bound. He has been carrying it about in his head since the spring, and now he's at your postern, in the rain, without a horse. "It uses the almshouse," says Colonel Rusk.`,
    a: {
      keep: { label: 'Show him the walls', hint: 'He knows them. He has never seen them.', line: 'The almshouse. Get that man indoors, and lock it after him.', effects: [{ fort: 1, p: 'seat' }, { gold: -20, scale: true }, { lords: -2 }],
        outcome: `He goes round with a lump of chalk, and puts a cross at each place where something would have happened. The masons come along behind. The last is the almshouse. They ask him in, out of the wet. He stands there and shakes his head.` },
      back: { label: 'Send him back to her', hint: 'She will know by now that he has gone.', line: 'If she wants him, she\'ll come for him. In six days, I gather.',
        outcome: `"Thank you," writes the Queen. "He had been looking tired." There's a postscript. "It's five days now. He was so unhappy about those people that he has found a way to do without them."` },
      use: { label: 'Have him draw hers', hint: 'Drakespire. He was born under it.', line: 'If he can do that to us, he can do it to her.', effects: [{ dread: 4 }, { rel: -5, house: 'ctx' }, { lords: 3 }],
        outcome: `It takes him a month. It's even better than yours. He brings it in to you in both hands, and you see how he looks, and he sees how you do. In the morning there's a grate full of ash, and he's gone.` },
    } },
  sarn: {
    title: 'To see what would happen', by: 'Keeper Rosalind, of Dawnspire',
    text: `Keeper Rosalind is seventeen. The Luminary healed her when she was five, and every morning since then, at first bell, she has said thank you. She has never been late for it. One day last month she left it out, to see what would happen. "Nothing did," says Rosalind. She has been walking ever since. She can't get over it.`,
    a: {
      keep: { label: 'Find her a bed', hint: 'A long way from the bell.', line: 'Twelve years without a lie-in. No wonder that she ran.', effects: [{ commons: 4 }, { keepers: -2 }],
        outcome: `She sleeps until noon for a week. Then Cook comes down one morning, before it's light, and hears a voice in the scullery. It's Rosalind, saying thank you to a cabbage. It feels different, she says. It wasn't expecting it.` },
      back: { label: 'Send her home', hint: 'He will be so worried.', line: 'She\'s a child, and she\'s his. I can\'t see what we would call it.', effects: [{ keepers: 3 }],
        outcome: `The Luminary comes out to the gate himself. He isn't hurt, he tells her. He has kept them for her, all the mornings that she has missed. There are thirty-three. They do them together that night, on the stone, one after another.` },
      use: { label: 'Ask what he says there', hint: 'She used to copy out his letters.', line: 'She has good handwriting, and I\'m told that he dictates.', effects: [{ keepers: -2 }, { rel: -3, house: 'ctx' }, { fort: 1, p: 'seat' }],
        outcome: `Never a hard word, says Rosalind. He's only sorry for you. There's a list of the towns that he's sorry for, with the worst at the top. It's what the Lantern Host goes by. You used to be twelfth. Now you're second.` },
    } },
});

// ---------------------------------------------------------------------------------------- an army at the border
voices({
  id: 'house_passage', bounds: [6, 26], scene: 'field',
  options: [
    { id: 'let', effects: [{ rel: 9, house: 'ctx' }], advocate: 'chancellor' },
    { id: 'no', effects: [{ rel: -9, house: 'ctx' }], advocate: 'marshal' },
    { id: 'odd', effects: [], advocate: 'whisperer' },
  ],
}, (S, h) => calm(S, h) && owns(S, 'harrowdale'), {
  varkald: {
    title: 'A surprise for Lady Ysolde', when: S => baron(S) && !!status(S, 'merrow'),
    text: `The Boar's Host is at your border, with cloth round its drums. Baron Ulric only wants to walk through Harrowdale, by night, to give Lady Ysolde a surprise. He hasn't told a soul, he says, in a voice that carries for a mile. Behind him six hundred big men have their fingers to their lips. One of them is holding a cow's mouth shut.`,
    a: {
      let: { label: 'Let them tiptoe', hint: 'She will ask which way they came.', line: 'We could be asleep. People do sleep, at night.', effects: [{ rel: -7, house: 'merrow' }, { unrest: 5, p: 'harrowdale' }],
        outcome: `They knock down two barns. Not a word is spoken. They get right through to the far border, in the dark, on the tips of their toes, and there one of them sneezes. "BLESS YOU," says the Baron. In Merrow all the windows light up.` },
      no: { label: 'Not through my barley', hint: 'He has been practising the walk.', line: 'One foot on that barley, Baron, and you can surprise me.', effects: [{ lords: 5 }],
        outcome: `It was only an idea, says the Baron. He goes home by the road, with the cloth off the drums. He has written to Lady Ysolde, so that it shouldn't be wasted, to tell her that he would have got her.` },
      odd: { label: 'Charge him a toll', hint: 'By the head, and something for the cow.', line: 'I\'m told that nobody has ever tried it on him.', effects: [{ gold: 40, scale: true }, { rel: -3, house: 'merrow' }, { commons: 2 }],
        outcome: `He goes purple. Then he gets down, and walks all the way round your table, and touches the box. He pays, to the penny. "So that's what it feels like," says Baron Ulric. He'd like the receipt made out to his grandfather.` },
    } },
  dravane: {
    title: 'A hundred and twelve gates',
    text: `Two thousand of the Black Host would like to walk across Harrowdale. They'd be no trouble, writes Queen Seraphine. They would bring their own water. They'd shut every gate behind them, and so that they shan't miss any, she has enclosed a list. You have a hundred and twelve. {chancellor} had always thought that it was a hundred and ten.`,
    a: {
      let: { label: 'Let them walk', hint: 'They will be so careful.', line: 'They\'ve offered to shut the gates. Our own people don\'t.', effects: [{ lords: -4 }, { unrest: 5, p: 'harrowdale' }],
        outcome: `They're through in a day and a night, in step, and don't break a twig. There's a gate at Reedwick that had hung crooked for years. It has been put right. People come out to see it, and go in again, and bolt the door.` },
      no: { label: 'They can go round', hint: 'It is sixty miles.', line: 'You don\'t lend your hall to a man who\'s brought his own drawing of it.', effects: [{ lords: 5 }],
        outcome: `They go round. At every crossroads along your border there's one man standing, in black, facing in, until the last of them has gone by. "Of course," writes the Queen. "I only asked."` },
      odd: { label: 'A penny for each gate', hint: 'She will pay it. That is the interesting part.', line: 'Take the penny. Then ask to keep the list.', effects: [{ rel: 3, house: 'ctx' }, { fort: 1, p: 'harrowdale' }, { lords: -3 }],
        outcome: `A hundred and twelve pennies come, in a purse, and the list, with a tick by each. {marshal} has men out for a week with it. They find another one behind a hayrick. They can't find the last. She has paid for it.` },
    } },
  sarn: {
    title: 'How many is a few?', when: S => !revealed(S) && owns(S, 'lastlight'),
    text: `There's an old shrine up at Lastlight, with no roof and no fire in it, and the Luminary can't sleep for thinking of it. The Lantern Host asks leave to cross your land, and light it. That's three thousand people, with a candle each. They'd be no time, writes their castellan. And then a few of them would stay, so that it didn't go out.`,
    a: {
      let: { label: 'Let them light it', hint: 'You could ask how many a few is.', line: 'They\'ll buy bread both ways. A few will buy it all year.', effects: [{ keepers: 8 }, { lords: -5 }],
        outcome: `It burns beautifully. You can see it from the north road, and carters take their hats off to it. There are two hundred of them still up there, to look after it. They've begun on a wall. It's to keep out the wind.` },
      no: { label: 'They can wait there', hint: 'They are good at that.', line: 'I don\'t like a host that says "a few". Which few?', effects: [{ lords: 4 }, { keepers: -5 }],
        outcome: `So they wait. They sit down along your border, all three thousand of them, with their candles, and for six nights they don't do anything. Whole villages are taken out to see it. On the seventh night it rains.` },
      odd: { label: 'One man, with one candle', hint: 'Your sergeant would walk with him.', line: 'If it\'s only the light they want, one ought to be enough.', effects: [{ keepers: 4 }, { commons: 4 }, { lords: -2 }],
        outcome: `They send the youngest. He walks right through your country with his hand round it, and people come to their doors. On the last hill a gust has it. He's crying too hard to see your sergeant light it again, from his pipe.` },
    } },
  lanternford: {
    title: 'The motion to ask a farmer',
    text: `The City Bands of Lanternford are in your barley. They set out for a war. They've been walking for a fortnight, with a vote at every crossroads. Their captain is Alderman Fisk. He wants leave to cross your land, so as to get home. He also wants to be told whose land it is. The motion to ask a farmer was lost, by two.`,
    a: {
      let: { label: 'Lend them a boy', hint: 'With a flag, so that they can follow him.', line: 'Any boy will do. I could spare a clerk, but he\'d get lost.', effects: [{ commons: -2 }],
        outcome: `They form up behind him, and go off down the road in fine order. He should be back by Sunday. At the end of the month there's a letter. They've been making him an Alderman, and he wants to know if he's allowed.` },
      no: { label: 'Out of my barley', hint: 'Back the way that they came. Whichever it was.', line: 'They\'ve pikes. I don\'t say they\'d find us with them.', effects: [{ gold: 28, scale: true }, { grain: -6 }],
        outcome: `There's a debate about which way that is. At dusk it's still going on, so your farmers bring out pies, at threepence. By morning there are two parties, and a third in the ditch. {chancellor} calls it the best week that Harrowdale has ever had.` },
      odd: { label: 'Find them something to do', hint: 'They have two hundred pikes, and nothing on.', line: 'They only want to be asked. Put it to them as a motion.', effects: [{ mat: 16, scale: true }, { unrest: -8, p: 'harrowdale' }, { grain: -8, scale: true }],
        outcome: `It goes through on a show of hands. They mend a bridge, and dig a pond, and settle who owns the wood at Reedwick, which has been going on since your grandfather. Then it emerges, under other matters, that they'd been going home.` },
    } },
});

// ---------------------------------------------------------------------------------------- a stronger house, being kind
const big = (S, h) => loose(S, h) && ((S.houses[h] || {}).power || 0) >= (h === 'varkald' || h === 'merrow' ? 5 : 8);
voices({
  id: 'house_kneel', bounds: [7, 27], scene: 'council',
  options: [
    { id: 'no', effects: [{ rel: -5, house: 'ctx' }, { lords: 5 }], advocate: 'marshal' },
    { id: 'soft', effects: [{ rel: 11, house: 'ctx' }, { lords: -6 }], advocate: 'chancellor' },
    { id: 'turn', effects: [], advocate: 'whisperer' },
  ],
}, big, {
  varkald: {
    title: 'It\'s the weight', when: baron,
    text: `Baron Ulric has been telling you for an hour how tired you look. It's the weight, he says. He has more neck. You'd keep the house, and the horses, and the cook, except on Sundays. He'd only take the crown off you, and he'd see to the roof. He has brought a cushion to carry it home on. It has a dent in it already.`,
    a: {
      no: { label: 'Not today, Baron', hint: 'He will only come back with a bigger cushion.', line: 'Tell him yours is screwed on.',
        outcome: `"Well, I've said it," says the Baron. He isn't put out. He leaves you the cushion, for when you need it. It's a good one, with tassels. The cat has had her kittens in the dent.` },
      soft: { label: 'Let him try it on', hint: 'In the window, where you can see the town.', line: 'Let him have it for an hour. I\'ll bring him the post.',
        outcome: `He stands at the window in it. What's that smoke, he asks, and you tell him, and what it'll cost. And that queue? And that? After a quarter of an hour he hands it back. "No wonder," says Baron Ulric. He pats your arm.` },
      turn: { label: 'Suggest that he kneels', hint: 'You have the cushion.', line: 'He tells people everything on the way home. Give him something to tell.', effects: [{ rel: -6, house: 'ctx' }, { lords: 5 }],
        outcome: `He has never heard anything so funny. He tells it to the guard, and the ostler, and a man with a cow. By the bridge he has told it seven times. Then he turns his horse about, and sits there, counting your towers.` },
    } },
  merrow: {
    title: 'Mostly blue', when: S => owed(S) > 0,
    text: `Lady Ysolde has sent you a map of your own town. It's beautiful work. Every house that the bank holds paper on has been done in blue. There's blue down both sides of Tanners' Row, and the bakery, and the bridge, and where Cook's sister lives. The keep is still white. It would look so much better finished, she writes. One only has to sign.`,
    a: {
      no: { label: 'Hang it in the hall', hint: 'People could come and find their own house.', line: 'Let them see whose beds they\'re sleeping in. They\'ll not care for it.', effects: [{ commons: 4 }, { unrest: 5, p: 'seat' }],
        outcome: `They come in all week. There isn't any shouting. They find their door, and put a thumb on it, and stand. On Sunday a stone goes through a window at the bank, in the market, and then another one. By dark there aren't any windows.` },
      soft: { label: 'Ask what the white costs', hint: 'You only want to know.', line: 'I should like to hear our price. Purely so as to be insulted.',
        outcome: `"Ask me in the spring," she writes. "It has been coming down." She has put in a second map, from the year that you were crowned. You hold the one over the other, up against the light. {chancellor} sits down on the stairs.` },
      turn: { label: 'Buy back one street', hint: 'Tanners\' Row. It is the cheapest.', line: 'She\'s bound to sell, to anyone with the coin. It\'s in her own rules.', effects: [{ gold: -40, scale: true }, { commons: 8 }, { rel: 3, house: 'ctx' }],
        outcome: `You take the deeds round, door by door. Old Mother Ridd can't read hers, so she smells it. That night a wet rag gets at the map. By morning Tanners' Row is white, and so is the rest, as high as a child can reach.` },
    } },
  dravane: {
    title: 'The seat by the stove',
    text: `"You might be happier," writes Queen Seraphine. "I have been into it. You'd have a seat in my council, the one by the stove. You need never again decide about a drain. When it went wrong they would hate me instead, and I'm used to that. There's a garden. I'm told that one sleeps." She has enclosed the form of words. It's one line long.`,
    a: {
      no: { label: 'No, thank you', hint: 'It is a good stove. You have heard about it.', line: 'It\'s one line. So\'s the one on a tombstone.',
        outcome: `"Thank you," she writes. "I had to ask, and I'd have done it properly. But if you had said yes, I shouldn't have had anybody to write to."` },
      soft: { label: 'Ask about the garden', hint: 'It is only a question. It will be taken as one.', line: 'It costs nothing to ask what grows there. It might buy us a year.',
        outcome: `There's a drawing, a fortnight later. She has done it herself, to scale. There are pears along the south wall, and a bench, that gets the sun from noon. There are two people on the bench. Neither of them has got a crown on.` },
      turn: { label: 'Offer her one here', hint: 'There is a place by Cook\'s oven.', line: 'I don\'t believe that anybody has ever offered her a chair.', effects: [{ rel: 5, house: 'ctx' }, { lords: -3 }],
        outcome: `The herald won't write it down. He'll try to remember it, he says. You hear that he told her at dinner, with his eyes shut. She put down her fork, and asked him what sort of oven.` },
    } },
  sarn: {
    title: 'In three days, an answer', when: S => !revealed(S),
    text: `"Do you never want to put it down?" says the Luminary. He's really asking. You'd still be the {ruler}. You'd have the chair, and the music. Only, whenever there was something hard to decide, you'd send it to him, and in three days there'd be an answer, and it would be right. "You could sleep," he says. He sees your window, in his prayers.`,
    a: {
      no: { label: 'I\'d miss it', hint: 'That is nearly true.', line: 'We\'ve got one ruler. I\'d not know how to salute a letter.', effects: [{ keepers: -3 }],
        outcome: `He blesses you, and the chair, and then the footstool. He writes down the date. He'll ask you again in the spring, he says. He'll ask every spring, for as long as it's hurting.` },
      soft: { label: 'Send him one, to try', hint: 'Only a small one.', line: 'Give him the Reedwick ducks. I\'d pay to be rid of the Reedwick ducks.', effects: [{ commons: 4 }, { keepers: 5 }],
        outcome: `You send him the Reedwick ducks, which have been to court six times. In three days there's an answer. It's one page long, and both sides weep, and embrace. It's right, too. You've been over it and over it. You lie there until dawn.` },
      turn: { label: 'Ask who decides for him', hint: 'He may never have been asked.', line: 'One wonders who he sends his to.', effects: [{ rel: -5, house: 'ctx' }, { honor: 4 }, { keepers: -3 }],
        outcome: `"The fire does," he says, at once. You ask him how it tells him. He begins to explain, with one hand up, and stops. He goes home a day early. He's sitting in front of it, his chaplain writes, and nobody's to cough.` },
    } },
});

// ---------------------------------------------------------------------------------------- a present, with something in it
voices({
  id: 'house_gift', bounds: [3, 27], scene: 'window',
  options: [{ id: 'act', advocate: 'warden' }, { id: 'tell', advocate: 'whisperer' }, { id: 'keep', advocate: 'chancellor' }],
}, (S, h) => calm(S, h) && rel(S, h) > -35, {
  varkald: {
    title: 'Second hand', when: baron,
    text: `Baron Ulric has sent you back your grandfather's helmet. His own grandfather knocked it off him, at Harrow bridge, in single combat. There's a song about it, with thirty verses. You ought to have it, he says, now that you're friends. He has wept on it. Your armourer finds a slip of paper in the lining. "One helmet, second hand. Sold to O. Varkald. Sixpence."`,
    a: {
      act: { label: 'Send him the paper', hint: 'Only to him, under a plain seal.', line: 'He\'s a grown man. Let him have it quietly.', effects: [{ honor: 4 }, { rel: 6, house: 'ctx' }, { lords: -3 }],
        outcome: `For three weeks there's nothing from Irontor, and no singing either, the carters say. Then the Baron comes by himself, in a plain cloak, and asks to hold it. He turns it over. "He must have wanted one so much," says Ulric.` },
      tell: { label: 'Read it out at Irontor', hint: 'After the song would be the time.', line: 'Wait for the last verse. They all stand up for it.', effects: [{ dread: 5 }, { lords: 7 }, { rel: -20, house: 'ctx' }],
        outcome: `You read it slowly, for the ones behind. You can hear the ox dripping. The Baron gets up. You've never seen him not enjoying himself. "Bring my guest a horse," he says. All the way home there are men on the hills.` },
      keep: { label: 'Put it back', hint: 'And write, and thank him for it.', line: 'I should put that back exactly where he found it.', effects: [{ rel: 13, house: 'ctx' }, { lords: -5 }],
        outcome: `The Baron sings it to you himself at midwinter, all thirty verses, with an arm round your neck. Your grandfather is as brave as a lion in it. Then he loses. At the end the whole hall drinks to you, for taking it so well.` },
    } },
  dravane: {
    title: 'Under the lining',
    text: `Queen Seraphine has sent a saddle, black, stitched with silver. Your groom has found some paper sewn in under the lining. "To who cuts this. I am Ralf Oakes of Candle Ford. The Dravanes took me at the hay when I was twelve. I'm the Queen's saddler now. Is my mother living. Don't tell the Queen please. She would only send me home."`,
    a: {
      act: { label: 'Take it to his mother', hint: 'If there is one.', line: 'Never mind the Queen. There\'s an old woman at Candle Ford.', effects: [{ commons: 6 }, { gold: -8 }, { lords: -2 }],
        outcome: `She's living. She can't see to read it, so you do. She has got the saddle across her knees, and she's going round the stitching with her thumb, all the way round, and back. "He pulls it too tight," she says.` },
      tell: { label: 'Tell the Queen', hint: 'He has asked you not to.', line: 'She\'ll find out. Better that she hears it from the one she gave it to.', effects: [{ honor: 3 }, { rel: 6, house: 'ctx' }, { commons: -3 }],
        outcome: `She hadn't known. She sends him home the same day, with two horses and a pension. He's thirty-six. He stands in the lane at Candle Ford with the reins in his hand. They've never had any call for a saddler there.` },
      keep: { label: 'Sew it up again', hint: 'You could do the stitches yourself.', line: 'He has a trade, and a good wage. I should leave him to it.', effects: [{ rel: 5, house: 'ctx' }, { lords: 4 }, { honor: -4 }],
        outcome: `You do it by candlelight, badly. In the spring the saddle goes back to Drakespire to be seen to. It comes home with your stitches taken out, and his put in. You have the groom feel along it. There's nothing there.` },
    } },
  hollin: {
    title: 'She had eight',
    text: `Thane Rowan has sent you a cloak. It weighs nothing, and rain runs off it. There's a mouse in the hood, on a nest. The man who brought it goes grey. She must have got in at Stagholt, he says, eighty miles back. He gets down on his knees, and counts. She had eight. There are seven here. The Thane will ask him about that.`,
    a: {
      act: { label: 'Look for the other one', hint: 'It is a long cloak, and a long cart.', line: 'Bring candles. Mind where you put your feet, all of you.', effects: [{ rel: 9, house: 'ctx' }, { commons: 3 }, { lords: -5 }],
        outcome: `It takes until midnight. There are thirty people on their hands and knees in the stable yard, and Lord Denholm, who only came about his rents. It's Lord Denholm who finds it. He won't give it to anyone else to carry in.` },
      tell: { label: 'Send it all back', hint: 'At a walk, with the hood kept level.', line: 'It isn\'t about the mouse. One is being looked over.', effects: [{ rel: 13, house: 'ctx' }, { gold: -14, scale: true }],
        outcome: `It goes the whole eighty miles on a cushion, at the pace of a funeral. The Thane has come out along the road to meet it. "Seven," he says. Then he puts his hand on the horse's neck, and thanks it for going slowly.` },
      keep: { label: 'Send for the cat', hint: 'It is an excellent cloak.', line: 'I have grain in this house. I can\'t take the mouse\'s side.', effects: [{ rel: -12, house: 'ctx' }, { grain: 8 }, { lords: 4 }],
        outcome: `It's a wonderful cloak. You wear it all that winter, and you're never wet. When the man from Hollin comes again, about some timber, he talks to you for an hour with his eyes on the hood.` },
    } },
  lanternford: {
    title: 'In the hem',
    text: `Lanternford has sent you a flag. It's as big as a barn door, with your arms on it in silk, and it was unrolled at dinner, to applause. Afterwards you go up close. There's something in the hem, in red thread, in the smallest stitches that you have ever seen. "Sixty women, a penny a day, one room, no window. Hang it high."`,
    a: {
      act: { label: 'Hang it high, then', hint: 'Turn the hem outward.', line: 'They asked. Get a ladder.', effects: [{ commons: 7 }, { rel: -7, house: 'ctx' }],
        outcome: `The envoy from Lanternford is long-sighted, and proud of it. He reads it off to the whole table, loudly, to the end, before he hears what it says. By midsummer that room has a window. You've been sent the bill for it.` },
      tell: { label: 'Write to Speaker Tarn', hint: 'She will want to do something about it.', line: 'She won\'t know. One should never assume that they know.', effects: [{ rel: 5, house: 'ctx' }, { honor: 3 }, { commons: -2 }],
        outcome: `She's appalled. She has a committee sitting on it by the same night. They report in the autumn, in two volumes, handsomely stitched and bound. It has sixty names in the back, for the binding.` },
      keep: { label: 'Order a hundred more', hint: 'They cost next to nothing. Pilgrims will pay double for one.', line: 'It\'s a remarkable price. I had wondered how they did it.', effects: [{ gold: 40, scale: true }, { rel: 5, house: 'ctx' }, { honor: -6 }, { commons: -3 }],
        outcome: `They're beautiful, and they sell for twice the money. You go along the hems. It isn't the same thing in the red thread, this time. It's your name, and under that, what you paid.` },
    } },
});

// ---------------------------------------------------------------------------------------- a neighbour is being eaten
const enemy = (S, h) => (((S.houses || {})[h] || {}).wars || []).filter(x => HOUSE[x] && status(S, x))[0] || null;
const foe = (c, one, many) => { const f = HOUSE[(c || {}).foe] || HOUSE.dravane, n = f.name; return n.charAt(0).toUpperCase() + n.slice(1) + ' ' + (isMany(f.id) ? many : one); };
const angers = n => Object.keys(HOUSE).map(x => ({ rel: n, house: x, if: (S, c) => c.foe === x }));
voices({
  id: 'house_plea', act: [1, 2, 3], bounds: [4, 30], scene: 'burning', weight: 4, more: (S, h) => ({ foe: enemy(S, h) }),
  options: [
    { id: 'men', effects: [{ manpower: -2 }, { rel: 18, house: 'ctx' }, { lords: 3 }].concat(angers(-12)), advocate: 'marshal' },
    { id: 'goods', effects: [{ rel: 9, house: 'ctx' }], advocate: 'warden' },
    { id: 'watch', effects: [{ rel: -9, house: 'ctx' }].concat(angers(5)), advocate: 'chancellor' },
  ],
}, (S, h) => calm(S, h) && !!enemy(S, h), {
  varkald: {
    title: 'He is only passing', when: baron,
    text: (S, c) => `"It's not that I'm losing," says Baron Ulric. "It's that they're winning so much." He has come by the back stairs, with his arm in a sling. ` + foe(c, 'has', 'have') + ` had three of his villages since the spring. He isn't asking, he says. He's only mentioning it, since he was passing. He has been here for an hour, and he hasn't sung.`,
    a: {
      men: { label: 'Lend him some spears', hint: 'They would have to go over his bridge.', line: 'He\'s a thief, but he\'s our thief. Think who we\'d have there instead.',
        outcome: `He counts them over the bridge. When the last man's across he opens his mouth, to say what that comes to. He shuts it again. He stands there and holds on to the rail while your spears go by him, into his country, for nothing.` },
      goods: { label: 'Send him a goose', hint: 'With thirty wagons of grain behind it.', line: 'He\'ll have been feeding his whole army on proverbs.', effects: [{ grain: -16, scale: true }],
        outcome: `The grain is gone in a week. The goose is alive, he writes. He couldn't do it. It goes about with him, and the men salute it. When this is all over he means to send it back to you, with a medal.` },
      watch: { label: 'Take a chair outside', hint: 'You can see a long way east from the wall.', line: 'There are two of them who want our road. By winter there may be one.', effects: [{ gold: 26, scale: true }, { honor: -4 }],
        outcome: `"I'd have done the same," says the Baron. He means it kindly. At night you can see the fires from the wall, all along his side of the hills. If the wind's right, you can hear him. He's singing again. You don't know this one.` },
    } },
  hollin: {
    title: 'How long you will be',
    text: (S, c) => `Thane Rowan's letter is on bark. "They have come into the wood with axes. We are fewer." That's all there is. ` + foe(c, 'has', 'have') + ` eight hundred men in there. The boy who brought it is about ten. He's been told not to ask you for anything. He was told that you'd want to think. He only needs to know, please, how long that is.`,
    a: {
      men: { label: 'You\'ve finished thinking', hint: 'Your men have never fought in a wood.', line: 'I\'d follow that boy myself, if he\'d wait for my knees.',
        outcome: `By the second day in there they've given up talking. They never see a battle. They see a lot of men, running, the other way. When they come home they stand in your yard with their heads back. There's so much sky, they say.` },
      goods: { label: 'Send arrows', hint: 'As many as he can show a cart to.', line: 'Fill a cart. And fill the boy, while you\'re about it.', effects: [{ mat: -18, scale: true }],
        outcome: `Six thousand go in. In the spring there's a cart at your gate, with two thousand of them on it, cleaned, in bundles. They weren't needed, says the bark. Some of them have been given better feathers.` },
      watch: { label: 'It will be some time', hint: 'He has the whole way to go back.', line: 'It\'s their wood, and it\'s eighty miles off. We have a wall to pay for.', effects: [{ honor: -5 }, { grain: 8, scale: true }],
        outcome: `"All right," says the boy. He has some water, and does up his belt. It's open country to the south, and from the window you can see him for an hour. He runs all of it.` },
    } },
  lanternford: {
    title: 'Under the table',
    text: (S, c) => `"Motion to surrender," writes Speaker Tarn. "Lost. Motion to win. Carried, with no plan attached." ` + foe(c, 'has', 'have') + ` the tannery and the west gate, and the council is meeting underneath its table. She'd like to borrow an army. If it isn't convenient, she would like it minuted that she asked. The page is gritty. It's plaster.`,
    a: {
      men: { label: 'Lend her an army', hint: 'She will want a receipt for each of them.', line: 'Bakers, holding a gate. I\'d be ashamed to miss it.',
        outcome: `They get in at night, by the river. Every man is given a ticket for a bed, and one for the wall. {marshal} has never been at a better run siege. When it's over there's a vote on whether it was won. It's close.` },
      goods: { label: 'Send bread, and bandages', hint: 'Under fishing nets, in the dark.', line: 'I can have two boats loaded by dark. Don\'t ask what I promised the baker.', effects: [{ grain: -14, scale: true }],
        outcome: `You get a receipt for every loaf. There's a letter as well, from a master baker. It isn't how he'd have done it, he writes, but his girls ate it. He has put in a proper recipe. It's for afterwards.` },
      watch: { label: 'Minute that she asked', hint: 'It will be kept. They keep everything.', line: 'I can\'t find an army under "sundries". I\'ve looked.', effects: [{ honor: -4 }, { gold: 24, scale: true }],
        outcome: `It's minuted. From then on, whenever you write to Lanternford, about cheese, or a road, a clerk stands up first and reads out that minute. Then he reads out your letter. Then they go on to the next thing.` },
    } },
  fens: {
    title: 'By the front door',
    text: (S, c) => `There's a village on your river this morning, in boats, tied up in a row, with its washing out. Cutter Maud has come up to the keep by the front door. She'd never seen it before. ` + foe(c, 'has', 'have') + ` been burning the reeds. She puts six spoons on the table. "I'm not asking, love," says Maud. "That's all of yours that I could find."`,
    a: {
      men: { label: 'Send men back with them', hint: 'It would be at night, and in the water.', line: 'They know every inch of it. We\'d only have to do as we\'re told. For once.',
        outcome: `Your men lie in the mud until dawn beside hers. Then the enemy comes down the bank, in good order, following the marker posts. Maud has moved the marker posts. "It's just like any other night," she says. "Only there's more of us."` },
      goods: { label: 'Let them stay there', hint: 'Lock up what you are fond of.', line: 'There are babies in those boats. Leave the spoons where she put them.', effects: [{ grain: -14, scale: true }, { commons: -3 }],
        outcome: `They're there until the reeds have grown. Things go missing in the town, and other things turn up. The water gate has squeaked for as long as you can remember. One night it's oiled. When they go they take the gate.` },
      watch: { label: 'They can\'t stay here', hint: 'You will want to count the boats out.', line: 'Every lock in Cinderfell is new since Tuesday. That tells you something.', effects: [{ honor: -5 }, { lords: 5 }],
        outcome: `"No," says Maud. "Well." She leaves you the spoons. They go down past the town after dark, with the lanterns out, so as not to be a nuisance. You don't hear an oar. In the morning you have everything counted. They haven't taken a thing.` },
    } },
});

// ---------------------------------------------------------------------------------------- the last night
wall({ who: 'Osgar Varkald', when: S => !!flag(S, 'osgar_stays'), text: 'Osgar Varkald has been under the gate bridge since noon, with a candle. It\'ll hold, he says. He has jumped on it.' });
wall({ who: 'Lord Orme', when: S => ['fine', 'wife'].indexOf(chose(S, 'orme_green')) >= 0, text: 'Lord Orme has come out of the wood, with leaves in his beard. He\'s asking who cut the timber for this wall.' });
wall({ who: 'Rufus Oat', when: S => chose(S, 'lantern_air') === 'brick', text: 'Rufus Oat has brought his brick. He has found a place for it on the wall, and he is standing on it.' });
wall({ who: 'Rufus Oat, counting', when: S => chose(S, 'lantern_air') === 'back', text: 'Lord Garrick\'s ploughman is up here, counting under his breath. He has got to three hundred and something. Don\'t speak to him.' });
wall({ who: 'Rhoda Rook', when: S => chose(S, 'one_farm') === 'once', text: 'Rhoda Rook is taking the water round. She walks the whole length of the wall, and back, and never speaks to you.' });
wall({ who: 'Ottilie Reave', when: S => chose(S, 'vote_lost') === 'thank', text: 'Ottilie Reave has come up from Lanternford. They asked who\'d take the north side. She put her hand up. She checked first.' });
