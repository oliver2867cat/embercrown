// Petitions for the last act: what people came about, in the two years when they thought that it was the end.
// Invented names begin with T to Z. The realm always knows that it is coming; flag 'told_realm' says whether it knows what the fire does.
import { decision, wall } from '../events.js';
import { chose, flag, winter } from '../data/storylib.js';

const told = S => !!(flag(S, 'told_realm') || flag(S, 'told_late'));
const late = S => S.t >= 28;
const far = S => flag(S, 'stand') === 'lastlight';

// ---------------------------------------------------------------------------------------- the lease
decision({
  id: 'mill_lease', kind: 'petition', act: [3], title: 'Ninety-seven years too many', scene: 'hall', speaker: 'petitioner', speakerName: 'Titus Amory, a miller',
  when: late,
  text: S => `Two years ago Titus Amory paid you for the use of a mill, for ninety-nine years in advance. ` + (flag(S, 'stand') === 'burned' ? `Then you burned the valley where it stood. ` : ``) + `Now the cold ones are coming south, and everybody fears that they'll be dead within the year. So he wants his money back for the ninety-seven years that he won't see.\nHe asks very politely. But there is a long line behind him, and every one of them has brought a paper like his.`,
  options: [
    { id: 'pay', label: 'Give him his money back', hint: 'You will have to pay everybody else in that line as well.',
      effects: [{ gold: -70, scale: true }, { commons: 6, why: 'Everybody in that line got their money back.' }, { honor: 4,
      why: "You gave back money that you could have kept." }],
      outcome: `Titus thanks you politely. Now he is a man with a bag of gold in a town where there is nothing to buy. He carries it around for three days. Then he comes back and asks what you would want for a mill.`,
      council: { chancellor: ["They'll thank you. And by Sunday they'll see that nobody can eat gold.", "They'll take the money, and by tonight they'll all be over the border.", "There was nowhere to go. The cold was coming to the other side of the border, too."] } },
    { id: 'hold', label: 'Tell him a deal is a deal', hint: 'He has paid for ninety-nine years. He can have them.',
      effects: [{ commons: -5, why: "Nobody in that line got anything back." }, { do: 'ready', k: 'host', n: 4 }],
      advocate: 'chancellor', outcome: `From now on he is on the wall every night with an axe, in a terrible temper. He has paid for ninety-seven more years, he tells everybody who will listen, and he is going to have them.`,
      council: { chancellor: ["He'll be furious. But a man who still has ninety-seven years to lose will fight for them.", "He'll leave tonight. We've just told him that there's nothing here for him.", "His money was here. He wasn't going to leave it to the cold ones."] } },
    { id: 'sell', label: 'Sell his years to somebody else', hint: 'Titus gets his money, if anybody still wants to buy next year.',
      effects: [{ gold: 15, scale: true, why: 'You take a small share of every sale.' }, { do: 'ready', k: 'folk', n: 3, why: 'People have seen that somebody still believes in next year.' }],
      outcome: `They are sold within a minute, to a girl of twenty with paint on her nose, who wants to get married when it's all over. By evening the whole line has sold its papers. People stop each other in the street to pass on the news: somebody is still buying.`,
      council: { whisperer: ["Somebody will buy. And then the whole town will hear that somebody did.", "Nobody will buy. Then the whole town will know that nobody believes in next year.", "There's always somebody who is twenty."] } },
  ],
});

// ---------------------------------------------------------------------------------------- the wedding
const next = S => (S.t % 4 ? 'spring' : 'summer');
decision({
  id: 'both_of_them', kind: 'petition', act: [3], title: 'She wants to marry both of them', scene: 'shrine', speaker: 'petitioner', speakerName: 'Zella Marsh',
  when: late,
  text: S => `Zella Marsh loves two men, Wilf and Wystan, and she can't choose. She would need more time. But everybody fears that they'll be dead by ${next(S)}. So she wants to marry the two of them, this week.\nThe men don't mind. They are wearing clean shirts, and Wystan has baked a cake. But the priest says that it's a sin, and he has turned his face to the wall. So now they're asking you.`,
  options: [
    { id: 'both', label: 'Marry the three of them', hint: 'You would have to do it yourself. The priest won\'t.',
      effects: [{ commons: 6,
      why: "Everybody in town wanted to see that wedding." }, { keepers: -7,
      why: "You did a priest's work, and you did it wrong." }, { do: 'ready', k: 'folk', n: 3 }],
      advocate: 'whisperer', outcome: `It's a very short wedding, because you have to make up the words. Wilf cries, and Wystan holds his hand. By the end of the month there have been sixteen more weddings like it, and a party of five. They say that it's mainly to save wood.`,
      council: { whisperer: ["The priests will be furious. And tomorrow there'll be a whole line of people who want the same.", "People will laugh about it for a day. Nobody else will want to do it.", "Zella wasn't the only one who had run out of time."] } },
    { id: 'one', label: 'Tell her to choose', hint: 'One of them will have to go home tonight.',
      effects: [{ keepers: 5, why: "The holy law says one husband." }, { commons: -4,
      why: "They had liked the other wedding better." }],
      outcome: `She shuts her eyes, turns round three times and points. It's Wystan. At the wedding Wilf makes a speech for the two of them, and he gets almost to the end of it. Every night he sleeps on the floor outside their door, in case something comes.`,
      council: { warden: ["The priest will be content, child. She'll do it, and one of those boys will break his heart.", "She knows which one it is, child. She has always known. She only needs a push.", "She really didn't know. She let her finger decide."] } },
    { id: 'after', label: S => 'Tell her to wait until ' + next(S), hint: S => 'By ' + next(S) + ' she may have nobody left to marry.',
      effects: [{ lords: 3,
      why: "They don't think that this is the time for weddings." }, { do: 'ready', k: 'host', n: 3 }],
      advocate: 'marshal', outcome: `By nightfall both men are standing on the north wall, one on each side of the gate. Neither will go home before the other. She brings them their supper in one dish, with two spoons, and she stays there while they eat.`,
      council: { marshal: ["I'll get two good men out of this. Neither will want to be the one who ran.", "They'll be gone by the morning, all three of them, over the south road.", "They wanted that wedding, and somebody had to hold the wall until then."] } },
  ],
});

// ---------------------------------------------------------------------------------------- the charms
decision({
  id: 'half_a_charm', kind: 'petition', act: [3], title: 'A charm that comes in halves', scene: 'market', speaker: 'petitioner', speakerName: 'Zebedee Crisp, a travelling trader',
  when: late,
  text: `Zebedee Crisp sells your soldiers a charm against the cold ones, for a week's pay. It's only tin, in two halves. It works while the halves touch, he says. So you have to buy it with a friend, and stand beside him all night.\n"That's so they'll buy two," he tells you. He is a cheat. But {whisperer}, your spy, has noticed something. Every night men freeze on your wall, but never one of the six hundred with his charm.`,
  options: [
    { id: 'buy', label: 'Buy one for everybody in town', hint: 'You\'d pay a cheat a lot of money for bits of tin.',
      effects: [{ gold: -45, scale: true }, { commons: 5 }, { do: 'ready', k: 'folk', n: 5 }],
      advocate: 'warden', outcome: `They are handed out at the well, and you only get one if you come with somebody. Widows go home with corporals. At the end there is an old man who has come alone. Zebedee looks at him for a while, and gives him the other half of his own.`,
      council: { warden: ["It's only tin, child. But nobody in this town will be alone next week.", "They'll feel safe with it, child, and then they'll go out alone in the dark.", "It only works for two. Everybody had understood that much."] } },
    { id: 'whip', label: 'Tell the soldiers that it\'s tin', hint: 'They have each paid him a week\'s pay.',
      effects: [{ honor: 5, why: "You told them the truth." }, { lords: 3,
      why: "They don't like it when a cheat grows rich." }, { commons: -3, why: "They had been happier with the charm." }],
      advocate: 'marshal', outcome: `You tell them in front of the whole army: it's tin, and the man is a cheat. They listen to the end. "Yes, {grace}," says a corporal. That evening you walk along the wall. They are all standing in pairs, with their arms touching, and they're looking at the view.`,
      council: { marshal: ["They'll listen, and they'll say yes. I don't think that they'll stop.", "They'll throw those things over the wall, and him after them.", "They had seen with their own eyes who froze and who didn't."] } },
    { id: 'tax', label: 'Take a third of his money', hint: 'Your crest goes on the charm, and the price goes up.',
      effects: [{ gold: 50, scale: true, sure: true }, { honor: -6, why: "You know that it's tin." }, { do: 'ready', k: 'host', n: 2 }],
      outcome: `With your crest on it, everybody wants one. Soon half a charm costs more than a horse. In your jail sits a man who has stolen one. Every day he asks if you have caught the one with the other half yet. He's cold, he says.`,
      council: { chancellor: ["With your crest on it, it will sell twice as well. And it will still be tin.", "With your crest on it nobody can be cheated any more, and the price will come down.", "Everybody was afraid, and your crest told them that they were right."] } },
  ],
});

// ---------------------------------------------------------------------------------------- the lords
decision({
  id: 'southern_cousins', kind: 'petition', act: [3], title: 'Your lords are running away', scene: 'dawn', speaker: 'petitioner', speakerName: 'Lord Cade',
  when: late,
  text: `Your lords are leaving before the cold ones come. At five in the morning their carriages stand at the south gate, twenty-three of them, with rags round the wheels so that nobody will hear. They have cousins in the south, says Lord Cade, whom they haven't visited for far too long.\nLady Denholm is wearing all her dresses at once. Everybody else in town has to stay, and some of them are already looking out of their windows.`,
  options: [
    { id: 'keys', label: 'Let them go, but take their keys', hint: 'Two hundred people from the north have no bed.',
      effects: [{ lords: -4, why: 'Strangers are sleeping in their beds.' }, { commons: 7 }, { do: 'ready', k: 'grain', n: 4 }],
      advocate: 'chancellor', outcome: `They hand over their house keys without a word. That night two hundred people sleep in Lord Cade's house. In the cellar they find food for months. They are very careful with everything. They have put his good towels away in a drawer, and they dry themselves on the curtains.`,
      council: { chancellor: ["They're in a hurry, so they'll say yes. And their cellars will feed us for months.", "They'll have emptied their houses. People like that don't leave a spoon behind.", "Lady Denholm had thought of her dresses. Nobody had thought of the cellars."] } },
    { id: 'shut', label: 'Shut the gate', hint: 'They stay here with everybody else, and so do sixty coachmen.',
      effects: [{ lords: -9, why: 'You have locked them in with the cold ones.' }, { do: 'ready', k: 'host', n: 5 }],
      advocate: 'marshal', outcome: `Lord Cade climbs down and looks at your wall, since he has to stay. That tower is in the wrong place, he says. He should know, because his grandfather was paid to put it there. By noon he has rolled up his sleeves, and nobody can stand him.`,
      council: { marshal: ["They'll hate you for it. But I'll get sixty coachmen, and some of the lords can fight.", "They'll sit in their carriages for weeks, and we'll have to feed the horses.", "Lord Cade can't see a wall without telling somebody how to build it."] } },
    { id: 'wave', label: 'Give each of them a letter', hint: 'It thanks the cousin for soldiers that he hasn\'t sent yet.',
      effects: [{ lords: 6,
      why: "You didn't stop them, and you didn't shout." }, { commons: -7,
      why: "They had to watch twenty-three carriages drive away." }, { do: 'ready', k: 'allies', n: 4 }],
      outcome: `Each letter thanks a cousin for the hundred men that he is sending you. Lady Denholm's cousin reads his out at dinner, to a full table, before he has understood it. Everybody claps. Now he has to send them. When the men arrive, they look very surprised.`,
      council: { whisperer: ["Some cousins will be too embarrassed to say no. But our people will watch the carriages leave.", "They'll throw the letters in the fire. What do they care about us in the south?", "Lady Denholm's cousin had read it aloud to forty guests before he knew what it said."] } },
  ],
});

// ---------------------------------------------------------------------------------------- two feet of ditch
decision({
  id: 'two_feet', kind: 'petition', act: [3], title: 'Two old men and a ditch', scene: 'hall', speaker: 'petitioner', speakerName: 'Thaddeus Vole, seventy-nine',
  when: late,
  text: `Thaddeus Vole and Urswick Penn have fought over two feet of ditch since before you were born. Both are almost eighty. The cold ones may be here soon, so they want a judgment while there is still time.\n"It's mine!" shouts Thaddeus. He can't walk. His own sons are on the wall, so Urswick's sons have carried him here in a chair. His map is the better one. But what will the two of them do when it's over?`,
  options: [
    { id: 'his', label: 'Give the ditch to Thaddeus', hint: 'His map is right. Then it\'s over, after fifty years.',
      effects: [{ honor: 5, why: "He was right, and you said so." }, { lords: 3, why: "A good map still counts for something." }, { commons: -3, why: "Everybody had liked Urswick Penn." }],
      outcome: `Urswick Penn shakes his hand. A week later he is dead, of nothing in particular. Every morning they carry Thaddeus out to his two feet of ditch, and he shouts across it. Then he waits for an answer.`,
      council: { chancellor: ["It's the law, and nobody can complain. But I don't know what they'll get up for tomorrow.", "It will be a relief to both of them. Fifty years are enough for any ditch.", "It was the only reason why Urswick Penn still got up in the morning."] } },
    { id: 'dig', label: 'Dig the town\'s ditch right there', hint: 'Your wall needs one, and it\'s a good place for it.',
      effects: [{ mat: -12, scale: true }, { do: 'ready', k: 'walls', n: 4 }],
      advocate: 'marshal', outcome: `It's twelve feet deep, with sharp stakes at the bottom, and it runs exactly along the line between them. They both sit on the edge in their chairs and shout at the men who are digging. Each of them says that the work is much better on his side.`,
      council: { marshal: ["We need a ditch there anyway. And those two will make sure that it's dug properly.", "It will break their hearts. We're taking away the only thing that they have left.", "It was never about the ditch. They needed something to shout about."] } },
    { id: 'summer', label: 'Put it off until August', hint: 'You say that you want to see the ditch when it\'s dry.',
      effects: [{ honor: -3,
      why: "The ditch is never dry, not even in August, and you knew it." }, { do: 'ready', k: 'folk', n: 3 }],
      advocate: 'chancellor', outcome: `Thaddeus calls it a disgrace, and Urswick calls it a scandal. They ride home on the same cart to write you a letter. It arrives on Friday, in two different hands, and it is extremely rude. They will both be there in August, it says, and so should you.`,
      council: { chancellor: ["They'll be furious, both of them together. I think that it will keep them alive.", "They'll give up. Nobody of eighty waits for August, not this year.", "Nobody gives up while he still has an angry letter to write."] } },
  ],
});

// ---------------------------------------------------------------------------------------- the coward
decision({
  id: 'ways_out', kind: 'petition', act: [3], title: 'The coward knows every way out', scene: 'wall', speaker: 'petitioner', speakerName: 'Urban Tranter, a deserter',
  when: late,
  text: `Your soldier Urban Tranter has run away three times this year. Twice he came back by himself, because it was raining. The law says that deserters hang, and {marshal}, your marshal, has the rope ready.\n"I'm a coward," says Urban. "I never said I wasn't. I've looked into it." There are five places where a man can get out through your wall, he says. {marshal} knew of one. Where a man can get out, the cold ones can get in.`,
  options: [
    { id: 'hang', label: 'Hang him', hint: 'It\'s the law. He is also the only one who knows all five.',
      effects: [{ dread: 6 }, { lords: 4,
      why: "They want the law to be kept, this year above all." }, { do: 'ready', k: 'walls', n: -2 }],
      advocate: 'marshal', outcome: `He doesn't give you any trouble. It isn't as bad as he had expected, he says on the way up. In the next month six more soldiers disappear. They must be getting out somewhere.`,
      council: { marshal: ["The law will be kept. But now nobody will ever tell us where those holes are.", "That will be the end of it. Nobody runs away once he has seen the rope.", "They were more afraid of the cold ones than of the rope, and the holes were still there."] } },
    { id: 'show', label: 'Make him show you all five', hint: 'Your builders will brick them up.',
      effects: [{ do: 'ready', k: 'walls', n: 5 }, { mat: -8, scale: true }], hidden: [{ later: 'tranters_door', in: 1 }],
      outcome: `He counts them on his fingers, and then he puts one finger down again. He shows you four. Your builders close them that same afternoon, and Urban holds the bucket. He has gone very pale, and he won't say why.`,
      council: { marshal: ["We'll close those holes. But I don't think that he'll tell us about all of them.", "He'll show us all five. Nobody keeps secrets with a rope in front of his nose.", "There was something at the fifth one, and he was more afraid of that than of the rope."] } },
    { id: 'captain', label: 'Put him in charge of the wall', hint: 'For a year he has thought about nothing but how to get out.',
      effects: [{ lords: -5,
      why: "You have put a deserter above their sons." }, { commons: 3,
      why: "He's the first officer who is as afraid as they are." }, { do: 'ready', k: 'walls', n: 4 }],
      advocate: 'whisperer', outcome: `Every night he tries to get out, and wherever he can do it, he has the place bricked up. He has never been so good at anything. After a month he comes to you, as white as a sheet. "There's no way out any more," says Urban Tranter.`,
      council: { whisperer: ["He'll find every hole in that wall. Your lords won't understand it.", "He'll be gone by Friday, and this time he'll have the keys.", "He did try to get away, every single night. That's why it worked."] } },
  ],
});
decision({
  id: 'tranters_door', kind: 'chain', title: 'Something knocks three times', scene: 'snow', speaker: 'marshal',
  text: `Your wall has a fifth way out. Urban Tranter, the deserter who showed you the other four, had kept quiet about it. It's an old door behind the workshops, no higher than your waist, and it's bolted from the inside.\nFor two nights something has been knocking on the other side. It isn't loud. It knocks three times, and then it waits, like a neighbour. You have come down with {marshal}, your marshal, to hear it. It's knocking now.`,
  options: [
    { id: 'brick', label: 'Brick up the door', hint: 'Two bricks thick, tonight. Nothing will get through there.',
      effects: [{ do: 'ready', k: 'walls', n: 4 }, { commons: -2,
      why: "People don't like to walk past that wall any more." }],
      advocate: 'marshal', outcome: `It goes on knocking while the builder works. Three times, and then it waits. After a while he is laying his bricks in the same rhythm, and he can't stop. When the last one is in, you hear nothing any more. He asks you if you can still hear it.`,
      council: { marshal: ["It will hold. But those who have heard that knocking won't forget it.", "Then it's done, and by tomorrow nobody will be talking about it.", "The builder told everybody that he could still hear it."] } },
    { id: 'back', label: 'Knock back', hint: 'Three times, with your own hand.',
      effects: [{ dread: -3,
      why: "People say that you said good evening to it." }, { do: 'ready', k: 'folk', n: 3 }],
      outcome: `There is a long wait. Then it knocks three times, lower down than before, and softer. You try it with two. It answers with two. Urban Tranter sits on a barrel with his hands over his ears. "I always used to say good night to it," he says.`,
      council: { warden: ["It only wants an answer, child. I don't think that it will hurt you.", "It will think that you've asked it in, child. It'll be through that door by midnight.", "It could have broken that old door on the first night. All it ever did was knock."] } },
    { id: 'open', label: 'Open the door', hint: 'Twelve archers stand behind you, ready to shoot.',
      effects: [{ honor: 4, why: "You opened the door." }, { do: 'ready', k: 'walls', n: -2 }, { do: 'ready', k: 'folk', n: 4 }],
      outcome: `Nobody is there any more. In the snow beside the door there is a hollow, about as big as a child sitting down. {marshal} puts a hand on the wall above it, and leaves it there. The bricks are warm. A chimney runs up behind them.`,
      council: { marshal: ["Whatever it is, I think it's alone. An army doesn't knock.", "There'll be hundreds of them out there, and we'll have opened the door for them.", "It was small, and it was alone. It had come because the wall is warm there."] } },
  ],
});

// ---------------------------------------------------------------------------------------- the last of the butter
decision({
  id: 'last_butter', kind: 'petition', act: [3], title: 'One day of real cake', scene: 'kitchen', speaker: 'petitioner', speakerName: 'Thirza Tapp, a baker',
  when: late,
  text: S => (S.res && S.res.grain >= 80 ? `You are saving the good flour for your soldiers, so the town eats bread with sawdust in it.` : `Flour is so short that the town eats bread with sawdust in it.`) + ` Thirza Tapp, a baker, throws a loaf at your wall. The wall has a dent now. "I won't go to my grave with that in my shop window!" she shouts.\nShe has hidden butter, honey and the last white flour in the country. She wants to bake cake for everybody, on one single day. {chancellor}, your chancellor, says that it would make three weeks of bread.`,
  options: [
    { id: 'cake', label: 'Let her bake the cake', hint: 'One day of cake, and three weeks less of bread.',
      effects: [{ grain: -14, scale: true }, { commons: 6 }, { do: 'ready', k: 'folk', n: 5 }],
      outcome: `You can smell it for miles. Everybody in town gets a slice, carries it home and eats it with the door shut. A month later one slice is still left. It goes from hand to hand on the north wall, in a tin. They only smell it.`,
      council: { whisperer: ["They'll be hungry later. But they'll still be talking about that cake on the last day.", "They'll be angry with us. Everybody here knows what three weeks of bread are worth.", "They did know. They also remembered what butter tastes like."] } },
    { id: 'sawdust', label: 'Sawdust bread, and no cake', hint: 'One part sawdust in five. The flour lasts three weeks longer.',
      effects: [{ grain: 14, scale: true }, { commons: -5,
      why: "Everybody had already heard about the butter." }, { do: 'ready', k: 'grain', n: 4 }],
      advocate: 'chancellor', outcome: `She obeys, and she stamps your name on every loaf. A man who is hit by one stays in bed for a week. {marshal}, your marshal, has asked for two hundred of them, a day old, to throw from the north wall.`,
      council: { chancellor: ["We'll have bread for three weeks more, and nobody will thank us for the taste.", "They'll get used to it. In a week nobody will taste the difference.", "It was your name that they read every morning, on the worst bread of their lives."] } },
    { id: 'seize', label: 'Take it all for the soldiers', hint: 'Butter and honey keep. Your soldiers will need them on the wall.',
      effects: [{ lords: 4,
      why: "They sleep better when the soldiers are fed." }, { commons: -4 }, { do: 'ready', k: 'grain', n: 3 }],
      outcome: `By noon your guards have carried everything away. Thirza Tapp stands in the street and shouts out her recipes, one after another: the honey cake, the plum cake, the one with almonds. A large crowd is standing round her, and they all have their eyes shut.`,
      council: { marshal: ["My men on the wall will be glad of it. Down in the street nobody will be.", "People will understand it. Those men will be standing up there for all of them.", "They might have understood it. But then she began with the recipes."] } },
  ],
});

// ---------------------------------------------------------------------------------------- the estimate
decision({
  id: 'the_estimate', kind: 'petition', act: [3], title: 'How many graves he should dig', scene: 'green', speaker: 'petitioner', speakerName: 'Yorath Spode, a gravedigger',
  when: S => !winter(S),
  text: S => `Yorath Spode digs the graves in your capital, and he needs a number from you. The ground is soft now. In winter one grave takes him a whole day. So he wants to know now how many people will die when the cold ones come.\n` +
    (told(S) ? `He won't hold you to it. The nearest fifty will do. "And do I count theirs?" asks Yorath. "You told us that they're only people."` : `He won't hold you to it. The nearest fifty will do. "My father had the year when Eskarne froze," says Yorath. "Nobody would tell him. He was still digging in June."`),
  options: [
    { id: 'number', label: 'Tell him three hundred', hint: 'Then you have said it aloud, and everybody will see the holes.',
      effects: [{ honor: 4, why: "You didn't pretend." }, { commons: -4 }, { do: 'ready', k: 'grain', n: 5 }],
      outcome: `He digs them in long rows and lays boards over them, and people walk out of town to look. Then Cook has an idea. It's cool down there, so she fills the graves with turnips for the winter. Nobody can die now, she tells him. The graves are full.`,
      council: { warden: ["It's honest, child. But everybody will walk past those holes and wonder which one is theirs.", "They'll be calmer for it, child. People are only afraid of what they aren't told.", "They had been told. Now they could also go and look at it, in rows."] } },
    { id: 'none', label: 'Tell him none', hint: 'You don\'t know that, and he has done this for thirty years.',
      effects: [{ commons: 6, why: "It did them good to hear you say it." }, { honor: -2 }],
      outcome: `Yorath nods and goes home. At two in the morning he gets up again and digs, with a cloth over his lantern. All over that part of town people lie in bed and listen to him trying to be quiet.`,
      council: { whisperer: ["People will be glad that you said it. That gravedigger won't believe a word.", "He'll go home and sleep. He only wanted somebody to say it.", "He had been a gravedigger for thirty years. He had never seen a winter without a funeral."] } },
    { id: 'trench', label: 'One long trench at the north wall', hint: 'Eight feet deep. Until you need it, it can stop an enemy.',
      effects: [{ dread: 4 }, { commons: -5, why: "They know what it is." }, { do: 'ready', k: 'walls', n: 5 }],
      advocate: 'marshal', outcome: `You tell everybody that it's a ditch, to protect the wall. "Yes, {grace}," say the men who are digging it. They do a beautiful job, deep and straight. Then one of them asks you on which side the priest is going to stand.`,
      council: { marshal: ["It will make that wall much stronger. And every man who digs will know what else it's for.", "They'll think that it's a ditch. Nobody looks twice at a ditch.", "You had put Yorath Spode in charge of it, and everybody knew what he does."] } },
  ],
});

// ---------------------------------------------------------------------------------------- the hiding places
const away = S => ['maud', 'hollin'].indexOf(flag(S, 'children')) >= 0;
decision({
  id: 'hiding_places', kind: 'petition', act: [3], title: 'The girl who sells hiding places', scene: 'kitchen', speaker: 'petitioner', speakerName: 'Tabitha, ten years old',
  when: late,
  text: S => `People are so afraid of the cold ones that they're hiding in your castle. Two sisters live in the bread oven, and a man in the clock. They pay a silver spoon a night to Tabitha, who is ten` +
    (away(S) ? `, and should be in the south` : ``) + `. She knows sixty-three good places.\nCook wants her oven back, and most of the spoons are yours. You ask about your own bedroom. "Under the bed is sold," says Tabitha. "On top is still free."`,
  options: [
    { id: 'list', label: 'Buy her whole list', hint: 'Sixty-three holes in your own castle. She wants gold for it.',
      effects: [{ gold: -30, scale: true }, { do: 'ready', k: 'folk', n: 5 }],
      advocate: 'whisperer', outcome: `She writes it all down, with the prices. {marshal}, your marshal, reads it, stands up, and goes to look at the one behind the armoury. A hundred people could hide in there. At the back there is a second door that nobody had known about. It opens to the river.`,
      council: { whisperer: ["She'll have found some that we don't know about. That is worth more than the gold.", "We'll be paying good gold for a list of cupboards.", "One of the cupboards had a second door, and it opened to the river."] } },
    { id: 'spoons', label: 'Make her give the spoons back', hint: 'Nobody should have to pay to hide in your house.',
      effects: [{ honor: 3 }, { grain: -10, scale: true, why: 'You have three hundred guests now, and they eat.' }, { commons: 5 }],
      outcome: `She goes from door to door that same evening. The crown has closed her down, she says. From now on it will do the whole thing itself, for nothing. By supper there are three hundred people in your yard with their blankets, and they ask which cupboard is theirs.`,
      council: { chancellor: ["Once it costs nothing, everybody will want one. And we'll have to feed them, too.", "They'll take their spoons and go home, and Cook will get her oven back.", "They had never cared about the spoons. They were afraid to be at home."] } },
    { id: 'one', label: 'Ask her for one for yourself', hint: 'For the worst night. She\'ll have to think about it.',
      effects: [{ gold: -5 }, { do: 'ready', k: 'host', n: -2, why: 'Your soldiers have heard that you looked for a place to hide.' }, { do: 'ready', k: 'folk', n: 4, why: 'It helps people to know that you are afraid, too.' }],
      outcome: `There is one that she has told nobody about, behind the panels on the back stairs. You can see out, and nobody can see in. There's an old green cushion in it. You know that cushion. You hid here yourself when you were small. Five gold, she says.`,
      council: { whisperer: ["People will like it that you're afraid as well. I don't know if the soldiers will.", "Nobody will ever hear of it. A girl who sells secrets knows how to keep one.", "By the next morning she was telling everybody that even you had come to her."] } },
  ],
});

// ---------------------------------------------------------------------------------------- the paper
decision({
  id: 'whatever_she_asks', kind: 'petition', act: [3], title: 'Your grandfather\'s promise', scene: 'market', speaker: 'petitioner', speakerName: 'Ursula Wragg, a washerwoman',
  when: late,
  text: `Fifty years ago a washerwoman pulled your grandfather out of a river. He gave her a paper with his seal on it: "Whatever she asks, once." Her daughter, Ursula Wragg, has kept it ever since. Today she is asking.\nShe wants her grandson to come down from the north wall before the cold ones get there. She has stopped you beside the town well, and the whole line has gone quiet. They all have somebody up there.`,
  options: [
    { id: 'pay', label: 'Keep the promise', hint: 'Her grandson comes down. Everybody else\'s stays up there.',
      effects: [{ honor: 8 }, { commons: -8, why: 'Everybody else in that line still has a son up there.' }],
      outcome: `The boy is sent for, and he hears about the paper in front of his whole company. "I'm not going," he says. "I know you're not," says Ursula Wragg. "What do you think I needed the paper for?" It takes six men to carry him down.`,
      council: { whisperer: ["You'll have kept your family's word. And everybody else will ask what their own sons are worth.", "They'll be touched. Everybody likes to see an old promise kept.", "They were thinking of their own sons. Nobody had given them a paper."] } },
    { id: 'no', label: 'Leave him on the wall', hint: 'Your grandfather gave his word. You would be breaking it.',
      effects: [{ honor: -8 }, { commons: 4,
      why: "Nobody's grandson is worth more than theirs." }, { do: 'ready', k: 'host', n: 3 }],
      advocate: 'marshal', outcome: `She folds up the paper. He had such a beautiful hand, your grandfather, she says. After that she goes up there herself. Every day she stands beside the boy with a wooden club. He has asked if somebody could please move her.`,
      council: { marshal: ["If one goes, they'll all want to go. But everybody will see that you broke a promise.", "He'll run away in the night. She'll make sure of that.", "He didn't want to leave. So she came up to him."] } },
    { id: 'other', label: 'Offer her something else', hint: 'A house, for example. It does say "whatever she asks".',
      effects: [{ honor: 3, why: "You found a way to keep the promise." }, { commons: 2,
      why: "Nobody at the well could find anything wrong with it." }, { lords: -4,
      why: "That place beside you should have gone to one of their sons." }], hidden: [{ flag: 'wragg_boy' }],
      outcome: `She thinks about it. Then he shall stand beside you on the last night, she says, wherever you are. Nobody will be better guarded. The whole line thinks it over, and nods. He has been at your side since Thursday. He breathes through his mouth.`,
      council: { chancellor: ["She'll ask for something that you didn't expect. She has had a long time to think.", "She'll take the house. Nobody in her street has ever said no to a house.", "What would she do with a house if he wasn't in it?"] } },
  ],
});

// ---------------------------------------------------------------------------------------- the duel
decision({
  id: 'first_of_may', kind: 'petition', act: [3], title: 'Two young lords want to duel', scene: 'snow', speaker: 'marshal',
  when: late,
  text: `{marshal}, your marshal, has got you out of bed before dawn. On the north wall two young lords, Thorold and Valery, want to kill each other. A year ago Thorold said something about Valery's hat. But each of them commands a gate, and you need both when the cold ones come.\nYou ask Thorold why it has to be today. "We'll probably all be killed this winter," he says. "I'd like it to be by somebody I know."`,
  options: [
    { id: 'may', label: 'Forbid it until the first of May', hint: 'At noon, and you will be the judge. Until then they must stay alive.',
      effects: [{ lords: 4, why: "Both families still have their sons." }, { do: 'ready', k: 'host', n: 4 }], hidden: [{ flag: 'duel_in_may' }],
      advocate: 'marshal', outcome: `Nobody else in town has any plans for May. Every day they visit each other to make sure that it's still on. When Valery gets a cough, Thorold sits up with him all night. He won't let him die of a cough, he tells the doctor.`,
      council: { marshal: ["Each of them will want to be alive in May, if only to kill the other.", "They'll do it tomorrow, behind my back. Nobody can make two young fools wait.", "They were the only two people in town who knew what they'd be doing in May."] } },
    { id: 'now', label: 'Let them fight', hint: 'It\'s their right. You may need somebody new for one of the gates.',
      effects: [{ lords: 6,
      why: "They say that a lord may fight when he likes." }, { honor: 2,
      why: "You didn't stand between a man and his word." }, { do: 'ready', k: 'host', n: -3 }],
      outcome: `It's too dark to see much. Thorold hits Valery in the arm by accident, and is sick in the snow. Valery holds his head for him. They have three good arms between them now, they tell you. Would it be possible to share a gate?`,
      council: { marshal: ["One of them will get hurt, and then I'll be short of an officer.", "By breakfast one of them will be dead, and the other won't be any use to me.", "It was dark, and when it came to it, neither of them wanted to do it."] } },
    { id: 'hat', label: 'Let the soldiers judge the hat', hint: 'The whole wall votes on it. One of the two will be laughed at.',
      effects: [{ commons: 6,
      why: "It was the best morning on that wall for months." }, { lords: -5, why: "Common soldiers voted on a lord's hat." }, { do: 'ready', k: 'folk', n: 2 }],
      outcome: `The hat goes along the wall on the end of a spear, and everybody votes. Thorold was right. It's a terrible hat. From that day on Valery wears it on the wall in every kind of weather, out of spite, and holds on to it with both hands.`,
      council: { whisperer: ["The whole wall will laugh. The lords won't like it that one of them was laughed at.", "Valery will never get over it. Now he'll want to fight every man on that wall.", "Valery found something that annoys them all more than a fight. He goes on wearing the hat."] } },
  ],
});

// ---------------------------------------------------------------------------------------- a penny a day
decision({
  id: 'penny_a_day', kind: 'petition', act: [3], title: 'They bet on the day it comes', scene: 'wall', speaker: 'whisperer',
  when: late,
  text: S => `The soldiers on the wall wait for the cold ones, and the waiting is worse than a fight. So Corporal Tuck takes bets. For a penny you can bet on the day when they'll come.\nMost people laugh about it. But ` + (far(S) ? `a boy at Lastlight, your northern fort,` : `a boy on the north tower`) + ` has borrowed money and put it all on one single week. He has the best eyes in the army. {whisperer}, your spy, thinks that the boy has seen something out there.`,
  options: [
    { id: 'who', label: 'Ask the boy what he has seen', hint: 'He would lose his bet. You would have to pay him for it.',
      effects: [{ honor: 2, why: 'You listened to a boy whom nobody else had asked.' }, { gold: -8 }, { do: 'ready', k: 'walls', n: 4, why: 'Now you know how much time there is left to build.' }],
      advocate: 'whisperer', outcome: `Every morning he counts the trees on the last hill. There used to be sixty. The mist takes a few more each week, and he has worked it out on a door. {marshal}, your marshal, has the door carried down to the council.`,
      council: { whisperer: ["He knows something, and he was too shy to say it. We'll learn how much time we have.", "He's a gambler, and he has borrowed too much. That is all that there is to it.", "A gambler doesn't get up every morning to count trees."] } },
    { id: 'buy', label: 'Bet your own penny on "never"', hint: 'By tonight everybody will know. They\'ll think you know something.',
      effects: [{ honor: -4,
      why: "You made them believe something that you don't know." }, { commons: 7 }, { do: 'ready', k: 'host', n: 2 }],
      outcome: `Corporal Tuck asks you if you have heard something. You tell him that you aren't allowed to say. By evening everybody wants to bet on "never", and the price has gone up to two silver. On the north tower they are singing.`,
      council: { marshal: ["It isn't true, and half of them will guess that. But tonight they'll sleep.", "They'll see through it at once, and then they'll think that you're afraid.", "They didn't want to see through it. Nobody asked a single question."] } },
    { id: 'shut', label: 'Forbid the betting', hint: 'Nobody should make money out of that day.',
      effects: [{ lords: 4,
      why: "They had heard that people were betting on their deaths." }, { honor: 2, why: "It was ugly, and you stopped it." }, { do: 'ready', k: 'host', n: -3 }],
      outcome: `Corporal Tuck gives everybody their pennies back. Now there is nothing on the wall but the wall. On the third day two companies get into a fight about whose turn it is to carry a bucket. There isn't anything in the bucket.`,
      council: { marshal: ["They'll obey. And then they'll have nothing to do but wait, and that is bad for soldiers.", "It will do them good. A soldier who isn't thinking about his bet keeps his eyes open.", "It was the only thing up there that had made the days different from each other."] } },
  ],
});

// ---------------------------------------------------------------------------------------- the last evening
wall({ who: 'Titus Amory', when: S => chose(S, 'mill_lease') === 'hold', text: 'Titus Amory, who paid for his mill for ninety-nine years, has brought an axe. There are ninety-seven years left, he says.' });
wall({ who: 'Zella', when: S => chose(S, 'both_of_them') === 'both', text: 'Zella Marsh, who married two men, has one of them on each side of her. It\'s the warmest place on the wall.' });
wall({ who: 'The tin charms', when: S => chose(S, 'half_a_charm') === 'buy', text: 'Everybody stands in pairs tonight, all along the wall. Each pair holds the two halves of a tin charm together.' });
wall({ who: 'Urban Tranter', when: S => chose(S, 'ways_out') === 'captain', text: 'Urban Tranter, the coward, commands the north wall. He has closed every way out himself. Now he has to stay.' });
wall({ who: 'The Wragg boy', when: S => !!flag(S, 'wragg_boy'), text: 'Ursula Wragg\'s grandson is standing beside you, as you promised her. He is breathing through his mouth.' });
wall({ who: 'Thorold and Valery', when: S => !!flag(S, 'duel_in_may'), text: 'Lord Thorold and Lord Valery, who have a duel in May, hold a gate each. Sometimes one of them shouts: "May!"' });
wall({ who: 'The last slice', when: S => chose(S, 'last_butter') === 'cake', text: 'The last slice of Thirza Tapp\'s cake is going along the wall in its tin. Tonight they eat it, a crumb each.' });
wall({ who: 'Thaddeus Vole', when: S => chose(S, 'two_feet') === 'dig', text: 'Two old men are being carried in from the ditch in their chairs. They are still shouting about whose side is deeper.' });
