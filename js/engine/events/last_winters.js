// Petitions for the last act: what people came about, in the two years when they thought that it was the end.
// Invented names begin with T to Z. The realm always knows that it is coming; flag 'told_realm' says whether it knows what the fire does.
import { decision, wall } from '../events.js';
import { chose, flag, winter } from '../data/storylib.js';

const told = S => !!(flag(S, 'told_realm') || flag(S, 'told_late'));
const late = S => S.t >= 28;
const far = S => flag(S, 'stand') === 'lastlight';

// ---------------------------------------------------------------------------------------- the lease
decision({
  id: 'mill_lease', kind: 'petition', act: [3], title: 'Ninety-seven years and a bit', scene: 'council', speaker: 'petitioner', speakerName: 'Titus Amory, a miller',
  when: late,
  text: S => `Titus Amory took a mill from you on a ninety-nine-year lease, and paid it all down. He has had a year and eight months. ` + (flag(S, 'stand') === 'burned' ? `Then you burned the valley that it was in.` : `Now he's been up on the wall, and done the sum.`) + ` He wants the rest of his money back. "It's not that I don't have every confidence," says Titus. There's a queue behind him. They've all brought their papers.`,
  options: [
    { id: 'pay', label: 'Pay him the difference', hint: 'And then the next man.',
      effects: [{ gold: -70, scale: true }, { commons: 6 }, { honor: 4 }],
      outcome: `He counts it twice, and thanks you. Now he's a man with a bag of gold in a town with nothing to buy. He walks about with it for three days. Then he comes back, and asks what you'd want for a mill.` },
    { id: 'hold', label: 'A lease is a lease', hint: 'He can have it. All of it.',
      effects: [{ commons: -5 }, { do: 'ready', k: 'host', n: 4 }],
      advocate: 'chancellor', advice: { chancellor: 'Clause six, {grace}. "Fire, flood, and the end of the world." I put that in myself.' },
      outcome: `He's on the wall every night after that, with a billhook, in a filthy temper. He has paid for ninety-seven years and four months, he tells anyone who'll listen. He's having them.` },
    { id: 'sell', label: 'Put it up for sale', hint: 'It would have to be an optimist.',
      effects: [{ gold: 15, scale: true }, { do: 'ready', k: 'folk', n: 3 }],
      outcome: `It goes in the first minute, to a girl of twenty with paint on her nose. By the evening they've sold the whole queue's. It gets about the town. People stop one another in the street to say that there's a run on leases.` },
  ],
});

// ---------------------------------------------------------------------------------------- the wedding
const next = S => (S.t % 4 ? 'spring' : 'summer');
decision({
  id: 'both_of_them', kind: 'petition', act: [3], title: 'Both of them', scene: 'shrine', speaker: 'petitioner', speakerName: 'Zella Marsh',
  when: late,
  text: S => `Zella Marsh wants to get married, she can't decide, and there isn't time. So it's both of them. They've talked it over, the three of them, and they don't mind. Wilf is on the left. The other one's Wystan. He's got a cake. "It's only until the ${next(S)}," says Zella. The Keeper has gone to stand in the vestry with his face to the wall.`,
  options: [
    { id: 'both', label: 'Marry the three of them', hint: 'You could do it yourself. The Keeper won\'t.',
      effects: [{ commons: 6 }, { keepers: -7 }, { do: 'ready', k: 'folk', n: 3 }],
      advocate: 'whisperer', advice: { whisperer: 'They are doing it already, {grace}. All that they want is the cake.' },
      outcome: `It's the shortest service on record, because you're making it up. Wilf cries. Wystan holds his hand. By the end of the month there have been sixteen more threes, and a party of five from Tanners' Row, who say that it's mainly for the heating.` },
    { id: 'one', label: 'Tell her to choose', hint: 'They have both got clean shirts on.',
      effects: [{ keepers: 5 }, { commons: -4 }],
      outcome: `She shuts her eyes, turns round three times, and points at the Keeper. She has another go. It's Wystan. Wilf gives a speech, and gets most of the way through it. That winter he sleeps on their floor, across the door, in case.` },
    { id: 'after', label: S => 'Ask her in the ' + next(S), hint: S => 'She has just told you what she thinks of the ' + next(S) + '.',
      effects: [{ lords: 3 }, { do: 'ready', k: 'host', n: 3 }],
      advocate: 'marshal', advice: { marshal: 'I\'d get two good men out of it. Neither would be the one who ran.' },
      outcome: `They're both on the north wall by nightfall, one each side of the gate. Neither will go off duty before the other. She takes them up their supper in one dish, with two spoons, and stands there while they eat it.` },
  ],
});

// ---------------------------------------------------------------------------------------- the charms
decision({
  id: 'half_a_charm', kind: 'petition', act: [3], title: 'It comes in halves', scene: 'village', speaker: 'petitioner', speakerName: 'Zebedee Crisp, with a tray',
  when: late,
  text: S => `Zebedee Crisp is selling the garrison a charm against ` + (told(S) ? `the cold ones` : `whatever's coming`) + `, at a week's pay. It's a bit of tin. It comes in two halves, and it only works while the halves are touching. You have to buy it with a friend, and then you have to stay next to him, all night, if need be. "It's so they'll buy two," says Zebedee.`,
  options: [
    { id: 'buy', label: 'Buy the tray', hint: 'A half for everyone in Cinderfell.',
      effects: [{ gold: -45, scale: true }, { commons: 5 }, { do: 'ready', k: 'folk', n: 5 }],
      advocate: 'warden', advice: { warden: 'It\'s wicked rubbish, and I want one in every bed in this town by Sunday.' },
      outcome: `They're handed out at the well, and you can only have one if you come with someone. Widows go off with corporals. There's an old man at the end, by himself, with his hand out. Zebedee Crisp gives him the other half of his own.` },
    { id: 'whip', label: 'Tell them it\'s tin', hint: 'A week\'s pay is a week\'s pay.',
      effects: [{ honor: 5 }, { lords: 3 }, { commons: -3 }],
      advocate: 'marshal', advice: { marshal: 'He\'s had six hundred weeks\' pay off my lads. I\'d have him up on a post.' },
      outcome: `You read it out on parade: tin, a tinker, a trick. They hear you out. "Yes, {grace}," says a corporal. That evening you go round the posts, and they're all standing in twos, with their arms touching, admiring the view.` },
    { id: 'tax', label: 'Take a third of it', hint: 'He would have settled for half.',
      effects: [{ gold: 50, scale: true }, { honor: -6 }, { do: 'ready', k: 'host', n: 2 }],
      outcome: `He has your crest put on them, "by appointment", and the price goes up. By the new moon a half is worth more than a horse. There's a man in the cells who stole one. He'd like to know if you've caught the other fellow.` },
  ],
});

// ---------------------------------------------------------------------------------------- the lords
decision({
  id: 'southern_cousins', kind: 'petition', act: [3], title: 'A short visit', scene: 'dawn', speaker: 'petitioner', speakerName: 'Lord Cade',
  when: late,
  text: `It's five in the morning, and there are twenty-three carriages at the south gate, with rags tied round the wheels. Lord Cade had been hoping to catch you before you were up. They've all got cousins in the south, it turns out, and they feel that they've neglected them. Lady Denholm is wearing every dress she owns. She can't get her arms down.`,
  options: [
    { id: 'keys', label: 'Ask for their house keys', hint: 'Then they can go and see their cousins.',
      effects: [{ lords: -4 }, { commons: 7 }, { do: 'ready', k: 'grain', n: 4 }],
      advocate: 'chancellor', advice: { chancellor: 'I have been in Lord Cade\'s cellar. One could hold out in there until midsummer.' },
      outcome: `They unhook them, without a word. That night there are two hundred people from the north villages asleep in Lord Cade's house. They've been careful. They've put the good towels away in a drawer, and are drying themselves on the curtains.` },
    { id: 'shut', label: 'Shut the gate', hint: 'You would have them all winter.',
      effects: [{ lords: -9 }, { do: 'ready', k: 'host', n: 5 }],
      advocate: 'marshal', advice: { marshal: 'That\'s sixty coachmen, {grace}. Coachmen can hit a wasp.' },
      outcome: `Lord Cade gets down and inspects the wall, since he's here. That tower's in the wrong place, he says. He ought to know. His grandfather was paid to put it there. By noon he has his sleeves rolled up, and is unbearable.` },
    { id: 'wave', label: 'Wave them off', hint: 'With a letter to each of the cousins.',
      effects: [{ lords: 6 }, { commons: -7 }, { do: 'ready', k: 'allies', n: 4 }],
      outcome: `Each letter thanks a cousin for the hundred men that he's sending. Lady Denholm's cousin reads his out at dinner, to a full table, before he has seen where it's going. They clap him. He sends the men. They look puzzled.` },
  ],
});

// ---------------------------------------------------------------------------------------- two feet of ditch
decision({
  id: 'two_feet', kind: 'petition', act: [3], title: 'Two feet of ditch', scene: 'hall', speaker: 'petitioner', speakerName: 'Thaddeus Vole, seventy-nine',
  when: late,
  text: `"It's MINE!" shouts Thaddeus Vole. He and Urswick Penn have been at law since before you were born, over two feet of ditch. It'll be settled this week if it's the last thing they do, and they've both worked out that it may be. He can't walk. His own sons are on the wall, so Urswick's boys have carried him here, in a chair.`,
  options: [
    { id: 'his', label: 'Give it to Thaddeus', hint: 'He has the better map. Urswick has the better manners.',
      effects: [{ honor: 5 }, { lords: 3 }, { commons: -3 }],
      outcome: `Urswick Penn shakes his hand. He's dead by the Sunday, of nothing in particular. They carry Thaddeus out every morning to his two feet of ditch, and he shouts across it, and has to wait to hear if there's anything back.` },
    { id: 'dig', label: 'Dig the town ditch there', hint: 'It is in about the right place.',
      effects: [{ mat: -12, scale: true }, { do: 'ready', k: 'walls', n: 4 }],
      advocate: 'marshal', advice: { marshal: 'It would have to go somewhere. And I\'d get to stop hearing about it.' },
      outcome: `It's twelve feet deep, with stakes in, right along the line of it. They've each had a chair brought out, and they sit on the two edges, bawling at the diggers. It's being done a great deal better, they both say, on their own side.` },
    { id: 'summer', label: 'Say you\'ll see it dry', hint: 'In August, with the water down.',
      effects: [{ honor: -3 }, { do: 'ready', k: 'folk', n: 3 }],
      advocate: 'chancellor', advice: { chancellor: 'I should be sorry to lose the case, {grace}. It has paid for the roof.' },
      outcome: `It's a disgrace, says Thaddeus. It's a scandal, says Urswick. They go off on the one cart to write you a letter. It comes on the Friday, in two hands, and it's extremely rude. They'll both be there in August, it says.` },
  ],
});

// ---------------------------------------------------------------------------------------- the coward
decision({
  id: 'ways_out', kind: 'petition', act: [3], title: 'He has looked into it', scene: 'wall', speaker: 'petitioner', speakerName: 'Urban Tranter, deserter',
  when: late,
  text: `Urban Tranter has run away three times since the autumn, and twice he came back by himself, because it was raining. {marshal} has got a rope ready. "I'm a coward," says Urban. "I've never said I wasn't. I've looked into it." There are five places where a man can get out through your wall, it seems. {marshal} knew about one.`,
  options: [
    { id: 'hang', label: 'Hang him', hint: 'It would be the third man this month.',
      effects: [{ dread: 6 }, { lords: 4 }, { do: 'ready', k: 'walls', n: -2 }],
      advocate: 'marshal', advice: { marshal: 'I like him. That\'s what is the matter with it. They all like him.' },
      outcome: `He's no trouble. It isn't as bad as he'd been expecting, he says, on the way up. Six more men go over the next month. They must be getting out somewhere.` },
    { id: 'show', label: 'Make him show you', hint: 'All five. Then bricks.',
      effects: [{ do: 'ready', k: 'walls', n: 5 }, { mat: -8, scale: true }], hidden: [{ later: 'tranters_door', in: 1 }],
      outcome: `He counts them off on his fingers, and puts one down again. He shows you four. The masons do them that afternoon. Urban holds the bucket. He's gone a bad colour.` },
    { id: 'captain', label: 'Put him in charge', hint: 'He has thought about nothing else for a year.',
      effects: [{ lords: -5 }, { commons: 3 }, { do: 'ready', k: 'walls', n: 4 }],
      advocate: 'whisperer', advice: { whisperer: 'Ask the mouse where the holes are, {grace}. My mother always did.' },
      outcome: `Every night he goes round trying to get out, and wherever he can he has it bricked up. He has never been so good at anything. In a month he comes to report. He's as white as a plate. "I'm stuck," says Urban Tranter.` },
  ],
});
decision({
  id: 'tranters_door', kind: 'chain', title: 'Like a neighbour', scene: 'snow', speaker: 'marshal',
  text: `There was a fifth. It's an old drain door, behind the tannery, no higher than your waist, and the bolt's on the inside. The tanners heard it last night, and the night before. It's on the other side. It isn't loud, they say. It knocks three times, and then it waits, like a neighbour. You've come down to hear for yourself. It's doing it now.`,
  options: [
    { id: 'brick', label: 'Brick it up', hint: 'The mason has been sick, but he says that he can.',
      effects: [{ do: 'ready', k: 'walls', n: 4 }, { commons: -2 }],
      advocate: 'marshal', advice: { marshal: 'Double thickness, {grace}. And I\'ll stand here while it\'s done. You needn\'t.' },
      outcome: `It goes on knocking the whole time that he's working. Three, and a wait. He's laying in time with it, and can't seem to stop. When the last one's in you can't hear anything, and he asks you if you can still hear it.` },
    { id: 'back', label: 'Knock back', hint: 'Three. It would only be polite.',
      effects: [{ dread: -3 }, { do: 'ready', k: 'folk', n: 3 }],
      outcome: `You use your knuckles. There's a wait. Then there are three from the other side, lower down, and softer. You try two. Two. Urban Tranter is on a barrel with his hands over his ears. "I used to say good night to it," he says.` },
    { id: 'open', label: 'Draw the bolt', hint: 'Twelve men, with their arrows on the string.',
      effects: [{ honor: 4 }, { do: 'ready', k: 'walls', n: -2 }, { do: 'ready', k: 'folk', n: 4 }],
      outcome: `Nothing's there but snow, and a place worn in it by the door, about the size of a child sitting down. {marshal} puts a hand on the bricks, and leaves it there. They're warm. It's where the tannery flue goes up.` },
  ],
});

// ---------------------------------------------------------------------------------------- the last of the butter
decision({
  id: 'last_butter', kind: 'petition', act: [3], title: 'Not with sawdust', scene: 'kitchen', speaker: 'petitioner', speakerName: 'Thirza Tapp, a baker',
  when: late,
  text: `Thirza Tapp throws a loaf at your wall. The loaf's all right. It's the wall that's chipped. "SAWDUST!" she shouts. "I'm not going into the ground with THAT in the window!" She has butter hidden, and honey, and the last white flour in the March. She wants to use all of it, on one day, on cake. {chancellor} is right behind her, with the figures.`,
  options: [
    { id: 'cake', label: 'Let her bake it', hint: 'It would do three weeks\' bread.',
      effects: [{ grain: -14, scale: true }, { commons: 6 }, { do: 'ready', k: 'folk', n: 5 }],
      outcome: `They can smell it at Candle Ford. There's a slice each for the whole town, and people carry it home and eat it with the door shut. A month later one's still going round the north wall, in a tin. They only smell it.` },
    { id: 'sawdust', label: 'Sawdust', hint: 'It is clean. It is beech.',
      effects: [{ grain: 14, scale: true }, { commons: -5 }, { do: 'ready', k: 'grain', n: 4 }],
      advocate: 'chancellor', advice: { chancellor: 'One part in five, {grace}. I\'ve eaten it since Tuesday. One feels like a door.' },
      outcome: `She does it to the ounce, and she stamps your name on every loaf. A man on the east stair is hit by one, and is off his feet for a week. {marshal} has asked for two hundred, a day old, for the north side.` },
    { id: 'seize', label: 'Take it for the stores', hint: 'Butter keeps. So does honey.',
      effects: [{ lords: 4 }, { commons: -4 }, { do: 'ready', k: 'grain', n: 3 }],
      outcome: `The constables have it all carried up by noon. She stands in the road outside, and gives out the recipes, at the top of her voice, one after another, to a large crowd with its eyes shut.` },
  ],
});

// ---------------------------------------------------------------------------------------- the estimate
decision({
  id: 'the_estimate', kind: 'petition', act: [3], title: 'To the nearest fifty', scene: 'field', speaker: 'petitioner', speakerName: 'Yorath Spode, gravedigger',
  when: S => !winter(S),
  text: S => `Yorath Spode has the burying ground, and he wants a number from you. The earth's soft now. In winter it takes him a day to do one. So he'd as soon get ahead. He won't hold you to it. The nearest fifty would do. ` +
    (told(S) ? `"And do I count theirs?" says Yorath. "I'd been told that they were only people."` : `"My father had the Eskarne year," he says. "They wouldn't tell him. He was behind until June."`),
  options: [
    { id: 'number', label: 'Tell him three hundred', hint: 'You will have said it out loud.',
      effects: [{ honor: 4 }, { commons: -4 }, { do: 'ready', k: 'grain', n: 5 }],
      outcome: `He does them in rows, with planks over, and people walk out to see. It's Cook who thinks of the turnips. They keep beautifully down there. If Yorath Spode wants to go and be proud of them he has to ask her for the key.` },
    { id: 'none', label: 'Tell him none', hint: 'He has done this for thirty years.',
      effects: [{ commons: 6 }, { honor: -2 }],
      outcome: `"Right you are," says Yorath. He goes home. He gets up again at two in the morning, and digs, with a cloth over the lantern. All along that side of the town people are lying in bed, listening to him being tactful.` },
    { id: 'trench', label: 'One long one', hint: 'Along the north side, outside the wall.',
      effects: [{ dread: 4 }, { commons: -5 }, { do: 'ready', k: 'walls', n: 5 }],
      advocate: 'marshal', advice: { marshal: 'Eight feet deep. What it isn\'t wanted for one way it\'ll do for the other.' },
      outcome: `It's a ditch, you tell them. The men who are digging it say, "Yes, {grace}." They make a lovely job of it. The sides are dead straight. At one end they've left a flat place, about a yard square, for the Keeper to stand.` },
  ],
});

// ---------------------------------------------------------------------------------------- the hiding places
const away = S => ['maud', 'hollin'].indexOf(flag(S, 'children')) >= 0;
decision({
  id: 'hiding_places', kind: 'petition', act: [3], title: 'Under is sold', scene: 'kitchen', speaker: 'petitioner', speakerName: 'Tabitha, ten',
  when: late,
  text: S => `There's a carter in the big clock. There are two sisters in the bread oven, and Cook wants it. They say they've paid. It's a spoon a night, to Tabitha, who is ten, ` +
    (away(S) ? `and went off with the other children, and came back, on business, under a tarpaulin.` : `and has found sixty-three good hiding places, all of them in your house.`) + ` You ask about your own room. "Under the bed's sold," says Tabitha. "You could have on top."`,
  options: [
    { id: 'list', label: 'Buy the whole list', hint: 'She wants gold for that. No spoons.',
      effects: [{ gold: -30, scale: true }, { do: 'ready', k: 'folk', n: 5 }],
      advocate: 'whisperer', advice: { whisperer: 'I have been here for years, {grace}, and I had fifty-eight.' },
      outcome: `She writes it out, with the price next to each. {marshal} reads it through, and gets up, and goes to see about the one behind the armoury. You could get a company in there. You could get one out, too. It opens on the river.` },
    { id: 'spoons', label: 'Make her pay them back', hint: 'It is your house. They are mostly your spoons.',
      effects: [{ honor: 3 }, { grain: -10, scale: true }, { commons: 5 }],
      outcome: `She does it that evening, house by house. The crown has closed her down, she says, and wants to do it all itself, for nothing, for everybody. By suppertime there are three hundred people in the yard, with their bedding, asking which cupboard.` },
    { id: 'one', label: 'Ask for one for yourself', hint: 'She would have to think.',
      effects: [{ gold: -5 }, { do: 'ready', k: 'host', n: -2 }, { do: 'ready', k: 'folk', n: 4 }],
      outcome: `There's one that she hasn't told anyone about. It's behind the panelling, on the back stair. You can see out and they can't see in. There's a cushion there already. It's green. You'd forgotten that it was green. That one's free, she says.` },
  ],
});

// ---------------------------------------------------------------------------------------- the paper
decision({
  id: 'whatever_she_asks', kind: 'petition', act: [3], title: 'Whatever she asks', scene: 'village', speaker: 'petitioner', speakerName: 'Ursula Wragg, laundress',
  when: late,
  text: `A laundress once fished your grandfather out of a river, and he gave her a paper. "Whatever she asks, once." It has his seal on it. Her daughter has kept it for fifty years, and today she's asking. She wants her grandson off the north wall. The queue for the well has gone quiet. They've all got people up there.`,
  options: [
    { id: 'pay', label: 'Honour the paper', hint: 'Only him. They will all be watching him come down.',
      effects: [{ honor: 8 }, { commons: -8 }],
      outcome: `He's sent for. He hears what it is in front of his whole company. "I'm not going," he says. "I know you're not," says Ursula Wragg. "What do you think I wanted the paper for?" It takes six of them to carry him down.` },
    { id: 'no', label: 'He stays where he is', hint: 'It is your grandfather\'s word, not yours.',
      effects: [{ honor: -8 }, { commons: 4 }, { do: 'ready', k: 'host', n: 3 }],
      advocate: 'marshal', advice: { marshal: 'He\'s no use. But if I let him go I\'ve no answer for the next one.' },
      outcome: `She puts it away in her front. He had a lovely hand, your grandfather, she says. After that she goes up there herself. She stands next to the boy, every day, with a mangle handle. He has asked if she could be moved.` },
    { id: 'other', label: 'Offer her something else', hint: 'It says whatever. She might like a house.',
      effects: [{ honor: 3 }, { commons: 2 }, { lords: -4 }], hidden: [{ flag: 'wragg_boy' }],
      outcome: `She has a think. All right, she says. Then he's to stand next to you, on the night, wherever you are. The whole queue does the sum, and nods. He has been at your elbow since Thursday. He breathes through his mouth.` },
  ],
});

// ---------------------------------------------------------------------------------------- the duel
decision({
  id: 'first_of_may', kind: 'petition', act: [3], title: 'About a hat', scene: 'snow', speaker: 'marshal',
  when: late,
  text: `Young Lord Thorold and young Lord Valery mean to kill each other at dawn, on the north wall. It's about a hat. Thorold said something, a year ago. {marshal} has given them a gate each, and needs both of them alive. You've been got out of bed to ask Thorold why now. "Well," he says, "I'd sooner that it was someone I knew."`,
  options: [
    { id: 'may', label: 'Not until May', hint: 'The first, at noon. You will drop the handkerchief.',
      effects: [{ lords: 4 }, { do: 'ready', k: 'host', n: 4 }], hidden: [{ flag: 'duel_in_may' }],
      advocate: 'marshal', advice: { marshal: 'Make them wait. I\'d fight like a badger, with Valery to look forward to.' },
      outcome: `It's the only thing that anyone has got down for May. They call on each other daily, to make sure. When Valery gets a cough, Thorold sits up with him all night. He's not having him die of THAT, he tells the physician.` },
    { id: 'now', label: 'Let them get on', hint: 'You are up now.',
      effects: [{ lords: 6 }, { honor: 2 }, { do: 'ready', k: 'host', n: -3 }],
      outcome: `Neither of them can see. Thorold gets Valery through the arm, by accident, and is sick. Valery has to hold his head for him. They've got three good arms between them now, they say, and could they possibly share a gate?` },
    { id: 'hat', label: 'Send for the hat', hint: 'It ought to be looked into.',
      effects: [{ commons: 6 }, { lords: -5 }, { do: 'ready', k: 'folk', n: 2 }],
      outcome: `It goes round the garrison on the end of a pike, and they vote. Thorold was right about it. Valery wears it on the wall from that day on, in all weathers, out of spite, holding it on with both hands.` },
  ],
});

// ---------------------------------------------------------------------------------------- a penny a day
decision({
  id: 'penny_a_day', kind: 'petition', act: [3], title: 'Nothing on Tuesday', scene: 'wall', speaker: 'whisperer',
  when: late,
  text: S => `Nothing has happened on the wall since Tuesday. Nothing happened on Tuesday. They've named the rats. So now Corporal Tuck is running a book on which day it comes, at a penny a day. {whisperer} has been reading it, though not for the money. ` +
    (far(S) ? `A man up at Lastlight has bought the same week, every payday, and he keeps on paying more.` : `A boy on the north tower has bought up one whole week, and has borrowed money to do it.`),
  options: [
    { id: 'who', label: 'Ask him how he knows', hint: 'He has the best eyes on the wall.',
      effects: [{ dread: 2 }, { gold: -8 }, { do: 'ready', k: 'walls', n: 4 }],
      advocate: 'whisperer', advice: { whisperer: 'People tell a bookmaker what they\'d never tell a captain. I should have thought of it.' },
      outcome: `He hadn't liked to bother you. There's a line of trees on the last ridge, that's all, and he counts them. There used to be sixty. He has worked it out on a door. {marshal} has the door taken off, and brought down.` },
    { id: 'buy', label: 'Buy a day yourself', hint: 'There is one that hasn\'t sold.',
      effects: [{ honor: -4 }, { commons: 7 }, { do: 'ready', k: 'host', n: 2 }],
      outcome: `You buy "Never." It's a penny. Corporal Tuck asks if you've heard something. You aren't allowed to say, you tell him. By dark it's changing hands for two shillings, and they're singing on the north tower.` },
    { id: 'shut', label: 'Shut the book', hint: 'They would have to go back to the rats.',
      effects: [{ lords: 4 }, { honor: 2 }, { do: 'ready', k: 'host', n: -3 }],
      outcome: `He shuts it, and gives everyone their pennies back. Now there's only the wall. On the third day two companies come to blows over whose turn it is to carry a bucket. It hasn't got anything in it.` },
  ],
});

// ---------------------------------------------------------------------------------------- the last evening
wall({ who: 'Titus Amory', when: S => chose(S, 'mill_lease') === 'hold', text: 'Titus Amory has a billhook, and ninety-seven years. He has brought the lease, in case anyone wants to see it.' });
wall({ who: 'Zella', when: S => chose(S, 'both_of_them') === 'both', text: 'Zella Marsh has one of them on each side of her. It\'s the warmest place on the wall. There\'s a queue.' });
wall({ who: 'The tin charms', when: S => chose(S, 'half_a_charm') === 'buy', text: 'They\'re all standing in twos, right along the wall, with a bit of tin held between them.' });
wall({ who: 'Urban Tranter', when: S => chose(S, 'ways_out') === 'captain', text: 'Urban Tranter is on the north gate. He has tried everything, he says. He is stuck here with the rest of you.' });
wall({ who: 'The Wragg boy', when: S => !!flag(S, 'wragg_boy'), text: 'The Wragg boy is at your elbow, breathing through his mouth. You did promise.' });
wall({ who: 'Thorold and Valery', when: S => !!flag(S, 'duel_in_may'), text: 'Lord Thorold has the west gate and Lord Valery has the east. Every quarter of an hour one of them shouts, "May!"' });
wall({ who: 'The last slice', when: S => chose(S, 'last_butter') === 'cake', text: 'There\'s a tin going along the north wall. They\'ve decided that it\'s tonight. It works out at a crumb each.' });
wall({ who: 'Thaddeus Vole', when: S => chose(S, 'two_feet') === 'dig', text: 'Two old men are being carried in from the ditch, in their chairs, still shouting. They would like their evening.' });
