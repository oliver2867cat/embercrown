// Act II, the Rising Flame: a larger map, a restless sister, a queen, a holy man, and people carrying doors.
// The turn itself (the tally, the rake, the tomb) is in spine.js; the north is in north.js. Spoilers throughout.
import { decision, wall } from '../events.js';
import { home, bond, flag, who, chose, marketFull, seen, status, revealed, winter, owns } from '../data/storylib.js';
import { standsIn } from '../data/houses.js';

const thessaly = S => who(S, 'warden') === 'thessaly';
const there = (S, h) => !!status(S, h);                          // the house still exists
const PATRON = { chancellor: 'merrow', marshal: 'dravane', whisperer: 'sarn' };
const patronOf = S => PATRON[(S.traitor && S.traitor.seat) || 'chancellor'];

decision({
  id: 'act_two', kind: 'story', title: 'Thirty stones', scene: 'village', speaker: 'petitioner', speakerName: 'A girl from over the border', order: 0, urgent: true, first: true,
  trigger: S => S.t >= 12 && (S.flags.act || 1) < 2,
  text: `A thaw. In the night, thirty families on the far side of your border have dug up the boundary stones, carried them half a mile, and put them down again behind their own houses. They are on your side now. They have sent a girl to tell you, because she is the best at talking. "We'd like to be yours," she says. "What happens now?"`,
  options: [
    { id: 'sword', label: 'Move the next ones, too', hint: 'And then, perhaps, the ones after that.',
      effects: [{ unit: 'menatarms' }, { dread: 3 }, { lords: 4 }], hidden: [{ do: 'begin_act', n: 2 }, { flag: 'path_sword' }],
      advocate: 'marshal', advice: { marshal: 'You\'ve an army now. It\'s only an expense, standing still.' },
      outcome: `{marshal} gets the big map out, and begins to put little flags in. The girl is allowed to do one. By the evening you have had to send out for more flags.` },
    { id: 'ring', label: 'Write to their neighbours', hint: 'Before they hear it from somebody else.',
      effects: [{ rel: 6, house: 'all' }, { honor: 2 }], hidden: [{ do: 'begin_act', n: 2 }, { flag: 'path_ring' }],
      advocate: 'whisperer', advice: { whisperer: 'People are so much easier to hear from up close.' },
      outcome: `You write to every house in the north that night, in your own hand, to say that you would sooner have friends than fields. Only two of the letters have lies in them.` },
    { id: 'ledger', label: 'Ask her what they need', hint: 'It will be drains. It is always drains.',
      effects: [{ grant: 'market', p: 'seat' }, { gold: 40 }, { commons: 3 }], hidden: [{ do: 'begin_act', n: 2 }, { flag: 'path_ledger' }],
      advocate: 'chancellor', advice: { chancellor: 'I have waited my whole life for somebody to say drains.' },
      outcome: `She has a list. A bridge, a midwife, somewhere to sell cheese. The rest of it is drains. They dig until midsummer. Then it rains for a week, and people come out on the Sunday, with their children, to stand and listen.` },
  ],
});
decision({
  id: 'liora_task', kind: 'story', title: 'Something to do', scene: 'hall', speaker: 'liora', order: 10,
  trigger: S => S.t >= 12 && S.t <= 15 && home(S) && S.liora.role === 'court',
  text: `Liora is twenty-two, and she has been asked to pour the wine once too often. She pours it. She fills the glass to the top, and goes on. Everyone at the high table watches it come across the cloth toward them, and nobody likes to say anything. "Give me something to do," says your sister, "or I'm going to find something."`,
  options: [
    { id: 'envoy', label: 'Speak for me abroad', hint: 'She can\'t be bought. She will be gone for months.',
      effects: [{ liora: 'envoy' }, { rel: 4, house: 'all' }], hidden: [{ inc: 'bond' }],
      outcome: `She learns six different curtseys and uses none of them. Lady Ysolde writes to ask if she is always like that. She would like her to come again.` },
    { id: 'commander', label: 'Ride with the army', hint: 'She will be good at it. She will go too far forward.',
      effects: [{ liora: 'commander' }, { lords: 3 }, { unit: 'riders' }], hidden: [{ inc: 'bond' }],
      outcome: `{marshal} gives her the smallest command there is, which is seventy riders and a mule. By the end of the month every one of them is wearing a knitted hat.` },
    { id: 'court', label: 'Look after the city', hint: 'Somebody should. You are always away.',
      effects: [{ liora: 'court' }, { commons: 7 }, { unrest: -8, p: 'seat' }], hidden: [{ inc: 'bond' }, { flag: 'liora_city' }],
      outcome: `She starts with the bakers. By midsummer they are all afraid of her, and a penny loaf weighs what it says it weighs, for the first time since your grandfather.` },
  ],
});
decision({
  id: 'liora_at_work', kind: 'story', title: 'How she is getting on', scene: 'kitchen', speaker: 'liora', order: 25, patient: 20,
  trigger: S => S.t >= 15 && S.t <= 25 && home(S) && !!chose(S, 'liora_task') && S.t >= seen(S, 'liora_task') + 3,
  text: S => ({
    envoy: `A letter from Liora, seven pages, from Heron's Quay. She has been seasick on a river. She has been proposed to twice, once by mistake. The last page isn't about anything. She has just gone on writing, to put off stopping. She doesn't say that she is lonely. At the bottom, very small, she has drawn a bowl with five walnuts in it.`,
    commander: `The report says that there were sixty of them, and thirty of ours, and that the Lady Liora went in first, without orders, shouting something about boots. She is asleep in your chair when you get in, with one arm strapped up. She has bled on a map that belonged to your grandfather. She has put a cushion under the arm that didn't need it.`,
  }[S.liora.role] || `It is nearly dawn, and there is still a light on at the almshouse. Liora is asleep on the floor, sitting up, between two old women, with a spoon in her hand. She has written everybody's name on the wall in chalk, over the beds, and next to it what they like to be called. One of them just says, "Not Granny."`),
  options: [
    { id: 'home', label: S => (S.liora.role === 'envoy' ? 'Write back seven pages' : 'Put a blanket on her'), hint: S => (S.liora.role === 'envoy' ? 'About nothing. It will take all night.' : 'She will be furious.'),
      effects: [{ unrest: 3, p: 'seat' }], hidden: [{ inc: 'bond' }],
      outcome: S => (S.liora.role === 'envoy' ? `You tell her what there was for supper, and who has fallen out with whom, and what the dog did. At the bottom you draw the bowl again, with four in it.`
        : `She doesn't wake up. She says, clearly, "Take two," and turns over. You stay for a while, in case there is any more of it.`) },
    { id: 'more', label: 'Give her more to do', hint: 'She is better at it than you are.',
      effects: [{ lords: -3 }, { commons: 5 }, { honor: 2 }], hidden: [{ flag: 'liora_trusted' }],
      outcome: S => (S.liora.role === 'envoy' ? `You make it official, with a seal on it, and send it down the river. She sends back a copy. She has corrected the spelling of "plenipotentiary", and kept the one with the seal.` : `You make it official, with a seal on it. She reads it twice. "You've spelled 'plenipotentiary' wrong," says Liora. She keeps it in her boot from then on. You see her take it out, sometimes, when she thinks that nobody is about.`) },
    { id: 'less', label: 'Tell her to be careful', hint: 'You nearly lost her once.',
      effects: [{ commons: -2 }, { lords: 3 }], hidden: [{ flag: 'liora_careful' }],
      outcome: S => (S.liora.role === 'envoy' ? `"You sound exactly like him," she writes back. It is what she always used to say. This time she has crossed it out. She has taken care that you can still read it.` : `"You sound exactly like him," she says. It is what she always used to say. This time she hears herself, and stops, and seems not to know if she had meant it as an insult.`) },
  ],
});
decision({
  id: 'thessaly_listens', kind: 'story', title: 'It used to be chatty', scene: 'hearth', speaker: 'warden', order: 23,
  trigger: S => S.t >= 14 && S.t <= 19 && !revealed(S) && thessaly(S),
  text: S => `The middle of the night, and somebody is talking in the crypt. It is Thessaly, in her nightgown, on the bottom step, with her good ear to the fire. "I ask it things," she says. ` +
    (chose(S, 'quiet_village') ? `"It was always very chatty. But you came home from up there, and couldn't look at me, so I asked it where it gets it from. It's gone quiet, child."`
      : `"You do, after forty years. It was always very chatty." She moves over, to make room. "It's gone quiet, child. All I asked was where it gets it from."`),
  options: [
    { id: 'sit', label: 'Sit with her', hint: 'It is warm, and you are not sleeping anyway.',
      effects: [{ loyalty: 8, seat: 'warden' }, { unrest: 3, p: 'seat' }], hidden: [{ flag: 'sat_with_thessaly' }],
      outcome: `You sit there until the grating goes grey. There is a sound to it, when you listen, like somebody turning over in the next room. Twice you think that it is about to say something.` },
    { id: 'prayers', label: 'Order prayers', hint: 'A week of them, with singing. The Keepers will be pleased.', req: S => (chose(S, 'quiet_village') ? 'You have seen the bowls.' : null),
      effects: [{ keepers: 6 }, { gold: -25, scale: true }, { rel: 4, house: 'sarn' }], hidden: [{ ash: 4 }], agenda: 'sarn',
      outcome: `It burns up beautifully. You can feel it in your teeth. "There," people say to one another, going home. "It was only lonely."` },
    { id: 'bed', label: 'Take her up to bed', hint: 'She is sixty-five, and she has no slippers on.',
      effects: [{ loyalty: 3, seat: 'warden' }], hidden: [],
      outcome: `She lets you have her arm. She weighs about as much as her shawl. Half way up she stops, and looks back down the stair. "It knew that I'd asked," says Thessaly.` },
  ],
});
decision({
  id: 'two_heralds', kind: 'story', title: 'After you', scene: 'hall', speaker: 'herald', speakerName: 'Two heralds', order: 26, long: true,
  trigger: S => S.t >= 16 && S.t <= 20 && there(S, 'dravane') && there(S, 'sarn') && ['war', 'ally'].indexOf(status(S, 'dravane')) < 0 && status(S, 'sarn') !== 'war' && !standsIn(S, 'sarn'),
  text: `Two heralds have come to your door at the same moment, one in black and one in white, with the same nose. The Queen is marching on Sarn. Each of them says, loudly, that there is only one decent side. Afterwards the one in black is waiting for you on the stair. "Don't send them anybody," he whispers. "Please. He's in the front rank." His brother is behind the next pillar, waiting his turn.`,
  options: [
    { id: 'black', label: 'Stand with the Queen', hint: 'She will win. She will remember who said so.',
      effects: [{ rel: 14, house: 'dravane' }, { rel: -14, house: 'sarn' }, { keepers: -4 }], hidden: [{ flag: 'sided', v: 'dravane' }, { later: 'one_herald', in: 3 }], agenda: 'dravane',
      advice: { marshal: 'She\'ll have it over by harvest. Fewer dead, that way.' },
      outcome: `You tell them both together. The one in black says that his Queen is grateful. He has to say it twice. The one in white is folding up his letter, small, and then smaller. A little before supper his brother takes him out a chair.` },
    { id: 'white', label: 'Stand with the Luminary', hint: 'The Keepers are watching you from the gallery.',
      effects: [{ rel: 14, house: 'sarn' }, { rel: -14, house: 'dravane' }, { keepers: 5 }], hidden: [{ flag: 'sided', v: 'sarn' }, { later: 'one_herald', in: 3 }], agenda: 'sarn',
      advice: { whisperer: 'He has never lost anything he prayed for. I should stand near that.' },
      outcome: `The one in white thanks you in the proper form, and forgets how it ends. His brother has gone out to see to both their horses. That night, late, something goes over the roof. It takes a long time to go over.` },
    { id: 'window', label: 'Sell oats to both', hint: 'Neither will win. Neither will thank you.',
      effects: [{ grain: -14, scale: true }, { gold: 60, scale: true }, { honor: -2 }, { rel: -6, house: 'dravane' }, { rel: -6, house: 'sarn' }], hidden: [{ flag: 'sided', v: 'neither' }],
      outcome: `Twelve hundred sacks to one of them, and twelve hundred to the other, at the same price. You watch them load the carts, side by side, in the yard. They are being careful not to ask each other anything.` },
  ],
});
// whichever side you took, the other one lost
const left = S => (flag(S, 'sided') === 'dravane' ? ['black', 'white'] : ['white', 'black']);
decision({
  id: 'one_herald', kind: 'chain', title: 'After you', scene: 'hall', speaker: 'herald', speakerName: S => 'A herald in ' + left(S)[0], order: 24,
  when: S => !!flag(S, 'sided') && flag(S, 'sided') !== 'neither',
  text: S => `One herald has come to your door, the one in ${left(S)[0]}. "I am to say that we held Candle Ford, with the help of our friends," he says. "I'm to say it was a great day." He doesn't go. He has a ${left(S)[1]} coat over his arm. "I don't know whom I give it to," he says. "There's only me."`,
  options: [
    { id: 'peg', label: 'Hang it up for him', hint: 'There is a peg by the door.',
      effects: [{ honor: 2 }],
      outcome: `You hang it next to yours. He comes back for it at midwinter, and tries it on, and hangs it up again. It is a good coat. It has a darn in the elbow that he did himself, when they were boys.` },
    { id: 'stay', label: 'Offer him a place here', hint: 'You could do with somebody who can shout.',
      effects: [{ commons: 2 }, { gold: -10 }],
      outcome: `He asks what colour. You hadn't thought. Cook finds him something grey. It turns out that he can't shout at all, indoors. It was his brother who did the shouting. He used to do the nodding.` },
    { id: 'thank', label: 'Thank him for the news', hint: 'It is what he was sent to say.',
      effects: [{ lords: 2 }],
      outcome: `He bows, and goes out backwards, as they are taught to. There is a step there. You hear him go down it, and get up, and say "After you" to nobody.` },
  ],
});
// if it was she who paid for the stair, she comes to say so
const hers = S => !!S.traitor && S.traitor.seat === 'marshal' && !!(S.traitor.exposed || S.traitor.struck);
decision({
  id: 'seraphine_visit', kind: 'story', title: 'The end of the conversation', scene: 'drake', speaker: 'dravane', order: 27,
  trigger: S => S.t >= 15 && S.t <= 22 && there(S, 'dravane') && ['peace', 'truce', 'pact'].indexOf(status(S, 'dravane')) >= 0 && !(S.houses.dravane.wed) && !flag(S, 'dragon_burned'),
  text: S => (hers(S)
    ? `No guards. The dragon is asleep along your curtain wall, and there is steam coming off the ivy. "I had your father killed," says Queen Seraphine. "I'm told that one ought to say so, first. It was him or four thousand men, and I could count." She hasn't sat down. "I don't want to do that again. I could marry you, instead."`
    : `No guards. The dragon is asleep along your curtain wall, and there is steam coming off the ivy. Queen Seraphine looked taller at the Feast. She eats like someone who has been up all night. "Shall we skip to the end?" she says. "I could marry you. We could be friends. Or say no, and I'll count your towers on my way out."`),
  options: [
    { id: 'marry', label: 'Marry her', hint: 'Fourteen hundred spears, and him. Her wars would be yours.',
      effects: [{ ally: 'dravane' }, { oath: 'two_crowns' }, { lords: 6 }, { commons: -5 }], hidden: [{ flag: 'wed_seraphine' }],
      outcome: S => (hers(S) && home(S) ? `You tell Liora that evening. She doesn't say anything. She goes round the table, and picks up the plates, and puts them through the window, one at a time. It was a good set. When she gets to yours, she gives it back to you.`
        : `She finishes her egg first. "Good," says Seraphine. "I'll keep my house, and you'll keep yours, and I'll come when I can." Then she goes outside to tell the dragon. You watch from the window. She seems to be breaking it to him gently.`) },
    { id: 'equals', label: S => (hers(S) ? 'Shake hands, and no more' : 'Friends'), hint: S => (hers(S) ? 'It isn\'t the same as forgiving her.' : 'It is a rarer thing, at your level.'),
      effects: [{ pact: 'dravane', for: 12 }, { rel: 10, house: 'dravane' }, { honor: 2 }], hidden: [{ flag: 'seraphine_friend' }],
      outcome: S => (hers(S) ? `Her palms are blistered. She sees you looking. "He's cold, in the mornings. I walk him round." She hasn't let go. "Your father turned back, on that stair, to give your man his arm," says the Queen. "I was told. I think about that."`
        : `You shake hands on it. Her palms are blistered. She sees you looking. "He's cold, in the mornings," she says. "I walk him round." It is the only thing she has said all day that she hadn't prepared.`) },
    { id: 'no', label: S => (hers(S) ? 'Show her the stair' : 'Mind the ivy'), hint: S => (hers(S) ? 'She ought to see how far it is.' : 'It is a no. She will know that it is a no.'),
      effects: [{ rel: -14, house: 'dravane' }, { dread: 4 }, { lords: 3 }], hidden: [{ flag: 'refused_seraphine' }],
      outcome: S => (hers(S) ? `She stands where he stood, and looks down it, and doesn't say anything clever. Afterwards she walks the whole length of your wall, with one hand on the dragon's neck. You can see her lips moving. It is only what she does. She counts.`
        : `She laughs, nicely. She walks the whole length of your wall, on her way out, with one hand on the dragon's neck, and you can see her lips moving. She gets it right.`) },
  ],
});
// ------------------------------------------------------------------- one good evening
decision({
  id: 'midsummer', kind: 'story', title: 'Three tunes', scene: 'village', speaker: 'petitioner', speakerName: 'A girl with flour to her elbows', order: 21, patient: 21, long: true,
  trigger: S => (S.t === 13 || S.t === 17 || S.t === 21) && owns(S, 'harrowdale') && status(S, 'varkald') !== 'war' && S.t > seen(S, 'pointed_at') && S.t > seen(S, 'judge') + 1,
  text: S => `You came to look at a drain. It is midsummer, and they have hung lanterns all along Harrow bridge. ` + (revealed(S) ? `You check. They are only oil. ` : ``) + (flag(S, 'bridge_won') || !status(S, 'varkald') || status(S, 'varkald') === 'vassal'
    ? `The toll-men's table is still there, with cakes on it. ` : `The toll-men have pushed back their table, and one of them has taken off his boots. `) +
    `A girl with flour to her elbows has got you by both hands. She hasn't seen who you are. "Your father danced here," an old man shouts, "the year you were born! He was dreadful!"`,
  options: [
    { id: 'dance', label: 'Dance', hint: 'You have got your father\'s feet.',
      effects: [{ commons: 6 }], hidden: [],
      outcome: `You are dreadful. She counts for you, out loud. The fiddler has three tunes, and when he gets to the end of them he plays them again, faster. It is the best day of your reign, and you know it at the time.` },
    { id: 'liora', label: 'Look for Liora', hint: 'She will be wherever the noise is.', req: S => (home(S) ? null : 'She would have liked this.'),
      effects: [{ commons: 3 }], hidden: [{ inc: 'bond' }],
      outcome: `She is judging the vegetables. There is a prize for the ugliest. It has come down to a turnip and a parsnip, and there have been words. "That one looks like the Luminary," you say. She has to go and lie down behind the cider.` },
    { id: 'watch', label: 'Sit with the old man', hint: 'He has a bottle, and opinions.',
      effects: [{ honor: 2 }, { commons: 2 }], hidden: [],
      outcome: `He tells you who's courting, and who isn't speaking, and whose the baby is. He has got it wrong about the baby. When it gets dark he nudges you. "You'll want to remember this," he says. "Your father told me that. He sat just there."` },
  ],
});
// ------------------------------------------------------------------- the Queen, by night
decision({
  id: 'over_the_north', kind: 'story', title: 'Two coats', scene: 'drake', speaker: 'dravane', order: 23, long: true,
  trigger: S => S.t >= 18 && S.t <= 25 && !!chose(S, 'seraphine_visit') && chose(S, 'seraphine_visit') !== 'no' && S.t >= seen(S, 'seraphine_visit') + 2 && ['peace', 'truce', 'pact', 'ally'].indexOf(status(S, 'dravane')) >= 0,
  text: S => `There is a dragon on your roof. It is past midnight, and ` + (flag(S, 'wed_seraphine') ? `your wife` : hers(S) ? `the woman who had your father killed` : `Queen Seraphine`) + ` is standing at the end of your bed, with a coat on, holding out another. ` + (flag(S, 'wed_seraphine') ? `So far you have had dinner together six times. ` : ``) + `"He goes out by himself at night," she says. "North. I want to know what he looks at." Her buttons are done up wrong. She always knows what she is going to say, and this time it seems to take her a moment to find it. "I don't want to go on my own," says the Queen.`,
  options: [
    { id: 'go', label: 'Put the coat on', hint: 'You have a council at eight.',
      effects: [{ rel: 8, house: 'dravane' }], hidden: [{ later: 'dark_rings', in: 0 }],
      outcome: `You go out by the window, in your nightshirt and somebody else's coat. He is warmer than you had expected. "Hold on to me," says Seraphine. "Not to him. He thinks it's rude."` },
    { id: 'ask', label: 'Ask her why not', hint: 'She doesn\'t say that sort of thing to people.',
      effects: [{ rel: 5, house: 'dravane' }], hidden: [{ flag: 'seraphine_told' }],
      outcome: `"My mother took him north," she says, "the winter that Eskarne went out. I was ten. I sat on the roof every night for a month. He came home by himself." She puts your coat down. "You might leave a window open," says the Queen.` },
    { id: 'no', label: 'Send her home', hint: S => (flag(S, 'wed_seraphine') ? 'It is the middle of the night.' : 'It is the middle of the night. People would talk.'),
      effects: [{ rel: -8, house: 'dravane' }, { lords: 3 }], hidden: [],
      outcome: `She nods. You might have told her the time. You hear him go, and then the tiles. A week later there is a draft from Drakespire, for twelve roof tiles, at cost. It was exactly twelve.` },
  ],
});
const heard = S => !!(flag(S, 'told_realm') || flag(S, 'crowns_told') || flag(S, 'dravane_knows'));
decision({
  id: 'dark_rings', kind: 'chain', title: 'What he looks at', scene: 'waste', speaker: 'dravane', order: 1, urgent: true, long: true, cause: false,
  text: S => `The snow is blue. You can follow the villages by their smoke, and then there isn't any. After that there are rings, a mile across, and darker, one wherever a Hearth used to be. "You'd think it would be warmest there," Seraphine shouts. ` + (revealed(S) ? `You know why it isn't. It was only ever borrowed. ` : ``) +
    `He puts one wing down, to show you. It looks like a crack in the ice. It is a line of people, walking north. You can't see the front of it. The other end is on your side of the wall.`,
  options: [
    { id: 'low', label: 'Go lower', hint: 'He doesn\'t want to. He does it for her.',
      effects: [{ do: 'ready', k: 'walls', n: 4 }], hidden: [{ flag: 'saw_the_line' }],
      outcome: `A woman carrying a cradle. Two judges. A boy with a kite. Not one of them looks up. She is counting under her breath, as she always does. At six hundred she stops counting. The line hasn't stopped.` },
    { id: 'her', label: 'Watch her, instead', hint: 'She has gone very quiet.',
      effects: [{ rel: 8, house: 'dravane' }], hidden: [{ flag: 'seraphine_close' }, { flag: 'saw_the_line' }],
      outcome: `"My mother took him north," she says. "When I was ten. He came home by himself." She isn't counting. She is looking for somebody. You put your hand over hers, on the strap. Neither of you mentions it, then or at breakfast.` },
    { id: 'why', label: S => (!revealed(S) ? 'Ask her why it\'s cold' : heard(S) ? 'Make her look at it' : 'Tell her why it\'s cold'), hint: S => (!revealed(S) ? 'She has measured everything else.' : heard(S) ? 'You told them all, in a hall. It was only words.' : 'She can count. Give her the rest of the sum.'),
      effects: [{ rel: 5, house: 'dravane' }, { honor: 4 }], hidden: [{ flag: 'seraphine_close' }, { flag: 'saw_the_line' }, { flag: 'dravane_knows', if: revealed }],
      outcome: S => (!revealed(S) ? `"I don't know," shouts Seraphine. You have never heard her say it before. Nor has she. "I've been round them all with a string. It's the same mile every time." She takes him round it once more, to be sure.`
        : (heard(S) ? `She had believed you, the way one believes a map. She is quiet for three rings.` : `You have to shout it, because of the wind. She makes you say it twice.`) + ` She turns him, a long, slow turn, and something is shaking. It may be him. "I've got three," says the Queen. "I had them all lit for my coronation."`) },
  ],
});
decision({
  id: 'open_window', kind: 'story', title: 'About thirty days', scene: 'window', speaker: 'dravane', order: 23, long: true,
  trigger: S => S.t >= 23 && S.t <= 27 && (!!flag(S, 'seraphine_close') || !!flag(S, 'wed_seraphine') || !!flag(S, 'seraphine_told')) && S.t >= seen(S, 'over_the_north') + 2 && ['peace', 'truce', 'pact', 'ally'].indexOf(status(S, 'dravane')) >= 0,
  text: S => `Seraphine is in your window again, with her boots in her hand. ` + (flag(S, 'wed_seraphine') ? `She rules her own house, and you rule yours, and about once a month there is a dragon on the roof. ` : `She comes about once a month. They have stopped putting it in the minutes. `) + `"I've worked it out," she says. "I am happy on about thirty days a year, and you are in most of them." ` +
    (hers(S) ? `She has gone red. "I did put your father on the other side of it. It still comes out." ` : `You have seen her being charming, and it's nothing like this. `) + `"I don't know what one does about that," says the Queen.`,
  options: [
    { id: 'stay', label: 'Ask her to stay', hint: 'There is a council at eight. There always is.',
      effects: [{ rel: 12, house: 'dravane' }, { lords: -4 }, { commons: 3 }], hidden: [{ flag: 'seraphine_close' }, { flag: 'her_boots' }],
      outcome: S => `She thinks about it as she would about a treaty. Then she puts her boots down, side by side, under your chair. They are there all winter. The dragon sleeps along the north wall` + (flag(S, 'dragon_used') || flag(S, 'dragon_burned') ? `. People go round the other way.` : `, and people start to dry their washing on him.`) },
    { id: 'forty', label: 'Say that it is forty', hint: 'You had been counting, as well.',
      effects: [{ rel: 12, house: 'dravane' }], hidden: [{ flag: 'seraphine_close' }, { flag: 'her_boots' }],
      outcome: `"Thirty-eight," says Seraphine, at once. "Two of those were funerals." Then she hears what you said. "You counted," she says. She goes home by the window at first light, in her stockings. She has forgotten her boots. She is back for them by the Thursday.` },
    { id: 'cant', label: 'Say that you can\'t', hint: 'You aren\'t certain that you will be here.',
      effects: [{ rel: -3, house: 'dravane' }, { lords: 3 }], hidden: [{ unflag: 'seraphine_close' }],
      outcome: `She laces up her boots, both of them, and makes a good job of it. "It was only a sum," says Seraphine. He doesn't want to go. You can hear her, out there on the tiles, telling him that it's all right.` },
  ],
});
// ------------------------------------------------------------------- a bad year for tolls
decision({
  id: 'ulric_no_toll', kind: 'story', title: 'Fourpence', scene: 'field', speaker: 'varkald', order: 25,
  trigger: S => S.t >= 24 && S.t <= 27 && ['war', null].indexOf(status(S, 'varkald')) < 0 && !flag(S, 'ulric_dead') && !flag(S, 'ulric_jailed'),
  text: S => `Baron Ulric has come himself, without a horn, and has left his horse outside. "There's nobody on my bridge,` + (owns(S, 'tollgate') ? ` the one you left me,` : (S.prov.tollgate || { owner: 'varkald' }).owner !== 'varkald' ? ` the one I still have,` : ``) + `" he says. "Not going north. Going south, two thousand, since harvest. With beds. I say 'fourpence,' and they look at me." He sits down. "I took the bar down," says the Baron. "My grandfather never once took the bar down."`,
  options: [
    { id: 'run', label: 'Give him the road', hint: 'All of it. He knows how to stop a cart.',
      effects: [{ rel: 14, house: 'varkald' }, { commons: 6 }, { grain: -10 }, { do: 'ready', k: 'folk', n: 5 }], hidden: [],
      outcome: `Soup at every bridge, and straw, and a lantern. He does it as he did the tolls, to the minute, shouting. He makes out a receipt for every one of them. "So they can prove that they got this far," says Baron Ulric.` },
    { id: 'want', label: 'Ask what he wants', hint: 'He has stopped talking. It isn\'t like him.',
      effects: [{ rel: 10, house: 'varkald' }, { honor: 2 }], hidden: [],
      outcome: `"I want somebody to tell me it's a bad year for tolls." It's a bad year for tolls, you tell him. "That's what I said to Runa," says the Baron, and blows his nose. They hear it in the yard, and stand to attention.` },
    { id: 'bar', label: 'Put it back up', hint: 'You will need the money. So will he.',
      effects: [{ gold: 50, scale: true }, { commons: -6 }, { rel: -4, house: 'varkald' }], hidden: [],
      outcome: `He does it for a week, and then he writes to you. It is the only letter of his you'll ever have that isn't about himself. He had stood there, with his hand out, and a small boy had shaken it.` },
  ],
});
// three days, for a man who has never asked for one. Somebody may have been to Drakespire for you already, and seen the box (the inquiry marshal_good)
const foundLetters = S => !!flag(S, 'inq_marshal_good_gone') || (S.clues || []).some(x => x.id === 'inq_m_good_go');
decision({
  id: 'three_days', kind: 'story', title: 'Three days', scene: 'field', speaker: 'marshal', order: 29, long: true,
  trigger: S => S.t >= 13 && S.t <= 18 && who(S, 'marshal') === 'brannoch' && !!S.traitor && S.traitor.seat !== 'marshal' && there(S, 'dravane') && status(S, 'dravane') !== 'war' && !flag(S, 'wed_seraphine'),
  text: `Sir Brannoch has never asked for leave before, and he does it badly. He wants three days. His daughter Wenna has been a ward of the Queen's, at Drakespire, since she was eight. She'll be twenty on Thursday. He has written three times a month, and he has never had an answer. "I thought that I'd take this one up myself," he says. "As far as the gate. They can't very well lose it, with me standing there."`,
  options: [
    { id: 'go', label: 'Go with him', hint: 'You needn\'t say who you are.',
      effects: [{ loyalty: 14, seat: 'marshal' }, { lords: -3 }], hidden: [{ flag: 'wenna', v: 'seen' }],
      outcome: `He stands at the gate for an hour, hat in hand. Then, a long way up, a window opens. "You got fat!" somebody shouts. He can't answer. He holds out his hand, flat, at the height she used to be. Then he lifts it.` },
    { id: 'ask', label: 'Ask the Queen for her', hint: 'She doesn\'t give things. She sells them.',
      effects: [{ gold: -70, scale: true }, { loyalty: 18, seat: 'marshal' }, { honor: 3 }], hidden: [{ flag: 'wenna', v: 'home' }],
      outcome: `She comes with a bill for twelve years' board. They stand in the yard, and neither knows what to do with their arms. "They said that you didn't write," says Wenna. Her bag is full of letters. She picked the lock on the way out.` },
    { id: 'let', label: 'Give him the three days', hint: S => (foundLetters(S) ? 'You know where his letters went. Tell him first.' : 'You can spare him.'),
      effects: [{ loyalty: 6, seat: 'marshal' }], hidden: [{ flag: 'wenna', v: 'asked' }],
      outcome: S => (foundLetters(S) ? `You tell him. He thanks you, and goes anyway. ` : ``) + `He is back in five, and doesn't say how it went. In the morning you hear him telling a recruit that he is doing it very well. Nobody has ever heard Sir Brannoch say that before.` },
  ],
});

// ------------------------------------------------------------------- raised by the map
decision({
  id: 'hearth_taken', kind: 'story', title: 'There is one here, too', scene: 'hearth', speaker: 'warden', fired: 'engine', urgent: true, order: 5,
  text: S => (revealed(S)
    ? `There is a fire under {p}, too, in a small round room with a painted ceiling. It has been well looked after. It has a low, comfortable sound. {warden} has stopped on the stair, with one hand on the wall, and won't come any farther down. You take your gloves off, without thinking, and it notices. You feel it notice.`
    : `There is a fire under {p}, too, in a small round room with a painted ceiling. It is smaller than yours. {warden} goes down on both knees to it, as you would to a dog that has lost its people, and holds out a hand, and waits. It takes a little while to come. "There," says {warden}. "It's been well fed, this one."`),
  options: [
    { id: 'claim', label: 'Make it yours', hint: S => (revealed(S) ? 'You know what it lives on.' : 'More Ember, every season. The Keepers will sing.'),
      effects: [{ keepers: 5 }, { rel: -8, house: 'hollin' }, { do: 'hearth', p: 'ctx', k: 'bind' }], hidden: [], agenda: 'sarn',
      advice: { whisperer: 'It\'ll have an owner by the spring. I would rather that it were you.' },
      outcome: `It leans toward you. That night you can feel it, sixty miles off, in the soles of your feet, like a second heart that is a little out of time with the first.` },
    { id: 'leave', label: 'Leave it to its people', hint: 'They have been frightened that you would take it.',
      effects: [{ unrest: -10, p: 'ctx' }, { honor: 3 }, { do: 'hearth', p: 'ctx', k: 'leave' }], hidden: [],
      outcome: `The old man who tends it has been standing in front of it, all this time, with a shovel. He lowers it. He asks you whether, in that case, you would care for some tea.` },
    { id: 'out', label: 'Put it out', hint: S => (revealed(S) ? 'Buckets. Somebody will have to go first.' : 'The Thane of Hollin would thank you. Nobody else would.'),
      effects: [{ keepers: -8 }, { do: 'hearth', p: 'ctx', k: 'quench' }], hidden: [{ flag: 'put_one_out' }],
      outcome: S => (revealed(S)
        ? `You go first. It takes until dark, and most of the town. When it is out, they stand there in the wet, breathing, and look at one another as if there had been a noise going on for years, and somebody had stopped it.`
        : `It doesn't want to. It takes all day, and at one point somebody says that it's crying, and somebody else tells them to shut up. {warden} rides home with the baggage, and does not speak to you for a month.`) },
  ],
});
decision({
  id: 'grey_swallows', kind: 'story', title: 'With their doors on their backs', scene: 'waste', speaker: 'herald', speakerName: 'A herald from the road', fired: 'engine', urgent: true, order: 5,
  text: `The Grey has come down over {p}, and there are two thousand people on the road. They have walked for a fortnight, and brought their doors: not the beds, or the clocks, but the front doors, on their backs. The herald asked why. It was what they'd had, they said, between them and it. They'd like to know if there is anywhere to hang one.`,
  options: [
    { id: 'open', label: 'Let them all in', hint: 'Two thousand people eat a good deal.',
      effects: [{ pop: 2, p: 'seat' }, { grain: -16 }, { commons: 5 }, { rel: 8, house: 'ctx' }], hidden: [{ flag: 'doors_in' }],
      outcome: `They hang them wherever they are put. There are doors now in the almshouse, and in the stables, and all along the inside of the south wall, shut, with nothing behind them but stone. People knock on them as they go past.` },
    { id: 'work', label: 'The ones who can work', hint: 'You have a wall to finish.',
      effects: [{ manpower: 2 }, { pop: 1, p: 'seat' }, { honor: -5 }], hidden: [],
      outcome: `The sergeant goes down the line, feeling their arms. A thousand and three. The others pick up the doors again. It takes two of them to a door now.` },
    { id: 'close', label: 'Close the road', hint: 'You don\'t know what is walking behind them.',
      effects: [{ dread: 5 }, { honor: -7 }, { rel: -10, house: 'ctx' }], hidden: [{ flag: 'road_closed' }],
      outcome: `In the morning they have gone. They have left the doors behind. Somebody has stood them all up, side by side, the whole way across the road, and shut them.` },
  ],
});
decision({
  id: 'road_people', kind: 'story', title: 'Nobody asked', scene: 'village', speaker: 'petitioner', speakerName: 'Peg Tanner, who kept an inn', order: 28,
  trigger: S => (chose(S, 'grey_swallows') === 'open' || chose(S, 'grey_swallows') === 'work') && S.t >= seen(S, 'grey_swallows') + 4 && S.t >= seen(S, 'warm_house') + 2 && S.t <= 30,
  text: S => `One of the people with the doors has asked to see you. There has been no red sleep in their streets. She thought that you'd have noticed. They sleep six to a bed, that's all, and somebody sits up. "At home it was always the ones on their own," she says. "We worked that out too late." ` +
    (revealed(S) && (flag(S, 'told_realm') || flag(S, 'crowns_told')) ? `She looks at you. "You'd know why, {grace}."` : `She'd have mentioned it before, only nobody asked.`),
  options: [
    { id: 'teach', label: 'Have her tell everyone', hint: 'The Keepers have never recommended company.',
      effects: [{ commons: 6 }, { unrest: -4, p: 'all' }, { keepers: -4 }, { grey: -4 }], hidden: [{ flag: 'doors_taught' }],
      outcome: `She goes from town to town with a boy and a door. She stands it up in the market and tells them what it was for. That winter there are five in every bed, and in the autumn a remarkable number of babies.` },
    { id: 'inn', label: 'Give her an inn', hint: 'There is one going, on the north road.', req: marketFull,
      effects: [{ gold: -30, scale: true }, { grant: 'market', p: 'seat' }, { commons: 3 }], hidden: [{ flag: 'doors_inn' }],
      outcome: `She hangs her own door on it. It doesn't fit. There is a gap at the top that you can see the lamplight through from a mile away, and she says to leave it.` },
  ],
});
// Four crowns, one after another (js/engine/season.js raises this when the land you hold makes you more): each has its own page.
const CROWNS = {
  1: {
    title: 'For trying on',
    text: `The crownsmith has added a band to it. It is the old crown, really, with an extra storey. "Crown of the March," he says. "I've not made one of those since your grandfather." He holds up a glass. It is heavier than it was, by about a loaf of bread. Outside they have started ringing things.`,
    street: ['Go out into the street', 'They have been waiting for hours.', [{ commons: 7 }, { gold: -30, scale: true }],
      `Somebody gives you a baby to hold, and somebody else gives you a sausage. For about an hour you are nobody in particular, in a hat.`],
    lords: ['Dine the lords', 'They will want to know what it means for them.', [{ lords: 7 }, { gold: -30, scale: true }],
      `Seven courses. Each of them finds a moment to tell you that he had always said so. By the fish you have begun to keep count.`],
    plain: ['Pass it round the hall', 'They all wonder what it weighs.', [{ commons: 4 }, { lords: -2 }],
      `It goes from hand to hand down the tables, and out through the kitchen, and it's an hour before it comes back, by another door. There is a thumbprint on it, in butter. Everyone agrees that it's heavier than you would think.`],
    box: ['Put it in the box', 'You can always get it out again.', [{ honor: 4 }, { gold: 20, scale: true }],
      `You wear the old one down to breakfast. Nobody says a word. Around the middle of the morning you notice that everyone is standing up straight.`],
  },
  2: {
    title: 'A finger too large',
    text: `The crownsmith has had to send away for the gold. "Crown of the North," he says, and has to stop and blow his nose. He has made it a finger too large. "They always grow into it," says the crownsmith. There are people out in the street with lanterns. You can hear them being told to wait.`,
    street: ['Go down with a lantern', 'They have been told to wait. They are waiting.', [{ commons: 7 }, { gold: -30, scale: true }],
      `You walk with them as far as the river, and back again. It slips down over your ears at every step. By the time you get to the bridge all the children are doing it, with their hats.`],
    lords: ['Have the lords walk behind', 'In order of rank. They would have to settle it.', [{ lords: 7 }, { gold: -30, scale: true }],
      `It takes them a whole morning to settle who is to be third. Lord Garrick has hired a better cloak than his own, and nobody has told him about the ticket. They hold their heads very still, all of them, as if they had it on.`],
    plain: ['Let a child try it', 'The smallest one in the street.', [{ commons: 4 }, { lords: -2 }],
      `It goes straight down over her head, and sits on her shoulders. She says, from inside, that it's dark. That gets a cheer. She'll be telling people about it when she is ninety.`],
    box: ['Send the gold back', 'And wear the old one, with a ribbon.', [{ honor: 4 }, { gold: 20, scale: true }],
      `He takes it away, and he comes back with a bag of money and a ribbon. It's blue. He has hemmed it himself. He would be obliged, he says, if you didn't mention that to the guild.`],
  },
  3: {
    title: 'He used to talk',
    text: `It takes two of them to carry it in now. The crownsmith has padded the inside, because the last ruler to wear one this size had headaches. "The Great Crown," he says. He used to talk to you while he measured. Today he does it all without once looking you in the eye.`,
    street: ['Go out on the balcony', 'It is too heavy for the stairs.', [{ commons: 7 }, { gold: -30, scale: true }],
      `They have put wine in the fountain. You can see everybody from up there, and you can't make out one face. They cheer when you lift your hand. You do it again, to see. They cheer again.`],
    lords: ['Have the lords kneel', 'They have been practising, by the look of it.', [{ lords: 4 }, { dread: 4 }],
      `They go down in a row, quite smoothly. No one has told them when they can get up, and you were thinking about something else. Lord Farrant's knee is the first to give. Afterwards they tell it as if it had been a battle.`],
    plain: ['Ask after his wife', 'He used to talk.', [{ honor: 4 }, { commons: 2 }],
      `It takes him a while to begin, and then it takes an hour. She is on her feet again. She'd like to know if you are eating. When he has gone, you find that you've had it on the whole time, and had forgotten.`],
    box: ['Take the padding out', 'You would like to know what it weighs.', [{ honor: 3 }, { lords: -2 }],
      `You wear it for one evening just as it is. By the soup you understand about the headaches. You have the padding put back. But you make them weigh it first, and write the number down, for whoever has it next.`],
  },
  4: {
    title: 'Shaped like fire',
    text: `There hasn't been one of these for a hundred years, and he has had to work from a drawing. It is mostly gold, and it is shaped like fire. "The Auric Crown," whispers the crownsmith. He gets down on his knees to put it on you, which doesn't work, and has to get up again. It is warm. He swears that he hasn't had it near the forge.`,
    street: ['Show it to them', 'Some of them have walked for a week.', [{ commons: 7 }, { gold: -30, scale: true }],
      `They go quiet when they see it. An old man takes off his hat, and then his wife's. They had all been told about it, all their lives, and had thought of something smaller. It's some time before anyone remembers to cheer.`],
    lords: ['Write to the other crowns', 'To whoever still has one.', [{ lords: 7 }, { gold: -30, scale: true }],
      `It goes out on the good paper. The answers are back sooner than you'd have thought that a horse could do it. They are delighted for you. Each of them has asked you the same question, in the last line, in different words.`],
    plain: ['Ask to see the drawing', 'He got it out of an old book.', [{ honor: 3 }, { keepers: 3 }],
      `There's the crown, and it is very like. Under it somebody has drawn the last one who wore it, from the back, standing in front of a great light. There isn't any face. "I supposed that they'd run out of time," says the crownsmith.`],
    box: ['Put it in the cupboard', 'It is warm.', [{ honor: 4 }],
      `You put it behind your winter boots, and shut the door. In the middle of the night you get up, and lay your hand on the outside of the cupboard. Then you go back to bed. You don't tell anyone.`],
  },
};
const crown = c => CROWNS[c && c.n] || CROWNS[1], worn = (id, i) => (S, c) => crown(c)[id][i];
const each = id => [].concat(...Object.keys(CROWNS).map(n => CROWNS[n][id][2].map(e => Object.assign({}, e, { if: (S, c) => crown(c) === CROWNS[n] }))));
decision({
  id: 'new_crown', kind: 'story', title: (S, c) => crown(c).title, scene: 'hall', speaker: 'petitioner', speakerName: 'The crownsmith', fired: 'engine', urgent: true, once: false, cooldown: 0, order: 5,
  text: (S, c) => crown(c).text,
  options: ['street', 'lords', 'plain', 'box'].map(id => ({ id, label: worn(id, 0), hint: worn(id, 1), effects: each(id), hidden: [], outcome: worn(id, 3) })),
});

// ------------------------------------------------------------------- the house behind the Feast moves again
const later = S => S.t >= 18 && S.t <= 25 && there(S, patronOf(S)) && status(S, patronOf(S)) !== 'ally' && !!chose(S, 'name_the_patron');
decision({
  id: 'patron_knife', kind: 'story', title: 'You are on the list', scene: 'kitchen', speaker: 'petitioner', speakerName: 'Cook', order: 24,
  trigger: S => later(S) && !!flag(S, 'patron_named') && status(S, patronOf(S)) !== 'ally', setup: S => ({ h: patronOf(S) }),
  text: S => `Cook has found a man in the pantry, with a knife and a list. {h} sent him. You are on it, ` + (home(S) ? `and Liora, and so is the dog.` : `and so is the dog.`) + ` He has been there since Tuesday. On Wednesday, in the dark, somebody passed you the bread. "I'd the knife in the other hand," he says. "You said thank you." They have got his boy, until it's done.`,
  options: [
    { id: 'boy', label: 'Fetch his boy', hint: 'Six riders, a great deal of money, and by Friday.',
      effects: [{ gold: -60, scale: true }, { rel: -8, house: 'ctx' }, { honor: 3 }], hidden: [{ flag: 'pantry_man' }],
      outcome: `They bring him back asleep, across a saddle. He is about seven. The man from the pantry can't say anything. In the morning he is in the kitchen, chopping onions, with the boy on a stool beside him. Cook says he has a lovely touch.` },
    { id: 'more', label: 'Offer him more', hint: 'To go home again, with a different list.',
      effects: [{ gold: -55, scale: true }, { power: -2, house: 'ctx' }, { honor: -5 }], hidden: [{ flag: 'sent_him_back' }],
      outcome: `He reads the new list, and nods, and asks whether he could have it in writing. A month later {h} is short of two captains and a quartermaster, and he has got his boy. The dog's name has been crossed off the old one.` },
    { id: 'hang', label: 'Hang him over the gate', hint: 'Facing south.',
      effects: [{ dread: 7 }, { rel: -8, house: 'ctx' }, { lords: 3 }], hidden: [{ flag: 'small_cap' }],
      outcome: `At midwinter there is a parcel, with the compliments of the season, and no name. It is a cap, in blue wool. It would fit a boy of about seven.` },
    { id: 'dead', label: 'Be dead until Friday', hint: 'He goes home, and tells them that it\'s done.',
      effects: [{ commons: -4 }, { lords: -3 }, { honor: 3 }], hidden: [{ flag: 'pantry_man' }],
      outcome: `He goes south with your ring in a handkerchief. You lie in the pantry for three days, and hear what people say about you. Some of it's handsome. On the Friday he's at the kitchen door, with the ring, and the boy on his shoulders.` },
  ],
});
decision({
  id: 'patron_draft', kind: 'story', title: 'There was no draft this spring', scene: 'council', speaker: 'chancellor', order: 24,
  trigger: S => later(S) && !!flag(S, 'patron_held') && status(S, patronOf(S)) !== 'ally', setup: S => ({ h: patronOf(S) }),
  text: `Every spring since the trial, {h} has paid you to keep quiet about who had your father killed. This year the money hasn't come. You go to the box where the papers are, and it is full of blank sheets, cut to size. One of your under-clerks has not been in since the thaw. He was the one who always remembered birthdays.`,
  options: [
    { id: 'bluff', label: 'Pretend you have them', hint: 'They can\'t be certain that he took everything.',
      effects: [{ gold: 60, scale: true }, { dread: 3 }, { honor: -3 }, { rel: -6, house: 'ctx' }], hidden: [{ flag: 'bluffed_patron' }],
      outcome: `You quote one line from memory, and get it very slightly wrong, on purpose. The money comes. You can tell, from the way it has been counted, that somebody over there isn't sleeping.` },
    { id: 'tell', label: 'Tell everyone now', hint: 'You will have to say why you didn\'t before.',
      effects: [{ honor: 3 }, { commons: -4 }, { lords: -4 }, { rel: -16, house: 'ctx' }], hidden: [{ flag: 'patron_named' }],
      outcome: `They listen. A man near the front puts his hand up. "How much did they give you?" he says. You tell him. You can see him trying to work out if it was a good price.` },
    { id: 'let', label: 'Let it go', hint: 'It was never a very nice feeling.',
      effects: [{ rel: 8, house: 'ctx' }], hidden: [],
      outcome: `In the summer there is a card, on your birthday, with no name on it. The handwriting is beautiful. You keep it, and you couldn't say why.` },
  ],
});
decision({
  id: 'patron_smile', kind: 'story', title: 'One small thing more', scene: 'hall', speaker: 'herald', speakerName: 'A very polite herald', order: 24,
  trigger: S => later(S) && !!flag(S, 'patron_hidden') && status(S, patronOf(S)) !== 'war', setup: S => ({ h: patronOf(S) }),
  text: `{h} has written. They have never forgotten how well you took that dreadful business at the Feast. They feel they can be quite open with you. Two villages on your side of the line used to be on theirs, and there's the small matter of a tithe, and would you mind? The herald has a pen with him. He has already filled in the date.`,
  options: [
    { id: 'sign', label: 'Sign it', hint: 'They know that you will.',
      effects: [{ gold: -70, scale: true }, { rel: 14, house: 'ctx' }, { lords: -8 }], hidden: [{ flag: 'signed_again' }],
      outcome: S => `He blots it for you. "So much simpler," says the herald. ` + (chose(S, 'feast_paid') ? `On his way out he stops to look at the high table, where they counted it. Somebody has told him.` : `On his way out he stops to look at the floor of the hall. He is careful where he walks. Somebody has told him.`) },
    { id: 'floor', label: 'Show him the floor', hint: S => (chose(S, 'feast_won') ? 'Forty-one of them. You could point to where.' : 'You could point to where they were.'), req: S => (chose(S, 'feast_paid') ? 'Nobody was killed. You paid, so that there would be nothing to show.' : null),
      effects: [{ honor: 6 }, { commons: 5 }, { rel: -18, house: 'ctx' }], hidden: [{ flag: 'patron_named' }],
      outcome: `You walk him round it slowly, and stop at each place, and tell him what they were wearing. He has gone the colour of the letter. You put it in his top pocket for him, and do up the button.` },
    { id: 'pen', label: 'Keep the pen', hint: 'It would be a sort of answer.',
      effects: [{ dread: 4 }, { rel: -8, house: 'ctx' }, { lords: 3 }], hidden: [],
      outcome: `It is an extremely nice pen. You sign two death warrants with it, that afternoon, for other people, while he waits for his horse to be brought round.` },
  ],
});

// ------------------------------------------------------------------- after the turn
decision({
  id: 'luminary_answer', kind: 'story', title: 'Of course it eats', scene: 'shrine', speaker: 'sarn', order: 18,
  trigger: S => revealed(S) && !!chose(S, 'what_now') && S.t >= seen(S, 'what_now') + 2 && there(S, 'sarn') && status(S, 'sarn') !== 'war',
  text: S => `The Luminary has walked here from Dawnspire, at seventy-two. His feet are a disgrace, and he doesn't mention them. "Of course it eats," says Malachar. "Everything holy eats. But one great fire, at Solmere, could be fed by everybody. A shiver each, once a winter. Nobody would die. ` + (flag(S, 'told_realm') ? `You need never have told them." He says that last part gently.` : `They need never know." He says that last part as if it were the best of it.`),
  options: [
    { id: 'hear', label: 'Hear him out', hint: 'He is the only other person who has done the sums.',
      effects: [{ rel: 14, house: 'sarn' }, { keepers: 5 }], hidden: [{ flag: 'sarn_path' }, { later: 'the_list', in: 2 }], agenda: 'sarn',
      outcome: S => `He draws it for you, on the tablecloth, and he is right. You go over the figures twice. It works. It is only later, while you are washing off the ink, that you hear it again. ` + (flag(S, 'told_realm') ? `You need never have told them.` : `They need never know.`) },
    { id: 'home', label: 'Send him home, by cart', hint: 'He will not be offended. He never is.',
      effects: [{ rel: -10, house: 'sarn' }, { keepers: -4 }, { honor: 4 }], hidden: [{ flag: 'refused_malachar' }],
      outcome: `He kisses your hand. He has seen a great many people come round to it, he says. He'll pray that you don't leave it until you have to. {warden} has done his feet, and won't look at him.` },
    { id: 'hold', label: 'Lock the door behind him', hint: 'It would mean war with Sarn.',
      effects: [{ war: 'sarn' }, { dread: 6 }, { keepers: -10 }], hidden: [{ flag: 'malachar_held' }],
      outcome: `He looks round the cell with approval. It is larger than his own. "You will want somebody to talk to about it," says the Luminary. "There are only about five of us, you know, who understand what it's like."` },
  ],
});
// the plan needs a winter or two to build, and in the meantime there is a list. Number thirty-one is somebody you know
const thirtyOne = S => (flag(S, 'prue') ? `Prue, the tanner's girl.` : chose(S, 'road_people') ? `Peg Tanner, who carried her own front door here.` : chose(S, 'pie_safe') ? `the smallest of the six from Cook's pie cupboard.` : `Hob, who did your father's hands.`);
decision({
  id: 'the_list', kind: 'chain', title: 'So that nobody is surprised', scene: 'council', speaker: 'petitioner', speakerName: 'A Keeper from Dawnspire', order: 9, urgent: true, long: true,
  when: S => !!flag(S, 'sarn_path') && there(S, 'sarn') && status(S, 'sarn') !== 'war',
  text: S => `Until the great fire is built, the Luminary says, there will have to be a list. It is only for this winter. Two hundred of yours, to be lodged together somewhere without a stove, so that it knows where to look, and nobody else need be surprised. He has been very fair. It is the old, mostly, and the ones on their own. It wants your name at the bottom. A young Keeper has brought it, and stands with her hands folded. Number thirty-one is ` + thirtyOne(S),
  options: [
    { id: 'sign', label: 'Sign it', hint: 'It is two hundred, and not two thousand.',
      effects: [{ ember: 6 }, { keepers: 8 }, { honor: -12 }], hidden: [{ flag: 'the_list', v: 'signed' }, { ash: 14 }], agenda: 'sarn',
      outcome: `It is all done kindly, with carts. In the new year there are flowers for each of the families, and a card, from Dawnspire. It is the middle of the winter. The flowers have been grown somewhere warm.` },
    { id: 'strike', label: 'Strike one of them out', hint: 'Only number thirty-one.',
      effects: [{ ember: 6 }, { keepers: 4 }, { honor: -14 }], hidden: [{ flag: 'the_list', v: 'signed' }, { flag: 'struck_one' }, { ash: 14 }],
      outcome: `He writes back by return. He quite understands. He has done it himself. He has found somebody else, so as to keep the number right. She is six.` },
    { id: 'name', label: 'Add your own name', hint: 'At the top, in ink.',
      effects: [{ honor: 6 }, { rel: -4, house: 'sarn' }], hidden: [{ flag: 'the_list', v: 'named' }, { unflag: 'sarn_path' }],
      outcome: `It comes back with a line through it, and a note. "Then who would sign the next one?" He did the same thing, he says, his first year, and somebody was kind enough to talk him out of it. He has always been so grateful.` },
    { id: 'tear', label: 'Tear it up', hint: 'He will have a copy. He will have several.',
      effects: [{ rel: -16, house: 'sarn' }, { keepers: -6 }, { honor: 6 }], hidden: [{ flag: 'the_list', v: 'torn' }, { unflag: 'sarn_path' }],
      outcome: `It makes a very small noise, for two hundred people. The Keeper gets down to pick up the pieces, and then goes on sitting there, on the floor, with them in her lap. "I was ninety-four," she says.` },
  ],
});
decision({
  id: 'council_of_crowns', kind: 'story', title: 'Item four', scene: 'feast', speaker: 'lanternford', order: 12, urgent: true,
  trigger: S => S.t >= 21 && S.t <= 26 && there(S, 'lanternford') && (revealed(S) ? S.t >= 22 : S.t >= 25),
  text: `Every crown in the north is in one room at Lanternford, because Speaker Tarn put it on the agenda. The lamps are excellent. They've spent an hour establishing that all the chairs are the same height. "Item four," says Odile Tarn. "The north." They all turn round and look at you. You have the floor, for about a quarter of an hour.`,
  options: [
    { id: 'tell', label: 'Tell them what it is', hint: 'Where the warmth comes from. All of it.', req: S => (revealed(S) ? null : 'You don\'t know what it is. You only know that something is wrong.'),
      effects: [{ honor: 8 }, { rel: 6, house: 'all' }, { rel: -28, house: 'sarn' }, { keepers: -5 }], hidden: [{ flag: 'crowns_told' }],
      outcome: `You tell them standing up. When you have finished, nobody will look at the lamps. Lady Ysolde has taken off one of her gloves and is holding her own hand. "Is there a motion?" says Odile Tarn, in the end, quietly.` },
    { id: 'warn', label: 'Tell them what is coming', hint: 'Not why. Only that it is.',
      effects: [{ rel: 4, house: 'all' }, { dread: 3 }, { do: 'ready', k: 'allies', n: 5 }], hidden: [{ flag: 'crowns_warned' }],
      outcome: `They believe you. You had come prepared for anything but that. They go home the same night, all of them, without their dinner, to see to their own doors.` },
    { id: 'buy', label: 'Take them to dinner', hint: 'It would be the whole town, and it would be expensive.',
      effects: [{ gold: -120, scale: true }, { rel: 12, house: 'lanternford' }, { rel: 12, house: 'merrow' }, { rel: 8, house: 'fens' }], hidden: [{ flag: 'crowns_dined' }],
      outcome: `Nobody mentions the north. It is an excellent dinner. Cutter Maud goes home with twenty-two spoons, and Speaker Tarn has them put down, in the minutes, as a grant.` },
  ],
});

// The queue on the stair: what it is to know, and to be asked anyway.
const shown = S => !!(flag(S, 'liora_nursed') || flag(S, 'liora_bark') || flag(S, 'warm_house') || flag(S, 'buckle_warm') || chose(S, 'road_people'));
decision({
  id: 'the_stair', kind: 'story', title: S => (flag(S, 'told_realm') ? 'One man on the stair' : 'They have brought blankets'), scene: 'hearth', speaker: 'none', order: 14,
  trigger: S => revealed(S) && !!chose(S, 'who_knows') && S.t > seen(S, 'who_knows') && S.t <= 27,
  text: S => (flag(S, 'told_realm')
    ? `There used to be a queue on the Hearth stair in the mornings. You told them where it comes from, and they stopped. Today there is one man. He has a boy of four or so over his shoulder, asleep, with very red cheeks. He knows what he is asking for. He can't look at you.`
    : `There is a queue on the Hearth stair in the mornings. There always has been. Nobody has told them to stop. Today it is twenty-three, and they have brought blankets. The man at the front has a boy of four or so over his shoulder, asleep, with very red cheeks. He shuffles to one side, so that you can get past.`),
  options: [
    { id: 'no', label: 'Tell him no', hint: 'He ought to hear it from you.',
      effects: [{ honor: 5 }, { commons: -6 }], hidden: [],
      outcome: S => (flag(S, 'told_realm')
        ? `"I know," he says. "I know. I only thought I'd ask." He goes back up, one step at a time. Half way he has to stop, and get a better hold of him.`
        : `"Right you are," says the man, and thanks you for coming down yourself. Then he has to go back up past all the others, one step at a time. Each of them moves over for him.`) },
    { id: 'one', label: 'Just this one', hint: S => (S.oaths && S.oaths.some(o => o.id === 'cold_crown' && o.status === 'open') ? 'You swore. Not once, not for anyone.' : 'You have seen his face now.'),
      effects: [{ ember: -2 }, { commons: 3 }], hidden: [],
      outcome: S => (flag(S, 'told_realm')
        ? `The boy wakes up, and is cross about it. His father has hold of your sleeve. You both know what you've just done. After a while he says, "I'll have to find out who, won't I?" and you say that you'll find out for him.`
        : `The boy wakes up, and is cross about it. His father can't speak. Then you look up, and all twenty-two of the others have seen you do it.`) },
    { id: 'soup', label: 'Send them to the kitchen', hint: 'Wood, soup, company. It takes years. It doesn\'t always work.',
      req: S => (shown(S) ? null : 'You wouldn\'t know how. Nobody has ever shown you.'),
      effects: [{ gold: -20, scale: true }, { commons: 2 }], hidden: [],
      outcome: `Cook puts another log on, and starts telling him about a dog she used to have. On the eleventh night his father comes up the kitchen stair by himself, and thanks everybody, and asks if he might have the blanket back.` },
    { id: 'wall', label: 'Wall up the stair', hint: 'Then nobody would have to go down and say it.',
      effects: [{ mat: -10 }, { keepers: -8 }, { dread: 4 }], hidden: [],
      outcome: `It is done by the evening. Within a week people have begun leaving things in front of the new wall. Candles, mostly. There is one pair of boots, about as long as your finger.` },
  ],
});
decision({
  id: 'jubilee_2', kind: 'story', title: 'Ten thousand', scene: 'shrine', speaker: 'petitioner', speakerName: 'A Keeper from Dawnspire', order: 13, urgent: true,
  trigger: S => winter(S) && S.t >= 22 && S.t <= 27 && revealed(S) && !!chose(S, 'jubilee') && ['war', 'vassal'].indexOf(status(S, 'sarn') || 'war') < 0 && !standsIn(S, 'sarn'),
  text: S => `First snow, and the Luminary's letter has come round again. It is to be ten thousand this year. He has kept you a hundred places. You know where he gets it, now. ` + (flag(S, 'told_realm') ? `So do they. ` : ``) +
    (chose(S, 'jubilee') === 'send' ? `The thirty whom you sent the last time have come up to the keep in their good coats. They would like to help with the carrying.`
      : `There are people in the yard again. One of them was here the last time, when they were all sent home. She is worse. She has washed her face.`),
  options: [
    { id: 'send', label: 'Send the hundred', hint: 'They would be home by Sunday, and well.',
      effects: [{ commons: 8 }, { rel: 8, house: 'sarn' }, { honor: -7 }], hidden: [{ grey: 3 }], agenda: 'sarn',
      outcome: `They come home singing. That night you have the shutters closed, all along the north side of the keep. You tell the steward that there was a draught.` },
    { id: 'wake', label: 'Sit the whole north up', hint: 'Every fire lit. You can\'t reach every door.',
      effects: [{ gold: -45, scale: true }, { grain: -10 }, { commons: 5 }, { keepers: -5 }], hidden: [{ do: 'ready', k: 'folk', n: 6 }],
      outcome: S => `Every village a rider can reach spends the night in one room, with the door wedged, telling stories. In the morning you are one short. It is the one ` + (chose(S, 'jubilee') === 'send' ? `who came home with her crutches over her shoulder.` : `who had washed her face.`) + ` They had hold of both her hands.` },
    { id: 'write', label: 'Ask him not to', hint: 'He always answers letters.',
      effects: [{ honor: 3 }, { rel: -5, house: 'sarn' }], hidden: [{ grey: 3 }],
      outcome: `He answers by return, in his own hand. He quite understands. He felt just the same himself, he says, the first year that he knew. He is keeping your hundred places open, in case.` },
  ],
});
decision({
  id: 'the_song', kind: 'story', title: 'A penny a sheet', scene: 'village', speaker: 'petitioner', speakerName: 'A ballad seller', order: 60, patient: 26,
  trigger: S => revealed(S) && !!chose(S, 'what_now') && S.t >= seen(S, 'what_now') + 4 && S.t >= 20 && S.t <= 27,
  text: S => `There is a man in the market selling a song about you, a penny a sheet. It has sixteen verses and a good tune. In all of them ` +
    (flag(S, 'rake') || flag(S, 'told_realm')
      ? `you are {name} the Cold. It isn't even new. It was your father's song, and they have only changed the name. ` + (flag(S, 'told_realm') ? `But when it was his, they used to sing it sitting down.` : `On some of the sheets there is still a smudge where he was.`)
      : `you are {name} the Warm. Children know it. The hermit is standing in the yard with a bucket in each hand, listening. "That one was mine," he says. "They've only changed the name."`),
  options: [
    { id: 'learn', label: 'Learn the words', hint: 'It is a good tune.',
      effects: [{ honor: 3 }, { commons: 2 }], hidden: [{ inc: 'bond' }],
      outcome: S => (flag(S, 'rake') || flag(S, 'told_realm')
        ? `You sing it at supper, all sixteen verses. There is nowhere to look. In the seventh ` + (home(S) ? `Liora` : `Cook`) + ` comes in with a harmony. You can tell that it isn't the first time.`
        : `You sing it at supper, and they all join in. Long after everybody else has stopped, somebody out in the stable is still singing, quietly, with a different name in it.`) },
    { id: 'buy', label: 'Buy every sheet he has', hint: 'Six hundred. He doesn\'t often sell out.',
      effects: [{ gold: -15 }], hidden: [],
      outcome: `He thanks you very much, and walks home, and prints six hundred more. He has put your name in larger letters on those.` },
    { id: 'let', label: 'Let them sing', hint: 'They have to call you something.',
      effects: [{ commons: 3 }], hidden: [],
      outcome: S => (flag(S, 'rake') || flag(S, 'told_realm')
        ? `You hear it all that winter, coming up through floors. There is a verse about his gloves which you had never listened to before. It's true. He never did take them off to shake hands.`
        : `People hold their children up to the window when you go by. You notice, after a while, that you have started to wave.`) },
  ],
});
decision({
  id: 'nobody_this_year', kind: 'story', title: 'Nothing to report', scene: 'snow', speaker: 'petitioner', speakerName: 'The sergeant of the watch', order: 22, urgent: true,
  trigger: S => winter(S) && S.t >= 26 && S.t <= 27 && !!(S.prov.lastlight && S.prov.lastlight.owner === 'player'),
  text: S => `The sergeant has walked down from Lastlight to report that there is nothing to report. Every winter some go north, barefoot. This year, not one. ` +
    (flag(S, 'wick') === 'lost' ? `The last was that boy from your kitchen.` : seen(S, 'dark_rings') >= S.t - 5 ? `Last year there was a line of them.` : `There wasn't one last year, either.`) + ` He has looked it up. "Thirty years I've been looking, {grace}," he says. "I'd be obliged if somebody would tell me I can stop. I can't seem to do it by myself."`,
  options: [
    { id: 'stop', label: 'Tell him that he can', hint: 'It is thirty years. He is asleep on his feet.',
      effects: [{ honor: 3 }, { commons: 3 }, { do: 'ready', k: 'walls', n: -4 }], hidden: [{ flag: 'sergeant_sleeps' }],
      outcome: `He sleeps for two days, in the guardroom, with his boots on. A boy of seventeen has gone up in his place. He has beautiful handwriting. He writes "All quiet" in the book, every night, until the spring.` },
    { id: 'back', label: 'Send him back up', hint: 'Nobody else would have looked it up.',
      effects: [{ lords: 2 }, { do: 'ready', k: 'walls', n: 5 }], hidden: [],
      outcome: `"Yes, {grace}," he says. He had known that you would. He asks if he might have a better lantern. At the door he turns round and salutes, which nobody has ever seen him do. He isn't very good at it.` },
    { id: 'hermit', label: 'Ask the hermit', hint: 'He counts them.',
      effects: [{ keepers: -2 }], hidden: [{ do: 'ready', k: 'folk', n: 4 }],
      outcome: `He has stopped counting, he says. "They used to go by me in ones and twos. You got to know the walks." He nods at the north wall of the stable. "I think they've all got to where they were going."` },
  ],
});

// ------------------------------------------------------------------- the last evening
wall({ who: 'The door people', when: S => !!flag(S, 'doors_in'), text: 'The people from the north have taken down their doors again. They have made a wall of them, by the river.' });
wall({ who: 'The door people', when: S => !!flag(S, 'road_closed'), text: 'Some of the ones out there have doors on their backs.' });
wall({ who: 'The pantry man', when: S => !!flag(S, 'pantry_man'), text: 'The man from the pantry has a place by the kitchen stair, with his good knife. He\'s crossed out the list.' });
wall({ who: 'Liora\'s riders', when: S => home(S) && S.liora.role === 'commander', text: 'Seventy riders and a mule are drawn up behind the gate. All of them are in knitted hats, the mule included.' });
wall({ who: 'The herald', when: S => !!chose(S, 'one_herald'), text: 'The herald has both coats on, the black and the white. He says that it isn\'t for the cold.' });
wall({ who: 'The two heralds', when: S => flag(S, 'sided') === 'neither', text: 'The two heralds are on the east wall, one in black, one in white, both under the same cloak.' });
wall({ who: 'Wenna Hale', when: S => flag(S, 'wenna') === 'home', text: 'Wenna Hale is on the east wall next to her father. They stand in exactly the same way. Neither has noticed.' });
wall({ who: 'The boy on the stair', when: S => chose(S, 'the_stair') === 'one', text: 'A small boy is taking water up to the archers, in a cup. His cheeks are red, from the stairs.' });
wall({ who: 'The father from the stair', when: S => chose(S, 'the_stair') === 'soup' || chose(S, 'the_stair') === 'no', text: 'The man from the Hearth stair has brought up a blanket, a small one. He keeps offering it to people.' });
wall({ who: 'The small boots', when: S => chose(S, 'the_stair') === 'wall', text: 'The small boots have gone from in front of the wall on the Hearth stair. Nobody saw who took them.' });
wall({ who: 'The villages', when: S => chose(S, 'jubilee_2') === 'wake', text: 'At every post there is somebody telling a story. It began in the villages, the night that you sat them all up.' });
wall({ who: 'The girl from the bridge', when: S => chose(S, 'midsummer') === 'dance', text: 'A girl with flour to her elbows is dancing with the south stair, one at a time, to keep them warm.' });
wall({ who: 'The receipts', when: S => chose(S, 'ulric_no_toll') === 'run', text: 'Half the south wall have got the Baron\'s receipts pinned to their coats. They got this far.' });
const scorched = S => !!flag(S, 'dragon_used') || !!flag(S, 'dragon_burned');
wall({ who: 'The boots', when: S => !!flag(S, 'her_boots') && !scorched(S), text: 'There is a pair of boots under your chair that aren\'t yours. The dragon is along the north wall, drying somebody\'s washing.' });
wall({ who: 'The boots', when: S => !!flag(S, 'her_boots') && scorched(S), text: 'There are boots under your chair that aren\'t yours. The dragon is along the north wall. They leave him room.' });
wall({ who: 'The list', when: S => flag(S, 'the_list') === 'signed', text: 'The north stair has been left empty. There is room on it for two hundred, and there are flowers.' });
wall({ who: 'The song', when: S => !!chose(S, 'the_song'), text: 'They are singing it on the east wall, all sixteen verses. Somebody has written it a different last line.' });
