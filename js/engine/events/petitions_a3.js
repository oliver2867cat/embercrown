// Court petitions, third pack: invented names begin with A, B or C.
import { decision, wall } from '../events.js';
import { chose, flag, owns, status, winter } from '../data/storylib.js';
import { standsIn } from '../data/houses.js';

const harrow = S => owns(S, 'harrowdale');
const inHarrow = () => ({ p: 'harrowdale' });

// ---------------------------------------------------------------------------------------- the bell
decision({
  id: 'bell_of_two', kind: 'petition', act: [1, 2], title: 'Six pairs of hands', scene: 'hall', speaker: 'petitioner', speakerName: 'Two villages, shouting',
  when: S => S.t >= 1 && harrow(S), setup: inHarrow,
  text: `Two villages have pushed a bell into your yard on a cart. Askew cast it, and still has the bill. When Askew burned, it was Coldbeck men who ran in and carried it out, with the bronze still hot. They have brought all six of them, to show you their palms. "We made it," says Askew. "You left it," says Coldbeck.`,
  options: [
    { id: 'cast', label: 'Askew made it', hint: 'The six men will put their hands away.',
      effects: [{ lords: 4 }, { honor: 3 }, { commons: -3 }], hidden: [{ later: 'bell_flood', in: 5 }],
      advocate: 'chancellor', advice: { chancellor: 'There is a bill, with a date. Nobody ever sent a bill for bravery.' },
      outcome: `Askew has it up by nightfall. They ring it at bedtime, every night, out of the window that faces the river. That's so that Coldbeck, on the other bank, will know what time it is.` },
    { id: 'carried', label: 'Coldbeck carried it', hint: 'Askew has built it a tower.',
      effects: [{ commons: 5 }, { lords: -4 }], hidden: [{ later: 'bell_flood', in: 5 }],
      advocate: 'marshal', advice: { marshal: 'I know what hot bronze does. Ask the bill to pick it up.' },
      outcome: `The six of them haul it up themselves. They ring it at bedtime, every night, straight across the river at Askew. Over in Askew they have begun to go to bed with the shutters closed.` },
    { id: 'melt', label: 'Melt it for two pumps', hint: 'Both villages drink from the cattle pond.',
      effects: [{ unrest: -10, p: 'ctx' }, { commons: -4 }, { keepers: -4 }],
      advocate: 'warden', advice: { warden: 'I like a bell. I\'ve buried a lot of children who drank from ponds.' },
      outcome: `They hold a dinner together, the first since the fire. It's about you. The cattle get the pond. Two winters on, the woman who teaches the infants at Askew asks for another bench. She has never had so many get as far as five.` },
  ],
});
decision({
  id: 'bell_flood', kind: 'chain', small: true, title: 'They heard it', scene: 'waste', speaker: 'petitioner', speakerName: 'Connie, who rang the bell',
  text: (S, c) => { const by = c.k === 'carried' ? 'Coldbeck' : 'Askew', to = c.k === 'carried' ? 'Askew' : 'Coldbeck';
    return `The river came up at two in the morning. ${by} saw it, and Connie rang the bell until her hands bled. ${to} heard every stroke. That bell had been rung at them, for spite, every night since you gave it away. So they did what they always do, and put their pillows over their heads. Twenty-three drowned. Connie wants to be punished.`; },
  options: [
    { id: 'theirs', label: 'Let them have the bell', hint: 'They have asked for it. They won\'t be ringing it.',
      effects: [{ commons: 5 }, { lords: -3 }, { honor: 2 }],
      outcome: `They row it out to the deep part, all of them, in whatever will float, and tip it over the side. Connie goes in the last boat. A woman there shows her where to put her hands.` },
    { id: 'fine', label: 'Fine the ones who laughed', hint: 'It was a joke, and a whole village was in it.',
      effects: [{ gold: 35, scale: true }, { dread: 4 }, { commons: -5 }],
      outcome: `They pay in a day, all of it, in cash. The mayor asks if that's everything. He says it twice. He had been hoping that it would be more.` },
    { id: 'bridge', label: 'Hang it over the river', hint: 'A bridge first. Then one rope from each side.',
      effects: [{ gold: -45, scale: true }, { unrest: -8, p: 'ctx' }, { commons: 3 }],
      advocate: 'warden', advice: { warden: 'Put it where they\'ll both have to walk past it.' },
      outcome: `At bedtime a man walks out from each end, to see that the other one doesn't touch it. They've been doing it for a month. Last week it rained, and they had to share a sack.` },
  ],
});

// ---------------------------------------------------------------------------------------- the judge
decision({
  id: 'fair_judge', kind: 'petition', act: [1, 2], title: 'He gave me change', scene: 'council', speaker: 'petitioner', speakerName: 'Bertram Cole, who lost',
  when: S => S.t >= 2,
  text: `Bertram Cole bribed Judge Ambrose with sixty silver, and lost. He is beside himself. It turns out that the judge takes a bribe from both sides, the same to the penny, and then says what he thinks. "I sent him more than the other fellow did," says Bertram, nearly in tears, "and he gave me change." In twenty years there hasn't been one wrong verdict.`,
  options: [
    { id: 'dismiss', label: 'Take his robe off him', hint: 'You will need another judge by Monday.',
      effects: [{ honor: 6 }, { keepers: 2 }, { commons: -3 }], hidden: [{ later: 'judge_garden', in: 4 }],
      advocate: 'marshal', advice: { marshal: 'A bent arrow that hits is still a bent arrow. I\'d want it straight.' },
      outcome: `He hands over the robe, and the chain, and thirty-two purses, each with a name on it, for the cases that he hasn't heard yet. A groan goes down the corridor.` },
    { id: 'keep', label: 'Leave him on the bench', hint: 'It will get about that you knew.',
      effects: [{ commons: 5 }, { lords: 2 }, { honor: -5 }],
      advocate: 'whisperer', advice: { whisperer: 'They all cheat, I\'m told. He\'s the only one who does it neatly.' },
      outcome: `Bertram goes home and sues the man who told him that it would work. Judge Ambrose hears the case. Both sides pay him. Bertram wins.` },
    { id: 'fee', label: 'Paint up the price', hint: 'Both sides pay the same. To you, this time.',
      effects: [{ gold: 45, scale: true }, { honor: -2 }], hidden: [{ later: 'judge_fee', in: 3 }],
      advocate: 'chancellor', advice: { chancellor: 'It\'s a perfectly sound tax. It only wants a receipt.' },
      outcome: `It's painted over the courtroom in red. So much for a cow, so much for a wall, murder by arrangement. Judge Ambrose comes out to read it. "It does look worse, written down," he says.` },
  ],
});
decision({
  id: 'judge_garden', kind: 'chain', small: true, title: 'Round the back', scene: 'farm', speaker: 'chancellor',
  text: S => `There's a queue at old Ambrose's back gate. He sits ` + (winter(S) ? `in his shed` : `among his beans`) + ` and charges both sides. He has no power whatever. They do as he says. Your court is empty. The new judge, Constance, has never taken a penny, or finished a case. She sleeps on it. She slept on a stolen cow until it died, and gave the hide to the thief.`,
  options: [
    { id: 'shut', label: 'Lock his garden gate', hint: 'Two hundred cases go back to Constance.',
      effects: [{ honor: 5 }, { dread: 2 }, { commons: -7 }],
      outcome: `You put a guard on it, day and night. On the third evening the captain finds nobody there. The guard is inside, with his brother-in-law, about a ladder.` },
    { id: 'beans', label: 'Leave him to his beans', hint: 'Then you have a court for show.',
      effects: [{ commons: 5 }, { honor: -3 }, { lords: -3 }],
      outcome: `In the spring Constance falls out with her landlord over a chimney. She sleeps on it, for a week or two. Then she takes some money out of a jar, and goes round the back, and stands in the queue.` },
    { id: 'both', label: 'Sit them side by side', hint: 'One is honest and one is right.',
      effects: [{ gold: -25, scale: true }, { commons: 3 }, { honor: 2 }],
      outcome: `He writes his verdict on a bit of paper, and sits on it. She arrives at hers about a week later, and they compare. Last month, over a well, they didn't match. He asked her to go through it again. Then he tore his up.` },
  ],
});
decision({
  id: 'judge_fee', kind: 'chain', small: true, title: 'Whose idea was it?', scene: 'hall', speaker: 'petitioner', speakerName: 'Lord Denholm',
  text: `Lord Denholm has brought you a marrow. He owns eighty-three kitchen gardens now. He claimed them in your court, one after another, without a scrap of evidence. He didn't need any. Both sides have to pay the price on the door before the judge will hear a word. The gardens couldn't, so they lost. "It's a marvellous system," says Lord Denholm. "Whose idea was it?"`,
  options: [
    { id: 'pay', label: 'Pay their side yourself', hint: 'Out of one of your pockets, into the other.',
      effects: [{ gold: -30, scale: true }, { commons: 6 }, { lords: -5 }],
      outcome: `{chancellor} moves the same bag of silver from one end of the table to the other, eighty-three times, and stamps it. Then Judge Ambrose hears them all again. Lord Denholm wins seven. Those ones really were his.` },
    { id: 'sue', label: 'Sue Lord Denholm', hint: 'For what? You\'ll think of something.',
      effects: [{ lords: -9 }, { dread: 4 }, { commons: 7 }],
      outcome: `You sue him for his house, and his hedge, and his second-best horse. Each time, he has to pay to say no. On the thirtieth morning he brings you eighty-three deeds, in a hatbox, and goes home on foot.` },
    { id: 'takings', label: 'Yours. It pays well', hint: 'Eighty-three fees, and more to come.',
      effects: [{ gold: 60, scale: true }, { lords: 6 }, { commons: -9 }],
      outcome: `It's a good marrow. When Cook turns it over there is a child's name on the other side, that was scratched in while it was small, and has grown.` },
  ],
});

// ---------------------------------------------------------------------------------------- the stones
decision({
  id: 'boundary_stones', kind: 'petition', act: [1, 2], title: 'It is to scale', scene: 'hall', speaker: 'petitioner', speakerName: 'Abigail, aged ten',
  when: S => S.t >= 1 && harrow(S) && chose(S, 'lord_in_debt') !== 'let', setup: inHarrow,
  text: `Abigail is ten, and she has drawn it. There's the village pasture, and which way is north. The dots are where the stones were on Monday. The round person carrying one, with a moon, so that you can tell it's night, is LORD FARRANT. Lord Farrant is standing next to you. "I am not that shape," he says. Abigail says that it's to scale.`,
  options: [
    { id: 'child', label: 'Believe the plan', hint: 'Her father rents his cottage from the man.',
      effects: [{ commons: 7 }, { lords: -7 }], hidden: [{ later: 'stones_survey', in: 6 }],
      advocate: 'whisperer', advice: { whisperer: 'Her father begged her not to come, I\'m told. I\'d start there.' },
      outcome: `Lord Farrant says that he will see to it personally. He does it at night, so as not to be seen. A voice out of the hedge tells him left a bit.` },
    { id: 'lord', label: 'Believe Lord Farrant', hint: 'He has given you his word. And three horses.',
      effects: [{ lords: 7 }, { honor: -3 }, { commons: -4 }], hidden: [{ later: 'stones_survey', in: 6 }],
      outcome: `He is gracious about it. He gives her a penny. She thanks him, and sits down on your stairs, and draws it: one penny, actual size, with the date, and who from.` },
    { id: 'surveyor', label: 'Pay for a surveyor', hint: 'A stranger with a chain has no landlord.',
      effects: [{ gold: -20, scale: true }, { honor: 4 }, { lords: -2 }], hidden: [{ later: 'stones_survey', in: 6 }],
      advocate: 'chancellor', advice: { chancellor: 'Measure it. I\'ve never met a stone that had a title.' },
      outcome: `He's out there for a week. She was right about every one of Lord Farrant's stones, to the foot. There's another stone, he says, on the other side, that isn't on her plan. That one was moved by her father.` },
  ],
});
decision({
  id: 'stones_survey', kind: 'chain', small: true, title: 'Yours is on top', scene: 'council', speaker: 'petitioner', speakerName: 'Abigail, nearly twelve',
  text: (S, c) => (c.k === 'lord' ? `You took Lord Farrant's word. Abigail has taken nobody's.` : `Abigail is back, with a handcart.`) + ` She has done the rest of Harrowdale: two hundred and six plans, with where the stones are now, and where they ought to be. They've all been shifting them, since before she was born. She wants to be your surveyor. She has worked out her wages. "Yours is on top," says Abigail. "It's the orchard."`,
  options: [
    { id: 'hire', label: 'Hire her. Start with yours', hint: 'Then two hundred and five other people.',
      effects: [{ gold: -15, scale: true }, { honor: 7 }, { lords: -7 }], hidden: [{ later: 'stones_bridge', in: 4 }],
      outcome: `The orchard belongs to a Mrs Bunce, who is eighty-six, and had given up mentioning it. She takes back her two acres. You can still have the plums, she says. She tells you the price.` },
    { id: 'buy', label: 'Buy them all. Lose them', hint: 'The valley only works because nobody asks.',
      effects: [{ gold: -35, scale: true }, { lords: 6 }, { honor: -3 }],
      advocate: 'marshal', advice: { marshal: 'I\'ve seen men killed over a gatepost. That cart is two hundred gateposts.' },
      outcome: `She counts the money, and writes you a receipt for two hundred and six plans. It's Lord Farrant who mentions the copies, a month later. She has sold him his.` },
    { id: 'guild', label: 'Prentice her at the Quay', hint: 'Seven years, and a long way from our stones.',
      effects: [{ gold: -20, scale: true }, { rel: 4, house: 'merrow' }, { lords: 4 }],
      outcome: `The guild there has never taken a girl. She tells them that their front step is over the line, by the width of her hand. They send a boy out to check. Then they send for the rules, to see what those say about girls.` },
  ],
});
decision({
  id: 'stones_bridge', kind: 'chain', small: true, title: 'She was being careful', scene: 'dawn', speaker: 'petitioner', speakerName: 'Abigail, Crown Surveyor',
  setup: S => (status(S, 'varkald') && ['peace', 'pact', 'truce'].includes(status(S, 'varkald')) && !owns(S, 'tollgate') && !flag(S, 'ulric_dead') && !flag(S, 'ulric_jailed') ? {} : null),
  text: `Abigail has measured Harrow bridge. Baron Ulric takes his toll in the middle, where the two countries meet. It isn't the middle, she says. The river has shifted. The border runs behind his toll-house, and through the sergeant's bed. The Baron has heard. He has sent her a pony, a fat white one, and wonders if she might care to measure it again.`,
  options: [
    { id: 'claim', label: 'Claim the toll-house', hint: 'Twelve yards of it. He has killed for less.',
      effects: [{ gold: 50, scale: true }, { lords: 5 }, { rel: -16, house: 'varkald' }],
      outcome: `You send her across with a tape and ten spears. The sergeant has to get up to be told about it. She explains that the half of him by the wall can stay.` },
    { id: 'drawer', label: 'Put it in a drawer', hint: 'And write to tell him which drawer.',
      effects: [{ rel: 10, house: 'varkald' }, { honor: -3 }, { commons: -2 }],
      advocate: 'whisperer', advice: { whisperer: 'It\'s worth more unsaid. So long as he knows who isn\'t saying it.' },
      outcome: `Your carts go over at half price now, and the drivers are each given an apple. Abigail asks one of them where he got it. The next map that she makes you has your council room on it, and the drawer, to scale.` },
    { id: 'again', label: 'She may measure it again', hint: 'She has already named the pony.',
      effects: [{ honor: 4 }, { commons: 4 }, { rel: -8, house: 'varkald' }],
      outcome: `She rides over and does the whole thing again. It comes out worse. She'd been careful the first time, she says, with him being a Baron. She sends him the new plan, and a letter, to thank him for the pony.` },
  ],
});

// ---------------------------------------------------------------------------------------- the hangman
decision({
  id: 'hangmans_son', kind: 'petition', act: [1, 2], title: 'The family business', scene: 'hall', speaker: 'petitioner', speakerName: 'Barnaby Ash, hangman',
  when: S => S.t >= 3,
  text: `Barnaby Ash has hanged people for your family for thirty-one years. He's a neat, polite man, and he has never been late. By law his post goes to his son when the boy is fourteen. That's Tuesday. He has come to beg you. It's no life. The boy doesn't want it. Behind him, the boy is studying your ceiling. "That beam'd take three," says Bennet.`,
  options: [
    { id: 'free', label: 'Let the boy off', hint: 'He\'ll want another trade. He has only the one idea.',
      effects: [{ gold: -12, scale: true }, { commons: 4 }],
      outcome: `Barnaby kisses your hand. On Wednesday the boy's bed is empty. He writes from Varkald, where there was an opening. It's all right, he says. They're about ten years behind.` },
    { id: 'law', label: 'The law is the law', hint: 'He turns fourteen on Tuesday. There\'s one booked for Wednesday.',
      effects: [{ lords: 5 }, { dread: 4 }, { commons: -4 }], hidden: [{ later: 'hangman_trap', in: 4 }],
      advocate: 'marshal', advice: { marshal: 'You\'ll never get a willing one again. I\'d take him.' },
      outcome: `It goes off perfectly. He had been down to the cells beforehand, to ask the man what he weighed. Barnaby stands at the back of the crowd with his lips moving. He's counting the steps for him.` },
    { id: 'end', label: 'No more hangman. Ever', hint: 'There are three people in the cells tonight.',
      effects: [{ honor: 6 }, { commons: 3 }, { lords: -8 }], hidden: [{ later: 'hangman_first', in: 4 }],
      advocate: 'warden', advice: { warden: 'I sit with them, the night before. I should like my evenings back.' },
      outcome: `The scaffold is down by noon. A baker has bought the planks. Of the three in the cells, two are in tears, and the third wants it in writing. Bennet asks if he can keep the lever.` },
  ],
});
decision({
  id: 'hangman_trap', kind: 'chain', small: true, title: 'Six at a time', scene: 'council', speaker: 'petitioner', speakerName: 'Bennet Ash, fifteen',
  text: `Bennet has had an idea. The floor drops. He has made a small one, to show you, with a turnip. It's over before they know it, he says. His father's way could take eight minutes. It is kinder than anything this country has ever had. It also does six at a time. "We haven't got six," says Barnaby. "No," says Bennet. "Not yet."`,
  options: [
    { id: 'one', label: 'Build it for one', hint: 'It is kind. It is also the best in the North.',
      effects: [{ gold: -20, scale: true }, { honor: 4 }, { lords: 2 }],
      outcome: `The crowd goes home early, and annoyed. They'd walked in from Candle Ford, some of them, with a picnic. There was a man, and then there wasn't. A woman wants to know if it'll be like that every time.` },
    { id: 'six', label: 'Build it for six', hint: 'It will stand in the square all year round.',
      effects: [{ dread: 10 }, { lords: 6 }, { commons: -9 }],
      outcome: `They send you a list. It had three names on it for a year, before there was a machine. Now it has five. {marshal} was wondering if you could think of anybody.` },
    { id: 'clocks', label: 'Prentice him to a clockmaker', hint: 'He\'ll ask you what he did wrong.',
      effects: [{ gold: -10, scale: true }, { commons: 4 }, { lords: -4 }],
      advocate: 'warden', advice: { warden: 'There\'s no harm in him. That\'s what frightens me.' },
      outcome: `He's the best they have ever had. For midwinter he sends you a clock of his own. On the hour a little door flies open and a bird drops out of it, on a wire, and stops.` },
  ],
});
decision({
  id: 'hangman_first', kind: 'chain', small: true, title: 'A bed rope', scene: 'village', speaker: 'petitioner', speakerName: 'Barnaby Ash, once a hangman',
  text: `A man has killed a girl of six, at Birch End. He doesn't deny it. You have no hangman, so the village is going to do it for itself, tonight, with a bed rope. Barnaby Ash got there first. He isn't stopping them. He's asking for some tallow. "They've tied it wrong," he tells you. "Like that, it takes half an hour."`,
  options: [
    { id: 'word', label: 'Fetch him out alive', hint: 'Bring spears. Her father is standing at the front.',
      effects: [{ honor: 8 }, { commons: -9 }],
      outcome: `Her father doesn't fight them. He walks beside the cart all the way to Cinderfell, holding on to the rail. Every mile or so he asks the man what she said.` },
    { id: 'ash', label: 'Barnaby may do it', hint: 'Once. You gave your word, to three people, in writing.',
      effects: [{ lords: 6 }, { commons: 4 }, { honor: -7 }],
      outcome: `He does it properly. Then they all go home, the whole village at once, and he's alone out there, and has to get the man down. He's never had to do that part. The boy used to.` },
    { id: 'late', label: 'Arrive too late', hint: 'It\'s a bad road. You could stop for supper.',
      effects: [{ commons: 5 }, { dread: 4 }, { honor: -6 }],
      outcome: `They are sitting along the wall when you ride in, all of them, with the torches out. It was more than half an hour. They had let the children come, to begin with.` },
  ],
});

// ---------------------------------------------------------------------------------------- the day of doors
decision({
  id: 'day_of_doors', kind: 'petition', act: [1, 2], title: 'Daylight for one', scene: 'hall', speaker: 'petitioner', speakerName: 'The door porter',
  when: S => S.t >= 2,
  text: S => (winter(S) ? `It's open day, and dark already. There's time for one.` : `It's open day, with daylight left for one.`) + ` There's a widow with a box of papers, who has been three times. There's a boy holding his side. It's only the one cut, he says, and it can wait. There's a man in his wedding coat who says that it's private. It's about your father. The porter has his shoulder to the door.`,
  options: [
    { id: 'widow', label: 'The widow', hint: 'It is a large box.',
      effects: [{ gold: -20, scale: true }, { commons: 4 }], hidden: [{ later: 'doors_boy', in: 2 }],
      advocate: 'chancellor', advice: { chancellor: 'Three times, and never lost a page. One ought to reward that.' },
      outcome: `Her husband was a mason. The box is all the east wall of your granary, with drawings, and he gives it a year. You send some men with props that same evening. They come back for more props.` },
    { id: 'boy', label: 'The boy', hint: 'He says to let the lady go first.',
      effects: [{ commons: 5 }], hidden: [{ later: 'doors_wall', in: 3 }],
      advocate: 'warden', advice: { warden: 'That\'s a lot of hand for one cut.' },
      outcome: `It was his stepfather, he mentions, while they're stitching him. He only mentions it. The man is at home now, with his sisters. The captain goes himself, with six others, and you can hear them running all the way down the hill.` },
    { id: 'father', label: 'The one about your father', hint: 'He asks if there is another room.',
      effects: [{ gold: 10 }, { honor: 3 }], hidden: [{ later: 'doors_boy', in: 2 }],
      outcome: `It's about a horse. His own father sold it to yours, as a six-year-old, and it was sixteen. He has brought the difference, in a sock. "He must have known by the second day," the man says. "He never sent it back."` },
  ],
});
decision({
  id: 'doors_boy', kind: 'chain', small: true, title: 'He did come', scene: 'hall', speaker: 'petitioner', speakerName: 'Benedict, thirteen',
  text: `You know him. He was here on open day, holding his side, and there wasn't time. It was about his stepfather. The man is dead now, on the kitchen floor, and Benedict has walked here to say who did it. His sisters are with a neighbour. He has brought you the knife, in a cloth. "I did come and ask," he says.`,
  options: [
    { id: 'law', label: 'Send him to the judge', hint: S => (chose(S, 'hangmans_son') === 'end' ? 'There\'s no rope any more. There is still the judge.' : 'The judge will ask him all about it.'),
      effects: [{ lords: 5 }, { honor: 3 }, { commons: -7 }],
      outcome: `The judge asks if there wasn't anyone that he could have gone to. Benedict says yes. He points.` },
    { id: 'mine', label: 'Say that it was you', hint: 'In the hall, aloud, with the lords in it.',
      effects: [{ honor: 7 }, { commons: 4 }, { lords: -8 }],
      advocate: 'warden', advice: { warden: 'You shut the door. I was standing next to you, so I did, too.' },
      outcome: `Lord Cade asks what the sentence is, for that. The clerk goes through three books. It takes the whole afternoon, and Benedict stands there with his hands by his sides, in case it's him.` },
    { id: 'fall', label: 'The man fell', hint: 'On a knife. It happens, in kitchens.',
      effects: [{ commons: 4 }, { dread: 2 }, { honor: -6 }],
      advocate: 'whisperer', advice: { whisperer: 'I\'ve asked in the street. Every one of them is prepared to have seen him trip.' },
      outcome: `The constable writes it down. On the next open day Benedict is in the front row. He has brought the little girl from two doors along. He's telling her what to say, so that they let her in.` },
  ],
});
decision({
  id: 'doors_wall', kind: 'chain', small: true, title: 'Page two', scene: 'ruin', speaker: 'petitioner', speakerName: 'The widow with the box',
  text: `The east wall of the granary came down at breakfast. The yard is knee-deep in barley, with geese in it. The widow is here. She came on three open days, and couldn't get in. It was all in the box. Her husband was a mason, and he'd done drawings. She doesn't mention it. She takes out another sheet. "This is page two," she says.`,
  options: [
    { id: 'read', label: 'Read page two', hint: 'It will cost a wall. Perhaps several.',
      effects: [{ grain: -10, scale: true }, { gold: -30, scale: true }, { honor: 4 }, { unrest: -6, p: 'seat' }],
      outcome: `Page two is the stables. Page three is the chapel roof. You read on. That night they carry your bed down two floors, and set it up in the pantry. It was page seven.` },
    { id: 'post', label: 'Make her Inspector of Walls', hint: 'She can\'t draw. But she knows where he hit them.',
      effects: [{ grain: -10, scale: true }, { commons: 6 }, { lords: -5 }],
      outcome: `She goes round the keep with a hammer, tapping. People carry on with whatever they're doing. If she taps the same place twice, they pick up their plates and leave.` },
    { id: 'barley', label: 'Get the barley in first', hint: S => (winter(S) ? 'It\'s going to snow. She has waited before.' : 'It\'s going to rain. She has waited before.'),
      effects: [{ grain: 6 }, { commons: -5 }],
      advocate: 'marshal', advice: { marshal: 'Paper keeps. Barley doesn\'t. Give me every shovel in the place.' },
      outcome: `The whole keep shovels until dark, and the widow with them. Then she puts the sheet into your hand, and goes home. It's headed "The stables". There's a date on it. It's Thursday.` },
  ],
});

// ---------------------------------------------------------------------------------------- the hoard
decision({
  id: 'hoard_in_furrow', kind: 'petition', act: [1, 2], title: 'It wanted doing', scene: 'council', speaker: 'petitioner', speakerName: 'Betony Carr, with a pot',
  when: S => S.t >= 1 && harrow(S) && !winter(S), setup: inHarrow,
  text: `Betony Carr has ploughed up a pot of gold: old gold, imperial, with emperors on it. She is here to declare it like an honest woman. This is all of it that's left. "Left?" says {chancellor}. Betony explains about the roof. It wanted doing. She got a good one. You remember it now, from the road. It's the only copper roof in Harrowdale.`,
  options: [
    { id: 'third', label: 'The crown\'s third', hint: 'It\'s the law. She has already spent hers.',
      effects: [{ gold: 40, scale: true }, { honor: 2 }], hidden: [{ later: 'hoard_dug', in: 2 }],
      advocate: 'chancellor', advice: { chancellor: 'A third. If we take more, the next pot won\'t come in at all.' },
      outcome: `She counts it out, and {chancellor} writes her a receipt, and she nails it up over her door. People walk in from three valleys to read it. It says how much. It doesn't say which field.` },
    { id: 'all', label: 'All of it, roof included', hint: 'You won\'t be brought another pot.',
      effects: [{ gold: 100, scale: true }, { dread: 4 }, { commons: -9 }],
      outcome: `The roof comes down the hill in sheets. In the next valley a ploughman stops dead, and gets off, and has a poke about, and covers it up again. There's a round patch in his barley now. He'll talk to you about anything else.` },
    { id: 'keep', label: 'Let her keep it', hint: 'And be seen to. In the market, on a box.',
      effects: [{ commons: 9 }, { lords: -5 }], hidden: [{ later: 'hoard_dug', in: 2 }],
      outcome: `She buys a hat to be congratulated in. By that evening you can't get a spade in Harrowdale. By the end of the week you can't get a spoon.` },
  ],
});
decision({
  id: 'hoard_dug', kind: 'chain', small: true, title: 'Mind your head', scene: 'wall', speaker: 'marshal',
  text: (S, c) => (c.k === 'keep' ? `It was Betony Carr's hat that did it.` : `A copper roof gets talked about.`) + ` All Harrowdale is digging. They've had up the road, and most of Lord Farrant's lawn. Now they have reached you. There's a hole at the foot of the south wall, and a lad called Clem, charging a penny. You go in, and you can stand up. You're under the keep. "They've propped it ever so well," says {marshal}.`,
  options: [
    { id: 'fill', label: 'Fill it in. Fine them', hint: 'A hundred men, for a week.',
      effects: [{ gold: 25, scale: true }, { lords: 4 }, { commons: -7 }],
      advocate: 'marshal', advice: { marshal: 'A wall with a hole under it is a gate, and all it\'s got is Clem.' },
      outcome: `It takes a hundred men a week. On the last evening one of them finds a coin in his shovel, and by morning a hundred men have taken it all out again.` },
    { id: 'plant', label: 'Bury some more yourself', hint: 'A few coins, wherever you\'d like a ditch.',
      effects: [{ gold: -20, scale: true }, { grain: 20, scale: true }, { honor: -4 }],
      advocate: 'chancellor', advice: { chancellor: 'Two miles of drains, for a handful of silver. It\'s disgraceful. How soon can we start?' },
      outcome: `They dig you two miles of drains and a carp pond. You run out of emperors half way along. An old man brings one in, to declare it. It's ancient, he tells you. It has your father on it.` },
    { id: 'cellar', label: 'Put a door on it', hint: 'You\'ve always been short of a cellar.', agenda: 'dravane',
      effects: [{ mat: 14, scale: true }, { commons: 5 }, { fort: -1, p: 'seat' }],
      advice: { marshal: 'Best cellar in the North. Put a lock on it, and it\'s as good as wall.' },
      outcome: `It has shelves now, and a good oak door, and Clem on the door. He asks everybody for the password. If they don't know it, he tells them.` },
  ],
});

// ---------------------------------------------------------------------------------------- the plate
decision({
  id: 'pledge_the_plate', kind: 'petition', act: [1, 2], title: 'Go on, tell him', scene: 'feast', speaker: 'petitioner', speakerName: 'Blanche, who does the silver',
  when: S => S.t >= 2 && S.res.gold < 170,
  text: `Blanche has polished your grandfather's feast plate for thirty-seven years. It would fetch six months of wages, and they're due on Friday. So she has carried it all up here: eighty dishes, a salt cellar shaped like Cinderfell, and a silver swan, life size, with ruby eyes. She has put him where he can see you. "Go on," says Blanche. "You tell him."`,
  options: [
    { id: 'pledge', label: 'Pledge it at the Quay', hint: 'You get it back when you pay.', agenda: 'merrow',
      effects: [{ gold: 85, scale: true }, { rel: 4, house: 'merrow' }, { lords: -5 }], hidden: [{ later: 'plate_dinner', in: 3 }],
      advice: { chancellor: 'It isn\'t sold. It\'s having a rest by the sea. The bank is wonderful with silver.' },
      outcome: `Three men from the bank come for it, with sawdust. The swan won't fit in the crate. He goes down the hill sitting next to the driver, with Blanche walking behind, telling them about corners.` },
    { id: 'melt', label: 'Melt it here', hint: 'The mint has room for it today.',
      effects: [{ gold: 60, scale: true }, { lords: -4 }, { commons: 2 }],
      advocate: 'marshal', advice: { marshal: 'I\'ve never seen a company fight better for a salt cellar.' },
      outcome: `The dishes go in, and the salt cellar. The swan is lead, all through, with a skin of silver on. Your grandfather got there first. Blanche has known since she was a girl, she says. She hadn't liked to mention it in front of him.` },
    { id: 'wood', label: 'Eat off wood. Say why', hint: 'It pays nobody. It does get talked about.',
      effects: [{ commons: 7 }, { honor: 3 }, { lords: -5 }],
      advocate: 'chancellor', advice: { chancellor: 'It earns us nothing, and I should enjoy it more than I can say.' },
      outcome: `By midwinter they're all at it. Lord Denholm's is rosewood, with his arms let into it in ivory, and it cost him twice what his silver did. He eats off it with great simplicity.` },
  ],
});
decision({
  id: 'plate_dinner', kind: 'chain', small: true, title: 'A lemon in his beak', scene: 'feast', speaker: 'merrow', speakerName: 'Lady Ysolde',
  when: S => !!status(S, 'merrow') && status(S, 'merrow') !== 'war',
  text: `Lady Ysolde has asked you all to dinner at Heron's Quay. It's sole. Half way across your plate, under the sauce, you meet a scratch that you know. You did it with a fork, when you were six. The swan is in the middle of the table, with a lemon in his beak. "Aren't they pretty?" says Lady Ysolde. "One picks these things up."`,
  options: [
    { id: 'eat', label: 'Say that it\'s delicious', hint: 'The whole table knows whose it is.',
      effects: [{ rel: 9, house: 'merrow' }, { lords: -5 }],
      outcome: `It is delicious. That's the trouble with it. You clear the plate, and there at the bottom, with butter on it, is the crown of the March.` },
    { id: 'scratch', label: 'Tell her about the fork', hint: 'You cried. Your mother said that it was an improvement.',
      effects: [{ honor: 4 }, { rel: 4, house: 'merrow' }, { gold: -10 }],
      outcome: `She stops smiling. Hers was a cup, she says, and a door. She has the plate wrapped up and put in your carriage. In the morning it's on the bill. "Dish, one. Damaged."` },
    { id: 'spoon', label: 'Steal a spoon', hint: 'They have been counted. So have you.',
      effects: [{ rel: -7, house: 'merrow' }, { lords: 6 }, { loyalty: 4, seat: 'all' }],
      outcome: `You get it up your sleeve during the cheese. In the carriage {marshal} coughs, and brings out three forks. {chancellor} has the ladle. {warden} is sitting bolt upright, and has a beak.` },
  ],
});

// ---------------------------------------------------------------------------------------- the valley
decision({
  id: 'lord_in_debt', kind: 'petition', act: [1, 2], title: 'It\'s on the list', scene: 'council', speaker: 'petitioner', speakerName: 'Lord Farrant, shouting',
  when: S => S.t >= 3 && harrow(S) && status(S, 'merrow') !== 'war', setup: inHarrow,
  text: `Lord Farrant has been shouting since breakfast. His grandfather took that valley with an axe. No clerk is going to take it with a pencil. Miss Bray, of the Merrow Bank, waits for him to breathe. He owes them for a hundred hounds, a lake, and a ruin, built new. They'll take the valley. "And the axe," she says. "It's on the list."`,
  options: [
    { id: 'let', label: 'Let the bank have it', hint: 'Two hundred farms, with a heron over the door.', agenda: 'merrow',
      effects: [{ debt: -60 }, { rel: 8, house: 'merrow' }, { lords: -9 }], hidden: [{ later: 'bank_valley', in: 4 }],
      advice: { chancellor: 'He signed it. If a lord needn\'t pay, who will ever lend to you?' },
      outcome: S => (chose(S, 'boundary_stones') === 'child' ? `It's an acre smaller than he told them, thanks to Abigail. ` : ``) + `He's in his doorway with the axe when they come for the keys. He holds it up for most of an hour. Then Miss Bray takes the other end of it.` },
    { id: 'pay', label: 'Pay it, and own him', hint: 'He will be grateful. In person.',
      effects: [{ gold: -80, scale: true }, { lords: 9 }],
      advocate: 'chancellor', advice: { chancellor: 'He\'s expensive. A bank with a valley, next to our ford, is dearer.' },
      outcome: `He comes to dinner to thank you, and he has come every night since. He votes with you on everything. Whatever it is that you're planning, he says, he's right behind you, and is there any more of that ham?` },
    { id: 'forbid', label: 'Forbid it, law or no', hint: 'The law is on her side of the table.',
      effects: [{ lords: 6 }, { rel: -10, house: 'merrow' }, { honor: -4 }],
      advocate: 'marshal', advice: { marshal: 'Let them plant one flag, and you\'ll want an army to pull it up.' },
      outcome: `Miss Bray puts the lid back on her ink. There's no quarrel. It's only that by the end of the month there isn't a miller or a widow in the March who can borrow the price of a cow. It's the climate, they are told.` },
  ],
});
decision({
  id: 'bank_valley', kind: 'chain', small: true, title: 'Three hundred crosses', scene: 'council', speaker: 'none',
  text: `The bank has had Lord Farrant's valley for a year. It has halved the rents, mended the roofs, and put in a school. On Fridays Miss Bray goes round on a donkey, and asks if there is anything. Now there's a letter from the next valley along, with three hundred crosses on it, and one signature. They'd like to be sold as well, please.`,
  options: [
    { id: 'sell', label: 'Sell them', hint: 'It is what they want. It is also half of Harrowdale.', agenda: 'merrow',
      effects: [{ gold: 130, scale: true }, { rel: 8, house: 'merrow' }, { lords: -9 }, { honor: -3 }],
      advice: { chancellor: 'It\'s the first petition I ever read that offered us money.' },
      outcome: `There's a party, with lanterns. Miss Bray comes round on the Friday and asks if there is anything. She has a list of her own this time. It isn't long. It begins with the mill.` },
    { id: 'roofs', label: 'Mend their roofs yourself', hint: 'Three hundred. And there goes half the rent.',
      effects: [{ gold: -70, scale: true }, { commons: 9 }, { unrest: -12, p: 'ctx' }],
      advocate: 'warden', advice: { warden: 'It\'s an odd thing to be shown up by a bank. I\'d mend the roofs.' },
      outcome: `Miss Bray rides over to see. She goes all round with her hands behind her back, and gives a gutter a shake. "Yes," she says. "This is how we started."` },
    { id: 'contract', label: 'Read them the contract', hint: 'Page thirty. It\'s in smaller writing.',
      effects: [{ honor: 4 }, { rel: -8, house: 'merrow' }, { commons: -3 }],
      outcome: `You read it out in their chapel. The bank may sell the valley to anyone, at a month's notice, with whoever is in it. There's a silence. Lord Farrant did that to her sister, says an old woman, and he never put in a school.` },
  ],
});

// ---------------------------------------------------------------------------------------- the fool
decision({
  id: 'mock_ruler', kind: 'petition', act: [1, 2], title: 'King until midnight', scene: 'farm', speaker: 'petitioner', speakerName: 'Lord Denholm, dripping', weight: 3,
  when: S => S.t % 4 === 2 && harrow(S), setup: inHarrow,
  text: `At harvest the village crowns a fool, until midnight. This year's is Cobb, who digs ditches. They gave him a turnip to wear, and a drink, and he made a law. Whoever orders a ditch must stand in it first: one hour, up to the waist, in whatever weather there is. Three villages are obeying it already. Lord Denholm ordered a ditch on Monday.`,
  options: [
    { id: 'honour', label: 'Make it the law', hint: 'You have two miles of ditch on order yourself.',
      effects: [{ commons: 8 }, { honor: 2 }, { lords: -7 }], hidden: [{ later: 'mock_king', in: 2 }],
      advocate: 'warden', advice: { warden: 'I\'ve heard worse law from people with better hats.' },
      outcome: `You do yours in the rain, in front of the whole village, with Cobb calling out the minutes. At the half hour he climbs down and gets in next to you. He's used to it, he says. It goes quicker with two.` },
    { id: 'midnight', label: 'It\'s after midnight', hint: 'So everyone goes home, and the ditch gets dug.',
      effects: [{ lords: 4 }, { mat: 8 }, { commons: -3 }],
      outcome: `Cobb hands back the turnip. On Tuesday it is sleeting, and he's sent to dig Lord Denholm's ditch. He's in it up to the waist. He is only trying it out, he tells people, for his lordship.` },
    { id: 'fine', label: 'Fine him for the hour', hint: 'A lord\'s time comes dear.',
      effects: [{ gold: 18, scale: true }, { lords: 6 }, { commons: -6 }], hidden: [{ later: 'mock_king', in: 2 }],
      advocate: 'marshal', advice: { marshal: 'It\'s a good law. That\'s why I\'d stop it here.' },
      outcome: `Cobb hasn't got it, so the village has a collection. There's money left over. They've bought him a better crown.` },
  ],
});
decision({
  id: 'mock_king', kind: 'chain', small: true, title: 'Could you throw me out?', scene: 'village', speaker: 'petitioner', speakerName: 'King Cobb',
  text: `It's spring, and Cobb is still king. He gave the crown back at midnight, and in the morning they brought it round again, with a man who had lost a goose. Cobb found the goose. Now they come every day. He has a chair. "I don't know anything," he tells you. "I just ask them what happened. Could you come and throw me out?"`,
  options: [
    { id: 'throw', label: 'Throw him out, with drums', hint: 'It will have to look real.',
      effects: [{ lords: 6 }, { dread: 4 }, { commons: -5 }],
      advocate: 'marshal', advice: { marshal: 'I\'ll bring sixty men and a drum. He seems a nice fellow. I\'ll warn him first.' },
      outcome: `He begs, and you're merciless, and three valleys boo until they are hoarse. He shakes your hand behind the barn. The next day there are seven people outside his house. They understand perfectly, they tell him. They won't call it anything.` },
    { id: 'wage', label: 'Put him on a wage', hint: 'A desk, and a seal, and Fridays off.',
      effects: [{ gold: -15, scale: true }, { commons: 6 }, { lords: -4 }],
      advocate: 'chancellor', advice: { chancellor: 'He does the work of three judges, for turnips. Get him on the books.' },
      outcome: `He has an office, with forms. Within a month they've stopped coming. There's a woman in the next village, they say, a goose girl, and you don't have to write anything down. She just asks you what happened.` },
    { id: 'sit', label: 'Sit by him, and watch', hint: 'It will be noticed which of you has the chair.',
      effects: [{ honor: 5 }, { commons: 4 }, { lords: -7 }],
      outcome: `You bring a stool. He asks them what happened, and then he shuts up. That's all there is to it. On the third day it gets busy, and an old woman comes to you instead, about a wall. You very nearly say something.` },
  ],
});

// ---------------------------------------------------------------------------------------- the eels
decision({
  id: 'eel_marsh', kind: 'petition', act: [1, 2], title: 'That was a grandmother', scene: 'waste', speaker: 'petitioner', speakerName: 'Augustin Clay, engineer',
  when: S => S.t >= 1 && harrow(S), setup: inHarrow,
  text: `Augustin Clay can drain Harrow fen. He has it here, in a tray, with a plug. It would make two thousand acres of wheat. At present there are thirty families in it, catching eels. He has been out there to explain. He rolls up his sleeve, to show you. "That's never an eel," says {marshal}. "No," says Clay. "That was a grandmother."`,
  options: [
    { id: 'drain', label: 'Pull the plug', hint: S => (S.res.grain < 25 ? 'Thirty families, against an empty granary.' : 'Thirty families, against bread for six thousand.'),
      effects: [{ gold: -30, scale: true }, { grain: 32, scale: true }, { commons: -7 }], hidden: [{ later: 'eel_moat', in: 3 }],
      advocate: 'chancellor', advice: { chancellor: 'I\'ve done the sum for eels. It isn\'t long.' },
      outcome: `It goes on a Friday, and you can hear it going until the Monday. The families stand in a row on the edge, with their nets. "Where's it off to?" says the grandmother. Clay hunts about in his tray.` },
    { id: 'leave', label: 'Leave them their mud', hint: 'You will be thanked, in eels.',
      effects: [{ commons: 4 }, { grain: 7 }, { lords: -4 }],
      advocate: 'warden', advice: { warden: 'They were in there before there was a crown. I shouldn\'t think they\'ve noticed it yet.' },
      outcome: `They send a barrel every month, out of gratitude. They send them alive. Cook has come up to ask how grateful you think they're likely to be, and for how long.` },
    { id: 'give', label: 'Drain it, and it\'s theirs', hint: 'None of them has ever held a plough.',
      effects: [{ gold: -45, scale: true }, { grain: 16, scale: true }, { commons: 5 }, { lords: -5 }], hidden: [{ later: 'eel_moat', in: 3 }],
      outcome: `They walk up and down on it for a week, getting used to it staying still. Then they let the whole two thousand acres to Lord Farrant, at a price that makes him ill, and put their boats on a cart.` },
  ],
});
decision({
  id: 'eel_moat', kind: 'chain', small: true, title: 'Nice and deep', scene: 'wall', speaker: 'petitioner', speakerName: 'The grandmother',
  text: S => `The water had to go somewhere. It has gone into your moat. The eels went with the water, and the families have come after the eels. There are thirty boats down there, ` + (winter(S) ? `frozen in, with smoke coming out of them` : `with stovepipes, and a cradle slung from the drawbridge chain`) + `. The grandmother has bitten a sentry, who had asked her to state her business. "Nice and deep," she tells you.`,
  options: [
    { id: 'rent', label: 'Charge them rent, in eels', hint: 'The garrison eats what the moat sends up.',
      effects: [{ grain: 16, scale: true }, { commons: 3 }, { lords: -4 }, { unrest: 4, p: 'seat' }],
      outcome: `It's eel on Monday, and eel pie on Tuesday. On Wednesday it's a jelly, and something in it moves. There's a waiting list now for the forts up north.` },
    { id: 'back', label: 'Put the fen back', hint: 'It\'s mostly a matter of finding the plug.',
      effects: [{ gold: -25, scale: true }, { grain: -14, scale: true }, { commons: 8 }],
      outcome: `Clay does it himself, in tears. Two days later the moat is flat, and there isn't a boat on it. The sentry who was bitten has gone as well. He has left you a note. It's about the granddaughter.` },
    { id: 'swear', label: 'Swear them in as guards', hint: 'They\'ll want to know who they can bite.',
      effects: [{ fort: 1, p: 'seat' }, { gold: -15, scale: true }, { lords: -5 }],
      advocate: 'marshal', advice: { marshal: 'I\'ve paid good money for worse. And they don\'t sleep.' },
      outcome: `They have it in writing: Wardens of the Water. A month later an envoy from Varkald arrives a night early, by himself, in a small boat, to see what your walls are like from below. They return the boat.` },
  ],
});

// ---------------------------------------------------------------------------------------- the barges
decision({
  id: 'grain_ship', kind: 'petition', act: [1, 2], title: 'To see if it fits', scene: 'harbour', speaker: 'petitioner', speakerName: 'Captain Blythe, of Merrow', weight: 3,
  when: S => S.t % 4 === 2 && harrow(S) && S.res.grain >= 34 && status(S, 'merrow') !== 'war', setup: inHarrow,
  text: `A man is carrying a sack of your barley up a plank. "Only the one," says Captain Blythe. "To see if it fits." She has six barges at Harrow bridge, all empty. She'll take your whole harvest, at twice the market, in gold, today, before the river drops. You ask her who wants barley as badly as that. "I've never asked," says the Captain.`,
  options: [
    { id: 'all', label: 'Sell her the harvest', hint: 'The winter is a long way from the bridge.', agenda: 'merrow',
      effects: [{ gold: 125, scale: true }, { grain: -34, scale: true }, { commons: -7 }], hidden: [{ later: 'grain_barges', in: 2 }],
      advice: { chancellor: 'We can always grow barley. I\'ve tried for years to grow gold.' },
      outcome: `They're gone by dark, low in the water. She has left you one sack as a present, with a ribbon round it.` },
    { id: 'half', label: 'Sell her half', hint: 'She will want to choose which half.',
      effects: [{ gold: 60, scale: true }, { grain: -17, scale: true }, { commons: -3 }], hidden: [{ later: 'grain_barges', in: 2 }],
      advocate: 'chancellor', advice: { chancellor: 'Half. I\'m fond of gold, but I have also met February.' },
      outcome: `It turns out that there's a better half. She has got it. What's left in your barn is from the bottom field, where it rained.` },
    { id: 'none', label: 'Not one sack', hint: 'Twice the price. Everyone on the bridge heard it.',
      effects: [{ commons: 5 }, { lords: -5 }],
      advocate: 'marshal', advice: { marshal: 'You can\'t march men on twice the price.' },
      outcome: S => `She has the one sack brought back, and touches her cap. She doesn't go far. That night you can hear a winch working, down at ` + (chose(S, 'lord_in_debt') === 'let' ? `the bank's` : `Lord Farrant's`) + ` landing, until it gets light.` },
  ],
});
decision({
  id: 'grain_barges', kind: 'chain', small: true, title: 'Round the second bend', scene: 'harbour', speaker: 'petitioner', speakerName: 'Captain Blythe, of Merrow', setup: inHarrow,
  text: `Spring, and bread is three times what it was. Captain Blythe has barley to sell. It's good barley. It ought to be, says {chancellor}, who has found your own seal on the sacks. It never went to sea. The barges have been tied up round the second bend since October, under a tarpaulin, with a man to keep the rats off.`,
  options: [
    { id: 'buy', label: 'Buy it back', hint: 'It has had a lovely winter.',
      effects: [{ gold: -90, scale: true, if: (S, c) => c.k !== 'half' }, { gold: -50, scale: true, if: (S, c) => c.k === 'half' }, { grain: 32, scale: true, if: (S, c) => c.k !== 'half' }, { grain: 17, scale: true, if: (S, c) => c.k === 'half' }, { commons: 3 }],
      outcome: `The man who kept the rats off is a Harrowdale man. He lived on fish. He'd been told not to touch a grain of it, and he didn't. On a still day, he says, he could hear the bread queue.` },
    { id: 'seize', label: 'Take it', hint: 'She has a contract. You have the bridge.',
      effects: [{ grain: 24, scale: true }, { rel: -14, house: 'merrow' }, { honor: -5 }, { dread: 3 }],
      advocate: 'marshal', advice: { marshal: 'It\'s got our seal on. I\'d call that lost property.' },
      outcome: `Your men have it off the boats by morning. A bill comes up from the Quay, addressed to you by name. "To winter mooring, barges, six. To one man, with stick."` },
    { id: 'tell', label: 'Tell people where it is', hint: 'Then go to bed early.',
      effects: [{ grain: 18, scale: true }, { commons: 7 }, { rel: -9, house: 'merrow' }, { lords: -5 }, { unrest: 8, p: 'ctx' }],
      outcome: `By midnight half of Harrowdale is in the river. Then they queue up in your yard, soaked, to hand it in. {chancellor} makes it one sack short. A woman puts her hand up. She has brought what's left of the loaf.` },
  ],
});

// ---------------------------------------------------------------------------------------- the wager
decision({
  id: 'insured', kind: 'petition', act: [1, 2], title: 'There is nothing to see', scene: 'council', speaker: 'petitioner', speakerName: 'Aurelia Cope, of the Quay', weight: 3,
  when: S => S.t % 4 === 0 && S.t >= 4 && harrow(S) && status(S, 'merrow') !== 'war', setup: inHarrow,
  text: `"If your barley fails by a third, I pay you a large sum," says Aurelia Cope. "If it doesn't, I keep your small one." She's sorry that there isn't anything to show you. {chancellor} has made her say it three times now, for the pleasure of it. "You'd be betting against your own barley," says {warden}. "In front of it."`,
  options: [
    { id: 'buy', label: 'Pay her the small sum', hint: 'Then you\'ll half hope for hail.', agenda: 'merrow',
      effects: [{ gold: -25, scale: true }, { keepers: -5 }, { rel: 4, house: 'merrow' }], hidden: [{ later: 'insured_count', in: 2 }],
      advice: { chancellor: 'I lose sleep over that barley. It would be pleasant to lose it at a profit.' },
      outcome: `She comes back in June, with rattles for the crows, and a boy to work them. There's a storm one night in July. From the keep you can see a lantern out there, going up and down the rows.` },
    { id: 'no', label: 'The fire minds the barley', hint: 'And charges for it, says {chancellor}, but quietly.',
      effects: [{ keepers: 6 }, { commons: 2 }, { rel: -3, house: 'merrow' }],
      advocate: 'warden', advice: { warden: 'You ask for a harvest. You don\'t lay money on it.' },
      outcome: `"And if the fire goes out?" says Aurelia Cope, turning to a clean page. She could do them a price. {warden} sees her to the gate. You can hear it from the top floor with the shutters closed.` },
    { id: 'market', label: 'Let her try the market', hint: 'Anyone may buy it, on anything.',
      effects: [{ gold: 20, scale: true }, { commons: 3 }, { keepers: -4 }, { honor: -2 }],
      advocate: 'chancellor', advice: { chancellor: 'Let her practise on people who can only lose a cow.' },
      outcome: `She does cows, and thatch, and then she does husbands. There's a man in Tallow Row whose wife has bought him three times over. He has gone to live at his brother's.` },
  ],
});
decision({
  id: 'insured_count', kind: 'chain', small: true, title: 'Less two sacks', scene: 'farm', speaker: 'petitioner', speakerName: 'Aurelia Cope, with a cold',
  text: `Harrowdale's barley has failed. It has failed by a third, less two sacks. Aurelia Cope has counted it herself. She has had a cold since August, from standing in your fields with a rattle. But for those two sacks, she'd owe you the large sum. She has just stepped out for some air. "Ten minutes, I should think," says {chancellor}, to the wall.`,
  options: [
    { id: 'leave', label: 'Two sacks. Bad luck', hint: 'They stay exactly where they are.',
      effects: [{ grain: -8, done: true }, { honor: 7 }, { rel: 6, house: 'merrow' }, { gold: 20, scale: true }],
      outcome: `She sits down on one of them. In fifteen years, she says, she has never come back and found them there. She gives you back what you paid her, out of her own purse, and blows her nose.` },
    { id: 'lose', label: 'Lose two sacks', hint: 'You do keep a great many geese.',
      effects: [{ grain: -8, done: true }, { gold: 100, scale: true }, { honor: -8 }],
      advocate: 'chancellor', advice: { chancellor: 'I might have miscounted. I never have. I feel that I\'m owed one.' },
      outcome: `She counts again. She goes out and has a look at the geese, who are lying down. She pays, in full, in the yard. Next year's price is on the back of the receipt. You'd have to sell her Harrowdale.` },
    { id: 'ask', label: 'Mention it to the farmers', hint: 'Half the large sum would be theirs.',
      effects: [{ grain: -8, done: true }, { gold: 45, scale: true }, { commons: 8 }, { honor: -4 }],
      outcome: `You haven't got to the end of the sentence. An old man is already on his way out past Aurelia Cope, with something under his coat, wishing her a good evening. He's eighty, and it weighs more than he does.` },
  ],
});

// ---------------------------------------------------------------------------------------- the twins
decision({
  id: 'twins', kind: 'petition', act: [1, 2], title: 'Tell him', scene: 'hall', speaker: 'petitioner', speakerName: 'Adam, and also Caleb',
  when: S => S.t >= 2,
  text: `Adam and Caleb are seventy-three. They have one house between them, and one face. They haven't spoken for twenty-six years, and they want it divided. There's a plan. The line goes down the middle of the table, through the stove, and along their mother's bed. "Ask him if he wants the window," says Adam. Caleb says to tell him that he does.`,
  options: [
    { id: 'wall', label: 'Build it, down the line', hint: 'One of them gets the door.',
      effects: [{ gold: -10 }, { honor: 2 }, { commons: 1 }], hidden: [{ later: 'twins_wall', in: 5 }],
      advocate: 'chancellor', advice: { chancellor: 'They\'ve agreed on a plan. It\'s more than this council has done all year.' },
      outcome: `The mason does it in a day, with a brother on each side of him. Caleb asks if it's straight. Adam asks the mason to tell him that it is.` },
    { id: 'lock', label: 'Lock them in together', hint: 'One night, one candle, and a jug.',
      effects: [{ dread: 2 }, { commons: 3 }], hidden: [{ later: 'twins_wall', in: 5 }],
      advocate: 'warden', advice: { warden: 'I\'d a sister I didn\'t speak to. Lock them in. I wish I had been.' },
      outcome: `There isn't a sound until midnight, and then there's a row that wakes the horses. It was about a girl called Annie. In the morning they come out and ask you for a wall. They have agreed where.` },
    { id: 'one', label: 'It is one house', hint: 'Send them home in it.',
      effects: [{ honor: 3 }, { lords: 2 }, { commons: -3 }],
      outcome: `They go home and do it themselves, in chalk. It goes over the table, and the bread, and up the stairs. The dog has been told. It has a name on each side.` },
  ],
});
decision({
  id: 'twins_wall', kind: 'chain', small: true, title: 'It is his side', scene: 'window', speaker: 'petitioner', speakerName: 'Adam, on his own',
  text: (S, c) => `Adam has come by himself. It's a good wall, he has nothing against it. There's a brick out, near the stove. He doesn't know who did that. He sits there in the evenings, and Caleb sits on the other side, and they talk. They had got ` + (c.k === 'lock' ? `back to Annie` : `as far as the wedding`) + `. "He hasn't answered since Thursday," says Adam. "I can't go round. It's his side."`,
  options: [
    { id: 'go', label: 'Go round with him', hint: 'You have two envoys waiting, and a lord.',
      effects: [{ honor: 4 }, { commons: 2 }, { lords: -4 }],
      outcome: `Caleb is in his chair, pulled right up to the wall, with his ear at the gap. Adam stops on the threshold. He's working out what he would have been saying, on Thursday, at about ten. "It was the gutter," he says.` },
    { id: 'paper', label: 'Write him a pass', hint: '"Adam may go round." He wants it sealed.',
      effects: [{ commons: 3 }],
      outcome: `He shows it to people on the road. The neighbours come in the next day, and he's in the other chair, on Caleb's side, with the pass on his knee. He's telling him the end of it. He asks them if they'd mind coming back.` },
    { id: 'down', label: 'Have the wall down', hint: 'It was you that had it built.',
      effects: [{ gold: -10 }, { commons: 4 }, { honor: -2 }],
      outcome: `It's down by noon, all but the last row. There are two chairs, one on each side, back to back and touching, with a wall's width of brick dust between them. Caleb's still in his. Adam sits down in the other one.` },
  ],
});

// ---------------------------------------------------------------------------------------- the window
decision({
  id: 'the_witness', kind: 'petition', act: [1, 2], title: 'Room for two more', scene: 'window', speaker: 'petitioner', speakerName: 'Avice Moon, of Tanners\' Row',
  when: S => S.t >= 2,
  text: `Avice Moon has watched the window across the street for a year, and written it all down. He comes in at six. They have supper. She laughs. He bolts the door. They have supper. In April it stops saying "they". Avice hasn't remarked on that. She only wants to hand it in. "I've room for two more windows," she says.`,
  options: [
    { id: 'knock', label: 'Go and knock', hint: 'Turn back to April.',
      effects: [{ honor: 4 }, { dread: 2 }, { lords: -2 }],
      advocate: 'marshal', advice: { marshal: 'I\'ll bring two men and a spade. I hope I\'m wrong.' },
      outcome: `He opens it straight away. His wife? At her sister's, and well. She'd got so that she couldn't swallow. "It's her over the road," he says. "She never draws the curtain." You turn round. Avice waves.` },
    { id: 'keepers', label: 'Send it to the Keepers', hint: 'They\'ve been asking for just such a person.', agenda: 'sarn',
      effects: [{ keepers: 8 }, { rel: 5, house: 'sarn' }, { commons: -6 }], hidden: [{ later: 'witness_books', in: 3 }],
      advice: { whisperer: 'The Keepers have nothing but time. Let them read it, and tell us what matters.' },
      outcome: `They are so pleased. They've given her a candle, and a room over the market, with a better window. She asks them what it is that she should be watching for. They tell her that she'll know.` },
    { id: 'pay', label: 'Pay her for two more', hint: 'She is cheap, and she never goes out.',
      effects: [{ gold: -8 }, { dread: 7 }, { commons: -5 }], hidden: [{ later: 'witness_books', in: 3 }],
      outcome: `She buys a better chair. Within a week the whole of Tanners' Row is drawing its curtains at noon. She has written down in what order.` },
    { id: 'burn', label: 'Burn it', hint: 'She\'ll have made a copy.',
      effects: [{ commons: 4 }, { keepers: -4 }],
      advocate: 'whisperer', advice: { whisperer: 'I do this for a living, and I\'d be ashamed of it. Burn it.' },
      outcome: `She stands by the grate until the last page has gone. She asks you the time. Then she takes out a pencil.` },
  ],
});
decision({
  id: 'witness_books', kind: 'chain', small: true, title: 'By the window opposite', scene: 'council', speaker: 'whisperer',
  text: (S, c) => (c.k === 'keepers' ? `The Keepers praised one book in chapel, and it got about.` : `You paid for one book, and it got about.`) + ` Now there are seven hundred, in sacks, on the council table: every window in Cinderfell, by the window opposite. {whisperer} has read a sackful. It's mostly supper. Avice Moon is in there as well. The man across the street has put down, to the minute, whenever she writes something down.`,
  options: [
    { id: 'burn', label: 'Burn them in the square', hint: 'It will take all night, and they\'ll all come.',
      effects: [{ commons: 7 }, { keepers: -5 }, { dread: -3 }],
      advocate: 'whisperer', advice: { whisperer: 'I\'ve learned one thing from them. Everyone in this town eats turnips and is frightened.' },
      outcome: `The whole town turns out, to be sure that theirs goes in. Avice Moon is next to the man from across the street. She tells him that he had her down wrong for the Tuesday.` },
    { id: 'read', label: 'Read them all', hint: 'You would know everything about everyone.', agenda: 'sarn',
      effects: [{ dread: 9 }, { gold: 25, scale: true }, { commons: -8 }],
      advice: { whisperer: 'They\'ve brought it to you themselves. It would be rude not to, and useful.' },
      outcome: `It takes you a month. You know who drinks, and who cries, and what the baker keeps in the cupboard. There is one about your own window. It's the thinnest of them all. "Reads," it says. "Reads. Reads. Reads."` },
    { id: 'give', label: 'Hand each to its window', hint: 'They\'ll find out what they look like.',
      effects: [{ honor: 5 }, { commons: 2 }, { unrest: 10, p: 'seat' }],
      outcome: `There are three fights and a wedding. An old man at the end of Tallow Row gets his, and takes it in, and shuts the door. "Lays two places, every night," it says. He hadn't known that he was still doing that.` },
  ],
});

// ---------------------------------------------------------------------------------------- the hat
decision({
  id: 'godless_carter', kind: 'petition', act: [1, 2], title: 'Show me the law', scene: 'shrine', speaker: 'petitioner', speakerName: 'Clegg, a carter',
  when: S => S.t >= 1,
  text: `Clegg the carter won't take his hat off to the Flame. Two Keepers have dragged him in to be whipped or saved, whichever you have time for. On the way he called them something that they've had to write down. Clegg beats his mules. He owes money to a child. "Show me the law," says Clegg. {chancellor} has been hunting since breakfast. There isn't one.`,
  options: [
    { id: 'free', label: 'No law. Let him go', hint: S => (flag(S, 'vow') === 'keeper' ? 'You swore an oath to that fire. He\'ll mention it.' : 'He\'ll be unbearable. He already is.'),
      effects: [{ honor: 6 }, { commons: 2 }, { keepers: -8 }], hidden: [{ later: 'carter_hats', in: 3 }],
      advocate: 'chancellor', advice: { chancellor: 'He\'s right. I have never been so sorry to find nothing.' },
      outcome: `He tells you, on his way out, that your stairs are a disgrace and he's lost a morning's work. The child is waiting for him in the yard, with her hand out. He walks round her.` },
    { id: 'whip', label: 'Whip him, for the word', hint: 'There is a law about words.',
      effects: [{ keepers: 7 }, { dread: 4 }, { honor: -5 }, { commons: -2 }],
      outcome: `He counts them, out loud. At twelve the constable loses his place, and Clegg tells him to start again. There isn't a soul in that crowd who can stand him. One after another they have put their hats back on.` },
    { id: 'send', label: 'Send him to Dawnspire', hint: 'A month, at the Luminary\'s own table.', agenda: 'sarn', req: S => (!status(S, 'sarn') ? 'There is no table at Dawnspire any more.' : standsIn(S, 'sarn') ? 'The Luminary isn\'t at Dawnspire. He is here.' : null),
      effects: [{ keepers: 7 }, { rel: 7, house: 'sarn' }, { commons: -4 }],
      advice: { whisperer: 'No whip, and no song about it. Just a month of people being kind.' },
      outcome: `He comes home in white. He's the same man, the other way up. In his first week he reports his neighbours, his mother, both of the Keepers who arrested him, and a mule.` },
  ],
});
decision({
  id: 'carter_hats', kind: 'chain', small: true, title: 'On a cushion', scene: 'hall', speaker: 'petitioner', speakerName: 'Clegg, bareheaded',
  text: `There are two hundred of them, and they call themselves the Hats. They meet on market days, covered, to hear the sayings of Clegg, of which there are six. Last week a man took his off, to scratch, and they threw him in the pond. It was Clegg. "They've kept it," he says. "They've got it on a cushion. I want them banned."`,
  options: [
    { id: 'ban', label: 'Ban the Hats', hint: 'It\'s the only thing they haven\'t got.',
      effects: [{ keepers: 8 }, { lords: 3 }, { dread: 3 }, { commons: -7 }],
      advocate: 'marshal', advice: { marshal: 'Two hundred men with a grievance and a uniform. That\'s a company, that is.' },
      outcome: `By the next market day there are two thousand. They have a martyr now, and a song about him. The martyr has come to see you. He'd like to know what he gets for it.` },
    { id: 'leave', label: 'There is still no law', hint: 'The Keepers will have to walk past them.',
      effects: [{ honor: 4 }, { commons: 4 }, { keepers: -8 }],
      advocate: 'whisperer', advice: { whisperer: 'Leave them be. They\'ve got to the stage of electing a treasurer.' },
      outcome: `They split, inside the month, over brims. Each lot has its own pond.` },
    { id: 'fetch', label: 'Get him his hat back', hint: 'In person. Through two hundred of them.',
      effects: [{ dread: 3 }, { keepers: 3 }, { lords: 2 }, { commons: -4 }],
      outcome: `You walk in and take it off the cushion. It's greasy. You give it to Clegg, and he puts it on, in front of all of them. The Hats confer. It doesn't suit him, says their treasurer. It suited the other fellow better.` },
  ],
});

wall({ who: 'Connie', when: S => !!chose(S, 'bell_flood'), text: 'Connie has the gate bell. She sent a boy to every house first, to say that this time it is meant.' });
wall({ who: 'Abigail', when: S => chose(S, 'stones_survey') === 'hire', text: 'Abigail has chalked out the wall. You have eight yards. Lord Farrant has twelve, and has been told not to move.' });
wall({ who: 'Benedict\'s sisters', when: S => chose(S, 'doors_boy') === 'law', text: 'Benedict\'s two sisters have come. They have gone and stood as far from you as the wall allows.' });
wall({ who: 'Bennet', when: S => chose(S, 'hangman_trap') === 'six', text: 'They have pulled up Bennet\'s floor to shore the gate. It is good oak. It had been used fifty-three times.' });
wall({ who: 'Clem', when: S => chose(S, 'hoard_dug') === 'cellar', text: 'Clem is on the cellar door. He\'s not to tell them the password. What if they ask nicely, he says.' });
wall({ who: 'the bank\'s valleys', when: S => chose(S, 'bank_valley') === 'sell', text: 'There is no one here from the two valleys that you sold. Miss Bray has written. It isn\'t in the contract.' });
wall({ who: 'Cobb', when: S => chose(S, 'mock_king') === 'sit' || chose(S, 'mock_king') === 'wage', text: 'Cobb is by the gate, without a spear. When they get here, he says, he\'s going to ask them what happened.' });
wall({ who: 'the grandmother', when: S => chose(S, 'eel_moat') === 'swear', text: 'The grandmother has the postern, and all her teeth. She has told the men on each side of her to stand back.' });
wall({ who: 'Adam', when: S => !!chose(S, 'twins_wall'), text: 'Adam has the end of the wall. He has kept a space next to him, and tells it what is going on.' });
wall({ who: 'Avice', when: S => ['keepers', 'pay'].includes(chose(S, 'the_witness')), text: 'Avice Moon has a window over the gate, and a clean book. She has written the date, and "They come in at".' });
