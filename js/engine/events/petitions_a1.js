// Court petitions, first pack: invented names begin with A, B or C.
// The cards down to the line of dashes are the models for every other petition: no two at the same temperature, a price on every
// answer, people who want something, and a consequence that is not the one you would have guessed.
import { decision, wall } from '../events.js';
import { chose, emberSpent, flag, home, owns, revealed, winter } from '../data/storylib.js';

const has = (S, p) => owns(S, p);

// ---------------------------------------------------------------------------------------- the rope
decision({
  id: 'rope_broke', kind: 'petition', act: [1, 2], title: 'A perfectly good rope', scene: 'village', speaker: 'petitioner', speakerName: 'Colm Arkle, hanged',
  when: S => S.t >= 1,
  text: `The rope broke. Colm Arkle came down on his own two feet in front of six hundred people, and the place went mad. The law says hang him again. The crowd says that the fire has spoken. The hangman says that it was a perfectly good rope. Arkle says could you please decide, because his legs have gone.`,
  options: [
    { id: 'again', label: 'Hang him again', hint: 'He cut a carter\'s throat for a horse.',
      effects: [{ lords: 6 }, { dread: 5 }, { commons: -7 }],
      advocate: 'marshal', advice: { marshal: 'The law doesn\'t say how many ropes.' },
      outcome: `The new rope is as thick as your wrist. His legs still won't do the steps, so the hangman carries him up them, like a bride. The people who were cheering for him stand there with their mouths open, and nothing comes out.` },
    { id: 'free', label: 'The fire has spoken', hint: 'The carter\'s wife is here too.',
      effects: [{ commons: 7 }, { keepers: 3 }, { lords: -5 }], hidden: [{ later: 'rope_charm', in: 5 }],
      advocate: 'warden', advice: { warden: 'I was listening, and it never said a word. But look at their faces.' },
      outcome: `They carry him round the square on a door, singing. The carter's wife follows them the whole way, shouting out what he did, and the song is louder. By dark there are pieces of that rope for sale. There is about a mile of it.` },
    { id: 'levy', label: 'Give him a spear', hint: 'Men like to stand next to luck.',
      effects: [{ manpower: 2 }, { commons: 3 }, { honor: -3 }], hidden: [{ later: 'rope_luck', in: 5 }],
      outcome: `The company draws lots for the bunk next to his. They touch his neck before drill. It has been explained to them that he cut a man's throat for a horse. "Yes," they say, "but it broke."` },
  ],
});
decision({
  id: 'rope_charm', kind: 'chain', small: true, title: 'A piece of the rope', scene: 'crypt', speaker: 'petitioner', speakerName: 'Bart, seventeen',
  text: `Another carter, and another horse. They caught this one the same night. He's seventeen, his name is Bart, and he is as calm as a cow. "It'll break," he says. He shows you why. He has a piece of Colm Arkle's rope round his neck, on a string. He paid a penny for it.`,
  options: [
    { id: 'hang', label: 'Let him find out', hint: 'The whole square will come to see.',
      effects: [{ dread: 5 }, { lords: 4 }, { commons: -5 }],
      outcome: `He goes up the steps two at a time, and waves to a girl. You're watching his face, so you see the moment when he isn't sure. The hangman sees it too. In the morning he asks if he could be a baker.` },
    { id: 'arkle', label: 'Make Arkle tell him', hint: 'Out loud, in the square, where he sells it.',
      effects: [{ honor: 4 }, { keepers: -4 }, { commons: -2 }],
      outcome: `"It was old rope," says Arkle. You make him say it again, louder. "It was a bad bit of old rope, that's all." Bart takes the string off. He gets twenty years in the quarry. For the first two he can't sleep without a light.` },
    { id: 'keep', label: 'Lock him up, say nothing', hint: 'He\'ll go on thinking that it works.',
      effects: [{ commons: 3 }, { lords: -5 }],
      outcome: `He tells every new man in the cells about it, and lets them touch the string. "Three winters," he says, "and they've never dared." The second carter had a wife as well. She has moved in with the first one. It saves on candles.` },
  ],
});
decision({
  id: 'rope_luck', kind: 'chain', small: true, title: 'Arkle\'s company', scene: 'field', speaker: 'marshal',
  text: `Colm Arkle's company is the only one that hasn't lost a man. Every captain you have has asked for him, and two of them have offered money. Arkle has asked for something as well. He wants it in writing that he didn't do it. The carter's wife has walked to Cinderfell to hear you read it out.`,
  options: [
    { id: 'sign', label: 'Write that he didn\'t', hint: 'He did. All three of you know it.',
      effects: [{ manpower: 3 }, { honor: -6 }],
      outcome: `You read it out in the yard, and the company cheers. She asks to have it read again, more slowly. Then she walks over and touches his neck, for luck, like the rest of them, and it takes three men to get her off.` },
    { id: 'read', label: 'Read out what he did', hint: 'His whole company will be listening.',
      effects: [{ honor: 6 }, { manpower: -2 }],
      advocate: 'whisperer', advice: { whisperer: 'He tells it differently every time. I\'m told the horse gets bigger.' },
      outcome: `You read the whole of it: the road, the horse, the carter's name, which was Alban. She nods at each thing. Arkle's company goes on standing next to him, because those are the orders. They've stopped touching his neck.` },
    { id: 'round', label: 'Lend him to everyone', hint: 'A month with each company. No papers.',
      effects: [{ lords: 4 }, { honor: -2 }],
      outcome: `He does a month here and a month there. At Lastlight a slate comes off the roof and kills the man beside him, on the way to dinner. By that evening they had never liked the look of him.` },
  ],
});

// ---------------------------------------------------------------------------------------- the man who buys taxes
decision({
  id: 'tax_farmer', kind: 'petition', act: [1, 2], title: 'Next year, today', scene: 'council', speaker: 'petitioner', speakerName: 'Crispin Bale, a man of business',
  when: S => S.t >= 2 && has(S, 'harrowdale'), setup: () => ({ p: 'harrowdale' }),
  text: `Crispin Bale wants to buy next year's tax from you. He has the money outside, on a cart. He'll get it back himself, kitchen by kitchen, with a bit over for his trouble, and you need never hear another word about it. He has brought a large man in with him. "That's Basil," he says. "Basil does the kitchens."`,
  options: [
    { id: 'sell', label: 'Sell him the year', hint: 'Gold now. Basil later.', agenda: 'merrow',
      effects: [{ gold: 110, scale: true }, { commons: -5 }], hidden: [{ later: 'tax_pots', in: 2 }],
      advice: { chancellor: 'A year\'s money in one afternoon. I could have the books shut by supper.' },
      outcome: `It takes six men to get the chest up the stairs. Bale asks for a receipt, and for a list of who has children.` },
    { id: 'part', label: 'Sell him {p} only', hint: 'One valley. They will know whose idea it was.',
      effects: [{ gold: 45, scale: true }, { unrest: 12, p: 'ctx' }], hidden: [{ later: 'tax_pots', in: 2 }],
      outcome: `Bale is a little disappointed. Basil is delighted. He is from {p}, it turns out. He knows where everybody lives.` },
    { id: 'no', label: 'Show them both out', hint: 'The cart goes with them.',
      effects: [{ commons: 4 }, { lords: -3 }],
      advocate: 'chancellor', advice: { chancellor: 'A man who buys a tax has already thought of a bigger one.' },
      outcome: `Basil stops in the doorway and has a look at the hinges. Lovely hinges, he says. He's only saying.` },
  ],
});
decision({
  id: 'tax_pots', kind: 'chain', small: true, title: 'Three hundred pots', scene: 'kitchen', speaker: 'petitioner', speakerName: 'Clemence, with a ladle',
  text: S => `When a family can't pay, Basil takes the cooking pot. Only the pot. They can keep the food, he says, he isn't a thief. He has three hundred of them in a barn, with labels on. Clemence's street in {p} has one left between all of them. She gets it at two in the morning. ` + (winter(S) ? `She has walked here through the snow with the ladle.` : `She has brought the ladle, so that you'll believe her.`),
  options: [
    { id: 'back', label: 'Buy the contract back', hint: 'With a bit over for his trouble.',
      effects: [{ gold: -130, scale: true, if: (S, c) => c.k !== 'part' }, { gold: -60, scale: true, if: (S, c) => c.k === 'part' }, { commons: 8 }],
      outcome: `Basil takes the pots round again himself, on the cart. He doesn't need the labels, he remembers every one. At some of the houses he comes in and sits down, and tells them how nice it is to see them cooking.` },
    { id: 'barn', label: 'Forget to guard the barn', hint: 'Barns get robbed. It is a great shame.',
      effects: [{ commons: 5 }, { honor: -4 }, { lords: -3 }],
      outcome: `In the morning the barn is empty. So is Basil's house, down to the door handles. He stands in your hall, nearly in tears, and wants to know what sort of people would do a thing like that.` },
    { id: 'let', label: 'A bargain is a bargain', hint: 'It is only until the spring.',
      effects: [{ honor: 4 }, { commons: -8 }, { unrest: 6, p: 'ctx' }],
      advocate: 'chancellor', advice: { chancellor: 'Break one contract and nobody will ever again bring us a cart.' },
      outcome: `Bale sends you a present, to say thank you: a good copper pot, hardly used. There's a name scratched on the bottom. Cook puts it on the top shelf, where she can't see it, and then moves it to the shed.` },
  ],
});

// ---------------------------------------------------------------------------------------- the penny
decision({
  id: 'whose_face', kind: 'petition', act: [1, 2], title: 'Three pennies', scene: 'council', speaker: 'petitioner', speakerName: 'The master of the mint',
  when: S => S.t >= 1 && S.t <= 16,
  text: `The mint has sent up three pennies for you to choose from. The first has your father on it, looking severe. The second has you. It's a fair likeness, for a man who has only heard you described. The third has a sheaf of barley. "People like barley," says the master. "No one ever threw barley down a well."`,
  options: [
    { id: 'father', label: 'Your father', hint: 'They knew where they were with him.',
      effects: [{ lords: 4 }, { keepers: 2 }, { commons: -3 }],
      outcome: `He goes into every pocket in the realm, frowning. In the inns they put him down on his face before they order.` },
    { id: 'you', label: 'You', hint: 'In every pocket, and most of the gutters.',
      effects: [{ lords: 3 }, { dread: 3 }, { commons: -2 }],
      outcome: `You try one out on a pie. The pieman looks at the penny, and at you, and at the penny. Then he lets you have the pie for nothing. He seems to feel that you've suffered enough.` },
    { id: 'barley', label: 'The barley', hint: 'A lord is going to ask whose barley.',
      effects: [{ commons: 5 }, { lords: -4 }],
      outcome: `They're calling them loaves inside a week. "Six loaves, and I'm robbing myself." Lord Farrant sends his rents back. How is he supposed to tell whose they are?` },
  ],
});
decision({
  id: 'penny_kept', kind: 'petition', act: [2, 3], title: 'A shortage of pennies', scene: 'village', speaker: 'petitioner', speakerName: 'The master of the mint', weight: 4,
  when: S => chose(S, 'whose_face') === 'father' && revealed(S) && !!(flag(S, 'told_realm') || flag(S, 'told_late')),
  text: `The mint strikes a thousand pennies a week. They go out, and they don't come back. You've had the shops asked, and the bank, and then you had a constable knock on some doors. Your father is on the mantelpiece, in house after house, propped up, facing the room. "They're keeping him," says the master. He sounds embarrassed.`,
  options: [
    { id: 'more', label: 'Strike all they want', hint: 'It costs more than a penny to make one.',
      effects: [{ gold: -30, scale: true }, { commons: 7 }],
      outcome: `He had twelve years of being hated by every one of them, and he never said a word about it. Now he's on the shelf between the clock and the jug, frowning, and the children say good night to him.` },
    { id: 'lamp', label: 'The lamp, on the back', hint: 'So that they know what else he did.',
      effects: [{ gold: -12, scale: true }, { commons: 4 }, { keepers: -3 }],
      outcome: `The master asks you what it is. It's a window, you tell him, with a lamp in it. He puts it in. By the end of the month there is a lamp in a window in Tallow Row, and then there are two.` },
    { id: 'call', label: 'Call them all in', hint: 'A penny on a shelf buys nothing.',
      effects: [{ gold: 40, scale: true }, { commons: -7 }],
      advocate: 'chancellor', advice: { chancellor: 'Forty sacks of coin, asleep on shelves. I can\'t pay a mason in sentiment.' },
      outcome: `They hand him over at the door. A woman in Reedwick asks for a receipt, and the constable writes her one, and that's on the shelf now.` },
  ],
});

// ---------------------------------------------------------------------------------------- the painter
decision({
  id: 'honest_portrait', kind: 'petition', act: [1, 2], title: 'What\'s there', scene: 'hall', speaker: 'petitioner', speakerName: 'Caspar Crane, a painter',
  when: S => S.t >= 4 && S.t <= 24,
  text: S => `Caspar Crane has finished your portrait. He pulls the sheet off, and then he studies the floor. ` + (S.dread >= 40 ? `You've come into a room, in the picture, and everybody in it has just stopped talking.`
    : S.estates.commons >= 65 ? `You're listening to someone, in the picture. You hadn't known that you did that with your mouth.`
      : emberSpent(S) >= 8 ? `You look marvellous. Behind your shoulder, very small, he has put in an old woman sitting down.`
        : `It's you, all right. You look about fifteen, as if there had just been a noise downstairs.`) + ` "I only do what's there," says Caspar. "People do ask me not to."`,
  options: [
    { id: 'hang', label: 'Hang it in the hall', hint: 'Facing the door. They will all compare.',
      effects: [{ honor: 4 }, { commons: 3 }, { lords: -4 }], hidden: [{ later: 'second_sitting', in: 11 }],
      outcome: `People stop in front of it on their way in, and then they look at you, to check. An old man from Candle Ford tells it the whole of his trouble by mistake, and goes away satisfied.` },
    { id: 'kinder', label: 'Pay him to be kinder', hint: 'He keeps a different brush for that.',
      effects: [{ gold: -18, scale: true }, { lords: 4 }, { honor: -2 }],
      outcome: `He gives you a firmer chin, and a horse. You don't own a horse like that. Everybody who sees it says the same thing, which is, what a good horse.` },
    { id: 'away', label: S => (home(S) ? 'Give it to Liora' : 'Put it in the attic'), hint: S => (home(S) ? 'She wanted something to throw things at.' : 'Next to your father\'s.'),
      effects: [{ commons: 2, if: home }, { honor: -1, if: S => !home(S) }], hidden: [{ inc: 'bond', if: home }],
      outcome: S => (home(S) ? `She puts it up in the almshouse, at the end of the long table. The old men say good morning to it. One of them has asked if there's anything that can be done about the ears.` : `They've had to stand the two of you face to face, to save room.`) },
  ],
});
decision({
  id: 'second_sitting', kind: 'chain', small: true, title: 'The second sitting', scene: 'hall', speaker: 'petitioner', speakerName: 'Caspar Crane, a painter',
  text: S => `Caspar Crane asked to do you again, so you sat for him. He has stood the new picture next to the old one. It hasn't been three years. ` + (revealed(S) ? `He has painted you with your hands pulled up inside your sleeves. "You kept on doing that," he says, "every time they opened the stove."`
    : S.dread >= 40 ? `The other people have gone from the room. There's only you now, and a good deal of wall.`
      : `You are looking straight out of it, this time. He had to keep stopping, says Caspar. He kept thinking that you were about to ask him something.`),
  options: [
    { id: 'both', label: 'Hang them side by side', hint: 'People will ask what happened.',
      effects: [{ honor: 4 }, { lords: -2 }],
      outcome: `Children like to stand between them and do the faces, first one and then the other. A small girl has worked out that you can get from the first to the second by biting the inside of your cheek.` },
    { id: 'new', label: 'Take the old one down', hint: 'There was never a time you looked like that.',
      effects: [{ lords: 3 }, { dread: 2 }],
      outcome: `You carry it up to the attic yourself, and lean it against your father's. They'd have got on, those two, if they could have met at the same age.` },
  ],
});

// ---------------------------------------------------------------------------------------- the child
decision({
  id: 'childs_letter', kind: 'petition', act: [1, 2], title: 'To the crown', scene: 'window', speaker: 'petitioner', speakerName: 'Cissy, aged seven',
  when: S => S.t >= 2 && has(S, 'lastlight'), setup: () => ({ p: 'lastlight' }),
  text: `This came down from {p} in the bag with the tithe. The letters are an inch high. "To the crown. Are you allowed to be sad. My dad says you arent because of the job. If you are not allowed I can do it for you on Sundays I am not busy. From Cissy."`,
  options: [
    { id: 'accept', label: 'Accept, with thanks', hint: 'It is a good offer.',
      effects: [{ commons: 3 }, { honor: 3 }, { lords: -3 }], hidden: [{ later: 'cissys_sundays', in: 5 }],
      outcome: `You send her a commission, on parchment, with the small seal: to be sad for the crown, on Sundays, until further notice. Her father walks down from {p} to find out if you're making fun of her. You tell him no.` },
    { id: 'yes', label: 'Write: "Yes, I am"', hint: 'All of {p} will have read it by supper.',
      effects: [{ commons: 6 }, { dread: -4 }, { lords: -4 }],
      outcome: `The first three are too long. The one that you send says, "Yes, I am allowed. I do it in the evenings." The captain at {p} reads it out to the watch. Then he goes and stands outside.` },
    { id: 'coat', label: 'Send her a coat', hint: 'It is easier to send a coat.',
      effects: [{ gold: -6 }, { commons: 2 }],
      outcome: `It's a good coat, with room to grow. There's a letter back, in the same large hand. "Thank you for the coat. You did not say."` },
  ],
});
decision({
  id: 'cissys_sundays', kind: 'chain', small: true, title: 'Is it helping', scene: 'window', speaker: 'petitioner', speakerName: 'Cissy, nearly nine',
  text: `"To the crown. I have done all the Sundays. I did an extra one when the dog died but that was mine so I have not counted it. Is it helping. My friend Ada wants to do Wednesdays. I said I would have to ask you because it is a proper job. From Cissy."`,
  options: [
    { id: 'ada', label: 'Appoint Ada', hint: 'You seem to have started something.',
      effects: [{ commons: 4 }, { gold: -5 }],
      advocate: 'chancellor', advice: { chancellor: 'I shall need to know which column they go in.' },
      outcome: `You now employ two people to be sad for you, by royal appointment, and there have been other applications. A widower at the almshouse has asked if there is anything on a Friday.` },
    { id: 'helping', label: 'Tell her that it is', hint: 'Only if you can write it with a straight face.',
      effects: [{ honor: 3 }],
      outcome: `It takes three goes, because the first two are jokes. Then you write it, and look at it, and it turns out to be so.` },
    { id: 'release', label: 'Give her the Sundays back', hint: 'She is nearly nine.',
      effects: [{ dread: 2 }, { commons: 1 }],
      outcome: `Her answer comes by return. She doesn't mind stopping, she says. But has someone been found?` },
  ],
});

// ---------------------------------------------------------------------------------------- the street
decision({
  id: 'all_held_knife', kind: 'petition', act: [1, 2], title: 'Who held the knife', scene: 'village', speaker: 'marshal',
  when: S => S.t >= 3 && has(S, 'harrowdale'), setup: () => ({ p: 'harrowdale' }),
  text: `The tax man is dead, in the middle of a street in {p}, at noon, and sixty people saw it. {marshal} has been asking them who held the knife. "I did," said the smith. "I did," said the smith's wife. It has taken all day. The last one was eighty-one and had to be lifted on to the box. "I did," he said. "Twice."`,
  options: [
    { id: 'tenth', label: 'Hang one in ten', hint: 'They can choose which.',
      effects: [{ dread: 10 }, { lords: 7 }, { commons: -13 }], hidden: [{ later: 'knife_ploughs', in: 3 }],
      advocate: 'marshal', advice: { marshal: 'I don\'t like it. But if sixty can do it, so can six thousand.' },
      outcome: `They do it with straws, in the chapel. It takes less time than you'd have thought. The smith draws a long one. He swaps it.` },
    { id: 'ask', label: 'Ask what he had done', hint: 'You may be sorry that you asked.',
      effects: [{ commons: 7 }, { honor: 3 }, { lords: -7 }], hidden: [{ later: 'knife_stone', in: 4 }],
      advocate: 'whisperer', advice: { whisperer: 'He had a new gate, I\'m told. On that wage.' },
      outcome: `They walk you round. In every house there's a clean square on the wall or the floor, where something used to stand. The last house you're shown is his. It's all there. He had kept the cradle.` },
    { id: 'fine', label: 'Fine the whole street', hint: 'Sixty guilty. Sixty fines.',
      effects: [{ gold: 40, scale: true }, { lords: 2 }, { commons: -5 }], hidden: [{ later: 'knife_stone', in: 4 }],
      advocate: 'chancellor', advice: { chancellor: 'They have confessed. One ought to take people at their word.' },
      outcome: `They pay in sixty separate bags, in a queue. {chancellor} asks the smith what he should put it down to. "Knife," says the smith. "Share of."` },
  ],
});
decision({
  id: 'knife_ploughs', kind: 'chain', small: true, title: 'Six ploughs', scene: 'hall', speaker: 'none',
  text: `There are six ploughs standing in your courtyard. They were there when it got light, in a row, cleaned and oiled. They belonged to the six that you hanged. The families have gone over the stream into Hollin country with what they could carry. They left word at the gate. They had only borrowed the ploughs, it said, since the land was yours.`,
  options: [
    { id: 'after', label: 'Send the ploughs after them', hint: 'Six carts, over a border, with your badge on.',
      effects: [{ gold: -20, scale: true }, { honor: 5 }, { rel: 5, house: 'hollin' }],
      outcome: `The carts come back a week later with the ploughs still on them. But somebody has taken the badge off one, and it isn't until the spring that you hear of a child over there who wears it.` },
    { id: 'give', label: 'Give the farms to others', hint: 'Good land. It won\'t plough itself.',
      effects: [{ grain: 14, scale: true }, { commons: -5 }, { lords: 4 }],
      outcome: `Six new families come up from the south and get the harvest in. In the inn they're called the Straws. One of them asks what it means, and the whole room gets up and goes home.` },
    { id: 'stay', label: 'Leave them where they are', hint: 'You\'ll have to walk round them.',
      effects: [{ dread: 3 }, { honor: 2 }, { lords: -3 }],
      outcome: `By midsummer there are wagtails nesting in the third one. Ambassadors ask about them. You tell them, and you can see them changing what they had been going to say.` },
  ],
});
decision({
  id: 'knife_stone', kind: 'chain', small: true, title: 'Room at the bottom', scene: 'village', speaker: 'petitioner', speakerName: 'The new tax man',
  text: `The street in {p} has put up a stone where the tax man fell. It has the date on it, and all sixty names, and under them, in capitals, WE DID IT. People come from other valleys to see. The new tax man has to walk past it every quarter day with his bag. He says that he doesn't sleep.`,
  options: [
    { id: 'leave', label: 'Let it stand', hint: 'He might take it as advice.',
      effects: [{ commons: 5 }, { lords: -5 }],
      outcome: `He becomes the most honest tax man in the North. He knocks, and wipes his feet, and gives change. One day they ask him in, and he drinks a whole cup of tea with his back to the wall.` },
    { id: 'down', label: 'Take it down', hint: 'It will need a guard while you do it.',
      effects: [{ lords: 5 }, { dread: 4 }, { commons: -6 }],
      advocate: 'marshal', advice: { marshal: 'You can\'t have that written on a rock, with the punctuation and everything.' },
      outcome: `It's broken up for the road. For the rest of that year, wherever you go in {p}, the cart rattles over a name.` },
    { id: 'add', label: 'Add your own name', hint: 'You did send him.',
      effects: [{ honor: 6 }, { commons: 4 }, { lords: -9 }],
      outcome: `There's a bit of room at the bottom. The mason asks if you're sure, and how you spell it. When he has done it the smith comes out and has a look. "Sixty-one," he says, and goes back in to his dinner.` },
  ],
});

wall({ who: 'Cissy', when: S => chose(S, 'childs_letter') === 'accept', text: 'Cissy has come in from Lastlight with her father. It isn\'t Sunday, she says, but she has done one anyway.' });
wall({ who: 'Arkle', when: S => chose(S, 'rope_broke') === 'levy' && chose(S, 'rope_luck') !== 'read', text: 'Colm Arkle has an arm\'s length of wall to himself. The men on both sides have asked to be moved.' });
wall({ who: 'the smith', when: S => chose(S, 'knife_stone') === 'add', text: 'The smith from Harrowdale has brought the whole street. "Sixty," he says, and waits, until you say it.' });
wall({ who: 'the smith gone', when: S => chose(S, 'all_held_knife') === 'tenth', text: 'There is nobody here from the smith\'s street. There is a gap where they would have stood, six men wide.' });
wall({ who: 'Basil', when: S => chose(S, 'tax_pots') === 'let', text: 'Basil is holding the postern. He is very good. He has found out where everybody lives.' });
wall({ who: 'Caspar', when: S => !!chose(S, 'honest_portrait') && chose(S, 'honest_portrait') !== 'kinder', text: 'Caspar Crane is going along the wall with a stick of charcoal. He is doing the faces, in case.' });
// ---------------------------------------------------------------------------------------- the other petitions of this pack
