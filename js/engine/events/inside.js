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
import { HOUSE } from '../data/houses.js';
import { bankStands } from '../ledger.js';
import { armiesOf, besiegers, hostile, siegeLeft } from '../war/armies.js';
import { coming, builtInTime, stands } from '../north/gloom.js';
import { faced } from './places.js';

const SEAT = 'cinderfell';
const vowed = S => (S.oaths || []).some(o => o.id === 'vow_shield');                               // the promise of the first day, kept or not
const theirs = c => ((c || {}).h && HOUSE[c.h] ? 'The army of {h}' : 'An enemy army');              // rebels have no name
const ringOf = (S, p) => besiegers(S, p).filter(a => a.owner !== 'player' && hostile(S, a.owner, 'player'));
const ringed = (S, c) => owns(S, c.p) && ringOf(S, c.p).length > 0;
// a season less is only an answer while there is one to lose
const spare = (S, c) => ringOf(S, c.p).every(a => siegeLeft(S, a) > 1);

// He has been paid or has helped himself once already: the second time it is the hall that he wants, and going home is dearer.
const fed = S => !!(S.houses && S.houses.varkald && S.houses.varkald.flags.fed);

// ---------------------------------------------------------------------------------------- Cinderfell, with the gates shut
const RING = {
  stairs: {
    title: 'A man is selling your stairs', by: 'petitioner', name: 'A man with a map', scene: 'hall',
    text: (S, c) => `${theirs(c)} has surrounded your capital. The gates have been shut for nine days, and three thousand people have fled into your castle. They sleep on the stairs. A man with a map sells the places there, for a penny a night.\nNow he has come to you because his customers complain. One floor is still empty: yours. And there is something worse: your food was never meant for three thousand.`,
    a: {
      soft: { label: 'Open your own floor to them', hint: 'Room for three hundred. You will sleep among them.',
        effects: [{ commons: 9, why: 'Three hundred people sleep in a dry place, and you sleep beside them.' }, { lords: -5, why: 'Some of them had their rooms on that floor.' }], hidden: [{ flag: 'stairs_man' }],
        outcome: `They come up on tiptoe with their blankets, and they apologize. Somebody's grandmother gets your bed. You get a place on the stairs, beside the wall. On Friday the man with the map comes round for his money, and you have nothing on you. He lets you owe it.`,
        council: { warden: ["They'll never forget that you did that, child. Your lords will complain about the smell.", "They won't come up, child. Nobody dares to sleep next door to a ruler.", "After nine nights on a stone step people dare a lot of things."] } },
      hard: { label: 'Send away those who can\'t fight', hint: 'At night, by the north gate. Then the food lasts longer.',
        effects: [{ honor: -10, why: 'You put them outside, and you kept the gate shut.' }, { commons: -9 }, { do: 'siege', n: 1 }],
        outcome: `Nine hundred people walk out in the dark. In the morning they are sitting in the ditch below your wall. The enemy won't let them through, and your gate is shut. They call up the names of the people they know. On the fifth day it is quiet down there.`,
        council: { marshal: ["We'll hold out longer. And everybody on that wall will have to look down at them.", "The enemy will let them through. Nobody makes war on somebody's grandmother.", "The enemy wanted nine hundred hungry people back inside, eating your bread."] } },
      third: { label: 'Take a third of his money', hint: 'Then he may go on. Whoever can\'t pay sleeps in the yard.',
        effects: [{ gold: 24, scale: true, sure: true }, { commons: -5, why: 'They know that a third of every penny is yours.' }], hidden: [{ flag: 'stairs_man' }],
        outcome: `He pays you every Friday, to the penny. By the second week he has two clerks and a waiting list. Whoever can't pay sleeps in the yard, in the rain. {chancellor}, who looks after your money, would like to give him a real job when this is over.`,
        council: { chancellor: ["He'll pay on time. And those out in the yard will soon know who gets a share.", "It's a penny a night. Nobody can be angry with you about a penny.", "There were people in that yard who didn't have a penny."] } },
    },
  },
  bill: {
    title: 'The Baron sends you a bill', by: 'petitioner', name: 'The Baron\'s clerk', scenes: ['snow', 'wall'], scene: S => (winter(S) ? 'snow' : 'wall'),
    text: `Baron Ulric of Varkald, your neighbour, is besieging your capital. Now his clerk stands at your gate with a white flag and a bill. You are to pay for the siege: sixty tents by the night, nine barrels of nails, and straw. It's your own fault, says the clerk, that the Baron had to come.\nHe isn't joking. If you pay, the Baron will go home, and he'll give you a receipt. He doesn't say how long he'll stay there.`,
    a: {
      soft: { label: 'Pay the Baron\'s bill', hint: 'The siege ends today. He may come back another year.',
        effects: [{ gold: -60, scale: true, if: S => !fed(S) }, { gold: -130, scale: true, if: fed }, { lords: -5, why: 'They were ready to fight, and you paid for his straw.' }, { do: 'siege', n: 'lift' }], hidden: [{ flag: 'ring_bill' }],
        outcome: `Within an hour the tents are down, folded and counted. The Baron sends in the receipt on a cushion. Under "Paid in full" he has written something in his own hand. He had a very pleasant time, he says, and he hopes to come again.`,
        council: { warden: ["People will sleep tonight, child. And that man will remember how easy it was.", "Then it's over, child. Even that man has had enough of sleeping in a tent.", "The Baron had never earned so much by sleeping in a tent."] } },
      hard: { label: 'Send him a bill in return', hint: 'For the noise, and for the dent in your gate.',
        effects: [{ commons: 6, why: 'They hadn\'t laughed since the gates were shut.' }, { lords: 4, why: 'They like a ruler who doesn\'t bow to the Baron.' }], hidden: [{ flag: 'ring_bill' }],
        outcome: `Two days later the clerk is back. The Baron has checked your bill line by line. He won't pay for the noise, because noise is part of a siege. But sixpence is a fair price for the dent. Your soldiers nail the sixpence to the gate.`,
        council: { marshal: ["It won't move a single tent. But my men will laugh, for the first time in weeks.", "He'll be so angry that he attacks. Good. He'd lose half his men at the wall.", "Nobody makes the Baron angry with a bill. He loves bills."] } },
      third: { label: 'Sign it, and don\'t pay', hint: 'You promise something that you don\'t mean to do. It wins you time.',
        effects: [{ honor: -6, why: 'Your name stands under a promise that you never meant to keep.' }, { do: 'siege', n: 1 }], hidden: [{ flag: 'ring_bill' }],
        outcome: `The Baron would never burn down a house that owes him money. So he has a chair put in front of your gate. Every morning until ten he sits there, in any weather, and holds up the bill, so that everybody can read your name on it.`,
        council: { chancellor: ["He'll wait for his money. He can't walk away from a debt. But everybody will see your signature.", "He'll see through it at once. By tomorrow morning his men will be at the gate.", "The Baron has never in his life damaged anything that still owed him money."] } },
    },
  },
  arrows: {
    title: 'The children who fetch arrows', by: 'marshal', scene: 'wall',
    text: (S, c) => `${theirs(c)} is besieging your capital, and your archers are running out of arrows. So you pay the children a penny for every arrow that they find. This week they brought more than the enemy had shot.\n{marshal}, your marshal, has found out how. There is a drain under the north wall, too narrow for a grown man. At dusk nine children crawl out and collect arrows in front of the enemy's camp. The youngest is five.`,
    a: {
      soft: { label: 'Put an iron grating on the drain', hint: 'Nobody crawls out there again. You will be short of arrows.',
        effects: [{ honor: 6, why: 'You would rather lose time than one of them.' }, { commons: 3, why: 'Their mothers hadn\'t known about the drain.' }, { do: 'siege', n: -1, if: spare, why: 'Your archers run short of arrows, and the wall is harder to hold.' }], hidden: [{ flag: 'no_farthings' }],
        outcome: `The grating is on before dark. In the morning nine small people stand outside your door, and a girl speaks for all of them. They were good at it, she says. She would like to know who is going to do it now.`,
        council: { warden: ["Their mothers will sleep tonight, child. And your archers will have to count their arrows.", "They'll have found another hole by Friday, child. Little ones always do.", "That same night {marshal} walked round the whole wall with a lamp, and closed every hole in it."] } },
      hard: { label: 'Pay them double', hint: 'They know that field better than your scouts do.',
        effects: [{ honor: -10, why: 'You knew how old they were, and you raised the price.' }, { gold: -8, scale: true }, { do: 'siege', n: 1 }],
        outcome: `They have a system now. The smallest fetch the arrows that are close to the wall, and nobody goes further than the dead horse. On Thursday one of the boys doesn't come back. The other eight bring his arrows too, and ask if his sister can have the money.`,
        council: { marshal: ["We'll have arrows for another season. I don't want to say what else we'll have.", "They're small and quick, and nobody shoots at children. They'll be all right.", "It was getting dark. From the enemy's camp nobody could see how small they were."] } },
      third: { label: 'Send grown soldiers instead', hint: 'They don\'t fit through the drain. They must use the gate.',
        effects: [{ loseMen: 0.07 }, { commons: 4, why: 'The soldiers went, so that the children didn\'t have to.' }],
        outcome: `They crawl out at dusk, and they aren't quick. They bring back sixty arrows, and four of those are sticking in somebody. The children watch from the wall with their chins on their fists and call down advice. It's good advice.`,
        council: { chancellor: ["We'll pay for those arrows with soldiers. But no mother in this castle will have to pay.", "They're trained for it. They'll bring in twice as many as a handful of children.", "A soldier is a lot bigger than somebody of five, and the enemy could see him."] } },
    },
  },
  tapping: {
    title: 'Somebody is digging under you', by: 'petitioner', name: 'Cook', scene: 'kitchen',
    text: `Something is knocking under your kitchen floor. "It isn't rats," says Cook. "Rats stop for dinner." {marshal}, your marshal, puts a bowl of water on the floor, and the water trembles. The enemy outside your walls is digging a tunnel, to bring down your north tower.\nBut they have dug the wrong way. They are right under the pantry. In a few hours they will come up in the middle of your kitchen, and they have no idea.`,
    a: {
      soft: { label: 'Let them come, and feed them', hint: 'Forty people with saucepans will be waiting. And some soup.',
        effects: [{ grain: -8, scale: true }, { manpower: 1 }, { honor: 5, why: 'They were enemies, and you gave them supper.' }], hidden: [{ flag: 'miners_soup' }],
        outcome: `At two in the morning a stone in the floor lifts, and a head comes up with a candle on it. It looks at Cook, and at forty people with saucepans. "Is this the tower?" it asks. They all get soup. Not one of them wants to go back.`,
        council: { warden: ["They're hungry boys, child. After the soup they won't remember whose side they're on.", "They've dug for a month to get in here, child. There'll be blood on that floor.", "In that whole month nobody had given them anything hot to eat."] } },
      hard: { label: 'Dig down and kill them there', hint: 'In the dark, on your knees, with short knives.',
        effects: [{ loseMen: 0.06 }, { dread: 4 }, { do: 'siege', n: 1, why: 'Without that tunnel they can\'t bring down your tower.' }],
        outcome: `Nobody can see anything down there. They fight by touch. In the morning the tunnel is closed, and those who come back don't want to talk about it. They only ask if a lamp could burn in their room all night. Cook lets them sleep beside the oven.`,
        council: { marshal: ["We'll close that tunnel. I'll lose good men in it, and the others won't sleep for a while.", "We'll come from above, and they don't expect us. It will be over by breakfast.", "We had to dig down to them, and they heard us coming. They were waiting in the dark, with knives."] } },
      third: { label: 'Flood the tunnel with beer', hint: 'You can\'t spare the water. It will take all nine hundred gallons.',
        effects: [{ commons: -6, why: 'It was all the beer in the castle.' }, { do: 'siege', n: 1 }],
        outcome: `It takes all night. The whole castle comes to watch the beer go, and men take off their hats. Toward dawn the knocking gets slower. Then it stops. The enemy will have to start again from the beginning. Much later somebody under the floor begins to sing.`,
        council: { chancellor: ["It will stop them. And three thousand people will ask me every day where the beer has gone.", "It won't work. They'll drink it faster than we can pour it in.", "They tried. But nine hundred gallons is a lot of beer, even for thirsty men."] } },
    },
  },
  piper: {
    title: 'The piper in the enemy\'s camp', by: 'marshal', scene: 'camp',
    text: (S, c) => `${theirs(c)} is camped around your capital. Every night one of them plays the pipe. He knows one song, and always makes the same mistake. For twelve nights your soldiers have sat there and waited for him to get it right.\nLast night he didn't play. There must be sickness in the camp. Your soldiers ask if somebody could go and see how he is. {marshal}, your marshal, wonders how many of them can still stand.`,
    a: {
      soft: { label: 'Send him soup and a blanket', hint: 'One man with a lantern and a white flag, in the enemy\'s camp.',
        effects: [{ honor: 7, why: 'He was an enemy, and you asked how he was.' }, { grain: -6, scale: true }, { loyalty: 4, seat: 'marshal', why: 'The soldiers had asked for it, and you listened to them.' }], hidden: [{ flag: 'played_back' }],
        outcome: `There is fever in every tent. Your man leaves the soup and the blanket, and he comes home with the song. The piper has taught it to him. From now on he plays it on your wall every night, with the mistake. The soldiers won't have it any other way.`,
        council: { warden: ["It won't end the siege, child. But nobody up on that wall will forget that you sent somebody.", "They'll keep your man, child, and they'll keep the blanket.", "They were all too sick to keep anybody, and he was the only one who had brought soup."] } },
      hard: { label: 'Attack while they are sick', hint: 'Tonight. Most of them won\'t be able to get up.',
        effects: [{ honor: -9, why: 'You had them killed in their beds.' }, { loseMen: 0.04 }, { do: 'siege', n: 'thin', why: 'The sick couldn\'t defend themselves.' }],
        outcome: `Most of them are too weak to get out of bed. It is over quickly. One of your men brings you the pipe. There is a crack in it, right across the third hole. So it was never the piper's mistake.`,
        council: { marshal: ["It will be easy. That is what my men won't like about it.", "My men will thank you. They've wanted a real fight since the day the gates were shut.", "Nobody calls it a fight when the other man can't get out of bed."] } },
      third: { label: 'Play his song back to him', hint: 'The barrel maker\'s son can do it. The whole camp will hear.',
        effects: [{ commons: 6, why: 'For one evening nobody was afraid.' }, { unrest: -6, p: 'seat' }], hidden: [{ flag: 'played_back' }],
        outcome: `The barrel maker's son plays it from the north tower, and everybody holds their breath. For a long time there is no answer. Then somebody in one of the tents joins in, very quietly, and makes the mistake. They cheer on both sides of the wall.`,
        council: { chancellor: ["It costs nothing. And for one evening nobody in this castle will think about the siege.", "The man is dead. We'll play to a silent camp, and our people will be sadder than before.", "The piper only had a fever, and he still had his pipe."] } },
    },
  },
  hen: {
    title: 'The last hen in the castle', by: 'petitioner', name: 'Two hungry lords', scene: 'hall',
    text: `Your capital has been under siege for weeks, and there is one hen left in the castle. The children hide her from Cook. She has been in the chapel, in the armoury, and in the bed of {warden}, who tends the magic fire.\nNow two of your lords have come about her. They are hungry, and ashamed of it. They would only like to know, they say, if a hen is worth more in this castle than they are.`,
    a: {
      soft: { label: 'Put the hen under your protection', hint: 'In writing, with a seal. The two lords will stay hungry.',
        effects: [{ commons: 8, why: 'The children tell everybody that you saved her.' }, { lords: -7, why: 'They have to stand up for a hen.' }],
        outcome: `You make her Warden of the Eggs, in writing, and the children carry the paper in front of her. Whenever she comes in, the lords have to stand up. One of them does it as a joke. The other has stopped joking, and he bows.`,
        council: { warden: ["The little ones will love you for it, child. Those two gentlemen won't.", "Everybody will laugh, child, and the two gentlemen the loudest. We all need it.", "They hadn't eaten since the day before. They didn't see what was funny."] } },
      hard: { label: 'Make soup of her', hint: 'There are three hundred people in the hall, and one of her.',
        effects: [{ lords: 5, why: 'You took them seriously, and they got their spoonful.' }, { commons: -7 }],
        outcome: `It makes one spoonful for everybody. Nobody talks. The children are served first, and they don't drink it. They stand in a row and hold their spoons very straight, until somebody leads them away.`,
        council: { marshal: ["The lords will get their soup. The children won't look at any of us for a while.", "They'll cry for an hour, and then they'll eat. Hungry children eat anything.", "They had carried her from bed to bed for weeks. They had given her a name."] } },
      third: { label: 'Let her sit on her eggs', hint: 'She has nine. It takes three weeks, and she needs your grain.',
        effects: [{ grain: -6, scale: true }, { commons: 4, why: 'For three weeks they had something to look forward to.' }, { honor: 3, why: 'You were hungry too, and you waited.' }], hidden: [{ flag: 'seven_hens' }],
        outcome: `People take turns keeping her warm. On the last night grown men stand on the stairs and listen. "Seven!" somebody calls down. The guards pass it along the wall. "Seven." "Seven." Over in the enemy's camp the lights go on. They think that it's a signal.`,
        council: { chancellor: ["Nine eggs don't make nine hens. But they'll make more than one, if people can wait.", "That's three weeks of grain for nothing. Somebody will eat those eggs in the first night.", "Three hundred hungry people were guarding them from each other."] } },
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
  options: ['soft', 'hard', 'third'].map((id, i) => ({ id, advocate: ['warden', 'marshal', 'chancellor'][i], hidden: [{ inc: 'ring_days' }],
    council: (S, c) => (RING[(c && c.face) || dayInside(S, c || {})] || RING.stairs).a[id].council })),
}, (S, c) => dayInside(S, c) || 'stairs', RING);

wall({ who: 'The man with the map', when: S => !!flag(S, 'stairs_man'), text: 'The man who sold places on your stairs has made a map of the wall as well. Tonight he isn\'t charging.' });
wall({ who: 'The nine from the drain', when: S => !!flag(S, 'no_farthings'), text: 'The nine children who used to fetch your arrows are up here. They tell the archers where to look tomorrow.' });
wall({ who: 'The miners', when: S => !!flag(S, 'miners_soup'), text: 'The enemy miners who came up through your pantry, and stayed for the soup, are on the wall. They prefer the cellar.' });
wall({ who: 'The piper', when: S => !!flag(S, 'played_back'), text: 'Somebody is playing the song from the siege on a pipe. He makes the mistake on purpose, always in the same place.' });
wall({ who: 'The seven hens', when: S => !!flag(S, 'seven_hens'), text: 'The seven hens that hatched during the siege are up here in a basket. The children say that they\'re used to it.' });

// ---------------------------------------------------------------------------------------- another town, and a letter from it
decision({
  id: 'ring_letter', kind: 'crisis', fired: 'engine', title: 'A letter from inside a siege', scene: 'window', speaker: 'petitioner', speakerName: 'The captain at {p}',
  when: ringed,
  text: (S, c) => `${theirs(c)} is camped around {p}, one of your towns. This morning a pigeon came in from {p}, on foot, with a hole in its wing and a letter round its leg. "We can see their cooks from here," the captain writes. "They're having mutton."\n"If you're coming to help us, please say when. If you aren't, please say that. People would like to know if it's still worth finishing the roofs."`,
  options: [
    { id: 'come', label: 'Swear that you are coming', hint: 'They will hold on for it. They will also remember it.', effects: [{ oath: 'relief' }, { do: 'siege', n: 1 }],
      advocate: 'warden', outcome: `Your letter is read out in the market, and then once more for the people at the back. That same day they begin to cut the bread thinner. From now on there is always somebody at the window of the mill, from first light, looking down the road.`,
      council: { warden: ["They'll live on that letter, child. And they'll count the days.", "You can't eat a letter, child. They'll open the gate before the month is over.", "Now they knew what they were waiting for, and for that they could live on half the bread."] } },
    { id: 'no', label: 'Tell them that nobody is coming', hint: 'It\'s the truth, and they have asked for it.', effects: [{ honor: 7, why: "You didn't lie to them." }, { commons: -5,
    why: "In your other towns people have heard what you wrote." }],
      advocate: 'marshal', outcome: `They read it twice, and nobody says anything. Then they go up and finish the roofs. One of the enemy shouts across to ask them what they think they are doing. "It's going to rain," says a woman with her mouth full of nails.`,
      council: { marshal: ["They won't thank you for it. But they'll know where they stand, and they'll stay on their feet.", "They'll open the gate that same evening. Why should they die for somebody who has given them up?", "They weren't doing it for you. It was their own town."] } },
    { id: 'bread', label: 'Send them bread by night', hint: 'Twelve boats up the mill stream, past the enemy\'s camp.', effects: [{ grain: -16, scale: true }, { loseMen: 0.04 }, { do: 'siege', n: 1 }],
      advocate: 'chancellor', outcome: `Twelve boats go up in the dark, and ten come back. Then the captain writes again. The bread was very good. Was there supposed to be a man under it? He had fallen asleep among the loaves. They would like to keep him. He can mend roofs.`,
      council: { chancellor: ["The town will eat. But I wouldn't count on all twelve boats coming back.", "The enemy will be sitting at that stream. We're making him a present of our bread.", "The enemy was watching the road. He thought that the stream was too shallow for boats."] } },
  ],
});

// ---------------------------------------------------------------------------------------- the first empty granary
decision({
  id: 'bare_floor', kind: 'crisis', title: 'The granary is empty', scene: 'waste', speaker: 'petitioner', speakerName: 'The man who keeps the granary', urgent: true, order: 2,
  trigger: S => S.t >= 2 && S.hungry > 0 && !S.flags.last_season,
  text: S => `Your granary is empty. The man who looks after it has swept the floor, and he has brought you what he found, in a twist of paper. It's all that is left, and it's enough for one slice of bread. ` + (vowed(S) ? `\n"On your first day you promised that nobody would go hungry," he says. "This morning I sent people home without bread. Tomorrow they won't go home."` : `In thirty-one years he had never seen that floor before.\n"I sent people home without bread this morning," he says. "Tomorrow they won't go home."`) + ` You need food for a whole country, and you need it this week.`,
  options: [
    { id: 'barns', label: 'Take the grain from your lords', hint: 'Their barns are full, and they don\'t even hide it.', effects: [{ grain: 34, scale: true, sure: true }, { commons: 5,
    why: "Bread from the lords' barns tastes very good." }, { lords: -12, why: "You sent soldiers to empty their barns." }],
      advocate: 'marshal', outcome: `Your soldiers load the carts. Lord Denholm stands in the door of his barn and tells every driver that he was just about to offer it. When the last cart has gone, he sees the floor of his barn for the first time. He shuts the door without a word.`,
      council: { marshal: ["With my soldiers beside the carts they'll say yes. They'll hate you for it all the same.", "They'll give it gladly. Nobody wants a hungry crowd in front of his barn.", "Lord Denholm wasn't afraid of the crowd. He was afraid of an empty barn, and now he had one."] } },
    { id: 'bank', label: 'Buy grain from the Merrow Bank', hint: 'On credit. Lady Ysolde, who owns the bank, always has some to sell.', effects: [{ grain: 40, scale: true, sure: true }, { debt: 90 }],
      req: S => (!bankStands(S) ? 'There is no bank any more.' : status(S, 'merrow') === 'war' ? 'You are at war with the bank.' : null),
      advocate: 'chancellor', outcome: `On Thursday the wagons are at your gate. They must have set out before you wrote. Lady Ysolde has sent a letter with them, in her own hand. She was so very sorry to hear of your trouble. The letter is dated the week before last.`,
      council: { chancellor: ["It will be here within the week. She has only been waiting for us to ask.", "It will take a month at least. Nobody can load that many wagons in a few days.", "They had been standing there for weeks, loaded, until you asked."] } },
    { id: 'bowl', label: 'One bowl a day for everybody', hint: 'For you and your lords as well. People will look at yours.', effects: [{ grain: 16, scale: true }, { commons: 7 }, { lords: -6,
    why: "Lord Cade had never in his life eaten from a wooden bowl." }],
      advocate: 'warden', outcome: `Everybody eats at noon, at long tables, with the doors open, so that people can come in and look at your bowl. It's as small as theirs. After a week {chancellor}, your chancellor, is thinner, and has found a mistake in last year's books.`,
      council: { warden: ["Eat it where they can see you, child, and they'll bear it. Your lords will hate every spoonful.", "They won't bear it for a week, child. A hungry man doesn't care how full your bowl is.", "They came and looked at it every day. It was never fuller than theirs."] } },
    { id: 'wagons', label: 'Give them your army\'s bread', hint: 'Six weeks of food. Your soldiers need it as well.', effects: [{ grain: 26, scale: true, sure: true }, { loseMen: 0.1 }, { loyalty: -6, seat: 'marshal',
    why: "An army without bread is the marshal's worst dream." }],
      req: S => (armiesOf(S, 'player').length ? null : 'You have no army to take it from.'),
      advocate: 'whisperer', outcome: S => `The soldiers unload it themselves in the square, and nobody has to tell them twice. That night there are gaps in the camp. {marshal}, your marshal, knows where the missing men are. They are at home, eating supper with their families, for the first time since ${winter(S) ? 'the harvest' : 'the winter'}.`,
      council: { whisperer: ["The soldiers have families in that crowd. Some of them will go home with the bread.", "They'll be proud to do it. You'll see, not one of them will leave.", "They were proud to do it. But then they smelled supper."] } },
  ],
});

// ---------------------------------------------------------------------------------------- the mist, a season away
const AT = ['lastlight', 'harrowdale'];
const near = S => AT.concat(Object.keys(S.prov)).filter(p => p !== SEAT && owns(S, p) && coming(S, p) && !builtInTime(S, p))[0] || null;
const LAMPS = { stand: 15, oil: 25, small: 6 };
decision({
  id: 'lantern_wall', kind: 'omen', aside: true, title: 'One lantern every four feet', scene: 'wall', speaker: 'petitioner', speakerName: 'A letter from {p}', order: 8,
  trigger: S => !!near(S) && S.t < 28, when: (S, c) => owns(S, c.p) && coming(S, c.p) && !builtInTime(S, c.p),
  setup: S => { const p = near(S); return p ? { p } : null; },
  text: `The Grey, the dead cold mist from the north, will reach {p} before the season is over. The people there have written to you. They don't ask for soldiers. They have a plan of their own.\nIf everybody stands on the town wall with a lantern, even the children, there will be a light every four feet. They tried it once. Your scout saw it from the hill. "It looked like a birthday," he says, and he can't go on.`,
  options: [
    { id: 'stand', label: 'Let them stand there', hint: 'It does seem to help against the mist. Nobody knows why.', effects: [{ do: 'stand', n: LAMPS.stand }, { grain: -6, scale: true }, { unrest: 4, p: 'ctx', why: 'Nobody there gets any sleep now.' }], hidden: [{ flag: 'lantern_wall' }],
      advocate: 'warden', outcome: (S, c) => `They begin that same night, with the small ones in front. They pass soup along the wall, and a baby. Your scout goes back up his hill and watches the mist come down the road. ` + (stands(S, c.p, LAMPS.stand) ? `It stops at the length of an arm from the wall.` : `It comes more slowly than before. But it doesn't stop.`),
      council: { warden: ["It will slow the mist down, child. It always does, when people stand close. Don't ask me why.", "You can't stop a mist with lanterns, child. They'll only stand there and catch cold.", "No mist had ever come so slowly. Nobody can say why."] } },
    { id: 'oil', label: 'Send them oil and soldiers', hint: 'Forty wagons, tonight, while the road is still open.', effects: [{ do: 'stand', n: LAMPS.oil }, { gold: -30, scale: true }, { mat: -8, scale: true }], hidden: [{ flag: 'lantern_wall' }],
      advocate: 'marshal', outcome: (S, c) => `When the forty wagons arrive, the wall is already full, and nobody will come down. So the soldiers stand in between: a soldier, a child, a soldier, a widow, and a lamp for each of them. ` + (stands(S, c.p, LAMPS.oil) ? `The mist doesn't get past the milestone.` : `The mist slows down. But by morning it has passed the milestone.`),
      council: { marshal: ["It's the best that we can do for them. The more lamps there are, the slower it comes.", "My men will take over that wall, and those people can go home to bed.", "Nobody went home to bed. It was their town."] } },
    { id: 'small', label: 'Take the children away first', hint: 'They go south in carts. There will be gaps in the line.', effects: [{ do: 'stand', n: LAMPS.small }, { gold: -18, scale: true }, { commons: 5,
    why: "Every mother up there knows that hers are safe." }, { honor: 5, why: "You thought of the smallest first." }],
      advocate: 'whisperer', outcome: `The carts leave at noon, with a lantern on each. That night there is a gap on the wall for every child. At midnight a mother hangs her son's coat in one of them, with a light inside. Then the others do the same. By morning no gap is left.`,
      council: { whisperer: ["Their parents will bless you. But all night they'll stand beside the gaps where their children were.", "They'll stand better without the children. Nobody will have to look brave any more.", "They had been brave because of the children. All that evening they looked at the gaps."] } },
  ],
});
wall({ who: 'The lantern wall', when: S => !!flag(S, 'lantern_wall'), text: 'The people who stood on their own town wall with lanterns are here, too. They\'ve put the small ones in front.' });
