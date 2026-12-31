// The cards that the rules raise when a reign goes wrong: the estates at the end of their patience, the streets, the bank, the
// neighbours. Invented names begin with S. A card that can come again has several faces, chosen by cause and by how often it has
// been here; the face is settled when the card arrives (ctx.v). After the lines of dashes: Liora's cart, and three second winds.
import { decision, wall } from '../events.js';
import { sizeFactor } from '../ledger.js';
import { chose, emberSpent, flag, home, hostIn, lastDraw, owns, revealed, seen, winter, who, status } from '../data/storylib.js';

// ---------------------------------------------------------------------------------------- faces
// Before the last two seasons everything here goes quiet. The estates speak while the old season is still being put away.
const late = S => hostIn(S) <= 2;
const sworn = (S, id, how) => (S.oaths || []).some(o => o.id === id && o.status === (how || 'open'));
const how = (S, p) => (S.prov && S.prov[p] && S.prov[p].how) || 'core';
const few = S => Object.keys(S.prov || {}).filter(p => owns(S, p)).length <= 2;
const rich = (S, n) => S.res.gold >= n * sizeFactor(S) + 5;
const again = (S, k) => Number(flag(S, k)) || 0;
// list: [[key, when, face]]. The faces that are true take turns.
function turn(S, c, count, list) {
  const yes = list.filter(x => !x[1] || x[1](S, c));
  return yes.length ? yes[again(S, count) % yes.length][0] : list[list.length - 1][0];
}
// face: { title, text, by, name, a: { [option id]: { label, hint, outcome, line, effects, hidden } } }
// The options of the card itself carry what is the same on every face.
function faced(def, count, list) {
  const F = {}, at = c => (c && F[c.v] ? c.v : list[0][0]);
  for (const x of list) F[x[0]] = x[2];
  const say = (x, S, c) => (typeof x === 'function' ? x(S, c) : x);
  const only = (k, l) => (l || []).map(e => Object.assign({}, e, { if: (S, c) => at(c) === k && (!e.if || e.if(S, c)) }));
  const all = (id, key) => list.reduce((l, x) => l.concat(only(x[0], x[2].a[id][key])), []);
  const part = (id, key) => (S, c) => say(F[at(c)].a[id][key], S, c) || '';
  const d = Object.assign({
    setup: (S, c) => (late(S) ? null : { v: turn(S, c, count, list) }),
    title: (S, c) => say(F[at(c)].title, S, c), text: (S, c) => say(F[at(c)].text, S, c),
    speaker: (S, c) => F[at(c)].by || 'none', speakerName: (S, c) => F[at(c)].name || '',
  }, def);
  if (!list.some(x => x[2].name)) delete d.speakerName;
  d.options = def.options.map(o => {
    const out = Object.assign({}, o, { label: part(o.id, 'label'), hint: part(o.id, 'hint'), outcome: part(o.id, 'outcome') });
    out.effects = (o.effects || []).concat(all(o.id, 'effects'));
    out.hidden = [{ inc: count }].concat(o.hidden || [], all(o.id, 'hidden'));
    if (list.some(x => x[2].a[o.id].line)) out.advice = Object.assign({ [o.advocate || o.voice]: part(o.id, 'line') }, o.advice);
    delete out.voice;
    return out;
  });
  return decision(d);
}

// ---------------------------------------------------------------------------------------- the commons, brewing
const broken = S => ['vow_shield', 'cold_crown', 'veterans_land'].some(id => sworn(S, id, 'broken')) || S.honor < 32;
faced({
  id: 'commons_brew', kind: 'crisis', fired: 'engine', once: false, cooldown: 4, scene: 'village',
  options: [{ id: 'give', advocate: 'warden' }, { id: 'mend', advocate: 'whisperer' }, { id: 'hard', advocate: 'marshal' }],
}, 'commons_brews', [
  ['hunger', S => S.hungry > 0 || S.res.grain < 12 || (S.laws && S.laws.rations === 2), {
    title: 'Breathing in', by: 'petitioner', name: 'Saul, the rat-catcher',
    text: `Saul the rat-catcher has come to hand in his licence. There isn't a rat left in Tallow Row, he says, or a cat. Behind him, all along your kitchen wall, stand about three hundred people. They came when Cook lit the ovens. They aren't shouting. They aren't asking for anything. They are breathing in.`,
    a: {
      give: { label: 'Open the kitchen door', hint: 'Today. Then there is tomorrow.', line: 'Feed them now. It\'s cheaper than feeding them angry.', effects: [{ grain: -20, scale: true }, { commons: 11 }],
        outcome: `Cook does it herself, with the bread knife, and it's one each. The last man gets the heel. He breaks it, and holds the bigger piece out to her. "You've not had any," he says. She has to be left alone for an hour.` },
      mend: { label: 'Eat what they eat', hint: 'You, the council, and every lord who dines here.', line: 'They know what was on your plate last night. They can say it like a poem.', effects: [{ commons: 10 }, { lords: -7 }],
        outcome: `Lord Denholm lifts the silver lid off a spoonful of barley, and asks what it goes with. By Friday he is seen in the yard, trying to get a turnip for his ring. The man with the turnip says he'll think about it.` },
      hard: { label: 'Clear the wall', hint: 'They haven\'t done anything. Yet.', line: 'Three hundred at a wall is a queue. Tomorrow it won\'t be.', effects: [{ dread: 6 }, { unrest: -10, p: 'seat' }],
        outcome: `They don't run. They can't. Next morning the wall is bare, and Cook burns the whole batch. In thirty years she has never burned a loaf. The smell of it goes right across the town.` },
    } }],
  ['tax', S => !!S.laws && S.laws.tax >= 2 && !(S.hungry > 0), {
    title: 'Eight hundred and six eggs', by: 'marshal',
    text: `Sukey Strand has worked out what you've had off her this year, in eggs, and she is outside the treasury, throwing them. "That's the roof," she shouts. "That's my mother's burying. That's Tuesday." She has a good arm. {marshal} isn't worried about the eggs. The guards were sent out to stop her, and they are holding the basket.`,
    a: {
      give: { label: 'Give them back the quarter', hint: 'In coin, door to door. They will count it.', line: 'You can\'t arrest arithmetic.', effects: [{ gold: -55, scale: true }, { commons: 12 }],
        outcome: `It goes back in the same bags it came in. Sukey Strand counts hers twice, on the step. Then she goes in, and comes out, and gives the clerk an egg. You were one over.` },
      mend: { label: 'Tax the halls instead', hint: 'Hounds, carriages, wine. They will take it personally.', line: 'Ask who hasn\'t thrown anything. It\'s the ones who haven\'t paid.', effects: [{ gold: 20, scale: true }, { commons: 9 }, { lords: -10 }],
        outcome: `A clerk goes from hall to hall, counting hounds. Lord Garrick has had his best carriage bricked up behind a false wall, so that it shouldn't be found. They'd forgotten about the coachman.` },
      hard: { label: 'Arrest her', hint: 'One of the guards has to put a hand on her.', line: 'It\'s one woman. If it\'s one woman tonight, it is only one.', effects: [{ dread: 6 }, { gold: 20, scale: true }],
        outcome: `The first guard says that she's his aunt. So does the second. You have to send out of town for two who aren't related. She goes quietly. The basket stays on the steps, and each morning there is one more egg in it.` },
    } }],
  ['fear', S => S.dread >= 40, {
    title: 'And a just one', by: 'whisperer',
    text: `{whisperer} has stood outside doors in Tallow Row every night this week. It is the same in all of them. A man's voice says, loudly, that the {ruler} is a good {ruler}, and a just one. The family says yes. Then they stop talking, and you can hear what they are doing under the table. It's a whetstone.`,
    a: {
      give: { label: 'Open the cells', hint: 'Some of them did do it.', line: 'Half of them are in there for a joke. It wasn\'t even about you.', effects: [{ commons: 10 }, { dread: -8 }, { unrest: 6, p: 'seat' }, { lords: -4 }],
        outcome: `Two hundred people come up into the yard with their hands over their eyes. That evening, in Tallow Row, a man says loudly that the {ruler} is a good {ruler}. He stops, and listens. "Well," he says. "Better than on Tuesday."` },
      mend: { label: 'Go down and knock', hint: 'At supper time, by yourself.', line: 'I\'ve listened at those doors for a month. Nobody\'s ever tried knocking.', effects: [{ commons: 9 }, { dread: -5 }, { lords: -6 }],
        outcome: `You knock. "The {ruler} is a good {ruler}," says a voice at once. "It's me," you say. There's a long scraping, like something heavy being pushed under a bed. Then they let you in, and give you the chair that has a back.` },
      hard: { label: 'Collect the whetstones', hint: 'House by house. The knives, too.', line: 'You can\'t cut a throat with an opinion.', effects: [{ dread: 7 }, { unrest: -10, p: 'seat' }],
        outcome: `They fill three carts. For a month the whole of Tallow Row tears its bread. Then the smith reports that his grindstone has gone, the great one, that weighs as much as a horse. Nobody saw it go.` },
    } }],
  ['promise', broken, {
    title: 'He can read it now', by: 'petitioner', name: 'Samson Strake, a drayman',
    text: `Samson Strake has learned to read, at fifty. He only had the one page to learn on. It is what you swore, the day you were crowned, and it was nailed to the granary. He has brought it with him, and half the town. He puts his finger under each word, and says it. "Have I got any of it wrong?" says Samson.`,
    a: {
      give: { label: 'No. I broke it', hint: 'They came to hear if you would say so.', line: 'He knows the answer. He wants to see if you do.', effects: [{ honor: 5 }, { commons: 9 }, { lords: -6 }], hidden: [{ flag: 'met_samson' }],
        outcome: `He hadn't got as far as that word. He asks how it goes. Then he kneels down, and writes it across the bottom of the page, with his tongue between his teeth, and turns it round for you to check the spelling.` },
      mend: { label: 'Pay them what it\'s worth', hint: 'To each of them. It will have to be worked out.', line: 'I can find out what they think it was worth. You won\'t enjoy it.', effects: [{ gold: -60, scale: true }, { commons: 11 }], hidden: [{ flag: 'met_samson' }],
        outcome: `{chancellor} does the sum. The word of a {ruler}, shared out among so many, comes to about the price of a pie. So it is done in pies. They eat them in the square, standing up, without a word, down to the crust.` },
      hard: { label: 'Take the page off him', hint: 'He is only one man with a piece of paper.', line: 'It\'s crown paper, on a crown granary. He pulled it off the nail.', effects: [{ dread: 6 }, { lords: 4 }],
        outcome: `He lets go of it at once. You're half way up the stairs when he starts again, from the beginning, without it.` },
    } }],
  ['colander', null, {
    title: 'The other one', by: 'chancellor',
    text: `Your hall has been empty since Tuesday. They have another one. Sim Sallis, a cooper, sits on a barrel in Tanners' Row, wearing a colander, and hears complaints. It began as a joke. He settled the Reedwick boundary in ten minutes, and your court has had it since your grandfather. "I went to see," says {chancellor}. "They've stopped laughing when they bow."`,
    a: {
      give: { label: 'Make him a judge', hint: 'A real one. He would try lords as well.', line: 'He\'s good at it. Better that he should be good at it for you.', effects: [{ commons: 11 }, { lords: -9 }], hidden: [{ flag: 'sim_judge' }],
        outcome: `He'll do it, he says, but the colander stays. On the first morning he hears Lord Garrick, about a horse. Lord Garrick is told to take his hat off to it, and does, and loses.` },
      mend: { label: 'Take him a case', hint: 'You would have to do what he says.', line: 'They go to him because he\'s down there. So be down there.', effects: [{ gold: -40, scale: true }, { commons: 10 }, { honor: 2 }],
        outcome: `Who is in the wrong, you ask him, you or the town? He takes the colander off to think. "Both," says Sim. "But you've got more room to be." He fines you thirty barrels of beer. You're to roll the first one down yourself.` },
      hard: { label: 'Arrest the colander', hint: 'Without it he is a man on a barrel.', line: 'There\'s one crown. There can\'t be one and a kitchen thing.', effects: [{ dread: 4 }, { lords: 5 }, { commons: -3 }],
        outcome: `It's on a shelf in the evidence room, with a label. By the end of the week there isn't a colander to be had in Cinderfell. They have all been sold.` },
    } }],
]);

// ---------------------------------------------------------------------------------------- the lords, brewing
const occupied = S => Object.keys(S.prov || {}).some(p => owns(S, p) && ['occupy', 'sack'].indexOf(how(S, p)) >= 0);
const beaten = S => S.lostT !== null && S.lostT !== undefined && S.t - S.lostT < 6;
faced({
  id: 'lords_brew', kind: 'crisis', fired: 'engine', once: false, cooldown: 4, scene: 'feast',
  options: [{ id: 'give', advocate: 'chancellor' }, { id: 'mend', advocate: 'whisperer' }, { id: 'hard', advocate: 'marshal' }],
}, 'lords_brews', [
  ['lost', beaten, {
    title: 'You are the salt', by: 'marshal',
    text: `Lord Cade's younger boy came home from the fighting with his brother's horse. He has been telling it in every hall in the March. He does it after dinner, with the bread for the hill and the forks for the men. {marshal} has seen it. You are the salt, it seems. You are down at the far end, behind a jug, all the time.`,
    a: {
      give: { label: 'Pay for the horses', hint: 'And the ransoms. They will send in bills.', line: 'A lord will forgive a dead son sooner than a dead horse. I\'ve seen the letters.', effects: [{ gold: -65, scale: true }, { lords: 12 }],
        outcome: `They put in for two hundred and six horses. You had taken a hundred and fifty riders. You pay it. Lord Garrick has never in his life owned an animal as good as the one that he has lost.` },
      mend: { label: 'Go and be shown', hint: 'At Lord Cade\'s table. Bring nothing.', line: 'It gets worse each time he tells it. Next month you\'ll be under the table.', effects: [{ lords: 10 }, { honor: 3 }, { dread: -7 }],
        outcome: `You pick up the salt, and put it where you were. It's further forward than he'd had it. It isn't where you ought to have been. The boy moves one of the forks. "That was Stephen," he says. You tell him what you saw.` },
      hard: { label: 'Send him to the wall', hint: 'A commission. They can\'t refuse an honour.', line: 'He can tell it to the fog. It\'s a good listener.', effects: [{ dread: 6 }, { manpower: 1 }, { commons: -2 }],
        outcome: `He goes north with a good horse and a sword that is too long. His first letter home has no words in it. It's a drawing of a table, laid for dinner. There isn't any salt.` },
    } }],
  ['takes', S => occupied(S) || S.estates.commons - S.estates.lords > 25 || (S.hungry > 0 && !beaten(S)), {
    title: 'Twelve dinners', by: 'none',
    text: S => `Lord Denholm has sent you his dinner. It comes in under a silver lid, still hot, with a card. ` + (occupied(S) ? `Since you are taking halls, it says, he thought he'd save you the walk.` : `Since the town is to have everything, it says, here is the rest.`) +
      ` By eight there are twelve of them down the table, from twelve lords. Lord Cade's has come with the footman. All the cards end in the same way. They have kept the knives.`,
    a: {
      give: { label: 'Give them back the tolls', hint: 'The mill tolls. Your grandfather took them.', line: 'It is an old grievance, and a cheap one, as they go.', effects: [{ gold: -60, scale: true }, { lords: 11 }],
        outcome: `The dinners go back as well, on the same footmen, with your thanks. Lord Cade's had been excellent. Your guards are ready to swear that it was like that when it came.` },
      mend: { label: 'Dine with all twelve', hint: 'Twelve nights. The town will see your coach go by.', line: 'They don\'t want the dinners back. They want to watch you eat one.', effects: [{ lords: 9 }, { commons: -7 }],
        outcome: `It's twelve dinners and twelve roofs that need seeing to. At Lord Garrick's they put you in a chair that had been your grandfather's. He'd left it there one night, running, with the whole village after him. They have kept it for you.` },
      hard: { label: 'Send for the knives', hint: 'All of them. By the same footmen.', line: 'If a man tells you he\'s got a knife, take the knife.', effects: [{ dread: 7 }, { gold: 15, scale: true }],
        outcome: `They come before midnight, wrapped in napkins, each one with a label to say whose. {marshal} lays them out along the table and goes down the row, counting. Twelve dinners. Twelve cards. Thirteen knives.` },
    } }],
  ['bored', S => !beaten(S), {
    title: 'The Battle of the Ditch', by: 'marshal',
    text: `Lord Farrant and Lord Garrick have had a battle. It was about a ditch. It lasted from breakfast until it rained, and both of them say that they haven't felt so well in years. Three men are dead. None of the three was a lord, or had heard of the ditch. {marshal} has had letters. The others are asking when it's their turn.`,
    a: {
      give: { label: 'Hold a tournament', hint: 'Blunt swords. You will have to say so twice.', line: 'It is a great deal of bunting. It is less than a war.', effects: [{ gold: -65, scale: true }, { lords: 12 }],
        outcome: `Lord Farrant has his sword sharpened in the night. So has Lord Garrick. So, when it comes to it, has everyone. They all agree that there has never been a better one. The prize is buried on the Monday, on the winner.` },
      mend: { label: 'Give them a company each', hint: 'Other people\'s sons. They will want feathers.', line: 'They\'re not wicked. They\'re fifty, and they\'ve got a horse.', effects: [{ lords: 10 }, { manpower: 2 }, { commons: -8 }],
        outcome: `Lord Denholm has made up his own drill. A sergeant called Stroud walks along behind him, saying it all again in words. By midsummer it is a good company. Lord Denholm says that it's all in the voice.` },
      hard: { label: 'Fine them for the three', hint: 'Payable to the widows. In person.', line: 'Hit them in the purse. It\'s where they keep it.', effects: [{ dread: 5 }, { commons: 6 }, { lords: -3 }, { honor: 3 }],
        outcome: `Lord Garrick takes his round himself, and is kept standing in a kitchen for an hour. Lord Farrant sends a servant, with a purse, and a receipt to be signed. "One man," it says. "Used."` },
    } }],
  ['parrot', S => !(S.hungry > 0), {
    title: 'I shall have to think', by: 'petitioner', name: 'Lord Farrant, with a covered cage',
    text: `Lord Farrant has taught his parrot to do you. It does your cough. Then it says, "I shall have to think about it." It has dined in every hall in the March. Tonight he has brought it to yours, by mistake, under a cloth. The whole table has stopped eating. From under the cloth, you clear your throat.`,
    a: {
      give: { label: 'Buy it', hint: 'He will name a price. It will be an insult.', line: 'Pay him. As long as he has it, he has a reason to give dinners.', effects: [{ gold: -60, scale: true }, { lords: 9 }], hidden: [{ flag: 'has_parrot' }],
        outcome: `It lives in the council room now, and in a month it has forgotten how to do you. It does Lord Farrant. It sits through the whole of the accounts, and then it says, in his voice, low, "And who's going to stop us?"` },
      mend: { label: 'Ask to hear the rest', hint: 'There is half an hour of it.', line: 'They\'ve been laughing behind your back. Turn round.', effects: [{ lords: 10 }, { dread: -8 }],
        outcome: `It does you with the Baron. It does you asking the price of oats. Lord Denholm has to be helped outside. You hear yourself say, "Well, I didn't know that," and you laugh. There's a short silence under the cloth. Then it does the laugh.` },
      hard: { label: 'Have it for dinner', hint: 'Lord Farrant is staying to dinner.', line: 'I like birds. I\'d still do it.', effects: [{ dread: 7 }, { lords: -3 }, { honor: -3 }, { commons: 3 }],
        outcome: `It's brought in with the feathers put back. He eats it. He goes on until it is all gone, since you haven't told him that he can stop. All the way home, the others say, the coach was full of people trying not to cough.` },
    } }],
]);

// ---------------------------------------------------------------------------------------- the Keepers, brewing
const idle = S => { const l = lastDraw(S); return sworn(S, 'cold_crown') || sworn(S, 'cold_year') || !l || S.t - l.t > 6; };
faced({
  id: 'keepers_brew', kind: 'crisis', fired: 'engine', once: false, cooldown: 4, scene: 'shrine',
  options: [{ id: 'give', advocate: 'warden' }, { id: 'mend', advocate: 'chancellor' }, { id: 'hard', advocate: 'marshal' }],
}, 'keepers_brews', [
  ['quenched', S => !!(S.grey && S.grey.quenched), {
    title: 'To show willing', by: 'petitioner', name: 'Sister Sunniva, who kept a Hearth',
    text: `Sister Sunniva was born beside the Hearth that you put out. She has walked here with the last of it, in a crock. In front of a full shrine she takes off the lid. It's ash. It is stone cold. She holds out a straw to you, and asks if you would mind blowing on it. Only the once, she says. To show willing.`,
    a: {
      give: { label: 'Take the straw', hint: 'The whole shrine is holding its breath.', line: 'It won\'t light. She knows that it won\'t light. Take the straw.', effects: [{ keepers: 10 }, { lords: -5 }, { dread: -3 }], hidden: [{ flag: 'met_sunniva' }],
        outcome: `You blow. All of it goes over the front of you, and into your eyes. When you can see again they're on their knees, all of them. They think that you are crying. "There," says Sister Sunniva, and puts the lid on.` },
      mend: { label: 'Give her Keepers a home', hint: 'There are thirty more of them outside.', line: 'Thirty beds and a roof. I have seen worse prices on a bad conscience.', effects: [{ gold: -60, scale: true }, { keepers: 12 }], hidden: [{ flag: 'met_sunniva' }],
        outcome: `They ask for the night watch, on the Hearth stair, which is the one that everybody hates. They sit with their backs to the fire, facing the door. You ask Sister Sunniva what they are guarding it from. "You," she says.` },
      hard: { label: 'Put the lid back on', hint: 'She has nowhere to take it.', line: 'It\'s a pot of dirt, and they\'re kneeling to it. End this.', effects: [{ dread: 5 }, { lords: 4 }, { unrest: 6, p: 'seat' }],
        outcome: `She gets as far as the south gate, and sits down there with the crock in her lap. People put in a penny as they go by. Then it's silver. By the end of the month she has had to send for a bigger crock.` },
    } }],
  ['idle', idle, {
    title: 'Number two', by: 'petitioner', name: 'Sister Sabeth, with a bowl',
    text: S => `Since the spring Sister Sabeth has given a wooden token to anybody who comes to the shrine to be mended. They sit in the pews until you're ready. You did send word that you were thinking about it. Number one died on Tuesday. She has left him in the front pew, with his hat on. ` +
      (revealed(S) ? `You know what he'd have cost. You can't tell them.` : `Number two has been asking whether that means it's him.`),
    a: {
      give: { label: 'Take a token', hint: 'Sit down with them. There is a council waiting.', line: 'You\'ve kept them waiting. Go and find out how long a day is.', effects: [{ keepers: 9 }, { honor: 2 }, { lords: -7 }],
        outcome: `It's number three hundred and seven. You sit down at the end of the last row. No one says anything about it. Toward evening number two comes all the way down the aisle, on his two sticks, to ask what's the matter with you.` },
      mend: { label: 'Pay for physicians', hint: 'With bags. It isn\'t what they came for.', line: 'A physician can be sent a bill. One can\'t send a bill to a fire.', effects: [{ gold: -60, scale: true }, { keepers: 9 }, { commons: 4 }],
        outcome: `Two come up from Lanternford, and set out their bottles on the altar. They save about half, which they tell you is good. "Which half?" says Sister Sabeth. She has the tokens in two bowls, and she's waiting to be told.` },
      hard: { label: 'Call in the tokens', hint: 'No tokens, no queue.', line: 'Burn the lot. A man without a number isn\'t waiting for anything.', effects: [{ dread: 4 }, { unrest: -8, p: 'seat' }, { keepers: 2 }, { honor: -4 }],
        outcome: `They hand them in without any trouble, all three hundred. On Sunday you walk up to your seat between the pews, and as you pass each person, he tells you his number. They say it quietly. They've got them by heart.` },
    } }],
  ['liora', home, {
    title: 'It didn\'t answer', by: 'petitioner', name: 'Brother Selby, quite pink',
    text: `Your sister has had the gold dish off the altar, and sold it, and put a roof on the almshouse. She says that she asked first, and it didn't answer. Brother Selby wants a penance: the whole length of the shrine, on her knees, on Sunday. He has several hundred people outside, and they aren't smiling. Liora is standing behind him, doing his walk.`,
    a: {
      give: { label: 'Do it for her', hint: 'On your knees. The lords will have come to watch.', line: 'It\'s a barn\'s length, and the floor is warm. I\'ve done it for less.', effects: [{ keepers: 11 }, { lords: -8 }], hidden: [{ inc: 'bond' }],
        outcome: `It's further than it looks from the door. Half way along there is someone beside you. "Budge up," says Liora. She does the rest of it with you, in a rage. By the altar steps she has got the giggles, and so has Brother Selby.` },
      mend: { label: 'Buy them a better one', hint: 'Liora will have something to say.', line: 'Buy the dish. One can\'t have the family owing plate to the altar.', effects: [{ gold: -65, scale: true }, { keepers: 12 }],
        outcome: `It takes two men to lift it. On Sunday Liora comes up the aisle and measures it with her hands, across and back, moving her lips. "Six," she tells the congregation. "That's six roofs." She sits down at the front, and sings very loudly.` },
      hard: { label: 'Have his cupboards opened', hint: 'If we are counting dishes.', line: 'I never met a man that pink who didn\'t have a cellar.', effects: [{ gold: 40, scale: true }, { commons: 4 }, { keepers: -4 }, { dread: 4 }],
        outcome: `There's a second gold dish in there, wrapped in a vestment, and a third. Brother Selby says that they are for occasions. You turn round to see what Liora thinks. She has already gone to fetch the cart.` },
    } }],
  ['sermon', null, {
    title: 'As far as your grandfather', by: 'warden',
    text: `Brother Septimus went up into the pulpit on Monday to say what is wrong with you. It's Thursday. He has reached your grandfather. They pass him bread on a pole. At first they went in to laugh. Now the shops are shut, and there's a line down the hill to the bridge, handing it back, one to the next, so that they'll all get it.`,
    a: {
      give: { label: 'Sit in the front pew', hint: 'He is coming to you next.', line: 'He\'s seventy, and he hasn\'t slept. Go and be shouted at.', effects: [{ keepers: 10 }, { lords: -6 }],
        outcome: `He gets to you on Saturday, before it's light. He holds on to the rail and leans right out to see you. "You're only small," says Brother Septimus. That's the end of it. They say that it's the best he has ever given.` },
      mend: { label: 'Mend what he names', hint: 'It is mostly roofs.', line: 'I\'ve been taking notes. After the first day it\'s all gutters.', effects: [{ gold: -65, scale: true }, { keepers: 12 }],
        outcome: `Gutters, mostly, and a bell rope, and a well at Candle Ford. He goes down the list with you himself and ticks them off. There's one thing left, at the bottom. It says, "Character." He'll leave that one with you, he says.` },
      hard: { label: 'Ring the bells over him', hint: 'All of them. Until he stops.', line: 'He can\'t preach over a peal. I\'ve tried to order dinner.', effects: [{ dread: 3 }, { lords: 5 }, { unrest: 5, p: 'seat' }, { keepers: 2 }],
        outcome: `They ring for two days. Down the hill they go on handing it back. Nobody can hear a word by now, so each of them is making up his own, and by the time that it gets to the bridge it's a good deal worse.` },
    } }],
]);

const LOST = 'If you win, it is over. If you lose, your reign ends tonight.';
// ---------------------------------------------------------------------------------------- the People's Rising
const gone = S => !!(S.liora && S.liora.role === 'rebel');
faced({
  id: 'commons_break', kind: 'crisis', fired: 'engine', once: false, cooldown: 6, urgent: true, scene: 'burning',
  options: [
    { id: 'fight', advocate: 'marshal', effects: [{ do: 'battle', foe: 'rebels', at: 'seat', kind: 'gate', win: 'rising_beaten', lose: 'rising_lost', size: 1, why: LOST }] },
    { id: 'yield', advocate: 'chancellor', effects: [{ do: 'hold', k: 'laws', for: 8 }, { commons: 25 }, { lords: -10 }, { do: 'rebels_home', if: (S, c) => !!c.p }] },
    { id: 'walk', advocate: 'warden', effects: [{ do: 'roll', odds: 0.8, win: 'rising_walked', lose: 'rising_lost', why: 'If they listen, they go home. If they don\'t, your reign ends tonight.', if: S => S.honor >= 55 }, { do: 'roll', odds: 0.4, win: 'rising_walked', lose: 'rising_lost', why: 'If they listen, they go home. If they don\'t, your reign ends tonight.', if: S => S.honor < 55 }, { do: 'rebels_home', if: (S, c) => !!c.p }] },
  ],
}, 'risings', [
  ['town', (S, c) => !c.p || c.p === 'cinderfell', {
    title: 'And out goes you', by: 'none',
    text: S => `You feel it in the floor before you hear it. It's the whole town, outside the gate, stamping, and it's the counting game, the one for children. "Out goes the king, and out goes you." On the last word they all hit the gate. The bar is oak, and as thick as a man. It has started to bend.` + (gone(S) ? ` Liora is at the front. She isn't singing.` : ``),
    a: {
      fight: { label: 'Hold the gate', hint: 'Half of your guards have a mother out there.', line: 'Then we hold it. Don\'t ask me what we do afterwards.',
        outcome: `One of the guards has seen his brother through the grating, and he puts up a hand to him, as he would across a street. The brother puts up his. Then the bar goes.` },
      yield: { label: 'Give them what they want', hint: 'Two years of it. They will want it in writing.', line: 'Sign. I can find money. I can\'t find another town.',
        outcome: `They won't have it on parchment. They want it on the gate, burned in with an iron, at the height of a child, so that it can be learned. It takes all afternoon. The smith has to ask you how to spell "generous".` },
      walk: { label: 'Go out to them alone', hint: S => (S.honor >= 55 ? 'Empty hands. Your word has been good, up to now.' : 'Empty hands. They have heard your word before.'), line: 'They\'ve only ever seen you on a balcony. Go and be a size.',
        outcome: `You give {marshal} your sword, and then your gloves. The postern is a small door. It shuts behind you, and you find out that you have no idea what to do with your hands.` },
    } }],
  ['road', (S, c) => !!c.p && c.p !== 'cinderfell', {
    title: 'They have brought a surgeon', by: 'marshal',
    text: S => `{p} has come to see you. They've been days on the road, and it got longer at each village, and this morning Cinderfell opened the lower gate to them. It takes them until noon to finish arriving. The ones in front sit down to wait for the ones at the back. They have ladders. They have brought their own surgeon.` + (gone(S) ? ` Liora is with them.` : ``),
    a: {
      fight: { label: 'Fight them at the wall', hint: 'They have walked a long way to be here.', line: 'They\'re tired, and we\'re higher up. That is all I\'ve got.',
        outcome: `They stand up when they see your guards come out along the wall. It's done without any hurry. A man at the front takes his spectacles off, and finds a safe pocket for them, and picks up his end of the ladder.` },
      yield: { label: 'Give them what they want', hint: 'Two years of it, and they will be counting.', line: 'It\'s bread and money. We are talking about bread and money. Sign.',
        outcome: `They have brought a table to sign it on, all the way from {p}, in case you hadn't one to spare. When it's done they take the table home. It's in the inn there now. You can still make out where your hand slipped.` },
      walk: { label: 'Go out to them alone', hint: S => (S.honor >= 55 ? 'Empty hands. Your word has been good, up to now.' : 'Empty hands. They have heard your word before.'), line: 'It\'s you they\'ve walked all that way for. Save them the last bit.',
        outcome: `It's three hundred paces. No one gets up. You go in among them, saying sorry, and mind your back, and they move their knees for you, out of habit, until you're in the middle and can't be seen from the wall.` },
    } }],
  ['quiet', S => again(S, 'risings') > 0, {
    title: 'Until your arms get tired', by: 'none',
    text: S => `There isn't a sound this time. They have learned. In the night they drew the pins out of the gate hinges, from the outside, with oil, and there's nothing holding it up now but your guards, with their shoulders to the wood. A voice comes through it, quite pleasant. "We can wait," it says, "until your arms get tired."` + (gone(S) ? ` You know the voice. It's Liora.` : ``),
    a: {
      fight: { label: 'Let it fall', hint: 'Outwards. Then go over the top of it.', line: 'If it\'s coming down, let it come down on them.',
        outcome: `You count to three, and they all step back. It goes over slowly, all two tons of it, like a page being turned. For as long as that takes you can see their faces, all down the hill, and they can see yours.` },
      yield: { label: 'Give them what they want', hint: 'They remember what you did last time.', line: 'They\'ve asked twice, now. I don\'t think they do it three times.',
        outcome: `They want hostages for it, and not lords. They want your cook, and your chancellor's spectacles. They keep both for the two years. Cook sends word that she is being worked to death, and that the kitchen's lovely.` },
      walk: { label: 'Go round to them alone', hint: S => (S.honor >= 55 ? 'By the back. Your word has been good, up to now.' : 'By the back. They have heard your word before.'), line: 'They\'re watching the gate. Go and stand next to them, and watch it too.',
        outcome: `You go out through the kitchen garden, and round, and stand at the back. It's a while before anybody turns. "What are we waiting for?" you ask him. He has told you the whole plan before he sees who it is.` },
    } }],
]);
const FEAR = [{ commons: 18, done: true }, { dread: 10, done: true }];
decision({
  id: 'rising_beaten', kind: 'chain', title: 'There is a form', scene: 'dawn', speaker: 'petitioner', speakerName: 'Sergeant Stroud, of the gate',
  text: `It's raining, and they are picking up the ladders. Sergeant Stroud would like tomorrow off. He held the left side of the gate for you. He has to bury his mother. She was on the left side of it too, the other side. He isn't making anything of it. It's only that there's a form, and it has a space on it for how.`,
  options: [
    { id: 'write', label: 'Fill it in yourself', hint: 'You will need to put a name.',
      effects: FEAR.concat([{ honor: 5 }]),
      outcome: `Under "how" you write, "At the gate of Cinderfell, by order of," and then your own name. He reads it. He asks if he might have a copy. It's for his sister, he says. She has been telling people that it was him.` },
    { id: 'medal', label: 'Give him a medal', hint: 'He was brave. Nobody could say that he wasn\'t.',
      effects: FEAR.concat([{ lords: 6 }, { commons: -4 }]),
      advocate: 'marshal', advice: { marshal: 'He held it for an hour with one arm. That\'s what it\'s for.' },
      outcome: `It's silver, with your head on it. He stands up straight for it, and thanks you, and gets the words right. They see him at the burying put it in with her. He salutes, and then he can't seem to get his hand down.` },
    { id: 'come', label: 'Go to the burying', hint: 'There will be a good many that day.',
      effects: FEAR.concat([{ commons: 4 }, { lords: -7 }]),
      advocate: 'warden', advice: { warden: 'They\'re all being done at noon. It\'s the only time the ground is soft.' },
      outcome: `The holes are in rows. They let you in, and don't say a word to you, all morning. At the end of a row an old man is out of breath. He holds out the spade without looking to see who it is.` },
  ],
});
decision({
  id: 'rising_walked', kind: 'chain', title: 'Say something', scene: 'village', speaker: 'petitioner', speakerName: 'Selina Stubb, with a hay fork', urgent: true,
  text: S => `It goes quiet a row at a time. There are thousands of them. They've left a space round you the size of a kitchen, and no one has thought what comes next. ` + (gone(S) ? `Liora is there, with her arms crossed. ` : ``) + `A woman called Selina Stubb steps into the space. She has a hay fork, and it is shaking. "Well, go on," she says. "Say something."`,
  options: [
    { id: 'ask', label: 'Ask what she\'d do', hint: 'She has had all winter to think about it.',
      effects: [{ commons: 25 }, { gold: -60, scale: true }],
      outcome: `She has it all worked out. So have the rest of them. By dark you're on the tail of a cart with a list on your knee, and a man at the back is holding up his hand. He'd like to add a drain.` },
    { id: 'afraid', label: 'Say that you\'re frightened', hint: 'It is the only thing you can think of.',
      effects: [{ commons: 24 }, { dread: -10 }, { lords: -8 }],
      outcome: `"So am I," says Selina Stubb. She tries to put the fork down, and she can't, because her fingers won't undo. You have to do it for her, one at a time. At the back they have begun to go home.` },
    { id: 'home', label: 'Tell them to go home', hint: 'There is a voice for it. Your father had it.',
      effects: [{ commons: 15 }, { dread: 8 }, { lords: 6 }],
      outcome: `They go. They are half way down the hill before it comes to them that there were thousands of them, and one of you. You can see it arrive. A few of them stop, and turn round. The rest are thinking about supper.` },
  ],
});
decision({
  id: 'rising_lost', kind: 'story', title: 'If you would', scene: 'burning', speaker: 'petitioner', speakerName: 'A man in a leather apron', urgent: true,
  text: (S, c) => (c.k === 'walk'
    ? `You had something to say. You'd got the first line of it ready. They don't shout at you, and they don't stop. They go on walking, and you are in the middle of it, like a post in a river, and then you're walking too. A big man in a leather apron has you by the elbow, not hard. "This way," he says. "If you would."`
    : `The gate is down. They've stopped in the yard, and gone quiet, as people do in a house that isn't theirs. Your guards have put their spears in a heap by the pump. A big man in a leather apron comes up the stairs on his own, and knocks. "We'd like you to come down now," he says, through the door. "If you would."`),
  options: [{ id: 'go', label: (S, c) => (c.k === 'walk' ? 'Go with him' : 'Go down'), hint: 'You have lost.', effects: [{ end: 'rising' }],
    outcome: `They make a way for you across the yard. One or two of them have taken their caps off. You see them notice, and wonder whether to put them on again.` }],
});

// ---------------------------------------------------------------------------------------- the Lords' Night
faced({
  id: 'lords_break', kind: 'crisis', fired: 'engine', once: false, cooldown: 6, urgent: true, scene: 'feast',
  options: [
    { id: 'fight', advocate: 'marshal', effects: [{ do: 'battle', foe: 'rebels', at: 'seat', kind: 'hall', win: 'night_beaten', lose: 'night_lost', size: 1.1, why: LOST }] },
    { id: 'yield', advocate: 'chancellor', effects: [{ gold: -160, scale: true, if: S => rich(S, 160) }, { debt: 250, if: S => !rich(S, 160) }, { lords: 22 }, { commons: -12 }] },
    { id: 'talk', advocate: 'whisperer', effects: [{ do: 'roll', odds: 0.8, win: 'night_talked', lose: 'night_lost', why: 'If it works, they put their knives down. If it doesn\'t, your reign ends tonight.', if: S => !!who(S, 'whisperer') }, { do: 'roll', odds: 0.4, win: 'night_talked', lose: 'night_lost', why: 'If it works, they put their knives down. If it doesn\'t, your reign ends tonight.', if: S => !who(S, 'whisperer') }] },
  ],
}, 'lords_nights', [
  ['salt', null, {
    title: 'The salt has been moved', by: 'none',
    text: S => `Cook has sent you up an extra fork, with a scrap of paper round it. COUNT, it says. So you do. There are twenty lords at dinner, and thirteen knives on the cloth. And the salt has been moved. It always stands in front of you. Tonight they have shifted it, as you'd clear a space to carve. ` + (chose(S, 'cousin_claim') === 'seat' ? `Cousin Godric keeps patting your arm.` : `Young Lord Peverell isn't eating.`),
    a: {
      fight: { label: 'Call for the doors', hint: 'Your guards are on the stair. They will need a minute.', line: 'Shut them in with you. They won\'t have planned for that.',
        outcome: `"The doors, please," you say, and you say it so nicely that one of the footmen goes and shuts them. Then Lord Cade is on his feet, and his chair has gone over, and the first of your guards comes in through the window.` },
      yield: { label: 'Ask what it would cost', hint: 'The commons will be the ones who pay it.', line: 'They\'ve brought knives. They\'ll have brought a figure as well.',
        outcome: `Then Lord Farrant takes a paper out of his sleeve. They'd drawn it up in case you asked. It has gone round the table by the pudding. One after another the knives come up from under the cloth, and are used on the cheese.` },
      talk: { label: 'Stay in your chair', hint: 'Say what you know of each. They may put the knives down.', line: 'I gave you a page on each of them. I hope that you read it.',
        outcome: `"Lord Cade," you say, "how is the little girl at Reedwick? Is she walking?" You ask it kindly. Lady Cade puts her glass down. Lord Cade has gone on smiling, all by himself.` },
    } }],
  ['footmen', S => again(S, 'lords_nights') > 0, {
    title: 'Seven new footmen', by: 'none',
    text: `The salt is where it should be. You looked for that first. The knives are all beside the plates, and the lords are asking how you've been sleeping. It's the footmen. You know every footman in this house, and there are seven along the wall tonight whom you have never seen before. They stand up straight. Not one of them is holding a dish.`,
    a: {
      fight: { label: 'Throw the table over', hint: 'It weighs as much as a cart. You will need help.', line: 'It\'s oak, that table. Get behind it.',
        outcome: `It takes you and Cook, who has come up with the gravy and sees at once what's wanted. It goes over with all the candles still on it. In the dark you hear seven people remember that they don't know the room.` },
      yield: { label: 'Offer them the paper', hint: 'You have kept the last one. The commons will pay again.', line: 'We could have it printed. I mean only that we have done this before.',
        outcome: `You ask one of the new footmen to pass it down to Lord Farrant. He uses a tray. He's good. When it's signed you offer him the place. He goes red. People have always told him, he says, that he'd the hands for it.` },
      talk: { label: 'Go on eating', hint: 'Say what you know. They may think better of it.', line: 'They\'ve done worse since the last time. I\'ve added a page.',
        outcome: `"I had a letter about a bridge, Lord Garrick," you say. "It fell down, didn't it? You were paid for stone." You help yourself to beans. Behind you one of the new footmen takes half a step, and stops.` },
    } }],
]);
decision({
  id: 'night_talked', kind: 'chain', title: 'The seventh', scene: 'feast', speaker: 'petitioner', speakerName: 'Young Lord Peverell', urgent: true,
  text: `You go round them, one at a time, quite pleasantly. A will. A drowned brother. A bridge. After each of them a knife is laid down on the cloth. That makes six. The seventh is young Lord Peverell. He's twenty, with a bad chest, and he has never done anything. You have nothing on him at all. He has shut his eyes.`,
  options: [
    { id: 'salt', label: 'Ask him for the salt', hint: 'It is by his elbow. Six lords are watching.',
      effects: [{ lords: 21 }, { dread: 3 }], hidden: [{ flag: 'peverell_salt' }],
      outcome: `He brings it to you himself, down the whole length of the table, in both hands, and most of it goes on the floor. He puts it exactly where it has always been. Then he's sick into Lord Farrant's hat.` },
    { id: 'clean', label: 'Say there\'s nothing', hint: 'Six others will hear that he is clean.',
      effects: [{ lords: 18 }, { honor: 6 }],
      advocate: 'warden', advice: { warden: 'Let him off, poor boy. He has to live with that lot.' },
      outcome: `You tell him that there isn't anything. Not one thing. Six heads turn toward him, slowly. He goes home that night by the back stairs, at a run. He would have been safer with a murder.` },
    { id: 'invent', label: 'Make something up', hint: 'He would believe it. So would they.',
      effects: [{ lords: 24 }, { dread: 7 }, { honor: -6 }],
      outcome: `You give him a cousin, and some money that went astray. He opens his eyes. "Did I?" says Lord Peverell. He puts his knife down next to the others. The week after that, he pays the cousin back.` },
  ],
});
decision({
  id: 'night_beaten', kind: 'chain', title: 'The meat is ready', scene: 'kitchen', speaker: 'petitioner', speakerName: 'Cook',
  text: `Five of the lords are sitting on the pantry floor with their hands tied. The other two are under a tablecloth. Lord Garrick has asked for a cushion. Lord Farrant wants it remembered that he'd voted against. Cook has been standing behind you with a dish. The meat's ready, she says. It has been ready for an hour. What does she do with it?`,
  options: [
    { id: 'serve', label: 'Serve it', hint: 'To all five. Untie one hand each.',
      effects: [{ lords: 20 }, { grain: -5 }, { dread: 5 }],
      outcome: `Mutton has never been chewed so quietly. Lord Farrant asks, out of habit, for the salt. It comes along to him from hand to hand, and not one of them will be the one to put it down.` },
    { id: 'whose', label: 'Ask whose idea it was', hint: 'One of them will hang for it.',
      effects: [{ lords: 15 }, { dread: 12 }, { commons: 4 }],
      advocate: 'marshal', advice: { marshal: 'You only need one. Pick him before they\'ve had time to talk.' },
      outcome: `It was Sir Simon Sturt, they say, all five of them, at once. Sir Simon is under the tablecloth, and can't be asked. He was a mild man who had come about a fence. You hang his coat, in the end, and make them watch.` },
    { id: 'sons', label: 'Send for their eldest sons', hint: 'They can live here. While their fathers behave.',
      effects: [{ lords: 18 }, { dread: 6 }, { honor: -4 }, { gold: 30, scale: true }], agenda: 'dravane',
      advice: { marshal: 'Good lads. They\'d do well with a season in the south. I know people.' },
      outcome: `They are here by the weekend, with trunks. Lord Garrick's boy asks how long he'll have to stay. Until his father can be trusted, you tell him. He thinks that over. Then he goes upstairs and unpacks everything.` },
  ],
});
decision({
  id: 'night_lost', kind: 'story', title: 'Before it gets cold', scene: 'feast', speaker: 'petitioner', speakerName: 'Lord Farrant', urgent: true,
  text: (S, c) => (c.k === 'talk'
    ? `You get as far as the third of them. Lord Denholm hears you out, politely, all of it, the dates as well. "Yes," he says. "But we all know that. We've known it for years." The others are nodding. You turn to the next one, and there is nothing on the page. He waits. "Was that it?" says Lord Farrant. He sounds let down.`
    : `They have picked your chair up, and put it straight, and put you back in it. Your sword has gone out to the passage, with the wet cloaks. There's a cut on Lord Cade's hand, and he's asking if anyone has a clean napkin. "Do let's all sit down," says Lord Farrant. He can't bear a scene.`),
  options: [{ id: 'sit', label: 'Sit up straight', hint: 'You have lost.', effects: [{ end: 'daggers' }],
    outcome: `Lord Garrick thinks that they ought to get on, before it goes cold. They all agree with that. Then none of them moves, because each is waiting for another to be first.` }],
});

// ---------------------------------------------------------------------------------------- the Pyre
const steady = S => revealed(S) || sworn(S, 'cold_crown') || S.honor >= 60;
// what the ruler has to say for himself, in front of everybody
const plea = S => (flag(S, 'chose_fire') || emberSpent(S) >= 14
  ? `You hold out your hand, and every flame in the shrine lies down flat and points at it. You keep your hand still. You had known that it did that. You'd never told them.`
  : flag(S, 'told_realm') ? `"I've told you once," you say, "from the steps. You sang." Then you tell them again. You leave out the long words this time. You say how many, and how old they were.`
    : revealed(S) ? `You say that you know what it costs. You wouldn't ask it for one more spark, you say, if they lit the wood under you this minute. You can hear how true that is. So can they. One of them drops his torch.`
      : sworn(S, 'cold_crown') || sworn(S, 'cold_year') ? `You say that you gave your word to leave it alone. If you'd break that for them, you say, you'd break the next one, too, and that one might be theirs. It's so quiet that you can hear the rain.`
        : `You tell them about the night that you were crowned. You'd been afraid that you would drop it. You had thought that the fire could tell. You hadn't planned to say that. In the second row an old Keeper has her hand over her mouth.`);
faced({
  id: 'keepers_break', kind: 'crisis', fired: 'engine', once: false, cooldown: 6, urgent: true, scene: 'shrine',
  options: [
    { id: 'fight', advocate: 'marshal', effects: [{ do: 'battle', foe: 'rebels', at: 'seat', kind: 'gate', win: 'shrine_beaten', lose: 'shrine_lost', size: 1, why: LOST }] },
    { id: 'gold', advocate: 'chancellor', effects: [{ gold: -200, scale: true }, { keepers: 22 }] },
    { id: 'keys', voice: 'whisperer', agenda: 'sarn', effects: [{ do: 'hold', k: 'ember', for: 6 }, { keepers: 24 }] },
    { id: 'answer', advocate: 'warden', effects: [{ do: 'roll', odds: 0.75, win: 'shrine_answered', lose: 'shrine_lost', why: 'If they believe you, they let you go. If they don\'t, your reign ends tonight.', if: steady }, { do: 'roll', odds: 0.45, win: 'shrine_answered', lose: 'shrine_lost', why: 'If they believe you, they let you go. If they don\'t, your reign ends tonight.', if: S => !steady(S) }] },
  ],
}, 'pyres', [
  ['simeon', null, {
    title: 'It won\'t hurt', by: 'petitioner', name: 'Brother Simeon, the eldest Keeper',
    text: `The Keepers have been carrying wood past your door since midnight. It has been raining, so they've had to bring the good wood. Brother Simeon is eighty-one. He has come himself, with a clean white shirt on his arm. You're to be tried by the fire, he says, and he's so sorry. If you are what you swore to be, it won't hurt.`,
    a: {
      fight: { label: 'Send for the guard', hint: 'Against Keepers. Some of the guards are praying.', line: 'They\'re old men with firewood. I hate this. Say the word.',
        outcome: `Brother Simeon nods. He'd thought that you might. He goes down to tell them, holding on to the rail. By the time your guards are in the yard, each of the old men has picked out a log, and they're standing in a row.` },
      gold: { label: 'Gild every shrine', hint: 'He would have to be shown the gold.', line: 'It\'s the price of a small war, and we should be saved the war.',
        outcome: `He counts it into the shirt, since he has brought nothing else, and ties the sleeves. He looks years younger. He would never have slept again, he says. Then he asks whether you have a barrow.` },
      keys: { label: 'Give them the fire\'s keys', hint: 'They would sit with it. You would have to ask.', line: 'They have loved it all their lives. Let them mind it now.',
        outcome: `It's a big old key, and he needs both hands. The next time that you go down there, a boy of twelve is on the stair with a lantern. He asks you what it is about, and whether it could wait until after prayers.` },
      answer: { label: 'Answer them', hint: S => (flag(S, 'told_realm') ? 'They have heard it once. They didn\'t care for it.' : revealed(S) ? 'You know what it does. They don\'t.' : 'In the shrine, in front of everybody.'), line: 'Go down and talk to them. They\'re only frightened. So am I.', outcome: plea },
    } }],
  ['sabeth', S => again(S, 'pyres') > 0, {
    title: 'No shirt this time', by: 'petitioner', name: 'Sister Sabeth',
    text: `Brother Simeon was sorry about it, and he died in the spring. Sister Sabeth isn't sorry. She hasn't brought a shirt. She has brought half the town, and they've come in behind you, and shut the doors, and pushed the altar up against them. She has got straw in her hair. "You've had your hearing," she says. "That was it. That was the last one."`,
    a: {
      fight: { label: 'Back against the wall', hint: 'Your guards are outside. They will have heard the altar.', line: 'I\'ve had men behind that vestry door since Sunday. I didn\'t like to say.',
        outcome: `She hasn't seen the vestry door open. You have. You keep your face still, and ask her how long she has been a Keeper, and she tells you, and it's only when she gets to her mother that she stops, and hears the feet.` },
      gold: { label: 'Offer it all', hint: 'The whole treasury. She would have to touch it.', line: 'Everything we have, and she\'ll despise us. I\'d take being despised.',
        outcome: `"I don't want your money," says Sister Sabeth. Behind her a voice says that the roof at Reedwick does want doing, though. Then there's another voice. She stands there with her fists shut, while the whole town talks about roofs.` },
      keys: { label: 'Give her the fire\'s keys', hint: 'She would never give them back early.', line: 'She only wants to be near it. I never saw anyone want a thing so much.',
        outcome: `She hadn't been ready for that. She puts her thumb over the end of the key, as if it might be hot. They have to move the altar back so that she can go down, and she won't let anyone help her with it.` },
      answer: { label: 'Answer her', hint: 'She said that she wouldn\'t listen. She hasn\'t moved.', line: 'She could have lit it by now. She\'s waiting for you to say something.', outcome: plea },
    } }],
]);
decision({
  id: 'shrine_answered', kind: 'chain', title: 'What for', scene: 'shrine', speaker: 'petitioner', speakerName: 'The old Keeper in the second row', urgent: true,
  text: `They hadn't planned for you to be any good. You can hear the rain on the woodpile. "Well," says the old Keeper, crossly, "I forgive you." Then they all want to. It has to be one at a time, out loud, saying what for. There's a line to the doors. The first three have come about things that you didn't do.`,
  options: [
    { id: 'stay', label: 'Hear every one', hint: 'There are hundreds. You mustn\'t argue.',
      effects: [{ keepers: 21 }, { commons: 5 }, { lords: -5 }],
      outcome: `It lasts until the next night. You're forgiven for a cow. You're forgiven four times for your father. The last in the line is a boy of six. He has thought hard about it, and he forgives you for the rain.` },
    { id: 'all', label: 'Thank them all at once', hint: 'You haven\'t slept. Neither have they.',
      effects: [{ keepers: 16 }, { commons: 3 }],
      advocate: 'warden', advice: { warden: 'Say thank you, and get out while you\'re ahead. I would.' },
      outcome: `You can see that it's a disappointment. They had their coats on, and they'd got it all ready. For weeks they come up to you in passages and on the stairs, one by one, and do it anyway, fast, under their breath.` },
    { id: 'back', label: 'Forgive them, too', hint: 'For the wood. They may not have thought of it.',
      effects: [{ keepers: 17 }, { honor: 6 }],
      outcome: `They had thought that it only went the one way. The old Keeper goes red. She'd just carried it, she says. She had only carried the small stuff. Then she says, in a different voice, that she had picked out the dry bits.` },
  ],
});
decision({
  id: 'shrine_beaten', kind: 'chain', title: 'Behind the woodpile', scene: 'ashes', speaker: 'petitioner', speakerName: 'Sorrel, a Keeper\'s girl',
  text: `There's a girl behind the woodpile. She is fourteen, her name is Sorrel, and she has got the torch. It isn't lit. All the others ran. She'd been told to hold it until they said, and no one has said. She has been there since the fighting. She has wet herself. The guards can't get it away from her. "It's an honour," she tells you.`,
  options: [
    { id: 'said', label: 'Tell her they\'ve said', hint: 'It is a lie, and it would work.',
      effects: [{ keepers: 18 }, { dread: 6 }],
      advocate: 'warden', advice: { warden: 'Say it, whatever it is. Get that thing out of her hands.' },
      outcome: `Her hands come open. She sleeps in the guardroom, for most of two days, under a guard's cloak. When she wakes up she has some bread, and thanks everybody, and then she asks you, politely, whether you're the one.` },
    { id: 'would', label: 'Would she have done it?', hint: 'She is a Keeper. She will tell you the truth.',
      effects: [{ keepers: 15 }, { dread: 6 }, { honor: 4 }],
      outcome: `"Yes," says Sorrel at once. She can see that it's not what you had hoped. "I'd have cried, though," she says. "I'd have cried the whole time." She says it as if she were giving you something.` },
    { id: 'who', label: 'Ask her who chose her', hint: 'She can point him out.',
      effects: [{ keepers: 12 }, { dread: 10 }, { commons: 6 }],
      advocate: 'marshal', advice: { marshal: 'I\'d like a word with whoever gives that to a child.' },
      outcome: `He has come back for her by himself, an old man, with straw on his knees. There were three girls to pick from, he says. She was the only one who had asked to be let off. He'd thought that she would be kindest.` },
  ],
});
decision({
  id: 'shrine_lost', kind: 'story', title: 'Six pages', scene: 'shrine', speaker: 'petitioner', speakerName: 'An old Keeper, with a candle', urgent: true,
  text: (S, c) => (c.k === 'answer'
    ? `They listened to it. They listened to all of it, and there were tears, and afterwards no one could say what it had to do with the six pages. So they have shut you in the vestry, with a candle, while they finish the stack. An old Keeper comes in every half hour to ask you if you're warm enough. The third time, he hears it, and has to sit down.`
    : `They have shut you in the vestry, with a candle, and a jug of water, and the six pages, so that you won't be taken by surprise. You can hear them stacking. An old Keeper comes in every half hour to ask you if you're warm enough. The third time, he hears it, and has to sit down.`),
  options: [{ id: 'shirt', label: 'Let him do the cuffs', hint: 'You have lost.', effects: [{ end: 'pyre' }],
    outcome: `The shirt is your size. He measured you when you were crowned, he says, in case. He has trouble with the buttons. He had three boys, and never once got the cuffs even.` }],
});

// ---------------------------------------------------------------------------------------- riot
const ours = (S, c) => how(S, c.p) === 'core';
faced({
  id: 'riot', kind: 'crisis', fired: 'engine', once: false, cooldown: 2, scene: 'burning',
  options: [
    { id: 'guard', advocate: 'marshal', effects: [{ unrest: -25, p: 'ctx' }, { dread: 4 }] },
    { id: 'hear', advocate: 'chancellor', effects: [{ gold: -40, scale: true }, { unrest: -20, p: 'ctx' }, { lords: -3 }] },
    { id: 'other', advocate: 'whisperer' },
  ],
}, 'riots', [
  ['cold', (S, c) => ours(S, c) && S.t % 4 === 2, {
    title: 'The last dry thing', by: 'marshal',
    text: `They are burning the tax office in {p}, and it isn't temper. It's the last dry thing in the place. There must be a thousand of them round it, with their hands out. There's an old man with his eyes shut, smiling. The magistrate lives next door, and they've begun to take off his shutters. He's in there.`,
    a: {
      guard: { label: 'Send the garrison', hint: 'To push people back from a fire. In the winter.', line: 'They\'ll have the whole street down by morning. Then where does anyone sleep?',
        outcome: `They're moved back at the point of a spear, a yard at a time. It takes the rest of the night to burn out. Your soldiers stand round it, facing outwards. By daybreak they are the only ones in {p} who are warm.` },
      hear: { label: 'Ask what they want', hint: 'They want it to be warm.', line: 'There\'s a crown woodyard in {p}. I sign for it every year. Has nobody opened it?',
        outcome: `The magistrate climbs out at the back, with the key of the crown woodyard. It's full to the roof. He had been meaning to write to you, he says, to ask whether he was allowed.` },
      other: { label: 'Let them have the courthouse', hint: 'It\'s oak, two hundred years old. The Lords sit in it.', line: 'It\'s that or his shutters. And I\'ve sat in that courthouse. No loss.', effects: [{ unrest: -24, p: 'ctx' }, { commons: 4 }, { lords: -7 }],
        outcome: `It lasts them until the thaw, bench by bench. When the spring comes he has to hear his cases in a field. They go through in half the time, now that the judge is getting wet.` },
    } }],
  ['queue', (S, c) => ours(S, c) && (S.hungry > 0 || S.res.grain < 12 || (S.laws && S.laws.rations === 2)), {
    title: 'Go to the back', by: 'marshal',
    text: `They burned the door off the crown granary at {p} this morning, and they've been queueing there ever since. A widow called Susanna Slope is in the doorway, with a ladle. It's one each, old ones first. The captain told her this was a riot. She told him to go to the back. It's the seed corn. She says so to each of them.`,
    a: {
      guard: { label: 'Send the garrison', hint: 'Some of the garrison are in the queue.', line: 'Stop it while they\'re still being polite.',
        outcome: `They carry her out, ladle and all. That should have been the end of it. But now there is a heap of corn, and an open door, and no one standing in it, and that's when the riot starts. It goes on until dark.` },
      hear: { label: 'Buy them bread', hint: 'Enough to last until spring. The seed stays.', line: 'Next year\'s harvest is going out of that door in cups. Buy bread.',
        outcome: `When the carts come in she puts down the ladle. They queue for the bread as well. The day after that they queue again, with their hats held out in front of them, and put the seed back. It's a cupful short. She knows whose.` },
      other: { label: 'Make her the reeve', hint: 'She has done it for a morning. He has had ten years.', line: 'She\'s fair, and they\'re all frightened of her. How often do you get both?', effects: [{ unrest: -18, p: 'ctx' }, { grain: 12, scale: true }, { commons: 3 }, { lords: -8 }],
        outcome: `The old reeve has to pass her his keys across the ladle. By Friday she has found his other set of books, and by Saturday the other barn. She sends you a cup of barley out of it. It's one each, says the note.` },
    } }],
  ['list', (S, c) => ours(S, c) && ((S.laws && S.laws.levy >= 1) || (S.houses && Object.keys(S.houses).some(h => S.houses[h].status === 'war'))), {
    title: 'A hundred and sixty of you', by: 'marshal',
    text: `The levy list for {p} was nailed to the inn door. In the night all the names on it were changed. Every name there now is yours. It says "{name}", a hundred and sixty times, in different hands. This morning there are a hundred and sixty people in the square, with flails. The captain has called the roll, and they have all said, "Here."`,
    a: {
      guard: { label: 'Take the lot of them', hint: 'They have said that they are here.', line: 'They answered the roll. That\'s soldiers. March them off.',
        outcome: `They're put in a line and marched as far as the river. All the way there they answer to your name. The captain says it was the worst ten miles of his life. Whenever he shouted at one of them, he was shouting at you.` },
      hear: { label: 'Pay them to come', hint: 'A bounty, in advance, to the mothers.', line: 'We were paying them nothing to be killed. One sees that they\'d notice.',
        outcome: `The mothers do it, not the captain. They sit at a table outside the inn, with the money in a crock, and they send home the ones who are too young, or have a cough, or are somebody's only one. You get thirty. They're good.` },
      other: { label: 'Go and answer to it', hint: 'It is your name. Stand at the back.', line: 'They\'ve made a joke. It\'s a good one. You could be in it.', effects: [{ unrest: -20, p: 'ctx' }, { manpower: 2 }, { lords: -6 }, { dread: -3 }],
        outcome: `The captain shouts it out. "Here," say a hundred and sixty people. "Here," you say. There's a silence. Then a woman with a flail laughs so much that she has to hold on to your sleeve. A dozen of them sign, as themselves.` },
    } }],
  ['sitting', (S, c) => ['occupy', 'sack'].indexOf(how(S, c.p)) >= 0, {
    title: 'They are sitting in the road', by: 'marshal',
    text: S => `They're sitting in the road in {p}. All of them. They came out of their houses at daybreak, and sat down, and your carts can't get by. They don't say anything. The captain has ridden at them twice, and pulled up. The third time, it was the horses that wouldn't. He wants to know what to do about the front row. ` + (winter(S) ? `It's children. It's snowing.` : `It's children.`),
    a: {
      guard: { label: 'Clear the road', hint: 'Begin with the front row.', line: 'I\'ll send men who have children. They\'ll do it gently, and they\'ll never forgive you.',
        outcome: `They are lifted, one at a time, and carried to the side, and put down. They get up, and walk back, and sit. It's done six times. After that the soldiers aren't gentle. The road is open by noon.` },
      hear: { label: 'Ask them what they want', hint: 'They will tell you. You took it.', line: 'What did we take? I have it here. We could give back the smaller things.',
        outcome: `They want the bell. You'd had it down for the copper. It has to be bought back from three different people, and it comes home on a cart with a crack in it. They all get up then. It sounds like someone hitting a bucket.` },
      other: { label: 'Go and sit with them', hint: 'It is two days\' ride. They will still be there.', line: 'If they wanted to kill you, they\'d be standing up.', effects: [{ unrest: -22, p: 'ctx' }, { honor: 4 }, { dread: -4 }, { lords: -6 }],
        outcome: `An old woman moves over for you. "You had my son hanged," she says, to the road in front of her. You ask his name. It was Sidney. You sit there until dark. When she gets up, she needs a hand, and there's only you.` },
    } }],
  ['coat', (S, c) => how(S, c.p) === 'spare', {
    title: 'The good green coat', by: 'whisperer',
    text: `They're hanging you at {p}. It's only straw. It has had a trial, with a man to speak up for it, and it lost. {whisperer} doesn't care for the coat. It's a good green one, and it's yours. You left it last spring on a peg in the lord's own hall. The magistrate has been asked to step outside. There's a second rope.`,
    a: {
      guard: { label: 'Send the garrison', hint: 'To cut you down.', line: 'That second rope isn\'t for straw.',
        outcome: `They cut you down. There's a fight over who gets to keep you, and an arm goes one way and a leg the other. By morning the streets are clear, and there's a straw head on every gatepost. They have all got your nose.` },
      hear: { label: 'Ask what the charge was', hint: 'It was written down. It is mostly tolls.', line: 'Pay the damages. It is always cheaper than the appeal.',
        outcome: `It was well argued, by all accounts. You pay on the first three counts, and send a letter about the last. The man who had spoken for the straw asks for his fee. He sees now, he says, that he could have got you off.` },
      other: { label: 'Send for your coat', hint: 'Write to his lordship. To nobody else.', line: 'I know that coat. I know whose peg it was on.', effects: [{ unrest: -20, p: 'ctx' }, { gold: 25, scale: true }, { lords: -9 }],
        outcome: `He brings it himself, brushed, over his arm. He can't think how it got out. He went through the pockets, he says, in case you'd left anything in them, and he had found some gold. You hadn't left any gold.` },
    } }],
  ['pig', null, {
    title: 'It began with a pig', by: 'marshal',
    text: `It began with a pig. Two men in {p} had both bought the same one. By noon half the town was in it, and by three it was about the price of salt. Now the toll-house is on fire. Your reeve has shut himself in his own lock-up and swallowed the key. They're trying the door with a bench. The pig is on the roof.`,
    a: {
      guard: { label: 'Send the garrison', hint: 'It will take ten minutes, and nobody will forget it.', line: 'Hit somebody. It doesn\'t matter who. They\'ll all remember that they\'ve got homes.',
        outcome: `There are a few broken heads, and a great silence. The soldiers can't get the pig down. It's up there for three days, and it watches everybody come and go, and people find that they'd sooner not talk about it.` },
      hear: { label: 'Hear them about the salt', hint: 'It was never about the pig.', line: 'They\'re right about the salt. I had hoped that no one would work it out.',
        outcome: `You take a penny off the salt. They let the reeve out, once nature has run its course with the key. He has asked for a different posting. Anywhere, he says, so long as they don't keep animals.` },
      other: { label: 'Buy the pig', hint: 'From both of them. At the full price.', line: 'Twenty people in there are angry. The rest have lost their friends. Give them an ending.', effects: [{ gold: -15, scale: true }, { unrest: -17, p: 'ctx' }, { commons: 2 }],
        outcome: `You pay them both. There is a pause, while a thousand people try to think what the rest of it was about. Then a man at the back shouts, "Salt!" and it starts up again. But you can tell that their hearts aren't in it.` },
    } }],
]);

// ---------------------------------------------------------------------------------------- revolt
const try_ = [{ do: 'roll', odds: 0.65, win: 'revolt_opens', lose: 'revolt_shut', why: 'If it shames them, they open the gate. If it doesn\'t, you must pay what they ask, or send an army.', if: S => S.honor >= 50 }, { do: 'roll', odds: 0.45, win: 'revolt_opens', lose: 'revolt_shut', why: 'If it shames them, they open the gate. If it doesn\'t, you must pay what they ask, or send an army.', if: S => S.honor < 50 }];
faced({
  id: 'revolt', kind: 'crisis', fired: 'engine', once: false, cooldown: 4, urgent: true, scene: 'wall',
  options: [
    { id: 'army', advocate: 'marshal', effects: [{ dread: 4 }] },
    { id: 'terms', advocate: 'chancellor', effects: [{ do: 'rebels_home' }] },
    { id: 'other', advocate: 'whisperer', effects: try_ },
  ],
}, 'revolts', [
  ['reeve', ours, {
    title: 'They have kept the locks', by: 'petitioner', name: 'The reeve, on a horse',
    text: `{p} has sent your reeve back. He came in facing the horse's tail, unhurt, with every key in {p} on a string round his neck. They have kept the locks. There's a letter pinned to him, and it's civil. From now on, it says, they'll be managing for themselves. The whole town has signed it. The second name on it is his wife's.`,
    a: {
      army: { label: 'Leave it to the army', hint: 'You will have to send one. This is only a promise.', line: 'Give me the roads back, and they\'ll be reasonable by the weekend.',
        outcome: `The reeve goes over the map for {marshal}: the lanes, the ford, the low bit of the wall. He comes to a house by the mill, and puts his thumb on it. "Not that one," he says. "If it can be helped."` },
      terms: { label: 'Let them choose a reeve', hint: 'Every town will want to, once one has.', line: 'It costs a salary and some pride. I\'ve costed the other thing.', effects: [{ gold: -50, scale: true }, { lords: -9 }],
        outcome: `They choose his wife. He's sent for, to do the accounts, and he goes home the way that he came, except that this time he sits facing the front. He says that she was always the one who understood it.` },
      other: { label: 'Send their keys back', hint: 'With nothing else. It might shame them. It might not.', line: 'They\'re expecting an army or a letter. They\'ve an answer ready to both.',
        outcome: `The keys go back on the same string. You don't put a note with them. The rider says that he hung them on the gate of {p}, and rang the bell, and then thought it best to come home.` },
    } }],
  ['forks', (S, c) => how(S, c.p) === 'spare', {
    title: 'At the head of it', by: 'petitioner', name: 'A letter, from a balcony',
    text: `The lord of {p} writes that {p} has risen against you, and that he is at the head of it. He wouldn't like you to misunderstand. He's at the head of it because the others are behind him, with forks. The taxes are a disgrace, he has been told to say. He asked if he could sit down. They said no.`,
    a: {
      army: { label: 'Leave it to the army', hint: 'You will have to send one. This is only a promise.', line: 'I\'ll bring him back if I can. I shan\'t break my heart over it.',
        outcome: `He writes again, by the same man. He does see that you must come. He only begs that you won't hurry on his account, since it has been pointed out to him that whoever is at the head of a thing gets there first.` },
      terms: { label: 'Let them off the year', hint: 'Your share of it, and his.', line: 'No taxes for a year. He\'ll scream. He\'s in no position to scream.', effects: [{ gold: -85, scale: true }, { lords: -4 }],
        outcome: `They carry him home on their shoulders. He can't put his nose out of doors now without being cheered, he writes, and he finds that he has started to say things. Last week he said something about you, and they gave him a goose.` },
      other: { label: 'Write to the forks', hint: 'Over his head. He will have to read it to them.', line: 'He can read. They can\'t. It\'ll all depend on how frightened he is.',
        outcome: `He has to hold it at arm's length, they tell you, because of the forks. He reads all of it out in a loud voice. When he comes to the part about himself he slows down.` },
    } }],
  ['counted', (S, c) => ['occupy', 'sack'].indexOf(how(S, c.p)) >= 0, {
    title: 'He had counted them in', by: 'petitioner', name: 'Sergeant Sorley, of the garrison',
    text: `They've let your garrison go. They walked out of {p} at dawn, in their shirts, in step. That was the sergeant's idea. People stood along both sides of the road, all the way to the bridge. No one threw anything. The sergeant wishes that they had. At the bridge an old man was counting them out. He had counted them in.`,
    a: {
      army: { label: 'Leave it to the army', hint: 'You will have to send one. This is only a promise.', line: 'You can\'t lose a place you took by force, and keep the next one.',
        outcome: `Sergeant Sorley asks if he can go back with it. All of them have asked. It isn't revenge, he says. They were there two years, some of them. One's got a dog there.` },
      terms: { label: 'Give them back their flag', hint: 'Every other town that you took will hear.', line: 'Let them have their bit of cloth. I shall go on taking a third.', effects: [{ lords: -9 }, { dread: -8 }, { honor: 2 }],
        outcome: `It's on the tower inside the hour. It had been in a flour bin, and it lets go a white cloud each time the wind gets up. The captain who took {p} for you asks if he may be excused from dinner.` },
      other: { label: 'Go there, and knock', hint: 'With one horse. They have opinions about you.', line: 'Go by daylight. Let them see your hands. Eat whatever they give you.',
        outcome: `The road is empty for the last five miles. All the way along it, people have taken in their washing. You get down at the gate, and find that you're counting how many times you knock.` },
    } }],
  ['envoy', S => again(S, 'revolts') > 0, {
    title: 'A foreign power', by: 'petitioner', name: 'Selma Strutt, of {p}',
    text: `Selma Strutt has come from {p} on the butter cart. She comes every Thursday. Today she's wearing a sash. {p} is a country now, she says, since Monday, and she is its ambassador. She has a letter to read you, and she'll need somewhere to be ambassador in. She'd thought of the stable. Then she'd like to get on, because the butter won't keep.`,
    a: {
      army: { label: 'Leave it to the army', hint: 'You will have to send one. This is only a promise.', line: 'It\'s half a day\'s ride, that country. I could be home for supper.',
        outcome: `"Is that war?" says Selma Strutt. {marshal} says that it is. She writes it down, and asks him how he spells his name. Then she goes out to the yard and sells the garrison its butter. She has put it up a penny.` },
      terms: { label: 'Sign a treaty', hint: 'Their own court, and their own market. For good.', line: 'It would be cheaper to rule them. We don\'t seem to have the knack.', effects: [{ gold: -65, scale: true }, { lords: -10 }],
        outcome: `She reads it through for tricks, and finds one, and tells you that it was a good one. {p} will pay its tax as a present, from one country to another. You're to send something back. They would like it to be a clock.` },
      other: { label: 'Pay a visit of state', hint: 'On the butter cart. She is going back at noon.', line: 'I\'ve been to a good many countries. I never saw one with only one pump.',
        outcome: `The border is a kitchen chair, in the middle of the road. A boy gets down off it and asks to see your papers. You haven't got any. Selma Strutt will vouch for you, she says. He looks at her sash, and goes to ask.` },
    } }],
]);
decision({
  id: 'revolt_opens', kind: 'chain', title: 'The gate is open', scene: 'village', speaker: 'none', urgent: true,
  text: (S, c) => ({
    reeve: `It did shame them. They had changed every lock in {p}, out of pride, and then found out that the only smith had made one key. It was in the reeve's own pocket. When the rider came with the string they'd been shut out of their own granary for three days. They have opened the gate. They'd be glad if it weren't talked about.`,
    forks: `He read it out, every word, with the forks against his back. It said that you'd heard the taxes were a disgrace, and you thought so too, and here was where the money went. There was a silence. They let him sit down. Then they sent you a rider to say that they'd like to talk about it, and could he please bring the figures.`,
    counted: `The old man who counts opens the gate himself. "One," he says. They take you round the town, and show you things. No one raises a voice. In the end there's a table in a yard, with bread on it, and a chair that nobody else will sit in. They're waiting to see if you'll ask whose it was.`,
    envoy: `They have received you, in the wool hall, as a foreign power. There was an anthem. It's a carol, with new words, and by the second verse half of them had gone back to the old ones. It fell to bits. A man laughed, and then he couldn't stop. They'll come home, they say, if you'll tell them what happens to whoever thought of it.`,
  })[c.v] || `They have opened the gate, and taken the bar off it, and carried the bar out to you, so that you can see it. Nobody seems to know who ought to speak first.`,
  options: [
    { id: 'drop', label: 'Let it drop', hint: 'All of it. The lords will ask you why.',
      effects: [{ do: 'rebels_home', done: true }, { commons: 6 }, { honor: 3 }, { lords: -8 }],
      advocate: 'warden', advice: { warden: 'They\'ve frightened themselves. Leave it there.' },
      outcome: `For a month they won't meet a soldier's eye in {p}. Then a woman sells one of them a cheese, at the right price, and swears at him for blocking the light, and it's over.` },
    { id: 'six', label: 'Ask for the ringleaders', hint: 'They will have to choose who.',
      effects: [{ do: 'rebels_home', done: true }, { dread: 6 }, { lords: 4 }, { commons: -5 }],
      advocate: 'marshal', advice: { marshal: 'Half a dozen. If it\'s free, they\'ll do it again.' },
      outcome: `They send you six. It's the six that they could spare. Two are over eighty, and one is a goose thief from another valley altogether. They've been wonderfully behaved. They want to know if there will be an outing.` },
  ],
});
decision({
  id: 'revolt_shut', kind: 'chain', title: 'No, thank you', scene: 'wall', speaker: 'none', urgent: true,
  text: (S, c) => ({
    reeve: `The keys have come back. They've been melted. It's a lump about the size of a loaf, and it was thrown over your own wall in the night. {marshal} finds that the interesting part. It's a good throw. It would have taken a machine.`,
    forks: `He got as far as the part about himself. After that, he writes, they took the letter and read it for themselves. It turns out that several of them can. They've sat him down now. They have sat him down on the outside of the gate, on a kitchen chair, tied to it, facing whichever way you're likely to come.`,
    counted: `A shutter opens over the gate, and an old man puts his head out. "One," he says, and shuts it. That's all. You stand there until it gets dark. In the morning, when they bring your horse, there is a mark in chalk on its side. It's a one, with a line through it.`,
    envoy: `He came back with a man in spectacles, who was perfectly civil. There's a form. It takes about three weeks. So Selma Strutt drove you home again. She had some butter over, and she sold it in your yard, so as not to waste the trip. She gave you their answer along with your change. It was no.`,
  })[c.v] || `The answer comes back in the hands of a small boy, who has learned it by heart. "No, thank you," he says. He waits to see if there's anything else. He's been told not to take a penny for it, and he's sorry about that.`,
  options: [
    { id: 'army', label: 'Then it\'s the army', hint: 'You will have to send one. Soon.',
      effects: [{ dread: 5 }],
      advocate: 'marshal', advice: { marshal: 'You tried it nicely. I\'ll be sure to mention it to them.' },
      outcome: `{marshal} has had the maps out since you left. You notice that no one is surprised, and that there's already hay on the carts.` },
    { id: 'pay', label: 'Pay what they ask', hint: 'They have put it up since yesterday.',
      effects: [{ do: 'rebels_home' }, { gold: -110, scale: true }, { lords: -8 }],
      advocate: 'chancellor', advice: { chancellor: 'It is extortion. It is also a good price.' },
      outcome: `They count it twice, in the open, on a door laid over two barrels. Then they take the bar off the gate and go back to work. It's the last that you hear of it, apart from the song.` },
  ],
});

// ---------------------------------------------------------------------------------------- the bank
const calls = S => again(S, 'bank_calls');
const sum = c => (c && c.n) || 200;
// The bank asks in the middle of a war with House Merrow as well. The war is another department.
const foes = S => status(S, 'merrow') === 'war';
// at most half of what the bank has asked for
const forgiven = [[300, 1e9, -150], [200, 300, -100], [100, 200, -50], [0, 100, -25]].map(x => ({ debt: x[2], if: (S, c) => sum(c) >= x[0] && sum(c) < x[1] }));
faced({
  id: 'bank_call', kind: 'crisis', fired: 'engine', once: false, cooldown: 3, urgent: true, scene: 'council',
  options: [
    { id: 'pay', advocate: 'chancellor', req: (S, c) => (S.res.gold < sum(c) ? 'There isn\'t that much in the chest.' : null), effects: [{ do: 'bank', k: 'pay' }] },
    { id: 'refuse', advocate: 'marshal', effects: [{ do: 'bank', k: 'refuse' }] },
    { id: 'offer', voice: 'chancellor', agenda: 'merrow', req: S => (foes(S) ? 'She doesn\'t bargain with her enemies.' : null), effects: forgiven, hidden: [{ later: 'bank_after', in: 2 }] },
  ],
}, 'bank_calls', [
  ['sallow', S => calls(S) === 0, {
    title: 'The small brass bell', by: 'merrow', name: 'Mister Sallow, of the Merrow Bank',
    text: (S, c) => (S.traitor && S.traitor.seat === 'chancellor' && S.traitor.struck ? `Mister Sallow was dismissed after the Feast. The bank has taken him on again, as Mister Swallow. `
      : foes(S) ? `Mister Sallow has come through both armies, with his own chair and a napkin on a stick. The war's another department. ` : `Mister Sallow has brought his own chair. Nobody had offered him one the last time. `) +
      `The bank has every confidence in you, he says. It would like ${sum(c)} gold of it back. He puts a small brass bell on your table. He's to ring it if he is refused. He doesn't know who comes. He has never had to.`,
    a: {
      pay: { label: 'Count it out', hint: 'He will stay until you have finished.', line: 'Pay it. It\'s half the debt gone, and I should sleep.',
        outcome: `He counts it once for the bank, and then again, you think, because he likes to. He is at the door with the box before he remembers the bell. He comes back for it, and carries it out by the clapper.` },
      refuse: { label: 'Let him ring it', hint: 'He would honestly sooner not.', line: 'Ring it. I\'ve got two hundred men who\'d like to meet whoever comes.',
        outcome: `It has a thin sort of sound. You both listen. Nobody comes. Mister Sallow turns it upside down, to see if it's broken, and finds that there's something engraved inside the rim. He gets out his glasses. "Two per cent," he reads.` },
      offer: { label: 'Let them count your barns', hint: 'A clerk in every granary. They would only be looking.', line: 'They take half off, and they count our barns for nothing. I can\'t find the catch.',
        outcome: `They come on the Monday: clean young men, one to a barn, each with a stool. They're no trouble at all. By the end of the month they know how many mice you have.` },
    } }],
  ['letter', S => calls(S) === 1, {
    title: S => 'Between the dog and the ' + (foes(S) ? 'war' : 'weather'), by: 'merrow', name: 'A letter from Lady Ysolde',
    text: (S, c) => `Lady Ysolde has written to you herself. It's five pages, and most of it is about her dog, who has died. On the third page, between the dog and the ${foes(S) ? 'war' : 'weather'}, there is a number. It's ${sum(c)}, with a line under it. She would like it by the end of the month. She hopes that you're eating. The dog was called Penny. She was fifteen.`,
    a: {
      pay: { label: 'Send it, with a note', hint: 'About the dog.', line: 'Send it all, and be nice about the dog. It costs nothing.',
        outcome: `The receipt comes by the next boat. Yours was the only letter that had mentioned Penny. She has made a mistake in the adding up, by one gold, in your favour. She has put her initials next to it.` },
      refuse: { label: 'Write about the weather', hint: 'Three pages. Don\'t mention the number.', line: 'Tell her it\'s been wet. She can read.',
        outcome: `You do it well. There's a good bit about hail. Her answer is a single line, in the middle of a clean sheet. "What a pity about your spring," it says. The new rate is on the back.` },
      offer: { label: 'Offer her the old landing', hint: 'The bank has wanted it for years. It is mostly mud.', line: 'It\'s thirty feet of mud and a post. If she wants it, let her want it.',
        outcome: `It's thirty feet of riverbank, with a post. No one has tied up there since your grandfather. She is so pleased with it that she sends you a puppy.` },
    } }],
  ['herself', S => calls(S) > 1, {
    title: 'The tops of his ears', by: 'merrow', name: 'Lady Ysolde',
    text: (S, c) => (foes(S) ? `Lady Ysolde has come herself, through both armies, in a hired cart. Nobody had liked to stop her. ` : `Lady Ysolde has come herself. She has a cold, and one small bag. `) + `"It's ${sum(c)} gold," she says. "I might have sent a man, but I wanted to see if you'd go red. Your father always did. The tops of his ears." She leans across the table to see. "No," she says, and writes that down.`,
    a: {
      pay: { label: 'Have the chest brought up', hint: 'She has brought someone to count it.', line: 'Pay her, and let her see how full the chest is. Then shut it.',
        outcome: `She has a girl with her who does it by ear. The girl shuts her eyes, and listens to it going into the box, all of it. "One's lead," she says. It is. You have to find her another.` },
      refuse: { label: 'Say no to her face', hint: 'She has come a long way to hear it.', line: 'Say it. She\'ll think more of you, and charge you for it.',
        outcome: `"Thank you," says Lady Ysolde. People do send her such long letters. She puts the rate up then and there, in front of you, and blows on the ink. Then she asks what there is for dinner.` },
      offer: { label: 'Owe her a favour', hint: 'She won\'t say what. She would like you to wonder.', line: 'A favour isn\'t even money. I don\'t know a cheaper way to owe.',
        outcome: `"I'll think of something," she says. She writes it on a card, and has you sign it. All it says is "One". She drops it into a purse, where it goes in among a great many other cards.` },
    } }],
]);
faced({
  id: 'bank_after', kind: 'chain', scene: 'harbour', when: S => !!status(S, 'merrow') && !foes(S),
  options: [{ id: 'bear', advocate: 'chancellor' }, { id: 'stop', advocate: 'marshal' }, { id: 'sly', advocate: 'whisperer' }],
}, 'bank_afters', [
  ['sallow', (S, c) => c.v === 'sallow', {
    title: 'To the sack', by: 'chancellor',
    text: `The bank's young men know what's in your barns, to the sack. So, it seems, does every merchant from here to the sea. They know that you'll run short before you do, and the price goes up the night before. This morning a cart in the market was selling barley at double, with your own seal on it. It had only been round the corner.`,
    a: {
      bear: { label: 'Pay the double', hint: 'It is your barley. Try not to think about it.', line: 'It\'s the price of a signature. I\'d pay it, and I\'d read the next one.', effects: [{ gold: -55, scale: true }, { grain: 8, scale: true }],
        outcome: `The young man on the stool outside holds the door for the cart, both ways. He ticks it off, going out, and he ticks it off again, coming in.` },
      stop: { label: 'Throw them out', hint: 'With their stools. The bank will put it on the bill.', line: 'I can have them on the road in ten minutes. Stools first.', effects: [{ debt: 100 }, { rel: -10, house: 'merrow' }, { commons: 5 }],
        outcome: `They go politely. One of them stops in the yard, and tells Cook that there's a bad sack at the back of the third row. She goes and digs it out. He was right. She thinks that he might have stayed.` },
      sly: { label: 'Show them a full barn', hint: 'Sand, with a foot of barley on the top.', line: 'They count sacks. They\'ve never once put a hand in one.', effects: [{ gold: 45, scale: true }, { honor: -5 }],
        outcome: `The price drops by a third in a week, and you buy. The young men write it all down. In the inns they say that there's never been such a harvest. An old man who remembers the last hungry year cries when he hears.` },
    } }],
  ['letter', (S, c) => c.v === 'letter', {
    title: 'Thirty feet of Merrow', by: 'chancellor',
    text: `The thirty feet of mud have a crane on them now, and a customs shed, and a small brass plate. Anything you send down the river pays there, by the foot. By midsummer, {chancellor} says, you'll have paid back what she let you off. After that it's all profit. The puppy has grown. It won't come when you call. It lies on the landing.`,
    a: {
      bear: { label: 'Pay by the foot', hint: 'It is legal. You signed it.', line: 'We gave it away with a ribbon on. One pays, and one learns.', effects: [{ gold: -65, scale: true }, { rel: 5, house: 'merrow' }],
        outcome: `The clerk in the shed gives you a rate for being local. On the first cold morning you see that someone has built the dog a kennel. It has a brass plate as well.` },
      stop: { label: 'Dig a new landing', hint: 'On your own mud. It will take all your timber.', line: 'It\'s a river. It\'s got more than thirty feet to it.', effects: [{ mat: -30, scale: true }, { rel: -8, house: 'merrow' }, { commons: 4 }],
        outcome: `It's fifty yards upstream, and it's twice as long, and the whole town has carried something to it. Lady Ysolde sends her congratulations. She has bought the bend just below it.` },
      sly: { label: 'Move the river', hint: 'About as far as you could throw a clerk.', line: 'I know a man who can do it. He did it once by accident.', effects: [{ gold: -35, scale: true }, { rel: -14, house: 'merrow' }, { lords: 5 }],
        outcome: `It takes a dozen men and one wet night. In the morning Merrow has a crane, a shed and a brass plate, in the middle of a field. The dog swims across to you. It stands there and shakes itself all over {chancellor}.` },
    } }],
  ['herself', (S, c) => c.v === 'herself', {
    title: 'She has thought of something', by: 'merrow', name: 'Lady Ysolde, by letter',
    text: `The card has come back. "One," it says, and there's your name. Lady Ysolde has thought of something. There is talk about the bank, all nonsense, and a queue outside. She'd like you to say in the market, on a Saturday, that your own money is there, and that you have never slept better. {whisperer} has made enquiries about the talk. It isn't nonsense.`,
    a: {
      bear: { label: 'Say it', hint: 'On a Saturday, so that they all hear.', line: 'If that bank goes, it takes half the North with it. Say your line.', effects: [{ honor: -8 }, { rel: 14, house: 'merrow' }, { gold: 50, scale: true }],
        outcome: `You say it well. The queue goes home. A widow called Susan Sedge stops you on the way back to your horse. She'd had her savings out already, in her apron. She has just been and put them in again.` },
      stop: { label: 'Send her card back', hint: 'You signed it. She will add it to the debt.', line: 'I\'d sooner you owed her money than that.', effects: [{ debt: 150 }, { rel: -12, house: 'merrow' }, { honor: 3 }],
        outcome: `She crosses out "One" and writes in a figure. The bank lasts, as it turns out, by about an afternoon. She was seen that day in the front window, eating a bun, slowly, where all of them could see her.` },
      sly: { label: 'Say what you know', hint: 'It would be over by the Monday.', line: 'I can prove it. It would be the end of her, and she\'d know who.', effects: [{ rel: -30, house: 'merrow' }, { power: -2, house: 'merrow' }, { commons: 7 }, { debt: -9999 }], hidden: [{ flag: 'bank_broke' }],
        outcome: `The first five hundred get their money, and the rest get a door. They come and thank you, the five hundred. The rest come, too. Lady Ysolde pays them off one by one, for years, out of her own plate and chairs.` },
    } }],
]);

// ---------------------------------------------------------------------------------------- what the neighbours want
const dues = c => (c && c.n) || 30;
const from = h => (S, c) => c.h === h;
// with the Baron under the ground, or in your cellar, it is his wife who comes
const away = S => !!(flag(S, 'ulric_dead') || flag(S, 'ulric_jailed'));
const rider = S => (away(S) ? 'Runa' : 'Baron Ulric');
faced({
  id: 'house_demand', kind: 'house', fired: 'engine', once: false, cooldown: 3, scene: 'wall',
  options: [
    { id: 'pay', advocate: 'chancellor', effects: [{ do: 'dues', why: 'They leave you alone for as long as you pay.' }, { lords: -5 }] },
    { id: 'no', advocate: 'marshal', effects: [{ lords: 4 }, { rel: -6, house: 'ctx' }] },
    { id: 'reply', advocate: 'whisperer' },
  ],
}, 'demands', [
  ['varkald', from('varkald'), {
    title: S => (flag(S, 'ulric_dead') ? 'His widow, on a horse' : flag(S, 'ulric_jailed') ? 'A note from downstairs' : 'He has come himself'), by: 'varkald',
    text: (S, c) => (flag(S, 'ulric_dead')
      ? `Runa Varkald has ridden up to your gate in her husband's boar-skin, which is too big for her. She wants ${dues(c)} gold a season, for the road. "He'd have told you a proverb," she says. She waits, to see if one will come. Her horse eats some of your ivy. "No," says Runa. "I never listened. It was something to do with a dog."`
      : flag(S, 'ulric_jailed') ? `Baron Ulric is still in your cellar, so it's his wife who has ridden up to the gate. She wants ${dues(c)} gold a season, for the road. He has sent her a note, to help, by the man who takes him his dinner. "A dog that pays for his dinner never gets bitten." Runa reads it twice. "He isn't paying for his," she says.`
      : `Baron Ulric has come up to the gate himself, to save the ink. He wants ${dues(c)} gold a season, for the road. You ask him what road. "Yours!" says the Baron, delighted. There is a proverb for it. "A dog that pays for his dinner never gets bitten." He goes over it again, moving his lips. He's wondering which one is the dog.`),
    a: {
      pay: { label: 'Pay for your own road', hint: 'Every season, for two years. They will hear about it.', line: 'It\'s less than a war. I\'ve a page here headed "War".',
        outcome: S => `It's counted in the saddle, out loud. "No hard feelings?" says ${rider(S)}, and waits, as though it were a real question.` },
      no: { label: 'Tell them no', hint: 'From the top of the wall, with everyone up there.', line: 'Say it from up here. Let them count helmets.',
        outcome: S => `${rider(S)} laughs, and has to hold on to the gate. Then the archers along the top get counted, with a finger, one by one, so that you'll be sure to see it being done.` },
      reply: { label: 'Send them a dog', hint: 'A small one. With a receipt on its collar.', line: 'I know a man with a dog. It has never liked anybody.', effects: [{ rel: 4, house: 'ctx' }, { lords: 3 }, { gold: -5 }],
        outcome: S => `It sleeps on ${rider(S)}'s bed now. It has bitten the steward, and both of the captains, and a Keeper's mule. When people at Irontor ask what's to be done about your dues, they are told to go and ask the dog.` },
    } }],
  ['merrow', from('merrow'), {
    title: 'Only to give an idea', by: 'merrow', name: 'A letter from House Merrow',
    text: (S, c) => `House Merrow feels for you. It says so twice. It has noticed ${few(S) ? 'how short your border has become, and how little is left' : 'what a long border you have, and how little there is'} behind it. It has worked out what that would cost to insure. It's ${dues(c)} gold a season, or three per cent. There's a drawing enclosed, of your barns on fire. It's only to give an idea.`,
    a: {
      pay: { label: 'Take out the policy', hint: 'Every season, for two years.', line: 'Three per cent is fair. It\'s a fair price for a disgraceful thing.',
        outcome: S => `It comes with a seal the size of a saucer. You're covered for fire, flood, and ${away(S) ? 'dragons' : 'Baron Ulric'}. {chancellor} has found the back of it, where it says that you aren't covered for Merrow.` },
      no: { label: 'Decline, with thanks', hint: 'They will keep the file open.', line: 'Keep the drawing. It shows which way they\'d come.',
        outcome: `They quite understand. They'd be glad to have the drawing back, if you have finished with it. They may want it, they say, to compare.` },
      reply: { label: 'Offer to insure theirs', hint: 'Heron\'s Quay is made of wood. It has been noticed.', line: 'I can find someone who draws. He does a lovely smoke.', effects: [{ dread: 5 }, { lords: 5 }, { rel: -8, house: 'ctx' }],
        outcome: `You quote them the same rate for the quay, and send a drawing. The smoke is beautiful. You've had them put in a small figure at an upper window, with a ledger. Their answer is ten days late. It offers you a discount.` },
    } }],
  ['dravane', from('dravane'), {
    title: 'Over her shoulder', by: 'dravane', name: 'A letter from Queen Seraphine',
    text: (S, c) => (flag(S, 'dragon_used') || flag(S, 'dragon_burned') ? `It's in her own hand, and it's late at night, by the look of it. "I'm told to ask you for ${dues(c)} gold a season. My treasurer had put in a line here about Nightjar. I have taken it out. You know how that line goes, and so do I. Seraphine." The place where it was has been scratched right through the paper.`
      : `It's in her own hand, and it's late at night, by the look of it. "I'm told to ask you for ${dues(c)} gold a season. I'm told to sound as if I might burn something. Please imagine that I have. My treasurer is reading this over my shoulder, and he wants me to say that Nightjar gets through two oxen a day. It's three. Seraphine."`),
    a: {
      pay: { label: 'Send the money', hint: 'Every season, for two years.', line: 'It\'s oxen. Tell the lords that we are paying for oxen.',
        outcome: `The receipt is in the treasurer's writing, with the date, and the weight. At the bottom, small, there's another line in hers. "I'd hoped that you wouldn't."` },
      no: { label: 'Write back "No"', hint: 'She will not argue about it.', line: 'She\'ll respect it. I don\'t say that it will help.',
        outcome: `The answer comes inside a week. "Thank you. He has stopped reading over my shoulder. He has gone to count my spears."` },
      reply: { label: 'Send her an ox', hint: 'One. With a ribbon on it.', line: 'Send a thin one. She\'ll see the joke, and the treasurer won\'t.', effects: [{ rel: 10, house: 'ctx' }, { gold: -10 }, { lords: -2 }],
        outcome: `It comes home at the end of the month, fatter than it went, with the ribbon washed. "He won't eat it," she writes. "He follows it about. I'm now feeding both of them. The treasurer has gone to lie down."` },
    } }],
  ['sarn', from('sarn'), {
    title: 'Page twelve', by: 'sarn', name: 'A letter from Dawnspire',
    text: (S, c) => `There are sixteen pages of it. "In the beginning," it says, "the fire asked for nothing." On page three it asks for candles, and on page eight for a roof. By page twelve it is asking for ${dues(c)} gold a season, from those who have been slow to say thank you. The Lantern Host, it adds, will be passing your way.`,
    a: {
      pay: { label: 'Say thank you', hint: 'Every season, for two years.', line: 'I\'d pay it out of plain exhaustion. I have read all sixteen.',
        outcome: `The Luminary gives it away at his own gate, on the afternoon that it gets there, to whoever is standing in the queue. The captain of the Lantern Host has written separately. Could you send the next one straight to him?` },
      no: { label: 'Say that you\'re busy', hint: 'The Lantern Host won\'t be.', line: 'Two words will do. They\'ve used up all the others.',
        outcome: `They ring for you at Dawnspire now, on Sundays, by name. It's what they do for people who are ill. You have had some kind letters from strangers. One of them enclosed a tonic.` },
      reply: { label: 'Send back sixteen pages', hint: '{warden} has one by heart. It is about gutters.', line: 'Answer him in kind. I\'d love to know who gives up first.', effects: [{ keepers: 5 }, { rel: 5, house: 'ctx' }, { lords: -3 }],
        outcome: `The Luminary reads it standing up, to the end, and reads some of it out to his cook. He has marked two places where he thinks that you're wrong, and one where he was. He doesn't mention the money. The Lantern Host does.` },
    } }],
  ['hollin', from('hollin'), {
    title: 'On bark', by: 'petitioner', name: 'A man of Thane Rowan\'s',
    text: (S, c) => `The letter from {leader} is on a piece of bark. "You cut our trees. ${dues(c)} gold." That's all of it. {chancellor} has turned it over, to find the rest, and there's only more bark. The man who brought it is waiting in the hall, counting your rafters. Now and then he puts a hand flat on one, as you would with a horse.`,
    a: {
      pay: { label: 'Pay for the trees', hint: 'Every season, for two years.', line: 'We did cut them. I have the invoices, I\'m afraid.',
        outcome: `The receipt is on bark, too. It says, "Yes."` },
      no: { label: 'Say they were yours', hint: 'It depends where one stands.', line: 'It was our side of the stream. The stream\'s moved.',
        outcome: `It's a long letter, for once, and it's very reasonable. A week later a carter sees it at the edge of the wood, on an oak, facing you. They'd used an arrow.` },
      reply: { label: 'Answer in five words', hint: '"Then help me plant some."', line: 'Six words is a speech, up there. He must be furious. Be short.', effects: [{ rel: 12, house: 'ctx' }, { mat: -12, scale: true }, { lords: -3 }],
        outcome: `He comes himself, with a spade, and two hundred saplings in wet sacks. For three days you plant them side by side, and he doesn't speak. On the last evening he pulls one of yours up, and puts it in again. "Deeper," says {leader}.` },
    } }],
  ['lanternford', from('lanternford'), {
    title: 'It carried by one', by: 'lanternford', name: 'The minutes of Lanternford',
    text: (S, c) => `Lanternford has voted you a road levy, of ${dues(c)} gold a season. It carried by one. They've enclosed the minutes, all ninety pages, with the speeches. Alderman Fisk spoke against it for an hour. He said that you seemed to be doing your best. There was a motion to add an apology, and that fell. There was a motion to break for pies.`,
    a: {
      pay: { label: 'Pay the levy', hint: 'Every season, for two years.', line: 'It was properly moved and seconded. It would be rude not to.',
        outcome: `They have voted you their thanks, and that carried by one as well. It was the same one. {whisperer} has found out his name, in case it is ever wanted.` },
      no: { label: 'Send it back unread', hint: 'They will have to vote on what to do.', line: 'It will take them till autumn to be offended.',
        outcome: `They hold a debate on whether it was unread or only unanswered. Then they vote to be insulted. Alderman Fisk asks for it to be put down that he, personally, wasn't.` },
      reply: { label: 'Move an amendment', hint: 'You haven\'t got a vote. Neither had the road.', line: 'Page sixty-one. Anybody may, if the road\'s his. I checked.', effects: [{ rel: 9, house: 'ctx' }, { gold: 15, scale: true }, { lords: -3 }],
        outcome: `It goes to a committee. The committee goes to inspect the road, and falls into it. They have withdrawn the levy, for now, and voted you a wheelbarrow, and a sum for gravel.` },
    } }],
  ['stonekin', from('stonekin'), {
    title: 'It is Friday', by: 'stonekin', name: 'Two of the Stonekin',
    text: (S, c) => `Two of the Stonekin came into your hall on Tuesday. They had brought their own stools. They sat down, and said that it was ${dues(c)} gold a season, and they haven't spoken since. It is Friday. {chancellor} has asked them what it's for. They talked it over, with their mouths shut, for most of an hour. "You know," said the older one.`,
    a: {
      pay: { label: 'Pay, and don\'t ask', hint: 'Every season, for two years.', line: 'I looked it up. I found nothing, and I didn\'t like how much nothing.',
        outcome: `They stand up, both together. The older one puts his hand on your head, as if he were checking that it was on, and they take their stools and go.` },
      no: { label: 'Say that you don\'t know', hint: 'It is the truth. They will think it over, for years.', line: 'If they won\'t say, they don\'t get. Stools and all.',
        outcome: `The younger one takes a hammer out of his coat, and gets down, and cuts a short line in your floor, next to a great many other short lines. You had always thought that it was the pattern.` },
      reply: { label: 'Fetch a stool', hint: 'Sit opposite them. Say nothing.', line: 'I have watched them for days. The left one\'s weakening.', effects: [{ rel: 10, house: 'ctx' }, { lords: -2 }, { honor: 2 }],
        outcome: `It lasts until Sunday night. Then the older one gets up, with a noise like a gate, and puts a small grey stone in your hand, and closes your fingers over it. {chancellor} keeps it on the desk. No one knows whether you won.` },
    } }],
  ['fens', from('fens'), {
    title: 'A list of prices', by: 'fens', name: 'A letter from Cutter Maud',
    text: (S, c) => `Cutter Maud has sent you a list of prices. Not to be robbed at all is ${dues(c)} gold a season. Not to be robbed on Sundays is five. For ten she'll rob you, but she'll knock. For fifteen she'll rob the people next door, and let you watch. There's a border of eels all round it. "We are a family business," it says, underneath.`,
    a: {
      pay: { label: 'Not at all, please', hint: 'Every season, for two years.', line: 'It\'s cheaper than she is. I\'ve kept the figures.',
        outcome: `You get a certificate. It has more eels on it. {chancellor} would have put it in a drawer, but Cook says that it ought to go up on the river door, on the outside, where they can read it.` },
      no: { label: 'Nothing, thank you', hint: 'She will take it as an invitation.', line: 'I\'ll put some men on the river. They can knock, too.',
        outcome: `"Suit yourself, love," she writes. There's a small parcel with it. It's your own seal. You hadn't known that it was gone.` },
      reply: { label: 'Ask about next door', hint: 'For fifteen. It would only be looking.', line: 'Heron\'s Quay is next door, if you squint.', effects: [{ gold: -15 }, { rel: 8, house: 'ctx' }, { rel: -7, house: 'merrow' }, { gold: 20, scale: true }],
        outcome: `She does Heron's Quay on the Thursday, and she has saved you a place in the boat. You don't go. In the morning there's a silver candlestick on the river step, with a label tied on it. "Commission," it says.` },
    } }],
]);

// ---------------------------------------------------------------------------------------- the river
const raids = S => again(S, 'raids');
faced({
  id: 'reavers', kind: 'house', fired: 'engine', once: false, cooldown: 3, scene: 'harbour', when: (S, c) => !c || !c.p || S.prov[c.p].owner === 'player',
  options: [
    { id: 'let' },
    { id: 'fight', advocate: 'marshal', effects: [{ do: 'roll', odds: 0.6, win: 'landing_won', lose: 'landing_lost', why: 'If you win, she goes home with nothing, and you may keep her boats. If you lose, they take the grain, and the landing too.' }] },
    { id: 'talk', advocate: 'whisperer' },
  ],
}, 'raids', [
  ['first', S => raids(S) === 0, {
    title: 'You will be the new one', by: 'fens',
    text: `There are flat boats on the mud at {p}, and your barn door is going into one of them. Cutter Maud is up on the bank, with a list, having a lovely morning. "You'll be the new one!" she shouts. "We did your father every autumn. He used to leave it out for us, in the end. It saved him the locks."`,
    a: {
      let: { label: 'Let her get on', hint: 'She takes about what the rats do.', effects: [{ grain: -8, scale: true }, { gold: -10, scale: true }, { rel: 4, house: 'fens' }],
        outcome: `They're done by noon. The door won't fit in the boat, so she leaves it. There's a receipt on it, in chalk. She has put down everything that she took. She has put down two hams that she didn't take. "Ask your cook," it says.` },
      fight: { label: 'Fight at the landing', hint: 'It is mud to the knee. They were born in it.', line: 'They\'ve got sacks in both hands. It won\'t get better than that.',
        outcome: `The captain forms up a line on the landing. It's a good straight line. It begins to go down, slowly, at the left-hand end.` },
      talk: { label: 'Ask her in to breakfast', hint: 'Have the silver counted first.', line: 'She robs everybody. Think what she must have seen.', effects: [{ grain: -6 }, { rel: 14, house: 'fens' }, { lords: -5 }],
        outcome: `She eats for three. She tells you what Heron's Quay had in this year, and where they keep it, and which clerk drinks. After she has gone you count the silver, and it's all there. It takes you until dinner to miss the chair.` },
    } }],
  ['second', S => raids(S) === 1, {
    title: 'She hates to complain', by: 'fens',
    text: S => `Cutter Maud has come back to {p} to complain. That barley she took off you last autumn was damp. One of the hams was mostly bone. She has brought it back, in a sack, for you to see. ` +
      (chose(S, 'reavers') === 'talk' ? `She'd thought that you and she were friends. ` : chose(S, 'reavers') === 'fight' ? `People got hurt for that ham. ` : `You couldn't have been nicer about it, and she hates to say anything. `) +
      `She'd want better this year. Otherwise she may have to go somewhere else.`,
    a: {
      let: { label: 'Give her the good barley', hint: 'It is at the back. You had been saving it.', effects: [{ grain: -8, scale: true }, { gold: -10, scale: true }, { rel: 5, house: 'fens' }],
        outcome: `She bites a grain, and nods, and they load up. On her way out she tells your reeve what's wrong with his barn. The floor wants a slope. He's livid. By spring he has put one in, and you've not had a damp sack since.` },
      fight: { label: 'Fight at the landing', hint: 'She has brought more people. She thought that you might.', line: 'I\'ve put planks down. I\'ve been looking forward to this.',
        outcome: `Maud blows a whistle. Nothing happens. She says a word, and shakes the spit out of it, and blows it again, and all along the bank the reeds stand up.` },
      talk: { label: 'Argue about the ham', hint: 'It was a good ham. You remember it.', line: 'Say it\'s how she kept it. Go on. She\'d argue with a drain.', effects: [{ grain: -10, scale: true }, { gold: 20, scale: true }, { rel: 7, house: 'fens' }, { lords: -4 }],
        outcome: `Both sides sit down on the bank to listen. You give way on the ham, and she gives way on the barley, and in the end she pays you for all of it. She's out past the reeds before you hear her say, "Hang on."` },
    } }],
  ['third', S => raids(S) === 2, {
    title: 'It is her first', by: 'fens',
    text: `Cutter Maud has got a child by the hand. "This is Sal," she says. "She's seven. It's her first." The rest of them have been told to wait in the boats. Sal comes up the bank at {p} with a sack, takes her time, and points at your horse. "Not the horse, love," says Maud. "You start with a chicken." Sal doesn't want a chicken.`,
    a: {
      let: { label: 'Let Sal choose', hint: 'The others will take the wheat while she does.', effects: [{ grain: -8, scale: true }, { gold: -10, scale: true }, { rel: 8, house: 'fens' }, { commons: 2 }],
        outcome: `She goes round everything twice. What she wants is the weathercock. In three hundred years no thief has ever thought of it. It takes six men an hour to get it down. Maud has to turn away. "That's her mother all over," she says.` },
      fight: { label: 'Fight at the landing', hint: 'In front of Sal.', line: 'They\'re all sitting down. In boats. I\'m only pointing it out.',
        outcome: `Maud puts two fingers in her mouth, and Sal is picked up, and goes back over the heads of thirty people, from hand to hand, from boat to boat, still holding the sack, with her mouth open, so as not to miss anything.` },
      talk: { label: 'Give her the chicken', hint: 'As a present. Say that it bites.', line: 'Give it to her with a bow. See what that does to the old woman.', effects: [{ grain: -5 }, { rel: 14, house: 'fens' }, { lords: -4 }, { honor: 2 }],
        outcome: `Sal puts it down again. If it's a present, she says, then it doesn't count. Her chin has started to go. Maud takes you by the arm, and walks you round behind the barn. "Now you've gone and spoiled it for her," she says.` },
    } }],
  ['fourth', S => raids(S) > 2, {
    title: 'It went too well', by: 'fens',
    text: `Cutter Maud isn't robbing you this year. She has robbed Heron's Quay, and it went too well. The boats are so low that they've stuck, on the mud at {p}. There are bales of wool, and wheat, and a clock, and a gentleman in a nightshirt, who keeps telling everyone that he is with the bank. "You'd be doing me a favour," says Maud.`,
    a: {
      let: { label: 'Lend her your barn', hint: 'Until the spring. Merrow will be asking everybody.', effects: [{ rel: 12, house: 'fens' }, { rel: -8, house: 'merrow' }, { grain: 10, scale: true }, { honor: -3 }],
        outcome: `She comes back for it in the spring. She leaves you the clock, for your trouble. She has forgotten about the gentleman. He's been doing the accounts for you in the end stall, since about the new year, and he'd rather not go home.` },
      fight: { label: 'Take it off her', hint: 'They can\'t row. They can still fight.', line: 'They\'re stuck. We\'re not. When will that ever happen again?',
        outcome: `"Well, that's not neighbourly," says Cutter Maud. She hands the clock to the gentleman in the nightshirt, and asks if he'd mind holding it for a minute, and takes off her rings.` },
      talk: { label: 'Buy it cheap', hint: 'It has names on it. They come off with lemon.', line: 'It\'s a good price. It\'s always a good price, from her.', effects: [{ gold: -35, scale: true }, { grain: 22, scale: true }, { mat: 18, scale: true }, { rel: -14, house: 'merrow' }],
        outcome: `The gentleman is thrown in. You send him home on the Thursday, in a clean shirt. On the Monday there's a letter from Lady Ysolde. She hears that you've come into some wool. She asks after the clock.` },
    } }],
]);
decision({
  id: 'landing_won', kind: 'chain', title: 'Fair cop', scene: 'harbour', speaker: 'fens', urgent: true,
  text: `Cutter Maud is sitting on a sack of your wheat with her hands tied, getting her breath. Three of the boats got away. The rest of her people are helping yours to put out the barn, since they're here. "Fair cop," she says. "That's one to you." If it's hanging, could you tell her now? Only she has left something on the stove.`,
  options: [
    { id: 'bill', label: 'Send her home. Bill her', hint: 'It has every autumn on it, back to your father.',
      effects: [{ gold: 30, scale: true }, { rel: 6, house: 'fens' }, { lords: -4 }],
      advocate: 'chancellor', advice: { chancellor: 'I\'ve had it ready for years. I never thought I should send it.' },
      outcome: `She goes down it line by line, with her thumb. She disputes a goose. Then she pays, and that's what frightens {chancellor}. She has it on her. It's in a purse, and the purse has your grandmother's initials on it.` },
    { id: 'boats', label: 'Keep the boats', hint: 'She can walk home. It is all water.',
      effects: [{ mat: 20, scale: true }, { dread: 4 }, { rel: -10, house: 'fens' }],
      advocate: 'marshal', advice: { marshal: 'No boats, no visits. For a year or so.' },
      outcome: `She goes off along the river bank with her skirts tied up, singing. You have the boats dragged into the yard and turned over. All of them, on the bottom, have another man's name.` },
  ],
});
decision({
  id: 'landing_lost', kind: 'chain', title: 'They have taken the landing', scene: 'harbour', speaker: 'marshal', urgent: true,
  text: `They have gone, and they've taken the landing. It isn't only what was on it. It's the landing: posts, planks, the bell, and the bench where the old men sit. {marshal} found the captain up to his chest in the river, where it used to be, still facing the front. His men are all alive. A few of them have been relieved of their trousers.`,
  options: [
    { id: 'write', label: 'Build another', hint: 'Higher up. With a gate on it.',
      effects: [{ grain: -10, scale: true, done: true }, { gold: -20, scale: true }, { loseMen: 0.03 }],
      outcome: `It's finished by the spring. On the first morning there is a parcel on it, wrapped in sailcloth. It's the trousers. They have been let out, at the back, and pressed.` },
    { id: 'ask', label: 'Ask for it back', hint: 'You will have to go down there. She will enjoy it.',
      effects: [{ grain: -10, scale: true, done: true }, { lords: -4 }, { rel: 9, house: 'fens' }],
      advocate: 'whisperer', advice: { whisperer: 'She likes people who come and ask. Hardly anybody has the nerve.' },
      outcome: `It's in front of her house, with the old men's bench on it, and she's sitting there. She moves up. You can have it back, she says, only there's this view. You stay to supper. In the morning they float it home, bell and all.` },
  ],
});

// ---------------------------------------------------------------------------------------- the handcart
decision({
  id: 'liora_leaves', kind: 'story', title: 'Dear', scene: 'dawn', speaker: 'liora', order: 5, urgent: true,
  trigger: S => S.t >= 8 && S.t <= 26 && home(S) && S.estates.commons < 30 && S.dread >= 55 && !late(S),
  text: `A wheel is squeaking in the yard, at three in the morning. It's Liora, with a handcart, and the almshouse keys on her belt. "A woman wouldn't let me hold her baby today," she says. "Because of whose sister I am." She's going up the north road, to the villages that have no fires. She did write you a note. It says "Dear", and stops.`,
  options: [
    { id: 'gate', label: 'Lift the gate for her', hint: 'It sticks on the left. It takes two people.',
      effects: [{ liora: 'rebel' }, { commons: 4 }, { lords: -3 }], hidden: [{ flag: 'liora_left', v: 'gate' }, { inc: 'bond' }],
      outcome: `"Don't help me," says Liora. You lift, and she pushes. You can hear the wheel all the way down to the bridge. Then it stops. You stand there with your hand on the gate. It starts again. She was only changing hands.` },
    { id: 'right', label: 'Tell her that she\'s right', hint: 'She is. You weren\'t going to do anything about it.',
      effects: [{ liora: 'rebel' }, { honor: 4 }, { dread: -4 }], hidden: [{ flag: 'liora_left', v: 'right' }],
      outcome: `"I know I'm right," says Liora. "I'm always right. It's horrible. I wanted you to be." She hits you on the arm, hard, and this time she doesn't hold on to it.` },
    { id: 'terms', label: 'Ask what it would take', hint: 'She will want it in writing. She has a pencil.',
      effects: [{ do: 'hold', k: 'laws', for: 4 }, { commons: 12 }, { dread: -12 }, { lords: -9 }], hidden: [{ flag: 'liora_terms' }, { inc: 'bond' }],
      outcome: `She writes it on the back of the note, against the side of the cart. It's the bread, the taxes, and the cells. You sign. "Go back on it," says Liora, "and I won't bring a cart. I'll run." You carry in the onions.` },
    { id: 'order', label: 'Order her to stay', hint: 'You are the {ruler}. It works on everybody else.',
      effects: [{ liora: 'rebel' }, { dread: 4 }, { commons: -5 }], hidden: [{ flag: 'liora_left', v: 'order' }],
      outcome: `"Or what?" says Liora. "Go on. You know what happens. You've done it to all of them. Say it to me." You open your mouth. She waits, and Liora has never waited for anything. "Right," she says, and picks up the handles.` },
  ],
});
decision({
  id: 'liora_comes_back', kind: 'story', title: 'Mind his head', scene: 'kitchen', speaker: 'liora', order: 5, urgent: true,
  trigger: S => !!(S.liora && S.liora.role === 'rebel') && !!flag(S, 'liora_left') && !flag(S, 'chose_fire') && S.estates.commons >= 45 && S.t - seen(S, 'liora_leaves') >= 3 && !late(S),
  text: `You didn't hear her come. The wheel doesn't squeak any more. Liora is in the kitchen, with her coat on, eating a pie from the middle. "I'm not back," she says. "I came up through Tallow Row. A woman gave me her baby to hold, while she found her key. I said, 'Do you know whose sister I am?' And she said, 'Mind his head.'"`,
  options: [
    { id: 'plate', label: 'Get the other fork', hint: 'It is a large pie. It was meant for the council.',
      effects: [{ liora: 'court' }, { commons: 6 }, { grain: -5 }], hidden: [{ flag: 'liora_home', v: 'plate' }, { inc: 'bond' }],
      outcome: `She talks until it's light. She has pulled a calf. She has been bitten by a priest. She was wrong about onions. "You look awful," says Liora. "Has nobody been rude to you?" She takes off her coat, to do it properly.` },
    { id: 'note', label: 'Show her the note', hint: '"Dear." You have had it in your pocket.',
      effects: [{ liora: 'court' }, { honor: 4 }, { commons: 3 }], hidden: [{ flag: 'liora_home', v: 'note' }, { inc: 'bond' }],
      outcome: `It doesn't take her long to read. She pulls a pencil out of her hair, and writes the rest of it, with her arm round it so that you can't see. It goes on to the back. You're not to open it until she's dead.` },
    { id: 'ask', label: 'Ask how long she\'s staying', hint: 'She will tell you.',
      effects: [{ liora: 'court' }, { commons: 5 }, { dread: -4 }, { lords: -2 }], hidden: [{ flag: 'liora_home', v: 'ask' }],
      outcome: `"Until you're horrible again," says Liora. She has left the handcart by the back door, packed, where you'll both have to walk round it. It's there for a month. Then you see that Cook has started keeping the potatoes in it.` },
  ],
});

// ---------------------------------------------------------------------------------------- second winds
decision({
  id: 'wind_company', kind: 'story', title: 'The pie cart', scene: 'dawn', speaker: 'petitioner', speakerName: 'Sid Sprague, who sells pies', order: 70,
  trigger: S => S.t >= 6 && ((S.stats.lost || 0) > 0 || (S.stats.battlesLost || 0) >= 2) && !late(S),
  text: `Eighty men have marched in at the south gate, in step. They were killed last year. You have paid their widows. The captain had fallen on the first morning, and the next man up was Sid Sprague, who drives the pie cart, and couldn't read the map, and was ashamed to say so. They've been to the sea. Two of the widows have married again.`,
  options: [
    { id: 'captain', label: 'Give Sid the company', hint: 'He would sooner have his cart.',
      effects: [{ unit: 'spears', n: 2, xp: 2 }, { lords: -4 }], hidden: [{ flag: 'sid_captain' }],
      advocate: 'marshal', advice: { marshal: 'He took eighty men to the sea and brought back eighty. I can\'t do that.' },
      outcome: `He'll do it, so long as someone else does left and right. They'll follow him anywhere, the men say. They've proved it. He has them drilling round the pie cart now, since it is what they're used to.` },
    { id: 'home', label: 'Send them home first', hint: 'The widows can keep the money.',
      effects: [{ unit: 'spears', n: 1, xp: 2 }, { commons: 9 }, { gold: -10, scale: true }],
      advocate: 'warden', advice: { warden: 'Let them knock on their own doors. I\'d walk ahead of the two, though.' },
      outcome: `The two of them go to supper with their wives and the new husbands. One is back in barracks by eight. The other stays on. There's such a lot to do, he says, with the cows, and he and the husband get along.` },
    { id: 'money', label: 'Ask for the money back', hint: 'Eighty widows who aren\'t.',
      effects: [{ unit: 'spears', n: 2, xp: 2 }, { gold: 40, scale: true }, { commons: -5 }],
      advocate: 'chancellor', advice: { chancellor: 'It was paid for a death. There has been no death. It could not be clearer.' },
      outcome: `Most of them bring it in the same purse. It hasn't been opened. One has spent hers on a stone, with his name on, and a border. It's good work. He goes to see it on Sundays, and he has started to bring flowers.` },
  ],
});
decision({
  id: 'wind_grain', kind: 'story', title: 'A sack a month', scene: 'village', speaker: 'petitioner', speakerName: 'Sibyl Scrope, of Reedwick', order: 70,
  trigger: S => S.t >= 6 && (S.stats.hunger || 0) >= 2 && !late(S),
  text: `Sibyl Scrope is ninety. Her mother starved in a hungry year, and Sibyl has bought a sack of barley every month since. It fills the house. She sleeps on it. "This is it, isn't it?" she says at your gate. "This is the one." You can have it all. But there's a list of everybody who ever called her mad, and they get none.`,
  options: [
    { id: 'list', label: 'Agree to the list', hint: 'It is long. The baker is on it, and most of Reedwick.',
      effects: [{ grain: 45, scale: true }, { commons: -3 }, { honor: -3 }],
      advocate: 'chancellor', advice: { chancellor: 'It\'s her barley. I\'d feed the ones who are left and thank her.' },
      outcome: `She stands beside the cart with a pencil. Some of them had only said it once, as children. A man of eighty is sent to the back, and then home. He'd been the first to say it. He was sweet on her at the time.` },
    { id: 'carts', label: 'Take it, and thank her', hint: 'You are the crown. She is ninety.',
      effects: [{ grain: 50, scale: true }, { commons: 5 }, { honor: -7 }, { dread: 4 }],
      advocate: 'marshal', advice: { marshal: 'There are children eating bark. I\'ll carry her out myself, chair and all.' },
      outcome: `It takes two days. When the last sack goes she's sitting in the middle of the floor, on a chair, in a big empty room with good windows. She hadn't known about the windows. She asks one of the carters what year it is.` },
    { id: 'me', label: 'Ask to go on it', hint: 'You thought so too, just now, at the gate.',
      effects: [{ grain: 38, scale: true }, { commons: 7 }, { lords: -4 }], hidden: [{ flag: 'on_sibyls_list' }],
      outcome: `"Cheek," says Sibyl Scrope, and writes you down. You get none, and she comes to watch. The others go and say sorry to her, one by one, and she crosses them off. She takes her time. She has never had such visitors.` },
  ],
});
decision({
  id: 'wind_benches', kind: 'story', title: 'The same morning', scene: 'hall', speaker: 'none', order: 70,
  trigger: S => S.t >= 6 && S.estates.commons < 40 && S.estates.lords < 40 && S.estates.keepers < 40 && !late(S),
  text: `The commons, the lords and the Keepers have each sent people to tell you that they can't stand you. By mistake they've all been given the same morning. They have been shut in one room for three hours, on two benches, since your last visitor was a bore. You've got as far as the door, and you can hear them through it. They're laughing.`,
  options: [
    { id: 'leave', label: 'Go away on tiptoe', hint: 'Whatever it is, they are doing it by themselves.',
      effects: [{ commons: 7 }, { lords: 7 }, { keepers: 7 }, { dread: -5 }],
      advocate: 'whisperer', advice: { whisperer: 'They\'ve found something that they agree about. Don\'t go in and spoil it.' },
      outcome: `By evening they have settled the tithe, the Reedwick water, and a wedding. They come out with one complaint instead of three. It's a good deal longer, and all of them have signed it. The spelling's better, too.` },
    { id: 'beer', label: 'Send in a barrel', hint: 'And a ham. Say it is from the porter.',
      effects: [{ gold: -30, scale: true }, { commons: 9 }, { lords: 8 }, { keepers: 8 }],
      advocate: 'warden', advice: { warden: 'Beer. And a third bench, for pity\'s sake. There\'s a Keeper on Lord Garrick\'s knee.' },
      outcome: `At midnight they are still in there, and Lord Garrick is doing your walk. A tanner says that you do have a point about the drains, and is shouted down. They thank the porter, going out. He's had to be told what for.` },
    { id: 'in', label: 'Go in', hint: 'They will stop.',
      effects: [{ commons: 6 }, { lords: 5 }, { keepers: 6 }, { honor: 5 }], hidden: [{ flag: 'sat_on_bench' }],
      outcome: `They stop. There's nowhere to sit. Then Lord Garrick moves up, and pulls a tanner along by the sleeve, and there's about a foot of bench. "Go on, then," says the tanner. "What are you here to complain about?"` },
  ],
});

wall({ who: 'Peverell', when: S => !!flag(S, 'peverell_salt'), text: 'Lord Peverell has come, with his chest wrapped up. He has brought the salt. He thought that it ought to be here.' });
wall({ who: 'Sid Sprague', when: S => !!flag(S, 'sid_captain'), text: 'Sid Sprague has eighty men on the wall. He showed them which way was north, and they turned him round.' });
wall({ who: 'Sibyl Scrope', when: S => !!flag(S, 'on_sibyls_list'), text: 'Sibyl Scrope has been carried up in her chair. She has brought the list. There\'s only you left on it.' });
wall({ who: 'Sunniva', when: S => !!flag(S, 'met_sunniva'), text: 'Sister Sunniva is here with her crock. She has tipped out the ash, and filled it with stones to throw.' });
wall({ who: 'Stroud', when: S => chose(S, 'rising_beaten') === 'write', text: 'Sergeant Stroud has the left side of the gate. His sister isn\'t speaking to him. She is standing next to him.' });
