// Behind your own walls: what the court has to settle while somebody is camped outside, when the last of the barley is gone, and
// when the mist stands a season away from one of your towns. SPOILERS in tone, none in fact.
//
//   ring_day      raised once a season for as long as a house or the rebels besiege Cinderfell, with ctx { p, army, h } (war/season.js).
//                 The first is always the stairs; the Baron's bill comes second if it is he; the other four go round by the seed.
//                 Nobody hears the same day twice: when all are told, no more come.
//   ring_letter   the same for another town of yours, once a reign
//   bare_floor    the first time your people go hungry
//   lantern_wall  once, on a season with room for it: the mist will come into one of your towns when the season ends
//
// { do: 'siege', n } is the clock of the siege in ctx, seen from inside: 1 your walls hold a season longer, -1 a season less, 'lift' they go
// home, 'thin' one in five of theirs is gone (war/actions.js). { do: 'stand', n } makes ctx.p harder for the mist, this season only (grey.js).
import { decision, wall } from '../events.js';
import { flag, owns, status, winter } from '../data/storylib.js';
import { bankStands } from '../ledger.js';
import { armiesOf, besiegers, hostile, siegeLeft } from '../war/armies.js';
import { coming, stands } from '../north/gloom.js';
import { faced } from './places.js';

const SEAT = 'cinderfell';
const ringOf = (S, p) => besiegers(S, p).filter(a => a.owner !== 'player' && hostile(S, a.owner, 'player'));
const ringed = (S, c) => owns(S, c.p) && ringOf(S, c.p).length > 0;
// a season less is only an answer while there is one to lose
const spare = (S, c) => ringOf(S, c.p).every(a => siegeLeft(S, a) > 1);

// He has been paid or has helped himself once already: the second time it is the hall that he wants, and going home is dearer.
const fed = S => !!(S.houses && S.houses.varkald && S.houses.varkald.flags.fed);

// ---------------------------------------------------------------------------------------- Cinderfell, with the gates shut
const RING = {
  stairs: {
    title: 'A penny a night', by: 'petitioner', name: 'A man with a map', scene: 'hall',
    text: `The gates have been shut for nine days, with three thousand people behind them. There's a cow in the chapel. A man has been selling places on your stairs: a penny a night, twopence by the wall. He's made a map of it. He's come to you, because there's been a complaint. It's the top floor. Somebody's got the whole of it, and hasn't paid.`,
    a: {
      soft: { label: 'Give up the top floor', hint: 'Room for three hundred. You\'ll hear every one of them.', line: `A cold floor is bearable. A shut door over your head isn't.`,
        effects: [{ commons: 9 }, { lords: -5 }], hidden: [{ flag: 'stairs_man' }],
        outcome: `They come up with their bedding, on tiptoe, saying sorry. Somebody's grandmother gets your bed. You have a place on the landing, by the wall. On Friday a man comes round with a bag, and you've nothing on you. He lets you owe it.` },
      hard: { label: 'Put some of them out', hint: 'Whoever can\'t fight. At night, by the north gate.', line: `The stores were laid in for two hundred. Somebody has to say it.`,
        effects: [{ honor: -10 }, { commons: -9 }, { do: 'siege', n: 1 }],
        outcome: `Nine hundred go. In the morning they're sitting in the ditch. The enemy won't let them through, and you've shut the gate. They've kept to the order they had on the stairs. The ones who paid twopence are nearest to the wall.` },
      third: { label: 'Take a penny in three', hint: 'It\'s the one trade that\'s doing well.', line: `Three hundred pence a night. I've known bridges that brought in less.`,
        effects: [{ gold: 24, scale: true }, { commons: -5 }], hidden: [{ flag: 'stairs_man' }],
        outcome: `He pays every Friday, in farthings, exactly. By the second week he has two clerks and a waiting list. {chancellor} has begun to speak of him quite warmly, and to wonder aloud what a man like that might do with a harbour.` },
    },
  },
  bill: {
    title: 'For sixty tents', by: 'petitioner', name: 'The Baron\'s clerk', scenes: ['snow', 'wall'], scene: S => (winter(S) ? 'snow' : 'wall'),
    text: `There's a clerk at the gate, with a white flag and a bill. It's for the siege. Sixty tents, by the night. Nine barrels of nails. Straw. "The Baron feels," says the clerk, "that it's Your Grace who's the cause of it." There'd be something off, if you opened the gate by Friday. Otherwise he'd be glad of a signature.`,
    a: {
      soft: { label: 'Pay him', hint: 'He\'ll go home. He doesn\'t say for how long.', line: `It's only money. I've buried people over less.`,
        effects: [{ gold: -60, scale: true, if: S => !fed(S) }, { gold: -130, scale: true, if: fed }, { lords: -5 }, { do: 'siege', n: 'lift' }], hidden: [{ flag: 'ring_bill' }],
        outcome: `The tents are down in an hour, and folded, and counted. The receipt is brought in to you on a cushion. Below "Paid in full" there's a line in his own hand. He had a very pleasant time, he writes, and hopes to come again.` },
      hard: { label: 'Send him one back', hint: 'For the noise, by the night. And one gate, dented.', line: `I'd like to put something in about the singing.`,
        effects: [{ commons: 6 }, { lords: 4 }], hidden: [{ flag: 'ring_bill' }],
        outcome: `The clerk's back in two days. The Baron has been through yours, line by line. He can't allow the noise, since that's included. But he has been to look at the gate, and sixpence is a fair price for a dent. He's enclosed the sixpence.` },
      third: { label: 'Sign it, and don\'t pay', hint: 'He never could walk away from a debt.', line: `He'll wait for it. I know the type. I am the type.`,
        effects: [{ honor: -6 }, { do: 'siege', n: 1 }], hidden: [{ flag: 'ring_bill' }],
        outcome: `He can't very well burn down a house that owes him money. He has a chair put out in front of your gate. Every morning until ten he sits there, whatever the weather, holding the bill up, so that you can read your name.` },
    },
  },
  arrows: {
    title: 'A farthing each', by: 'marshal', scene: 'wall',
    text: `You pay the children a farthing for every arrow they pick up. This week they've brought in more than the enemy has shot. {marshal} went to see how. There's a drain under the north wall, too small for anyone else. At dusk they go out by it, and have the field to themselves. "They're very good," says {marshal}. One of them is five.`,
    a: {
      soft: { label: 'Stop the farthings', hint: 'And an iron grating on the drain, tonight.', line: `Put the grating on. I'll hold the lamp for the smith.`,
        effects: [{ honor: 6 }, { commons: 3 }, { do: 'siege', n: -1, if: spare }], hidden: [{ flag: 'no_farthings' }],
        outcome: `The grating's on by dark. In the morning there are nine small people outside your door, with a spokesman. It was a good job, she says, and they were good at it. She'd like to know who's going to do it now.` },
      hard: { label: 'A halfpenny each', hint: 'They know that field better than your scouts do.', line: `I don't like it. I do like having arrows.`,
        effects: [{ honor: -10 }, { gold: -8, scale: true }, { do: 'siege', n: 1 }],
        outcome: `They've a system now. The small ones fetch the near ones, and nobody goes left of the dead horse. On Thursday there's one fewer in the line. They put his arrows in with the rest, and ask if his sister can have the money.` },
      third: { label: 'Send grown men', hint: 'They won\'t fit the drain. It\'ll have to be the gate.', line: `A soldier costs eleven farthings a day. I'd still send the soldier.`,
        effects: [{ loseMen: 0.07 }, { commons: 4 }],
        outcome: `They go out on their bellies, at dusk, and they aren't at all quick. They bring in sixty arrows, four of them in somebody. The children watch from the wall, with their chins on their fists, and call down advice. It's good advice.` },
    },
  },
  tapping: {
    title: 'Rats stop for dinner', by: 'petitioner', name: 'Cook', scene: 'kitchen',
    text: `There's a knocking under the kitchen floor. It isn't rats, says Cook, because rats stop for dinner. {marshal} stands a bowl of water on the flagstones, and the water shivers. They're digging, to bring the north tower down. {marshal} lies with one ear to the floor for a while. "They've missed it," says {marshal}. "They're under the pantry."`,
    a: {
      soft: { label: 'Let them come up', hint: 'Quietly, everybody. And bring a saucepan.', line: `It's hungry work, digging. I'd start with soup.`,
        effects: [{ grain: -8, scale: true }, { manpower: 1 }, { honor: 5 }], hidden: [{ flag: 'miners_soup' }],
        outcome: `At two in the morning a flagstone lifts, and a head comes up with a candle on it. It looks at Cook, and at forty people holding saucepans. "Is this the tower?" it says. There's soup. Not one of them wants to go back.` },
      hard: { label: 'Dig down to them', hint: 'In the dark, on your knees, with short knives.', line: `I want small men, who don't mind the dark. And no talking.`,
        effects: [{ loseMen: 0.06 }, { dread: 4 }, { do: 'siege', n: 1 }],
        outcome: `It's done by feel. The ones who come back won't say much about it. They ask if there might be a lamp in the guardroom, all night, only for this week. Cook moves her pans, and lets them sleep beside the oven.` },
      third: { label: 'Flood it with the beer', hint: 'There\'s nothing else left in that quantity.', line: `Nine hundred gallons. Let it be written down that I was against it.`,
        effects: [{ commons: -6 }, { do: 'siege', n: 1 }],
        outcome: `It takes all night. The whole hall comes to see it go, and men take their hats off. Toward dawn the knocking slows down, and stops. A good while later, very faintly, somebody under the floor begins to sing.` },
    },
  },
  piper: {
    title: 'Always in the same place', by: 'marshal', scene: 'wall',
    text: `Somebody in their camp plays the pipe at night. He knows one tune, and always goes wrong in the same place. For twelve nights the whole watch has sat on the wall in the dark, waiting for him to get it right. Last night he didn't play. "The men are asking," says {marshal}, "if somebody could go over and see whether he's all right."`,
    a: {
      soft: { label: 'Send somebody', hint: 'With a lantern, and something white.', line: `It's a fair thing to ask. I was going to ask it.`,
        effects: [{ honor: 7 }, { grain: -6, scale: true }, { loyalty: 4, seat: 'marshal' }], hidden: [{ flag: 'played_back' }],
        outcome: `It's the fever. It's in every tent. Your man leaves a blanket and a jar of soup, and comes home with the tune. The piper taught it to him. He plays it on the wall, with the mistake in. Nobody would have it without.` },
      hard: { label: 'Go over tonight, armed', hint: 'If the piper\'s ill, so are the rest of them.', line: `If one's ill, they all are. It'd have to be tonight.`,
        effects: [{ honor: -9 }, { loseMen: 0.04 }, { do: 'siege', n: 'thin' }],
        outcome: `Most of them are in bed, and too weak to get up. It's quick. One of your men brings you the pipe. There's a crack in it, right across the third hole. So he'd been getting it right, the whole time.` },
      third: { label: 'Play it back to him', hint: 'There must be somebody in here who can.', line: `The cooper's boy can. He charges. I'd pay it.`,
        effects: [{ commons: 6 }, { unrest: -6, p: 'seat' }], hidden: [{ flag: 'played_back' }],
        outcome: `The cooper's boy plays it from the north tower, with nobody breathing. There's a long silence. Then, very faint, from one of the tents, somebody joins in at the hard part. And goes wrong. They cheer him on both sides of the wall.` },
    },
  },
  hen: {
    title: 'The last hen', by: 'petitioner', name: 'Two hungry lords', scene: 'hall',
    text: `There's one hen left in the hall, and she's being moved. She's been in the chapel, the armoury, and {warden}'s bed. Every time Cook comes for her, the children have got there first. Two of your lords have come about it. They're hungry, and ashamed of it. They'd only like to know, they say, if the hen outranks them.`,
    a: {
      soft: { label: 'She does', hint: 'Put it in writing. They\'ll want to see it.', line: `She's the only one in this hall who's doing her job.`,
        effects: [{ commons: 8 }, { lords: -7 }],
        outcome: `You make her Warden of the Eggs, in writing, with a seal. The children carry it in front of her. The lords have to stand up when she comes in. One of them does it for a joke. The other has stopped joking, and bows.` },
      hard: { label: 'Soup', hint: 'There are three hundred of you, and one of her.', line: `It's a hen. I've eaten a saddle.`,
        effects: [{ lords: 5 }, { commons: -7 }],
        outcome: `It makes a spoonful each. Nobody talks. The children are served first, and they don't drink it. They stand in a row with their spoons held quite level, until somebody has the sense to take them away.` },
      third: { label: 'Let her sit', hint: 'There are nine eggs under her. It takes three weeks.', line: `Nine, from one, in three weeks. I've waited longer for less.`,
        effects: [{ grain: -6, scale: true }, { commons: 4 }, { honor: 3 }], hidden: [{ flag: 'seven_hens' }],
        outcome: `They take turns at keeping her warm. On the last night grown men stand on the stairs, listening. "Seven," somebody calls down. The watch passes it along the wall. "Seven." "Seven." Over in the enemy's camp the lights go on. They think it's a signal.` },
    },
  },
};
const ROUND = ['arrows', 'tapping', 'piper', 'hen'];
// which day it is, or null when all of them have been told
function dayInside(S, c) {
  const n = flag(S, 'ring_days'), billed = flag(S, 'ring_bill') ? 1 : 0;
  if (!n) return 'stairs';
  if (c.h === 'varkald' && !billed && !flag(S, 'ulric_dead') && !flag(S, 'ulric_jailed')) return 'bill';
  const told = n - 1 - billed;
  return told < ROUND.length ? ROUND[((S.seed || 0) + told) % ROUND.length] : null;
}
faced({
  id: 'ring_day', kind: 'chain', fired: 'engine', once: false, cooldown: 0, scene: 'hall',
  when: ringed, setup: (S, c) => { const face = dayInside(S, c); return face ? { face } : null; },
  options: ['soft', 'hard', 'third'].map((id, i) => ({ id, advocate: ['warden', 'marshal', 'chancellor'][i], hidden: [{ inc: 'ring_days' }] })),
}, (S, c) => dayInside(S, c) || 'stairs', RING);

wall({ who: 'The man with the map', when: S => !!flag(S, 'stairs_man'), text: 'The man with the map has done the wall as well. It\'s twopence by the tower. He isn\'t charging tonight.' });
wall({ who: 'The nine from the drain', when: S => !!flag(S, 'no_farthings'), text: 'Nine children have come up to count the arrows. They\'ve told the archers that they\'ll want them back.' });
wall({ who: 'The miners', when: S => !!flag(S, 'miners_soup'), text: 'The men who came up through your pantry are in the cellar, with an ear to the floor. Cook sends soup.' });
wall({ who: 'The piper', when: S => !!flag(S, 'played_back'), text: 'Somebody up here has brought a pipe. He plays it wrong, on purpose, always in the same place.' });
wall({ who: 'The seven hens', when: S => !!flag(S, 'seven_hens'), text: 'The seven hens have been carried up to the wall, in a basket. They\'re used to it, the children say.' });

// ---------------------------------------------------------------------------------------- another town, and a letter from it
decision({
  id: 'ring_letter', kind: 'crisis', fired: 'engine', title: 'It came on foot', scene: 'window', speaker: 'petitioner', speakerName: 'The captain at {p}',
  when: ringed,
  text: `A pigeon has come in from {p}, on foot. The letter round its leg is short. "We can see their cooks from here," the captain writes. "They're having mutton. If you're coming, please say when. If you aren't, please say that. People would like to know if it's worth finishing the roofs."`,
  options: [
    { id: 'come', label: 'We\'re coming', hint: 'They\'ll hold on for it. They\'ll also remember it.', effects: [{ oath: 'relief' }, { do: 'siege', n: 1 }],
      advocate: 'warden', advice: { warden: 'Only write it if you mean it. They\'ll read it out.' },
      outcome: `It's read out in the market place, and once more for the people at the back. The bread's cut thinner that same day. From then on there's always somebody at the mill window, from first light, looking down the road.` },
    { id: 'no', label: 'Nobody\'s coming', hint: 'It\'s the truth. They did ask.', effects: [{ honor: 7 }, { commons: -5 }],
      advocate: 'marshal', advice: { marshal: 'I\'ve written that letter once. They thanked me for it.' },
      outcome: `Nobody says anything for a while. Then they go up and finish the roofs. One of the enemy calls across, to ask what they think they're doing. "It's going to rain," says a woman, with her mouth full of nails.` },
    { id: 'bread', label: 'Send bread through', hint: 'By night, up the mill stream, with the oars wrapped.', effects: [{ grain: -16, scale: true }, { loseMen: 0.04 }, { do: 'siege', n: 1 }],
      advocate: 'chancellor', advice: { chancellor: 'Twelve boats of bread. Put me down for ten coming back.' },
      outcome: `Twelve boats go up in the dark, and ten come back. The captain writes again. The bread was very good. Was there meant to be a man in with it? He'd gone to sleep under the loaves. They'd like to keep him. He can plaster.` },
  ],
});

// ---------------------------------------------------------------------------------------- the first empty granary
decision({
  id: 'bare_floor', kind: 'crisis', title: 'What was under the barley', scene: 'waste', speaker: 'petitioner', speakerName: 'The keeper of the granary', urgent: true, order: 2,
  trigger: S => S.t >= 2 && S.hungry > 0 && !S.flags.last_season,
  text: `The granary's empty. The keeper has swept it, and brought you the sweepings in a twist of paper. They come to four ounces, and some of that is mouse. He's kept that store for thirty-one years, and until this morning he'd never seen the floor. It's got a pattern. Somebody laid it in two colours. "All that work," he says, "and you'd never have known."`,
  options: [
    { id: 'barns', label: 'Open the lords\' barns', hint: 'They have bread. They talk about it quite openly.', effects: [{ grain: 34, scale: true }, { commons: 5 }, { lords: -12 }],
      advocate: 'marshal', advice: { marshal: 'Send soldiers with the carts. It makes it easier to say yes.' },
      outcome: `Lord Denholm stands in the door of his barn while it's emptied. He'd been just about to offer, he says. He says it to every cart. When the last one has gone he turns round and looks. "Good heavens," he says. "There's a floor."` },
    { id: 'bank', label: 'Send to the bank', hint: 'She\'ll have had the wagons loaded since the harvest.', effects: [{ grain: 40, scale: true }, { debt: 90 }],
      req: S => (!bankStands(S) ? 'There is no bank any more.' : status(S, 'merrow') === 'war' ? 'You are at war with the bank.' : null),
      advocate: 'chancellor', advice: { chancellor: 'It buys you one season. A new field buys you the rest.' },
      outcome: `The wagons are at the gate on Thursday. They must have set out before you wrote. There's a note with them, in Lady Ysolde's own hand. She was so very sorry to hear of it. It's dated the week before last.` },
    { id: 'bowl', label: 'One bowl a day', hint: 'For everybody. They\'ll be looking at yours.', effects: [{ grain: 16, scale: true }, { commons: 7 }, { lords: -6 }],
      advocate: 'warden', advice: { warden: 'Eat it where they can see you. It goes further.' },
      outcome: `It's eaten at noon, at one long table, with the doors open, so that anyone can look in. After a week you all hold the bowl the same way, in both hands. {chancellor} is thinner, and has found a mistake from the March before last.` },
    { id: 'wagons', label: 'Empty the army\'s wagons', hint: 'There are six weeks of bread in them.', effects: [{ grain: 26, scale: true }, { loseMen: 0.1 }, { loyalty: -6, seat: 'marshal' }],
      req: S => (armiesOf(S, 'player').length ? null : 'You have no army to take it from.'),
      advocate: 'whisperer', advice: { whisperer: 'The soldiers know what\'s in there. By now so do their wives.' },
      outcome: S => `They unload it themselves, in the square, and nobody has to be told twice. That night there are gaps in the camp. {marshal} knows exactly where each of them is. They're at home, eating supper, for the first time since ${winter(S) ? 'the harvest' : 'the winter'}.` },
  ],
});

// ---------------------------------------------------------------------------------------- the mist, a season away
const AT = ['lastlight', 'harrowdale'];
const near = S => AT.concat(Object.keys(S.prov)).filter(p => p !== SEAT && owns(S, p) && coming(S, p))[0] || null;
const LAMPS = { stand: 15, oil: 25, small: 6 };
decision({
  id: 'lantern_wall', kind: 'omen', aside: true, title: 'One every four feet', scene: 'wall', speaker: 'petitioner', speakerName: 'The reeve of {p}', order: 8,
  trigger: S => !!near(S) && S.t < 28, when: (S, c) => owns(S, c.p) && coming(S, c.p),
  setup: S => { const p = near(S); return p ? { p } : null; },
  text: `The mist will be at {p} before the season's out. They aren't asking for soldiers, the reeve writes, if you're short. They've counted up. If everybody with a lantern stands on the wall, and you let the children count, there's one every four feet. They've had a practice. Your scout saw it from the hill. "It looked like a birthday," he says. He seems upset.`,
  options: [
    { id: 'stand', label: 'Let them stand', hint: 'It does help. Nobody knows why.', effects: [{ do: 'stand', n: LAMPS.stand }, { grain: -6, scale: true }, { unrest: 4, p: 'ctx' }], hidden: [{ flag: 'lantern_wall' }],
      advocate: 'warden', advice: { warden: 'Shoulder to shoulder, tell them. I couldn\'t say why it matters. It does.' },
      outcome: (S, c) => `They start that night, in order of height, since somebody thought it looked better. They pass soup along, and a baby. Your scout goes back up his hill. It comes down the road, he says, ` + (stands(S, c.p, LAMPS.stand) ? `and stops, at about the length of an arm.` : `slower than it did. It hasn't stopped.`) },
    { id: 'oil', label: 'Send oil, and men', hint: 'Tonight, by the road, while there is one.', effects: [{ do: 'stand', n: LAMPS.oil }, { gold: -30, scale: true }, { mat: -8, scale: true }], hidden: [{ flag: 'lantern_wall' }],
      advocate: 'marshal', advice: { marshal: 'Children on a wall. I\'d sooner send somebody who\'s paid for it.' },
      outcome: (S, c) => `Forty wagons go up by dusk. When they get there the wall's full, and nobody will come down. In the end they stand in between: a soldier, a child, a soldier, a widow, with a lamp each. ` + (stands(S, c.p, LAMPS.oil) ? `It doesn't get past the milestone.` : `It has got past the milestone.`) },
    { id: 'small', label: 'Send the children south', hint: 'There\'ll be gaps in the line. Quite low down.', effects: [{ do: 'stand', n: LAMPS.small }, { gold: -18, scale: true }, { commons: 5 }, { honor: 5 }],
      advocate: 'whisperer', advice: { whisperer: 'They\'ll stand better, with nobody to look brave for. Or they won\'t.' },
      outcome: `The carts go at noon, with a lantern on each. That night there's a gap on the wall for every one of them. By midnight somebody has been along it, and hung a small coat in each, with a light inside.` },
  ],
});
wall({ who: 'The lantern wall', when: S => !!flag(S, 'lantern_wall'), text: 'Some of these have done it before, on another wall. They\'ve put themselves in order of height, and they\'ve brought soup.' });
