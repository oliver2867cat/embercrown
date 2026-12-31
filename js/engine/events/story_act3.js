// Act III, the Reckoning: where to stand, what to give up, and who comes.
// The second beacon, the one at the edge, the bread and honey, the wall and the fire are in spine.js; the last evening
// is in north.js. Short, and every card is about giving something up. Spoilers throughout.
import { decision, wall } from '../events.js';
import { HOUSE, standsIn } from '../data/houses.js';
import { home, bond, flag, who, chose, seen, rel, status, revealed, owns, hostIn, lastOne, knowsCompany } from '../data/storylib.js';

const last = S => S.t >= 28 && revealed(S);
const open = (S, id) => (S.oaths || []).some(o => o.id === id && o.status === 'open');
const told = S => !!(flag(S, 'told_realm') || flag(S, 'crowns_told'));
const sworn = (S, h) => ['ally', 'vassal'].indexOf(status(S, h)) >= 0;

// A deserter, caught going the wrong way. What he does with the shoes is the first sign that any of them can be given anything back.
decision({
  id: 'wrong_way', kind: 'story', title: 'The wrong way', scene: 'snow', speaker: 'marshal', order: 4, long: true,
  trigger: S => last(S) && S.t <= 31,
  text: `{marshal} has caught a deserter. He went over the wall in the small hours, with a bundle, and he was going the wrong way. He was going north. He is the best shot in the March. His wife had the red sleep, the winter before last, and got up on the tenth night, and walked. In the bundle there is a coat, and a pair of shoes. "She feels the cold," says the archer. "I was only going to catch her up."`,
  options: [
    { id: 'go', label: 'Let him go', hint: 'One bow less. He might be one more of them.',
      effects: [{ honor: 3 }, { do: 'ready', k: 'host', n: -4 }], hidden: [{ flag: 'one_shoe' }],
      outcome: `He is back on the Thursday. He had found her. She wouldn't stop for him, but he had got one of them on her, he says, walking along beside. He goes up to his post. He has the other shoe inside his coat.` },
    { id: 'post', label: 'He is needed here', hint: 'He can hit a walnut at eighty yards.',
      effects: [{ do: 'ready', k: 'host', n: 5 }], hidden: [],
      advocate: 'marshal', advice: { marshal: 'I can\'t hang every man with a wife, {grace}. I\'d have nobody left.' },
      outcome: `"Yes, {grace}," he says. He goes up, and all that month he doesn't miss. He has hung the shoes on the north side of the wall, by their laces, as low down as he can reach.` },
    { id: 'hang', label: 'Hang him', hint: 'It is the law, and they are all watching.',
      effects: [{ dread: 6 }, { lords: 4 }, { do: 'ready', k: 'host', n: -5 }], hidden: [],
      outcome: `Nobody says a word about it. That night three more go over the wall, and all three of them go north. One of them has stopped to pick up the shoes.` },
  ],
});
decision({
  id: 'where_to_stand', kind: 'story', title: 'Salt and pepper', scene: 'council', speaker: 'marshal', order: 3, urgent: true,
  trigger: S => S.t >= 29 && !!chose(S, 'act_three') && owns(S, 'lastlight'),
  text: `{marshal} has put the salt on Lastlight and the pepper on Cinderfell, with a bread knife between for the road. "They'll come down it. It's the way home." There are two hundred people at Lastlight. The old sergeant has sent to ask what you want done. He isn't complaining, he says. He would just like to know by Thursday, so he can tell the cook.`,
  options: [
    { id: 'lastlight', label: 'Hold Lastlight', hint: 'They would be buying you time. They know that.',
      effects: [{ fort: 1, p: 'lastlight', if: S => S.prov.lastlight.fort < 3 }, { mat: -20 }, { do: 'ready', k: 'walls', n: 4 }], hidden: [{ flag: 'stand', v: 'lastlight' }],
      advocate: 'marshal', advice: { marshal: 'Every one that stops up there is one the children don\'t see.' },
      outcome: `You send him a thousand arrows and the good salt pork. The answer is back in two days. "Cook says, what about onions?" You send the onions. You put a note in with them, and it takes you longer than the arrows did.` },
    { id: 'cinderfell', label: 'Bring them all home', hint: 'It has been held for three hundred years.',
      effects: [{ pop: 1, p: 'seat' }, { commons: 4 }, { lords: -5 }], hidden: [{ flag: 'stand', v: 'cinderfell' }],
      outcome: `They come in at dusk, in step, with the beacon basket on a cart. The old sergeant has locked up behind him. He gives you the key. He stands there for a little while afterwards with his hand still out.` },
    { id: 'burn', label: 'Burn the valley between', hint: 'Harrowdale. The barns, the bridges. It would buy a season.',
      req: S => (owns(S, 'harrowdale') ? null : 'Harrowdale is not yours to burn.'),
      effects: [{ raze: 'farm', p: 'harrowdale' }, { do: 'host_delay', n: 1 }, { commons: -7 }], hidden: [{ flag: 'stand', v: 'burned' }],
      outcome: `They do it themselves, mostly. They'd rather. You ride through on the second day, to see that nobody has been left behind. At one of the houses, before she lit it, somebody had swept the floor.` },
  ],
});
decision({
  id: 'send_the_small', kind: 'story', title: 'Four thousand and twelve', scene: 'village', speaker: S => (home(S) ? 'liora' : 'warden'), order: 6,
  trigger: S => S.t >= 30 && !!chose(S, 'act_three'),
  text: S => (home(S) ? `Liora` : `{warden}`) + ` has counted them. There are four thousand and twelve people in Cinderfell under the age of ten, and most of them have been got to stand in lines. "They can't be here for it," says ` + (home(S) ? `Liora` : `{warden}`) + `. "So where?" A very small one has taken hold of the back of your belt, and won't say whose he is.`,
  options: [
    { id: 'maud', label: 'Downriver, with Cutter Maud', hint: 'Reavers. They are good with boats.',
      req: S => (!status(S, 'fens') ? 'There is nobody left on that river.' : status(S, 'fens') === 'war' ? 'Cutter Maud is at war with you.' : sworn(S, 'fens') || status(S, 'fens') === 'pact' || rel(S, 'fens') >= 10 ? null : 'She would do it for a friend. You aren\'t one.'),
      effects: [{ gold: -40, scale: true }, { do: 'ready', k: 'folk', n: 6 }], hidden: [{ flag: 'children', v: 'maud' }],
      outcome: `Cutter Maud signs for them, with a cross. Four thousand and twelve. Nobody has ever got her to sign for anything. "Stolen most things," she says, looking at the paper. "Never been given any." She counts them twice, going aboard.` },
    { id: 'hollin', label: 'Into the deep wood', hint: 'It is a long way, on small feet.',
      req: S => (flag(S, 'warm_house') && status(S, 'hollin') && status(S, 'hollin') !== 'war' ? null : 'You don\'t know what is in there. The Thane never told you.'),
      effects: [{ rel: 6, house: 'hollin' }, { do: 'ready', k: 'folk', n: 6 }], hidden: [{ flag: 'children', v: 'hollin' }],
      outcome: `They go in a line, each holding on to the coat in front. It gets dark before they reach the trees. The Thane has hung a lantern on every one, from the edge of the wood to the door. It is twelve miles.` },
    { id: 'crypt', label: 'Under the keep', hint: 'It is deep, and warm. There is only the one stair.',
      effects: [{ commons: 3 }, { do: 'ready', k: 'folk', n: 2 }], hidden: [{ flag: 'children', v: 'crypt' }],
      outcome: `They sleep in rows between the tombs, with their heads on one another. It is the warmest place in the March. You go down at midnight to look, and stay until morning, standing with your back to the fire, so as to be in between.` },
    { id: 'home', label: 'With their mothers', hint: 'They would hear all of it.',
      effects: [{ commons: 6 }, { do: 'ready', k: 'host', n: -3 }], hidden: [{ flag: 'children', v: 'home' }],
      outcome: `There is one house in every street now with a chair against the door, and a number chalked on it, so that they can be found. As you go past, a very small voice inside is telling the others the rules.` },
  ],
});

// ------------------------------------------------------------------- what was sworn on the first day
decision({
  id: 'due_shield', kind: 'story', title: 'The slate', scene: 'village', speaker: 'chancellor', order: 5,
  trigger: S => S.t >= 29 && !!chose(S, 'act_three') && open(S, 'vow_shield'),
  text: S => `{chancellor} has done the sums three times. ` + ((S.res && S.res.grain) >= 120 ? `The barns are full, and it isn't enough. If they stay at the gate until the thaw, there` : `There`) + ` is bread for the wall, or bread for the town. If the wall eats, three hundred people in Tallow Row won't see the thaw. If the town eats, the wall will be weaker on the night. There is an orderly queue at the granary. Somebody in it is holding up a slate. No one will starve.`,
  options: [
    { id: 'town', label: 'The town eats', hint: 'You swore it in front of all of them.',
      effects: [{ keepOath: 'vow_shield' }, { do: 'ready', k: 'host', n: -5 }], hidden: [{ flag: 'slate_kept' }],
      outcome: `The wall finds out from the smell of other people's bread. You go round the posts that night, and in the last one six men are sharing an egg. They cut it into seven.` },
    { id: 'wall', label: 'The wall eats', hint: 'They are the ones who will be standing there.',
      effects: [{ breakOath: 'vow_shield' }, { do: 'ready', k: 'host', n: 6 }], hidden: [],
      outcome: `The carts turn round at the granary door, in front of everybody. The slate stays where it is. It rains all that week, and every morning it has been written in again.` },
    { id: 'horses', label: 'Both. Eat the horses.', hint: 'There are three hundred and eleven. One of them is yours.',
      effects: [{ keepOath: 'vow_shield' }, { loseMen: 0.08 }, { lords: -6 }], hidden: [{ flag: 'slate_kept' }, { flag: 'ate_horses' }],
      outcome: `You take yours down first, so that nobody can say it. He has one white foot. He thinks that it is about an apple.` },
  ],
});
// the land you were born to, and have lost
const gone = S => [['lastlight', 'Lastlight'], ['harrowdale', 'Harrowdale']].filter(x => !owns(S, x[0])).map(x => x[1]), whole = S => !gone(S).length;
decision({
  id: 'due_restorer', kind: 'story', title: 'A thumb on the map', scene: 'council', speaker: 'marshal', order: 5, long: true,
  trigger: S => S.t >= 29 && !!chose(S, 'act_three') && open(S, 'vow_restorer'),
  text: S => (gone(S).length ? `You swore, the day you were crowned, that the March would be whole again. You don't hold ` + gone(S).join(' or ') + ` any more. ` : `You swore, the day you were crowned, that the March would be whole again, every acre of it. `) + `{marshal} has drawn a line on the map, and it is a good line, with walls along it, and enough people to stand on them. There are four villages on the wrong side. {marshal} has put a thumb over the names, and hopes that you haven't noticed.`,
  options: [
    { id: 'hold', label: S => (whole(S) ? 'Hold every acre' : 'Hold what is left'), hint: S => (whole(S) ? 'You said it on your first day. Nobody made you.' : 'And have the rest back, or you have broken your word.'),
      effects: [{ keepOath: 'vow_restorer', if: whole }, { do: 'ready', k: 'walls', n: -5 }], hidden: [],
      outcome: `You ride out to tell them yourself. In the last of the four they have already carried their furniture out to the road. They listen to you. Then they pick it all up again, without saying anything, and begin to carry it in.` },
    { id: 'line', label: 'Pull back to the line', hint: 'Everybody would be behind a wall.',
      effects: [{ breakOath: 'vow_restorer' }, { do: 'ready', k: 'walls', n: 7 }, { unrest: 5, p: 'all' }], hidden: [],
      outcome: `They come in over three days, with the cows. One old woman stops when she gets to the line itself, which is only a ditch. "Is that it?" she says. Then she steps over.` },
    { id: 'ask', label: 'Go and ask them', hint: 'It would be their necks.',
      effects: [{ keepOath: 'vow_restorer', if: whole }, { loseMen: 0.04 }, { do: 'ready', k: 'folk', n: 5 }], hidden: [{ flag: 'asked_villages' }],
      outcome: `Three of the villages say that they will come in. The fourth says no, thank you, it has talked it over, and would you mind leaving some arrows. You leave them all the arrows on the cart. Then you leave the cart.` },
  ],
});
decision({
  id: 'due_keeper', kind: 'story', title: 'The first promise', scene: 'hearth', speaker: 'warden', order: 5,
  trigger: S => S.t >= 29 && !!chose(S, 'act_three') && open(S, 'vow_keeper'),
  text: `You swore that it would not go out under you. It is low tonight, and {warden} wants to know what you would like done about it. Built up, it would warm every hand on the wall. It would have that from somebody. Banked, it would go back to sleep. The shovel and the rake are both leaning on the wall.`,
  options: [
    { id: 'build', label: 'Build it up', hint: 'You gave your word. Somebody else would pay for it.',
      effects: [{ keepOath: 'vow_keeper' }, { ember: 4 }, { do: 'ready', k: 'walls', n: 4 }], hidden: [{ ash: 8 }],
      outcome: `It has never burned so well. All that night people come to the top of the stair to look at it. They stand there with their hands in their sleeves. Nobody holds them out.` },
    { id: 'bank', label: 'Bank it', hint: 'It was the first promise that you made.',
      effects: [{ breakOath: 'vow_keeper' }, { grey: -4 }], hidden: [{ flag: 'banked_it' }],
      outcome: `You say it aloud first, what you swore, and that you are breaking it. There is nobody there to hear but {warden}. It takes an hour. Halfway through, another pair of hands takes hold of the rake, above yours.` },
    { id: 'second', label: 'Lay another beside it', hint: 'Wood. You did swear about a fire.',
      effects: [{ keepOath: 'vow_keeper' }, { mat: -20 }, { honor: -3 }, { keepers: -5 }], hidden: [{ flag: 'second_fire' }],
      outcome: `It is an ordinary fire, in an iron basket, six feet from the other one. It smokes. A child asks which of them is the real one. {warden} tells her to go and sit by the one that spits.` },
  ],
});
decision({
  id: 'she_calls', kind: 'story', title: 'Underlined', scene: 'drake', speaker: 'dravane', order: 7,
  trigger: S => S.t >= 29 && !!chose(S, 'act_three') && open(S, 'two_crowns') && sworn(S, 'dravane'),
  text: `A letter from Seraphine. It is three lines long, and she has signed it "your wife", for the first time. The Grey is at her own north gate. She can hold it by herself for a month, perhaps. You swore that her enemies would be yours. She would like you to understand that she is asking. She has underlined it.`,
  options: [
    { id: 'send', label: 'Send her half the host', hint: 'You would be half a host short, here.',
      effects: [{ keepOath: 'two_crowns' }, { loseMen: 0.25 }, { rel: 20, house: 'dravane' }], hidden: [{ flag: 'seraphine', v: 'helped' }],
      outcome: `They go in the morning, singing something rude about dragons. A week later a carter tells you that there is a light on the tower at Drakespire. It isn't a signal, he says. It is only to say that they have got there.` },
    { id: 'come', label: 'Tell her to come here', hint: 'Her family has lived in that house for four hundred years.',
      effects: [{ keepOath: 'two_crowns' }, { pop: 2, p: 'seat' }, { grain: -12 }, { do: 'ready', k: 'host', n: 4 }], hidden: [{ flag: 'seraphine', v: 'came' }],
      outcome: `She comes over at first light, very low. He is carrying a net, the kind they use for hay, and it is full of children. She gets down last. Her hands have frozen to the rein, and she lets you undo them.` },
    { id: 'no', label: 'Say that you can\'t', hint: 'It is true. She will understand, which is worse.',
      effects: [{ breakOath: 'two_crowns' }, { power: -4, house: 'dravane' }, { do: 'ready', k: 'host', n: 4 }], hidden: [{ flag: 'seraphine', v: 'failed' }],
      outcome: `She doesn't write again. At the end of the month the snow that comes down over Cinderfell is grey, and a little warm. People go out into it, and hold up their hands.` },
  ],
});

// ------------------------------------------------------------------- offers
decision({
  id: 'due_debt', kind: 'story', title: 'Crossed out', scene: 'hall', speaker: 'merrow', order: 12,
  trigger: S => S.t >= 29 && !!chose(S, 'act_three') && S.debt && S.debt.owed >= 100 && !flag(S, 'bank_broke') && !!status(S, 'merrow') && status(S, 'merrow') !== 'war',
  text: S => `Lady Ysolde has come herself, in a plain coach, with the ledger on her knee. ` + (chose(S, 'patron_knife') && S.traitor && S.traitor.seat === 'chancellor' ? `She doesn't mention the man in the pantry, and nor do you. ` : ``) + `She has already crossed out your debt. The ink is wet. "I don't want money for it," she says. "I've been reading your grain returns. I want to own that fire, on the day when everybody is cold."`,
  options: [
    { id: 'sign', label: 'Sign it over', hint: 'You would owe nobody anything. It would be hers, afterwards.',
      effects: [{ debt: -9999 }, { rel: 12, house: 'merrow' }, { lords: -4 }], hidden: [{ flag: 'hearth_pledged' }],
      outcome: `She blots it herself. At the door she stops, and asks you what it costs to run. You tell her, all of it. She stands there with one glove half on. She doesn't give you back the paper.` },
    { id: 'why', label: S => (told(S) ? 'Ask her why' : 'Tell her what it burns'), hint: S => (flag(S, 'crowns_told') ? 'She was in the room. She knows what it is.' : told(S) ? 'She will have heard. Everybody has.' : 'She has never been surprised in her life.'),
      effects: [{ honor: 4 }, { rel: 6, house: 'merrow' }], hidden: [{ flag: 'ysolde_knows' }],
      outcome: S => (told(S)
        ? `"Because somebody will," says Lady Ysolde. "And I'd charge so much that nobody could ever afford to light it." You can't tell whether she means it. You don't think that she can. She writes the debt back in, in pencil.`
        : `She asks if she may sit down. "My girls have cold hands," she says, after a time. "They always have. I thought it was the sea." She writes the debt back in, in pencil. "In case you are ever in a position," says Lady Ysolde.`) },
    { id: 'collect', label: 'Come and collect it', hint: 'She has no army. She has everyone else\'s.',
      effects: [{ rel: -12, house: 'merrow' }, { lords: 6 }], hidden: [],
      outcome: `"In this?" says Lady Ysolde, and looks at the snow. She shuts the ledger. "I believe I would sooner be owed," she says. "One likes to have a reason to see people again." She goes home by the river, with the window down.` },
  ],
});
decision({
  id: 'malachars_light', kind: 'story', title: S => (flag(S, 'malachar_held') ? 'He has written the list' : 'He has brought the list'), scene: 'hearth', speaker: 'sarn', speakerName: 'The Luminary', order: 8,
  trigger: S => S.t >= 30 && !!chose(S, 'act_three') && !!status(S, 'sarn') && (status(S, 'sarn') !== 'war' || !!flag(S, 'malachar_held')),
  text: S => (flag(S, 'malachar_held')
    ? `Malachar has asked to see you, from his cell. One great burning would do it, he says, from every Hearth at once. `
    : `The Luminary has come at night, on foot, and sent his people home. One great burning would do it, he says, from every Hearth at once. `) +
    `They would be gone by midnight. About a third of your own people wouldn't see the spring. He says it gently. ` + (flag(S, 'malachar_held') ? `They've let him have ink, and he has made the list. ` : `He has brought the list. `) + `"I'm on it," says Malachar. "I wouldn't ask you otherwise."`,
  options: [
    { id: 'yes', label: 'Do it', hint: 'It would work. A third of your own go too.',
      effects: [{ do: 'ready', k: 'host', n: 15 }, { ember: 6 }, { honor: -10 }], hidden: [{ flag: 'chose_fire' }, { flag: 'malachar', v: 'yes' }, { ash: 20 }], agenda: null,
      outcome: `He shuts his eyes. He had hoped, he says, that you would be better at this than he was. Then he moves the lamp nearer, and you start at A. It takes until morning. You know a good many of them.` },
    { id: 'how', label: 'Ask how he chose', hint: 'Some of the names have a mark by them.',
      effects: [{ honor: 4 }, { rel: -6, house: 'sarn' }], hidden: [{ flag: 'malachar', v: 'how' }],
      outcome: `"By who would be missed the least," he says. "One has to have a rule." You turn the pages. Nobody on them is married. He has put himself at the end, and next to it, in pencil, a question mark. You give it back.` },
    { id: 'no', label: 'No', hint: 'There is nothing else to say about it.',
      effects: [{ honor: 6 }, { lords: -3 }], hidden: [{ flag: 'malachar', v: 'stays' }],
      outcome: `"Oh, good," says Malachar, and begins to cry. He looks like an old man with bad feet. After a while he wipes his face on the list, and asks you if there is anything that wants carrying.` },
  ],
});

// ------------------------------------------------------------------- what there is left
decision({
  id: 'seed_corn', kind: 'story', title: 'Red string', scene: 'village', speaker: 'chancellor', order: 20,
  trigger: S => S.t >= 29 && !!chose(S, 'act_three') && !open(S, 'vow_shield') && !chose(S, 'due_shield'),
  text: `There are two hundred sacks left at the back of the tithe barn, each with a bit of red string round its neck. It is the seed corn. If you eat it there will be bread until the thaw, and nothing to put in the ground after it. {chancellor} has brought one up to show you. People keep finding reasons to go past the door.`,
  options: [
    { id: 'eat', label: 'Eat it', hint: 'There has to be somebody left to plant it.',
      effects: [{ grain: 40 }, { commons: 5 }, { do: 'seed' }], hidden: [{ flag: 'seed', v: 'eaten' }],
      outcome: `It makes good bread. Everybody says so. For weeks afterwards you see the string about the place. It is round parcels, and in little girls' hair.` },
    { id: 'leave', label: 'Leave the string on', hint: 'They would be hungrier, on the wall.',
      effects: [{ commons: -4 }, { do: 'ready', k: 'folk', n: 8 }], hidden: [{ flag: 'seed', v: 'kept' }],
      outcome: `By the evening it is all over the town that you wouldn't touch it, and they grumble. Then you hear two men on the south stair having an argument, about what they are going to put in the lower field in the spring.` },
    { id: 'south', label: 'Send it south', hint: 'Where there will be people to plant it.',
      effects: [{ honor: 6 }, { rel: 8, house: 'all' }, { do: 'seed' }], hidden: [{ flag: 'seed', v: 'south' }],
      outcome: `It goes down the river in a boat by itself, with a letter to say what sort it is, and how deep. {chancellor} wrote the letter. "It's a very forgiving sort of barley," says {chancellor}, to the window.` },
  ],
});
decision({
  id: 'grey_beards', kind: 'story', title: 'Flour', scene: 'hall', speaker: 'marshal', order: 22,
  trigger: S => S.t >= 30 && !!chose(S, 'act_three'),
  text: `There are seven hundred people in the yard who aren't on any list. The ones in front are past sixty, and have brought what they had: boar spears, a scythe, a bass drum. Behind them are forty girls of fourteen or so, who have cut off their hair and think that nobody will notice. {marshal} would like to know who is going to tell them.`,
  options: [
    { id: 'all', label: 'Take every one of them', hint: 'There is a lot of wall.',
      effects: [{ unit: 'spears', n: 2 }, { honor: -4 }], hidden: [{ flag: 'girls', v: 'helmets' }],
      outcome: `They need a smaller sort of helmet. The smith does forty of them, overnight, and won't let anybody watch. He has put something soft in the bottom of each one.` },
    { id: 'grey', label: 'Only the grey ones', hint: 'It seems a fair rule.',
      effects: [{ unit: 'spears' }, { commons: 4 }], hidden: [{ flag: 'girls', v: 'flour' }],
      outcome: `By the morning all forty of the girls have flour on their heads. {marshal} walks down the line with the roll, and stops in front of the first one, and licks the pencil. "Name, grandfather?" says {marshal}.` },
    { id: 'dig', label: 'Send them all to dig', hint: 'A ditch doesn\'t mind how old you are.',
      effects: [{ do: 'ready', k: 'walls', n: 6 }, { commons: -2 }], hidden: [{ flag: 'girls', v: 'ditch' }],
      outcome: `It goes right round the town. They do it in three weeks, to the drum. When it is finished they are too tired to go home, and they sit all along the edge of it with their feet in, looking north.` },
  ],
});
decision({
  id: 'in_case', kind: 'story', title: 'In case', scene: 'council', speaker: 'petitioner', speakerName: 'A young lord with a short straw', order: 24,
  trigger: S => S.t >= 31 && !!chose(S, 'act_three'),
  text: `The lords have sent one of themselves to ask it. He drew the short straw, and he has still got it in his hand. They would like a name, written down. "Purely in case, {grace}." He has brought paper, and wax, and he has been keeping the ink inside his shirt, so that it wouldn't freeze. Some of it has leaked. He is about twenty.`,
  options: [
    { id: 'liora', label: 'Write down Liora', hint: 'You could tell her. Or you could leave it out.', req: S => (home(S) ? null : 'She is not here to be asked.'),
      effects: [{ commons: 4 }, { lords: 2 }], hidden: [{ flag: 'heir', v: 'liora' }, { inc: 'bond' }],
      outcome: `She comes in while it is still wet, and reads it upside down. "No," says Liora. She picks up the pen, and you think that she is going to cross it out. She corrects the spelling of her second name.` },
    { id: 'blank', label: 'Leave it blank', hint: 'They would have to agree about something.',
      effects: [{ honor: 3 }, { lords: -3 }], hidden: [{ flag: 'heir', v: 'blank' }],
      outcome: `You sign at the bottom, and seal it, with nothing in the middle. He holds it up to the light. "What shall I tell them?" he says. Tell them to talk to one another, you say. He looks as if he'd hoped for something easier.` },
    { id: 'straw', label: 'Take the straw', hint: 'Refuse them. You are planning to come back.',
      effects: [{ lords: 3 }, { do: 'ready', k: 'host', n: 3 }], hidden: [{ flag: 'heir', v: 'none' }],
      outcome: `You take the straw off him, and give him back his paper. He had been told that you would be frightening. "Yes, {grace}," he says, and grins, and goes down the stair three at a time.` },
  ],
});
// ------------------------------------------------------------------- what is coming, close to
decision({
  id: 'own_eyes', kind: 'story', title: 'Her good shawl', scene: 'waste', speaker: 'none', order: 4, urgent: true, long: true,
  trigger: S => !!chose(S, 'act_three') && (S.t >= 32 || hostIn(S) <= 3) && !!chose(S, 'letter_text') && S.t > seen(S, 'act_three') + 1,
  text: `You ride out at first light, to see it for yourself. From the last ridge you can see the whole valley, and it is moving. There isn't a sound. There is a man with a hod of bricks. There are four bearers, in step, with nothing on their shoulders. There is a whole wedding. They aren't marching. They are walking home. Beside you a young rider has got down, and is pulling off his boots. "My nan's down there," he says. "She's got her good shawl on."`,
  options: [
    { id: 'hold', label: 'Get hold of him', hint: 'He is stronger than he looks.',
      effects: [{ do: 'ready', k: 'folk', n: 4 }], hidden: [],
      outcome: `You have to sit on him, in the end. All the way home he tells you about her: the shawl, and the geese, and what she said to the bailiff. You let him go on. You know what it is for.` },
    { id: 'close', label: 'Ride closer', hint: 'It would help to know how close is too close.',
      effects: [{ do: 'ready', k: 'host', n: 6 }], hidden: [],
      outcome: `At a hundred yards one of them turns round. Then the next one does. It goes back along the valley, face after face, a mile of them, all with the same mild expression. Your horse decides.` },
    { id: 'call', label: 'Call out a name', hint: 'You hadn\'t decided which.',
      effects: [{ honor: 2 }], hidden: [{ flag: 'called_her' }],
      outcome: `What comes out is what you called her when you were nine. It is very small, in all that. A long way off, at the edge of them, one has stopped walking.` },
  ],
});
// a feast in that hall at which nothing whatever happens
decision({
  id: 'cooks_thursday', kind: 'story', title: 'Thursday off', scene: 'kitchen', speaker: 'petitioner', speakerName: 'Cook', order: 8, long: true,
  trigger: S => !!chose(S, 'act_three') && S.t >= 31 && (S.t >= 33 || hostIn(S) <= 3),
  text: `Cook would like Thursday off. She is getting married. You hadn't known that there was anybody. It turns out to be the man who brings the eggs. He has been bringing them for twenty-six years. "He's slow," says Cook. "He got round to it on Monday." They would like to have the hall for it, if you could stand it. Nobody has had the tables out in there since the Feast. "It's only a wedding, {grace}," says Cook.`,
  options: [
    { id: 'hall', label: 'Give them the hall', hint: 'You would have to be in there with the doors shut.',
      effects: [{ commons: 5 }, { do: 'ready', k: 'folk', n: 6 }], hidden: [],
      outcome: `You stand with your back to the wall, where you can see all of the doors. Nothing happens. People dance to it. It goes on not happening until two in the morning, when Cook comes over, and takes you by the hand, and makes you.` },
    { id: 'dinner', label: 'Cook the dinner yourself', hint: 'She can\'t very well do it. It is her wedding.',
      effects: [{ commons: 4 }, { gold: -15 }, { do: 'ready', k: 'folk', n: 4 }], hidden: [],
      outcome: `It takes you two days. The goose is black on one side and raw on the other, and they get the pie out with a chisel. Cook eats every bit of it, looking straight at you. "I've had worse," she says. She hasn't.` },
    { id: 'arm', label: 'Give her away', hint: 'There isn\'t anybody else to do it.',
      effects: [{ commons: 3 }, { honor: 2 }, { do: 'ready', k: 'folk', n: 4 }], hidden: [],
      outcome: `You walk her up the hall on your arm. She has flour in her hair, and has refused to have it got out. "Slower," says Cook. "I've waited twenty-six years for this. I'm not going to trot."` },
  ],
});
decision({
  id: 'two_hundred', kind: 'story', title: 'What they had for supper', scene: 'snow', speaker: 'petitioner', speakerName: 'A boy from Lastlight', order: 0, urgent: true, fired: 'engine', long: true,
  // raised by the north itself: the day after Lastlight has met them (north/last.js), or when it falls before its time (north/falls.js)
  text: S => {
    const f = (S.grey && S.grey.day && S.grey.day.first) || {};
    return (f.fought ? `You are halfway home from Lastlight when a boy on a mule catches you up. You left before it was finished, he says. He has brought you the watch book. ` : `A boy has brought the watch book down from Lastlight. He rode a mule to death to do it, and he is sorry about the mule. `) +
      `The last page is all names, two hundred and six, and after each one is what they had for supper. ` + (f.fought ? `The bottom one is yours. You had the soup. ` : ``) +
      (f.held ? `Somebody has been down it again since, with a ruler. There are fifty-five lines. Under that, in the sergeant's writing: "They came. The rest of us are having breakfast."` : `Under that, in the sergeant's writing: "They came. We held it till the bread was out of the oven."`);
  },
  options: [
    { id: 'read', label: 'Read the names out', hint: 'All of them. It will take an hour.',
      effects: [{ commons: 4 }, { do: 'ready', k: 'folk', n: 7 }], hidden: [],
      outcome: `You do it from the steps, with the suppers. People start to laugh, because of a man called Stott, who had four helpings. Nobody tells them not to. By the end of the page they are saying each name back to you.` },
    { id: 'bread', label: 'Ask about the bread', hint: 'The boy looks as if he would know.',
      effects: [{ do: 'ready', k: 'host', n: 7 }], hidden: [],
      outcome: `It is in the other saddlebag. He had thought that somebody ought to have it. There are fourteen loaves, and in the middle they are still warm. It goes round the whole garrison, a crumb each, and they stand up to eat it.` },
    { id: 'line', label: 'Rule a line. Go on', hint: 'It is your turn to keep it.',
      effects: [{ honor: 3 }, { do: 'ready', k: 'walls', n: 7 }], hidden: [],
      outcome: `You put the date, and the weather. There isn't anything else to put yet. You leave it on the north wall, with a stone on it, and a pencil on a string. By the evening somebody has written, underneath, "Soup."` },
  ],
});
// north_gate and what_she_knew (six lords, or seven) are in harcourt.js, with the man who thought of it.

// ------------------------------------------------------------------- the south road
const CAME = [
  ['varkald', S => (flag(S, 'ulric_dead') ? `Runa Varkald, with his striped tent, and his chair. She has it put up next to hers. Nobody sits in it.`
    : flag(S, 'ulric_jailed') ? `Runa Varkald, with a striped tent. "He can come up for it," she says. The Baron is already on your cellar stairs.`
    : flag(S, 'ulric_vassal') ? `Baron Ulric, singing, with a chain over his shoulder. He has had another one made. "For your gate," he says. "It wants one."`
    : `Baron Ulric, with his striped tent, and his wife beside him, reading out the map.`)],
  ['dravane', S => (flag(S, 'seraphine') === 'came' || flag(S, 'seraphine') === 'failed' ? null : flag(S, 'dragon_used') || flag(S, 'dragon_burned') ? `A shadow goes over the road, and every dog lies down. So do some of the people.` : `A shadow goes over the road, and every dog lies down. Then they all get up again, and wag their tails.`)],
  ['hollin', () => `The Hollinfolk, at noon, out of the trees, without a sound. Each of them has a load of split oak.`],
  ['lanternford', () => `The City Bands of Lanternford. It had gone to a vote, eleven to nine. The nine have come as well.`],
  ['stonekin', () => `Forty Stonekin. They look at your wall for some time. "We'll stand on the good bit," says Elder Dagny.`],
  ['fens', () => `Cutter Maud, up the river, in thirty boats with other people's names on them.`],
  ['merrow', () => `Five hundred crossbows from Merrow, with a bill. It is marked paid.`],
  ['sarn', () => `Two thousand pilgrims from Sarn, in the wrong shoes. They have brought candles, and don't light them.`],
];
const comes = (S, h) => sworn(S, h) || (status(S, h) === 'pact' && rel(S, h) >= 40);
// those who swore first, then those who think best of you: three get here in time, as north/host.js has it
const order = S => CAME.filter(c => comes(S, c[0])).sort((a, b) => sworn(S, b[0]) - sworn(S, a[0]) || rel(S, b[0]) - rel(S, a[0])).filter(c => c[1](S));
const came = S => order(S).slice(0, 3).map(c => c[1](S));
const late = S => { const l = order(S).slice(3).map(c => HOUSE[c[0]].short); return l.length ? `There are riders in from ` + (l.length > 1 ? l.slice(0, -1).join(', ') + ' and ' : '') + l[l.length - 1] + `. The rest of them are two days behind, and running.` : ``; };
const absent = S => {
  if (flag(S, 'south_lied_to')) return `From the rest of the south there is one rider, with a card. They wish you good hunting.`;
  const l = ['varkald', 'dravane', 'merrow', 'sarn', 'lanternford'].filter(x => status(S, x) && !comes(S, x)), fond = l.filter(x => rel(S, x) >= 40 && status(S, x) !== 'war')[0], h = l[0];
  if (fond) return `From ` + HOUSE[fond].short + ` there is a letter, and it's a kind one. Nobody there had ever sworn to come. You had never asked them.`;
  return h ? `Nobody comes from ` + HOUSE[h].short + `. You hadn't thought that they would. You look, though.` : ``;
};
const some = S => came(S).length > 0;
const LATE = [{ later: 'she_comes_back', in: 0 }, { later: 'one_more', in: 0 }];
decision({
  id: 'who_comes', kind: 'story', title: 'The south road', scene: 'field', speaker: 'none', order: 2, urgent: true, fired: 'engine', long: true,
  text: S => {
    const l = came(S), more = late(S) || (l.length < 3 && absent(S));
    if (!l.length) return `You stand on the south gate from first light, to see who comes.\nBy noon there is nobody. There isn't a mark on the road. By dusk there is still nobody, and {marshal} says that you should eat something.\nThen a boy comes up it, by himself, with a stick. He is from Reedwick. He had heard that there was a wall.`;
    return `You stand on the south gate from first light, to see who comes.\n` + l.join('\n') + (more ? `\n` + more : ``);
  },
  options: [
    { id: 'feed', label: S => (some(S) ? 'Feed them' : 'Feed him'), hint: 'Before anybody says anything.',
      effects: [{ grain: -8 }, { do: 'ready', k: 'folk', n: 5 }], hidden: LATE,
      outcome: S => (some(S) ? `There aren't enough plates. They eat in turns, in the hall, and on the stairs, and in the end on the graves, and nobody at any of the tables is sitting with the people they came with.`
        : `He eats for four. Everybody finds a reason to come through the kitchen. By the end of the evening he has a coat, two hats, and somebody's father's sword.`) },
    { id: 'wall', label: S => (some(S) ? 'Show them the wall' : 'Show him the wall'), hint: 'They ought to see it by daylight.',
      effects: [{ do: 'ready', k: 'walls', n: 5 }], hidden: LATE,
      outcome: S => (some(S) ? `They don't say much. One after another they put down their packs, and go and stand at the thin places. You hadn't told anybody where those were.`
        : `He walks the whole length of it with his stick. "It's long," says the boy. You get him a box to stand on.`) },
    { id: 'tell', label: S => (told(S) || !some(S) ? 'Shake every hand' : 'Tell them what it is'), hint: S => (told(S) || !some(S) ? 'It will take you all night.' : 'They could still turn round and go home.'),
      effects: [{ honor: 4 }, { do: 'ready', k: 'allies', n: 3 }], hidden: [{ flag: 'crowns_told', if: S => some(S) }].concat(LATE),
      outcome: S => (!some(S) ? `It takes a second. He has a good grip. Then you turn round, and they have all come down off the wall and made a line, and you do the whole garrison. It takes all night.`
        : told(S) ? `It takes all night. The ones with gloves on take them off for it. By the end you can't feel your own hand, and you have been told about a great many children.`
          : `You tell them on the road, before they have got their packs off. It is very quiet. A horse shakes its head. "Well," says a woman at the back, after a while, "we've walked here now."`) },
  ],
});
// ------------------------------------------------------------------- after the last cart
decision({
  id: 'she_comes_back', kind: 'chain', title: 'It was your move', scene: 'wall', speaker: 'liora', order: 0, urgent: true, long: true, cause: false,
  when: S => !!(S.liora && S.liora.role === 'rebel'),
  text: S => (some(S) ? `Behind the last of them is Liora` : `It is nearly dark when Liora comes up the same road`) + `, with two dozen villages, in hats. She walks straight past you, and has a good look at the wall, and kicks it. "Who built that?" says Liora. It is the first thing that she has said to you since she went. She has something in her fist. She puts it down on the parapet, between the two of you, and folds her arms. It is one walnut. "It was your move," she says.`,
  options: [
    { id: 'take', label: 'Take it', hint: 'Whoever takes the last one pays.',
      effects: [{ liora: 'court' }, { commons: 6 }, { do: 'ready', k: 'folk', n: 8 }], hidden: [{ flag: 'liora_back' }, { inc: 'bond' }, { flag: 'owes_her' }],
      outcome: `"Right," says Liora. "That's you paying. You know what I want." She doesn't mean tonight. She means afterwards, if there is one. Then she goes to see about supper. She has brought her own blankets. She has brought nine hundred other people's.` },
    { id: 'sorry', label: 'Say that you were wrong', hint: 'You have had a long time to practise.',
      effects: [{ liora: 'court' }, { honor: 4 }, { do: 'ready', k: 'folk', n: 6 }], hidden: [{ flag: 'liora_back' }, { inc: 'bond' }],
      outcome: `You get as far as the second word. "I know," says Liora. "I could hear you thinking it from Harrowdale." She does up the top button of your coat, roughly. "You look terrible," she says. "Have you been sitting up by yourself?"` },
    { id: 'wall', label: 'Ask what\'s wrong with it', hint: 'The wall. It is what she asked about.',
      effects: [{ liora: 'court' }, { do: 'ready', k: 'walls', n: 10 }], hidden: [{ flag: 'liora_back' }],
      outcome: `Everything, says Liora. She has people who could put it right by the morning, if yours would get out of the way. She is up there until dark, with her sleeves rolled, shouting. She doesn't say good night. She has left you the hat.` },
  ],
});
// the one that nobody wanted. Everybody who wronged you, or whom you wronged, had somewhere else to be tonight
const HE = { osric: 1, brannoch: 1, miller: 1 };
const LAST = {
  osric: `It is Osric. He has walked here from Heron's Quay. He has brought his own spear, and he is holding it upside down.`,
  brannoch: `It is Sir Brannoch, in another man's coat. He has stopped where the sentry would be certain to see him.`,
  ilse: `It is Ilse. She has a lantern with her, and she has forgotten to light it. She isn't humming.`,
  miller: `It is the miller of Quernside. You had his mill burned, in your first war. He has brought a flail, and his cat.`,
  keeper: `It is the Keeper who used to come for your thirty, at first snow. She has cut off all her hair.`,
};
const he = (S, c) => (HE[c.k] ? ['he', 'him', 'He'] : ['she', 'her', 'She']);
decision({
  id: 'one_more', kind: 'chain', title: 'One more', scene: 'field', speaker: 'none', order: 1, urgent: true, cause: false,
  when: S => !flag(S, 'liora_back') && !(S.liora && S.liora.role === 'rebel'),
  setup: S => ({ k: lastOne(S) }),
  text: (S, c) => (some(S) ? `By dark they are all in, and the gate is being shut. There is one more, a long way behind the rest, alone. ` : `It is dark, and the gate is being shut. There is somebody on the road after all, alone. `) + `${LAST[c.k] || LAST.keeper} People stop talking. ${he(S, c)[2]} gets as far as the gate, and stands there, and doesn't ask.`,
  options: [
    { id: 'in', label: (S, c) => `Let ${he(S, c)[1]} in`, hint: 'They would have to sit with somebody.',
      effects: [{ honor: 3 }, { lords: -2 }, { do: 'ready', k: 'folk', n: 4 }], hidden: [],
      outcome: (S, c) => `Nobody will. There is one person on that bench, and the whole yard is standing. Then a small girl comes along it, on her bottom, the whole length, and asks if ${he(S, c)[0]} is going to eat the other end of that bread.` },
    { id: 'not', label: 'Not that one', hint: 'You would have to see that face all night.',
      effects: [{ dread: 3 }, { lords: 3 }], hidden: [{ flag: 'turned_away', v: 'yes' }],
      outcome: (S, c) => `${he(S, c)[2]} nods. ${he(S, c)[2]} goes back down the road as far as the first milestone, and sits down on it, facing north. In the morning ${he(S, c)[0]} is still there, with snow on ${he(S, c)[1]}.` + (c.k === 'osric' ? ` He has got the spear the right way up.` : ``) },
    { id: 'go', label: 'Go down to the gate', hint: 'You would have to think of something to say.',
      effects: [{ honor: 5 }, { lords: -4 }], hidden: [{ flag: 'met_the_last' }],
      outcome: (S, c) => ({
        osric: `You can't think of anything, and nor can he. In the end you turn the spear round for him, so that the point is at the top. "Thank you, {grace}," says Osric. "I did wonder." You show him where to stand.`,
        brannoch: `You can't think of anything. "Is that corner still weak?" says Sir Brannoch. It is. "It always was," he says, and goes and stands in it. You have his own coat brought out. He holds it for a while before he puts it on.`,
        ilse: `You can't think of anything. You take the lantern, and light it, and give it back. "There is a stair behind the buttery that nobody watches," says Ilse. It is the one thing that she had never put in. She goes and watches it.`,
        miller: `"Are you the one who signs things?" he says. You are. There is no paper. You write "One mill" on the back of his hand, and sign it. He has come to fight either way, he says. But he likes to have it in writing.`,
      }[c.k] || `"I used to tell them that it was holy," she says. "I held their hands, in the cart." ` + ({ send: `You used to wave them off, you tell her.`, ring: `You used to ring the bells for it, you tell her.` }[chose(S, 'jubilee')] || `You had thought it was holy as well, you tell her.`) + ` Neither of you can do much about the other one. You go in together.`) },
  ],
});

// ------------------------------------------------------------------- the last evening
wall({ who: 'The archer', when: S => chose(S, 'wrong_way') === 'go', text: 'The archer has a woman\'s shoe inside his coat. He is keeping a look-out for the other one.' });
wall({ who: 'The shoes', when: S => chose(S, 'wrong_way') === 'post', text: 'A pair of shoes is hanging on the north side of the wall, by the laces. The archer above them doesn\'t miss.' });
wall({ who: 'Cook\'s husband', when: S => !!chose(S, 'cooks_thursday'), text: 'Cook\'s husband is on the south stair with a basket. He has brought eggs. Nobody has had the heart to say.' });
wall({ who: 'The key', when: S => flag(S, 'stand') === 'cinderfell', text: 'There is a key in your pocket, to a gate a day\'s walk north. You keep putting your hand on it.' });
wall({ who: 'The valley', when: S => flag(S, 'stand') === 'burned', text: 'You can still smell Harrowdale from up here. One of the women from there has brought her broom.' });
wall({ who: 'The children', when: S => flag(S, 'children') === 'crypt', text: 'When the wind drops you can hear them, under the floor. Four thousand and twelve of them, singing something.' });
wall({ who: 'The last boat', when: S => flag(S, 'children') === 'maud', text: 'There is one boat left at the water gate, with somebody asleep in it. She was told to wait for you.' });
wall({ who: 'The lanterns', when: S => flag(S, 'children') === 'hollin', text: 'A carter has seen lanterns, all along the edge of the wood. The Thane has left them lit.' });
wall({ who: 'The slate', when: S => !!flag(S, 'slate_kept'), text: 'The slate has been carried up here, and propped where they can all see it. No one will starve.' });
wall({ who: 'The cart', when: S => !!flag(S, 'asked_villages'), text: 'Nine people have come in from the fourth village, after all. They have brought back your cart.' });
wall({ who: 'The grandfathers', when: S => flag(S, 'girls') === 'flour', text: 'Forty very short grandfathers are holding the east stair. It has come on to snow, and the flour is running.' });
wall({ who: 'The helmets', when: S => flag(S, 'girls') === 'helmets', text: 'There are forty small helmets along the east stair. The smith has come up to stand behind them, with his hammer.' });
wall({ who: 'The old man', when: S => flag(S, 'malachar') === 'stays', text: 'An old man with bad feet is carrying water up the south stair. He hasn\'t told anyone his name.' });
wall({ who: 'Red string', when: S => flag(S, 'seed') === 'kept', text: 'A good many of them have a bit of red string in a buttonhole. You don\'t know who began it.' });
wall({ who: 'The light at Drakespire', when: S => flag(S, 'seraphine') === 'helped', text: 'A carter says that there is still a light on the tower at Drakespire. He went round that way, to see.' });
wall({ who: 'The one on the milestone', when: S => !!flag(S, 'turned_away'), text: S => `There is one more of yours, out on the first milestone, facing north. You said not that one.` });
wall({ who: 'Hal', when: S => !!flag(S, 'hal'), text: 'Hal is on the north gate, with a silver penny round his neck. He still doesn\'t know, he says.' });
wall({ who: 'The watch book', when: S => chose(S, 'two_hundred') === 'line', text: 'The watch book is on the north wall, under a stone. Tonight\'s line says "Soup", and "Snow", and "Still here".' });
wall({ who: 'Liora\'s villages', when: S => !!flag(S, 'liora_back'), text: 'Two dozen villages are asleep along the east wall, six to a blanket, in terrible hats.' });
wall({ who: 'The boy with the nan', when: S => chose(S, 'own_eyes') === 'hold', text: 'The boy whose nan is out there has been put next to you. He has got as far as the geese again.' });
wall({ who: 'The boy from Reedwick', when: S => !!chose(S, 'who_comes') && !some(S), text: 'The boy from Reedwick is standing on his box. He has been told he can go home. He has a stick.' });
