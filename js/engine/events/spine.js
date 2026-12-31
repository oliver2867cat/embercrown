// The spine: the family, the fire, and the cards the whole story hangs on. Every other pack agrees with these.
// Spoilers throughout. See docs/spec/story.md, sections 2, 3, 5 and 6.
import { decision, wallLines } from '../events.js';
import { home, bond, firstDraw, emberSpent, winter, chose, seen, revealed, flag, who, knowsCompany, willing, refuser } from '../data/storylib.js';

const thessaly = S => who(S, 'warden') === 'thessaly';
const hat = S => (flag(S, 'hat_given') ? `Go inside. You'll catch your death."` : `Put your hat on."`);
const unlit = S => !flag(S, 'lamp');
const atGate = S => !!flag(S, 'lamp_gate') && !flag(S, 'lamp');
const lit = S => !!(flag(S, 'lamp') || flag(S, 'lamp_gate'));
// Liora has something to say first (liora_learns, liora_sorry): never in the season in which she runs up from the crypt
const herTurn = S => home(S) && (flag(S, 'liora_fire') ? !chose(S, 'liora_learns') || S.t <= seen(S, 'liora_learns') : !chose(S, 'her_bag') && (!chose(S, 'liora_sorry') || S.t <= seen(S, 'liora_sorry')));

// ---------------------------------------------------------------------------------- Act I
decision({
  id: 'crown_weight', kind: 'story', title: 'The weight of it', scene: 'hearth', speaker: 'warden', order: 0, urgent: true, first: true,
  trigger: S => S.t === 0,
  text: `Nineteen days ago they found your father at the foot of this stair, with ash on his hands. Tonight three hundred people stand here to see you crowned. Mother Thessaly, who looks after the fire, sets his crown on your head. The flame leans toward you like a dog that knows its name. "Now promise them something," she says. "Loudly. I'm deaf on that side."`,
  options: [
    { id: 'shield', label: 'No one will starve', hint: 'A promise to the ordinary people: there will be bread.',
      effects: [{ oath: 'vow_shield' }, { commons: 8 }, { lords: -4 }], hidden: [{ flag: 'vow', v: 'shield' }],
      outcome: `There is a silence while three hundred people work out whether you meant it. Then a man at the back, who has been hungry before, starts to cheer, and is told to hush, and does not.` },
    { id: 'restorer', label: 'Win back the lost towns', hint: 'A promise to the nobles. Your father lost six towns.',
      effects: [{ oath: 'vow_restorer' }, { lords: 8 }, { commons: -4 }], hidden: [{ flag: 'vow', v: 'restorer' }],
      outcome: `The lords get to their feet, the young ones first. The old ones have heard these words before, from your father, in this room. They get up too. They are looking at the stair.` },
    { id: 'keeper', label: 'The fire will not die', hint: 'A promise to the Keepers. The fire is listening too.',
      effects: [{ oath: 'vow_keeper' }, { keepers: 8 }, { ember: 2 }], hidden: [{ flag: 'vow', v: 'keeper' }],
      outcome: `The fire climbs a foot higher, all by itself, and the front row moves back. Thessaly wipes her eyes on her sleeve. "There," she says. "It likes you. It never took to him."` },
  ],
});
decision({
  id: 'first_council', kind: 'story', title: 'Four chairs and a debt', scene: 'council', speaker: 'chancellor', order: 1, urgent: true, long: true,
  trigger: S => S.t === 0,
  text: `Your first council. "We owe the bank {debt} gold," says Osric, your chancellor. "We have four hundred soldiers," says Sir Brannoch, your marshal. "And a cook." Ilse Wren, your spy, stops humming. "The Baron next door knows both those numbers," she says. Then Mother Thessaly, who isn't anybody's mother. "You've only to ask the fire for help," she says. "It comes out of me, child, not you. Your father never would." There is time and money for one thing this season. Which is it to be?`,
  options: [
    { id: 'grain', label: 'Buy grain for the winter', hint: 'Nobody ever cheered a granary.',
      effects: [{ gold: -30 }, { grain: 20 }],
      advocate: 'chancellor', advice: { chancellor: 'Grain is gold that people can eat.' },
      outcome: `Osric buys quietly, from a dozen different farms, so that the price will not notice. He is happier than you have seen him in a month. He has brought a diagram.` },
    { id: 'drill', label: 'Train more soldiers', hint: 'A hundred farm boys, and as many spears.',
      effects: [{ unit: 'spears' }, { gold: -20 }, { manpower: -1 }],
      advocate: 'marshal', advice: { marshal: 'Give me a month and a dry field.' },
      outcome: `Farm boys with sticks, in the rain, learning which way is left. Sir Brannoch walks the line on his bad knee, correcting elbows. One of them asks him if there is going to be a war. "Stand up straight," says Sir Brannoch.` },
    { id: 'fire', label: 'Ask the fire for help', hint: 'It ages her a little. She says that\'s what she\'s for.',
      effects: [{ ember: -1 }, { gold: 25 }, { commons: 5 }, { keepers: 4 }], hidden: [{ rel: -5, house: 'hollin', why: 'It was a bitter night in Hollin, in the middle of spring. They blame your fire.' }], agenda: 'sarn',
      advocate: 'warden', advice: { warden: 'Twelve years he wouldn\'t let me pay for it. I thought that was rude.', whisperer: 'The whole north would hear of it by Sunday. That is worth more than spears.' },
      outcome: `You put out your hand and it comes, warm as bread. For an hour every hearth in Cinderfell burns gold, and people stand in the street in their shirts. By morning the stair is covered in coins. Thessaly sleeps two days, and wakes up pleased.` },
  ],
});
decision({
  id: 'toll_chain', kind: 'story', title: 'Five presents', scene: 'hall', speaker: 'herald', speakerName: 'A Varkald herald', order: 2, long: true,
  trigger: S => S.t === 0,
  text: `Your neighbours have sent presents for the crowning. Four of them are polite: a wreath, a candle, some firewood, and a scale off a dragon. The fifth comes from Baron Ulric of Varkald. He lives nearest, and he makes your farmers pay him to use your own road. He has sent an iron chain, with one link for every cart he has stopped. "Four hundred," says his messenger. "I'm to wait while you count them."`,
  options: [
    { id: 'wear', label: 'Wear the chain to dinner', hint: 'If they are going to laugh, lead them.',
      effects: [{ commons: 5 }, { lords: -4 }, { rel: 5, house: 'varkald' }], hidden: [{ flag: 'chain_worn' }],
      outcome: `You wear it through three courses and ask twice for the salt. By the pudding the whole hall is laughing with you, and the herald has stopped taking notes. Your neck hurts for a week. You keep the chain.` },
    { id: 'link', label: 'Send one link back', hint: 'Cut in two. It says: this far, and no further.',
      effects: [{ dread: 4 }, { rel: -12, house: 'varkald' }], hidden: [{ flag: 'chain_cut' }],
      advocate: 'marshal', advice: { marshal: 'Short. Clear. He does read, you know.' },
      outcome: `The smith cuts it clean. The herald looks at the two halves for a while and puts them carefully in his glove. "I'll tell him the rest are still being counted," he says.` },
    { id: 'forge', label: 'Forge it into spearheads', hint: 'It is an insult, but it is very good iron.',
      effects: [{ mat: 14 }, { lords: 3 }, { rel: -10, house: 'varkald' }], hidden: [{ flag: 'chain_forged' }],
      outcome: `It makes ninety-one spearheads, and the smith will not charge for the work. He only asks whether he can be there when they are delivered.` },
  ],
});
decision({
  id: 'late_for_it', kind: 'story', title: 'Five months late', scene: 'hall', speaker: 'liora', order: 10,
  trigger: S => S.t >= 2 && S.t <= 4,
  text: `Your sister rides in five months late for the funeral, with ink on her cuffs. "Who falls down his own stairs?" says Liora. Then she sees the cold braziers, down the hall, and stops being sorry. "He had a mountain of fire under this house, and an old woman begging to pay for it, and he let Mother die. Promise me you won't be him."`,
  options: [
    { id: 'promise', label: 'Promise her', hint: 'She will remember the exact words.',
      effects: [{ commons: 4 }, { keepers: 3 }], hidden: [{ flag: 'promised_liora' }, { inc: 'bond' }],
      outcome: `"Good," she says, and hits you quite hard on the arm, and then holds on to it. There is ink on your sleeve afterwards. It does not come out.` },
    { id: 'reasons', label: 'He had his reasons', hint: 'You do not know what they were.',
      effects: [{ honor: 3 }, { commons: -3 }], hidden: [{ flag: 'defended_father' }],
      outcome: `"Then he should have said them." She carries her own bag up. You hear her stop outside your mother's old room, and stand there, and go on.` },
    { id: 'almshouse', label: 'Give her the almshouse', hint: 'She will spend your money well.',
      effects: [{ gold: -25 }, { commons: 7 }], hidden: [{ flag: 'liora_almoner' }],
      outcome: `By nightfall she has sacked the steward, bought sixty blankets on your credit and found out that the roof was paid for twice. She comes down to supper looking almost cheerful.` },
  ],
});
decision({
  id: 'thin_harvest', kind: 'story', title: 'The barley is short', scene: 'village', speaker: 'warden', order: 20,
  trigger: S => S.t === 2 && S.prov.harrowdale.owner === 'player',
  text: `Harrowdale's barley has come up a third short, with a winter behind it. Mother Thessaly has walked the rows and is rolling up her sleeves. "I did this field for your father once," she says, "the year before the river froze. He carried me home on his back. Well? It wants asking, and it wants somebody old to pay for it."`,
  options: [
    { id: 'bless', label: 'Bless the fields', hint: 'She will be in bed for a week.',
      effects: [{ ember: -3 }, { grain: 35 }, { commons: 5 }, { keepers: 4 }], hidden: [{ rel: -7, house: 'hollin', why: 'Hollin had a hard frost the same week, and lost its beans. They say that it was your fire.' }], agenda: 'sarn',
      advocate: 'warden', advice: { warden: 'Don\'t look at me like that. I\'ve plenty left.', whisperer: 'They\'d say your name over their bread, {grace}. I should like to hear that.' },
      outcome: `By morning the barley stands gold to the edge of the sky, and children are running through it with their arms out. Old men take off their hats. Thessaly watches from a kitchen chair, carried out to the gate for her, grey as ash, beaming.` },
    { id: 'ration', label: 'Cut the ration', hint: 'Everyone\'s. The keep\'s first.',
      effects: [{ commons: -6 }, { grain: 12 }, { honor: 5 }],
      advocate: 'marshal', advice: { marshal: 'Short and fair. People will stand anything if it\'s fair.' },
      outcome: `You have it nailed to the keep's own door before anybody else's. People read it there, and look up, and see that your kitchen chimney is not smoking either. It helps a little. It is not food.` },
    { id: 'buy', label: 'Buy from Heron\'s Quay', hint: 'They will know exactly how hungry you are.',
      effects: [{ gold: -55 }, { grain: 24 }, { rel: 6, house: 'merrow' }], agenda: 'merrow',
      advocate: 'chancellor', advice: { chancellor: 'Dear, but it exists. I find that reassuring in grain.' },
      outcome: `Thirty wagons come up the salt road with a receipt on every sack and a man to watch you read it. The bread tastes faintly of fish until spring.` },
  ],
});
decision({
  id: 'north_lamp', kind: 'story', title: 'One lamp, north window', scene: 'window', speaker: 'petitioner', speakerName: 'Old Pask, lampman', order: 10,
  trigger: S => S.t >= 3 && S.t <= 4,
  text: `Old Pask has a housekeeping question. There is a lamp in the north window, up by the old sickroom, lit every night from first snow to thaw. It has been in the accounts for twelve years as "one lamp, north window, not to be discussed". It takes the good oil, and this isn't a good winter. He'd like to know if he should go on.`,
  options: [
    { id: 'keep', label: 'Go on lighting it', hint: 'Twelve gold, for an empty corridor.',
      effects: [{ gold: -12 }], hidden: [{ flag: 'lamp' }],
      outcome: `"Right you are," says Pask, and goes up with his ladder. You can see it from the yard, if you know where to look. Usually you don't.` },
    { id: 'out', label: 'Put it out', hint: 'The infirmary could use the oil.',
      effects: [{ gold: 12 }, { commons: 3 }], hidden: [{ flag: 'lamp_out' }],
      advocate: 'chancellor', advice: { chancellor: 'I have wondered about that line for twelve years.' },
      outcome: `{chancellor} strikes it out with a ruler. The oil goes to the infirmary, where it does some good. Pask folds up his ladder and asks whether he might keep the lamp.` },
    { id: 'gate', label: 'Hang it on the gate', hint: 'Some use to somebody.',
      effects: [{ gold: -12 }, { commons: 4 }], hidden: [{ flag: 'lamp_gate' }],
      outcome: `Carters bless you for it. Two of them say so. The window is only a window now, and by the new year nobody could tell you which one it was.` },
  ],
});
decision({
  id: 'red_sleep', kind: 'story', title: 'The red sleep', scene: 'snow', speaker: 'warden', order: 60, urgent: true,
  trigger: S => S.t >= 3 && S.t <= 5 && home(S),
  text: `Liora took blankets up to Lastlight and came home without her cloak. Yesterday they rang for the Luminary's Jubilee. This morning she won't wake. Red cheeks, hands like ice. "It comes down off the Grey," says Thessaly, "and only fire shifts it. I burned it out of you, when you were small. It had the black out of my hair." Your mother took nine days.`,
  options: [
    { id: 'burn', label: 'Burn it out of her', hint: 'It may be more than Thessaly has left.',
      effects: [{ ember: -4 }, { keepers: 5 }], hidden: [{ flag: 'liora_fire' }, { rel: -8, house: 'hollin', why: 'A calf froze in its stall in Hollin that night. They have sent you its bell.' }], agenda: 'sarn',
      advocate: 'warden', advice: { warden: 'I begged to do it for your mother. He said no. Don\'t you say no.', whisperer: 'I heard him say no to it, once. I have never stopped hearing it.' },
      outcome: `It takes all night. At dawn Liora sits up, furious, and says she is starving. She eats nine eggs. Thessaly has to be carried to her bed. She makes them stop at the door, so that she can listen to the chewing.` },
    { id: 'nurse', label: 'Nurse her yourself', hint: 'The rule is a cool room, and quiet. Break it.',
      effects: [{ gold: -25 }, { unrest: 6, p: 'seat' }, { commons: 3 }], hidden: [{ flag: 'liora_nursed' }, { inc: 'bond' }],
      outcome: `You carry her down to the kitchen. Wood fire, soup, somebody always talking. Cook tells her the plots of plays. On the thirty-first day she says, clearly, that Cook has the ending wrong. Her hair has grown in white at one temple.` },
    { id: 'bark', label: 'Send to Hollin for bark', hint: 'The Thane\'s price: a year without the fire.',
      effects: [{ oath: 'cold_year' }, { rel: 12, house: 'hollin' }], hidden: [{ flag: 'liora_bark' }],
      outcome: `The healer comes on a pony, steeps the bark, and puts everyone to work: wood on the fire, soup, somebody to sit and talk. It takes until the thaw. The healer will not accept a coin, and sleeps for two days.` },
  ],
});
decision({
  id: 'fathers_rooms', kind: 'story', title: 'A year and a day', scene: 'council', speaker: 'none', order: 5, urgent: true,
  trigger: S => S.t >= 4,
  text: `By custom a king's rooms stay shut for a year and a day. Tonight they brought you the key. You hang your coat on a rake behind the door. Everything smells of cloves. He had hot milk at ten each night, in your mother's old cup, and in twelve years he let nobody wash it. It is on its shelf. It has been washed.`,
  options: [
    { id: 'search', label: 'Search the room', hint: 'Somebody has been here before you.',
      effects: [], hidden: [{ later: 'he_did_not_fall', in: 0 }],
      outcome: `You start with the desk, because he would have. The drawers are empty. They are all empty, and they have been left a little open, so that you would not have to go to the trouble of looking.` },
    { id: 'morning', label: 'Come back in the morning', hint: 'You have sat with him long enough tonight.',
      effects: [{ honor: 1 }], hidden: [{ flag: 'grate_swept' }, { later: 'he_did_not_fall', in: 0 }],
      outcome: `You lock the door, and put the key under your pillow. In the morning the lock has not been touched. The hearth in his room has been swept.` },
  ],
});
decision({
  id: 'he_did_not_fall', kind: 'chain', title: 'He did not fall', scene: 'council', speaker: 'none', order: 5, urgent: true,
  text: S => (flag(S, 'grate_swept')
    ? `The sweepings are in the yard: burnt paper, and one corner left, in his hand. "Before all the houses, at the Feast. You may hate me. You will be right." `
    : `There is burnt paper in the grate, and one corner left, in his hand. "Before all the houses, at the Feast. You may hate me. You will be right." `) +
    `You send for the roster. The guard on the Hearth stair was sent off early that night. He went down those steps every night for twelve years, and he could have done it blind.`,
  options: [
    { id: 'council', label: 'Tell the council', hint: 'One of them may already know.',
      effects: [{ loyalty: 5, seat: 'all' }], hidden: [{ flag: 'ledger_open' }, { flag: 'council_told' }, { clue: 'fact_cup' }, { clue: 'fact_guard' }, { clue: 'fact_letter' }],
      outcome: `You put it on the table: the cup, the roster, the scrap. {chancellor} straightens the scrap. {marshal} says a word learned in the army. {whisperer} says nothing. "But he fell," says {warden}, and then again, more quietly.` },
    { id: 'liora', label: 'Tell only Liora', hint: 'She had not spoken to him in a year.',
      effects: [], hidden: [{ flag: 'ledger_open' }, { flag: 'liora_told' }, { inc: 'bond' }, { later: 'liora_finds', in: 3 }, { clue: 'fact_cup' }, { clue: 'fact_guard' }, { clue: 'fact_letter' }],
      req: S => (home(S) ? null : 'Liora is not here.'),
      outcome: `She turns the cup over. "He drank out of it every night. I thought he did it so that we'd see." She puts it back exactly where it was. "Who washes a dead man's cup?"` },
    { id: 'alone', label: 'Tell no one', hint: 'You will have to sit at supper with them.',
      effects: [{ dread: 3 }], hidden: [{ flag: 'ledger_open' }, { flag: 'told_no_one' }, { later: 'sleepless', in: 2 }, { clue: 'fact_cup' }, { clue: 'fact_guard' }, { clue: 'fact_letter' }],
      outcome: `At supper you watch their hands. Osric cuts his meat into squares. Sir Brannoch eats like a man expecting a bugle. Ilse isn't eating. Thessaly has nodded off over her pudding. One of them was awake that night, and has just passed you the salt.` },
  ],
});
const guilty = seat => S => !!S.traitor && S.traitor.seat === seat;
const FOUND = [{ clue: 'liora_c', if: guilty('chancellor') }, { clue: 'liora_m', if: guilty('marshal') }, { clue: 'liora_w', if: guilty('whisperer') }];
decision({
  id: 'liora_finds', kind: 'chain', title: 'Asking about', scene: 'kitchen', speaker: 'liora', cause: false,
  when: S => !(S.traitor && (S.traitor.struck || S.traitor.exposed)),
  text: S => `Liora has been "just asking". Nobody minds what they say in front of the King's angry daughter. ` + ({
    chancellor: `"The kitchen boy carried up his milk that night. Cloves, same as always. And something under the cloves. He licked the spoon, and slept through breakfast."`,
    marshal: `"The boy on the stair went back that night, for his gloves. He heard somebody going down ahead of him. One foot, and a rest, and then the other. Father took those steps two at a time."`,
    whisperer: `"The maid who does his grate says it was still warm when they carried him up. So somebody burned those papers before anyone knew he was dead."`,
  }[(S.traitor && S.traitor.seat) || 'chancellor']),
  options: [
    { id: 'go_on', label: 'Go on asking', hint: 'People are beginning to notice.',
      effects: [{ gold: -15 }], hidden: [{ inc: 'bond' }].concat(FOUND),
      outcome: `"I was going to anyway," says Liora. She has written it all down in a tiny hand and hidden it in the flour. She has flour in her eyebrows. You decide not to mention it.` },
    { id: 'enough', label: 'That is enough now', hint: 'Whoever did it is still here.',
      effects: [{ commons: 2 }], hidden: FOUND,
      outcome: `"You're frightened for me," she says, astonished. "That's disgusting." But she lets you walk her back to her door, and you hear the bolt go across.` },
  ],
});
decision({
  id: 'sleepless', kind: 'chain', title: 'You are not sleeping', scene: 'council', speaker: 'whisperer', cause: false,
  when: S => !(S.traitor && (S.traitor.struck || S.traitor.exposed)),
  text: `{whisperer} waits until the others have gone. "I'm told there is a light in your window, most nights, until it gets light outside. I'm told you have moved your bed, {grace}, so that you can see the door." The hands on the table are quite still. "I mention it because I'm not the only one who counts windows."`,
  options: [
    { id: 'tell', label: 'Say what you found', hint: 'It may be the wrong person to tell.',
      effects: [{ loyalty: 8, seat: 'whisperer' }], hidden: [{ flag: 'told_whisperer' }],
      outcome: `The cup, the guard, the letter. You say it quickly. There is a long silence, and then a small nod, as if you had finally added up a column that everybody else could already see the bottom of.` },
    { id: 'deny', label: 'Say it is the dog', hint: 'He does snore.',
      effects: [{ dread: 2 }], hidden: [],
      outcome: `"The dog," says {whisperer}. "Of course." The next evening there is a sleeping draught outside your door, labelled in a neat hand, for the dog.` },
  ],
});
decision({
  id: 'his_coat', kind: 'story', title: 'Left-hand pocket', scene: 'council', speaker: 'none', order: 34,
  trigger: S => S.t >= 6 && S.t <= 9 && !!chose(S, 'he_did_not_fall') && S.t > seen(S, 'he_did_not_fall'),
  text: `It has rained for a week, and your cloak is wet through. His is still behind his door. It is too long for you. In the left-hand pocket is a list, worn through at the folds.\nTo say to the children.\nAsk about the pony.\nNot "good". Say "well done".\nL's birthday. Before it, not after.\nTell them about`,
  options: [
    { id: 'wear', label: 'Wear it', hint: 'It is still raining.',
      effects: [{ lords: 3 }, { commons: 2 }],
      outcome: `You turn back the cuffs. All that day, as you go through the rooms, people start to get to their feet. Then they see who it is. They finish getting up anyway.` },
    { id: 'liora', label: 'Show Liora', hint: 'He never did ask about the pony.', req: S => (home(S) ? null : 'She is not here.'),
      effects: [], hidden: [{ inc: 'bond' }],
      outcome: `"Biscuit," says Liora. "He did, you know. Once. He came all the way down to the stable, and stood there, and asked me if the roof leaked." She reads the list again. "I said no," she says.` },
    { id: 'hang', label: 'Hang it up again', hint: 'With the list where he kept it.',
      effects: [{ honor: 2 }],
      outcome: `That evening a boy brings in the bread, and you hear yourself say "Well done" to him. He drops it.` },
  ],
});
decision({
  id: 'pie_safe', kind: 'story', title: 'Six in the pie cupboard', scene: 'kitchen', speaker: 'petitioner', speakerName: 'Cook', order: 65,
  trigger: S => S.t >= 4 && S.t <= 14,
  text: `Cook has caught six children in the pie cupboard. They had already counted out which of them would hang for it, and it came out as the smallest. They show you how.\nKing gave his hat, king gave his shoe,\nKing gave his coat to the likes of you.\nWho's the coldest? Guess who, guess who.\nOut goes the king, and out goes you.`,
  options: [
    { id: 'wash', label: 'Sentence them to washing up', hint: 'All six. The smallest too.',
      effects: [{ grain: 6 }, { lords: 2 }], hidden: [{ flag: 'rhyme' }],
      outcome: `It takes them until midnight, and they break seventeen plates. Cook reports that they are counting out who has to dry.` },
    { id: 'play', label: 'Get in the ring', hint: 'You used to be good at this.',
      effects: [{ commons: 4 }, { lords: -2 }], hidden: [{ flag: 'rhyme' }, { flag: 'counted_out' }],
      outcome: `You remember all of it. You stand in the ring and it goes round, and it comes out as you. They are delighted. The smallest one gives you her pie, to make up for it.` },
    { id: 'keep', label: 'Let them keep the pies', hint: 'Cook will say it sets an example.',
      effects: [{ grain: -6 }, { commons: 5 }], hidden: [{ flag: 'rhyme' }],
      outcome: `By the end of the week there are thirty of them. Cook says nothing to you, in a marked manner, and starts making the pies smaller.` },
  ],
});
decision({
  id: 'prue', kind: 'story', title: 'Plenty to spare', scene: 'hearth', speaker: 'petitioner', speakerName: 'Prue, a tanner\'s girl', order: 41,
  trigger: S => S.t >= 5 && S.t <= 15 && !revealed(S) && thessaly(S),
  text: `Prue is fourteen. She has walked from Harrowdale with her shoes in her hand, to save them. She wants to be a Keeper. She has heard what the fire takes from the one who tends it, and she saw Mother Thessaly on the stairs, being helped. "I've got plenty," says Prue. "She could have some of mine."`,
  options: [
    { id: 'yes', label: 'Let her learn', hint: 'Fourteen. She has thought about it.',
      effects: [{ keepers: 5 }, { ember: 1 }, { commons: -3 }], hidden: [{ flag: 'prue', v: 'keeper' }], agenda: 'sarn',
      advice: { whisperer: 'I was fourteen when I was given to a house. One gets very good at stairs.' },
      outcome: `She gets up in the dark every morning to sit with the fire, so that Thessaly need not. By the new year she has started looking at herself in the backs of spoons, to see if it shows.` },
    { id: 'ask', label: 'Let Thessaly answer her', hint: 'She has turned away better than you.',
      effects: [{ loyalty: 6, seat: 'warden' }, { keepers: 2 }], hidden: [{ flag: 'prue', v: 'step' }],
      outcome: `Thessaly looks her up and down. "Come back when you've had something worth taking," she says. "A good row. A really fine summer." Prue says that she will wait, and sits down on the step. She is still there in the morning.` },
    { id: 'no', label: 'Send her home', hint: 'In new shoes. She will be fifteen soon enough.',
      effects: [{ gold: -8 }, { commons: 4 }, { keepers: -3 }], hidden: [{ flag: 'prue', v: 'home' }],
      outcome: `She wears them as far as the gate, to be polite, and then takes them off and carries them. There is a small fire in the shrine at Harrowdale. By spring, you hear, somebody has begun sitting up with it.` },
  ],
});
decision({
  id: 'walnuts', kind: 'story', title: 'Last Nut', scene: 'kitchen', speaker: 'liora', order: 30,
  trigger: S => S.t >= 7 && S.t <= 9 && home(S),
  text: `Past midnight, in the kitchen. Liora is wearing the hat she knitted for you, because you won't. Last Nut is the only game you two have: take one, two or three, and whoever takes the last one pays. There are five in the bowl and it is your move. She always leaves you five. You have never once won.`,
  options: [
    { id: 'pay', label: 'Play it out, and pay', hint: 'There is no way to win from five.',
      effects: [{ gold: -20, scale: true }, { commons: 6 }], hidden: [{ inc: 'bond' }],
      outcome: `You take two. She takes two. The last one sits there looking at you. "Boots," says Liora. "For the almshouse. All of them, and not the cheap ones." She has had the list in her pocket since supper.` },
    { id: 'ask', label: 'Ask about that winter', hint: 'She was seven. You were nine.',
      effects: [{ unrest: 3, p: 'seat' }], hidden: [{ inc: 'bond' }, { flag: 'asked_that_winter' }],
      outcome: `"He had it burned out of you, and he wouldn't for her," says Liora. "I never minded that it was you. I minded that he wouldn't say why." She cracks a nut. "He came up from the crypt with wet boots. 'Weather,' he said."` },
    { id: 'work', label: 'Go back to work', hint: 'There is always another letter.',
      effects: [{ lords: 4 }],
      outcome: `There are five letters, and one of them matters. Behind you she plays the bowl out by herself, both sides, and you hear her lose on purpose.` },
  ],
});

// ---------------------------------------------------------------------------------- Act II
decision({
  id: 'walnuts_2', kind: 'story', title: 'Four in the bowl', scene: 'kitchen', speaker: 'liora', order: 21,
  trigger: S => S.t >= 13 && S.t <= 27 && winter(S) && home(S),
  text: `Winter, the same kitchen, the same bowl. Liora has pushed it across to you and sat back. There are four. She never leaves you four. Take three, and she has to take the last one, and pay. She is picking at the table with her thumbnail and watching you count.`,
  options: [
    { id: 'truth', label: 'Tell me something true', hint: 'She might.',
      effects: [], hidden: [{ inc: 'bond' }],
      outcome: `"I sleep with my boots on," she says. "Since the red sleep. In case." She laughs, and it comes out wrong. "I'm still angry with him. I think if I stopped I'd have to be something else, and I don't know what."` },
    { id: 'owe', label: 'You owe me one', hint: 'She does not like debts.',
      effects: [], hidden: [{ inc: 'bond' }, { flag: 'owes_nut' }],
      outcome: `"One what?" "I'll let you know." "That's not how it works." "It is when you lose." She thinks about it for longer than a joke needs. "All right," she says. "One."` },
    { id: 'lose', label: 'Take two, and lose', hint: 'She will know what you did.',
      effects: [{ gold: -20, scale: true }, { commons: 4 }], hidden: [{ inc: 'bond' }],
      outcome: `You take two. She takes one. The last nut is yours. "I gave you that," says Liora, furious. You are halfway up the stairs before you work out that in all your lives she has never once let you win.` },
  ],
});
const FEW = { 1: 'one small stone', 2: 'two small stones', 3: 'three small stones', 4: 'four small stones', 5: 'five small stones', 6: 'six small stones' };
decision({
  id: 'fire_tally', alone: true, kind: 'story', title: S => (emberSpent(S) > 1 ? 'A cloth of stones' : emberSpent(S) ? 'One small stone' : 'An empty cloth'), scene: 'hearth', speaker: 'ashwalker', order: 0, urgent: true,
  trigger: S => !revealed(S) && S.t >= 14 && (
    (!!flag(S, 'solmere_read') && S.t > seen(S, 'solmere_gate')) || (!!flag(S, 'guessed') && S.t > seen(S, 'quiet_village')) ||
    (!!chose(S, 'quiet_village') && S.t >= 17) || S.t >= 20),
  text: S => (emberSpent(S) > 0
    ? `The hermit has not been near the Hearth since the night he came. Tonight he is at the door of it, with his face turned away, holding out ` + (FEW[emberSpent(S)] ? `a cloth with ${FEW[emberSpent(S)]} in it. ` + (emberSpent(S) > 1 ? `One for every Ember you have drawn, he says.` : `It's for the Ember that you've drawn, he says.`) + ` He would like you to hold it, please. It is much heavier than it looks.`
      : `a cloth full of small stones. One for every Ember you have drawn, he says. He has counted them twice. He would like you to hold it, please. It is heavy.`)
    : `The hermit has not been near the Hearth since the night he came. Tonight he is at the door of it, with his face turned away, holding out an empty cloth. There would be a stone in it, he says, for every Ember you had drawn. "There was nothing in it for him, either, at the end. I wanted somebody to see it empty."`),
  options: [
    { id: 'take', label: 'Take it from him', hint: 'He has carried it a long way.',
      effects: [], hidden: [{ later: 'fire_tally_2', in: 0 }],
      outcome: S => (emberSpent(S) > 0 ? `You feel it in your shoulder. ` : `It weighs nothing. `) + (thessaly(S) ? `"Mother Thessaly ` : `"The Keepers `) + (emberSpent(S) > 0 ? (thessaly(S) ? `pays` : `pay`) + ` for those," you say. ` : `would have paid for them," you say. `) +
        (thessaly(S) ? `"She told me," he says. "She was so proud of it that I couldn't." He tries again.` : `"They told me," he says. "They were so proud of it that I couldn't." He tries again.`) + ` "It doesn't make warmth, {grace}. It never made any. It only moves it."` },
    { id: 'ask', label: 'Ask him what it means', hint: 'You could still not ask.',
      effects: [], hidden: [{ later: 'fire_tally_2', in: 0 }],
      outcome: `He looks at the stair, and not at the fire. "I thought it made warmth," he says. "I thought it cost the ones who tended it. I had very good ones, and I was kind to them. It never made any. It only moves it."` },
    { id: 'out', label: 'Have him put out', hint: 'The guards are listening.',
      effects: [{ dread: 3 }], hidden: [{ later: 'fire_tally_2', in: 0 }],
      outcome: `The guards look at you, and then at him, and do not move. "They know me," he says. "I buried some of their mothers. It doesn't make warmth, {grace}. It never made any. It only moves it."` },
  ],
});
decision({
  id: 'fire_tally_2', kind: 'chain', title: 'Whoever is coldest', scene: 'hearth', speaker: 'ashwalker', order: 0, urgent: true,
  text: S => {
    const e = firstDraw(S), a = `"It goes looking for whoever is coldest," he says`;
    const end = (thessaly(S) ? ` Behind you Mother Thessaly has got up. "It takes it from me," she says.` : ` Behind you {warden} has got up. "It takes it from us," says {warden}.`) +
      ` "No," he says. "I'm sorry. They would all like it to."`;
    const cloak = ` Your sister had given away her cloak." The red cheeks. The hands.`;
    if (!chose(S, 'red_sleep')) return a + `. "A wall with a hole in it. A cart of blankets short. They call it the red sleep. What did you think it was?"` + end;
    if (e && (e.why === 'thin_harvest' || e.why === 'bless')) return a + `, and takes out the first stone. "Your barley.` + cloak + end;
    if (e && e.why === 'first_council') return a + `, and takes out the first stone. "That gold hour, your first spring. Everybody in their shirts. It was a shepherd on the Lastlight road, and his boy." Red cheeks. Cold hands.` + end;
    if (e) return a + `, and takes out the first stone. "Your first year. You wanted something, and it came. It was a shepherd on the Lastlight road, and his boy." Red cheeks. Cold hands.` + end;
    return a + `. "It was the Jubilee, that week, at Dawnspire. They healed for a day and a night.` + cloak + end;
  },
  options: [
    { id: 'fourteen', label: 'Which one woke her?', hint: S => (chose(S, 'quiet_village') ? 'You already know the name of the place.' : 'You are not sure that you want to know.'),
      req: S => (S.flags.liora_fire ? null : 'You did not use the fire on her.'),
      effects: [{ honor: 3 }], hidden: [{ do: 'reveal' }, { flag: 'asked_marrow' }, { later: 'what_now', in: 0 }],
      outcome: S => `"Not one," he says. He has them tied up separately, in a corner of the cloth. "These are your sister. Fourteen. Skelby. They were at supper."` + (flag(S, 'spoon') ? ` Over your heads somebody is laying the table.` : ``) },
    { id: 'number', label: 'How many people?', hint: 'He will have the exact figure.',
      effects: [{ honor: 3 }], hidden: [{ do: 'reveal' }, { flag: 'asked_number' }, { later: 'what_now', in: 0 }],
      outcome: S => { const n = Math.round(emberSpent(S) * 11.3); return n > 0
        ? `"${n}," he says. He does not have to think. "That's yours. It's not a large number. I had a much larger one. I used to be very well thought of."`
        : chose(S, 'jubilee') === 'send' ? `"For you? None," he says. "I've put the thirty you sent to the Jubilee down to him. You weren't to know." He folds up the cloth, and unfolds it, and looks at it again.`
        : `"For you? None," he says. "Do you know how long it is since I could say that to anybody?" He folds up the cloth, and unfolds it, and looks at it again.`; } },
    { id: 'who', label: 'Who else knows?', hint: 'Somebody must.',
      effects: [], hidden: [{ do: 'reveal' }, { flag: 'sarn_knew' }, { later: 'what_now', in: 0 }],
      outcome: `"Dawnspire, always. The Thane of Hollin. Your father. He was going to tell them all, at the Feast. I was going to come in for it." He turns his hands over. "I had washed."` },
    { id: 'house', label: 'Get out of my house', hint: 'He has never once raised his voice.',
      effects: [{ dread: 5 }], hidden: [{ do: 'reveal' }, { flag: 'sent_him_out' }, { later: 'what_now', in: 0 }],
      outcome: `"Yes," he says. "I said that too." He leaves the cloth on the top step, folded, where you will not trip on it. He goes as far as the stable.` },
  ],
});
decision({
  id: 'what_now', kind: 'chain', title: 'The rake', scene: 'hearth', speaker: 'warden', order: 1, urgent: true,
  text: S => (thessaly(S)
    ? `When he has gone, Thessaly is on the bottom step, looking at her hands. "I sleep two days, after," she says. "You sit up two nights, before," you tell her. She thinks about it. "Then I'm only old," says Thessaly. By the stair is your father's rake. He came down here with it every night. They all thought he was praying.`
    : `When he has gone, {warden} is on the bottom step, looking at the fire. It is high. It has burned so well, ever since you were crowned. By the stair is your father's rake, where it was left. He came down here with it every night for twelve years. They all thought he was praying.`),
  options: [
    { id: 'rake', label: 'Pick up the rake', hint: 'Every night. And never draw on it again.',
      effects: [{ oath: 'cold_crown' }, { honor: 5 }, { keepers: -8 }], hidden: [{ flag: 'rake' }],
      outcome: `You rake the ash over it until there is only a red line. It takes an hour. Your hands fit the worn places. Somewhere in the north tonight somebody wakes with cold feet, and complains, and goes on complaining.` },
    { id: 'careful', label: 'Only at need', hint: 'Carefully. You are not a monster.',
      effects: [{ keepers: -3 }, { loyalty: -6, seat: 'warden' }], hidden: [{ flag: 'careful' }],
      outcome: `"Carefully," says {warden}. "Yes." Neither of you is looking at the other. "He was careful, too. For years. He used to say it just like that."` },
    { id: 'feed', label: 'It is what kingdoms cost', hint: 'Somebody always pays. You can choose who.',
      effects: [{ ember: 4 }, { dread: 6 }, { keepers: 4 }], hidden: [{ flag: 'chose_fire' }, { ash: 10 }, { later: 'her_bag', in: 1 }], agenda: 'sarn',
      outcome: `It comes to your hand, eager, warm as bread. You could put a roof on the world with this. When you turn round to say so, there is nobody else in the room.` },
  ],
});
decision({
  id: 'her_bag', kind: 'chain', title: 'The small bag', scene: 'hall', speaker: 'liora', order: 1, urgent: true,
  when: S => home(S) && !!flag(S, 'chose_fire'),
  text: `Liora's bag is in the hall. It is the small one. "I asked the hermit what was wrong with you," she says. "He can't lie. He's out of practice." She has done her cloak up on the wrong button. "Twelve years I called Father a murderer, and he wasn't. And then I came home, and I got it wrong again."`,
  options: [
    { id: 'stay', label: 'Ask her to stay', hint: 'She will say what it costs.',
      effects: [{ liora: 'rebel' }, { commons: -4 }], hidden: [{ later: 'cold_villages', in: 4 }],
      outcome: `"Put it out, then," says Liora. She gives you a long time to answer. For Liora it is a very long time. You can hear it, under the floor, being comfortable. She picks up the bag.` },
    { id: 'door', label: 'Open the door for her', hint: 'It is raining. She has got no hat.',
      effects: [{ liora: 'rebel' }, { commons: -4 }], hidden: [{ later: 'cold_villages', in: 4 }, { flag: 'opened_door' }],
      outcome: `She hadn't expected that. She goes down the steps two at a time. On the hall table there are five walnuts, in a row. It is your move.` },
    { id: 'lock', label: 'Lock it', hint: 'She would be safe here. You could say that.',
      effects: [{ liora: 'rebel' }, { dread: 5 }, { manpower: -1 }], hidden: [{ later: 'cold_villages', in: 4 }, { flag: 'locked_door' }],
      outcome: `In the morning she has gone, and so has the guard on the door, and so has the one who was guarding him. They have left you their keys, on your plate, in order of size.` },
    { id: 'back', label: 'Take it back', hint: 'Every night, then. And never draw again.',
      effects: [{ oath: 'cold_crown' }, { honor: 3 }, { keepers: -8 }], hidden: [{ unflag: 'chose_fire' }, { flag: 'rake' }, { inc: 'bond' }],
      outcome: `You say it badly, and have to say it again. She puts the bag under her bed, where she can reach it. On Sunday she unpacks one jersey. There is another at the end of the month. By spring you have counted seven.` },
  ],
});
decision({
  id: 'cold_villages', kind: 'chain', title: 'A very stupid hat', scene: 'village', speaker: 'marshal', order: 12, urgent: true, cause: false,
  when: S => !!(S.liora && S.liora.role === 'rebel') && !flag(S, 'liora_back'),
  text: `{marshal} has a report, and would sooner not read it out. Two dozen villages on the north road have put out their shrine-fires, by themselves, with buckets. They burn wood. They sleep six to a bed. They have stopped paying the tithe, and there has been no red sleep there all winter. They have got a captain. She wears a very stupid hat.`,
  options: [
    { id: 'wood', label: 'Send them wood', hint: 'You needn\'t say who it is from.',
      effects: [{ mat: -25 }, { commons: 4 }], hidden: [{ flag: 'sent_wood' }],
      outcome: `It all comes back, stacked, with a bill for the stacking. The bill is in a hand that you know. It is for five walnuts. You pay it. You choose good ones.` },
    { id: 'soldiers', label: 'Send soldiers', hint: 'There is a word for it, and it is rebellion.',
      effects: [{ dread: 5 }, { commons: -6 }, { manpower: -1 }], hidden: [{ flag: 'sent_soldiers' }],
      outcome: `Sixty go. A week later twenty of them come back, and they have all got hats on. The sergeant would like to be punished first and asked afterwards. "She gave us soup," he says.` },
    { id: 'let', label: 'Let them be', hint: 'They aren\'t doing you any harm.',
      effects: [{ lords: -4 }, { commons: 2 }], hidden: [],
      outcome: `{chancellor} enters it in the accounts, under Irregularities. The next month it is four dozen. You have a map with pins in it, and you have begun to put them in yourself, at night, so that nobody else need see.` },
  ],
});
decision({
  id: 'prue_again', kind: 'story', title: 'The first one', scene: 'hearth', speaker: 'petitioner', speakerName: 'Prue, a Keeper', order: 40, patient: 25,
  trigger: S => revealed(S) && !!flag(S, 'prue') && !!chose(S, 'what_now') && S.t > seen(S, 'what_now'),
  text: S => `Prue has found a white hair. She has brought it to show you, folded in paper. For years she has got up in the dark to sit with ` +
    (flag(S, 'prue') === 'home' ? `that little fire at Harrowdale` : thessaly(S) ? `the fire, so that Mother Thessaly need not` : `the fire, as Mother Thessaly used to`) + `, and here it is, the first one. She can't stand still. ` +
    (chose(S, 'it_gets_out') === 'read' ? `She heard you read it out, at the granary. She thinks there must be more to it.` : chose(S, 'it_gets_out') ? `She has read what is on the doors. She thinks somebody made it up.`
      : flag(S, 'told_realm') ? `She heard what you told them, on the steps. She thinks there must be more to it.` : `Nobody has told her.`),
  options: [
    { id: 'tell', label: 'Tell her it wasn\'t her', hint: 'She will ask who it was.',
      effects: [{ honor: 4 }, { keepers: -3 }], hidden: [{ flag: 'prue_knows' }],
      outcome: `She listens all the way through. Then she folds the paper up again, small. "So all those mornings," says Prue, and does not say the rest. At dawn she is on the stair as usual, with a bucket of ash.` },
    { id: 'well', label: 'Say well done', hint: S => (chose(S, 'his_coat') ? 'It was on his list. She will go on getting up.' : 'She will go on getting up.'),
      effects: [{ keepers: 4 }, { honor: -3 }], hidden: [{ flag: 'prue_praised' }],
      outcome: `She goes pink to the ears. After that you pass her on the stair most mornings, while it is still dark. She always asks if you slept.` },
    { id: 'away', label: 'Find her other work', hint: 'She will want to know why.',
      effects: [{ gold: -10 }, { commons: 4 }], hidden: [{ flag: 'prue_books' }],
      outcome: `You give her the almshouse accounts, and a room with a window. She is good at it. She keeps the hair in the front of the book, and asks you, every quarter day, what it was she had done wrong.` },
  ],
});
decision({
  id: 'letter_two', kind: 'story', title: 'The other tomb', scene: 'crypt', speaker: S => (home(S) ? 'liora' : 'none'), order: 5, urgent: true,
  trigger: S => revealed(S) && !!chose(S, 'what_now') && S.t >= seen(S, 'what_now') + 2 && (!herTurn(S) || S.t >= seen(S, 'what_now') + 5),
  text: S => (home(S)
    ? `Liora went down to the crypt to say sorry to him. She has come up again at a run. The slab beside his was loose, and she pushed it. There is nobody in your mother's tomb. There is a shawl, folded, and a letter in his handwriting, and she can't read it to you. She can't see.`
    : `Hob the mason has come up from the crypt with his hat in his hands. The slab beside your father's was loose, and he went to seat it properly. There is nobody in your mother's tomb. There is a shawl, folded, and a letter in your father's hand. Hob has not read it. He wants you to know that.`),
  options: [
    { id: 'read', label: S => (home(S) ? 'Read it to her' : 'Read it here'), hint: S => (home(S) ? 'His handwriting was always terrible.' : 'Hob has turned his back already.'),
      effects: [], hidden: [{ later: 'letter_text', in: 0 }, { inc: 'bond', if: home }],
      outcome: S => (home(S) ? `You sit down on the cold step, close together, the way you did when you were small and in trouble. He has pressed so hard that the pen has gone through in two places. You start, and have to start again.`
        : `Hob goes and stands at the far end of the crypt, to study an arch. He must know it quite well. He built it. Your father has pressed so hard that the pen has gone through in two places.`) },
    { id: 'first', label: S => (home(S) ? 'Read it yourself first' : 'Carry it up unopened'), hint: S => (home(S) ? 'She may not want all of it.' : 'It has waited a long time already.'),
      effects: [], hidden: [{ later: 'letter_text', in: 0 }],
      outcome: S => (home(S) ? `You turn your back to do it. When you turn round again she is holding out her hand. "All of it," says Liora. "Not just the bits you'd like me to have."`
        : `You put it down on his desk, to have both hands for the lamp. There are marks in the wood, where the pen went through. It is the same letter. You could nearly read it from those.`) },
  ],
});
decision({
  id: 'letter_text', kind: 'chain', title: 'In your father\'s hand', scene: 'crypt', speaker: 'none', order: 5, urgent: true, long: true,
  text: `I had known for eight years what it does. I was careful.\nThen there was the barley. If either of you wonders, it was that. I blessed it, and it found her. That is all it was.\nI offered to burn it out. She said, then somebody else gets it. No. It stops with me.\nOn the tenth night the slab was on the floor.\nKeep the lamp lit. She knows the window.`,
  options: [
    { id: 'hall', label: 'Read it in the hall', hint: 'Everyone called him the Cold.',
      effects: [{ commons: 8 }, { honor: 5 }, { keepers: -5 }], hidden: [{ flag: 'father_cleared' }],
      outcome: `You read it as he wrote it, without a voice, to a full hall. In the morning there is firewood stacked against his tomb, good split oak, and nobody saw who brought it.` },
    { id: 'keep', label: 'Keep it in the family', hint: 'It is not a proclamation.',
      effects: [], hidden: [{ flag: 'letter_kept' }, { inc: 'bond' }],
      outcome: S => (home(S) ? `You fold it along his folds. "I told him I hated him," says Liora. "Every time I came home. He used to say, 'Good.' I thought he was being cruel."`
        : `You fold it along his folds, and put it in the cup, and put the cup back on its shelf. You write to Liora, and tear it up, and write again.`) },
    { id: 'lamp', label: S => (flag(S, 'lamp') ? 'Go up to the window' : flag(S, 'lamp_gate') ? 'Bring the lamp back up' : 'Light the lamp'),
      hint: S => (flag(S, 'lamp') ? 'You have paid for that oil for years.' : flag(S, 'lamp_gate') ? 'The carters will complain.' : 'It has been dark for years.'),
      effects: [], hidden: [{ flag: 'lamp_relit', if: unlit }, { flag: 'lamp_known' }, { flag: 'lamp' }, { inc: 'bond' }],
      outcome: S => (flag(S, 'lamp') ? `It is only a lamp. The wick wants trimming. You do it with your fingers, and then you sit down under it until it is light outside, like people waiting for a ferry.`
        : flag(S, 'lamp_gate') ? `You carry it up from the gate yourself, lit, with your hand round it, all those stairs. Then you sit down under it until it is light outside, like people waiting for a ferry.`
          : (flag(S, 'pask_cold') ? `You find Pask's ladder yourself. ` : `Pask is asleep, and very old now. You find the ladder yourself. `) + `It takes three tries to catch. Then you sit down under it until it is light outside, like people waiting for a ferry.`) },
  ],
});
// what the one who killed him kept back. Told in a cell, in a letter, or by the clerk who wrote it down
const LOST = { chancellor: 'Osric', marshal: 'Sir Brannoch', whisperer: 'Ilse' };
const theirs = S => (S.traitor && S.traitor.seat) || 'chancellor';
decision({
  id: 'last_word', kind: 'story', title: 'What he said on the stair', scene: 'council', speaker: 'none', order: 30, patient: 26,
  trigger: S => revealed(S) && !!chose(S, 'letter_text') && S.t > seen(S, 'letter_text') && !!flag(S, 'judged'),
  text: S => {
    const seat = theirs(S), name = LOST[seat], fate = flag(S, 'judged');
    if (fate === 'patron') return `A letter from ${name}, from a long way off. It is mostly about the food. At the end it says that your father said something, on the stair, which was left out of the confession. It had better not go on paper, where ` +
      ({ chancellor: `the bank`, marshal: `the Queen`, whisperer: `Dawnspire` })[seat] + ` would read it before you did. You could send somebody to hear it. "I would quite understand, if not."`;
    if (fate !== 'cell') return `The clerk who takes down last words has brought you the whole drawer. "There was a bit of ${name}'s that I left out of the fair copy, {grace}. What your father said, on the stair. It wasn't evidence." He is holding the one sheet by its edges. "I can't get on with the others," says the clerk.`;
    return `${name} has asked to see you, from the cell, for the first time. ` + ({
      chancellor: `"He said something to me, on the stair, and I never put it in. I will tell you what it was, {grace}. Only I should like a window. It needn't be a large one. I've lost count of the days, and I have never in my life lost count of anything."`,
      marshal: `"Your father said something to me, on the stair, and I never put it in. I'll tell you. Only I'd like to know about my girl, first. Whether she's eating. They'd say, at Drakespire, if it was you that asked."`,
      whisperer: `"He said something to me, on the stair, and I never put it in." She waits. It isn't like her. "Is it raining?" says Ilse. "I know what everybody in this house has had for supper. They don't think to tell me if it's raining."`,
    })[seat];
  },
  options: [
    { id: 'hear', label: S => (flag(S, 'judged') === 'patron' ? 'Send somebody' : flag(S, 'judged') !== 'cell' ? 'Read it' : ({ chancellor: 'A window, then', marshal: 'Ask after his girl', whisperer: 'It is raining, you say' })[theirs(S)]), hint: 'Then you would have to know what it was.',
      effects: [], hidden: [{ flag: 'all_but_one' }],
      outcome: S => {
        const seat = theirs(S), fate = flag(S, 'judged');
        if (fate === 'patron') return `You send a groom, who can't read. He has got it by heart, and shuts his eyes to say it. "Your father was sorry, for every time he ever used it. All but one, he said. And he looked up, at your room."`;
        if (fate !== 'cell') return `"He told me he was sorry, for every time he had ever used it. All but one, he said. And he looked up, toward the child's room." The clerk has put a small question in the margin, in pencil. "Which one?"`;
        return ({
          chancellor: `They knock out some bricks. He watches a day go across the floor before he says it. "He was sorry, for every time he'd used it. All but one. And he looked up, toward your room. I have tried and tried to make that balance."`,
          marshal: `She is eating. She has taken up the fiddle, and is bad at it. He asks you to say that part again. "He was sorry, for every time he'd used it. All but one. And he looked up, toward your room. I nearly went home."`,
          whisperer: `You prop the far door open, so that she can hear it. "He was sorry, for every time he'd used it. All but one. And he looked up, toward your room. There was a page about it. I burned that one first."`,
        })[seat];
      } },
    { id: 'peace', label: S => (flag(S, 'judged') === 'patron' ? 'Write back yourself' : flag(S, 'judged') !== 'cell' ? 'Put up a stone' : 'Leave the door open'), hint: 'Forgive it. Some will call it weakness.',
      effects: [{ honor: 4 }, { lords: -4 }], hidden: [{ flag: 'all_but_one' }, { flag: 'let_it_end' }],
      outcome: S => ({
        cell: `You don't ask for it. You leave the cell door open behind you. You are half way down the passage when it comes after you, loudly, all in one breath. "He was sorry for all of them but one! He looked up at your room!"`,
        patron: `It goes to two pages. What you send is two words long. By return comes one line, with nothing in it about the food. "He was sorry for every time but one. He looked up, when he said it, at your room."`,
      }[flag(S, 'judged')] || `There is a stone now, where there was not one, with a name on it. The clerk brings the page round that evening, folded small. "He was sorry, for every time but one. He looked up, when he said it, at the child's room."`) },
    { id: 'burn', label: 'I have heard enough', hint: 'You could go your whole life without knowing.',
      effects: [{ dread: 3 }, { lords: 3 }], hidden: [{ flag: 'never_heard' }],
      outcome: `It isn't brought up again. For weeks afterwards you catch yourself on the Hearth stair, at the place, standing still, as if he might say it to you.` },
  ],
});

// ---------------------------------------------------------------------------------- Act III
decision({
  id: 'act_three', alone: true, kind: 'story', title: 'The second beacon', scene: 'snow', speaker: 'marshal', order: 0, urgent: true, first: true, act: [2, 3], long: true,
  trigger: S => S.t >= 28,
  text: S => {
    const L = S.prov.lastlight && S.prov.lastlight.owner;
    return (L === 'grey' ? `The second beacon is burning at Lastlight. No one alive has seen the second beacon. There has been no one alive at Lastlight since the mist came down on it.`
      : L === 'player' ? `Lastlight has lit the second beacon. No one alive has seen the second beacon.`
        : `Lastlight has lit the second beacon. No one alive has seen the second beacon. It isn't your flag up there any more, and they have lit it for you all the same.`) +
      ` It is spring in the almanac, and it hasn't thawed. {marshal} has run up the stair, and has to stand there a moment. "They've always walked north, {grace}. Through a wall, or a town, or us. My father's time, and mine. North, and they don't come back." "And now?" "They've turned round."`;
  },
  options: [
    { id: 'count', label: 'Count them', hint: 'You may not want the number.',
      effects: [{ do: 'ready', k: 'walls', n: 5 }], hidden: [{ do: 'begin_act', n: 3 }, { flag: 'host_counted' }],
      outcome: `The scouts take a week. "It isn't a host," says the youngest. "There's no banners. There's a man with a hod of bricks. There's a whole wedding." {chancellor} writes down the number and looks at it. "Creditors," says {chancellor}, to nobody.` },
    { id: 'bells', label: 'Ring every bell', hint: 'You cannot unring them.',
      effects: [{ manpower: 4 }, { commons: 4 }, { unrest: 6, p: 'all' }], hidden: [{ do: 'begin_act', n: 3 }],
      advocate: 'marshal', advice: { marshal: 'Let them be frightened now, while there\'s time to be useful.' },
      outcome: `It takes an hour for the last valley to answer. By noon the road is full of people going both ways, and most of the ones coming toward you are carrying something sharp.` },
    { id: 'raid', label: 'Call it a border raid', hint: 'The south will not send help for a raid.',
      effects: [{ gold: 90, scale: true }, { lords: 4 }, { honor: -7 }], hidden: [{ do: 'begin_act', n: 3 }, { flag: 'south_lied_to' }],
      advocate: 'chancellor', advice: { chancellor: 'Frightened people do not pay their bills.' },
      outcome: `The markets stay open. Letters come back from every house in the south, wishing you good hunting. You put them in a drawer.` },
  ],
});
decision({
  id: 'the_name', kind: 'story', title: 'Someone at the edge', scene: 'snow', speaker: 'ashwalker', order: 2, urgent: true, long: true,
  trigger: S => (S.flags.act || 1) >= 3 && !!chose(S, 'letter_text') && S.t >= 29,
  text: S => {
    const a = `"I had a kingdom," he says. "I healed every child they brought me. I was very much loved." He is mending a halter that isn't broken. "I ought to have told you this when you opened that tomb. One walks at the edge of them, alone. Bare feet. A nightgown. Your sister's hair. `;
    if (flag(S, 'lamp_out')) return a + `Every winter she came to the last hill and looked at something. Then there were years when she stood there all night."`;
    if (flag(S, 'lamp_gate')) return a + `Every winter she comes to the last hill, to look for a light. One year it had moved. She was a while finding it."`;
    return a + `Every winter she comes to the last hill and looks at a light."`;
  },
  options: [
    { id: 'what', label: 'What would you do?', hint: 'He has had a long time to think.',
      effects: [{ honor: 3 }, { do: 'ready', k: 'folk', n: 4 }],
      outcome: `"Nobody ever asked whether they minded," he says. "Not one of us, in three hundred years. We'd have been so ashamed. I think some of them would have said yes, you know. If it had been a little. If we'd asked."` },
    { id: 'stand', label: 'Stand with us', hint: 'They are his people, out there.',
      effects: [{ unit: 'rangers', n: 1, xp: 3 }], hidden: [{ flag: 'halvard_stands' }],
      outcome: `He puts down the halter. "I have been behind them for a very long time," he says. "I should think I could manage a day in front." He asks if there is a coat.` },
    { id: 'why', label: 'What does she want?', hint: 'He has buried a great many of them.',
      effects: [{ keepers: -2 }], hidden: [{ flag: 'asked_what_she_wants' }],
      outcome: `"Most of them were in the middle of something," he says. "The man with the bricks wants to finish his wall. I don't know what she was doing. I only know that she hasn't done it yet."` },
  ],
});
decision({
  id: 'bread_and_honey', kind: 'story', title: 'Bread and honey', scene: 'kitchen', speaker: S => (thessaly(S) ? 'warden' : 'petitioner'), speakerName: S => (thessaly(S) ? 'Mother Thessaly' : 'Cook'), order: 1, urgent: true,
  trigger: S => (S.flags.act || 1) >= 3 && !!chose(S, 'the_name') && S.t > seen(S, 'the_name'),
  text: S => (thessaly(S)
    ? `Thessaly has brought your supper up herself and will not put it down. "It was never my hair," she says. "You were nine. The river had frozen as far as the mill. You sat up at dawn and wanted bread and honey, and I went down to the kitchen for it, dancing." She has to stop. "Your mother had given somebody her cloak."`
    : `Cook has brought up your supper, and a strip of paper that was wound round Mother Thessaly's keys.\nIt was never my hair. You were nine. The river had frozen as far as the mill. You sat up at dawn and wanted bread and honey, and I went down to the kitchen for it, dancing. Your mother had given somebody her cloak.`),
  options: [
    { id: 'why', label: 'He said it was barley', hint: 'Why would he lie, in a tomb?',
      effects: [], hidden: [{ flag: 'knows_price' }, { flag: 'knows_why' }, { later: 'what_it_meant', in: 0 }],
      outcome: S => (thessaly(S) ? `"She had him by the sleeve, the last night. She said, don't you ever tell them. They'll think they have to be worth it." Thessaly wipes the plate, which is clean. "I was there. I thought she meant the crown."`
        : `"She had him by the sleeve, the last night," says Cook. "I'd brought the broth up. She said, don't you ever tell them. They'll think they have to be worth it." Cook wipes the plate, which is clean. "I thought she meant the crown."`) },
    { id: 'liora', label: 'Tell Liora', hint: 'She has been angry for twenty years.', req: S => (home(S) ? null : 'She is not here.'),
      effects: [], hidden: [{ flag: 'knows_price' }, { flag: 'liora_knows' }, { inc: 'bond' }, { later: 'what_it_meant', in: 0 }],
      outcome: `She doesn't say anything for longer than you have ever known her not to. "Good," says Liora. "I'd have hated it to be for barley." Then she comes round the table and gets hold of you, and does not let go.` },
    { id: 'eat', label: 'Say nothing. Eat it.', hint: 'It is bread and honey.',
      effects: [], hidden: [{ flag: 'knows_price' }, { later: 'what_it_meant', in: 0 }],
      outcome: `She has cut the crusts off. You had always known that it was the same winter. You had thought of it as bad luck. You eat all of it, slowly, while you are watched.` },
  ],
});
decision({
  id: 'what_it_meant', kind: 'chain', title: 'Not to be discussed', scene: 'window', speaker: S => (thessaly(S) ? 'warden' : 'petitioner'), speakerName: S => (thessaly(S) ? 'Mother Thessaly' : 'Cook'), order: 1, urgent: true,
  text: S => `"She'd taken a cart of blankets up to Lastlight, and got snowed in," says ` + (thessaly(S) ? `Thessaly` : `Cook`) + `. "So we put a lamp in the north window every night, to tell her you were still breathing. She'd walk out to the last hill to look for it. That's where she was standing, when you sat up. He never stopped telling her."` +
    (flag(S, 'lamp_back') ? ` You did put it back.` : flag(S, 'lamp_relit') ? ` You lit it again because he asked.` : flag(S, 'lamp_out') ? ` You put it out, your first winter.` : flag(S, 'lamp_gate') ? ` You had it moved, your first winter.` : ``),
  options: [
    { id: 'light', label: S => (flag(S, 'lamp') ? 'Turn it up' : 'Light it. Now.'), hint: 'She is out there, with all the others.',
      effects: [], hidden: [{ flag: 'lamp_relit', if: unlit }, { flag: 'lamp' }, { flag: 'lamp_known' }],
      outcome: S => (flag(S, 'lamp') ? `You fill it yourself, and turn it up as high as it will go. Then you go and stand in front of it, so that anybody looking would see that there was somebody there.`
        : `The wick is dry, and you burn your fingers. You turn it up as high as it will go, and stand in front of it, so that anybody looking would see somebody there. Your sleeve begins to scorch. You leave it where it is.`) },
    { id: 'hill', label: 'Ride to the last hill', hint: 'Past the pickets. They will not like it.',
      effects: [{ lords: -3 }], hidden: [{ flag: 'stood_on_hill' }],
      outcome: S => `At the top there is a place where the grass has never grown back, about the size of two feet. You stand in it. From there you can see all of Cinderfell, and the keep, and ` +
        (flag(S, 'lamp') ? `one lit window.` : `the windows. You can't tell which one it is.`) },
    { id: 'sister', label: 'Go and find your sister', hint: 'You need not say all of it.', req: S => (home(S) ? null : 'She is not here.'),
      effects: [], hidden: [{ inc: 'bond' }, { flag: 'liora_knows' }],
      outcome: `She looks at your face, and puts down what she is doing, and comes. The two of you stand at the north window with your shoulders touching, looking out. It is too dark to see the hill.` },
  ],
});
decision({
  id: 'the_wall', kind: 'story', title: 'Once along the wall', scene: 'wall', speaker: 'marshal', order: 0, urgent: true, fired: 'engine', long: true,
  text: S => {
    const l = wallLines(S, 3);
    return `The last evening. You walk the wall once, end to end, with {marshal} a step behind.\n` + (l.length ? l.join('\n') : `You do not know their names. They know yours. They move up to let you pass, and look at your hands.`);
  },
  options: [
    { id: 'speak', label: 'Stop and talk', hint: 'You will not get round before dark.',
      effects: [{ do: 'ready', k: 'folk', n: 8 }], outcome: `You are no good at it. Who is? You ask a boy whether he has eaten and he offers you half. By the time you reach the gate it is dark, and they are arguing about who you talked to longest.` },
    { id: 'silence', label: 'Walk it without a word', hint: 'They will read your face.',
      effects: [{ do: 'ready', k: 'walls', n: 8 }], outcome: `You look at the joints and the braziers and the stacked stone, and move one bucket a few inches to the left. The word goes along ahead of you that it is all in order.` },
    { id: 'post', label: 'Take a post among them', hint: 'You could be hurt. That is the point.',
      effects: [{ do: 'ready', k: 'host', n: 8 }], hidden: [{ flag: 'took_post' }], outcome: `They give you the draughty corner, to see what you do. You stay in it. Around midnight a potato comes along the wall to you, hand to hand, hot, in a sock.` },
  ],
});
decision({
  id: 'last_fire', kind: 'story', title: 'All but one', scene: 'window', speaker: 'none', order: 0, urgent: true, fired: 'engine', long: true,
  text: S => {
    const where = S.flags.lamp ? `She is out in the snow under the north window, looking up at the lamp.`
      : S.flags.lamp_gate ? `She has stopped at the gate, under the lamp, and has not come in.`
        : `She is out in the snow under the north window, looking up at nothing.`;
    const day = (S.grey && S.grey.day) || {}, held = !flag(S, 'walls_fell') && day.result === 'won', down = !held || (day.lines && day.lines[1] > 0);
    const how = !held ? `The gate is down. `
      : down ? `The gate is down. They stopped in the yard. In the end Cook opened the door. `
        : `They had stopped in front of the wall. In the end Cook opened the gate. `;
    // one thing that you did, and who has come back about it
    const old = flag(S, 'pask_cold') && lit(S);
    const back = old ? `` : flag(S, 'one_shoe') ? ` By the hall door is a woman with one shoe on.`
      : flag(S, 'wick') === 'lost' ? (flag(S, 'buckle_gone') ? ` The kitchen boy is there, and Buckle, holding his coat.` : ` The kitchen boy is by the kitchen door, in his nightshirt.`)
        : flag(S, 'hal') ? (down ? ` Hal is lying where the gate was, so that nobody can put it back.` : ` Hal is lying across the gate, so that nobody can shut it.`) : ``;
    const more = { wall: chose(S, 'the_stair') === 'wall' ? `, where your wall was` : ``, back, load: ` They have put down what they were carrying.` };
    const say = () => how + `They are in the yard, the hall, and all down the Hearth stair` + more.wall + `, and they are not fighting.` + more.load + more.back + ` They are looking past you, at the fire. All but one. ` + where +
      (old ? ` An old man is up a ladder, seeing to it.` : ``) + (flag(S, 'left_shoes') ? ` She has her shoes in her hand, to save them.` : ``) +
      (home(S) ? ` Beside you Liora says a word she has not said since she was seven.` : ` You say a word you have not said since you were a child.`);
    for (const k of ['wall', 'back', 'load']) if (say().split(' ').length > 95) more[k] = ``;      // a reign that did everything has too much to tell here
    return say();
  },
  options: [
    { id: 'go', label: 'Go out to her', hint: 'She will not know you.',
      effects: [], hidden: [{ flag: 'stood_with_her' }, { later: 'last_choice', in: 0 }],
      outcome: S => (S.flags.lamp || S.flags.lamp_gate ? `You stand next to her. She smells of snow. She doesn't look round. But after a while, without taking her eyes off the lamp, she moves over a little, the way people do on a bench, to make room.`
        : `You stand next to her. She doesn't look round. She is watching the dark window the way you would watch a door you had been told to wait by. "I'm here," you say. "It's me." She goes on looking.`) },
    { id: 'send', label: S => (home(S) ? 'Let Liora go' : 'Stay with the fire'), hint: S => (home(S) ? 'One of you has to stay with the fire.' : 'There are a thousand people in your hall.'),
      effects: [], hidden: [{ inc: 'bond' }, { flag: 'hat_given', if: home }, { later: 'last_choice', in: 0 }],
      outcome: S => (home(S) ? `She goes across the yard between them, saying excuse me. You see her stop a step short. She doesn't know what to do with her hands. In the end she takes the hat off, and puts it on your mother, and does up the flaps.`
        : `They make way for you, the whole width of the hall. A child without any shoes is standing nearest the fire. She isn't looking at it, now that you are close. She is looking at your hands.`) },
  ],
});
decision({
  id: 'last_choice', kind: 'chain', title: 'You know how it works', scene: 'hearth', speaker: 'none', order: 0, urgent: true,
  text: `The crown is hot. The fire has never been so high. It will do one more thing for you tonight, anything you like, and when it has done it, it will go looking for whoever is coldest. They are all watching your hands.`,
  options: [
    { id: 'candles', label: 'Ask them to share it', hint: 'A little cold in every house, for ever. They could say no.', req: S => shut(S),
      effects: [], hidden: [{ later: 'they_answer', in: 0 }], outcome: `You send the riders out with one question. It is a very short question. You stand in the hall among the cold people, and wait to see who answers.` },
    { id: 'give', label: 'Warm them, every one', hint: S => (flag(S, 'burned_page') ? 'And be the coldest. Ansel knew it by heart.' : flag(S, 'ansel_went') ? 'And be the coldest. Ansel showed you how.' : 'And see to it that you are the coldest.'),
      effects: [], hidden: [{ later: 'who_burns', in: 0 }], outcome: `You ask it. It has never been asked for so much. It draws itself up, and the whole hall goes gold, and it turns toward the door like a hound. You have a little time. You go out ahead of it.` },
    { id: 'out', label: 'Put it out', hint: S => (!flag(S, 'knows_price') ? 'What it mended will come undone.' : flag(S, 'liora_fire') && home(S) ? 'What it mended will come undone. Liora. And you.' : 'What it mended will come undone. It once mended you.'),
      effects: [], hidden: [{ end: 'quenched' }], outcome: `"Buckets," you say. Nobody asks what for. They have been waiting for someone to say it for three hundred years, and they had thought it would be a longer word.` },
    { id: 'feed', label: 'Feed it', hint: 'All of them. It would be over by midnight.', req: S => (feedable(S) ? null : 'It turns away from your hand. You never taught it to come.'),
      effects: [], hidden: [{ end: 'tyrant' }], agenda: null, outcome: `It has been waiting for this. It leans toward you like a dog that knows its name.` },
  ],
});
// what came back with the riders: at most three who said yes, and the one who didn't
const YES = {
  varkald: S => (flag(S, 'ulric_dead') || flag(S, 'ulric_jailed') ? `Runa Varkald said yes. "Cold?" she said. "We live in Irontor."` : `The Baron said yes before the rider had finished, and then asked him what it was.`),
  dravane: () => `Queen Seraphine had worked it out before he was off his horse. "One more blanket each," she said. "Is that all it ever was?"`,
  hollin: () => `The Thane said that they had been cold in Hollin for three hundred years. He hadn't known that you could ask people to join in.`,
  lanternford: () => `Lanternford has voted. It was twenty to nothing. They counted again, because that has never happened.`,
  stonekin: () => `The Stonekin sent a slate, with one word cut in it. It says "Yes."`,
  fens: () => `Nobody had ever asked Cutter Maud for a thing before. They had only sent warrants. "How much d'you want?" she said.`,
  merrow: () => `"At what rate?" said Lady Ysolde. There isn't one. She had to sit down. "Then yes," she said.`,
  sarn: S => (flag(S, 'malachar_held') || flag(S, 'malachar') === 'stays' ? `In Dawnspire there was nobody left to tell them what to say. They stood about in the square, and then they put up their hands.`
    : `The Luminary read it out to the whole square himself. He had never asked them, he said. He'd thought that they would say no.`),
};
const NO = {
  varkald: `Irontor says no, and has barred the pass, and is burning everything it has.`,
  dravane: `Drakespire says no. The rider thought that the Queen was crying, but it was snowing, and he wouldn't swear to it.`,
  hollin: `Nothing came back from the wood. The rider had seen a light in there, and then it was put out.`,
  lanternford: `Lanternford has voted, and it was no, by one. The one has set out on foot, to say that he's sorry.`,
  stonekin: `The Stonekin sent the slate back, clean.`, fens: `The Fens kept the rider's horse, and said that they would think about it.`,
  merrow: `Merrow says no. There is a covering letter. It is well put.`, sarn: `Dawnspire says no. They have locked the doors, and they are building theirs up.`,
};
decision({
  id: 'they_answer', kind: 'chain', title: 'One question', scene: 'dawn', speaker: 'none', order: 0, urgent: true, long: true, cause: false,
  text: S => {
    const no = refuser(S), l = willing(S).slice(0, 3).map(h => YES[h](S)), all = () => [`The first rider is back before the candle has burned an inch.`].concat(l, no ? [NO[no]] : []).join('\n');
    while (l.length > 2 && all().split(/\s+/).length > 92) l.pop();
    return all();
  },
  options: [
    { id: 'ask', label: S => (refuser(S) ? 'Only those who said yes' : 'Light them, then'), hint: S => (refuser(S) ? 'It will be a little colder, for them.' : 'One from the other, until everybody has one.'),
      effects: [], hidden: [{ end: 'candles' }],
      outcome: `You light one candle at it, and give that to the nearest person, who lights the next. When it has gone all the way round, everybody in the hall can see their own breath. You wait for the rest of it. There isn't any.` },
    { id: 'take', label: S => (refuser(S) ? 'Take it from them all' : 'Take the first yourself'), hint: S => (refuser(S) ? 'The others need never know. It would be so easy.' : 'You have had more out of it than anyone.'),
      effects: [], hidden: [{ flag: 'candles_taken', if: S => !!refuser(S) }, { end: 'candles' }],
      outcome: S => (refuser(S) ? `You don't send the rider back to tell them. It goes out from the hall, and a long way off, in the houses that said no, people turn over and pull the covers up. They think that it's the weather.`
        : `You had thought that you would feel it more. It is about as cold as getting out of bed. You have been warm for twelve years, and that was the whole of the bill. You have to sit down on the step.`) },
  ],
});
decision({
  id: 'who_burns', kind: 'chain', title: 'Out goes you', scene: 'window', speaker: S => (home(S) && bond(S) >= 3 ? 'liora' : 'none'), order: 0, urgent: true,
  setup: () => ({}),
  text: S => (home(S) && bond(S) >= 3
    ? `Liora has got there first. She is ` + (atGate(S) ? `at the gate` : `under the north window`) + ` in her stockings. She has given somebody her cloak. ` +
      (flag(S, 'liora_knows') ? `"You've had yours," she says, through her teeth. "Mother paid for you. It's my go. ` + hat(S)
        : flag(S, 'owes_nut') ? `"I owe you one," she says, through her teeth. "I said so. I've been keeping it. ` + hat(S)
          : `"Last nut pays," she says, through her teeth. "I've counted. It needs one of us, and it doesn't say which. ` + hat(S))
    : `You give your hat to a man with a hod of bricks. You sit down in the snow to pull your boots off, and it seems a pity not to give them to somebody too. ` + (chose(S, 'his_coat') === 'wear' ? `You put your father's coat round her shoulders. She turns her face into the collar. ` : `You put your cloak round her shoulders and do up the pin. `) + `You used to skip to this. You had never wondered what it was about.`),
  options: [
    { id: 'go', label: S => (home(S) && bond(S) >= 3 ? 'Put your cloak on her' : 'Sit with her'), effects: [], hidden: [{ end: 'kindling' }],
      outcome: S => (home(S) && bond(S) >= 3
        ? `She fights you for it. You do up the pin under her chin. She is strong for her size, but her hands are too cold to undo it. You take your boots off. Then you feel it come round the house, looking. "Here," you say.`
        : `It is very cold, and then it is colder, and then you feel it come round the corner of the house, looking. It has never once found anybody who was waiting for it. "Here," you say.`) },
    { id: 'let', label: S => (flag(S, 'hat_given') ? 'Go inside' : 'Put your hat on'), req: S => (home(S) && bond(S) >= 3 ? null : 'You have given it away.'),
      effects: [], hidden: [{ flag: 'liora_burned' }, { liora: 'dead' }, { end: 'kindling' }],
      outcome: `She looks surprised. Then she nods, as if you had finally learned to count. You stand in the doorway. You feel it go past you in the dark, close, the way a big dog goes past. It doesn't stop.` },
  ],
});

// what stands between a ruler and the best ending, as a sentence about what they did, or null
function shut(S) {
  const f = S.flags, houses = S.houses || {};
  const friends = Object.keys(houses).filter(h => houses[h].alive !== false && (houses[h].status === 'ally' || houses[h].status === 'vassal')).length;
  const broken = (S.oaths || []).filter(o => o.status === 'broken').length;
  if (!f.told_realm && !f.crowns_told) return 'They would have to know what it is. You never told them.';
  if (!knowsCompany(S)) return 'There was a way to warm even one of them. You never learned it.';
  if (friends < 3) return 'You would need three houses to say yes. You have ' + ['no friends left', 'one friend', 'two friends'][friends] + '.';
  if (broken > 1) return 'It would rest on your word, and you have broken it ' + (['', '', 'twice', 'three times'][broken] || 'too often') + '.';
  if (S.honor < 55) return 'It would rest on your word, and nobody trusts that any more.';
  if ((S.ashOwn || 0) > 60) return 'There is too much of it. You fed it for too long.';
  return null;
}
function feedable(S) {
  return !!(S.flags.chose_fire || S.flags.sarn_path || (S.ashOwn || 0) > 60 || (S.prov && S.prov.solmere && S.prov.solmere.owner === 'player'));
}
