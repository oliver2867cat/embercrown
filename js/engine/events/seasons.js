// Omens, the turning year, and what became of a wonder. Invented names begin with T to Z.
// SPOILERS: an omen is innocent on the day. Read voice.md, section 3, before you touch one.
import { decision, wall } from '../events.js';
import { chose, emberLog, emberSpent, flag, owns, revealed, seen, status, who } from '../data/storylib.js';

const SPRING = 0, SUMMER = 1, AUTUMN = 2, WINTER = 3;
const is = (S, q) => S.t % 4 === q;
const war = S => Object.keys(S.houses || {}).some(h => status(S, h) === 'war');
const before = (S, from) => !revealed(S) && S.t >= from;
const wonder = (S, whys) => emberLog(S).filter(e => whys.indexOf(e.why) >= 0)[0] || null;
const since = (S, whys) => { const e = wonder(S, whys); return e ? S.t - e.t : -1; };
const blessed = S => { const e = wonder(S, ['bless', 'thin_harvest']); return (e && e.p) || 'harrowdale'; };

// ======================================================================================== omens
decision({
  id: 'omen_fetches', kind: 'omen', act: [1, 2], title: 'Who does the wood', scene: 'hearth', speaker: 'petitioner', speakerName: 'Tilly, five',
  when: S => before(S, 2),
  text: `Once a year they let the little ones come down to see the Hearth. Tilly has been round the back of it, as far as the Keeper would let her go. "There isn't any wood," says Tilly, who does the wood at home. "Who fetches for it?"`,
  options: [
    { id: 'never', label: 'It never needs any', hint: 'It is what you were told, at her age.',
      effects: [{ keepers: 3 }],
      outcome: `She thinks this over, all the way up the stair. At the top she asks the porter if it's him. It isn't. Then she asks the guard, and the cook, and a man with a ladder. You can still hear her at the gate.` },
    { id: 'ask', label: 'Let the Keeper answer', hint: 'He has given this talk for thirty years.',
      effects: [{ commons: 3 }],
      outcome: `It's a holy fire, says the Keeper, and it is fed from on high. Tilly goes back, and lies down on the flagstones with her cheek against the floor, to see up inside it. "No," she says. "It isn't coming from up there."` },
  ],
});
decision({
  id: 'omen_fur', kind: 'omen', act: [1, 2], title: 'As thick as fur', scene: 'field', speaker: 'petitioner', speakerName: 'Wendel Dunnock, a farmer',
  when: S => before(S, 4) && (is(S, SPRING) || is(S, SUMMER)) && since(S, ['bless', 'thin_harvest']) > 0 && owns(S, blessed(S)),
  setup: S => ({ p: blessed(S) }),
  text: `The field that you blessed in {p} has come up by itself this year, as thick as fur. Wendel Dunnock has brought you a piece of it, on his wife's good plate. He's covered in the soil. It's as fine as flour, and it won't brush off.`,
  options: [
    { id: 'table', label: 'Have it on the table', hint: 'He has carried that plate for two days.',
      effects: [{ commons: 3 }],
      outcome: `It goes in the middle of the high table, between the candles, and they all want to stroke it. When the cheese comes in the grass is as green as ever. What it was growing in has run out over the cloth, like sand.` },
    { id: 'dung', label: 'Send him some dung', hint: 'Thirty loads. He will be so pleased.',
      effects: [{ gold: -8 }, { unrest: -5, p: 'ctx' }],
      outcome: `He digs in all thirty, and writes in June for thirty more. He can't think where it goes, he says. It's like feeding his wife's brother.` },
  ],
});
decision({
  id: 'omen_kitchen', kind: 'omen', act: [1, 2], title: 'They\'re laying the table', scene: 'village', speaker: 'petitioner', speakerName: 'Tobit, a carter',
  when: S => before(S, 4) && !chose(S, 'quiet_village'),
  text: S => `Tobit had the red sleep, and was healed of it. He's a new man. He only wonders if it's usual to dream. It's a kitchen, every night, and he has never been in it. They're laying the table. ` +
    (chose(S, 'jubilee') === 'send' ? `He has counted the bowls. It's always nineteen.` : `There's a bowl more than there are people.`),
  options: [
    { id: 'faces', label: 'Ask who they are', hint: 'He has been trying to see.',
      effects: [{ commons: 3 }],
      outcome: `He never gets their faces, he says. They're always turning away to reach for something. But there's a stool pulled out at the near end, and he does feel that it's rude, to keep them waiting like that.` },
    { id: 'cheese', label: 'Blame the cheese', hint: 'It was what your nurse used to say.',
      effects: [{ keepers: 3 }],
      outcome: `He gives up cheese, and then beer, and comes back in a month to thank you for trying. They've got as far as the bread now, he says. You can smell it.` },
  ],
});
decision({
  id: 'omen_fireside', kind: 'omen', act: [1, 2], title: 'Only what they look like', scene: 'council', speaker: 'petitioner', speakerName: 'Zillah Crake, who does herbs',
  when: S => before(S, 4),
  text: `Zillah Crake wants the servants sent out first. She has sat with six of them now, with the red sleep, and there's a thing that she hasn't liked to say. "You'll think I'm simple. It's only what they LOOK like. They look as if they'd been sat by a good fire."`,
  options: [
    { id: 'write', label: 'Write it down', hint: 'She would sooner that you didn\'t.',
      effects: [{ honor: 2 }],
      outcome: `She watches you do it, and goes as red as they do. "Cross out who said it," says Zillah Crake. So it's in the book like that. "A person thinks that they look as if they had been by a fire."` },
    { id: 'keepers', label: 'Ask what the Keepers think', hint: 'She has already tried them.',
      effects: [{ keepers: 3 }],
      outcome: `"They say it's the cold, getting in. So I said, well, then why aren't they blue?" She does up her basket. She was asked not to come to the shrine on a busy day again.` },
  ],
});
decision({
  id: 'omen_swallows', kind: 'omen', act: [1, 2], title: 'Left the eggs', scene: 'field', speaker: 'petitioner', speakerName: 'Vernon, who does the stables',
  when: S => before(S, 1) && is(S, SUMMER),
  text: `It's midsummer, and the swallows have gone south. Vernon has had the same three pairs over the bay mare's stall for twenty years, and he's taking it personally. They've left the eggs. He has them in a row on the lid of the oat bin, as cold as pebbles.`,
  options: [
    { id: 'hen', label: 'Try them under a hen', hint: 'It is a good hen.',
      effects: [{ commons: 3 }],
      outcome: `She sits on them for three weeks, with the air of a woman doing a favour. Then she gets up and walks off. In September the other swallows go over, thousands of them, right on time. It was only ours, says Vernon.` },
    { id: 'where', label: 'Find out where they went', hint: 'You could write to the coast.',
      effects: [{ gold: -5 }, { honor: 2 }],
      outcome: `The answer is from a harbour-master at Heron's Quay. They're on every rope he has got, packed in tight, he writes. It's the hottest June that he can remember. He'd like them moved.` },
  ],
});
decision({
  id: 'omen_pedlar', kind: 'omen', act: [1, 2], title: 'A full pack', scene: 'snow', speaker: 'petitioner', speakerName: 'Umfrey Tull, pins and ribbons',
  when: S => before(S, 6) && !is(S, WINTER) && !chose(S, 'quiet_village'),
  text: `Umfrey Tull goes up the north road with pins and ribbons, and comes home with an empty pack and a cold. This time the pack's full. "I can't say that they were rude," he says. "I knocked." He wants something off the price of his licence.`,
  options: [
    { id: 'let', label: 'Let him off this year\'s', hint: 'Every other pedlar will have knocked, too.',
      effects: [{ gold: -8 }, { commons: 4 }],
      outcome: `He'd tried the top farm twice, he tells the clerk, because she owes him for a thimble. He could see her through the window with it on her finger. She'd dropped off over her sewing.` },
    { id: 'again', label: 'Send him up again', hint: 'He is a pedlar. It is what they do.',
      effects: [{ gold: 5 }, { commons: -2 }],
      outcome: `He sells the lot in Tanners' Row, by the Sunday, and it takes two brandies to get it out of him that he never went. He'd got as far as the turning. He could hear his own pins.` },
  ],
});
decision({
  id: 'omen_bank', kind: 'omen', act: [1, 2], title: 'Theirs is green', scene: 'field', speaker: 'petitioner', speakerName: 'Thora Beck, who keeps cows',
  when: S => before(S, 5) && (is(S, SUMMER) || is(S, AUTUMN)) && emberSpent(S) > 0 && owns(S, 'harrowdale') && !!status(S, 'hollin') && status(S, 'hollin') !== 'war',
  setup: () => ({ p: 'harrowdale' }),
  text: `Where {p} stops and Hollin begins there's a stream that you could step over. The grass is brown on your bank and green on theirs, all the way along, as if it had been ruled. Thora Beck's cows have noticed. They step over. The Thane keeps sending them home.`,
  options: [
    { id: 'fence', label: 'Put up a fence', hint: 'Cows can lean.',
      effects: [{ mat: -6 }, { lords: 2 }],
      outcome: `They stand along it in a row, with their heads through. By September there's a strip on the far side of the water that's bitten down to the root. It's exactly as wide as a cow can stretch.` },
    { id: 'rent', label: 'Rent some of his', hint: 'You would be paying Hollin for grass.',
      effects: [{ gold: -10 }, { rel: 6, house: 'hollin' }],
      outcome: `He takes the money, and counts it twice. His man walks along your side with his hand out flat, close to the ground, as you'd go up to a strange horse. He asks Thora what she has been giving it. "Nothing," she says. He nods.` },
  ],
});
decision({
  id: 'omen_stove', kind: 'omen', act: [1, 2], title: 'Nearer the stove', scene: 'hall', speaker: 'petitioner', speakerName: 'The captain of the guard',
  when: S => before(S, 5) && is(S, SUMMER),
  text: `It's the hottest day of the year, and the dogs are lying in the well-house. The guard has been let off its helmets. One of them has asked to be moved nearer the stove. "It isn't lit, Wat," says the captain. "Could it be?" says Wat.`,
  options: [
    { id: 'light', label: 'Light it for him', hint: 'He is a good lad. They do rag him.',
      effects: [{ mat: -5 }, { commons: 3 }],
      outcome: `They think that it's for a bet, and lay money on how long he'll last. He lasts all day, right up against the tiles, while the rest of them drip. By evening he's fast asleep. He's got a lovely colour, says the captain.` },
    { id: 'sun', label: 'Put him in the sun', hint: 'On the south wall. It costs nothing.',
      effects: [{ dread: 2 }],
      outcome: `When they go to relieve him he's asleep standing up, with his cheeks as red as apples. He should have had a hat on, says the captain. The mother's a widow, and he's one of six. They'll let him have his sleep out.` },
  ],
});
decision({
  id: 'omen_frost', kind: 'omen', act: [1, 2], title: 'A farthing to go in', scene: 'shrine', speaker: 'petitioner', speakerName: 'Keeper Ulla, of Candle Ford',
  when: S => before(S, 4) && is(S, SPRING),
  text: `It's May, and there's frost on the shrine windows at Candle Ford, on the inside. The lamp is lit, and so are sixty candles. Keeper Ulla thinks that it's a mark of favour. She's charging a farthing. It's all ferns, she says, and you ought to come before it goes.`,
  options: [
    { id: 'see', label: 'Go and see it', hint: 'Half the valley has been. She has sold cakes.',
      effects: [{ keepers: 4 }, { gold: -5 }],
      outcome: `It's the loveliest thing. There are ferns, and feathers, and a sort of staircase. A child has melted a hole in it with a warm penny, to see out. You can watch the ferns come in from the edges until it's shut.` },
    { id: 'door', label: 'Have her prop the door', hint: 'She will lose the ferns, and the farthings.',
      effects: [{ commons: 3 }, { keepers: -2 }],
      outcome: `The day comes in, as warm as milk. Everyone in there turns round to face it, in the shawls that they'd been lent. They stand about on the grass afterwards, saying that she ought to have those windows seen to.` },
  ],
});
decision({
  id: 'omen_cup', kind: 'omen', act: [1, 2], title: 'While it\'s warm', scene: 'window', speaker: 'warden',
  when: S => before(S, 3) && who(S, 'warden') === 'thessaly' && emberSpent(S) > 0,
  text: `Mother Thessaly has climbed up here with something hot, since you'd only forget. She has been sitting right up against the fire since noon. Her hair smells of it. Your fingers touch, under the cup, and hers are as cold as a fish. "Drink that," she says, "while it's warm."`,
  options: [
    { id: 'hand', label: 'Keep hold of her hand', hint: 'You are not supposed to notice.',
      effects: [{ loyalty: 4, seat: 'warden' }],
      outcome: `"Get on with you," says Thessaly, but she leaves it there. They've been like that since the first winter she came to the fire, when she was a girl. You'd think that it would be the other way about.` },
    { id: 'drink', label: 'Drink it', hint: 'She is going to stand there until you do.',
      effects: [{ keepers: 3 }],
      outcome: `It's cider, with a nutmeg in it. She watches it go down, with her arms crossed and both her hands tucked in out of the way. "There," says Thessaly. "Now it's where it's wanted."` },
  ],
});

// ======================================================================================== after a wonder
decision({
  id: 'after_bless', kind: 'story', act: [1, 2], title: 'His side of the table', scene: 'field', speaker: 'petitioner', speakerName: 'Una, the bride', order: 60, aside: true,
  trigger: S => !revealed(S) && is(S, AUTUMN) && since(S, ['bless', 'thin_harvest']) >= 3 && owns(S, blessed(S)),
  setup: S => ({ p: blessed(S) }),
  text: `A harvest wedding in {p}, on the edge of the field that you blessed. The bride's people fill seven benches, and there isn't a thin one among them. The groom's from over the hill. He has one bench, and there's an aunt on it. The rest sent word that they'd sooner stop by the stove. "It looks so bad," says Una.`,
  options: [
    { id: 'sit', label: 'Sit on his side', hint: 'Her father has been keeping you a chair.',
      effects: [{ commons: 5 }, { lords: -3 }],
      outcome: `It's a long bench. When people turn round you slide along it, to make it seem fuller. The aunt tells you about their year, which wasn't much, and how cold the evenings got, for August. She hopes that she isn't keeping you from your friends.` },
    { id: 'guard', label: 'Lend him the guard', hint: 'They can be cousins. They have clean collars.',
      effects: [{ dread: -3 }, { commons: 3 }],
      advocate: 'whisperer', advice: { whisperer: 'The tall one can cry when he likes, {grace}. I have used him before.' },
      outcome: `By dark your sergeant is an uncle, and has wept twice. He gives a speech about the groom as a little boy. The aunt has him say it again, slowly, so that she can tell them at home when they wake up.` },
    { id: 'cart', label: 'Send a cart for them', hint: 'It is only over the hill.',
      effects: [{ gold: -12, scale: true }, { commons: 4 }],
      outcome: `It's back before the cheese, with only the driver on it. The door was on the latch, he says, and there was a lovely fire going, and they'd all gone up. He'd left them their cake on the table, with a plate over it.` },
  ],
});
decision({
  id: 'after_mend', kind: 'story', act: [1, 2], title: 'Where the paper stopped', scene: 'hall', speaker: 'petitioner', speakerName: 'Vita, aged six', order: 60, aside: true,
  trigger: S => !revealed(S) && since(S, ['mend']) >= 3,
  text: `Vita is six. You had her healed, and she has brought you a picture of it. That's the bed. That's her in it, all smile. There's a piece of string tied round her middle. It goes over the floor, and under the door, and off the edge of the page. You ask her what's on the other end. "The paper stopped," says Vita.`,
  options: [
    { id: 'more', label: 'Give her more paper', hint: 'She has brought her own red.',
      effects: [{ gold: -6 }, { commons: 4 }],
      outcome: `It goes the length of the passage, sheet after sheet, over a hill and a river and some trees, and in at another door. There's a bed there too. "That's the other one," says Vita. She does the cheeks, and then she needs the pot.` },
    { id: 'hang', label: 'Hang it in the hall', hint: 'Between two of your grandfather\'s battles.',
      effects: [{ keepers: 4 }, { lords: -2 }],
      outcome: `Everyone thinks that it's a kite. A Keeper bends down, with his hands on his knees, and asks her which way the string is pulling. "This way," says Vita, and she shows him, hand over hand, toward the bed.` },
  ],
});
decision({
  id: 'after_forge', kind: 'story', act: [1, 2], title: 'It won\'t rust', scene: 'burning', speaker: 'petitioner', speakerName: 'Sergeant Yarrow', order: 60, aside: true,
  trigger: S => !revealed(S) && since(S, ['forge']) >= 3,
  text: `The swords from the night that you lit the forges don't rust. Sergeant Yarrow kept one in the horse trough all winter, for a bet. It's warm, too. The men draw lots to have it in their bunk. He let his grandmother hold it, who's blind. She shut her hand round the grip, and felt along it with her thumb. "Who's this?" she said.`,
  options: [
    { id: 'lots', label: 'Let them draw lots', hint: 'There has only been the one broken nose.',
      effects: [{ manpower: 1 }, { commons: 3 }],
      outcome: `She asks if she could hold it once more, before she goes. She pats it. "You'll be wanting to get back to your mother," she says. They tell her what it is again, louder. She's a great age.` },
    { id: 'corner', label: 'Send it to Lastlight', hint: 'There is a corner up there that eats fingers.',
      effects: [{ honor: 3 }, { unrest: -5, p: 'lastlight', if: S => owns(S, 'lastlight') }],
      advocate: 'marshal', advice: { marshal: 'I\'ve stood in that corner. I\'d have married a warm sword.' },
      outcome: `The man in that corner writes that it's a great comfort to him. It's like when you're crossing a road, he says, and you've got a child by the hand. He keeps wanting to see if it's all right.` },
    { id: 'treasury', label: 'Put it with the treasures', hint: 'It could be the best thing in there.',
      effects: [{ lords: 4 }, { commons: -2 }],
      outcome: `It hangs between your great-grandfather's two good ones. Ambassadors like to touch it. The boy who polishes them never has to do that one. It's the two on each side of it, he says. They rust in a night.` },
  ],
});
decision({
  id: 'after_calm', kind: 'story', act: [1, 2], title: 'You can hear the river', scene: 'harbour', speaker: 'petitioner', speakerName: 'Yestin, ferryman', order: 60, aside: true,
  trigger: S => !revealed(S) && since(S, ['calm']) >= 3,
  text: `It never altogether wore off, that quiet evening. Neighbours have given back hedges. You can lie in bed and hear the river. Yestin, who has the ferry, can't stand it. There's a village on the far bank, and they used to bawl for him at all hours. It was mostly dogs, over there. "What have they done with the DOGS?" says Yestin.`,
  options: [
    { id: 'over', label: 'Send him over to ask', hint: 'He has been waiting to be sent.',
      effects: [{ gold: -5 }, { commons: 3 }],
      outcome: `He's back in an hour. They were having an early night, he was told, through a door. It was two in the afternoon. There's a dog in the boat. It was sitting on the landing stage by itself, he says, and it got in.` },
    { id: 'pay', label: 'Pay him what he\'s losing', hint: 'He would sooner be shouted at.',
      effects: [{ gold: -14, scale: true }, { commons: 5 }],
      outcome: `He sits in the boat until dark, all the same, and calls across, to keep his voice in. "Over!" he shouts. You can hear him from your bed. "Over!" Then you can hear the river.` },
    { id: 'row', label: 'Pick a fight with him', hint: 'He might be glad of it.',
      effects: [{ dread: -3 }, { lords: -2 }, { commons: 4 }],
      outcome: `You tell him that his fares are a scandal. He goes purple. It's the best quarter of an hour that he's had since the spring, and all along the quay they come out on their steps to listen, and smile, and go in again.` },
  ],
});
decision({
  id: 'after_farsight', kind: 'story', act: [1, 2], title: 'The man on the road', scene: 'dawn', speaker: 'petitioner', speakerName: 'Theobald, who sells birds', order: 60, aside: true,
  trigger: S => !revealed(S) && since(S, ['farsight']) >= 3,
  text: `The night you looked through the fire there was something in the corner, and you'd forgotten it: a man on a wet road, with a birdcage. He's in your yard. He had the best linnet in the North, he says, until one night last year, when she stopped in the middle of a note. He's still got the cage. He'd take anything for it.`,
  options: [
    { id: 'buy', label: 'Buy the cage', hint: 'It is a good cage.',
      effects: [{ gold: -8 }, { commons: 3 }],
      outcome: `He hangs it for you himself, and shows you how the door goes, and where you put the water. "You want to keep them out of a draught," he says. "But I don't know. I'd got her inside my shirt."` },
    { id: 'tell', label: 'Say that you saw him', hint: 'He will ask about the bird.',
      effects: [{ honor: -2 }, { keepers: 4 }],
      outcome: `"Did you see HER?" says Theobald. "Was she singing?" You'd only had a moment. You can remember the road, and the rain, and the cage. You can't remember anything in it. Yes, you tell him. She was singing.` },
    { id: 'another', label: 'Find him another linnet', hint: 'Your falconer will be offended.',
      effects: [{ gold: -5 }, { honor: 3 }],
      outcome: `She's young, and only knows half of one tune. He sits down with her and whistles her the rest. The quick way out is through the hall. He takes her round by the yard, in the rain. She goes quiet, he says, by the door.` },
  ],
});

// ======================================================================================== the turning year
// Each comes round again. ctx.v says which year it is, so that the answers go with the text.
const valley = S => ({ p: owns(S, 'harrowdale') ? 'harrowdale' : 'cinderfell' });
decision({
  id: 'spring_levy', kind: 'petition', act: [1, 2], once: false, cooldown: 8, weight: 0.6, title: 'The thirty', scene: 'field', speaker: 'petitioner', speakerName: 'The reeve',
  when: S => is(S, SPRING) && S.t >= 4,
  setup: S => ({ ...valley(S), v: chose(S, 'spring_levy') === 'take' && !flag(S, 'levy_proud') ? 'proud' : war(S) ? 'war' : chose(S, 'spring_levy') ? 'limp' : 'first' }),
  text: (S, c) => ({
    first: `Every spring {p} owes you thirty men, and the reeve picks them. {marshal} has walked down the line twice. That one steals washing. That one sings. Those three are brothers, and have to be kept apart. "They're our best," says the reeve, who has already got one foot in the stirrup.`,
    war: `It's war, so {p} owes you sixty men this spring, and here they are. In the front row are the thirty that the valley can't stand. Behind them are thirty ploughmen, with the sowing half done and mud to their knees. "Take the front row," says the reeve, out of the side of his mouth. "I'm begging you."`,
    limp: `{p} has got ready for you, this spring. Of the thirty men that it owes you, twelve have a limp, six are deaf, and one went blind after breakfast. {marshal} drops a penny on the stones. Thirty heads turn. "The Flame be praised," says the reeve.`,
    proud: `The last time, {p} sent you the worst thirty men it had. You sent them home able to march, and one of them could read. The whole valley noticed. So this year it's volunteers: thirty eldest sons, in clean shirts, with the reeve's own boy at the front. He's trying not to cry. He'd like to know who is going to plough.`,
  })[c.v],
  options: [
    { id: 'take', label: 'Take what you\'re sent', hint: (S, c) => ({ first: 'Thirty bad hats. One has a nice voice.', war: 'The front row. Leave him his ploughs.', limp: 'You could stand them behind the others.', proud: 'They have all said goodbye.' })[c.v],
      effects: [{ manpower: 2 }, { commons: 4, if: (S, c) => c.v !== 'proud' }, { grain: -12, scale: true, if: (S, c) => c.v === 'proud' }],
      hidden: [{ later: 'levy_home', in: 4, if: (S, c) => (c.v === 'first' || c.v === 'war') && !seen(S, 'levy_home') }, { flag: 'levy_proud', if: (S, c) => c.v === 'proud' }],
      outcome: (S, c) => ({
        first: `The singer goes on the night watch. He only knows the one song. By June, {marshal} reports, there isn't a more wakeful company in the North.`,
        war: `They're no use whatever on the march. Then on the third night the one who steals washing comes back into camp with sixteen horses. They aren't yours. He'd only gone to have a look, he says.`,
        limp: `{marshal} gives it a week, and then goes in at three in the morning to say that the inn is on fire, and they're letting people help themselves. The blind man is out first. One of the deaf ones was only just behind.`,
        proud: `They go off singing, with their mothers walking alongside as far as the ford. In October you ride through {p}, and it's all women behind the ploughs. They're quick. They don't wave.`,
      })[c.v] },
    { id: 'choose', label: (S, c) => (c.v === 'war' ? 'Take both rows' : 'Make him choose again'), hint: (S, c) => (c.v === 'proud' ? 'You did well out of the bad ones.' : 'Good men, in the week of the sowing.'),
      effects: [{ manpower: 3, if: (S, c) => c.v !== 'proud' }, { grain: -12, scale: true, if: (S, c) => c.v !== 'proud' }, { commons: -5, if: (S, c) => c.v !== 'proud' }, { manpower: 1, if: (S, c) => c.v === 'proud' }, { commons: 3, if: (S, c) => c.v === 'proud' }],
      advocate: 'marshal', advice: { marshal: 'I can do something with a thief. I can\'t do anything with a tenor.' },
      outcome: (S, c) => (c.v === 'proud' ? `He sends the thirty home, and comes back a week later with thirty others, who are filthy, and smell of gin. He'd run out, he says. He has had to borrow them from the next valley.`
        : `They come in with the seed still in their pockets. In May there's a line of green all along the barracks gutter, under the windows, where they'd turned them out. It's the best row of barley that {p} has grown for years.`) },
    { id: 'reeve', label: 'Take the reeve', hint: 'He is fit, and he can count to thirty.',
      effects: [{ manpower: 1 }, { commons: 6 }, { lords: -5 }],
      outcome: (S, c) => (c.v === 'proud' ? `He had his bag packed. He goes in next to his boy, in the front rank, and is worse than him at everything.`
        : `He writes home to say that there has been a misunderstanding. {p} has a new reeve by then. They held the vote before his horse was over the hill. It's his wife.`) },
    { id: 'none', label: 'Let {p} off this year', hint: 'Every other valley will want the same.', agenda: 'dravane',
      effects: [{ grain: 14, scale: true }, { commons: 3 }, { manpower: -1 }, { lords: -3 }],
      advice: { marshal: 'A fed valley is worth more to you than thirty spears, {grace}. Leave them the men.' },
      outcome: `The barley goes in, right up to the hedges. There's a gentleman staying at the inn by your gate, with a clean collar and a southern way of saying good night. He counts the candles in the barracks windows, and goes up to bed.` },
  ],
});
decision({
  id: 'levy_home', kind: 'chain', title: 'They get up at five', scene: 'village', speaker: 'petitioner', speakerName: 'The reeve',
  text: `Those thirty have done their year, and gone home to {p}, and {p} would like you to have them back. They get up at five. They've drilled the geese. The one who used to steal washing is catching thieves now, and he's good at it, and he has been through the reeve's shed. "Twenty years of hard work's in that shed," says the reeve.`,
  options: [
    { id: 'reeve', label: 'Make the thief the reeve', hint: 'He does know where everything goes.',
      effects: [{ commons: 7 }, { lords: -6 }],
      advocate: 'chancellor', advice: { chancellor: 'I\'ve read that valley\'s accounts. A thief would be a step toward the truth.' },
      outcome: `The old reeve hands him the tax book. He reads it from the back, where the real ones are. {p} pays in full that quarter, for the first time anyone can remember. A set of your spoons comes with it. You hadn't missed them.` },
    { id: 'keep', label: 'Have them back, then', hint: 'All thirty. That is the song as well.',
      effects: [{ manpower: 3 }, { gold: -20, scale: true }],
      outcome: `They're drilling before anyone has told them to. The singer starts up, at the gate. You'd forgotten how it went. The whole barracks comes to the windows, and joins in, and gets the third line wrong, all together, the way he does.` },
    { id: 'stay', label: 'They live there', hint: 'So does the reeve.',
      effects: [{ grain: 14, scale: true }, { unrest: 7, p: 'ctx' }],
      outcome: `By harvest the whole of {p} is getting up at five, in self-defence, and you can cut a lot of barley before breakfast. They can't abide them. They've written to ask what you'd take for the other thirty.` },
  ],
});
decision({
  id: 'midsummer_fair', kind: 'petition', act: [1, 2], once: false, cooldown: 8, weight: 0.6, title: 'Pickled eggs', scene: 'village', speaker: 'petitioner', speakerName: 'The master of the fair',
  when: S => is(S, SUMMER) && S.t >= 1,
  setup: S => ({ v: war(S) ? 'war' : chose(S, 'midsummer_fair') === 'wrestle' ? 'again' : chose(S, 'midsummer_fair') === 'lots' ? 'lots' : 'first' }),
  text: (S, c) => ({
    first: `The pitches at the midsummer fair go by wrestling. They always have. The last one standing has the good place, by the well. For seven years it has been Vida Ott, who is built like a barn door and sells pickled eggs. The other stalls have come to complain. You can't sell a cake, they say, next to a pickled egg.`,
    lots: `They drew lots for the pitches, as you'd told them to. The good place, by the well, has gone to Tryphena Slee, who lays out the dead. She has brought samples. The pie-men on each side of her have taken their hats off and aren't selling a thing. Vida Ott is down at the bottom, by the pigs, rolling up her sleeves.`,
    again: `Vida Ott has got the good place, by the well, and she has put up a sign. THE CROWN LAY HERE. There's an outline, in chalk. People are queueing to have their children lie down in it. The queue goes right past the eggs, and the other stalls want the matter looked into.`,
    war: `There's a war on, and there's a fair, because there's always a fair. All the young men are on the border, so it's the women who have wrestled for the good place, by the well. They began at ten. It's gone noon, and the last two are Vida Ott, who sells pickled eggs, and a Mrs Twelvetree, of the Keepers' cake stall, who bites.`,
  })[c.v],
  options: [
    { id: 'lots', label: 'Draw lots for it', hint: (S, c) => (c.v === 'lots' ? 'You could always draw again.' : 'Fair to everyone. It does take out the wrestling.'),
      effects: [{ commons: -3 }, { gold: 22, scale: true }, { honor: 3 }],
      outcome: `It goes to a boy of ten, who put his name in for a joke, and hasn't got anything to sell. So he sells the place, by the half hour, to each of them in turn. He goes home with more money than you have.` },
    { id: 'wrestle', label: 'Wrestle her yourself', hint: 'She is taking her rings off.',
      effects: [{ commons: 7 }, { dread: -4 }, { lords: -4 }],
      advocate: 'marshal', advice: { marshal: 'Go for the knees. No. Don\'t go for the knees. Is there a will?' },
      outcome: `It lasts about as long as it takes to say so. When they've got you sitting up, Vida Ott gives you an egg. It's the best thing you've ever eaten. You have two more. For days, people ask you to sit near a window.` },
    { id: 'hers', label: 'She won it', hint: 'And the smell goes with it.',
      effects: [{ honor: 3 }, { commons: 3 }, { gold: -10, scale: true }],
      outcome: `By three o'clock there's nobody within twenty yards of her except the cheese man, from over the hill. He has moved his stall up. You stop noticing it, he says. By harvest they're engaged.` },
    { id: 'sell', label: 'Sell it to the Quay', hint: 'Their man has been standing there with a purse.', agenda: 'merrow',
      effects: [{ gold: 45, scale: true }, { commons: -5 }, { rel: 4, house: 'merrow' }],
      advice: { chancellor: 'He has money, {grace}, and no smell. I have waited years for such a tenant.' },
      outcome: `He puts up an awning over the well, and sells people their own water, in a glass, with a sprig of mint in it. It's a hot day. They pay.` },
  ],
});
// the crust comes back once for each of them: whoever had it the last time has nothing new to bring
const crust = who => ({ later: 'loaf_crust', in: 2, if: (S, c) => c.had !== who });
decision({
  id: 'harvest_home', kind: 'petition', act: [1, 2], once: false, cooldown: 8, weight: 0.6, title: 'The first loaf', scene: 'feast', speaker: 'none',
  when: S => is(S, AUTUMN) && S.t >= 2,
  setup: S => ({ v: S.res.grain <= 15 ? 'thin' : chose(S, 'harvest_home') ? 'again' : 'first', had: seen(S, 'loaf_crust') ? chose(S, 'harvest_home') : null }),
  text: (S, c) => ({
    first: `The first loaf of the harvest is yours to break, with one other person, and the whole hall is watching to see who. Lord Denholm has moved his chair up. Walt Sturdy cut more barley than any two men, and can't straighten his back. Old Tess, who lives on what's dropped behind the carts, is by the door, where she can smell it.`,
    again: `The first loaf again. They've all heard about the crust by now, and what it's worth. Lord Denholm has brought his own butter. Walt Sturdy has had a bath. Old Tess has been moved up from the door by a party of well-wishers, who have been seeing to her chimney all summer, for nothing, and two of whom are up before the bench on Monday.`,
    thin: `The first loaf of the harvest is mostly beans, and there aren't many coming up behind it. You break it with one other person. That's the custom. Lord Denholm says that he has eaten. Walt Sturdy, who cut what there was, says that he couldn't, honestly. Old Tess doesn't say anything. She's counting how many people are between her and the table.`,
  })[c.v],
  options: [
    { id: 'lord', label: 'Break it with Lord Denholm', hint: 'He brings you ninety spears and a grievance.',
      effects: [{ lords: 7 }, { commons: -4 }], hidden: [crust('lord')],
      advocate: 'chancellor', advice: { chancellor: 'He pays a seventh of everything you spend. I\'d give him the butter, too.' },
      outcome: `He eats two bites, for the look of it, and then sends the rest round to his steward, with a note. The steward puts it in a box.` },
    { id: 'reaper', label: 'Break it with Walt Sturdy', hint: 'There are lords who will have to clap.',
      effects: [{ commons: 7 }, { lords: -5 }], hidden: [crust('reaper')],
      advocate: 'marshal', advice: { marshal: 'He\'s got arms like a gate, and every man in here would follow him.' },
      outcome: `It's so quiet that you can hear him chew. He gets as far as the crust, and then he has a think, and it goes inside his shirt. His wife has him by the ear before he's back at his bench.` },
    { id: 'tess', label: 'Take it to old Tess', hint: 'You would have to walk the whole length of the hall.',
      effects: [{ honor: 5 }, { commons: 3 }, { lords: -3 }], hidden: [crust('tess')],
      outcome: `She has the soft part gone before you've let go of your half. She puts the crust away in her skirt. Then she has yours.` },
  ],
});
const HOLDER = { lord: 'Lord Denholm', reaper: 'Walt Sturdy', tess: 'Tess' };
const holder = c => HOLDER[c.k] || HOLDER.reaper;
decision({
  id: 'loaf_crust', kind: 'chain', title: (S, c) => (c.had ? 'It has come up before' : 'It hasn\'t come up before'), scene: 'council', speaker: 'chancellor',
  text: (S, c) => `Whoever breaks the first loaf with the crown is under its roof until the next one. Such a person can't be hanged, or flogged, or fined. It's the law. ${c.had ? `You had been meaning to do something about it.` : `It hasn't come up since your great-grandfather.`} ` + (c.k === 'lord'
    ? `Lord Denholm has moved his fence half a mile, over a widow's best field. He has brought you the crust, in its box.`
    : c.k === 'tess' ? `Old Tess has had five of Lord Garrick's deer. She has brought the crust. She has brought you a leg, as well.`
      : `Walt Sturdy has broken Lord Garrick's bailiff's jaw. He puts the crust down on the table and takes his hand off it slowly.`),
  options: [
    { id: 'law', label: 'It is the law', hint: 'Until the next loaf. They will all have read it by then.',
      effects: [{ honor: 6 }, { lords: -4, if: (S, c) => c.k !== 'lord' }, { commons: 4, if: (S, c) => c.k !== 'lord' }, { lords: 4, if: (S, c) => c.k === 'lord' }, { commons: -5, if: (S, c) => c.k === 'lord' }],
      advocate: 'chancellor', advice: { chancellor: 'It\'s an appalling law, {grace}. It has a seal on it and everything.' },
      outcome: (S, c) => `${holder(c)} takes the crust home again, wrapped up. By the evening there's a calendar on the wall of every inn, with the days crossed off as far as harvest. Under the last one, in several hands, it says, "Then."` },
    { id: 'eat', label: 'Eat the crust', hint: 'It is two seasons old.',
      effects: [{ dread: 5 }, { honor: -4 }, { commons: 3, if: (S, c) => c.k === 'lord' }, { lords: 4, if: (S, c) => c.k !== 'lord' }],
      outcome: (S, c) => `It takes you ten minutes, and it can be heard at the back of the room. ` + (c.k === 'lord' ? `"But that's mine," says Lord Denholm.` : c.k === 'tess' ? `"I'd have soaked that," says Tess.` : `"That's cheating," says Walt Sturdy.`) + ` You swallow. Now there isn't any crust. There's only a case, and it's called.` },
    { id: 'half', label: 'Break it in two', hint: 'The other half would go to whoever is complaining.',
      effects: [{ commons: 4 }, { lords: -3 }, { dread: 2 }],
      advocate: 'whisperer', advice: { whisperer: 'Then nobody could touch either of them, {grace}. I should so like to see that.' },
      outcome: (S, c) => (c.k === 'lord' ? `So the widow has a crust, too. She has a think about what it's good for. She has three sons and a mallet. The fence is back where it was on the Friday, and a good part of Lord Denholm's orchard is on her side of it.`
        : c.k === 'tess' ? `Lord Garrick puts his half in his waistcoat. Then he puts a mantrap in the wood, which he may, and Tess puts it in his bed, which she may. They have both asked if you'd be kind enough to take the crusts back.`
          : `The bailiff puts his half in his waistcoat. He can't chew. That night he goes round to Walt Sturdy's with six friends and no lantern. Walt had thought that he might, and has asked eight. There's a good deal of law done, by all accounts.`) },
  ],
});
// send the wood to the wall once, and it's her daughter who comes from then on
const pikeGone = S => !!flag(S, 'pike_gone') || chose(S, 'first_snow') === 'wall';
const pike = S => (pikeGone(S) ? 'Winnie Pike\'s daughter' : 'Winnie Pike');
decision({
  id: 'first_snow', kind: 'petition', act: [1, 2], once: false, cooldown: 8, weight: 0.6, title: 'Sixty loads', scene: 'snow', speaker: 'petitioner', speakerName: S => (pikeGone(S) ? 'Winnie Pike\'s daughter' : 'Winnie Pike, of Tallow Row'),
  when: S => is(S, WINTER),
  setup: S => ({ v: chose(S, 'first_snow') === 'wall' ? 'wall' : chose(S, 'first_snow') === 'row' ? 'row' : war(S) ? 'war' : 'first' }),
  text: (S, c) => ({
    first: `First snow, and there are sixty loads of dry wood in the yard. The garrison has put its name down for all of it, and so has Tallow Row. Winnie Pike has come up for the Row. The quartermaster has come down for the wall. They've been standing out there being reasonable with each other since eight o'clock, and they've both gone blue.`,
    row: `First snow, and sixty loads. The last time, the wood went to Tallow Row. ${pike(S)} has brought up a sack of clean ash, for your paths, with the thanks of the street. The quartermaster has brought up a jar. There are three toes in it. He puts it down next to the ash. He isn't saying anything, he says.`,
    wall: `First snow, and sixty loads. The last time, the wood went to the garrison. The quartermaster has brought his list, and it's the same list. ` + (flag(S, 'pike_gone') ? `Winnie Pike's daughter has come for Tallow Row again. She hasn't troubled to bring a list. She can just tell you, she says. It won't take long.` : `The girl who's here for Tallow Row says that she's Winnie Pike's daughter. She has a list as well. It was her mother's. She has been through it with a pencil, and it's a good deal shorter now.`),
    war: `First snow, a war, and sixty loads of dry wood. The quartermaster says that a man can't hold a crossbow with a hand that he can't feel. "Ours is six," says ${pike(S)}, from Tallow Row, "and he can't feel his either." The quartermaster has been looking for the answer to that since eight o'clock.`,
  })[c.v],
  options: [
    { id: 'row', label: 'Send it to the Row', hint: 'You can see the wall from there. They can see you.',
      effects: [{ commons: 7 }, { loyalty: -4, seat: 'marshal' }, { lords: -3 }], hidden: [{ flag: 'pike_gone', if: (S, c) => c.v === 'wall' }],
      outcome: `Every chimney in the Row is going by dark. From up on the wall, the quartermaster says, the men can see exactly what it is that they're freezing for. He has been trying to work out if that's a complaint.` },
    { id: 'wall', label: 'Send it to the wall', hint: 'It is what the wood was cut for.',
      effects: [{ manpower: 2 }, { lords: 4 }, { commons: -7 }], hidden: [{ flag: 'pike_gone', if: (S, c) => c.v === 'wall' }],
      advocate: 'marshal', advice: { marshal: 'If they come over that wall, {grace}, there won\'t be a Row to be cold in.' },
      outcome: `Tallow Row burns its fences, and then its doors, and then its stairs. The people on the upper floors can't get down. They let a bucket out of the window, on a string, and whoever goes past puts things in it.` },
    { id: 'lords', label: 'Cut up the lords\' benches', hint: 'Black oak, three hundred years old. It burns for ever.',
      effects: [{ commons: 5 }, { manpower: 1 }, { lords: -9 }], hidden: [{ flag: 'pike_gone', if: (S, c) => c.v === 'wall' }],
      advocate: 'whisperer', advice: { whisperer: 'They\'d have to stand. I believe we should be finished by ten.' },
      outcome: `There's enough for both. When they turned the benches over there was three hundred years of carving underneath, and most of it was about your family. The winter session is held standing up. It takes twenty minutes.` },
    { id: 'hearth', label: 'Ask the Hearth', hint: S => (revealed(S) ? 'You know what it is that you would be asking.' : 'It is only down the stairs.'), agenda: 'sarn',
      effects: [{ ember: -2 }, { commons: 6 }, { keepers: 4 }, { honor: -7, if: revealed }], hidden: [{ rel: -5, house: 'hollin', why: 'The well froze in Hollin the same night, for the first time that anybody can remember.' }, { flag: 'pike_gone', if: (S, c) => c.v === 'wall' }],
      advice: { whisperer: 'There\'s a fire downstairs that never asks for wood. I\'m often asked why we don\'t.' },
      outcome: S => (revealed(S) ? `The stones of Tallow Row are warm to sit on, for a week. ${pike(S)} sits on them. "Who's it off?" she says to the Keeper. He tells her that he couldn't say. "No," she says. She doesn't get up.`
        : `All week the stones of Tallow Row are warm to sit on. The snow comes off the roofs with a noise like clapping, and old women sit out on the steps in their shifts. ${pike(S)} says there's bound to be a catch.`) },
  ],
});
const THAW = S => {
  const her = (!!chose(S, 'fog_walkers') || !!chose(S, 'quiet_village')) && !flag(S, 'thaw_her'), cart = !flag(S, 'thaw_cart') && S.t >= 4;
  return her && (S.t >= 12 || !cart) ? 'her' : cart ? 'cart' : 'mud';
};
decision({
  id: 'the_thaw', kind: 'petition', act: [1, 2], once: false, cooldown: 7, weight: 0.6, title: 'What the snow had', scene: 'waste', speaker: 'marshal',
  when: S => is(S, SPRING) && S.t >= 4,
  setup: S => ({ v: THAW(S) }),
  text: (S, c) => ({
    cart: `There's a cart by the second milestone, with Tom Vane sitting up in it, holding the reins. He was bringing in your autumn taxes. When he didn't come you had him cried for a thief in every market, and his wife was put out of her house. It's all there. He had the strongbox up on the seat beside him, out of the wet.`,
    her: `They found her when the drift went down, by the north gate. She's standing up. She must have been walking when it came on to snow, says {marshal}, and she just didn't stop, until it was over her head. She's facing north. She isn't anyone's. Behind her there are sixty carts waiting to use the road, and the gang won't dig any nearer.`,
    mud: `The road is open, in the sense that you can see where it goes. It has swallowed two wagons, an ox, and the ambassador from the Quay, as far as the watch chain. He's being nice about it. He asks if this happens every spring. What that road wants is stone, says the road-master, all the way, and what he's got is shovels.`,
  })[c.v],
  options: [
    { id: 'stop', label: (S, c) => ({ cart: 'Cry him again, for honest', her: 'Find out who she is', mud: 'Get the ambassador out' })[c.v], hint: (S, c) => ({ cart: 'In the same markets, just as loud.', her: 'The carts would have to wait.', mud: 'Before the ox. He has noticed the order.' })[c.v],
      effects: [{ honor: 5 }, { commons: 3 }, { gold: -12, scale: true }], hidden: [{ flag: 'thaw_cart', if: (S, c) => c.v === 'cart' }, { flag: 'thaw_her', if: (S, c) => c.v === 'her' }],
      outcome: (S, c) => ({
        cart: `The criers go round again. People say that they'd always thought so. His wife goes along, and stands at the front. At the last market she asks the man to do it once more, louder, and facing that house there with the blue shutters.`,
        her: `She's carried into the gatehouse, and the town files past to see if it knows her. It takes two days. It doesn't. One old man comes round a second time. He still doesn't know her, he says, but it had seemed so short.`,
        mud: `It takes six men, two planks, and a rope. He comes up with a noise that he'll never live down, and without his breeches. He makes his speech, all the same, on the plank. It's about closer ties.`,
      })[c.v] },
    { id: 'road', label: 'Open the road first', hint: (S, c) => ({ cart: 'There are eighty wagons behind him.', her: 'She has waited since the new year.', mud: 'You can sell a road. You can\'t sell an ambassador.' })[c.v],
      effects: [{ gold: 30, scale: true }, { honor: -4 }], hidden: [{ flag: 'thaw_cart', if: (S, c) => c.v === 'cart' }, { flag: 'thaw_her', if: (S, c) => c.v === 'her' }],
      advocate: 'chancellor', advice: { chancellor: 'Every day it\'s shut costs you a week of my good temper, {grace}.' },
      outcome: (S, c) => ({
        cart: `The wagons are through by noon. The box is counted, and it's right to the penny. There's a slip of paper on top. "Spent of the crown's money, 2d., oats for the horse. Will make good. T. Vane."`,
        her: `They dig up to her from both sides, and leave her until last, in a pillar of snow. The sun is on it all afternoon. When {marshal} goes back for her there's a wet place, and a line of prints, going off over the field.`,
        mud: `He quite understands, he says. He receives callers until dusk, up to the watch chain, with his hat on. By the time that they get to him the treaty has gone to the bottom. As far as anyone knows, it's still in force.`,
      })[c.v] },
    { id: 'stone', label: (S, c) => ({ cart: 'Give his wife the box', her: 'Take the road round her', mud: 'Pave it, then' })[c.v], hint: (S, c) => ({ cart: 'All of it. It is a good deal of money.', her: 'And put a stone up where she is.', mud: 'You will run out before the road does.' })[c.v],
      effects: [{ gold: -45, scale: true }, { commons: 8 }, { lords: -3 }], hidden: [{ flag: 'thaw_cart', if: (S, c) => c.v === 'cart' }, { flag: 'thaw_her', if: (S, c) => c.v === 'her' }],
      outcome: (S, c) => ({
        cart: `She won't have it in the room. Then she opens the lid, and she will. She buys the house back from the man who'd got it cheap, and gives him until Thursday. It's what he gave her. It's coming down in sheets, that Thursday.`,
        her: `It has a bend in it now, just past the north gate, and a stone, with the year on. Strangers want to know what the bend's for. It's for a lady, say the carters, and they slow down.`,
        mud: `It's a beautiful piece of road. It goes from your gate to just short of the second milestone, dead level, and you can now reach the mud in half the time. Children race hoops on it. The ox has had to be written off.`,
      })[c.v] },
  ],
});

wall({ who: 'Vida Ott', when: S => chose(S, 'midsummer_fair') === 'wrestle', text: 'Vida Ott has carried a barrel of eggs up here by herself. She has that end of the wall by herself, too.' });
wall({ who: 'Walt Sturdy', when: S => chose(S, 'harvest_home') === 'reaper' && !!chose(S, 'loaf_crust') && chose(S, 'loaf_crust') !== 'eat', text: 'Walt Sturdy has got the crust inside his shirt. He knows it doesn\'t cover this, he says.' });
wall({ who: 'The one who sings', when: S => chose(S, 'levy_home') === 'keep', text: 'You can hear the night watch from here. It\'s the same song. They all get the third line wrong.' });
wall({ who: 'Vita', when: S => !!chose(S, 'after_mend'), text: 'Vita has tied one end of the string to the brazier, and she\'s going along the wall with the other.' });
