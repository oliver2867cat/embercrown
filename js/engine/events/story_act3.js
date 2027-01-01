// Act III, the Reckoning: where to stand, what to give up, and who comes.
// The second beacon, the one at the edge, the bread and honey, the wall and the fire are in spine.js; the last evening
// is in north.js. Short, and every card is about giving something up. Spoilers throughout.
import { decision, wall } from '../events.js';
import { HOUSE, standsIn } from '../data/houses.js';
import { home, bond, flag, who, chose, seen, rel, status, revealed, realmKnows, owns, hostIn, lastOne, knowsCompany } from '../data/storylib.js';

const last = S => S.t >= 28 && revealed(S);
const open = (S, id) => (S.oaths || []).some(o => o.id === id && o.status === 'open');
const told = S => !!(flag(S, 'told_realm') || flag(S, 'crowns_told'));
const sworn = (S, h) => ['ally', 'vassal'].indexOf(status(S, h)) >= 0;

// A deserter, caught going the wrong way. What he does with the shoes is the first sign that any of them can be given anything back.
decision({
  id: 'wrong_way', kind: 'story', title: 'He went after his dead wife', scene: 'snow', speaker: 'marshal', order: 4, long: true,
  trigger: S => last(S) && S.t <= 31,
  text: `{marshal}, your marshal, has caught a deserter, the best archer you have. In the night he climbed over the wall with a bundle. But he wasn't running away from the cold ones. He was walking toward them.\nHis wife died of the red sleep two winters ago. On the tenth night she got up and walked north, and now she is out there with the others. In the bundle are a coat and a pair of shoes. "Her feet must be cold," says the archer. "I only wanted to bring her these."`,
  options: [
    { id: 'go', label: 'Let him go to her', hint: 'You lose your best archer. He may become one of them.',
      effects: [{ honor: 3 }, { do: 'ready', k: 'host', n: -3, why: "Half the wall has somebody out there. They all saw you let him go." }], hidden: [{ flag: 'one_shoe' }],
      outcome: `On Thursday he is back. He found her. She wouldn't stop for him, he says, but he walked along beside her, and he got one of the shoes onto her foot. Then he goes back up to his post. He has the other shoe inside his coat.`,
      council: { marshal: ["He'll find her, {grace}. I don't know if he'll come back to us.", "He won't come back, {grace}. Nobody ever has.", "His wife hadn't stopped for him. So he went back to the wall, because that is where she'll be coming."] } },
    { id: 'post', label: 'Send him back to the wall', hint: 'He can hit a walnut at eighty yards. You need him.',
      effects: [{ do: 'ready', k: 'host', n: 5 }], hidden: [],
      advocate: 'marshal', advice: { marshal: "I can't hang every man who misses his wife, {grace}. I'd have nobody left." },
      outcome: `"Yes, {grace}," he says, and goes back up. All that month he doesn't miss once. He has hung the shoes on the north side of the wall by their laces, as low down as he can reach.`,
      council: { whisperer: ["He'll do his duty. And every night he'll look for her.", "Tomorrow night he'll be over that wall again, {grace}.", "He didn't have to go and look for her any more. She is on her way here."] } },
    { id: 'hang', label: 'Hang him as a deserter', hint: "It's the law, and the whole army is watching you.",
      effects: [{ dread: 6 }, { lords: 4,
      why: "The law is the law, they say. None of them has anybody out there." }, { do: 'ready', k: 'host', n: -5 }], hidden: [],
      outcome: `Nobody says a word about it. That night three more men climb over the wall, and all three of them go north. One of them has stopped to pick up the shoes.`,
      council: { marshal: ["They'll all see it, {grace}. It won't stop the ones who miss somebody.", "It will be a lesson to them, {grace}. Nobody will climb over that wall again.", "They weren't afraid of the rope. There was somebody out there whom they missed."] } },
  ],
});
decision({
  id: 'where_to_stand', kind: 'story', title: 'The first fort in their way', scene: 'council', speaker: 'marshal', order: 3, urgent: true,
  trigger: S => S.t >= 29 && !!chose(S, 'act_three') && owns(S, 'lastlight'),
  text: `The cold ones are coming down the old road. They'll reach Lastlight first, your fort in the north. There are two hundred soldiers in it. They could hold it for a few days, says {marshal}, your marshal, but not many of them would come home.\nThe old sergeant up there has sent you a message. He isn't complaining, he writes. He'd only like to know by Thursday what you have decided, so that he can tell the cook.`,
  options: [
    { id: 'lastlight', label: 'Tell them to hold the fort', hint: 'They may all die to buy you time. They know that.',
      effects: [{ fort: 1, p: 'lastlight', if: S => S.prov.lastlight.fort < 3 }, { mat: -20 }, { do: 'ready', k: 'walls', n: 4 }], hidden: [{ flag: 'stand', v: 'lastlight' }],
      advocate: 'marshal', advice: { marshal: "Every one they stop up there is one that our children don't have to see." },
      outcome: `You send them a thousand arrows and the good salt pork. Two days later the sergeant answers: "Cook says, what about onions?" You send the onions. You put a letter in with them. It takes you longer than anything you have ever written.`,
      council: { whisperer: ["They'll stay, {grace}, every one of them. They know what it could cost.", "Half of them will have run away before the cold ones get there.", "Every name was still in the book, two hundred and six. Not one of them had left.", 'two_hundred'] } },
    { id: 'cinderfell', label: 'Bring the soldiers home', hint: 'The fort has never fallen in three hundred years. Only villagers would stay.',
      effects: [{ do: 'ready', k: 'host', n: 4, why: "Nobody else has watched the cold ones from so close." }, { commons: 4,
      why: "Two hundred families have somebody back at the table." }, { lords: -5,
      why: "That fort has never fallen, and you have left it to a village." }], hidden: [{ flag: 'stand', v: 'cinderfell' }],
      outcome: `They arrive at dusk, marching in step. The people in the village below the fort wouldn't come. Somebody has to shut that gate in the evening, they said. So the old sergeant left them the key. He stands in your yard, and doesn't know what to do with his hands.`,
      council: { chancellor: ["Two hundred families will be happy. Your lords will say that you have given the north away.", "Everybody will be relieved, {grace}. Nobody wanted that fort any more.", "For three hundred years it had stood between them and the cold. Now only a village did."] } },
    { id: 'burn', label: 'Burn the valley in their way', hint: 'Harrowdale, with every barn and bridge. It buys you one season.',
      req: S => (owns(S, 'harrowdale') ? null : "Harrowdale isn't yours to burn."),
      effects: [{ raze: 'farm', p: 'harrowdale' }, { do: 'host_delay', n: 1 }, { commons: -7 }], hidden: [{ flag: 'stand', v: 'burned' }],
      outcome: `Most of the farmers light the fires themselves. They don't want anybody else to do it. On the second day you ride through, to see that nobody has been left behind. In one of the houses somebody had swept the floor before she set fire to it.`,
      council: { marshal: ["It will hold them up for a season. And there won't be anything left of that valley.", "The farmers will fight us for every barn, {grace}.", "They had seen what was coming down the road. They only wanted to do it themselves."] } },
  ],
});
decision({
  id: 'send_the_small', kind: 'story', title: 'Four thousand and twelve children', scene: 'village', speaker: S => (home(S) ? 'liora' : 'warden'), order: 6,
  trigger: S => S.t >= 30 && !!chose(S, 'act_three'),
  text: S => (home(S) ? `Your sister Liora` : `{warden}, who tends the magic fire,`) + ` has counted them. There are four thousand and twelve children in the town who are younger than ten, and most of them are standing in your yard, more or less in lines.\n"They can't be here when it happens," says ` + (home(S) ? `Liora` : `{warden}`) + `. "So where do we send them?" A very small boy has got hold of the back of your belt. He won't tell anybody whose he is.`,
  options: [
    { id: 'maud', label: 'Down the river with Cutter Maud', hint: 'She is a robber queen. Nobody is better with boats.',
      req: S => (!status(S, 'fens') ? 'There is nobody left on that river.' : status(S, 'fens') === 'war' ? 'Cutter Maud is at war with you.' : sworn(S, 'fens') || status(S, 'fens') === 'pact' || rel(S, 'fens') >= 10 ? null : "She'd do it for a friend. You aren't one."),
      effects: [{ gold: -40, scale: true }, { do: 'ready', k: 'folk', n: 6 }], hidden: [{ flag: 'children', v: 'maud' }],
      outcome: `Cutter Maud has to sign for them. She has never signed for anything in her life, and she makes a cross. "I've stolen most things," she says. "Nobody ever gave me any." She counts them twice as they climb into her boats. Four thousand and twelve.`,
      council: { whisperer: ["She'll get them through, {grace}. She'll even be proud of it.", "She'll want more money for them by Sunday, {grace}. She's a robber.", "In her whole life nobody had trusted her with anything before."] } },
    { id: 'hollin', label: 'Into the deep forest', hint: 'The forest people can keep them warm. It is a very long walk.',
      req: S => (flag(S, 'warm_house') && status(S, 'hollin') && status(S, 'hollin') !== 'war' ? null : "You don't know what is in there. The Thane has never told you."),
      effects: [{ rel: 6, house: 'hollin' }, { do: 'ready', k: 'folk', n: 6 }], hidden: [{ flag: 'children', v: 'hollin' }],
      outcome: `They walk in one long line, and each of them holds on to the coat in front. It gets dark before they reach the trees. But the Thane has hung a lantern on every tree, from the edge of the forest to his own door. It's twelve miles.`,
      council: { marshal: ["They'll be safe there, {grace}. It's a long way for short legs.", "Half of them will get lost in the dark, {grace}.", "The forest people know about the dark. They had got ready for it before anybody asked."] } },
    { id: 'crypt', label: 'Hide them under the castle', hint: "It's deep and warm down there. There is only one way out.",
      effects: [{ commons: 3 }, { do: 'ready', k: 'folk', n: 2 }], hidden: [{ flag: 'children', v: 'crypt' }],
      outcome: `They sleep in rows between the tombs, close to the magic fire. It's the warmest place in the kingdom. At midnight you go down to look at them, and you stay until morning. You stand the whole time between the children and the fire.`,
      council: { warden: ["They'll be warm, child. But if anything comes down those stairs, they're trapped.", "They'll be warm down there, child, and for once you'll sleep in peace.", "That fire takes its warmth from people. You stood between it and the children until the morning."] } },
    { id: 'home', label: 'Leave them with their mothers', hint: 'Nobody is torn apart. But they will hear all of it.',
      effects: [{ commons: 6 }, { do: 'ready', k: 'host', n: -3 }], hidden: [{ flag: 'children', v: 'home' }],
      outcome: `Now there is one house in every street with a chair wedged against the door and a number chalked on it, so that the children can be found. As you walk past one of them, a very small voice inside is explaining the rules to the others.`,
      council: { marshal: ["Their mothers will be glad. My soldiers will keep looking over their shoulders.", "My soldiers will fight like bears, {grace}, with their children right behind them.", "All night they had one ear on the street behind them."] } },
  ],
});

// ------------------------------------------------------------------- what was sworn on the first day
decision({
  id: 'due_shield', kind: 'story', title: 'Who gets the last bread?', scene: 'village', speaker: 'chancellor', order: 5,
  trigger: S => S.t >= 29 && !!chose(S, 'act_three') && open(S, 'vow_shield'),
  text: S => `On the day you were crowned, you swore that nobody would go hungry. ` + ((S.res && S.res.grain) >= 120 ? `The barns are full, but not for a siege. ` : `Now there isn't enough bread. `) + `{chancellor}, your chancellor, has counted three times. You can feed the soldiers on the wall, or you can feed the town.\nIf the soldiers eat, three hundred people in Tallow Row, the poorest street, will starve. They are standing in line at your barn, very quietly. Somebody has written your promise on a slate, and is holding it up.`,
  options: [
    { id: 'town', label: 'Feed the town', hint: 'You keep your promise. Your soldiers fight hungry.',
      effects: [{ keepOath: 'vow_shield' }, { do: 'ready', k: 'host', n: -5 }], hidden: [{ flag: 'slate_kept' }],
      outcome: `The soldiers find out when they smell other people's bread. That night you walk along the wall. In the last guardroom six men are sharing one egg. When they see you, they cut it into seven.`,
      council: { marshal: ["They'll live, {grace}. And my men will stand on that wall with empty stomachs.", "My men won't stand for it, {grace}. Half of them will throw down their spears.", "Most of them had a mother or a sister in that line."] } },
    { id: 'wall', label: 'Feed the soldiers', hint: 'You break your promise. Three hundred people will starve.',
      effects: [{ breakOath: 'vow_shield' }, { do: 'ready', k: 'host', n: 6 }], hidden: [],
      outcome: `The bread carts turn around in front of everybody. The people go home. They leave the slate behind, leaning against the barn door. It rains all that week, and every morning somebody has written the words on it again.`,
      council: { chancellor: ["The soldiers will have their strength. In Tallow Row they'll remember what you promised.", "People will understand it, {grace}. Without soldiers there won't be a town.", "Understanding it didn't fill their bowls. And they had your promise in writing."] } },
    { id: 'horses', label: 'Kill the horses and feed them all', hint: 'Three hundred and eleven horses. One of them is yours.',
      effects: [{ keepOath: 'vow_shield' }, { loseMen: 0.08, why: "Some of the riders went home when their horses were gone." }, { lords: -6,
      why: "Some of them had been there when those horses were born." }], hidden: [{ flag: 'slate_kept' }, { flag: 'ate_horses' }],
      outcome: `You take your own horse down first, so that nobody can say you didn't. He has one white foot. He thinks that you have come to give him an apple.`,
      council: { chancellor: ["Everybody will eat. Your lords will never forgive you for their horses.", "Your lords will understand it, {grace}. They have given up so much already.", "They had given up land and money. Nobody had ever asked for their horses."] } },
  ],
});
// the land you were born to, and have lost
const gone = S => [['lastlight', 'Lastlight'], ['harrowdale', 'Harrowdale']].filter(x => !owns(S, x[0])).map(x => x[1]), whole = S => !gone(S).length;
decision({
  id: 'due_restorer', kind: 'story', title: 'Four villages on the wrong side', scene: 'council', speaker: 'marshal', order: 5, long: true,
  trigger: S => S.t >= 29 && !!chose(S, 'act_three') && open(S, 'vow_restorer'),
  text: S => `On the day you were crowned, you swore to win back your father's lost towns, and never to give up another one. ` + (gone(S).length ? `Since then you have lost ` + gone(S).join(' and ') + `. ` : ``) + `Now {marshal}, your marshal, has drawn a line on the map. It's a good line, with walls along it, and enough soldiers to hold them. Four villages are on the wrong side of it.\n{marshal} has put a thumb over their names, and hopes that you haven't noticed.`,
  options: [
    { id: 'hold', label: S => (whole(S) ? 'Protect every village' : 'Give up nothing more'), hint: S => (whole(S) ? 'You keep your promise. Your army is spread too thin.' : 'Your army is spread thin. Win back the rest, or your promise is broken.'),
      effects: [{ keepOath: 'vow_restorer', if: whole }, { do: 'ready', k: 'walls', n: -5 }], hidden: [],
      outcome: `You ride out to tell them yourself. In the last of the four villages people have already carried all their furniture out to the road. They listen to you. Then, without a word, they pick it up again and begin to carry it back in.`,
      council: { marshal: ["They'll be grateful, {grace}. And our line will be as thin as paper.", "Four villages more or less won't make any difference, {grace}.", "A village has two ends, and one soldier can only stand at one of them."] } },
    { id: 'line', label: 'Give up the four villages', hint: 'You break your promise. Everybody lives behind a wall.',
      effects: [{ breakOath: 'vow_restorer' }, { do: 'ready', k: 'walls', n: 7 }, { unrest: 5, p: 'all',
      why: "Everybody wonders now on which side of the next line they'll be." }], hidden: [],
      outcome: `It takes them three days to come in, with all their cows. One old woman stops when she gets to the line, which is only a ditch. "Is that all it is?" she says. Then she steps over it.`,
      council: { marshal: ["It's a good line, and they'll come. But now everybody will ask where the next one goes.", "They'll never come, {grace}. Farmers don't leave their land.", "Their carts had been standing ready behind the barns for weeks."] } },
    { id: 'ask', label: 'Let the villages decide', hint: "It's their lives. Some of your soldiers would go with them.",
      effects: [{ keepOath: 'vow_restorer', if: whole }, { loseMen: 0.04 }, { do: 'ready', k: 'folk', n: 5 }], hidden: [{ flag: 'asked_villages' }],
      outcome: `Three of the villages come in. The fourth has talked it over, and says no, thank you. They'd be glad of some arrows, if you can spare any. You leave them every arrow on the cart. Then you leave them the cart.`,
      council: { whisperer: ["Most of them will come in. There is always one village that won't.", "They'll all stay, {grace}. And then we'll have to go out and get them.", "People dig in their heels if you order them to leave. You had asked them."] } },
  ],
});
decision({
  id: 'due_keeper', kind: 'story', title: 'The fire is burning low', scene: 'hearth', speaker: 'warden', order: 5,
  trigger: S => S.t >= 29 && !!chose(S, 'act_three') && open(S, 'vow_keeper'),
  text: S => `On the day you were crowned, you swore that the magic fire would never go out. Since the cold ones turned around, it has burned lower every night. ` + (flag(S, 'thessaly_keeps') && who(S, 'warden') === 'thessaly' ? `You told Mother Thessaly to let nobody near it. Now she has come to fetch you.` : `{warden}, who tends it, wants to know what to do.`) + `\nIf you build it up, it will warm every soldier on your wall, and somewhere people will freeze for it. If you let it go to sleep, nobody will. The shovel and the rake are ready.`,
  options: [
    { id: 'build', label: 'Build it up', hint: S => (open(S, 'cold_crown') ? 'It keeps one promise, and breaks another: you swore never to use it again.' : 'You keep your promise. Somebody else pays for it.'),
      effects: [{ keepOath: 'vow_keeper' }, { breakOath: 'cold_crown', if: S => open(S, 'cold_crown') }, { ember: 4 }, { do: 'ready', k: 'walls', n: 4 }], hidden: [{ ash: 8 }],
      outcome: S => `It has never burned so well. All night people come to the top of the stairs to look at it. ` + (told(S) || ['read', 'burn'].indexOf(chose(S, 'it_gets_out')) >= 0 ? `They know by now what it lives on. They stand there with their hands in their sleeves, and nobody holds them out to the warmth.` : `They don't know what it lives on. They hold out their hands to the warmth, and thank you for it. You keep yours in your sleeves.`) },
    { id: 'bank', label: 'Let it go to sleep', hint: 'You break the first promise that you ever made.',
      effects: [{ breakOath: 'vow_keeper' }, { grey: -4 }], hidden: [{ flag: 'banked_it' }],
      outcome: `First you say it aloud: what you swore, and that you are breaking it. Only {warden} is there to hear. It takes an hour to cover the fire with ash. Halfway through, {warden} takes hold of the rake too, just above your hands.` },
    { id: 'second', label: 'Light a normal fire beside it', hint: 'With wood. You only swore that "the fire" would burn.',
      effects: [{ keepOath: 'vow_keeper' }, { mat: -20 }, { honor: -3 }, { keepers: -5 }], hidden: [{ flag: 'second_fire' }],
      outcome: `It's an ordinary wood fire in an iron basket, six feet from the other one, and it smokes. A child asks which of them is the real one. {warden} tells her to go and sit by the one that spits.` },
  ],
});
decision({
  id: 'she_calls', kind: 'story', title: 'Your wife needs help', scene: 'drake', speaker: 'dravane', order: 7,
  trigger: S => S.t >= 29 && !!chose(S, 'act_three') && open(S, 'two_crowns') && sworn(S, 'dravane'),
  text: `A letter has come from Queen Seraphine. It's three lines long, and for the first time she has signed it "your wife". The cold ones have reached her castle too. She can hold it alone for about a month.\nWhen you married her, you swore that her enemies would be your enemies. She isn't used to asking for anything. So she has written that she is asking, and she has underlined it.`,
  options: [
    { id: 'send', label: `Send her every fourth soldier`, hint: `You keep your word. Your own wall will have gaps in it.`,
      effects: [{ keepOath: 'two_crowns' }, { loseMen: 0.25 }, { rel: 20, house: 'dravane',
      why: "She had asked, and they left the next morning." }], hidden: [{ flag: 'seraphine', v: 'helped' }],
      outcome: `They leave in the morning, singing something rude about dragons. A week later a carter tells you that there's a light on the tower of Drakespire, her castle. It isn't a signal, he says. It only means that they have got there.`,
      council: { marshal: ["She'll never forget it. And we'll have gaps in our wall, {grace}.", "They won't even get through, {grace}. We'll lose them, and we'll lose her.", "She had kept the road open for them herself, with the dragon."] } },
    { id: 'come', label: 'Tell her to come to you', hint: 'Her family has lived in that castle for four hundred years.',
      effects: [{ keepOath: 'two_crowns' }, { pop: 2, p: 'seat' }, { grain: -12 }, { do: 'ready', k: 'host', n: 4 }], hidden: [{ flag: 'seraphine', v: 'came' }],
      outcome: `She comes at first light, flying very low. The dragon is carrying a hay net, and it's full of children. The rest of her people are on the road behind her. She gets down last. Her hands have frozen to the reins, and she lets you undo them.`,
      council: { marshal: ["She'll come, {grace}. She'll save her people before she saves her castle.", "She'll never leave it, {grace}. Her family has been there for four hundred years.", "It was only a castle. What she wanted to save most fitted into a hay net."] } },
    { id: 'no', label: "Tell her that you can't", hint: "It's true, and it breaks your word. She'll understand.",
      effects: [{ breakOath: 'two_crowns' }, { power: -4, house: 'dravane' }, { do: 'ready', k: 'host', n: 4 }], hidden: [{ flag: 'seraphine', v: 'failed' }],
      outcome: `She doesn't write again. At the end of the month grey snow falls on your town, and it's a little warm. People go outside and hold up their hands. It isn't snow. It's ash, and the wind is coming from Drakespire, her castle.`,
      council: { marshal: ["She'll understand it, {grace}. That won't save her castle.", "She'll manage, {grace}. She always has, and she has the dragon.", "She had told you how long she could hold it. She is never wrong about numbers."] } },
  ],
});

// ------------------------------------------------------------------- offers
decision({
  id: 'due_debt', kind: 'story', title: 'The bank wants your magic fire', scene: 'hall', speaker: 'merrow', order: 12,
  trigger: S => S.t >= 29 && !!chose(S, 'act_three') && S.debt && S.debt.owed >= 100 && !flag(S, 'bank_broke') && !!status(S, 'merrow') && status(S, 'merrow') !== 'war',
  text: S => `Lady Ysolde of Merrow owns the bank, and you owe her {debt} gold. She has come in person, and offers to cross out your whole debt.` + (chose(S, 'patron_knife') && S.traitor && S.traitor.seat === 'chancellor' ? ` Neither of you mentions the man whom she sent to kill you.` : ``) + `\n"I don't want money for it," she says. "I've been counting your wood and your grain. One day soon everybody in this land will be cold. On that day I want to own your fire."`,
  options: [
    { id: 'sign', label: 'Give her the fire', hint: 'No more debt. Once the cold ones have been here, the fire is hers.',
      effects: [{ debt: -9999 }, { rel: 12, house: 'merrow',
      why: "You are the only one this year who has paid her." }, { lords: -4,
      why: "It was the one thing in this castle that had never been for sale." }], hidden: [{ flag: 'hearth_pledged' }],
      outcome: `She dries the ink herself. At the door she stops, and asks what it costs to keep it burning. You tell her how many people, every winter. She stands there for a long time, with one glove half on. She doesn't give the paper back.`,
      council: { chancellor: ["We'll be free of the debt. But she'll never give that paper back, {grace}.", S => (told(S) ? "When she thinks of what that fire costs, {grace}, she'll tear the paper up." : "If she hears what that fire does, {grace}, she'll tear the paper up."), "She has never in her life given back anything that she had paid for."] } },
    { id: 'why', label: S => (told(S) ? 'Ask her why she wants it' : 'Tell her what it does'), hint: S => (flag(S, 'crowns_told') ? 'She was there when you told them. She knows that it kills people.' : told(S) ? 'Everybody knows by now that it kills people. So does she.' : 'It kills people. She has never been surprised in her life.'),
      effects: [{ honor: 4 }, { rel: 6, house: 'merrow', if: S => !told(S),
      why: "Nobody else has ever told her the truth without wanting something for it." }, { rel: 6, house: 'merrow', if: told,
      why: "Nobody else has ever asked her what she wants a thing for." }], hidden: [{ flag: 'ysolde_knows' }],
      outcome: S => (told(S)
        ? `"Because somebody will own it," says Lady Ysolde. "And I'd ask such a price that nobody could ever afford to light it." You can't tell if she means it. You don't think that she can tell either. Your debt stays in her book. But she copies it out, in pencil.`
        : `She asks if she may sit down. "My girls have always had cold hands," she says. "I thought that it was the sea." Your debt stays in her book. But before she goes, she writes it out again in pencil, so that it can be rubbed out one day.`),
      council: { whisperer: [S => (told(S) ? "She'll tell you the truth, {grace}. I think that it will surprise her too." : "She'll believe you, {grace}. I think that it will hurt her."), S => (told(S) ? "She'll say that it's for the money, {grace}. It always is." : "She'll only ask how much it costs, {grace}."),
        S => (told(S) ? "For once it wasn't about the money. She wants to own that fire so that nobody can light it." : "She has three daughters, and all three of them have always been cold.")] } },
    { id: 'collect', label: 'Tell her to come and take it', hint: 'She has no army. She would have to pay for one.',
      effects: [{ rel: -12, house: 'merrow' }, { lords: 6,
      why: "Nobody has ever said that to the bank before." }], hidden: [],
      outcome: `"In this weather?" says Lady Ysolde, and looks out at the snow. She shuts her book. "No. I'd rather you went on owing me," she says. "It's nice to have a reason to see people again." She goes home with the window of her coach open.`,
      council: { chancellor: ["She won't come, {grace}. A war would cost her more than we owe.", "She'll hire every sword in the south, {grace}, and be back in a month.", "She had looked at the snow, and at the price of swords, and added it up."] } },
  ],
});
decision({
  id: 'malachars_light', kind: 'story', title: 'A third of your people', scene: 'hearth', speaker: 'sarn', speakerName: 'The Luminary', order: 8,
  trigger: S => S.t >= 30 && !!chose(S, 'act_three') && !!status(S, 'sarn') && (status(S, 'sarn') !== 'war' || !!flag(S, 'malachar_held')),
  text: S => (flag(S, 'malachar_held')
    ? `The Luminary of Sarn has asked to see you in his cell. `
    : `The Luminary of Sarn, the holy man, has come to you at night, alone. `) +
    `He knows how to stop the cold ones` + (chose(S, 'luminary_answer') ? `. It's too late for his one great fire, where everybody gives a little. But if you light` : `. If you light`) + ` every magic fire in the land at once, they'll be gone by midnight. A third of your own people would freeze to death for it.\n` + (flag(S, 'malachar_held') ? `He has written the list.` : `He has brought the list.`) + ` "I'm on it too," he says. "I wouldn't ask you otherwise."`,
  options: [
    { id: 'yes', label: 'Do it', hint: 'It would work. A third of your people would die for it.',
      effects: [{ do: 'ready', k: 'host', n: 15 }, { ember: 6 }, { honor: -10 }], hidden: [{ flag: 'chose_fire' }, { flag: 'malachar', v: 'yes' }, { ash: 20 }], agenda: null,
      outcome: `He shuts his eyes. He had hoped that you would say no, he says. When the cold ones reach your wall, the fires will be lit. Until then the two of you go through the names, beginning with A. You know a lot of them.` },
    { id: 'how', label: 'Ask how he chose the names', hint: "You don't have to say yes or no to him yet.",
      effects: [{ honor: 4 }, { rel: -6, house: 'sarn', why: "He had hoped that you wouldn't ask." }], hidden: [{ flag: 'malachar', v: 'how' }],
      outcome: `"The ones who would be missed the least," he says. "There has to be a rule." You turn the pages. Nobody on them is married. His own name is the last one, and he has put a question mark beside it. You give him the list back.` },
    { id: 'no', label: 'Say no', hint: 'You will have to face the cold ones without it.',
      effects: [{ honor: 6 }, { lords: -3,
      why: "They have heard that it could all have been over by midnight." }], hidden: [{ flag: 'malachar', v: 'stays' }],
      outcome: `"Oh, good," he says, and begins to cry. He looks like any old man with bad feet. After a while he dries his face with the list, and asks if there is anything that he could carry for you.` },
  ],
});

// ------------------------------------------------------------------- what there is left
const plenty = S => !S.hungry && !!S.res && S.res.grain >= 40;
decision({
  id: 'seed_corn', kind: 'story', title: 'Two hundred sacks of seed', scene: 'village', speaker: 'chancellor', order: 20,
  trigger: S => S.t >= 29 && !!chose(S, 'act_three') && !open(S, 'vow_shield') && !chose(S, 'due_shield'),
  text: S => `At the back of the barn there are two hundred sacks of barley, tied with red string. That is half of the seed for next year. If you eat it now, there will be bread for months. But next spring you can only plant half of your fields.\n{chancellor}, your chancellor, has brought one of the sacks up to show you. ` + (plenty(S) ? `There is still bread. But thousands are running from the north, and all of them will have to eat.` : `Your people are hungry. All day long they find reasons to walk past the door of that barn.`),
  options: [
    { id: 'eat', label: 'Let them eat it', hint: S => (plenty(S) ? "It would feed everybody who is still coming." : "Without bread now, nobody will be left to plant it."),
      effects: [{ grain: 40 }, { commons: 5 }, { do: 'seed' }], hidden: [{ flag: 'seed', v: 'eaten' }],
      outcome: `It makes good bread. Everybody says so. For weeks afterwards you see the red string all over the town. It's tied around parcels, and in little girls' hair.`,
      council: { chancellor: ["They'll love you for it. And next spring half of our fields will stay empty.", "Somebody will sell us new seed next year, {grace}. Somebody always does.", "Everybody in the north had eaten theirs as well."] } },
    { id: 'leave', label: 'Nobody touches it', hint: 'You all eat less now, so that there is a next year.',
      effects: [{ commons: -4 }, { do: 'ready', k: 'folk', n: 8 }], hidden: [{ flag: 'seed', v: 'kept' }],
      outcome: `By evening the whole town knows, and people grumble. Then you hear two soldiers shouting at each other on the south stairs. They are arguing about what they are going to plant in the lower field next spring.`,
      council: { chancellor: ["They'll be angry with you, {grace}. And then they'll start to talk about spring.", "They'll have that door down by Sunday, {grace}.", "People who argue about next year's field don't eat the seed."] } },
    { id: 'south', label: 'Send it south', hint: 'If you all die here, somebody else can still plant it.',
      effects: [{ honor: 6 }, { rel: 8, house: 'all' }, { do: 'seed' }], hidden: [{ flag: 'seed', v: 'south' }],
      outcome: `It goes down the river in a boat, with a letter that says how deep it has to be planted. {chancellor} wrote the letter. "It's a very forgiving kind of barley," says {chancellor}, and goes on looking out of the window after the boat is gone.`,
      council: { whisperer: ["They'll plant it, {grace}. Perhaps we won't be there to see it.", "Nobody down there will take the trouble, {grace}. They have barley of their own.", "{chancellor} had written eleven pages about it. Nobody dared to do it wrong."] } },
  ],
});
decision({
  id: 'grey_beards', kind: 'story', title: 'Too old, or too young', scene: 'hall', speaker: 'marshal', order: 22,
  trigger: S => S.t >= 30 && !!chose(S, 'act_three'),
  text: `Seven hundred people are standing in your yard, and none of them is a soldier. They want to fight. The ones in front are past sixty. They have brought what they had at home: boar spears, a scythe, a big drum.\nBehind them stand forty girls of about fourteen. They have cut off their hair, and think that nobody will notice. {marshal}, your marshal, wants to know who is going to tell them all to go home.`,
  options: [
    { id: 'all', label: 'Take every one of them', hint: `It's a long wall. You need everybody who can stand.`,
      effects: [{ unit: 'spears', n: 2, why: "Nobody else could lift a spear. The others carry water and stones." }, { honor: -4, why: "Forty of them are children." }], hidden: [{ flag: 'girls', v: 'helmets' }],
      outcome: `The girls need smaller helmets. The blacksmith makes forty of them in one night, and won't let anybody watch. He has lined every one of them with something soft.`,
      council: { marshal: ["I'll have two more companies, {grace}. I don't know how I'll look at the second one.", "The girls will run home as soon as they have held a real spear.", "They had been practising behind the stables all week, with broomsticks."] } },
    { id: 'grey', label: 'Take only the old ones', hint: 'It seems like a fair rule.',
      effects: [{ unit: 'spears' }, { commons: 4 }], hidden: [{ flag: 'girls', v: 'flour' }],
      outcome: `By morning all forty girls have put flour in their hair, to look old. {marshal} walks down the line with the list, stops in front of the first one, and licks the pencil. "Name, grandfather?" says {marshal}, and writes it down.`,
      council: { marshal: ["The old ones can still hold a spear. And those girls won't go home because we say so.", "The girls will cry for a while, {grace}, and then they'll go home.", "They had cut off their hair for it. They weren't going to go home because of a list."] } },
    { id: 'dig', label: 'Let them all dig a ditch', hint: "A ditch doesn't care how old you are.",
      effects: [{ do: 'ready', k: 'walls', n: 6 }, { commons: -2 }], hidden: [{ flag: 'girls', v: 'ditch' }],
      outcome: `They dig it all the way around the town in three weeks, to the beat of the drum. When it's finished they are too tired to go home. All seven hundred sit down along the edge with their feet in the ditch, looking north.`,
      council: { marshal: ["It will be a good ditch. They would rather have had a spear, {grace}.", "They'll be gone in a week, {grace}. Nobody likes to dig.", "Somebody had brought a drum."] } },
  ],
});
decision({
  id: 'in_case', kind: 'story', title: 'Who rules if you die?', scene: 'council', speaker: 'petitioner', speakerName: 'The young lord who lost', order: 24,
  trigger: S => S.t >= 31 && !!chose(S, 'act_three'),
  text: `Your lords want to know who should rule after you, if you die on that wall. Nobody dared to ask you. So they drew straws, and the one who lost is standing in front of you. He is about twenty, and he still has the short straw in his hand.\n"Only in case, {grace}," he says. He has brought paper and wax. He has carried the ink inside his shirt, so that it wouldn't freeze. Some of it has leaked.`,
  options: [
    { id: 'liora', label: "Write down your sister's name", hint: 'You could tell her. Or she could find out by herself.', req: S => (home(S) ? null : "She isn't here to be asked."),
      effects: [{ commons: 4,
      why: "They had been afraid that it would be one of the lords." }, { lords: 2,
      why: "Each of them had been afraid that it would be one of the others." }], hidden: [{ flag: 'heir', v: 'liora' }, { inc: 'bond' }],
      outcome: `Liora comes in while the ink is still wet, and reads it upside down. "No," she says. She picks up the pen, and you think that she is going to cross herself out. She corrects the spelling of her middle name.`,
      council: { whisperer: ["Everybody will be glad that it's her. Except for her, {grace}.", "Your lords won't accept her, {grace}. She's much too loud, and she never waits for her turn.", "They had drawn straws because they were afraid of each other. Nobody was afraid that she would be unfair."] } },
    { id: 'blank', label: 'Leave it empty', hint: 'They would have to agree on somebody by themselves.',
      effects: [{ honor: 3 }, { lords: -3,
      why: "Each of them had hoped to read his own name." }], hidden: [{ flag: 'heir', v: 'blank' }],
      outcome: `You sign the paper and seal it, with no name in it. He holds it up to the light. "What shall I tell them?" he asks. "Tell them to talk to one another," you say. He looks as if he had hoped for something easier.`,
      council: { chancellor: ["It will make them nervous. And they'll have to talk to each other at last.", "They'll be fighting over the crown before the wax is hard, {grace}.", "Nobody had time to fight about a chair. They had a wall to build."] } },
    { id: 'straw', label: 'Take the straw away from him', hint: 'You are planning to come back.',
      effects: [{ lords: 3,
      why: "If you aren't afraid, they don't want to look afraid either." }, { do: 'ready', k: 'host', n: 3 }], hidden: [{ flag: 'heir', v: 'none' }],
      outcome: `You take his straw, and give him back his empty paper. "I'm coming back," you say. They had told him that you would be terrifying. "Yes, {grace}," he says, and grins, and runs down the stairs three at a time.`,
      council: { marshal: ["The soldiers will like it. It sounds like somebody who is coming back.", "Your lords will be worried to death, {grace}.", "That boy ran out of here with a grin, and everybody saw it."] } },
  ],
});
// ------------------------------------------------------------------- what is coming, close to
decision({
  id: 'own_eyes', kind: 'story', outside: true, title: 'His grandmother is down there', scene: 'waste', speaker: 'none', order: 4, urgent: true, long: true,
  trigger: S => !!chose(S, 'act_three') && (S.t >= 32 || hostIn(S) <= 3) && !!chose(S, 'letter_text') && S.t > seen(S, 'act_three') + 1,
  text: `You ride out at first light, to see the cold ones for yourself. From the last hill you look down into a valley, and the whole valley is moving, without a sound. There's a ferryman with his oar. There's a whole school, holding on to one long rope. There are women with washing baskets. They aren't marching. They are walking home.\nBeside you a young rider has jumped down from his horse, and is pulling off his boots. "My nan is down there," he says. "She's got her good shawl on, and no shoes."`,
  options: [
    { id: 'hold', label: 'Hold on to him', hint: 'If he goes down there, he will be one of them by tonight.',
      effects: [{ do: 'ready', k: 'folk', n: 4, why: "He tells everybody at home how you kept him alive." }], hidden: [],
      outcome: `In the end you have to sit on him. All the way home he tells you about her: the shawl, and the geese, and what she once said to the tax man. You let him talk. As long as he is talking, the cold can't have him.` },
    { id: 'close', label: 'Ride closer', hint: 'Somebody has to find out how close is too close.',
      effects: [{ do: 'ready', k: 'host', n: 6, why: "Your soldiers know now how close is too close: a hundred yards." }], hidden: [],
      outcome: `At a hundred yards one of them turns his head and looks at you. Then the next one does. It runs back along the valley, face after face, a mile of them, all with the same gentle look. You pull the boy up behind you and ride.` },
    { id: 'call', label: 'Call out to your mother', hint: "She is somewhere down there. She doesn't know you are here.",
      effects: [{ honor: 2 }], hidden: [{ flag: 'called_her' }],
      outcome: `What comes out is what you called her when you were nine. It sounds very small in that valley. A long way off, at the edge of all the others, one of them has stopped walking.` },
  ],
});
// a feast in that hall at which nothing whatever happens
decision({
  id: 'cooks_thursday', kind: 'story', title: 'Cook is getting married', scene: 'kitchen', speaker: 'petitioner', speakerName: 'Cook', order: 8, long: true,
  trigger: S => !!chose(S, 'act_three') && S.t >= 31 && (S.t >= 33 || hostIn(S) <= 3),
  text: `Cook would like to have Thursday off, because she is getting married. You didn't know that there was anybody. It's the man who brings the eggs. He has been bringing them for twenty-six years. "He's slow," says Cook. "He asked me on Monday."\nThey would like to have the wedding in your great hall. Nobody has danced in there since the night of the Feast, when your enemies came for you. "It's only a wedding, {grace}," says Cook.`,
  options: [
    { id: 'hall', label: 'Give them the great hall', hint: 'You would have to sit in there again, with the doors shut.',
      effects: [{ commons: 5 }, { do: 'ready', k: 'folk', n: 6 }], hidden: [],
      outcome: `All evening you stand with your back to the wall, where you can see every door. Nothing happens. People are dancing. At two in the morning there is still nothing happening, and Cook comes over, takes you by the hand, and makes you dance too.` },
    { id: 'dinner', label: 'Cook the dinner yourself', hint: "She can't do it. It's her own wedding.",
      effects: [{ commons: 4,
      why: "By evening the whole town had heard about that goose." }, { gold: -15 }, { do: 'ready', k: 'folk', n: 4 }], hidden: [],
      outcome: `It takes you two days. The goose is black on one side and raw on the other, and they need a chisel to get the pie out. Cook eats every bit of it, and looks you straight in the eye. "I've had worse," she says. She hasn't.` },
    { id: 'arm', label: 'Walk her down the aisle', hint: 'She has nobody else. She has fed you since you were born.',
      effects: [{ commons: 3,
      why: "She has fed half the town at one time or another, and they all came to see it." }, { honor: 2 }, { do: 'ready', k: 'folk', n: 4 }], hidden: [],
      outcome: `You walk her through the hall on your arm. She has flour in her hair, and has refused to have it brushed out. "Slower," says Cook. "I've waited twenty-six years for this. I'm not going to run."` },
  ],
});
decision({
  id: 'two_hundred', kind: 'story', title: 'The last page from Lastlight', scene: 'snow', speaker: 'petitioner', speakerName: 'A boy from Lastlight', order: 0, urgent: true, fired: 'engine', long: true,
  // raised by the north itself: the day after Lastlight has met them (north/last.js), or when it falls before its time (north/falls.js)
  text: S => {
    const f = (S.grey && S.grey.day && S.grey.day.first) || {};
    return (f.fought ? `You fought at Lastlight, your fort in the north, and you had to leave before it was over. Halfway home a boy on a mule catches up with you. He has brought you the book that the guards write in. ` : `The cold ones have reached Lastlight, your fort in the north. A boy has brought you the book that the guards write in. He rode a mule to death to do it, and he is sorry about the mule. `) +
      `\nOn the last page are the names of everybody who was in the fort, two hundred and six, and what each of them had for supper. ` + (f.fought ? `Yours is at the bottom. You had the soup. ` : ``) +
      (f.held ? `Fifty-five names have been crossed out, with a ruler. Under them the old sergeant has written: "They came. We stood close together, all night. The rest of us are having breakfast."` : `Under them the old sergeant has written: "They came. We held it until the bread was out of the oven." Only the boy got away.`);
  },
  options: [
    { id: 'read', label: 'Read all the names aloud', hint: 'To the whole town. It will take an hour.',
      effects: [{ commons: 4 }, { do: 'ready', k: 'folk', n: 7 }], hidden: [],
      outcome: `You read them from the castle steps, with the suppers. People begin to laugh, because of a man called Stott, who had four helpings. Nobody tells them not to. By the end of the page they are saying every name back to you.` },
    { id: 'bread', label: 'Ask him about the bread', hint: 'The boy looks as if he knew something about it.',
      effects: [{ do: 'ready', k: 'host', n: 7 }], hidden: [],
      outcome: `It's in his other saddlebag. He thought that somebody should have it. There are fourteen loaves, and in the middle they are still warm. Every soldier on your wall gets a crumb of it, and they stand up to eat it.` },
    { id: 'line', label: 'Go on writing in the book', hint: "It's your turn to keep watch now.",
      effects: [{ honor: 3 }, { do: 'ready', k: 'walls', n: 7 }], hidden: [],
      outcome: `You draw a line, and write down the date and the weather. There isn't anything else to write yet. You leave the book on the north wall, under a stone, with a pencil on a string. By evening somebody has written underneath: "Soup."` },
  ],
});
// north_gate and what_she_knew (six lords, or seven) are in harcourt.js, with the man who thought of it.

// ------------------------------------------------------------------- the south road
const CAME = [
  ['varkald', S => (flag(S, 'ulric_dead') ? `The Baron's widow, Runa, with his striped tent and his chair. She puts it up next to hers, and nobody sits in it.`
    : flag(S, 'ulric_jailed') ? `The Baron's wife, Runa, with a striped tent. "He can come up for it," she says. He is already on the stairs from your cellar.`
    : flag(S, 'ulric_vassal') ? `Baron Ulric, singing, with a new chain over his shoulder. "For your gate," he says. "It needs one."`
    : `Baron Ulric, your neighbour, with his striped tent, and with his wife, who is reading the map.`)],
  ['dravane', S => (flag(S, 'seraphine') === 'came' || flag(S, 'seraphine') === 'failed' ? null : flag(S, 'dragon_used') || flag(S, 'dragon_burned') ? `The Queen's dragon. Every dog on the road lies down, and so do some of the people.` : `The Queen's dragon. Every dog on the road lies down. Then they all get up again and wag their tails.`)],
  ['hollin', () => `The forest people of Hollin, without a sound. Each of them is carrying firewood.`],
  ['lanternford', () => `The soldiers of Lanternford. They had voted on it, eleven to nine. The nine have come too.`],
  ['stonekin', () => `Forty of the Stonekin, the miners. They look at your wall for some time. "We'll stand on the good part," says Elder Dagny.`],
  ['fens', () => `Cutter Maud and her robbers, in thirty boats with other people's names on them.`],
  ['merrow', () => `Five hundred crossbows from the bank, with a bill. It is marked "paid".`],
  ['sarn', () => `Two thousand pilgrims from Sarn, in the wrong shoes. They have brought candles, and don't light them.`],
];
const comes = (S, h) => sworn(S, h) || (status(S, h) === 'pact' && rel(S, h) >= 40);
// those who swore first, then those who think best of you: three get here in time, as north/host.js has it
const order = S => CAME.filter(c => comes(S, c[0])).sort((a, b) => sworn(S, b[0]) - sworn(S, a[0]) || rel(S, b[0]) - rel(S, a[0])).filter(c => c[1](S));
const came = S => order(S).slice(0, 3).map(c => c[1](S));
const late = S => { const l = order(S).slice(3).map(c => HOUSE[c[0]].short); return l.length ? `The soldiers from ` + (l.length > 1 ? l.slice(0, -1).join(', ') + ' and ' : '') + l[l.length - 1] + ` are two days behind, and running.` : ``; };
const absent = S => {
  if (flag(S, 'south_lied_to')) return `You told the rest of the south that it was only a border raid. They have sent a card, and wish you good hunting.`;
  const l = ['varkald', 'dravane', 'merrow', 'sarn', 'lanternford'].filter(x => status(S, x) && !comes(S, x)), fond = l.filter(x => rel(S, x) >= 40 && status(S, x) !== 'war')[0], h = l[0];
  if (fond) return `From ` + HOUSE[fond].short + ` there is only a letter, and it's a kind one. They had never sworn to come. You had never asked them.`;
  return h ? `Nobody comes from ` + HOUSE[h].short + `. You hadn't expected it. You look, though.` : ``;
};
const some = S => came(S).length > 0;
const LATE = [{ later: 'she_comes_back', in: 0 }, { later: 'one_more', in: 0 }];
decision({
  id: 'who_comes', kind: 'story', title: 'Who comes to help you', scene: 'field', speaker: 'none', order: 2, urgent: true, fired: 'engine', long: true,
  text: S => {
    const l = came(S), more = late(S) || (l.length < 3 && absent(S));
    if (!l.length) return `From first light you stand on the south gate, to see who comes to help you.\nBy noon nobody has come. By dusk there is still nobody, and {marshal}, your marshal, tells you to eat something.` + (Object.keys(S.houses || {}).some(h => status(S, h) === 'pact') ? ` Those who signed a pact with you had promised not to attack you. They had never promised to come.` : ``) + `\nThen a boy comes up the road, all alone, with a stick. He is from the village of Reedwick. He had heard that you needed people for the wall.`;
    return `From first light you stand on the south gate, to see who comes to help you.\n` + l.join('\n') + (more ? `\n` + more : ``);
  },
  options: [
    { id: 'feed', label: S => (some(S) ? 'Feed them' : 'Feed him'), hint: 'Before anybody makes a speech.',
      effects: [{ grain: -8 }, { do: 'ready', k: 'folk', n: 5 }], hidden: LATE,
      outcome: S => (some(S) ? `There aren't enough plates. They eat in turns, in the hall, on the stairs, and in the end on the gravestones. By midnight nobody is sitting with the people they came with.`
        : `He eats enough for four. Everybody finds a reason to come through the kitchen. By the end of the evening he has a coat, two hats and somebody's father's sword.`) },
    { id: 'wall', label: S => (some(S) ? 'Show them the wall' : 'Show him the wall'), hint: 'They should see it by daylight.',
      effects: [{ do: 'ready', k: 'walls', n: 5, if: some }, { do: 'ready', k: 'walls', n: 5, if: S => !some(S), why: 'None of your soldiers wants to go to bed while a boy is standing guard.' }], hidden: LATE,
      outcome: S => (some(S) ? `They don't say much. One after another they put down their packs, and go and stand at the weak places. You hadn't told anybody where those were.`
        : `He walks along the whole length of it with his stick. "It's long," says the boy. You find him a box to stand on.`) },
    { id: 'tell', label: S => (told(S) || !some(S) ? 'Shake every hand' : 'Tell them the truth first'), hint: S => (!some(S) ? 'There is only one. He came.' : told(S) ? 'It will take you all night.' : 'What the fires do, and who is coming. They could still go home.'),
      effects: [{ honor: 4 }, { do: 'ready', k: 'allies', n: 3 }], hidden: [{ flag: 'crowns_told', if: S => some(S) }].concat(LATE),
      outcome: S => (!some(S) ? `It takes one second. He has a good grip. Then you turn around. Your soldiers have come down off the wall and made a line, and every one of them wants to shake your hand too. It takes all night.`
        : told(S) ? `It takes all night. The ones who have gloves take them off for it. By the end you can't feel your own hand, and you have heard about a great many children.`
          : `You tell them on the road, before they have put down their packs. Nobody says anything. A horse shakes its head. "Well," says a woman at the back after a while, "we've walked here now."`) },
  ],
});
// ------------------------------------------------------------------- after the last cart
decision({
  id: 'she_comes_back', kind: 'chain', title: 'Your sister comes back', scene: 'wall', speaker: 'liora', order: 0, urgent: true, long: true, cause: false,
  when: S => !!(S.liora && S.liora.role === 'rebel'),
  text: S => `Your sister Liora left you because you wouldn't stop using the fire. Then whole villages put out their own fires and followed her. ` + (some(S) ? `Now, behind everybody else, ` : `Now, at dusk, `) + `she is coming up the road with all of them, in knitted hats.\nShe walks past you, and kicks a loose stone out of the castle wall. "Who built that?" says Liora. They are the first words she has said to you since she left. Then she puts one walnut down between you and folds her arms. You used to play for walnuts. "It's your move," she says.`,
  options: [
    { id: 'take', label: 'Take the walnut', hint: 'In your old game, whoever takes the last one has to pay.',
      effects: [{ liora: 'court' }, { commons: 6,
      why: "Whole villages came back with her, and brought their blankets." }, { do: 'ready', k: 'folk', n: 8 }], hidden: [{ flag: 'liora_back' }, { inc: 'bond' }, { flag: 'owes_her' }],
      outcome: `"Right," says Liora. "So you pay. You know what I want." She wants the fire to stop. She doesn't mean tonight. She means afterwards, if there is an afterwards. Then she goes to see about supper. She has brought nine hundred blankets.` },
    { id: 'sorry', label: 'Tell her that you were wrong', hint: 'You have had a long time to practise it.',
      effects: [{ liora: 'court' }, { honor: 4 }, { do: 'ready', k: 'folk', n: 6 }], hidden: [{ flag: 'liora_back' }, { inc: 'bond' }],
      outcome: `You get as far as the second word. "I know," says Liora. "I could hear you thinking it from two valleys away." She does up the top button of your coat, not very gently. "You look terrible," she says. "Have you been sitting up alone?"` },
    { id: 'wall', label: "Ask what's wrong with the wall", hint: 'It is what she asked you about. It is a start.',
      effects: [{ liora: 'court' }, { do: 'ready', k: 'walls', n: 10 }], hidden: [{ flag: 'liora_back' }],
      outcome: `"Everything," says Liora. She has people who could fix it by morning, if yours would get out of the way. She is up there half the night with her sleeves rolled up, shouting. She doesn't say good night. But she has left you her hat.` },
  ],
});
// the one that nobody wanted. Everybody who wronged you, or whom you wronged, had somewhere else to be tonight
const HE = { osric: 1, brannoch: 1, miller: 1 };
const LAST = {
  osric: `It's Osric, who betrayed you and your father, and whom you sent away. He has brought a spear, and he is holding it upside down.`,
  brannoch: `It's Sir Brannoch, who betrayed you and your father, and whom you sent away. He has stopped where the guards are sure to see him.`,
  ilse: `It's Ilse, who betrayed you and your father, and whom you sent away. She has a lantern with her, and has forgotten to light it.`,
  miller: `It's the miller of Quernside. In your first war you had his mill burned down. He has brought a club, and his cat.`,
  keeper: S => `It's the priest from Sarn who used to come for your sick, on the healing day. ` + (realmKnows(S) ? `Everybody knows by now whom those healings killed. She has cut off all her hair.` : `She has cut off all her hair, like somebody who has done something terrible.`),
};
const lastOf = (S, c) => { const l = LAST[c.k] || LAST.keeper; return typeof l === 'function' ? l(S) : l; };
const he = (S, c) => (HE[c.k] ? ['he', 'him', 'He'] : ['she', 'her', 'She']);
decision({
  id: 'one_more', kind: 'chain', title: 'The one nobody wants', scene: 'field', speaker: 'none', order: 1, urgent: true, cause: false,
  when: S => !flag(S, 'liora_back') && !(S.liora && S.liora.role === 'rebel'),
  setup: S => ({ k: lastOne(S) }),
  text: (S, c) => (some(S) ? `By dark everybody is inside, and your guards are shutting the gate. But there is one more person on the road, a long way behind the others, alone. ` : `It's dark, and your guards are shutting the gate. But there is somebody on the road after all, alone. `) + `${lastOf(S, c)}\nEverybody stops talking. ${he(S, c)[2]} comes as far as the gate, and stands there, and doesn't ask to be let in.`,
  options: [
    { id: 'in', label: (S, c) => `Let ${he(S, c)[1]} in`, hint: (S, c) => `Somebody would have to sit next to ${he(S, c)[1]}.`,
      effects: [{ honor: 3 }, { lords: -2,
      why: "They had wanted to shut that gate themselves." }, { do: 'ready', k: 'folk', n: 4 }], hidden: [],
      outcome: (S, c) => `Nobody wants to sit next to ${he(S, c)[1]}. ${he(S, c)[2]} sits alone on a long bench, and the whole yard stands. Then a small girl slides along the bench, all the way to ${he(S, c)[1]}, and asks if ${he(S, c)[0]} is going to eat the other half of that bread.` },
    { id: 'not', label: (S, c) => `Send ${he(S, c)[1]} away`, hint: 'You would have to look at that face all night.',
      effects: [{ dread: 3 }, { lords: 3, why: "They had been ready to do it for you." }], hidden: [{ flag: 'turned_away', v: 'yes' }],
      outcome: (S, c) => `${he(S, c)[2]} nods. ${he(S, c)[2]} goes back down the road as far as the first milestone, and sits down on it, facing north. In the morning ${he(S, c)[0]} is still there, keeping watch for you, with snow on ${HE[c.k] ? 'his' : 'her'} shoulders.` + (c.k === 'osric' ? ` He has worked out which way up the spear goes.` : ``) },
    { id: 'go', label: (S, c) => `Go down to meet ${he(S, c)[1]}`, hint: 'You would have to think of something to say.',
      effects: [{ honor: 5 }, { lords: -4,
      why: "You walked out through the gate, at night, for somebody whom nobody wants." }], hidden: [{ flag: 'met_the_last' }],
      outcome: (S, c) => ({
        osric: `You can't think of anything to say, and neither can he. In the end you turn the spear around for him, so that the point is at the top. "Thank you, {grace}," says Osric. "I did wonder." You show him where to stand.`,
        brannoch: `You can't think of anything to say. "Is that corner still weak?" asks Sir Brannoch. It is. "It always was," he says, and goes and stands in it. You have his old coat brought out to him. He holds it for a while before he puts it on.`,
        ilse: `You can't think of anything to say. So you light her lantern, and give it back. "There's a stair behind the kitchen that nobody watches," says Ilse. It's the one thing that she had never told the other side. She goes and watches it.`,
        miller: `"Are you the one who signs things?" he asks. You are. There's no paper, so you write "One mill" on the back of his hand, and sign it. He would have fought for you anyway, he says. But he likes to have things in writing.`,
      }[c.k] || `"I used to tell them that it was holy," she says. "I held their hands on the way." ` + ({ send: `"I sent them with you," you say.`, ring: `"I had the bells rung for it," you say.` }[chose(S, 'jubilee')] || `"I thought that it was holy too," you say.`) + ` Neither of you can do much for the other. You go in together.`) },
  ],
});

// ------------------------------------------------------------------- the last evening
wall({ who: 'The archer', when: S => chose(S, 'wrong_way') === 'go', text: 'Your best archer has one of his dead wife\'s shoes inside his coat. He is looking out for the other one.' });
wall({ who: 'The archer\'s shoes', when: S => chose(S, 'wrong_way') === 'post', text: 'Your best archer doesn\'t miss. Below him on the wall hang the shoes that he wanted to bring to his dead wife.' });
wall({ who: 'Cook\'s husband', when: S => !!chose(S, 'cooks_thursday'), text: 'Cook\'s new husband is on the south stairs with a basket of eggs. He has never missed a day.' });
wall({ who: 'The old sergeant', when: S => flag(S, 'stand') === 'cinderfell', text: 'Every evening the old sergeant feels in his pocket for the key of Lastlight. Then he remembers that he left it there.' });
wall({ who: 'The valley you burned', when: S => flag(S, 'stand') === 'burned', text: 'You can still smell Harrowdale from up here. The woman who swept her floor before she burned it has brought her broom.' });
wall({ who: 'The children', when: S => flag(S, 'children') === 'crypt', text: 'When the wind drops, you can hear four thousand and twelve children under the castle. They are singing something.' });
wall({ who: 'The last boat', when: S => flag(S, 'children') === 'maud', text: 'Cutter Maud took the children down the river. She has left one boat behind, in case you need it yourself.' });
wall({ who: 'The lanterns', when: S => flag(S, 'children') === 'hollin', text: 'The children are safe in the forest. A carter says that the Thane has left the lanterns burning, all twelve miles.' });
wall({ who: 'Your promise', when: S => !!flag(S, 'slate_kept'), text: 'The soldiers have carried the slate with your first promise up here. It stands where everybody can read it.' });
wall({ who: 'The fourth village', when: S => !!flag(S, 'asked_villages'), text: 'Nine people have come in from the fourth village after all, the one that said no. They have brought back your cart.' });
wall({ who: 'The forty girls', when: S => flag(S, 'girls') === 'flour', text: 'Forty very short grandfathers are guarding the east stairs. It has begun to snow, and the flour is running down their faces.' });
wall({ who: 'The forty girls', when: S => flag(S, 'girls') === 'helmets', text: 'Forty girls in small helmets are guarding the east stairs. The blacksmith is standing behind them with his hammer.' });
wall({ who: 'The Luminary', when: S => flag(S, 'malachar') === 'stays', text: 'The Luminary is carrying water up the south stairs, on his bad feet. He hasn\'t told anybody who he is.' });
wall({ who: 'The seed you didn\'t eat', when: S => flag(S, 'seed') === 'kept', text: 'Many of your soldiers have a bit of red string in a buttonhole, from the sacks that you wouldn\'t let them eat.' });
wall({ who: 'The light at Drakespire', when: S => flag(S, 'seraphine') === 'helped', text: 'A carter says that there is still a light on your wife\'s tower. He went a long way round to look.' });
wall({ who: 'The one on the milestone', when: S => !!flag(S, 'turned_away'), text: S => `One more of yours is out there, on the first milestone, facing north. It is the one you sent away.` });
const hers_ = S => ['kept', 'gone'].indexOf(flag(S, 'lorimer')) >= 0;      // Captain Lorimer has never left the north gate, or has it back (harcourt.js)
wall({ who: 'Hal', when: S => !!flag(S, 'hal') && !flag(S, 'harcourt_end') && !hers_(S), text: 'Hal, whom your lords paid to lock you out, is on the north gate. He still doesn\'t know if he will.' });
wall({ who: 'Hal', when: S => !!flag(S, 'hal') && !!flag(S, 'harcourt_end') && !hers_(S), text: 'Hal is on the north gate. He has thrown away the silver penny that your lords gave him to lock you out.' });
wall({ who: 'Hal', when: S => !!flag(S, 'hal') && !flag(S, 'harcourt_end') && hers_(S), text: 'Hal, whom your lords paid to lock you out, is standing beside Captain Lorimer at the north gate. She has the key.' });
wall({ who: 'Hal', when: S => !!flag(S, 'hal') && !!flag(S, 'harcourt_end') && hers_(S), text: 'Hal is with Captain Lorimer at the north gate. He has thrown away the penny that he got to lock you out.' });
wall({ who: 'The book from Lastlight', when: S => chose(S, 'two_hundred') === 'line', text: 'The guards still write in the book from Lastlight. Tonight it says "Soup", and "Snow", and "Still here".' });
wall({ who: 'Liora\'s villages', when: S => !!flag(S, 'liora_back') && chose(S, 'cold_villages') !== 'let', text: 'Your sister\'s two dozen villages are asleep along the east wall, six to a blanket, in terrible hats.' });
wall({ who: 'Liora\'s villages', when: S => !!flag(S, 'liora_back') && chose(S, 'cold_villages') === 'let', text: 'Your sister\'s forty-eight villages are asleep along the east wall, six to a blanket, in terrible hats.' });
wall({ who: 'The boy with the grandmother', when: S => chose(S, 'own_eyes') === 'hold', text: 'The young rider whose grandmother is out there has been put next to you. He is telling you about her geese again.' });
wall({ who: 'The boy from Reedwick', when: S => !!chose(S, 'who_comes') && !some(S), text: 'The only one who came to help you is standing on his box, with his stick. He won\'t go home.' });
